// @vitest-environment jsdom
/* A LOAD LEAVES THE FILED INPUTS ALONE (his "Yes" of 1 Jan 27, Question 8; D4882, D4781, D4783): loading a published version onto the working copy puts no
   input on a day and takes none off, on that day or any other; the box beside it names each one the version had that is now off (ui/leftout.ts). By the
   app's own controls. F1 to F8 are the fresh reader's of 31 Dec 26 (each took a meeting off another day or put one back on it), "deleted since" and
   the traps are the design's readers'. After EVERY load here (`load`, below): no input's filing, place or arrival changed, no other day's rows or
   count, and the version's own stored sheet is byte for byte what it was. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { addDayTpl } from '../engine/daytpl'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { oilEarnedWork, oilEvidenceOf } from '../engine/oilev'
import { dayCurVer, daySnapOf } from '../engine/publish'
import { writeInputs } from '../state/store'
import * as K from '../test-support/ground-load-kit'
import { pickDayTpl } from './board'
const { TUE, THU, FRI, SAT, file, card, line, pub, amend, ver, go, pend, where, names, inp, span, save, del, undo, redo } = K
useMsqWorld(); useFriday()

let was: any
const wipe = async () => { for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI) }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await wipe(); was = HOOKS.toast; HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = was; await go(FRI) })

const day = (n = FRI) => names(K.sheet(n))
const filings = () => JSON.stringify((INPUTS as any[]).map(r => [r.iid, r.acc || '', r.odGround ? 'o' : '', r.came === undefined ? '' : r.came && r.came.t, r.date, r.endDate || '', r.s, r.e]))
const others = (n: number) => (DAYS as any[]).map((d, di) => (di === K.ix(n) ? [] : [pend(di), ...(d.ground || []).map((g: any) => JSON.stringify({ ...g, rid: '' }))]))   // (the id of a line no day is saved with yet is worked out anew at every press on the week)
/** a version loaded by its button, and what the rule holds of every load */
const load = async (n: number, v: string) => {
  await go(n); const f = filings(), o = others(n), s = JSON.stringify(daySnapOf(K.ix(n), v))
  const r = await K.load(n, v)
  expect(filings(), 'no input changed').toBe(f); expect(others(n), 'no other day changed').toEqual(o); expect(JSON.stringify(daySnapOf(K.ix(n), v)), 'the version is as it was').toBe(s)
  return r
}
const issued = (n = FRI) => names(daySnapOf(K.ix(n), dayCurVer(K.ix(n)))?.d)

/* ---- the fresh reader's finds ---- */
it('F1a off Thursday and out so, accepted on Friday, Friday out with it: Thursday\'s own version loaded leaves Friday alone', async () => {
  await line(THU, 'BASE', '11:00'); await file(['pike'], THU, FRI); await pub(THU); await card('x', THU); expect(await amend(THU)).toBe(true)
  await card('g', FRI); await pub(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
  await line(THU, 'NEW', '13:00'); await load(THU, ver(THU)); expect([where(), pend(FRI), day(THU)]).toEqual(['Jul 17', 0, 'BASE.'])
})
it('F1b two weeks: off Friday and out so, Monday out, accepted on Friday and out: Monday\'s own version loaded leaves last Friday alone', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, 7); await pub(FRI); await card('x', FRI); expect(await amend(FRI)).toBe(true)
  await line(7, 'KIT', '11:00'); await pub(7); await card('g', FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 1]); expect(await amend(FRI)).toBe(true)
  await line(7, 'NEW', '13:00'); await load(7, ver(7)); await go(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
})
it('F2 Thursday to Friday, rejected, out so, accepted on Thursday: the version that is out, loaded, leaves it on, one waiting', async () => {
  await line(THU, 'BASE', '11:00'); await file(['pike'], THU, FRI); await pub(THU); await card('x', THU); expect(await amend(THU)).toBe(true); await card('g', THU); expect([where(), pend(THU)]).toEqual(['Jul 16', 1])
  const r = await load(THU, ver(THU)); expect([r.discard, r.after, day(THU), where()]).toEqual([0, 1, 'REVIEW BASE.', 'Jul 16'])
})
it('F5 a Saturday meeting out in AL1, the Original loaded and out as AL2: it is still on the day it earns him OIL for; rejected and out, it earns nothing', async () => {
  await line(SAT, 'BASE', '11:00'); await pub(SAT); const o = ver(SAT); await file(['pike'], SAT); writeInputs(() => { inp().oil = { [K.iso(SAT)]: 1 } }); await K.settle(); await amend(SAT)
  const paid = () => { const s: any = daySnapOf(SAT, dayCurVer(SAT)); return [(oilEarnedWork(s.d, s.d.oilev).pike || []).length, (oilEarnedWork(DAYS[SAT], oilEvidenceOf(SAT)).pike || []).length] }
  await load(SAT, o); expect([day(SAT), pend(SAT)]).toEqual(['REVIEW BASE.', 0]); expect(paid()).toEqual([1, 1])
  await card('x', SAT); await amend(SAT); expect([where(), pend(SAT), paid()]).toEqual(['-', 0, [0, 0]])
})
it.each([['F7', 7], ['F7b', SAT]] as const)('%s Friday to a later day, on Friday; both out; rejected on Friday, out so; that later day\'s own version loaded: it stays rejected, off Friday', async (_n, m) => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, m); await pub(FRI); await line(m, 'KIT', '11:00'); await pub(m)
  await card('x', FRI); expect(await amend(FRI)).toBe(true); expect([where(), pend(FRI), inp().acc]).toEqual(['-', 0, 'r'])
  await line(m, 'NEW', '13:00'); await load(m, ver(m)); await go(FRI); expect([where(), pend(FRI), inp().acc]).toEqual(['-', 0, 'r'])
})
it('F8 Friday to next Monday, rejected; Monday goes out so; accepted on Friday and out; Monday\'s own version loaded: it stays on Friday', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, 7); await card('x', FRI); await line(7, 'KIT', '11:00'); await pub(7); await card('g', FRI); await pub(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
  await line(7, 'NEW', '13:00'); await load(7, ver(7)); await go(FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 0])
})

/* ---- one off the day stays off ---- */
const start = async (b = FRI) => { await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, b); await pub(FRI); expect(day()).toBe('REVIEW BASE.') }
const OFF: Array<[string, () => Promise<unknown>]> = [['deleted', () => del()], ['rejected', () => card('x', FRI)], ['made a leave', () => save({ type: 'OL', title: '' })], ['moved to Thursday', () => span(THU)], ['moved to next Friday', () => span(11)]]
it.each(OFF)('%s since: the version out, loaded, does not bring it back; the next amendment goes out without it', async (_how, off) => {
  await start(); await off(); expect(day()).toBe('BASE.'); const n = pend(FRI), r = await load(FRI, ver(FRI)); expect([r.discard, day(), pend(FRI)]).toEqual([0, 'BASE.', n]); expect(n).toBeGreaterThan(0)
  expect(await amend(FRI)).toBe(true); expect([day(), issued(), pend(FRI)]).toEqual(['BASE.', 'BASE.', 0])
})
it.each(OFF)('%s since, with a line typed beside: the load takes the line, counts one edit, and the input stays off', async (_how, off) => {
  await start(); await off(); const n = pend(FRI); await line(FRI, 'NEW', '13:00'); const r = await load(FRI, ver(FRI)); expect([r.discard, day(), pend(FRI)]).toEqual([1, 'BASE.', n])
})
it('put under Unavailable (an Other), then the version out loaded: it stays there', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, FRI, 'Review', 9, { type: 'Other' }); await pub(FRI); expect(day()).toBe('REVIEW BASE.')
  await card('x', FRI); await card('u', FRI); expect([day(), inp().acc]).toEqual(['BASE.', 'u']); await load(FRI, ver(FRI)); expect([day(), inp().acc]).toEqual(['BASE.', 'u'])
})
it('ALL AVAIL rejected since: it stays off the Common Programme', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['allavail'], FRI); await pub(FRI); expect(day()).toContain('REVIEW'); await card('x', FRI); await load(FRI, ver(FRI)); expect([day(), inp().acc]).toEqual(['BASE.', 'r'])
})

/* ---- one on the day stays on, as it now is ---- */
it('one accepted since: the older version loaded leaves it on, at its time, and the version out holds it: nothing waits', async () => {
  await line(FRI, 'BASE', '11:00'); await line(FRI, 'LATE', '15:00'); await pub(FRI); const o = ver(FRI); await file(['pike'], FRI, FRI, 'Review', 13); await amend(FRI)
  await line(FRI, 'NEW', '16:00'); const r = await load(FRI, o); expect([r.discard, day(), pend(FRI)]).toEqual([1, 'BASE. REVIEW LATE.', 0])
})
/* …and every one the version has goes to its place there, for the order is the version's (D4885), so nothing is left waiting for it (D98): one that left and
   came back too, whether or not somebody dragged it back first (the plan's two readers, 1 Jan 27) */
const dragged = async (type = 'Meeting', b = FRI) => { await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, b, 'Review', 9, { type }); await K.drag(FRI, 'REVIEW', 'BASE'); expect(day()).toBe('BASE. REVIEW'); await pub(FRI) }
const AGAIN: Array<[string, () => Promise<unknown>, string?, number?]> = [
  ['rejected and accepted again', async () => { await card('x', FRI); await card('g', FRI) }],
  ['moved to Thursday and back', async () => { await span(THU); await span(FRI) }],
  ['made a leave and a meeting again', async () => { await save({ type: 'OL', title: '' }); const r = (INPUTS as any[])[0]; const { commitInput, draftOf } = await import('./inputedit'); commitInput(r, { ...draftOf(r), type: 'Meeting', title: 'Review', allday: false, s: 540, e: 600 } as any, ['pike']); await K.settle(); if (inp().acc === 'r' || !where().includes('Jul 17')) await card('g', FRI) }],
  ['put under Unavailable and back', async () => { await card('x', FRI); await card('u', FRI); await card('x', FRI); await card('g', FRI) }, 'Other'],
  ['one of two days, accepted again', async () => { await card('x', FRI); await card('g', FRI) }, 'Meeting', SAT],
]
it.each(AGAIN)('%s since, the version out loaded: it is where the version has it, none waiting', async (_how, again, type, b) => {
  await dragged(type, b); await again(); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1]); const at = where()
  const r = await load(FRI, ver(FRI)); expect([r.discard, day(), pend(FRI), where()]).toEqual([1, 'BASE. REVIEW', 0, at])
  await undo(); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1]); await redo(); expect([day(), pend(FRI)]).toEqual(['BASE. REVIEW', 0])
})
it.each(AGAIN)('%s since and dragged back, a line typed, the version out loaded by another: none waiting, and loaded again it is already there', async (_how, again, type, b) => {
  await dragged(type, b); await again(); await K.drag(FRI, 'REVIEW', 'BASE'); expect([day(), pend(FRI)]).toEqual(['BASE. REVIEW', 0]); await line(FRI, 'NEW', '13:00'); as('hunter', 9)
  for (const n of [1, 0]) { const r = await load(FRI, ver(FRI)); expect([r.discard, day(), pend(FRI)]).toEqual([n, 'BASE. REVIEW', 0]) }
})
it('an older version, the input rejected, out without it, and accepted since: at that version\'s place; a plan picked still has it at its time (D4882)', async () => {
  await dragged(); const o = ver(FRI), a = await K.copyPlan(FRI), b = K.plans(FRI).find(x => x !== a)!; await card('x', FRI); expect(await amend(FRI)).toBe(true); await card('g', FRI); expect(day()).toBe('REVIEW BASE.')
  await K.plan(FRI, b); expect(day()).toBe('REVIEW BASE.'); await load(FRI, o); expect(day()).toBe('BASE. REVIEW')
})
it('accepted again with a new time: it keeps the new time at the version\'s place, the time alone waiting', async () => {
  await dragged(); await card('x', FRI); await card('g', FRI); await K.txt(`gr:${FRI}.0.str`, '09:30'); await load(FRI, ver(FRI)); expect([day(), pend(FRI), (DAYS[FRI] as any).ground[1].str]).toEqual(['BASE. REVIEW', 1, '09:30'])
})
it('dragged since, still on: the version\'s own order comes back', async () => {
  await start(); await K.drag(FRI, 'REVIEW', 'BASE'); expect(day()).toBe('BASE. REVIEW'); const r = await load(FRI, ver(FRI)); expect([r.discard, day(), pend(FRI)]).toEqual([1, 'REVIEW BASE.', 0])
})
it('its time, its people and its remark changed since: they stay, waiting, none discarded', async () => {
  await start(); await K.txt(`gr:${FRI}.0.str`, '09:30'); await save({}, 'Review', ['pike', 'basher']); await K.txt(`gr:${FRI}.0.rmks`, 'Bring maps'); const row = JSON.stringify((DAYS[FRI] as any).ground[0]), n = pend(FRI)
  expect(n).toBeGreaterThan(0); const r = await load(FRI, ver(FRI)); expect([r.discard, r.after]).toEqual([0, n]); expect(JSON.stringify((DAYS[FRI] as any).ground[0])).toBe(row)
})
it('one of three days, each day loaded in turn: it stands where it stood', async () => {
  for (const n of [THU, FRI, SAT]) await line(n, 'BASE', '11:00')
  await file(['pike'], THU, SAT); for (const n of [THU, FRI, SAT]) await pub(n)
  expect(where()).toBe('Jul 16'); for (const n of [THU, FRI, SAT]) { await line(n, 'NEW', '13:00'); await load(n, ver(n)); expect(where()).toBe('Jul 16') }
  await card('x', THU); for (const n of [THU, FRI, SAT]) { await load(n, ver(n)); expect(where()).toBe('-') }
  await card('g', FRI); for (const n of [THU, FRI, SAT]) { await load(n, ver(n)); expect(where()).toBe('Jul 17') }
})
it('the other squadron\'s own admin loads his Friday: 142\'s input is as it was, his own stays off', async () => {
  await start(); signInAs('kestrel'); await wipe(); await line(FRI, 'KIT', '11:00'); await file(['osp9'], FRI, FRI, 'Brief'); await pub(FRI); await card('x', FRI, 'Brief'); await load(FRI, ver(FRI)); expect([day(), inp('Brief').acc]).toEqual(['KIT.', 'r'])
  as('saber', 7); await go(FRI); expect([day(), inp().acc]).toEqual(['REVIEW BASE.', 'g'])
})

/* ---- beside Undo, plans and itself ---- */
it('a load, its Undo, its Redo; then a plan picked and left: the input is off all along', async () => {
  await start(); const a = await K.copyPlan(FRI); await card('x', FRI); await line(FRI, 'NEW', '13:00'); const before = day(); await load(FRI, ver(FRI)); expect(day()).toBe('BASE.')
  await undo(); expect([day(), inp().acc]).toEqual([before, 'r']); await redo(); expect([day(), inp().acc]).toEqual(['BASE.', 'r'])
  const b = K.plans(FRI).find(x => x !== a)!; await K.plan(FRI, b); expect([day(), inp().acc]).toEqual(['BASE.', 'r']); await K.plan(FRI, a); expect(day()).toBe('BASE.')
})
it('loaded twice: the second changes nothing', async () => {
  await start(); await del(); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); const d = JSON.stringify(DAYS[FRI]); await load(FRI, ver(FRI)); expect(JSON.stringify(DAYS[FRI])).toBe(d); expect(day()).toBe('BASE.')
})
it('a load, unpublished, published again: the Original goes out without it', async () => {
  await start(); await card('x', FRI); await load(FRI, ver(FRI)); expect(await K.unpub(FRI)).toBe(true); expect([day(), pend(FRI)]).toEqual(['BASE.', -1]); await pub(FRI); expect(issued()).toBe('BASE.')
})

/* ---- an overseas duty on the Ground Programme (D1393): nothing lands it again, so nothing may lift it (the design's reader, trap 2) ---- */
const duty = async (a: number, b: number) => { await file(['pike'], a, b, 'Trip', 9, { type: 'OD', title: '', allday: true }); return (INPUTS as any[]).find(r => r.type === 'OD') }
const stands = (iid: string) => (DAYS as any[]).filter(d => (d.ground || []).some((g: any) => g.src === iid)).map(d => d.dt).join()
it('an overseas duty moved onto the Ground Programme since stays there through a load of each of its days', async () => {
  for (const n of [THU, FRI]) { await line(n, 'BASE', '11:00'); await pub(n) }
  const { iid } = await duty(THU, FRI), at = () => { const r = (INPUTS as any[]).find(y => y.iid === iid); return [stands(iid), r.acc, r.odGround] }
  await go(THU); K.fob(THU, (INPUTS as any[]).find(y => y.iid === iid), 'g'); await K.settle(); expect(at()).toEqual(['Jul 16', 'g', true])
  for (const n of [THU, FRI]) { await line(n, 'NEW', '13:00'); await load(n, ver(n)); expect(at()).toEqual(['Jul 16', 'g', true]) }
})
it('a plan switch, a template and Undo change no filing nobody pressed: a meeting, an overseas duty, one of another week, one rejected', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await file(['basher'], -3, FRI, 'Course'); await file(['basher'], FRI, FRI, 'Lecture'); await card('x', FRI, 'Lecture')
  const { iid } = await duty(FRI, SAT); await go(FRI); K.fob(FRI, (INPUTS as any[]).find(y => y.iid === iid), 'g'); await K.settle()
  const f = filings(), same = (w: string) => { expect(filings(), w).toBe(f); expect([where('Course'), stands(iid), where()], w).toEqual(['Jul 10', 'Jul 17', 'Jul 17']) }
  const a = await K.copyPlan(FRI); same('a copy'); await line(FRI, 'NEW', '13:00'); await K.plan(FRI, K.plans(FRI).find(x => x !== a)!); same('a switch'); await undo(); same('its Undo'); await redo(); same('its Redo'); await K.plan(FRI, a); same('and back')
  await go(TUE); const t = addDayTpl(TUE, 'Quiet')!; await go(FRI); expect(pickDayTpl(FRI, t.id)).toBe('applied'); await K.settle(); same('a template'); await undo(); same('its Undo'); await redo(); same('its Redo'); await undo(3); same('three Undos'); await redo(3); same('three Redos')
})
it('a day not published has no version to load', async () => { await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); const d = day(); await load(FRI, '2026-07-17#0'); expect(day()).toBe(d) })
