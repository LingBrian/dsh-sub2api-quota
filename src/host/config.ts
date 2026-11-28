/**
 * The plugin's Loader configuration row.
 *
 * Every field is declared `.volatile()`: the DSH settings service exposes only
 * volatile fields as a live form, so the browser settings page can read and
 * write this row without restarting the plugin (see
 * `@deepseek-ai/dsh-settings` `SettingsForms` and the Loader's volatile-config
 * commit path). Values therefore arrive as cosmokit `Volatile` references and
 * must be read at use time through {@link resolveConfig}.
 */

import z from '@deepseek-ai/schemastery'
import type { ResolvedConfig, ResolvedProfile } from '../shared/types.ts'
import {
  DEFAULT_BALL_SIZE,
  DEFAULT_BASE_URL,
  DEFAULT_CREDENTIAL_REF,
  DEFAULT_PROFILE_ID,
  DEFAULT_REFRESH_SEC,
  MAX_BALL_SIZE,
  MAX_REFRESH_SEC,
  MIN_BALL_SIZE,
  MIN_REFRESH_SEC,
} from '../shared/types.ts'
import { tryNormalizeBaseUrl } from '../shared/url.ts'

/** Credential reference grammar, identical to `@deepseek-ai/dsh-credentials`. */
export const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

/** Profile id grammar; also the value the browser sends back on every call. */
export const PROFILE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/

/** The `quotaSource` preference values. */
export const QUOTA_SOURCE_VALUES = ['auto', 'api-key', 'subscription'] as const

/** The `language` preference values. */
export const LANGUAGE_VALUES = ['auto', 'en', 'zh'] as const

/** The `ballMetric` values. */
export const BALL_METRIC_VALUES = ['5h', 'auto'] as const

/** The `mockScenario` values; `off` is the default and the only real mode. */
export const MOCK_SCENARIO_VALUES = ['off', '0', '25', '50', '75', '100'] as const

/** One configured endpoint inside the `profiles` array. */
export const ProfileConfig = z.object({
  id: z.string().default(DEFAULT_PROFILE_ID).description('Stable profile id used by every Host call'),
  name: z.string().default('Sub2API').description('Display name'),
  baseUrl: z.string().default(DEFAULT_BASE_URL).description('Sub2API base URL; /v1 and /v1/usage are optional'),
  apiKeyRef: z.string().default(DEFAULT_CREDENTIAL_REF).description('Credential reference name, never the key itself'),
})

/** The plugin's configuration schema. */
export const Config = z.object({
  enabled: z.boolean().default(true).description('Show the floating quota ball')
    .volatile(),
  profiles: z.array(ProfileConfig).default([]).description('Configured Sub2API endpoints')
    .volatile(),
  activeProfileId: z.string().default(DEFAULT_PROFILE_ID).description('Profile the ball reads')
    .volatile(),
  refreshIntervalSec: z.number().min(MIN_REFRESH_SEC).max(MAX_REFRESH_SEC)
    .default(DEFAULT_REFRESH_SEC).description('Auto-refresh interval in seconds (15-3600)')
    .volatile(),
  ballSize: z.number().min(MIN_BALL_SIZE).max(MAX_BALL_SIZE).default(DEFAULT_BALL_SIZE)
    .description('Ball diameter in CSS pixels (24-64)')
    .volatile(),
  animateLiquid: z.boolean().default(true).description('Animate the liquid surface')
    .volatile(),
  showAmounts: z.boolean().default(true).description('Show remaining and total amounts')
    .volatile(),
  showResetTime: z.boolean().default(true).description('Show reset countdowns when the endpoint provides them')
    .volatile(),
  quotaSource: z.union(QUOTA_SOURCE_VALUES).default('auto')
    .description('Which endpoint dimension the panel prefers')
    .volatile(),
  language: z.union(LANGUAGE_VALUES).default('auto').description('UI language')
    .volatile(),
  ballMetric: z.union(BALL_METRIC_VALUES).default('auto')
    .description('Window the ball reads; auto prefers the 5h key window, else the most-used window')
    .volatile(),
  mockScenario: z.union(MOCK_SCENARIO_VALUES).default('off')
    .description('Simulated data for UI checks; off for real requests')
    .volatile(),
})

/** Raw shape of one profile as written in the config row. */
export interface RawProfileConfig {
  /** Profile id. */
  id?: unknown
  /** Display name. */
  name?: unknown
  /** Base URL. */
  baseUrl?: unknown
  /** Credential reference. */
  apiKeyRef?: unknown
}

/** Settings decided by {@link resolveConfig} when normalizing one profile. */
export interface ProfileFallback {
  /** Index inside the configured array, used to synthesize ids and names. */
  index: number
}

/**
 * Read a value that may be a cosmokit volatile reference.
 *
 * @param value - plain value or `Volatile` wrapper.
 * @returns the current plain value.
 */
export function unwrapVolatile<T>(value: T | { get(): T }): T {
  if (typeof value === 'object' && value !== null && typeof (value as { get?: unknown }).get === 'function') {
    return (value as { get(): T }).get()
  }
  return value as T
}

/**
 * Clamp a numeric configuration field, falling back when it is not a number.
 *
 * @param value - raw value.
 * @param minimum - lower bound.
 * @param maximum - upper bound.
 * @param fallback - value used when the input is unusable.
 * @returns the clamped number.
 */
export function clampNumber(value: unknown, minimum: number, maximum: number, fallback: number): number {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) return fallback
  if (numeric < minimum) return minimum
  if (numeric > maximum) return maximum
  return Math.round(numeric)
}

/**
 * Accept one enum member or fall back.
 *
 * @param value - raw value.
 * @param allowed - accepted values.
 * @param fallback - value used when the input is not accepted.
 * @returns the accepted value.
 */
export function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? value as T : fallback
}

/**
 * Normalize one profile entry, or explain why it cannot be used.
 *
 * @param raw - raw profile entry from the config row.
 * @param fallback - position used for synthesized ids and names.
 * @returns the resolved profile, or a rejection message.
 */
export function resolveProfile(
  raw: RawProfileConfig,
  fallback: ProfileFallback,
): { ok: true; profile: ResolvedProfile } | { ok: false; message: string } {
  const rawId = typeof raw.id === 'string' ? raw.id.trim() : ''
  const id = PROFILE_ID_PATTERN.test(rawId) ? rawId : `${DEFAULT_PROFILE_ID}${fallback.index === 0 ? '' : String(fallback.index)}`
  const rawName = typeof raw.name === 'string' ? raw.name.trim() : ''
  const name = rawName === '' ? (fallback.index === 0 ? 'Sub2API' : `Sub2API ${String(fallback.index + 1)}`) : rawName
  const rawBaseUrl = typeof raw.baseUrl === 'string' && raw.baseUrl.trim() !== '' ? raw.baseUrl : DEFAULT_BASE_URL
  const normalized = tryNormalizeBaseUrl(rawBaseUrl)
  if (!normalized.ok) return { ok: false, message: `${name}: ${normalized.message}` }
  const rawRef = typeof raw.apiKeyRef === 'string' ? raw.apiKeyRef.trim() : ''
  const apiKeyRef = CREDENTIAL_REF_PATTERN.test(rawRef) ? rawRef : DEFAULT_CREDENTIAL_REF
  return {
    ok: true,
    profile: {
      id,
      name,
      baseUrl: normalized.value.baseUrl,
      usageUrl: normalized.value.usageUrl,
      apiKeyRef,
    },
  }
}

/**
 * Build the profile used when the configuration lists none.
 *
 * @returns the default profile.
 */
export function defaultProfile(): ResolvedProfile {
  const normalized = tryNormalizeBaseUrl(DEFAULT_BASE_URL)
  const usageUrl = normalized.ok ? normalized.value.usageUrl : `${DEFAULT_BASE_URL}/v1/usage`
  const baseUrl = normalized.ok ? normalized.value.baseUrl : DEFAULT_BASE_URL
  return {
    id: DEFAULT_PROFILE_ID,
    name: 'Sub2API',
    baseUrl,
    usageUrl,
    apiKeyRef: DEFAULT_CREDENTIAL_REF,
  }
}

/** Outcome of {@link resolveConfig}. */
export interface ResolveConfigResult {
  /** Effective configuration, always usable. */
  config: ResolvedConfig
  /** Non-fatal problems worth surfacing in the settings page. */
  warnings: string[]
}

/**
 * Turn the raw Loader config (possibly volatile references) into the effective
 * configuration, synthesizing a default profile so the plugin is never
 * unusable.
 *
 * @param raw - config object handed to `apply`.
 * @returns effective configuration plus normalization warnings.
 */
export function resolveConfig(raw: unknown): ResolveConfigResult {
  const source = typeof raw === 'object' && raw !== null ? raw as Record<string, unknown> : {}
  const warnings: string[] = []

  const rawProfiles = unwrapVolatile(source.profiles as unknown)
  const configured = Array.isArray(rawProfiles) ? rawProfiles : []
  const profiles: ResolvedProfile[] = []
  const seenIds = new Set<string>()
  configured.forEach((entry, index) => {
    if (typeof entry !== 'object' || entry === null) {
      warnings.push(`profile-ignored:${String(index)}`)
      return
    }
    const resolved = resolveProfile(entry as RawProfileConfig, { index })
    if (!resolved.ok) {
      warnings.push(resolved.message)
      return
    }
    let id = resolved.profile.id
    if (seenIds.has(id)) {
      let suffix = 2
      while (seenIds.has(`${id}-${String(suffix)}`)) suffix += 1
      id = `${id}-${String(suffix)}`
      warnings.push(`profile-id-deduplicated:${id}`)
    }
    seenIds.add(id)
    profiles.push({ ...resolved.profile, id })
  })

  if (profiles.length === 0) {
    profiles.push(defaultProfile())
    if (configured.length > 0) warnings.push('profile-fallback:default')
  }

  const requestedActive = unwrapVolatile(source.activeProfileId as unknown)
  const activeProfileId = typeof requestedActive === 'string' && seenIds.has(requestedActive)
    ? requestedActive
    : profiles[0]!.id
  if (typeof requestedActive === 'string' && requestedActive !== '' && activeProfileId !== requestedActive) {
    warnings.push(`active-profile-fallback:${activeProfileId}`)
  }

  return {
    config: {
      enabled: unwrapVolatile(source.enabled as unknown) !== false,
      profiles,
      activeProfileId,
      refreshIntervalSec: clampNumber(
        unwrapVolatile(source.refreshIntervalSec as unknown), MIN_REFRESH_SEC, MAX_REFRESH_SEC, DEFAULT_REFRESH_SEC,
      ),
      ballSize: clampNumber(
        unwrapVolatile(source.ballSize as unknown), MIN_BALL_SIZE, MAX_BALL_SIZE, DEFAULT_BALL_SIZE,
      ),
      animateLiquid: unwrapVolatile(source.animateLiquid as unknown) !== false,
      showAmounts: unwrapVolatile(source.showAmounts as unknown) !== false,
      showResetTime: unwrapVolatile(source.showResetTime as unknown) !== false,
      quotaSource: pickEnum(unwrapVolatile(source.quotaSource as unknown), QUOTA_SOURCE_VALUES, 'auto'),
      language: pickEnum(unwrapVolatile(source.language as unknown), LANGUAGE_VALUES, 'auto'),
      ballMetric: pickEnum(unwrapVolatile(source.ballMetric as unknown), BALL_METRIC_VALUES, 'auto'),
      mockScenario: pickEnum(unwrapVolatile(source.mockScenario as unknown), MOCK_SCENARIO_VALUES, 'off'),
    },
    warnings,
  }
}

/**
 * Find the active profile of a resolved configuration.
 *
 * @param config - effective configuration.
 * @returns the active profile.
 */
export function activeProfileOf(config: ResolvedConfig): ResolvedProfile {
  return config.profiles.find(profile => profile.id === config.activeProfileId) ?? config.profiles[0] ?? defaultProfile()
}

/**
 * Turn a display name into an id that satisfies {@link PROFILE_ID_PATTERN}.
 *
 * @param name - user-supplied name.
 * @param existing - ids already in use.
 * @returns a unique, valid id.
 */
export function idFromName(name: string, existing: readonly string[]): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[^a-z0-9]+/, '')
    .replace(/-+$/g, '')
    .slice(0, 24) || DEFAULT_PROFILE_ID
  if (!existing.includes(base)) return base
  let suffix = 2
  while (existing.includes(`${base}-${String(suffix)}`)) suffix += 1
  return `${base}-${String(suffix)}`
}
