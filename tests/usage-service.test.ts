/**
 * Refresh/cache behaviour: stale cache, last-good retention, `Retry-After`,
 * exponential backoff, request coalescing, credential absence, profile
 * switching, and disposal.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { UsageService } from '../src/host/usage-service.ts'
import type { ResolvedConfig, ResolvedProfile } from '../src/shared/types.ts'
import type { FetchImpl } from '../src/host/http.ts'

const profile: ResolvedProfile = {
  id: 'main',
  name: 'Main',
  baseUrl: 'https://api.example.com',
  usageUrl: 'https://api.example.com/v1/usage',
  apiKeyRef: 'SUB2API_API_KEY',
}

function makeConfig(overrides: Partial<ResolvedConfig> = {}): ResolvedConfig {
  return {
    enabled: true,
    profiles: [profile],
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
    ...overrides,
  }
}

interface Harness {
  service: UsageService
  requests: Array<{ url: string; headers: Record<string, string> }>
  advance: (ms: number) => void
  setConfig: (next: ResolvedConfig) => void
  respond: (response: Response | Error) => void
}

function harness(options: {
  config?: ResolvedConfig
  key?: string | null
  fetchImpl?: FetchImpl
  maxBackoffMs?: number
} = {}): Harness {
  let current = options.config ?? makeConfig()
  let now = 1_000_000
  const requests: Harness['requests'] = []
  let queued: (() => Promise<Response>) | null = null

  const defaultFetch: FetchImpl = async (url) => {
    requests.push({ url, headers: {} })
    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  }

  const fetchImpl: FetchImpl = options.fetchImpl ?? (async (input, init) => {
    requests.push({
      url: String(input),
      headers: Object.fromEntries(new Headers(init.headers as HeadersInit).entries()),
    })
    if (queued !== null) {
      const next = queued
      queued = null
      return next()
    }
    return defaultFetch(input, init)
  })

  const service = new UsageService({
    readConfig: () => current,
    resolveKey: async () => (options.key === undefined ? 'sk-test' : options.key),
    fetchImpl,
    now: () => now,
    random: () => 0.5,
    baseBackoffMs: 2000,
    maxBackoffMs: options.maxBackoffMs ?? 60_000,
  })

  return {
    service,
    requests,
    advance: (ms) => { now += ms },
    setConfig: (next) => { current = next },
    respond: (response) => {
      queued = async () => {
        if (response instanceof Error) throw response
        return response
      }
    },
  }
}

function usageBody(status = 'active'): string {
  return JSON.stringify({
    mode: 'quota_limited',
    isValid: true,
    status,
    unit: 'USD',
    quota: { limit: 100, used: 20, remaining: 80 },
    rate_limits: [{ window: '5h', limit: 10, used: 4, remaining: 6 }],
  })
}

describe('UsageService', () => {
  it('requests immediately and stores the first snapshot', async () => {
    const h = harness({ fetchImpl: async (input, init) => {
      h.requests.push({ url: String(input), headers: Object.fromEntries(new Headers(init.headers as HeadersInit).entries()) })
      return new Response(usageBody(), { status: 200 })
    } })
    await h.service.ensureFresh(true)
    assert.equal(h.requests.length, 1)
    assert.equal(h.requests[0]!.url, 'https://api.example.com/v1/usage')
    assert.equal(h.requests[0]!.headers.authorization, 'Bearer sk-test')
    assert.equal(h.service.status.state, 'ok')
    assert.equal(h.service.snapshot?.windows.length, 2)
  })

  it('serves the cache inside the interval and refreshes after it', async () => {
    let calls = 0
    const h = harness({ fetchImpl: async () => { calls += 1; return new Response(usageBody(), { status: 200 }) } })
    await h.service.ensureFresh(false)
    await h.service.ensureFresh(false)
    assert.equal(calls, 1)
    h.advance(61_000)
    await h.service.ensureFresh(false)
    assert.equal(calls, 2)
  })

  it('keeps the last good snapshot after a failure and marks it stale', async () => {
    let calls = 0
    const h = harness({ fetchImpl: async () => {
      calls += 1
      if (calls === 1) return new Response(usageBody(), { status: 200 })
      return new Response(JSON.stringify({ code: 'upstream_error', message: 'boom' }), { status: 502 })
    } })
    await h.service.ensureFresh(true)
    const first = h.service.snapshot
    assert.ok(first)
    h.advance(61_000)
    await h.service.ensureFresh(false)
    assert.equal(h.service.status.state, 'server-error')
    assert.equal(h.service.status.httpStatus, 502)
    assert.equal(h.service.snapshot, first, 'the snapshot object is untouched')
    assert.equal(h.service.isStale(), true)
  })

  it('never zeroes the snapshot when the request fails before any success', async () => {
    const h = harness({ fetchImpl: async () => new Response('nope', { status: 500 }) })
    await h.service.ensureFresh(true)
    assert.equal(h.service.snapshot, null)
    assert.equal(h.service.status.state, 'server-error')
  })

  it('obeys Retry-After on 429', async () => {
    const h = harness({ fetchImpl: async () => new Response('{}', { status: 429, headers: { 'retry-after': '120' } }) })
    await h.service.ensureFresh(true)
    assert.equal(h.service.status.state, 'rate-limited')
    assert.equal(h.service.retryAt, 1_000_000 + 120_000)
  })

  it('does not retry before the Retry-After window elapses', async () => {
    let calls = 0
    const h = harness({ fetchImpl: async () => {
      calls += 1
      return new Response('{}', { status: 429, headers: { 'retry-after': '30' } })
    } })
    await h.service.ensureFresh(true)
    h.advance(10_000)
    await h.service.ensureFresh(false)
    assert.equal(calls, 1)
    h.advance(25_000)
    await h.service.ensureFresh(false)
    assert.equal(calls, 2)
  })

  it('backs off exponentially on transient errors', async () => {
    let calls = 0
    const h = harness({ fetchImpl: async () => { calls += 1; return new Response('{}', { status: 503 }) } })
    await h.service.ensureFresh(true)
    const first = h.service.retryAt! - 1_000_000
    h.advance(first + 1)
    await h.service.ensureFresh(false)
    const second = h.service.retryAt! - 1_000_000 - first
    assert.equal(calls, 2)
    assert.ok(first >= 2000 && first <= 2400, `first backoff was ${String(first)}`)
    assert.ok(second > first, `second backoff ${String(second)} should exceed ${String(first)}`)
  })

  it('caps the backoff', async () => {
    const h = harness({ maxBackoffMs: 5000, fetchImpl: async () => new Response('{}', { status: 503 }) })
    let lastAttemptAt = 0
    for (let attempt = 0; attempt < 8; attempt += 1) {
      lastAttemptAt = 1_000_000 + attempt * 6000
      await h.service.ensureFresh(true)
      h.advance(6000)
    }
    const delay = h.service.retryAt! - lastAttemptAt
    assert.ok(delay <= 5000 * 1.2, `delay ${String(delay)} should stay near the cap`)
  })

  it('coalesces concurrent requests', async () => {
    let calls = 0
    let release: (() => void) | undefined
    const gate = new Promise<void>((resolve) => { release = resolve })
    const h = harness({ fetchImpl: async () => {
      calls += 1
      await gate
      return new Response(usageBody(), { status: 200 })
    } })
    const first = h.service.ensureFresh(true)
    const second = h.service.ensureFresh(true)
    release?.()
    await Promise.all([first, second])
    assert.equal(calls, 1)
  })

  it('reports an unconfigured credential without any request', async () => {
    const h = harness({ key: null })
    await h.service.ensureFresh(true)
    assert.equal(h.requests.length, 0)
    assert.equal(h.service.status.state, 'unconfigured')
  })

  it('times out a hanging request', async () => {
    const original = globalThis.fetch
    globalThis.fetch = ((input: string, init: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => { reject(new Error('aborted')) })
    })) as typeof fetch
    const fast = new UsageService({
      readConfig: () => makeConfig(),
      resolveKey: async () => 'sk-test',
      timeoutMs: 25,
    })
    try {
      await fast.ensureFresh(true)
    } finally {
      globalThis.fetch = original
      fast.dispose()
    }
    assert.equal(fast.status.state, 'timeout')
  })

  it('drops the result of a request that settles after disposal', async () => {
    let release: (() => void) | undefined
    const gate = new Promise<void>((resolve) => { release = resolve })
    const h = harness({ fetchImpl: async () => {
      await gate
      return new Response(usageBody(), { status: 200 })
    } })
    const pending = h.service.ensureFresh(true)
    h.service.dispose()
    release?.()
    await pending
    assert.equal(h.service.snapshot, null)
  })

  it('refreshes when the active profile changes', async () => {
    const urls: string[] = []
    const other: ResolvedProfile = { ...profile, id: 'other', name: 'Other', usageUrl: 'https://other.example.com/v1/usage' }
    const h = harness({ fetchImpl: async (input) => {
      urls.push(String(input))
      return new Response(usageBody(), { status: 200 })
    } })
    await h.service.ensureFresh(false)
    h.setConfig(makeConfig({ profiles: [profile, other], activeProfileId: 'other' }))
    await h.service.ensureFresh(false)
    assert.equal(urls.length, 2)
    assert.equal(urls[1], 'https://other.example.com/v1/usage')
  })

  it('serves simulated data without touching the network', async () => {
    const h = harness({ config: makeConfig({ mockScenario: '50' }) })
    await h.service.ensureFresh(true)
    assert.equal(h.requests.length, 0)
    assert.equal(h.service.snapshot?.simulated, true)
    const fiveHour = h.service.snapshot?.windows.find(window => window.window === '5h')
    assert.equal(fiveHour?.usedPercent, 50)
  })

  it('reports a connection test without changing the cache', async () => {
    const h = harness({ fetchImpl: async () => new Response(usageBody(), { status: 200 }) })
    const result = await h.service.test(profile)
    assert.equal(result.ok, true)
    assert.equal(result.mode, 'quota_limited')
    assert.equal(result.windows?.length, 2)
    assert.equal(h.service.snapshot, null)
    assert.equal(h.service.fetchedAt, null)
  })

  it('reports a failed connection test with its status', async () => {
    const h = harness({ fetchImpl: async () => new Response(JSON.stringify({ message: 'Invalid API key' }), { status: 401 }) })
    const result = await h.service.test(profile)
    assert.equal(result.ok, false)
    assert.equal(result.state, 'unauthorized')
    assert.equal(result.httpStatus, 401)
    assert.equal(result.message, 'Invalid API key')
  })

  it('clears cached state on invalidate', async () => {
    const h = harness({ fetchImpl: async () => new Response(usageBody(), { status: 200 }) })
    await h.service.ensureFresh(true)
    assert.ok(h.service.snapshot)
    h.service.invalidate()
    assert.equal(h.service.snapshot, null)
    assert.equal(h.service.fetchedAt, null)
  })
})
