// @vitest-environment jsdom
/* THE HOLIDAYS FORM'S STATUS ROW ANSWERS FOR NOW, NOT FOR THE LAST PRESS (his D4215; the design of 28 Dec 26 after two readers' finds).
   The green line names a published day exactly when a Save pressed now, or the wait's own Save, puts it out of date; a refusal stands
   as long as it is true. The form, the grid behind it and the Leave War's Settings are pressed as a person presses them. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { createWar, getState, lwUndo } from '../leavewar/state/store'
import { dayFacts } from '../leavewar/sync'
import { Topbar } from '../leavewar/ui/Chrome'
import { Matrix } from '../leavewar/ui/Matrix'
import { loadWeek, notify } from '../state/store'
import { setPage } from '../state/view'
import { DaysWindow } from './DaysWindow'
import { setDaysWin } from './pops'

useMsqWorld()
const el = (id: string) => screen.getByTestId(id)
const q = (id: string) => screen.queryByTestId(id)
const press = (id: string) => fireEvent.click(el(id), { detail: 1 })
const said = () => ({ green: q('hol-outdate')?.textContent ?? null, why: q('hol-err')?.textContent ?? null })
const rows = () => el('win-holiday').querySelectorAll('p.hol-saved,p.every-err').length
/** the week loaded and its Monday to Friday published */
const published = (week: string) => act(() => {
  loadWeek(week)
  for (let i = 0; i < 5; i++) { Object.assign(signOf(i), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(i, true) }
})
const form = (day: string) => {
  act(() => { setDaysWin(day); notify() })
  if (q('days-tab-holidays')) press('days-tab-holidays')
  press('hol-add')
}
const pick = (...days: string[]) => {
  for (const d of days) {
    for (let i = 0; i < 40 && !q(`holcal-day-${d}`); i++) press(el('holcal').dataset.month! < d.slice(0, 7) ? 'holcal-next' : 'holcal-prev')
    press(`holcal-day-${d}`)
  }
}
beforeEach(() => { resetSched(); stashClear(); signInAs('saber') })
afterEach(() => { cleanup(); setDaysWin(null); act(() => { loadWeek('13/07/2026') }) })

describe('Every Event row used on a published day, and one freed while the form is open', () => {
  const WED = '2026-07-15', LINE = 'Wed 15 Jul was published as a working day. Publish it again so the crew earn OIL.'
  beforeEach(() => {
    published('13/07/2026'); setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>)
    expect(getState().eventRows).toBe(2)
    for (const n of [0, 1]) { press(`event-${n}-${WED}`); press('event-quick-3'); press('event-apply') }
  })
  const addRow = () => { press('settings-open'); press('event-add'); press('settings-close') }
  const free = { 'an event deleted on the grid': () => { press(`event-0-${WED}`); press('event-peek-edit'); press('event-delete') }, 'an Event row added in Settings': addRow }

  it.each(Object.entries(free))('Save refused first, then %s: the refusal goes and the day is named, before Save goes through', (_, way) => {
    form(WED); pick(WED)
    expect(said(), 'no row free: Save would refuse').toEqual({ green: null, why: null })
    press('hol-save')
    expect(said().why).toMatch(/Every Event row/)
    way()
    expect(said()).toEqual({ green: LINE, why: null })
    expect(rows(), 'one status row').toBe(1)
    press('hol-save')
    expect(dayFacts(WED).kind).toBe('ph')
  })
  it.each(Object.entries(free))('no Save yet, %s: the day is named', (_, way) => {
    form(WED); pick(WED); way()
    expect(said()).toEqual({ green: LINE, why: null })
  })
  it('the only free row taken away in Settings: the day is named no longer', () => {
    addRow(); form(WED); pick(WED)
    expect(said().green).toBe(LINE)
    press('settings-open'); press('event-remove'); press('settings-close')
    expect(said().green).toBeNull()
    press('hol-save')
    expect(said().why).toMatch(/Every Event row/)
  })
  it('"#" for the short form: the refusal is still true on another month, and goes with the next change', () => {
    addRow(); form(WED); pick(WED)
    fireEvent.change(el('hol-short'), { target: { value: '#' } }); press('hol-save')
    const why = said().why
    expect(why).toBeTruthy()
    press('holcal-next')
    expect(said()).toEqual({ green: null, why })
    fireEvent.change(el('hol-short'), { target: { value: 'ND' } })
    expect(said()).toEqual({ green: LINE, why: null })
  })
})

describe('Dates that can never be one holiday, as a leave period stands inside them', () => {
  const jan = (n: number) => `2028-01-${String(n).padStart(2, '0')}`
  const open = () => { setPage('viewsched'); render(<DaysWindow />); form(jan(3)) }
  beforeEach(() => published('03/01/2028'))

  it('a period of one day inside them: no day named, refused at once and never kept', () => {
    expect(createWar('Exercise', jan(5), jan(5))).toBe('created')
    open(); pick(jan(4))
    expect(said().green, 'one day that no period covers is kept, so it is named').toMatch(/Tue 4 Jan/)
    pick(jan(6))
    expect(said().green).toBeNull()
    press('hol-save')
    expect(said().why).toBe('Those dates run into 5 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday.')
    expect(q('hol-waiting')).toBeNull()
  })
  it('two periods with a gap: only dates that lie whole in one of them, or whole in the gap, are named', () => {
    createWar('First', jan(1), jan(3)); createWar('Second', jan(7), jan(9)); open()
    const named = (a: number, b: number) => { pick(jan(a), ...(b === a ? [] : [jan(b)])); const g = said().green; if (b === a) pick(jan(a)); return !!g }
    expect(named(3, 7)).toBe(false); expect(named(4, 7)).toBe(false); expect(named(3, 4)).toBe(false)
    expect(named(4, 6)).toBe(true)
  })
  it('kept for want of a period, then one made inside its dates: it says so, and neither waits nor saves itself any more', () => {
    open(); pick(jan(3), jan(7)); press('hol-save')
    expect(q('hol-waiting')).toBeTruthy()
    expect(said().green, 'kept: its days are named').toMatch(/Mon 3 Jan/)
    act(() => { createWar('Exercise', jan(4), jan(6)) })
    expect(said()).toEqual({ green: null, why: 'Those dates run into 4 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday.' })
    expect(q('hol-waiting')).toBeNull()
    expect([3, 4, 5, 6, 7].map(n => dayFacts(jan(n)).kind)).toEqual([null, null, null, null, null])
  })
  it('kept, then a period made round all of them: saved by itself, once', () => {
    open(); pick(jan(4), jan(6)); press('hol-save')
    act(() => { createWar('Exercise', jan(1), jan(9)) })
    expect(q('win-holiday')).toBeNull()
    expect([3, 4, 5, 6, 7].map(n => dayFacts(jan(n)).kind)).toEqual([null, 'ph', 'ph', 'ph', null])
  })
  it('from a year with no period into one that has it: refused at once, not promised to save itself', () => {
    open(); pick('2025-12-31', '2026-01-02'); press('hol-save')
    expect(said().why).toMatch(/^Those dates run into 1 Jan 26, the start of the leave period /)
    expect(q('hol-waiting')).toBeNull()
    expect(q('hol-wait-create')).toBeNull()
  })
})

/* THE FORM REMEMBERS ONLY THE REASON IT WAS LAST GIVEN, and says it while the writer still gives it (the design of 28 Dec 26, picked of two
   made blind: his D4597). A press that changes nothing takes nothing down. */
describe('Kept for want of a period: only a real change ends the wait, and an ended wait never starts again by itself', () => {
  const jan = (n: number) => `2028-01-${String(n).padStart(2, '0')}`
  const kinds = (...n: number[]) => n.map(d => dayFacts(jan(d)).kind)
  const type = (id: string, value: string) => fireEvent.change(el(id), { target: { value } })
  const undoWar = () => act(() => { lwUndo(); notify() })
  beforeEach(() => { published('03/01/2028'); setPage('viewsched'); render(<DaysWindow />); form(jan(3)) })

  it('the lit kind and the same day pressed again: still kept, and saved once when its year is made', () => {
    pick(jan(4)); press('hol-save')
    press('hol-kind-ph'); press(`holcal-day-${jan(4)}`)
    expect(q('hol-waiting'), 'nothing changed, so it is still kept').toBeTruthy()
    press('hol-wait-create')
    expect(q('win-holiday')).toBeNull()
    expect(kinds(3, 4, 5)).toEqual([null, 'ph', null])
  })
  it('a name typed and taken out again is a change: the wait is over, and nothing is saved unasked', () => {
    pick(jan(4)); press('hol-save')
    type('hol-name', 'X'); type('hol-name', '')
    expect(q('hol-waiting')).toBeNull()
    act(() => { createWar('Whole', jan(1), jan(31)) })
    expect(q('win-holiday')).toBeTruthy()
    expect(kinds(4)).toEqual([null])
  })
  it.each([['inside them', 5, 5, /run into/], ['over their first days', 1, 4, /run past/]] as const)('a period made %s, then undone: the days are named again, and it saves itself only after a new Save', (_, a, b, no) => {
    pick(jan(3), jan(7)); press('hol-save')
    const green = said().green
    expect(green).toMatch(/Mon 3 Jan/)
    act(() => { createWar('Exercise', jan(a), jan(b)) })
    expect(said()).toEqual({ green: null, why: expect.stringMatching(no) })
    undoWar()
    expect(said()).toEqual({ green, why: null })
    expect(q('hol-waiting'), 'the wait does not start again by itself').toBeNull()
    act(() => { createWar('Whole', jan(1), jan(9)) })
    expect(q('win-holiday'), 'nor is it saved unasked').toBeTruthy()
    expect(kinds(3, 5, 7)).toEqual([null, null, null])
    undoWar()
    press('hol-save')
    expect(q('hol-waiting')).toBeTruthy()
    act(() => { createWar('Whole', jan(1), jan(9)) })
    expect(q('win-holiday')).toBeNull()
    expect(kinds(3, 5, 7)).toEqual(['ph', 'ph', 'ph'])
  })
  it('the amber box goes with a change of the dates, and its room stays, so the dates do not move under the finger', () => {
    const tall = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.testid === 'hol-room' ? Math.max(this.querySelector('.hol-wait') ? 170 : 58, parseFloat(this.style.minHeight) || 0) : 0
    })
    try {
      pick(jan(4)); press('hol-save')
      expect(el('hol-room').style.minHeight).toBe('170px')
      expect(document.querySelectorAll('.kept').length, 'no empty lines over the amber box: they put its button under the fold on a phone').toBe(0)
      pick(jan(5))
      expect(q('hol-waiting')).toBeNull()
      expect(el('hol-room').style.minHeight).toBe('170px')
    } finally { tall.mockRestore() }
  })
})

describe('A holiday deleted on the grid while its own line is open', () => {
  const WED = '2026-07-15', LINE = 'Wed 15 Jul was published as a working day. Publish it again so the crew earn OIL.'
  const GONE = 'That holiday is no longer there — it was changed on the Leave War.'
  beforeEach(() => {
    published('13/07/2026'); setPage('leavewar'); render(<><Topbar /><Matrix /><DaysWindow /></>)
    press(`event-0-${WED}`); press('event-quick-1'); press('event-apply')
    act(() => { setDaysWin(WED); notify() })
    if (q('days-tab-holidays')) press('days-tab-holidays')
    fireEvent.click(document.querySelector(`.hol-line[data-from="${WED}"]`)!, { detail: 1 })
    press('hol-kind-ph')
    expect(said().green).toBe(LINE)
    press(`event-0-${WED}`); press('event-peek-edit'); press('event-delete')
  })
  it('Delete refused, then the holiday is back by Undo: the refusal goes, the day is named, and Save goes through', () => {
    press('hol-delete')
    expect(said()).toEqual({ green: null, why: GONE })
    act(() => { lwUndo(); notify() })
    expect(dayFacts(WED).kind).toBe('off')
    expect(said()).toEqual({ green: LINE, why: null })
    press('hol-save')
    expect(dayFacts(WED).kind).toBe('ph')
  })
  it('with a short form that is none in the box, Delete still says why it was refused', () => {
    fireEvent.change(el('hol-short'), { target: { value: '#' } }); press('hol-delete')
    expect(said().why).toBe(GONE)
  })
})
