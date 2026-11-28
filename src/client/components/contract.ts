/**
 * Prop contracts shared by the plugin's React surfaces.
 *
 * The slot renderer hands a registered component: owner props (from the slot),
 * a `t` seat (when a locale namespace is declared), the hooks compartment
 * converted from the registration's `inject` face, and any plain members that
 * face returns.
 */

import type { I18nSnapshot } from '../i18n-runtime.ts'
import type { ClientState } from '../store.ts'
import type { ClientActions } from '../actions.ts'

/** Selector hook the renderer derives from a `hooks` source. */
export type SelectorHook<S> = <T>(selector: (snapshot: S) => T) => T

/** Translation seat. */
export type Translate = (key: string, params?: Record<string, string | number>) => string

/** Props every plugin surface receives from its inject face. */
export interface SurfaceProps {
  /** Client view state. */
  useQuota: SelectorHook<ClientState>
  /** Locale/i18n state. */
  useI18n: SelectorHook<I18nSnapshot>
  /** Actions shared by every surface. */
  actions: ClientActions
  /** Translation function for the current language. */
  t: Translate
}

/** Owner props of a `settings.section` entry. */
export interface SettingsSectionOwnerProps {
  /** Close the settings panel. */
  close?: () => void
}

/** Full props of the settings page. */
export type SettingsPageProps = SurfaceProps & SettingsSectionOwnerProps

/** Owner props of a `settings.section.icon` entry. */
export interface SettingsIconOwnerProps {
  /** Requested square edge in pixels. */
  size: number
  /** Whether the section is selected. */
  active: boolean
}
