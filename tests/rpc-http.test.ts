/**
 * The Connection RPC transport this plugin serves on its own prefix route.
 *
 * These cover the wire contract the shipped browser carrier expects:
 * `POST <channel>/<endpoint>` with a `client-request` envelope answered by a
 * `server-response` envelope, and every refusal path.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  endpointFromPath, isEnvelope, serveRpcRequest, MAX_BODY_BYTES,
  type RpcEndpointHandler, type RpcHttpRequest, type RpcHttpResponse,
} from '../src/host/rpc-http.ts'

const CHANNEL = '/sub2api-quota'

/** One captured response. */
interface Captured {
  status: number
  headers: Record<string, string>
  body: string
}

/**
 * Build a fake request.
 *
 * @param init - method, url, headers, and body chunks.
 * @returns the request.
 */
function requestOf(init: {
  method?: string
  url?: string
  headers?: Record<string, string>
  body?: unknown
}): RpcHttpRequest {
  const body = init.body === undefined ? '' : JSON.stringify(init.body)
  return {
    method: init.method ?? 'POST',
    url: init.url ?? `${CHANNEL}/usage`,
    headers: init.headers ?? { 'content-type': 'application/json' },
    async *[Symbol.asyncIterator](): AsyncIterator<string> {
      if (body !== '') yield body
    },
  }
}

/**
 * Build a fake response.
 *
 * @returns the response and its capture.
 */
function responseOf(): { response: RpcHttpResponse; captured: Captured } {
  const captured: Captured = { status: 0, headers: {}, body: '' }
  const response: RpcHttpResponse = {
    writeHead(status, headers) { captured.status = status; captured.headers = headers ?? {} },
    end(body) { captured.body = body ?? '' },
  }
  return { response, captured }
}

/**
 * Run one exchange.
 *
 * @param request - fake request.
 * @param handler - endpoint handler.
 * @returns the captured response.
 */
async function serve(
  request: RpcHttpRequest,
  handler: RpcEndpointHandler = async () => ({ ok: true, value: { hello: 'world' } }),
): Promise<Captured> {
  const { response, captured } = responseOf()
  await serveRpcRequest(request, response, { channel: CHANNEL, handler })
  return captured
}

describe('endpointFromPath', () => {
  it('extracts a single and a nested endpoint', () => {
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota/usage'), 'usage')
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota/key/set'), 'key/set')
  })

  it('rejects unrelated, empty, and traversal paths', () => {
    assert.equal(endpointFromPath(CHANNEL, '/other/usage'), undefined)
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota'), undefined)
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota/'), undefined)
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota/../secrets'), undefined)
    assert.equal(endpointFromPath(CHANNEL, '/sub2api-quota/a b'), undefined)
  })
})

describe('isEnvelope', () => {
  it('accepts the shipped client envelope', () => {
    assert.equal(isEnvelope({ type: 'client-request', rpcId: 'r1', method: 'usage', payload: {} }), true)
  })

  it('rejects every malformed variant', () => {
    assert.equal(isEnvelope(null), false)
    assert.equal(isEnvelope('x'), false)
    assert.equal(isEnvelope({ type: 'server-response', rpcId: 'r1', method: 'usage' }), false)
    assert.equal(isEnvelope({ type: 'client-request', rpcId: '', method: 'usage' }), false)
    assert.equal(isEnvelope({ type: 'client-request', rpcId: 'r1', method: 2 }), false)
  })
})

describe('serveRpcRequest', () => {
  it('answers a valid call with a server-response envelope', async () => {
    const captured = await serve(requestOf({ body: { type: 'client-request', rpcId: 'abc', method: 'usage', payload: {} } }))
    assert.equal(captured.status, 200)
    assert.equal(captured.headers['content-type'], 'application/json; charset=utf-8')
    const body = JSON.parse(captured.body) as { type: string; rpcId: string; result: { ok: boolean; value: unknown } }
    assert.equal(body.type, 'server-response')
    assert.equal(body.rpcId, 'abc')
    assert.equal(body.result.ok, true)
    assert.deepEqual(body.result.value, { hello: 'world' })
  })

  it('passes the payload through to the handler', async () => {
    let seen: unknown
    const captured = await serve(
      requestOf({ url: `${CHANNEL}/key/set`, body: { type: 'client-request', rpcId: 'r2', method: 'key/set', payload: { ref: 'X' } } }),
      async (_endpoint, payload) => { seen = payload; return { ok: true, value: null } },
    )
    assert.deepEqual(seen, { ref: 'X' })
    assert.equal(captured.status, 200)
  })

  it('answers 404 for a non-POST method and for an unknown path', async () => {
    const get = await serve(requestOf({ method: 'GET' }))
    assert.equal(get.status, 404)
    const other = await serve(requestOf({ url: '/not-ours/usage' }))
    assert.equal(other.status, 404)
  })

  it('answers 415 without a JSON content type', async () => {
    const captured = await serve(requestOf({
      headers: { 'content-type': 'text/plain' },
      body: { type: 'client-request', rpcId: 'r3', method: 'usage' },
    }))
    assert.equal(captured.status, 415)
  })

  it('answers 400 for a body that is not JSON', async () => {
    const request: RpcHttpRequest = {
      method: 'POST',
      url: `${CHANNEL}/usage`,
      headers: { 'content-type': 'application/json' },
      async *[Symbol.asyncIterator](): AsyncIterator<string> { yield '{nope' },
    }
    assert.equal((await serve(request)).status, 400)
  })

  it('answers 400 for an envelope that fails validation', async () => {
    const captured = await serve(requestOf({ body: { type: 'client-request', rpcId: '', method: 'usage' } }))
    assert.equal(captured.status, 400)
    const body = JSON.parse(captured.body) as { result: { ok: boolean; error: { code: string } } }
    assert.equal(body.result.ok, false)
    assert.equal(body.result.error.code, 'gateway/bad-request')
  })

  it('refuses a method that does not match the path', async () => {
    const captured = await serve(requestOf({ body: { type: 'client-request', rpcId: 'r4', method: 'refresh', payload: {} } }))
    assert.equal(captured.status, 200)
    const body = JSON.parse(captured.body) as { result: { ok: boolean; error: { code: string } } }
    assert.equal(body.result.ok, false)
    assert.equal(body.result.error.code, 'gateway/bad-request')
  })

  it('turns a handler failure into a 500 without an envelope', async () => {
    const captured = await serve(requestOf({ body: { type: 'client-request', rpcId: 'r5', method: 'usage', payload: {} } }),
      async () => { throw new Error('boom') })
    assert.equal(captured.status, 500)
    assert.match(captured.body, /handler failure: boom/)
  })

  it('refuses a body above the cap', async () => {
    const request: RpcHttpRequest = {
      method: 'POST',
      url: `${CHANNEL}/usage`,
      headers: { 'content-type': 'application/json' },
      async *[Symbol.asyncIterator](): AsyncIterator<string> {
        yield 'x'.repeat(MAX_BODY_BYTES + 1)
      },
    }
    assert.equal((await serve(request)).status, 413)
  })
})
