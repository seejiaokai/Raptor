// @vitest-environment jsdom
/* The Opus read of design 9, third file: plans and templates, a published day changed by another's stretch, Accept */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { addDayTpl, applyDayTpl, dayTplReset } from '../engine/daytpl'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitSchedVoid, schedStore, schedApplyEnd } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, four, signBox, pic, hid, undoN } from './kit9'
withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT; dayTplReset() })
const OSPREY = 'osp9'
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, JSON.stringify(r)).not.toBe(false)
}
const MINE = ['own', 'own2', 'mix', 's1', 's2', 's3']
const order = (di: number) => (day(di).ground as any[]).filter((g: any) => !g.src || MINE.includes(g.src)).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).join(' ')

it('K two plans saved while the meeting naming Osprey is deleted; a day template laid over Plan B; Plan A opened: it opens', () => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL'])
  const t: any = addDayTpl(THU, 'T')
  removeInput(inp('mix')); signBox(FRI)
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  const [a] = dayDrafts(FRI); HOOKS.editMode = () => true
  expect((commitSchedVoid(SCHED_TYPES.mutate, () => { applyDayTpl(FRI, t.id); afterSchedMutate() }) as any).ok, 'the template laid').toBe(true)
  expect(hid(FRI), 'premise: Plan B keeps nothing off').toEqual([])
  switchDraft(FRI, a.id)
  expect(curDraftId(FRI), 'Plan A opened').toBe(a.id)
})
it('L a template laid on another day never carries a kept row', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); removeInput(inp('own')); signBox(FRI)
  expect(hid(FRI).length).toBe(1)
  const t: any = addDayTpl(FRI, 'T')
  expect(JSON.stringify(t)).not.toContain('groundOff')
  expect((commitSchedVoid(SCHED_TYPES.mutate, () => { applyDayTpl(THU, t.id); afterSchedMutate() }) as any).ok).toBe(true)
  expect(hid(THU)).toEqual([])
})
it('M a Thursday meeting re-dated to Friday, Thursday signed, Friday PUBLISHED with it; another admin stretches it over both: Friday, as published, keeps it and its four names', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { inp('own').date = 'Jul 17' }); signBox(THU); publish(FRI); four(FRI)
  const P0 = pic(FRI)
  other(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' })
  expect.soft(order(THU), 'Thursday').toBe('BRIEF TAIL')
  expect.soft(order(FRI), 'Friday').toBe('BRIEF own')
  expect(pic(FRI).names).toEqual(P0.names)
})
it('N the same rows off, a man of 142 put on another row of Friday: never refused', () => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL'])
  removeInput(inp('mix')); signBox(FRI)
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[]).find((g: any) => g.prog === 'BRIEF').more = [B] })
  expect(r.ok).toBe(true); expect(undoN(3)).toEqual(['ok', 'ok', 'ok']); expect(order(FRI)).toBe('BRIEF mix TAIL')
})
