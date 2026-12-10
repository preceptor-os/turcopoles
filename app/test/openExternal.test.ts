import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import { cleanExternalEnv, isAllowedExternalUrl, openExternalUrl, parseAllowedExternalUrl, type SpawnLike } from '../src/main/openExternal'

class MockChild extends EventEmitter {
  stderr = Object.assign(new EventEmitter(), { resume: vi.fn() })
  unref = vi.fn()
}

describe('parseAllowedExternalUrl / isAllowedExternalUrl', () => {
  it('accepts valid https URLs and returns canonical URLs', () => {
    expect(parseAllowedExternalUrl('https://github.com/preceptor-os/turcopoles')).toBe('https://github.com/preceptor-os/turcopoles')
    expect(parseAllowedExternalUrl('HTTPS://GitHub.COM/preceptor-os/turcopoles/releases')).toBe('https://github.com/preceptor-os/turcopoles/releases')
    expect(parseAllowedExternalUrl('https://github.com/preceptor-os/turcopoles/issues/new?title=bug')).toBe('https://github.com/preceptor-os/turcopoles/issues/new?title=bug')
    expect(isAllowedExternalUrl('https://github.com/preceptor-os/turcopoles/releases')).toBe(true)
  })

  it('rejects non-https schemes, malformed URLs, whitespace padding, schemeless slashes, credentials, oversize inputs and ASCII control characters', () => {
    for (const bad of [
      '',
      'not-a-url',
      'http://github.com/preceptor-os/turcopoles',
      'https:example.com',
      ' https://github.com/preceptor-os/turcopoles',
      'https://github.com/preceptor-os/turcopoles ',
      'https://user:pass@example.com/path',
      'https://user@example.com/path',
      `https://github.com/${'a'.repeat(4097)}`,
      'file:///etc/passwd',
      'javascript:alert(1)',
      'mailto:user@example.com',
      'https://github.com/preceptor-os/turcopoles\nmalicious',
      'https://github.com/preceptor-os/turcopoles\r\n',
      'https://github.com/preceptor-os/turcopoles\u0000',
      'https://github.com/preceptor-os/turcopoles\u007f',
    ]) {
      expect(parseAllowedExternalUrl(bad), bad).toBeNull()
      expect(isAllowedExternalUrl(bad), bad).toBe(false)
    }
  })
})

describe('cleanExternalEnv', () => {
  it('strips APPDIR entries and transient AppImage/XWayland variables without mutating the input', () => {
    const input: NodeJS.ProcessEnv = {
      APPDIR: '/tmp/.mount_turcopoles123/',
      APPIMAGE: '/home/user/Turcopoles.AppImage',
      ARGV0: './Turcopoles.AppImage',
      OWD: '/home/user',
      XDG_ACTIVATION_TOKEN: 'not-granted-666',
      LD_LIBRARY_PATH: '/tmp/.mount_turcopoles123/usr/lib:/tmp/.mount_turcopoles123:/usr/local/lib',
      XDG_DATA_DIRS: '/tmp/.mount_turcopoles123/usr/share:/usr/share:/usr/local/share',
      GSETTINGS_SCHEMA_DIR: '/tmp/.mount_turcopoles123/usr/share/glib-2.0/schemas',
      PATH: '/tmp/.mount_turcopoles123/usr/bin:/usr/bin:/bin',
      LD_PRELOAD: '/tmp/.mount_turcopoles123/usr/lib/preload.so /usr/lib/keep.so',
      DISPLAY: ':0',
    }
    const snapshot = { ...input }
    const cleaned = cleanExternalEnv(input)

    expect(input).toEqual(snapshot)
    expect(cleaned.APPDIR).toBeUndefined()
    expect(cleaned.APPIMAGE).toBeUndefined()
    expect(cleaned.ARGV0).toBeUndefined()
    expect(cleaned.OWD).toBeUndefined()
    expect(cleaned.XDG_ACTIVATION_TOKEN).toBeUndefined()
    expect(cleaned.LD_LIBRARY_PATH).toBe('/usr/local/lib')
    expect(cleaned.XDG_DATA_DIRS).toBe('/usr/share:/usr/local/share')
    expect(cleaned.GSETTINGS_SCHEMA_DIR).toBeUndefined()
    expect(cleaned.PATH).toBe('/usr/bin:/bin')
    expect(cleaned.LD_PRELOAD).toBe('/usr/lib/keep.so')
    expect(cleaned.DISPLAY).toBe(':0')
  })

  it('drops XDG_ACTIVATION_TOKEN, Electron/Node runtime flags and TURCOPOLES_* vars even outside an AppImage', () => {
    const cleaned = cleanExternalEnv({
      XDG_ACTIVATION_TOKEN: 'not-granted-666',
      ELECTRON_RUN_AS_NODE: '1',
      NODE_OPTIONS: '--inspect',
      ELECTRON_RENDERER_URL: 'http://localhost:5173',
      TURCOPOLES_USER_DATA: '/tmp/turcopoles-test',
      TURCOPOLES_FAKE: '1',
      LD_LIBRARY_PATH: '/usr/lib',
    })
    expect(cleaned.XDG_ACTIVATION_TOKEN).toBeUndefined()
    expect(cleaned.ELECTRON_RUN_AS_NODE).toBeUndefined()
    expect(cleaned.NODE_OPTIONS).toBeUndefined()
    expect(cleaned.ELECTRON_RENDERER_URL).toBeUndefined()
    expect(cleaned.TURCOPOLES_USER_DATA).toBeUndefined()
    expect(cleaned.TURCOPOLES_FAKE).toBeUndefined()
    expect(cleaned.LD_LIBRARY_PATH).toBe('/usr/lib')
  })
})

describe('openExternalUrl', () => {
  const URL = 'https://github.com/preceptor-os/turcopoles/releases'

  it('rejects disallowed URLs without invoking openers or shellOpen', async () => {
    const spawnFn = vi.fn()
    const shellOpen = vi.fn(async () => {})
    expect(await openExternalUrl('http://example.com', { platform: 'linux', spawnFn, shellOpen })).toBe(false)
    expect(await openExternalUrl('file:///etc/passwd', { platform: 'darwin', spawnFn, shellOpen })).toBe(false)
    expect(spawnFn).not.toHaveBeenCalled()
    expect(shellOpen).not.toHaveBeenCalled()
  })

  it('skips opening in fake mode unless allowFakeOpen is true', async () => {
    const shellOpen = vi.fn(async () => {})
    expect(await openExternalUrl(URL, { platform: 'darwin', fake: true, shellOpen })).toBe(false)
    expect(shellOpen).not.toHaveBeenCalled()
    expect(await openExternalUrl(URL, { platform: 'darwin', fake: true, allowFakeOpen: true, shellOpen })).toBe(true)
    expect(shellOpen).toHaveBeenCalledWith(URL)
  })

  it('opens on Linux with xdg-open using canonical URL, clean env, detached mode, shell: false and unref()', async () => {
    const child = new MockChild()
    const spawnFn = vi.fn<SpawnLike>((_cmd, _args, _opts) => {
      queueMicrotask(() => child.emit('exit', 0, null))
      return child
    })
    const shellOpen = vi.fn(async () => {})
    const ok = await openExternalUrl('HTTPS://GitHub.COM/preceptor-os/turcopoles/releases', {
      platform: 'linux',
      env: { APPDIR: '/tmp/.mount_app', LD_LIBRARY_PATH: '/tmp/.mount_app/usr/lib', XDG_ACTIVATION_TOKEN: 'not-granted-666', NODE_OPTIONS: '--max-old-space-size=4096', TURCOPOLES_USER_DATA: '/tmp/u', PATH: '/usr/bin' },
      spawnFn,
      shellOpen,
    })
    expect(ok).toBe(true)
    expect(spawnFn).toHaveBeenCalledTimes(1)
    const [cmd, args, opts] = spawnFn.mock.calls[0]
    expect(cmd).toBe('xdg-open')
    expect(args).toEqual([URL])
    expect(opts.detached).toBe(true)
    expect(opts.shell).toBe(false)
    expect(opts.env.APPDIR).toBeUndefined()
    expect(opts.env.LD_LIBRARY_PATH).toBeUndefined()
    expect(opts.env.XDG_ACTIVATION_TOKEN).toBeUndefined()
    expect(opts.env.NODE_OPTIONS).toBeUndefined()
    expect(opts.env.TURCOPOLES_USER_DATA).toBeUndefined()
    expect(opts.env.PATH).toBe('/usr/bin')
    expect(child.unref).toHaveBeenCalledOnce()
    expect(shellOpen).not.toHaveBeenCalled()
  })

  it('falls back sequentially on Linux: xdg-open -> gio open -- -> kde-open -> shell.openExternal', async () => {
    const warn = vi.fn()
    const tried: Array<[string, readonly string[]]> = []
    const spawnFn = vi.fn<SpawnLike>((cmd, args) => {
      tried.push([cmd, args])
      const child = new MockChild()
      queueMicrotask(() => {
        if (cmd === 'xdg-open') child.emit('error', Object.assign(new Error('spawn xdg-open ENOENT'), { code: 'ENOENT' }))
        else if (cmd === 'gio') {
          child.stderr.emit('data', Buffer.from('gio: Operation not supported'))
          child.emit('exit', 1, null)
        } else {
          child.emit('exit', 0, null)
        }
      })
      return child
    })
    const shellOpen = vi.fn(async () => {})

    expect(await openExternalUrl(URL, { platform: 'linux', spawnFn, shellOpen, warn })).toBe(true)
    expect(tried).toEqual([
      ['xdg-open', [URL]],
      ['gio', ['open', '--', URL]],
      ['kde-open', [URL]],
    ])
    expect(warn).toHaveBeenCalledTimes(2)
    expect(shellOpen).not.toHaveBeenCalled()

    // Now fail all 3 Linux openers -> falls back to shell.openExternal
    const allFailSpawn = vi.fn<SpawnLike>(() => {
      const child = new MockChild()
      queueMicrotask(() => child.emit('exit', 4, null))
      return child
    })
    expect(await openExternalUrl(URL, { platform: 'linux', spawnFn: allFailSpawn, shellOpen, warn })).toBe(true)
    expect(allFailSpawn).toHaveBeenCalledTimes(3)
    expect(shellOpen).toHaveBeenCalledWith(URL)

    // And if shell.openExternal also fails -> returns false and logs warning
    const failingShell = vi.fn(async () => { throw new Error('portal unavailable') })
    expect(await openExternalUrl(URL, { platform: 'linux', spawnFn: allFailSpawn, shellOpen: failingShell, warn })).toBe(false)
    expect(warn).toHaveBeenCalledWith('LINKS', expect.stringContaining('portal unavailable'))
  })

  it('treats a detached Linux opener that stays alive past timeoutMs as success', async () => {
    const child = new MockChild()
    const spawnFn = vi.fn<SpawnLike>(() => child)
    const shellOpen = vi.fn(async () => {})

    const ok = await openExternalUrl(URL, { platform: 'linux', spawnFn, shellOpen, timeoutMs: 25 })
    expect(ok).toBe(true)
    expect(child.unref).toHaveBeenCalledOnce()
    expect(shellOpen).not.toHaveBeenCalled()
  })

  it.each(['darwin', 'win32'] as const)('uses shell.openExternal directly on %s and handles failures cleanly', async (platform) => {
    const spawnFn = vi.fn()
    const warn = vi.fn()
    const shellOpen = vi.fn(async () => {})
    expect(await openExternalUrl(URL, { platform, spawnFn, shellOpen, warn })).toBe(true)
    expect(spawnFn).not.toHaveBeenCalled()
    expect(shellOpen).toHaveBeenCalledWith(URL)

    const failing = vi.fn(async () => { throw new Error('OS handler failed') })
    expect(await openExternalUrl(URL, { platform, spawnFn, shellOpen: failing, warn })).toBe(false)
    expect(warn).toHaveBeenCalledWith('LINKS', expect.stringContaining('OS handler failed'))
  })
})
