/* A touch on Timing used to dismiss the unfinished bidding dates (chat 481, 19 Dec 26). */
import * as React from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { StageBar } from './Chrome'
import { PHONE_QUERY } from './phone'
import { FloatWin } from '../../ui/FloatWindow'
import { makeTimingReadout } from '../../ui/TimingReadout'
import { filesOf } from '../../ui/timingtext'

const Timing = makeTimingReadout({ React, FloatWin })
const events = ['pointercancel', 'touchcancel', 'contextmenu', 'dblclick', 'pointerdown', 'touchstart',
  'pointerup', 'touchend', 'mousedown', 'mouseup', 'click']

function press(target: HTMLElement) {
  const reached: string[] = [], cancelled: string[] = []
  for (const type of events) {
    target.addEventListener(type, () => reached.push(type), { once: true })
    if (!fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true }))) cancelled.push(type)
  }
  return { reached, cancelled }
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q === '(pointer: coarse)' || q === PHONE_QUERY, addEventListener() {}, removeEventListener() {},
  }))
  initStore(memoryBackend())
  setRole('admin')
  render(<><div className="mx-wrap" data-testid="grid" /><StageBar /></>)
  fireEvent.click(screen.getByTestId('open-chip'))
  fireEvent.click(screen.getByTestId('od-more'))
  fireEvent.click(screen.getByTestId('od-new-next'))
  fireEvent.click(screen.getByTestId('od-new-day-2026-04-10'))
  expect(screen.getByTestId('od-apply').textContent).toBe('Open 10 Apr')
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('Timing gets every press and opens without losing the picked bidding date', () => {
  const container = document.body.appendChild(document.createElement('div'))
  container.id = 'timingRoot'
  render(<Timing startOpen={false} subscribe={() => () => {}} version={() => 0}
    copy={async () => true} now={() => new Date()} read={() => ({
      site: null, app: null, first: null, signin: null, pages: [], files: filesOf([]),
      freezes: { supported: false, n: 0, total: 0, max: 0 },
      env: { browser: { name: null, version: null }, cores: null, memGB: null, screen: '', window: '', scale: 1, openFor: 0 },
    })} />, { container })
  expect(press(screen.getByText('Timing'))).toEqual({ reached: events, cancelled: [] })
  expect(container.querySelector('.timingwin')).toBeTruthy()
  expect(screen.getByTestId('od-apply').textContent).toBe('Open 10 Apr')
})

it('the grid still gets no press and its tap closes the sheet', () => {
  expect(press(screen.getByTestId('grid'))).toEqual({ reached: [], cancelled: ['mousedown'] })
  expect(screen.queryByTestId('open-dates')).toBeNull()
})
