/**
 * A small, compatible implementation of the deepseek-harness Connection RPC
 * envelope on top of a Web Server prefix route.
 *
 * The package deliberately does not call `connection.rpc.handle`: that helper
 * registers its route by reading `webServer` through the *service's* shadow
 * context, which cannot resolve the service for a plugin consumer in this DSH
 * release (it throws "cannot get property webServer without inject"). Registering
 * the route here keeps the documented wire format — `POST /<channel>/<endpoint>`
 * carrying `{ type: 'client-request', rpcId, method, payload }` and answering
 * `{ type: 'server-response', rpcId, result }` — while the Host/Origin fence and
 * browser authentication stay in `connection.requestRejection`.
 */

/** Largest accepted request body. */
export const MAX_BODY_BYTES = 64 * 1024

/** The request envelope this transport accepts. */
export interface RpcEnvelope {
  /** Discriminator the Connection client sends. */
  type: 'client-request'
  /** Correlation id echoed in the response. */
  rpcId: string
  /** Endpoint name, which must equal the path's endpoint segment. */
  method: string
  /** Endpoint payload. */
  payload?: unknown
}

/** Minimal view of a node `IncomingMessage`. */
export interface RpcHttpRequest {
  /** HTTP method. */
  method?: string
  /** Request target, used for the endpoint segment. */
  url?: string
  /** Node headers. */
  headers: Record<string, string | string[] | undefined>
  /** Node's async body iterator. */
  [Symbol.asyncIterator](): AsyncIterator<Uint8Array | string>
}

/** Minimal view of a node `ServerResponse`. */
export interface RpcHttpResponse {
  /** Write the status line and headers. */
  writeHead(status: number, headers?: Record<string, string>): unknown
  /** Finish the response. */
  end(body?: string): unknown
  /** Optional close hook, used to abort the request signal. */
  on?(event: 'close', listener: () => void): unknown
  /** Optional add-on for the same hook (`once` is preferred when present). */
  once?(event: 'close', listener: () => void): unknown
}

/** One handler result, mirroring the Connection result contract. */
export type RpcHandlerResult =
  | { ok: true; value: unknown }
  | { ok: false; error: { code: string; message: string; details: object } }

/** Endpoint handler. */
export type RpcEndpointHandler = (
  endpoint: string,
  payload: unknown,
  signal: AbortSignal,
) => Promise<RpcHandlerResult>

/** Options of one served request. */
export interface ServeOptions {
  /** Channel prefix, such as `/sub2api-quota`. */
  channel: string
  /** Endpoint handler. */
  handler: RpcEndpointHandler
}

/**
 * Extract the endpoint segment of a channel path.
 *
 * @param channel - channel prefix.
 * @param pathname - request path.
 * @returns the endpoint, or `undefined` when the path is not below the channel.
 */
export function endpointFromPath(channel: string, pathname: string): string | undefined {
  if (!pathname.startsWith(`${channel}/`)) return undefined
  const endpoint = pathname.slice(channel.length + 1)
  const segments = endpoint.split('/')
  if (segments.some(segment => segment === '' || segment === '.' || segment === '..')) return undefined
  if (segments.some(segment => !/^[A-Za-z0-9_$.-]+$/.test(segment))) return undefined
  return endpoint
}

/**
 * Read a header value as one lowercase-free string.
 *
 * @param headers - node headers.
 * @param name - lowercase header name.
 * @returns the first value, or `undefined`.
 */
function headerOf(headers: RpcHttpRequest['headers'], name: string): string | undefined {
  const value = headers[name]
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value[0]
  return undefined
}

/**
 * Read the whole body with a size cap.
 *
 * @param request - incoming request.
 * @returns the body text, or `undefined` when it exceeds the cap.
 */
async function readBody(request: RpcHttpRequest): Promise<string | undefined> {
  const decoder = new TextDecoder()
  let total = 0
  let text = ''
  for await (const chunk of request) {
    const bytes = typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk
    total += bytes.byteLength
    if (total > MAX_BODY_BYTES) return undefined
    text += decoder.decode(bytes, { stream: true })
  }
  return text + decoder.decode()
}

/**
 * Whether a parsed body is a valid client envelope.
 *
 * @param body - parsed JSON.
 * @returns true for a well-formed envelope.
 */
export function isEnvelope(body: unknown): body is RpcEnvelope {
  if (typeof body !== 'object' || body === null) return false
  const record = body as Record<string, unknown>
  return record.type === 'client-request'
    && typeof record.rpcId === 'string'
    && record.rpcId.length > 0
    && typeof record.method === 'string'
    && record.method.length > 0
}

/**
 * Serve one Connection RPC exchange.
 *
 * Anything other than `POST` with a JSON envelope and a known endpoint is
 * refused with the same status the shipped carrier uses; a handler failure is a
 * 500 and never leaks the error into the response body beyond its message.
 *
 * @param request - incoming request.
 * @param response - outgoing response.
 * @param options - channel and handler.
 */
export async function serveRpcRequest(
  request: RpcHttpRequest,
  response: RpcHttpResponse,
  options: ServeOptions,
): Promise<void> {
  const pathname = (request.url ?? '/').split('?', 1)[0] ?? '/'
  const endpoint = endpointFromPath(options.channel, pathname)
  if (request.method !== 'POST' || endpoint === undefined) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    response.end('not found')
    return
  }

  const mediaType = headerOf(request.headers, 'content-type')?.split(';', 1)[0]?.trim().toLowerCase()
  if (mediaType !== 'application/json') {
    response.writeHead(415, { 'content-type': 'text/plain; charset=utf-8' })
    response.end('content type must be application/json')
    return
  }

  const text = await readBody(request)
  if (text === undefined) {
    response.writeHead(413, { 'content-type': 'text/plain; charset=utf-8' })
    response.end('body too large')
    return
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
    response.end('body is not JSON')
    return
  }

  if (!isEnvelope(parsed)) {
    response.writeHead(400, { 'content-type': 'application/json' })
    response.end(JSON.stringify({
      type: 'server-response',
      rpcId: 'invalid-request',
      result: {
        ok: false,
        error: { code: 'gateway/bad-request', message: 'invalid client-request message', details: {} },
      },
    }))
    return
  }

  if (parsed.method !== endpoint) {
    sendResult(response, parsed.rpcId, {
      ok: false,
      error: {
        code: 'gateway/bad-request',
        message: `method ${JSON.stringify(parsed.method)} does not match endpoint ${JSON.stringify(endpoint)}`,
        details: {},
      },
    })
    return
  }

  const controller = new AbortController()
  const onClose = (): void => { controller.abort() }
  if (typeof response.once === 'function') response.once('close', onClose)
  else if (typeof response.on === 'function') response.on('close', onClose)

  try {
    const result = await options.handler(endpoint, parsed.payload, controller.signal)
    sendResult(response, parsed.rpcId, result)
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
    response.end(`handler failure: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * Write one result envelope.
 *
 * @param response - outgoing response.
 * @param rpcId - correlation id echoed back.
 * @param result - handler result.
 */
function sendResult(response: RpcHttpResponse, rpcId: string, result: RpcHandlerResult): void {
  const envelope = { type: 'server-response', rpcId, result }
  response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(envelope))
}
