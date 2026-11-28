/**
 * Typed wrapper over the Host's `/sub2api-quota` Connection RPC channel.
 *
 * Transport failure and a Host-declared failure are both turned into a thrown
 * `QuotaRpcError` with an already-sanitized message, so callers have one error
 * path.
 */

import type {
  AdminView, ConnectionTestResult, KeyStatus, PublicConfig, RpcOutcome, UsageView,
} from '../shared/types.ts'

/** Logical channel registered by the Host half. */
export const RPC_CHANNEL = '/sub2api-quota'

/** The client-side Connection RPC surface this plugin uses. */
export interface ClientRpcSurface {
  call(
    channel: string,
    endpoint: string,
    payload: unknown,
    signal?: AbortSignal,
  ): Promise<RpcOutcome<unknown>>
}

/** Rejection raised for any failed call. */
export class QuotaRpcError extends Error {
  /** Host-declared code, or `transport`. */
  readonly code: string

  /**
   * @param code - failure class.
   * @param message - sanitized message.
   */
  constructor(code: string, message: string) {
    super(message)
    this.name = 'QuotaRpcError'
    this.code = code
  }
}

/** The plugin's RPC facade. */
export interface QuotaRpc {
  /** Cached view; refreshes only when the Host considers it due. */
  usage(): Promise<UsageView>
  /** Force one refresh, then return the view. */
  refresh(): Promise<UsageView>
  /** Read configuration, credential presence, and diagnostics. */
  admin(): Promise<AdminView>
  /** Store a credential value. */
  setKey(ref: string, apiKey: string): Promise<KeyStatus>
  /** Remove a stored credential value. */
  clearKey(ref: string): Promise<KeyStatus>
  /** Test one configured profile once. */
  test(profileId: string): Promise<ConnectionTestResult>
}

/**
 * Create the RPC facade.
 *
 * @param readSurface - resolves `ctx.connection.rpc`, or `undefined` while the
 * Connection service is not active. Resolved per call so a late service still
 * reaches the surfaces.
 * @returns the facade; every method rejects when Connection is unavailable.
 */
export function createRpc(readSurface: () => ClientRpcSurface | undefined): QuotaRpc {
  const call = async <T>(endpoint: string, payload: unknown): Promise<T> => {
    const surface = readSurface()
    if (surface === undefined) throw new QuotaRpcError('unavailable', 'Connection is not available in this client')
    let result: RpcOutcome<unknown>
    try {
      result = await surface.call(RPC_CHANNEL, endpoint, payload)
    } catch (error) {
      throw new QuotaRpcError('transport', error instanceof Error ? error.message : String(error))
    }
    if (result.ok) return result.value as T
    throw new QuotaRpcError(result.error.code, result.error.message)
  }
  return {
    usage: () => call<UsageView>('usage', {}),
    refresh: () => call<UsageView>('refresh', {}),
    admin: () => call<AdminView>('admin', {}),
    setKey: (ref, apiKey) => call<{ key: KeyStatus }>('key/set', { ref, apiKey }).then(value => value.key),
    clearKey: ref => call<{ key: KeyStatus }>('key/clear', { ref }).then(value => value.key),
    test: profileId => call<ConnectionTestResult>('key/test', { profileId }),
  }
}

/** Effective configuration with defaults, for a first paint before the Host answers. */
export function fallbackConfig(): PublicConfig {
  return {
    enabled: true,
    profiles: [],
    activeProfileId: '',
    refreshIntervalSec: 60,
    ballSize: 36,
    animateLiquid: true,
    showAmounts: true,
    showResetTime: true,
    quotaSource: 'auto',
    language: 'auto',
    ballMetric: 'auto',
    mockScenario: 'off',
  }
}
