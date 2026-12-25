// @vitest-environment jsdom
/* THE DAY'S LIST UNDER A DOUBLE TAP (the walk of 25 Dec 26, W1-4 and its lead). Two faults of one press made twice:
   1. A decided leave changed places. A refused bid keeps no hours and counts by its half, so "Bank" (10 to 11), refused, stood above
      "Dentist" (8 to 9), and Dentist's "Refuse" came under the finger. While the list stays open every entry keeps its place, through a
      decision, Undo and Redo, and whatever joins or leaves (the list's own rule since round 3); opened afresh it reads by the day's order.
   2. "Delete" on the one of two took the list away, the one-day window came in its place, and the second tap placed leave from it. What
      arrives under a finger takes nothing from the press that brought it (his design lesson 51; D4272, about half a second): half a second from
      when it can be seen, for a page busy drawing it had used up the half second of the press itself. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import { globalRedo, globalUndo } from '../../undo'
import { resetAnswerTwin } from '../../ui/AskCard'
import { changeAbsenceById, lwEditLists, openDates, placeApproved, recordsAt } from '../state/store'
import { leaveInputsAt } from '../sync'
import { Matrix } from './Matrix'

useMsqWorld()
const R = 'bane', D = '2026-07-24', BAD = '20/07/2026'
let busy = 0
/* a page slow to draw what the press brought */
const slow = () => { const till = performance.now() + busy; while (performance.now() < till) { /* busy */ } }
window.addEventListener('click', slow, true)
afterEach(() => { busy = 0; resetAnswerTwin(); cleanup(); stashDrop(BAD) })

const el = (id: string) => screen.getByTestId(id), has = (id: string) => screen.queryByTestId(id) !== null
const find = (name: string) => leaveInputsAt(R, D).find(r => String(r.remarks) === name) as any
const wait = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
/* a press as a browser sends it, all at one spot unless told */
const tap = (at: Element, x = 300, y = 700, kind = 'mouse') => {
  const ev = { bubbles: true, cancelable: true, pointerId: 1, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: y }
  act(() => { at.dispatchEvent(new PointerEvent('pointerdown', ev)) })
  act(() => { at.dispatchEvent(new PointerEvent('pointerup', ev)) })
  act(() => { at.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: x, clientY: y })) })
}
function leave(name: string, s: number, e: number) {
  /* (approved on an empty day, then given its day and its hours: a second leave of one morning is made on the Inputs page) */
  expect(placeApproved([{ personId: R, date: '2026-07-29' }], 'LL', { remarks: name }).approved).toBe(1)
  expect(writeInputs(() => { const r = leaveInputsAt(R, '2026-07-29').find(x => String(x.remarks) === name) as any; delete r.half; delete r.endDate; r.date = 'Jul 24'; r.allday = false; r.s = s; r.e = e })).toBe(true)
}
const refuse = (name: string) => expect(changeAbsenceById(R, D, String(find(name).iid), 'refused')).toBeNull()
function world() { signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set') }
const open = () => { act(() => { notify() }); render(<Matrix />); fireEvent.click(el(`cell-${R}-${D}`)) }
const rows = () => [...el('daylist').children] as HTMLElement[]
const named = (li: HTMLElement) => (li.querySelector('[data-testid$="-remarks"]') as HTMLInputElement).value
const names = () => rows().map(named)
const button = (row: number | string, which: 'approve' | 'refuse' | 'delete') => {
  const li = typeof row === 'number' ? rows()[row]! : rows().find(r => named(r) === row)!
  return li.querySelector(which === 'delete' ? '[data-testid^="dl-remove-"], [data-testid^="dl-clear-"]' : `[data-testid^="dl-${which}-"]`)!
}

describe('an entry keeps its place while the list is open', () => {
  it('the later leave refused: it stays second, and what is under the finger is still its own', () => {
    world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); open()
    expect(names()).toEqual(['Dentist', 'Bank'])
    tap(button('Bank', 'refuse'))
    expect(recordsAt(R, D).map(r => (r as any).state)).toEqual(['refused'])
    expect(names()).toEqual(['Dentist', 'Bank'])
    expect(button(1, 'refuse').textContent).toBe('Refused')
  })
  it('through Undo and Redo, sent back to waiting, approved again', () => {
    world(); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    expect(names()).toEqual(['Bank', 'Trip'])
    const still = (what: string) => expect(names(), what).toEqual(['Bank', 'Trip'])
    tap(button('Trip', 'refuse')); still('Trip refused')
    act(() => { globalUndo() }); still('Undo')
    act(() => { globalRedo() }); still('Redo')
    tap(button('Trip', 'refuse')); still('Trip waiting')
    tap(button('Trip', 'approve')); still('Trip approved')
    tap(button('Bank', 'approve')); still('Bank waiting')
    tap(button('Bank', 'refuse')); still('Bank refused')
    tap(button('Bank', 'refuse')); still('Bank waiting again')
  })
  it('one deleted, then brought back by Undo: its old place, the others unmoved', () => {
    world(); leave('Early', 420, 480); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    expect(names()).toEqual(['Early', 'Bank', 'Trip'])
    tap(button('Bank', 'delete'))
    expect(names()).toEqual(['Early', 'Trip'])
    act(() => { globalUndo() })
    expect(names()).toEqual(['Early', 'Bank', 'Trip'])
  })
  it('one that joins while the list is open goes last, and moves none', () => {
    world(); leave('Bank', 600, 660); leave('Trip', 780, 1020); open()
    leave('Early', 420, 480)
    act(() => { notify() })
    expect(names()).toEqual(['Bank', 'Trip', 'Early'])
  })
  it('opened afresh it reads by the day again: a refused morning above the leave of 8 to 9', () => {
    world(); leave('Dentist', 480, 540); leave('Bank', 600, 660); open()
    tap(button('Bank', 'refuse'))
    fireEvent.click(el('daylist-close'))
    fireEvent.click(el(`cell-${R}-${D}`))
    expect(names()).toEqual(['Bank', 'Dentist'])
  })
})
