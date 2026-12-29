import { z } from 'zod'
import type { Catalog } from './types'

const SAFE_URL_NAME = /^(?!\.)[\w.-]+\.(gguf|bin|onnx)$/

function parseIpv4Octets(host: string): [number, number, number, number] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)
  if (!m) return null
  const octets: [number, number, number, number] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])]
  return octets.some((o) => o > 255) ? null : octets
}

function isPrivateIpv4Octets(a: number, b: number): boolean {
  return (
    a === 0 ||
    a === 10 ||
    (a === 100 && b >= 64 && b <= 127) ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  )
}

function isPrivateIpv4(host: string): boolean {
  const octets = parseIpv4Octets(host)
  return octets !== null && isPrivateIpv4Octets(octets[0], octets[1])
}

function parseIpv6Hextets(raw: string): number[] | null {
  if (!raw || raw.includes('%')) return null
  let input = raw
  const lastColon = input.lastIndexOf(':')
  if (lastColon !== -1 && input.slice(lastColon + 1).includes('.')) {
    const octets = parseIpv4Octets(input.slice(lastColon + 1))
    if (!octets) return null
    const hi = ((octets[0] << 8) | octets[1]).toString(16)
    const lo = ((octets[2] << 8) | octets[3]).toString(16)
    input = `${input.slice(0, lastColon + 1)}${hi}:${lo}`
  }
  const halves = input.split('::')
  if (halves.length > 2) return null
  const parsePart = (part: string): number[] | null => {
    if (!part) return []
    const nums: number[] = []
    for (const g of part.split(':')) {
      if (!/^[0-9a-f]{1,4}$/.test(g)) return null
      nums.push(parseInt(g, 16))
    }
    return nums
  }
  const left = parsePart(halves[0])
  if (!left) return null
  if (halves.length === 1) return left.length === 8 ? left : null
  const right = parsePart(halves[1])
  if (!right) return null
  const missing = 8 - (left.length + right.length)
  if (missing < 1) return null
  return [...left, ...Array<number>(missing).fill(0), ...right]
}

function isPrivateIpv6(bare: string): boolean {
  const h = parseIpv6Hextets(bare)
  if (!h) return true
  const zeros0to5 = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0
  if (zeros0to5) return true // ::/128, ::1/128, ::/96 (IPv4-compatible)
  if (h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0xffff) return true // ::ffff:0:0/96 (IPv4-mapped)
  if (h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0xffff && h[5] === 0) return true // ::ffff:0:0:0/96 (RFC 2765 IPv4-translated)
  if ((h[0] & 0xffc0) === 0xfe80) return true // fe80::/10 (link-local)
  if ((h[0] & 0xfe00) === 0xfc00) return true // fc00::/7 (ULA)
  if ((h[0] & 0xff00) === 0xff00) return true // ff00::/8 (multicast)
  if (h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0) return true // 64:ff9b::/96 (NAT64)
  if (h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0x0001) return true // 64:ff9b:1::/48 (NAT64 local)
  if (h[0] === 0x2001 && h[1] === 0x0db8) return true // 2001:db8::/32 (documentation)
  if (h[0] === 0x2002) return isPrivateIpv4Octets(h[1] >> 8, h[1] & 0xff) // 2002::/16 (6to4)
  return false
}

function isPrivateHost(hostname: string): boolean {
  const bare = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '')
  if (!bare) return true
  if (
    bare === 'localhost' ||
    bare === 'local' ||
    bare === 'internal' ||
    bare.endsWith('.localhost') ||
    bare.endsWith('.local') ||
    bare.endsWith('.internal') ||
    bare.endsWith('.home.arpa') ||
    bare.endsWith('.lan')
  ) return true
  if (bare.includes(':')) return isPrivateIpv6(bare)
  return isPrivateIpv4(bare)
}

function hasUnsafeRawPath(raw: string): boolean {
  const schemeEnd = raw.indexOf('://')
  if (schemeEnd === -1) return true
  const beforeQuery = raw.slice(schemeEnd + 3).split(/[?#]/, 1)[0]
  if (beforeQuery.includes('\\')) return true
  const pathStart = beforeQuery.indexOf('/')
  if (pathStart === -1) return true
  const rawPath = beforeQuery.slice(pathStart)
  return /\.\.|%2f|%5c|%2e/i.test(rawPath)
}

function isSafeArtifactUrl(raw: string): boolean {
  if (hasUnsafeRawPath(raw)) return false
  let parsed: URL
  try { parsed = new URL(raw) } catch { return false }
  if (parsed.protocol !== 'https:') return false
  if (parsed.username || parsed.password) return false
  if (isPrivateHost(parsed.hostname)) return false
  const rawSegment = parsed.pathname.split('/').pop() ?? ''
  let name: string
  try { name = decodeURIComponent(rawSegment) } catch { return false }
  return SAFE_URL_NAME.test(name) && !name.includes('..')
}

const ArtifactUrl = z.string().url().refine(isSafeArtifactUrl, {
  message: 'artifact URL must be a public https URL ending in .gguf, .bin or .onnx',
})

const Build = z.object({
  quant: z.string().min(1),
  url: ArtifactUrl,
  mirrors: z.array(ArtifactUrl).max(5).optional(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  sizeGB: z.number().positive(),
  paramsB: z.number().positive(),
  activeParamsB: z.number().positive(),
})

const Model = z.object({
  id: z.string().regex(/^[a-z0-9.-]+$/),
  name: z.string().min(1),
  family: z.string().min(1),
  license: z.string().min(1),
  agentScore: z.number().min(0).max(10),
  chatScore: z.number().min(0).max(10),
  contextMax: z.number().int().positive(),
  minAppVersion: z.string(),
  addedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  starter: z.boolean(),
  agentCapable: z.boolean().optional(),
  sovereign: z.boolean().optional(),
  tier: z.enum(['starter', 'balanced', 'pro']).optional(),
  lastResort: z.boolean().optional(),
  squeezedOf: z.string().optional(),
  gpuOnly: z.boolean().optional(),
  description: z.string().max(80).optional(),
  builds: z.array(Build).min(1),
})

const Sha = z.string().regex(/^[a-f0-9]{64}$/)
const Id = z.string().regex(/^[a-z0-9._-]+$/)

const Asr = z.object({
  id: Id, name: z.string().min(1), license: z.string().min(1),
  url: z.string().url(), sha256: Sha,
  sizeGB: z.number().positive(), bytes: z.number().int().positive(), minMemGB: z.number().min(0),
  gpuOnly: z.boolean().optional(), lastResort: z.boolean().optional(),
})

/** Parakeet for the languages it covers; languageId is the whisper in `asr` that hears which language a track is in */
const Parakeet = Asr.extend({ languageId: Id, attribution: z.string().min(1) })

/** the model that turns text into vectors for meaning search across meetings (EmbeddingGemma); dims: the length Turcopoles keeps */
const Embedding = z.object({
  id: Id, name: z.string().min(1), license: z.string().min(1),
  url: z.string().url(), sha256: Sha, bytes: z.number().int().positive(), dims: z.number().int().positive(),
})

/** the model that tells speakers apart by voice after a meeting (TitaNet); attribution: the credit its licence asks for */
const Voices = z.object({
  id: Id, name: z.string().min(1), license: z.string().min(1), attribution: z.string().min(1),
  url: z.string().url(), sha256: Sha, bytes: z.number().int().positive(),
})

// a program Turcopoles downloads has url, sha256 and bytes; one that is pending or bundled in the app has none
const Binary = z.object({
  id: Id, tag: z.string().min(1),
  url: z.string().url().optional(), sha256: Sha.optional(), bytes: z.number().int().positive().optional(),
  pending: z.boolean().optional(), bundled: z.boolean().optional(), note: z.string().optional(),
}).refine((b) => b.pending || b.bundled || (b.url && b.sha256 && b.bytes), { message: 'needs url, sha256 and bytes unless pending or bundled' })

export const CatalogSchema = z.object({
  version: z.literal(1),
  models: z.array(Model).min(1),
  whisperCpp: z.object({ tag: z.string().min(1), commit: z.string().regex(/^[a-f0-9]{40}$/) }),
  asr: z.array(Asr).min(1),
  parakeet: Parakeet.optional(),
  whisperServer: Binary,
  parakeetServer: Binary.optional(),
  embedding: Embedding,
  voices: Voices.optional(),
  // Cohere Transcribe 2 Nano: one file with its credit, like the voice model
  cohere: Voices.optional(),
})

export function validateCatalog(raw: unknown, allowedLicenses: string[]): { ok: true; catalog: Catalog } | { ok: false; errors: string[] } {
  const parsed = CatalogSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) }
  const errors: string[] = []
  const seen = new Set<string>()
  for (const m of parsed.data.models) {
    if (seen.has(m.id)) errors.push(`duplicate id ${m.id}`)
    seen.add(m.id)
    if (!allowedLicenses.includes(m.license)) errors.push(`${m.id}: license ${m.license} not allowed`)
    for (const b of m.builds) {
      if (!b.mirrors?.length) continue
      const urls = new Set<string>([b.url])
      for (const mirror of b.mirrors) {
        if (urls.has(mirror)) errors.push(`${m.id}: duplicate mirror url`)
        urls.add(mirror)
      }
    }
  }
  for (const a of parsed.data.asr) if (!allowedLicenses.includes(a.license)) errors.push(`${a.id}: license ${a.license} not allowed`)
  const pk = parsed.data.parakeet
  if (pk && !allowedLicenses.includes(pk.license)) errors.push(`${pk.id}: license ${pk.license} not allowed`)
  if (pk && !parsed.data.asr.some((a) => a.id === pk.languageId)) errors.push(`${pk.id}: languageId ${pk.languageId} is not a speech model in the catalog`)
  if (!allowedLicenses.includes(parsed.data.embedding.license)) errors.push(`${parsed.data.embedding.id}: license ${parsed.data.embedding.license} not allowed`)
  for (const m of [parsed.data.voices, parsed.data.cohere]) if (m && !allowedLicenses.includes(m.license)) errors.push(`${m.id}: license ${m.license} not allowed`)
  if (!parsed.data.models.some((m) => m.starter)) errors.push('catalog needs at least one starter model')
  return errors.length ? { ok: false, errors } : { ok: true, catalog: parsed.data as Catalog }
}
