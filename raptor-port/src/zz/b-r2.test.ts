// @vitest-environment jsdom
/* The Opus read of design 9, second file: more of what could go wrong, and the round trips the corrections must keep */
import { afterEach, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { acceptInput, unacceptInput } from '../engine/slots'
import { daySnapOf, dayCurVer } from '../engine/publish'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitPublishALDay, commitSchedVoid, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { loadWeek, writeInputs } from '../state/store'
import { removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, four, item, signBox, pic, hid, undoN, redoN, roundTrip, report } from './kit9'
withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
function other(fn: () => void): void {
  const r: any = commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, JSON.stringify(r)).not.toBe(false)
}
const drop = (iid: string) => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) }
const order = (di: number) => (day(di).ground as any[]).filter((g: any) => !g.src || ['own', 'own2', 'mix', 's1', 's2', 's3'].includes(g.src)).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).join(' ')
const copy = (x: any) => JSON.parse(JSON.stringify(x))
const date = (iid: string, d: string) => writeInputs(() => { inp(iid).date = d })
const cross = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(di, inp(iid)); afterSchedMutate() })
const accept = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(iid), 'g'); afterSchedMutate() })
const three = () => meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] })

it('A a hand-made row with a live request’s id naming Osprey is re-made in the same command: he is never on the day', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { const g = (day(FRI).ground as any[]).find((x: any) => x.src === 'own'); g.more = [OSPREY]; g.srcv = 'x' })
  report('A', r.ok, day(FRI).ground)
  expect(JSON.stringify(day(FRI))).not.toContain(OSPREY)
})
it('B a hand-made DEAD row naming Osprey, and a plain one, are refused', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  const push = (x: any) => (commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground.push({ prog: 'X', str: '', end: '', who: OSPREY, more: [], rmks: '', ...x }) }) as any).ok
  expect([push({ src: 'nobody', kept: true }), push({})]).toEqual([false, false])
})
it('C taken off on Friday after the row had been off and back: stays off through a date away and back, a sign-off between', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  date('own', 'Jul 24'); signBox(FRI); date('own', 'Jul 17'); expect(order(FRI)).toBe('BRIEF own TAIL')
  cross(FRI, 'own'); expect(order(FRI)).toBe('BRIEF TAIL')
  date('own', 'Jul 24'); signBox(FRI); date('own', 'Jul 17')
  expect(order(FRI)).toBe('BRIEF TAIL')
  accept(FRI, 'own'); expect(order(FRI)).toBe('BRIEF own TAIL'); expect(pic(FRI).list).toEqual([])
})
it('D two amendments: AL1 without it, it comes back, AL2 with it: AL2 holds it once, no off list, nothing waiting after', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI); const m = copy(inp('own'))
  other(() => drop('own')); four(FRI); expect(commitPublishALDay(FRI).ok).toBe(true)
  other(() => { INPUTS.push(m) }); four(FRI); expect(commitPublishALDay(FRI).ok).toBe(true)
  const s: any = daySnapOf(FRI, dayCurVer(FRI))
  expect((s.d.ground as any[]).filter((g: any) => g.src === 'own').length).toBe(1)
  expect(JSON.stringify(s)).not.toContain('groundOff'); expect(pic(FRI).list).toEqual([])
})
it('E deleted and signed on week 1; week 2 opened; put back there by another; week 1 opened: in its place, once', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI); const m = copy(inp('own'))
  other(() => drop('own')); signBox(FRI)
  loadWeek('20/07/2026'); other(() => { INPUTS.push(m) }); loadWeek('13/07/2026')
  report('E', order(FRI), pic(FRI).list)
  expect(order(FRI)).toBe('BRIEF own TAIL'); expect(pic(FRI).list).toEqual([])
})
it('F re-dated Thursday to Friday, both days pressed, stretched, Undo to the start and Redo to the end', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  roundTrip([() => date('own', 'Jul 17'), () => signBox(THU), () => item(FRI, 'NEW'), () => writeInputs(() => { const r = inp('own'); r.date = 'Jul 16'; r.endDate = 'Jul 17' }), () => item(THU, 'N2')], [THU, FRI])
})
it('G three off one after the other with a sign-off between, back in every order: always s1 s2 s3', () => {
  start(); for (const s of ['s1', 's2', 's3']) meeting(s)
  for (const off of [['s1', 's2', 's3'], ['s3', 's1', 's2'], ['s2', 's3', 's1']]) for (const o of [['s1', 's2', 's3'], ['s1', 's3', 's2'], ['s2', 's1', 's3'], ['s2', 's3', 's1'], ['s3', 's1', 's2'], ['s3', 's2', 's1']]) {
    lay(FRI, ['BRIEF', 's1', 's2', 's3', 'TAIL'])
    for (const s of off) { date(s, 'Jul 24'); signBox(FRI) }
    for (const s of o) date(s, 'Jul 17')
    expect.soft(order(FRI), `off ${off} back ${o}`).toBe('BRIEF s1 s2 s3 TAIL')
  }
})
it('H the meeting naming Osprey: delete, item, sign-off, all undone, redone, undone', () => {
  start(); three(); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI)
  roundTrip([() => removeInput(inp('mix')), () => item(FRI, 'NEW'), () => signBox(FRI)])
})
it('I another admin deletes the meeting naming Osprey between Saber’s two steps: Undo twice, Redo twice, not refused', () => {
  start(); three(); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI)
  item(FRI, 'NEW'); other(() => drop('mix')); signBox(FRI)
  expect([undoN(2), order(FRI), redoN(2), order(FRI)]).toEqual([['ok', 'ok'], 'BRIEF TAIL', ['ok', 'ok'], 'BRIEF TAIL NEW'])
  expect(hid(FRI).length).toBe(1)
})
it('J the meeting deleted, Friday signed, a second meeting filed, the first put back by another: both stand, once each', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); const m = copy(inp('own'))
  other(() => drop('own')); signBox(FRI); meeting('own2'); other(() => { INPUTS.push(m) })
  report('J', order(FRI)); expect(order(FRI)).toBe('BRIEF own TAIL own2')
})
