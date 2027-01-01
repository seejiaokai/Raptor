// @vitest-environment jsdom
/* AN EVENT SAVED OVER ANOTHER ONE KEEPS BOTH (his D4950, D4951; [EVENT-WINDOW-LEADS] 27, 28, 42).
   A save from the event window never deletes another event and never skips a day: the event goes on the row asked for if
   that is free on all its days, else whole on the first free row from the top; with no row free nothing is saved. A merged
   bar moved onto a one-day event is refused. Until this job a bar and a repeat wrote over a one-day event, a repeat skipped
   the days under a bar, and a moved bar wiped the event it landed on, each with nothing said.

   Everything is read back from the saved period. Dates keep clear of the demo year's seeded holidays. */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  addEventBand, addEventRow, getState, initStore, lwHistInit, lwUndo, MAX_EVENT_ROWS, moveEvent, moveEventProblem, saveEvent, setDayEvent, setRole,
} from './state/store'
import { memoryBackend } from './state/storage'

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); lwHistInit() })

const MON = '2026-05-11', TUE = '2026-05-12', WED = '2026-05-13', THU = '2026-05-14', FRI = '2026-05-15', SAT = '2026-05-16'
const WEEK = [MON, TUE, WED, THU, FRI]
/* what stands on one Event row on one day, a bar or the day's own word */
const on = (iso: string, line: number) => {
  const p = getState().period
  return p.bands.find(b => b.line === line && b.from <= iso && iso <= b.to)?.text ?? p.days.find(d => d.date === iso)!.events[line] ?? ''
}
const row = (line: number, days = WEEK) => days.map(d => on(d, line) || '-')
const snap = () => JSON.stringify([getState().period.bands, getState().period.days])
const put = (over: Partial<Parameters<typeof saveEvent>[0]> = {}) =>
  saveEvent({ line: 0, date: MON, scope: 'merge', from: MON, to: FRI, text: 'Exercise', kind: null, ...over })
const fill = (...lines: number[]) => lines.forEach(l => setDayEvent(WED, l, 'X' + l))

describe('another event in the way: both are kept, the new one whole on a free row', () => {
  it('a merged bar over an event of one day', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    expect(put().ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', 'Off day', '-', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'Exercise'))
  })
  it('"Repeat each day" over an event of one day', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    expect(put({ scope: 'repeat' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', 'Off day', '-', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'Exercise'))
  })
  it('"Repeat each day" over a merged bar: no day is skipped', () => {
    addEventBand(0, WED, THU, 'Camp')
    expect(put({ scope: 'repeat', text: 'PH', kind: 'off' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', 'Camp', 'Camp', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'PH'))
  })
  it('a merged bar over another merged bar, refused until now', () => {
    addEventBand(0, WED, THU, 'Camp')
    expect(put().ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', 'Camp', 'Camp', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'Exercise'))
  })
  it('the first free row from the top, not the next one down', () => {
    addEventRow()
    setDayEvent(WED, 2, 'Off day', 'free')
    expect(put({ line: 2 }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => 'Exercise'))
    expect(row(2)).toEqual(['-', '-', 'Off day', '-', '-'])
  })
  it('a row free on all its days keeps the event, as before', () => {
    setDayEvent(SAT, 1, 'Off day', 'free')
    expect(put({ line: 1 }).ok).toBe(true)
    expect(row(1)).toEqual(WEEK.map(() => 'Exercise'))
    expect(row(0)).toEqual(WEEK.map(() => '-'))
  })
  it('one Undo takes all of it back', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    const before = snap()
    put(); expect(snap()).not.toBe(before)
    lwUndo(); expect(snap()).toBe(before)
  })
})

describe('an event’s own days are never in its way', () => {
  it('a bar renamed, or made shorter, stays on its row', () => {
    addEventBand(0, MON, FRI, 'Camp')
    expect(put({ date: TUE, text: 'Camp 2', to: THU }).ok).toBe(true)
    expect(row(0)).toEqual(['Camp 2', 'Camp 2', 'Camp 2', 'Camp 2', '-'])
    expect(row(1)).toEqual(WEEK.map(() => '-'))
  })
  it('an event of one day renamed stays on its row', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    expect(put({ date: WED, scope: 'day', text: 'Sports' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', 'Sports', '-', '-'])
    expect(row(1)).toEqual(WEEK.map(() => '-'))
  })
  it('a bar turned into a repeat stays on its row', () => {
    addEventBand(0, MON, FRI, 'Camp')
    expect(put({ scope: 'repeat', text: 'Camp' }).ok).toBe(true)
    expect(getState().period.bands).toEqual([])
    expect(row(0)).toEqual(WEEK.map(() => 'Camp'))
  })
  it('a run of one word renamed whole stays on its row', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'Camp')
    expect(put({ scope: 'repeat', text: 'Camp 2', runTo: FRI }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => 'Camp 2'))
    expect(row(1)).toEqual(WEEK.map(() => '-'))
  })
  it('made longer over another event, it moves whole to a free row and leaves its old one', () => {
    addEventBand(0, MON, TUE, 'Camp')
    setDayEvent(THU, 0, 'Off day', 'free')
    expect(put({ text: 'Camp' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', '-', 'Off day', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'Camp'))
  })
  it('an event of one day made longer over another moves whole too', () => {
    setDayEvent(MON, 0, 'Camp')
    setDayEvent(THU, 0, 'Off day', 'free')
    expect(put({ text: 'Camp' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', '-', '-', 'Off day', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'Camp'))
  })
})

describe('the same event already on a day of that row', () => {
  it('is not in the way: one PH stays one PH', () => {
    setDayEvent(WED, 0, 'PH')
    expect(put({ scope: 'repeat', text: 'PH' }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => 'PH'))
    expect(row(1)).toEqual(WEEK.map(() => '-'))
  })
  it('the same name of another kind is another event', () => {
    setDayEvent(WED, 0, 'PH', 'free')
    expect(put({ scope: 'repeat', text: 'PH', kind: 'off' }).ok).toBe(true)
    expect(getState().period.days.find(d => d.date === WED)!.eventKinds?.[0]).toBe('free')
    expect(row(1)).toEqual(WEEK.map(() => 'PH'))
  })
  it('with something else in the way too, the new one goes to a free row and the first stays', () => {
    setDayEvent(TUE, 0, 'PH')
    setDayEvent(THU, 0, 'Off day', 'free')
    expect(put({ scope: 'repeat', text: 'PH' }).ok).toBe(true)
    expect(row(0)).toEqual(['-', 'PH', '-', 'Off day', '-'])
    expect(row(1)).toEqual(WEEK.map(() => 'PH'))
  })
})

describe('no row free: nothing is saved', () => {
  it('two rows full: today’s words', () => {
    fill(0, 1)
    const before = snap(), r = put()
    expect(r).toMatchObject({ ok: false, message: 'Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again.' })
    expect(snap()).toBe(before)
  })
  it('all six rows full: the words that can be followed', () => {
    while (getState().eventRows < MAX_EVENT_ROWS) addEventRow()
    fill(0, 1, 2, 3, 4, 5)
    const before = snap()
    for (const scope of ['merge', 'repeat'] as const)
      expect(put({ scope })).toMatchObject({ ok: false, message: 'All six Event rows on the Leave War are already used on those dates. Delete an event there, or pick other dates.' })
    expect(snap()).toBe(before)
  })
})

describe('a delete written as an empty word over a run never moves to another row', () => {
  it('takes the run off its own row and touches nothing else', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'Camp')
    setDayEvent(WED, 1, 'Off day', 'free')
    expect(put({ scope: 'repeat', text: '', runTo: FRI }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => '-'))
    expect(row(1)).toEqual(['-', '-', 'Off day', '-', '-'])
  })
})

describe('a merged bar moved onto an event of one day', () => {
  it('is refused, and both stay', () => {
    addEventBand(0, MON, TUE, 'Camp')
    setDayEvent(FRI, 0, 'Off day', 'free')
    const before = snap()
    expect(moveEventProblem(0, MON, TUE, 3)).toEqual({ reason: 'overlap' })
    expect(moveEvent(0, MON, TUE, 3)).toEqual({ reason: 'overlap' })
    expect(snap()).toBe(before)
  })
  it('over its own old days it still moves', () => {
    addEventBand(0, MON, WED, 'Camp')
    expect(moveEvent(0, MON, WED, 1)).toBe('moved')
    expect(row(0)).toEqual(['-', 'Camp', 'Camp', 'Camp', '-'])
  })
})
