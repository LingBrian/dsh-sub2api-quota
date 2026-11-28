/**
 * The built browser bundle: registration shape, plugin exports, slot wiring,
 * locale registration, polling, and disposal.
 *
 * This test needs `lib/client.js`, so `npm run build` must run before it.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const bundlePath = path.join(root, 'lib/client.js')

/** One registration submitted to the module loader. */
interface Registration {
  id: string
  factory: (requireModule: (specifier: string) => unknown) => Record<string, unknown>
}

/** The plugin exports a bundle factory must return. */
interface PluginExports {
  name: string
  inject: readonly string[]
  apply: (ctx: unknown) => void
}

/**
 * Execute the bundle against a fake window and return its registration.
 *
 * @returns the captured registration.
 */
function loadBundle(): Registration {
  assert.ok(existsSync(bundlePath), 'lib/client.js is missing: run `npm run build` first')
  const code = readFileSync(bundlePath, 'utf8')
  let captured: Registration | undefined
  const fakeWindow = {
    __ModuleLoader__: {
      load(registration: Registration): void { captured = registration },
    },
  }
  // The bundle is a classic script that only calls window.__ModuleLoader__.load.
  const run = new Function('window', code) as (window: unknown) => void
  run(fakeWindow)
  assert.ok(captured, 'the bundle must register exactly one module')
  return captured
}

/** A recorded slot registration. */
interface SlotRecord {
  key: string
  options: Record<string, unknown>
  component: unknown
}

/** Minimal client context with the same ownership semantics as Cordis. */
class FakeClientContext {
  readonly slots: {
    inject: (key: string, callback: () => void | (() => void)) => void
    register: (options: Record<string, unknown>, component: unknown) => () => void
  }
  readonly services: Record<string, unknown> = {}
  readonly effects: Array<() => void | Promise<void>> = []
  readonly registered: SlotRecord[] = []
  readonly logger = { warn: () => {} }

  constructor() {
    this.slots = {
      inject: (key, callback) => {
        const disposer = callback()
        if (typeof disposer === 'function') this.effects.push(disposer)
        void key
      },
      register: (options, component) => {
        const key = String(options.name)
        this.registered.push({ key, options, component })
        return () => {}
      },
    }
  }

  get<T>(name: string): T | undefined {
    return this.services[name] as T | undefined
  }

  /** Property reads mirror the real client context's service accessors. */
  get locale(): unknown { return this.services.locale }
  /** Connection transport. */
  get connection(): unknown { return this.services.connection }
  /** Settings forms transport. */
  get configForms(): unknown { return this.services.configForms }

  inject(deps: readonly string[], callback: (ctx: FakeClientContext) => void): void {
    if (deps.every(dep => this.services[dep] !== undefined)) callback(this)
  }

  effect(callback: () => void | (() => void)): void {
    const disposer = callback()
    if (typeof disposer === 'function') this.effects.push(disposer)
  }

  async dispose(): Promise<void> {
    for (const disposer of this.effects.reverse()) await disposer()
  }
}

/** Canned Host view so the poll resolves without a real Host. */
function cannedView(): unknown {
  return {
    snapshot: {
      profileId: 'main',
      profileName: 'Main',
      planName: 'Pro',
      mode: 'quota_limited',
      quotaState: 'ok',
      isValid: true,
      windows: [],
      preferredWindow: null,
      subscriptionExpiresAt: null,
      keyExpiresAt: null,
      daysUntilExpiry: null,
      todayCost: null,
      todayRequests: null,
      sources: ['api-key'],
      warnings: [],
      fetchedAt: 1,
      simulated: false,
    },
    status: { state: 'ok', failures: 0, at: 1 },
    stale: false,
    nextRefreshAt: null,
    config: {
      enabled: true,
      profiles: [{
        id: 'main', name: 'Main', baseUrl: 'https://api.example.com',
        usageUrl: 'https://api.example.com/v1/usage', apiKeyRef: 'SUB2API_API_KEY',
        credentialConfigured: true,
      }],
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
    },
    key: { ref: 'SUB2API_API_KEY', configured: true, writable: true },
  }
}

describe('client bundle', () => {
  it('registers one factory whose id is the package name', () => {
    const registration = loadBundle()
    assert.equal(registration.id, 'dsh-sub2api-quota')
    assert.equal(typeof registration.factory, 'function')
  })

  it('materializes the Cordis plugin without a DOM', () => {
    const registration = loadBundle()
    const requireModule = createRequire(import.meta.url)
    const exports = registration.factory(requireModule) as unknown as PluginExports
    assert.equal(exports.name, 'dsh-sub2api-quota')
    assert.deepEqual(exports.inject, ['slots'])
    assert.equal(typeof exports.apply, 'function')
  })

  it('registers the three surfaces, the dictionaries, and the poll timer', async () => {
    const registration = loadBundle()
    const exports = registration.factory(createRequire(import.meta.url)) as unknown as PluginExports

    const originalSetInterval = globalThis.setInterval
    const originalClearInterval = globalThis.clearInterval
    const originalDocument = (globalThis as { document?: unknown }).document
    const timers: Array<{ cleared: boolean }> = []
    globalThis.setInterval = ((fn: () => void) => {
      const record = { fn, cleared: false }
      timers.push(record)
      return record as unknown as ReturnType<typeof setInterval>
    }) as typeof setInterval
    globalThis.clearInterval = ((handle: unknown) => {
      if (handle !== null && typeof handle === 'object') (handle as { cleared?: boolean }).cleared = true
    }) as typeof clearInterval

    const appended: Array<{ removed: boolean }> = []
    ;(globalThis as { document?: unknown }).document = {
      head: {
        appendChild(element: { removed: boolean }): void { appended.push(element) },
      },
      createElement(): { dataset: Record<string, string>; textContent: string; removed: boolean; remove: () => void } {
        const element = {
          dataset: {} as Record<string, string>,
          textContent: '',
          removed: false,
          remove(): void { element.removed = true },
        }
        return element
      },
    }

    const calls: string[] = []
    const dictionaries: Record<string, Record<string, Record<string, string>>> = {}
    const formState = { value: { language: 'auto' }, writable: true, revision: 0 }
    const formListeners = new Set<() => void>()
    const ctx = new FakeClientContext()
    ctx.services.connection = {
      rpc: {
        call: async (channel: string, endpoint: string) => {
          calls.push(`${channel}/${endpoint}`)
          return { ok: true, value: cannedView() }
        },
      },
    }
    ctx.services.locale = {
      getSnapshot: () => ({ active: 'en' }),
      subscribe: () => () => {},
      register: (ns: string, dicts: Record<string, Record<string, string>>) => {
        dictionaries[ns] = dicts
        return () => {}
      },
      bind: (ns: string) => (key: string) => dictionaries[ns]?.['en']?.[key] ?? key,
    }
    const mirrorState = {
      view: { namespaces: [{ ns: 'include:other-plugin' }, { ns: 'include:sub2api-quota' }] },
    }
    const mirrorListeners = new Set<() => void>()
    ctx.services.configForms = {
      describe: () => ({
        getSnapshot: () => mirrorState,
        subscribe: (listener: () => void) => {
          mirrorListeners.add(listener)
          return () => { mirrorListeners.delete(listener) }
        },
      }),
      get: (entryId: string) => {
        // The Loader id of a bundle-inserted row is `<parent>:<row id>`; the
        // client must adopt the served id instead of assuming the row id.
        assert.equal(entryId, 'include:sub2api-quota')
        return {
          getSnapshot: () => formState,
          subscribe: (listener: () => void) => {
            formListeners.add(listener)
            return () => { formListeners.delete(listener) }
          },
          set: async () => true,
          mutate: async () => true,
        }
      },
    }

    try {
      exports.apply(ctx)
      await new Promise(resolve => setTimeout(resolve, 20))

      assert.deepEqual(ctx.registered.map(record => record.key).sort(),
        ['settings.section', 'settings.section.icon', 'shell.overlay'])
      assert.ok(dictionaries['sub2api-quota']?.['en']?.['section.label'] === 'Sub2API quota')
      assert.ok(dictionaries['sub2api-quota']?.['zh']?.['section.label'] === 'Sub2API 额度')
      assert.equal(appended.length, 1)
      assert.equal(timers.length, 1)
      assert.ok(calls.includes('/sub2api-quota/usage'))

      const overlay = ctx.registered.find(record => record.key === 'shell.overlay')!
      const face = (overlay.options.inject as () => Record<string, unknown>)()
      assert.equal(typeof face.t, 'function')
      const t = face.t as (key: string) => string
      assert.equal(t('section.label'), 'Sub2API quota')
      const hooks = face.hooks as { quota: { getSnapshot(): { view: unknown } }; i18n: { getSnapshot(): unknown } }
      assert.ok(hooks.quota.getSnapshot().view !== null, 'the first poll must fill the store')
      assert.ok(hooks.i18n.getSnapshot() !== undefined)

      // Forcing the plugin language swaps the dictionary without a reload.
      formState.value = { language: 'zh' }
      for (const listener of formListeners) listener()
      assert.equal(t('section.label'), 'Sub2API 额度')

      await ctx.dispose()
      assert.equal(timers[0]!.cleared, true)
      assert.equal(appended[0]!.removed, true)
    } finally {
      globalThis.setInterval = originalSetInterval
      globalThis.clearInterval = originalClearInterval
      ;(globalThis as { document?: unknown }).document = originalDocument
    }
  })
})
