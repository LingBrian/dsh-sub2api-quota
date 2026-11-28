/**
 * Locale-neutral formatting helpers shared by the ball, the panel, and the
 * settings page. Localization happens in the client dictionary; these helpers
 * only turn numbers and instants into stable primitives.
 */

import type { QuotaUnit } from './types.ts'

/** Field width used by the panel's countdown rows. */
export interface CountdownParts {
  /** Whole days remaining. */
  days: number
  /** Whole hours remaining after `days`. */
  hours: number
  /** Whole minutes remaining after `hours`. */
  minutes: number
  /** Whole seconds remaining after `minutes`. */
  seconds: number
  /** Milliseconds remaining; `0` once expired. */
  remainingMs: number
  /** Whether the target instant has passed. */
  expired: boolean
}

/**
 * Clamp a percentage for display. Stored values stay raw; only the paint is
 * clamped.
 *
 * @param value - raw percentage.
 * @returns the value inside `0..100`, or `null`.
 */
export function clampPercent(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  if (value <= 0) return 0
  if (value >= 100) return 100
  return value
}

/**
 * Format a percentage without its sign.
 *
 * @param value - raw percentage.
 * @param digits - fraction digits, default 0.
 * @returns formatted number such as `65` or `12.5`, or `null` when unknown.
 */
export function formatPercentNumber(value: number | null | undefined, digits = 0): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  const bounded = Math.min(100, Math.max(0, value))
  return bounded.toFixed(digits)
}

/**
 * Format an amount for the active unit.
 *
 * @param value - amount, may be negative.
 * @param unit - resolved unit.
 * @param digits - fraction digits, default 2.
 * @returns display text such as `$12.34`, `¥8.00`, `120 credits`.
 */
export function formatAmount(value: number | null | undefined, unit: QuotaUnit, digits = 2): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  const magnitude = value.toFixed(digits)
  switch (unit) {
    case 'USD':
      return `$${magnitude}`
    case 'CNY':
      return `¥${magnitude}`
    case 'CREDITS':
      return `${magnitude}`
    case 'PERCENT':
      return `${magnitude}%`
    default:
      return magnitude
  }
}

/**
 * Split the interval until an instant into display parts.
 *
 * @param target - ISO-8601 instant, or `null` when the endpoint gave none.
 * @param now - epoch milliseconds used as "now".
 * @returns countdown parts, or `null` when there is no real instant.
 */
export function countdown(target: string | null, now: number): CountdownParts | null {
  if (target === null) return null
  const millis = Date.parse(target)
  if (!Number.isFinite(millis)) return null
  const remainingMs = millis - now
  if (remainingMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, remainingMs: 0, expired: true }
  }
  const totalSeconds = Math.floor(remainingMs / 1000)
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    remainingMs,
    expired: false,
  }
}

/**
 * Render the local wall-clock time of an instant as `HH:MM`.
 *
 * @param instant - ISO-8601 instant or epoch milliseconds.
 * @returns `HH:MM`, or `null` when the instant is unusable.
 */
export function clockTime(instant: string | number | null): string | null {
  if (instant === null) return null
  const millis = typeof instant === 'number' ? instant : Date.parse(instant)
  if (!Number.isFinite(millis)) return null
  const date = new Date(millis)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

/** Elapsed-time buckets the footer renders. */
export interface ElapsedParts {
  /** Milliseconds since the instant; `0` when unknown. */
  milliseconds: number
  /** Whole seconds elapsed. */
  seconds: number
  /** Whole minutes elapsed. */
  minutes: number
  /** Whole hours elapsed. */
  hours: number
}

/**
 * Measure the interval since an instant.
 *
 * @param since - epoch milliseconds, or `null`.
 * @param now - epoch milliseconds used as "now".
 * @returns elapsed parts; all zero when the instant is unknown.
 */
export function elapsed(since: number | null, now: number): ElapsedParts {
  if (since === null || !Number.isFinite(since)) {
    return { milliseconds: 0, seconds: 0, minutes: 0, hours: 0 }
  }
  const milliseconds = Math.max(0, now - since)
  return {
    milliseconds,
    seconds: Math.floor(milliseconds / 1000),
    minutes: Math.floor(milliseconds / 60_000),
    hours: Math.floor(milliseconds / 3_600_000),
  }
}

/**
 * Liquid color for a used percentage, per the product's three bands.
 *
 * @param usedPercent - raw used percentage, or `null` when unknown.
 * @returns the CSS color token value, or `null` for the unknown state.
 */
export function liquidColor(usedPercent: number | null): string | null {
  if (usedPercent === null || !Number.isFinite(usedPercent)) return null
  if (usedPercent < 60) return '#22C55E'
  if (usedPercent < 85) return '#EAB308'
  return '#EF4444'
}
