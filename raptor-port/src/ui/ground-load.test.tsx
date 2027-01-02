// @vitest-environment jsdom
/* A VERSION LOADED, AND WHOSE LINE IS A ROW (D4781, D4882): what stood on another week's day as the day went out, one rejected, one filed since. By the
   app's own controls. The first four are the fresh Opus's who checked the design, 31 Dec 26. Turned 1 Jan 27 (his "Yes" to Question 8, changing D98 and
   D363): a load leaves every filed input where it stands. Until then it took J2 back to last Friday, brought back the rejected one of J3 and J4, and
   took one filed since off. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { curDraftId, dayDrafts, dayFromPlan } from '../engine/drafts'
import { INPUTS } from '../engine/inputs'
import { dayCurVer, daySnapOf } from '../engine/publish'
import * as K from '../test-support/ground-load-kit'
const { WED, THU, FRI, file, span, card, line, pub, amend, ver, load, go, drag, pend, where, names, inp } = K
useMsqWorld(); useFriday()
const wipe = async () => { for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI) }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await wipe() })
afterEach(async () => { await go(FRI) })
const day = () => names(DAYS[FRI]), out = () => names(daySnapOf(FRI, dayCurVer(FRI))?.d)

for (const who of ['saber', 'hunter', 'kestrel'] as const) {
  const man = who === 'kestrel' ? 'osp9' : 'pike'
  const start = async () => { if (who === 'kestrel') { signInAs('kestrel'); await wipe() } else as(who, 7); await line(FRI, 'BASE', '11:00') }
  it(`J1 ${who}: filed last Friday to this Friday, this Friday goes out, made this Friday only, the version out loaded: it stays on Friday, waiting`, async () => {
    await start(); await file([man], -3, FRI); await pub(FRI); expect([day(), pend(FRI)]).toEqual(['BASE.', 0])
    await span(FRI); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1])
    await load(FRI, ver(FRI)); expect.soft([where(), day(), pend(FRI)]).toEqual(['Jul 17', 'REVIEW BASE.', 1])
    await amend(FRI); expect.soft([inp().acc, out()]).toEqual(['g', 'REVIEW BASE.'])
  })
  it(`J2 ${who}: the same meeting rejected last Friday and accepted on this Friday, the version out loaded: it stays on this Friday`, async () => {
    await start(); await file([man], -3, FRI); await pub(FRI); await card('x', -3); await card('g', FRI); expect([where(), pend(FRI)]).toEqual(['Jul 17', 1])
    await load(FRI, ver(FRI)); expect([where(), day(), pend(FRI)]).toEqual(['Jul 17', 'REVIEW BASE.', 1])
  })
}
it('J2 inside one week, for comparison: Wednesday to Friday', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], WED, FRI); await pub(FRI); await card('x', WED); await card('g', FRI); await load(FRI, ver(FRI)); expect([where(), day(), pend(FRI)]).toEqual(['Jul 17', 'REVIEW BASE.', 1])
})
const kept = async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await drag(FRI, 'REVIEW', 'BASE'); await pub(FRI); const o = ver(FRI)
  await card('x', FRI); await span(THU); await load(FRI, o); expect(day()).toBe('BASE.'); expect(await amend(FRI)).toBe(true); expect([out(), pend(FRI)]).toEqual(['BASE.', 0]); return o
}
it('J3 rejected, the version that had it loaded and out: given Friday again it stays off, and so with every version loaded', async () => {
  const o = await kept(); await span(FRI); expect.soft([day(), pend(FRI)]).toEqual(['BASE.', 0])
  for (const v of [ver(FRI), o]) { await load(FRI, v); expect([day(), pend(FRI), inp().acc]).toEqual(['BASE.', 0, 'r']) }
})
it('…and after another change to that day: the load takes that change off, and nothing comes on', async () => {
  await kept(); await span(FRI); await line(FRI, 'ZED', '12:00'); expect(day()).toBe('BASE. ZED.')
  await load(FRI, ver(FRI)); expect([day(), pend(FRI), inp().acc]).toEqual(['BASE.', 0, 'r'])
})
it('J4 …its meeting accepted on Thursday, then moved to Friday: the load of either version leaves it on', async () => {
  const o = await kept(); await card('g', THU); await span(FRI); expect(day()).toBe('REVIEW BASE.')
  await load(FRI, ver(FRI)); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1])
  await load(FRI, o); expect([day(), pend(FRI)], 'the order is that version\'s (D4885)').toEqual(['BASE. REVIEW', 1])
})
/* one rejected and the day out so, then handled by a scheduler: loading the version that is out, or the one before it, leaves it as he left it */
const off = async () => { await line(FRI, 'BASE', '11:00'); await pub(FRI); await file(['pike'], FRI); expect(await amend(FRI)).toBe(true); await card('x', FRI); expect(day()).toBe('BASE.'); expect(await amend(FRI)).toBe(true); expect([out(), day(), pend(FRI)]).toEqual(['BASE.', 'BASE.', 0]) }
it.each(['accepted', 'accepted, then rejected', 'nothing'])('out without it, since then %s: the version that is out loaded leaves it so', async how => {
  await off(); if (how !== 'nothing') { await card('g', FRI); expect(day()).toBe('REVIEW BASE.') } if (how === 'accepted, then rejected') { await card('x', FRI); expect(day()).toBe('BASE.') }
  const on = how === 'accepted', is = on ? ['REVIEW BASE.', 1] : ['BASE.', 0]
  await line(FRI, 'ZED', '12:00'); await load(FRI, ver(FRI)); expect([day(), pend(FRI), inp().acc]).toEqual([...is, on ? 'g' : 'r']); await K.undo(); await K.redo(); expect([day(), pend(FRI)]).toEqual(is)
  if (!on) await card('g', FRI); expect([day(), pend(FRI)]).toEqual(['REVIEW BASE.', 1])
})
/* A FILING SAVES NO DAY, so no saved day says where its line is. It stands on the day it starts all the same, and that is its one line (D175): on a later
   day of it, in another week, the card says so and offers no Accept */
it('one from this Friday to next Monday, no day saved with it: next Monday\'s card says where its line is, and takes no second one', async () => {
  await go(7); await file(['pike'], FRI, 7); await go(7); expect(where()).toBe('Jul 17')
  expect(K.cardHTML(7).textContent).toBe('On Fri 17 Jul'); expect(await card('g', 7)).toBe(false); expect(where()).toBe('Jul 17')
})
it('a version never keeps an arrival number', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI)
  const mine = () => daySnapOf(FRI, dayCurVer(FRI))!.inp[inp().iid]
  expect(typeof inp().came.t).toBe('string'); expect('came' in mine()).toBe(false)
  await card('x', FRI); expect(await amend(FRI)).toBe(true); expect('came' in mine()).toBe(false)
})
/* A NEW TIME MOVES NO LINE, ON ANY PLAN (D4882; the walk, 2 Jan 27, case 3-11): an input that came on while a plan was parked goes onto that plan at the time it
   came with, though it has been given another since: where it stands does not hang on when somebody last picked the plan */
it.each(['rejected and accepted', 'filed'])('%s on one plan, then given a new time: on the plan picked after, it stands where it came, with the new time', async how => {
  await go(FRI); await line(FRI, 'MIDDLE', '09:00'); if (how !== 'filed') await file(['pike'], FRI)
  await line(FRI, 'LUNCH', '11:00'); const b = await K.copyPlan(FRI), a = K.plans(FRI).find(x => x !== b)!
  if (how === 'filed') await file(['pike'], FRI); else { await card('x', FRI); await card('g', FRI) }
  const rows = () => K.names(K.sheet(FRI)), str = () => K.sheet(FRI).ground.find((g: any) => g.src).str
  expect(rows()).toBe('MIDDLE. REVIEW LUNCH.')
  await K.save({ sTime: '07:00', eTime: '08:00' }); expect([rows(), str()]).toEqual(['MIDDLE. REVIEW LUNCH.', '07:00'])
  const parked = () => dayDrafts(FRI).find((x: any) => String(x.id) !== String(curDraftId(FRI)))!
  const look = () => dayFromPlan(FRI, parked().d, parked()).day.ground.find((g: any) => g.src).str
  expect(look()).toBe('07:00')
  for (const p of [a, b, a]) { await K.plan(FRI, p); expect([rows(), str(), look()]).toEqual(['MIDDLE. REVIEW LUNCH.', '07:00', '07:00']) }
  await K.undo(3); expect([rows(), str()]).toEqual(['MIDDLE. REVIEW LUNCH.', '07:00'])
  await K.undo(); expect([rows(), str()]).toEqual(['MIDDLE. REVIEW LUNCH.', '09:00'])
})
/* …AND BY THE TIMES THE OTHERS HAD AS IT CAME (2 Jan 27): of two that came on, one given a new time between or after, a pick changes no place */
it.each([['both while it was parked, the first given its new time before the second came', false, true], ['the first on both plans, given its new time after the second came', true, false]] as const)('two that came on, %s: the plan picked after stands as the live day, and nothing waits', async (_, onBoth, before) => {
  await go(FRI); if (onBoth) await file(['pike'], FRI); const b = await K.copyPlan(FRI), a = K.plans(FRI).find(x => x !== b)!
  if (!onBoth) await file(['pike'], FRI); const later = () => K.save({ sTime: '11:00', eTime: '12:00' })
  if (before) expect(await later()).toBe(true); await file(['rocky'], FRI, FRI, 'Sync', 10); if (!before) expect(await later()).toBe(true)
  const was = before ? 'SYNC REVIEW' : 'REVIEW SYNC', rows = () => names(DAYS[FRI]); expect(rows()).toBe(was)
  await pub(FRI); for (const p of [a, b, a]) { await K.plan(FRI, p); expect([rows(), pend(FRI)]).toEqual([was, 0]) }
  await K.undo(3); expect([rows(), pend(FRI)]).toEqual([was, 0])
})
it('a version loaded that never had it: by its time now, not the one it came with', async () => {
  await go(FRI); await line(FRI, 'MAP', '09:00'); await pub(FRI); const v = ver(FRI); await file(['pike'], FRI, FRI, 'Review', 8)
  expect(await K.save({ sTime: '11:00', eTime: '12:00' })).toBe(true); expect(day()).toBe('REVIEW MAP.'); await drag(FRI, 'REVIEW', 'MAP'); expect(day()).toBe('MAP. REVIEW')
  expect(await amend(FRI)).toBe(true); await K.txt(`gr:${FRI}.0.prog`, 'CHART'); await load(FRI, v); expect([day(), pend(FRI)]).toEqual(['MAP. REVIEW', 0])
})
it('…given the new time first and then rejected and accepted: at the new time on both', async () => {
  await go(FRI); await line(FRI, 'MIDDLE', '09:00'); await file(['pike'], FRI); const b = await K.copyPlan(FRI), a = K.plans(FRI).find(x => x !== b)!
  await K.save({ sTime: '07:00', eTime: '08:00' }); expect(K.names(K.sheet(FRI))).toBe('MIDDLE. REVIEW')
  await card('x', FRI); await card('g', FRI); expect(K.names(K.sheet(FRI))).toBe('REVIEW MIDDLE.')
  await K.plan(FRI, a); expect(K.names(K.sheet(FRI))).toBe('REVIEW MIDDLE.')
})
