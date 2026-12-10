import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { ChecksumError, DiskSpaceError, ensureFile, fetchResumable, fileNameFor, isVerified, partialDownloadGB, retryStalled, safeRelPath, validateDownloadUrl, type DownloadDeps } from '../src/main/downloader'

const URL = 'https://huggingface.co/x/y/resolve/main/model-Q4.gguf'
const dir = () => mkdtempSync(join(tmpdir(), 'turcopoles-dl-'))

function deps(over: Partial<DownloadDeps> = {}): DownloadDeps {
  return {
    download: vi.fn(async (_u, d, f, onProgress) => { onProgress({ fraction: 1, etaSec: 0 }); writeFileSync(join(d, f), 'data') }),
    hashFile: vi.fn(async () => 'good'),
    freeDiskGB: vi.fn(async () => 500),
    ...over,
  }
}

describe('ensureFile', () => {
  it('counts bytes of a partial download as already-used space when checking disk', async () => {
    const d = dir()
    writeFileSync(join(d, 'model-Q4.gguf.part'), Buffer.alloc(64 * 1024))
    const partial = partialDownloadGB(d, 'model-Q4.gguf')
    expect(partial).toBeGreaterThanOrEqual(64 * 1024 / 1e9)
    const dp = deps({ freeDiskGB: vi.fn(async () => 10 + 0.0001 - partial / 2) })
    await expect(ensureFile({ url: URL, sha256: 'good', sizeGB: 0.0001, dir: d }, dp)).resolves.toContain('model-Q4.gguf')
  })
  it('derives the file name from the url (.gguf and .bin)', () => {
    expect(fileNameFor(URL)).toBe('model-Q4.gguf')
    expect(fileNameFor('https://huggingface.co/a/b/resolve/main/ggml-small-q5_1.bin')).toBe('ggml-small-q5_1.bin')
  })
  it('downloads, verifies, writes the .ok marker', async () => {
    const d = dir(); const dp = deps()
    const p = await ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(p).toBe(join(d, 'model-Q4.gguf'))
    expect(isVerified(d, 'model-Q4.gguf')).toBe(true)
  })
  it('puts a file in a nested folder when asked', async () => {
    const d = dir()
    const p = await ensureFile({ url: 'https://x.test/a/weight.bin', sha256: 'good', sizeGB: 0.01, dir: d, fileName: 'Segmentation.mlmodelc/weights/weight.bin' }, { ...deps(), download: async (_u, base, f) => { const { mkdirSync } = await import('node:fs'); const { dirname } = await import('node:path'); mkdirSync(dirname(join(base, f)), { recursive: true }); writeFileSync(join(base, f), 'x') } })
    expect(p).toBe(join(d, 'Segmentation.mlmodelc/weights/weight.bin'))
    expect(isVerified(d, 'Segmentation.mlmodelc/weights/weight.bin', 'good')).toBe(true)
  })
  it('skips download and hashing when already verified', async () => {
    const d = dir()
    writeFileSync(join(d, 'model-Q4.gguf'), 'data'); writeFileSync(join(d, 'model-Q4.gguf.ok'), 'good')
    const dp = deps()
    await ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(dp.download).not.toHaveBeenCalled()
    expect(dp.hashFile).not.toHaveBeenCalled()
  })
  // #233: a model downloaded by hand into the right folder was downloaded again, and a blocked download (HTTP 403)
  // stopped setup, though the file was right there
  it('a file already in place with the right checksum is kept: no download, and it counts as verified from then on', async () => {
    const d = dir(); writeFileSync(join(d, 'model-Q4.gguf'), 'data')
    const dp = deps({ download: vi.fn(async () => { throw new Error('Download failed: HTTP 403') }) })
    await expect(ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)).resolves.toBe(join(d, 'model-Q4.gguf'))
    expect(dp.download).not.toHaveBeenCalled()
    expect(isVerified(d, 'model-Q4.gguf', 'good')).toBe(true)
  })
  it('a file in place with the wrong checksum is downloaded again', async () => {
    const d = dir(); writeFileSync(join(d, 'model-Q4.gguf'), 'old')
    let n = 0
    const dp = deps({ hashFile: vi.fn(async () => (n++ === 0 ? 'stale' : 'good')) })
    await ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(dp.download).toHaveBeenCalledTimes(1)
  })
  it('downloads again when the pinned hash changed', async () => {
    const d = dir()
    writeFileSync(join(d, 'model-Q4.gguf'), 'data'); writeFileSync(join(d, 'model-Q4.gguf.ok'), 'old')
    // the file on disk is the old pin's, so it hashes to that until the new one is downloaded
    let n = 0
    const dp = deps({ hashFile: vi.fn(async () => (n++ === 0 ? 'old' : 'good')) })
    await ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(dp.download).toHaveBeenCalledTimes(1)
  })
  it('refuses when disk is too small', async () => {
    const d = dir()
    await expect(ensureFile({ url: URL, sha256: 'good', sizeGB: 20, dir: d }, deps({ freeDiskGB: async () => 25 })))
      .rejects.toMatchObject({ name: 'DiskSpaceError', needGB: 5 })
  })
  it.each([
    [Object.assign(new Error('write failed'), { code: 'ENOSPC' }), 0, 12],
    [new Error('No space left on device'), 0, 12],
    [Object.assign(new Error('write failed'), { code: 'ENOSPC' }), 500, 1],
  ])('rechecks space after a full disk and keeps the partial download (%s, %s GB free)', async (error, free, needGB) => {
    const d = dir()
    const part = join(d, 'model-Q4.gguf.part')
    writeFileSync(part, 'partial')
    const bytes = Buffer.alloc(64 * 1024)
    const dp = deps({
      freeDiskGB: vi.fn().mockResolvedValueOnce(500).mockResolvedValue(free),
      download: vi.fn(async () => { writeFileSync(part, bytes); throw error }),
    })
    await expect(ensureFile({ url: URL, sha256: 'good', sizeGB: 2.00001, dir: d }, dp))
      .rejects.toMatchObject({ name: 'DiskSpaceError', needGB })
    expect(dp.freeDiskGB).toHaveBeenCalledTimes(2)
    expect(dp.download).toHaveBeenCalledTimes(1)
    expect(dp.hashFile).not.toHaveBeenCalled()
    expect(readFileSync(part)).toEqual(bytes)
    expect(isVerified(d, 'model-Q4.gguf')).toBe(false)
  })
  it('retries once on checksum mismatch, then fails and deletes the file', async () => {
    const d = dir()
    const dp = deps({ hashFile: vi.fn(async () => 'bad') })
    await expect(ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toBeInstanceOf(ChecksumError)
    expect(dp.download).toHaveBeenCalledTimes(2)
    expect(existsSync(join(d, 'model-Q4.gguf'))).toBe(false)
  })
  it('succeeds if the retry verifies', async () => {
    const d = dir()
    const hashes = ['bad', 'good']
    const dp = deps({ hashFile: vi.fn(async () => hashes.shift()!) })
    await ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(isVerified(d, 'model-Q4.gguf')).toBe(true)
  })
})

describe('validateDownloadUrl & multi-mirror failover', () => {
  const MIRROR_1 = 'https://github.com/eriktonon/models/releases/download/v1/model-Q4.gguf'
  const MIRROR_2 = 'https://cdn.example.org/models/model-Q4.gguf'

  it('validates public HTTPS URLs and rejects unsafe protocols, private/transition hosts, credentials and raw traversal', () => {
    expect(validateDownloadUrl(URL)).toBe(URL)
    expect(validateDownloadUrl(MIRROR_1)).toBe(MIRROR_1)
    for (const bad of [
      'http://huggingface.co/x/y/model.gguf',
      'file:///etc/passwd',
      'https://user:pass@huggingface.co/x/y/model.gguf',
      'https://127.0.0.1/model.gguf',
      'https://localhost/model.gguf',
      'https://localhost./model.gguf',
      'https://local/model.gguf',
      'https://internal/model.gguf',
      'https://nas.home.arpa/model.gguf',
      'https://nas.lan/model.gguf',
      'https://10.0.0.1/model.gguf',
      'https://100.64.0.1/model.gguf',
      'https://172.16.0.1/model.gguf',
      'https://192.168.3.109/model.gguf',
      'https://198.18.0.1/model.gguf',
      'https://224.0.0.1/model.gguf',
      'https://169.254.169.254/model.gguf',
      'https://[::]/model.gguf',
      'https://[::1]/model.gguf',
      'https://[::127.0.0.1]/model.gguf',
      'https://[::192.168.3.1]/model.gguf',
      'https://[::ffff:192.168.1.1]/model.gguf',
      'https://[::ffff:0:127.0.0.1]/model.gguf',
      'https://[64:ff9b::127.0.0.1]/model.gguf',
      'https://[64:ff9b:1::10.0.0.1]/model.gguf',
      'https://[2002:7f00:0001::1]/model.gguf',
      'https://[2001:db8::1]/model.gguf',
      'https://[fe80::1]/model.gguf',
      'https://[fc00::1]/model.gguf',
      'https://[ff02::1]/model.gguf',
      'https://nas.local/model.gguf',
      'https://mirror.internal/model.gguf',
      'https://cdn.example.org/readme.txt',
      'https://cdn.example.org/.hidden.gguf',
      'https://cdn.example.org/foo..bar.gguf',
      'https://cdn.example.org/a/../model.gguf',
      'https://cdn.example.org/%2e%2e/model.gguf',
      'https://cdn.example.org/%2e./model.gguf',
      'https://cdn.example.org/a%2fb.gguf',
      'https://cdn.example.org/a%5cb.gguf',
      'https://cdn.example.org/..%2F..%2Fetc%2Fpasswd',
    ]) {
      expect(() => validateDownloadUrl(bad), bad).toThrow()
    }
  })

  it('rejects insecure or private primary URL in ensureFile by default', async () => {
    const d = dir()
    const dp = deps()
    await expect(ensureFile({ url: 'http://192.168.3.1/m.gguf', sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toThrow()
    await expect(ensureFile({ url: 'https://192.168.3.1/m.gguf', sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toThrow()
    await expect(ensureFile({ url: 'https://user:pass@cdn.example.org/m.gguf', sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toThrow()
    expect(dp.download).not.toHaveBeenCalled()
  })

  it('deduplicates concurrent ensureFile calls for the same target path (single-flight)', async () => {
    const d = dir()
    let release!: () => void
    const gate = new Promise<void>((r) => { release = r })
    const dp = deps({
      download: vi.fn(async (_u, base, f) => {
        await gate
        writeFileSync(join(base, f), 'single-flight-data')
      }),
    })
    const p1 = ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    const p2 = ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    release()
    const [r1, r2] = await Promise.all([p1, p2])
    expect(r1).toBe(join(d, 'model-Q4.gguf'))
    expect(r2).toBe(r1)
    expect(dp.download).toHaveBeenCalledTimes(1)
  })

  it('allows one concurrent caller to abort without cancelling the shared single-flight download', async () => {
    const d = dir()
    let release!: () => void
    const gate = new Promise<void>((r) => { release = r })
    const dp = deps({
      download: vi.fn(async (_u, base, f) => {
        await gate
        writeFileSync(join(base, f), 'data')
      }),
    })
    const ac2 = new AbortController()
    const p1 = ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d }, dp)
    const p2 = ensureFile({ url: URL, sha256: 'good', sizeGB: 1, dir: d, signal: ac2.signal }, dp)
    ac2.abort(new Error('caller2 cancelled'))
    await expect(p2).rejects.toThrow('caller2 cancelled')
    release()
    await expect(p1).resolves.toBe(join(d, 'model-Q4.gguf'))
    expect(dp.download).toHaveBeenCalledTimes(1)
  })

  it('fails fast before any download if any mirror URL is unsafe', async () => {
    const d = dir()
    const dp = deps()
    await expect(ensureFile({ url: URL, mirrors: ['http://192.168.3.109/model.gguf'], sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toThrow()
    expect(dp.download).not.toHaveBeenCalled()
  })

  it('fails over from a failing primary to a healthy mirror and clears .part before switching hosts', async () => {
    const d = dir()
    const part = join(d, 'model-Q4.gguf.part')
    const called: string[] = []
    const partExistedOnMirror: boolean[] = []
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const dp = deps({
        download: vi.fn(async (u, base, f) => {
          called.push(u)
          if (u === URL) {
            writeFileSync(part, 'partial-from-primary')
            throw new Error('Download failed: HTTP 503')
          }
          partExistedOnMirror.push(existsSync(part))
          writeFileSync(join(base, f), 'data-from-mirror')
        }),
      })
      const p = await ensureFile({ url: URL, mirrors: [MIRROR_1, MIRROR_2], sha256: 'good', sizeGB: 1, dir: d }, dp)
      expect(p).toBe(join(d, 'model-Q4.gguf'))
      expect(called).toEqual([URL, MIRROR_1])
      expect(partExistedOnMirror).toEqual([false])
      expect(isVerified(d, 'model-Q4.gguf', 'good')).toBe(true)
    } finally { warn.mockRestore() }
  })

  it('fails over to mirror on checksum mismatch and cleans up corrupted primary output', async () => {
    const d = dir()
    const called: string[] = []
    const hashes = ['corrupted', 'good']
    const dp = deps({
      download: vi.fn(async (u, base, f) => {
        called.push(u)
        writeFileSync(join(base, f), u)
      }),
      hashFile: vi.fn(async () => hashes.shift()!),
    })
    const p = await ensureFile({ url: URL, mirrors: [MIRROR_1], sha256: 'good', sizeGB: 1, dir: d }, dp)
    expect(p).toBe(join(d, 'model-Q4.gguf'))
    expect(called).toEqual([URL, MIRROR_1])
    expect(isVerified(d, 'model-Q4.gguf', 'good')).toBe(true)
  })

  it('throws ChecksumError when every mirror fails checksum verification', async () => {
    const d = dir()
    const dp = deps({ hashFile: vi.fn(async () => 'bad') })
    await expect(ensureFile({ url: URL, mirrors: [MIRROR_1], sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toBeInstanceOf(ChecksumError)
    expect(dp.download).toHaveBeenCalledTimes(2)
    expect(existsSync(join(d, 'model-Q4.gguf'))).toBe(false)
    expect(existsSync(join(d, 'model-Q4.gguf.part'))).toBe(false)
  })

  it('propagates the network error when all mirrors fail with HTTP/network errors', async () => {
    const d = dir()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const dp = deps({
        download: vi.fn(async (u) => {
          throw new Error(u === URL ? 'Download failed: HTTP 503' : 'Download failed: HTTP 403')
        }),
      })
      await expect(ensureFile({ url: URL, mirrors: [MIRROR_1], sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toThrow('HTTP 403')
      expect(dp.download).toHaveBeenCalledTimes(2)
    } finally { warn.mockRestore() }
  })

  it('never fails over on ENOSPC or AbortSignal', async () => {
    const d1 = dir()
    const part = join(d1, 'model-Q4.gguf.part')
    const dpEnospc = deps({
      freeDiskGB: vi.fn().mockResolvedValueOnce(500).mockResolvedValue(0),
      download: vi.fn(async () => {
        writeFileSync(part, 'keep-me')
        throw Object.assign(new Error('write failed'), { code: 'ENOSPC' })
      }),
    })
    await expect(ensureFile({ url: URL, mirrors: [MIRROR_1], sha256: 'good', sizeGB: 1, dir: d1 }, dpEnospc)).rejects.toBeInstanceOf(DiskSpaceError)
    expect(dpEnospc.download).toHaveBeenCalledTimes(1)
    expect(readFileSync(part, 'utf8')).toBe('keep-me')

    const d2 = dir()
    const ac = new AbortController()
    const dpAbort = deps({
      download: vi.fn(async () => {
        ac.abort(new Error('user stopped'))
        throw new Error('aborted')
      }),
    })
    await expect(ensureFile({ url: URL, mirrors: [MIRROR_1], sha256: 'good', sizeGB: 1, dir: d2, signal: ac.signal }, dpAbort)).rejects.toThrow('aborted')
    expect(dpAbort.download).toHaveBeenCalledTimes(1)
  })

  it('deduplicates mirrors equal to primary URL and keeps 2-attempt checksum retry', async () => {
    const d = dir()
    const dp = deps({ hashFile: vi.fn(async () => 'bad') })
    await expect(ensureFile({ url: URL, mirrors: [URL], sha256: 'good', sizeGB: 1, dir: d }, dp)).rejects.toBeInstanceOf(ChecksumError)
    expect(dp.download).toHaveBeenCalledTimes(2)
  })
})

describe('file name safety', () => {
  it('rejects path traversal in the url', () => {
    expect(() => fileNameFor('https://huggingface.co/x/..%2F..%2Fetc%2Fpasswd')).toThrow()
  })
  it('rejects other file types', () => {
    expect(() => fileNameFor('https://huggingface.co/x/y/notes.txt')).toThrow()
  })
  it('rejects nested paths that climb out or start with a dot', () => {
    for (const bad of ['../x', 'a/../x', '/abs', 'a//b', '.hidden', 'a/.b', '']) expect(() => safeRelPath(bad)).toThrow()
    expect(safeRelPath('Embedding.mlmodelc/weights/weight.bin')).toBe('Embedding.mlmodelc/weights/weight.bin')
  })
})

describe('stalled downloads', () => {
  it('a download that stops receiving data is restarted (it resumes), then finishes', async () => {
    let calls = 0
    const run = (signal: AbortSignal, progressed: () => void) => new Promise<void>((resolve, reject) => {
      calls++
      if (calls === 1) { progressed(); signal.addEventListener('abort', () => reject(new Error('aborted'))); return }
      progressed(); resolve()
    })
    await retryStalled(run, { stallMs: 50, tries: 3 })
    expect(calls).toBe(2)
  })
  it('gives up after a few stalls with a plain error, and Stop still stops at once', async () => {
    const hang = (signal: AbortSignal) => new Promise<void>((_r, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))))
    await expect(retryStalled(hang, { stallMs: 20, tries: 2 })).rejects.toThrow(/stopped receiving data/)
    const ac = new AbortController()
    setTimeout(() => ac.abort(), 10)
    let calls = 0
    await expect(retryStalled((s) => { calls++; return hang(s) }, { stallMs: 1000, tries: 3, signal: ac.signal })).rejects.toThrow()
    expect(calls).toBe(1)
  })
})

describe('fetchResumable (real HTTP, local server)', () => {
  const body = Buffer.from('0123456789'.repeat(1000))
  async function serve<T>(fn: (url: string, ranges: (string | undefined)[]) => Promise<T>) {
    const ranges: (string | undefined)[] = []
    const server = createServer((req, res) => {
      ranges.push(req.headers.range)
      const m = /bytes=(\d+)-/.exec(req.headers.range ?? '')
      const from = m ? Number(m[1]) : 0
      if (from >= body.length) { res.writeHead(416).end(); return }
      res.writeHead(m ? 206 : 200, {
        'content-length': body.length - from,
        ...(m ? { 'content-range': `bytes ${from}-${body.length - 1}/${body.length}` } : {}),
      })
      res.end(body.subarray(from))
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    try { return await fn(`http://127.0.0.1:${(server.address() as { port: number }).port}/f.bin`, ranges) } finally { server.close() }
  }
  it('downloads the whole file and reports progress up to 1', async () => {
    await serve(async (url) => {
      const d = dir(); const seen: number[] = []
      await fetchResumable(url, join(d, 'f.bin'), (p) => seen.push(p.fraction), new AbortController().signal, () => {})
      expect(readFileSync(join(d, 'f.bin')).equals(body)).toBe(true)
      expect(seen.at(-1)).toBe(1)
      expect(existsSync(join(d, 'f.bin.part'))).toBe(false)
    })
  })
  it('continues from a partial file with a Range request', async () => {
    await serve(async (url, ranges) => {
      const d = dir()
      writeFileSync(join(d, 'f.bin.part'), body.subarray(0, 4000))
      await fetchResumable(url, join(d, 'f.bin'), () => {}, new AbortController().signal, () => {})
      expect(ranges).toEqual(['bytes=4000-'])
      expect(readFileSync(join(d, 'f.bin')).equals(body)).toBe(true)
    })
  })
  it('treats a part that is already whole as done', async () => {
    await serve(async (url) => {
      const d = dir()
      writeFileSync(join(d, 'f.bin.part'), body)
      await fetchResumable(url, join(d, 'f.bin'), () => {}, new AbortController().signal, () => {})
      expect(readFileSync(join(d, 'f.bin')).equals(body)).toBe(true)
    })
  })
  it('blocks SSRF redirects to private or non-HTTPS hosts and enforces max redirect hops', async () => {
    const d = dir()
    const ssrfFetch = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'http://127.0.0.1:8080/secret' } }))
    await expect(fetchResumable(URL, join(d, 'm.gguf'), () => {}, new AbortController().signal, () => {}, ssrfFetch))
      .rejects.toThrow(/Unsafe redirect URL/)
    expect(ssrfFetch).toHaveBeenCalledTimes(1)

    const privHttpsFetch = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'https://169.254.169.254/latest/meta-data/' } }))
    await expect(fetchResumable(URL, join(d, 'm.gguf'), () => {}, new AbortController().signal, () => {}, privHttpsFetch))
      .rejects.toThrow(/Unsafe private redirect URL host/)

    const credFetch = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'https://user:pass@cdn.example.org/blob' } }))
    await expect(fetchResumable(URL, join(d, 'm.gguf'), () => {}, new AbortController().signal, () => {}, credFetch))
      .rejects.toThrow(/embedded credentials/)

    // Valid public HTTPS redirect (e.g. HF -> signed CDN blob URL without .gguf extension) succeeds
    const validRedirectFetch = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: 'https://cas-bridge.xethub.hf.co/signed-blob?token=abc' } }))
      .mockResolvedValueOnce(new Response(body, { status: 200, headers: { 'content-length': String(body.length) } }))
    await fetchResumable(URL, join(d, 'ok.gguf'), () => {}, new AbortController().signal, () => {}, validRedirectFetch)
    expect(readFileSync(join(d, 'ok.gguf')).equals(body)).toBe(true)
    expect(validRedirectFetch).toHaveBeenCalledTimes(2)

    // Exceeding max redirect hops throws
    const loopFetch = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'https://cdn.example.org/next' } }))
    await expect(fetchResumable(URL, join(d, 'loop.gguf'), () => {}, new AbortController().signal, () => {}, loopFetch))
      .rejects.toThrow(/too many redirects/)
    expect(loopFetch).toHaveBeenCalledTimes(6)
  })
  it('restarts cleanly from byte 0 when HTTP 206 returns a missing or mismatched Content-Range', async () => {
    const d = dir()
    writeFileSync(join(d, 'bad206.bin.part'), body.subarray(0, 4000))
    const calls: (Record<string, string> | undefined)[] = []
    const bad206Fetch = vi.fn(async (_u: string, init?: RequestInit) => {
      const h = init?.headers as Record<string, string> | undefined
      calls.push(h)
      if (h?.Range) {
        return new Response(body.subarray(100), { status: 206, headers: { 'content-range': `bytes 100-${body.length - 1}/${body.length}`, 'content-length': String(body.length - 100) } })
      }
      return new Response(body, { status: 200, headers: { 'content-length': String(body.length) } })
    })
    await fetchResumable(URL, join(d, 'bad206.bin'), () => {}, new AbortController().signal, () => {}, bad206Fetch)
    expect(calls).toHaveLength(2)
    expect(calls[0]?.Range).toBe('bytes=4000-')
    expect(calls[1]?.Range).toBeUndefined()
    expect(readFileSync(join(d, 'bad206.bin')).equals(body)).toBe(true)
  })
  it('rejects HTTP 416 when no partial file exists', async () => {
    const d = dir()
    const fetch416 = vi.fn(async () => new Response(null, { status: 416 }))
    await expect(fetchResumable(URL, join(d, 'empty416.bin'), () => {}, new AbortController().signal, () => {}, fetch416))
      .rejects.toThrow(/HTTP 416 without partial file/)
    expect(existsSync(join(d, 'empty416.bin'))).toBe(false)
    expect(existsSync(join(d, 'empty416.bin.part'))).toBe(false)
  })
})
