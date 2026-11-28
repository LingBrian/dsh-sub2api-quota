/**
 * Client half of the Sub2API Quota plugin.
 *
 * It renders three surfaces through official slots and never touches the
 * network, the credential store, or another plugin's DOM:
 *
 * - `shell.overlay`        鈥?the floating liquid ball and its hover card;
 * - `settings.section`     鈥?the plugin's settings page;
 * - `settings.section.icon`鈥?the navigation icon for that page.
 *
 * Data arrives from the Host through the authenticated `/sub2api-quota`
 * Connection RPC channel, and configuration writes ride `ctx.configForms`.
 *
 * Every service is read through a context that declares it: Cordis resolves
 * service properties per fiber and refuses an undeclared read, so `locale`,
 * `connection`, `configForms`, and `remote/services` are injected individually
 * instead of being read from the plugin's own context.
 */

import * as React from 'react'
import styles from './styles/quota.css'
import { EN, NS, ZH, type Dictionary } from './i18n.ts'
import { createI18n, type I18nRuntime } from './i18n-runtime.ts'
import { createStore } from './store.ts'
import { createRpc, type ClientRpcSurface } from './rpc.ts'
import { createActions, type SettingsFormLike } from './actions.ts'
import { ENTRY_ID, pickNamespace, type SettingsDescribeView } from './settings-namespace.ts'
import { Ball } from './components/Ball.tsx'
import { SettingsPage } from './settings/SettingsPage.tsx'
import { SectionIcon } from './components/icons.tsx'
import type { SettingsIconOwnerProps } from './components/contract.ts'

export { ENTRY_ID }

/** How often the client re-reads the Host's cached view. */
const POLL_INTERVAL_MS = 10_000

/** One slot registration's options. */
interface SlotRegisterOptions {
  name: string
  id?: string
  key?: string
  order?: number
  label?: string | (() => string)
  inject?: () => Record<string, unknown>
}

/** The client slot service. */
interface SlotsService {
  /** Contribute into a slot owned by another entry. */
  inject(key: string, callback: () => void | (() => void)): void
  /** Register one component. */
  register(options: SlotRegisterOptions, component: unknown): () => void
}

/** The locale service members this plugin uses. */
interface LocaleService {
  getSnapshot(): { active: string }
  subscribe(listener: () => void): () => void
  register(ns: string, dictionaries: Record<string, Dictionary>): () => void
  bind(ns: string): (key: string, params?: Record<string, string | number>) => string
}

/** The settings mirror face the client reads. */
interface SettingsDescribeFace {
  getSnapshot(): { view?: SettingsDescribeView }
  subscribe(listener: () => void): () => void
}

/** The config-forms service members this plugin uses. */
interface ConfigFormsService {
  get<T>(entryId: string): T
  describe?(): SettingsDescribeFace
}

/** The client plugin context this entry consumes. */
export interface ClientContextLike {
  /** Slot registry. */
  slots: SlotsService
  /** Read a declared service by name (kept for optional features). */
  get<T>(name: string): T | undefined
  /** Run a callback once the listed services exist. */
  inject(deps: readonly string[], callback: (ctx: ClientContextLike) => void): void
  /** Register an owned effect. */
  effect(callback: () => void | (() => void), label?: string): void
  /** Optional logger. */
  logger?: { warn(...args: unknown[]): void }
  /** Locale service, read as a property so its `this` binds to this context. */
  locale?: LocaleService
  /** Connection transport, read as a property so its `this` binds here. */
  connection?: { rpc: ClientRpcSurface }
  /** Settings forms transport, read as a property so its `this` binds here. */
  configForms?: ConfigFormsService
}

/**
 * Inject the plugin stylesheet once for the whole tree.
 *
 * @param css - stylesheet text.
 * @returns the disposer removing the element.
 */
function injectStyles(css: string): () => void {
  if (typeof document === 'undefined') return () => {}
  const element = document.createElement('style')
  element.dataset.pluginCss = ENTRY_ID
  element.textContent = css
  document.head.appendChild(element)
  return () => { element.remove() }
}

/**
 * Read one field out of an untyped form value.
 *
 * @param value - form snapshot value.
 * @param key - field name.
 * @returns the value, or `undefined`.
 */
function fieldOf(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null) return undefined
  return (value as Record<string, unknown>)[key]
}

/**
 * Client plugin entry.
 *
 * @param ctx - client plugin context.
 */
export function apply(ctx: ClientContextLike): void {
  const logger = ctx.logger ?? { warn: () => {} }

  // 鈹€鈹€ locale 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
  const i18n: I18nRuntime = createI18n('en')
  let bound: ((key: string, params?: Record<string, string | number>) => string) | undefined

  ctx.inject(['locale'], child => {
    const locale = child.locale
    if (locale === undefined) return
    i18n.setLocale(locale.getSnapshot().active)
    bound = locale.bind(NS)
    child.effect(() => {
      const offRegister = locale.register(NS, { en: EN, zh: ZH })
      const offSubscribe = locale.subscribe(() => { i18n.setLocale(locale.getSnapshot().active) })
      return () => {
        offSubscribe()
        offRegister()
      }
    }, 'sub2api-quota: locale dictionary')
  })

  ctx.effect(() => injectStyles(styles), 'sub2api-quota: styles')

  // 鈹€鈹€ state, transport, actions 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
  const store = createStore()
  let surface: ClientRpcSurface | undefined
  const rpc = createRpc(() => surface)
  let form: SettingsFormLike | undefined
  const actions = createActions({ store, rpc, getForm: () => form, logger })

  ctx.inject(['connection'], child => {
    const connection = child.connection
    if (connection === undefined) return
    surface = connection.rpc
    actions.poll()
  })

  // 鈹€鈹€ polling 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
  ctx.effect(() => {
    actions.poll()
    const timer = setInterval(() => { actions.poll() }, POLL_INTERVAL_MS)
    return () => { clearInterval(timer) }
  }, 'sub2api-quota: poll timer')

  // 鈹€鈹€ configuration form 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
  ctx.inject(['configForms'], child => {
    const forms = child.configForms
    if (forms === undefined) return
    child.effect(() => {
      let namespace: string | undefined
      let offForm: (() => void) | undefined
      const syncLanguage = (): void => {
        if (form === undefined) return
        const language = fieldOf(form.getSnapshot().value, 'language')
        if (language === 'auto' || language === 'en' || language === 'zh') i18n.setPreference(language)
      }
      const adopt = (next: string): void => {
        if (next === namespace) return
        offForm?.()
        offForm = undefined
        namespace = next
        try {
          form = forms.get<SettingsFormLike>(next)
        } catch (error) {
          logger.warn('sub2api-quota: settings form unavailable', error)
          form = undefined
          return
        }
        offForm = form.subscribe(syncLanguage)
        syncLanguage()
      }
      const sync = (): void => {
        const mirror = forms.describe?.()
        const chosen = pickNamespace(mirror?.getSnapshot().view)
        if (chosen !== undefined) adopt(chosen)
      }
      const mirror = forms.describe?.()
      const offMirror = mirror?.subscribe(sync)
      sync()
      return () => {
        offMirror?.()
        offForm?.()
        form = undefined
      }
    }, 'sub2api-quota: config form mirror')
  })

  // 鈹€鈹€ surfaces 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
  const t = (key: string, params?: Record<string, string | number>): string => {
    const snapshot = i18n.getSnapshot()
    if (snapshot.preference === 'auto' && bound !== undefined) return bound(key, params)
    return i18n.t(key, params)
  }
  const face = (): Record<string, unknown> => ({
    actions,
    t,
    hooks: { quota: store, i18n },
  })

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: `${ENTRY_ID}.ball`,
    order: 80,
    inject: face,
  }, Ball))

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: ENTRY_ID,
    order: 70,
    label: () => t('section.label'),
    inject: face,
  }, SettingsPage))

  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: ENTRY_ID,
    order: 70,
    inject: () => ({ t }),
  }, (props: SettingsIconOwnerProps) => React.createElement(SectionIcon, {
    size: props.size,
    active: props.active,
  })))
}

/** Cordis plugin name. */
export const name = 'dsh-sub2api-quota'

/** Required client services; every other service is injected optionally. */
export const inject = ['slots']
