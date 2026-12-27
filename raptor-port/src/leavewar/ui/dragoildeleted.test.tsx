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
import { deletedSince } from '../../engine/people'
import { postOut, runPoOutcomes } from '../sync'
import { makeWar } from '../engine'
import { fileAbsence } from '../testkit'
import { awardsOnDay, clearRecordById, getState, loadWars, selectWar, setDayAward, setWarDeletedProbe } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { Matrix } from './Matrix'
import { PHONE_QUERY } from './phone'
import { resetAnswerTwin } from '../../ui/AskCard'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); setLwOnScreen(false); document.elementFromPoint = pointed; resetAnswerTwin() })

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

/* ---- the note's own life, and the one-day window (the gaps the break tests found, 28 Dec 26) ---- */
const noted = () => { world(); dragged([RANGER, DAYS[0]], [PISTON, DAYS[2]]) }

describe('the note that says who was left out (D4491)', () => {
  it('goes when the Leave War is left, and does not come back with it', () => {
    noted(); give()
    expect(el('oil-left-note')).toBeTruthy()
    act(() => { setLwOnScreen(false) })
    expect(screen.queryByTestId('oil-left-note'), 'not over another page').toBeNull()
    act(() => { setLwOnScreen(true) })
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  })

  it('goes when another period is opened: it speaks of the one it was given in', () => {
    signInAs('saber')
    act(() => {
      expect(loadWars([makeWar('y2026', 'JAN – DEC 26', '2026-01-01', '2026-12-31'), makeWar('y2027', 'JAN – DEC 27', '2027-01-01', '2027-12-31')], 'y2026')).toBe(true)
    })
    noted(); give()
    expect(getState().currentId).toBe('y2026')
    const step = undoMark()
    expect(el('oil-left-note')).toBeTruthy()
    act(() => { selectWar('y2027') })
    expect(getState().currentId).toBe('y2027')
    expect(undoMark(), 'opening a period is no step, so the note cannot have gone for one').toBe(step)
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  })

  for (const [where, cls] of [['a phone', 'appr-note ph'], ['a PC', 'appr-note']] as const) it(`takes the width of ${where} on ${where}`, () => {
    const was = window.matchMedia
    noted(); click('sel-oil')
    try {
      if (where === 'a phone') (window as any).matchMedia = (q: string) => ({ matches: q === PHONE_QUERY, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false } })
      click('sel-oil-give')
      expect(el('oil-left-note').className).toBe(cls)
    } finally { (window as any).matchMedia = was }
  })
})

/* The one-day window cannot reach such a day from the app today: a delete cuts his filed entries at its day. So the day of the delete is
   handed to the store here as sync.ts hands it, over an entry still whole, and the window's own half is what is asked. */
describe('the one-day window over an entry of several days, all of them picked (D1565, D4491)', () => {
  const opened = (from: string) => {
    signInAs('saber')
    act(() => { fileAbsence(PISTON, 'OML', DAYS[0], DAYS[2], { remarks: 'Medically down' }); notify() })
    setLwOnScreen(true)
    render(<Matrix />)
    act(() => { setWarDeletedProbe(pid => (pid === PISTON ? from : null)) })
    click(`cell-${PISTON}-${DAYS[0]}`)
    expect(el('scope-all').getAttribute('aria-pressed'), 'all three days are picked').toBe('true')
    click('bid-oil'); click('oil-give')
  }
  afterEach(() => { setWarDeletedProbe(deletedSince) })

  it('some days barred: the rest are given, the window closes and the note says so', () => {
    opened(DAYS[1])
    expect(given(PISTON)).toEqual([1, 0, 0])
    expect(screen.queryByTestId('bid-picker'), 'the window closes on it').toBeNull()
    expect(el('oil-left-words').textContent).toBe('OIL granted for 14 Jul only. Piston was deleted from 15 Jul.')
  })

  it('every day barred: nothing is given, and the window stays with the app’s grey "Blocked:" note', () => {
    opened(DAYS[0])
    expect(given(PISTON)).toEqual([0, 0, 0])
    const err = el('oil-err')
    expect(err.textContent).toBe('Blocked: Piston was deleted from 14 Jul. Nothing was saved. Pick only days before 14 Jul.')
    expect(err.matches('.bp-err.bp-blocked'), 'grey, as every "Blocked:" is (D1668)').toBe(true)
  })
})

/* A PRESS THAT OPENS NOTHING LEAVES NOTHING WAITING (the OIL walk of 28 Dec 26, C20). Posted out from 10 Jul and deleted on the 15th, a bare day
   of his between the two has no window: the posting's own is not drawn for someone deleted. The grid still remembered the day pressed, so OIL
   given over it a moment later opened that day's window by itself, over the whole note. */
describe('a bare day pressed after he had left (the walk of 28 Dec 26)', () => {
  const GAP = '2026-07-11'
  const left = () => {
    signInAs('saber')
    expect(postOut(RANGER, '2026-07-10', 'overseas')).toBe(true)
    act(() => { runPoOutcomes(); notify() })
    expect(deletePerson(RANGER)).toBeNull()
    act(() => { notify() })
    setLwOnScreen(true)
    render(<Matrix />)
  }
  const windows = () => document.querySelectorAll('.bidsheet').length

  it('opens nothing, and OIL given over it by a drag opens no window: the note alone stands', () => {
    left()
    click(`cell-${RANGER}-${GAP}`)
    expect(windows(), 'the press opens nothing').toBe(0)
    dragged([RANGER, '2026-07-08'], [RANGER, DAYS[2]])
    give()
    expect(awardsOnDay(RANGER, GAP).length, 'the OIL is his').toBe(1)
    expect(windows(), 'no window by itself').toBe(0)
    expect(el('oil-left-words').textContent).toBe('OIL granted for 8–14 Jul only. Ranger was deleted from 15 Jul.')
    click(`cell-${RANGER}-${GAP}`)
    expect(el('bid-picker'), 'pressed now, the day opens as any day that holds OIL').toBeTruthy()
  })

  it('a day whose only OIL goes while its window is open: the window goes, and does not come back with the next award', () => {
    left()
    act(() => { expect(setDayAward(RANGER, GAP, 1, { note: 'earlier' })).toBeNull() })
    click(`cell-${RANGER}-${GAP}`)
    expect(el('bid-picker')).toBeTruthy()
    act(() => { clearRecordById(RANGER, GAP, awardsOnDay(RANGER, GAP)[0]!.id) })
    expect(windows()).toBe(0)
    act(() => { expect(setDayAward(RANGER, GAP, 1, { note: 'again' })).toBeNull() })
    expect(windows(), 'nothing was pressed since').toBe(0)
  })
})

/* THE NOTE'S UNDO PRESSED TWICE, FAST (the OIL walk of 28 Dec 26, C16: his design lesson 51). The note lies over the grid and goes at the first press,
   so the second tap of a double tap fell on the day under it and opened someone else's window. */
describe('the second tap on the note’s Undo', () => {
  const AT = [700, 800] as const, UNDER = `cell-${PISTON}-2026-07-22`
  const tap = async (id: string, kind: 'mouse' | 'touch', nth = 1, [x, y]: readonly [number, number] = AT) => {
    const spot = { bubbles: true, cancelable: true, pointerId: kind === 'mouse' ? 1 : 7 + nth, pointerType: kind, isPrimary: true, button: 0, clientX: x, clientY: y }, at = el(id)
    document.elementFromPoint = () => at
    await act(async () => { at.dispatchEvent(new PointerEvent('pointerdown', spot)) })
    await act(async () => { at.dispatchEvent(new PointerEvent('pointerup', spot)) })
    await act(async () => { at.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: kind === 'mouse' ? nth : 1, button: 0, clientX: x, clientY: y })) })
  }
  const wait = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
  const undone = async (kind: 'mouse' | 'touch') => {
    noted(); give()
    await tap('oil-left-undo', kind)
    expect([given(RANGER), given(PISTON)], 'the first press takes back the grant').toEqual([[0, 0, 0], [0, 0, 0]])
    expect(screen.queryByTestId('oil-left-note')).toBeNull()
  }

  it.each(['mouse', 'touch'] as const)('opens nothing under it (%s), and the same place pressed later opens as ever', async kind => {
    await undone(kind)
    await wait(150); await tap(UNDER, kind, 2)
    expect(screen.queryByTestId('bid-picker'), 'no one else’s day').toBeNull()
    await wait(700); await tap(UNDER, kind)
    expect(el('bid-picker')).toBeTruthy()
  })

  it('a press on another place at once is his own, and opens', async () => {
    await undone('mouse')
    await wait(150); await tap(UNDER, 'mouse', 1, [300, 200])
    expect(el('bid-picker')).toBeTruthy()
  })
})
