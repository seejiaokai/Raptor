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

/* 1. THE SAVE CHECK: a live request's own row carrying another person field */
for (const key of ['p', 'w', 'id', 'pax']) for (const pub of [true, false]) {
  it(`1 ${key} ${pub ? 'published' : 'not published'}: a hand-made write puts Osprey in a "${key}" field of the standing row of 142's own meeting, then a second seats him on the plain row BRIEF: he is not on the day`, () => {
    start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
    const one: any = commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[])[1][key] = key === 'pax' ? [OSPREY] : OSPREY })
    const kept = JSON.stringify(day(FRI)).includes(OSPREY)
    const two: any = commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[])[0].more = [OSPREY] })
    report('1', key, pub, one.ok, kept, two.ok, (day(FRI).ground as any[])[0])
    expect({ kept, seated: ((day(FRI).ground as any[])[0].more || []).includes(OSPREY) }).toEqual({ kept: false, seated: false })
  })
}
it('1-CONTROL: the second write alone is refused', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  expect((commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[])[0].more = [OSPREY] }) as any).ok).toBe(false)
})

/* 2. ACCEPT ON FRIDAY WRITES THURSDAY: another admin's work on Thursday and the Undo of either */
const accSetup = (signThu: boolean) => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => re('own', 'Jul 17')); if (signThu) signBox(THU)
  cross(FRI, 'own'); writeInputs(() => re('own', 'Jul 16', 'Jul 17'))
}
it('2a Saber adds an item to Thursday; HUNTER Accepts the meeting on Friday; Saber takes back his own Thursday item: not refused', () => {
  accSetup(true); item(THU, 'NEW')
  other(() => { acceptInput(FRI, inp('own'), 'g') }, SCHED_TYPES.mutate)
  const mid = both(), u = undoN(1)
  report('2a', mid, u, both())
  expect(mid).toEqual(['BRIEF TAIL NEW', 'BRIEF own'])
  expect({ u, b: both() }).toEqual({ u: ['ok'], b: ['BRIEF TAIL', 'BRIEF own'] })
})
it('2b Saber Accepts the meeting on Friday; HUNTER adds an item to Thursday; Saber takes back his Accept on Friday: not refused', () => {
  accSetup(true)
  accept(FRI, 'own'); expect(both()).toEqual(['BRIEF TAIL', 'BRIEF own'])
  other(() => { day(THU).ground = [...day(THU).ground, { prog: 'HUNTERS', str: '13:00', end: '14:00', who: A, more: [], rmks: '' }] }, SCHED_TYPES.mutate)
  const u = undoN(1)
  report('2b', u, both())
  expect({ u, b: both() }).toEqual({ u: ['ok'], b: ['BRIEF TAIL HUNTERS', 'BRIEF'] })
})
it('2-CONTROL: 2b with no place on Thursday (the meeting filed on Friday, crossed, stretched, Accepted)', () => {
  start(); meeting('own'); lay(THU, ['BRIEF', 'TAIL']); lay(FRI, ['BRIEF', 'own'])
  cross(FRI, 'own'); writeInputs(() => re('own', 'Jul 16', 'Jul 17')); accept(FRI, 'own')
  other(() => { day(THU).ground = [...day(THU).ground, { prog: 'HUNTERS', str: '13:00', end: '14:00', who: A, more: [], rmks: '' }] }, SCHED_TYPES.mutate)
  expect(undoN(1)).toEqual(['ok'])
})

/* 3. A SAVED PLAN whose row's meeting names Osprey and was since taken off by the row's cross on the other plan */
for (const iid of ['mix', 'own']) it(`3 ${iid}: two plans of Friday, the meeting${iid === 'mix' ? ' naming Osprey' : ''} taken off by its cross on Plan B; Plan A opened: it opens`, () => {
  start(); meeting(iid, iid === 'mix' ? { people: [{ p: A }, { p: B }, { p: OSPREY }] } : {}); lay(FRI, ['BRIEF', iid, 'TAIL'])
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  const [a] = dayDrafts(FRI); HOOKS.editMode = () => true
  cross(FRI, iid); switchDraft(FRI, a!.id)
  report('3', iid, curDraftId(FRI) === a!.id, order(FRI))
  expect(curDraftId(FRI), 'Plan A opened').toBe(a!.id)
})

/* 4. ANOTHER ADMIN RE-DATES IT AND TAKES IT OFF THE OTHER DAY */
for (const pub of [true, false]) it(`4 ${pub ? 'published' : 'not published'}: Saber adds an item to Friday; HUNTER re-dates the meeting naming Osprey to Thursday and takes it off there by its cross; Saber signs Friday and presses Undo twice: nothing refused`, () => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); lay(THU, ['BRIEF']); if (pub) publish(FRI)
  item(FRI, 'NEW')
  other(() => re('mix', 'Jul 16')); expect(both()).toEqual(['BRIEF mix', 'BRIEF TAIL NEW'])
  other(() => { unacceptInput(THU, inp('mix')) }, SCHED_TYPES.mutate); expect([both()[0], inp('mix').acc]).toEqual(['BRIEF', 'r'])
  signBox(FRI)
  const u = undoN(2)
  report('4', pub, u, both())
  expect({ u, b: both() }).toEqual({ u: ['ok', 'ok'], b: ['BRIEF', 'BRIEF TAIL'] })
})

/* 5. THE HOLD FOR A LATER PUBLISHED DAY, and Undo / Redo of what publishes or unpublishes it */
const held = (byOther = true) => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  writeInputs(() => re('own', 'Jul 17')); signBox(THU); publish(FRI)
  if (byOther) other(() => re('own', 'Jul 16', 'Jul 17')); else writeInputs(() => re('own', 'Jul 16', 'Jul 17'))
  expect(both(), 'premise: held on the published Friday').toEqual(['BRIEF TAIL', 'BRIEF TAIL own'])
}
it('5a the meeting held on the published Friday; Saber unpublishes Friday by mistake and takes that back: both days exactly as they were', () => {
  held(); const P0 = [see(THU), see(FRI)]
  expect((commitUnpublish(FRI) as any).ok).toBe(true); const mid = both(); expect(dayApproved(FRI)).toBe(false)
  const u = undoN(1)
  report('5a', mid, u, both(), hid(THU), hid(FRI), list(FRI), dayApproved(FRI), dayHasChanges(FRI))
  expect(u).toEqual(['ok']); expect(dayApproved(FRI)).toBe(true)
  expect(both()).toEqual(['BRIEF TAIL', 'BRIEF TAIL own'])
  expect(diff([see(THU), see(FRI)], P0)).toEqual([])
})
it('5b the same with Thursday signed between the unpublish and the two Undos', () => {
  held(); const P0 = [see(THU), see(FRI)]
  commitUnpublish(FRI); signBox(THU)
  const u = undoN(2)
  report('5b', u, both(), hid(THU), hid(FRI), list(FRI))
  expect(u).toEqual(['ok', 'ok']); expect(diff([see(THU), see(FRI)], P0)).toEqual([])
})
it('5c Saber publishes Friday, HUNTER stretches the meeting over both days, Saber takes back his publish and presses Redo: Friday is published as it went out, nothing waiting', () => {
  held(); const F = both(), l0 = list(FRI)
  const u = undoN(1), mid = both(), r = redoN(1)
  report('5c', u, mid, r, both(), hid(THU), hid(FRI), l0, list(FRI), dayApproved(FRI))
  expect({ u, r, pub: dayApproved(FRI) }).toEqual({ u: ['ok'], r: ['ok'], pub: true })
  expect({ b: both(), l: list(FRI) }).toEqual({ b: F, l: l0 })
})
it('5d by one person alone: re-dated, Thursday signed, Friday published, stretched, Friday unpublished; Undo to the start and Redo to the end, step by step', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  const P: any[] = [both()], s0 = steps()
  const go = (f: () => unknown) => { const s = steps(); f(); expect(steps(), 'one step a press').toBe(s + 1); P.push(both()) }
  go(() => writeInputs(() => re('own', 'Jul 17'))); go(() => signBox(THU)); 
  const s1 = steps(); publish(FRI); expect(steps()).toBe(s1 + 1); P.push(both())
  go(() => writeInputs(() => re('own', 'Jul 16', 'Jul 17'))); go(() => commitUnpublish(FRI))
  const n = steps() - s0, back: any[] = [], fwd: any[] = []
  for (let i = 0; i < n; i++) { const u = undoN(1)[0]; back.push(u === 'ok' ? both() : u) }
  for (let i = 0; i < n; i++) { const u = redoN(1)[0]; fwd.push(u === 'ok' ? both() : u) }
  report('5d', P, back, fwd)
  expect(back).toEqual(P.slice(0, -1).reverse()); expect(fwd).toEqual(P.slice(1))
})
it('5e as M-rows but nobody pressed anything on Thursday since the re-date: the row stays on the published Friday', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  writeInputs(() => re('own', 'Jul 17')); publish(FRI)
  other(() => re('own', 'Jul 16', 'Jul 17'))
  report('5e', both(), list(FRI))
  expect(both()).toEqual(['BRIEF TAIL', 'BRIEF TAIL own'])
})

/* 6. TAKEN OFF STAYS OFF, on a Thursday nobody pressed since the re-date */
it('6 a Thursday meeting re-dated to Friday (nothing pressed on Thursday), taken off Friday by its cross, stretched over both days: it reads "taken off" and stands on neither day', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  writeInputs(() => re('own', 'Jul 17')); cross(FRI, 'own'); writeInputs(() => re('own', 'Jul 16', 'Jul 17'))
  report('6', both(), inp('own').acc)
  expect({ b: both(), acc: inp('own').acc }).toEqual({ b: ['BRIEF TAIL', 'BRIEF TAIL'], acc: 'r' })
  accept(FRI, 'own')
  expect(both()).toEqual(['BRIEF TAIL', 'BRIEF TAIL own'])
})

/* 7. THE MARKS, with a row deleted by hand beside one the working-out took off */
const delHand = (di: number, name: string) => expect((commitSchedVoid(SCHED_TYPES.mutate, () => {
  const g = day(di).ground as any[], i = g.findIndex((x: any) => x.prog === name); HANDDEL(di, i)
}) as any).ok).toBe(true)
function HANDDEL(di: number, i: number) { const g = day(di).ground as any[], was = deletionWasIssued(di, 'ground', i, undefined as any), rid = g[i].rid; g.splice(i, 1); dropRowMarks([rid]); markDeletion(di, 'ground', was) }
const dels = (di: number) => marks(di).pending.filter((k: string) => /^del:/.test(k)).length
it('7a TAIL deleted by hand on the published Friday, HUNTER deletes the meeting, Saber signs, HUNTER puts it back, Saber undoes the sign-off, then the deletion: one mark, then none', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI); const P0 = see(FRI), m = JSON.parse(JSON.stringify(inp('own')))
  delHand(FRI, 'TAIL'); const P1 = see(FRI); expect(dels(FRI)).toBe(1)
  other(() => drop('own')); expect(dels(FRI)).toBe(2); signBox(FRI); other(() => { INPUTS.push(m) })
  const now = see(FRI); expect(undoN(1)).toEqual(['ok']); const u1 = see(FRI); expect(undoN(1)).toEqual(['ok'])
  report('7a', P1.marks, now.marks, u1.marks, see(FRI).marks)
  expect(u1).toEqual(P1); expect(diff(see(FRI), P0)).toEqual([])
})
it('7b Saber deletes TAIL by hand, signs; HUNTER deletes the meeting; Saber undoes the sign-off, then the deletion: two marks, then one; Redo both', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI)
  delHand(FRI, 'TAIL'); signBox(FRI); other(() => drop('own')); const now = see(FRI)
  const u = undoN(1); const a = [dels(FRI), list(FRI).length]; const u2 = undoN(1); const b = [dels(FRI), list(FRI).length, order(FRI)]
  const r = redoN(2); report('7b', u, a, u2, b, r, dels(FRI), list(FRI), now.list)
  expect({ u, a, u2, b, r }).toEqual({ u: ['ok'], a: [2, 2], u2: ['ok'], b: [1, 1, 'BRIEF TAIL'], r: ['ok', 'ok'] })
  expect(see(FRI)).toEqual(now)
})
it('7c a crossed meeting beside a deleted one: what the marks and "To go out" say, and Undo to the start', () => {
  start(); meeting('own'); meeting('own2'); lay(FRI, ['BRIEF', 'own', 'own2', 'TAIL']); publish(FRI)
  const P = [see(FRI)]; const s0 = steps()
  cross(FRI, 'own'); P.push(see(FRI)); const c1 = [dels(FRI), list(FRI)]
  removeInput(inp('own2')); P.push(see(FRI)); const c2 = [dels(FRI), list(FRI)]
  signBox(FRI); P.push(see(FRI))
  report('7c', c1, c2)
  const n = steps() - s0; expect(n).toBe(3)
  for (let i = n - 1; i >= 0; i--) { expect(undoN(1)).toEqual(['ok']); expect(diff(see(FRI), P[i]), `back at ${i}`).toEqual([]) }
  for (let i = 1; i <= n; i++) { expect(redoN(1)).toEqual(['ok']); expect(diff(see(FRI), P[i]), `again at ${i}`).toEqual([]) }
})
it('7d the other order: the meeting deleted first, then the other crossed, then TAIL deleted by hand; Undo and Redo step by step', () => {
  start(); meeting('own'); meeting('own2'); lay(FRI, ['BRIEF', 'own', 'own2', 'TAIL']); publish(FRI)
  const P = [see(FRI)], s0 = steps()
  removeInput(inp('own2')); P.push(see(FRI)); cross(FRI, 'own'); P.push(see(FRI)); delHand(FRI, 'TAIL'); P.push(see(FRI))
  report('7d', P.map(p => p.marks.pending), P[3]!.list)
  const n = steps() - s0; expect(n).toBe(3); expect(dels(FRI)).toBe(3)
  for (let i = n - 1; i >= 0; i--) { expect(undoN(1)).toEqual(['ok']); expect(diff(see(FRI), P[i]), `back at ${i}`).toEqual([]) }
  for (let i = 1; i <= n; i++) { expect(redoN(1)).toEqual(['ok']); expect(diff(see(FRI), P[i]), `again at ${i}`).toEqual([]) }
})

/* 8. ORDER after Accept forgot a neighbour's place */
it('8 s1 and s2 side by side on Thursday both re-dated to Friday, Thursday signed; an item put at the top of Thursday; s1 crossed, stretched and Accepted on Friday; s2 dated back to Thursday: it stands where it stood, after BRIEF', () => {
  start(); meeting('s1', { date: 'Jul 16' }); meeting('s2', { date: 'Jul 16' }); lay(THU, ['BRIEF', 's1', 's2', 'TAIL']); lay(FRI, ['BRIEF'])
  writeInputs(() => { re('s1', 'Jul 17'); re('s2', 'Jul 17') }); signBox(THU)
  commitSchedVoid(SCHED_TYPES.mutate, () => { day(THU).ground = [{ prog: 'NEW', str: '06:00', end: '07:00', who: A, more: [], rmks: '' }, ...day(THU).ground] })
  cross(FRI, 's1'); writeInputs(() => re('s1', 'Jul 16', 'Jul 17')); accept(FRI, 's1')
  writeInputs(() => re('s2', 'Jul 16'))
  report('8', both())
  expect(both()).toEqual(['NEW BRIEF s2 TAIL', 'BRIEF s1'])
})

/* 9. THE CASE THE DESIGN SAYS IS NOT BUILT: a parked plan of Thursday calls the row back from Friday. What is lost? */
it('9 Thursday Plan B parked with the place; the meeting Accepted on Friday; Plan B opened, then Plan A again, then Undo of both', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  writeInputs(() => re('own', 'Jul 17')); signBox(THU)
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(THU) }); const [a, b] = dayDrafts(THU); HOOKS.editMode = () => true
  cross(FRI, 'own'); writeInputs(() => re('own', 'Jul 16', 'Jul 17')); accept(FRI, 'own')
  const P0 = both(); expect(P0).toEqual(['BRIEF TAIL', 'BRIEF TAIL own'])
  const parked = curDraftId(THU) === a!.id ? b! : a!, live = curDraftId(THU)!
  switchDraft(THU, parked.id); const p1 = both(); signBox(FRI)
  switchDraft(THU, live); const p2 = both()
  const u = undoN(3); report('9', P0, p1, p2, u, both())
  expect(p2, 'back on the first plan: Friday has it again').toEqual(P0)
  expect({ u, b: both() }).toEqual({ u: ['ok', 'ok', 'ok'], b: P0 })
  expect(p1, 'KNOWN: the parked plan takes it to Thursday').toEqual(P0)
})
