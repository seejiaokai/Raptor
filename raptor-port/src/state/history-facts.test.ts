// @vitest-environment jsdom
/* CASES BESIDE THE EIGHT FAULTS (history-eight-faults.test.ts), kept from the reads of the redesign, 24 Dec 26. Each passes: they
   hold what a line keeps of its input, and what each squadron is told, where a later change could lose it again. */
import { describe, expect, it } from 'vitest'
import { moveMan, on, signInAs, withThird } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, elogLoad } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { changeAbsenceById, openDates, placeApproved, setBidStates, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { personLeave } from '../leavewar/ui/personleave'
import { entriesOf, linesFor } from '../ui/changesmodel'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { changeLinesFor } from './changelines'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const all = (): any[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl).sort((a, b) => a.seq - b.seq) }
const kept = (u: string) => all().filter(r => r.u === u).map(r => r.lbl)
const own = () => INPUTS.find(x => x.iid === 'own') as any
const file = (x: object) => expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: [{ p: RANGER }], type: 'LL', remarks: 'Trip', ...x } as any) })).toBe(true)
const save = (change: object, men: string[]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
/* what 149's own member reads of a day: each line's words, and the item it stands under */
const read149 = (n: number) => { elogFlush(); signInAs('osprey'); enterSquadron('u149'); elogLoad(); return linesFor([D(n)]).map(l => [l.rows[0]!.lbl, entriesOf(l, [D(n)])[0]!.title]) }

it('leave cut off 149’s days and made another kind: 149 reads it, and its item, by the kind it had there (D4432)', () => {
  signInAs('saber'); file({ date: 'Jul 15', endDate: 'Jul 17' }); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); wipe()
  save({ type: 'OL', end: D(15) }, [RANGER])
  expect(read149(16)).toEqual([['Ranger · LL · dates', expect.stringMatching(/LL/)]])
  expect(JSON.stringify(read149(16))).not.toMatch(/OL/)
})
it('leave of 149’s days handed to Hunter and made another kind in one save: 149 keeps the old kind and the old man (D4432)', () => {
  signInAs('saber'); file({ date: 'Jul 16', endDate: 'Jul 17' }); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); wipe()
  save({ type: 'OL', remarks: 'Private' }, [HUNTER])
  expect(kept('u149')).toEqual(['LL 16 Jul–17 Jul · whose'])
  const read = read149(16)
  expect(read).toEqual([['LL 16 Jul–17 Jul · whose', expect.stringMatching(/Ranger/)]])
  expect(JSON.stringify(read)).not.toMatch(/OL|Private/)
})
/* (one line of a morning that became an afternoon: no button makes one across a move today, so it is handed to the writer) */
it('a morning moved to an afternoon over his move: the squadron he left is told the half it had, and never the new one (D4432)', () => {
  signInAs('saber'); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true }); wipe()
  const leave = (date: string, half: string) => ({ iid: 'own', type: 'LL', people: [{ p: RANGER }], date, yr: 2026, allday: false, half, s: half === 'am' ? 0 : 721, e: half === 'am' ? 720 : 1439 })
  const env = { origin: 'user', type: 'lw.edit', scope: { module: 'lw' }, actor: { role: 'admin', personId: 'stiff' }, stamp: { lw: 'u142' }, changes: [{ collection: 'inputs', id: 'own', before: leave('Jul 15', 'am'), after: leave('Jul 17', 'pm') }] }
  changeLinesFor(env as any)
  expect([kept('u142'), kept('u149')]).toEqual([
    ['Ranger · moved on the Leave War · LL (AM) 15 Jul → 17 Jul'],
    ['Ranger · moved on the Leave War · LL (AM) 15 Jul → LL (PM) 17 Jul']])
})
it('the part of its day a line is about is saved with it, and read back after a reload', () => {
  signInAs('saber'); file({ date: 'Jul 15', allday: false, s: 600, e: 660 }); wipe()
  save({ remarks: 'Private' }, [RANGER]); elogFlush()
  elogClear(); elogLoad()
  expect(ELOG.rows.map(x => [x.lbl, x.part])).toEqual([['Ranger · LL (10:00–11:00) 15 Jul · remarks', '10:00–11:00']])
})

/* two leaves of set hours on one morning, Ranger's; it is 10:00 */
const twoOfOneMorning = () => {
  signInAs('saber')
  for (const c of ['*LL', 'LL*']) expect(placeApproved([{ personId: RANGER, date: D(20) }], c, { remarks: 'Trip' }).approved).toBe(1)
  expect(writeInputs(() => { for (const r of leaveInputsAt(RANGER, D(20)) as any[]) { const am = r.half === 'am'; delete r.half; r.s = am ? 480 : 600; r.e = am ? 540 : 660 } })).toBe(true)
  wipe(); on(15, 10)
  return String((leaveInputsAt(RANGER, D(20)) as any[]).find(r => r.s === 600)!.iid)
}
it.each(['removed', 'pending'] as const)('two leaves of set hours on one morning, the later one %s: his own window marks that one, not the other (D4434)', to => {
  const id = twoOfOneMorning(), since = Date.now() - 1
  expect(changeAbsenceById(RANGER, D(20), id, to)).toBeNull()
  signInAs('ranger')
  const mine = personLeave(RANGER, since)
  expect(mine.filter(l => l.state === 'approved').map(l => l.news?.words ?? null), 'the one of 08:00').toEqual([null])
  expect(mine.filter(l => l.news), 'the one of 10:00').toHaveLength(1)
})

/* (the body that re-types a bid says so, leavewar/state/moved.ts; the history once guessed it from a bid gone and one come) */
it.each(['OL', '*LL', 'OL*'])('a waiting bid re-typed by an admin as %s: told as changed or not at all, never as deleted', code => {
  signInAs('saber'); expect(setCell(RANGER, D(20), 'LL', { remarks: 'Trip' })).toBe(true); wipe()
  expect(setCell(RANGER, D(20), code)).toBe(true)
  expect(all().map(r => r.fld)).toEqual(['kind'])
})
/* what a press told, then its Undo, then its Redo: the lines of each, by their words */
const thrice = (press: () => void) => {
  const words = () => { const l = all().map(r => r.lbl); wipe(); return l }
  press(); const told = [words()]
  for (const go of [globalUndo, globalRedo]) { expect(go().ok).toBe(true); told.push(words()) }
  return told
}
describe('a member re-types his own waiting bid (D4511; a bid only placed: D4435)', () => {
  /* Ranger, 142's member, with the bids of the 20th he placed himself */
  const his = (...codes: string[]) => { signInAs('saber'); openDates(D(20), D(24)); signInAs('ranger'); for (const c of codes) expect(setCell(RANGER, D(20), c, { remarks: 'Trip' })).toBe(true); wipe() }
  it('placed: neither it, nor its Undo, nor its Redo is told', () => { his(); expect(thrice(() => expect(setCell(RANGER, D(20), 'LL')).toBe(true))).toEqual([[], [], []]) })
  it.each([['LL as OL', ['LL'], 'OL'], ['a whole day as a morning', ['LL'], '*LL'], ['two halves as one whole day', ['*LL', 'LL*'], 'LL'], ['one half of two', ['*LL', 'LL*'], 'OL*']] as const)('%s: nothing is told of it, of its Undo or of its Redo', (_what, before, code) => {
    his(...before)
    expect(thrice(() => expect(setCell(RANGER, D(20), code)).toBe(true))).toEqual([[], [], []])
  })
  it('with a new remark in the same press: the remark is told, and its Undo and its Redo', () => {
    his('LL')
    expect(thrice(() => expect(setCell(RANGER, D(20), 'OL', { remarks: 'Private' })).toBe(true)))
      .toEqual([[expect.stringMatching(/ · remarks$/)], [expect.stringMatching(/^Undo/)], [expect.stringMatching(/^Redo/)]])
  })
  it('over a refused bid of that half: the refused one going is told, and its Undo and its Redo', () => {
    signInAs('saber'); openDates(D(20), D(24)); expect(setCell(RANGER, D(20), '*LL')).toBe(true)
    expect(setBidStates([{ personId: RANGER, date: D(20) }], 'refused').decided).toBe(1)
    signInAs('ranger'); expect(setCell(RANGER, D(20), 'LL*')).toBe(true); wipe()
    expect(thrice(() => expect(setCell(RANGER, D(20), 'OL')).toBe(true)))
      .toEqual([[expect.stringMatching(/refused bid replaced by new leave$/)], [expect.stringMatching(/^Undo/)], [expect.stringMatching(/^Redo/)]])
  })
  it('withdrawn: told, and its Undo and its Redo', () => {
    his('LL')
    expect(thrice(() => expect(setCell(RANGER, D(20), '')).toBe(true)))
      .toEqual([[expect.stringMatching(/bid withdrawn$/)], [expect.stringMatching(/^Undo/)], [expect.stringMatching(/^Redo/)]])
  })
  it.each([['a member’s bid', RANGER], ['his own', 'stiff']])('an admin re-types %s: told, and its Undo and its Redo', (_what, man) => {
    signInAs('saber'); expect(setCell(man, D(20), 'LL')).toBe(true); wipe()
    expect(thrice(() => expect(setCell(man, D(20), 'OL')).toBe(true)))
      .toEqual([[expect.stringMatching(/kind changed$/)], [expect.stringMatching(/^Undo/)], [expect.stringMatching(/^Redo/)]])
  })
})
