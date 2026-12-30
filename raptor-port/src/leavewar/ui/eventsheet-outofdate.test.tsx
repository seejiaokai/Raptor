// @vitest-environment jsdom
/* THE EVENT WINDOW WARNS OF PUBLISHED WORKING DAYS BEFORE SAVE (his D4740, D4742; before them D4219, 17 Dec 26, widening D4215 to the Leave War's
   form; [LW-PH-EVENT-WARNS]). A public holiday made here is the same record the Holidays form writes, and it puts the
   same days out of date: a day already published as a working day earns its crew no OIL until it is published again. So
   the window says so in the Holidays form's own sentence, in a row of its own directly above Save — while what Save would
   write is a public holiday, for the days Save would write, and for its own squadron's days alone (D2195).
   Everything here goes through the real window and the real publish state; nothing is saved by the line itself. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../../engine/publish'
import { stashClear } from '../../engine/weekstash'
import { UNIT } from '../../engine/unitview'
import { loadWeek, switchUnit } from '../../state/store'
import { addEventBand, addEventRow, deleteEvent, eventDays, getState, holidayAdd, lwRedo, lwUndo, saveEvent, setDayEvent, worldUnit, type EventPlace } from '../state/store'
import { dayFacts, publishedDaysOf } from '../sync'
import { dayEventKind } from '../engine/period'
import { askLw } from './lwnav'
import { Matrix } from './Matrix'
import { EventSheet } from './EventSheet'
import { DaysWindow } from '../../ui/DaysWindow'
import { setDaysWin } from '../../ui/pops'
import { setPage } from '../../state/view'
import { notify } from '../../state/store'

useMsqWorld()
/* no day published, and no week remembered, by the case before */
beforeEach(() => { resetSched(); stashClear() })
afterEach(cleanup)

/* the demo week, Mon 13 – Sun 19 Jul 26 */
const TUE = '2026-07-14', WED = '2026-07-15', THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18'
const DI: Record<string, number> = { [TUE]: 1, [WED]: 2, [THU]: 3, [FRI]: 4, [SAT]: 5 }
const publish = (...days: string[]) => act(() => {
  for (const iso of days) {
    const g = signOf(DI[iso]!)
    g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    setDayApproved(DI[iso]!, true)
  }
})
const ONE = 'Wed 15 Jul is already published. Publish it again so the crew earn OIL.'
const THREE = 'Wed 15 Jul, Thu 16 Jul and Fri 17 Jul are already published. Publish them again so the crews earn OIL.'

const el = (tid: string) => screen.getByTestId(tid)
const press = (tid: string) => fireEvent.click(el(tid))
const type = (tid: string, value: string) => fireEvent.change(el(tid), { target: { value } })
const said = () => screen.queryByTestId('event-outofdate')?.textContent || null
/* the window as a tap on a date's Event cell opens it: an empty one at once, a filled one through its small box's Edit; `cell`: another cell's id, a merged bar's */
const open = (iso: string, line = 0, cell = `event-${line}-${iso}`) => {
  if (!screen.queryByTestId(cell)) render(<Matrix />)
  press(cell)
  const edit = screen.queryByTestId('event-peek-edit')
  if (edit) fireEvent.click(edit)
  expect(el('event-sheet')).toBeTruthy()
}
const at142 = (...days: string[]) => {
  signInAs('saber')
  expect(worldUnit()).toBe('u142')
  publish(...days)
}
const PH = 'event-quick-0', OFF_DAY = 'event-quick-1', NO_LEAVE = 'event-quick-2', SC = 'event-quick-3'
/* the Holidays form, the other door to the same sentence */
const formSaid = () => screen.queryByTestId('hol-outdate')?.textContent || null
const holidays = () => {
  setPage('viewsched')
  render(<DaysWindow />)
  act(() => { setDaysWin(WED); notify() })
  if (screen.queryByTestId('days-tab-holidays')) press('days-tab-holidays')
}
const newHoliday = () => { holidays(); press('hol-add') }
afterEach(() => setDaysWin(null))

describe('it stands while what Save would write is a public holiday', () => {
  it('the PH preset: nothing before it is picked, the sentence once it is, gone at every other preset', () => {
    at142(WED)
    open(WED)
    expect(said(), 'nothing picked yet').toBeNull()
    press(PH); expect(said()).toBe(ONE)
    press(OFF_DAY); expect(said(), 'an Off day earns nothing (D21)').toBeNull()
    press(PH); expect(said()).toBe(ONE)
    press(NO_LEAVE); expect(said()).toBeNull()
    press(PH); expect(said()).toBe(ONE)
    press(SC); expect(said()).toBeNull()
  })

  it('a name: "ph" typed is the preset, and typing past it lets go; a name of its own under PH keeps it', () => {
    at142(WED)
    open(WED)
    type('event-text', 'ph'); expect(said()).toBe(ONE)
    type('event-text', 'phase 2'); expect(said(), 'a note').toBeNull()
    type('event-text', ''); press(PH); type('event-text', 'National Day')
    expect(said()).toBe(ONE)
  })

  it('"Other…" with Kind Public holiday — once it has the name Save needs — and gone at every other kind', () => {
    at142(WED)
    open(WED)
    press('event-other'); expect(said(), 'a note').toBeNull()
    press('event-tag-off')
    expect(said(), 'no name yet: Save would write nothing').toBeNull()
    type('event-text', 'Founders’ Day'); expect(said()).toBe(ONE)
    press('event-tag-free'); expect(said()).toBeNull()
    press('event-tag-off'); expect(said()).toBe(ONE)
    press('event-tag-note'); expect(said()).toBeNull()
  })

  it('a "PH" given another kind under "Other…" is not a holiday, so it goes', () => {
    at142(WED)
    open(WED)
    press(PH); press('event-other')
    /* "Other…" on a preset carries its kind in; the name is still to be typed */
    type('event-text', 'PH'); expect(said()).toBe(ONE)
    press('event-tag-free'); expect(said(), 'saved as an Off day called PH').toBeNull()
  })

  it('a preset of the squadron’s own whose kind is PH is one too', () => {
    at142(WED)
    open(WED)
    press('event-edit-types')
    type('evtype-add-name', 'Station Holiday')
    press('evtype-add-btn')
    press('types-done')
    const i = getState().eventDefs.findIndex(d => d.name === 'Station Holiday')
    expect(getState().eventDefs[i]!.kind).toBe('off')
    press(`event-quick-${i}`)
    expect(said()).toBe(ONE)
  })

  it('an existing event reopened: an Off day turned into PH is named; opened as it stands, it is not', () => {
    at142(WED)
    act(() => { setDayEvent(WED, 0, 'Off day') })
    open(WED)
    expect(said()).toBeNull()
    press(PH); expect(said()).toBe(ONE)
  })
})

describe('its days are the ones Save would write', () => {
  it('a day not published, and a weekend, are not named', () => {
    at142(WED, SAT)
    open(THU)
    press(PH); expect(said(), 'Thursday is not published').toBeNull()
    press('event-cancel')
    open(SAT)
    press(PH); expect(said(), 'a Saturday was never a working day').toBeNull()
    press('event-cancel')
    open(WED)
    press(PH); expect(said(), '…the published Wednesday is').toBe(ONE)
  })

  it('a day already a public holiday is not named; the days a longer range adds are', () => {
    at142(WED, THU, FRI)
    act(() => { setDayEvent(WED, 0, 'PH') })
    open(WED)
    expect(said(), 'a public holiday already').toBeNull()
    press('event-scope-range'); press(`event-day-${FRI}`)
    expect(said()).toBe('Thu 16 Jul and Fri 17 Jul are already published. Publish them again so the crews earn OIL.')
  })

  /* (a blind scenario designer's two finds, 28 Dec 26) */
  it('a day published AS a holiday is not called a working day when the holiday is taken off and put back', () => {
    signInAs('saber')
    act(() => { setDayEvent(WED, 0, 'PH') })
    publish(WED, THU)
    act(() => { expect(deleteEvent(0, WED)).toBe(true) })
    expect(dayFacts(WED).kind, 'a working day today').toBeNull()
    open(WED)
    press(PH); expect(said(), 'it went out as a holiday').toBeNull()
    press('event-scope-range'); press(`event-day-${THU}`)
    expect(said(), 'Thursday alone went out as a working day').toBe('Thu 16 Jul is already published. Publish it again so the crew earn OIL.')
  })

  it('"Repeat each day" names no day it would skip: one that carries a merged event on the same line', () => {
    at142(WED, THU, FRI)
    act(() => { addEventBand(0, THU, FRI, 'Ex Valiant') })
    open(WED)
    press(PH); press('event-scope-range'); press('event-mode-repeat'); press(`event-day-${FRI}`)
    expect(said()).toBe(ONE)
    press('event-apply')
    expect(screen.queryByTestId('event-sheet')).toBeNull()
    expect([WED, THU, FRI].map(d => dayFacts(d).kind), 'as said: Wednesday alone').toEqual(['ph', null, null])
  })

  it('a merged bar made a repeat over its own days names them all: its own bar is not another', () => {
    at142(WED, THU, FRI)
    act(() => { addEventBand(0, WED, FRI, 'Ex Valiant') })
    open(WED, 0, `event-band-0-${WED}`)
    press(PH); expect(said()).toBe(THREE)
    press('event-mode-repeat'); expect(said()).toBe(THREE)
    press('event-apply')
    expect([WED, THU, FRI].map(d => dayFacts(d).kind)).toEqual(['ph', 'ph', 'ph'])
  })

  it('"This day" and "A range": it follows the dates picked, merged or repeated alike', () => {
    at142(WED, THU, FRI)
    open(WED)
    press(PH); expect(said()).toBe(ONE)
    press('event-scope-range'); expect(said(), 'the range opens on the one day').toBe(ONE)
    press(`event-day-${FRI}`); expect(said()).toBe(THREE)
    press('event-mode-repeat'); expect(said()).toBe(THREE)
    press('event-scope-day'); expect(said(), 'only the one day would be written').toBe(ONE)
    press('event-scope-range'); expect(said()).toBe(THREE)
    press(`event-day-${TUE}`); expect(said(), 'a fresh start on a day not published').toBeNull()
  })

  it('with the calendar up the line stands directly above the calendar, and there is no room before it has shown (his D4742)', () => {
    at142(WED)
    open(THU)
    /* what stands between the line and the foot is the calendar and the Save row, so the dates and Save lie below it and do not move */
    const below = () => { const l = screen.queryByTestId('event-outofdate'); if (!l?.textContent) return null; const o: string[] = []; for (let n = l.nextElementSibling; n; n = n.nextElementSibling) o.push(n.querySelector('[data-testid="event-picker"]') ? 'calendar' : n.classList.contains('evactions') ? 'Save' : n.className); return o }
    press('event-scope-range'); press(PH); expect([said(), below()], 'Thursday is not published: no line, no room').toEqual([null, null])
    press(`event-day-${WED}`); expect([said(), below()]).toEqual([ONE, ['calendar', 'Save']])
    press(`event-day-${TUE}`); expect(below()).toBeNull()
    press(`event-day-${WED}`); press('event-scope-day'); expect(below(), 'opened on Thursday').toBeNull()
  })

  it('"One merged bar" over another merged bar, which Save refuses, names no day; beside it, it does', () => {
    at142(WED, THU, FRI)
    act(() => { addEventBand(0, THU, FRI, 'Ex Valiant') })
    open(WED)
    press(PH); press('event-scope-range'); expect(said()).toBe(ONE)
    press(`event-day-${FRI}`); expect(said(), 'nothing would be saved').toBeNull()
    press('event-apply')
    expect([!!screen.queryByTestId('event-problem'), dayFacts(WED).kind]).toEqual([true, null])
  })

  it.each(['merge', 'repeat'])('a new event from the Events list goes on a free row, so a bar on the first row skips and refuses nothing (%s)', mode => {
    at142(WED, THU, FRI)
    act(() => { addEventBand(0, THU, FRI, 'Ex Valiant') })
    render(<EventSheet line={0} date="2026-07-01" fresh onClose={() => {}} />)
    press(PH); press(`event-mode-${mode}`); press(`event-day-${WED}`); press(`event-day-${FRI}`)
    expect(said()).toBe(THREE)
    press('event-apply')
    expect([WED, THU, FRI].map(d => dayFacts(d).kind)).toEqual(['ph', 'ph', 'ph'])
  })

  it('an event saved with a kind of its own keeps it when opened again and saved as it stands, whatever its name follows', () => {
    at142(WED)
    act(() => { setDayEvent(WED, 0, 'PH', 'free') })   // an Off day under the name PH: it is no holiday
    expect(dayFacts(WED).kind).toBe('off')
    open(WED)
    expect(said()).toBeNull()
    press('event-apply')
    expect(dayFacts(WED).kind, 'saved as it stood').toBe('off')
    /* …and a holiday tagged on the event itself keeps its tag, so it stays one if the preset of its name ever changes */
    const tag = () => dayEventKind(getState().period.days.find(d => d.date === WED)!, 0)
    act(() => { setDayEvent(WED, 0, 'PH', 'off') })
    open(WED); press('event-apply')
    expect([dayFacts(WED).kind, tag()]).toEqual(['ph', 'off'])
  })

  it('a drag over several dates opens on them', () => {
    at142(WED, THU, FRI)
    render(<EventSheet line={0} date={TUE} to={SAT} onClose={() => {}} />)
    expect(said()).toBeNull()
    press(PH); expect(said()).toBe(THREE)
  })

  it('a new event from the Events list: nothing until its dates are picked', () => {
    at142(WED, THU, FRI)
    render(<Matrix />)
    act(() => { askLw({ kind: 'settings' }) })
    press('settings-events'); press('events-add')
    press(PH); expect(said(), 'no dates yet').toBeNull()
    for (let i = 0; i < 13 && !screen.queryByTestId(`event-day-${WED}`); i++) press('event-next')
    press(`event-day-${WED}`); expect(said()).toBe(ONE)
    press(`event-day-${FRI}`); expect(said()).toBe(THREE)
  })
})

describe('it is a line and nothing more', () => {
  it('it stands directly above the Save row, whole, and a refusal keeps its place in that row', () => {
    at142(WED)
    open(WED)
    press(PH)
    const line = el('event-outofdate')
    const row = el('event-apply').closest('.evactions')!
    expect(line.nextElementSibling).toBe(row)
    type('event-short', '#'); press('event-apply')
    expect(row.contains(el('event-problem')), 'the refusal in the Save row').toBe(true)
    expect(said(), 'the warning unmoved').toBe(ONE)
  })

  it('Save is not held by it: the holiday is saved at one press, the window closes and nothing of the line is left', () => {
    at142(WED)
    open(WED)
    press(PH); expect(said()).toBe(ONE)
    press('event-apply')
    expect(screen.queryByTestId('event-sheet')).toBeNull()
    expect(said()).toBeNull()
    expect(dayFacts(WED).kind).toBe('ph')
    open(WED)
    expect(said(), 'reopened, the day is a holiday already').toBeNull()
  })
})

describe('only its own squadron’s days (D2195)', () => {
  it('149’s window names 149’s published day and never 142’s; 142’s names its own', () => {
    at142(WED)
    act(() => { switchUnit('u149') })   // the master admin picks 149
    expect([UNIT, worldUnit()]).toEqual(['u149', 'u149'])
    publish(THU)
    expect(publishedDaysOf('u142', TUE, SAT), '142’s Wednesday stays published behind it').toEqual([WED])
    open(WED)
    press(PH); expect(said(), '142 published it, 149 did not').toBeNull()
    press('event-scope-range'); press(`event-day-${FRI}`)
    expect(said()).toBe('Thu 16 Jul is already published. Publish it again so the crew earn OIL.')
    cleanup()
    act(() => { switchUnit('u142') })
    expect([UNIT, worldUnit()]).toEqual(['u142', 'u142'])
    open(WED)
    press(PH); press('event-scope-range'); press(`event-day-${FRI}`)
    expect(said()).toBe(ONE)
  })
})

/* DAYS SAVE WOULD REFUSE ARE NOT NAMED, in either form: nothing would be saved on them. A box to be put right (a short form
   that is none) does not silence the line: the same Save goes through a moment later on the same days */
describe('days that cannot take the holiday are not named', () => {
  afterEach(() => act(() => { loadWeek('13/07/2026') }))
  /* both Event rows of Wednesday hold something */
  const full = () => act(() => { setDayEvent(WED, 0, 'SC'); setDayEvent(WED, 1, 'SC') })
  const newEvent = (...days: string[]) => {
    render(<Matrix />)
    act(() => { askLw({ kind: 'settings' }) })
    press('settings-events'); press('events-add'); press(PH)
    for (let i = 0; i < 12 && !screen.queryByTestId(`event-day-${WED}`); i++) press('event-next')
    for (const d of days) press(`event-day-${d}`)
  }
  it('a new event from the Events list, every Event row used on its dates', () => {
    at142(WED)
    newEvent(WED, THU); expect(said(), 'a row is free').toBe(ONE)
    cleanup()
    full()
    newEvent(WED, THU); expect(said()).toBeNull()
    press('event-apply')
    expect([el('event-problem').textContent!.startsWith('Every Event row'), dayFacts(WED).kind]).toEqual([true, null])
  })

  it('the Holidays form: every row used, or dates past the end of the leave period; a new one and one made longer', () => {
    at142(WED, THU)
    newHoliday()
    press(`holcal-day-${WED}`); expect(formSaid()).toBe(ONE)
    for (let i = 0; i < 6; i++) press('holcal-next')
    press('holcal-day-2027-01-04'); expect(formSaid(), 'past the end of the period').toBeNull()
    press('hol-save'); expect([el('hol-err').textContent!.includes('run past'), dayFacts(WED).kind]).toEqual([true, null])
    cleanup(); setDaysWin(null)
    full()
    newHoliday()
    press(`holcal-day-${WED}`); expect(formSaid(), 'no row is free').toBeNull()
    press(`holcal-day-${WED}`); press(`holcal-day-${THU}`)
    press('hol-save'); expect([el('hol-err').textContent!.startsWith('Every Event row'), dayFacts(THU).kind]).toEqual([true, null])
    press(`holcal-day-${THU}`); expect(formSaid(), 'Thursday alone has a free row').toBe('Thu 16 Jul is already published. Publish it again so the crew earn OIL.')
  })

  it('the Holidays form: a day no leave period covers yet is named, as the holiday is kept and saved once the period is made', () => {
    const jan = '2028-01-05'
    expect(getState().wars.some(w => w.period.start <= jan && jan <= w.period.end), 'no period holds it').toBe(false)
    signInAs('saber')
    act(() => { loadWeek('03/01/2028') })
    publish(WED)   // the same day of the week on screen: Wed 5 Jan 28
    expect(publishedDaysOf('u142', jan, jan)).toEqual([jan])
    newHoliday()
    for (let i = 0; i < 24 && !screen.queryByTestId(`holcal-day-${jan}`); i++) press('holcal-next')
    press(`holcal-day-${jan}`)
    expect(formSaid()).toBe('Wed 5 Jan is already published. Publish it again so the crew earn OIL.')
    press('hol-save')
    expect([el('hol-err').textContent!.startsWith('No leave period covers'), !!formSaid()], 'kept, and still named').toEqual([true, true])
  })

  it('the Holidays form: a run from a year with no period into one that has its own can never be one holiday, so it names none', () => {
    const last = '2026-01-02'
    signInAs('saber')
    act(() => { loadWeek('29/12/2025') })
    publish(FRI)   // the same day of the week on screen: Fri 2 Jan 26
    expect([publishedDaysOf('u142', last, last), getState().wars.some(w => w.period.start <= '2025-12-31' && '2025-12-31' <= w.period.end)]).toEqual([[last], false])
    newHoliday()
    for (let i = 0; i < 24 && !screen.queryByTestId('holcal-day-2025-12-31'); i++) press('holcal-prev')
    press('holcal-day-2025-12-31'); press('holcal-next'); press(`holcal-day-${last}`)
    expect([el('hol-dates').getAttribute('data-from'), el('hol-dates').getAttribute('data-to')]).toEqual(['2025-12-31', last])
    expect(formSaid()).toBeNull()
    press(`holcal-day-${last}`); expect(formSaid(), 'the covered day alone').toBe('Fri 2 Jan is already published. Publish it again so the crew earn OIL.')
  })

  it('the Holidays form: a holiday being changed leaves its own row free, so its day is named and Save takes it', () => {
    at142(WED)
    act(() => { holidayAdd({ kind: 'off', name: 'Rest', from: WED, to: WED }); setDayEvent(WED, 1, 'SC') })
    holidays()
    fireEvent.click([...document.querySelectorAll('.hol-line')].find(n => n.getAttribute('data-from') === WED)!)
    press('hol-kind-ph'); expect(formSaid()).toBe(ONE)
    press('hol-save'); expect(dayFacts(WED).kind).toBe('ph')
  })

  it('a short form that is none keeps the line in both, as Save goes through once it is put right', () => {
    at142(WED)
    open(WED)
    press(PH); type('event-short', '#'); expect(said()).toBe(ONE)
    cleanup()
    newHoliday()
    press(`holcal-day-${WED}`); type('hol-short', '#'); expect(formSaid()).toBe(ONE)
  })
})

/* the Holidays form's own cases; the cases above are the event window's */
describe('the Holidays form says the same', () => {
  it('named once the day is picked, one and several; never for an Off day; gone with Save', () => {
    at142(WED, THU, FRI)
    newHoliday()
    expect(formSaid(), 'nothing picked yet').toBeNull()
    press(`holcal-day-${WED}`); expect(formSaid()).toBe(ONE)
    press('hol-kind-off'); expect(formSaid(), 'an Off day earns nothing (D21)').toBeNull()
    press('hol-kind-ph'); expect(formSaid()).toBe(ONE)
    press(`holcal-day-${FRI}`); expect(formSaid()).toBe(THREE)
    press('hol-save')
    expect([formSaid(), dayFacts(WED).kind, dayFacts(FRI).kind]).toEqual([null, 'ph', 'ph'])
  })

  it('a day published while the form stands open is named at once', () => {
    at142()
    newHoliday()
    press(`holcal-day-${WED}`); expect(formSaid()).toBeNull()
    publish(WED); act(() => { notify() })
    expect(formSaid()).toBe(ONE)
  })

  it('an Off day of the list made a public holiday is named; a holiday opened as it stands is not', () => {
    at142(WED, THU)
    act(() => { holidayAdd({ kind: 'off', name: 'Rest', from: WED, to: WED }); holidayAdd({ kind: 'ph', name: 'Nat', from: THU, to: THU }) })
    holidays()
    const line = (iso: string) => fireEvent.click([...document.querySelectorAll('.hol-line')].find(n => n.getAttribute('data-from') === iso)!)
    line(WED); expect(formSaid()).toBeNull()
    press('hol-kind-ph'); expect(formSaid()).toBe(ONE)
    press('hol-cancel'); line(THU); expect(formSaid()).toBeNull()
  })

  /* (that nothing moves as these come and go is measured in a browser: e2e/leavewar.spec.ts, "every message in sight" and "under Off day") */
  it.each(['ph', 'off'])('%s: the next tap takes "Saved" and a refusal away', kind => {
    at142()
    newHoliday()
    press(`hol-kind-${kind}`); press(`holcal-day-${WED}`); press('hol-save-more')
    expect(el('hol-saved').textContent).toContain('Wed 15 Jul')
    press(`holcal-day-${THU}`); expect(screen.queryByTestId('hol-saved')).toBeNull()
    press('hol-save-more'); press('hol-save')
    expect(el('hol-err').textContent).toContain('Pick its day')
    press(`holcal-day-${FRI}`); expect(screen.queryByTestId('hol-err')).toBeNull()
  })

  it('a refusal stands until the next press, and nothing is saved', () => {
    at142(WED)
    newHoliday()
    press(`holcal-day-${WED}`); expect(formSaid()).toBe(ONE)
    type('hol-short', '#'); press('hol-save')
    expect([formSaid(), !!el('hol-err').textContent, dayFacts(WED).kind]).toEqual([null, true, null])
    press(`holcal-day-${THU}`); expect([formSaid(), screen.queryByTestId('hol-err')]).toEqual([ONE, null])
  })
})

/* A PHONE'S BROWSER leaves the window about 690 tall: with the calendar up it is as tall as it can be, its contents scroll inside it, and what
   makes them taller would push Save below its foot. Laid out here by a small model of that window (no browser): its rows' heights, its
   greatest height, and a scroll that stops at its end. */
describe('in a window already at its full height Save stays where it stood, whatever is pressed, in any order', () => {
  const MAX = 618, FOOT = 760, PLACE = 43
  const window690 = (fn: (w: { place: () => number; swipe: (up: number) => void }) => void) => {
    at142(TUE, WED); open(WED)
    const box = Element.prototype.getBoundingClientRect, win = el('event-sheet')
    const has = (t: string) => !!win.querySelector(`[data-testid="${t}"]`)
    const tall = () => has('types-done') ? 300 : 420 + (has('event-picker') ? 290 : 0) + (has('event-outofdate') ? 42 : 0) + (has('event-readout') ? 97 : 0) + (has('event-problem') ? 23 : 0)
    let at = 0
    const end = () => Math.max(0, tall() - MAX), held = () => (at = Math.min(Math.max(at, 0), end()))
    Object.defineProperty(win, 'scrollTop', { configurable: true, get: held, set: (v: number) => { at = v; held() } })
    const place = () => PLACE + held() - end()
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this === win) return new DOMRect(0, FOOT - Math.min(tall(), MAX), 402, Math.min(tall(), MAX))
      if (this.getAttribute('data-testid') === 'event-apply') return new DOMRect(300, FOOT - place(), 60, 30)
      return box.call(this)
    }
    try {
      press(OFF_DAY); press(OFF_DAY)   // measured once as it stands
      fn({ place, swipe: up => { win.scrollTop = held() - up; fireEvent.scroll(win) } })
    } finally { Element.prototype.getBoundingClientRect = box; delete (win as { scrollTop?: number }).scrollTop }
  }
  const RANGE = 'event-scope-range', DAY = 'event-scope-day', EDIT = 'event-edit-types', DONE = 'types-done', d = (iso: string) => `event-day-${iso}`
  it.each([
    ['PH, A range', [PH, RANGE]],
    ['A range, PH', [RANGE, PH]],
    ['A range, PH, another preset, PH again', [RANGE, PH, NO_LEAVE, PH, OFF_DAY, PH]],
    ['PH, A range, This day, A range', [PH, RANGE, DAY, RANGE]],
    ['PH, A range, dates tapped that bring and take the line', [PH, RANGE, d(THU), d(TUE), d(WED), d(THU)]],
    ['PH, A range, Edit presets and Done', [PH, RANGE, EDIT, DONE]],
    ['A range, Edit presets and Done, PH', [RANGE, EDIT, DONE, PH]],
    ['PH, A range, repeated and merged', [PH, RANGE, 'event-mode-repeat', 'event-mode-merge']],
  ])('%s', (_, presses) => window690(w => {
    /* (read after every press: the presets are shorter than the window, so a browser puts it back at its top) */
    for (const p of presses) { press(p); const at = w.place(); if (p !== EDIT) expect(at, `after ${p}`).toBe(PLACE) }
  }))
  it('a refusal beside Save leaves the button in its place', () => window690(w => {
    press(PH); press(RANGE); type('event-short', '#'); press('event-apply')
    expect(el('event-problem')).toBeTruthy()
    expect(w.place()).toBe(PLACE)
  }))
  it('his own swipe is his: nothing typed or pressed takes it back, and what comes above Save moves it no further', () => window690(w => {
    press(PH); press(RANGE); w.swipe(30)
    const his = w.place()
    expect(his).toBe(PLACE - 30)
    press('event-mode-repeat'); press(d(THU)); type('event-text', 'Fete'); press(NO_LEAVE); press(PH)
    expect(w.place()).toBe(his)
  }))
})

/* ITS ROOM (his D4742): none before it has shown; from then on as tall as it has been, till the window closes, wherever the line stands */
it('no gap before the line has shown; its room stays once it has, above the calendar and above Save alike; a window opened afresh starts without', () => {
  const tall = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid !== 'event-outofdate' ? 0 : Math.max(this.textContent ? (this.textContent.length > 80 ? 48 : 29) : 0, parseFloat(this.style.minHeight) || 0)
  })
  const room = () => parseFloat(el('event-outofdate').style.minHeight) || 0
  try {
    at142(WED, THU); open(FRI)
    press('event-scope-range'); press(PH); expect([said(), room()], 'Friday is not published').toEqual([null, 0])
    press(`event-day-${WED}`); expect([said(), room()]).toEqual([ONE, 29])
    press(`event-day-${FRI}`); expect([said(), room()], 'two days named: taller').toEqual([expect.stringContaining('Wed 15 Jul and Thu 16 Jul'), 48])
    press(`event-day-${TUE}`); expect([said(), room()], 'the line gone, its room kept').toEqual([null, 48])
    press(NO_LEAVE); expect(room(), 'no holiday any more').toBe(48)
    press('event-scope-day'); expect(room(), 'above Save').toBe(48)
    press('event-apply'); expect(screen.queryByTestId('event-sheet'), 'the window closed').toBeNull()
    open(FRI); expect(room(), 'a new window').toBe(0)
  } finally { tall.mockRestore() }
})

/* THE LINE AND SAVE READ ONE DRAFT, and the writer alone says which days it writes (state/store.ts eventDays) */
it('an Event row taken away by Undo under the open window: Save would refuse, so no day is named; back by Redo, it is', () => {
  at142(WED)
  act(() => { addEventRow(); notify() })
  open(WED, getState().eventRows - 1); press(PH); expect(said()).toBe(ONE)
  act(() => { lwUndo(); notify() }); expect(said()).toBeNull()
  press('event-apply'); expect(el('event-problem').textContent).toBe('That Event row is no longer there.')
  act(() => { lwRedo(); notify() }); expect(said()).toBe(ONE)
})
it('at every place, the days named are exactly those a Save there writes, and none where it refuses', () => {
  at142(WED)
  act(() => { addEventBand(0, '2026-07-20', '2026-07-22', 'SC'); notify() })
  const places: EventPlace[] = [
    { line: 0, date: WED, scope: 'day' }, { line: 0, date: WED, scope: 'merge', from: WED, to: '2026-07-17' }, { line: 0, date: WED, scope: 'merge', from: WED, to: '2026-07-20' },
    { line: 0, date: WED, scope: 'repeat', from: WED, to: '2026-07-23' }, { line: 0, date: '2026-07-21', scope: 'repeat', from: '2026-07-20', to: '2026-07-22' }, { line: 9, date: WED, scope: 'day' },
    { line: 0, date: WED, scope: 'repeat', from: WED, to: '2026-07-14' }, { line: 0, date: WED, scope: 'merge', from: '2025-12-30', to: WED }, { line: -1, date: WED, scope: 'day' },
  ]
  for (const at of places) {
    const days = eventDays(at), r = saveEvent({ ...at, text: 'ZZ', kind: null }), p = getState().period
    expect(r.ok, JSON.stringify(at)).toBe(days !== null)
    if (!r.ok) continue
    const wrote = p.days.map(d => d.date).filter(iso => p.days.find(d => d.date === iso)!.events[at.line] === 'ZZ' || p.bands.some(b => b.text === 'ZZ' && b.from <= iso && b.to >= iso))
    expect(wrote, JSON.stringify(at)).toEqual(days)
    act(() => { lwUndo(); notify() })
  }
})
