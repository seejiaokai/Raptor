// @vitest-environment jsdom
/* AN EVENT SAVED OVER ANOTHER ONE KEEPS BOTH (his D4950, D4951; [EVENT-WINDOW-LEADS] 27, 28, 42).
   A save from the event window never deletes another event and never skips a day: the event goes on the row asked for if
   that is free on all its days, else whole on the first free row from the top; with no row free nothing is saved. A merged
   bar moved onto a one-day event is refused. Until this job a bar and a repeat wrote over a one-day event, a repeat skipped
   the days under a bar, and a moved bar wiped the event it landed on, each with nothing said.

   Everything is read back from the saved period. Dates keep clear of the demo year's seeded holidays. */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  addEventBand, addEventRow, addEventType, eventLanding, getState, holidayAdd, initStore, lwHistInit, lwRedo, lwUndo, MAX_EVENT_ROWS, moveEvent, moveEventProblem, saveEvent, setDayEvent, setRole, updateEventType,
} from './state/store'
import { dayEventKind, eventAt, eventLines } from './engine'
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
  it('one Undo takes all of it back, one Redo puts it there again', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    const before = snap()
    put(); const after = snap()
    expect([on(WED, 0), on(WED, 1)]).toEqual(['Off day', 'Exercise'])
    lwUndo(); expect(snap()).toBe(before)
    lwRedo(); expect(snap()).toBe(after)
  })
  it('a new event swept over days that begin on another one keeps that too (`was: null`)', () => {
    setDayEvent(MON, 0, 'PH')
    expect(put({ text: 'Off day', kind: 'free', was: null }).ok).toBe(true)
    expect([row(0), row(1)]).toEqual([['PH', '-', '-', '-', '-'], WEEK.map(() => 'Off day')])
  })
  it('the event the window was opened on is another by now: it is kept', () => {
    setDayEvent(WED, 0, 'PH')
    expect(put({ date: WED, scope: 'day', was: 'Camp' }).ok).toBe(true)
    expect([on(WED, 0), on(WED, 1)]).toEqual(['PH', 'Exercise'])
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
    expect(put({ scope: 'repeat', text: 'Camp 2' }).ok).toBe(true)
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
  it('a repeated one made longer over another, opened on any day of it, moves whole and leaves no day behind', () => {
    for (const d of [MON, TUE]) setDayEvent(d, 0, 'Camp')
    setDayEvent(THU, 0, 'Off day', 'free')
    for (const date of [MON, TUE]) {
      expect(put({ date, text: 'Camp' }).ok).toBe(true)
      expect([row(0), row(1)]).toEqual([['-', '-', '-', 'Off day', '-'], WEEK.map(() => 'Camp')])
      lwUndo()
    }
  })
  /* the walk's designer, 1 Jan 27: a repeated event tapped on a middle day is that day (D4920's reading), and the days he did not pick went without a word */
  it.each(['repeat', 'merge'] as const)('a repeated one opened on a middle day, its new days over another (%s): the days not picked stay where they were', scope => {
    for (const d of WEEK) setDayEvent(d, 0, 'Camp')
    setDayEvent(SAT, 0, 'Off day', 'free')
    const all = [...WEEK, SAT], e = { line: 0, date: WED, scope, from: WED, to: SAT, text: 'Camp', kind: null }
    expect(eventLanding(e)).toMatchObject({ line: 1, moves: false })
    expect(saveEvent(e).ok).toBe(true)
    expect([row(0, all), row(1, all)]).toEqual([['Camp', 'Camp', '-', '-', '-', 'Off day'], ['-', '-', 'Camp', 'Camp', 'Camp', 'Camp']])
    lwUndo()
    expect([row(0, all), row(1, all)]).toEqual([['Camp', 'Camp', 'Camp', 'Camp', 'Camp', 'Off day'], all.map(() => '-')])
  })
  it('…renamed, the days not picked keep the old name; a holiday’s stay holidays', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'PH')
    setDayEvent(SAT, 0, 'Off day', 'free')
    expect(saveEvent({ line: 0, date: WED, scope: 'repeat', from: WED, to: SAT, text: 'Sports', kind: null }).ok).toBe(true)
    expect([row(0), row(1)]).toEqual([['PH', 'PH', '-', '-', '-'], ['-', '-', 'Sports', 'Sports', 'Sports']])
  })
  it('the same with nothing in the way, and dates that leave all its days out: nothing of it goes', () => {
    for (const d of [MON, TUE, WED]) setDayEvent(d, 0, 'Camp')
    expect(saveEvent({ line: 0, date: TUE, scope: 'repeat', from: WED, to: THU, text: 'Camp', kind: null }).ok).toBe(true)
    expect(row(0)).toEqual(['Camp', 'Camp', 'Camp', 'Camp', '-'])
    setDayEvent(SAT, 0, 'Off day', 'free')
    expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: FRI, to: SAT, text: 'Camp', kind: null }).ok).toBe(true)
    expect([row(0), row(1)]).toEqual([['Camp', 'Camp', 'Camp', 'Camp', '-'], ['-', '-', '-', '-', 'Camp']])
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
  it('a repeat leaves it as it stands, its own tag with it', () => {
    setDayEvent(WED, 0, 'PH', 'off')
    expect(put({ scope: 'repeat', text: 'PH' }).ok).toBe(true)
    expect(dayEventKind(getState().period.days.find(x => x.date === WED)!, 0)).toBe('off')
    expect(row(0)).toEqual(WEEK.map(() => 'PH'))
  })
  it('a bar takes it in, its own tag or none: one PH, not two', () => {
    setDayEvent(WED, 0, 'PH', 'off')
    expect(put({ text: 'PH' }).ok).toBe(true)
    expect([row(0), row(1)]).toEqual([WEEK.map(() => 'PH'), WEEK.map(() => '-')])
  })
  /* (until his D4971, 1 Jan 27, one with a kind AND letters of its own was "the same event" here: left in a repeat, taken into a bar) */
  it.each(['merge', 'repeat'] as const)('one with a kind and letters of its own stands alone: another event, kept as it is (%s)', scope => {
    setDayEvent(WED, 0, 'PH', 'off', 'ND')
    expect(put({ scope, text: 'PH' }).ok).toBe(true)
    const d = getState().period.days.find(x => x.date === WED)!
    expect([d.events[0], d.eventKinds?.[0], d.eventShorts?.[0]]).toEqual(['PH', 'off', 'ND'])
    expect([row(0), row(1)]).toEqual([['-', '-', 'PH', '-', '-'], WEEK.map(() => 'PH')])
  })
  it.each(['merge', 'repeat'] as const)('a holiday made in the Holidays form, then the PH preset over it (%s), every other row used', scope => {
    expect(holidayAdd({ kind: 'ph', name: '', from: WED, to: WED }).ok).toBe(true)
    addEventBand(1, MON, SAT, 'X')
    expect(put({ scope, text: 'PH' }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => 'PH'))
  })
  it('the other way about, and a holiday of several days wholly inside', () => {
    expect(holidayAdd({ kind: 'ph', name: '', from: TUE, to: WED }).ok).toBe(true)
    expect(put({ text: 'PH' }).ok).toBe(true)
    expect(getState().period.bands.filter(b => b.text === 'PH')).toMatchObject([{ line: 0, from: MON, to: FRI }])
  })
  it('a holiday taken in stays a holiday when the PH preset is renamed', () => {
    holidayAdd({ kind: 'ph', name: '', from: WED, to: WED })
    put({ text: 'PH' })
    const i = getState().eventDefs.findIndex(d => d.name === 'PH')
    expect(updateEventType(i, { name: 'Holiday' })).toBeNull()
    expect(getState().period.bands.find(b => b.text === 'PH')!.kind).toBe('off')
  })
  it('a repeat over its bar fills the days beside it, wherever the bar ends, every other row used', () => {
    addEventBand(0, THU, SAT, 'PH'); addEventBand(1, MON, SAT, 'X')
    expect(put({ scope: 'repeat', text: 'PH' }).ok).toBe(true)
    expect(row(0, [...WEEK, SAT])).toEqual([...WEEK, SAT].map(() => 'PH'))
    expect(getState().period.bands.find(b => b.line === 0)).toMatchObject({ from: THU, to: SAT })
  })
  it('a bar takes in one wholly inside it, and never cuts one that reaches outside', () => {
    addEventBand(0, TUE, WED, 'Camp')
    put({ text: 'Camp' })
    expect(getState().period.bands).toEqual([{ line: 0, from: MON, to: FRI, text: 'Camp', kind: null }])
    lwUndo(); addEventBand(0, FRI, SAT, 'Camp')
    put({ text: 'Camp' })
    expect([on(SAT, 0), row(1)]).toEqual(['Camp', WEEK.map(() => 'Camp')])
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
    expect(put({ scope: 'repeat', text: '' }).ok, 'no row is free, and none is needed').toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => '-'))
    expect(row(1)).toEqual(['-', '-', 'Off day', '-', '-'])
  })
  it('a day of the run that is another event by now is not taken', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'PH')
    setDayEvent(WED, 0, 'Off day', 'free')
    put({ scope: 'repeat', text: '' })
    expect(row(0)).toEqual(['-', '-', 'Off day', 'PH', 'PH'])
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

/* THE SAME EVENT ON NEXT-DOOR DAYS IS ONE EVENT, however each day came by it (the walk of 1 Jan 27): a holiday made in the Holidays form carries its own tag, one
   from the event window follows its preset, and "Repeat each day" over the first left three lines in the Events list, each ✕ taking a part of the holiday */
describe('one event, one line: a day saved with its own tag beside days that follow their preset', () => {
  const lines = () => eventLines(getState().period, getState().eventRows, getState().eventDefs, MON).filter(l => l.from >= MON && l.from <= SAT).map(l => [l.from, l.to, l.text, l.kind])
  const ph = (over = {}) => put({ scope: 'repeat', text: 'PH', kind: null, ...over })
  it('a PH made in the Holidays form on Wed, then PH over Mon to Fri as a repeat: one line, one event on every day', () => {
    holidayAdd({ kind: 'ph', name: '', from: WED, to: WED })
    expect(ph().ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => 'PH'))
    expect(lines()).toEqual([[MON, FRI, 'PH', 'off']])
    for (const d of WEEK) expect(eventAt(getState().period, 0, d, getState().eventDefs)).toMatchObject({ from: MON, to: FRI })
  })
  it('one from the form and one from the grid, both there before: one line', () => {
    setDayEvent(TUE, 0, 'PH'); holidayAdd({ kind: 'ph', name: '', from: THU, to: THU })
    ph(); expect(lines()).toEqual([[MON, FRI, 'PH', 'off']])
  })
  it('an Off day from the form the same', () => {
    holidayAdd({ kind: 'off', name: '', from: WED, to: WED })
    ph({ text: 'Off day' }); expect(lines()).toEqual([[MON, FRI, 'Off day', 'free']])
  })
  it('the name in other letters is the same event', () => {
    setDayEvent(WED, 0, 'PH')
    ph({ text: 'ph' }); expect(lines()).toHaveLength(1)
  })
  it('its ✕ takes every day, and one Undo brings every day back', () => {
    holidayAdd({ kind: 'ph', name: '', from: WED, to: WED }); ph()
    const before = snap()
    expect(saveEvent({ line: 0, date: MON, scope: 'repeat', from: MON, to: FRI, text: '', kind: null }).ok).toBe(true)
    expect(row(0)).toEqual(WEEK.map(() => '-'))
    lwUndo(); expect(snap()).toBe(before)
  })
  it('opened whole and saved unchanged, the day with its own tag is a holiday still when the preset is renamed', () => {
    holidayAdd({ kind: 'ph', name: '', from: WED, to: WED }); ph()
    ph({ was: 'PH' })
    updateEventType(getState().eventDefs.findIndex(d => d.name === 'PH'), { name: 'Holiday' })
    expect(dayEventKind(getState().period.days.find(d => d.date === WED)!, 0)).toBe('off')
  })
  it('another kind, another short form, or a day left out: events of their own', () => {
    setDayEvent(MON, 0, 'PH', 'free'); setDayEvent(TUE, 0, 'PH')
    saveEvent({ line: 0, date: WED, scope: 'day', text: 'PH', kind: null, short: 'ND' })
    setDayEvent(FRI, 0, 'PH')
    expect(lines().map(l => l.slice(0, 2))).toEqual([[MON, MON], [TUE, TUE], [WED, WED], [FRI, FRI]])
  })
})

/* THE WINDOW SAYS WHICH DAYS IT WAS OPENED ON (the re-walk of 1 Jan 27, its second find; Fable's redesign): the presets can be changed inside the event window, and the extent of
   "its own event", read again at Save, was then a part of it. The rest stood "in its way", and Save left a public holiday on two rows */
describe('its own event is the days it was opened on, whatever the presets say by Save', () => {
  const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
  const SPAN = { was: 'PH', wasFrom: MON, wasTo: FRI }
  const week = (over: Partial<Parameters<typeof saveEvent>[0]> = {}) => ({ line: 0, date: MON, scope: 'repeat' as const, from: MON, to: FRI, text: 'PH', kind: 'off' as const, ...SPAN, ...over })
  const lines = () => eventLines(getState().period, getState().eventRows, getState().eventDefs, MON).filter(l => l.from >= MON && l.from <= SAT).map(l => [l.line, l.from, l.to, l.text])
  /* a holiday of the Holidays form on Wed, the same "PH" over the week as a repeat: one event, one of its days with a tag of its own */
  const holidayWeek = () => { holidayAdd({ kind: 'ph', name: '', from: WED, to: WED }); put({ scope: 'repeat', text: 'PH' }); expect(lines()).toEqual([[0, MON, FRI, 'PH']]) }
  const EMPTY = WEEK.map(() => '-'), ALL = (t: string) => WEEK.map(() => t)

  it('its preset renamed in the window: nothing in the way, still one event on its row, one Undo', () => {
    holidayWeek(); updateEventType(at('PH'), { name: 'Holiday' })
    const before = snap()
    expect(eventLanding(week())).toMatchObject({ line: 0, inWay: [], moves: false })
    expect(saveEvent(week()).ok).toBe(true)
    expect([row(0), row(1), lines()]).toEqual([ALL('PH'), EMPTY, [[0, MON, FRI, 'PH']]])
    /* (the rename itself wrote what the events were, his D4970: a Save with nothing changed has nothing left to write, and is no step) */
    expect(snap()).toBe(before)
    expect(saveEvent(week({ to: SAT })).ok).toBe(true)
    expect([row(0, [...WEEK, SAT]), lines()]).toEqual([[...ALL('PH'), 'PH'], [[0, MON, SAT, 'PH']]])
    lwUndo(); expect(snap()).toBe(before)
  })
  it('its preset given another kind: the same', () => {
    holidayWeek(); updateEventType(at('PH'), { kind: 'free' })
    expect(eventLanding(week({ kind: null }))?.inWay).toEqual([])
    saveEvent(week({ kind: null }))
    expect([row(0), row(1)]).toEqual([ALL('PH'), EMPTY])
  })
  it('deleted whole after the rename: every day of it goes', () => {
    holidayWeek(); updateEventType(at('PH'), { name: 'Holiday' })
    saveEvent(week({ text: '', kind: null }))
    expect(row(0)).toEqual(EMPTY)
  })
  it('opened on one of its days and made shorter after the rename: nothing in the way, the day left out stays', () => {
    holidayWeek(); updateEventType(at('PH'), { name: 'Holiday' })
    const e = week({ date: TUE, from: TUE, text: 'Camp' })
    expect(eventLanding(e)).toMatchObject({ line: 0, inWay: [] })
    saveEvent(e)
    expect([row(0), row(1)]).toEqual([['PH', 'Camp', 'Camp', 'Camp', 'Camp'], EMPTY])
  })
  it('a day of it made another event behind the window: that one is kept, and the rest moves whole', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'Camp')
    setDayEvent(WED, 0, 'Off day', 'free')
    const e = week({ text: 'Camp 2', kind: null, was: 'Camp' })
    expect(eventLanding(e)).toMatchObject({ line: 1, moves: true, inWay: [{ text: 'Off day', from: WED, to: WED }] })
    saveEvent(e)
    expect([row(0), row(1)]).toEqual([['-', '-', 'Off day', '-', '-'], ALL('Camp 2')])
  })
  it('the day it was opened on made another event: the same, and a bar put over some of its days is kept too', () => {
    for (const d of WEEK) setDayEvent(d, 0, 'Camp')
    setDayEvent(MON, 0, 'Off day', 'free'); addEventBand(0, THU, FRI, 'Visit')
    saveEvent(week({ text: 'Camp 2', kind: null, was: 'Camp' }))
    expect([row(0), row(1)]).toEqual([['Off day', '-', '-', 'Visit', 'Visit'], ALL('Camp 2')])
  })
  it('an event next door that the presets made look the same is still another one: named alone, and kept', () => {
    setDayEvent(MON, 0, 'Ex', 'work'); setDayEvent(TUE, 0, 'Ex'); setDayEvent(WED, 0, 'Ex')
    expect(eventAt(getState().period, 0, TUE, getState().eventDefs)).toMatchObject({ from: TUE, to: WED })
    addEventType('Ex', 'work')
    const e = week({ date: TUE, to: WED, text: 'Ex', kind: 'nolv', was: 'Ex', wasFrom: TUE, wasTo: WED })
    expect(eventLanding(e)?.inWay).toEqual([{ text: 'Ex', from: MON, to: MON }])
    saveEvent(e)
    expect([row(0), row(1)]).toEqual([['Ex', '-', '-', '-', '-'], ['Ex', 'Ex', 'Ex', '-', '-']])
    expect(dayEventKind(getState().period.days.find(d => d.date === MON)!, 0)).toBe('work')
  })
  it('the whole of it gone behind the window: nothing is its own, and nothing else is touched', () => {
    setDayEvent(WED, 0, 'Off day', 'free')
    saveEvent(week({ text: '', kind: null, was: 'Camp' }))
    expect(row(0)).toEqual(['-', '-', 'Off day', '-', '-'])
  })
  it('a merged bar named as it was is its own, whole', () => {
    addEventBand(0, MON, WED, 'Camp')
    saveEvent(week({ scope: 'merge', text: 'Camp 2', kind: null, was: 'Camp', wasFrom: MON, wasTo: WED }))
    expect([row(0), getState().period.bands.filter(b => b.line === 0 && b.from >= MON && b.from <= SAT).length]).toEqual([ALL('Camp 2'), 1])
  })
})
