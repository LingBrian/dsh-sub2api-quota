/**
 * Simulated payloads for the UI harness.
 *
 * Mock mode exists so the liquid level can be checked at 0 %, 25 %, 50 %, 75 %,
 * and 100 % without touching a real account. It is opt-in
 * (`mockScenario` defaults to `off`), every snapshot it produces carries
 * `simulated: true`, and the ball plus the panel render a visible SIMULATED
 * badge so simulated numbers can never be mistaken for real quota.
 */

import type { ResolvedProfile, UsageSnapshot } from './types.ts'
import { parseUsagePayload } from './parse.ts'

/** Supported mock scenarios. */
export type MockScenario = '0' | '25' | '50' | '75' | '100'

/**
 * Build a `quota_limited` payload whose 5h window sits exactly on the requested
 * percentage.
 *
 * @param scenario - used percentage to simulate.
 * @param now - epoch milliseconds used as "now".
 * @returns a payload shaped like a real Sub2API response.
 */
export function mockUsagePayload(scenario: MockScenario, now: number): Record<string, unknown> {
  const percent = Number(scenario)
  const limit5h = 10
  const limit7d = 50
  const quotaLimit = 100
  const used5h = (limit5h * percent) / 100
  const used7d = limit7d * (0.25 + (percent / 100) * 0.5)
  const usedQuota = quotaLimit * (percent / 100)
  const reset5h = new Date(now + 2 * 3600_000 + 13 * 60_000).toISOString()
  const reset7d = new Date(now + 4 * 86_400_000 + 5 * 3600_000).toISOString()
  return {
    mode: 'quota_limited',
    isValid: true,
    status: percent >= 100 ? 'quota_exhausted' : 'active',
    planName: 'SIMULATED / 模拟数据',
    unit: 'USD',
    quota: {
      limit: quotaLimit,
      used: usedQuota,
      remaining: Math.max(0, quotaLimit - usedQuota),
      unit: 'USD',
    },
    remaining: Math.max(0, quotaLimit - usedQuota),
    rate_limits: [
      { window: '5h', limit: limit5h, used: used5h, remaining: Math.max(0, limit5h - used5h), reset_at: reset5h },
      { window: '7d', limit: limit7d, used: used7d, remaining: Math.max(0, limit7d - used7d), reset_at: reset7d },
    ],
    usage: {
      today: { requests: 42, cost: 1.25 },
    },
    mock: true,
  } as Record<string, unknown>
}

/**
 * Normalize a simulated payload into a snapshot.
 *
 * @param scenario - used percentage to simulate.
 * @param profile - profile the snapshot belongs to.
 * @param now - epoch milliseconds used as "now".
 * @param quotaSource - preferred endpoint dimension.
 * @returns the simulated snapshot.
 */
export function mockSnapshot(
  scenario: MockScenario,
  profile: ResolvedProfile,
  now: number,
  quotaSource: 'auto' | 'api-key' | 'subscription' = 'auto',
): UsageSnapshot {
  return parseUsagePayload(mockUsagePayload(scenario, now), {
    profileId: profile.id,
    profileName: profile.name,
    now,
    quotaSource,
    simulated: true,
  })
}
