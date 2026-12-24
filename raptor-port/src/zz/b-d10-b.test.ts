// @vitest-environment jsdom
/* DESIGN 10 (chat 570, 24 Dec 26), second file: WHEN A KEPT PLACE GIVES ITS ROW BACK, AND AS WHAT. */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { acceptInput, unacceptInput } from '../engine/slots'
import { dayCurVer, dayHasChanges } from '../engine/publish'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitSchedVoid, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, signBox, rows, marks, list, pic, hid, steps, undoN, oks, report } from './kit9'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const OSPREY = 'osp9'
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, JSON.stringify(r)).not.toBe(false)
}
const drop = (iid: string) => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) }
const copy = (x: any) => JSON.parse(JSON.stringify(x))
const order = (di: number) => (day(di).ground as any[]).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).filter((n: string) => /^(own|mix|BRIEF|TAIL|NEW)/.test(n)).join(' ')

for (const pub of [true, false]) {
  it(`${pub ? 'published' : 'not published'}: THE ROW THAT COMES BACK IS MADE FROM THE REQUEST AS IT IS NOW — deleted, Friday signed, put back by another with one man fewer and a new title: the same id, the same place, the request's words`, () => {
    start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    const was = copy((day(FRI).ground as any[])[1]), m = copy(inp('own'))
    other(() => drop('own')); signBox(FRI)
    expect(order(FRI)).toBe('BRIEF TAIL')
    other(() => { INPUTS.push({ ...m, title: 'Changed', people: [{ p: B }] }) })
    const now = (day(FRI).ground as any[])[1]
    report('b1', pub, was, now)
    expect(order(FRI)).toBe('BRIEF own TAIL')
    expect([now.rid, now.prog, now.who, now.more ?? null]).toEqual([was.rid, 'CHANGED', B, null])
    expect(hid(FRI)).toEqual([])
  })
}

it('5b ACCEPT THAT ADOPTS A ROW (the request reads "taken off", its row stands again): a place Thursday kept does not take the row from Friday', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU)
  expect([order(THU), order(FRI), hid(THU).length]).toEqual(['BRIEF TAIL', 'BRIEF own', 1])
  const row = copy((day(FRI).ground as any[]).find((g: any) => g.src === 'own'))
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('own')); afterSchedMutate() })
  expect([order(FRI), inp('own').acc]).toEqual(['BRIEF', 'r'])
  /* its row stands again beside a request that reads "taken off" (as a saved plan switched in leaves it — rule 4) */
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[]).push(row) }).ok).toBe(true)
  writeInputs(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  expect([order(THU), order(FRI)], 'premise: still on Friday, taken off').toEqual(['BRIEF TAIL', 'BRIEF own'])
  schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('own'), 'g'); afterSchedMutate() })
  report('5b', order(THU), order(FRI), hid(THU), hid(FRI), inp('own').acc)
  expect([order(THU), order(FRI), inp('own').acc]).toEqual(['BRIEF TAIL', 'BRIEF own', 'g'])
  expect(hid(THU), 'Accept forgot the place Thursday kept').toEqual([])
})
/* ---- a published day is never changed to give a row back to another day (the Opus read's finding 2, its test M without the line about
   the four names: they fall on today's code too, because the meeting's own dates changed) ---- */
it('M-rows: a Thursday meeting re-dated to Friday, Thursday signed, Friday PUBLISHED with it; another admin stretches it over both days: the row stays on the published Friday, and Thursday keeps its place', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU); publish(FRI)
  other(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  report('M-rows', order(THU), order(FRI), hid(THU), hid(FRI))
  expect([order(THU), order(FRI), hid(THU).length]).toEqual(['BRIEF TAIL', 'BRIEF own', 1])
})
it('M-rows CONTROL: the very same presses with Friday signed but NOT published: the earlier day wins (rule 7), the row is back on Thursday in its place', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU); signBox(FRI)
  other(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  expect([order(THU), order(FRI)]).toEqual(['BRIEF own TAIL', 'BRIEF'])
})
it('5c the Accept of case 5 taken back by Undo: Thursday keeps its place again, and the days are as they were before it', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU)
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('own')); afterSchedMutate() })
  writeInputs(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  const P0 = [pic(THU), pic(FRI), hid(THU), hid(FRI)]
  schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('own'), 'g'); afterSchedMutate() })
  expect([order(THU), order(FRI), hid(THU)]).toEqual(['BRIEF TAIL', 'BRIEF own', []])
  expect(undoN(1)).toEqual(['ok'])
  expect([pic(THU), pic(FRI), hid(THU), hid(FRI)]).toEqual(P0)
})

/* ---- the "deleted" mark, both ways (design 9's found-not-cured 1 is the first; its step 6 the second) ---- */
it('THE MARK THAT WENT MISSING, by a re-date: Saber signs a box, HUNTER re-dates the meeting to the 24th, Saber takes back his sign-off: the "deleted" mark and the line in "To go out" stay', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  signBox(FRI)
  other(() => { inp('own').date = 'Jul 24' })
  const before = { rows: rows(FRI).length, marks: marks(FRI), list: list(FRI), changed: dayHasChanges(FRI) }
  expect(undoN(1)).toEqual(['ok'])
  const after = { rows: rows(FRI).length, marks: marks(FRI), list: list(FRI), changed: dayHasChanges(FRI) }
  report('b-mark', { before, after })
  expect(before.rows, 'the premise: the row is off').toBe(2)
  expect(after).toEqual(before)
})
it('…and the other way: HUNTER deletes the meeting, Saber signs a box, HUNTER puts it back, Saber takes back his sign-off: no "deleted" mark is left on a day that holds every published row', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  const m = copy(inp('own')), P0 = pic(FRI)
  other(() => drop('own')); signBox(FRI); other(() => { INPUTS.push(m) })
  expect(undoN(1)).toEqual(['ok'])
  report('b-mark2', marks(FRI), list(FRI))
  expect(order(FRI)).toBe('BRIEF own TAIL')
  expect(marks(FRI).pending.filter((k: string) => /^del:/.test(k))).toEqual([])
  expect(pic(FRI).list).toEqual(P0.list)
})

/* ---- D363 and the version loaded back after a meeting naming another squadron's man was DELETED: what design 10 DOES ---- */
it('WHAT IT DOES (the owner decides what it should): the meeting naming Osprey deleted, Friday signed, the published version loaded back — the load goes through, that row is left out with its place kept, "To go out" still says the meeting is gone, and Undo of everything gives Friday back as published', () => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI)
  const P0 = pic(FRI)
  HOOKS.editMode = () => true
  const s0 = steps()
  removeInput(inp('mix')); signBox(FRI)
  const off = { list: list(FRI), changed: dayHasChanges(FRI) }
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI) as string) })
  report('d363', r.ok, order(FRI), hid(FRI), list(FRI), off)
  expect(r.ok, 'not refused (today it is)').toBe(true)
  expect(order(FRI), 'the row naming Osprey is not put back').toBe('BRIEF TAIL')
  expect(hid(FRI).length, 'its place is kept').toBe(1)
  expect(JSON.stringify(day(FRI))).not.toContain(OSPREY)
  expect(dayHasChanges(FRI), 'the day still reads as changed').toBe(true)
  expect(list(FRI).length, '"To go out" still has its line').toBeGreaterThan(0)
  const n = steps() - s0
  expect(undoN(n)).toEqual(oks(n))
  expect(pic(FRI)).toEqual(P0)
})
it('D363 AS IT STANDS for a meeting of 142\'s own men: deleted, Friday signed, the version loaded back — its row stands again, dead', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  HOOKS.editMode = () => true
  removeInput(inp('own')); signBox(FRI)
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI) as string) })
  expect([r.ok, order(FRI)]).toEqual([true, 'BRIEF own(dead) TAIL'])
})
