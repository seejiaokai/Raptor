// @vitest-environment jsdom
/* "REFUSE" OR "APPROVE" PRESSED TWICE IN THE DRAG WINDOW (the fit walk of 25 Dec 26, on a phone). A note came at the window's foot and lifted every
   button, so the second tap fell on "OL" and leave was placed and approved for both men on the empty day beside the one he was deciding. A note
   there that comes, goes or changes its length moves the buttons, so what it brings under the finger takes nothing from the same double tap. */
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import { resetAnswerTwin } from '../../ui/AskCard'
import { changeAbsenceById, openDates, placeApproved, recordsAt, setTypedBalance } from '../state/store'
import { leaveInputsAt } from '../sync'
import { hasStood } from '../testkit'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
/* The guard's half second is counted on a clock of the test's own, which only `wait` moves. The real one ran on while a slow machine drew the
   window, so a third tap meant inside the half second came after it and was rightly taken as his own (GitHub, 27 Dec 26). */
let clock = 0
beforeEach(() => { clock = 1_000_000; vi.spyOn(performance, 'now').mockImplementation(() => clock) })
afterEach(() => { resetAnswerTwin(); cleanup(); document.elementFromPoint = pointed; vi.restoreAllMocks() })
const at = <E extends Event>(e: E): E => Object.defineProperty(e, 'timeStamp', { value: clock })
const MEN = ['bane', 'pump'] as const, THU = '2026-07-23', FRI = '2026-07-24'
const el = (id: string) => screen.getByTestId(id)
const wait = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)); clock += ms })
const find = (pid: string, name: string) => leaveInputsAt(pid, FRI).find(r => String(r.remarks) === name) as any
const thu = () => MEN.map(pid => [leaveInputsAt(pid, THU).length, recordsAt(pid, THU).length])
const EMPTY = [[0, 0], [0, 0]]
/* a press as a browser sends it, all at one spot unless told */
const tap = (id: string, kind = 'mouse', y = 700, x = 300) => {
  const on = el(id), ev = { bubbles: true, cancelable: true, pointerId: 1, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: y }
  document.elementFromPoint = () => on
  act(() => { on.dispatchEvent(at(new PointerEvent('pointerdown', ev))) })
  act(() => { on.dispatchEvent(at(new PointerEvent('pointerup', ev))) })
  act(() => { on.dispatchEvent(at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y }))) })
}
/* Ranger and Piston each hold 8 to 9 and 10 to 11 on the Friday, the Thursday empty, and both days of both are dragged */
function dragged(state?: 'pending', noCl = false) {
  signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  for (const pid of MEN) {
    if (noCl) expect(setTypedBalance(pid, 'CL', 0)).toBe(true)
    for (const [name, s, e] of [['Dentist', 480, 540], ['Bank', 600, 660]] as const) {
      expect(placeApproved([{ personId: pid, date: '2026-07-29' }], 'LL', { remarks: name }).approved).toBe(1)
      expect(writeInputs(() => { const r = leaveInputsAt(pid, '2026-07-29').find(x => String(x.remarks) === name) as any; delete r.half; delete r.endDate; r.date = 'Jul 24'; r.allday = false; r.s = s; r.e = e })).toBe(true)
    }
    if (state) expect(changeAbsenceById(pid, FRI, String(find(pid, 'Dentist').iid), state)).toBeNull()
  }
  act(() => { notify() }); render(<Matrix />)
  const a = el(`cell-${MEN[0]}-${THU}`), b = el(`cell-${MEN[1]}-${FRI}`), spot = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 5, clientY: 5 }
  document.elementFromPoint = () => b
  act(() => { a.dispatchEvent(at(new PointerEvent('pointerdown', { ...spot, bubbles: true }))) })
  act(() => { window.dispatchEvent(at(new PointerEvent('pointermove', { ...spot, clientX: 40 }))) })
  act(() => { window.dispatchEvent(at(new PointerEvent('pointerup', { ...spot, clientX: 40 }))) })
  act(() => { b.dispatchEvent(at(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 5, clientY: 5 }))) })
  expect(el('sel-who').textContent).toMatch(/Ranger.*Piston|Piston.*Ranger|2 people/)
  expect(thu()).toEqual(EMPTY)
}
const note = () => el('sel-note').textContent!
/* a finger waits until the window has stood for half a second (his D4790, 29 Dec 26: one just opened ignores its tap); a mouse is not asked to */
const stood = async (kind: string) => { if (kind !== 'mouse') await hasStood(ms => { clock += ms }) }

describe('a second tap at the same spot, a leave button come under it', () => {
  it.each([['mouse', 150], ['touch', 150], ['touch', 350]] as const)('"Refuse" (%s, %i ms): nothing is placed, and the reasons stand', async (kind, ms) => {
    dragged(); await stood(kind); tap('sel-refuse', kind)
    const said = note()
    expect(said).toContain('delete the refused LL (AM)'); expect(said).toContain('Ranger: '); expect(said).toContain('Piston: ')
    await wait(ms); tap('sel-OL', kind)
    expect(thu()).toEqual(EMPTY)
    expect(note()).toBe(said)
  })
  it.each(['mouse', 'touch', 'pen'])('"Refuse" three times quickly (%s): the third places nothing either', async kind => {
    dragged(); await stood(kind); tap('sel-refuse', kind)
    expect(note(), 'the first is heard').toContain('delete the refused LL (AM)')
    await wait(120); tap('sel-OL', kind); expect(thu(), 'the second').toEqual(EMPTY)
    await wait(120); tap('sel-OL', kind); expect(thu(), 'the third').toEqual(EMPTY)
    await wait(700); tap('sel-OL', kind); expect(thu(), 'a press of its own, later, counts').not.toEqual(EMPTY)
  })
  it.each([['mouse', 150], ['touch', 350]] as const)('"Approve" over waiting bids (%s, %i ms): the same', async (kind, ms) => {
    dragged('pending'); await stood(kind); tap('sel-approve', kind)
    const said = note()
    expect(said).toContain('so the bid can’t be approved')
    await wait(ms); tap('sel-LL', kind)
    expect(thu()).toEqual(EMPTY)
    expect(note()).toBe(said)
  })
  it('a note that goes moves them too: "CL" asks below zero in its own place, and the "LL" that comes under the finger is not pressed', async () => {
    dragged(undefined, true); tap('sel-refuse'); await wait(700)
    tap('sel-CL'); expect(note()).toContain('Tap the same leave again to go ahead')
    await wait(150); tap('sel-LL')
    expect(thu()).toEqual(EMPTY)
  })
})

describe('what he means is pressed', () => {
  it('the first press in the window the drag opened, at once and where the drag began', () => {
    dragged(); tap('sel-refuse', 'mouse', 5, 5)
    expect(note()).toContain('delete the refused LL (AM)')
  })
  it('the same spot after the half second', async () => {
    dragged(); tap('sel-refuse'); await wait(700); tap('sel-OL')
    expect(thu()).not.toEqual(EMPTY)
  })
  it('a press somewhere else in the window, at once', async () => {
    dragged(); tap('sel-refuse'); await wait(150); tap('sel-OL', 'mouse', 500)
    expect(thu()).not.toEqual(EMPTY)
  })
  it('the same leave tapped twice to go ahead, though the first tap took the note at the foot away', async () => {
    dragged(undefined, true); tap('sel-refuse'); await wait(700)
    tap('sel-CL'); expect(note()).toContain('Tap the same leave again to go ahead'); expect(thu()).toEqual(EMPTY)
    await wait(150); tap('sel-CL')
    expect(thu()).not.toEqual(EMPTY)
  })
  it('"Delete", then "Delete" again after its own half second', async () => {
    dragged(); tap('sel-refuse'); await wait(700)
    tap('sel-delete'); expect(note()).toContain('Tap Delete again')
    await wait(560); tap('sel-delete')
    expect(MEN.map(pid => leaveInputsAt(pid, FRI).length)).toEqual([0, 0])
  })
})
