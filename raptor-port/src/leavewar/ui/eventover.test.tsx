// @vitest-environment jsdom
/* THE EVENT WINDOW SAYS WHICH ROW THE EVENT GOES ON BEFORE SAVE (his D4950, D4951; [EVENT-WINDOW-LEADS] 27, 28, 42): an
   amber line above Save, over the green words, whenever another event stands in the way; red words when nothing can be
   saved. The words are the drawings' of record: docs/mock/2026-12-31-event-over-event, 2026-12-31-event-six-rows. */
import { readFileSync } from 'node:fs'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addEventBand, addEventRow, getState, holidayAdd, initStore, MAX_EVENT_ROWS, setDayEvent, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { EventSheet } from './EventSheet'

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })
afterEach(cleanup)

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const press = (id: string) => fireEvent.click(screen.getByTestId(id))
const line = () => screen.queryByTestId('event-otherrow')?.textContent ?? null
const open = (from: number, to: number, name = 'Exercise', extra = {}) => {
  render(<EventSheet line={0} date={D(from)} to={to > from ? D(to) : undefined} onClose={() => {}} {...extra} />)
  if (name) fireEvent.change(screen.getByTestId('event-text'), { target: { value: name } })
}
const on = (n: number, l: number) => {
  const p = getState().period
  return p.bands.find(b => b.line === l && b.from <= D(n) && D(n) <= b.to)?.text ?? p.days.find(d => d.date === D(n))!.events[l] ?? ''
}

describe('the amber line, before Save', () => {
  it('names a one-day event in the way, and the row; Save does what it says', () => {
    setDayEvent(D(16), 0, 'Off day', 'free')
    open(14, 18)
    expect(line()).toBe('“Off day” is already on 16 Dec, so Save puts this event on the Event 2 row.')
    press('event-apply')
    expect([on(16, 0), on(14, 1), on(16, 1), on(18, 1)]).toEqual(['Off day', 'Exercise', 'Exercise', 'Exercise'])
  })
  it('names a merged bar by its days, under "Repeat each day" and "One merged bar" alike', () => {
    addEventBand(0, D(16), D(17), 'Camp')
    open(14, 18)
    const says = '“Camp” is already on 16–17 Dec, so Save puts this event on the Event 2 row.'
    expect(line()).toBe(says)
    press('event-mode-repeat')
    expect(line()).toBe(says)
  })
  it('names two', () => {
    setDayEvent(D(15), 0, 'Off day', 'free'); setDayEvent(D(17), 0, 'PH')
    open(14, 18)
    expect(line()).toBe('“Off day” is already on 15 Dec and “PH” on 17 Dec, so Save puts this event on the Event 2 row.')
  })
  it('counts the days from three events on', () => {
    setDayEvent(D(15), 0, 'Off day', 'free'); setDayEvent(D(16), 0, 'PH'); addEventBand(0, D(17), D(18), 'Camp')
    open(14, 18)
    expect(line()).toBe('Other events are already on 4 of these days, so Save puts this event on the Event 2 row.')
  })
  it('says "moves" for an event made longer', () => {
    expect(addEventBand(0, D(7), D(8), 'Camp')).toBe('set'); setDayEvent(D(10), 0, 'Off day', 'free')
    render(<EventSheet line={0} date="2026-12-07" onClose={() => {}} />)
    expect(line(), 'its own days are not in its way').toBeNull()
    press('event-day-2026-12-07'); press('event-day-2026-12-11')
    expect(line()).toBe('“Off day” is already on 10 Dec, so Save moves this event to the Event 2 row.')
  })
  it('nothing in the way, or the same event there: no line', () => {
    setDayEvent(D(16), 0, 'PH')
    open(14, 18, 'PH')
    press('event-mode-repeat')
    expect(line()).toBeNull()
  })
  it('a drag that only meets an event opens a new one, without Move or Delete; that event stays', () => {
    setDayEvent(D(14), 0, 'PH')
    open(14, 18, '')
    expect((screen.getByTestId('event-text') as HTMLInputElement).value).toBe('')
    expect([screen.queryByTestId('event-delete'), screen.queryByTestId('event-move')]).toEqual([null, null])
    fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Exercise' } })
    expect(line()).toBe('“PH” is already on 14 Dec, so Save puts this event on the Event 2 row.')
    press('event-apply')
    expect([on(14, 0), on(14, 1)]).toEqual(['PH', 'Exercise'])
  })
  /* the walk's designer, 1 Jan 27: its title names the five days, and Delete took the first alone */
  it('a drag over exactly the days of a repeated event opens it whole, as the Events list does: Delete takes every day, no Move, "Repeat each day" lit', () => {
    for (const n of [14, 15, 16]) setDayEvent(D(n), 0, 'Camp')
    setDayEvent(D(17), 0, 'Visit')
    open(14, 16, '')
    expect(screen.queryByTestId('event-move')).toBeNull()
    expect(screen.getByTestId('event-mode-repeat').className).toBe(screen.getByTestId('event-scope-range').className)
    press('event-delete')
    expect([14, 15, 16, 17].map(n => on(n, 0))).toEqual(['', '', '', 'Visit'])
  })
  it('…saved with nothing changed it stays a word a day, no bar made of it', () => {
    for (const n of [14, 15, 16]) setDayEvent(D(n), 0, 'Camp')
    const was = JSON.stringify([getState().period.bands, getState().period.days])
    open(14, 16, '')
    press('event-apply')
    expect(JSON.stringify([getState().period.bands, getState().period.days])).toBe(was)
  })
  it('a drag over exactly a merged bar’s days keeps its Move and its Delete', () => {
    addEventBand(0, D(14), D(16), 'Camp')
    open(14, 16, '', { onMove: () => {} })
    expect(screen.getByTestId('event-move')).not.toBeNull()
    press('event-delete')
    expect([14, 15, 16].map(n => on(n, 0))).toEqual(['', '', ''])
  })
  it('a drag over exactly the days of one event opens that event; renamed, it stays on its row', () => {
    for (const n of [14, 15, 16]) setDayEvent(D(n), 0, 'Camp')
    open(14, 16, 'Camp 2')
    expect([screen.getByTestId('event-delete') !== null, line()]).toEqual([true, null])
    press('event-apply')
    expect([14, 15, 16].map(n => on(n, 0))).toEqual(['Camp 2', 'Camp 2', 'Camp 2'])
  })
})

describe('no row free', () => {
  const SIX = 'All six Event rows on the Leave War are already used on those dates. Delete an event there, or pick other dates.'
  it('fewer than six rows: today’s words, no amber line, nothing saved, what he typed kept', () => {
    setDayEvent(D(16), 0, 'X0'); setDayEvent(D(16), 1, 'X1')
    open(14, 18)
    expect(line()).toBeNull()
    press('event-apply')
    expect(screen.getByTestId('event-problem').textContent).toBe('Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again.')
    expect((screen.getByTestId('event-text') as HTMLInputElement).value).toBe('Exercise')
    expect(getState().period.bands.some(b => b.text === 'Exercise')).toBe(false)
  })
  it('all six used: the new words, in the event window and for the Holidays form', () => {
    act(() => { while (getState().eventRows < MAX_EVENT_ROWS) addEventRow() })
    for (let l = 0; l < MAX_EVENT_ROWS; l++) setDayEvent(D(16), l, 'X' + l)
    open(14, 18)
    press('event-apply')
    expect(screen.getByTestId('event-problem').textContent).toBe(SIX)
    expect(holidayAdd({ kind: 'ph', name: 'PH', from: D(16), to: D(16) })).toMatchObject({ ok: false, reason: 'full', message: SIX })
  })
  it('the refusals above Save wear the Holidays form’s red, "Edit presets" keeps its amber', () => {
    const css = readFileSync('src/leavewar/ui/eventsheet.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    const rule = css.match(/\.evsaid > \.note\.warn \{[^}]*color:\s*#FF7A84[^}]*\}/)
    expect(rule?.[0]).toMatch(/font-size:\s*12\.5px/)
    expect(rule?.[0]).toMatch(/font-weight:\s*700/)
    expect(readFileSync('src/leavewar/ui/bidpicker.css', 'utf8')).toMatch(/\.bidsheet \.note\.warn \{\s*color: #F2C879/)
  })
})

/* A REFUSAL GOES WITH WHAT IT REFUSED (the walk of 1 Jan 27; [EVENT-WINDOW-LEADS] 8): the red words say "pick other dates", and stood on beside the amber line
   that says Save will work; and a refusal of "Edit presets" stood in red above Save of an event with nothing wrong */
describe('the red words go at the next change', () => {
  const red = () => screen.queryByTestId('event-problem')?.textContent ?? null
  const full = () => { for (let l = 0; l < getState().eventRows; l++) setDayEvent(D(16), l, 'X' + l) }
  it('other dates picked, as they say: gone, and Save saves', () => {
    full(); open(14, 18); press('event-apply'); expect(red()).toMatch(/^Every Event row/)
    press('event-day-2026-12-21'); expect(red()).toBeNull()
    press('event-day-2026-12-22'); press('event-apply')
    expect([on(21, 0), on(22, 0)]).toEqual(['Exercise', 'Exercise'])
  })
  it('a short form put right, a name typed, a shape or a kind pressed: gone', () => {
    open(14, 18, 'Exercise')
    const hash = () => { fireEvent.change(screen.getByTestId('event-short'), { target: { value: '#' } }); press('event-apply'); expect(red()).not.toBeNull() }
    hash(); fireEvent.change(screen.getByTestId('event-short'), { target: { value: 'EX' } }); expect(red()).toBeNull()
    hash(); fireEvent.change(screen.getByTestId('event-text'), { target: { value: 'Exercise 2' } }); expect(red()).toBeNull()
    hash(); press('event-mode-repeat'); expect(red()).toBeNull()
    hash(); press('event-tag-off'); expect(red()).toBeNull()
  })
  it('a row added behind the window: gone', () => {
    full(); open(14, 18); press('event-apply'); expect(red()).not.toBeNull()
    act(() => { addEventRow() }); expect(red()).toBeNull()
  })
  it('nothing changed: it stays, and a second refused Save says it still', () => {
    full(); open(14, 18); press('event-apply'); const said = red(); press('event-apply'); expect([said !== null, red()]).toEqual([true, said])
  })
  it('"Edit presets" opened and left with nothing changed: the event is refused still, and says so; a refusal there takes none of it', () => {
    full(); open(14, 18); press('event-apply'); const said = red()
    press('event-edit-types'); expect(red()).toBeNull(); press('types-done'); expect([said !== null, red()]).toEqual([true, said])
    press('event-edit-types'); press('evtype-add-btn'); expect(red()).toMatch(/needs a name/); press('types-back'); expect(red()).toBe(said)
  })
  it('a refusal of "Edit presets" stays there: none of it above Save, none on going back in', () => {
    open(14, 18); press('event-edit-types'); press('evtype-add-btn'); expect(red()).toMatch(/needs a name/)
    press('types-done'); expect([screen.queryByTestId('event-apply') !== null, red()]).toEqual([true, null])
    press('event-edit-types'); expect(red()).toBeNull()
  })
  it('a finger on Done whose tap is lost as the sentence comes: the next tap goes back, it is not held a second time', () => {
    open(14, 18); press('event-edit-types')
    const box = screen.getByTestId('evtype-name-1'), done = () => screen.getByTestId('types-done')
    fireEvent.change(box, { target: { value: 'PH' } })
    fireEvent.pointerDown(done()); fireEvent.pointerUp(done()); fireEvent.blur(box)      // the click falls on the sentence
    expect(red()).toBe('PH is already an event type')
    fireEvent.pointerDown(done()); fireEvent.pointerUp(done()); fireEvent.click(done())
    expect([screen.queryByTestId('event-apply') !== null, red()]).toEqual([true, null])
  })
  it('a preset’s name refused as Done is pressed is said in "Edit presets", which waits once; the next Done goes back', async () => {
    open(14, 18); press('event-edit-types')
    const box = screen.getByTestId('evtype-name-1'), done = screen.getByTestId('types-done')
    fireEvent.change(box, { target: { value: 'PH' } })
    fireEvent.pointerDown(done); fireEvent.blur(box); fireEvent.pointerUp(done); fireEvent.click(done)
    await act(() => new Promise<void>(r => { setTimeout(r, 30) }))
    expect([screen.queryByTestId('types-done') !== null, red()]).toEqual([true, 'PH is already an event type'])
    press('types-done'); expect([screen.queryByTestId('event-apply') !== null, red()]).toEqual([true, null])
  })
})
