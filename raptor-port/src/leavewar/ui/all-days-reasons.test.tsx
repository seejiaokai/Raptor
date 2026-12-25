// @vitest-environment jsdom
/* WHAT THE ONE-DAY WINDOW SAYS OF A DECISION STOPPED ON SEVERAL DAYS (D4510, D335): every day that stopped it, with its reason, whether the
   leave is decided whole ("All 3 days") or a range is picked, in the drag window's own words. Told of the first day alone, he put that right,
   pressed again, and only then heard of the next (a blind read, 25 Dec 26). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify, writeInputs } from '../../state/store'
import { changeAbsenceById, decideRequests, openDates, placeApproved, recordsAt, setBidStates, setCell } from '../state/store'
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

/* A STOP SAYS WHY, IN THE WORDS THE APP HAS FOR IT (the walk of 25 Dec 26, W1-1 step 6 and W6b-3) */
describe('a refused bid sent back to waiting beside the leave that holds its time', () => {
  const TAKEN = 'Fri 24 Jul is now taken at that time — clear it first'
  const stands = () => expect(bidsOn(D(24)).map(r => [(r as any).state, (r as any).remarks])).toEqual([['refused', 'Dentist']])
  it('the day’s list says what Approvals says, never "Couldn’t change that"; the bid stands', () => {
    world(); leave('Dentist', 24, 24, 480, 540); leave('Bank', 24, 24, 600, 660); refuse('Dentist', 24)
    act(() => { notify() })
    render(<Matrix />); fireEvent.click(cell(D(24)))
    const bid = bidsOn(D(24))[0] as any
    click(`dl-refuse-${bid.id}`)
    expect(el('daylist-msg').textContent).toBe(TAKEN)
    stands()
    expect(decideRequests([{ personId: R, parts: [{ date: D(24), recId: bid.id, code: bid.code, state: 'refused' }], to: 'pending' }])).toEqual([{ kind: 'refused', why: TAKEN }])
  })
  it('the one-day window over the whole refused leave says the same day and reason, and nothing of it changes', () => {
    world(); leave('Bank', 24, 24, 600, 660); leave('Dentist', 23, 24, 480, 540)
    expect(setBidStates([23, 24].map(d => ({ personId: R, date: D(d) })), 'refused')).toMatchObject({ decided: 2, refused: 1 })
    act(() => { notify() })
    render(<Matrix />); fireEvent.click(cell(D(23)))
    click('decide-refuse')
    expect(el('shift-problem').textContent).toBe(`Nothing was decided. ${TAKEN}.`)
    expect((bidsOn(D(23))[0] as any).state).toBe('refused')
    stands()
  })
  it('the drag window never sends it back: Refuse is Bank’s, and names the refused bid in its way', () => {
    world(); leave('Dentist', 24, 24, 480, 540); leave('Bank', 24, 24, 600, 660); refuse('Dentist', 24)
    act(() => { notify() })
    render(<Matrix />); dragOver(D(24), D(24)); click('sel-refuse')
    expect(el('sel-note').textContent).toBe(`1 not changed: ${REASON(24)}.`)
    stands()
  })
})

describe('Refuse over a bid that stays as it was: never that there is no bid', () => {
  const bid = (d: number, code = 'LL') => expect(setCell(R, D(d), code)).toBe(true)
  const dragRefuse = (from: number, to: number) => {
    act(() => { notify() }); render(<Matrix />); dragOver(D(from), D(to)); click('sel-refuse')
    const said = has('sel-note') ? el('sel-note').textContent! : 'closed'
    cleanup(); return said
  }
  const state = (d: number) => (bidsOn(D(d))[0] as any).state
  it('a waiting bid on a day now 149’s: the reason the refusal had, in the drag window’s shape', () => {
    world(); bid(17); expect(moveMan(R, 'u149')).toMatchObject({ ok: true })
    expect(dragRefuse(17, 17)).toBe('1 not changed: This change could not be saved.')
    expect(state(17)).toBe('pending')
  })
  it('…beside one that goes and two empty days: each counted for what it is', () => {
    world(); bid(14); bid(17); expect(moveMan(R, 'u149')).toMatchObject({ ok: true })
    expect(dragRefuse(14, 17)).toBe('1 decided. 1 not changed: This change could not be saved. 2 skipped (no bid, or filed on the Inputs page).')
    expect([state(14), state(17)]).toEqual(['refused', 'pending'])
  })
  it('a bid already refused, alone and beside one that is refused now: said as Approvals says it, over a picked range too', () => {
    world(); bid(22); bid(23, 'OL')
    expect(setBidStates([{ personId: R, date: D(23) }], 'refused').decided).toBe(1)
    expect(dragRefuse(23, 23)).toBe('1 not changed: Already refused by Saber.')
    render(<Matrix />); fireEvent.click(cell(D(23))); click('span-range'); click(`span-day-${D(24)}`); click('decide-refuse')
    expect(el('shift-problem').textContent).toBe('Already refused by Saber'); cleanup()
    expect(dragRefuse(22, 23)).toBe('1 decided. 1 not changed: Already refused by Saber.')
  })
  it('days that hold no bid at all still say so', () => {
    world(); bid(22)
    expect(dragRefuse(22, 23)).toBe('1 decided. 1 skipped (no bid, or filed on the Inputs page).')
  })
})
