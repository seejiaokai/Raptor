// @vitest-environment jsdom
/* "TO GO OUT" WITH SEVERAL SQUADRONS (27 Dec 26, the join of the day count's release with the multi-squadron build). The day count's
   reader of who made a waiting change (pendlist.ts historyFor, D99, D119), and its rule of whose change it is when the people behind an
   ALL AVAIL differ (publish.ts crowdOwners, D4620), were written where a history line named one input and one span of days, and where
   nobody went to another squadron. Git joined them with the build without a word. Each case is a press a person makes.
   Ranger is 142's member, Hunter its admin, Saber the master admin; it is Wed 15 Jul, and Friday the 17th is published. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { moveMan, on, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { elogFlush, elogLoad } from '../engine/editlog'
import { INPUTS, holds } from '../engine/inputs'
import { dayApproved, dayPendingItems, SCHED } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { clearCells, placeApproved } from '../leavewar/state/store'
import { availableFor } from '../leavewar/sync'
import { saveWordsAlone } from '../leavewar/ui/wordskeeper'
import { commitSetDayApproved, SCHED_TYPES, schedWrite } from '../state/sched-commit'
import { enterSquadron } from '../state/store'
import { afterSchedMutate, DPREV, setBoardDay, setPage, VWORK } from '../state/view'
import { commitInput, draftOf } from './inputedit'
import { writeSign } from './oilsign'
import { pendListHTML } from './pendlist'

const WEEK0 = JSON.stringify(DAYS)
const clear = () => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  Object.assign(SCHED, { dayOK: {}, orig: {}, cur: {}, sign: {}, signBind: {}, als: [], pending: {}, changes: {}, added: {}, drafts: {}, curDraft: {} })
  VWORK.clear(); DPREV.clear()
}
beforeEach(clear)
afterEach(clear)
useMsqWorld()
const FRI = 4, SAT = 5, R = PID.ranger
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: R, date: D(n) }))
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); enterSquadron('u142'); setPage('editsched'); setBoardDay(null as any); on(15, hour) }
/* the day emptied of all but its inputs (and `rows` on its programme), and published by Saber at 09:00 */
const publish = (di: number, rows: object[] = []) => {
  as('saber', 9)
  schedWrite(SCHED_TYPES.mutate, () => { Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, ground: rows, allhands: [] }); ensureRowIds(DAYS); afterSchedMutate() })
  expect((DAYS[di] as any).ground, 'the premise: the day holds these rows alone').toHaveLength(rows.length)
  for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(di, role, PID.saber)
  commitSetDayApproved(di, true)
  expect([dayApproved(di), dayPendingItems(di).length], 'the premise: published, and nothing waits').toEqual([true, 0])
}
/* 142's own list of the day, read afresh from what was saved: [what the line says, who] */
const list = (di: number) => {
  elogFlush(); as('hunter', 12); elogLoad()
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].map(r => [[...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent || ''])
}
const inputOf = (n: number, man: string = R) => (INPUTS as any[]).find(x => x.type === 'LL' && holds(x, man) && x.date === `Jul ${n}`)!

it('Saber cuts Ranger’s leave of 16 to 17 to the 16th; Hunter then deletes the 16th and the 19th in one press: Friday’s line is Saber’s', () => {
  signInAs('saber')
  expect(placeApproved(at(16, 17), 'LL', { remarks: 'Trip' }).approved).toBe(2)
  expect(placeApproved(at(19), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  publish(FRI)
  as('saber', 10); expect(commitInput(inputOf(16), { ...draftOf(inputOf(16)), end: D(16) } as any, [R])).toBe(true)
  expect(list(FRI)).toEqual([['no longer on this day', 'Saber']])
  as('hunter', 11); clearCells(at(16, 19))
  expect([inputOf(16), inputOf(19)], 'the premise: both are gone').toEqual([undefined, undefined])
  expect(list(FRI)).toEqual([['deleted', 'Saber']])
})

it('Hunter re-words two leaves of Ranger’s in one press, Tuesday’s and Friday’s: Friday’s line names him', () => {
  signInAs('saber')
  for (const n of [14, 17]) expect(placeApproved(at(n), 'LL', { remarks: 'Trip' }).approved).toBe(1)
  publish(FRI)
  as('hunter', 10); expect(saveWordsAlone(at(14, 15, 16, 17), { t: 'Family', till: undefined, docs: [] }).kept).toBe('saved')
  expect(list(FRI)).toEqual([[expect.stringContaining('Family'), 'Hunter']])
})

it('Hunter’s leave of Friday handed by Saber to Ranger, who is 149’s that day: 142’s line names Saber, and nobody of 149', () => {
  signInAs('saber')
  expect(commitInput(null, { ...draftOf({ person: PID.hunter, type: 'LL', date: 'Jul 17', yr: 2026, allday: true, remarks: '' }), start: D(17), end: D(17) } as any, [PID.hunter])).toBe(true)
  expect(moveMan(R, 'u149')).toMatchObject({ ok: true })
  publish(FRI)
  as('saber', 10); const x = inputOf(17, PID.hunter)
  expect(commitInput(x, draftOf(x) as any, [R])).toBe(true)
  expect(list(FRI)).toEqual([['no longer on this day', 'Saber']])
})

it('Ranger goes to 149 and is then put in a meeting of Hunter’s at the hour of an ALL AVAIL: his going has the crowd’s own line, as an archive has (D4620)', () => {
  publish(SAT, [{ prog: 'STORES', str: '11:00', end: '12:00', who: 'allavail', rmks: '' }])
  const crowd = () => availableFor(D(18), [660, 720], DAYS[SAT] as any)
  expect(crowd()).toEqual(expect.arrayContaining([R, PID.hunter]))
  as('saber', 10); expect(moveMan(R, 'u149')).toMatchObject({ ok: true })
  expect(crowd()).not.toContain(R)
  expect(dayPendingItems(SAT).filter(x => x.axis === 'oil'), 'by itself').toHaveLength(1)
  const meet = { ...draftOf({ person: PID.hunter, type: 'Meeting', title: 'Sync', date: 'Jul 18', yr: 2026, allday: false, s: 660, e: 720, remarks: '' }), start: D(18), end: D(18) }
  expect(commitInput(null, meet as any, [PID.hunter, R])).toBe(true)
  expect(crowd()).not.toContain(PID.hunter)
  expect(dayPendingItems(SAT).filter(x => x.axis === 'oil'), 'the meeting takes Hunter out, never Ranger').toHaveLength(1)
})
