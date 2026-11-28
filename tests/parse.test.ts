/**
 * `/v1/usage` normalization: both documented modes, every unit, missing
 * windows, unlimited markers, zero limits, over-quota usage, and the rule that
 * a missing reset instant stays missing.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  asNumber, asTimestamp, buildWindow, findWindow, normalizeUnit, normalizeWindowId,
  parseUsagePayload, UsagePayloadError,
} from '../src/shared/parse.ts'
import type { QuotaWindow } from '../src/shared/types.ts'

const context = { profileId: 'p1', profileName: 'Main', now: Date.UTC(2026, 0, 1, 12, 0, 0) }

/** Sub2API `quota_limited` body: a key with a total quota and 5h/7d rate limits. */
const quotaLimited = {
  mode: 'quota_limited',
  isValid: true,
  status: 'active',
  unit: 'USD',
  quota: { limit: 100, used: 25, remaining: 75, unit: 'USD' },
  remaining: 75,
  rate_limits: [
    { window: '5h', limit: 10, used: 4, remaining: 6, window_start: '2026-01-01T08:00:00Z', reset_at: '2026-01-01T13:00:00Z' },
    { window: '7d', limit: 50, used: 39, remaining: 11, window_start: '2025-12-26T00:00:00Z', reset_at: '2026-01-02T00:00:00Z' },
  ],
}

/** Sub2API subscription body: daily/weekly/monthly limits on a group. */
const subscriptionBody = {
  mode: 'unrestricted',
  isValid: true,
  planName: 'Pro',
  unit: 'USD',
  remaining: 7.5,
  subscription: {
    daily_usage_usd: 2.5,
    weekly_usage_usd: 12,
    monthly_usage_usd: 40,
    daily_limit_usd: 10,
    weekly_limit_usd: 50,
    monthly_limit_usd: null,
    weekly_window_start: '2025-12-29T00:00:00Z',
    expires_at: '2026-02-01T00:00:00Z',
  },
}

/** Sub2API wallet body: no key limit, no subscription group. */
const walletBody = {
  mode: 'unrestricted',
  isValid: true,
  planName: '钱包余额',
  unit: 'USD',
  remaining: 12.34,
  balance: 12.34,
}

function windowOf(windows: readonly QuotaWindow[], id: QuotaWindow['window'], source?: 'api-key' | 'subscription' | 'wallet'): QuotaWindow {
  const found = findWindow(windows, id, source)
  assert.ok(found, `expected a ${source ?? 'any'} ${id} window`)
  return found
}

describe('parseUsagePayload — quota_limited', () => {
  it('reads the key total quota, rate limits, and reset instants', () => {
    const snapshot = parseUsagePayload(quotaLimited, context)
    assert.equal(snapshot.mode, 'quota_limited')
    assert.equal(snapshot.quotaState, 'ok')
    assert.equal(snapshot.sources.length, 1)
    assert.equal(snapshot.sources[0], 'api-key')
    assert.equal(snapshot.windows.length, 3)

    const total = windowOf(snapshot.windows, 'total', 'api-key')
    assert.equal(total.limit, 100)
    assert.equal(total.used, 25)
    assert.equal(total.remaining, 75)
    assert.equal(total.usedPercent, 25)
    assert.equal(total.remainingPercent, 75)
    assert.equal(total.resetAt, null)

    const fiveHour = windowOf(snapshot.windows, '5h', 'api-key')
    assert.equal(fiveHour.usedPercent, 40)
    assert.equal(fiveHour.remainingPercent, 60)
    assert.equal(fiveHour.resetAt, '2026-01-01T13:00:00.000Z')

    const sevenDay = windowOf(snapshot.windows, '7d', 'api-key')
    assert.equal(sevenDay.source, 'api-key')
    assert.equal(sevenDay.usedPercent, 78)
  })

  it('keeps canonical window order', () => {
    const snapshot = parseUsagePayload(quotaLimited, context)
    assert.deepEqual(snapshot.windows.map(window => window.window), ['5h', '7d', 'total'])
  })

  it('prefers 5h for the ball when it exists', () => {
    assert.equal(parseUsagePayload(quotaLimited, context).preferredWindow, '5h')
  })

  it('never hands a 7d window to the ball', () => {
    const snapshot = parseUsagePayload({
      ...quotaLimited,
      rate_limits: [quotaLimited.rate_limits[1]],
    }, context)
    assert.equal(findWindow(snapshot.windows, '5h'), undefined)
    // 7d is still parsed and shown on the card, but the ball stops at 1d.
    assert.equal(findWindow(snapshot.windows, '7d')?.usedPercent, 78)
    assert.equal(snapshot.preferredWindow, null)
  })

  it('has no 1m window when only key limits exist', () => {
    const snapshot = parseUsagePayload(quotaLimited, context)
    assert.equal(findWindow(snapshot.windows, '1m'), undefined)
  })

  it('does not invent a reset instant when the endpoint omits one', () => {
    const snapshot = parseUsagePayload({
      ...quotaLimited,
      rate_limits: [{ window: '5h', limit: 10, used: 1, remaining: 9, window_start: '2026-01-01T08:00:00Z' }],
    }, context)
    const fiveHour = windowOf(snapshot.windows, '5h')
    assert.equal(fiveHour.resetAt, null)
  })

  it('accepts a window-keyed rate_limits map', () => {
    const snapshot = parseUsagePayload({
      ...quotaLimited,
      rate_limits: { '5h': { limit: 10, used: 2, remaining: 8 } },
    }, context)
    assert.equal(windowOf(snapshot.windows, '5h').usedPercent, 20)
  })

  it('maps the endpoint status onto the quota state', () => {
    assert.equal(parseUsagePayload({ ...quotaLimited, status: 'quota_exhausted' }, context).quotaState, 'exhausted')
    assert.equal(parseUsagePayload({ ...quotaLimited, status: 'expired' }, context).quotaState, 'expired')
    assert.equal(parseUsagePayload({ ...quotaLimited, status: 'disabled' }, context).quotaState, 'invalid')
  })

  it('flags over-quota usage without clamping the stored value', () => {
    const snapshot = parseUsagePayload({
      ...quotaLimited,
      status: 'active',
      rate_limits: [{ window: '5h', limit: 10, used: 12.5, remaining: 0 }],
    }, context)
    const fiveHour = windowOf(snapshot.windows, '5h')
    assert.equal(fiveHour.used, 12.5)
    assert.equal(fiveHour.usedPercent, 125)
    assert.equal(fiveHour.remainingPercent, 0)
    assert.equal(fiveHour.overQuota, true)
    assert.equal(snapshot.quotaState, 'exhausted')
  })

  it('treats a zero limit as "no limit" instead of 0 %', () => {
    const snapshot = parseUsagePayload({
      mode: 'quota_limited',
      isValid: true,
      unit: 'USD',
      quota: { limit: 0, used: 0, remaining: -1, unit: 'USD' },
    }, context)
    const total = windowOf(snapshot.windows, 'total')
    assert.equal(total.limit, null)
    assert.equal(total.unlimited, true)
    assert.equal(total.usedPercent, null)
    assert.equal(total.remainingPercent, null)
    assert.equal(snapshot.quotaState, 'unlimited')
  })

  it('treats remaining -1 as unlimited', () => {
    const total = buildWindow({ window: 'total', source: 'wallet', limit: null, used: null, remaining: -1, unit: 'USD', resetAt: null })
    assert.equal(total.unlimited, true)
    assert.equal(total.remaining, null)
    assert.equal(total.available, false)
  })

  it('derives the remainder when only limit and used are given', () => {
    const total = buildWindow({ window: 'total', source: 'api-key', limit: 10, used: 3, remaining: null, unit: 'USD', resetAt: null })
    assert.equal(total.remaining, 7)
    assert.equal(total.remainingPercent, 70)
  })
})

describe('parseUsagePayload — subscription', () => {
  it('reads daily and weekly windows and skips an unconfigured monthly limit', () => {
    const snapshot = parseUsagePayload(subscriptionBody, context)
    assert.equal(snapshot.planName, 'Pro')
    assert.equal(snapshot.sources.includes('subscription'), true)
    assert.equal(findWindow(snapshot.windows, '1m'), undefined)

    const daily = windowOf(snapshot.windows, '1d', 'subscription')
    assert.equal(daily.limit, 10)
    assert.equal(daily.used, 2.5)
    assert.equal(daily.usedPercent, 25)
    assert.equal(daily.remaining, 7.5)
    assert.equal(daily.remainingPercent, 75)
    assert.equal(daily.resetAt, null)

    const weekly = windowOf(snapshot.windows, '7d', 'subscription')
    assert.equal(weekly.usedPercent, 24)
    assert.equal(weekly.resetAt, null)
    assert.equal(snapshot.subscriptionExpiresAt, '2026-02-01T00:00:00.000Z')
  })

  it('never presents a subscription window as a 5h window', () => {
    const snapshot = parseUsagePayload(subscriptionBody, context)
    assert.equal(findWindow(snapshot.windows, '5h'), undefined)
    // No 5h window exists, so the ball falls back to the daily subscription
    // window and labels it `1d`; it is never presented as a 5h reading.
    assert.equal(snapshot.preferredWindow, '1d')
  })

  it('reads the daily subscription window when there is no 5h window', () => {
    const snapshot = parseUsagePayload({
      ...subscriptionBody,
      subscription: {
        ...subscriptionBody.subscription,
        monthly_limit_usd: 100,
        monthly_usage_usd: 90,
      },
    }, context)
    // A 1m window at 90 % used is still not the ball's window: 1d wins because
    // it is the short window that exists.
    assert.equal(windowOf(snapshot.windows, '1m', 'subscription').usedPercent, 90)
    assert.equal(snapshot.preferredWindow, '1d')
  })

  it('stops at 1d and never prefers a wide window over it', () => {
    const snapshot = parseUsagePayload({
      ...subscriptionBody,
      subscription: {
        daily_limit_usd: null,
        daily_usage_usd: null,
        weekly_limit_usd: 100,
        weekly_usage_usd: 96,
      },
    }, context)
    assert.equal(findWindow(snapshot.windows, '1d'), undefined)
    assert.equal(findWindow(snapshot.windows, '7d')?.usedPercent, 96)
    assert.equal(snapshot.preferredWindow, null)
  })

  it('prefers the 5h key window over a more-used subscription window', () => {
    const snapshot = parseUsagePayload({
      ...subscriptionBody,
      rate_limits: [
        { window: '5h', limit: 10, used: 1, remaining: 9 },
      ],
    }, context)
    assert.equal(snapshot.preferredWindow, '5h')
  })

  it('supports a monthly limit and labels it 1m', () => {
    const snapshot = parseUsagePayload({
      ...subscriptionBody,
      subscription: { ...subscriptionBody.subscription, monthly_limit_usd: 100, monthly_usage_usd: 40 },
    }, context)
    const monthly = windowOf(snapshot.windows, '1m', 'subscription')
    assert.equal(monthly.limit, 100)
    assert.equal(monthly.usedPercent, 40)
  })

  it('reports unlimited subscriptions without percentages', () => {
    const snapshot = parseUsagePayload({
      mode: 'unrestricted',
      isValid: true,
      planName: 'Unlimited',
      unit: 'USD',
      remaining: -1,
      subscription: {
        daily_usage_usd: 0, weekly_usage_usd: 0, monthly_usage_usd: 0,
        daily_limit_usd: null, weekly_limit_usd: null, monthly_limit_usd: null,
      },
    }, context)
    assert.equal(snapshot.quotaState, 'unlimited')
    const total = windowOf(snapshot.windows, 'total')
    assert.equal(total.unlimited, true)
    assert.equal(total.usedPercent, null)
  })

  it('warns when usage exists for a window with no limit', () => {
    const snapshot = parseUsagePayload({
      ...subscriptionBody,
      subscription: { ...subscriptionBody.subscription, daily_limit_usd: null },
    }, context)
    assert.ok(snapshot.warnings.some(warning => warning.startsWith('usage-without-limit:1d')))
  })
})

describe('parseUsagePayload — wallet', () => {
  it('reads the balance as a total window with no percentage', () => {
    const snapshot = parseUsagePayload(walletBody, context)
    assert.equal(snapshot.mode, 'unrestricted')
    assert.equal(snapshot.planName, '钱包余额')
    assert.equal(snapshot.quotaState, 'ok')
    const total = windowOf(snapshot.windows, 'total', 'wallet')
    assert.equal(total.remaining, 12.34)
    assert.equal(total.limit, null)
    assert.equal(total.usedPercent, null)
    assert.equal(total.available, true)
  })

  it('reports wallet balance without inventing an expiry', () => {
    const snapshot = parseUsagePayload(walletBody, context)
    assert.equal(snapshot.keyExpiresAt, null)
    assert.equal(snapshot.subscriptionExpiresAt, null)
  })
})

describe('parseUsagePayload — units and shapes', () => {
  it('normalizes units', () => {
    assert.equal(normalizeUnit('USD'), 'USD')
    assert.equal(normalizeUnit('usd'), 'USD')
    assert.equal(normalizeUnit('$'), 'USD')
    assert.equal(normalizeUnit('CNY'), 'CNY')
    assert.equal(normalizeUnit('¥'), 'CNY')
    assert.equal(normalizeUnit('credits'), 'CREDITS')
    assert.equal(normalizeUnit('%'), 'PERCENT')
    assert.equal(normalizeUnit(undefined), 'UNKNOWN')
    assert.equal(normalizeUnit('bananas'), 'UNKNOWN')
  })

  it('normalizes window labels', () => {
    assert.equal(normalizeWindowId('5h'), '5h')
    assert.equal(normalizeWindowId(' 5H '), '5h')
    assert.equal(normalizeWindowId('daily'), '1d')
    assert.equal(normalizeWindowId('weekly'), '7d')
    assert.equal(normalizeWindowId('monthly'), '1m')
    assert.equal(normalizeWindowId('total'), 'total')
    assert.equal(normalizeWindowId('90d'), null)
  })

  it('reads numeric strings', () => {
    assert.equal(asNumber('12.5'), 12.5)
    assert.equal(asNumber(' 3 '), 3)
    assert.equal(asNumber('abc'), null)
    assert.equal(asNumber(null), null)
    assert.equal(asNumber(Number.NaN), null)
  })

  it('carries the endpoint unit into every window', () => {
    const snapshot = parseUsagePayload({
      mode: 'quota_limited',
      isValid: true,
      unit: 'CNY',
      quota: { limit: 10, used: 1, remaining: 9 },
    }, context)
    assert.equal(windowOf(snapshot.windows, 'total').unit, 'CNY')
  })

  it('unwraps a data envelope', () => {
    const snapshot = parseUsagePayload({ data: quotaLimited }, context)
    assert.equal(snapshot.windows.length, 3)
  })

  it('rejects a non-object body', () => {
    assert.throws(() => parseUsagePayload([], context), UsagePayloadError)
    assert.throws(() => parseUsagePayload('nope', context), UsagePayloadError)
    assert.throws(() => parseUsagePayload(null, context), UsagePayloadError)
  })

  it('warns instead of throwing when no window can be built', () => {
    const snapshot = parseUsagePayload({ mode: 'unrestricted', isValid: true }, context)
    assert.equal(snapshot.windows.length, 0)
    assert.ok(snapshot.warnings.includes('no-quota-windows'))
    assert.equal(snapshot.preferredWindow, null)
  })

  it('warns on unsupported rate-limit windows', () => {
    const snapshot = parseUsagePayload({
      ...quotaLimited,
      rate_limits: [{ window: '90d', limit: 10, used: 1 }],
    }, context)
    assert.ok(snapshot.warnings.some(warning => warning.startsWith('unsupported-window:90d')))
  })
})

describe('parseUsagePayload — sources', () => {
  it('labels mixed sources when both dimensions exist', () => {
    const snapshot = parseUsagePayload({ ...quotaLimited, subscription: subscriptionBody.subscription }, context)
    assert.ok(snapshot.warnings.includes('mixed-sources'))
    assert.ok(windowOf(snapshot.windows, '5h', 'api-key'))
    assert.ok(windowOf(snapshot.windows, '1d', 'subscription'))
  })

  it('filters to the preferred source', () => {
    const snapshot = parseUsagePayload(
      { ...quotaLimited, subscription: subscriptionBody.subscription },
      { ...context, quotaSource: 'subscription' },
    )
    assert.equal(snapshot.windows.every(window => window.source === 'subscription'), true)
  })

  it('keeps every window when the preferred source has no data', () => {
    const snapshot = parseUsagePayload(quotaLimited, { ...context, quotaSource: 'subscription' })
    assert.equal(snapshot.windows.length, 3)
    assert.ok(snapshot.warnings.includes('source-unavailable:subscription'))
  })
})

describe('timestamps', () => {
  it('accepts ISO strings, epoch seconds, and epoch milliseconds', () => {
    assert.equal(asTimestamp('2026-01-01T00:00:00Z'), '2026-01-01T00:00:00.000Z')
    assert.equal(asTimestamp(1_767_225_600), '2026-01-01T00:00:00.000Z')
    assert.equal(asTimestamp(1_767_225_600_000), '2026-01-01T00:00:00.000Z')
  })

  it('returns null for values it cannot trust', () => {
    assert.equal(asTimestamp('not a date'), null)
    assert.equal(asTimestamp(undefined), null)
    assert.equal(asTimestamp(null), null)
    assert.equal(asTimestamp({}), null)
  })
})
