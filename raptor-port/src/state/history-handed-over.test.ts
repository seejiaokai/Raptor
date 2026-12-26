// @vitest-environment jsdom
/* AN INPUT HANDED TO ANOTHER MAN, MOVED AND RE-WORDED IN ONE SAVE (the read of 24 Dec 26, seat D's third find; D4432, D2243). Its remark was told
   under the new man on the day the OLD one had, a day that was never his, and nothing stood on the day he has it. A line about what an input
   says is told under a man on days that are, or were, his (state/changelines.ts wordLines). */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { elogClear, elogFlush, rowTouches, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { writeInputs } from './store'

useMsqWorld()
const RANGER = 'bane', HUNTER = 'prowler', OSPREY = 'osp9'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
/** the remark's lines, whichever squadron's: where, the words, the man, the days of July */
const remarks = () => {
  elogFlush()
  const rows = store.keys('elog:').map(k => store.get(k, null) as ELogRow).filter(r => r?.lbl && / · remarks$/.test(r.lbl))
  return rows.map(r => [r.u, r.lbl, r.sub, Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
}
const own = () => INPUTS.find(x => x.iid === 'own') as any
/** a meeting "Sync", its remark "Trip", filed by Saber (admin) */
const file = (men: string[], x: object) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), type: 'Meeting', title: 'Sync', remarks: 'Trip', ...x } as any) })).toBe(true); wipe() }
/** …and saved again with Ranger alone in it and its remark "Private" */
const save = (change: object) => expect(commitInput(own(), { ...draftOf(own()), remarks: 'Private', ...change } as any, [RANGER])).toBe(true)

describe('handed to Ranger and moved in one save, its remark changed: one line, on the day he has it', () => {
  it.each([['Hunter’s, 142’s', [HUNTER]], ['Osprey’s, 149’s', [OSPREY]], ['Hunter and Osprey’s', [HUNTER, OSPREY]]])('%s, from 14 Jul to 20 Jul', (_whose, men) => {
    file(men, { date: 'Jul 14' }); save({ start: D(20), end: D(20) })
    expect(remarks()).toEqual([['u142', 'Ranger · Sync 20 Jul · remarks', RANGER, [20]]])
  })
  it('old and new days that meet, 14 and 15 Jul to 15 and 16 Jul: one line, on the 15th and 16th', () => {
    file([HUNTER], { date: 'Jul 14', endDate: 'Jul 15' }); save({ start: D(15), end: D(16) })
    expect(remarks()).toEqual([['u142', 'Ranger · Sync 15 Jul–16 Jul · remarks', RANGER, [15, 16]]])
  })
})
describe('its neighbours, which stand as they were', () => {
  it('handed to Ranger on its own day: told on that day', () => {
    file([HUNTER], { date: 'Jul 14' }); save({})
    expect(remarks()).toEqual([['u142', 'Ranger · Sync 14 Jul · remarks', RANGER, [14]]])
  })
  it('Ranger’s own, moved and nobody changed: told on the day that held the old words', () => {
    file([RANGER], { date: 'Jul 14' }); save({ start: D(20), end: D(20) })
    expect(remarks()).toEqual([['u142', 'Ranger · Sync 14 Jul · remarks', RANGER, [14]]])
  })
})
