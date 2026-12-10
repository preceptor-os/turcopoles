import { describe, expect, it } from 'vitest'
import { validateCatalog } from '../src/catalog-schema'
import real from '../../../catalog/catalog.json'
import licenses from '../../../catalog/licenses.json'
import { models } from './fixtures'

const shipped = real as Record<string, unknown>
const sha = /^[a-f0-9]{64}$/

describe('validateCatalog', () => {
  it('accepts the shipped catalog', () => {
    const r = validateCatalog(real, licenses)
    expect(r.ok ? [] : r.errors).toEqual([])
  })
  it('the 26B notes model needs a graphics card (#32)', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    expect(r.catalog.models.find((m) => m.id === 'gemma-4-26b-a4b')?.gpuOnly).toBe(true)
  })
  it('pins Parakeet like the other speech models: a URL at a fixed revision, a sha256, its size, an allowed licence with its credit', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    const p = r.catalog.parakeet!
    expect(p.url).toMatch(/^https:\/\/huggingface\.co\/ggml-org\/parakeet-GGUF\/resolve\/[a-f0-9]{40}\/ggml-parakeet-tdt-0\.6b-v3-q8_0\.bin$/)
    expect(p.sha256).toMatch(sha)
    expect(p.bytes / 1e9).toBeCloseTo(p.sizeGB, 1)
    expect(p.license).toBe('CC-BY-4.0')
    expect(p.attribution).toMatch(/NVIDIA/)
    expect(r.catalog.asr.some((a) => a.id === p.languageId)).toBe(true)
    expect(r.catalog.parakeetServer).toMatchObject({ bundled: true })
  })
  it('pins the voice model like the others: a URL, a sha256, its size, an allowed licence with its credit', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    const v = r.catalog.voices!
    expect(v.url).toMatch(/^https:\/\/github\.com\/k2-fsa\/sherpa-onnx\/releases\/download\/[\w-]+\/nemo_en_titanet_large\.onnx$/)
    expect(v.sha256).toMatch(sha)
    expect(v.bytes).toBe(101_405_493)
    expect(v.license).toBe('CC-BY-4.0')
    expect(v.attribution).toMatch(/NVIDIA/)
    expect(validateCatalog(real, licenses.filter((l) => l !== 'CC-BY-4.0')).ok).toBe(false)
    expect(validateCatalog({ ...shipped, voices: { ...v, sha256: 'not-a-hash' } }, licenses).ok).toBe(false)
  })
  it('a catalog without a voice model is still a catalog (nobody is told apart by voice)', () => {
    const { voices: _v, ...rest } = shipped
    expect(validateCatalog(rest, licenses).ok).toBe(true)
  })
  it('a catalog without Parakeet is still a catalog (whisper reads everything)', () => {
    const { parakeet: _p, parakeetServer: _s, ...rest } = shipped
    expect(validateCatalog(rest, licenses).ok).toBe(true)
  })
  it('pins every ASR model with a sha256', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    expect(r.catalog.asr.length).toBeGreaterThanOrEqual(2)
    for (const a of r.catalog.asr) expect(a.sha256).toMatch(sha)
  })
  it('takes a whisper-server entry that is bundled in the app: nothing to download', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    expect(r.catalog.whisperServer.bundled).toBe(true)
    expect(r.catalog.whisperServer.url).toBeUndefined()
  })
  it('rejects a whisper-server entry that is neither pending nor bundled and has no sha256', () => {
    const bad = { ...shipped, whisperServer: { id: 'whisper-server', tag: 'v1.9.5' } }
    expect(validateCatalog(bad, licenses).ok).toBe(false)
  })
  it('pins the embedding model (meaning search across meetings) with a sha256, its size and its vector length', () => {
    const r = validateCatalog(real, licenses)
    if (!r.ok) throw new Error(r.errors.join('; '))
    expect(r.catalog.embedding.sha256).toMatch(sha)
    expect(r.catalog.embedding.url).toMatch(/\/resolve\/[a-f0-9]{40}\//)
    expect(r.catalog.embedding.dims).toBeGreaterThan(0)
  })
  it('rejects an embedding model without a sha256, or with a disallowed license', () => {
    const embedding = shipped.embedding as Record<string, unknown>
    expect(validateCatalog({ ...shipped, embedding: { ...embedding, sha256: '' } }, licenses).ok).toBe(false)
    expect(validateCatalog({ ...shipped, embedding: { ...embedding, license: 'CC-BY-NC-4.0' } }, licenses).ok).toBe(false)
  })
  it('rejects an ASR model without a sha256', () => {
    const asr = (shipped.asr as Record<string, unknown>[]).map((a) => ({ ...a, sha256: '' }))
    expect(validateCatalog({ ...shipped, asr }, licenses).ok).toBe(false)
  })
  it('rejects disallowed licenses', () => {
    const r = validateCatalog({ ...shipped, models: [{ ...models[0], license: 'CC-BY-NC-4.0' }] }, licenses)
    expect(r.ok).toBe(false)
  })
  it('rejects a disallowed ASR license', () => {
    const asr = (shipped.asr as Record<string, unknown>[]).map((a) => ({ ...a, license: 'CC-BY-NC-4.0' }))
    expect(validateCatalog({ ...shipped, asr }, licenses).ok).toBe(false)
  })
  it('rejects duplicate ids', () => {
    const r = validateCatalog({ ...shipped, models: [models[0], models[0]] }, licenses)
    expect(r.ok).toBe(false)
  })
  it('rejects missing sha256', () => {
    const bad = { ...models[0], builds: [{ ...models[0].builds[0], sha256: '' }] }
    expect(validateCatalog({ ...shipped, models: [bad] }, licenses).ok).toBe(false)
  })
  it('requires at least one starter model', () => {
    expect(validateCatalog({ ...shipped, models: [models[3]] }, licenses).ok).toBe(false)
  })
  it('accepts optional sovereign metadata, tier, agentCapable and valid HTTPS mirrors', () => {
    const sovereign = {
      ...models[2],
      id: 'turcopoles-notes-e4b',
      agentCapable: true,
      sovereign: true,
      tier: 'starter' as const,
      builds: [{
        ...models[2].builds[0],
        url: 'https://huggingface.co/eriktonon/turcopoles-notes-e4b-GGUF/resolve/' + 'b'.repeat(40) + '/turcopoles-notes-e4b-Q4_K_M.gguf',
        mirrors: [
          'https://github.com/eriktonon/turcopoles-models/releases/download/v1/turcopoles-notes-e4b-Q4_K_M.gguf',
          'https://cdn.example.org/models/turcopoles-notes-e4b-Q4_K_M.gguf',
        ],
      }],
    }
    const r = validateCatalog({ ...shipped, models: [sovereign] }, licenses)
    expect(r.ok ? [] : r.errors).toEqual([])
    if (!r.ok) throw new Error(r.errors.join('; '))
    expect(r.catalog.models[0]).toMatchObject({ agentCapable: true, sovereign: true, tier: 'starter' })
    expect(r.catalog.models[0].builds[0].mirrors).toHaveLength(2)
  })
  it('rejects invalid tier or more than 5 mirrors', () => {
    const badTier = { ...models[2], tier: 'ultra' }
    expect(validateCatalog({ ...shipped, models: [badTier] }, licenses).ok).toBe(false)
    const tooManyMirrors = {
      ...models[2],
      builds: [{
        ...models[2].builds[0],
        mirrors: Array.from({ length: 6 }, (_, i) => `https://mirror${i}.example.org/m.gguf`),
      }],
    }
    expect(validateCatalog({ ...shipped, models: [tooManyMirrors] }, licenses).ok).toBe(false)
  })
  it('rejects unsafe artifact URLs on both build.url and mirrors (non-HTTPS, private/transition IPs, CGNAT, credentials, raw traversal)', () => {
    const unsafeUrls = [
      'http://cdn.example.org/model.gguf',
      'file:///tmp/model.gguf',
      'https://user:pass@cdn.example.org/model.gguf',
      'https://localhost/model.gguf',
      'https://localhost./model.gguf',
      'https://local/model.gguf',
      'https://internal/model.gguf',
      'https://router.home.arpa/model.gguf',
      'https://box.lan/model.gguf',
      'https://127.0.0.1/model.gguf',
      'https://10.0.0.5/model.gguf',
      'https://100.64.0.1/model.gguf',
      'https://172.16.0.1/model.gguf',
      'https://192.168.3.109/model.gguf',
      'https://198.18.0.1/model.gguf',
      'https://224.0.0.1/model.gguf',
      'https://169.254.169.254/model.gguf',
      'https://0.0.0.0/model.gguf',
      'https://[::]/model.gguf',
      'https://[::1]/model.gguf',
      'https://[::127.0.0.1]/model.gguf',
      'https://[::192.168.3.1]/model.gguf',
      'https://[::ffff:127.0.0.1]/model.gguf',
      'https://[::ffff:0:127.0.0.1]/model.gguf',
      'https://[64:ff9b::127.0.0.1]/model.gguf',
      'https://[64:ff9b:1::10.0.0.1]/model.gguf',
      'https://[2002:7f00:0001::1]/model.gguf',
      'https://[2001:db8::1]/model.gguf',
      'https://[fe80::1]/model.gguf',
      'https://[fd00::1]/model.gguf',
      'https://[ff02::1]/model.gguf',
      'https://nas.local/model.gguf',
      'https://cache.internal/model.gguf',
      'https://cdn.example.org/notes.txt',
      'https://cdn.example.org/.hidden.gguf',
      'https://cdn.example.org/foo..bar.gguf',
      'https://cdn.example.org/a/../model.gguf',
      'https://cdn.example.org/%2e%2e/model.gguf',
      'https://cdn.example.org/%2e./model.gguf',
      'https://cdn.example.org/a%2fb.gguf',
      'https://cdn.example.org/a%5cb.gguf',
      'https://cdn.example.org/..%2F..%2Fetc%2Fpasswd',
    ]
    for (const bad of unsafeUrls) {
      const badPrimary = { ...models[2], builds: [{ ...models[2].builds[0], url: bad }] }
      expect(validateCatalog({ ...shipped, models: [badPrimary] }, licenses).ok, `primary: ${bad}`).toBe(false)
      const badMirror = { ...models[2], builds: [{ ...models[2].builds[0], mirrors: [bad] }] }
      expect(validateCatalog({ ...shipped, models: [badMirror] }, licenses).ok, `mirror: ${bad}`).toBe(false)
    }
  })
  it('rejects duplicate mirror URLs including matching build.url', () => {
    const sameAsPrimary = {
      ...models[2],
      builds: [{ ...models[2].builds[0], mirrors: [models[2].builds[0].url] }],
    }
    const r1 = validateCatalog({ ...shipped, models: [sameAsPrimary] }, licenses)
    expect(r1.ok).toBe(false)
    if (!r1.ok) expect(r1.errors.some((e) => e.includes('duplicate mirror url'))).toBe(true)

    const dupMirrors = {
      ...models[2],
      builds: [{
        ...models[2].builds[0],
        mirrors: ['https://cdn.example.org/m.gguf', 'https://cdn.example.org/m.gguf'],
      }],
    }
    const r2 = validateCatalog({ ...shipped, models: [dupMirrors] }, licenses)
    expect(r2.ok).toBe(false)
    if (!r2.ok) expect(r2.errors.some((e) => e.includes('duplicate mirror url'))).toBe(true)
  })
})
