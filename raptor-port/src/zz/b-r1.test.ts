// @vitest-environment jsdom
/* The Opus read of design 9 (24 Dec 26): each claim as a test. A name starting CONTROL is the comparison. */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { acceptInput, unacceptInput } from '../engine/slots'
import { draftDup, dayDrafts, curDraftId, loadVersionToWorkingCopy } from '../engine/drafts'
import { dayCurVer } from '../engine/publish'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitSchedVoid, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeFill, writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, item, signBox, rows, pic, hid, undoN, redoN, report } from './kit9'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT; vi_clear() })
function vi_clear() { (globalThis as any).__D9LOG = undefined }
const OSPREY = 'osp9'
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, `the other admin's change went through: ${JSON.stringify(r)}`).not.toBe(false)
}
const drop = (iid: string) => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) }
const order = (di: number) => (day(di).ground as any[]).filter((g: any) => !g.src || ['own', 'own2', 'mix', 's1', 's2', 's3'].includes(g.src)).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).join(' ')
const copy = (x: any) => JSON.parse(JSON.stringify(x))
const named = (di: number) => JSON.stringify({ ...day(di), groundOff: 0 }).includes(OSPREY)
const mix = (pub: boolean) => { start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); if (pub) publish(FRI) }
/* a hand-made command that seats 149's Osprey on the plain row BRIEF of 142's Friday */
const seat = () => commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[]).find((g: any) => g.prog === 'BRIEF').more = [OSPREY] }) as any

/* ---- 1. THE SAVE CHECK: a man kept in the list of rows that are off counts as "named before" ---- */
for (const pub of [true, false]) {
  it(`1a ${pub ? 'published' : 'unpublished'}: the meeting naming Osprey deleted, Friday saved, then Osprey put on another row of Friday: refused`, () => {
    mix(pub)
    removeInput(inp('mix')); signBox(FRI)
    expect(named(FRI), 'premise: nothing on the programme names him').toBe(false)
    const r = seat()
    report('1a', pub, r, named(FRI), hid(FRI))
    expect([r.ok, named(FRI)]).toEqual([false, false])
  })
  it(`1a-CONTROL ${pub ? 'published' : 'unpublished'}: the same with the off list emptied first`, () => {
    mix(pub)
    removeInput(inp('mix')); signBox(FRI)
    expect((commitSchedVoid(SCHED_TYPES.mutate, () => { delete day(FRI).groundOff }) as any).ok).toBe(true)
    const r = seat()
    report('1a-control', pub, r, named(FRI), hid(FRI))
    expect([r.ok, named(FRI)]).toEqual([false, false])
  })
}
it('1b the same by the app’s own fill (state/store.ts writeFill), the call a drop makes after its own question', () => {
  mix(false); removeInput(inp('mix')); signBox(FRI)
  const ri = (day(FRI).ground as any[]).findIndex((g: any) => g.prog === 'BRIEF')
  let r: any; try { r = writeFill(`g:${FRI}.${ri}.+`, OSPREY) } catch (e) { r = String(e) }
  report('1b', r, named(FRI))
  expect(named(FRI)).toBe(false)
})
it('1c a hand-made row carrying a live request’s id and Osprey’s name, on a day the request cannot stand on: he is not let on by a second command', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own']); lay(FRI, ['BRIEF', 'TAIL'])
  const r1: any = commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground.push({ prog: 'X', str: '', end: '', who: OSPREY, more: [], rmks: '', src: 'own' }) })
  const r2 = seat()
  report('1c', r1, r2, order(FRI), hid(FRI), named(FRI))
  expect(named(FRI)).toBe(false)
})

/* ---- 2. AN UNDO STILL REFUSED BY THE APP'S OWN WORKING-OUT ---- */
for (const pub of [true, false]) it(`2 ${pub ? 'published' : 'unpublished'}: HUNTER deletes the meeting naming Osprey, Saber adds an item, HUNTER puts it back and takes Osprey out, Saber presses Undo: not refused`, () => {
  mix(pub); const m = copy(inp('mix'))
  other(() => drop('mix'))
  item(FRI, 'NEW')
  other(() => { INPUTS.push(m) })
  other(() => { inp('mix').people = [{ p: A }, { p: B }] })
  expect(order(FRI)).toBe('BRIEF mix TAIL NEW')
  const u = undoN(1)
  report('2', pub, u, order(FRI))
  expect(u).toEqual(['ok']); expect(order(FRI)).toBe('BRIEF mix TAIL')
})

/* ---- 3. THE PLACE: two rows that went off one after the other, the day saved after each ---- */
for (const how of ['the first back first', 'the last back first']) for (const pub of [true, false]) {
  it(`3 ${pub ? 'published' : 'unpublished'}: s2 re-dated to the 24th, a sign-off, s3 re-dated, a sign-off, then both dates typed back (${how}): s1 s2 s3 as published, nothing waiting`, () => {
    start(); meeting('s1'); meeting('s2'); meeting('s3'); lay(FRI, ['BRIEF', 's1', 's2', 's3', 'TAIL']); if (pub) publish(FRI)
    const P0 = pic(FRI)
    writeInputs(() => { inp('s2').date = 'Jul 24' }); signBox(FRI)
    writeInputs(() => { inp('s3').date = 'Jul 24' }); signBox(FRI)
    expect(order(FRI)).toBe('BRIEF s1 TAIL')
    for (const s of how.startsWith('the first') ? ['s2', 's3'] : ['s3', 's2']) writeInputs(() => { inp(s).date = 'Jul 17' })
    report('3', pub, how, order(FRI), pic(FRI).list, day(FRI).groundOff ?? null)
    expect(order(FRI)).toBe('BRIEF s1 s2 s3 TAIL')
    expect(pic(FRI).list).toEqual(P0.list)
  })
}

/* ---- 4. TAKEN OFF, YET BACK ---- */
it('4 the meeting deleted, Friday signed, put back; re-dated to Thursday and taken off there by its cross; its date typed back to Friday: it stays off', () => {
  start(); meeting('own'); lay(THU, ['BRIEF']); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  const m = copy(inp('own'))
  other(() => drop('own')); signBox(FRI); other(() => { INPUTS.push(m) })
  writeInputs(() => { inp('own').date = 'Jul 16' })
  expect(order(THU)).toBe('BRIEF own')
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(THU, inp('own')); afterSchedMutate() })
  expect([order(THU), order(FRI), inp('own').acc]).toEqual(['BRIEF', 'BRIEF TAIL', 'r'])
  writeInputs(() => { inp('own').date = 'Jul 17' })
  report('4', order(FRI), inp('own').acc)
  expect(order(FRI)).toBe('BRIEF TAIL')
})
it('4b a saved plan: Plan B saved while the meeting was deleted; the meeting back and taken off on Plan A; Plan B opened: it stays off', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  const [a, b] = dayDrafts(FRI), m = copy(inp('own')); HOOKS.editMode = () => true
  other(() => drop('own')); signBox(FRI)
  expect(order(FRI), 'premise: Plan B without it').toBe('BRIEF TAIL')
  switchDraft(FRI, a.id); expect(curDraftId(FRI)).toBe(a.id)
  other(() => { INPUTS.push(m) })
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('own')); afterSchedMutate() })
  const onA = [order(FRI), inp('own').acc]
  switchDraft(FRI, b.id)
  report('4b', onA, order(FRI), inp('own').acc)
  expect(onA).toEqual(['BRIEF TAIL', 'r'])
  expect(order(FRI)).toBe('BRIEF TAIL')
})

/* ---- 5. AN ACCEPT ON ONE DAY PULLED TO ANOTHER ---- */
it('5 a Thursday meeting re-dated to Friday, Thursday signed; taken off Friday; stretched over Thursday and Friday; Accepted ON FRIDAY: it stands on Friday', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU)
  expect([order(THU), order(FRI)]).toEqual(['BRIEF TAIL', 'BRIEF own'])
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('own')); afterSchedMutate() })
  writeInputs(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  expect([order(THU), order(FRI)]).toEqual(['BRIEF TAIL', 'BRIEF'])
  schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('own'), 'g'); afterSchedMutate() })
  report('5', order(THU), order(FRI), hid(THU), hid(FRI))
  expect([order(THU), order(FRI)]).toEqual(['BRIEF TAIL', 'BRIEF own'])
})

/* ---- 6. D363: an issued version loaded after a meeting naming Osprey was DELETED ---- */
it('6 the version loaded back after the delete of a meeting that names Osprey: D363 puts back every row that version had', () => {
  mix(true); HOOKS.editMode = () => true
  removeInput(inp('mix')); signBox(FRI)
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI) as string) })
  report('6', r.ok, order(FRI), hid(FRI), pic(FRI).list)
  expect([r.ok, order(FRI)]).toEqual([true, 'BRIEF mix(dead) TAIL'])
})

/* ---- 7. WHAT IT COSTS, and an off row left behind by an Accept ---- */
it('7 size of one kept row, and Redo after the return', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  removeInput(inp('own')); signBox(FRI)
  report('7-size', JSON.stringify(day(FRI).groundOff).length, JSON.stringify(day(FRI)).length)
  expect(undoN(2)).toEqual(['ok', 'ok']); expect(redoN(2)).toEqual(['ok', 'ok'])
  expect(rows(FRI).length).toBe(2); expect(DAYS.length).toBe(7)
})
