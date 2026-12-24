// @vitest-environment jsdom
/* TWO FAULTS OF THE ONE-DAY WINDOW THE WALKS OF 23 DEC 26 FOUND (W14 and W18's C-02; W12's N-05), on the app's own grid.
   1. A remark typed for the free half went onto the approved other half: a morning's "Morning trip" read "Afternoon trip" and
      the afternoon placed had none. The words go with the leave being placed (D1339), a file and the till tick with them.
   2. Approve or Refuse over "Pick a range" did what it could, closed, and said nothing of the days it left. A range acts as a
      drag (D335), so it is said in the drag window's own words (D4273) and the window stays. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { stashDrop, stashPut } from '../../engine/weekstash'
import { remarksTyped, tillShown } from '../../engine/inputs'
import { on, PID, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import type { RequestRec } from '../engine'
import { changeAbsenceById, getState, openDates, placeApproved, recordsAt, setBidStates, setCell } from '../state/store'
import { leaveInputsAt } from '../sync'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
const BAD = '20/07/2026'
afterEach(() => { cleanup(); document.elementFromPoint = pointed; stashDrop(BAD) })

const THU = '2026-07-16', FRI = '2026-07-17', MON = '2026-07-20'
const el = (id: string) => screen.getByTestId(id)
const has = (id: string) => screen.queryByTestId(id) !== null
const click = (id: string) => fireEvent.click(el(id))
const man = () => PID.ranger
const cell = (d: string) => el(`cell-${man()}-${d}`)

function world() {
  signInAs('saber')
  expect(openDates('2026-07-01', '2026-07-31')).toBe('set')
  on(15)
  notify()
}
function approved(day: string, code: string, remarks?: string) {
  expect(setCell(man(), day, code, remarks ? { remarks } : undefined)).toBe(true)
  expect(setBidStates([{ personId: man(), date: day }], 'approved').decided).toBe(1)
}
const box = () => el('bid-remarks') as HTMLTextAreaElement
/* every leave on the day, war-approved or waiting, by its half: what its remark reads and whether its date is shown */
const onDay = (d: string) => [
  ...leaveInputsAt(man(), d).filter(r => r.lw).map(r => [r.half ?? 'full', String(remarksTyped(r.remarks, r) ?? ''), tillShown(r)]),
  ...recordsAt(man(), d).filter((r): r is RequestRec => r.kind === 'request').map(r => [r.code, r.remarks ?? '', r.till !== false]),
]

describe('words typed for the free half go with the leave placed there, never onto the approved other half (D1339)', () => {
  it.each([['approved as it is placed', true], ['left waiting', false]] as const)('a morning approved, "Afternoon trip" typed with PM lit, LL pressed, %s', (_how, auto) => {
    world()
    approved(THU, '*LL', 'Morning trip')
    const [morning] = onDay(THU)
    expect(morning![1]).toBe('Morning trip')
    render(<Matrix />)
    fireEvent.click(cell(THU))
    if ((el('bid-approve-tick').getAttribute('aria-checked') === 'true') !== auto) click('bid-approve-tick')
    expect(box().value, 'AM lit: the morning\u2019s own words').toBe('Morning trip')
    click('portion-pm')
    expect(box().value, 'PM lit: the new leave\u2019s, empty').toBe('')
    fireEvent.change(box(), { target: { value: 'Afternoon trip' } })
    fireEvent.blur(box())
    expect(onDay(THU), 'nothing saved onto the morning').toEqual([morning])
    click('bid-LL')
    const after = onDay(THU)
    expect(after).toHaveLength(2)
    expect(after[0]).toEqual(morning)
    expect(after[1]![1]).toBe('Afternoon trip')
  })
  it('back on AM the box is the morning\u2019s again, and what is typed there is the morning\u2019s', () => {
    world()
    approved(THU, '*LL', 'Morning trip')
    render(<Matrix />)
    fireEvent.click(cell(THU))
    click('portion-pm')
    fireEvent.change(box(), { target: { value: 'Afternoon trip' } })
    click('portion-am')
    expect(box().value).toBe('Morning trip')
    fireEvent.change(box(), { target: { value: 'Morning trip, back by noon' } })
    click('portion-pm')
    expect(onDay(THU).map(r => r[1]), 'kept as the box turns to the other half').toEqual(['Morning trip, back by noon'])
    expect(box().value, 'and his words for the afternoon still stand').toBe('Afternoon trip')
  })
  it('words typed for the afternoon, then AM lit: a course filed from there does not take them unseen', () => {
    world()
    approved(THU, '*LL', 'Morning trip')
    render(<Matrix />)
    fireEvent.click(cell(THU))
    click('portion-pm')
    fireEvent.change(box(), { target: { value: 'Afternoon trip' } })
    click('portion-am')
    click('bid-file-CSE')
    expect(leaveInputsAt(man(), THU).filter(r => !r.lw).map(r => String(remarksTyped(r.remarks, r) ?? ''))).not.toContain('Afternoon trip')
  })
})

describe('Approve and Refuse over a picked range say which days they left (D335, D4273)', () => {
  const pick = (to: string) => { click('span-range'); click(`span-day-${to}`) }
  const dragOver = (from: string, to: string) => {
    const a = cell(from), b = cell(to)
    document.elementFromPoint = () => b
    const at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
    act(() => { a.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
    act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
    fireEvent.click(b)
  }
  /* Fri 17 can be refused; Mon 20's week has a saved copy that cannot be read */
  const half = () => {
    world()
    approved(FRI, 'LL'); approved(MON, 'LL')
    stashPut(BAD, '{"unreadable":true}')
    render(<Matrix />)
  }
  const said = 'the saved copy of the week of 20 Jul could not be read'
  it('Refuse does Friday, and says why Monday stands', () => {
    half()
    fireEvent.click(cell(FRI))
    pick(MON)
    click('decide-refuse')
    expect(getState().grid[man()]?.[FRI] === undefined || recordsAt(man(), FRI).some(r => r.kind === 'request' && r.state === 'refused')).toBe(true)
    expect(leaveInputsAt(man(), MON).filter(r => r.lw), 'Monday is still approved').toHaveLength(1)
    expect(has('bid-picker'), 'the window stays to say so').toBe(true)
    const text = el('shift-problem').textContent!
    expect(text).toMatch(/^1 decided\. 1 not changed: /)
    expect(text).toContain(said)
  })
  it('…in the very words the drag window uses', () => {
    half()
    dragOver(FRI, MON)
    click('sel-refuse')
    const drag = el('sel-note').textContent!
    expect(drag).toContain(said)
    cleanup()
    expect(setBidStates([{ personId: man(), date: FRI }], 'approved').decided).toBe(1)
    render(<Matrix />)
    fireEvent.click(cell(FRI))
    pick(MON)
    click('decide-refuse')
    expect(el('shift-problem').textContent).toBe(drag)
  })
  it('a day of the range already approved: said, as the drag window says it, and the window stays', () => {
    world()
    approved(FRI, 'LL'); expect(setCell(man(), THU, 'OL')).toBe(true)
    render(<Matrix />)
    dragOver(THU, FRI)
    click('sel-approve')
    const drag = el('sel-note').textContent!
    expect(drag).toBe('1 decided. 1 already approved.')
    cleanup()
    expect(setBidStates([{ personId: man(), date: THU }], 'pending').decided).toBe(1)
    render(<Matrix />)
    fireEvent.click(cell(THU))
    pick(FRI)
    click('decide-approve')
    expect(leaveInputsAt(man(), THU).filter(r => r.lw)).toHaveLength(1)
    expect(has('bid-picker'), 'the window stays to say so').toBe(true)
    expect(el('shift-problem').textContent).toBe(drag)
  })
  /* (24 Dec 26: where NOTHING of the range was decided the window gave the first reason alone. He put the Friday right, pressed again, and
     only then heard of the Monday) */
  describe('nothing of the range decided, and more than one reason: every one is said, in the drag window’s words', () => {
    const REASON = (day: string) => `Open his ${day} and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused`
    /* "Dentist" (8 to 9) refused, "Bank" (10 to 11) approved beside it: refusing Bank is stopped (D4510) */
    const stopped = (day: string) => {
      const at = [{ personId: man(), date: day }], leave = (t: string) => leaveInputsAt(man(), day).find(r => r.remarks === t) as any
      for (const [code, remarks, s, e] of [['*LL', 'Dentist', 480, 540], ['LL*', 'Bank', 600, 660]] as const) {
        expect(placeApproved(at, code, { remarks }).approved).toBe(1)
        expect(writeInputs(() => { const r = leave(remarks); delete r.half; r.s = s; r.e = e })).toBe(true)
      }
      expect(changeAbsenceById(man(), day, String(leave('Dentist').iid), 'refused')).toBeNull()
    }
    const both = (press: () => void) => {
      render(<Matrix />); dragOver(THU, MON); click('sel-refuse'); const drag = el('sel-note').textContent!; cleanup()
      render(<Matrix />); fireEvent.click(cell(THU)); pick(MON); press()
      expect(has('bid-picker')).toBe(true)
      return [drag, el('shift-problem').textContent!]
    }
    it('two days stopped by a refused bid each: both named', () => {
      world(); stopped(FRI); stopped(MON)
      const [drag, one] = both(() => click('decide-refuse'))
      expect(one).toBe(`2 not changed: ${REASON('17 Jul')}. ${REASON('20 Jul')}. 3 skipped (no bid, or filed on the Inputs page).`)
      expect(one).toBe(drag)
    })
    it('one day stopped so, the other in a week whose saved copy cannot be read: both said, never the week alone', () => {
      world(); stopped(FRI); approved(MON, 'LL'); stashPut(BAD, '{"unreadable":true}')
      for (const text of both(() => click('decide-refuse'))) { expect(text).toContain(REASON('17 Jul')); expect(text).toContain(said) }
    })
    it('every reason the unreadable week’s: the week’s own words, as before', () => {
      world(); approved(MON, 'LL'); approved('2026-07-21', 'OL'); stashPut(BAD, '{"unreadable":true}')
      render(<Matrix />); fireEvent.click(cell(FRI)); pick('2026-07-21'); click('decide-refuse')
      const text = el('shift-problem').textContent!
      expect(text).toContain(said); expect(text).not.toContain('not changed')
    })
    it('one reason alone: said by itself, as before', () => {
      world(); stopped(FRI)
      render(<Matrix />); fireEvent.click(cell(THU)); pick(FRI); click('decide-refuse')
      expect(el('shift-problem').textContent).toBe(`${REASON('17 Jul')}.`)
    })
  })
  it('every day of the range decided: nothing to say, and the window closes', () => {
    world()
    /* two kinds, or the two days are one leave and there is no range to pick */
    expect(setCell(man(), THU, 'LL')).toBe(true); expect(setCell(man(), FRI, 'OL')).toBe(true)
    render(<Matrix />)
    fireEvent.click(cell(THU))
    pick(FRI)
    click('decide-approve')
    expect([THU, FRI].map(d => leaveInputsAt(man(), d).filter(r => r.lw).length)).toEqual([1, 1])
    expect(has('bid-picker')).toBe(false)
  })
})
