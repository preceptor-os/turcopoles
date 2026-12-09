import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { CROSS } from '../src/shared/logo'
import { Logo, Wordmark } from '../src/renderer/src/components/Logo'

const svg = (name: string) => readFileSync(join(import.meta.dirname, '../build', name), 'utf8')

it('uses the Beaucéant on the packaged icon and in the window', () => {
  const icon = svg('icon.svg')
  expect(icon).toContain('#C81D2A')
  expect(icon).toContain('Turcopoles')
  const mark = renderToStaticMarkup(createElement(Logo, { size: 18 }))
  expect(mark).toContain('aria-label="Turcopoles"')
  expect(mark).toContain('width="18"')
  expect(mark).toContain('#13161D')
  expect(mark).toContain('#E7EDF4')
  expect(mark).toContain(CROSS)
  const lockup = renderToStaticMarkup(createElement(Wordmark, { height: 22 }))
  expect(lockup).toContain('>Turcopoles<')
  expect(lockup).toContain('viewBox="0 0 360 64"')
})
