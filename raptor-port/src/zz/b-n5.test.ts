// @vitest-environment jsdom
/* READER of design 10 (24 Dec 26): each claim as a test. */
import { afterEach, expect, it as it0 } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { inView } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { acceptInput, unacceptInput } from '../engine/slots'
import { dayApproved, dayHasChanges, deletionWasIssued, markDeletion, dropRowMarks } from '../engine/publish'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { removeInput } from '../ui/inputedit'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, item, signBox, marks, list, pic, hid, steps, undoN, redoN } from './kit9'

withThird()
/* what a case reported goes into its failure's message (the send brings back no printed lines) */
let SAID: unknown[] = []
const report = (...x: unknown[]) => { SAID.push(x) }
const it = (n: string, f: () => void) => it0(n, () => { SAID = []; try { f() } catch (e: any) { throw new Error(`${String(e.message).slice(0, 900)} ##SAID ${JSON.stringify(SAID)}`) } })
const flat = (x: any, at = ''): Record<string, string> => { const o: Record<string, string> = {}; if (x && typeof x === 'object') { for (const k of Object.keys(x)) Object.assign(o, flat(x[k], `${at}.${k}`)) } else o[at] = JSON.stringify(x); return o }
const diff = (now: any, was: any) => { const a = flat(now), b = flat(was); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => `${k}: was ${b[k]} now ${a[k]}`) }
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const OSPREY = 'osp9'
function other(fn: () => void, type = 'inputs.batch'): any {
  const scope: any = type.startsWith('inputs') ? { module: 'inputs' } : { module: 'sched', weekId: inView(CURWEEK) }
  const r: any = commitAs({ type, scope, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, JSON.stringify(r)).not.toBe(false)
  return r
}
const drop = (iid: string) => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) }
const order = (di: number) => (day(di).ground as any[]).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).filter((n: string) => /^(own|own2|mix|s1|s2|s3|BRIEF|TAIL|NEW|LAST|HUNTERS)/.test(n)).join(' ')
const both = () => [order(THU), order(FRI)]
const re = (iid: string, date: string, endDate?: string) => { const r = inp(iid); r.date = date; if (endDate) r.endDate = endDate; else delete r.endDate }
const cross = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(di, inp(iid)); afterSchedMutate() })
const accept = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(iid), 'g'); afterSchedMutate() })
const see = (di: number) => { const p = pic(di); return { day: p.day, marks: p.marks, list: p.list, pub: p.pub } }

/* A. WHAT A SCHEDULER PUT ON THE ROW: times, words, an added man, CX with its reason, the red box, information only, another place */
for (const pub of [true, false]) it(`A ${pub ? 'published' : 'not published'}: a row with typed times and remark, a man added, CX, red box, information only, moved to the top; the meeting deleted, Friday signed, an item; Undo to there: exactly the row`, () => {
  start(); meeting('own', { allday: false, s: 600, e: 660 }); lay(FRI, ['own', 'BRIEF', 'TAIL']); if (pub) publish(FRI)
  writeInputs(() => { const r = inp('own'); Object.assign(r, { s: 610, e: 700, remarks: 'Typed', cx: true, cxr: 'WX', flag: true, info: true }); r.people = [{ p: A }, { p: B }, { p: 'stiff' }] })
  const P0 = see(FRI), g = (day(FRI).ground as any[])[0]; report('A', g)
  expect([g.src, g.cx, g.flag, g.info, (g.more || []).length]).toEqual(['own', true, true, true, 2])
  removeInput(inp('own')); signBox(FRI); item(FRI, 'NEW')
  expect(undoN(3)).toEqual(['ok', 'ok', 'ok']); expect(diff(see(FRI), P0)).toEqual([])
})
/* B. A ROW A PLAN BROUGHT, its meeting reading "taken off": the scheduler's own words on it */
it('B one person: two plans, the meeting taken off on Plan B, Plan A opened (its row stands), words typed on that row, the meeting deleted, Friday signed, Undo twice: the row and his words are back', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  const [a] = dayDrafts(FRI); HOOKS.editMode = () => true
  cross(FRI, 'own'); switchDraft(FRI, a!.id); expect([order(FRI), inp('own').acc]).toEqual(['BRIEF own TAIL', 'r'])
  expect((commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[])[1].rmks = 'HIS WORDS' }) as any).ok).toBe(true)
  removeInput(inp('own')); signBox(FRI); const u = undoN(2)
  report('B', u, order(FRI), (day(FRI).ground as any[])[1])
  expect({ u, o: order(FRI), w: (day(FRI).ground as any[])[1].rmks }).toEqual({ u: ['ok', 'ok'], o: 'BRIEF own TAIL', w: 'HIS WORDS' })
})
/* C. AFTER AN ACCEPT ON FRIDAY of a meeting whose row Thursday once held: off and on again, it is still Friday's */
it('C Accepted on Friday, the meeting deleted, both days signed, Undo three times: on Friday where it was; then Accepted on Thursday instead: Thursday', () => {
  accSetup5(); accept(FRI, 'own'); expect(both()).toEqual(['BRIEF TAIL', 'BRIEF own'])
  removeInput(inp('own')); signBox(FRI); item(THU, 'NEW'); expect(both()).toEqual(['BRIEF TAIL NEW', 'BRIEF'])
  expect(undoN(3)).toEqual(['ok', 'ok', 'ok']); expect(both()).toEqual(['BRIEF TAIL', 'BRIEF own'])
  signBox(FRI); cross(FRI, 'own'); accept(THU, 'own'); report('C', both(), inp('own').accOn)
  expect(both()).toEqual(['BRIEF TAIL own', 'BRIEF'])
  item(FRI, 'NEW'); expect(both()).toEqual(['BRIEF TAIL own', 'BRIEF NEW'])
})
function accSetup5() {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => re('own', 'Jul 17')); signBox(THU); cross(FRI, 'own'); writeInputs(() => re('own', 'Jul 16', 'Jul 17'))
}
