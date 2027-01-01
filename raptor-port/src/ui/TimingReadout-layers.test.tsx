// @vitest-environment jsdom
/* THE FIX READ OF CHAT 167 (a fresh, blind Opus, 24 Nov 26), pinned before its fix: the ?timing readout's Escape listener sits on the WINDOW's capture, the same
   node and phase as the app's own "peel one layer" listeners (leavewar/ui/OpenDatesSheet.tsx:173, Matrix.tsx popovers,
   FlyEdit, SettingsSheet palette, ui/InputsPage.tsx:402, TypeLegend.tsx:58 …). stopPropagation() does not stop other
   listeners on the same node, so whichever was registered second still runs: one Escape closes two things. */
import * as React from 'react'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi, afterAll, beforeAll } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { initStore as initWar, setRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { StageBar } from '../leavewar/ui/Chrome'
import { FloatWin } from './FloatWindow'
import { makeTimingReadout } from './TimingReadout'
import { registerTimingFold, setTimingOnForTest, stopTiming } from './timing'
import type { TimingView } from './timingtext'
import { BellButton, BellList } from './topbits'
import { BELLLIST, setBellList } from './pops'
import { initStore } from '../state/store'

/* read on a day of the app's own weeks, not on today's: left to the clock, it failed from 1 January 2027 on */
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 6, 13, 9)) })
afterAll(() => { vi.useRealTimers() })

const TimingReadout = makeTimingReadout({ React, FloatWin }, registerTimingFold)
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const VIEW: TimingView = {
  site: 300, app: 812, first: { screen: 'signin', t: 840 }, signin: 1700, pages: [],
  freezes: { supported: true, n: 0, total: 0, max: 0 },
  files: { supported: true, n: 1, bytes: 1, kept: 0, asked: 0 },
  env: { browser: { name: 'Chrome', version: '131' }, cores: 4, memGB: 8, screen: '1366×768', window: '1366×657', scale: 1, openFor: 1 },
}
let host: HTMLDivElement, root: Root
beforeEach(() => {
  setTimingOnForTest(true)
  host = document.createElement('div'); host.id = 'timingRoot'; document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); stopTiming(); host.remove(); cleanup(); vi.unstubAllGlobals() })
const draw = (startOpen: boolean) => act(() => root.render(<TimingReadout read={() => VIEW} subscribe={() => () => {}} version={() => 0} startOpen={startOpen} copy={async () => true} now={() => new Date()} />))
const win = () => document.querySelector('.floatwin.timingwin')
const pill = () => document.querySelector('button.timing-pill') as HTMLButtonElement | null
const esc = (at: Element) => act(() => { at.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })

describe('one Escape, one thing — with the keys in the readout', () => {
  /* The bell must leave this Escape to the focused readout (chat 481, 19 Dec 26). */
  it.each(['before', 'after'])('Timing mounts %s the bell opens and folds alone with the keys in it', order => {
    initStore()
    const bar = document.body.appendChild(document.createElement('div'))
    const bell = createRoot(bar)
    try {
      if (order === 'before') draw(true)
      act(() => bell.render(<><BellButton id="notifyBell" /><BellList /></>))
      act(() => { bar.querySelector('button')!.click() })
      expect(BELLLIST).toBe(true)
      if (order === 'after') draw(true)
      win()!.querySelector<HTMLButtonElement>('.win-x')!.focus()
      esc(document.activeElement!)
      expect(win()).toBeNull()
      expect(BELLLIST).toBe(true)
      esc(document.activeElement!)
      expect(BELLLIST).toBe(false)
    } finally {
      act(() => bell.unmount()); bar.remove(); setBellList(false)
    }
  })
  it.each(['before', 'after'])('Timing mounted %s the bidding day was picked folds alone on Escape', order => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
    if (order === 'before') draw(false)
    initWar(memoryBackend())
    setRole('admin')
    render(<StageBar />)
    for (const id of ['open-chip', 'od-more', 'od-new-next', 'od-new-day-2026-04-10']) fireEvent.click(screen.getByTestId(id))
    expect(screen.getByTestId('od-apply').textContent).toBe('Open 10 Apr')
    if (order === 'after') draw(false)
    fireEvent.click(pill()!)
    expect(win()!.contains(document.activeElement)).toBe(true)
    esc(document.activeElement!)
    expect(screen.queryByTestId('od-apply')?.textContent).toBe('Open 10 Apr')
    expect(win()).toBeNull()
    esc(document.activeElement!)
    expect(screen.queryByTestId('od-apply')).toBeNull()
  })
  it('a layer opened BEFORE the readout was reopened (OpenDatesSheet\'s calendar shape: window capture, stopPropagation only)', () => {
    draw(false)                         // folded (he folded it, or a phone)
    let calendarOpen = true
    /* exactly OpenDatesSheet.tsx's listener: window, capture, no defaultPrevented check, stopPropagation only */
    const layer = (e: KeyboardEvent) => { if (e.key !== 'Escape' || !calendarOpen) return; e.stopPropagation(); calendarOpen = false }
    window.addEventListener('keydown', layer, true)
    try {
      act(() => { pill()!.click() })   // the pill stands at z 409, over a Leave War sheet's scrim (79)
      expect(win()!.contains(document.activeElement), 'opened from the pill, the keys are in it').toBe(true)
      esc(document.activeElement!)
      expect({ calendarOpen, readoutOpen: !!win() }, 'one press, one thing').toEqual({ calendarOpen: true, readoutOpen: false })
    } finally { window.removeEventListener('keydown', layer, true) }
  })
  it('a layer opened AFTER the readout (InputsPage range calendar / TypeLegend shape: window capture, no defaultPrevented check)', () => {
    draw(true)                          // open since the start: its listener was the first registered
    let calendarOpen = true
    const layer = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); calendarOpen = false }
    window.addEventListener('keydown', layer, true)
    try {
      ;(win()!.querySelector('.win-x') as HTMLButtonElement).focus()   // Tab walked on into the readout (its root is last in the page)
      esc(document.activeElement!)
      expect({ calendarOpen, readoutOpen: !!win() }, 'one press, one thing').toEqual({ calendarOpen: true, readoutOpen: false })
    } finally { window.removeEventListener('keydown', layer, true) }
  })
})
