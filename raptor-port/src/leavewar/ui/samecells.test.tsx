// @vitest-environment jsdom
/* A FRESH DRAG OF THE SAME CELLS IS A FRESH WINDOW (round 15's redesign, stage R5, rows 7 and 8; D642, D4272, D4276, D4339). The
   window was kept because its days and people were the same, and with it an armed Delete and a cross that had already been
   refused once. Now each finished drag opens its own, and words that could not be saved go into it: dragged only, never typed
   again here (typing them again is what hid the loss). On the real grid, with its own drag. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { activeEnvelope, setConflictChecker } from '../../command'
import { INPUTS } from '../../engine/inputs'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { initStore as raptorInitStore, notify, resetSession } from '../../state/store'
import type { RequestRec } from '../engine'
import { projectPeople } from '../state/raptorRoster'
import { memoryBackend } from '../state/storage'
import { initStore as lwInitStore, recordsAt, setCell, setPeople } from '../state/store'
import { wireLeaveWarSync } from '../sync'
import { Matrix } from './Matrix'
import { tapClock } from './secondtap'

const P = 'bane'
const D = ['2026-02-10', '2026-02-11']
const id = (t: string) => screen.getByTestId(t)
const bid = (d: string) => recordsAt(P, d).find((r): r is RequestRec => r.kind === 'request')
const remarks = () => D.map(d => bid(d)?.remarks)
const box = () => id('sel-remarks') as HTMLInputElement
const type = (v: string) => fireEvent.change(box(), { target: { value: v } })
const elementFromPoint = document.elementFromPoint
let clock: ReturnType<typeof vi.spyOn>
let now = 0
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 5, 9))
  INPUTS.length = 0
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  resetSession(sessionFor(signIn('ad', 'a')))
  notify()
  now = 0
  clock = vi.spyOn(tapClock, 'now').mockImplementation(() => now)
})
afterEach(() => {
  setConflictChecker(null)
  clock.mockRestore()
  cleanup()
  document.elementFromPoint = elementFromPoint
  resetSession(null)
  vi.useRealTimers()
})
async function drag(a = 10, b = 11) {
  const from = id(`cell-${P}-2026-02-${a}`), to = id(`cell-${P}-2026-02-${b}`)
  document.elementFromPoint = () => to
  await act(async () => {
    const ev = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5, shiftKey: true }
    from.dispatchEvent(new PointerEvent('pointerdown', { ...ev, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointermove', { ...ev, clientX: 40 }))
    window.dispatchEvent(new PointerEvent('pointerup', { ...ev, clientX: 40 }))
    fireEvent.click(to)
  })
}
const later = () => { now += 1000 }
const escape = () => act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
const bidOn = (...days: string[]) => { for (const d of days) expect(setCell(P, d, 'LL', { remarks: 'Trip' })).toBe(true) }
const refuseWords = () => setConflictChecker(() => (activeEnvelope()?.type === 'lw.reqmeta' ? 'conflict' : null))

it('D4272 Delete tapped once, the same cells dragged again: Delete is at rest, so the next tap only asks', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  fireEvent.click(id('sel-delete'))
  expect(id('sel-note').textContent).toContain('Tap Delete again')
  later()
  await drag()
  expect(screen.queryByTestId('sel-note')).toBeNull()
  fireEvent.click(id('sel-delete'))
  expect(remarks()).toEqual(['Trip', 'Trip'])
  /* the control: the second tap of this window deletes */
  later()
  fireEvent.click(id('sel-delete'))
  expect(remarks()).toEqual([undefined, undefined])
})
it('D4276 D4339 his words refused at Escape, the same cells dragged again: they are in the new window, and one Escape saves them', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  type('Dentist')
  refuseWords()
  await escape()
  expect(id('sel-blocked').textContent).toContain('again to close without saving it.')
  later()
  await drag()
  expect(box().value).toBe('Dentist')
  setConflictChecker(null)
  later()
  await escape()
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(remarks()).toEqual(['Dentist', 'Dentist'])
})
it('D4276 still refused in the new window: its first Escape waits afresh, the second closes', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  type('Dentist')
  refuseWords()
  await escape()
  later()
  await drag()
  await escape()
  expect(box().value).toBe('Dentist')
  expect(id('sel-blocked').textContent).toContain('again to close without saving it.')
  later()
  await escape()
  expect(screen.queryByTestId('select-sheet')).toBeNull()
  expect(remarks()).toEqual(['Trip', 'Trip'])
})
it('D953 a till turned off and refused goes with it, and is saved by the new window', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  fireEvent.click(id('sel-till'))
  refuseWords()
  await drag()
  expect(D.map(d => bid(d)?.till)).toEqual([undefined, undefined])
  setConflictChecker(null)
  await escape()
  expect(D.map(d => bid(d)?.till)).toEqual([false, false])
})
it('typed over empty days, nowhere to go yet: the same cells dragged again keep them; other cells do not', async () => {
  render(<Matrix />)
  await drag()
  type('Dentist')
  await drag()
  expect(box().value).toBe('Dentist')
  await drag(16, 17)
  expect(box().value).toBe('')
  await drag()
  expect(box().value).toBe('')
})
it('words that did save are read back from the days, one entry of the history', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  type('Dentist')
  await drag()
  expect([box().value, ...remarks()]).toEqual(['Dentist', 'Dentist', 'Dentist'])
})
it('the picked half goes back to whole day: a new window for a new drag (D642)', async () => {
  bidOn(...D)
  render(<Matrix />)
  await drag()
  fireEvent.click(id('sel-portion-am'))
  await drag()
  expect(id('sel-portion-full').className).toContain('on')
})

/* the six reads, 22 Dec 26: the fresh window had dropped a half-filled Grant OIL without a word (D3349, D3613) */
it('a Grant OIL half filled in: the same cells dragged again keep it; other cells start clean', async () => {
  render(<Matrix />)
  await drag()
  fireEvent.click(id('sel-oil'))
  fireEvent.change(id('sel-oil-why'), { target: { value: 'Exercise duty' } })
  fireEvent.change(id('sel-oil-given-by'), { target: { value: 'CO' } })
  await drag()
  expect(['sel-oil-why', 'sel-oil-given-by'].map(t => (id(t) as HTMLInputElement).value)).toEqual(['Exercise duty', 'CO'])
  await drag(16, 17)
  expect(screen.queryByTestId('sel-oil-why')).toBeNull()
})
it('Grant OIL only opened: nothing of his to keep, so the new window opens without it', async () => {
  render(<Matrix />)
  await drag()
  fireEvent.click(id('sel-oil'))
  await drag()
  expect(screen.queryByTestId('sel-oil-why')).toBeNull()
})
it('D953 "Krabi till 11 Feb" typed over empty days, Auto-approve on, LL: the leave is placed and the window closes', async () => {
  render(<Matrix />)
  await drag()
  type('Krabi till 11 Feb')
  await act(async () => { fireEvent.click(id('sel-LL')) })
  expect(screen.queryByTestId('sel-blocked')?.textContent ?? null).toBeNull()
  expect(screen.queryByTestId('select-sheet')).toBeNull()
})
