// @vitest-environment jsdom
/* WHAT THE ONE-DAY WINDOW SAYS OF A DECISION STOPPED ON SEVERAL DAYS (D4510, D335): every day that stopped it, with its reason, whether the
   leave is decided whole ("All 3 days") or a range is picked, in the drag window's own words. Told of the first day alone, he put that right,
   pressed again, and only then heard of the next (a blind read, 25 Dec 26). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import { changeAbsenceById, decideRequests, openDates, placeApproved, recordsAt } from '../state/store'
import { leaveInputsAt } from '../sync'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(() => { cleanup(); document.elementFromPoint = pointed })
const R = 'bane', D = (n: number) => `2026-07-${n}`
const el = (id: string) => screen.getByTestId(id), click = (id: string) => fireEvent.click(el(id)), has = (id: string) => screen.queryByTestId(id) !== null
const bidsOn = (d: string) => recordsAt(R, d).filter(r => r.kind === 'request'), leavesOn = (d: string) => leaveInputsAt(R, d)
const cell = (d: string) => el(`cell-${R}-${d}`)
function world() { signInAs('saber'); expect(openDates('2026-07-01', '2026-07-31')).toBe('set'); notify() }
/** leave approved on the Leave War, then given its days and its hours */
function leave(name: string, from: number, to: number, s: number, e: number) {
  expect(placeApproved([{ personId: R, date: D(29) }], 'LL', { remarks: name }).approved).toBe(1)
  expect(writeInputs(() => { const x = leaveInputsAt(R, D(29)).find((q: any) => q.remarks === name) as any; delete x.half; x.date = `Jul ${from}`; if (to > from) x.endDate = `Jul ${to}`; else delete x.endDate; x.allday = false; x.s = s; x.e = e })).toBe(true)
}
const refuse = (name: string, d: number) => expect(changeAbsenceById(R, D(d), String(leaveInputsAt(R, D(d)).find((q: any) => q.remarks === name)!.iid), 'refused')).toBeNull()
const REASON = (d: number) => `Open his ${d} Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused`
const dragOver = (from: string, to: string) => {
  const a = cell(from), b = cell(to), at = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }
  document.elementFromPoint = () => b
  act(() => { a.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointermove', { ...at, clientX: 40 })) })
  act(() => { window.dispatchEvent(new PointerEvent('pointerup', { ...at, clientX: 40 })) })
  fireEvent.click(b)
}

describe('one leave of three days, "All 3 days" lit, a refused bid in its way on two of them', () => {
  it('Refuse names both days, as a range over the same days does', () => {
    world(); leave('Bank', 22, 24, 600, 660)
    for (const d of [23, 24]) { leave(`Dentist ${d}`, d, d, 480, 540); refuse(`Dentist ${d}`, d) }
    act(() => { notify() })
    render(<Matrix />); fireEvent.click(cell(D(22)))
    expect(has('decide-refuse'), 'the one-day window').toBe(true)
    click('decide-refuse')
    const said = el('shift-problem').textContent!
    expect([leavesOn(D(22)).length, bidsOn(D(22)).length], 'nothing decided').toEqual([1, 0])
    expect(said).toContain(REASON(23))
    expect(said, `said: ${said}`).toContain(REASON(24))
  })
})

/* (he is 149's from the 16th, and a decision on 149's day is refused in the app's generic words, which bring their own full stop) */
it('a leave stopped for two reasons, one of them on two of its days: each said once, with one full stop between them', () => {
  world(); leave('Bank', 15, 17, 600, 660); leave('Dentist', 15, 15, 480, 540); refuse('Dentist', 15)
  expect(moveMan(R, 'u149')).toMatchObject({ ok: true })
  const parts = [16, 17, 15].map(d => ({ date: D(d), iid: String(leaveInputsAt(R, D(d)).find((q: any) => q.remarks === 'Bank')!.iid), state: 'approved' as const }))
  expect(decideRequests([{ personId: R, parts, to: 'refused' }])).toEqual([{ kind: 'refused', why: `This change could not be saved. ${REASON(15)}` }])
})

describe('a range against a drag of the same days', () => {
  const both = (from: number, to: number, button: 'approve' | 'refuse') => {
    render(<Matrix />); dragOver(D(from), D(to)); click(`sel-${button}`); const drag = has('sel-note') ? el('sel-note').textContent : 'closed'; cleanup()
    render(<Matrix />); fireEvent.click(cell(D(from))); click('span-range'); click(`span-day-${D(to)}`); click(`decide-${button}`)
    return [drag, has('shift-problem') ? el('shift-problem').textContent : 'closed']
  }
  it('Approve, two refused bids each held by the leave beside it: the same words', () => {
    world(); for (const d of [23, 24]) { leave(`Bank ${d}`, d, d, 600, 660); leave(`Dentist ${d}`, d, d, 480, 540); refuse(`Dentist ${d}`, d) }
    act(() => { notify() })
    const [drag, one] = both(22, 24, 'approve')
    expect(one).toBe(drag); expect(one).toMatch(/23 Jul.*24 Jul/)
  })
  it('Refuse, three leaves of one day and one of the next: all named, the same words', () => {
    world(); leave('Early', 23, 23, 420, 480); leave('Trip', 23, 23, 510, 930); leave('Late', 23, 23, 960, 1020); refuse('Early', 23); refuse('Late', 23)
    leave('Bank', 24, 24, 600, 660); leave('Dentist', 24, 24, 480, 540); refuse('Dentist', 24)
    act(() => { notify() })
    const [drag, one] = both(22, 24, 'refuse')
    expect(one).toBe(drag); expect(one).toContain('delete the refused LL (AM) and LL (PM). Then the LL 08:30–15:30 can be refused'); expect(one).toContain(REASON(24))
    expect(one).not.toMatch(/\.\.|\. \./)
  })
})
