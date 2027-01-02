// @vitest-environment jsdom
/* A PUBLIC HOLIDAY ON TWO EVENT ROWS COUNTS ONCE, and the day stays a holiday until both are gone (his D4950, told to him: "That day then has
   PH on two rows, and still counts as one public holiday"). Since a save moves to a free row, such a day can now be made from the event window.
   Read as the calendars, the leave charge and the OIL pass read it: `dayFacts`, `holidaysIn`, and the period's own non-working test.

   Its own file: the wired sync leaves a live Raptor subscription behind. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { initStore as raptorInitStore } from '../state/store'
import { setSession } from '../state/auth'
import { _resetTimeline } from '../undo/timeline'
import { projectPeople } from './state/raptorRoster'
import { isNonWorkingDay } from './engine'
import { deleteEvent, getState, holidaysImport, initStore as lwInitStore, lwHistInit, lwRedo, lwUndo, recordsAt, saveEvent, setDayEvent, setPeople, setRole } from './state/store'
import { memoryBackend } from './state/storage'
import { dayFacts, holidaysIn, oilAskPlan, runOilPass, wireLeaveWarSync } from './sync'
import { dayCurVer, daySnapOf, resetSched, setDayApproved, signOf } from '../engine/publish'

const toast = HOOKS.toast
beforeEach(() => {
  setSession({ user: 'ad', role: 'admin' }); raptorInitStore(); lwInitStore(memoryBackend()); setPeople(projectPeople()); wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); HOOKS.toast = () => {}; setRole('admin')
})
afterEach(() => { resetSched(); HOOKS.toast = toast; _resetTimeline(); setSession(null) })

it('a holiday brought in by the sheet, then a bar of PH over it: work filed on that day asks about one day of OIL, until both are gone', () => {
  const ask = () => oilAskPlan({ date: 'May 12', yr: 2026, allday: true }), ONE = [{ iso: TUE, amt: 1 }]
  expect(holidaysImport([{ from: TUE, to: TUE, kind: 'ph', name: 'PH', short: 'PH' }])).toEqual({ ok: true, added: 1 })
  expect(saveEvent({ line: 0, date: MON, scope: 'merge', from: MON, to: THU, text: 'PH', kind: null, was: null }).ok).toBe(true); expect(ask()).toEqual(ONE)
  expect(deleteEvent(0, TUE)).toBe(true); expect([off(TUE), ask()]).toEqual([['ph', true], ONE])
  expect(deleteEvent(1, TUE)).toBe(true); expect(ask()).toEqual([])
})
it('a day published with two holidays on it: everyone who worked has one credit, and the day as it went out does not move, whatever is deleted after', () => {
  const day1 = '2026-07-13', issued = () => JSON.stringify(daySnapOf(0, dayCurVer(0)).d.oilev)
  const credits = () => { runOilPass(); return Object.keys(getState().wars[0]!.grid).flatMap(pid => recordsAt(pid, day1).flatMap(r => (r.kind === 'credit' ? [pid] : []))) }
  saveEvent({ line: 0, date: day1, scope: 'day', text: 'PH', kind: 'off', was: null }); saveEvent({ line: 1, date: day1, scope: 'merge', from: day1, to: '2026-07-14', text: 'Founders', kind: 'off', was: null })
  expect(holidaysIn(2026).filter(h => h.from === day1)).toHaveLength(2)
  Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(0, true)
  const out = issued(), two = credits(); expect([two.length > 0, new Set(two).size]).toEqual([true, two.length])
  for (const line of [0, 1]) { expect(deleteEvent(line, day1)).toBe(true); expect([credits(), issued()]).toEqual([two, out]) }
  expect(off(day1)[0]).toBeNull()
})

const MON = '2026-05-11', TUE = '2026-05-12', THU = '2026-05-14', FRI = '2026-05-15'
const day = (iso: string) => getState().period.days.find(d => d.date === iso)!
const off = (iso: string) => [dayFacts(iso).kind, isNonWorkingDay(iso, day(iso), getState().eventDefs, getState().period.bands)]

describe('PH on Tuesday, then PH over the week with an Exercise in its way', () => {
  beforeEach(() => {
    setDayEvent(TUE, 0, 'PH'); setDayEvent(THU, 0, 'Exercise', 'work')
    expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: MON, to: FRI, text: 'PH', kind: null }).ok).toBe(true)
  })
  it('Tuesday has it on two rows and is one holiday', () => {
    expect([day(TUE).events[0], day(TUE).events[1]]).toEqual(['PH', 'PH'])
    for (const d of [MON, TUE, THU, FRI]) expect(off(d), d).toEqual(['ph', true])
  })
  it.each([0, 1])('the one on row %i deleted, Tuesday stays a holiday; both deleted, it is none; Undo and Redo follow', line => {
    expect(deleteEvent(line, TUE)).toBe(true)
    expect(off(TUE)).toEqual(['ph', true])
    expect(deleteEvent(1 - line, TUE)).toBe(true)
    expect(off(TUE)).toEqual([null, false])
    lwUndo(); expect(off(TUE)).toEqual(['ph', true])
    lwRedo(); expect(off(TUE)).toEqual([null, false])
  })
})
