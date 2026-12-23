// @vitest-environment jsdom
/* A LEAVE WAR'S RECORD OF A MAN WHO HAS LEFT ITS SQUADRON (D2194; chat 564's design, 24 Dec 26). Osprey was 149's and is 150's from
   the 16th, and what he had in 149's Leave War still stands there. Kestrel, 149's admin, holds no right in 150: a line of what
   she does to it is 150's by its day, and she may not tell 150. It is told in 149, whose record it is; never in a squadron that
   has to do with neither the day nor the war, and never nowhere, as the first cut of the redesign had it. */
import { describe, expect, it } from 'vitest'
import { moveMan, on, signInAs, third, withThird } from '../test-support/msq-world'
import { elogClear, elogFlush, elogStandIn } from '../engine/editlog'
import { store } from '../engine/hooks'
import { clearCells, gradesList, openDates, setCell, setDayAward, setPersonGrade, setTypedBalance } from '../leavewar/state/store'
import { postOut, undoPostOut } from '../leavewar/sync'
import { globalUndo } from '../undo'
import { changeLinesFor } from './changelines'
import { enterSquadron } from './store'

withThird()
const OSPREY = 'osp9'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const kept = () => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl).map(r => [r.u === third.u150 ? '150' : r.u.slice(1), r.lbl, r.date]) }
/* he bids for the 22nd and is posted out on the 24th while he is 149's; it is the 17th now, and Kestrel has 149's war open */
const given = (posted = false) => {
  signInAs('kestrel'); openDates(D(13), D(30))
  signInAs('osprey'); expect(setCell(OSPREY, D(22), 'LL', { remarks: 'Trip' })).toBe(true)
  signInAs('kestrel'); enterSquadron('u149'); if (posted) expect(postOut(OSPREY, D(24), 'overseas')).toBe(true)
  signInAs('saber'); expect(moveMan(OSPREY, third.u150)).toMatchObject({ ok: true })
  on(17); signInAs('kestrel'); enterSquadron('u149'); wipe()
}

describe('what Kestrel presses', () => {
  it('his waiting bid deleted, by itself and in a cleared range', () => {
    given(); expect(setCell(OSPREY, D(22), '')).toBe(true)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · LL 22 Jul: deleted', D(22)]])
  })
  it('…in a cleared range', () => {
    given(); expect(clearCells([21, 22].map(n => ({ personId: OSPREY, date: D(n) }))).written).toBe(1)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · LL 22 Jul: deleted', D(22)]])
  })
  it('his grade: it and its Undo in the one squadron', () => {
    given(); expect(setPersonGrade(OSPREY, gradesList()[0]!.id)).toBe(true); expect(globalUndo().ok).toBe(true)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · Grade', D(17)], ['149', expect.stringMatching(/^Undo — Osprey’s grade/), D(17)]])
  })
  it('his posting out taken back', () => {
    given(true); expect(undoPostOut(OSPREY)).toBe(true)
    expect(kept()).toEqual([['149', 'Leave War · Osprey · posting out taken back · 24 Jul', D(24)]])
  })
  it('an award on a day that was 149’s: there, by its day', () => {
    given(); expect(setDayAward(OSPREY, D(14), 1, { note: 'Duty' })).toBeNull()
    expect(kept().map(r => [r[0], r[2]])).toEqual([['149', D(14)]])
  })
  it('a typed balance', () => {
    given(); expect(setTypedBalance(OSPREY, 'LVE', 5)).toBe(true)
    expect(kept().map(r => [r[0], r[2]])).toEqual([['149', D(17)]])
  })
  it('an award on a day that is 150’s: the app refuses her, and nobody hears of it', () => {
    given(); expect(setDayAward(OSPREY, D(18), 1, { note: 'Duty' })).not.toBeNull()
    expect(kept()).toEqual([])
  })
})

/* (an award on such a day cannot be pressed today; all five are handed to the writer the same way, so none comes to be told nowhere
   the day the app lets her press it) */
describe('each of the five, handed to the writer as a command on 149’s Leave War', () => {
  const hand = (change: object, more: object = {}) => changeLinesFor({ origin: 'user', type: 'made.up', scope: { module: 'lw' }, actor: { role: 'admin', personId: 'kes9' }, stamp: { lw: 'u149' }, changes: [change], ...more } as any)
  const FIVE: Array<[string, object]> = [
    ['a bid deleted', { collection: 'lw.cell', id: `${OSPREY}:${D(22)}`, before: [{ id: 'r', kind: 'request', state: 'pending', code: 'LL' }], after: [] }],
    ['a posting', { collection: 'lw.postouts', id: OSPREY, before: null, after: { to: D(23), poOutcome: 'overseas' } }],
    ['an award', { collection: 'lw.ledger', id: 'e', before: null, after: { id: 'e', personId: OSPREY, counter: 'oil', amount: 1, date: D(22) } }],
    ['a balance', { collection: 'lw.balance', id: `${OSPREY}:LL`, before: null, after: { amount: 5, day: D(17) } }],
    ['a grade', { collection: 'lw.grade', id: OSPREY, before: null, after: { hist: [{ from: D(17), id: 'g' }] } }],
  ]
  it.each(FIVE)('%s: in 149', (_what, change) => { given(); hand(change); expect(kept().map(r => r[0])).toEqual(['149']) })
  it('a bid an input of the Inputs page takes: in 149', () => { given(); hand(FIVE[0]![1], { scope: {} }); expect(kept().map(r => r[0])).toEqual(['149']) })
  it('a bid in a war that is NOT the loaded one: in that war’s squadron, which its record names', () => {
    given(); hand({ collection: 'lwx.rec', id: 'u149@r', before: { kind: 'request', pid: OSPREY, date: D(22), code: 'LL' }, after: null }, { scope: {}, stamp: undefined })
    expect(kept().map(r => r[0])).toEqual(['149'])
  })
  /* (a line about approved leave names its input, and a Quals line is no record of the war: neither is told there by this) */
  it.each<[string, object]>([
    ['his approved leave', { collection: 'inputs', id: 'x', before: { iid: 'x', type: 'LL', people: [{ p: OSPREY }], date: 'Jul 22', yr: 2026, allday: true }, after: null }],
    ['his Quals', { collection: 'people', id: OSPREY, before: { cs: 'Osprey', q: 'C' }, after: { cs: 'Osprey', q: 'B' } }],
  ])('%s, changed while 149’s war is loaded: not told in 149', (_what, change) => { given(); hand(change); expect(kept()).toEqual([]) })
})

/* (Hunter: 142's admin, with Plan of 149 and View of 150. Osprey is 142's today, and 150's from tomorrow) */
it('its own war comes before the squadron that is his today, which has nothing to do with the day or the record', () => {
  signInAs('kestrel'); openDates(D(13), D(30))
  signInAs('osprey'); expect(setCell(OSPREY, D(22), 'LL')).toBe(true)
  signInAs('saber'); expect(moveMan(OSPREY, 'u142')).toMatchObject({ ok: true })
  on(16); signInAs('saber'); expect(moveMan(OSPREY, third.u150)).toMatchObject({ ok: true })
  signInAs('hunter'); enterSquadron('u149'); wipe()
  expect(setCell(OSPREY, D(22), '')).toBe(true)
  expect(kept().map(r => r[0])).toEqual(['149'])
  expect([elogStandIn(OSPREY, third.u150, 'u149'), elogStandIn(OSPREY, third.u150)]).toEqual(['u149', 'u142'])
})
