/**
 * Language resolution for the client surfaces.
 *
 * `language: auto` follows the DSH locale; `en` and `zh` force one of the two
 * dictionaries. The runtime exposes a `getSnapshot`/`subscribe` pair so the slot
 * renderer can hand components a hook.
 */

import type { UiLanguage } from './i18n.ts'
import { translator } from './i18n.ts'

/** Locale preference carried by the plugin configuration. */
export type LanguagePreference = 'auto' | 'en' | 'zh'

/** Immutable i18n snapshot: what a component re-renders on. */
export interface I18nSnapshot {
  /** Configured preference. */
  preference: LanguagePreference
  /** Active DSH locale id. */
  locale: string
  /** Resolved dictionary language. */
  lang: UiLanguage
  /** Monotonic revision used as the hook's selected value. */
  revision: number
}

/** Translation runtime consumed by every component. */
export interface I18nRuntime {
  /** Current snapshot. */
  getSnapshot(): I18nSnapshot
  /** Subscribe to snapshot replacements. */
  subscribe(listener: () => void): () => void
  /** Apply a configuration change. */
  setPreference(preference: LanguagePreference): void
  /** Apply a DSH locale change. */
  setLocale(locale: string): void
  /** Resolve one dictionary key in the current language. */
  t(key: string, params?: Record<string, string | number>): string
}

/**
 * Map a locale id onto a dictionary language.
 *
 * @param locale - DSH locale id such as `zh`, `zh-CN`, or `en-US`.
 * @returns the dictionary language.
 */
export function languageOfLocale(locale: string): UiLanguage {
  return locale.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

/**
 * Create the i18n runtime.
 *
 * @param initialLocale - the DSH locale at activation time.
 * @returns the runtime.
 */
export function createI18n(initialLocale: string): I18nRuntime {
  let preference: LanguagePreference = 'auto'
  let locale = initialLocale
  let revision = 0
  let snapshot: I18nSnapshot = {
    preference,
    locale,
    lang: languageOfLocale(locale),
    revision,
  }
  const listeners = new Set<() => void>()
  const publish = (): void => {
    revision += 1
    snapshot = {
      preference,
      locale,
      lang: preference === 'auto' ? languageOfLocale(locale) : preference,
      revision,
    }
    for (const listener of [...listeners]) listener()
  }
  const translate = (lang: UiLanguage): ((key: string, params?: Record<string, string | number>) => string) =>
    translator(lang)
  let table = translate(snapshot.lang)
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    setPreference(next) {
      if (next === preference) return
      preference = next
      table = translate(preference === 'auto' ? languageOfLocale(locale) : preference)
      publish()
    },
    setLocale(next) {
      if (next === locale) return
      locale = next
      if (preference === 'auto') table = translate(languageOfLocale(locale))
      publish()
    },
    t: (key, params) => table(key, params),
  }
}
