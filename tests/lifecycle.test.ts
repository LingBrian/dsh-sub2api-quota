/**
 * Plugin lifecycle: the Host entry registers a refresh timer, the RPC channel,
 * and the settings presentation policy inside owned effects, and unloading the
 * plugin releases every one of them.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { apply, RPC_CHANNEL, type HostContext } from '../src/host/index.ts'
import type { ConnectionService, CredentialProviderService, SettingsFormsService, WebServerService } from '../src/host/index.ts'
import type { RpcHttpRequest, RpcHttpResponse } from '../src/host/rpc-http.ts'

type Disposer = () => void | Promise<void>

/** One captured prefix route. */
interface RouteRecord {
  kind: 'prefix'
  path: string
  handler: (request: RpcHttpRequest, response: RpcHttpResponse) => void | Promise<void>
}

/** One parsed response envelope. */
interface RouteReply {
  status: number
  result: {
    ok: boolean
    value?: unknown
    error?: { code: string; message: string; details: object }
  }
}

/**
 * Drive a captured route with one Connection RPC envelope.
 *
 * @param route - the captured route.
 * @param endpoint - endpoint name.
 * @param payload - endpoint payload.
 * @returns the parsed reply.
 */
async function callRoute(route: RouteRecord, endpoint: string, payload: unknown): Promise<RouteReply> {
  const body = JSON.stringify({ type: 'client-request', rpcId: 'test-rpc-id', method: endpoint, payload })
  let status = 0
  let text = ''
  const response: RpcHttpResponse = {
    writeHead(next: number): void { status = next },
    end(next?: string): void { text = next ?? '' },
  }
  const request: RpcHttpRequest = {
    method: 'POST',
    url: `${RPC_CHANNEL}/${endpoint}`,
    headers: { 'content-type': 'application/json' },
    async *[Symbol.asyncIterator](): AsyncIterator<string> {
      yield body
    },
  }
  await route.handler(request, response)
  if (!text.startsWith('{')) return { status, result: { ok: false, error: { code: 'http', message: text, details: {} } } }
  const parsed = JSON.parse(text) as { result?: RouteReply['result'] }
  return { status, result: parsed.result ?? { ok: false } }
}

interface FakeContextOptions {
  connection?: boolean
  settings?: boolean
  credentials?: CredentialProviderService
}

/** Minimal Cordis stand-in with the ownership semantics the plugin relies on. */
class FakeContext implements HostContext {
  readonly disposers: Disposer[] = []
  readonly events = new Map<string, Array<(...args: unknown[]) => void>>()
  readonly services: Record<string, unknown> = {}
  readonly logger = { info: () => {}, warn: () => {}, error: () => {} }
  readonly fiber = { id: 'fiber' }

  constructor(options: FakeContextOptions) {
    if (options.credentials !== undefined) this.services.credentials = options.credentials
  }

  /** Property reads mirror the real context's service accessors. */
  get credentials(): CredentialProviderService | undefined {
    return this.services.credentials as CredentialProviderService | undefined
  }

  /** Connection host service. */
  get connection(): ConnectionService | undefined {
    return this.services.connection as ConnectionService | undefined
  }

  /** Settings forms service. */
  get settings(): SettingsFormsService | undefined {
    return this.services.settings as SettingsFormsService | undefined
  }

  /** HTTP carrier the RPC prefix route is registered on. */
  get webServer(): WebServerService | undefined {
    return this.services.webServer as WebServerService | undefined
  }

  effect(callback: () => void | Disposer): void {
    const disposer = callback()
    if (typeof disposer === 'function') this.disposers.push(disposer)
  }

  inject(deps: readonly string[], callback: (ctx: HostContext) => void): void {
    if (deps.every(dep => this.services[dep] !== undefined)) callback(this)
  }

  get<T>(name: string): T | undefined {
    return this.services[name] as T | undefined
  }

  on(event: string, listener: (...args: unknown[]) => void): Disposer {
    const list = this.events.get(event) ?? []
    list.push(listener)
    this.events.set(event, list)
    return () => {
      const current = this.events.get(event) ?? []
      this.events.set(event, current.filter(candidate => candidate !== listener))
    }
  }

  emit(event: string, ...args: unknown[]): void {
    for (const listener of this.events.get(event) ?? []) listener(...args)
  }

  async dispose(): Promise<void> {
    for (const disposer of this.disposers.reverse()) await disposer()
  }
}

function memoryCredentials(initial: Record<string, string> = {}): CredentialProviderService & { stored: Map<string, string> } {
  const stored = new Map(Object.entries(initial))
  return {
    stored,
    async resolve(ref) {
      const value = stored.get(ref)
      return value === undefined ? undefined : { value, source: 'stored' }
    },
    async describe(ref) {
      const value = stored.get(ref)
      return {
        configured: value !== undefined,
        writable: true,
        ...(value === undefined ? {} : { source: 'stored', masked: `${value.slice(0, 3)}***` }),
      }
    },
    async set(ref, value) { stored.set(ref, value) },
    async unset(ref) { stored.delete(ref) },
  }
}

const usageBody = JSON.stringify({
  mode: 'quota_limited',
  isValid: true,
  status: 'active',
  unit: 'USD',
  quota: { limit: 100, used: 20, remaining: 80 },
  rate_limits: [{ window: '5h', limit: 10, used: 4, remaining: 6, reset_at: '2026-01-01T13:00:00Z' }],
})

const config = {
  enabled: true,
  profiles: [{ id: 'main', name: 'Main', baseUrl: 'https://api.example.com/v1', apiKeyRef: 'SUB2API_API_KEY' }],
  activeProfileId: 'main',
  refreshIntervalSec: 60,
  ballSize: 36,
  animateLiquid: true,
  showAmounts: true,
  showResetTime: true,
  quotaSource: 'auto',
  language: 'auto',
  ballMetric: '5h',
  mockScenario: 'off',
}

describe('Host plugin lifecycle', () => {
  it('registers a timer, the RPC channel, and the settings policy, then releases them', async () => {
    const originalSetInterval = globalThis.setInterval
    const originalClearInterval = globalThis.clearInterval
    const originalFetch = globalThis.fetch
    const timers: Array<{ fn: () => void; ms: number; cleared: boolean }> = []
    const presentations: Array<{ auto?: boolean }> = []
    let fetched = 0

    globalThis.setInterval = ((fn: () => void, ms?: number) => {
      const record = { fn, ms: ms ?? 0, cleared: false }
      timers.push(record)
      return record as unknown as ReturnType<typeof setInterval>
    }) as typeof setInterval
    globalThis.clearInterval = ((handle: unknown) => {
      const record = handle as { cleared?: boolean }
      if (record !== undefined) record.cleared = true
    }) as typeof clearInterval
    globalThis.fetch = (async () => {
      fetched += 1
      return new Response(usageBody, { status: 200 })
    }) as typeof fetch

    const running = new FakeContext({ credentials: memoryCredentials({ SUB2API_API_KEY: 'sk-live-key' }) })
    // The plugin registers its HTTP prefix route on the web server and leaves
    // authorization to the Connection service.
    const routes: RouteRecord[] = []
    running.services.webServer = {
      register: (route: RouteRecord) => {
        routes.push(route)
        return () => { routes.splice(routes.indexOf(route), 1) }
      },
    }
    let rejectNext: number | undefined
    running.services.connection = {
      requestRejection: () => rejectNext,
    }
    running.services.settings = {
      configure: (presentation: { auto?: boolean }) => {
        presentations.push(presentation)
        return () => {}
      },
    }

    try {
      apply(running, config)
      await new Promise(resolve => setTimeout(resolve, 20))

      // Immediate first request.
      assert.equal(fetched, 1)
      assert.equal(timers.length, 1)
      assert.equal(timers[0]!.ms, 5000)
      assert.equal(routes.length, 1)
      assert.equal(routes[0]!.path, RPC_CHANNEL)
      assert.equal(presentations.length, 1)
      assert.equal(presentations[0]!.auto, false)

      // The channel serves the cached snapshot with browser-safe fields only.
      const usage = await callRoute(routes[0]!, 'usage', {})
      assert.equal(usage.status, 200)
      assert.equal(usage.result.ok, true)
      const view = usage.result.value as {
        snapshot: { windows: unknown[] } | null
        config: { profiles: Array<{ usageUrl: string; credentialConfigured: boolean }> }
        key: { configured: boolean; masked?: string; ref: string }
      }
      assert.ok(view.snapshot)
      assert.equal(view.snapshot.windows.length, 2)
      assert.equal(view.config.profiles[0]!.usageUrl, 'https://api.example.com/v1/usage')
      assert.equal(view.config.profiles[0]!.credentialConfigured, true)
      assert.equal(view.key.configured, true)
      assert.equal(view.key.masked, 'sk-***')
      assert.equal(JSON.stringify(view).includes('sk-live-key'), false, 'the key never crosses the wire')

      // An unauthenticated call never reaches the endpoint handler.
      rejectNext = 401
      const rejected = await callRoute(routes[0]!, 'usage', {})
      assert.equal(rejected.status, 401)
      rejectNext = undefined

      // An unknown endpoint and a foreign credential reference are refused.
      const unknown = await callRoute(routes[0]!, 'nope', {})
      assert.equal(unknown.result.ok, false)
      const foreign = await callRoute(routes[0]!, 'key/set', { ref: 'OTHER_KEY', apiKey: 'x' })
      assert.equal(foreign.result.ok, false)
      assert.equal(foreign.result.error?.code, 'bad-request')

      // A configured reference is written through the credential provider.
      const write = await callRoute(routes[0]!, 'key/set', { ref: 'SUB2API_API_KEY', apiKey: 'sk-rotated' })
      assert.equal(write.result.ok, true)
      assert.equal((running.services.credentials as unknown as { stored: Map<string, string> }).stored.get('SUB2API_API_KEY'), 'sk-rotated')

      // Empty values are refused rather than stored.
      const empty = await callRoute(routes[0]!, 'key/set', { ref: 'SUB2API_API_KEY', apiKey: '   ' })
      assert.equal(empty.result.ok, false)

      // A credential event triggers a refresh through the owned listener.
      const before = fetched
      running.emit('credentials/reference-updated')
      await new Promise(resolve => setTimeout(resolve, 20))
      assert.equal(fetched, before + 1)

      // Unloading releases the timer, the route, and the service.
      await running.dispose()
      assert.equal(timers[0]!.cleared, true)
      assert.equal(routes.length, 0)
      const afterDispose = fetched
      timers[0]!.fn()
      await new Promise(resolve => setTimeout(resolve, 20))
      assert.equal(fetched, afterDispose, 'a scheduled tick after disposal must not fetch')
    } finally {
      globalThis.setInterval = originalSetInterval
      globalThis.clearInterval = originalClearInterval
      globalThis.fetch = originalFetch
    }
  })

  it('stays inert without a connection service and still refreshes', async () => {
    const originalFetch = globalThis.fetch
    let fetched = 0
    globalThis.fetch = (async () => {
      fetched += 1
      return new Response(usageBody, { status: 200 })
    }) as typeof fetch
    const ctx = new FakeContext({ credentials: memoryCredentials({ SUB2API_API_KEY: 'sk' }) })
    try {
      apply(ctx, config)
      await new Promise(resolve => setTimeout(resolve, 20))
      assert.equal(fetched, 1)
      await ctx.dispose()
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
