/**
 * The only outbound HTTP path of the plugin.
 *
 * One endpoint, one credential reference, no redirects, no caller-supplied
 * host: the URL is always derived from the Host-side configuration row, and the
 * `Authorization` header is attached only to that URL. Redirects are never
 * followed, because following one could re-send the credential to a different
 * origin.
 */

import type { RequestState } from '../shared/types.ts'
import { REQUEST_TIMEOUT_MS } from '../shared/types.ts'

/** Minimal `fetch` surface the plugin depends on, so tests can inject one. */
export type FetchImpl = (input: string, init: RequestInit) => Promise<Response>

/** Failure classes of {@link requestUsage}. */
export interface UsageRequestFailure {
  /** Request class, mirroring `RequestStatus.state`. */
  state: Exclude<RequestState, 'ok' | 'unconfigured'>
  /** HTTP status when a response arrived. */
  httpStatus?: number
  /** Sanitized short detail. */
  message?: string
  /** Delay requested by a `Retry-After` header. */
  retryAfterMs?: number
  /** Round-trip duration. */
  latencyMs: number
}

/** Success or failure of one usage request. */
export type UsageRequestResult =
  | { ok: true; payload: unknown; httpStatus: number; latencyMs: number }
  | { ok: false; failure: UsageRequestFailure }

/** Inputs of {@link requestUsage}. */
export interface UsageRequestOptions {
  /** Fully resolved `.../v1/usage` endpoint. */
  url: string
  /** Credential value; never logged and never echoed into an error. */
  apiKey: string
  /** Timeout in milliseconds. */
  timeoutMs?: number
  /** Transport override. */
  fetchImpl?: FetchImpl
  /** Caller cancellation, combined with the timeout. */
  signal?: AbortSignal
  /** Plugin version reported through `user-agent`. */
  userAgent?: string
  /** Clock override. */
  now?: () => number
}

/** Largest accepted error-body excerpt. */
const MAX_MESSAGE_CHARS = 200

/**
 * Strip control characters and bound an upstream message before it reaches the
 * UI or a log line.
 *
 * @param value - raw text.
 * @returns a single-line excerpt.
 */
export function sanitizeMessage(value: string): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_MESSAGE_CHARS)
}

/**
 * Extract the message of a Sub2API error body, which uses
 * `{ code, message }` (gateway middleware) or the OpenAI-shaped
 * `{ error: { message } }`.
 *
 * @param body - decoded body, when it was JSON.
 * @returns the message, or `undefined`.
 */
function messageOf(body: unknown): string | undefined {
  if (typeof body === 'object' && body !== null && !Array.isArray(body)) {
    const record = body as Record<string, unknown>
    if (typeof record.message === 'string') return sanitizeMessage(record.message)
    const error = record.error
    if (typeof error === 'string') return sanitizeMessage(error)
    if (typeof error === 'object' && error !== null) {
      const nested = (error as Record<string, unknown>).message
      if (typeof nested === 'string') return sanitizeMessage(nested)
    }
  }
  return undefined
}

/**
 * Parse a `Retry-After` header (delta seconds or HTTP date).
 *
 * @param value - raw header value.
 * @param now - epoch milliseconds used as "now".
 * @returns the delay in milliseconds, or `undefined`.
 */
export function parseRetryAfter(value: string | null, now: number): number | undefined {
  if (value === null) return undefined
  const trimmed = value.trim()
  if (trimmed === '') return undefined
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed)
    return Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1000)) : undefined
  }
  const date = Date.parse(trimmed)
  if (!Number.isFinite(date)) return undefined
  return Math.max(0, date - now)
}

/**
 * Map an HTTP status onto the request-state vocabulary.
 *
 * @param status - response status.
 * @returns the mapped state.
 */
function stateOfStatus(status: number): Exclude<RequestState, 'ok' | 'unconfigured'> {
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not-found'
  if (status === 429) return 'rate-limited'
  if (status >= 300 && status < 400) return 'redirect'
  if (status >= 400) return 'server-error'
  return 'bad-shape'
}

/**
 * Request `GET {base}/v1/usage` once.
 *
 * @param options - endpoint, credential, and transport overrides.
 * @returns the decoded payload or a classified failure.
 */
export async function requestUsage(options: UsageRequestOptions): Promise<UsageRequestResult> {
  const now = options.now ?? Date.now
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS
  const doFetch = options.fetchImpl ?? ((input, init) => fetch(input, init))
  const controller = new AbortController()
  const started = now()
  let timedOut = false
  const onAbort = (): void => { controller.abort() }
  if (options.signal !== undefined) {
    if (options.signal.aborted) controller.abort()
    else options.signal.addEventListener('abort', onAbort, { once: true })
  }
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  try {
    let response: Response
    try {
      response = await doFetch(options.url, {
        method: 'GET',
        // Redirects are not followed: a 30x is reported instead of re-sending
        // the credential to a location the user did not configure.
        redirect: 'manual',
        headers: {
          authorization: `Bearer ${options.apiKey}`,
          accept: 'application/json',
          'user-agent': options.userAgent ?? 'dsh-sub2api-quota',
        },
        signal: controller.signal,
      })
    } catch (error) {
      const latencyMs = now() - started
      if (timedOut) {
        return { ok: false, failure: { state: 'timeout', message: `Request timed out after ${String(timeoutMs)} ms`, latencyMs } }
      }
      const message = error instanceof Error ? error.message : String(error)
      return { ok: false, failure: { state: 'network', message: sanitizeMessage(message), latencyMs } }
    }

    const latencyMs = now() - started
    const httpStatus = response.status
    const retryAfterMs = parseRetryAfter(response.headers.get('retry-after'), now())

    if (httpStatus >= 300 && httpStatus < 400) {
      return {
        ok: false,
        failure: {
          state: 'redirect',
          httpStatus,
          message: 'The endpoint answered with a redirect, which the plugin does not follow',
          latencyMs,
        },
      }
    }

    let text = ''
    try {
      text = await response.text()
    } catch (error) {
      return {
        ok: false,
        failure: {
          state: timedOut ? 'timeout' : 'network',
          httpStatus,
          message: sanitizeMessage(error instanceof Error ? error.message : String(error)),
          latencyMs,
        },
      }
    }

    let body: unknown
    let parsed = false
    try {
      body = text === '' ? undefined : JSON.parse(text)
      parsed = true
    } catch {
      parsed = false
    }

    if (!response.ok) {
      return {
        ok: false,
        failure: {
          state: stateOfStatus(httpStatus),
          httpStatus,
          message: messageOf(body) ?? (parsed ? undefined : sanitizeMessage(text)),
          ...(retryAfterMs === undefined ? {} : { retryAfterMs }),
          latencyMs,
        },
      }
    }
    if (!parsed) {
      return {
        ok: false,
        failure: {
          state: 'bad-json',
          httpStatus,
          message: text === '' ? 'The endpoint returned an empty body' : sanitizeMessage(text),
          latencyMs,
        },
      }
    }
    return { ok: true, payload: body, httpStatus, latencyMs }
  } finally {
    clearTimeout(timer)
    if (options.signal !== undefined) options.signal.removeEventListener('abort', onAbort)
  }
}
