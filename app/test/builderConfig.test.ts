import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// Windows checks the file out with CRLF line endings
const config = readFileSync(join(__dirname, '../electron-builder.yml'), 'utf8').replaceAll('\r\n', '\n')

it('declares the companion Bonjour service alongside its Local Network explanation', () => {
  expect(config).toContain('NSLocalNetworkUsageDescription:')
  expect(config).toMatch(/NSBonjourServices:\n      - _turcopoles\._tcp\n/)
})

it('registers turcopoles:// links for the Mac app and the Linux AppImage', () => {
  expect(config).toMatch(/^protocols:\n  - name: Turcopoles\n    schemes: \[turcopoles\]$/m)
})

it('uninstalling on Windows never deletes the profile: it holds every meeting', () => {
  expect(config).toMatch(/^nsis:\n(?:  .*\n)*  deleteAppDataOnUninstall: false$/m)
  expect(config).not.toMatch(/deleteAppDataOnUninstall: true/)
})

it('Windows and Linux builds have fixed file names, like the Mac one', () => {
  expect(config).toContain('artifactName: Turcopoles-mac-${arch}.${ext}')
  expect(config).toContain('artifactName: Turcopoles-windows-${arch}.${ext}')
  expect(config).toContain('artifactName: Turcopoles-linux-${arch}.${ext}')
})

it('ships the compact and titled Mac tray templates at both display scales', () => {
  for (const scale of [1, 2]) {
    for (const [name, width] of [['tray', 22], ['tray-titled', 23]] as const) {
      const file = name + (scale === 2 ? '@2x' : '') + '.png'
      expect(config).toContain('"' + file + '"')
      const png = readFileSync(join(__dirname, '../resources', file))
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width * scale, 22 * scale])
    }
  }
})

it('ships the sovereign Beaucéant icons and Templar installer artwork without legacy Yogurt icon directories', () => {
  const block = (name: string) => config.match(new RegExp(`^${name}:\\n((?:  .*\\n|\\n)*)`, 'm'))?.[1] ?? ''
  expect(config.split(/^electronFuses:$/m)[0]).not.toContain('resources/app-icons')
  expect(existsSync(join(__dirname, '../resources/app-icons'))).toBe(false)
  expect(existsSync(join(__dirname, '../build/AppIcon.icon'))).toBe(false)

  expect(block('mac')).toContain('icon: build/icon.icns')
  expect(existsSync(join(__dirname, '../build/icon.icns'))).toBe(true)
  expect(block('win')).toContain('icon: build/icon.png')
  expect(existsSync(join(__dirname, '../build/icon.png'))).toBe(true)
  expect(block('linux')).toContain('icon: build/icons')

  expect(block('nsis')).toContain('installerSidebar: build/installerSidebar.bmp')
  expect(block('nsis')).toContain('uninstallerSidebar: build/installerSidebar.bmp')
  const sidebarPath = join(__dirname, '../build/installerSidebar.bmp')
  expect(existsSync(sidebarPath)).toBe(true)
  const bmp = readFileSync(sidebarPath)
  expect(bmp.subarray(0, 2).toString('ascii')).toBe('BM')
  expect(bmp.readInt32LE(18)).toBe(164)
  expect(Math.abs(bmp.readInt32LE(22))).toBe(314)
  expect(bmp.readUInt16LE(28)).toBe(24)
  expect(bmp.readUInt32LE(30)).toBe(0)

  const dmgSvg = readFileSync(join(__dirname, '../build/dmg-background.svg'), 'utf8')
  expect(dmgSvg).not.toMatch(/#B49AF5|#7142E8/i)
  expect(dmgSvg).toMatch(/#C81D2A/i)
  for (const [file, w, h] of [['background.png', 660, 400], ['background@2x.png', 1320, 800]] as const) {
    const png = readFileSync(join(__dirname, '../build', file))
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([w, h])
  }
})

it("only Windows and Linux carry the colour tray icons (the Mac's package keeps its own files)", () => {
  const block = (name: string) => config.match(new RegExp(`^${name}:\\n((?:  .*\\n|\\n)*)`, 'm'))?.[1] ?? ''
  for (const os of ['win', 'linux']) expect(block(os)).toContain('filter: ["tray-color*.png", "tray-recording*.png"]')
  expect(config.split(/^win:$/m)[0]).not.toContain('tray-color')
  for (const state of ['color', 'recording']) for (const theme of ['', '-dark']) for (const [scale, size] of [['', 16], ['@2x', 32]] as const) {
    const png = readFileSync(join(__dirname, '../resources', `tray-${state}${theme}${scale}.png`))
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size])
  }
})

it("every system carries the speed check's clip: Windows and Linux time their speech models on it, and a Mac tries Parakeet on it before using it", () => {
  // in the list every system's package gets (a system's own extra resources are added to it)
  expect(config.split(/^electronFuses:$/m)[0]).toContain('{ from: resources/speed, to: speed }')
})

it('platform packaging runs before signing through the shared afterPack hook', () => {
  expect(config).toMatch(/^afterPack: scripts\/after-pack\.cjs$/m)
})

it("sherpa-onnx's addon and libraries (telling speakers apart) are kept outside app.asar on every system, each with only its own build", () => {
  const unpack = config.match(/^asarUnpack:\n((?:  .*\n)*)/m)?.[1] ?? ''
  expect(unpack).toContain('"**/node_modules/sherpa-onnx-node/**"')
  expect(unpack).toContain('"**/node_modules/sherpa-onnx-*/**"')
  const block = (name: string) => config.match(new RegExp(`^${name}:\\n((?:  .*\\n|\\n)*)`, 'm'))?.[1] ?? ''
  const dropped = (os: string) => block(os).match(/"!\*\*\/node_modules\/sherpa-onnx-\{([^}]+)\}\*\/\*\*"/)?.[1].split(',') ?? []
  const keeps = { mac: 'darwin-arm64', win: 'win-x64', linux: 'linux-x64' }
  for (const [os, own] of Object.entries(keeps)) {
    expect(dropped(os).length).toBeGreaterThan(0)
    // nothing dropped is a prefix of the build this system needs, and the loader package itself (sherpa-onnx-node) stays
    for (const d of dropped(os)) { expect(own.startsWith(d)).toBe(false); expect('node'.startsWith(d)).toBe(false) }
  }
  // a Windows release signs the addon and its DLLs (Code Integrity blocks unsigned ones, #99)
  expect(block('win')).toContain('signExts: [".dll", ".node"]')
})
