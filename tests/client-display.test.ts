/**
 * Display rules shared by the ball and the card, plus settings-namespace
 * resolution.
 *
 * These are the "no fabricated numbers" guarantees: an absent window is N/A, a
 * missing reset instant hides the countdown, and the ball's used percent is
 * never confused with a row's remaining percent.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { PublicConfig, QuotaWindow, UsageSnapshot } from '../src/shared/types.ts'
import { fallbackConfig } from '../src/client/rpc.ts'
import {
  amountsText, ballReading, hasMixedSources, remainingBarPercent, remainingPercentText, resetText,
  statusLabel, windowLabel,
} from '../src/client/display.ts'
import { pickNamespace } from '../src/client/settings-namespace.ts'

/** Translator stub that keeps the key and the parameters visible. */
const t = (key: string, params?: Record<string, string | number>): string =>
  params === undefined ? key : `${key}(${JSON.stringify(params)})`

/**
 * Build one window.
 *
 * @param patch - fields to override.
 * @returns the window.
 */
function windowOf(patch: Partial<QuotaWindow>): QuotaWindow {
  const limit = patch.limit ?? 4
  const used = patch.used ?? 1
  return {
    window: '5h',
    source: 'api-key',
    limit,
    used,
    remaining: limit - used,
    usedPercent: (used / limit) * 100,
    remainingPercent: ((limit - used) / limit) * 100,
    unit: 'USD',
    resetAt: null,
    available: true,
    unlimited: false,
    overQuota: false,
    ...patch,
  }
}

/**
 * Build a snapshot.
 *
 * @param windows - rows to expose.
 * @param patch - fields to override.
 * @returns the snapshot.
 */
function snapshotOf(windows: QuotaWindow[], patch: Partial<UsageSnapshot> = {}): UsageSnapshot {
  return {
    profileId: 'main',
    profileName: 'Main',
    planName: null,
    mode: 'quota_limited',
    quotaState: 'ok',
    isValid: true,
    windows,
    preferredWindow: windows[0]?.window ?? null,
    subscriptionExpiresAt: null,
    keyExpiresAt: null,
    daysUntilExpiry: null,
    todayCost: null,
    todayRequests: null,
    sources: [...new Set(windows.map(window => window.source))],
    warnings: [],
    fetchedAt: 1,
    simulated: false,
    ...patch,
  }
}

/**
 * Build a config.
 *
 * @param patch - fields to override.
 * @returns the config.
 */
function configOf(patch: Partial<PublicConfig> = {}): PublicConfig {
  return { ...fallbackConfig(), ...patch }
}

describe('ballReading', () => {
  it('reads the 5h window remaining percent and fills the liquid to it', () => {
    const reading = ballReading(snapshotOf([windowOf({ used: 2.6, limit: 4 })]), configOf())
    assert.equal(reading.windowId, '5h')
    assert.equal(reading.level, 35)
    // The color band still follows used percent, so green means healthy.
    assert.equal(reading.used, 65)
  })

  it('keeps N/A in strict 5h mode when the endpoint reports no 5h window', () => {
    const snapshot = snapshotOf([windowOf({ window: '1d', source: 'subscription', resetAt: null })], { preferredWindow: '1d' })
    const reading = ballReading(snapshot, configOf({ ballMetric: '5h' }))
    assert.equal(reading.window, null)
    assert.equal(reading.level, null)
    assert.equal(reading.used, null)
  })

  it('never borrows a 7d or 1m window when no 5h or 1d window exists', () => {
    const snapshot = snapshotOf([
      windowOf({ window: '7d', used: 1, limit: 4 }),
      windowOf({ window: '1m', source: 'subscription', used: 3.9, limit: 4 }),
    ], { preferredWindow: null })
    const reading = ballReading(snapshot, configOf())
    assert.equal(reading.window, null)
    assert.equal(reading.level, null)
  })

  it('ignores a payload that still names a wide window', () => {
    const snapshot = snapshotOf([windowOf({ window: '7d' })], { preferredWindow: '7d' })
    assert.equal(ballReading(snapshot, configOf()).level, null)
  })

  it('falls back to the 1d window by default instead of showing N/A', () => {
    // Default configuration: `auto` with no 5h window, so the daily window
    // drives the ball and its window tag.
    const snapshot = snapshotOf([
      windowOf({ window: '1d', source: 'subscription', used: 9, limit: 50 }),
      windowOf({ window: '7d', source: 'subscription', used: 13.2, limit: 200 }),
    ], { preferredWindow: '1d' })
    const reading = ballReading(snapshot, configOf())
    assert.equal(configOf().ballMetric, 'auto')
    assert.equal(reading.windowId, '1d')
    assert.equal(reading.source, 'subscription')
    assert.equal(reading.level, 82)
    assert.equal(reading.used, 18)
  })

  it('prefers an API-key 5h row over another dimension carrying the same id', () => {
    const snapshot = snapshotOf([
      windowOf({ window: '5h', source: 'subscription', used: 4, limit: 4 }),
      windowOf({ window: '5h', source: 'api-key', used: 1, limit: 4 }),
    ])
    const reading = ballReading(snapshot, configOf())
    assert.equal(reading.window?.source, 'api-key')
    assert.equal(reading.level, 75)
  })

  it('has no level before the first successful answer', () => {
    const reading = ballReading(null, configOf())
    assert.equal(reading.level, null)
    assert.equal(reading.windowId, null)
  })

  it('carries the simulated flag through', () => {
    const snapshot = snapshotOf([windowOf({ used: 1, limit: 4 })], { simulated: true })
    assert.equal(ballReading(snapshot, configOf()).simulated, true)
  })
})

describe('row values', () => {
  it('clamps a row bar to 0..100 while keeping the raw percent', () => {
    const over = windowOf({ limit: 4, used: 6, remaining: -2, remainingPercent: -50, usedPercent: 150, overQuota: true })
    assert.equal(remainingBarPercent(over), 0)
    assert.equal(over.remainingPercent, -50)
    const exhausted = windowOf({ limit: 4, used: 4, remaining: 0, remainingPercent: 0 })
    assert.equal(remainingBarPercent(exhausted), 0)
    assert.equal(remainingPercentText(exhausted), '0')
  })

  it('renders N/A instead of a fake percent when the endpoint declares no limit', () => {
    const unlimited = windowOf({ limit: null, used: null, remaining: null, remainingPercent: null, unlimited: true })
    assert.equal(remainingBarPercent(unlimited), null)
    assert.equal(remainingPercentText(unlimited), null)
  })

  it('hides amounts when the setting is off', () => {
    const window = windowOf({ limit: 20, used: 5, remaining: 15 })
    assert.equal(amountsText(window, false, t), null)
    assert.equal(amountsText(window, true, t), 'quota.amounts({"remaining":"$15.00","limit":"$20.00"})')
  })

  it('reports unlimited wording rather than an amount', () => {
    const unlimited = windowOf({ limit: null, remaining: -1, unlimited: true })
    assert.equal(amountsText(unlimited, true, t), 'quota.unlimited')
  })
})

describe('resetText', () => {
  const now = Date.parse('2026-01-01T00:00:00.000Z')

  it('is hidden when the endpoint provides no reset instant', () => {
    assert.equal(resetText(windowOf({ resetAt: null }), true, now, t), null)
  })

  it('is hidden when the user turned countdowns off', () => {
    const window = windowOf({ resetAt: '2026-01-01T02:30:00.000Z' })
    assert.equal(resetText(window, false, now, t), null)
  })

  it('counts down to a real instant', () => {
    const window = windowOf({ resetAt: '2026-01-01T02:30:00.000Z' })
    // The unit suffixes come from the dictionary, so the stub keeps their keys.
    assert.equal(resetText(window, true, now, t), 'quota.resetIn({"time":"2unit.hour 30unit.minute"})')
  })

  it('shows the clock time once the instant has passed', () => {
    const window = windowOf({ resetAt: '2025-12-31T23:00:00.000Z' })
    const text = resetText(window, true, now, t)
    assert.ok(text?.startsWith('quota.resetAt('), String(text))
  })
})

describe('labels', () => {
  it('maps windows and statuses through the dictionary', () => {
    assert.equal(windowLabel('1m', t), 'window.1m')
    assert.equal(statusLabel({ state: 'rate-limited', failures: 2, at: 0 }, t), 'status.rate-limited')
  })

  it('detects a payload that mixes dimensions', () => {
    assert.equal(hasMixedSources(snapshotOf([windowOf({})])), false)
    assert.equal(hasMixedSources(snapshotOf([
      windowOf({ window: '5h', source: 'api-key' }),
      windowOf({ window: '1m', source: 'subscription' }),
    ])), true)
  })
})

describe('pickNamespace', () => {
  it('adopts the id a bundle patch produces', () => {
    assert.equal(pickNamespace({ namespaces: [{ ns: 'include:other' }, { ns: 'include:sub2api-quota' }] }),
      'include:sub2api-quota')
  })

  it('accepts a directly inserted row', () => {
    assert.equal(pickNamespace({ namespaces: [{ ns: 'sub2api-quota' }] }), 'sub2api-quota')
  })

  it('prefers the exact id over a suffixed one', () => {
    assert.equal(pickNamespace({
      namespaces: [{ ns: 'include:sub2api-quota' }, { ns: 'sub2api-quota' }],
    }), 'sub2api-quota')
  })

  it('returns undefined before the Host serves the namespace', () => {
    assert.equal(pickNamespace(undefined), undefined)
    assert.equal(pickNamespace({ namespaces: [{ ns: 'include:other' }] }), undefined)
  })
})
