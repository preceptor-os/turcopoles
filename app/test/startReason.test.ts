import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { AI_APP_ARG, startArgs, startReason } from '../src/main/startReason'

const env = {}

describe('why Turcopoles started (#147)', () => {
  it('is an AI app when its turcopoles-mcp says so', () => {
    expect(startReason({ argv: ['Turcopoles.exe', '--hidden', AI_APP_ARG], env })).toBe('ai-app')
    expect(startReason({ argv: ['Turcopoles'], env: { TURCOPOLES_STARTED_BY: 'ai-app' } })).toBe('ai-app')
  })
  it('is an AI app when an older turcopoles-mcp started it with only --hidden (Linux can see the parent)', () => {
    expect(startReason({ argv: ['turcopoles', '--hidden'], env, parent: 'turcopoles-mcp' })).toBe('ai-app')
    expect(startReason({ argv: ['Turcopoles.exe', '--hidden'], env, parent: 'turcopoles-mcp.exe' })).toBe('ai-app')
  })
  it('is login for the login item (--hidden on Windows and Linux, the Mac says so itself)', () => {
    expect(startReason({ argv: ['Turcopoles.exe', '--hidden'], env })).toBe('login')
    expect(startReason({ argv: ['Turcopoles'], env, openedAtLogin: true })).toBe('login')
    expect(startReason({ argv: ['turcopoles', '--hidden'], env, parent: 'systemd' })).toBe('login')
  })
  it('is an update when the installer opens it again', () => {
    expect(startReason({ argv: ['Turcopoles.exe', '--updated'], env })).toBe('update')
  })
  it('is the person otherwise (a shortcut, the Start menu, a notification clicked after quitting)', () => {
    expect(startReason({ argv: ['Turcopoles.exe'], env })).toBe('user')
    expect(startReason({ argv: ['Turcopoles.exe', '--allow-file-access-from-files'], env })).toBe('user')
  })
  it('logs the switches it was given, never a path', () => {
    expect(startArgs(['C:\\Users\\sam\\AppData\\Local\\Programs\\turcopoles\\Turcopoles.exe', '--hidden', AI_APP_ARG, 'C:\\Users\\sam\\file.txt', '--x=/home/sam/a'])).toBe(`--hidden ${AI_APP_ARG} --x`)
    expect(startArgs(['Turcopoles'])).toBe('none')
  })
  it('is what both turcopoles-mcp helpers pass when they start Turcopoles', () => {
    for (const f of ['native/turcopoles-mcp-relay/src/main.rs', 'native/turcopoles-mcp/main.swift']) expect(readFileSync(join(__dirname, '..', f), 'utf8')).toContain(`"${AI_APP_ARG}"`)
  })
})
