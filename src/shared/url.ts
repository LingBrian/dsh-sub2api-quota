/**
 * Base-URL normalization for the Sub2API usage endpoint.
 *
 * Users paste every shape of address: an origin, a trailing slash, a `/v1`
 * gateway root, the full `/v1/usage` endpoint, or a reverse-proxy prefix in
 * front of any of those. The normalizer must always produce exactly one
 * canonical form without ever emitting a duplicated `/v1/v1/usage`, while
 * preserving a legitimate proxy prefix such as `/sub2api`.
 */

/** Failure classes of {@link normalizeBaseUrl}. */
export type BaseUrlErrorCode = 'empty' | 'invalid' | 'scheme' | 'host' | 'credentials'

/** Rejection raised for an address the plugin cannot use. */
export class BaseUrlError extends Error {
  /** Machine-readable rejection class. */
  readonly code: BaseUrlErrorCode

  /**
   * @param code - rejection class.
   * @param message - human explanation, safe to show in the settings page.
   */
  constructor(code: BaseUrlErrorCode, message: string) {
    super(message)
    this.name = 'BaseUrlError'
    this.code = code
  }
}

/** Canonical forms of one accepted address. */
export interface NormalizedBaseUrl {
  /** Scheme plus authority plus proxy prefix; never ends with `/v1` or `/`. */
  baseUrl: string
  /** The single endpoint the plugin calls. */
  usageUrl: string
  /** `protocol//host` with no path. */
  origin: string
  /** Proxy prefix below the origin, `''` when the API is mounted at the root. */
  pathPrefix: string
}

const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i

/**
 * Normalize one user-supplied base URL.
 *
 * Accepted inputs (all of them map onto the same canonical pair):
 * `example.com`, `https://example.com/`, `https://example.com/v1`,
 * `https://example.com/v1/usage`, `https://example.com/v1/usage/`,
 * `https://example.com/sub2api/v1`.
 *
 * @param input - raw user input.
 * @returns canonical base URL plus the resolved usage endpoint.
 * @throws {BaseUrlError} when the address cannot be used.
 */
export function normalizeBaseUrl(input: string): NormalizedBaseUrl {
  const raw = typeof input === 'string' ? input.trim() : ''
  if (raw === '') throw new BaseUrlError('empty', 'Base URL is empty')
  const withScheme = SCHEME_PATTERN.test(raw) ? raw : `https://${raw}`
  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    throw new BaseUrlError('invalid', `"${raw}" is not a valid URL`)
  }
  const protocol = url.protocol.toLowerCase()
  if (protocol !== 'http:' && protocol !== 'https:') {
    throw new BaseUrlError('scheme', 'Base URL must use http or https')
  }
  if (url.hostname === '') throw new BaseUrlError('host', 'Base URL has no host')
  if (url.username !== '' || url.password !== '') {
    throw new BaseUrlError('credentials', 'Base URL must not embed credentials')
  }

  const segments = url.pathname
    .split('/')
    .filter(segment => segment !== '' && segment !== '.')
    // A pasted endpoint carries the path the plugin appends itself.
    .filter(segment => segment.toLowerCase() !== 'usage')
  // `v1` belongs to the endpoint the plugin calls, not to the prefix. Strip
  // every trailing copy so `/a/v1/v1` cannot become `/a/v1/v1/usage`.
  while (segments.length > 0 && segments[segments.length - 1]!.toLowerCase() === 'v1') segments.pop()

  const pathPrefix = segments.length === 0 ? '' : `/${segments.join('/')}`
  const origin = `${protocol}//${url.host}`
  const baseUrl = `${origin}${pathPrefix}`
  return { baseUrl, usageUrl: `${baseUrl}/v1/usage`, origin, pathPrefix }
}

/**
 * Normalize without throwing.
 *
 * @param input - raw user input.
 * @returns the canonical form, or the rejection class and message.
 */
export function tryNormalizeBaseUrl(input: string):
  | { ok: true; value: NormalizedBaseUrl }
  | { ok: false; code: BaseUrlErrorCode; message: string } {
  try {
    return { ok: true, value: normalizeBaseUrl(input) }
  } catch (error) {
    if (error instanceof BaseUrlError) return { ok: false, code: error.code, message: error.message }
    return { ok: false, code: 'invalid', message: error instanceof Error ? error.message : String(error) }
  }
}

/**
 * Resolve the usage endpoint of an already-normalized base URL. Kept
 * idempotent for Host code that stores only `baseUrl`.
 *
 * @param baseUrl - canonical base URL.
 * @returns the single endpoint the plugin may request.
 */
export function usageUrlOf(baseUrl: string): string {
  return `${normalizeBaseUrl(baseUrl).baseUrl}/v1/usage`
}
