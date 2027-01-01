// @vitest-environment jsdom
/* AN OLD PH AND A NEW PH ARE TWO EVENTS, IN THE WINDOWS (his D4971): what he opens, what the amber line says, what Save leaves alone. The store's half: ../eventpreset-alone.test.ts. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { addEventBand, addEventType, deleteEvent, getState, initStore, lwHistInit, lwUndo, saveEvent, setRole, updateEventType } from '../state/store'
import { memoryBackend } from '../state/storage'
import { EventSheet } from './EventSheet'

beforeEach(() => { initStore(memoryBackend()); setRole('admin'); lwHistInit() })
afterEach(cleanup)

const D = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
const press = (id: string) => fireEvent.click(screen.getByTestId(id))
const type = (id: string, value: string) => fireEvent.change(screen.getByTestId(id), { target: { value } })
const at = (name: string) => getState().eventDefs.findIndex(d => d.name === name)
const day = (n: number) => getState().period.days.find(x => x.date === D(n))!
const ev = (n: number, l = 0) => [day(n).events[l] ?? '', day(n).eventKinds?.[l] ?? null, day(n).eventShorts?.[l] ?? null]
const bars = (l: number) => getState().period.bands.filter(b => b.line === l && b.from >= D(8) && b.from <= D(23)).map(b => [b.from, b.to, b.text, b.kind ?? null, b.short ?? null])
const open = (n: number, extra = {}) => render(<EventSheet line={0} date={D(n)} onClose={() => {}} {...extra} />)
const inPresets = (change: () => void) => { press('event-edit-types'); change(); press('types-done') }
/* one day of PH, one step of Undo */
const one = (n: number, more = {}) => { expect(saveEvent({ line: 0, date: D(n), scope: 'day', text: 'PH', kind: null, short: null, was: null, ...more }).ok).toBe(true) }
const old15 = () => { one(15); updateEventType(at('PH'), { name: 'Holiday' }) }
/* THE OLD DAY THAT UNDO PUTS BACK: the old PH on the 15th deleted, then two new ones, 14 and 15, in one Save on that same row, their one line opened whole. Two presses of Undo bring
   the old one back. (Saved over the old one the new PH goes to the Event 2 row, so the 15th here was never the new one's, and nothing came back: the plan's checker, 2 Jan 27) */
const newRunOverDeleted = () => {
  old15(); addEventType('PH', 'off', 'PH'); expect(deleteEvent(0, D(15))).toBe(true)
  expect(saveEvent({ line: 0, date: D(14), scope: 'repeat', from: D(14), to: D(15), text: 'PH', kind: null, short: null, was: null }).ok).toBe(true)
  expect([ev(14), ev(15)]).toEqual([NEW, NEW]); open(14, { to: D(15), run: true })
}
/* the same, each new day a Save of its own, the 15th last: two presses of Undo leave the new 14th beside the old 15th */
const newDayBesideUndone = () => {
  old15(); addEventType('PH', 'off', 'PH'); one(14); expect(deleteEvent(0, D(15))).toBe(true); one(15)
  expect([ev(14), ev(15)]).toEqual([NEW, NEW]); open(14, { to: D(15), run: true })
}
const undoTwice = () => { act(() => { lwUndo() }); act(() => { lwUndo() }) }
const OLD = ['PH', 'off', 'PH'], NEW = ['PH', null, null], NONE = ['', null, null]
const WAY = '“PH” is already on 15 Dec, so Save puts this event on the Event 2 row.'

it('a new PH dragged over an old one: the amber line first, then the Event 2 row; the old day stays, whatever the new preset becomes (T2)', () => {
  old15(); addEventType('PH', 'off', 'HOL'); open(14, { to: D(18) }); press(`event-quick-${at('PH')}`)
  expect(document.body.textContent).toContain(WAY); press('event-apply')
  act(() => { updateEventType(at('PH'), { kind: 'work' }) })
  expect([ev(15), bars(0), bars(1)]).toEqual([OLD, [], [[D(14), D(18), 'PH', null, null]]])
})
it('the new one opened, its preset made Work there, Save: only its own day changes; the old one is a public holiday still (T3)', () => {
  old15(); addEventType('PH', 'off', 'PH'); one(14); open(14); inPresets(() => press(`evtype-kind-${at('PH')}-work`)); press('event-apply')
  expect([ev(14), ev(15)]).toEqual([NEW, OLD])
})
it('a run of two new days, one of them the old one again by Undo, "One merged bar", Save: the old day is kept (T1, T3)', () => {
  newDayBesideUndone(); undoTwice(); expect([ev(14), ev(15)]).toEqual([NEW, OLD])
  inPresets(() => press(`evtype-kind-${at('PH')}-work`)); press('event-mode-merge'); press('event-apply')
  expect([ev(14), ev(15), bars(1)]).toEqual([NONE, OLD, [[D(14), D(15), 'PH', null, null]]])
})
it.each(['as it opened', 'One merged bar'])('a run of two new days, both taken back by Undo, the old day there again, Save (%s): the old day is as it was (T1)', how => {
  newRunOverDeleted(); undoTwice(); expect([ev(14), ev(15)]).toEqual([NONE, OLD])
  if (how !== 'as it opened') press('event-mode-merge')
  press('event-apply'); expect(ev(15)).toEqual(OLD)
  act(() => { updateEventType(at('PH'), { kind: 'work' }) }); expect(ev(15)).toEqual(OLD)
})
it('a run of two new days, one of them the old one again by Undo, Delete: the old day is not taken', () => {
  newDayBesideUndone(); undoTwice(); expect([ev(14), ev(15)]).toEqual([NEW, OLD])
  press('event-delete'); expect([ev(14), ev(15)]).toEqual([NONE, OLD])
})
it.each(['Save', 'Delete'])('a run of two days, one of them another kind again by Undo, another name typed, %s: that day is kept', how => {
  one(14); one(15, { kind: 'free' }); open(15); press(`event-quick-${at('PH')}`); press('event-apply'); cleanup()
  expect([ev(14), ev(15)]).toEqual([NEW, NEW]); open(14, { to: D(15), run: true }); type('event-text', 'Camp')
  act(() => { lwUndo() }); expect(ev(15)).toEqual(['PH', 'free', null])
  press(how === 'Save' ? 'event-apply' : 'event-delete'); expect(ev(15)).toEqual(['PH', 'free', null])
})
it('an old bar, its name typed "ph", opened again, Undo, Save: one event still, on its row (T5)', () => {
  addEventBand(0, D(14), D(16), 'PH'); updateEventType(at('PH'), { name: 'Holiday' }); open(14); type('event-text', 'ph'); press('event-apply'); cleanup()
  open(14); act(() => { lwUndo() }); expect(document.body.textContent).not.toContain('is already on'); press('event-apply')
  expect([bars(0).length, bars(1)]).toEqual([1, []])
})
