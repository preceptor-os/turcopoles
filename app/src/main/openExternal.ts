import { spawn } from 'node:child_process'
import electron from 'electron'

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/
const MAX_EXTERNAL_URL_LENGTH = 4096
const PATH_LIST_KEYS = ['LD_LIBRARY_PATH', 'XDG_DATA_DIRS', 'GSETTINGS_SCHEMA_DIR', 'PATH', 'LD_PRELOAD'] as const
const STRIP_EXACT_KEYS = [
  'APPDIR',
  'APPIMAGE',
  'ARGV0',
  'OWD',
  'XDG_ACTIVATION_TOKEN',
  'ELECTRON_RUN_AS_NODE',
  'NODE_OPTIONS',
  'ELECTRON_RENDERER_URL',
] as const
const DEFAULT_OPEN_TIMEOUT_MS = 1500

const LINUX_OPENERS: ReadonlyArray<{ cmd: string; args: (url: string) => string[] }> = [
  { cmd: 'xdg-open', args: (url) => [url] },
  { cmd: 'gio', args: (url) => ['open', '--', url] },
  { cmd: 'kde-open', args: (url) => [url] },
]

export type SpawnChildLike = {
  once(event: 'error', listener: (err: Error) => void): unknown
  once(event: 'exit', listener: (code: number | null, signal: NodeJS.Signals | null) => void): unknown
  removeListener(event: 'error', listener: (err: Error) => void): unknown
  removeListener(event: 'exit', listener: (code: number | null, signal: NodeJS.Signals | null) => void): unknown
  unref(): unknown
  stderr: {
    on(event: 'data', listener: (chunk: Buffer | string) => void): unknown
    removeListener(event: 'data', listener: (chunk: Buffer | string) => void): unknown
    resume(): unknown
  } | null
}

export type SpawnLike = (
  command: string,
  args: readonly string[],
  options: {
    env: NodeJS.ProcessEnv
    detached: boolean
    stdio: ['ignore', 'ignore', 'pipe']
    shell: false
  },
) => SpawnChildLike

export type OpenExternalOptions = {
  platform?: NodeJS.Platform
  env?: NodeJS.ProcessEnv
  fake?: boolean
  allowFakeOpen?: boolean
  spawnFn?: SpawnLike
  shellOpen?: (url: string) => Promise<void>
  timeoutMs?: number
  warn?: (tag: string, message: string) => void
}

/** Validates and canonicalizes an external `https://` URL, rejecting whitespace padding, control chars, credentials and oversize inputs. */
export function parseAllowedExternalUrl(url: string): string | null {
  if (!url || url.length > MAX_EXTERNAL_URL_LENGTH || url !== url.trim() || CONTROL_CHARS.test(url) || !/^https:\/\//i.test(url)) {
    return null
  }
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:' || parsed.hostname.length === 0 || parsed.username || parsed.password) {
    return null
  }
  return parsed.toString()
}

/** Accepts exclusively valid `https://` URLs without ASCII control characters or embedded credentials. */
export function isAllowedExternalUrl(url: string): boolean {
  return parseAllowedExternalUrl(url) !== null
}

function stripAppDirEntries(key: (typeof PATH_LIST_KEYS)[number], raw: string, appDir: string): string | undefined {
  const delimiter = key === 'LD_PRELOAD' && !raw.includes(':') ? ' ' : ':'
  const entries = delimiter === ' ' ? raw.trim().split(/\s+/) : raw.split(':')
  const kept = entries.filter((entry) => {
    if (!entry) return false
    const normalized = entry.replace(/\/+$/, '')
    return normalized !== appDir && !normalized.startsWith(`${appDir}/`)
  })
  return kept.length ? kept.join(delimiter) : undefined
}

/**
 * Returns a clean copy of the environment for external Linux desktop openers.
 * Strips AppImage AppRun paths (`APPDIR`) from loader/XDG/PATH variables and drops
 * transient AppImage/XWayland activation variables that break `xdg-open` / browsers.
 */
export function cleanExternalEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const clean: NodeJS.ProcessEnv = { ...env }
  const appDir = clean.APPDIR?.replace(/\/+$/, '')
  if (appDir) {
    for (const key of PATH_LIST_KEYS) {
      const value = clean[key]
      if (!value) continue
      const filtered = stripAppDirEntries(key, value, appDir)
      if (filtered) clean[key] = filtered
      else delete clean[key]
    }
  }
  for (const key of STRIP_EXACT_KEYS) {
    delete clean[key]
  }
  for (const key of Object.keys(clean)) {
    if (key.startsWith('TURCOPOLES_')) delete clean[key]
  }
  return clean
}

function formatError(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

function trySpawnOpener(
  cmd: string,
  args: readonly string[],
  env: NodeJS.ProcessEnv,
  spawnFn: SpawnLike,
  timeoutMs: number,
  warn: (tag: string, message: string) => void,
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    let child: ReturnType<SpawnLike>
    try {
      child = spawnFn(cmd, args, { env, detached: true, stdio: ['ignore', 'ignore', 'pipe'], shell: false })
    } catch (err) {
      warn('LINKS', `${cmd} failed to spawn: ${formatError(err)}`)
      resolve(false)
      return
    }

    let settled = false
    let stderr = ''
    const onStderr = (chunk: Buffer | string) => {
      if (stderr.length < 512) stderr += String(chunk).slice(0, 512 - stderr.length)
    }

    const cleanup = () => {
      clearTimeout(timer)
      child.removeListener('error', onError)
      child.removeListener('exit', onExit)
      child.stderr?.removeListener('data', onStderr)
      child.stderr?.resume()
    }

    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(ok)
    }

    const onError = (err: Error) => {
      warn('LINKS', `${cmd} failed: ${formatError(err)}`)
      finish(false)
    }

    const onExit = (code: number | null, signal: NodeJS.Signals | null) => {
      if (code === 0) {
        finish(true)
        return
      }
      const detail = stderr.trim()
      warn('LINKS', `${cmd} exited with ${code ?? signal ?? 'unknown'}${detail ? `: ${detail}` : ''}`)
      finish(false)
    }

    child.stderr?.on('data', onStderr)
    child.once('error', onError)
    child.once('exit', onExit)
    child.unref()

    const timer = setTimeout(() => finish(true), timeoutMs)
    timer.unref?.()
  })
}

async function tryShellOpen(
  url: string,
  shellOpen: (url: string) => Promise<void>,
  warn: (tag: string, message: string) => void,
): Promise<boolean> {
  try {
    await shellOpen(url)
    return true
  } catch (err) {
    warn('LINKS', `shell.openExternal failed: ${formatError(err)}`)
    return false
  }
}

/**
 * Opens an external `https://` URL in the user's default browser.
 * On Linux, tries system openers (`xdg-open`, `gio open`, `kde-open`) with an AppImage-sanitized
 * environment before falling back to `shell.openExternal`.
 */
export async function openExternalUrl(url: string, opts: OpenExternalOptions = {}): Promise<boolean> {
  const safeUrl = parseAllowedExternalUrl(url)
  if (!safeUrl) return false
  if (opts.fake && !opts.allowFakeOpen) return false

  const platform = opts.platform ?? process.platform
  const warn = opts.warn ?? ((tag: string, message: string) => console.warn(tag, message))
  const shellOpen = opts.shellOpen ?? ((u: string) => electron.shell.openExternal(u))

  if (platform === 'linux') {
    const env = cleanExternalEnv(opts.env ?? process.env)
    const spawnFn: SpawnLike = opts.spawnFn ?? ((cmd, args, options) => spawn(cmd, args, options))
    const timeoutMs = opts.timeoutMs ?? DEFAULT_OPEN_TIMEOUT_MS
    for (const opener of LINUX_OPENERS) {
      if (await trySpawnOpener(opener.cmd, opener.args(safeUrl), env, spawnFn, timeoutMs, warn)) {
        return true
      }
    }
    return await tryShellOpen(safeUrl, shellOpen, warn)
  }

  return await tryShellOpen(safeUrl, shellOpen, warn)
}
