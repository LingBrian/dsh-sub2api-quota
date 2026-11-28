/**
 * Wire contract shared by the Host half and the Client half.
 *
 * The Client never receives a credential value, a raw payload, or a request
 * header: `PublicConfig` and `UsageView` below are the complete vocabulary the
 * browser bundle is allowed to see.
 */

/** Where one quota window's numbers come from. */
export type QuotaSource = 'api-key' | 'subscription' | 'wallet'

/** Stable window identity. `1m` is a subscription month, never a rolling 30 days. */
export type QuotaWindowId = '5h' | '1d' | '7d' | '1m' | 'total'

/** Display unit resolved from the endpoint's `unit` field. */
export type QuotaUnit = 'USD' | 'CNY' | 'CREDITS' | 'PERCENT' | 'UNKNOWN'

/** One call window after normalization. */
export interface QuotaWindow {
  /** Call window this row describes. */
  window: QuotaWindowId
  /** Endpoint dimension that produced the row. */
  source: QuotaSource
  /** Configured limit, or `null` when the endpoint declares none. */
  limit: number | null
  /** Reported usage; may exceed `limit` on an over-quota account. */
  used: number | null
  /** Reported or derived remainder. `-1` from Sub2API is normalized to `unlimited`. */
  remaining: number | null
  /** Raw `used / limit * 100`; may be negative or above 100. Clamp for display only. */
  usedPercent: number | null
  /** Raw `remaining / limit * 100`; may be negative or above 100. */
  remainingPercent: number | null
  /** Unit declared by the endpoint for this dimension. */
  unit: QuotaUnit
  /** Real reset instant as ISO-8601, or `null` when the endpoint did not provide one. */
  resetAt: string | null
  /** Whether the row carries a real limit or remainder worth rendering. */
  available: boolean
  /** Whether the endpoint declares this dimension unlimited. */
  unlimited: boolean
  /** Whether reported usage exceeds the configured limit. */
  overQuota: boolean
}

/** Request lifecycle state of the last attempt for the active profile. */
export type RequestState =
  | 'ok'
  | 'unconfigured'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'rate-limited'
  | 'server-error'
  | 'network'
  | 'timeout'
  | 'redirect'
  | 'bad-json'
  | 'bad-shape'

/** Last-attempt facts, including the retry decision that governs the next poll. */
export interface RequestStatus {
  /** Result class of the last attempt. */
  state: RequestState
  /** HTTP status when a response was received. */
  httpStatus?: number
  /** Short, already-sanitized detail for the panel footer. */
  message?: string
  /** Epoch milliseconds before which a new attempt must not start. */
  retryAt?: number
  /** Consecutive failed attempts; reset by success. */
  failures: number
  /** Epoch milliseconds of the attempt this status describes. */
  at: number
}

/** Quota state derived from the endpoint body, independent of transport health. */
export type QuotaState = 'ok' | 'exhausted' | 'expired' | 'invalid' | 'unlimited' | 'unknown'

/** One successful normalization of `GET {base}/v1/usage`. */
export interface UsageSnapshot {
  /** Configured profile the snapshot belongs to. */
  profileId: string
  /** User-visible profile name at fetch time. */
  profileName: string
  /** `planName` from the endpoint, or `null`. */
  planName: string | null
  /** `mode` from the endpoint (`quota_limited`, `unrestricted`, ...). */
  mode: string | null
  /** Derived quota state. */
  quotaState: QuotaState
  /** `isValid` from the endpoint. */
  isValid: boolean
  /** Every normalized window, in canonical order. */
  windows: QuotaWindow[]
  /**
   * Window the ball reads when `ballMetric` is `auto`: the 5h key window when
   * available, otherwise a 1d window, otherwise `null`. Never a 7d or 1m
   * window, so a wide window is never displayed as a short one.
   */
  preferredWindow: QuotaWindowId | null
  /** Subscription expiry reported by the endpoint. */
  subscriptionExpiresAt: string | null
  /** API key expiry reported by the endpoint. */
  keyExpiresAt: string | null
  /** Whole days until key expiry when the endpoint reports it. */
  daysUntilExpiry: number | null
  /** Today's spend when the endpoint's usage summary provides it. */
  todayCost: number | null
  /** Today's request count when available. */
  todayRequests: number | null
  /** Endpoint dimensions observed in this payload. */
  sources: QuotaSource[]
  /** Non-fatal normalization notes for diagnostics. */
  warnings: string[]
  /** Epoch milliseconds when the payload was fetched. */
  fetchedAt: number
  /** Whether the numbers are simulated by the plugin's mock harness. */
  simulated: boolean
}

/** One configured Sub2API endpoint as the browser sees it (no credential). */
export interface PublicProfile {
  /** Stable profile id used by every Host call. */
  id: string
  /** User-visible name. */
  name: string
  /** Normalized base URL (no `/v1`, no trailing slash). */
  baseUrl: string
  /** Fully resolved `.../v1/usage` endpoint. */
  usageUrl: string
  /** Credential reference name, never the value. */
  apiKeyRef: string
  /** Whether the referenced credential currently resolves. */
  credentialConfigured: boolean
  /** Where the value came from (`stored`, `environment`, ...). */
  credentialSource?: string
  /** Provider-supplied masked preview, when the provider offers one. */
  masked?: string
}

/** Browser-visible view of the plugin configuration. */
export interface PublicConfig {
  /** Whether the floating UI is shown. */
  enabled: boolean
  /** Every configured profile. */
  profiles: PublicProfile[]
  /** Active profile id. */
  activeProfileId: string
  /** Auto-refresh interval in seconds. */
  refreshIntervalSec: number
  /** Ball diameter in CSS pixels. */
  ballSize: number
  /** Whether the liquid surface animates. */
  animateLiquid: boolean
  /** Whether amounts are shown next to percentages. */
  showAmounts: boolean
  /** Whether real reset instants are rendered as countdowns. */
  showResetTime: boolean
  /** Which endpoint dimension the panel prefers. */
  quotaSource: 'auto' | 'api-key' | 'subscription'
  /** UI language preference. */
  language: 'auto' | 'en' | 'zh'
  /** Which window the ball reads. */
  ballMetric: '5h' | 'auto'
  /** Active mock scenario, `off` for real requests. */
  mockScenario: 'off' | '0' | '25' | '50' | '75' | '100'
}

/** Status of the credential reference the active profile points at. */
export interface KeyStatus {
  /** Credential reference name. */
  ref: string
  /** Whether the reference currently resolves. */
  configured: boolean
  /** Resolving provider layer. */
  source?: string
  /** Whether this plugin can write the reference. */
  writable: boolean
  /** Provider-supplied masked preview. */
  masked?: string
}

/** Everything the floating UI needs for one paint. */
export interface UsageView {
  /** Latest successful snapshot, or `null` before the first success. */
  snapshot: UsageSnapshot | null
  /** Last attempt's outcome. */
  status: RequestStatus
  /** Whether `snapshot` is older than the configured interval. */
  stale: boolean
  /** Epoch milliseconds of the next scheduled attempt. */
  nextRefreshAt: number | null
  /** Effective configuration. */
  config: PublicConfig
  /** Credential status of the active profile. */
  key: KeyStatus
}

/** The settings page's read model. */
export interface AdminView {
  /** Effective configuration with per-profile credential presence. */
  config: PublicConfig
  /** Active profile's credential status. */
  key: KeyStatus
  /** Last attempt's outcome. */
  status: RequestStatus
  /** Epoch milliseconds of the last success. */
  fetchedAt: number | null
  /** Normalization warnings from the config row. */
  warnings: string[]
  /** Plugin version, for the settings page footer. */
  version: string
}

/** Result of the settings page's connection test. */export interface ConnectionTestResult {
  /** Whether the endpoint answered with a parseable usage payload. */
  ok: boolean
  /** HTTP status when a response arrived. */
  httpStatus?: number
  /** Round-trip duration in milliseconds. */
  latencyMs: number
  /** Outcome class, mirroring `RequestStatus.state`. */
  state: RequestState
  /** Sanitized detail for the settings page. */
  message?: string
  /** `mode` observed in the payload. */
  mode?: string | null
  /** `planName` observed in the payload. */
  planName?: string | null
  /** Normalized windows from the test payload. */
  windows?: QuotaWindow[]
}

/** Payload shape every RPC endpoint validates before touching Host state. */
export type JsonObject = Record<string, unknown>

/** Success/error envelope used by every `/sub2api-quota/*` endpoint. */
export type RpcOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; details: JsonObject } }

/** Effective plugin configuration resolved from the Loader config row. */
export interface ResolvedProfile {
  /** Stable profile id. */
  id: string
  /** User-visible name. */
  name: string
  /** Normalized base URL. */
  baseUrl: string
  /** Resolved usage endpoint. */
  usageUrl: string
  /** Credential reference name. */
  apiKeyRef: string
}

/** Effective plugin configuration used by the Host half. */
export interface ResolvedConfig {
  /** Whether the floating UI is shown. */
  enabled: boolean
  /** Configured profiles; never empty (a default is synthesized). */
  profiles: ResolvedProfile[]
  /** Active profile id; always present in `profiles`. */
  activeProfileId: string
  /** Auto-refresh interval in seconds. */
  refreshIntervalSec: number
  /** Ball diameter in CSS pixels. */
  ballSize: number
  /** Whether the liquid surface animates. */
  animateLiquid: boolean
  /** Whether amounts are shown. */
  showAmounts: boolean
  /** Whether reset countdowns are shown. */
  showResetTime: boolean
  /** Preferred endpoint dimension. */
  quotaSource: 'auto' | 'api-key' | 'subscription'
  /** UI language preference. */
  language: 'auto' | 'en' | 'zh'
  /** Which window the ball reads. */
  ballMetric: '5h' | 'auto'
  /** Active mock scenario. */
  mockScenario: 'off' | '0' | '25' | '50' | '75' | '100'
}

/** Default public Sub2API endpoint offered by the settings page. */
export const DEFAULT_BASE_URL = 'https://api.brl0.top'

/** Default credential reference name. */
export const DEFAULT_CREDENTIAL_REF = 'SUB2API_API_KEY'

/** Default auto-refresh interval. */
export const DEFAULT_REFRESH_SEC = 60

/** Smallest accepted auto-refresh interval. */
export const MIN_REFRESH_SEC = 15

/** Largest accepted auto-refresh interval. */
export const MAX_REFRESH_SEC = 3600

/** Default ball diameter. */
export const DEFAULT_BALL_SIZE = 36

/** Smallest accepted ball diameter. */
export const MIN_BALL_SIZE = 24

/** Largest accepted ball diameter. */
export const MAX_BALL_SIZE = 64

/** Template period of the liquid wave, in viewBox units. */
export const WAVE_PERIOD = 50

/** Id of the single default profile synthesized when the config lists none. */
export const DEFAULT_PROFILE_ID = 'default'

/** Canonical window order used by the panel and by tests. */
export const WINDOW_ORDER: readonly QuotaWindowId[] = ['5h', '1d', '7d', '1m', 'total']

/** Default HTTP timeout for one usage request. */
export const REQUEST_TIMEOUT_MS = 10_000
