// @vitest-environment jsdom
/* THE EVENT WINDOW STILL OPEN WHEN ITS PRESET IS RENAMED, DELETED OR RESET AWAY (his D4970): the change writes the event's kind and letters on the event
   behind the window, which had read both as "none" when it opened. Its next Save must not wipe them, and it shows the event as a fresh opening would. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addEventBand, addEventType, getState, initStore, setDayEvent, setRole, updateEventType } from '../state/store'
import { memoryBackend } from '../state/storage'
import { EventSheet } from './EventSheet'
import { sheetCountAsks } from './sheetask'
import { warSheetCounts } from '../../state/guard'

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })
afterEach(cleanup)

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const press = (id: string) => fireEvent.click(screen.getByTestId(id))
const lit = (id: string) => screen.getByTestId(id).getAttribute('aria-pressed') === 'true'
const val = (id: string) => (screen.getByTestId(id) as HTMLInputElement).value
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const ev = (n: number) => { const d = getState().period.days.find(x => x.date === D(n))!; return [d.events[0] ?? '', d.eventKinds?.[0] ?? null, d.eventShorts?.[0] ?? null] }
const open = (n: number, extra = {}) => render(<EventSheet line={0} date={D(n)} onClose={() => {}} {...extra} />)
const inPresets = (change: () => void) => { press('event-edit-types'); change(); press('types-done') }
const rename = (from: string, to: string) => { const b = screen.getByTestId(`evtype-name-${at(from)}`); fireEvent.change(b, { target: { value: to } }); fireEvent.blur(b) }

describe('its preset changed in "Edit presets", then Save with nothing else touched', () => {
  it('Off day renamed: saved as it was, OFF in "On grid", "Other…" and Off day lit', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); inPresets(() => rename('Off day', 'Stand-down'))
    expect([val('event-text'), val('event-short'), lit('event-other'), lit('event-tag-free')]).toEqual(['Off day', 'OFF', true, true])
    press('event-apply'); expect(ev(14)).toEqual(['Off day', 'free', 'OFF'])
  })
  it('deleted: the same', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); inPresets(() => press(`evtype-del-${at('Off day')}`))
    expect(val('event-short')).toBe('OFF')
    press('event-apply'); expect(ev(14)).toEqual(['Off day', 'free', 'OFF'])
  })
  it('reset away: the same', () => {
    addEventType('Polling Day', 'off', 'VOT'); setDayEvent(D(14), 0, 'Polling Day'); open(14); inPresets(() => press('types-reset'))
    expect([val('event-short'), lit('event-tag-off')]).toEqual(['VOT', true])
    press('event-apply'); expect(ev(14)).toEqual(['Polling Day', 'off', 'VOT'])
  })
  it('deleted, and a new preset of its name made there: the event keeps its kind and its letters, and is not shown as the new one', () => {
    setDayEvent(D(14), 0, 'PH'); open(14)
    inPresets(() => { press(`evtype-del-${at('PH')}`); rename('SC', 'PH') })
    expect([lit('event-other'), lit('event-tag-off')]).toEqual([true, true])
    press('event-apply'); expect(ev(14)).toEqual(['PH', 'off', 'PH'])
  })
  it('another kind first, then another name: the kind it had just before the name went', () => {
    setDayEvent(D(14), 0, 'PH'); open(14); inPresets(() => { press(`evtype-kind-${at('PH')}-free`); rename('PH', 'Holiday') })
    expect(lit('event-tag-free')).toBe(true)
    press('event-apply'); expect(ev(14)).toEqual(['PH', 'free', 'PH'])
  })
  it('a repeated event opened whole, and a merged bar: every day, and the bar, keep them', () => {
    for (const n of [14, 15, 16]) setDayEvent(D(n), 0, 'Off day')
    open(14, { to: D(16), run: true }); inPresets(() => rename('Off day', 'Stand-down')); press('event-apply')
    expect([14, 15, 16].map(ev)).toEqual([14, 15, 16].map(() => ['Off day', 'free', 'OFF']))
    cleanup(); addEventBand(0, D(21), D(22), 'Stand-down')
    open(21); inPresets(() => rename('Stand-down', 'Rest')); press('event-apply')
    expect(getState().period.bands.find(b => b.from === D(21))).toMatchObject({ text: 'Stand-down', kind: 'free', short: 'OFF' })
  })
  it.each([['Off day'], ['PH']])('the window is not taken as changed by it, and what he then types is a change, which asks (%s; his D4992)', name => {
    const asks = () => warSheetCounts().some(sheetCountAsks)
    setDayEvent(D(14), 0, name); open(14); expect(asks()).toBe(false)
    inPresets(() => rename(name, 'Stand-down')); expect(asks()).toBe(false)
    fireEvent.change(screen.getByTestId('event-short'), { target: { value: 'ZZ' } }); expect(asks()).toBe(true)
  })
  it('an event left by its preset, opened later and given another name: a holiday’s letters are suggested anew, as before', () => {
    setDayEvent(D(14), 0, 'PH'); updateEventType(at('PH'), { name: 'Holiday' }); expect(ev(14)).toEqual(['PH', 'off', 'PH'])
    open(14); expect(val('event-short')).toBe('PH')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Founders Day' } })
    expect(val('event-short')).toBe('FD'); press('event-apply'); expect(ev(14)).toEqual(['Founders Day', 'off', null])
  })
  it('the same for an Off day: its letters are suggested anew', () => {
    setDayEvent(D(14), 0, 'Off day'); updateEventType(at('Off day'), { name: 'Stand-down' }); open(14); expect(val('event-short')).toBe('OFF')
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Sports Day' } }); expect(val('event-short')).toBe('SD')
  })
  it('opened after the rename, and the rename taken back behind it: it follows, and Save writes nothing of the undone', () => {
    setDayEvent(D(14), 0, 'Off day'); updateEventType(at('Off day'), { name: 'Stand-down' }); open(14); expect(val('event-short')).toBe('OFF')
    act(() => { updateEventType(at('Stand-down'), { name: 'Off day' }); setDayEvent(D(14), 0, 'Off day') }); expect(ev(14)).toEqual(['Off day', null, null])
    expect([val('event-short'), warSheetCounts().some(sheetCountAsks)]).toEqual(['OFF', false])
    press('event-apply'); expect(ev(14)).toEqual(['Off day', null, null])
  })
})

describe('what he has typed or pressed himself is left alone', () => {
  it('his letters, typed before the rename', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); fireEvent.change(screen.getByTestId('event-short'), { target: { value: 'REST'.slice(0, 3) } })
    inPresets(() => rename('Off day', 'Stand-down'))
    expect(val('event-short')).toBe('RES'); press('event-apply'); expect(ev(14)).toEqual(['Off day', 'free', 'RES'])
  })
  it('his kind under "Other…"', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); press('event-other'); press('event-tag-nolv')
    inPresets(() => rename('Off day', 'Stand-down'))
    expect(lit('event-tag-nolv')).toBe(true); press('event-apply'); expect(ev(14)).toEqual(['Off day', 'nolv', 'OFF'])
  })
  it('another name typed first: the kind and letters of the old one are not put on it', () => {
    setDayEvent(D(14), 0, 'Off day'); open(14); fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Camp' } }); press('event-other')
    inPresets(() => updateEventType(at('Off day'), { name: 'Stand-down' })); press('event-apply')
    expect(ev(14)[0]).toBe('Camp'); expect(ev(14)[2]).toBeNull()
  })
})
