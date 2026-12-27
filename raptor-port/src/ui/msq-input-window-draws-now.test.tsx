// @vitest-environment jsdom
/* THE OPEN WINDOW IS DRAWN FROM WHAT STANDS NOW (23 Dec 26, the sixth redesign of the open window). Its OIL lines are worked out from
   the holidays, which are the war's facts and are saved without the schedule's own signal: a holiday outside the loaded week
   taken away left "credited on its non-working day" and "Change…" on the window until something else drew it again. And ALL
   AVAIL picked, then a kind that does not take it, left the Person box reading the first man on the list. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { holidayAdd, holidayRemove } from '../leavewar/state/store'
import { holidaysIn, postOut } from '../leavewar/sync'
import { setInpView, setPage } from '../state/view'
import { commitInput, draftOf } from './inputedit'
import { setInpEdit, setOilList } from './pops'

withThird()
const realToast = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const HEX = 'rocky', FRI = '2026-07-17', FRI2 = '2026-07-24', SAT = '2026-07-18', SUN = '2026-07-19'
const row = () => INPUTS[0] as any
const line = () => tid('oil-unanswered')?.querySelector('.inped-oilsum')?.textContent ?? null
const signs = () => [line(), !!tid('oil-revise'), !!$('[data-oilask]'), !!$('[data-oilrev]')]
/* the war's own save and nothing else: no signal of the page's own */
const war = (f: () => void) => act(async () => { f() })
const holiday = (iso: string) => expect(holidayAdd({ kind: 'ph', from: iso, to: iso, name: 'Holiday' }).ok).toBe(true)
const noHoliday = (iso: string) => expect(holidayRemove(holidaysIn('2026').find(h => h.from === iso)! as any).ok).toBe(true)
async function world(from: number, to = from, oil?: Record<string, number>, first?: () => void) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table'); first?.()
    expect(commitInput(null, draftOf({ person: HEX, type: 'Duty', title: 'Trip', date: 'Jul ' + from, ...(to > from ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '' }), [HEX], oil ? { oil } : undefined)).toBe(true)
  })
  await doing(() => { setOilList(null); setInpEdit(row()) })
}

describe('a holiday saved behind the open window', () => {
  it('taken away under an answered day of another week: "credited…" and "Change…" go at once', async () => {
    await world(24, 24, { [FRI2]: 1 }, () => holiday(FRI2))
    expect(signs(), 'premise: answered').toEqual([null, true, false, true])
    await war(() => noHoliday(FRI2))
    expect(signs()).toEqual([null, false, false, false])
  })
  it('added on a working day of another week: the window names the day at once', async () => {
    await world(24)
    expect(signs(), 'premise').toEqual([null, false, false, false])
    await war(() => holiday(FRI2))
    expect(signs()).toEqual(['Not answered yet: 24 Jul', false, true, false])
  })
  it('added, and taken away again, in the loaded week', async () => {
    await world(17)
    await war(() => holiday(FRI))
    expect(signs()).toEqual(['Not answered yet: 17 Jul', false, true, false])
    await doing(() => setOilList(null))
    await war(() => noHoliday(FRI))
    expect(signs()).toEqual([null, false, false, false])
  })
  it('added on a day nobody was asked about, the others answered: it is named, and the answers stand', async () => {
    await world(16, 19, { [SAT]: 1, [SUN]: 0 })
    await doing(() => holiday(FRI))
    expect([line(), row().oil]).toEqual(['Not answered yet: 17 Jul', { [SAT]: 1, [SUN]: 0 }])
  })
})

it('ALL AVAIL picked for a duty, then SANS Availability: the Person box reads ALL AVAIL, and still does as a duty again', async () => {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table')
    expect(postOut(HEX, '2026-07-01', 'sans')).toBe(true)
    expect(commitInput(null, { _new: true, person: HEX, type: 'SANS Availability', start: '2026-07-15', end: '', allday: true, sans: { f: true } }, [HEX])).toBe(true)
  })
  await doing(() => setInpEdit(row()))
  const person = () => $('#inpEditPerson') as HTMLSelectElement
  const read = () => [person().value, person().selectedOptions[0]?.textContent]
  const choose = (sel: string, value: string) => act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await choose('#inpEditType', 'Duty'); await choose('#inpEditPerson', 'allavail')
  const all = read()
  expect(all[0]).toBe('allavail')
  await choose('#inpEditType', 'SANS Availability')
  expect(read()).toEqual(all)
  /* …offered only because it is picked: another placeholder is not */
  expect([...person().querySelectorAll('optgroup[data-ph] option')].map(o => (o as HTMLOptionElement).value)).toEqual(['allavail'])
  await choose('#inpEditType', 'Duty')
  expect(read()).toEqual(all)
})
