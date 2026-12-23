/* THE BLOCK'S DELETE AND REFUSE TAKE EVERY APPROVED HALF (round 15's redesign, stage R5, row 3; his D260 "removes everything in
   the block", D1341). A day may hold a morning and an afternoon approved apart, or one beside something filed on the Inputs page:
   each approved leave is taken by its own id, a Delete counts days and a decision counts leaves (D4410), and what is not the
   war's stays. */
import { afterEach, expect, it } from 'vitest'
import { useMsqWorld, signInAs, moveMan } from '../test-support/msq-world'
import { INPUTS, holds } from '../engine/inputs'
import { stashDrop, stashPut } from '../engine/weekstash'
import { writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import { leaveInputsAt, rowDocIds } from './sync'
import type { RequestRec } from './engine'
import {
  awardsIn, awardsOnDay, clearCells, clearRecords, decidableIn, deletableIn, deletableRecords, grantOilDays, leaveRunAt,
  placeApproved, recordsAt, setBidStates, setCell,
} from './state/store'
import { blockedWords } from './ui/blockedwords'
import { pressWithWords, type TypedWords } from './ui/wordskeeper'

useMsqWorld()
const P = 'bane'                                         // Ranger, 142's
const M = '2026-07-20', T = '2026-07-21', W3 = '2026-07-22'
const week = '20/07/2026'
afterEach(() => stashDrop(week))
const at = (...dates: string[]) => dates.map(date => ({ personId: P, date }))
const W: TypedWords = { t: 'Private', till: undefined, docs: [] }
const none: TypedWords = { t: '', till: undefined, docs: [] }
const ids = (n: number) => Array.from({ length: n }, (_, i) => 'f' + i)
const bids = (d = M) => recordsAt(P, d).filter((r): r is RequestRec => r.kind === 'request')
const bidSay = (d = M) => bids(d).map(r => `${r.code} ${r.state} ${r.remarks ?? ''}`.trim()).sort()
const war = (d = M) => leaveInputsAt(P, d).filter(r => r.lw).map(r => `${r.type} ${r.remarks ?? ''}`.trim()).sort()
const filed = () => INPUTS.filter(r => holds(r, P) && String(r.iid).startsWith('own')).map(r => r.type)
type Cells = ReturnType<typeof at>
const refuse = (c: Cells, w = none) => pressWithWords({ type: 'lw.decide', cells: c, words: w, order: 'words first', putsBack: true, act: () => setBidStates(c, 'refused'), did: o => o.decided > 0 })
const del = (c: Cells, w = none, awards?: string[]) => pressWithWords({ type: awards ? 'lw.clear' : 'lw.edit', cells: c, words: w, order: 'act first', act: () => clearCells(c, awards), did: o => o.written > 0 })
const half = (d: string, code: string, remarks: string) => expect(placeApproved(at(d), code, { remarks }).approved).toBe(1)
function halves(d = M) {
  half(d, '*LL', 'Trip')
  half(d, 'OL*', 'Wedding')
  expect(war(d)).toEqual(['LL Trip', 'OL Wedding'])
}
const file = (row: Record<string, unknown>) =>
  expect(writeInputs(() => { INPUTS.push({ iid: 'own' + INPUTS.length, person: P, date: 'Jul 20', yr: 2026, remarks: '', mod: '2026-07-01', ...row } as never) })).toBe(true)
const pm = { half: 'pm', s: 721, e: 1439 }

it('D260 two approved halves, Delete: both go as one day; one Undo brings each back with its words, and Redo takes both', () => {
  signInAs('saber')
  halves()
  expect(deletableIn(at(M))).toBe(1)
  expect(del(at(M), W)).toMatchObject({ went: true, out: { written: 1, skipped: 0 } })
  expect([war(), bidSay()]).toEqual([[], []])
  globalUndo()
  expect(war()).toEqual(['LL Trip', 'OL Wedding'])
  globalRedo()
  expect(war()).toEqual([])
})
it('D1341 two approved halves, Refuse with a remark: both refused with it, counted as two leaves (D4410), one Undo', () => {
  signInAs('saber')
  halves()
  expect(decidableIn(at(M))).toBe(1)
  expect(refuse(at(M), W)).toMatchObject({ went: true, out: { decided: 2, skipped: 0, refused: 0 } })
  expect([war(), bidSay()]).toEqual([[], ['*LL refused Private', 'OL* refused Private']])
  globalUndo()
  expect([war(), bidSay()]).toEqual([['LL Trip', 'OL Wedding'], []])
})
it('D260 two approved halves, Approve: one day already approved, nothing decided', () => {
  signInAs('saber')
  halves()
  expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 0, skipped: 0, already: 1 })
})
it('D260 D1341 Delete over such a day and a bid on another: all go, and his typed remark lands on nothing', () => {
  signInAs('saber')
  halves()
  expect(setCell(P, T, 'LL', { remarks: 'Bid' })).toBe(true)
  expect(del(at(M, T), W)).toMatchObject({ went: true, out: { written: 2, skipped: 0 } })
  expect([war(), bidSay(M), bidSay(T)]).toEqual([[], [], []])
  expect(INPUTS.some(r => String(r.remarks ?? '').includes('Private'))).toBe(false)
})
it('D260 several men in one block: each day counted once a man', () => {
  signInAs('saber')
  halves()
  const two = [...at(M), { personId: 'dusk', date: M }]
  expect(placeApproved(two.slice(1), '*LL').approved).toBe(1)
  expect(placeApproved(two.slice(1), 'OL*').approved).toBe(1)
  expect([deletableIn(two), decidableIn(two)]).toEqual([2, 2])
  expect(clearCells(two)).toEqual({ written: 2, skipped: 0 })
})

const beside: Array<[string, Record<string, unknown>]> = [
  ['leave filed on the Inputs page', { type: 'LL', ...pm }],
  ['a medical', { type: 'OML', ...pm }],
  ['a course', { type: 'CSE', allday: true }],
  ['an overseas duty', { type: 'OD', allday: true }],
]
it.each(beside)('D260 an approved half beside %s: Delete takes the approved half alone and calls nothing skipped', (_what, row) => {
  signInAs('saber')
  half(M, '*LL', 'Trip')
  file(row)
  expect(deletableIn(at(M))).toBe(1)
  expect(clearCells(at(M))).toEqual({ written: 1, skipped: 0 })
  expect([war(), filed()]).toEqual([[], [row.type]])
})
it.each(beside)('D260 an approved half beside %s: Refuse takes the approved half alone', (_what, row) => {
  signInAs('saber')
  half(M, '*LL', 'Trip')
  file(row)
  expect(decidableIn(at(M))).toBe(1)
  expect(setBidStates(at(M), 'refused')).toMatchObject({ decided: 1, skipped: 0 })
  expect([war(), bidSay(), filed()]).toEqual([[], ['*LL refused Trip'], [row.type]])
})
it('D260 two approved halves and an OIL award: Delete takes the award it named too, Refuse leaves it', () => {
  signInAs('saber')
  halves()
  expect(grantOilDays(at(M), 1, { note: 'Extra shift' })).toBeFalsy()
  expect(refuse(at(M)).went).toBe(true)
  expect([war(), awardsOnDay(P, M).length]).toEqual([[], 1])
  globalUndo()
  expect(war()).toHaveLength(2)
  expect(del(at(M), none, awardsIn(at(M)).map(a => a.id))).toMatchObject({ went: true, out: { written: 1, skipped: 0 } })
  expect([war(), awardsOnDay(P, M).length]).toEqual([[], 0])
})
it('an approved half and a waiting bid: Delete takes both, Refuse answers the waiting bid alone, as before', () => {
  signInAs('saber')
  half(M, '*LL', 'Trip')
  expect(setCell(P, M, 'OL*', { remarks: 'Bid' })).toBe(true)
  expect(setBidStates(at(M), 'refused')).toMatchObject({ decided: 1, skipped: 0 })
  expect([war(), bidSay()]).toEqual([['LL Trip'], ['OL* refused Bid']])
  globalUndo()
  expect(clearCells(at(M))).toEqual({ written: 1, skipped: 0 })
  expect([war(), bidSay()]).toEqual([[], []])
})
it('a member is offered nothing new over his own approved halves', () => {
  signInAs('saber')
  halves()
  signInAs('ranger')
  expect([deletableIn(at(M)), decidableIn(at(M))]).toEqual([0, 0])
  expect(clearCells(at(M))).toEqual({ written: 0, skipped: 1 })
  expect(war()).toHaveLength(2)
})
it('D2243 a day another squadron has now: Refuse says no to both leaves (D4410); Delete still takes both halves', () => {
  signInAs('saber')
  halves()
  expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
  expect(setBidStates(at(M), 'refused')).toMatchObject({ decided: 0, skipped: 2, refused: 2 })
  expect(war()).toHaveLength(2)
  expect(clearCells(at(M))).toEqual({ written: 1, skipped: 0 })
  expect(war()).toEqual([])
})
it('a locked week: both halves stay, two leaves to a Refuse (D4410) and one day to a Delete', () => {
  signInAs('saber')
  halves()
  stashPut(week, '{"unreadable":true}')
  expect(setBidStates(at(M), 'refused')).toMatchObject({ decided: 0, skipped: 2, refused: 2 })
  expect(clearCells(at(M))).toEqual({ written: 0, skipped: 1, left: 1, why: [expect.stringContaining('is on a locked week')] })
  expect(war()).toHaveLength(2)
})
it('D1461 the whole-leave window’s Delete takes the day where another approved half stands beside it', () => {
  signInAs('saber')
  expect(placeApproved(at(M, T, W3), '*LL', { remarks: 'Trip' }).approved).toBe(3)
  half(T, 'OL*', 'Wedding')
  const run = leaveRunAt(P, M)!
  expect(run.recs).toHaveLength(3)
  expect(deletableRecords(run.recs)).toBe(3)
  expect(clearRecords(run.recs)).toMatchObject({ written: 3, skipped: 0 })
  expect([war(M), war(T), war(W3)]).toEqual([[], ['OL Wedding'], []])
})

/* ---- a leave already over 20 files, the extra ones added on the Inputs page (D4338) ---- */
function over() {
  half(M, 'LL', 'Trip')
  expect(writeInputs(() => { const r = leaveInputsAt(P, M)[0]!; delete r.docId; r.docIds = ids(25) })).toBe(true)
  expect(rowDocIds(leaveInputsAt(P, M)[0]!)).toHaveLength(25)
}
/* (what it does today. His D4338 rules what Refuse over such a leave should do, and its build is another branch's) */
it('today: Refuse from the drag window over a leave holding 25 files is refused with nothing added, no file dropped, no other day changed', () => {
  signInAs('saber')
  over()
  expect(setCell(P, T, 'LL', { remarks: 'Bid' })).toBe(true)
  for (const w of [none, W]) {
    const r = refuse(at(M, T), w)
    expect(r.went).toBe(false)
    const refusal = (r as Extract<typeof r, { why: 'refused' }>).refusal
    expect(blockedWords(refusal, { span: '20–21 Jul', several: false })).toMatch(/would have 25 files, and it can hold only 20\. .*Take a file off or add fewer\./)
    expect([rowDocIds(leaveInputsAt(P, M)[0]!).length, war(), bidSay(T)]).toEqual([25, ['LL Trip'], ['LL pending Bid']])
  }
})
it('D4338 the controls: Delete still takes such a leave, and Refuse with a bid waiting beside it never touches it', () => {
  signInAs('saber')
  half(M, '*LL', 'Trip')
  expect(writeInputs(() => { const r = leaveInputsAt(P, M)[0]!; delete r.docId; r.docIds = ids(25) })).toBe(true)
  expect(setCell(P, M, 'OL*')).toBe(true)
  expect(refuse(at(M)).went).toBe(true)
  expect(rowDocIds(leaveInputsAt(P, M)[0]!)).toHaveLength(25)
  expect(del(at(M)).went).toBe(true)
  expect(war()).toEqual([])
})
it('D4410 a refused afternoon beside a morning filed on the Inputs page: Approve takes it, so it is offered; a day of filed leave alone offers nothing', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL*', { remarks: 'Trip' })).toBe(true)
  expect(setBidStates(at(M), 'refused').decided).toBe(1)
  file({ type: 'OL', half: 'am', allday: false, s: 0, e: 720 })
  file({ type: 'OL', date: 'Jul 21', allday: true, s: 0, e: 1439 })
  expect([decidableIn(at(M)), decidableIn(at(T))]).toEqual([1, 0])
  expect(setBidStates(at(M), 'approved')).toMatchObject({ decided: 1, skipped: 0 })
  expect(war()).toEqual(['LL Trip'])
})
