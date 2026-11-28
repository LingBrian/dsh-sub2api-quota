/**
 * Credential handling.
 *
 * The API key is stored through the profile's credential provider — by default
 * `@deepseek-ai/dsh-credentials-local`, which persists `$DSH_HOME/.credentials.yaml`
 * — and is only ever resolved inside the Host process at request time. Nothing
 * in this module returns a value to the browser: `describe` reports presence,
 * the resolving provider layer, writability, and an optional masked preview.
 */

import type { KeyStatus } from '../shared/types.ts'
import { CREDENTIAL_REF_PATTERN } from './config.ts'

/** The credential-provider surface this plugin consumes. */
export interface CredentialProvider {
  /** Resolve a reference to its value, combining stored and ambient sources. */
  resolve(ref: string): Promise<{ value: string; source?: string } | undefined>
  /** Report presence without exposing the value. */
  describe(ref: string): Promise<{ configured: boolean; source?: string; writable: boolean; masked?: string }>
  /** Store a value for the reference. */
  set(ref: string, value: string): Promise<void>
  /** Remove a stored value, letting ambient sources apply again. */
  unset(ref: string): Promise<void>
}

/** Rejection thrown for an unusable credential reference. */
export class CredentialRefError extends Error {
  /** Machine-readable rejection class. */
  readonly code = 'bad-credential-ref'

  /**
   * @param ref - the offending reference.
   */
  constructor(ref: string) {
    super(`Credential reference "${ref}" must match ${String(CREDENTIAL_REF_PATTERN)}`)
    this.name = 'CredentialRefError'
  }
}

/** Rejection thrown when a credential value is empty. */
export class EmptyCredentialError extends Error {
  /** Machine-readable rejection class. */
  readonly code = 'empty-credential'

  /** @param ref - the reference that was about to be written. */
  constructor(ref: string) {
    super(`Refusing to store an empty value for ${ref}`)
    this.name = 'EmptyCredentialError'
  }
}

/** The plugin's credential gateway. */
export class CredentialGateway {
  private readonly provider: () => CredentialProvider | undefined

  /**
   * @param provider - reads the profile's credential provider at call time, so
   * a provider that activates after this plugin is still picked up.
   */
  constructor(provider: () => CredentialProvider | undefined) {
    this.provider = provider
  }

  /** Whether a credential provider is available at all. */
  get available(): boolean {
    return this.provider() !== undefined
  }

  /**
   * Validate a credential reference name.
   *
   * @param ref - candidate reference.
   * @returns the reference.
   * @throws {CredentialRefError} when the grammar rejects it.
   */
  static assertRef(ref: string): string {
    if (!CREDENTIAL_REF_PATTERN.test(ref)) throw new CredentialRefError(ref)
    return ref
  }

  /**
   * Resolve one reference to its value.
   *
   * @param ref - credential reference name.
   * @returns the value, or `null` when it is unset or unusable.
   */
  async resolve(ref: string): Promise<string | null> {
    const provider = this.provider()
    if (provider === undefined) return null
    if (!CREDENTIAL_REF_PATTERN.test(ref)) return null
    try {
      const hit = await provider.resolve(ref)
      const value = hit?.value
      return typeof value === 'string' && value !== '' ? value : null
    } catch {
      return null
    }
  }

  /**
   * Describe one reference without exposing its value.
   *
   * @param ref - credential reference name.
   * @returns the browser-safe status.
   */
  async describe(ref: string): Promise<KeyStatus> {
    if (!CREDENTIAL_REF_PATTERN.test(ref)) {
      return { ref, configured: false, writable: false }
    }
    const provider = this.provider()
    if (provider === undefined) {
      return { ref, configured: false, writable: false }
    }
    try {
      const info = await provider.describe(ref)
      return {
        ref,
        configured: info.configured === true,
        writable: info.writable !== false,
        ...(typeof info.source === 'string' ? { source: info.source } : {}),
        ...(typeof info.masked === 'string' ? { masked: info.masked } : {}),
      }
    } catch {
      return { ref, configured: false, writable: false }
    }
  }

  /**
   * Store a credential value.
   *
   * @param ref - credential reference name.
   * @param value - the secret; callers must never log it.
   * @returns the refreshed browser-safe status.
   * @throws {CredentialRefError | EmptyCredentialError | Error} when the write fails.
   */
  async set(ref: string, value: string): Promise<KeyStatus> {
    CredentialGateway.assertRef(ref)
    const provider = this.provider()
    if (provider === undefined) throw new Error('No credential provider is available in this profile')
    const trimmed = value.trim()
    if (trimmed === '') throw new EmptyCredentialError(ref)
    await provider.set(ref, trimmed)
    return this.describe(ref)
  }

  /**
   * Remove a stored credential value.
   *
   * @param ref - credential reference name.
   * @returns the refreshed browser-safe status.
   * @throws {CredentialRefError} when the reference is malformed.
   */
  async clear(ref: string): Promise<KeyStatus> {
    CredentialGateway.assertRef(ref)
    const provider = this.provider()
    if (provider === undefined) throw new Error('No credential provider is available in this profile')
    await provider.unset(ref)
    return this.describe(ref)
  }
}
