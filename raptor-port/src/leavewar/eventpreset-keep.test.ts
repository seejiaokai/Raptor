// @vitest-environment jsdom
/* A PRESET RENAMED, DELETED OR RESET AWAY LEAVES ITS EVENTS AS THEY WERE (his D4970, 1 Jan 27; [EVENT-WINDOW-LEADS] 45, 57, the walk's X3).
   An event saved under a preset's own name carried neither a kind nor letters: both were looked up by its name each time it was read. So PH renamed
   "Holiday" took the public holiday off every day called PH, in every year, with no word, and a man on local leave that week lost four days; "Off day"
   renamed printed OD, the code for overseas duty. Now the change writes on those events what they were, in the same step.

   Its own file: the wired sync leaves a live Raptor subscription behind. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { initStore as raptorInitStore } from '../state/store'
import { setSession } from '../state/auth'
import { installGlobalUndo } from '../state/undo-wire'
import { commitNewInput } from '../ui/inputedit'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _resetTimeline, _timelineEntries } from '../undo/timeline'
import { projectPeople } from './state/raptorRoster'
import { chargedDays, eventLines, isNonWorkingDay, shortOf } from './engine'
import {
  addEventBand, addEventType, createWar, figureCtxOf, getState, holidayAdd, initStore as lwInitStore, lwHistInit, removeEventType, resetEventTypes, saveEvent,
  selectWar, setDayEvent, setPeople, setRole, updateEventType,
} from './state/store'
import { memoryBackend } from './state/storage'
import { holidaysIn, wireLeaveWarSync } from './sync'

const ISNAP = JSON.stringify(INPUTS), toast = HOOKS.toast
let backend = memoryBackend()
beforeEach(() => {
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore(); backend = memoryBackend(); lwInitStore(backend); setPeople(projectPeople()); wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo(); HOOKS.toast = () => {}
  setRole('admin')
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); setSession(null) })

const MON = '2026-05-11', TUE = '2026-05-12', WED = '2026-05-13', THU = '2026-05-14', FRI = '2026-05-15'
const WEEK = [MON, TUE, WED, THU, FRI]
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const rename = (from: string, to: string) => expect(updateEventType(at(from), { name: to })).toBeNull()
const holder = (iso: string) => getState().wars.find(w => w.period.start <= iso && iso <= w.period.end)!.period
const day = (iso: string) => holder(iso).days.find(d => d.date === iso)!
const holiday = (iso: string) => isNonWorkingDay(iso, day(iso), getState().eventDefs, holder(iso).bands)
/* the event on a day as it is saved: name, its own kind, its own letters */
const ev = (iso: string, l = 0) => [day(iso).events[l] ?? '', day(iso).eventKinds?.[l] ?? null, day(iso).eventShorts?.[l] ?? null]
const prints = (iso: string, l = 0) => shortOf(getState().eventDefs, day(iso).events[l] ?? '', day(iso).eventShorts?.[l])
const lines = () => eventLines(getState().period, getState().eventRows, getState().eventDefs, MON).filter(l => l.from >= MON && l.from <= FRI).map(l => [l.line, l.from, l.to, l.text, l.kind])
const phWeek = () => expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: MON, to: FRI, text: 'PH', kind: null }).ok).toBe(true)
const all = () => JSON.stringify([getState().eventDefs, getState().wars.map(w => [w.period.bands, w.period.days])])
/* leave charged, as the screen counts it */
const taken = (p: string) => [...chargedDays(figureCtxOf().sources as any, p, figureCtxOf() as any).values()].flat().length
const leave = (p: string, from: string, to: string) => commitNewInput({ person: p, type: 'LL', allday: true, half: '', start: from, end: to, sTime: '06:00', eTime: '18:00', remarks: '', sans: null, docIds: [] })

describe('a preset renamed', () => {
  it('the holiday week stays one holiday, and local leave over it still costs nothing (X3, 45)', () => {
    phWeek(); leave('dice', MON, FRI)
    const before = taken('dice'), was = lines()
    rename('PH', 'Holiday')
    expect(WEEK.map(holiday)).toEqual(WEEK.map(() => true))
    expect(taken('dice')).toBe(before)
    expect(lines()).toEqual(was)
    expect(holidaysIn(2026).filter(h => h.from >= MON && h.from <= FRI).map(h => [h.from, h.to, h.kind, h.name])).toEqual([[MON, FRI, 'ph', 'PH']])
  })
  it('the day tapped saved again, then made the whole week: one row, nothing in the way (X3)', () => {
    phWeek(); rename('PH', 'Holiday')
    const own = { was: 'PH', wasFrom: MON, wasTo: MON }
    expect(saveEvent({ line: 0, date: MON, scope: 'day', text: 'PH', kind: 'off', ...own }).ok).toBe(true)
    expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: MON, to: FRI, text: 'PH', kind: 'off', ...own }).ok).toBe(true)
    expect(lines()).toEqual([[0, MON, FRI, 'PH', 'off']])
  })
  it('an Off day still prints OFF, never OD (57); every one keeps the letters it printed, written on it', () => {
    setDayEvent(MON, 0, 'Off day'); setDayEvent(TUE, 0, 'PH'); setDayEvent(WED, 0, 'No Leave'); setDayEvent(THU, 0, 'SC')
    rename('Off day', 'Stand-down'); rename('PH', 'Holiday'); rename('No Leave', 'Full house'); rename('SC', 'Conf')
    expect([MON, TUE, WED, THU].map(d => ev(d))).toEqual([['Off day', 'free', 'OFF'], ['PH', 'off', 'PH'], ['No Leave', 'nolv', 'NL'], ['SC', 'work', 'SC']])
    expect([MON, TUE, WED, THU].map(d => prints(d))).toEqual(['OFF', 'PH', 'NL', 'SC'])
  })
  it('the letters and the kind are the ones it had just before, not the standard ones', () => {
    updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'free' })
    setDayEvent(MON, 0, 'PH'); rename('PH', 'Holiday')
    expect(ev(MON)).toEqual(['PH', 'free', 'HOL'])
  })
  it('a merged bar, every Event row, and another year alike', () => {
    expect(createWar('2029', '2029-01-01', '2029-12-31')).toBe('created')
    addEventBand(0, MON, WED, 'Off day'); setDayEvent(FRI, 1, 'Off day')
    const here = getState().currentId
    selectWar(getState().wars.find(w => w.period.name === '2029')!.period.id)
    setDayEvent('2029-05-15', 1, 'Off day'); addEventBand(0, '2029-06-04', '2029-06-06', 'Off day')
    selectWar(here)
    rename('Off day', 'Stand-down')
    expect(getState().period.bands.find(b => b.from === MON)).toMatchObject({ text: 'Off day', kind: 'free', short: 'OFF', to: WED, line: 0 })
    expect(ev(FRI, 1)).toEqual(['Off day', 'free', 'OFF'])
    expect(ev('2029-05-15', 1)).toEqual(['Off day', 'free', 'OFF'])
    expect(holder('2029-06-04').bands.find(b => b.from === '2029-06-04')).toMatchObject({ kind: 'free', short: 'OFF' })
  })
  it('what an event carries of its own is never written over; the letters it lacks are the ones it printed', () => {
    setDayEvent(MON, 0, 'PH', 'work'); saveEvent({ line: 0, date: WED, scope: 'day', text: 'PH', kind: null, short: 'ND' })
    rename('PH', 'Holiday')
    expect([ev(MON), ev(WED)]).toEqual([['PH', 'work', 'PH'], ['PH', 'off', 'ND']])
  })
  it('a holiday of the Holidays form under the repeat: still one holiday, in both lists', () => {
    updateEventType(at('PH'), { short: 'HOL' })
    holidayAdd({ kind: 'ph', name: '', from: WED, to: WED }); phWeek()
    const was = lines(); expect(was).toEqual([[0, MON, FRI, 'PH', 'off']])
    rename('PH', 'Holiday')
    expect(lines()).toEqual(was)
    expect(WEEK.map(d => prints(d))).toEqual(WEEK.map(() => 'HOL'))
  })
  it('other names, and days with nothing on them, are not touched: their records are the very same', () => {
    setDayEvent(MON, 0, 'Camp'); setDayEvent(TUE, 0, 'PH')
    const camp = day(MON), none = day(THU)
    rename('PH', 'Holiday')
    expect([day(MON), day(THU)]).toEqual([camp, none])
    expect(day(MON)).toBe(camp)
  })
  it('only capitals or spaces changed: nothing written, its events follow it still', () => {
    setDayEvent(MON, 0, 'Off day'); rename('Off day', 'OFF  DAY')
    expect(ev(MON)).toEqual(['Off day', null, null])
    updateEventType(at('OFF  DAY'), { kind: 'nolv' })
    expect(lines()[0]![4]).toBe('nolv')
  })
  it('a refused name writes nothing', () => {
    setDayEvent(MON, 0, 'PH'); const was = all()
    expect(updateEventType(at('PH'), { name: 'SC' })).toMatch(/already/); expect(all()).toBe(was)
  })
})

describe('a preset deleted, or removed by "Reset to standard"', () => {
  it('deleted: the same', () => {
    phWeek(); setDayEvent(MON, 1, 'Off day')
    expect(removeEventType(at('PH'))).toBe(true); expect(removeEventType(at('Off day'))).toBe(true)
    expect(WEEK.map(holiday)).toEqual(WEEK.map(() => true))
    expect(ev(MON, 1)).toEqual(['Off day', 'free', 'OFF'])
  })
  it('a preset of his own reset away: its holiday stays one, with its letters', () => {
    addEventType('Polling Day', 'off', 'VOT'); setDayEvent(MON, 0, 'Polling Day')
    resetEventTypes()
    expect(ev(MON)).toEqual(['Polling Day', 'off', 'VOT']); expect(holiday(MON)).toBe(true)
  })
  it('one the reset keeps and puts back still reaches its events (D4831)', () => {
    updateEventType(at('PH'), { kind: 'work' }); updateEventType(at('PH'), { short: 'HOL' }); setDayEvent(MON, 0, 'PH')
    expect(holiday(MON)).toBe(false)
    resetEventTypes()
    expect(ev(MON)).toEqual(['PH', null, null]); expect([holiday(MON), prints(MON)]).toEqual([true, 'PH'])
  })
  it('the standard one brought back by a reset after a rename: the old events are as they were, the new name’s too', () => {
    setDayEvent(MON, 0, 'Off day'); rename('Off day', 'Stand-down'); setDayEvent(TUE, 0, 'Stand-down')
    resetEventTypes()
    expect([ev(MON), ev(TUE)]).toEqual([['Off day', 'free', 'OFF'], ['Stand-down', 'free', 'OFF']])
  })
})

describe('those events then stand on their own', () => {
  it('a later change to the renamed preset does not reach them', () => {
    phWeek(); rename('PH', 'Holiday')
    updateEventType(at('Holiday'), { kind: 'work' }); updateEventType(at('Holiday'), { short: 'XX' })
    expect([holiday(MON), prints(MON)]).toEqual([true, 'PH'])
  })
  it.each(['added', 'given by a rename'])('a new preset of the old name, %s, changes neither kind nor letters', how => {
    phWeek(); rename('PH', 'Holiday')
    if (how === 'added') expect(addEventType('PH', 'work', 'XX')).toBeNull()
    else { updateEventType(at('SC'), { short: 'XX' }); rename('SC', 'PH') }
    expect(WEEK.map(holiday)).toEqual(WEEK.map(() => true))
    expect(WEEK.map(d => prints(d))).toEqual(WEEK.map(() => 'PH'))
    expect(lines()).toEqual([[0, MON, FRI, 'PH', 'off']])
  })
  /* the plan's second reader, 1 Jan 27: the old days kept PH at the new preset's coming, and followed it at its next change of letters alone */
  it.each([['added', () => { addEventType('PH', 'off') }], ['put back by a reset', () => resetEventTypes()], ['given by a rename', () => rename('SC', 'PH')]] as [string, () => void][])(
    'a new preset of the old name, %s, and its letters or kind changed later: the old events print and are what they were', (_how, come) => {
      phWeek(); addEventBand(1, MON, WED, 'PH'); rename('PH', 'Holiday'); come()
      updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'work' })
      expect(WEEK.map(d => prints(d))).toEqual(WEEK.map(() => 'PH')); expect(WEEK.map(holiday)).toEqual(WEEK.map(() => true))
      const b = getState().period.bands.find(x => x.from === MON)!
      expect([shortOf(getState().eventDefs, b.text, b.short), b.kind]).toEqual(['PH', 'off'])
    })
  it('an event of his own name and kind, never one of that preset’s, prints a new preset’s letters, as it always has', () => {
    saveEvent({ line: 0, date: MON, scope: 'day', text: 'National Day', kind: 'off' }); expect(prints(MON)).toBe('ND')
    addEventType('National Day', 'off', 'NAT')
    expect([ev(MON), prints(MON)]).toEqual([['National Day', 'off', null], 'NAT'])
  })
  /* (one line while they looked the same, until his D4971, 1 Jan 27) */
  it('an old one and a new one on next-door days are two lines, in both lists, though they look the same; printed otherwise, two still', () => {
    setDayEvent(MON, 0, 'Off day'); rename('Off day', 'Stand-down'); rename('Stand-down', 'Off day'); setDayEvent(TUE, 0, 'Off day')
    expect(lines()).toEqual([[0, MON, MON, 'Off day', 'free'], [0, TUE, TUE, 'Off day', 'free']])
    expect(holidaysIn(2026).filter(h => h.from >= MON && h.from <= FRI).map(h => [h.from, h.to])).toEqual([[MON, MON], [TUE, TUE]])
    updateEventType(at('Off day'), { short: 'REST'.slice(0, 3) })
    expect([prints(MON), prints(TUE)]).toEqual(['OFF', 'RES']); expect(lines().map(l => [l[1], l[2]])).toEqual([[MON, MON], [TUE, TUE]])
  })
  it('the new one made longer over the old one: it moves whole to a free row, and the old one keeps what it carries (D4971)', () => {
    setDayEvent(TUE, 0, 'Off day'); rename('Off day', 'Stand-down'); rename('Stand-down', 'Off day'); setDayEvent(MON, 0, 'Off day')
    expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: MON, to: WED, text: 'Off day', was: 'Off day', wasFrom: MON, wasTo: MON }).ok).toBe(true)
    expect([ev(MON), ev(TUE), ev(WED)]).toEqual([['', null, null], ['Off day', 'free', 'OFF'], ['', null, null]])
    expect([MON, TUE, WED].map(d => ev(d, 1))).toEqual([MON, TUE, WED].map(() => ['Off day', null, null]))
  })
  it('a note has nothing written on it, at a rename beside it or a delete', () => {
    setDayEvent(MON, 0, 'Polling Day'); setDayEvent(TUE, 0, 'PH')
    rename('PH', 'Holiday'); removeEventType(at('Holiday'))
    expect(ev(MON)).toEqual(['Polling Day', null, null])
  })
  it('a note whose name a preset takes follows it, as today (D4744, D4832), and is a note again once Undo takes that back', () => {
    setDayEvent(MON, 0, 'Polling Day'); rename('PH', 'Polling Day')
    expect([ev(MON), holiday(MON)]).toEqual([['Polling Day', null, null], true])
    globalUndo(); expect(holiday(MON)).toBe(false)
  })
})

describe('as today: a change of kind or of letters alone', () => {
  it('reaches the events already made, nothing written on them', () => {
    phWeek(); updateEventType(at('PH'), { short: 'HOL' }); expect(prints(MON)).toBe('HOL')
    updateEventType(at('PH'), { kind: 'work' })
    expect([holiday(MON), ev(MON)]).toEqual([false, ['PH', null, null]])
  })
})

describe('one step', () => {
  it.each([['renamed', () => rename('Off day', 'Stand-down')], ['deleted', () => { removeEventType(at('Off day')) }], ['reset', () => resetEventTypes()]] as [string, () => void][])(
    '%s: one Undo takes back the preset with all it wrote, one Redo does it again, and a reload keeps it', (how, change) => {
      if (how === 'reset') { updateEventType(at('Off day'), { name: 'Stand-down' }); setDayEvent(MON, 0, 'Stand-down'); addEventBand(1, MON, WED, 'Stand-down') }
      else { setDayEvent(MON, 0, 'Off day'); addEventBand(1, MON, WED, 'Off day') }
      const before = all(), n = _timelineEntries().length
      change(); const after = all()
      expect(after).not.toBe(before)
      expect(_timelineEntries().length).toBe(n + 1)
      expect(undoState().undoLabel).toMatch(/a Leave War setting/)
      expect(globalUndo().ok).toBe(true); expect(all()).toBe(before)
      expect(globalRedo().ok).toBe(true); expect(all()).toBe(after)
      lwInitStore(backend)
      expect([getState().period.days.find(d => d.date === MON)!.eventKinds?.[0], getState().period.bands.find(b => b.from === MON)!.short]).toEqual(['free', 'OFF'])
    })
  it('Undo and Redo leave him on the year he is on, whichever years the events are in', () => {
    expect(createWar('2029', '2029-01-01', '2029-12-31')).toBe('created')
    setDayEvent(MON, 0, 'PH'); const first = getState().currentId, other = getState().wars.find(w => w.period.name === '2029')!.period.id
    expect(first).not.toBe(other)
    selectWar(other); rename('PH', 'Holiday')
    expect(globalUndo().ok).toBe(true); expect(getState().currentId).toBe(other)
    expect(globalRedo().ok).toBe(true); expect(getState().currentId).toBe(other)
  })
  it('a member changes nothing', () => {
    setDayEvent(MON, 0, 'PH'); setRole('member'); const was = all()
    expect(updateEventType(0, { name: 'Holiday' })).toMatch(/admin/); expect(removeEventType(0)).toBe(false); resetEventTypes()
    expect(all()).toBe(was)
  })
})
