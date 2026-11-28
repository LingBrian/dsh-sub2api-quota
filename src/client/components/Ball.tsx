/**
 * The floating liquid ball.
 *
 * A real circular liquid gauge, not a ring: an SVG circle clip holds a body of
 * liquid whose surface sits at the used percentage, with a slow wave on top and
 * a 300 ms transition on level changes. The ball reads **used** percent while the
 * card's rows read **remaining** percent; the two meanings are never mixed.
 */

import * as React from 'react'
import type { QuotaWindowId, PublicConfig, UsageView } from '../../shared/types.ts'
import { WAVE_PERIOD } from '../../shared/types.ts'
import { fallbackConfig } from '../rpc.ts'
import type { BallPosition } from '../store.ts'
import { ballReading, sourceLabel } from '../display.ts'
import { liquidColor } from '../../shared/format.ts'
import type { SurfaceProps } from './contract.ts'
import { Panel } from './Panel.tsx'

/** Ball diameter bounds, mirrored from the Host schema. */
const MIN_SIZE = 24
const MAX_SIZE = 64

/** Default gap to the right and bottom edges of the frame. */
const EDGE_RIGHT = 20
const EDGE_BOTTOM = 24

/** Keep the ball fully inside the frame. */
const DRAG_INSET = 4

/** Movement below this many pixels counts as a click, not a drag. */
const DRAG_THRESHOLD = 4

/** Container geometry in CSS pixels. */
export interface BoxSize {
  width: number
  height: number
}

/**
 * Build the liquid surface: a periodic quadratic wave whose crests sit on
 * `baseline` and whose body extends far below, so a horizontal shift of one
 * period loops seamlessly.
 *
 * @param baseline - y of the still-water line inside the `0..100` viewBox.
 * @param amplitude - crest/trough offset.
 * @param from - leftmost x the path must cover.
 * @param to - rightmost x the path must cover.
 * @returns the SVG path data.
 */
export function wavePath(baseline: number, amplitude: number, from = -100, to = 200): string {
  const step = WAVE_PERIOD / 2
  const segments: string[] = []
  let index = 0
  for (let x = from; x < to; x += step) {
    const controlX = x + step / 2
    const controlY = baseline + (index % 2 === 0 ? -amplitude : amplitude)
    segments.push(`Q ${String(controlX)} ${String(controlY)} ${String(x + step)} ${String(baseline)}`)
    index += 1
  }
  return `M ${String(from)} ${String(baseline)} ${segments.join(' ')} L ${String(to)} 130 L ${String(from)} 130 Z`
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
 * Measure the overlay layer so the ball and the card can be clamped to it.
 *
 * @param ref - the wrapper element.
 * @returns the observable box size.
 */
function useBoxSize(ref: React.RefObject<HTMLDivElement | null>): BoxSize {
  const [size, setSize] = React.useState<BoxSize>({ width: 0, height: 0 })
  React.useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return undefined
    const measure = (): void => {
      setSize(previous => {
        const next = { width: element.clientWidth, height: element.clientHeight }
        return previous.width === next.width && previous.height === next.height ? previous : next
      })
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
    observer?.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref])
  return size
}

/** Text color that stays legible over the current fill. */
function labelColor(level: number | null, fill: string | null): string {
  if (fill === null || level === null || level < 48) return 'var(--dsw-alias-label-primary, #1f2329)'
  if (fill === '#22C55E' || fill === '#EF4444') return '#ffffff'
  return '#3b2f00'
}

/**
 * The floating ball plus its hover card.
 *
 * @param props - surface props from the inject face.
 * @returns the overlay content.
 */
export function Ball(props: SurfaceProps): React.ReactElement | null {
  const { useQuota, useI18n, actions, t } = props
  const view = useQuota(state => state.view)
  const position = useQuota(state => state.position)
  const panel = useQuota(state => state.panel)
  // Re-render on language changes even though `t` closes over the runtime.
  useI18n(snapshot => snapshot.revision)

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const box = useBoxSize(rootRef)
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `sq-clip-${uid}`

  const [dragging, setDragging] = React.useState(false)
  const dragRef = React.useRef<{ pointerX: number; pointerY: number; originX: number; originY: number; moved: boolean } | null>(null)
  const lastPosition = React.useRef<BallPosition | null>(null)
  const suppressClick = React.useRef(false)

  const config: PublicConfig = view?.config ?? fallbackConfig()
  const size = clamp(config.ballSize, MIN_SIZE, MAX_SIZE)
  const snapshot = view?.snapshot ?? null
  const reading = ballReading(snapshot, config)
  // The ball reads *remaining*: the number and the liquid level agree. Its color
  // is the health signal, so it follows the used percentage's original bands
  // (green under 60 % used, yellow from 60 %, red from 85 %).
  const level = reading.level
  const fill = liquidColor(reading.used)
  const motion = config.animateLiquid ? 'on' : 'off'

  const maxX = Math.max(DRAG_INSET, box.width - size - DRAG_INSET)
  const maxY = Math.max(DRAG_INSET, box.height - size - DRAG_INSET)
  const ballLeft = position === null ? box.width - EDGE_RIGHT - size : clamp(position.x, DRAG_INSET, maxX)
  const ballTop = position === null ? box.height - EDGE_BOTTOM - size : clamp(position.y, DRAG_INSET, maxY)

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (event.button !== 0) return
    const element = rootRef.current
    if (element === null) return
    const root = element.getBoundingClientRect()
    const own = event.currentTarget.getBoundingClientRect()
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      originX: own.left - root.left,
      originY: own.top - root.top,
      moved: false,
    }
    lastPosition.current = { x: own.left - root.left, y: own.top - root.top }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>): void => {
    const drag = dragRef.current
    if (drag === null) return
    const dx = event.clientX - drag.pointerX
    const dy = event.clientY - drag.pointerY
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!drag.moved) {
      drag.moved = true
      setDragging(true)
    }
    const next: BallPosition = {
      x: clamp(drag.originX + dx, DRAG_INSET, maxX),
      y: clamp(drag.originY + dy, DRAG_INSET, maxY),
    }
    lastPosition.current = next
    actions.moveTo(next)
  }

  const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>): void => {
    const drag = dragRef.current
    dragRef.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (drag?.moved === true && lastPosition.current !== null) {
      suppressClick.current = true
      actions.commitPosition(lastPosition.current)
    }
  }

  const onClick = (): void => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    actions.clickBall()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    const step = event.shiftKey ? 16 : 8
    let next: BallPosition | null = null
    if (event.key === 'ArrowLeft') next = { x: clamp(ballLeft - step, DRAG_INSET, maxX), y: ballTop }
    else if (event.key === 'ArrowRight') next = { x: clamp(ballLeft + step, DRAG_INSET, maxX), y: ballTop }
    else if (event.key === 'ArrowUp') next = { x: ballLeft, y: clamp(ballTop - step, DRAG_INSET, maxY) }
    else if (event.key === 'ArrowDown') next = { x: ballLeft, y: clamp(ballTop + step, DRAG_INSET, maxY) }
    if (next === null) return
    event.preventDefault()
    actions.commitPosition(next)
  }

  if (!config.enabled) return null

  const label = level === null ? t('common.unknown') : `${String(Math.round(level))}%`
  const windowTag = reading.windowId === null ? null : t(`tag.${reading.windowId}`)
  const sourceName = reading.source === null ? null : sourceLabel(reading.source, t)
  const detail = windowTag === null || sourceName === null
    ? t('ball.title')
    : t('ball.titleDetail', {
      window: windowTag,
      source: sourceName,
      percent: level === null ? t('common.unknown') : `${String(Math.round(level))}%`,
    })
  const aria = reading.simulated
    ? `${t('ball.ariaSimulated')} — ${detail}`
    : detail
  const showWindowTag = reading.windowId !== null && reading.windowId !== '5h'
  const transform = `translateY(${String(100 - (level ?? 0))}px)`

  return React.createElement(
    'div',
    {
      className: 'sq-root',
      ref: rootRef,
      'data-motion': motion,
      'data-mode': panel,
    },
    React.createElement(
      'button',
      {
        type: 'button',
        className: 'sq-ball',
        'aria-label': aria,
        'aria-haspopup': 'dialog',
        'aria-expanded': panel !== 'hidden',
        'data-dragging': dragging ? 'true' : undefined,
        title: detail,
        style: {
          width: `${String(size)}px`,
          height: `${String(size)}px`,
          ...(position === null
            ? { right: `${String(EDGE_RIGHT)}px`, bottom: `${String(EDGE_BOTTOM)}px` }
            : { left: `${String(ballLeft)}px`, top: `${String(ballTop)}px` }),
        },
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        onPointerEnter: () => { actions.hoverEnter() },
        onPointerLeave: () => { actions.hoverLeave() },
        onClick,
        onKeyDown,
        onFocus: () => { actions.hoverEnter() },
      },
      React.createElement(
        'svg',
        { className: 'sq-ball-svg', viewBox: '0 0 100 100', 'aria-hidden': true, focusable: 'false' },
        React.createElement(
          'defs',
          null,
          React.createElement(
            'clipPath',
            { id: clipId },
            React.createElement('circle', { cx: 50, cy: 50, r: 49 }),
          ),
        ),
        React.createElement(
          'g',
          { clipPath: `url(#${clipId})` },
          React.createElement('circle', { cx: 50, cy: 50, r: 49, className: 'sq-ball-empty' }),
          React.createElement(
            'g',
            { className: 'sq-liquid', style: { transform } },
            React.createElement(
              'g',
              { className: 'sq-wave' },
              React.createElement('path', {
                d: wavePath(0, 2.5, -100, 200),
                fill: fill ?? 'transparent',
              }),
            ),
            React.createElement('rect', {
              x: -100,
              y: 3,
              width: 300,
              height: 130,
              fill: fill ?? 'transparent',
            }),
          ),
        ),
        React.createElement('circle', { cx: 50, cy: 50, r: 49, className: 'sq-ball-ring' }),
      ),
      React.createElement(
        'span',
        { className: 'sq-ball-label', style: { color: labelColor(level, fill) } },
        label,
        showWindowTag && windowTag !== null
          ? React.createElement('span', { className: 'sq-ball-window' }, windowTag)
          : null,
      ),
      reading.simulated
        ? React.createElement('span', { className: 'sq-ball-sim', 'aria-hidden': true }, 'SIM')
        : null,
    ),
    panel === 'hidden'
      ? null
      : React.createElement(Panel, {
        ...props,
        view: view as UsageView | null,
        box,
        ballLeft,
        ballTop,
        ballSize: size,
      }),
  )
}

/** Re-exported for tests. */
export type { QuotaWindowId }
