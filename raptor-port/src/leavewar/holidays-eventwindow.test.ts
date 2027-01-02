// @vitest-environment jsdom
/* A HOLIDAY CHANGED ON THE INPUTS PAGE AND THE LEAVE WAR'S OPEN EVENT WINDOW, THE STORE'S HALF (his D4991): what a save WOULD change is worked out by the very plan
   the write uses, with nothing written; the events' number (`eventsEpoch`, which closes the window) moves once for a command that changed the events on screen, and
   for no other; and a command the last step takes back moves nothing and says so. The window and its question: ui/eventwindow-holiday.test.tsx. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { isCommitting, setConflictChecker } from '../command'
import { HOOKS } from '../engine/hooks'
import { setSession } from '../state/auth'
import { initStore as raptorInitStore } from '../state/store'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline } from '../undo/timeline'
import {
  eventsEpoch, getState, holidayAdd, holidayChange, holidayRemove, holidaysImport, initStore as lwInitStore, lwHistInit, resetEventTypes, saveEvent, setDayEvent, setPeople, setRole,
  subscribe, updateEventType, type HolidayResult,
} from './state/store'
import { projectPeople } from './state/raptorRoster'
import { memoryBackend } from './state/storage'
import { holidaysIn, holidaysImportWould, holidayWould, wireLeaveWarSync, type HolidayDraft } from './sync'

const toast = HOOKS.toast
beforeEach(() => {
  setSession({ user: 'ad', role: 'admin' }); raptorInitStore(); lwInitStore(memoryBackend()); setPeople(projectPeople()); wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo(); HOOKS.toast = () => {}; setRole('admin')
  expect(getState().currentId, 'the premise: 2026 is on screen').toBe('y2026')
})
afterEach(() => { setConflictChecker(null); HOOKS.toast = toast; _resetTimeline(); setSession(null) })

const a = '2026-06-02', b = '2026-06-03', far = '2027-06-02', NOT_SAVED = 'This change could not be saved.'
const one = (iso: string, name = 'Camp', kind: 'ph' | 'off' = 'ph'): HolidayDraft => ({ kind, name, from: iso, to: iso })
const run = (from: string, to: string, name = 'Camp'): HolidayDraft => ({ kind: 'ph', name, from, to })
const line = (iso: string) => holidaysIn(+iso.slice(0, 4)).find(h => h.from === iso)!
const periods = () => Object.fromEntries(getState().wars.map(w => [w.period.id, JSON.stringify(w.period)]))
const made = (r: unknown) => expect(r).toMatchObject({ ok: true })
/** how far the number moved over `f` */
const moved = (f: () => unknown) => { const was = eventsEpoch(); f(); return eventsEpoch() - was }

type Act = { start?: () => void; would: () => readonly { id: string; after: unknown }[]; write: () => unknown; periods: string[] }
const ACTS: Record<string, Act> = {
  'added': { would: () => holidayWould(one(a), null), write: () => holidayAdd(one(a)), periods: ['y2026'] },
  'added in another period': { would: () => holidayWould(one(far), null), write: () => holidayAdd(one(far)), periods: ['y2027'] },
  'changed': { start: () => made(holidayAdd(one(a))), would: () => holidayWould(run(a, b), line(a)), write: () => holidayChange(line(a), run(a, b)), periods: ['y2026'] },
  'moved to another period': { start: () => made(holidayAdd(one(a))), would: () => holidayWould(one(far), line(a)), write: () => holidayChange(line(a), one(far)), periods: ['y2026', 'y2027'] },
  'moved back': { start: () => made(holidayAdd(one(far))), would: () => holidayWould(one(a), line(far)), write: () => holidayChange(line(far), one(a)), periods: ['y2026', 'y2027'] },
  'deleted': { start: () => made(holidayAdd(one(a))), would: () => holidayWould(null, line(a)), write: () => holidayRemove(line(a)), periods: ['y2026'] },
  'imported into two periods': { would: () => holidaysImportWould([one(a), one(far), one(b, 'Visit')]), write: () => holidaysImport([one(a), one(far), one(b, 'Visit')]), periods: ['y2026', 'y2027'] },
  'imported into the other alone': { would: () => holidaysImportWould([one(far)]), write: () => holidaysImport([one(far)]), periods: ['y2027'] },
}
const acts = Object.entries(ACTS)

describe('what a save would change', () => {
  it.each(acts)('%s: exactly what it then writes, and nothing written yet', (_, act) => {
    act.start?.(); const was = periods(), would = act.would()
    expect(periods()).toEqual(was); expect(would.map(c => c.id).sort()).toEqual(act.periods)
    made(act.write()); const now = periods()
    expect(Object.fromEntries(would.map(c => [c.id, JSON.stringify(c.after)]))).toEqual(Object.fromEntries(act.periods.map(id => [id, now[id]])))
    expect(Object.keys(now).filter(id => now[id] !== was[id]).sort()).toEqual(act.periods)
  })
  it('refused, or with nothing to write: nothing', () => {
    made(holidayAdd(one(a))); const gone = line(a)
    expect(holidayWould(one(a), line(a)), 'nothing changed').toEqual([])
    setDayEvent(b, 0, 'SC'); setDayEvent(b, 1, 'Visit')
    expect(holidayWould(one(b, 'Third'), null), 'every Event row used').toEqual([])
    expect(holidayWould(run('2026-12-30', '2027-01-02'), null), 'a period’s edge').toEqual([])
    expect(holidayWould(one('2031-03-09'), null), 'no period').toEqual([])
    made(holidayRemove(gone)); expect([holidayWould(null, gone), holidayWould(one(a, 'Visit'), gone), holidayWould(null, null)], 'gone since').toEqual([[], [], []])
    expect([holidaysImportWould([one('2026-06-10'), one(b, 'Third')]), holidaysImportWould([])], 'one line of an import refused').toEqual([[], []])
    setRole('member'); expect([holidayWould(one(a), null), holidaysImportWould([one(a)])]).toEqual([[], []])
  })
})

describe('the events’ number', () => {
  it.each(acts)('%s: moves once where the period on screen changed, and not otherwise', (_, act) => {
    act.start?.(); expect(moved(() => made(act.write()))).toBe(act.periods.includes('y2026') ? 1 : 0)
  })
  it('a save that is refused or changes nothing moves nothing', () => {
    made(holidayAdd(one(a))); const gone = line(a)
    setDayEvent(b, 0, 'SC'); setDayEvent(b, 1, 'Visit')
    expect(moved(() => {
      made(holidayChange(line(a), one(a)))
      expect([holidayAdd(one(b, 'Third')), holidayAdd(run('2026-12-30', '2027-01-02')), holidaysImport([one('2026-06-10'), one(b, 'Third')])]).toMatchObject([{ reason: 'full' }, { reason: 'crosses' }, { reason: 'full', index: 1 }])
    })).toBe(0)
    made(holidayRemove(gone)); expect(moved(() => { expect([holidayRemove(gone), holidayChange(gone, one(a))]).toMatchObject([{ reason: 'gone' }, { reason: 'gone' }]) })).toBe(0)
  })
  it('a run of one word saved unchanged is made one bar, which is a change: it moves', () => {
    for (const d of [a, b]) saveEvent({ line: 0, date: d, scope: 'day', text: 'Camp', kind: 'off', was: null })
    const h = line(a); expect([h.to, h.src]).toEqual([b, 'day'])
    expect(moved(() => made(holidayChange(h, run(a, b))))).toBe(1); expect(line(a).src).toBe('band')
  })
  it('no other write of the events moves it: a window that writes them itself would close on its own save', () => {
    expect(moved(() => {
      saveEvent({ line: 0, date: a, scope: 'day', text: 'Visit', kind: 'work', was: null }); setDayEvent(b, 0, 'SC')
      updateEventType(0, { short: 'XY' }); resetEventTypes()
    })).toBe(0)
  })
  it('every reader is told after it moved, once the command is over', () => {
    const was = eventsEpoch(), heard: [number, boolean][] = []
    const off = subscribe(() => { heard.push([eventsEpoch() - was, isCommitting()]) })
    made(holidayAdd(one(a))); off()
    expect(heard.filter(([n]) => n === 1).length).toBeGreaterThan(0)
    expect(heard[0]![0], 'the writer’s own repaint comes before').toBe(0)
  })
})

describe('taken back at the last step', () => {
  const four = acts.filter(([name]) => ['added', 'changed', 'deleted', 'imported into two periods'].includes(name))
  it.each(four)('%s: told as refused, nothing written, the number still', (_, act) => {
    act.start?.(); const was = periods()
    for (const said of ['conflict', 'type lw.holiday.add not permitted for member', 'stale revision for lw.war:y2026: expected 1, have 2']) {
      setConflictChecker(() => said)
      let r: unknown; expect(moved(() => { r = act.write() })).toBe(0)
      expect([r, periods()]).toMatchObject([{ ok: false, reason: 'refused', message: NOT_SAVED }, was])
    }
    setConflictChecker(null); made(act.write())
  })
  it('a reason that is a sentence is said as it stands', () => {
    setConflictChecker(() => 'Someone else changed this day first.')
    expect((holidayAdd(one(a)) as Extract<HolidayResult, { ok: false }>).message).toBe('Someone else changed this day first.')
  })
  it('the real one: the session is a member’s by then', () => {
    setSession({ user: 'us', role: 'member' }); const was = periods()
    let r: unknown; expect(moved(() => { r = holidayAdd(one(a)) })).toBe(0)
    expect([r, periods()]).toMatchObject([{ ok: false, reason: 'refused', message: NOT_SAVED }, was])
  })
})
