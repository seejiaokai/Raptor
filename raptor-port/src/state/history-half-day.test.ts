// @vitest-environment jsdom
/* A HALF-DAY LEAVE'S LINES SAY WHICH HALF (his D4419): "LL (AM) 20 Jul", "LL (PM) 20 Jul", approved leave and leave filed on the
   Inputs page alike, even when it is the day's only leave; a whole day stays "LL 20 Jul". A morning's change and an afternoon's
   are two lines, never one. A leave of set hours is never given a half it does not have: every line about it gives its hours, so
   two on one morning can be told apart (his D4434). */
import { afterEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { stashDrop } from '../engine/weekstash'
import { changeAbsenceById, clearCells, clearRecordById, movableRecords, moveRecords, placeApproved, recordsAt, setBidStates, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()
const P = 'bane', HUNTER = 'prowler'                           // Ranger and Hunter, 142's
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
/* the lines since the last wipe: words, old, new, days (13 to 31 Jul) */
const said = (rv = false) => {
  elogFlush()
  return ELOG.rows.filter(r => !!r.rv === rv).map(r => [r.lbl, r.from, r.to, Array.from({ length: 19 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
    .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
}
const place = (n: number, code: string, remarks = 'Trip') => expect(placeApproved(at(n), code, { remarks }).approved).toBe(1)
const own = (): any => INPUTS.find(x => holds(x, P) && x.iid === 'own') ?? leaveInputsAt(P, D(20))[0]
const file = (more: object) => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', people: [{ p: P }], date: 'Jul 20', yr: 2026, type: 'LL', remarks: 'Trip', ...more } as any) })).toBe(true)
}
const AM = { allday: false, half: 'am', s: 0, e: 720 }, PM = { allday: false, half: 'pm', s: 721, e: 1439 }
const save = (more: object, men = [P]) => { const r = own(); wipe(); expect(commitInput(r, { ...draftOf(r), ...more } as any, men)).toBe(true) }
afterEach(() => { stashDrop('20/07/2026') })

describe('leave filed on the Inputs page', () => {
  it.each([[AM, 'AM'], [PM, 'PM']])('filed, and taken away: %o', (half, word) => {
    file(half)
    expect(said().map(r => r[0])).toEqual([expect.stringMatching(new RegExp(`^Ranger · LL \\(${word}\\) added · 20 Jul`))])
    wipe()
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(own()), 1) })).toBe(true)
    expect(said()).toEqual([[`Ranger · LL (${word}) deleted · 20 Jul`, '', '', [20]]])
    expect(globalUndo().ok).toBe(true)
    expect(said(true), 'its Undo names the leave by its half too').toEqual([[`Undo — Ranger’s LL (${word})`, '', '', [20]]])
  })
  it('a whole day says no half', () => {
    file({ allday: true })
    expect(said()[0]![0]).toMatch(/^Ranger · LL added · 20 Jul/)
    save({ remarks: 'Private' })
    expect(said()).toEqual([['Ranger · LL 20 Jul · remarks', 'Trip', 'Private', [20]]])
  })
  it('its remark, its day and whose it is', () => {
    file(AM)
    save({ remarks: 'Private' })
    expect(said()).toEqual([['Ranger · LL (AM) 20 Jul · remarks', 'Trip', 'Private', [20]]])
    save({ start: D(21), end: D(21) })
    expect(said()).toEqual([['Ranger · LL (AM) · dates', '20 Jul', '21 Jul', [20, 21]]])
    save({}, [HUNTER])
    expect(said().map(r => r.slice(0, 3))).toEqual([['LL (AM) 21 Jul · whose', 'Ranger', 'Hunter']])
  })
  it('a man put in and a man taken out', () => {
    file(PM)
    save({}, [P, HUNTER])
    expect(said().map(r => r[0])).toEqual(['Hunter · LL (PM) 20 Jul · added'])
    save({}, [HUNTER])
    expect(said().map(r => r[0])).toEqual(['Ranger · LL (PM) 20 Jul · taken out'])
  })
  it('a morning made an afternoon, then a whole day: AM and PM, never "morning", never its clock', () => {
    file(AM)
    save({ half: 'pm', sTime: '12:01', eTime: '23:59' })
    expect(said().map(r => r.slice(0, 3))).toEqual([['Ranger · LL (PM) 20 Jul · times', 'AM', 'PM']])
    save({ allday: true, half: '' })
    expect(said().map(r => r.slice(0, 3))).toEqual([['Ranger · LL 20 Jul · times', 'PM', 'all day']])
  })
  it('its kind changed', () => {
    file(AM)
    save({ type: 'OL' })
    expect(said().find(r => / · type$/.test(String(r[0])))!.slice(0, 3)).toEqual(['Ranger · 20 Jul · type', 'LL (AM)', 'OL (AM)'])
  })
  it('set hours are neither half: every line gives the hours, and no half (D4434)', () => {
    file({ allday: false, s: 540, e: 660 })
    expect(said()[0]![0]).toMatch(/^Ranger · LL \(09:00–11:00\) added · 20 Jul/)
    save({ sTime: '10:00', eTime: '12:00' })
    expect(said().map(r => r.slice(0, 3))).toEqual([['Ranger · LL (10:00–12:00) 20 Jul · times', '09:00–11:00', '10:00–12:00']])
    save({ remarks: 'Private' })
    expect(said().map(r => r[0])).toEqual(['Ranger · LL (10:00–12:00) 20 Jul · remarks'])
    expect(globalUndo().ok).toBe(true)
    expect(said(true).map(r => r[0]), 'its Undo too').toEqual([expect.stringMatching(/^Undo — .*LL \(10:00–12:00\)/)])
    save({ type: 'OL' })
    expect(said().find(r => / · type$/.test(String(r[0])))!.slice(0, 3)).toEqual(['Ranger · 20 Jul · type', 'LL (10:00–12:00)', 'OL (10:00–12:00)'])
    save({ type: 'LL' })
    save({ half: 'am', sTime: '00:00', eTime: '12:00' })
    expect(said().map(r => r.slice(0, 3))).toEqual([['Ranger · LL (AM) 20 Jul · times', '10:00–12:00', 'AM']])
  })
  it('only leave: a morning’s sick leave is named as it was', () => {
    file({ type: 'OML', ...AM })
    save({ remarks: 'Private' })
    expect(said().map(r => r[0])).toEqual(['Ranger · OML 20 Jul · remarks'])
  })
})

describe('leave on the Leave War', () => {
  it.each([['*LL', 'LL (AM)'], ['LL*', 'LL (PM)'], ['LL', 'LL']])('%s approved, moved, sent back, approved again, deleted', (code, word) => {
    signInAs('saber')
    expect(setCell(P, D(20), code)).toBe(true)
    wipe()
    expect(setBidStates(at(20), 'approved').decided).toBe(1)
    expect(said().map(r => r[0])).toEqual([`Ranger · ${word} approved on the Leave War · 20 Jul`])
    wipe()
    expect(moveRecords(movableRecords(at(20)), 1)).toBe('moved')
    expect(said().map(r => r[0])).toEqual([`Ranger · ${word} moved on the Leave War · 20 Jul → 21 Jul`])
    wipe()
    expect(setBidStates(at(21), 'pending').decided).toBe(1)
    expect(said().map(r => r[0])).toEqual([`Ranger · ${word} approval taken back — back to a bid · 21 Jul`])
    expect(setBidStates(at(21), 'approved').decided).toBe(1)
    wipe()
    expect(clearCells(at(21)).written).toBe(1)
    expect(said().map(r => r[0])).toEqual([`Ranger · ${word} approved leave deleted on the Leave War · 21 Jul`])
  })
  it('a morning on one day and an afternoon on the next, approved in one press: a line each', () => {
    signInAs('saber')
    expect(setCell(P, D(20), '*LL')).toBe(true); expect(setCell(P, D(21), 'LL*')).toBe(true)
    wipe()
    expect(setBidStates(at(20, 21), 'approved').decided).toBe(2)
    expect(said().map(r => [r[0], r[3]])).toEqual([
      ['Ranger · LL (AM) approved on the Leave War · 20 Jul', [20]], ['Ranger · LL (PM) approved on the Leave War · 21 Jul', [21]]])
    /* …and each opens its own leave */
    for (const r of ELOG.rows) expect(leaveInputsAt(P, String(r.date)).map(x => String(x.iid))).toEqual([r.iid])
  })
  it('the afternoon of a whole day sent back: the line is about the afternoon', () => {
    signInAs('saber')
    place(20, '*LL'); wipe()
    expect(setCell(P, D(20), 'LL*')).toBe(true)
    expect(setBidStates(at(20), 'approved').decided).toBe(1)
    expect(said().map(r => r[0])).toContain('Ranger · LL (PM) approved on the Leave War · 20 Jul')
  })
  it('a leave of set hours sent back is given its hours, and no half (D4434)', () => {
    signInAs('saber')
    place(20, '*LL')
    expect(writeInputs(() => { const r = leaveInputsAt(P, D(20))[0] as any; delete r.half; r.s = 480; r.e = 540 })).toBe(true)
    wipe()
    expect(setBidStates(at(20), 'pending').decided).toBe(1)
    expect(said().map(r => r[0]).filter(t => /approval taken back/.test(String(t)))).toEqual(['Ranger · LL (08:00–09:00) approval taken back — back to a bid · 20 Jul'])
  })
})

/* his D4434's own case: Ranger, 0800 to 0900 and 1000 to 1100 on 20 Jul */
describe('two leaves of set hours on one morning (D4434)', () => {
  const two = () => {
    signInAs('saber')
    place(20, '*LL')
    place(20, 'LL*')
    expect(writeInputs(() => { for (const r of leaveInputsAt(P, D(20)) as any[]) { const am = r.half === 'am'; delete r.half; r.s = am ? 480 : 600; r.e = am ? 540 : 660 } })).toBe(true)
    wipe()
  }
  it('both remarks changed in one save: a line each, by its hours', () => {
    two()
    expect(writeInputs(() => { for (const x of leaveInputsAt(P, D(20))) (x as any).remarks = 'Private' })).toBe(true)
    expect(said()).toEqual([['Ranger · LL (08:00–09:00) 20 Jul · remarks', 'Trip', 'Private', [20]], ['Ranger · LL (10:00–11:00) 20 Jul · remarks', 'Trip', 'Private', [20]]])
  })
  /* (of one half, one goes back at a time: his D4510, until a bid keeps its hours) */
  it('both moved in one press, then sent back one after the other: a line each, by its hours', () => {
    two()
    expect(moveRecords(movableRecords(at(20)), 1)).toBe('moved')
    expect(said().map(r => r[0])).toEqual(['Ranger · LL (08:00–09:00) moved on the Leave War · 20 Jul → 21 Jul', 'Ranger · LL (10:00–11:00) moved on the Leave War · 20 Jul → 21 Jul'])
    wipe()
    expect(setBidStates(at(21), 'pending')).toMatchObject({ decided: 1 })
    expect(clearRecordById(P, D(21), recordsAt(P, D(21)).find(r => r.kind === 'request')!.id)).toBe(true)
    expect(setBidStates(at(21), 'pending')).toMatchObject({ decided: 1 })
    expect(said().map(r => r[0]).filter(t => /approval taken back/.test(String(t)))).toEqual(['Ranger · LL (08:00–09:00) approval taken back — back to a bid · 21 Jul', 'Ranger · LL (10:00–11:00) approval taken back — back to a bid · 21 Jul'])
  })
})

/* (found by a blind read of 23 Dec 26: the two would have been one line, of a half only one of them is) */
describe('a morning and an afternoon changed the same way', () => {
  it('on two days, one save: a line each, by its half, and its own day', () => {
    signInAs('saber')
    place(20, '*LL'); place(21, 'LL*'); wipe()
    expect(writeInputs(() => { for (const n of [20, 21]) (leaveInputsAt(P, D(n))[0] as any).remarks = 'Private' })).toBe(true)
    const want = [['Ranger · LL (AM) 20 Jul · remarks', 'Trip', 'Private', [20]], ['Ranger · LL (PM) 21 Jul · remarks', 'Trip', 'Private', [21]]]
    expect(said()).toEqual(want)
    expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true)
    expect(said(), 'after Undo and Redo').toEqual(want)
  })
  it('two bids of one day: the same', () => {
    signInAs('saber')
    expect(setCell(P, D(20), '*LL', { remarks: 'Trip' })).toBe(true); expect(setCell(P, D(21), 'LL*', { remarks: 'Trip' })).toBe(true); wipe()
    for (const n of [20, 21]) expect(recordsAt(P, D(n)).filter(r => r.kind === 'request')).toHaveLength(1)
    expect(setBidStates(at(20, 21), 'refused').decided).toBe(2)
    expect(said().map(r => r[0])).toEqual(['Leave War · Ranger · LL (AM) 20 Jul: refused', 'Leave War · Ranger · LL (PM) 21 Jul: refused'])
  })
  it('one half alone re-worded, the other beside it: its own half', () => {
    signInAs('saber')
    place(20, '*LL'); place(20, 'LL*', 'Dentist'); wipe()
    const pm = leaveInputsAt(P, D(20)).find(r => r.half === 'pm')!
    expect(setLeaveRemarks(pm as any, 'Private')).toBe(true)
    expect(said()).toEqual([['Ranger · LL (PM) 20 Jul · remarks', 'Dentist', 'Private', [20]]])
    expect(changeAbsenceById(P, D(20), String(pm.iid), 'refused')).toBeNull()
    expect(said().map(r => r[0])).toContain('Ranger · LL (PM) approval taken back — refused · 20 Jul')
  })
})
