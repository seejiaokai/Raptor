// @vitest-environment jsdom
/* A CREDIT GIVEN BY HAND OUTLIVES A TAP OFF AND A TAP ON (D24, D4497, D103; the look-back's OIL walk, 28 Dec 26, find B7).
   Once somebody credited on SPARE alone sits on MAIN too, the ordinary rule already says "on". The tap back on compared
   itself with that rule, found nothing to store, and dropped the scheduler's own credit in silence: taken off MAIN again,
   the person earned nothing. Two taps now put back exactly what stood — the credit where there was one, nothing where there
   was none, so a published day still returns to 0 pending. The same loss waited on a standby line that flies for a while,
   and on a line switched on for everyone. */
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { noRecordAsked } from '../testing/record-rule'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { makeStandalone } from '../engine/waves'
import { rowItemKey } from '../engine/oil'
import { oilDecisionsKey, oilEvidence } from '../engine/oilev'
import { stripOilSwitches } from '../engine/overlay'
import { SCHED, dayApproved, dayPendingItems, daySigned, setDayApproved, setSign } from '../engine/publish'
import { setOilDay, setPage } from '../state/view'
import { oilDayFigures, oilPersonOn, toggleOilItem, toggleOilPerson } from '../ui/oilmode'

useMsqWorld()

const SAT = 5, MAN = 'bane'
const figure = () => oilDayFigures(SAT)[MAN] ?? 'none'
const shift = () => DAYS[SAT].waves[0].formations[0]
const item = () => rowItemKey(shift().rid)
const tap = () => { toggleOilPerson(SAT, MAN, item()) }
const stored = () => JSON.stringify(DAYS[SAT].oild ?? null)
const seat = (row: number, who: string) => { shift().aircraft[row].p = who; settleWorld() }
function world(kind: string, rows: Record<number, string>) {
  signInAs('hunter')
  setPage('editsched')
  INPUTS.length = 0
  /* a book nobody has published: the world is one a file, and an earlier test's issue would still stand */
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {},
    drafts: {}, curDraft: {}, correcting: {} })
  const wave = makeStandalone(kind)!
  Object.assign(wave.formations[0], { to: '09:00', ld: '13:00' })
  for (const r of Object.keys(rows)) wave.formations[0].aircraft[+r].p = rows[+r]
  Object.assign(DAYS[SAT], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined })
  ensureRowIds(DAYS)
  settleWorld()
  setOilDay(SAT)
}
const signAll = () => { for (const [role, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(SAT, role, who) }
const publish = () => {
  signAll()
  setDayApproved(SAT, true)
  expect(dayApproved(SAT)).toBe(true)
  expect(dayPendingItems(SAT)).toEqual([])
  signAll()
  expect(daySigned(SAT), 'signed for the next issue').toBe(true)
}

it('D24, D4497 — credited on SPARE alone, then on MAIN too: a tap off and a tap on keep the credit once MAIN is taken away', () => {
  world('sc', { 2: MAN })
  expect(figure()).toBe('none')
  tap()
  expect(figure(), 'credited by hand').toBe('HO')
  const was = stored()
  seat(0, MAN)
  tap()
  expect(figure(), 'one tap: off for the shift').toBe('none')
  tap()
  expect(figure(), 'the second tap: on again').toBe('HO')
  expect(stored(), 'and stored as it was before the two taps').toBe(was)
  seat(0, '')
  expect(figure(), 'MAIN taken away: the credit given on SPARE stands').toBe('HO')
})

it('…any number of times, and left off it stays off', () => {
  world('sc', { 2: MAN })
  tap()
  seat(0, MAN)
  for (let n = 0; n < 4; n++) tap()
  seat(0, '')
  expect(figure()).toBe('HO')
  seat(0, MAN)
  tap()
  seat(0, '')
  expect(figure(), 'switched off, then taken off MAIN').toBe('none')
  tap()
  expect(figure(), 'and one tap credits him again').toBe('HO')
})

it('D24 — nobody credited him: two taps store nothing, and off MAIN his SPARE earns nothing', () => {
  world('sc', { 0: MAN, 2: MAN })
  tap()
  tap()
  expect(DAYS[SAT].oild).toBeUndefined()
  seat(0, '')
  expect(figure()).toBe('none')
})

for (const credited of [false, true]) it(`D103 — a published day, ${credited ? 'the credit published with it' : 'no credit on it'}: two taps leave 0 pending and the four names`, () => {
  noRecordAsked('a tap here is its writer alone: the board and the ALL AVAIL window write its line')
  world('sc', { 2: MAN })
  if (credited) tap()
  seat(0, MAN)
  publish()
  const was = stored()
  tap()
  expect(dayPendingItems(SAT).map(i => i.kind)).toEqual(['oil'])
  expect(daySigned(SAT)).toBe(false)
  tap()
  expect(dayPendingItems(SAT)).toEqual([])
  expect(daySigned(SAT)).toBe(true)
  expect(stored()).toBe(was)
})

it('D24, D1043 — an AVALON line credited by hand that flies for a while keeps the credit too', () => {
  world('avalon', { 0: MAN })
  tap()
  expect(figure()).toBe('HO')
  shift().aircraft[0].fly = true
  settleWorld()
  tap()
  expect(figure()).toBe('none')
  tap()
  shift().aircraft[0].fly = false
  settleWorld()
  expect(figure()).toBe('HO')
})

it('D24 — …and so does one on a line switched on for everyone, then switched back', () => {
  world('sc', { 2: MAN })
  tap()
  toggleOilItem(SAT, item())
  if (DAYS[SAT].oild!.items?.[item()] !== 1) { DAYS[SAT].oild!.items = { [item()]: 1 }; settleWorld() }
  tap()
  expect(oilPersonOn(SAT, MAN, item())).toBe(false)
  tap()
  delete DAYS[SAT].oild!.items
  settleWorld()
  expect(figure()).toBe('HO')
})

it('what is remembered is no change to the day, dies with the decision it stands beside, and leaves with the person', () => {
  world('sc', { 2: MAN })
  tap()
  seat(0, MAN)
  tap()
  const k = `${MAN}|${item()}`
  expect(DAYS[SAT].oild).toEqual({ people: { [k]: 'deny' }, kept: { [k]: 1 } })
  expect(oilDecisionsKey(DAYS[SAT].oild), 'the same day as one simply switched off').toBe(oilDecisionsKey({ people: { [k]: 'deny' } }))
  seat(0, '')
  tap()
  expect(DAYS[SAT].oild, 'credited again: over the refusal, over the first credit').toEqual({ people: { [k]: 'allow' }, kept: { [k]: 2 } })
  seat(0, MAN)
  tap()
  expect(stripOilSwitches(DAYS[SAT], MAN)).toBe(true)
  expect(DAYS[SAT].oild!.kept, 'gone with everything else of his').toEqual({})
})

it('[DB-READINESS] 6 (a) — a credit on a request that has left him since is not brought back by the taps', () => {
  world('sc', {})
  INPUTS.push({ iid: 'q1', person: MAN, type: 'Duty', from: 'Sat 18 Jul', to: 'Sat 18 Jul', acc: 'g', oil: 0, hand: 2, leftAt: { [MAN]: 1 } } as any)
  const k = `${MAN}|i:q1`
  DAYS[SAT].oild = { people: { [k]: 'deny' }, kept: { [k]: 1 }, pa: { [k]: 0 } }
  const ev = oilEvidence(SAT)
  expect([ev.d.people, ev.d.kept, ev.d.pa]).toEqual([undefined, undefined, undefined])
})

it('…nor once the request is his again and he is tapped off under it: the old credit is not remembered from before', () => {
  world('sc', {})
  INPUTS.push({ iid: 'q2', person: MAN, type: 'Duty', from: 'Sat 18 Jul', to: 'Sat 18 Jul', acc: 'g', oil: 1, hand: 2, leftAt: { [MAN]: 1 } } as any)
  const it2 = 'i:q2', k = `${MAN}|${it2}`
  DAYS[SAT].oild = { people: { [k]: 'deny' }, kept: { [k]: 1 }, pa: { [k]: 0 } }
  settleWorld()
  expect(oilPersonOn(SAT, MAN, it2), 'the request answers Yes for him').toBe(true)
  toggleOilPerson(SAT, MAN, it2)
  expect(DAYS[SAT].oild).toEqual({ people: { [k]: 'deny' }, pa: { [k]: 2 } })
  toggleOilPerson(SAT, MAN, it2)
  expect(DAYS[SAT].oild, 'his answer alone again').toBeUndefined()
})
