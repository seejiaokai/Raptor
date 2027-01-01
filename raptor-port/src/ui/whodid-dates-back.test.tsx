// @vitest-environment jsdom
/* WHO MOVED A MEETING'S LINE, ITS DATES PUT BACK SINCE (found 2 Jan 27 by the helper that checked the walk's order 3, case 4-20; D4780, D4782). A
   meeting of three days stands on Friday's programme and all three days are out. Its dates are cut to the first two, so its line goes to Wednesday; then
   they are put back, and the line stays where it is. "To go out" said "earlier" on both days: the dates read as they went out, so no line of the input's
   own differs, and the act that moved the line was not asked. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { pastMidnight, PID, signInAs, signOut, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS, inputSpanIso } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { elogLoad } from '../engine/editlog'
import { postOut } from '../leavewar/sync'
import { pendListHTML } from './pendlist'

const { WED, THU, FRI, line, file, card, pub, go, pend, span, undo, redo, on, unpub, save } = K
useMsqWorld(); useFriday()
let toast: any
beforeEach(async () => {
  plainDay(); as('saber', 7); (INPUTS as any[]).splice(0)
  for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() }
  await go(FRI); toast = HOOKS.toast; HOOKS.toast = (() => {}) as any
  await line(WED, 'MAP', '08:00'); await line(THU, 'KIT', '08:00'); await line(FRI, 'EARLY', '08:00')
  on(15, 7, 10); await file([PID.ranger], WED, FRI); on(15, 7, 11); await card('x', WED); on(15, 7, 12); await card('g', FRI)
  on(15, 7, 20); await pub(WED); on(15, 7, 21); await pub(THU); on(15, 7, 22); await pub(FRI)
  as('hunter', 9)
})
afterEach(async () => { HOOKS.toast = toast; await go(FRI) })
const said = (di: number) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return [...d.querySelectorAll('.pl-item')].map(x => (x.textContent || '').replace(/\s+/g, ' ')) }
/** the one line of each day, and who and when it names */
const both = (who: string, when: string) => {
  expect([pend(WED), pend(THU), pend(FRI)]).toEqual([1, 0, 1])
  expect(said(WED)).toEqual([expect.stringContaining(`${who}15/7 ${when}on the programme`)])
  expect(said(FRI)).toEqual([expect.stringContaining(`${who}15/7 ${when}on the programme → on Wednesday's programme`)])
}

it('cut and put back by one person: theirs, at the cut that moved the line', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  both('Hunter', '09:05')
})
it('cut by Hunter, put back by Saber: Hunter moved the line', async () => {
  on(15, 9, 5); await span(WED, THU); as('saber', 10); await span(WED, FRI)
  both('Hunter', '09:05')
})
it('the same after an Undo and a Redo of the cut, and of the putting back', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 6); await undo(); on(15, 9, 7); await redo()
  on(15, 9, 10); await span(WED, FRI); both('Hunter', '09:05')
  on(15, 9, 11); await undo(); on(15, 9, 12); await redo(); both('Hunter', '09:05')
})
it('carried to Tuesday and back by its bar: whoever carried it back put it on Wednesday; off Friday since the first', async () => {
  on(15, 9, 5); await span(1, THU); on(15, 9, 10); await span(WED, FRI)
  expect(said(WED)).toEqual([expect.stringContaining('Hunter15/7 09:10on the programme')])
  expect(said(FRI)).toEqual([expect.stringContaining('Hunter15/7 09:05on the programme → on Wednesday\'s programme')])
})
it('another week, and back', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  await go(7); await go(FRI); both('Hunter', '09:05')
})
it('Friday not out, and its line stood there: on Wednesday, whoever moved it', async () => {
  on(15, 9, 0); expect(await unpub(FRI)).toBe(true)
  on(15, 9, 5); await span(WED, THU); as('saber', 10); await span(WED, FRI)
  expect(pend(WED)).toBe(1); expect(said(WED)).toEqual([expect.stringContaining('Hunter15/7 09:05on the programme')])
})
it('by the member, on his own meeting', async () => {
  signInAs('ranger'); on(15, 9); on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  both('Ranger', '09:05')
})
it('back on Friday by an Undo of it all: nothing waits; cut once more by another: theirs', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI); await undo(2)
  expect([pend(WED), pend(THU), pend(FRI)]).toEqual([0, 0, 0])
  as('saber', 10); on(15, 10, 5); await span(WED, THU); on(15, 10, 10); await span(WED, FRI); both('Saber', '10:05')
})
it('moved by Hunter, then rejected and accepted on Wednesday by Saber: each day, who moved it last', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  as('saber', 10); on(15, 10, 5); await card('x', WED); on(15, 10, 8); await card('g', WED)
  expect(said(WED)[0]).toContain('Saber15/7 10:08'); expect(said(FRI)[0]).toContain('Hunter15/7 09:05')
})
it('its remark changed by Saber since: that is the newest part, and no day says "earlier"', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  as('saber', 10); on(15, 10, 5); await save({ remarks: 'BRING NOTES' })
  expect(said(WED)[0]).toContain('Saber15/7 10:05'); expect(said(FRI)[0]).toContain('Saber15/7 10:05')   // (the remark is a part of both lines)
})
it('the history read back from what was saved: the same', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI); elogLoad()
  both('Hunter', '09:05')
})
/* (the same checker's third find) */
const post = async (d: number) => { expect(postOut(PID.ranger, '2026-07-' + d, 'delete')).toBe(true); await K.settle() }
const night = async () => { signOut(); as('hunter', 9); pastMidnight(); await K.settle() }
it('cut short by a posting out that deletes its one person: whoever set the posting, on both days', async () => {
  as('saber', 8); on(15, 8, 30); await post(16); await night()
  const lines = (di: number) => said(di).filter(x => /on the programme|no longer on this day/.test(x) && !/Conflict/.test(x))
  expect(lines(WED)).toEqual([expect.stringContaining('Saber')]); expect(lines(FRI)).toEqual([expect.stringContaining('Saber')])
})
/** the days on one night, and one more: `night` begins at the 15th */
const again = async () => { pastMidnight(); await K.settle() }
it.each([[true, 'Saber15/7 10:00'], [false, 'Hunter15/7 09:05']])('moved by Hunter first, then cut by a posting: its "till", where shown (%s), is the newest part; the line is where Hunter put it', async (till, who) => {
  if (!till) { for (const n of [WED, THU, FRI]) await unpub(n); await save({ till: false }); for (const n of [WED, THU, FRI]) await pub(n); as('hunter', 9) }
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  signOut(); as('saber', 10); await post(17); await night(); await again()
  expect(PEOPLE[PID.ranger].deleted).toBe(true); expect(inputSpanIso(K.inp())?.[1]).toBe('2026-07-16')
  expect(said(WED)[0]).toContain(who)
})
/* …IN EVERY WEEK, WHATEVER ITS FILING, INTO ANOTHER ORDER, AND CUT BY A POSTING (2 Jan 27) */
it('moved by Hunter, then away and back by Saber with the next week open: Saber, who moved it last', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  signOut(); as('saber', 10); await go(7); on(15, 10, 5); await span(1, THU); on(15, 10, 6); await span(WED, FRI); await go(FRI)
  expect(said(WED)).toEqual([expect.stringContaining('Saber15/7 10:06')]); expect(said(FRI)).toEqual([expect.stringContaining('Hunter15/7 09:05')])
})
it('cut and put back with another week open: whoever did', async () => {
  await go(7); on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI); await go(FRI)
  both('Hunter', '09:05')
})
it.each(['rejected as the days went out', 'filed since'])('accepted on Friday by Hunter, its line then moved by Saber (%s): on Wednesday Saber', async how => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  if (how === 'filed since') await K.del(); else await card('x', FRI)
  for (const n of [WED, THU, FRI]) await pub(n)
  as('hunter', 9); if (how === 'filed since') { await file([PID.ranger], WED, FRI); await card('x', WED) }
  on(15, 9, 15); await card('g', FRI)
  signOut(); as('saber', 10); await span(WED, THU)
  expect(said(WED)[0]).toContain('Saber15/7 10:00'); on(15, 10, 5); await span(WED, FRI); expect(said(WED)[0]).toContain('Saber15/7 10:00')
})
it('back on Friday by Saber, below where it went out: the new order is theirs, not of whoever put the dates back', async () => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  await K.drag(FRI, 'REVIEW', 'EARLY'); for (const n of [WED, THU, FRI]) await pub(n)
  as('hunter', 9); on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  signOut(); as('saber', 10); await span(FRI)
  const order = said(FRI).filter(x => /order/i.test(x)); expect(order.length, JSON.stringify(said(FRI))).toBe(1); expect(order[0]).toContain('Saber15/7 10:00')
})
const review = (di: number) => said(di).filter(x => /Review/.test(x) && !/Conflict/.test(x))
it.each([['time', { sTime: '08:45' }], ['remark', { remarks: 'OLD ROOM' }]])('its %s changed by Saber between the setting of a posting and its night: the posting moved it last', async (_, patch) => {
  on(15, 9, 0); await post(16); signOut(); as('saber', 10); await save(patch); await again()
  expect(PEOPLE[PID.ranger].deleted).toBe(true)
  expect(review(FRI)).toEqual([expect.stringContaining('Hunter15/7 09:00')]); expect(review(WED)).toEqual([expect.stringContaining('Hunter15/7 09:00')])
})
it('…changed after that night: whoever changed it', async () => {
  on(15, 9, 0); await post(16); await night(); as('saber', 10, 0, 16); await save({ sTime: '08:45' })
  expect(review(WED)).toEqual([expect.stringContaining('Saber16/7 10:00')])
})
it('"till" not shown: a posting that cut it is named on both days', async () => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  await save({ till: false }); for (const n of [WED, THU, FRI]) await pub(n)
  as('hunter', 9); await post(16); await night()
  expect(review(WED)).toEqual([expect.stringContaining('Hunter15/7 09:00')]); expect(review(FRI)).toEqual([expect.stringContaining('Hunter15/7 09:00')])
})
it('"till 17 Jul" made "till 16 Jul" by a posting, its line elsewhere: whoever set the posting', async () => {
  on(15, 9, 0); await post(17); await night(); await again()
  expect(review(THU)).toEqual([expect.stringContaining('Hunter15/7 09:00')]); expect(review(FRI)).toEqual([expect.stringContaining('Hunter15/7 09:00')])
})
it('cut by hand to the day before a posting that comes later: the posting moved nothing of it', async () => {
  await go(7); on(15, 9, 5); await span(WED, THU); await go(FRI)
  signOut(); as('saber', 10); await post(17); await night(); await again()
  expect(PEOPLE[PID.ranger].deleted).toBe(true); expect(said(WED)[0]).toContain('Hunter15/7 09:05')
})
it.each([['one posted out', false, {}], ['both, on two days', true, {}], ['one posted out, its "till" not shown', false, { till: false }]])('a shared meeting, %s: each part names who set its posting', async (_, two, shown) => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  await save(shown, 'Review', [PID.ranger, 'rocky']); for (const n of [WED, THU, FRI]) await pub(n)
  as('hunter', 9); on(15, 9, 0); await post(16)
  if (two) { signOut(); as('saber', 10); expect(postOut('rocky', '2026-07-17', 'delete')).toBe(true); await K.settle() }
  await night(); if (two) await again()
  expect(said(WED).filter(x => /his own now/.test(x))).toEqual([expect.stringContaining('Hunter15/7 09:00')])
  for (const d of [WED, THU, FRI]) expect(said(d).join(' ')).not.toContain('earlier')
})
/* ANOTHER PLAN, WRITTEN BY A COPY MADE BETWEEN (the walk, 2 Jan 27, case 4-23): the copy writes what was done to the inputs on every plan's sheet; whoever
   then picks one moved nothing on it */
it.each(['rejected and accepted', 'moved away and back'])('%s by Saber on one plan, the plan copied, the other then picked by Hunter: on each, the order is Saber\'s', async how => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  await K.drag(FRI, 'REVIEW', 'EARLY'); const b = await K.copyPlan(FRI), a = K.plans(FRI).find(x => x !== b)!
  await K.plan(FRI, a); for (const n of [WED, THU, FRI]) await pub(n)
  const order = () => said(FRI).filter(x => /order/i.test(x))
  signOut(); as('saber', 9); await go(FRI)
  if (how === 'moved away and back') { await span(THU); await span(FRI) } else { await card('x', FRI); await card('g', FRI) }
  expect(order()).toEqual([expect.stringContaining('Saber15/7 09:00')])
  on(15, 9, 5); await K.copyPlan(FRI); expect(order()).toEqual([expect.stringContaining('Saber15/7 09:00')])
  signOut(); as('hunter', 10)
  for (const p of [b, a, b]) { await K.plan(FRI, p); expect(order()).toEqual([expect.stringContaining('Saber15/7 09:00')]) }
})
it('…the other plan\'s own order, dragged before the day went out: whoever picked it', async () => {
  for (const n of [WED, THU, FRI]) await unpub(n)
  await line(FRI, 'LATE', '12:00'); const b = await K.copyPlan(FRI), a = K.plans(FRI).find(x => x !== b)!
  await K.drag(FRI, 'LATE', 'EARLY'); await K.plan(FRI, a); for (const n of [WED, THU, FRI]) await pub(n)
  signOut(); as('saber', 9); await go(FRI); await card('x', FRI); await card('g', FRI); on(15, 9, 5); await K.copyPlan(FRI)
  signOut(); as('hunter', 10); await K.plan(FRI, b)
  expect(said(FRI).filter(x => /order/i.test(x))).toEqual([expect.stringContaining('Hunter15/7 10:00')])
})
