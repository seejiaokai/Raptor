// @vitest-environment jsdom
/* A MEETING MOVED AWAY AND BACK IS THE SAME LINE OF THE DAY THAT WENT OUT, WHATEVER ELSE WAS SAVED BETWEEN (D98, D4165; a blind reader's, 1 Jan 27). A
   landing was named by its input alone, so while the day it had been moved to still held that name in its saved copy the line came home under another:
   an unchanged Friday read "2 pending" and could be amended, a change of order beside a new time went uncounted, and loading the other day changed
   Friday's count. A landing is named by its input and its day (engine/overlay.ts landedRid). The last cases: what its line is marked with. */
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, said, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, daySnapOf } from '../engine/publish'
import { workedDays } from '../engine/weekctx'
import { loadWeek } from '../state/store'
import * as K from '../test-support/ground-load-kit'
const { WED, THU, FRI, SAT, file, card, line, pub, amend, ver, go, load, pend, span, undo, redo, inp, save, drag, names, sheet, discard, ix } = K
useMsqWorld(); useFriday()
const wipe = async () => { for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI) }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await wipe() })

const day = (n = FRI) => names(sheet(n)), rid = (n: number) => sheet(n).ground.find((g: any) => g.src === inp().iid)?.rid
const start = async (turned = false) => { await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); if (turned) await drag(FRI, 'REVIEW', 'BASE'); await pub(FRI); expect(day()).toBe(turned ? 'BASE. REVIEW' : 'REVIEW BASE.') }
/** how Friday is saved without it, how the other day is saved with it */
const LEFT: Array<[string, () => Promise<unknown>]> = [['loaded', () => load(FRI, ver(FRI))], ['given a line that is taken off again', async () => { await line(FRI, 'X', '15:00'); await undo(4) }], ['left alone', async () => {}]]
const AWAY: Array<[string, number]> = [['Thursday', THU], ['Saturday', SAT], ['next Monday', 7], ['last Friday', -3]]
for (const [how, left] of LEFT) for (const [where, n] of AWAY) it(`moved to ${where}, Friday ${how}, a line typed there, moved back: nothing waits, nothing goes out, and a load leaves it so`, async () => {
  await start(); await span(n); await go(FRI); expect(pend(FRI)).toBe(1); await left(); expect(day()).toBe('BASE.'); await line(n, 'THERE', '13:00'); await go(FRI); await span(FRI)
  expect([day(), pend(FRI), discard(FRI), said()]).toEqual(['REVIEW BASE.', 0, 0, []]); await load(FRI, ver(FRI)); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 0])
  await undo(); await redo(); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 0]); await go(7); await go(FRI); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 0])
})
it('a new time and the order it now stands in are two changes, before and after the other day is loaded, and both go out', async () => {
  await line(THU, 'KIT', '11:00'); await pub(THU); const t = ver(THU); await start(true); await span(THU); await load(FRI, ver(FRI)); await line(THU, 'THERE', '13:00'); await span(FRI); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1])
  await K.txt(`gr:${FRI}.0.str`, '09:30'); await go(FRI); const was = [pend(FRI), said().filter(x => x.where.startsWith('Ground')).length]; expect(was[0]).toBe(2)
  await load(THU, t); await go(FRI); expect(pend(FRI)).toBe(2); expect(await amend(FRI)).toBe(true); expect([(SCHED.als as any[]).at(-1)?.units, K.issued(FRI)]).toEqual([2, 'REVIEW BASE.'])
})
it('the other day published while it stood there: loading that day leaves Friday\'s count, row and name', async () => {
  await line(THU, 'KIT', '08:00'); await start(); await span(THU); await pub(THU); const t = ver(THU); await line(FRI, 'X', '15:00'); await span(FRI); const was = [day(), pend(FRI), rid(FRI)]; expect(was[1]).toBe(1)
  await line(THU, 'THERE', '13:00'); await load(THU, t); await go(FRI); expect([day(), pend(FRI), rid(FRI)]).toEqual(was); expect(rid(THU)).toBe(undefined)
})
it('one of three days, off and on again on each in turn: a name of its own on each day, the same each time', async () => {
  for (const n of [THU, FRI, SAT]) await line(n, 'BASE', '11:00')
  await file(['pike'], THU, SAT); const seen = new Map<number, string>()
  for (const n of [THU, FRI, SAT, FRI, THU, SAT]) { await card('x', n); await card('g', n); await line(n, 'L', '14:00'); const r = rid(n); expect(r).toBeTruthy(); expect(seen.get(n) ?? r).toBe(r); seen.set(n, r) }
  expect(new Set(seen.values()).size).toBe(3)
})
it('its name is the same whichever year is on screen as its week is read: July from a week of 2027, 4 January from the week of 28 December', async () => {
  await file(['pike'], -3); const was = rid(-3); expect(was).toBeTruthy(); loadWeek('11/01/2027'); await K.settle(); expect(rid(-3)).toBe(was); await go(-3); expect(rid(-3)).toBe(was)
  loadWeek('28/12/2026'); await K.settle(); await file(['anvil'], FRI, FRI, 'New year', 9, { start: '2027-01-04', end: '2027-01-04' })
  const id = inp('New year').iid, of = (d: any) => d.ground.find((g: any) => g.src === id)?.rid, from = of(workedDays('04/01/2027')[0]); expect(from).toBeTruthy()
  loadWeek('04/01/2027'); await K.settle(); expect(of(DAYS[0])).toBe(from)
})
it.each(['nothing else', 'the Original loaded', 'Plan A picked'])('one filed after the day went out is marked once, on its name, %s, and goes out so', async how => {
  await line(FRI, 'BASE', '11:00'); if (how[0] === 'P') await K.copyPlan(FRI); await pub(FRI); await file(['pike', 'shaft'], FRI); const id = rid(FRI)
  const marks = (m: any) => Object.keys(m).filter(k => k.includes(id)).map(k => k.split(id)[1]).sort(); expect(marks(SCHED.pending)).toEqual(['.prog'])
  if (how[0] === 't') { await line(FRI, 'X', '13:00'); await load(FRI, ver(FRI)) }
  if (how[0] === 'P') await K.plan(FRI, K.plans(FRI)[0]!)
  expect([day(), pend(FRI), marks(SCHED.pending)]).toEqual(['REVIEW BASE.', 1, ['.prog']]); expect(await amend(FRI)).toBe(true); expect([(SCHED.als as any[]).at(-1)?.units, marks(daySnapOf(ix(FRI), ver(FRI))!.c)]).toEqual([1, ['.prog']])
})
it('two inputs of one person, moved away and back in the other order: each is its own line', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await file(['pike'], FRI, FRI, 'Second', 13); await pub(FRI); await span(WED); await span(WED, WED, 'Second'); await line(WED, 'THERE', '08:00'); await line(FRI, 'X', '15:00'); await span(FRI, FRI, 'Second'); await span(FRI)
  expect([day(), pend(FRI)]).toEqual(['REVIEW BASE. SECOND X.', 1])
})
it('its time changed while it was away: that alone waits', async () => {
  await start(); await span(THU); await line(THU, 'THERE', '13:00'); await line(FRI, 'X', '15:00'); await save({ sTime: '09:30' }); await span(FRI); expect(day()).toBe('REVIEW BASE. X.'); expect(pend(FRI)).toBe(2)
})
