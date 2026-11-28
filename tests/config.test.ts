/**
 * Configuration resolution: defaults, normalization, deduplication, clamping,
 * and the volatile-reference path the Loader actually hands to `apply`.
 */

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { Config, activeProfileOf, idFromName, resolveConfig, resolveProfile, unwrapVolatile } from '../src/host/config.ts'
import { DEFAULT_BASE_URL, DEFAULT_CREDENTIAL_REF } from '../src/shared/types.ts'

describe('resolveConfig', () => {
  it('synthesizes the default profile when the row lists none', () => {
    const { config, warnings } = resolveConfig({})
    assert.equal(config.profiles.length, 1)
    assert.equal(config.profiles[0]!.baseUrl, DEFAULT_BASE_URL)
    assert.equal(config.profiles[0]!.usageUrl, `${DEFAULT_BASE_URL}/v1/usage`)
    assert.equal(config.profiles[0]!.apiKeyRef, DEFAULT_CREDENTIAL_REF)
    assert.equal(config.activeProfileId, config.profiles[0]!.id)
    assert.equal(warnings.length, 0)
  })

  it('applies documented defaults', () => {
    const { config } = resolveConfig({})
    assert.equal(config.enabled, true)
    assert.equal(config.refreshIntervalSec, 60)
    assert.equal(config.ballSize, 36)
    assert.equal(config.animateLiquid, true)
    assert.equal(config.showAmounts, true)
    assert.equal(config.showResetTime, true)
    assert.equal(config.quotaSource, 'auto')
    assert.equal(config.language, 'auto')
    assert.equal(config.ballMetric, 'auto')
    assert.equal(config.mockScenario, 'off')
  })

  it('normalizes a configured base URL', () => {
    const { config } = resolveConfig({
      profiles: [{ id: 'proxy', name: 'Proxy', baseUrl: 'https://relay.example.com/sub2api/v1', apiKeyRef: 'RELAY_KEY' }],
      activeProfileId: 'proxy',
    })
    const profile = activeProfileOf(config)
    assert.equal(profile.baseUrl, 'https://relay.example.com/sub2api')
    assert.equal(profile.usageUrl, 'https://relay.example.com/sub2api/v1/usage')
    assert.equal(profile.apiKeyRef, 'RELAY_KEY')
    assert.equal(config.activeProfileId, 'proxy')
  })

  it('falls back to the default profile when every entry is unusable', () => {
    const { config, warnings } = resolveConfig({ profiles: [{ baseUrl: 'ftp://example.com' }] })
    assert.equal(config.profiles.length, 1)
    assert.equal(config.profiles[0]!.baseUrl, DEFAULT_BASE_URL)
    assert.ok(warnings.some(warning => warning.includes('must use http or https')))
    assert.ok(warnings.includes('profile-fallback:default'))
  })

  it('skips only the unusable entries', () => {
    const { config } = resolveConfig({
      profiles: [
        { id: 'bad', baseUrl: 'ftp://nope' },
        { id: 'good', baseUrl: 'https://good.example.com' },
      ],
    })
    assert.equal(config.profiles.length, 1)
    assert.equal(config.profiles[0]!.id, 'good')
  })

  it('deduplicates profile ids', () => {
    const { config, warnings } = resolveConfig({
      profiles: [
        { id: 'same', baseUrl: 'https://a.example.com' },
        { id: 'same', baseUrl: 'https://b.example.com' },
      ],
    })
    assert.deepEqual(config.profiles.map(profile => profile.id), ['same', 'same-2'])
    assert.ok(warnings.some(warning => warning.startsWith('profile-id-deduplicated')))
  })

  it('falls back to the first profile when the active id is unknown', () => {
    const { config, warnings } = resolveConfig({
      profiles: [{ id: 'only', baseUrl: 'https://a.example.com' }],
      activeProfileId: 'missing',
    })
    assert.equal(config.activeProfileId, 'only')
    assert.ok(warnings.some(warning => warning.startsWith('active-profile-fallback')))
  })

  it('clamps numeric fields instead of trusting them', () => {
    const { config } = resolveConfig({ refreshIntervalSec: 1, ballSize: 999 })
    assert.equal(config.refreshIntervalSec, 15)
    assert.equal(config.ballSize, 64)
  })

  it('rejects unknown enum members', () => {
    const { config } = resolveConfig({ quotaSource: 'nope', language: 'fr', ballMetric: '1m', mockScenario: '42' })
    assert.equal(config.quotaSource, 'auto')
    assert.equal(config.language, 'auto')
    assert.equal(config.ballMetric, 'auto')
    assert.equal(config.mockScenario, 'off')
  })

  it('replaces an invalid credential reference with the default', () => {
    const { config } = resolveConfig({ profiles: [{ apiKeyRef: 'not a ref!' }] })
    assert.equal(config.profiles[0]!.apiKeyRef, DEFAULT_CREDENTIAL_REF)
  })

  it('reads the volatile references the Loader hands to apply', () => {
    const parsed = Config({
      profiles: [{ id: 'live', name: 'Live', baseUrl: 'https://live.example.com/v1', apiKeyRef: 'LIVE_KEY' }],
      activeProfileId: 'live',
      refreshIntervalSec: 30,
      ballSize: 48,
      showAmounts: false,
      mockScenario: '75',
    })
    const { config } = resolveConfig(parsed)
    assert.equal(config.activeProfileId, 'live')
    assert.equal(config.refreshIntervalSec, 30)
    assert.equal(config.ballSize, 48)
    assert.equal(config.showAmounts, false)
    assert.equal(config.mockScenario, '75')
    assert.equal(activeProfileOf(config).usageUrl, 'https://live.example.com/v1/usage')
  })

  it('unwraps a volatile reference and passes plain values through', () => {
    const parsed = Config({ ballSize: 48 })
    assert.equal(unwrapVolatile(parsed.ballSize), 48)
    assert.equal(unwrapVolatile(24), 24)
    assert.equal(unwrapVolatile({ get: () => 7 }), 7)
  })
})

describe('resolveProfile', () => {
  it('synthesizes an id and a name for an unnamed entry', () => {
    const result = resolveProfile({}, { index: 2 })
    assert.equal(result.ok, true)
    if (result.ok) {
      assert.equal(result.profile.id, 'default2')
      assert.equal(result.profile.name, 'Sub2API 3')
    }
  })

  it('rejects an unusable base URL', () => {
    const result = resolveProfile({ baseUrl: 'https://' }, { index: 0 })
    assert.equal(result.ok, false)
  })
})

describe('idFromName', () => {
  it('slugifies and deduplicates', () => {
    assert.equal(idFromName('Main Account', []), 'main-account')
    assert.equal(idFromName('Main Account', ['main-account']), 'main-account-2')
    assert.equal(idFromName('***', []), 'default')
  })
})
