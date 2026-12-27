// @vitest-environment jsdom
/* A HOLIDAY DECLARED OR TAKEN AWAY ON A PUBLISHED DAY WAITS FOR AN AMENDMENT, WHOEVER THE DAY IS FOR (the look-back's R1-1;
   D2, D43, D142, D45, D103). A day whose whole work is ALL or ALL AVAIL read 0 pending when it became a public holiday, so
   its crew never got the OIL, or kept it when the holiday was taken away. The first test is the look-back's own, as saved
   (docs/superpowers/briefs/2026-12-13-c389-look-back/tests/R1-1.test.ts), its folder aside; the rest are the plan's
   neighbours (docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md §1). */
import { expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { SCHED, dayApproved, dayPendingItems, daySigned, publishALDay, setDayApproved, setSign, signOf } from '../engine/publish'
import { oilEvidence, oilEvidenceKey } from '../engine/oilev'
import { getState, holidaysImport, setDayEvent } from '../leavewar/state/store'
import { runOilPass } from '../leavewar/sync'
import { oilDayFigures } from '../ui/oilmode'
import { loadWeek } from '../state/store'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()

it('D2, D43, D142 — changing a holiday under an unchanged crowd waits for amendment both ways', () => {
  signInAs('saber')
  const people = ['bane', 'plasma']
  vi.spyOn(HOOKS, 'oilSentinel').mockReturnValue(people)
  INPUTS.length = 0
  // Issue the two starting states independently. A failed amendment must not mask the reverse case.
  const cases = [
    { di: 2, who: 'allavail', holiday: false }, { di: 3, who: 'allavail', holiday: true },
    { di: 0, who: 'all', holiday: false }, { di: 1, who: 'all', holiday: true },
  ]
  const iso = (di: number) => `2026-07-${13 + di}`
  for (const { di, who } of cases) {
    Object.assign(DAYS[di], { waves: [], dutywaves: [], sims: {}, allhands: [], notes: [],
      ground: [{ prog: 'Duty', str: '0900', end: '1300', who }] })
  }
  ensureRowIds(DAYS)
  settleWorld()
  for (const { di, who, holiday } of cases) {
    const date = iso(di)
    const label = `${who} holiday ${holiday ? 'revoked' : 'declared'}`
    const sign = () => Object.assign(signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
    const issued = () => {
      runOilPass()
      return people.map(id => getState().wars[0]!.grid[id]?.[date] ?? '-')
    }
    const pending = () => dayPendingItems(di).map(item => item.kind)
    const before = holiday ? ['HO', 'HO'] : ['-', '-']
    const after = holiday ? ['-', '-'] : ['HO', 'HO']
    if (holiday) setDayEvent(date, 0, 'PH')
    sign()
    setDayApproved(di, true)
    expect(dayApproved(di)).toBe(true)
    expect(pending()).toEqual([])
    expect(issued()).toEqual(before)
    setDayEvent(date, 0, holiday ? '' : 'PH')
    const working = oilDayFigures(di)
    expect(people.map(id => working[id] ?? '-')).toEqual(after)
    expect(issued()).toEqual(before)
    expect.soft(pending(), label + ' — pending changes').toEqual(['oil'])
    expect(globalUndo().ok).toBe(true)
    expect(pending()).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect.soft(pending(), label + ' after Redo').toEqual(['oil'])
    loadWeek('20/07/2026')
    loadWeek('13/07/2026')
    expect(dayApproved(di)).toBe(true)
    expect(issued()).toEqual(before)
    expect.soft(pending(), label + ' after reloading the week').toEqual(['oil'])
    sign()
    publishALDay(di)
    expect.soft(issued(), label + ' after amendment').toEqual(after)
  }
})

/* ---- the neighbours ---- */
const WED = 2, CREW = ['bane', 'plasma']
const ISO = '2026-07-15'
const ROLES = [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']] as const
const kinds = (di = WED) => dayPendingItems(di).map(item => item.kind)
const signAll = (di = WED) => { for (const [role, who] of ROLES) setSign(di, role, who) }
const credits = (iso = ISO) => { runOilPass(); return CREW.map(id => getState().wars[0]!.grid[id]?.[iso] ?? '-') }
/** Wednesday with these ground rows and nothing else, signed and published */
const publishWith = (ground: any[], crowd: () => string[] = () => CREW, di = WED) => {
  signInAs('saber')
  vi.spyOn(HOOKS, 'oilSentinel').mockImplementation(crowd)
  INPUTS.length = 0
  /* a book nobody has published: the world is one a file, and an earlier test's issue would still stand */
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {},
    drafts: {}, curDraft: {}, correcting: {} })
  setDayEvent(ISO, 0, '')
  Object.assign(DAYS[di], { waves: [], dutywaves: [], sims: {}, allhands: [], notes: [], ground })
  ensureRowIds(DAYS)
  settleWorld()
  signAll(di)
  setDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(kinds(di)).toEqual([])
}
const duty = (who: string, over: any = {}) => ({ prog: 'Duty', str: '0900', end: '1300', who, ...over })

it('D103 — the four names fall with the holiday and stand again when it is taken away', () => {
  publishWith([duty('allavail')])
  signAll()
  expect(daySigned(WED), 'signed for the next issue').toBe(true)
  setDayEvent(ISO, 0, 'PH')
  expect(kinds()).toEqual(['oil'])
  expect(daySigned(WED), 'something waiting means sign again').toBe(false)
  setDayEvent(ISO, 0, '')
  expect(kinds(), 'back as it went out').toEqual([])
  expect(daySigned(WED), 'and the names stand again').toBe(true)
})

it('D44 — a crowd that changed as well is still one pending change, and it stays when the holiday goes', () => {
  let crowd = CREW
  publishWith([duty('allavail')], () => crowd)
  setDayEvent(ISO, 0, 'PH')
  crowd = ['bane']
  expect(kinds()).toEqual(['oil'])
  setDayEvent(ISO, 0, '')
  expect(kinds(), 'the crowd alone').toEqual(['oil'])
  crowd = CREW
  expect(kinds()).toEqual([])
})

/* whether the crowd moved is read off the END of the day's mark (publish.ts dayPendingItems), so a working day's mark must keep the
   crowd there: else a row added with its own ALL AVAIL counts twice, once as the row and once as "What this day earns" */
it('D44, D114 — on a working day a crowd that came with a new row is that row’s one change; a crowd that moved by itself has its own', () => {
  let crowd = CREW
  publishWith([duty('allavail')], () => crowd)
  DAYS[WED].ground.push(duty('allavail', { prog: 'Range', str: '1400', end: '1500' }))
  ensureRowIds(DAYS)
  expect(kinds(), 'the row alone').toHaveLength(1)
  expect(kinds()).not.toContain('oil')
  crowd = ['bane']
  expect(kinds().filter(k => k === 'oil'), 'the crowd says so itself').toHaveLength(1)
})

it('a crowd beside a named person reads one change, not two', () => {
  publishWith([duty('allavail'), duty('stiff', { prog: 'Range' })])
  setDayEvent(ISO, 0, 'PH')
  expect(kinds()).toEqual(['oil'])
})

/* nobody's OIL moves here, but the day did change: it reads one change and publishes, as a published day with nothing on it
   already does when its holiday is declared */
for (const [what, row, crowd] of [
  ['stands for nobody', duty('allavail'), []],
  ['sits on a row that is information only', duty('allavail', { info: true }), CREW],
] as const) it(`a placeholder that ${what}: the change waits, and publishing clears it`, () => {
  publishWith([row, duty('allavail', { prog: 'Second' })], () => [...crowd])
  setDayEvent(ISO, 0, 'PH')
  expect(kinds()).toEqual(['oil'])
  signAll()
  publishALDay(WED)
  expect(kinds()).toEqual([])
})

it('D21 — an Off day declared on a published weekend moves nobody and leaves nothing waiting', () => {
  const SAT = 5, sat = '2026-07-18'
  publishWith([duty('allavail')], () => CREW, SAT)
  expect(credits(sat)).toEqual(['HO', 'HO'])
  setDayEvent(sat, 0, 'Off day')
  expect(kinds(SAT)).toEqual([])
  expect(credits(sat)).toEqual(['HO', 'HO'])
})

it('a day already amended once: the same both ways, each amendment giving or taking the OIL', () => {
  publishWith([duty('allavail')])
  Object.assign(DAYS[WED].ground[0], { prog: 'Range duty' })
  signAll()
  publishALDay(WED)
  expect(kinds()).toEqual([])
  setDayEvent(ISO, 0, 'PH')
  expect(kinds()).toEqual(['oil'])
  expect(credits(), 'nothing before the day is published again').toEqual(['-', '-'])
  signAll()
  publishALDay(WED)
  expect(credits()).toEqual(['HO', 'HO'])
  expect(kinds()).toEqual([])
  setDayEvent(ISO, 0, '')
  expect(kinds()).toEqual(['oil'])
  expect(credits(), 'and nothing taken silently').toEqual(['HO', 'HO'])
  signAll()
  publishALDay(WED)
  expect(credits()).toEqual(['-', '-'])
})

it('D1501 — a holiday brought in by the holidays file waits the same', () => {
  publishWith([duty('allavail')])
  expect(holidaysImport([{ kind: 'ph', name: 'Founders Day', from: ISO, to: ISO }])).toEqual({ ok: true, added: 1 })
  expect(kinds()).toEqual(['oil'])
  expect(globalUndo().ok).toBe(true)
  expect(kinds()).toEqual([])
})

it('THE CONTROL: a published day with nobody and no placeholder on it, still a working day, keys to nothing', () => {
  publishWith([])
  expect(oilEvidenceKey(oilEvidence(WED), DAYS[WED])).toBe('')
})
