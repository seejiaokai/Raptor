// @vitest-environment jsdom
/* "TO GO OUT" ON A MEETING THAT RUNS OVER A WEEKEND (D4780): it has one line, in one of its two weeks. In a week that does not hold the line every day of it reads
   "not on the programme", so each of those days that is out changes with the press that put the line elsewhere or brought it, though no line came to that
   day or left it: whoever pressed is named. (The blind reads of 2 Jan 27: one Accept left "earlier" on the other week's day.) And the "till" tick that comes
   back by itself as one day is made several again is theirs who did that. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { on, PID, signOut, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import { DAYS } from '../engine/data'
import { elogLoad } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { pendListHTML } from './pendlist'

const { WED, THU, FRI, card, file, go, pub, save, settle, span } = K, MON2 = 7, TUE2 = 8
useMsqWorld(); useFriday()
let toast: typeof HOOKS.toast
beforeEach(async () => {
  plainDay(); as('saber', 7); (INPUTS as any[]).splice(0)
  for (const n of [-3, MON2, FRI]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await settle() }
  toast = HOOKS.toast; HOOKS.toast = (() => {}) as any
})
afterEach(async () => { HOOKS.toast = toast; await go(FRI) })
const said = async (n: number): Promise<string[]> => {
  await go(n); elogLoad()
  const d = document.createElement('div'); d.innerHTML = pendListHTML(K.ix(n))
  return [...d.querySelectorAll('.pl-item')].map(x => (x.textContent || '').replace(/\s+/g, ' ')).filter(x => /Review/.test(x) && !/Conflict/.test(x))
}
const out = async (...ns: number[]) => { for (const n of ns) await pub(n); signOut(); as('hunter', 9); on(15, 9, 5) }
const H = (t: string) => expect.stringContaining('Hunter15/7 ' + t)

it.each([['x', 'Meeting', FRI], ['x', 'Meeting', MON2], ['u', 'Other', FRI], ['u', 'Other', MON2]] as const)('off the programme (%s, %s) as its days went out, accepted on day %i: both days name whoever accepted it', async (was, type, at) => {
  await file([PID.ranger], FRI, MON2, 'Review', 9, { type }); await card('x', FRI); if (was === 'u') expect(await card('u', FRI)).toBe(true); await out(FRI, MON2)
  expect(await card('g', at)).toBe(true); expect([await said(FRI), await said(MON2)]).toEqual([[H('09:05')], [H('09:05')]])
})
it('rejected on the day it stood and accepted in the next week: the days between name them too, whichever of the two it was', async () => {
  await file([PID.ranger], THU, MON2); await out(THU, FRI, MON2); await card('x', THU); on(15, 9, 6); await card('g', MON2)
  expect(await said(FRI)).toEqual([H('09:0')]); expect(await said(THU)).toEqual([H('09:0')]); expect(await said(MON2)).toEqual([H('09:06')])
})
it.each([[[THU, FRI, MON2]], [[FRI]]])('moved by its dates alone to the next week and back in days, out: %j', async days => {
  await file([PID.ranger], THU, MON2); await out(...days); expect(await span(MON2, MON2)).toBe(true); signOut(); as('saber', 10); expect(await span(THU, MON2)).toBe(true)
  for (const n of days) for (const x of await said(n)) { expect(x).not.toContain('earlier'); expect(x).toMatch(/Hunter15\/7 09:05|Saber15\/7 10:00/) }
})
it('brought by its dates into the week from next Monday, Thursday out and its line on Wednesday: whoever moved it', async () => {
  await file([PID.ranger], WED, TUE2, 'Review', 9, { till: false }); await card('x', WED); await card('g', TUE2); await out(THU, TUE2); expect(await span(WED, MON2)).toBe(true)
  expect(await said(THU)).toEqual([H('09:05')])
})
it('accepted by one, then moved to the other week by another\'s dates: whoever moved it', async () => {
  await file([PID.ranger], THU, MON2); await card('x', THU); await out(THU, FRI, MON2); await card('g', FRI); signOut(); as('saber', 10); expect(await span(MON2, MON2)).toBe(true); on(15, 10, 5); expect(await span(THU, MON2)).toBe(true)
  for (const n of [THU, FRI]) for (const x of await said(n)) expect(x).toContain('Saber15/7 10:0')
})
it('a remark changed since by another takes that part alone; rejected only, its days name the rejecter', async () => {
  await file([PID.ranger], FRI, MON2); await out(FRI, MON2); await card('x', FRI)
  for (const n of [FRI, MON2]) expect(await said(n)).toEqual([H('09:05')])
  signOut(); as('saber', 10); expect(await save({ remarks: 'BRING' })).toBe(true); for (const n of [FRI, MON2]) expect((await said(n)).join(' ')).not.toContain('earlier')
})
it('accepted, undone, and done again: nothing waits, then theirs', async () => {
  await file([PID.ranger], FRI, MON2); await card('x', FRI); await out(FRI, MON2); await card('g', FRI); await K.undo()
  expect([await said(FRI), await said(MON2)]).toEqual([[], []]); await go(FRI); await K.redo(); expect([await said(FRI), await said(MON2)]).toEqual([[H('09:05')], [H('09:05')]])
})
it('moved between the two weeks with a third on screen: each day names whoever moved it, never nobody', async () => {
  await file([PID.ranger], WED, MON2); await card('x', WED); await card('g', MON2); await out(WED, MON2); await go(-3)
  expect(await span(WED, THU)).toBe(true); on(15, 9, 10); expect(await span(WED, MON2)).toBe(true)
  for (const n of [WED, MON2]) expect(await said(n)).toEqual([H('09:05')])
})

/* ---- the "till" tick that comes back by itself ---- */
it('"till" not shown, made one day and put back: whoever made it several again, on every day', async () => {
  await file([PID.ranger], WED, FRI, 'Review', 9, { till: false }); await out(WED, THU, FRI); await span(WED, WED); signOut(); as('saber', 10); await span(WED, FRI)
  for (const n of [WED, THU, FRI]) expect(await said(n)).toEqual([expect.stringContaining('Saber15/7 10:00')])
})
it('…another then moves only its first day on: still whoever made it several; the tick put back by hand: theirs', async () => {
  await file([PID.ranger], WED, FRI, 'Review', 9, { till: false }); await out(THU, FRI); await span(WED, WED); on(15, 9, 10); await span(WED, FRI); signOut(); as('saber', 10); await span(THU, FRI)
  expect(await said(FRI)).toEqual([H('09:10')])
  on(15, 10, 5); expect(await save({ till: false })).toBe(true); expect(await said(FRI)).toEqual([]); signOut(); as('hunter', 11); expect(await save({ till: true })).toBe(true); expect(await said(FRI)).toEqual([H('11:00')])
})
