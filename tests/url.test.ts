/**
 * Base-URL normalization: the shapes users paste, the canonical form, and the
 * promise that no `/v1/v1/usage` can ever be produced.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { BaseUrlError, normalizeBaseUrl, tryNormalizeBaseUrl, usageUrlOf } from '../src/shared/url.ts'

describe('normalizeBaseUrl', () => {
  it('accepts a bare host and adds https', () => {
    const result = normalizeBaseUrl('example.com')
    assert.equal(result.baseUrl, 'https://example.com')
    assert.equal(result.usageUrl, 'https://example.com/v1/usage')
    assert.equal(result.origin, 'https://example.com')
    assert.equal(result.pathPrefix, '')
  })

  it('accepts a trailing slash', () => {
    assert.equal(normalizeBaseUrl('https://example.com/').usageUrl, 'https://example.com/v1/usage')
  })

  it('accepts a /v1 gateway root', () => {
    assert.equal(normalizeBaseUrl('https://example.com/v1').usageUrl, 'https://example.com/v1/usage')
  })

  it('accepts a /v1/ root with a trailing slash', () => {
    assert.equal(normalizeBaseUrl('https://example.com/v1/').usageUrl, 'https://example.com/v1/usage')
  })

  it('accepts the full endpoint and does not duplicate it', () => {
    const result = normalizeBaseUrl('https://example.com/v1/usage')
    assert.equal(result.baseUrl, 'https://example.com')
    assert.equal(result.usageUrl, 'https://example.com/v1/usage')
  })

  it('accepts the full endpoint with a trailing slash', () => {
    assert.equal(normalizeBaseUrl('https://example.com/v1/usage/').usageUrl, 'https://example.com/v1/usage')
  })

  it('keeps a reverse-proxy prefix', () => {
    const result = normalizeBaseUrl('https://example.com/sub2api')
    assert.equal(result.baseUrl, 'https://example.com/sub2api')
    assert.equal(result.usageUrl, 'https://example.com/sub2api/v1/usage')
    assert.equal(result.pathPrefix, '/sub2api')
  })

  it('keeps a proxy prefix in front of /v1', () => {
    assert.equal(normalizeBaseUrl('https://example.com/a/v1').usageUrl, 'https://example.com/a/v1/usage')
  })

  it('keeps a proxy prefix in front of the full endpoint', () => {
    assert.equal(normalizeBaseUrl('https://example.com/a/v1/usage').usageUrl, 'https://example.com/a/v1/usage')
  })

  it('collapses repeated slashes and stray dot segments', () => {
    assert.equal(normalizeBaseUrl('https://example.com//a//b/').baseUrl, 'https://example.com/a/b')
    assert.equal(normalizeBaseUrl('https://example.com/a/./b').baseUrl, 'https://example.com/a/b')
  })

  it('never emits a duplicated v1', () => {
    assert.equal(normalizeBaseUrl('https://example.com/v1/v1').usageUrl, 'https://example.com/v1/usage')
    assert.equal(normalizeBaseUrl('https://example.com/v1/v1/usage').usageUrl, 'https://example.com/v1/usage')
    assert.equal(normalizeBaseUrl('https://example.com/v1/v1/v1/').usageUrl, 'https://example.com/v1/usage')
  })

  it('normalizes case of scheme and host but preserves path case', () => {
    const result = normalizeBaseUrl('HTTPS://Example.COM/Proxy/v1')
    assert.equal(result.baseUrl, 'https://example.com/Proxy')
    assert.equal(result.usageUrl, 'https://example.com/Proxy/v1/usage')
  })

  it('keeps a non-default port', () => {
    assert.equal(normalizeBaseUrl('http://localhost:8080/v1').usageUrl, 'http://localhost:8080/v1/usage')
  })

  it('drops query and hash', () => {
    const result = normalizeBaseUrl('https://example.com/v1?x=1#y')
    assert.equal(result.usageUrl, 'https://example.com/v1/usage')
  })

  it('is idempotent', () => {
    for (const input of [
      'https://example.com',
      'https://example.com/v1',
      'https://example.com/v1/usage',
      'https://example.com/a/v1/',
      'example.com/sub2api/v1',
    ]) {
      const first = normalizeBaseUrl(input)
      const second = normalizeBaseUrl(first.baseUrl)
      assert.equal(second.baseUrl, first.baseUrl, `base stays stable for ${input}`)
      assert.equal(second.usageUrl, first.usageUrl, `endpoint stays stable for ${input}`)
      assert.equal(normalizeBaseUrl(first.usageUrl).usageUrl, first.usageUrl)
    }
  })

  it('rejects an empty value', () => {
    assert.throws(() => normalizeBaseUrl('   '), (error: unknown) => {
      assert.ok(error instanceof BaseUrlError)
      assert.equal(error.code, 'empty')
      return true
    })
  })

  it('rejects a non-http scheme', () => {
    assert.throws(() => normalizeBaseUrl('ftp://example.com'), (error: unknown) => {
      assert.ok(error instanceof BaseUrlError)
      assert.equal(error.code, 'scheme')
      return true
    })
  })

  it('rejects embedded credentials', () => {
    assert.throws(() => normalizeBaseUrl('https://user:pass@example.com'), (error: unknown) => {
      assert.ok(error instanceof BaseUrlError)
      assert.equal(error.code, 'credentials')
      return true
    })
  })

  it('rejects garbage', () => {
    assert.throws(() => normalizeBaseUrl('https://'), BaseUrlError)
  })

  it('reports rejections without throwing through tryNormalizeBaseUrl', () => {
    const result = tryNormalizeBaseUrl('')
    assert.equal(result.ok, false)
    if (!result.ok) assert.equal(result.code, 'empty')
  })

  it('resolves an endpoint from a stored base URL', () => {
    assert.equal(usageUrlOf('https://example.com/sub2api'), 'https://example.com/sub2api/v1/usage')
  })
})
