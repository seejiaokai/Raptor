// @vitest-environment jsdom
/* GRANT OIL PRESSED ON THE REAL GRID WITH SOMEONE DELETED IN THE DRAG (his D4491; the look-back's R1-3, the plan
   docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md §3). The store's half is leavewar/deletedaward.test.ts. Here: a drag over Ranger,
   deleted from 15 Jul, and Piston; the window closes on the press, so nobody's OIL can be given twice by a second one (D82), and the
   note under the grid says who was left out, its Undo taking back that grant and no other step. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify } from '../../state/store'
import { deletePerson } from '../../state/person-delete'
import { undoMark } from '../../undo'
import { awardsOnDay, setDayAward } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); setLwOnScreen(false); document.elementFromPoint = pointed })

const RANGER = 'bane', PISTON = 'pump', DAYS = ['2026-07-14', '2026-07-15', '2026-07-16'] as const
const el = (id: string) => screen.getByTestId(id)
const given = (pid: string) => DAYS.map(d => awardsOnDay(pid, d).length)
const click = (id: string) => act(() => { fireEvent.click(el(id)) })

function dragged(from: readonly [string, string], to: readonly [string, string]) {
  const a = el(`cell-${from[0]}-${from[1]}`), b = el(`cell-${to[0]}-${to[1]}`)
  const spot = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: 5, clientY: 5 }
  document.elementFromPoint = () => b
  act(() => { a.dispatchEvent(new PointerEvent('pointerdown', { ...spot, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...spot, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...spot, clientX: 40 })) })
  act(() => { b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, button: 0, clientX: 5, clientY: 5 })) })
}
function world() {
  signInAs('saber')
  expect(deletePerson(RANGER)).toBeNull()
  act(() => { notify() })
  setLwOnScreen(true)   // the note stands only while the Leave War is the page on screen
  render(<Matrix />)
}
const give = () => { click('sel-oil'); click('sel-oil-give') }

describe('Grant OIL over a drag holding someone deleted (D4491)', () => {
  it('everyone else gets theirs, the window closes, the note says who was left out, and its Undo takes back that grant alone', () => {
    world()
    act(() => { expect(setDayAward(PISTON, DAYS[0], 1, { note: 'earlier' })).toBeNull() })
    dragged([RANGER, DAYS[0]], [PISTON, DAYS[2]])
    expect(el('sel-who').textContent).toMatch(/Ranger.*Piston|Piston.*Ranger|2 people/)
    give()
    expect([given(RANGER), given(PISTON)]).toEqual([[1, 0, 0], [2, 1, 1]])
    expect(screen.queryByTestId('sel-oil-give'), 'no window left to press again').toBeNull()
    expect(screen.queryByTestId('sel-who')).toBeNull()
    expect(el('oil-left-words').textContent).toBe('OIL granted, except to Ranger on 15–16 Jul. Ranger was deleted from 15 Jul.')
    click('oil-left-undo')
    expect([given(RANGER), given(PISTON)], 'the award given before stays').toEqual([[0, 0, 0], [1, 0, 0]])
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  })

  it('his own row alone, one day before the delete: that day is given and the note names it', () => {
    world()
    dragged([RANGER, DAYS[0]], [RANGER, DAYS[2]])
    give()
    expect(given(RANGER)).toEqual([1, 0, 0])
    expect(el('oil-left-words').textContent).toBe('OIL granted for 14 Jul only. Ranger was deleted from 15 Jul.')
  })

  it('his barred days alone: nothing is given, the window stays, and the grey note stands above Days', () => {
    world()
    const step = undoMark()
    dragged([RANGER, DAYS[1]], [RANGER, DAYS[2]])
    give()
    expect(given(RANGER)).toEqual([0, 0, 0])
    expect(undoMark(), 'no step made').toBe(step)
    const note = el('sel-blocked')
    expect(note.textContent).toBe('Blocked: Ranger was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul.')
    expect(note.compareDocumentPosition(el('sel-oil-days')) & Node.DOCUMENT_POSITION_FOLLOWING, 'above the days').toBeTruthy()
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  })

  it('nobody deleted in the drag: the window closes and no note comes', () => {
    world()
    dragged([PISTON, DAYS[0]], [PISTON, DAYS[2]])
    give()
    expect(given(PISTON)).toEqual([1, 1, 1])
    expect(screen.queryByTestId('sel-oil-give')).toBeNull()
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  })
})
