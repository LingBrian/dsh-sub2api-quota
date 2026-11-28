/**
 * Refresh, cache, and coalesce usage data for the active profile.
 *
 * The service is framework-free on purpose: it takes its clock, transport, and
 * configuration reader as inputs, so the Host plugin wires it to Cordis while
 * the tests drive it with a fake clock and a fake `fetch`.
 *
 * Invariants:
 * - a failed request never rewrites the last good snapshot;
 * - one in-flight request per service, joined by every caller;
 * - `Retry-After` wins over the exponential backoff, and both are capped;
 * - `dispose()` aborts the in-flight request and drops its result.
 */

import type {
  ConnectionTestResult,
  QuotaWindow,
  RequestStatus,
  ResolvedConfig,
  ResolvedProfile,
  UsageSnapshot,
} from '../shared/types.ts'
import { parseUsagePayload, UsagePayloadError } from '../shared/parse.ts'
import { mockSnapshot } from '../shared/mock.ts'
import { activeProfileOf } from './config.ts'
import { requestUsage, type FetchImpl } from './http.ts'

/** Host-side collaborators of {@link UsageService}. */
export interface UsageServiceOptions {
  /** Read the current effective configuration; called on every decision. */
  readConfig: () => ResolvedConfig
  /** Resolve a credential reference to its value, or `null` when unset. */
  resolveKey: (ref: string) => Promise<string | null>
  /** Transport override for tests. */
  fetchImpl?: FetchImpl
  /** Clock override for tests. */
  now?: () => number
  /** Per-request timeout in milliseconds. */
  timeoutMs?: number
  /** First exponential-backoff step. */
  baseBackoffMs?: number
  /** Backoff ceiling. */
  maxBackoffMs?: number
  /** Jitter source in `[0, 1)`; tests pass a constant. */
  random?: () => number
  /** `user-agent` value. */
  userAgent?: string
}

/** Default first backoff step. */
const DEFAULT_BASE_BACKOFF_MS = 2000

/** Default backoff ceiling. */
const DEFAULT_MAX_BACKOFF_MS = 60_000

/** Hard bound for an upstream `Retry-After`, so a host cannot park the plugin for a day. */
const MAX_RETRY_AFTER_MS = 6 * 3600_000

/** States whose retry is a plain wait rather than an exponential backoff. */
const HOLD_STATES: ReadonlySet<string> = new Set([
  'unconfigured',
  'unauthorized',
  'forbidden',
  'not-found',
  'bad-shape',
])

/** The quota service used by the RPC layer and the refresh timer. */
export class UsageService {
  private readonly options: UsageServiceOptions
  private snapshotValue: UsageSnapshot | null = null
  private statusValue: RequestStatus = { state: 'unconfigured', failures: 0, at: 0 }
  private fetchedAtValue: number | null = null
  private retryAtValue: number | null = null
  private failures = 0
  private inflight: Promise<void> | null = null
  private controller: AbortController | null = null
  private disposed = false
  private fetchedProfileId: string | null = null
  private readonly now: () => number
  private readonly random: () => number

  constructor(options: UsageServiceOptions) {
    this.options = options
    this.now = options.now ?? Date.now
    this.random = options.random ?? Math.random
  }

  /** Latest successful snapshot, or `null` before the first success. */
  get snapshot(): UsageSnapshot | null {
    return this.snapshotValue
  }

  /** Last attempt's outcome. */
  get status(): RequestStatus {
    return this.statusValue
  }

  /** Epoch milliseconds of the last success, or `null`. */
  get fetchedAt(): number | null {
    return this.fetchedAtValue
  }

  /** Whether the cached snapshot is older than the configured interval. */
  isStale(): boolean {
    const config = this.options.readConfig()
    if (this.snapshotValue === null || this.fetchedAtValue === null) return true
    const age = this.now() - this.fetchedAtValue
    return age > config.refreshIntervalSec * 1000
  }

  /** Epoch milliseconds before which the next attempt is pointless. */
  get retryAt(): number | null {
    return this.retryAtValue
  }

  /** Drop cached state, for example after the active profile changed. */
  invalidate(): void {
    this.snapshotValue = null
    this.fetchedAtValue = null
    this.fetchedProfileId = null
    this.retryAtValue = null
    this.failures = 0
  }

  /**
   * Abort the in-flight request and stop accepting results.
   */
  dispose(): void {
    this.disposed = true
    this.controller?.abort()
    this.controller = null
    this.inflight = null
  }

  /**
   * Refresh when the cache is stale, the active profile changed, or the caller
   * asked explicitly. Concurrent callers share one request.
   *
   * @param force - ignore cache age and the backoff window.
   * @returns settlement after the attempt (or after the joined attempt) ends.
   */
  async ensureFresh(force = false): Promise<void> {
    if (this.disposed) return
    const config = this.options.readConfig()
    const profile = activeProfileOf(config)
    if (config.mockScenario !== 'off') {
      this.applyMock(config, profile)
      return
    }
    if (this.inflight !== null) return this.inflight
    const now = this.now()
    const profileChanged = this.fetchedProfileId !== profile.id
    if (!force && !profileChanged) {
      const fresh = this.fetchedAtValue !== null
        && now - this.fetchedAtValue <= config.refreshIntervalSec * 1000
      if (fresh && this.statusValue.state === 'ok') return
      if (this.retryAtValue !== null && now < this.retryAtValue) return
    }
    this.inflight = this.run(profile)
    try {
      await this.inflight
    } finally {
      this.inflight = null
    }
  }

  /**
   * Run one real request against the active profile.
   *
   * @param profile - profile to query.
   */
  private async run(profile: ResolvedProfile): Promise<void> {
    const config = this.options.readConfig()
    const startedAt = this.now()
    const controller = new AbortController()
    this.controller = controller

    let key: string | null
    try {
      key = await this.options.resolveKey(profile.apiKeyRef)
    } catch {
      key = null
    }
    if (this.disposed) return
    if (key === null || key === '') {
      this.fetchedProfileId = profile.id
      this.recordFailure({
        state: 'unconfigured',
        message: `Credential ${profile.apiKeyRef} is not configured`,
        at: startedAt,
      }, config)
      return
    }

    const result = await requestUsage({
      url: profile.usageUrl,
      apiKey: key,
      ...(this.options.timeoutMs === undefined ? {} : { timeoutMs: this.options.timeoutMs }),
      ...(this.options.fetchImpl === undefined ? {} : { fetchImpl: this.options.fetchImpl }),
      ...(this.options.userAgent === undefined ? {} : { userAgent: this.options.userAgent }),
      signal: controller.signal,
      now: this.now,
    })
    if (this.disposed) return
    this.controller = null
    this.fetchedProfileId = profile.id

    if (!result.ok) {
      this.recordFailure({
        state: result.failure.state,
        ...(result.failure.httpStatus === undefined ? {} : { httpStatus: result.failure.httpStatus }),
        ...(result.failure.message === undefined ? {} : { message: result.failure.message }),
        ...(result.failure.retryAfterMs === undefined ? {} : { retryAfterMs: result.failure.retryAfterMs }),
        at: startedAt,
      }, config)
      return
    }

    try {
      this.snapshotValue = parseUsagePayload(result.payload, {
        profileId: profile.id,
        profileName: profile.name,
        now: this.now(),
        quotaSource: config.quotaSource,
      })
    } catch (error) {
      this.recordFailure({
        state: 'bad-shape',
        httpStatus: result.httpStatus,
        message: error instanceof UsagePayloadError ? error.message : 'Usage response could not be interpreted',
        at: startedAt,
      }, config)
      return
    }
    this.fetchedAtValue = this.now()
    this.failures = 0
    this.retryAtValue = null
    this.statusValue = {
      state: 'ok',
      httpStatus: result.httpStatus,
      failures: 0,
      at: startedAt,
    }
  }

  /**
   * Build and store a simulated snapshot.
   *
   * @param config - effective configuration.
   * @param profile - active profile.
   */
  private applyMock(config: ResolvedConfig, profile: ResolvedProfile): void {
    if (config.mockScenario === 'off') return
    const now = this.now()
    this.snapshotValue = mockSnapshot(config.mockScenario, profile, now, config.quotaSource)
    this.fetchedAtValue = now
    this.fetchedProfileId = profile.id
    this.failures = 0
    this.retryAtValue = null
    this.statusValue = { state: 'ok', failures: 0, at: now, message: 'simulated' }
  }

  /**
   * Store a failure without touching the last good snapshot, then schedule the
   * next attempt.
   *
   * @param failure - classified failure facts.
   * @param config - effective configuration at attempt time.
   */
  private recordFailure(
    failure: {
      state: RequestStatus['state']
      httpStatus?: number
      message?: string
      retryAfterMs?: number
      at: number
    },
    config: ResolvedConfig,
  ): void {
    this.failures += 1
    const delay = this.nextDelay(failure.state, config, failure.retryAfterMs)
    this.retryAtValue = failure.at + delay
    this.statusValue = {
      state: failure.state,
      ...(failure.httpStatus === undefined ? {} : { httpStatus: failure.httpStatus }),
      ...(failure.message === undefined ? {} : { message: failure.message }),
      failures: this.failures,
      at: failure.at,
      retryAt: this.retryAtValue,
    }
  }

  /**
   * Decide how long to wait after a failure.
   *
   * @param state - failure class.
   * @param config - effective configuration.
   * @param retryAfterMs - upstream `Retry-After` delay, when present.
   * @returns delay in milliseconds.
   */
  private nextDelay(
    state: RequestStatus['state'],
    config: ResolvedConfig,
    retryAfterMs?: number,
  ): number {
    const intervalMs = config.refreshIntervalSec * 1000
    if (state === 'rate-limited') {
      // `Retry-After` is authoritative and outranks the backoff ceiling, but is
      // still bounded so a misconfigured host cannot park the plugin for days.
      if (retryAfterMs !== undefined) return Math.min(MAX_RETRY_AFTER_MS, Math.max(1000, retryAfterMs))
      return this.backoff(intervalMs)
    }
    if (HOLD_STATES.has(state)) {
      // A bad credential, a missing endpoint, or an unparsable body does not get
      // better every 15 seconds; wait at least one full interval.
      return Math.max(intervalMs, 30_000)
    }
    return this.backoff(this.options.baseBackoffMs ?? DEFAULT_BASE_BACKOFF_MS)
  }

  /**
   * Exponential backoff with bounded jitter.
   *
   * @param base - first step in milliseconds.
   * @returns the delay, capped by `maxBackoffMs`.
   */
  private backoff(base: number): number {
    const exponent = Math.max(0, this.failures - 1)
    const raw = base * 2 ** Math.min(exponent, 16)
    const capped = Math.min(this.maxBackoff(), raw)
    const jitter = 0.8 + this.random() * 0.4
    return Math.round(capped * jitter)
  }

  /** Ceiling shared by every retry path. */
  private maxBackoff(): number {
    return this.options.maxBackoffMs ?? DEFAULT_MAX_BACKOFF_MS
  }

  /**
   * Query a configured profile once without touching the cache, for the
   * settings page's connection test.
   *
   * @param profile - profile to test.
   * @returns the test outcome, including normalized windows on success.
   */
  async test(profile: ResolvedProfile): Promise<ConnectionTestResult> {
    const config = this.options.readConfig()
    const started = this.now()
    let key: string | null
    try {
      key = await this.options.resolveKey(profile.apiKeyRef)
    } catch {
      key = null
    }
    if (key === null || key === '') {
      return {
        ok: false,
        latencyMs: 0,
        state: 'unconfigured',
        message: `Credential ${profile.apiKeyRef} is not configured`,
      }
    }
    const result = await requestUsage({
      url: profile.usageUrl,
      apiKey: key,
      ...(this.options.timeoutMs === undefined ? {} : { timeoutMs: this.options.timeoutMs }),
      ...(this.options.fetchImpl === undefined ? {} : { fetchImpl: this.options.fetchImpl }),
      ...(this.options.userAgent === undefined ? {} : { userAgent: this.options.userAgent }),
      now: this.now,
    })
    if (!result.ok) {
      return {
        ok: false,
        ...(result.failure.httpStatus === undefined ? {} : { httpStatus: result.failure.httpStatus }),
        latencyMs: result.failure.latencyMs,
        state: result.failure.state,
        ...(result.failure.message === undefined ? {} : { message: result.failure.message }),
      }
    }
    try {
      const snapshot = parseUsagePayload(result.payload, {
        profileId: profile.id,
        profileName: profile.name,
        now: this.now(),
        quotaSource: config.quotaSource,
      })
      return {
        ok: true,
        httpStatus: result.httpStatus,
        latencyMs: this.now() - started,
        state: 'ok',
        mode: snapshot.mode,
        planName: snapshot.planName,
        windows: snapshot.windows,
      }
    } catch (error) {
      return {
        ok: false,
        httpStatus: result.httpStatus,
        latencyMs: this.now() - started,
        state: 'bad-shape',
        message: error instanceof Error ? error.message : 'Usage response could not be interpreted',
      }
    }
  }
}

/**
 * Project the windows the panel should show, warning when the preferred source
 * has no data.
 *
 * @param snapshot - normalized snapshot.
 * @returns the windows in canonical order.
 */
export function windowsOf(snapshot: UsageSnapshot | null): readonly QuotaWindow[] {
  return snapshot?.windows ?? []
}
