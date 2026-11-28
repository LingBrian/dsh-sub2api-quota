/**
 * Inline quick settings reachable from the card's footer.
 *
 * The complete surface lives in Settings 鈫?Sub2API quota; this is the small
 * in-place subset a user needs without leaving the conversation.
 */

import * as React from 'react'
import type { PublicConfig } from '../../shared/types.ts'
import { fallbackConfig } from '../rpc.ts'
import type { SurfaceProps } from './contract.ts'

/** Refresh interval choices offered by the quick panel. */
const INTERVALS: readonly number[] = [15, 30, 60, 120, 300, 600]

/** Ball size bounds, mirrored from the Host schema. */
const MIN_SIZE = 24
const MAX_SIZE = 64

/**
 * One switch row.
 *
 * @param props - label, checked state, and change handler.
 * @returns the row element.
 */
function ToggleRow(props: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (next: boolean) => void
}): React.ReactElement {
  return React.createElement(
    'div',
    { className: 'sq-quick-row' },
    React.createElement('span', { className: 'sq-quick-label' }, props.label),
    React.createElement(
      'button',
      {
        type: 'button',
        role: 'switch',
        'aria-checked': props.checked,
        'aria-label': props.label,
        className: 'sq-switch',
        disabled: props.disabled,
        onClick: () => { props.onChange(!props.checked) },
      },
      React.createElement('span', { className: 'sq-switch-thumb' }),
    ),
  )
}

/**
 * The quick settings block.
 *
 * @param props - surface props.
 * @returns the block element.
 */
export function QuickSettings(props: SurfaceProps): React.ReactElement {
  const { useQuota, actions, t } = props
  const view = useQuota(state => state.view)
  const config: PublicConfig = view?.config ?? fallbackConfig()
  const writable = actions.formWritable()

  return React.createElement(
    'div',
    { className: 'sq-quick' },
    React.createElement(
      'div',
      { className: 'sq-field' },
      React.createElement('label', { className: 'sq-label', htmlFor: 'sq-quick-profile' }, t('quick.activeProfile')),
      React.createElement(
        'select',
        {
          id: 'sq-quick-profile',
          className: 'sq-select',
          value: config.activeProfileId,
          disabled: !writable || config.profiles.length === 0,
          onChange: (event: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => { void actions.setActiveProfile(event.currentTarget.value) },
        },
        ...config.profiles.map(profile =>
          React.createElement('option', { key: profile.id, value: profile.id }, profile.name)),
      ),
    ),
    React.createElement(
      'div',
      { className: 'sq-field' },
      React.createElement('label', { className: 'sq-label', htmlFor: 'sq-quick-interval' }, t('quick.interval', { seconds: config.refreshIntervalSec })),
      React.createElement(
        'select',
        {
          id: 'sq-quick-interval',
          className: 'sq-select',
          value: String(config.refreshIntervalSec),
          disabled: !writable,
          onChange: (event: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => { void actions.saveField('refreshIntervalSec', Number(event.currentTarget.value)) },
        },
        ...(INTERVALS.includes(config.refreshIntervalSec)
          ? []
          : [config.refreshIntervalSec]).concat(INTERVALS).map(seconds =>
          React.createElement('option', { key: seconds, value: String(seconds) }, `${String(seconds)} s`)),
      ),
    ),
    React.createElement(
      'div',
      { className: 'sq-field' },
      React.createElement(
        'div',
        { className: 'sq-quick-row' },
        React.createElement('span', { className: 'sq-quick-label' }, t('quick.ballSize')),
        React.createElement('span', { className: 'sq-quick-value' }, `${String(config.ballSize)} px`),
      ),
      React.createElement('input', {
        className: 'sq-range',
        type: 'range',
        min: MIN_SIZE,
        max: MAX_SIZE,
        step: 2,
        value: config.ballSize,
        disabled: !writable,
        'aria-label': t('quick.ballSize'),
        onChange: (event: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => { void actions.saveField('ballSize', Number(event.currentTarget.value)) },
      }),
    ),
    React.createElement(ToggleRow, {
      label: t('quick.showAmounts'),
      checked: config.showAmounts,
      disabled: !writable,
      onChange: next => { void actions.saveField('showAmounts', next) },
    }),
    React.createElement(ToggleRow, {
      label: t('quick.animate'),
      checked: config.animateLiquid,
      disabled: !writable,
      onChange: next => { void actions.saveField('animateLiquid', next) },
    }),
    React.createElement(ToggleRow, {
      label: t('quick.showReset'),
      checked: config.showResetTime,
      disabled: !writable,
      onChange: next => { void actions.saveField('showResetTime', next) },
    }),
    React.createElement('p', { className: 'sq-hint' }, t('quick.fullSettings')),
  )
}
