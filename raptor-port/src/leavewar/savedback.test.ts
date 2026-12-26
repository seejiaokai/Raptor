/* WAS IT REALLY SAVED? (round 15's redesign, stage R2; D4240, D4276, D4279, D4338). A bid's days end where the man changes
   squadron; a home that will not take his words stops the whole press and says its own reason; "saved" is read back from the
   entries, never counted. By the store and the keeper: the window's own cases are in ui/dragwords-keeper.test.tsx. */
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs, moveMan, on } from '../test-support/msq-world'
import { linesOfWar } from './approvals'
import { leaveInputsAt, rowDocIds } from './sync'
import { commitInputEdit, draftOf } from '../ui/inputedit'
import type { RequestRec } from './engine'
import {
  clearCells, createWar, leaveRunAt, placeApproved, rawState, recordsAt, setBidStates, setCell, setCellRange, setCells, setRequestWords,
} from './state/store'
import { blockedWords } from './ui/blockedwords'
import { runEnd } from './ui/reqdraft'
import { pressWithWords, saveWordsAlone, wordsHaveHome, type Pressed, type TypedWords, type WordsAlone } from './ui/wordskeeper'

useMsqWorld()
const P = 'bane'                                         // Ranger, 142's
const D = ['2026-07-15', '2026-07-16', '2026-07-17']
const at = (...dates: string[]) => dates.map(date => ({ personId: P, date }))
const cells = at(...D)
const W: TypedWords = { t: 'Private', till: undefined, docs: [] }
const file: TypedWords = { t: '', till: undefined, docs: ['late'] }
const none: TypedWords = { t: '', till: undefined, docs: [] }
const ids = (n: number, k = 'f') => Array.from({ length: n }, (_, i) => k + i)
const bids = (d: string) => recordsAt(P, d).filter((r): r is RequestRec => r.kind === 'request')
const bid = (d: string) => bids(d)[0]!
const rem = (days = D) => days.map(d => bids(d).map(r => `${r.state}:${r.remarks}`).join(','))
const waiting = Array<string>(3).fill('pending:Trip')
function why(r: Pressed<unknown> | WordsAlone, more: Partial<Parameters<typeof blockedWords>[1]> = {}): string {
  const refusal = 'kept' in r ? (r.kept === 'refused' ? r.refusal : null) : !r.went && r.why === 'refused' ? r.refusal : null
  expect(refusal, 'refused').not.toBeNull()
  return blockedWords(refusal!, { span: '15–17 Jul', several: false, ...more })
}
/** LL over the three days, then he is 149's from the 16th */
function moved(oneRange = false) {
  signInAs('saber')
  if (oneRange) expect(setCellRange(P, D[0]!, D[2]!, 'LL', { remarks: 'Trip' }).written).toBe(3)
  else for (const d of D) expect(setCell(P, d, 'LL', { remarks: 'Trip' })).toBe(true)
  expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
}
type Cells = typeof cells
const words = (w: TypedWords) => ({ ...(w.t ? { remarks: w.t } : {}), docIds: [...w.docs] })
const decide = (to: 'refused' | 'approved') => (c: Cells, w: TypedWords) =>
  pressWithWords({ type: 'lw.decide', cells: c, words: w, order: 'words first', act: () => setBidStates(c, to), did: o => o.decided > 0 })
const refuse = decide('refused'), approve = decide('approved')
const place = (c: Cells, code: string, w: TypedWords) =>
  pressWithWords({ type: 'lw.edit', cells: c, words: w, order: 'act first', places: code, act: () => setCells(c, code, words(w)), did: o => o.written > 0 })
const autoApprove = (c: Cells, code: string, w: TypedWords) =>
  pressWithWords({ type: 'lw.placeApproved', cells: c, words: w, order: 'act first', places: code,
    act: () => placeApproved(c, code, words(w)), did: o => o.placed > 0 || o.approved > 0 })

/* ---- the day he changes squadron ends a bid's run ---- */

it('D4279 the one-day window on his home day: saved there, its "till" ends there, the days after keep their own words', () => {
  moved()
  expect(runEnd(P, D[0]!, bid(D[0]!))).toBe(D[0])
  expect(setRequestWords(P, D[0]!, bid(D[0]!).id, { remarks: 'Private' })).toBe(true)
  expect(rem()).toEqual(['pending:Private', 'pending:Trip', 'pending:Trip'])
})
it('D4279 the one-day window on a day another squadron has now: refused, no day changed', () => {
  moved()
  expect(setRequestWords(P, D[1]!, bid(D[1]!).id, { remarks: 'Private' })).toBe(false)
  expect(rem()).toEqual(waiting)
})
it('D4279 one bid placed over the three days in one go: his home day dragged alone saves', () => {
  moved(true)
  expect(saveWordsAlone(at(D[0]!), W).kept).toBe('saved')
  expect(rem()).toEqual(['pending:Private', 'pending:Trip', 'pending:Trip'])
})
it('D4279 all three dragged: nothing changed on any day, and the note says whose he is, from when and what to drag', () => {
  moved()
  const said = why(saveWordsAlone(cells, W), { remark: 'remark', again: 'x' })
  expect(rem()).toEqual(waiting)
  expect(said).toContain('Ranger is 149’s from Thu 16 Jul')
  /* what to do is said at a close too, before the way out */
  expect(said).toMatch(/Drag only the days in 142\. Tap ✕ again to close without saving it\.$/)
  /* it speaks of what he typed, never of a leave going back */
  expect(said).not.toMatch(/go back|days before/)
})
it('D4279 every dragged day is another squadron’s: refused, with no days to drag instead', () => {
  moved()
  const said = why(saveWordsAlone(cells.slice(1), W), { remark: 'remark', again: 'x' })
  expect(said).toContain('149')
  expect(said).not.toContain('Drag only')
  expect(rem()).toEqual(waiting)
})
it('D4279 his days here come AFTER the days that are another squadron’s: the same words hold', () => {
  moved()
  on(16)
  expect(moveMan(P, 'u142')).toMatchObject({ ok: true })          // 142's again from the 17th
  const said = why(saveWordsAlone(cells.slice(1), W))
  expect(said).toContain('149')
  expect(said).toMatch(/Drag only the days in 142\./)
  expect(rem()).toEqual(waiting)
})
it('D4279 Refuse and Approve with a remark across the move change nothing; with none his home day is decided', () => {
  moved()
  for (const press of [refuse, approve]) {
    expect(why(press(cells, W))).toContain('149')
    expect(rem()).toEqual(waiting)
  }
  expect(setBidStates(cells, 'approved').decided).toBe(1)
  expect(leaveInputsAt(P, D[0]!)).toHaveLength(1)
})
it('D4279 a leave placed with a remark across the move changes nothing, Auto-approve on or off', () => {
  moved()
  for (const press of [autoApprove(cells, 'LL', W), autoApprove(cells, 'OL', W), place(cells, 'OL', W)]) {
    expect(why(press)).toContain('149')
    expect([rem(), D.map(d => bid(d).code)]).toEqual([waiting, ['LL', 'LL', 'LL']])
  }
})
it('Delete with a remark typed still takes every bid across the move', () => {
  moved()
  const r = pressWithWords({ type: 'lw.edit', cells, words: W, order: 'act first', act: () => clearCells(cells), did: o => o.written > 0 })
  expect(r.went).toBe(true)
  expect(D.map(d => bids(d).length)).toEqual([0, 0, 0])
})
it('D3613 a way out that cannot wait counts his words as lost where a dragged day is another squadron’s', () => {
  moved()
  expect(wordsHaveHome(cells)).toBe(false)
  expect(wordsHaveHome(at(D[0]!))).toBe(true)
})
it('Approvals and the whole-leave window end the bid at the move, as the writer does', () => {
  moved(true)
  const mine = rawState().wars.flatMap(linesOfWar).filter(l => l.personId === P && l.from >= D[0]! && l.to <= D[2]!)
  expect(mine.map(l => [l.from, l.to]).sort()).toEqual([[D[0], D[0]], [D[1], D[2]]])
  expect(leaveRunAt(P, D[0]!)).toBeNull()
  expect(leaveRunAt(P, D[1]!)).toMatchObject({ from: D[1], to: D[2] })
})

/* ---- 20 files: none dropped or pushed out in silence (D4338) ---- */

const M = '2026-07-20', T = '2026-07-21'
const files = (d: string) => bids(d).map(r => r.docIds?.length ?? 0)
const leave = (d: string) => leaveInputsAt(P, d)[0]!
const full = /would have 2\d files, and it can hold only 20/

it('D4338 the window’s close over a full bid or a full leave: refused, and the files are the reason', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(20) })).toBe(true)
  expect(why(saveWordsAlone(at(M), file))).toMatch(full)
  expect(files(M)).toEqual([20])
  expect(placeApproved(at(T), 'OL', { docIds: ids(20) }).approved).toBe(1)
  expect(why(saveWordsAlone(at(T), file), { remark: 'changes', again: 'x' })).toMatch(/Take a file off or add fewer\. Tap ✕ again/)
  expect(rowDocIds(leave(T))).toHaveLength(20)
  /* the control: a file it already holds is no new file, and a remark alone still saves */
  expect(saveWordsAlone(at(M), { ...file, docs: ['f3'] }).kept).toBe('unchanged')
  expect(saveWordsAlone(at(M), W).kept).toBe('saved')
})
it('D4338 the 20th file still goes on', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(19) })).toBe(true)
  expect(saveWordsAlone(at(M), file).kept).toBe('saved')
  expect(files(M)).toEqual([20])
})
it('D4338 Refuse over a full approved leave with one more file: the leave stands and the bid beside it waits', () => {
  signInAs('saber')
  expect(placeApproved(at(M), 'LL', { docIds: ids(20) }).approved).toBe(1)
  expect(setCell(P, T, 'LL', { remarks: 'Trip' })).toBe(true)
  expect(why(refuse(at(M, T), file))).toMatch(full)
  expect([rowDocIds(leave(M)).length, bid(T).state, bid(T).docIds]).toEqual([20, 'pending', undefined])
})
it('D4338 Auto-approve over a full bid already there, one more file: not approved without it', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(20) })).toBe(true)
  expect(why(autoApprove(at(M), 'LL', file))).toMatch(full)
  expect([files(M), bid(M).state, leaveInputsAt(P, M).length]).toEqual([[20], 'pending', 0])
})
it('D4338 D4240 Auto-approve beside a full leave he did not pick: that leave gets nothing', () => {
  signInAs('saber')
  const old = { remarks: 'Trip', docIds: ids(20) }
  expect(placeApproved(at(M), 'LL', old).approved).toBe(1)
  expect(setCell(P, T, 'LL', old)).toBe(true)
  expect(why(autoApprove(at(T), 'LL', file))).toMatch(full)
  expect([rowDocIds(leave(M)).length, leaveInputsAt(P, T).length, files(T)]).toEqual([20, 0, [20]])
})
const halves = (d = M) => {
  expect(setCell(P, d, '*LL', { docIds: ids(11, 'a') })).toBe(true)
  expect(setCell(P, d, 'OL*', { docIds: ids(10, 'b') })).toBe(true)
}
const all21 = [...ids(11, 'a'), ...ids(10, 'b')].sort()
const kept = (d = M) => [...bids(d).flatMap(r => r.docIds ?? []), ...leaveInputsAt(P, d).flatMap(r => rowDocIds(r))].sort()
/* D4303: this once expected each of these refused, so the two bids stood. D4338: "One new leave that replaces two half-day
   bids keeps all their files, past 20 too." */
it.each<[string, () => boolean]>([
  ['dragged', () => place(at(M), 'LL', none).went],
  ['dragged with a remark', () => place(at(M), 'LL', W).went],
  ['dragged, Auto-approve on', () => autoApprove(at(M), 'LL', none).went],
  ['dragged over several men', () => place([...at(M), { personId: 'dusk', date: M }], 'LL', none).went],
  ['dragged with a file the bids already hold', () => place(at(M), 'LL', { ...file, docs: ['a3'] }).went],
  ['by the tapped day', () => setCell(P, M, 'LL')],
  ['by the tapped day over a range', () => setCellRange(P, M, T, 'LL').written === 2],
  ['by the tapped day, Auto-approve on', () => placeApproved(at(M), 'LL').approved === 1],
])('D4338 two half bids with 11 and 10 files replaced by one whole day, %s: the leave keeps all 21', (_how, press) => {
  signInAs('saber')
  halves()
  expect(press()).toBe(true)
  expect(kept()).toEqual(all21)
  expect(bids(M).length + leaveInputsAt(P, M).length).toBe(1)
})
it.each<[string, (docs: string[]) => void]>([
  ['dragged', docs => { expect(why(place(at(M), 'LL', { ...file, docs }))).toMatch(full) }],
  ['dragged, Auto-approve on', docs => { expect(why(autoApprove(at(M), 'LL', { ...file, docs }))).toMatch(full) }],
  ['by the tapped day', docs => { expect(setCell(P, M, 'LL', { docIds: docs })).toBe(false) }],
  ['by the tapped day over a range', docs => { expect(setCellRange(P, M, M, 'LL', { docIds: docs }).written).toBe(0) }],
  ['by the tapped day, Auto-approve on', docs => { expect(placeApproved(at(M), 'LL', { docIds: docs })).toMatchObject({ written: 0, changed: 0, approved: 0 }) }],
])('D4338 a new file with such a leave, %s: refused, and both bids keep theirs', (_how, press) => {
  signInAs('saber')
  halves()
  press(['late'])
  expect([files(M), kept()]).toEqual([[11, 10], all21])
  expect(leaveInputsAt(P, M)).toEqual([])
})
it('D4338 Auto-approve from the tapped day over a full bid already there, one more file: not approved without it', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(20) })).toBe(true)
  expect(placeApproved(at(M), 'LL', { docIds: ['late'] })).toMatchObject({ written: 0, changed: 0, approved: 0 })
  expect([files(M), bid(M).state, leaveInputsAt(P, M).length]).toEqual([[20], 'pending', 0])
})
it('D4338 the note says how many it would have, how many it can hold, and what to do', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(20) })).toBe(true)
  expect(why(refuse(at(M), file))).toBe('Blocked: Ranger’s leave on 20 Jul would have 21 files, and it can hold only 20. Nothing was saved. Take a file off or add fewer.')
})
it('D4338 one half replaced leaves the other half’s files where they are', () => {
  signInAs('saber')
  halves()
  expect(place(at(M), '*OL', none).went).toBe(true)
  expect(files(M).sort((x, y) => x - y)).toEqual([10, 11])
})
it('D4338 a bid of 21 files: its words change and files come off, but no new one goes on', () => {
  signInAs('saber')
  halves()
  expect(setCell(P, M, 'LL')).toBe(true)
  const change = (patch: Parameters<typeof setRequestWords>[3]) => setRequestWords(P, M, bid(M).id, patch)
  expect(change({ remarks: 'Trip' })).toBe(true)
  expect(saveWordsAlone(at(M), W).kept).toBe('saved')
  expect(kept()).toEqual(all21)
  expect(change({ remarks: 'Late', docIds: [...bid(M).docIds!, 'late'] })).toBe(false)
  expect([kept(), bid(M).remarks]).toEqual([all21, 'Private'])
  expect(why(saveWordsAlone(at(M), file))).toMatch(full)
  expect(change({ docIds: bid(M).docIds!.slice(1) })).toBe(true)
  expect(files(M)).toEqual([20])
  /* one off and one on in the same save: still 20 */
  expect(change({ docIds: [...bid(M).docIds!.slice(1), 'late'] })).toBe(true)
  expect(files(M)).toEqual([20])
})
it('D4338 a new bid with 21 files of its own is not placed', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(21) })).toBe(false)
  expect(why(place(at(M), 'LL', { ...file, docs: ids(21) }))).toMatch(full)
  expect(bids(M)).toEqual([])
})
it('D4097 a refused bid’s files are not carried, so they never stop the leave that replaces it', () => {
  signInAs('saber')
  expect(setCell(P, M, 'LL', { docIds: ids(20) })).toBe(true)
  expect(setBidStates(at(M), 'refused').decided).toBe(1)
  expect(place(at(M), 'OL', file).went).toBe(true)
  expect(bids(M).map(r => [r.code, r.docIds])).toEqual([['OL', ['late']]])
})

/* ---- a date typed in the remark (D948, D953): a leave prints its own, and keeps the other words ---- */

const J = ['2026-07-20', '2026-07-21']
const leaveWords = (d: string) => leaveInputsAt(P, d).map(r => r.remarks)
const dated = (t: string): TypedWords => ({ t, till: undefined, docs: [] })
it.each([
  ['Bangkok till 21 Jul', 'Bangkok'],                    // the leave's own last day
  ['Bangkok till 22 Jul, back Mon', 'Bangkok, back Mon'],// another day, words after it
  ['till 21 Jul', ''],                                   // nothing but the date
  ['  Bangkok  ', 'Bangkok'],
])('D953 "%s" typed over an approved leave: saved by the close and by Refuse; placed with Auto-approve on', (typed, left) => {
  signInAs('saber')
  const w = dated(typed)
  expect(autoApprove(at(...J), 'LL', w)).toMatchObject({ went: true, words: 'unchanged' })
  expect(leaveWords(J[0]!)).toEqual([left])
  expect(saveWordsAlone(at(...J), dated('Trip'))).toEqual({ kept: 'saved' })
  expect(saveWordsAlone(at(...J), w)).toEqual({ kept: 'saved' })
  expect(leaveWords(J[0]!)).toEqual([left])
  expect(saveWordsAlone(at(...J), w), 'the same again writes nothing').toEqual({ kept: 'unchanged' })
  expect(refuse(at(...J), w)).toMatchObject({ went: true })
})
it('D953 a waiting bid keeps the same words as he typed them', () => {
  signInAs('saber')
  expect(setCell(P, J[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
  expect(saveWordsAlone(at(J[0]!), dated('Bangkok till 21 Jul'))).toEqual({ kept: 'saved' })
  expect(bid(J[0]!).remarks).toBe('Bangkok till 21 Jul')
})
it('D4240 a leave stretched to begin before the first period still takes his words: read back by its own id', () => {
  signInAs('saber')
  const first = rawState().wars[0]!.period.start
  expect(placeApproved(at(first), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  const row = leaveInputsAt(P, first)[0]!
  const before = new Date(Date.parse(first + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)
  expect(commitInputEdit(row, { ...draftOf(row), start: before, end: first })).toBe(true)
  expect(saveWordsAlone(at(first), W)).toEqual({ kept: 'saved' })
  expect(leaveWords(first)).toEqual(['Private'])
})

/* one leave is the entry within its period (D1467), and its approval already makes one leave a period: two bids that meet at
   the edge of two periods are two, so words typed on one were written on the other as well */
it('D1467 a bid ends with its period: words, the till date and the whole-leave window all stop there', () => {
  signInAs('saber')
  const end = rawState().wars.map(w => w.period.end).sort().at(-1)!
  const day = (n: number) => new Date(Date.parse(end) + n * 86400000).toISOString().slice(0, 10)
  expect(createWar('Second', day(1), day(20))).toBe('created')
  const days = [day(-1), end, day(1), day(2)]
  for (const d of days) expect(setCell(P, d, 'LL', { remarks: 'Trip' })).toBe(true)
  expect(runEnd(P, end, bid(end))).toBe(end)
  expect([leaveRunAt(P, end)?.dates, leaveRunAt(P, day(1))?.dates]).toEqual([[day(-1), end], [day(1), day(2)]])
  expect(saveWordsAlone(at(end), W).kept).toBe('saved')
  expect(rem(days)).toEqual(['pending:Private', 'pending:Private', 'pending:Trip', 'pending:Trip'])
})
