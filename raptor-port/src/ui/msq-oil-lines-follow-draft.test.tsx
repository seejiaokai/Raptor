// @vitest-environment jsdom
/* THE WINDOW'S OIL LINES SPEAK FOR WHAT ITS SAVE WILL WRITE (22 Dec 26, the fifth redesign of the open window; D4356, D4357). "Not
   answered yet: 19 Jul" and its "Answer…" were read off the saved input while the button asked about the draft: with a leave
   picked, or the open day no longer in the dates, the line stayed and the button did nothing and said nothing. The line, the
   summary and the two buttons read one result now, the input as the Save would leave it. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { notify, writeInputs } from '../state/store'
import { setInpView, setPage } from '../state/view'
import { commitInput, draftOf, goesOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
let said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const HEX = 'rocky', CINDER = 'ammo', SAT = '2026-07-18', SUN = '2026-07-19'
const row = () => INPUTS[0] as any
/* Hex's duty of these days of July, its window opened on the Inputs page */
async function world(from: number, to: number, oil?: Record<string, number>, x: any = {}, then?: () => void) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table')
    expect(commitInput(null, { ...draftOf({ person: HEX, type: 'Duty', title: 'Trip', date: 'Jul ' + from, ...(to > from ? { endDate: 'Jul ' + to } : {}), yr: 2026, allday: true, remarks: '' }), ...x }, [HEX], oil ? { oil } : undefined)).toBe(true)
  })
  if (then) await act(async () => { writeInputs(then); notify() })
  await doing(() => setInpEdit(row()))
}
const choose = (sel: string, value: string) => act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
const kind = (t: string) => choose('#inpEditType', t)
const line = () => tid('oil-unanswered')?.querySelector('.inped-oilsum')?.textContent ?? null
/* what the window says and offers: the unanswered line, "Answer…", "Change…" */
const oil = () => [line(), !!tid('oil-answer'), !!tid('oil-revise')]
const NONE = [null, false, false]

describe('a draft that asks nothing says nothing', () => {
  it('a leave picked: no line, no "Answer…", no "Change…"', async () => {
    await world(18, 19, { [SAT]: 1 })
    expect(oil(), 'premise').toEqual(['Not answered yet: 19 Jul', true, true])
    await kind('LL')
    expect(oil()).toEqual(NONE)
  })
  it('…a duty again: they are back', async () => {
    await world(18, 19, { [SAT]: 1 })
    await kind('LL'); await kind('Meeting')
    expect([...oil(), ($('#inpEditOwnTitle') as HTMLInputElement).value]).toEqual(['Not answered yet: 19 Jul', true, true, 'Trip'])
  })
  it('a personal input: "Answer…", where it is offered, asks the named days or says why it cannot', async () => {
    await world(18, 19, { [SAT]: 1 })
    await kind('Personal')
    if (!tid('oil-answer')) return
    expect(tid('oil-unanswered')?.textContent).toContain('19 Jul')
    await press(tid('oil-answer'))
    expect(tid('oilconf')?.textContent || said.join('')).not.toBe('')
  })
  it('the open day cut off the dates: no line and no "Answer…"; the day answered keeps its "Change…"', async () => {
    await world(18, 19, { [SAT]: 1 })
    await press($('#inpEditPop #inpEdCal [data-iso="2026-07-18"]'), '18 Jul')
    expect([...oil(), INPEDIT === row()]).toEqual([null, false, true, true])
  })
})

describe('a draft that opens a day says so before the Save asks', () => {
  it('a third day picked: the line names it with the other', async () => {
    await world(18, 18, { [SAT]: 1 })
    expect(line(), 'premise').toBeNull()
    await press($('#inpEditPop #inpEdCal [data-iso="2026-07-18"]'), '18 Jul'); await press($('#inpEditPop #inpEdCal [data-iso="2026-07-19"]'), '19 Jul')
    expect(line()).toBe('Not answered yet: 19 Jul')
    await press(tid('oil-answer')); await press(tid('oil-no')); await press(tid('oilconf-save'))
    expect([row().endDate, row().oil]).toEqual(['Jul 19', { [SAT]: 1, [SUN]: 0 }])
  })
  it('hours that turn a half day into a full one: the Yes given for the half is no answer to them', async () => {
    await world(18, 18, { [SAT]: 0.5 }, { allday: false, sTime: '09:00', eTime: '11:00' })
    await typeIn('#inpEditEnd', '20:00')
    expect(oil()).toEqual(['Not answered yet: 18 Jul', true, false])
  })
  it('another man picked: the answer was Hex’s', async () => {
    await world(18, 18, { [SAT]: 1 })
    await choose('#inpEditPerson', CINDER)
    expect(oil()).toEqual(['Not answered yet: 18 Jul', true, false])
  })
  it('hours half typed: the lines stand on the saved ones', async () => {
    await world(18, 19, { [SAT]: 0.5 }, { allday: false, sTime: '09:00', eTime: '12:00' })
    await typeIn('#inpEditStart', '')
    expect(oil()).toEqual(['Not answered yet: 19 Jul', true, true])
  })
  it('…the saved ones being all day, as well', async () => {
    await world(18, 19, { [SAT]: 1 })
    await act(async () => { ($('#inpEditAllday') as HTMLInputElement).click() })
    await typeIn('#inpEditStart', '')
    expect(oil()).toEqual(['Not answered yet: 19 Jul', true, true])
  })
  it('an Other a scheduler rejected, "Goes to" the Ground Programme picked: it will stand there, so its day is named', async () => {
    await world(18, 18, undefined, { type: 'Other' }, () => { row().acc = 'r' })
    expect([goesOf(row()), line()], 'premise: rejected, and asks nothing').toEqual(['r', null])
    await press(tid('inpEdit-goes-g'), 'Ground Programme')
    expect(oil()).toEqual(['Not answered yet: 18 Jul', true, false])
  })
})

it('(pin) one Undo takes back the answer and the remark saved with it', async () => {
  await world(18, 19, { [SAT]: 1 })
  await typeIn('#inpEditRmk', 'keys')
  await press(tid('oil-answer')); await press(tid('oil-yes')); await press(tid('oilconf-save'))
  expect([row().remarks, row().oil]).toEqual(['keys', { [SAT]: 1, [SUN]: 1 }])
  await press($('#undoBtn'), 'Undo')
  expect([row().remarks, row().oil]).toEqual(['', { [SAT]: 1 }])
})
