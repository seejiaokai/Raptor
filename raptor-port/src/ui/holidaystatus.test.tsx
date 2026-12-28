// @vitest-environment jsdom
/* THE HOLIDAYS FORM'S STATUS ROW ANSWERS FOR NOW, NOT FOR THE LAST PRESS (his D4215; the design of 28 Dec 26 after two readers' finds).
   The green line names a published day exactly when a Save pressed now, or the wait's own Save, puts it out of date; a refusal stands
   as long as it is true. The form, the grid behind it and the Leave War's Settings are pressed as a person presses them. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { createWar, getState } from '../leavewar/state/store'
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
    expect(said().why).toBe('Those dates run into 5 Jan 28, the start of the leave period "Exercise" — add each part to its own period.')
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
    expect(said()).toEqual({ green: null, why: 'Those dates run into 4 Jan 28, the start of the leave period "Exercise" — add each part to its own period.' })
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
