import { describe, expect, it } from 'vitest'
import { linkInArgs, linkRoute, linkedMeeting, meetingLink, registersLinks } from '../src/main/meetingLink'

const ID = '3f2b8c1e-5a47-4d09-9c1b-7e2a6f0d4b11'

describe('a link to a meeting', () => {
  it('is turcopoles://meeting/<id>, and reads back to the same id', () => {
    expect(meetingLink(ID)).toBe(`turcopoles://meeting/${ID}`)
    expect(linkedMeeting(meetingLink(ID))).toBe(ID)
    // an uploaded file's meeting has a token for an id, not a UUID
    expect(linkedMeeting('turcopoles://meeting/aB3_x-9')).toBe('aB3_x-9')
  })

  it('names no meeting when it is anything but exactly that', () => {
    for (const link of [
      '', 'turcopoles:', 'turcopoles://', 'turcopoles://meeting', 'turcopoles://meeting/', `turcopoles:meeting/${ID}`, `turcopoles:/meeting/${ID}`, `turcopoles:///meeting/${ID}`,
      // other schemes, hosts and actions
      `https://meeting/${ID}`, `file://meeting/${ID}`, `turcopoles-audio://meeting/${ID}`, `TURCOPOLES://meeting/${ID}`, `turcopoles://Meeting/${ID}`,
      `turcopoles://note/${ID}`, `turcopoles://settings`, `turcopoles://record/${ID}`, `turcopoles://meeting.evil.example/${ID}`, `turcopoles://user:pw@meeting/${ID}`, `turcopoles://meeting:80/${ID}`,
      // more than an id
      `turcopoles://meeting/${ID}/`, `turcopoles://meeting/${ID}/delete`, `turcopoles://meeting//${ID}`, `turcopoles://meeting/${ID}?record=1`, `turcopoles://meeting/${ID}#stop`,
      `turcopoles://meeting/${ID} --hidden`, ` turcopoles://meeting/${ID}`, `turcopoles://meeting/${ID}\n`, `turcopoles://meeting/${ID}\0`,
      // paths and encodings
      'turcopoles://meeting/..', 'turcopoles://meeting/../settings', 'turcopoles://meeting/..%2Fsettings', 'turcopoles://meeting/%2e%2e', `turcopoles://meeting/${ID}%00`, 'turcopoles://meeting/a%20b',
      'turcopoles://meeting/a\\b', 'turcopoles://meeting/a.b', 'turcopoles://meeting/mötet', 'turcopoles://meeting/<script>',
      // too long for an id
      `turcopoles://meeting/${'a'.repeat(65)}`, `turcopoles://meeting/${'a'.repeat(1_000_000)}`,
    ]) expect(linkedMeeting(link), JSON.stringify(link.slice(0, 80))).toBeNull()
  })

  it('goes to the meeting when there is one, and to the meeting list otherwise', () => {
    const there = (id: string) => id === ID
    expect(linkRoute(meetingLink(ID), there)).toBe(`/note/${ID}`)
    expect(linkRoute(meetingLink('gone'), there)).toBe('')
    expect(linkRoute('turcopoles://settings', there)).toBe('')
    expect(linkRoute(`turcopoles://meeting/${ID}/../../settings`, there)).toBe('')
    // a bad link is never looked up
    expect(linkRoute('turcopoles://meeting/../x', () => { throw new Error('looked up') })).toBe('')
  })

  it('is found among the arguments Windows and Linux start Turcopoles with', () => {
    expect(linkInArgs(['C:\\Turcopoles\\Turcopoles.exe', meetingLink(ID)])).toBe(meetingLink(ID))
    expect(linkInArgs(['/opt/turcopoles', '--no-sandbox', 'turcopoles://anything else'])).toBe('turcopoles://anything else')
    expect(linkInArgs(['/opt/turcopoles', 'TURCOPOLES://meeting/x'])).toBe('TURCOPOLES://meeting/x')
    expect(linkInArgs(['/opt/turcopoles', '--hidden', '--started-by=ai-app'])).toBeUndefined()
    expect(linkInArgs(['/opt/turcopoles', '--url=turcopoles://meeting/x', '/home/me/turcopoles:notes'])).toBeUndefined()
  })
})

describe('registering turcopoles:// with the system', () => {
  const installed = { packaged: true, fake: false, profile: false, appImage: false }
  it('is done by the installed app on Windows and by the Linux AppImage; a Mac reads it from the app itself', () => {
    expect(registersLinks({ ...installed, platform: 'win32' })).toBe(true)
    expect(registersLinks({ ...installed, platform: 'linux', appImage: true })).toBe(true)
    expect(registersLinks({ ...installed, platform: 'linux' })).toBe(false)
    expect(registersLinks({ ...installed, platform: 'darwin' })).toBe(false)
  })
  it('never while developing, testing or on a separate profile, so links keep opening the installed Turcopoles', () => {
    for (const platform of ['win32', 'linux']) {
      expect(registersLinks({ ...installed, appImage: true, platform, packaged: false })).toBe(false)
      expect(registersLinks({ ...installed, appImage: true, platform, fake: true })).toBe(false)
      expect(registersLinks({ ...installed, appImage: true, platform, profile: true })).toBe(false)
    }
  })
})
