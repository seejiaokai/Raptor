// @vitest-environment jsdom
/* THE EVENT WINDOW WARNS OF PUBLISHED WORKING DAYS BEFORE SAVE (his D4219, 17 Dec 26, widening D4215 to the Leave War's
   form; [LW-PH-EVENT-WARNS]). A public holiday made here is the same record the Holidays form writes, and it puts the
   same days out of date: a day already published as a working day earns its crew no OIL until it is published again. So
   the window says so in the Holidays form's own sentence, in a row of its own directly above Save — while what Save would
   write is a public holiday, for the days Save would write, and for its own squadron's days alone (D2195).
   Everything here goes through the real window and the real publish state; nothing is saved by the line itself. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { resetSched, setDayApproved, signOf } from '../../engine/publish'
import { stashClear } from '../../engine/weekstash'
import { UNIT } from '../../engine/unitview'
import { switchUnit } from '../../state/store'
import { addEventBand, deleteEvent, getState, setDayEvent, worldUnit } from '../state/store'
import { dayFacts, publishedDaysOf } from '../sync'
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
const ONE = 'Wed 15 Jul was published as a working day. Publish it again so the crew earn OIL.'
const THREE = 'Wed 15 Jul, Thu 16 Jul and Fri 17 Jul were published as working days. Publish them again so the crews earn OIL.'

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
    expect(said()).toBe('Thu 16 Jul and Fri 17 Jul were published as working days. Publish them again so the crews earn OIL.')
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
    expect(said(), 'Thursday alone went out as a working day').toBe('Thu 16 Jul was published as a working day. Publish it again so the crew earn OIL.')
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

  it('with the calendar up a holiday keeps the line’s room, said or not, so the dates do not move between two taps; nothing else does', () => {
    at142(WED)
    const room = () => screen.queryByTestId('event-outofdate')?.classList.contains('kept') ?? false
    open(THU)
    press('event-scope-range'); expect(room(), 'nothing picked').toBe(false)
    press(OFF_DAY); expect(room()).toBe(false)
    press(PH); expect([said(), room()], 'Thursday is not published: the room, no words').toEqual([null, true])
    press(`event-day-${WED}`); expect([said(), room()]).toEqual([ONE, true])
    press(`event-day-${TUE}`); expect([said(), room()]).toEqual([null, true])
    press('event-scope-day'); expect(room(), 'no calendar, no room').toBe(false)
  })

  it('"Other…" with Public holiday lit keeps the room before a name is typed too', () => {
    at142(WED)
    open(WED)
    press('event-other'); press('event-tag-off'); press('event-scope-range')
    expect([said(), el('event-outofdate').classList.contains('kept')], 'no name, nothing to save: the room, no words').toEqual([null, true])
    type('event-text', 'Fete'); expect(said()).toBe(ONE)
    type('event-text', ''); expect([said(), el('event-outofdate').classList.contains('kept')]).toEqual([null, true])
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
    expect(said()).toBe('Thu 16 Jul was published as a working day. Publish it again so the crew earn OIL.')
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
  /* both Event rows of Wednesday hold something */
  const full = () => act(() => { setDayEvent(WED, 0, 'SC'); setDayEvent(WED, 1, 'SC') })
  const newEvent = (...days: string[]) => {
    render(<Matrix />)
    act(() => { askLw({ kind: 'settings' }) })
    press('settings-events'); press('events-add'); press(PH)
    for (let i = 0; i < 12 && !screen.queryByTestId(`event-day-${WED}`); i++) press('event-next')
    for (const d of days) press(`event-day-${d}`)
  }
  const formSaid = () => screen.queryByTestId('hol-outdate')?.textContent || null
  const newHoliday = () => {
    setPage('viewsched')
    render(<DaysWindow />)
    act(() => { setDaysWin(WED); notify() })
    if (screen.queryByTestId('days-tab-holidays')) press('days-tab-holidays')
    press('hol-add')
  }
  afterEach(() => setDaysWin(null))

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
    press(`holcal-day-${THU}`); expect(formSaid(), 'Thursday alone has a free row').toBe('Thu 16 Jul was published as a working day. Publish it again so the crew earn OIL.')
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
