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
import { INPUTS } from '../engine/inputs'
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
  expect(said(WED)[0]).toContain('15/7 10:05'); expect(said(FRI)[0]).not.toContain('earlier')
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
it('moved by Hunter first, then cut by the posting: on Wednesday still Hunter', async () => {
  on(15, 9, 5); await span(WED, THU); on(15, 9, 10); await span(WED, FRI)
  as('saber', 10); await post(17); await night()
  expect(said(WED)[0]).toContain('Hunter')
})
