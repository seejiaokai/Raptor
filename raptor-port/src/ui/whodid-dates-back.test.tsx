// @vitest-environment jsdom
/* WHO MOVED A MEETING'S LINE, ITS DATES PUT BACK SINCE (found 2 Jan 27 by the helper that checked the walk's order 3, case 4-20; D4780, D4782). A
   meeting of three days stands on Friday's programme and all three days are out. Its dates are cut to the first two, so its line goes to Wednesday; then
   they are put back, and the line stays where it is. "To go out" said "earlier" on both days: the dates read as they went out, so no line of the input's
   own differs, and the act that moved the line was not asked. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { pendListHTML } from './pendlist'

const { WED, THU, FRI, line, file, card, pub, go, pend, span, undo, redo, on } = K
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
