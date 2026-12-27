// @vitest-environment jsdom
/* A LINE KEPT FOR ANOTHER SQUADRON'S DAY OPENS NOTHING, FROM THE DAY, FROM THE WEEK OR FROM A DAY IT LEFT; AND A TAP LANDS ON ONE OF
   THE LINE'S OWN DAYS (24 Dec 26; D2243, D4432, D2194; engine/lineinput.ts lineGoes). Each case reads the tap from every day the line is
   listed on, from the week, and from a day picked that is off the week on screen, which the window shows as the week.
   Ranger is 142's member and goes to 149 from Thu 16 Jul; it is Wed the 15th. Hunter is 142's admin and stays, Saber the master
   admin. The standing check (testing/history-rule.ts) looks at every press here too. */
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, on, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogClear, elogFlush, elogLoad, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { DAYS } from '../engine/data'
import { INPUTS, inputSpanIso } from '../engine/inputs'
import { standsOn } from '../engine/overlay'
import { homeUnitOf } from '../engine/roster'
import { stashDrop } from '../engine/weekstash'
import { jumpOf } from '../ui/changesjump'
import { linesFor } from '../ui/changesmodel'
import { commitInput, draftOf } from '../ui/inputedit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const WEEK = weekDates('13/07/2026')
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const all = (): ELogRow[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as ELogRow).filter(r => r?.lbl) }
/* every line kept, whichever squadron's: [squadron, words, its days of 13 to 24 Jul] */
const kept = (want = /./) => all().filter(r => want.test(r.lbl)).map(r => [String(r.u).slice(1), r.lbl, Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
const own = () => INPUTS.find(x => x.iid === 'own') as any
const file = (x: object, men = [RANGER]) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), remarks: 'Trip', ...x } as any) })).toBe(true) }
const goes = (unit = 'u149') => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const save = (change: object, men = [RANGER]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
const days = () => inputSpanIso(own())!.map(d => +d.slice(8))
/* WHERE A TAP ON A LINE LANDS, as the day of the month, null where it is no button: from the week, from a day picked that is off the
   week on screen, and from each day of the week the line is listed on, as that squadron's own reader meets it */
const taps = (who: Who, unit: string, want: RegExp, day?: number) => {
  elogFlush(); signInAs(who); enterSquadron(unit); elogLoad()
  const l = linesFor(WEEK).find(x => want.test(x.rows[0]!.lbl) && (!day || rowTouches(x.rows[0]!, D(day))))!, r = l.rows[0]!
  const to = (pick: string | null) => { const j = jumpOf(pick && WEEK.includes(pick) ? linesFor([pick]).find(x => x.rows[0] === r)! : l, WEEK, pick); return j ? +WEEK[j.di]!.slice(8) : null }
  return { week: to(null), off: to('2026-07-22'), ...Object.fromEntries(WEEK.filter(d => rowTouches(r, d)).map(d => [+d.slice(8), to(d)])) }
}
afterEach(() => { stashDrop('20/07/2026') })

/* (the line is one of 142's own, kept before his move was saved. Until his D4512 a member's own meeting was told in 142 after it too, which is
   how such a line first came to be there) */
describe('D2243, D4432, D2194: 142 holds the line of his remark on his meeting of the 17th, and that day is 149’s since: it opens nothing, whatever becomes of the meeting', () => {
  const remark = () => { file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }); signInAs('ranger'); wipe(); save({ remarks: 'Private' }); goes(); expect(kept(), 'the premise: one line, in 142, of the 17th alone').toEqual([['142', 'Ranger · Sync 17 Jul · remarks', [17]]]) }
  it('the meeting made to run 15 to 17, the 15th 142’s: nothing from the 17th, nothing from the week; 142’s own line of the 15th leads there', () => {
    remark(); signInAs('saber'); save({ start: D(15), end: D(17) })
    expect(days(), 'the premise: the meeting is still on the 17th').toEqual([15, 17])
    expect(taps('hunter', 'u142', / · remarks$/)).toEqual({ week: null, off: null, 17: null })
    expect(taps('hunter', 'u142', / · dates$/)).toEqual({ week: 15, off: 15, 15: 15 })
  })
  it('the meeting MOVED to the 15th, 142’s: the same; the 17th is 149’s whether or not the meeting is still on it', () => {
    remark(); signInAs('saber'); save({ start: D(15) })
    expect(days(), 'the premise: the meeting has left the 17th').toEqual([15, 15])
    expect(taps('hunter', 'u142', / · remarks$/)).toEqual({ week: null, off: null, 17: null })
  })
  it('…and his move taken back, the 17th 142’s again: the line follows the meeting to the 15th from the week, and from the 17th, which it has left, nowhere', () => {
    remark(); signInAs('saber'); save({ start: D(15) }); goes('u142')
    expect(homeUnitOf(RANGER, D(17)), 'the premise').toBe('u142')
    expect(taps('hunter', 'u142', / · remarks$/)).toEqual({ week: 15, off: 15, 17: null })
  })
})
it('Hunter, who stays 142’s: his meeting of the 17th re-worded and moved to the 15th, the line follows it from the week as ever', () => {
  file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }, [HUNTER]); wipe(); save({ remarks: 'Private' }, [HUNTER]); save({ start: D(15) }, [HUNTER])
  expect(taps('hunter', 'u142', / · remarks$/)).toEqual({ week: 15, off: 15, 17: null })
})
it('leave of 16 to 17 Jul filed while he is 142’s, his move saved after, the leave then made to start on the 15th: 142’s line of its filing opens nothing', () => {
  wipe(); file({ type: 'LL', date: 'Jul 16', endDate: 'Jul 17' }); goes(); save({ start: D(15), end: D(17) })
  expect(kept(/ added /)).toEqual([['142', 'Ranger · LL added · 16 Jul–17 Jul', [16, 17]]])
  expect(taps('hunter', 'u142', / added /)).toEqual({ week: null, off: null, 16: null, 17: null })
})
it('from a day it LEFT: his meeting of the 14th moved by him to the 17th, 149’s, then made to run 15 to 17: 142’s line of the move opens nothing from the 14th either', () => {
  file({ type: 'Meeting', title: 'Sync', date: 'Jul 14' }); signInAs('ranger'); wipe(); save({ start: D(17), end: D(17) }); goes()
  expect(kept(), 'the premise: one line, in 142, of the 14th it left and the 17th it reached').toEqual([['142', 'Ranger · Sync · dates', [14, 17]]])
  signInAs('saber'); save({ start: D(15), end: D(17) })
  expect(taps('hunter', 'u142', / · dates$/, 14)).toEqual({ week: null, off: null, 14: null, 17: null })
})
it('the day it lands on is the line’s own: a meeting of 16 to 17 re-worded, he is 149’s on the 16th alone, the meeting then made to start on the 15th: from the week to the 17th, never the 15th', () => {
  file({ type: 'Meeting', title: 'Sync', date: 'Jul 16', endDate: 'Jul 17' }); signInAs('saber'); wipe(); save({ remarks: 'Private' })
  goes(); on(16); goes('u142')
  expect([15, 16, 17].map(n => homeUnitOf(RANGER, D(n))), 'the premise').toEqual(['u142', 'u149', 'u142'])
  signInAs('saber'); save({ start: D(15), end: D(17) })
  expect(taps('hunter', 'u142', / · remarks$/)).toEqual({ week: 17, off: 17, 16: null, 17: 17 })
})
/* (a published day keeps the programme row it went out with, though its man is another squadron's there since: the row is pushed in as such a
   day holds it, ui/dpfixes.test.tsx's way) */
it('…and the same with the meeting’s row still standing on 142’s programme of the 16th: from the week to the 17th, his day in 142, not to that row; the 16th picked, nothing', () => {
  file({ type: 'Meeting', title: 'Sync', date: 'Jul 16', endDate: 'Jul 17', acc: 'g' }); signInAs('saber'); wipe(); save({ remarks: 'Private' })
  goes(); on(16); goes('u142')
  elogFlush(); signInAs('hunter'); enterSquadron('u142'); elogLoad()
  const thu: any = DAYS[3]
  thu.ground = [...(thu.ground || []).filter((g: any) => g.src !== 'own'), { prog: 'SYNC', str: '', end: '', who: RANGER, src: 'own' }]
  expect([!!standsOn(thu, 'own'), homeUnitOf(RANGER, D(16)), homeUnitOf(RANGER, D(17))], 'the premise: the row stands on Thursday, 149’s day of him, and Friday is 142’s').toEqual([true, 'u149', 'u142'])
  const l = linesFor(WEEK).find(x => / · remarks$/.test(x.rows[0]!.lbl))!
  expect(rowTouches(l.rows[0]!, D(16)) && rowTouches(l.rows[0]!, D(17)), 'the premise: the line reached both days').toBe(true)
  const to = (pick: string | null) => jumpOf(l, WEEK, pick)?.di ?? null
  expect([to(null), to(D(16)), to(D(17))]).toEqual([4, null, 4])
})
