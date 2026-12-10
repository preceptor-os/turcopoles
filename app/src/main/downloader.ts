import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { statfs } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { Fetch } from './proxyFetch'

export class DiskSpaceError extends Error {
  name = 'DiskSpaceError'
  constructor(public needGB: number) { super(`Not enough disk space. Free up ${needGB} GB and try again.`) }
}
export class ChecksumError extends Error { name = 'ChecksumError' }

export type Progress = { fraction: number; etaSec: number }
export type EnsureOpts = {
  url: string
  /** Optional public HTTPS fallback URLs serving the exact same file (same sha256) */
  mirrors?: string[]
  sha256: string; sizeGB: number; dir: string
  /** where the file goes inside dir (may be nested, like a model folder's files); the url's own name when left out */
  fileName?: string
  onProgress?: (p: Progress) => void; signal?: AbortSignal
  /** Internal test-only opt-in for local http://127.0.0.1 mock servers; never enabled in production */
  allowInsecureLocal?: boolean
}
export type DownloadDeps = {
  download(url: string, dir: string, fileName: string, onProgress: (p: Progress) => void, signal?: AbortSignal): Promise<void>
  hashFile(path: string): Promise<string>
  freeDiskGB(dir: string): Promise<number>
}

const DISK_HEADROOM_GB = 10

// plain names only: no "..", no leading dot or slash. Nested parts allowed for model folders
const SAFE_PART = /^(?!\.)[\w.-]+$/
const SAFE_URL_NAME = /^[\w.-]+\.(gguf|bin|onnx)$/

/** Throws on anything that could leave the models folder */
export function safeRelPath(p: string): string {
  const parts = p.split('/')
  if (!parts.every((x) => SAFE_PART.test(x) && x !== '..')) throw new Error(`Unsafe model file name: ${p}`)
  return p
}

/** Local file name for a model URL. Throws on anything that isn't a plain `.gguf`, `.bin` or `.onnx` name. */
export function fileNameFor(url: string): string {
  const name = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '')
  if (!SAFE_URL_NAME.test(name) || name.startsWith('.') || name.includes('..')) throw new Error(`Unsafe model file name: ${name}`)
  return name
}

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

/** Validates a public HTTPS model download/mirror URL against protocol downgrade, RFC1918/loopback/IPv6 transition hosts, embedded credentials and unsafe filenames/paths. */
export function validateDownloadUrl(raw: string): string {
  if (hasUnsafeRawPath(raw)) throw new Error(`Unsafe model URL path: ${raw}`)
  const parsed = new URL(raw)
  if (parsed.protocol !== 'https:') throw new Error(`Unsafe model URL protocol: ${parsed.protocol}`)
  if (parsed.username || parsed.password) throw new Error('Unsafe model URL: embedded credentials are not allowed')
  if (isPrivateHost(parsed.hostname)) throw new Error(`Unsafe private model URL host: ${parsed.hostname}`)
  fileNameFor(raw)
  return raw
}
const marker = (dir: string, fileName: string) => join(dir, fileName + '.ok')
/** Disk already taken by an unfinished download of this file (it is reused, so it counts toward the need). */
export function partialDownloadGB(dir: string, fileName: string): number {
  try { return statSync(join(dir, fileName + '.part')).size / 1e9 } catch { return 0 }
}

export const isVerified = (dir: string, fileName: string, sha256?: string) => {
  if (!existsSync(join(dir, fileName)) || !existsSync(marker(dir, fileName))) return false
  return sha256 === undefined || readFileSync(marker(dir, fileName), 'utf8') === sha256
}

export const STALL_MS = 45_000
export const STALL_TRIES = 5

/**
 * Runs a download, restarting it when no data arrives for stallMs: connections can hang without failing,
 * which would otherwise wait forever. Each restart resumes from the partial file.
 */
export async function retryStalled(
  run: (signal: AbortSignal, progressed: () => void) => Promise<void>,
  o: { stallMs?: number; tries?: number; signal?: AbortSignal } = {},
): Promise<void> {
  const stallMs = o.stallMs ?? STALL_MS
  const tries = o.tries ?? STALL_TRIES
  for (let attempt = 1; ; attempt++) {
    o.signal?.throwIfAborted()
    const ac = new AbortController()
    let stalled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const progressed = () => { clearTimeout(timer); timer = setTimeout(() => { stalled = true; ac.abort() }, stallMs) }
    const stop = () => ac.abort()
    o.signal?.addEventListener('abort', stop, { once: true })
    progressed()
    try {
      await run(ac.signal, progressed)
      return
    } catch (err) {
      if (o.signal?.aborted || !stalled) throw err
      if (attempt >= tries) throw new Error('The download stopped receiving data. Check your internet connection and try again.')
    } finally {
      clearTimeout(timer)
      o.signal?.removeEventListener('abort', stop)
    }
  }
}

const MAX_REDIRECTS = 5
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])

function validateRedirectTarget(location: string, currentUrl: string, allowInsecureLocal: boolean): string {
  const hop = new URL(location, currentUrl)
  if (hop.username || hop.password) throw new Error('Unsafe redirect URL: embedded credentials are not allowed')
  if (allowInsecureLocal) {
    if (hop.protocol !== 'https:' && hop.protocol !== 'http:') throw new Error(`Unsafe redirect URL protocol: ${hop.protocol}`)
    return hop.toString()
  }
  if (hop.protocol !== 'https:') throw new Error(`Unsafe redirect URL protocol: ${hop.protocol}`)
  if (isPrivateHost(hop.hostname)) throw new Error(`Unsafe private redirect URL host: ${hop.hostname}`)
  return hop.toString()
}

async function fetchWithSafeRedirects(
  url: string,
  headers: Record<string, string>,
  signal: AbortSignal,
  fetchFn: Fetch,
  allowInsecureLocal: boolean,
): Promise<Response> {
  let currentUrl = url
  for (let redirects = 0; ; redirects++) {
    const res = await fetchFn(currentUrl, { headers, signal, redirect: 'manual' })
    if (!REDIRECT_STATUSES.has(res.status)) return res
    void res.body?.cancel?.().catch(() => {})
    if (redirects >= MAX_REDIRECTS) throw new Error('Download failed: too many redirects')
    const location = res.headers.get('location')
    if (!location) throw new Error(`Download failed: HTTP ${res.status} without Location`)
    currentUrl = validateRedirectTarget(location, currentUrl, allowInsecureLocal)
  }
}

/** Downloads into `<file>.part` and renames when whole; a later attempt continues from the part with a Range request. */
export async function fetchResumable(
  url: string,
  path: string,
  onProgress: (p: Progress) => void,
  signal: AbortSignal,
  progressed: () => void,
  fetchFn: Fetch = fetch,
  allowInsecureLocal = false,
) {
  const part = path + '.part'
  mkdirSync(dirname(path), { recursive: true })
  const have = existsSync(part) ? statSync(part).size : 0
  let res = await fetchWithSafeRedirects(url, have ? { Range: `bytes=${have}-` } : {}, signal, fetchFn, allowInsecureLocal)
  // asked for bytes past the end: the part is already the whole file (only when a non-empty .part actually exists)
  if (res.status === 416) {
    void res.body?.cancel?.().catch(() => {})
    if (have > 0 && existsSync(part)) { renameSync(part, path); return }
    rmSync(part, { force: true })
    throw new Error('Download failed: HTTP 416 without partial file')
  }
  if (!res.ok || !res.body) throw new Error(`Download failed: HTTP ${res.status}`)
  const contentRange = res.headers.get('content-range')
  const validResume = res.status === 206 && have > 0 && !!contentRange && contentRange.startsWith(`bytes ${have}-`)
  let resumed = validResume
  if (res.status === 206 && have > 0 && !validResume) {
    // Missing or mismatched Content-Range on 206: never append onto .part — truncate and restart from byte 0
    void res.body.cancel?.().catch(() => {})
    rmSync(part, { force: true })
    res = await fetchWithSafeRedirects(url, {}, signal, fetchFn, allowInsecureLocal)
    if (!res.ok || !res.body) throw new Error(`Download failed: HTTP ${res.status}`)
    if (res.status === 206 && !(res.headers.get('content-range') ?? '').startsWith('bytes 0-')) {
      void res.body.cancel?.().catch(() => {})
      throw new Error('Download failed: unexpected HTTP 206 Content-Range')
    }
    resumed = false
  }
  const start = resumed ? have : 0
  const total = start + Number(res.headers.get('content-length') ?? 0)
  let done = start
  const began = Date.now()
  const body = Readable.fromWeb(res.body as import('node:stream/web').ReadableStream)
  body.on('data', (chunk: Buffer) => {
    done += chunk.length
    progressed()
    const rate = (done - start) / Math.max(1, Date.now() - began) // bytes per ms
    onProgress({ fraction: total ? Math.min(1, done / total) : 0, etaSec: total && rate > 0 ? Math.round((total - done) / rate / 1000) : 0 })
  })
  await pipeline(body, createWriteStream(part, { flags: resumed ? 'a' : 'w' }), { signal })
  renameSync(part, path)
}

/**
 * Why a download failed, for main.log: the host, the message and the error codes under it ("fetch failed" alone says
 * nothing). Never the address itself: a download is sent on to addresses that carry a signature.
 */
export function describeFailure(url: string, err: unknown): string {
  let host = '?'
  try { host = new URL(url).host } catch { /* no host to name */ }
  const parts: string[] = []
  for (let e: unknown = err, depth = 0; e != null && depth < 4; depth++) {
    const code = (e as { code?: unknown }).code
    const msg = (e instanceof Error ? e.message : String(e)).replace(/https?:\/\/([^\s/?#]+)\S*/g, '$1')
    parts.push(typeof code === 'string' && !msg.includes(code) ? `${msg} [${code}]` : msg)
    e = e instanceof Error ? e.cause : undefined
  }
  return `${host}: ${parts.join(' <- ')}`
}

/** fetchFn: how a file is asked for (index.ts gives the one that goes through the system proxy when there is one) */
export const downloadDeps = (fetchFn: Fetch = fetch): DownloadDeps => ({
  async download(url, dir, fileName, onProgress, signal) {
    try {
      await retryStalled((attemptSignal, progressed) => fetchResumable(url, join(dir, fileName), onProgress, attemptSignal, progressed, fetchFn), { signal })
    } catch (err) {
      // a download stopped by the person is not a failure
      if (!signal?.aborted) console.warn('DOWNLOAD', `${fileName} did not download from ${describeFailure(url, err)}`)
      throw err
    }
  },
  hashFile: (path) => new Promise((resolve, reject) => {
    const h = createHash('sha256')
    createReadStream(path).on('data', (c) => h.update(c)).on('error', reject).on('end', () => resolve(h.digest('hex')))
  }),
  async freeDiskGB(dir) {
    mkdirSync(dir, { recursive: true })
    const s = await statfs(dir)
    return (s.bavail * s.bsize) / 1e9
  },
})
export const realDeps: DownloadDeps = downloadDeps()

const isNoSpace = (err: unknown): boolean =>
  (err as NodeJS.ErrnoException | null)?.code === 'ENOSPC' ||
  /no space left/i.test(err instanceof Error ? err.message : String(err))

async function diskSpaceError(opts: EnsureOpts, fileName: string, deps: DownloadDeps): Promise<DiskSpaceError> {
  const free = await deps.freeDiskGB(opts.dir)
  const need = Math.max(0, opts.sizeGB - partialDownloadGB(opts.dir, fileName)) + DISK_HEADROOM_GB - free
  return new DiskSpaceError(Math.max(1, Math.ceil(need)))
}

type InFlightEntry = {
  promise: Promise<string>
  ac: AbortController
  activeCallers: number
}

const inFlight = new Map<string, InFlightEntry>()

async function ensureFileCore(
  opts: EnsureOpts,
  candidates: string[],
  fileName: string,
  path: string,
  deps: DownloadDeps,
  signal: AbortSignal,
): Promise<string> {
  signal.throwIfAborted()
  if (isVerified(opts.dir, fileName, opts.sha256)) return path
  // already here without its marker (put there by hand, or a marker lost): checked once, then kept. A blocked
  // download (HTTP 403 behind a proxy) must not stop setup when the right file is in place (#233)
  if (existsSync(path) && (await deps.hashFile(path)) === opts.sha256) {
    signal.throwIfAborted()
    writeFileSync(marker(opts.dir, fileName), opts.sha256)
    return path
  }

  const free = await deps.freeDiskGB(opts.dir)
  const need = opts.sizeGB - partialDownloadGB(opts.dir, fileName) + DISK_HEADROOM_GB - free
  if (need > 0) throw new DiskSpaceError(Math.ceil(need))

  if (candidates.length === 1) {
    for (let attempt = 0; attempt < 2; attempt++) {
      signal.throwIfAborted()
      try {
        await deps.download(candidates[0], opts.dir, fileName, opts.onProgress ?? (() => {}), signal)
      } catch (err) {
        if (!isNoSpace(err)) throw err
        throw await diskSpaceError(opts, fileName, deps)
      }
      signal.throwIfAborted()
      if ((await deps.hashFile(path)) === opts.sha256) {
        signal.throwIfAborted()
        writeFileSync(marker(opts.dir, fileName), opts.sha256)
        return path
      }
      rmSync(path, { force: true })
    }
    throw new ChecksumError(`Download of ${fileName} was corrupted twice`)
  }

  let lastNetworkErr: unknown
  let sawChecksumError = false
  for (let i = 0; i < candidates.length; i++) {
    const candidateUrl = candidates[i]
    signal.throwIfAborted()
    if (i > 0) {
      rmSync(path, { force: true })
      rmSync(path + '.part', { force: true })
    }
    try {
      await deps.download(candidateUrl, opts.dir, fileName, opts.onProgress ?? (() => {}), signal)
    } catch (err) {
      if (err instanceof DiskSpaceError) throw err
      if (isNoSpace(err)) throw await diskSpaceError(opts, fileName, deps)
      if (signal.aborted) throw err
      console.warn('DOWNLOAD', `${fileName} failover after failure from ${describeFailure(candidateUrl, err)}`)
      lastNetworkErr = err
      rmSync(path, { force: true })
      rmSync(path + '.part', { force: true })
      continue
    }
    signal.throwIfAborted()
    if ((await deps.hashFile(path)) === opts.sha256) {
      signal.throwIfAborted()
      writeFileSync(marker(opts.dir, fileName), opts.sha256)
      return path
    }
    rmSync(path, { force: true })
    rmSync(path + '.part', { force: true })
    sawChecksumError = true
  }
  if (sawChecksumError && !lastNetworkErr) {
    throw new ChecksumError(`Download of ${fileName} failed checksum verification across all mirrors`)
  }
  throw lastNetworkErr ?? new ChecksumError(`Download of ${fileName} failed checksum verification across all mirrors`)
}

export async function ensureFile(opts: EnsureOpts, deps: DownloadDeps = realDeps): Promise<string> {
  opts.signal?.throwIfAborted()
  let urlFileName: string
  if (opts.allowInsecureLocal) {
    if (hasUnsafeRawPath(opts.url)) throw new Error(`Unsafe model URL path: ${opts.url}`)
    const primary = new URL(opts.url)
    if (primary.protocol !== 'https:' && primary.protocol !== 'http:') {
      throw new Error(`Unsafe model URL protocol: ${primary.protocol}`)
    }
    if (primary.username || primary.password) throw new Error('Unsafe model URL: embedded credentials are not allowed')
    urlFileName = fileNameFor(opts.url)
  } else {
    validateDownloadUrl(opts.url)
    urlFileName = fileNameFor(opts.url)
  }
  const mirrors = opts.mirrors?.map(validateDownloadUrl) ?? []
  const candidates = [...new Set([opts.url, ...mirrors])]
  const fileName = safeRelPath(opts.fileName ?? urlFileName)
  const path = join(opts.dir, fileName)
  const key = resolve(path)

  let entry = inFlight.get(key)
  if (entry?.ac.signal.aborted) entry = undefined
  if (!entry) {
    if (isVerified(opts.dir, fileName, opts.sha256)) return path
    const ac = new AbortController()
    const created: InFlightEntry = {
      ac,
      activeCallers: 0,
      promise: Promise.resolve(''),
    }
    created.promise = ensureFileCore(opts, candidates, fileName, path, deps, ac.signal).finally(() => {
      if (inFlight.get(key) === created) inFlight.delete(key)
    })
    inFlight.set(key, created)
    entry = created
  }

  entry.activeCallers++
  const currentEntry = entry
  const callerSignal = opts.signal
  if (!callerSignal) {
    try {
      return await currentEntry.promise
    } finally {
      currentEntry.activeCallers = Math.max(0, currentEntry.activeCallers - 1)
    }
  }

  return await new Promise<string>((resolvePromise, rejectPromise) => {
    let settled = false
    let decremented = false
    const releaseCaller = () => {
      if (decremented) return
      decremented = true
      currentEntry.activeCallers = Math.max(0, currentEntry.activeCallers - 1)
    }
    const onAbort = () => {
      if (settled) return
      releaseCaller()
      if (currentEntry.activeCallers === 0) {
        currentEntry.ac.abort(callerSignal.reason)
      } else {
        settled = true
        rejectPromise(callerSignal.reason)
      }
    }
    callerSignal.addEventListener('abort', onAbort, { once: true })
    currentEntry.promise.then(
      (result) => {
        if (settled) return
        settled = true
        callerSignal.removeEventListener('abort', onAbort)
        releaseCaller()
        resolvePromise(result)
      },
      (err) => {
        if (settled) return
        settled = true
        callerSignal.removeEventListener('abort', onAbort)
        releaseCaller()
        rejectPromise(err)
      },
    )
  })
}
