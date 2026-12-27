// @vitest-environment jsdom
/* DONE ON "EDIT PRESETS" ADDS WHAT WAS TYPED (his D4622, 27 Dec 26 — [LW-SILENT-DROPS]). A preset typed into the add row and
   left there when Done was pressed was gone without a word. Now Done adds it as ＋ does; refused, the window stays and says
   why; with no name typed Done just closes, the rest of the add row dropped. Back on the event the new preset wears the
   app's one just-added ring (D860), and "Reset to standard" wears the sheets' quiet chip look at its old size (D487). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Matrix } from './Matrix'
import { EventSheet } from './EventSheet'
import { getState, initStore, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'

beforeEach(() => { initStore(memoryBackend()); setRole('admin') })
afterEach(() => { cleanup(); vi.useRealTimers() })

const el = (tid: string) => screen.getByTestId(tid)
const press = (tid: string) => fireEvent.click(el(tid))
const type = (tid: string, value: string) => fireEvent.change(el(tid), { target: { value } })
const names = () => getState().eventDefs.map(d => d.name)
const open = () => { render(<Matrix />); press('event-0-2026-05-12'); press('event-edit-types') }

describe('D4622 — Done adds the preset typed but not added', () => {
  it('added with its short form and the kind lit, back on the event, offered there and ringed', () => {
    open()
    type('evtype-add-name', 'Sports Day'); type('evtype-add-short', 'spd'); press('evtype-add-kind-free')
    press('types-done')
    expect(getState().eventDefs.at(-1)).toEqual({ name: 'Sports Day', kind: 'free', short: 'SPD' })
    expect(el('event-sheet')).toBeTruthy()
    expect(el('event-quick-4').textContent).toBe('Sports Day')
    expect(el('event-quick-4').classList.contains('evnew')).toBe(true)
    expect(el('event-quick-0').classList.contains('evnew')).toBe(false)
  })
  it('the ring goes after six seconds, and does not come back with a second visit', () => {
    vi.useFakeTimers()
    open()
    type('evtype-add-name', 'Sports Day'); press('types-done')
    act(() => { vi.advanceTimersByTime(5900) })
    expect(el('event-quick-4').classList.contains('evnew')).toBe(true)
    act(() => { vi.advanceTimersByTime(200) })
    expect(el('event-quick-4').classList.contains('evnew')).toBe(false)
    press('event-edit-types'); press('types-done')
    expect(el('event-quick-4').classList.contains('evnew')).toBe(false)
  })
  it('a name already taken: nothing added, the window stays, says why as ＋ does, and keeps what was typed', () => {
    open()
    type('evtype-add-name', 'PH'); type('evtype-add-short', 'XX')
    press('evtype-add-btn')
    const why = el('event-problem').textContent
    press('types-done')
    expect(names()).toHaveLength(4)
    expect(el('event-types-sheet')).toBeTruthy()
    expect(el('event-problem').textContent).toBe(why)
    expect((el('evtype-add-name') as HTMLInputElement).value).toBe('PH')
    expect((el('evtype-add-short') as HTMLInputElement).value).toBe('XX')
  })
  it('no name typed, or only spaces: Done closes, the short form and kind dropped, nothing added', () => {
    open()
    type('evtype-add-short', 'SD'); press('evtype-add-kind-work')
    press('types-done')
    expect(el('event-sheet')).toBeTruthy()
    press('event-edit-types')
    type('evtype-add-name', '   ')
    press('types-done')
    expect(el('event-sheet')).toBeTruthy()
    expect(names()).toHaveLength(4)
  })
  it('added with ＋ first: Done adds nothing more', () => {
    open()
    type('evtype-add-name', 'Sports Day'); press('evtype-add-btn'); press('types-done')
    expect(names().filter(n => n === 'Sports Day')).toHaveLength(1)
    expect(el('event-sheet')).toBeTruthy()
  })
  it('the presets opened by themselves (the Events list): Done adds it and closes the window once', () => {
    const shut = vi.fn()
    render(<EventSheet line={0} date="2026-05-12" presets onClose={shut} />)
    type('evtype-add-name', 'Sports Day')
    press('types-done')
    expect(names()).toContain('Sports Day')
    expect(shut).toHaveBeenCalledTimes(1)
  })
  it('a rename refused by the same press on Done holds the window with its reason; the typed preset waits, then goes in', () => {
    const shut = vi.fn()
    render(<EventSheet line={0} date="2026-05-12" presets onClose={shut} />)
    type('evtype-add-name', 'Sports Day')
    const box = el('evtype-name-0') as HTMLInputElement
    box.focus()
    fireEvent.change(box, { target: { value: 'Off day' } })
    press('types-done')
    expect(shut).not.toHaveBeenCalled()
    expect(el('event-problem').textContent).toMatch(/already an event type/)
    expect((el('evtype-add-name') as HTMLInputElement).value).toBe('Sports Day')
    press('types-done')
    expect(names()).toContain('Sports Day')
    expect(shut).toHaveBeenCalledTimes(1)
  })
  it('"‹" still adds nothing: it is the way out that asks', () => {
    open()
    type('evtype-add-name', 'Sports Day')
    press('types-back')
    expect(names()).toHaveLength(4)
  })
  it('"Reset to standard" wears the quiet chip look', () => {
    open()
    expect(el('types-reset').classList.contains('plain')).toBe(true)
  })
})
