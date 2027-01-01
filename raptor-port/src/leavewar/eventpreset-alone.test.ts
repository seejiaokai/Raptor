// @vitest-environment jsdom
/* AN EVENT STANDING ON ITS OWN AND ONE THAT FOLLOWS A PRESET ARE TWO EVENTS, EVEN WHERE THEY LOOK THE SAME (his D4971, 1 Jan 27: his "As recommended" to A, "Yes, as two events").
   On its own: a kind AND letters written on it, its preset renamed, deleted or reset away, or both set by hand. Joined, an old public holiday was changed by a new preset of its old name
   (D4970), by one road after another. One meaning of "the same event" everywhere: the Events list, the Holidays list, and what a Save meets (engine/eventlist.ts sameEvent). */
import { beforeEach, describe, expect, it } from 'vitest'
import { eventAt, eventLines, shortOf } from './engine'
import { holidaySheetRows, readHolidaySheet } from './engine/holidaysheet'
import {
  addEventBand, addEventType, deleteEvent, eventLanding, getState, holidayAdd, holidayChange, holidayRemove, holidaysImport, initStore, lwHistInit, lwRedo, lwUndo, moveEvent, saveEvent, setDayEvent, setRole, updateEventType, type EventSave,
} from './state/store'
import { memoryBackend } from './state/storage'
import { holidaysIn } from './sync'

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); lwHistInit() })

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const day = (n: number) => getState().period.days.find(x => x.date === D(n))!
const ev = (n: number, l = 0) => [day(n).events[l] ?? '', day(n).eventKinds?.[l] ?? null, day(n).eventShorts?.[l] ?? null]
const bars = (l: number) => getState().period.bands.filter(b => b.line === l && b.from >= D(8) && b.from <= D(23)).map(b => [b.from, b.to, b.text, b.kind ?? null, b.short ?? null])
const lines = () => eventLines(getState().period, getState().eventRows, getState().eventDefs, D(1)).filter(l => l.from >= D(8) && l.from <= D(23)).map(l => [l.line, l.from, l.to, l.kind])
const hols = () => holidaysIn(2026).filter(h => h.from >= D(8) && h.from <= D(23))
const snap = () => JSON.stringify([getState().eventDefs, getState().period.bands, getState().period.days])
const OLD = ['PH', 'off', 'PH'], NEW = ['PH', null, null], NONE = ['', null, null]
/* days left by their preset, and a new preset PH made since */
const old = (...ns: number[]) => { ns.forEach(n => setDayEvent(D(n), 0, 'PH')); updateEventType(at('PH'), { name: 'Holiday' }); addEventType('PH', 'off', 'PH') }
const change = () => { updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'work' }) }
/* a new event of the preset PH, dragged over from to `to` */
const fresh = (scope: EventSave['scope'], from: number, to: number, more: Partial<EventSave> = {}): EventSave => ({ line: 0, date: D(from), scope, from: D(from), to: D(to), text: 'PH', kind: null, was: null, ...more })
/* the event of days a to z, opened on a, saved with nothing of it changed but what `more` says */
const own = (scope: EventSave['scope'], [a, z]: [number, number], from: number, to: number, more: Partial<EventSave> = {}): EventSave =>
  ({ line: 0, date: D(a), scope, from: D(from), to: D(to), text: 'PH', was: 'PH', wasFrom: D(a), wasTo: D(z), ...more })

describe('side by side: a line each', () => {
  it('an old PH and a new one on next-door days: two lines in the Events list and in the Holidays list, each whole by itself', () => {
    old(15); setDayEvent(D(14), 0, 'PH')
    expect(lines()).toEqual([[0, D(14), D(14), 'off'], [0, D(15), D(15), 'off']])
    expect(hols().map(h => [h.from, h.to])).toEqual([[D(14), D(14)], [D(15), D(15)]])
    expect([14, 15].map(n => [eventAt(getState().period, 0, D(n), getState().eventDefs)].map(e => [e!.from, e!.to])[0])).toEqual([[D(14), D(14)], [D(15), D(15)]])
  })
  it('a holiday with its kind written and no letters does not stand on its own: two lines beside an old one, one line beside a new one', () => {
    old(16); setDayEvent(D(14), 0, 'PH'); holidayAdd({ kind: 'ph', name: 'PH', from: D(15), to: D(15) })
    expect(lines().map(l => l.slice(1, 3))).toEqual([[D(14), D(15)], [D(16), D(16)]])
    expect(hols().map(h => [h.from, h.to])).toEqual([[D(14), D(15)], [D(16), D(16)]])
  })
  it('two that both stand on their own are one event, whichever way each came to: left by its preset, or both set by hand', () => {
    old(14); saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: 'off', short: 'PH' })
    expect(lines()).toEqual([[0, D(14), D(15), 'off']]); expect(hols()).toHaveLength(1)
  })
  it('every preset, not PH alone', () => {
    setDayEvent(D(15), 0, 'SC'); updateEventType(at('SC'), { name: 'Conf' }); addEventType('SC', 'work', 'SC'); setDayEvent(D(14), 0, 'SC')
    expect(lines()).toEqual([[0, D(14), D(14), 'work'], [0, D(15), D(15), 'work']])
  })
  it('other letters on the grid are another event in the Holidays list, as in the Events list', () => {
    setDayEvent(D(14), 0, 'PH'); saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: null, short: 'ND' })
    expect(lines()).toHaveLength(2); expect(hols().map(h => h.short)).toEqual(['PH', 'ND'])
  })
  it('its ✕ takes the one line alone', () => {
    old(15); setDayEvent(D(14), 0, 'PH'); setDayEvent(D(13), 0, 'PH')
    saveEvent({ line: 0, date: D(13), scope: 'repeat', from: D(13), to: D(14), text: '', kind: null })
    expect([ev(13), ev(14), ev(15)]).toEqual([NONE, NONE, OLD])
  })
})

describe('one laid over the other: a free Event row, and the line above Save says so', () => {
  it.each(['merge', 'repeat'] as const)('a new PH over an old one (%s): the old one as it was, whatever the new preset becomes; one Undo, one Redo', scope => {
    old(16); const was = snap()
    expect(eventLanding(fresh(scope, 14, 18))).toMatchObject({ line: 1, moves: false, inWay: [{ text: 'PH', from: D(16), to: D(16) }] })
    expect(saveEvent(fresh(scope, 14, 18)).ok).toBe(true); const now = snap()
    expect(lines()).toContainEqual([1, D(14), D(18), 'off']); expect(ev(16)).toEqual(OLD)
    lwUndo(); expect(snap()).toBe(was); lwRedo(); expect(snap()).toBe(now)
    change(); expect(ev(16)).toEqual(OLD); expect(lines()).toEqual([[1, D(14), D(18), 'work'], [0, D(16), D(16), 'off']])
  })
  it('a new one over an old merged bar', () => {
    addEventBand(0, D(15), D(16), 'PH'); old()
    expect(saveEvent(fresh('merge', 14, 18)).ok).toBe(true)
    expect([bars(0), bars(1)]).toEqual([[[D(15), D(16), 'PH', 'off', 'PH']], [[D(14), D(18), 'PH', null, null]]])
  })
  it('an old one made longer over a new one moves whole, and keeps what it carries', () => {
    old(14); setDayEvent(D(15), 0, 'PH')
    expect(eventLanding(own('repeat', [14, 14], 14, 16))).toMatchObject({ line: 1, moves: true, inWay: [{ from: D(15), to: D(15) }] })
    saveEvent(own('repeat', [14, 14], 14, 16))
    expect([ev(14), ev(15), [14, 15, 16].map(n => ev(n, 1))]).toEqual([NONE, NEW, [OLD, OLD, OLD]])
  })
  it('no row free: refused, nothing written', () => {
    old(16); addEventBand(1, D(14), D(18), 'X'); const was = snap()
    expect(saveEvent(fresh('merge', 14, 18))).toMatchObject({ ok: false, reason: 'full' }); expect(snap()).toBe(was)
  })
  it('one old over another old stays one event, on its row', () => {
    old(16); expect(saveEvent(fresh('merge', 14, 18, { kind: 'off', short: 'PH' })).ok).toBe(true)
    expect([bars(0), bars(1)]).toEqual([[[D(14), D(18), 'PH', 'off', 'PH']], []])
  })
  it('a bar never takes in one whose letters on the grid are other ones', () => {
    saveEvent({ line: 0, date: D(16), scope: 'day', text: 'PH', kind: null, short: 'ND' }); saveEvent(fresh('merge', 14, 18))
    expect([ev(16), bars(1).length]).toEqual([['PH', null, 'ND'], 1])
  })
})

describe('an event opened, then something changed behind its window', () => {
  const asOpened = { wasKind: null, wasShort: null, wasShown: { kind: 'off' as const, short: 'PH' } }
  it('the day it was opened on gone, the other an old one again: the old one is another event, kept as it is', () => {
    old(15)
    expect(saveEvent(own('repeat', [14, 15], 14, 15, asOpened)).ok).toBe(true)
    expect([ev(15), ev(14, 1), ev(15, 1)]).toEqual([OLD, NEW, NEW]); change(); expect(ev(15)).toEqual(OLD)
  })
  it('…saved as one bar, renamed, or deleted: the same', () => {
    old(15); const was = snap()
    saveEvent(own('merge', [14, 15], 14, 15, asOpened)); expect([ev(15), bars(1)]).toEqual([OLD, [[D(14), D(15), 'PH', null, null]]]); lwUndo(); expect(snap()).toBe(was)
    saveEvent(own('repeat', [14, 15], 14, 15, { ...asOpened, text: 'Camp', kind: 'work' })); expect(ev(15)).toEqual(OLD); lwUndo()
    saveEvent(own('repeat', [14, 15], 14, 15, { ...asOpened, text: '', kind: null })); expect(snap()).toBe(was)
  })
  it('one of its other days an old one again: that day is kept, and the rest moves whole', () => {
    old(15); setDayEvent(D(14), 0, 'PH')
    expect(eventLanding(own('merge', [14, 15], 14, 15, asOpened))).toMatchObject({ line: 1, moves: true, inWay: [{ from: D(15), to: D(15) }] })
    saveEvent(own('merge', [14, 15], 14, 15, asOpened)); expect([ev(14), ev(15), bars(1)]).toEqual([NONE, OLD, [[D(14), D(15), 'PH', null, null]]])
  })
  it('the whole of it gone: Save puts back what it was', () => {
    saveEvent(own('repeat', [14, 15], 14, 15, { wasKind: 'off', wasShort: 'ND' })); expect([ev(14), ev(15)]).toEqual([['PH', 'off', 'ND'], ['PH', 'off', 'ND']])
  })
  it('the preset made Work: a holiday of the Holidays form in the same run is not swallowed by "One merged bar"', () => {
    setDayEvent(D(14), 0, 'PH'); holidayAdd({ kind: 'ph', name: 'PH', from: D(15), to: D(15) }); expect(lines()).toHaveLength(1)
    updateEventType(at('PH'), { kind: 'work' })
    saveEvent(own('merge', [14, 15], 14, 15, asOpened))
    expect([ev(15), bars(1)]).toEqual([['PH', 'off', null], [[D(14), D(15), 'PH', null, null]]])
  })
  it('…but a kind he pressed himself reaches every day of it', () => {
    setDayEvent(D(14), 0, 'PH'); holidayAdd({ kind: 'ph', name: 'PH', from: D(15), to: D(15) }); updateEventType(at('PH'), { kind: 'work' })
    saveEvent(own('merge', [14, 15], 14, 15, { ...asOpened, kind: 'nolv' })); expect(bars(0)).toEqual([[D(14), D(15), 'PH', 'nolv', null]])
  })
  it('…nor do days that store different things part where he changed one of them: a kind, or letters, over a holiday of the form and one with its letters typed', () => {
    holidayAdd({ kind: 'ph', name: 'PH', from: D(14), to: D(14) }); saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: null, short: 'PH' }); expect(lines()).toHaveLength(1)
    const was = { wasKind: 'off' as const, wasShort: null }
    expect(eventLanding(own('merge', [14, 15], 14, 15, { ...was, kind: 'nolv' }))).toMatchObject({ line: 0, inWay: [] })
    expect(eventLanding(own('merge', [14, 15], 14, 15, { ...was, short: 'ZZ' }))).toMatchObject({ line: 0, inWay: [] })
    saveEvent(own('merge', [14, 15], 14, 15, { ...was, kind: 'nolv', short: 'ZZ' })); expect(bars(0)).toEqual([[D(14), D(15), 'PH', 'nolv', 'ZZ']])
  })
  it('one of its other days with other letters by now: the same; one whose kind is the one he has since written on the event is its own still', () => {
    setDayEvent(D(14), 0, 'PH'); setDayEvent(D(15), 0, 'PH', null, 'ND')
    saveEvent(own('repeat', [14, 15], 14, 15, { ...asOpened, text: 'Camp', kind: 'work' })); expect([ev(15), ev(15, 1)[0]]).toEqual([['PH', null, 'ND'], 'Camp'])
    lwUndo(); setDayEvent(D(14), 0, 'PH', 'nolv'); setDayEvent(D(15), 0, 'PH', 'nolv')
    saveEvent(own('repeat', [14, 15], 14, 15, { ...asOpened, text: 'Camp' })); expect([ev(14)[0], ev(15)[0]]).toEqual(['Camp', 'Camp'])
  })
  it('one of its other days of another kind by now: kept as it is, whether the rest is renamed, made one bar or deleted', () => {
    setDayEvent(D(14), 0, 'PH'); setDayEvent(D(15), 0, 'PH', 'free'); expect(lines()).toHaveLength(2)
    for (const scope of ['repeat', 'merge'] as const) {
      saveEvent(own(scope, [14, 15], 14, 15, { ...asOpened, text: 'Camp', kind: 'work', short: null })); expect(ev(15)).toEqual(['PH', 'free', null]); lwUndo()
    }
    saveEvent(own('repeat', [14, 15], 14, 15, { ...asOpened, text: '', kind: null })); expect(ev(15)).toEqual(['PH', 'free', null])
  })
  it('a bar whose name was typed in other letters, then Undo: still its own, on its row', () => {
    addEventBand(0, D(14), D(16), 'PH'); old()
    expect(eventLanding({ line: 0, date: D(14), scope: 'merge', from: D(14), to: D(16), text: 'ph', was: 'ph', wasFrom: D(14), wasTo: D(16) })).toMatchObject({ line: 0, inWay: [] })
  })
})

describe('the Holidays form', () => {
  it('its date alone changed: nothing is written on it that he did not press', () => {
    setDayEvent(D(14), 0, 'PH', null, 'HOL'); const l = hols()[0]!
    expect(holidayChange(l, { kind: 'ph', name: 'PH', from: D(15), to: D(15) }).ok).toBe(true); expect(ev(15)).toEqual(['PH', null, 'HOL'])
  })
  it('saved with nothing changed, a day, an Off day and a bar: nothing is written, and each goes on following its preset', () => {
    setDayEvent(D(14), 0, 'PH'); setDayEvent(D(16), 0, 'Off day'); addEventBand(1, D(18), D(19), 'PH'); const was = snap()
    for (const l of hols()) expect(holidayChange(l, { kind: l.kind, name: l.name, from: l.from, to: l.to }).ok).toBe(true)
    expect([hols().length, snap()]).toEqual([3, was])
    updateEventType(at('PH'), { kind: 'work' }); expect(hols().map(h => h.from)).toEqual([D(16)])
  })
  it('a bar’s date alone changed: nothing written on it either; a run whose one day carries its kind: the kind goes with it', () => {
    addEventBand(0, D(18), D(19), 'PH'); holidayChange(hols()[0]!, { kind: 'ph', name: 'PH', from: D(21), to: D(22) }); expect(bars(0)).toEqual([[D(21), D(22), 'PH', null, null]])
    setDayEvent(D(14), 0, 'PH'); holidayAdd({ kind: 'ph', name: 'PH', from: D(15), to: D(15) }); const l = hols()[0]!; expect([l.from, l.to]).toEqual([D(14), D(15)])
    holidayChange(l, { kind: 'ph', name: 'PH', from: D(9), to: D(10) }); expect(bars(0)).toContainEqual([D(9), D(10), 'PH', 'off', null])
  })
  it('its kind or its name changed: written as he said', () => {
    setDayEvent(D(14), 0, 'PH'); holidayChange(hols()[0]!, { kind: 'off', name: 'PH', from: D(14), to: D(14) }); expect(ev(14).slice(0, 2)).toEqual(['PH', 'free'])
    holidayChange(hols()[0]!, { kind: 'ph', name: 'Founders', from: D(14), to: D(14) }); expect(ev(14).slice(0, 2)).toEqual(['Founders', 'off'])
  })
  it('the new one’s line changed: the old one beside it is not touched', () => {
    old(15); updateEventType(at('PH'), { short: 'HOL' }); setDayEvent(D(14), 0, 'PH'); const l = hols()[0]!
    expect([l.from, l.to, l.short]).toEqual([D(14), D(14), 'HOL'])
    expect(holidayChange(l, { kind: 'ph', name: 'PH', from: l.from, to: l.to }).ok).toBe(true); expect(ev(15)).toEqual(OLD)
  })
  it('a line whose days are two events by now is no longer there: nothing changed, nothing deleted', () => {
    setDayEvent(D(14), 0, 'PH'); setDayEvent(D(15), 0, 'PH'); const l = hols()[0]!; expect(l.to).toBe(D(15))
    saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: 'off', short: 'PH' }); const was = snap()
    expect(holidayChange(l, { kind: 'ph', name: 'PH', from: l.from, to: l.to })).toMatchObject({ ok: false, reason: 'gone' })
    expect(holidayRemove(l)).toMatchObject({ ok: false, reason: 'gone' }); expect(snap()).toBe(was)
  })
})

describe('a name with no letter or digit', () => {
  it('its dot, written as its preset left it: saved unchanged, as one bar, and moved, it stays; the Holidays sheet carries it out and in', () => {
    addEventType('★', 'off', 'ST'); setDayEvent(D(15), 0, '★'); updateEventType(at('★'), { short: '' }); updateEventType(at('★'), { name: 'Star' }); expect(ev(15)).toEqual(['★', 'off', '•'])
    const star = { text: '★', was: '★' }, was = snap()
    expect(saveEvent(own('repeat', [15, 15], 15, 15, star)).ok).toBe(true); expect(snap()).toBe(was)
    expect(saveEvent(own('merge', [15, 15], 15, 16, star)).ok).toBe(true); expect(bars(0)).toEqual([[D(15), D(16), '★', 'off', '•']]); lwUndo()
    expect(moveEvent(0, D(15), D(15), 2)).toBe('moved'); expect(ev(17)).toEqual(['★', 'off', '•'])
    const sheet = holidaySheetRows(hols()).map(r => r.join(',')).join('\r\n'), draft = readHolidaySheet(sheet)[0]!.draft!; expect(draft).toMatchObject({ name: '★', short: '•' })
    deleteEvent(0, D(17)); expect(holidaysImport([draft])).toMatchObject({ ok: true, added: 1 }); expect(ev(17)).toEqual(['★', 'off', '•'])
  })
  it('a dot for a name that has letters is refused by the sheet and by the form', () => {
    expect(readHolidaySheet([['From', 'To', 'Name', 'Kind', 'On grid'], [D(14), '', 'National Day', 'PH', '•']].map(r => r.join(',')).join('\r\n'))[0]!.why).toContain('The short form is')
    expect(holidayAdd({ kind: 'ph', name: 'National Day', from: D(14), to: D(14), short: '•' })).toMatchObject({ ok: false }); expect(ev(14)).toEqual(NONE)
  })
  it('left by a preset that had no letters, it prints its dot still, and a new preset of the name passes it by', () => {
    addEventType('★', 'off', 'ST'); setDayEvent(D(15), 0, '★'); updateEventType(at('★'), { short: '' }); updateEventType(at('★'), { name: 'Star' }); addEventType('★', 'off', 'XX')
    expect([ev(15)[1], shortOf(getState().eventDefs, '★', day(15).eventShorts?.[0])]).toEqual(['off', '•'])
    setDayEvent(D(14), 0, '★'); expect(lines()).toHaveLength(2)
  })
})
