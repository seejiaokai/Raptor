// @vitest-environment jsdom
/* A RUN OF ONE EVENT SAVED AGAIN (his D4970; a fresh Fable's redesign, 1 Jan 27: docs/superpowers/briefs/2027-01-01-preset-keep-redesign-fable.md).
   Next-door days that look the same are one event, and may store different things: one follows its preset, one carries its kind, one its letters. One that carries BOTH stands on its
   own and is another event (his D4971: eventpreset-alone.test.ts); until that answer an old day and a new one were one run here.
   A Save hands in what he changed and nothing else, so each day keeps what it carries; and where several become one bar, the bar keeps what any of them carried. */
import { beforeEach, describe, expect, it } from 'vitest'
import { eventLines, shortOf } from './engine'
import {
  addEventBand, addEventType, getState, holidayAdd, holidayChange, initStore, lwHistInit, saveEvent, setDayEvent, setRole, updateEventType, type EventSave,
} from './state/store'
import { memoryBackend } from './state/storage'
import { holidaysIn } from './sync'

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); lwHistInit() })

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const rename = (from: string, to: string) => expect(updateEventType(at(from), { name: to })).toBeNull()
const day = (n: number) => getState().period.days.find(x => x.date === D(n))!
const ev = (n: number, l = 0) => [day(n).events[l] ?? '', day(n).eventKinds?.[l] ?? null, day(n).eventShorts?.[l] ?? null]
const prints = (n: number) => shortOf(getState().eventDefs, day(n).events[0] ?? '', day(n).eventShorts?.[0])
const band = (n: number) => getState().period.bands.find(b => b.line === 0 && b.from <= D(n) && D(n) <= b.to)!
const barPrints = (n: number) => shortOf(getState().eventDefs, band(n).text, band(n).short)
const lines = () => eventLines(getState().period, getState().eventRows, getState().eventDefs, D(1)).filter(l => l.from >= D(8) && l.from <= D(23)).map(l => [l.line, l.from, l.to])
const snap = () => JSON.stringify([getState().eventDefs, getState().period.bands, getState().period.days])
/* the event of days a to z opened on day `on`, saved over from to `to`; nothing of it changed but what `more` says */
const save = (scope: EventSave['scope'], [a, z]: [number, number], from: number, to: number, more: Partial<EventSave> = {}) =>
  expect(saveEvent({ line: 0, date: D(a), scope, from: D(from), to: D(to), text: 'PH', was: 'PH', wasFrom: D(a), wasTo: D(z), ...more }).ok).toBe(true)
/* the 14th from the event window, the 15th with its letters typed, the 16th from the Holidays form: one line, three ways of being the same holiday, none standing on its own */
const three = () => {
  setDayEvent(D(14), 0, 'PH'); saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: null, short: 'PH' }); holidayAdd({ kind: 'ph', name: 'PH', from: D(16), to: D(16) })
  expect(lines()).toEqual([[0, D(14), D(16)]])
}
const THREE = [['PH', null, null], ['PH', null, 'PH'], ['PH', 'off', null]]

describe('saved as days: each keeps what it carries', () => {
  it('saved whole with nothing changed: nothing is written', () => {
    three(); const was = snap(); save('repeat', [14, 16], 14, 16); expect(snap()).toBe(was)
  })
  it('its preset renamed, every day of it left behind: one event still, saved whole, and a new preset of the name passes it by', () => {
    three(); rename('PH', 'Holiday'); expect(lines()).toEqual([[0, D(14), D(16)]])
    const was = snap(); save('repeat', [14, 16], 14, 16); expect(snap()).toBe(was)
    addEventType('PH', 'off', 'HOL'); expect([14, 15, 16].map(prints)).toEqual(['PH', 'PH', 'PH'])
  })
  it('letters he typed that are the suggested ones stay too', () => {
    saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: null, short: 'PH' }); setDayEvent(D(14), 0, 'PH')
    save('repeat', [14, 15], 14, 15, { kind: null })
    expect([ev(14), ev(15)]).toEqual([['PH', null, null], ['PH', null, 'PH']])
  })
  it('the preset’s letters or kind changed before the Save: each day keeps what it carries', () => {
    three(); updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'work' })
    save('repeat', [14, 16], 14, 16)
    expect([ev(14), ev(15), ev(16)]).toEqual(THREE)
  })
  it('made a day longer: the new day takes what the day it was opened on carries', () => {
    three(); save('repeat', [14, 16], 14, 17, { date: D(15) })
    expect([14, 15, 16, 17].map(n => ev(n))).toEqual([...THREE, THREE[1]])
  })
  it('another event in the way: each day goes to the next row with what it carried', () => {
    three(); setDayEvent(D(17), 0, 'Camp'); save('repeat', [14, 16], 14, 17)
    expect([14, 15, 16, 17].map(n => ev(n, 1))).toEqual([...THREE, THREE[0]])
    expect([14, 15, 16, 17].map(n => ev(n)[0])).toEqual(['', '', '', 'Camp'])
  })
  it('a new repeat of a new preset laid over an old day goes on a free row and leaves it as it is, whatever the new one becomes', () => {
    setDayEvent(D(15), 0, 'PH'); rename('PH', 'Holiday'); addEventType('PH', 'off')
    save('repeat', [14, 16], 14, 16, { kind: null, was: null, wasFrom: undefined, wasTo: undefined })
    updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'work' })
    expect([ev(14), ev(15), ev(16)]).toEqual([['', null, null], ['PH', 'off', 'PH'], ['', null, null]]); expect([14, 15, 16].map(n => ev(n, 1))).toEqual([14, 15, 16].map(() => ['PH', null, null]))
  })
  it('what he does change reaches every day of it', () => {
    three(); save('repeat', [14, 16], 14, 16, { kind: 'nolv', short: 'ZZ' })
    expect([14, 15, 16].map(n => ev(n))).toEqual([14, 15, 16].map(() => ['PH', 'nolv', 'ZZ']))
  })
  it('"none of its own", said, is none: a kind and letters taken off', () => {
    three(); save('repeat', [14, 16], 14, 16, { kind: null, short: null })
    expect([14, 15, 16].map(n => ev(n))).toEqual([14, 15, 16].map(() => ['PH', null, null]))
  })
  it('an event typed in small letters is the preset’s, and is kept as the name goes', () => {
    setDayEvent(D(14), 0, 'ph'); rename('PH', 'Holiday'); expect(ev(14)).toEqual(['ph', 'off', 'PH'])
  })
})

describe('saved as one bar: the bar keeps what any of them carried', () => {
  it('days left behind, every one: a new preset of the name passes the bar by', () => {
    three(); rename('PH', 'Holiday'); save('merge', [14, 16], 14, 16); addEventType('PH', 'off', 'HOL')
    expect([band(15).kind, barPrints(15)]).toEqual(['off', 'PH'])
  })
  it('the three ways of one holiday', () => {
    three(); save('merge', [14, 16], 14, 16); expect(band(14)).toMatchObject({ kind: 'off', short: 'PH' })
  })
  it('a new bar of a new preset laid over an old day: on a free row, following its preset; the old day stands as it did (D4971)', () => {
    setDayEvent(D(16), 0, 'PH'); rename('PH', 'Holiday'); addEventType('PH', 'off')
    save('merge', [14, 18], 14, 18, { kind: null, was: null, wasFrom: undefined, wasTo: undefined })
    updateEventType(at('PH'), { short: 'HOL' }); updateEventType(at('PH'), { kind: 'work' })
    expect(band(16)).toBeUndefined(); expect(ev(16)).toEqual(['PH', 'off', 'PH'])
    expect(getState().period.bands.find(b => b.line === 1)).toEqual({ line: 1, from: D(14), to: D(18), text: 'PH', kind: null })
  })
  it('one over nothing of its name follows its preset still', () => {
    save('merge', [14, 16], 14, 16, { kind: null, was: null, wasFrom: undefined, wasTo: undefined })
    expect([band(14).kind ?? null, band(14).short ?? null]).toEqual([null, null])
  })
  it('a bar left by its preset: saved unchanged writes nothing; made longer it keeps both', () => {
    addEventBand(0, D(14), D(16), 'Off day'); rename('Off day', 'Stand-down'); const was = snap(), own = { text: 'Off day', was: 'Off day' }
    save('merge', [14, 16], 14, 16, own); expect(snap()).toBe(was)
    save('merge', [14, 16], 14, 17, own); expect(band(17)).toMatchObject({ kind: 'free', short: 'OFF' })
  })
})

describe('the Holidays form', () => {
  it('such a line changed with nothing touched keeps the letters any of its days carries', () => {
    three(); const l = holidaysIn(2026).find(h => h.from === D(14))!
    expect(holidayChange(l, { kind: 'ph', name: l.name, from: l.from, to: l.to }).ok).toBe(true)
    expect(band(14)).toMatchObject({ kind: 'off', short: 'PH' })
  })
})
