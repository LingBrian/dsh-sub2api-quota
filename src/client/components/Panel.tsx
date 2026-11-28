/**
 * The hover card.
 *
 * Rows show **remaining** percent and a remaining bar, while the ball shows
 * **used** percent. Every row that is not a 5h API-key window carries its
 * window name, and a mixed payload labels each row's source instead of blending
 * two dimensions silently.
 */

import * as React from 'react'
import type { PublicConfig, QuotaWindow, UsageView } from '../../shared/types.ts'
import { fallbackConfig } from '../rpc.ts'
import type { BoxSize } from './Ball.tsx'
import {
  amountsText, hasMixedSources, remainingBarPercent, remainingPercentText, resetText,
  sourceLabel, statusLabel, updatedText, windowLabel,
} from '../display.ts'
import type { SurfaceProps } from './contract.ts'
import { QuotaMark, RefreshIcon, SlidersIcon } from './icons.tsx'
import { QuickSettings } from './QuickSettings.tsx'

/** Card width in CSS pixels; also used for placement. */
const PANEL_WIDTH = 262

/** Gap between the ball and the card. */
const PANEL_GAP = 10

/** Minimum distance to the frame edges. */
const EDGE = 8

/** Placement estimate used before the card is measured. */
const HEIGHT_ESTIMATE = 220

/** Additional props the ball passes to its card. */
export interface PanelProps extends SurfaceProps {
  /** Latest Host view. */
  view: UsageView | null
  /** Frame size. */
  box: BoxSize
  /** Ball left edge inside the frame. */
  ballLeft: number
  /** Ball top edge inside the frame. */
  ballTop: number
  /** Ball diameter. */
  ballSize: number
}

/**
 * Clamp a number into a range.
 *
 * @param value - candidate.
 * @param minimum - lower bound.
 * @param maximum - upper bound.
 * @returns the clamped value.
 */
function clamp(value: number, minimum: number, maximum: number): number {
  if (maximum < minimum) return minimum
  return Math.min(Math.max(value, minimum), maximum)
}

/**
 * Bar tone for a remaining percentage.
 *
 * @param remaining - remaining percentage, or `null`.
 * @returns the tone used by the CSS rule.
 */
function barTone(remaining: number | null): 'ok' | 'warn' | 'bad' | undefined {
  if (remaining === null) return undefined
  if (remaining < 5) return 'bad'
  if (remaining < 20) return 'warn'
  return 'ok'
}

/**
 * The hover card.
 *
 * @param props - surface props plus ball geometry.
 * @returns the card element.
 */
export function Panel(props: PanelProps): React.ReactElement {
  const { view, box, ballLeft, ballTop, ballSize, actions, t, useQuota, useI18n } = props
  const quickSettings = useQuota(state => state.quickSettings)
  const fetching = useQuota(state => state.fetching)
  const viewAt = useQuota(state => state.viewAt)
  const [now, setNow] = React.useState(() => Date.now())
  const [height, setHeight] = React.useState(HEIGHT_ESTIMATE)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const titleId = React.useId()

  // A countdown only needs a ticking clock while a real reset instant exists.
  const hasReset = view?.snapshot?.windows.some(window => window.resetAt !== null) === true
  React.useEffect(() => {
    if (!hasReset) return undefined
    const timer = setInterval(() => { setNow(Date.now()) }, 1000)
    return () => { clearInterval(timer) }
  }, [hasReset])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      actions.closePanel()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => { document.removeEventListener('keydown', onKeyDown, true) }
  }, [actions])

  React.useLayoutEffect(() => {
    const element = panelRef.current
    if (element === null) return
    const measured = element.offsetHeight
    setHeight(previous => (Math.abs(previous - measured) < 2 ? previous : measured))
  })

  const config: PublicConfig = view?.config ?? fallbackConfig()
  const snapshot = view?.snapshot ?? null
  const status = view?.status
  const profile = config.profiles.find(candidate => candidate.id === config.activeProfileId) ?? config.profiles[0]
  const profileName = snapshot?.profileName ?? profile?.name ?? t('ball.title')
  const planName = snapshot?.planName ?? profile?.usageUrl ?? ''
  const mixed = hasMixedSources(snapshot)

  const above = ballTop > box.height * 0.55
  const rawTop = above ? ballTop - height - PANEL_GAP : ballTop + ballSize + PANEL_GAP
  const top = clamp(rawTop, EDGE, Math.max(EDGE, box.height - height - EDGE))
  const left = clamp(ballLeft + ballSize / 2 - PANEL_WIDTH / 2, EDGE, Math.max(EDGE, box.width - PANEL_WIDTH - EDGE))

  const notices: React.ReactElement[] = []
  if (snapshot?.simulated === true) {
    notices.push(React.createElement('p', { className: 'sq-notice', 'data-tone': 'warn', key: 'sim' },
      `${t('common.simulated')} — ${t('settings.mockWarn')}`))
  }
  if (snapshot !== null && view?.stale === true && status !== undefined && status.state !== 'ok') {
    notices.push(React.createElement('p', { className: 'sq-notice', 'data-tone': 'warn', key: 'stale' }, t('panel.stale')))
  }
  if (mixed) {
    notices.push(React.createElement('p', { className: 'sq-notice', 'data-tone': 'warn', key: 'mixed' }, t('panel.mixed')))
  }
  if (snapshot !== null && config.ballMetric === '5h' && !snapshot.windows.some(window => window.window === '5h')) {
    notices.push(React.createElement('p', { className: 'sq-notice', key: 'no5h' }, t('panel.no5h')))
  } else if (snapshot !== null && config.ballMetric !== '5h' && snapshot.preferredWindow === null) {
    notices.push(React.createElement('p', { className: 'sq-notice', key: 'noshort' }, t('panel.noShortWindow')))
  }

  const rows = snapshot === null
    ? [React.createElement('div', { className: 'sq-empty', key: 'empty' },
      status === undefined ? t('common.loading') : statusLabel(status, t))]
    : snapshot.windows.map(window => renderWindowRow(window, config, mixed, now, t))

  const footStatus = status === undefined
    ? t('common.loading')
    : status.state === 'ok'
      ? t('status.ok')
      : `${statusLabel(status, t)}${status.httpStatus === undefined ? '' : ` · ${String(status.httpStatus)}`}`
  const footBad = status !== undefined && status.state !== 'ok'

  return React.createElement(
    'div',
    {
      className: 'sq-panel',
      ref: panelRef,
      role: 'dialog',
      'aria-labelledby': titleId,
      'data-motion': config.animateLiquid ? 'on' : 'off',
      'data-mode': 'card',
      style: { left: `${String(Math.round(left))}px`, top: `${String(Math.round(top))}px` },
      onPointerEnter: () => { actions.hoverEnter() },
      onPointerLeave: () => { actions.hoverLeave() },
    },
    React.createElement(
      'div',
      { className: 'sq-panel-head' },
      React.createElement('span', { className: 'sq-mark' }, React.createElement(QuotaMark, { size: 14 })),
      React.createElement(
        'div',
        { className: 'sq-head-text' },
        React.createElement('div', { className: 'sq-title', id: titleId, title: profileName }, profileName),
        React.createElement('div', { className: 'sq-subtitle', title: planName }, planName),
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'sq-icon-button',
          onClick: () => { actions.refresh() },
          title: fetching ? t('panel.refreshing') : t('panel.refresh'),
          'aria-label': fetching ? t('panel.refreshing') : t('panel.refresh'),
          disabled: fetching,
          style: fetching ? { opacity: 0.6 } : undefined,
        },
        React.createElement(RefreshIcon, { size: 14 }),
      ),
    ),
    ...notices,
    quickSettings
      ? React.createElement(QuickSettings, { ...props })
      : React.createElement('div', { className: 'sq-rows' }, ...rows),
    React.createElement(
      'div',
      { className: 'sq-panel-foot' },
      React.createElement('span', { className: 'sq-foot-status', 'data-tone': footBad ? 'bad' : undefined },
        // Without a successful reading there is no "updated" fact to report.
        snapshot === null ? footStatus : `${updatedText(viewAt, now, t)} · ${footStatus}`),
      React.createElement(
        'button',
        {
          type: 'button',
          className: 'sq-text-button',
          onClick: () => { actions.toggleQuickSettings() },
          'aria-pressed': quickSettings,
          title: quickSettings ? t('common.back') : t('panel.settings'),
        },
        quickSettings ? t('common.back') : t('panel.settings'),
      ),
    ),
  )
}

/**
 * One quota window row.
 *
 * @param window - normalized window.
 * @param config - effective configuration.
 * @param mixed - whether the payload mixes dimensions.
 * @param now - epoch milliseconds.
 * @param t - translator.
 * @returns the row element.
 */
function renderWindowRow(
  window: QuotaWindow,
  config: PublicConfig,
  mixed: boolean,
  now: number,
  t: SurfaceProps['t'],
): React.ReactElement {
  const remaining = remainingBarPercent(window)
  const percentText = window.unlimited
    ? '∞'
    : remainingPercentText(window) === null ? t('common.unknown') : `${String(remainingPercentText(window))}%`
  const amounts = amountsText(window, config.showAmounts, t)
  const reset = resetText(window, config.showResetTime, now, t)
  const meta = [amounts, reset].filter((value): value is string => value !== null)

  return React.createElement(
    'div',
    { className: 'sq-row', key: `${window.source}:${window.window}` },
    React.createElement(
      'div',
      { className: 'sq-row-head' },
      React.createElement('span', { className: 'sq-row-name' }, windowLabel(window.window, t)),
      mixed
        ? React.createElement('span', { className: 'sq-row-chip' }, sourceLabel(window.source, t))
        : null,
      React.createElement('span', { className: 'sq-row-value' },
        window.unlimited ? '∞' : t('quota.remaining', { percent: percentText.replace('%', '') })),
    ),
    React.createElement(
      'div',
      {
        className: 'sq-bar',
        role: 'progressbar',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': remaining === null ? undefined : Math.round(remaining),
        'aria-label': windowLabel(window.window, t),
      },
      remaining === null
        ? null
        : React.createElement('div', {
          className: 'sq-bar-fill',
          'data-tone': barTone(remaining),
          style: { width: `${String(remaining)}%` },
        }),
    ),
    meta.length === 0
      ? null
      : React.createElement('div', { className: 'sq-row-meta' },
        ...meta.map((text, index) => React.createElement('span', { key: index }, text))),
  )
}
