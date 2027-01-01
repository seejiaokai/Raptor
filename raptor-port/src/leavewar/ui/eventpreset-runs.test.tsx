// @vitest-environment jsdom
/* THE EVENT WINDOW HOLDS HIS OWN TOUCHES AND NOTHING ELSE (his D4970; a fresh Fable's redesign, 1 Jan 27): it shows the event as it stands now, whatever "Edit presets" or an
   Undo wrote behind it, and hands Save what he changed alone. The store's half: ../eventpreset-runs.test.ts. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  addEventBand, addEventType, getState, holidayAdd, initStore, lwHistInit, lwRedo, lwUndo, saveEvent, setDayEvent, setRole, updateEventType,
} from '../state/store'
import { memoryBackend } from '../state/storage'
import { classifyEvent, shortOf } from '../engine'
import { EventSheet } from './EventSheet'
import { warSheetCounts } from '../../state/guard'

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); lwHistInit() })
afterEach(cleanup)

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const press = (id: string) => fireEvent.click(screen.getByTestId(id))
const type = (id: string, value: string) => fireEvent.change(screen.getByTestId(id), { target: { value } })
const lit = (id: string) => screen.queryByTestId(id)?.getAttribute('aria-pressed') === 'true'
const val = (id: string) => (screen.getByTestId(id) as HTMLInputElement).value
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const day = (n: number) => getState().period.days.find(x => x.date === D(n))!
const ev = (n: number) => [day(n).events[0] ?? '', day(n).eventKinds?.[0] ?? null, day(n).eventShorts?.[0] ?? null]
const prints = (n: number) => shortOf(getState().eventDefs, day(n).events[0] ?? '', day(n).eventShorts?.[0])
const band = (n: number) => getState().period.bands.find(b => b.line === 0 && b.from <= D(n) && D(n) <= b.to)!
const snap = () => JSON.stringify([getState().eventDefs, getState().period.bands, getState().period.days])
const open = (n: number, extra = {}) => render(<EventSheet line={0} date={D(n)} onClose={() => {}} {...extra} />)
const inPresets = (change: () => void) => { press('event-edit-types'); change(); press('types-done') }
const leaveBox = (id: string, value: string) => { type(id, value); fireEvent.blur(screen.getByTestId(id)) }
const rename = (from: string, to: string) => leaveBox(`evtype-name-${at(from)}`, to)
const boxes = () => warSheetCounts().map(c => c.boxes)[0] ?? 0
/* name, On grid, the preset lit, the kind lit, what counts as his change */
const shows = () => [val('event-text'), val('event-short'), getState().eventDefs.find((_d, i) => lit(`event-quick-${i}`))?.name ?? (lit('event-other') ? 'Other…' : ''),
  ['off', 'free', 'nolv', 'work', 'note'].find(k => lit(`event-tag-${k}`)) ?? '', boxes()]
const old = (n: number, name = 'PH', to = 'Holiday') => { setDayEvent(D(n), 0, name); updateEventType(at(name), { name: to }) }
/* three ways of one holiday, none standing on its own: from this window, with its letters typed, and from the Holidays form. (An old day and a new one were one run here until his
   D4971: eventpreset-alone.test.tsx has the two) */
const three = () => { setDayEvent(D(14), 0, 'PH'); saveEvent({ line: 0, date: D(15), scope: 'day', text: 'PH', kind: null, short: 'PH' }); holidayAdd({ kind: 'ph', name: 'PH', from: D(16), to: D(16) }) }
const savesNothing = () => { const was = snap(); press('event-apply'); expect(snap()).toBe(was) }

describe('a run of days that store different things, opened whole from the Events list', () => {
  it('two days left by their preset: Save with nothing changed writes nothing', () => { setDayEvent(D(14), 0, 'PH'); old(15); open(14, { to: D(15), run: true }); savesNothing() })
  it.each([[14], [15]])('three ways of one holiday, opened by day %i: the same', n => { three(); open(n, { to: D(16), run: true }); savesNothing() })
  it('the preset’s letters changed in this window, Save: the day with its own letters prints what it printed', () => {
    three(); open(14, { to: D(16), run: true })
    inPresets(() => leaveBox(`evtype-short-${at('PH')}`, 'HOL')); press('event-apply')
    expect([prints(14), prints(15), prints(16)]).toEqual(['HOL', 'PH', 'HOL'])
  })
  it('the preset’s KIND changed in this window, Save: the day from the Holidays form stays a public holiday', () => {
    three(); open(14, { to: D(16), run: true })
    inPresets(() => press(`evtype-kind-${at('PH')}-work`)); press('event-apply')
    expect([ev(14), ev(16)]).toEqual([['PH', null, null], ['PH', 'off', null]])
  })
  it('"One merged bar", Save: the bar keeps the old letters', () => {
    setDayEvent(D(14), 0, 'PH'); old(15); open(14, { to: D(15), run: true }); press('event-mode-merge'); press('event-apply')
    act(() => { addEventType('PH', 'off', 'HOL') })
    expect([band(15).kind, shortOf(getState().eventDefs, band(15).text, band(15).short)]).toEqual(['off', 'PH'])
  })
  it('"Note" pressed: every day of it a note, its letters kept; letters typed: on every day', () => {
    setDayEvent(D(14), 0, 'PH'); old(15); open(14, { to: D(15), run: true }); press('event-tag-note'); press('event-apply')
    expect([ev(14), ev(15)]).toEqual([['PH', null, 'PH'], ['PH', null, 'PH']])
    cleanup(); open(14, { to: D(15), run: true }); type('event-short', 'ZZ'); press('event-apply')
    expect([ev(14)[2], ev(15)[2]]).toEqual(['ZZ', 'ZZ'])
  })
})

describe('what was written behind the open window', () => {
  it('a name with no letter, its letters typed, and the event gone: Save puts it back with them', () => {
    saveEvent({ line: 0, date: D(14), scope: 'day', text: '#', kind: null, short: 'FT', was: null }); open(14)
    act(() => { lwUndo() }); expect([ev(14)[0], val('event-short')]).toEqual(['', 'FT']); press('event-apply'); expect(ev(14)).toEqual(['#', null, 'FT'])
  })
  it('its own letters, another name typed, then its preset renamed: the letters go onto the new name, as without the rename', () => {
    const own = () => { saveEvent({ line: 0, date: D(14), scope: 'day', text: 'PH', kind: null, short: 'ZZ' }); open(14); type('event-text', 'Camp') }
    own(); press('event-apply'); expect(ev(14)).toEqual(['Camp', 'off', 'ZZ'])
    cleanup(); own(); inPresets(() => rename('PH', 'Holiday')); press('event-apply'); expect(ev(14)).toEqual(['Camp', 'off', 'ZZ'])
  })
  it('a delete, its Undo and its Redo: it shows the event as it stands, counts nothing, and Save writes nothing', () => {
    setDayEvent(D(14), 0, 'PH'); open(14); const opened = shows()
    inPresets(() => press(`evtype-del-${at('PH')}`)); expect(shows()).toEqual(['PH', 'PH', 'Other…', 'off', 0])
    act(() => { lwUndo() }); expect(shows()).toEqual(opened); savesNothing()
    cleanup(); open(14); act(() => { lwRedo() }); expect(shows()).toEqual(['PH', 'PH', 'Other…', 'off', 0]); savesNothing()
  })
  it('a rename there and back shows the preset lit, as a fresh opening does; two renames and a reset; each Save writes nothing', () => {
    setDayEvent(D(14), 0, 'PH'); open(14); inPresets(() => { rename('PH', 'Holiday'); rename('Holiday', 'PH') })
    const seen = shows(); savesNothing(); cleanup(); open(14); expect(seen).toEqual(shows()); expect(seen[2]).toBe('PH')
    cleanup(); setDayEvent(D(21), 0, 'SC'); open(21); inPresets(() => { rename('SC', 'Conf'); rename('Conf', 'Duty'); press('types-reset') }); savesNothing()
    cleanup(); addEventType('Polling Day', 'off', 'VOT'); setDayEvent(D(22), 0, 'Polling Day'); open(22); inPresets(() => press('types-reset')); savesNothing()
    expect(ev(22)).toEqual(['Polling Day', 'off', 'VOT'])
  })
  it('its preset’s letters changed: nothing is written on it, and it follows', () => {
    setDayEvent(D(14), 0, 'PH'); open(14); inPresets(() => leaveBox(`evtype-short-${at('PH')}`, 'HOL')); press('event-apply')
    expect([ev(14), prints(14)]).toEqual([['PH', null, null], 'HOL'])
  })
  it('letters typed first, then its preset deleted: his letters, its kind', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); type('event-short', 'RS'); inPresets(() => press(`evtype-del-${at('Off day')}`)); press('event-apply')
    expect(ev(14)).toEqual(['Off day', 'free', 'RS'])
  })
  it('the event itself gone (Undo of its making): Save puts there what the window shows', () => {
    saveEvent({ line: 0, date: D(14), scope: 'day', text: 'National Day', kind: 'off', short: 'NAT', was: null }); open(14)
    act(() => { lwUndo() }); expect(ev(14)[0]).toBe(''); press('event-apply'); expect(ev(14)).toEqual(['National Day', 'off', 'NAT'])
  })
})

describe('an event opened and touched, then left as it was', () => {
  it('a merged bar with a later one in the year: nothing written', () => {
    addEventBand(0, D(14), D(16), 'PH'); addEventBand(0, D(21), D(23), 'Off day'); open(14); savesNothing()
  })
  it('a bar left by its preset, and a holiday of the Holidays form, its lit preset pressed again: nothing written', () => {
    addEventBand(0, D(21), D(23), 'Off day'); updateEventType(at('Off day'), { name: 'Stand-down' }); open(21); savesNothing(); cleanup()
    holidayAdd({ kind: 'ph', name: 'PH', from: D(14), to: D(14) }); open(14); press(`event-quick-${at('PH')}`); savesNothing()
  })
  it('two days that spell its name in two ways: nothing written, its lit preset pressed or not; capitals alone typed go on both', () => {
    const two = () => { setDayEvent(D(14), 0, 'PH'); setDayEvent(D(15), 0, 'ph'); open(14, { to: D(15), run: true }) }
    two(); savesNothing(); cleanup(); two(); press(`event-quick-${at('PH')}`); savesNothing()
    cleanup(); two(); type('event-text', 'ph'); press('event-apply'); expect([ev(14)[0], ev(15)[0]]).toEqual(['ph', 'ph'])
  })
  it('the dot of a name with no letter, typed there as it stands: no change; typed on another event, refused; never carried to another name', () => {
    const star = () => { addEventType('★', 'off', 'ST'); setDayEvent(D(14), 0, '★'); updateEventType(at('★'), { short: '' }); updateEventType(at('★'), { name: 'Star' }); open(14) }
    star(); expect(ev(14)).toEqual(['★', 'off', '•']); savesNothing(); cleanup()
    open(14); type('event-short', '•'); savesNothing(); cleanup()
    open(14); type('event-text', 'Visit'); press('event-apply'); expect(ev(14)).toEqual(['Visit', 'off', null]); cleanup()
    open(15); type('event-text', 'Camp'); type('event-short', '•'); press('event-apply')
    expect([screen.getByTestId('event-problem').textContent, ev(15)[0]]).toEqual(['The short form is one to three letters or digits, with no space.', ''])
  })
  it('an Off day named PH, the PH preset lit by its name, pressed, Save: a public holiday', () => {
    setDayEvent(D(14), 0, 'PH', 'free'); open(14); press(`event-quick-${at('PH')}`); press('event-apply')
    expect(ev(14)).toEqual(['PH', null, null]); expect(classifyEvent(getState().eventDefs, 'PH')).toBe('off')
  })
  it('an event left by its preset, given another name: letters he typed go with it; its preset’s own do not (PH, Off day)', () => {
    old(14); open(14); type('event-short', 'ZZ'); press('event-apply'); cleanup(); open(14); type('event-text', 'Camp'); press('event-apply'); expect(ev(14)).toEqual(['Camp', 'off', 'ZZ'])
    cleanup(); old(15, 'Off day', 'Rest'); open(15); type('event-text', 'Camp'); press('event-apply'); expect(ev(15)).toEqual(['Camp', 'free', null])
  })
  it('letters typed and rubbed out on an event left by its preset: kept', () => {
    old(14); open(14); type('event-short', 'X'); type('event-short', ''); press('event-apply'); expect(ev(14)).toEqual(['PH', 'off', 'PH'])
  })
})
