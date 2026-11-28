/**
 * The plugin's settings page, registered as a `settings.section`.
 *
 * Every non-secret preference is written through `ctx.configForms` (the official
 * settings transport). The API key is written through the plugin's own Host RPC
 * into the DSH credential provider: it never enters the configuration document,
 * this page's rendered output, or any log line.
 */

import * as React from 'react'
import type { AdminView, ConnectionTestResult, PublicConfig, PublicProfile } from '../../shared/types.ts'
import {
  DEFAULT_BASE_URL, DEFAULT_CREDENTIAL_REF, MAX_BALL_SIZE, MAX_REFRESH_SEC, MIN_BALL_SIZE, MIN_REFRESH_SEC,
} from '../../shared/types.ts'
import { fallbackConfig } from '../rpc.ts'
import type { ProfileDraft } from '../actions.ts'
import type { SettingsPageProps } from '../components/contract.ts'
import { QuotaMark } from '../components/icons.tsx'
import { statusLabel, updatedText } from '../display.ts'

/** One labelled preference row. */
interface RowProps {
  /** Row label. */
  label: string
  /** Optional explanation below the label. */
  description?: string
  /** Trailing control. */
  children?: React.ReactNode
}

/**
 * A label/description pair with a trailing control.
 *
 * @param props - row content.
 * @returns the row element.
 */
function Row({ label, description, children }: RowProps): React.ReactElement {
  return React.createElement(
    'div',
    { className: 'sq-setting-row' },
    React.createElement(
      'div',
      { className: 'sq-setting-text' },
      React.createElement('div', { className: 'sq-setting-name' }, label),
      description === undefined ? null : React.createElement('div', { className: 'sq-setting-desc' }, description),
    ),
    children,
  )
}

type FieldEvent = React.ChangeEvent<HTMLInputElement | HTMLSelectElement>

/**
 * A switch control with the accessible role the shell's own switches use.
 *
 * @param props - label, value, and handler.
 * @returns the switch element.
 */
function Switch(props: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (next: boolean) => void
}): React.ReactElement {
  return React.createElement(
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
  )
}

/**
 * Shorten a provider mask so a badge or placeholder cannot stretch the card.
 *
 * @param masked - mask reported by the credential provider.
 * @returns a mask of at most 21 characters.
 */
function shortMask(masked: string): string {
  if (masked.length <= 21) return masked
  return `${masked.slice(0, 12)}…${masked.slice(-4)}`
}

/**
 * Human-readable credential source.
 *
 * @param source - provider-reported source id.
 * @param t - translator.
 * @returns the label.
 */
function sourceText(source: string | null | undefined, t: SettingsPageProps['t']): string {
  if (source === null || source === undefined) return t('settings.sourceUnknown')
  if (source === 'file' || source === 'keychain') return t('settings.sourceFile')
  if (source === 'env' || source === 'environment' || source === 'process') return t('settings.sourceEnv')
  return source
}

/**
 * The settings page.
 *
 * @param props - surface props (and the shell's `close` affordance).
 * @returns the page element.
 */
export function SettingsPage(props: SettingsPageProps): React.ReactElement {
  const { useQuota, useI18n, actions, t } = props
  const view = useQuota(state => state.view)
  const viewAt = useQuota(state => state.viewAt)
  const error = useQuota(state => state.error)
  useI18n(snapshot => snapshot.revision)

  const [admin, setAdmin] = React.useState<AdminView | null>(null)
  const [adminError, setAdminError] = React.useState<string | null>(null)
  const [tests, setTests] = React.useState<Record<string, ConnectionTestResult | 'pending'>>({})
  const [keyDrafts, setKeyDrafts] = React.useState<Record<string, string>>({})
  const [fieldDrafts, setFieldDrafts] = React.useState<Record<string, Partial<ProfileDraft>>>({})
  const [intervalDraft, setIntervalDraft] = React.useState<string | null>(null)
  const [saveState, setSaveState] = React.useState<'idle' | 'saved' | 'failed'>('idle')
  const [busy, setBusy] = React.useState(false)

  const config: PublicConfig = view?.config ?? fallbackConfig()
  const writable = actions.formWritable()

  React.useEffect(() => {
    actions.poll()
    void actions.admin().then(setAdmin).catch((failure: unknown) => {
      setAdminError(failure instanceof Error ? failure.message : String(failure))
    })
  }, [actions])

  const flash = (saved: boolean): void => {
    setSaveState(saved ? 'saved' : 'failed')
    window.setTimeout(() => { setSaveState('idle') }, 2200)
  }

  const commit = (promise: Promise<boolean>): void => {
    void promise.then(flash).catch(() => { flash(false) })
  }

  const saveField = (field: string, value: unknown): void => {
    commit(actions.saveField(field, value))
  }

  const profiles = actions.profiles()
  const activeProfileId = config.activeProfileId

  const draftOf = (profile: ProfileDraft): ProfileDraft => ({
    ...profile,
    ...fieldDrafts[profile.id],
  })

  const saveProfileField = async (
    profile: ProfileDraft,
    field: keyof Omit<ProfileDraft, 'id'>,
    value: string,
  ): Promise<void> => {
    const current = actions.profiles().map(candidate =>
      candidate.id === profile.id ? { ...candidate, [field]: value } : candidate)
    const ok = await actions.saveProfiles(current)
    flash(ok)
    if (ok) {
      setFieldDrafts((previous) => {
        const next = { ...previous }
        const entry = next[profile.id]
        if (entry !== undefined) {
          delete entry[field]
          if (Object.keys(entry).length === 0) delete next[profile.id]
        }
        return next
      })
    }
  }

  const refreshAdmin = (): void => {
    void actions.admin().then(setAdmin).catch(() => {})
  }

  const runTest = (profileId: string): void => {
    setTests(previous => ({ ...previous, [profileId]: 'pending' }))
    void actions.test(profileId).then((result) => {
      setTests(previous => ({ ...previous, [profileId]: result }))
    }).catch((failure: unknown) => {
      setTests(previous => ({
        ...previous,
        [profileId]: {
          ok: false,
          latencyMs: 0,
          state: 'network',
          message: failure instanceof Error ? failure.message : String(failure),
        },
      }))
    })
  }

  const saveKey = (profile: ProfileDraft): void => {
    const value = (keyDrafts[profile.id] ?? '').trim()
    if (value === '') return
    setBusy(true)
    void actions.saveKey(profile.apiKeyRef, value).then(() => {
      setKeyDrafts(previous => ({ ...previous, [profile.id]: '' }))
      flash(true)
    }).catch(() => {
      flash(false)
    }).finally(() => {
      setBusy(false)
      refreshAdmin()
    })
  }

  const clearKey = (profile: ProfileDraft): void => {
    setBusy(true)
    void actions.clearKey(profile.apiKeyRef).then(() => {
      flash(true)
    }).catch(() => {
      flash(false)
    }).finally(() => {
      setBusy(false)
      refreshAdmin()
    })
  }

  const warnings = [...(admin?.warnings ?? []), ...(view?.snapshot?.warnings ?? [])]
  const keyStatus = admin?.key
  const lastSuccess = admin?.fetchedAt ?? viewAt ?? null

  return React.createElement(
    'div',
    { className: 'sq-settings' },
    React.createElement(
      'div',
      null,
      React.createElement('h2', { className: 'sq-settings-title' },
        React.createElement(QuotaMark, { size: 15 }),
        ` ${t('settings.title')}`),
      React.createElement('p', { className: 'sq-settings-intro' }, t('settings.intro', {
        endpoint: config.profiles[0]?.usageUrl ?? `${DEFAULT_BASE_URL}/v1/usage`,
      })),
    ),

    writable
      ? null
      : React.createElement('p', { className: 'sq-note', 'data-tone': 'warn' }, t('settings.writeUnavailable')),

    saveState === 'idle'
      ? null
      : React.createElement('p', {
        className: 'sq-note',
        'data-tone': saveState === 'saved' ? undefined : 'bad',
        'aria-live': 'polite',
      }, saveState === 'saved' ? t('common.saved') : t('common.saveFailed')),

    error === null ? null : React.createElement('p', { className: 'sq-note', 'data-tone': 'bad' }, error),
    adminError === null ? null : React.createElement('p', { className: 'sq-note', 'data-tone': 'bad' }, adminError),

    // ── enable + behaviour ──────────────────────────────────────────────────
    React.createElement(
      'section',
      { className: 'sq-card' },
      React.createElement('h3', { className: 'sq-card-title' }, t('settings.enabled')),
      React.createElement(Row, { label: t('settings.enabled'), description: t('settings.enabledHint') },
        React.createElement(Switch, {
          label: t('settings.enabled'),
          checked: config.enabled,
          disabled: !writable,
          onChange: next => { saveField('enabled', next) },
        })),
      React.createElement(Row, { label: t('settings.animate'), description: t('settings.animateHint') },
        React.createElement(Switch, {
          label: t('settings.animate'),
          checked: config.animateLiquid,
          disabled: !writable,
          onChange: next => { saveField('animateLiquid', next) },
        })),
      React.createElement(Row, { label: t('settings.showAmounts') },
        React.createElement(Switch, {
          label: t('settings.showAmounts'),
          checked: config.showAmounts,
          disabled: !writable,
          onChange: next => { saveField('showAmounts', next) },
        })),
      React.createElement(Row, { label: t('settings.showReset') },
        React.createElement(Switch, {
          label: t('settings.showReset'),
          checked: config.showResetTime,
          disabled: !writable,
          onChange: next => { saveField('showResetTime', next) },
        })),
      React.createElement(Row, { label: t('settings.interval'), description: t('settings.intervalHint') },
        React.createElement('input', {
          className: 'sq-input',
          type: 'number',
          min: MIN_REFRESH_SEC,
          max: MAX_REFRESH_SEC,
          step: 5,
          style: { width: '96px' },
          value: intervalDraft ?? String(config.refreshIntervalSec),
          disabled: !writable,
          'aria-label': t('settings.interval'),
          onChange: (event: FieldEvent) => { setIntervalDraft(event.currentTarget.value) },
          onBlur: () => {
            if (intervalDraft === null) return
            const parsed = Number(intervalDraft)
            if (Number.isFinite(parsed)) {
              saveField('refreshIntervalSec', Math.min(MAX_REFRESH_SEC, Math.max(MIN_REFRESH_SEC, Math.round(parsed))))
            }
            setIntervalDraft(null)
          },
        })),
      React.createElement(Row, {
        label: t('settings.ballSize'),
        description: t('settings.ballSizeValue', { size: config.ballSize }),
      }, React.createElement('input', {
        className: 'sq-range',
        type: 'range',
        min: MIN_BALL_SIZE,
        max: MAX_BALL_SIZE,
        step: 2,
        style: { width: '160px' },
        value: config.ballSize,
        disabled: !writable,
        'aria-label': t('settings.ballSize'),
        onChange: (event: FieldEvent) => { saveField('ballSize', Number(event.currentTarget.value)) },
      })),
      React.createElement(Row, {
        label: t('settings.resetPosition'),
        description: t('settings.resetPositionHint'),
      }, React.createElement('button', {
        type: 'button',
        className: 'sq-button',
        onClick: () => { actions.resetPosition() },
      }, t('settings.resetPosition'))),
    ),

    // ── quota dimension preferences ─────────────────────────────────────────
    React.createElement(
      'section',
      { className: 'sq-card' },
      React.createElement('h3', { className: 'sq-card-title' }, t('settings.quotaSource')),
      React.createElement(Row, {
        label: t('settings.quotaSource'),
        description: t('settings.quotaSourceHint'),
      }, React.createElement(
        'select',
        {
          className: 'sq-select',
          style: { width: '220px' },
          value: config.quotaSource,
          disabled: !writable,
          'aria-label': t('settings.quotaSource'),
          onChange: (event: FieldEvent) => { saveField('quotaSource', event.currentTarget.value) },
        },
        React.createElement('option', { value: 'auto' }, t('settings.quotaSourceAuto')),
        React.createElement('option', { value: 'api-key' }, t('settings.quotaSourceApiKey')),
        React.createElement('option', { value: 'subscription' }, t('settings.quotaSourceSubscription')),
      )),
      React.createElement(Row, {
        label: t('settings.ballMetric'),
        description: t('settings.ballMetricHint'),
      }, React.createElement(
        'select',
        {
          className: 'sq-select',
          style: { width: '248px' },
          value: config.ballMetric,
          disabled: !writable,
          'aria-label': t('settings.ballMetric'),
          onChange: (event: FieldEvent) => { saveField('ballMetric', event.currentTarget.value) },
        },
        React.createElement('option', { value: '5h' }, t('settings.ballMetric5h')),
        React.createElement('option', { value: 'auto' }, t('settings.ballMetricAuto')),
      )),
      React.createElement(Row, { label: t('settings.language') },
        React.createElement(
          'select',
          {
            className: 'sq-select',
            style: { width: '160px' },
            value: config.language,
            disabled: !writable,
            'aria-label': t('settings.language'),
            onChange: (event: FieldEvent) => { saveField('language', event.currentTarget.value) },
          },
          React.createElement('option', { value: 'auto' }, t('settings.languageAuto')),
          React.createElement('option', { value: 'en' }, t('settings.languageEn')),
          React.createElement('option', { value: 'zh' }, t('settings.languageZh')),
        )),
      React.createElement(Row, { label: t('settings.mock') },
        React.createElement(
          'select',
          {
            className: 'sq-select',
            style: { width: '160px' },
            value: config.mockScenario,
            disabled: !writable,
            'aria-label': t('settings.mock'),
            onChange: (event: FieldEvent) => { saveField('mockScenario', event.currentTarget.value) },
          },
          React.createElement('option', { value: 'off' }, t('settings.mockOff')),
          ...['0', '25', '50', '75', '100'].map(value =>
            React.createElement('option', { key: value, value }, `${value} %`)),
        )),
      config.mockScenario === 'off'
        ? null
        : React.createElement('p', { className: 'sq-note', 'data-tone': 'warn' }, t('settings.mockWarn')),
    ),

    // ── profiles ────────────────────────────────────────────────────────────
    React.createElement(
      'section',
      { className: 'sq-card' },
      React.createElement('h3', { className: 'sq-card-title' }, t('settings.profiles')),
      React.createElement('p', { className: 'sq-hint' }, t('settings.profilesHint')),
      ...profiles.map(profile => renderProfile({
        key: profile.id,
        profile: draftOf(profile),
        publicProfile: config.profiles.find(candidate => candidate.id === profile.id),
        active: profile.id === activeProfileId,
        writable,
        busy,
        keyDraft: keyDrafts[profile.id] ?? '',
        test: tests[profile.id],
        t,
        onDraft: (field, value) => {
          setFieldDrafts(previous => ({
            ...previous,
            [profile.id]: { ...previous[profile.id], [field]: value },
          }))
        },
        onCommit: (field, value) => { void saveProfileField(profile, field, value) },
        onKeyDraft: value => { setKeyDrafts(previous => ({ ...previous, [profile.id]: value })) },
        onSaveKey: () => { saveKey(profile) },
        onClearKey: () => { clearKey(profile) },
        onTest: () => { runTest(profile.id) },
        onActivate: () => { commit(actions.setActiveProfile(profile.id)) },
        onRemove: () => { commit(actions.removeProfile(profile.id)) },
      })),
      React.createElement('div', null,
        React.createElement('button', {
          type: 'button',
          className: 'sq-button',
          disabled: !writable,
          onClick: () => {
            void actions.addProfile().then((next) => { flash(next !== null) })
          },
        }, t('settings.addProfile'))),
    ),

    // ── diagnostics ─────────────────────────────────────────────────────────
    React.createElement(
      'section',
      { className: 'sq-card' },
      React.createElement('h3', { className: 'sq-card-title' }, t('settings.diagnostics')),
      React.createElement('p', { className: 'sq-hint' },
        t('settings.lastRequest', {
          status: view === null ? t('common.loading') : statusLabel(view.status, t),
        })),
      React.createElement('p', { className: 'sq-hint' },
        t('settings.lastSuccess', { time: updatedText(lastSuccess, Date.now(), t) })),
      keyStatus === undefined
        ? null
        : React.createElement('p', { className: 'sq-hint' },
          `${t('settings.credentialRef')}: ${keyStatus.ref} - ${keyStatus.configured
            ? t('settings.apiKeyStored', { masked: shortMask(keyStatus.masked ?? '***') })
            : t('settings.apiKeyMissing')}`),
      warnings.length === 0
        ? null
        : React.createElement(
          'div',
          null,
          React.createElement('p', { className: 'sq-hint' }, t('settings.warnings')),
          React.createElement('ul', { className: 'sq-inline-list' },
            ...warnings.map((warning, index) => React.createElement('li', { key: index }, warning))),
        ),
      React.createElement('p', { className: 'sq-hint' },
        t('settings.version', { version: admin?.version ?? '-' })),
    ),
  )
}

/** Inputs of one profile card. */
interface ProfileCardProps {
  /** React key for the list. */
  key: string
  /** Current draft values. */
  profile: ProfileDraft
  /** Host-side status of the same profile. */
  publicProfile: PublicProfile | undefined
  /** Whether this is the active profile. */
  active: boolean
  /** Whether the settings form accepts writes. */
  writable: boolean
  /** Whether a credential write is in flight. */
  busy: boolean
  /** Draft of the key input (never persisted in component state beyond editing). */
  keyDraft: string
  /** Latest connection test. */
  test: ConnectionTestResult | 'pending' | undefined
  /** Translator. */
  t: SettingsPageProps['t']
  /** Update a draft field. */
  onDraft: (field: keyof Omit<ProfileDraft, 'id'>, value: string) => void
  /** Persist a draft field. */
  onCommit: (field: keyof Omit<ProfileDraft, 'id'>, value: string) => void
  /** Update the key draft. */
  onKeyDraft: (value: string) => void
  /** Store the key. */
  onSaveKey: () => void
  /** Remove the stored key. */
  onClearKey: () => void
  /** Run a connection test. */
  onTest: () => void
  /** Make this profile active. */
  onActivate: () => void
  /** Remove this profile. */
  onRemove: () => void
}

/**
 * One endpoint card: identity, credential, and connection test.
 *
 * @param props - profile state and handlers.
 * @returns the card element.
 */
function renderProfile(props: ProfileCardProps): React.ReactElement {
  const { profile, publicProfile, active, writable, busy, keyDraft, test, t } = props
  const keyConfigured = publicProfile?.credentialConfigured === true
  return React.createElement(
    'div',
    { className: 'sq-profile', 'data-active': active, key: profile.id },
    React.createElement(
      'div',
      { className: 'sq-profile-head' },
      React.createElement('span', { className: 'sq-profile-name' }, profile.name || profile.id),
      active
        ? React.createElement('span', { className: 'sq-badge' }, t('settings.active'))
        : React.createElement('button', {
          type: 'button',
          className: 'sq-text-button',
          disabled: !writable,
          onClick: props.onActivate,
        }, t('settings.makeActive')),
      React.createElement('span', {
        className: 'sq-badge',
        'data-tone': keyConfigured ? 'muted' : 'bad',
      }, keyConfigured ? t('settings.apiKeyBadgeOn') : t('settings.apiKeyBadgeOff')),
      React.createElement('button', {
        type: 'button',
        className: 'sq-text-button',
        style: { marginLeft: 'auto' },
        disabled: !writable,
        onClick: props.onRemove,
        'aria-label': `${t('common.remove')} ${profile.name}`,
      }, t('common.remove')),
    ),
    React.createElement(
      'div',
      { className: 'sq-grid-2' },
      React.createElement(
        'div',
        { className: 'sq-field' },
        React.createElement('label', { className: 'sq-label', htmlFor: `sq-name-${profile.id}` }, t('settings.profileName')),
        React.createElement('input', {
          id: `sq-name-${profile.id}`,
          className: 'sq-input',
          value: profile.name,
          readOnly: !writable,
          onChange: (event: FieldEvent) => { props.onDraft('name', event.currentTarget.value) },
          onBlur: (event: React.FocusEvent<HTMLInputElement>) => { props.onCommit('name', event.currentTarget.value) },
        }),
      ),
      React.createElement(
        'div',
        { className: 'sq-field' },
        React.createElement('label', { className: 'sq-label', htmlFor: `sq-ref-${profile.id}` }, t('settings.credentialRef')),
        React.createElement('input', {
          id: `sq-ref-${profile.id}`,
          className: 'sq-input',
          value: profile.apiKeyRef,
          readOnly: !writable,
          spellCheck: false,
          onChange: (event: FieldEvent) => { props.onDraft('apiKeyRef', event.currentTarget.value) },
          onBlur: (event: React.FocusEvent<HTMLInputElement>) => { props.onCommit('apiKeyRef', event.currentTarget.value) },
        }),
      ),
    ),
    React.createElement(
      'div',
      { className: 'sq-field' },
      React.createElement('label', { className: 'sq-label', htmlFor: `sq-url-${profile.id}` }, t('settings.baseUrl')),
      React.createElement('input', {
        id: `sq-url-${profile.id}`,
        className: 'sq-input',
        value: profile.baseUrl,
        readOnly: !writable,
        spellCheck: false,
        placeholder: DEFAULT_BASE_URL,
        onChange: (event: FieldEvent) => { props.onDraft('baseUrl', event.currentTarget.value) },
        onBlur: (event: React.FocusEvent<HTMLInputElement>) => { props.onCommit('baseUrl', event.currentTarget.value) },
      }),
      React.createElement('span', { className: 'sq-hint' }, t('settings.baseUrlHint')),
      publicProfile === undefined
        ? null
        : React.createElement('span', { className: 'sq-hint' },
          t('settings.resolvedEndpoint', { url: publicProfile.usageUrl })),
    ),
    React.createElement(
      'div',
      { className: 'sq-field' },
      React.createElement('label', { className: 'sq-label', htmlFor: `sq-key-${profile.id}` }, t('settings.apiKey')),
      React.createElement(
        'div',
        { className: 'sq-key-row' },
        React.createElement('input', {
          id: `sq-key-${profile.id}`,
          className: 'sq-input',
          type: 'password',
          autoComplete: 'off',
          spellCheck: false,
          placeholder: keyConfigured
            ? t('settings.apiKeyStored', { masked: shortMask(publicProfile?.masked ?? '****') })
            : t('settings.apiKeyPlaceholder'),
          value: keyDraft,
          disabled: busy,
          'aria-label': t('settings.apiKey'),
          onChange: (event: FieldEvent) => { props.onKeyDraft(event.currentTarget.value) },
          onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              props.onSaveKey()
            }
          },
        }),
        React.createElement('button', {
          type: 'button',
          className: 'sq-button',
          'data-variant': 'primary',
          disabled: busy || keyDraft.trim() === '',
          onClick: props.onSaveKey,
        }, t('common.save')),
        React.createElement('button', {
          type: 'button',
          className: 'sq-button',
          'data-variant': 'danger',
          disabled: busy || !keyConfigured,
          title: t('settings.apiKeyClear'),
          'aria-label': t('settings.apiKeyClear'),
          onClick: props.onClearKey,
        }, t('settings.apiKeyClearShort')),
      ),
      React.createElement('span', { className: 'sq-hint' }, t('settings.apiKeyHint')),
      React.createElement('span', { className: 'sq-hint' },
        keyConfigured
          ? t('settings.apiKeyFromEnv', { source: sourceText(publicProfile?.credentialSource, t) })
          : t('settings.apiKeyMissing')),
    ),
    React.createElement(
      'div',
      { className: 'sq-key-row' },
      React.createElement('button', {
        type: 'button',
        className: 'sq-button',
        disabled: test === 'pending',
        onClick: props.onTest,
      }, test === 'pending' ? t('common.testing') : t('common.test')),
      test === undefined || test === 'pending'
        ? null
        : React.createElement('span', { className: 'sq-hint' }, test.ok
          ? t('settings.testOk', {
            ms: test.latencyMs,
            mode: test.mode === null || test.mode === undefined ? '' : t('settings.testMode', { mode: test.mode }),
          })
          : t('settings.testFailed', {
            status: statusLabel({ state: test.state, failures: 0, at: 0 }, t),
            ms: test.latencyMs,
            message: test.message ?? '',
          })),
    ),
  )
}

/** Default credential reference, re-exported for the page's placeholder text. */
export { DEFAULT_CREDENTIAL_REF }
