/**
 * Host RPC endpoints of the `/sub2api-quota` channel.
 *
 * The channel is registered through `ctx.connection.rpc.handle()`: the
 * Connection Host half authenticates the caller (browser cookie or API peer)
 * before dispatch, so these endpoints are same-origin, authenticated, and
 * unreachable from another origin. No endpoint accepts a URL: the endpoint is
 * always the one resolved from the Host-side configuration row, which keeps the
 * plugin from becoming an open proxy.
 */

import type {
  AdminView,
  JsonObject,
  KeyStatus,
  PublicConfig,
  RequestStatus,
  ResolvedConfig,
  UsageView,
} from '../shared/types.ts'
import { activeProfileOf, resolveConfig } from './config.ts'
import type { CredentialGateway } from './credentials.ts'
import type { UsageService } from './usage-service.ts'

/** Minimal logger surface used by the RPC layer. */
export interface RpcLogger {
  info(...args: unknown[]): void
  warn(...args: unknown[]): void
  error(...args: unknown[]): void
}

/** Inputs every endpoint needs. */
export interface RpcDeps {
  /** Read the raw Loader config row (volatile references included). */
  readRawConfig: () => unknown
  /** The plugin's credential gateway. */
  credentials: CredentialGateway
  /** The cache/refresh service. */
  service: UsageService
  /** Plugin logger. */
  logger: RpcLogger
  /** Plugin version reported to the settings page. */
  version: string
}

/** One endpoint's decoded result, before transport framing. */
export type EndpointResult =
  | { ok: true; value: unknown }
  | { ok: false; error: { code: string; message: string; details: JsonObject } }

/** Largest credential value the plugin accepts. */
const MAX_KEY_CHARS = 4096

/**
 * Reject a non-object payload.
 *
 * @param payload - decoded payload.
 * @returns the payload as a record.
 */
function asRecord(payload: unknown): Record<string, unknown> {
  if (payload === undefined || payload === null) return {}
  if (typeof payload !== 'object' || Array.isArray(payload)) throw new TypeError('Payload must be an object')
  return payload as Record<string, unknown>
}

/**
 * Read a required string member.
 *
 * @param record - payload record.
 * @param key - member name.
 * @returns the string.
 */
function requireString(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  if (typeof value !== 'string' || value.trim() === '') throw new TypeError(`"${key}" must be a non-empty string`)
  return value
}

/**
 * Compose the browser-visible configuration, resolving each profile's
 * credential presence.
 *
 * @param config - effective configuration.
 * @param credentials - credential gateway.
 * @returns the public configuration.
 */
export async function publicConfigOf(
  config: ResolvedConfig,
  credentials: CredentialGateway,
): Promise<PublicConfig> {
  const profiles = await Promise.all(config.profiles.map(async profile => {
    const status = await credentials.describe(profile.apiKeyRef)
    return {
      id: profile.id,
      name: profile.name,
      baseUrl: profile.baseUrl,
      usageUrl: profile.usageUrl,
      apiKeyRef: profile.apiKeyRef,
      credentialConfigured: status.configured,
      ...(status.source === undefined ? {} : { credentialSource: status.source }),
      ...(status.masked === undefined ? {} : { masked: status.masked }),
    }
  }))
  return {
    enabled: config.enabled,
    profiles,
    activeProfileId: config.activeProfileId,
    refreshIntervalSec: config.refreshIntervalSec,
    ballSize: config.ballSize,
    animateLiquid: config.animateLiquid,
    showAmounts: config.showAmounts,
    showResetTime: config.showResetTime,
    quotaSource: config.quotaSource,
    language: config.language,
    ballMetric: config.ballMetric,
    mockScenario: config.mockScenario,
  }
}

/**
 * Build one `/sub2api-quota` endpoint handler.
 *
 * @param deps - configuration, credentials, cache, and logger.
 * @returns the Connection RPC handler.
 */
export function createRpcHandler(
  deps: RpcDeps,
): (endpoint: string, payload: unknown) => Promise<EndpointResult> {
  const view = async (force: boolean, payload: unknown): Promise<UsageView> => {
    const record = asRecord(payload)
    await deps.service.ensureFresh(force || record.force === true)
    const { config } = resolveConfig(deps.readRawConfig())
    const profile = activeProfileOf(config)
    const key = await deps.credentials.describe(profile.apiKeyRef)
    const snapshot = deps.service.snapshot
    const intervalMs = config.refreshIntervalSec * 1000
    const fetchedAt = deps.service.fetchedAt
    return {
      snapshot,
      status: deps.service.status,
      // "Stale" only describes an aged *successful* snapshot; with no snapshot
      // at all there is nothing outdated to warn about.
      stale: snapshot !== null && deps.service.isStale(),
      nextRefreshAt: deps.service.retryAt
        ?? (fetchedAt === null ? null : fetchedAt + intervalMs),
      config: await publicConfigOf(config, deps.credentials),
      key,
    }
  }

  return async (endpoint, payload) => {
    try {
      switch (endpoint) {
        case 'usage':
          return { ok: true, value: await view(false, payload) }
        case 'refresh':
          return { ok: true, value: await view(true, payload) }
        case 'admin': {
          asRecord(payload)
          const resolved = resolveConfig(deps.readRawConfig())
          const profile = activeProfileOf(resolved.config)
          const key = await deps.credentials.describe(profile.apiKeyRef)
          const admin: AdminView = {
            config: await publicConfigOf(resolved.config, deps.credentials),
            key,
            status: deps.service.status,
            fetchedAt: deps.service.fetchedAt,
            warnings: resolved.warnings,
            version: deps.version,
          }
          return { ok: true, value: admin }
        }
        case 'key/set': {
          const record = asRecord(payload)
          const ref = requireString(record, 'ref')
          const apiKey = requireString(record, 'apiKey')
          if (apiKey.length > MAX_KEY_CHARS) {
            return { ok: false, error: { code: 'bad-request', message: 'Credential value is too long', details: {} } }
          }
          const allowed = resolveConfig(deps.readRawConfig()).config.profiles.map(profile => profile.apiKeyRef)
          if (!allowed.includes(ref)) {
            return {
              ok: false,
              error: { code: 'bad-request', message: 'Credential reference is not used by any configured profile', details: {} },
            }
          }
          const key = await deps.credentials.set(ref, apiKey)
          deps.logger.info('stored credential for %s', ref)
          await deps.service.ensureFresh(true)
          return { ok: true, value: { key } }
        }
        case 'key/clear': {
          const record = asRecord(payload)
          const ref = requireString(record, 'ref')
          const allowed = resolveConfig(deps.readRawConfig()).config.profiles.map(profile => profile.apiKeyRef)
          if (!allowed.includes(ref)) {
            return {
              ok: false,
              error: { code: 'bad-request', message: 'Credential reference is not used by any configured profile', details: {} },
            }
          }
          const key = await deps.credentials.clear(ref)
          deps.logger.info('cleared credential for %s', ref)
          await deps.service.ensureFresh(true)
          return { ok: true, value: { key } }
        }
        case 'key/test': {
          const record = asRecord(payload)
          const profileId = requireString(record, 'profileId')
          const resolved = resolveConfig(deps.readRawConfig())
          const profile = resolved.config.profiles.find(candidate => candidate.id === profileId)
          if (profile === undefined) {
            return { ok: false, error: { code: 'bad-request', message: 'Unknown profile', details: {} } }
          }
          const result = await deps.service.test(profile)
          return { ok: true, value: result }
        }
        default:
          return { ok: false, error: { code: 'not-found', message: `Unknown endpoint ${endpoint}`, details: {} } }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      deps.logger.warn('rpc %s failed: %s', endpoint, message)
      return { ok: false, error: { code: 'internal', message, details: {} } }
    }
  }
}
