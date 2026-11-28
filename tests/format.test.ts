/**
 * Formatting primitives shared by the ball and the panel.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  clampPercent, clockTime, countdown, elapsed, formatAmount, formatPercentNumber, liquidColor,
} from '../src/shared/format.ts'

describe('clampPercent', () => {
  it('clamps for display only', () => {
    assert.equal(clampPercent(-12), 0)
    assert.equal(clampPercent(0), 0)
    assert.equal(clampPercent(42.5), 42.5)
    assert.equal(clampPercent(125), 100)
    assert.equal(clampPercent(null), null)
  })
})

describe('formatPercentNumber', () => {
  it('rounds and clamps', () => {
    assert.equal(formatPercentNumber(64.7), '65')
    assert.equal(formatPercentNumber(64.7, 1), '64.7')
    assert.equal(formatPercentNumber(120), '100')
    assert.equal(formatPercentNumber(-3), '0')
    assert.equal(formatPercentNumber(null), null)
  })
})

describe('formatAmount', () => {
  it('formats each unit', () => {
    assert.equal(formatAmount(12.3, 'USD'), '$12.30')
    assert.equal(formatAmount(8, 'CNY'), '¥8.00')
    assert.equal(formatAmount(120, 'CREDITS'), '120.00')
    assert.equal(formatAmount(50, 'PERCENT'), '50.00%')
    assert.equal(formatAmount(3, 'UNKNOWN'), '3.00')
    assert.equal(formatAmount(null, 'USD'), null)
  })
})

describe('countdown', () => {
  const now = Date.UTC(2026, 0, 1, 12, 0, 0)

  it('splits a future instant', () => {
    const parts = countdown('2026-01-02T14:30:15Z', now)
    assert.ok(parts)
    assert.equal(parts.days, 1)
    assert.equal(parts.hours, 2)
    assert.equal(parts.minutes, 30)
    assert.equal(parts.seconds, 15)
    assert.equal(parts.expired, false)
  })

  it('reports an expired instant', () => {
    const parts = countdown('2026-01-01T11:00:00Z', now)
    assert.ok(parts)
    assert.equal(parts.expired, true)
    assert.equal(parts.remainingMs, 0)
  })

  it('returns null when there is no real instant', () => {
    assert.equal(countdown(null, now), null)
    assert.equal(countdown('not a date', now), null)
  })
})

describe('clockTime', () => {
  it('formats HH:MM from any accepted instant', () => {
    const instant = new Date(2026, 0, 1, 9, 5, 0).getTime()
    assert.equal(clockTime(instant), '09:05')
    assert.equal(clockTime(null), null)
  })
})

describe('elapsed', () => {
  it('measures age', () => {
    const parts = elapsed(1_000, 3_600_000 + 1_000)
    assert.equal(parts.hours, 1)
    assert.equal(parts.minutes, 60)
  })

  it('treats an unknown instant as zero', () => {
    assert.equal(elapsed(null, 5).milliseconds, 0)
  })
})

describe('liquidColor', () => {
  it('uses the three bands and a neutral for unknown', () => {
    assert.equal(liquidColor(0), '#22C55E')
    assert.equal(liquidColor(59.9), '#22C55E')
    assert.equal(liquidColor(60), '#EAB308')
    assert.equal(liquidColor(84.9), '#EAB308')
    assert.equal(liquidColor(85), '#EF4444')
    assert.equal(liquidColor(100), '#EF4444')
    assert.equal(liquidColor(null), null)
  })
})
