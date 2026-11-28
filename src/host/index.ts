/**
 * Host half of the Sub2API Quota plugin.
 *
 * Responsibilities kept on this side of the wire:
 * - resolve the credential reference through the profile's credential provider;
 * - call `GET {base}/v1/usage` with a timeout, no redirects, and no other origin;
 * - validate and normalize the payload into `UsageSnapshot`;
 * - cache the last good snapshot, coalesce concurrent requests, and apply
 *   `Retry-After` plus capped exponential backoff;
 * - own the refresh timer;
 * - expose everything through the authenticated `/sub2api-quota` Connection RPC
 *   channel.
 *
 * The browser half never sees a key, a header, or a raw payload.
 */

import { Config, resolveConfig } from './config.ts'
import { CredentialGateway } from './credentials.ts'
import { createRpcHandler, type RpcLogger } from './rpc.ts'
import { serveRpcRequest, type RpcHttpRequest, type RpcHttpResponse } from './rpc-http.ts'
import { UsageService } from './usage-service.ts'
import { PLUGIN_VERSION } from '../shared/version.ts'

export { Config }

/**
 * Format any thrown value for a log line.
 *
 * @param error - rejected value.
 * @returns the message.
 */
export function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error)
}

/** Logical Connection channel owned by this plugin. */
export const RPC_CHANNEL = '/sub2api-quota'

/** How often the refresh timer re-evaluates the cache condition. */
const TICK_MS = 5_000

/** A function that removes a registration. */
export type Disposer = () => void | Promise<void>

/** The subset of the Cordis plugin context this plugin consumes. */
export interface HostContext {
  /**
   * Register one owned effect.
   * @param callback - runs now; returns its cleanup.
   * @param label - diagnostic label.
   */
  effect(callback: () => void | Disposer, label?: string): void
  /**
   * Run `callback` once the listed services are available.
   * @param deps - required service names.
   * @param callback - receives the narrowed child context.
   */
  inject(deps: readonly string[], callback: (ctx: HostContext) => void): void
  /**
   * Read an optional service.
   * @param name - service name such as `connection`.
   * @returns the service, or `undefined`.
   */
  get<T>(name: string): T | undefined
  /**
   * Listen to a Cordis event.
   * @param event - event name.
   * @param listener - handler.
   * @returns the disposer.
   */
  on?(event: string, listener: (...args: unknown[]) => void): Disposer
  /** Profile-scoped logger. */
  logger: RpcLogger
  /** This plugin instance's fiber, used by the settings presentation policy. */
  fiber?: unknown
  /** The Connection host service, present in Web and Desktop compositions. */
  connection?: ConnectionService
  /** The HTTP carrier the browser half is served from. */
  webServer?: WebServerService
  /** The credential provider service. */
  credentials?: CredentialProviderService
  /** The settings forms service. */
  settings?: SettingsFormsService
}

/** Structural view of `ctx.credentials` from `@deepseek-ai/dsh-credentials`. */
export interface CredentialProviderService {
  resolve(ref: string): Promise<{ value: string; source?: string } | undefined>
  describe(ref: string): Promise<{ configured: boolean; source?: string; writable: boolean; masked?: string }>
  set(ref: string, value: string): Promise<void>
  unset(ref: string): Promise<void>
}

/** Structural view of `ctx.connection` from `@deepseek-ai/dsh-client-connection`. */
export interface ConnectionService {
  /**
   * Apply the Host/Origin fence and require an authenticated browser session.
   *
   * @param request - the incoming node request.
   * @returns the rejection status, or `undefined` when the caller may proceed.
   */
  requestRejection(request: unknown): number | undefined
}

/** Structural view of `ctx.webServer` from `@deepseek-ai/dsh-host-webserver`. */
export interface WebServerService {
  /** Register one prefix route; the returned disposer removes it. */
  register(route: {
    kind: 'prefix'
    path: string
    handler: (request: RpcHttpRequest, response: RpcHttpResponse) => void | Promise<void>
  }): () => void
}

/** Structural view of `ctx.settings` from `@deepseek-ai/dsh-settings`. */
export interface SettingsFormsService {
  configure(presentation: { auto?: boolean }, owner: unknown): Disposer
}

/**
 * Host plugin entry.
 *
 * @param ctx - plugin context.
 * @param config - the Loader config row, with volatile references.
 */
export function apply(ctx: HostContext, config: unknown): void {
  const logger: RpcLogger = ctx.logger
  // Property read: a traceable service resolves against the reading context.
  const credentials = new CredentialGateway(() => ctx.credentials)
  const service = new UsageService({
    readConfig: () => resolveConfig(config).config,
    resolveKey: ref => credentials.resolve(ref),
    userAgent: `dsh-sub2api-quota/${PLUGIN_VERSION}`,
  })

  ctx.effect(() => () => { service.dispose() }, 'sub2api-quota: usage service')

  // First load requests immediately.
  void service.ensureFresh(true).catch((error: unknown) => {
    logger.warn('initial refresh failed: %s', error instanceof Error ? error.message : String(error))
  })

  ctx.effect(() => {
    const timer = setInterval(() => {
      void service.ensureFresh(false).catch((error: unknown) => {
        logger.warn('scheduled refresh failed: %s', error instanceof Error ? error.message : String(error))
      })
    }, TICK_MS)
    return () => { clearInterval(timer) }
  }, 'sub2api-quota: refresh timer')

  if (typeof ctx.on === 'function') {
    ctx.effect(() => {
      const off = ctx.on?.('credentials/reference-updated', () => {
        void service.ensureFresh(true).catch((error: unknown) => {
          logger.warn('credential-triggered refresh failed: %s', error instanceof Error ? error.message : String(error))
        })
      })
      return () => { void off?.() }
    }, 'sub2api-quota: credential updates')
  }

  // This plugin ships its own settings page, so the generic schema-driven page
  // is not generated for it.
  const wireSettings = (child: HostContext): void => {
    try {
      // Property reads, not `get`: a traceable service reads `this.ctx` as the
      // consumer, and only property access rebinds it to this injected context.
      const settings = child.settings
      if (settings === undefined) return
      const fiber = ctx.fiber
      if (fiber === undefined) return
      child.effect(() => settings.configure({ auto: false }, fiber), 'sub2api-quota: settings policy')
    } catch (error) {
      logger.error('sub2api-quota: settings policy unavailable: %s', describeError(error))
    }
  }

  const wireRpc = (child: HostContext): void => {
    try {
      const connection = child.connection
      const webServer = child.webServer
      if (connection === undefined || webServer === undefined) return
      const handler = createRpcHandler({
        readRawConfig: () => config,
        credentials,
        service,
        logger,
        version: PLUGIN_VERSION,
      })
      // The route is registered on the carrier directly and the fence stays with
      // `connection.requestRejection`; see rpc-http.ts for why this plugin does
      // not use `connection.rpc.handle` in this DSH release.
      const disposer = webServer.register({
        kind: 'prefix',
        path: RPC_CHANNEL,
        handler: async (request, response) => {
          const rejection = connection.requestRejection(request)
          if (rejection !== undefined) {
            response.writeHead(rejection, { 'content-type': 'text/plain; charset=utf-8' })
            response.end(rejection === 401 ? 'unauthorized' : 'forbidden')
            return
          }
          await serveRpcRequest(request, response, { channel: RPC_CHANNEL, handler })
        },
      })
      child.effect(() => disposer, 'sub2api-quota: RPC route')
    } catch (error) {
      logger.error('sub2api-quota: RPC channel unavailable: %s', describeError(error))
    }
  }

  // The RPC channel is wired first: every browser surface depends on it, so a
  // failure in the optional settings policy must not take it down.
  //
  // `webServer` is declared next to `connection` because the route belongs to
  // the carrier the browser half is served from.
  ctx.inject(['connection', 'webServer'], wireRpc)
  ctx.inject(['settings'], wireSettings)
}

/** Cordis plugin name. */
export const name = 'sub2api-quota'

/**
 * Hard dependency: without a credential provider the plugin can never read a
 * key, so it activates only where one exists. `settings`, `connection`, and
 * `webServer` are injected per feature below, so a Host-only composition still
 * runs the service and simply has no browser channel.
 */
export const inject = ['credentials']
