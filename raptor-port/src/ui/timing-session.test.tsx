// @vitest-environment jsdom
/* The running stopwatch, window and copy across sign-out (chat 481, 20 Dec 26). */
import * as React from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SESSION } from '../state/auth'
import { initStore, notify, refreshAccess, resetSession } from '../state/store'
import { PEOPLE } from '../engine/people'
import { App } from './App'
import { setPage } from '../state/view'
import { watchSaves } from '../storage/savewait'
import { logOut } from './logout'
import { Login } from './Login'
import { FloatWin } from './FloatWindow'
import { phoneLayout } from './floatwin'
import { SIDEWAYS_PHONE } from './navfold'
import * as timing from './timing'

let root: Root | undefined
const frames: (() => void)[] = []
const writeText = vi.fn(async (_text: string) => {})
const find = (q: string) => document.querySelector<HTMLElement>(q)
const step = () => act(() => {
  for (let i = 0; i < 3; i++) frames.splice(0).forEach(f => f())
})
function visit(page: string) {
  document.getElementById('pages')!.innerHTML = `<section id="page-${page}" class="page on"><div id="board"><svg></svg></div></section>`
  timing.timingMark({ kind: 'page', page, t: 10 })
  step()
}
beforeEach(() => {
  document.body.innerHTML = '<div id="pages"></div>'
  vi.stubGlobal('navigator', { userAgent: '', clipboard: { writeText } })
  timing.setTimingOnForTest(true)
  timing.setFrameForTest(f => frames.push(f), () => 110)
  timing.timingMark({ kind: 'boot', t: 500 })
  timing.timingMark({ kind: 'first', screen: 'signin', t: 600 })
})
afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  cleanup()
  watchSaves(null)
  timing.setTimingOnForTest(false)
  timing.setFrameForTest(null, null)
  frames.length = 0
  resetSession(null)
  writeText.mockClear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
async function start() {
  vi.resetModules()
  const { startTimingReadout } = await import('./timingwindow')
  await act(async () => {
    startTimingReadout({ React, FloatWin, phoneLayout, SIDEWAYS_PHONE, ...timing,
      createRoot: node => (root = createRoot(node)) })
    await new Promise(resolve => setTimeout(resolve, 0))
  })
}
async function copy() {
  await act(async () => { fireEvent.click(screen.getByText('Copy all')) })
  return writeText.mock.calls.at(-1)![0]
}

it('a sideways phone starts folded and stays open once opened', async () => {
  vi.stubGlobal('innerWidth', 844)
  vi.stubGlobal('innerHeight', 390)
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === SIDEWAYS_PHONE }))
  await start()
  expect(find('.timing-pill')).toBeTruthy()
  fireEvent.click(find('.timing-pill')!)
  fireEvent.resize(window)
  expect(find('.timingwin')).toBeTruthy()
})

it('the accepted sign-in reads no stopwatch clock without the switch', () => {
  initStore()
  timing.setTimingOnForTest(false)
  const clock = vi.fn(() => 100)
  timing.setFrameForTest(null, clock)
  render(<Login />)
  fireEvent.change(find('#luser')!, { target: { value: 'ad' } })
  fireEvent.change(find('#lpass')!, { target: { value: 'a' } })
  fireEvent.submit(find('#loginForm')!)
  expect(SESSION).toBeTruthy()
  expect(clock).not.toHaveBeenCalled()
})

it('sign-out with a failed save clears the report, folded time and pending copy', async () => {
  initStore()
  resetSession({ user: 'ad', role: 'admin' })
  watchSaves({ status: 'failed', flush: async () => { throw new Error('held') } })
  await start()
  document.getElementById('pages')!.innerHTML = '<section id="page-viewsched" class="on"><div id="vWeek"><div class="day"></div></div></section>'
  act(() => timing.timingMark({ kind: 'signin', t: 10 }))
  step()
  timing.flushLandingForTest()
  setPage('admin')
  visit('admin')
  expect(find('.tm-body')!.textContent).toContain('Admin')
  expect(find('.tm-body')!.textContent).toContain('took 0.1 s')
  let refuse!: () => void
  writeText.mockImplementationOnce(() => new Promise<void>((_, reject) => { refuse = () => reject(new Error('late')) }))
  const fallback = vi.fn(() => true)
  Object.defineProperty(document, 'execCommand', { configurable: true, value: fallback })
  fireEvent.click(screen.getByText('Copy all'))
  await act(async () => { expect(await logOut()).toBe(true); refuse() })
  expect(SESSION).toBeNull()
  expect.soft(fallback).not.toHaveBeenCalled()
  expect.soft(find('.tm-body')!.textContent).not.toMatch(/Admin|took 0.1 s/)
  fireEvent.click(find('.win-x')!)
  expect.soft(find('.timing-pill')!.textContent).toBe('Timing')
  resetSession({ user: 'us', role: 'main', pid: 'bane' })
  fireEvent.click(find('.timing-pill')!)
  visit('inputs')
  const report = await copy()
  expect(report).toContain('App loaded: at 0.5 s')
  expect(report).toContain('Inputs, first time')
  expect(report).not.toMatch(/Admin|took 0.1 s/)
})

it('sign-out before the download keeps only startup, cancelling even an unfinished page', () => {
  visit('admin')
  timing.timingMark({ kind: 'page', page: 'admin', t: 15 })
  resetSession(null)
  step()
  const got: string[] = []
  timing.timingSink(e => got.push(e.kind))
  expect(got).toEqual(['boot', 'first'])
})

it('a live account lapse clears the sign-in, page and pending copy, unlike a same-person refresh', async () => {
  initStore()
  let clock = 10
  timing.setFrameForTest(f => frames.push(f), () => clock)
  render(<App />)
  fireEvent.change(find('#luser')!, { target: { value: 'hex' } })
  fireEvent.change(find('#lpass')!, { target: { value: 'x' } })
  fireEvent.submit(find('#loginForm')!)
  expect(SESSION?.pid).toBe('rocky')
  clock = 110
  step()
  timing.flushLandingForTest()
  act(() => { setPage('inputs'); notify() })
  clock = 210
  step()
  await start()
  act(() => { refreshAccess({ ...SESSION }); notify() })
  const body = () => find('.tm-body')!.textContent
  expect(body()).toContain('took 0.1 s')
  expect(body()).toContain('Inputs')
  let finish!: () => void
  writeText.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
  fireEvent.click(screen.getByText('Copy all'))
  expect(writeText.mock.calls[0][0]).toContain('Inputs, first time')
  const person = PEOPLE.rocky
  const was = person.archived
  try {
    act(() => { person.archived = true; notify() })
    expect(SESSION?.role).toBe('off')
    expect(find('#accessOff')?.textContent).toMatch(/suspended/i)
    await act(async () => finish())
    expect.soft(body()).not.toMatch(/Inputs|took 0\.1 s/)
    expect.soft(body()).toContain('at 0.5 s')
    expect.soft(screen.queryByText('Copied')).toBeNull()
    const close = find('.timingwin .win-x')!
    close.focus()
    fireEvent.keyDown(close, { key: 'Escape' })
    expect(find('.timing-pill')?.textContent).toBe('Timing')
  } finally { person.archived = was }
})

it('a replacement before the readout arrives removes the previous page and its wait', () => {
  initStore()
  resetSession({ user: 'ad', role: 'admin' })
  visit('admin')
  timing.timingMark({ kind: 'page', page: 'admin', t: 15 })
  resetSession({ user: 'us', role: 'main', pid: 'bane' })
  step()
  const got: string[] = []
  timing.timingSink(e => got.push(e.kind))
  expect(got).toEqual(['boot', 'first'])
})

it('refused records leave startup and Tracker usable in the window and copy', async () => {
  vi.stubGlobal('performance', { now: () => 500, getEntriesByType() { throw new Error('unavailable') } })
  await start()
  visit('tracker')
  expect(find('.tm-body')!.textContent).toContain('Tracker')
  const report = await copy()
  expect(report).toContain('Site answered: not given by this browser')
  expect(report).toContain('App loaded: at 0.5 s')
  expect(report).toContain('App files used: not given by this browser')
  expect(report).toContain('Tracker, first time · download not given by this browser: 0.1 s')
})

const file = { startTime: 15, responseEnd: 80, transferSize: 5300, encodedBodySize: 5000,
  name: location.origin + '/assets/TrackerPage-a.css' }
const script = { ...file, name: location.origin + '/assets/TrackerPage-b.js' }
function records(entries: object[]) {
  vi.stubGlobal('performance', { now: () => 500, getEntriesByType: (type: string) => type === 'resource' ? entries : [] })
}
const unsized = { ...script, transferSize: 0, encodedBodySize: 0, decodedBodySize: 0, responseStart: 0 }
it.each([
  ['no status supplied', unsized],
  ['successful response', { ...unsized, responseStatus: 200 }],
  ['answer timed', { ...unsized, responseStatus: 0, responseStart: 40 }],
] as const)('one missing size rules out a partial download figure (%s)', async (_, entry) => {
  records([file, entry])
  await start()
  visit('tracker')
  const report = await copy()
  expect(report).toContain('Tracker, first time · download not given by this browser: 0.1 s')
  expect(report).toContain('App files used: 2 · total size not given by this browser')
})
it('zero status without a response leaves the good file alone in the window and copy', async () => {
  records([file, { ...unsized, responseStatus: 0 }])
  await start()
  visit('tracker')
  expect.soft(find('.tm-body')!.textContent).toContain('App files used 1 · 5 KB')
  const report = await copy()
  expect.soft(report).toContain('Tracker, first time · downloaded 5 KB')
  expect(report).toContain('App files used: 1 · 5 KB')
})
it('failed files and Retry fetches count for neither the app nor the page', async () => {
  records([file, { ...script, responseStatus: 400 }, { ...script, responseStatus: 503 }, { ...script, initiatorType: 'fetch' }])
  await start()
  visit('tracker')
  const report = await copy()
  expect.soft(report).toContain('Tracker, first time · downloaded 5 KB')
  expect(report).toContain('App files used: 1 · 5 KB')
})
