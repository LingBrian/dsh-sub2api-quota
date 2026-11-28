/**
 * Presentation helpers: turn normalized windows into the exact strings and
 * numbers each surface paints. Kept out of the components so the rules ("the
 * ball shows used percent, the rows show remaining percent", "never invent a
 * reset time") live in one place.
 */

import type {
  PublicConfig, QuotaSource, QuotaWindow, QuotaWindowId, RequestStatus, UsageSnapshot,
} from '../shared/types.ts'
import {
  clampPercent, clockTime, countdown, elapsed, formatAmount, formatPercentNumber,
} from '../shared/format.ts'

/** Translate signature shared by these helpers. */
export type Translate = (key: string, params?: Record<string, string | number>) => string

/** What the ball paints. */
export interface BallReading {
  /** Window the ball reads, when one is available. */
  window: QuotaWindow | null
  /** Its id, used for the window tag. */
  windowId: QuotaWindowId | null
  /** Dimension the window came from, for the accessible name. */
  source: QuotaSource | null
  /** Remaining percentage clamped to `0..100`: the number the ball shows and the level it fills to. */
  level: number | null
  /** Used percentage clamped to `0..100`: drives the liquid color only. */
  used: number | null
  /** Whether the snapshot is simulated. */
  simulated: boolean
}

/**
 * Choose the window the ball reads.
 *
 * The ball shows **remaining** percent (the card's rows do too, so the two never
 * disagree), while its liquid color still follows the original used-percent
 * bands: green below 60 % used, yellow from 60 %, red from 85 %.
 *
 * @param snapshot - latest snapshot, or `null`.
 * @param config - effective configuration.
 * @returns the reading, with `level: null` when no usable window exists.
 */
export function ballReading(snapshot: UsageSnapshot | null, config: PublicConfig): BallReading {
  const empty: BallReading = { window: null, windowId: null, source: null, level: null, used: null, simulated: false }
  if (snapshot === null) return empty

  // `auto` follows the snapshot's 5h-then-1d preference; `5h` refuses to fall
  // back, so a missing 5h window stays a gray N/A instead of borrowing another
  // window's numbers. A wide window (7d/1m) is never a ball candidate, even if a
  // malformed payload names one.
  const preferred = snapshot.preferredWindow
  if (preferred !== '5h' && preferred !== '1d') return { ...empty, simulated: snapshot.simulated }
  if (config.ballMetric === '5h' && preferred !== '5h') return { ...empty, simulated: snapshot.simulated }

  const candidates = snapshot.windows.filter(window => window.window === preferred)
  // An API-key window outranks another dimension carrying the same id, so a 5h
  // key window is never silently replaced by a subscription row.
  const chosen = candidates.find(window => window.source === 'api-key')
    ?? candidates.find(window => window.available)
    ?? null
  if (chosen === null) return { ...empty, simulated: snapshot.simulated }
  return {
    window: chosen,
    windowId: chosen.window,
    source: chosen.source,
    level: clampPercent(chosen.remainingPercent),
    used: clampPercent(chosen.usedPercent),
    simulated: snapshot.simulated,
  }
}

/**
 * Localized window name.
 *
 * @param id - window id.
 * @param t - translator.
 * @returns the label.
 */
export function windowLabel(id: QuotaWindowId, t: Translate): string {
  return t(`window.${id}`)
}

/**
 * Localized source name.
 *
 * @param source - endpoint dimension.
 * @param t - translator.
 * @returns the label.
 */
export function sourceLabel(source: QuotaSource, t: Translate): string {
  return t(`source.${source}`)
}

/**
 * Localized request-state name.
 *
 * @param status - last attempt status.
 * @param t - translator.
 * @returns the label.
 */
export function statusLabel(status: RequestStatus, t: Translate): string {
  return t(`status.${status.state}`)
}

/**
 * Remaining percentage for one row, clamped for display.
 *
 * @param window - normalized window.
 * @returns the percentage, or `null` when the endpoint reports no limit.
 */
export function remainingPercentText(window: QuotaWindow): string | null {
  const percent = formatPercentNumber(window.remainingPercent, 0)
  return percent
}

/**
 * Progress-bar width for one row (remaining, not used).
 *
 * @param window - normalized window.
 * @returns the width in `0..100`, or `null`.
 */
export function remainingBarPercent(window: QuotaWindow): number | null {
  return clampPercent(window.remainingPercent)
}

/**
 * Amount line for one row.
 *
 * @param window - normalized window.
 * @param showAmounts - whether amounts are enabled.
 * @param t - translator.
 * @returns the line, or `null` when it should be omitted.
 */
export function amountsText(window: QuotaWindow, showAmounts: boolean, t: Translate): string | null {
  if (!showAmounts) return null
  if (window.unlimited) return t('quota.unlimited')
  if (window.limit !== null && window.remaining !== null) {
    const remaining = formatAmount(window.remaining, window.unit)
    const limit = formatAmount(window.limit, window.unit)
    if (remaining !== null && limit !== null) return t('quota.amounts', { remaining, limit })
  }
  if (window.remaining !== null) {
    const remaining = formatAmount(window.remaining, window.unit)
    if (remaining !== null) return t('quota.remainderOnly', { remaining })
  }
  return null
}

/**
 * Compress a countdown into the two most significant units.
 *
 * @param parts - countdown parts.
 * @param t - translator.
 * @returns the duration text.
 */
export function durationText(
  parts: { days: number; hours: number; minutes: number; seconds: number },
  t: Translate,
): string {
  if (parts.days > 0) return `${String(parts.days)}${t('unit.day')} ${String(parts.hours)}${t('unit.hour')}`
  if (parts.hours > 0) return `${String(parts.hours)}${t('unit.hour')} ${String(parts.minutes)}${t('unit.minute')}`
  return `${String(parts.minutes)}${t('unit.minute')} ${String(parts.seconds)}${t('unit.second')}`
}

/**
 * Reset line for one row.
 *
 * @param window - normalized window.
 * @param showResetTime - whether countdowns are enabled.
 * @param now - epoch milliseconds.
 * @param t - translator.
 * @returns the line, or `null` when the endpoint provided no instant.
 */
export function resetText(
  window: QuotaWindow,
  showResetTime: boolean,
  now: number,
  t: Translate,
): string | null {
  if (!showResetTime) return null
  const parts = countdown(window.resetAt, now)
  if (parts === null) return null
  if (parts.expired) {
    const clock = clockTime(window.resetAt)
    return clock === null ? null : t('quota.resetAt', { time: clock })
  }
  return t('quota.resetIn', { time: durationText(parts, t) })
}

/**
 * "Updated …" line for the card footer.
 *
 * @param viewAt - epoch milliseconds of the last successful call.
 * @param now - epoch milliseconds.
 * @param t - translator.
 * @returns the line.
 */
export function updatedText(viewAt: number | null, now: number, t: Translate): string {
  if (viewAt === null) return t('panel.updated', { time: t('panel.never') })
  const parts = elapsed(viewAt, now)
  let time: string
  if (parts.minutes < 1) time = `${String(parts.seconds)}${t('unit.second')}`
  else if (parts.hours < 1) time = `${String(parts.minutes)}${t('unit.minute')}`
  else time = `${String(parts.hours)}${t('unit.hour')}`
  return t('panel.updated', { time })
}

/**
 * Whether the snapshot mixes endpoint dimensions.
 *
 * @param snapshot - latest snapshot.
 * @returns true when more than one source is present.
 */
export function hasMixedSources(snapshot: UsageSnapshot | null): boolean {
  if (snapshot === null) return false
  return new Set(snapshot.windows.map(window => window.source)).size > 1
}
