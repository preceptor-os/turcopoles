import { describe, expect, it } from 'vitest'
import type { Catalog, CatalogModel } from '@turcopoles/picker'
import { agentEnabled } from '../src/main/library/agent'

const makeModel = (id: string, over: Partial<CatalogModel> = {}): CatalogModel => ({
  id,
  name: id,
  family: 'gemma4',
  license: 'Apache-2.0',
  agentScore: 7.5,
  chatScore: 8,
  contextMax: 131072,
  minAppVersion: '0.3.109',
  addedAt: '2026-10-01',
  starter: false,
  builds: [{
    quant: 'Q4_K_M',
    url: `https://huggingface.co/eriktonon/${id}-GGUF/resolve/${'a'.repeat(40)}/${id}-Q4_K_M.gguf`,
    sha256: 'a'.repeat(64),
    sizeGB: 5.0,
    paramsB: 8,
    activeParamsB: 4,
  }],
  ...over,
})

const catalogOf = (...models: CatalogModel[]): Pick<Catalog, 'models'> => ({ models })

describe('agentEnabled', () => {
  it('always returns false when the global kill-switch is off', () => {
    const cat = catalogOf(makeModel('turcopoles-notes-e4b', { agentCapable: true }))
    expect(agentEnabled(false, 'turcopoles-notes-e4b', cat)).toBe(false)
    expect(agentEnabled(false, 'gemma-4-e4b', cat)).toBe(false)
    expect(agentEnabled(false, 'gemma-4-e4b')).toBe(false)
  })

  it('always returns false when modelId is missing or empty', () => {
    const cat = catalogOf(makeModel('turcopoles-notes-e4b', { agentCapable: true }))
    expect(agentEnabled(true, undefined, cat)).toBe(false)
    expect(agentEnabled(true, '', cat)).toBe(false)
    expect(agentEnabled(true, undefined)).toBe(false)
  })

  it('enables sovereign models declared agentCapable: true in the catalog', () => {
    const cat = catalogOf(
      makeModel('turcopoles-notes-e4b', { agentCapable: true, sovereign: true, tier: 'starter' }),
      makeModel('turcopoles-notes-12b', { agentCapable: true, sovereign: true, tier: 'balanced' }),
    )
    expect(agentEnabled(true, 'turcopoles-notes-e4b', cat)).toBe(true)
    expect(agentEnabled(true, 'turcopoles-notes-12b', cat)).toBe(true)
  })

  it('allows catalog agentCapable: false to override the legacy allowlist', () => {
    const cat = catalogOf(makeModel('gemma-4-e4b', { agentCapable: false }))
    expect(agentEnabled(true, 'gemma-4-e4b', cat)).toBe(false)
  })

  it('falls back to LEGACY_AGENT_MODELS when agentCapable is omitted in catalog or catalog is omitted', () => {
    const cat = catalogOf(makeModel('gemma-4-e4b'), makeModel('qwen3-1.7b'))
    expect(agentEnabled(true, 'gemma-4-e4b', cat)).toBe(true)
    expect(agentEnabled(true, 'qwen3-1.7b', cat)).toBe(false)
    expect(agentEnabled(true, 'gemma-4-e4b')).toBe(true)
    expect(agentEnabled(true, 'gemma-4-26b-a4b')).toBe(true)
    expect(agentEnabled(true, 'gpt-oss-20b')).toBe(true)
  })

  it('fails closed for unknown models', () => {
    expect(agentEnabled(true, 'unknown-model', catalogOf())).toBe(false)
    expect(agentEnabled(true, 'unknown-model')).toBe(false)
  })
})
