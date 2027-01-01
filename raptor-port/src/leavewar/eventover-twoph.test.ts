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
import { deleteEvent, getState, initStore as lwInitStore, lwHistInit, lwRedo, lwUndo, saveEvent, setDayEvent, setPeople, setRole } from './state/store'
import { memoryBackend } from './state/storage'
import { dayFacts, wireLeaveWarSync } from './sync'

const toast = HOOKS.toast
beforeEach(() => {
  setSession({ user: 'ad', role: 'admin' }); raptorInitStore(); lwInitStore(memoryBackend()); setPeople(projectPeople()); wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); HOOKS.toast = () => {}; setRole('admin')
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null) })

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
