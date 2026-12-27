// @vitest-environment jsdom
/* A DRAG WAITING ON ITS OIL ANSWER MOVES THE INPUT AS IT STANDS (23 Dec 26, the fifth read — ui/caldrag.ts commitChipMove; his
   D762, D783). A duty dragged on the Inputs calendar to a day off waits for "Does it deserve OIL?". The gate and the save both
   worked on the input as it was at the drop: hours, kind or words changed behind the question were no other question, and the
   answer's save wrote the old ones back with it. Both read the record found afresh now, its dates moved by the same days: another
   question is "not moved", and the same one moves the input with its own words.
   (The question covers the page, so no press of his was found that reaches these: the Undo is the test's, or another tab's.) */
import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { holidayAdd, holidayRemove } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { notify, writeInputs } from '../state/store'
import { OILWAIT, setInpView, setPage } from '../state/view'
import { globalUndo } from '../undo'
import { commitChipMove } from './caldrag'
import { commitInput, draftOf } from './inputedit'
import { answerOilWait } from './oilwait'
import { setOilList } from './pops'

withThird()
const HEX = 'rocky', CINDER = 'ammo', WED = '2026-07-15', THU = '2026-07-16', SAT = '2026-07-18'
const NOT_MOVED = 'That has changed — not moved'
const real = HOOKS.toast
let said: string[] = []
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = real; setOilList(null); await guardTeardown() })
const row = () => INPUTS[0] as any
const HOURS = { allday: false, sTime: '09:00', eTime: '11:00' }
async function world(people: string[], x: any = {}) {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('cal' as any)
    expect(commitInput(null, { ...draftOf({ person: HEX, type: 'Duty', title: 'Trip', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), ...x }, people)).toBe(true)
  })
}
const edit = (x: any, people = idsOf(row()).map(String)) => doing(() => { expect(commitInput(row(), { ...draftOf(row()), ...x }, people)).toBe(true) })
const drag = (to = SAT) => doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, WED, to)).toBe(false); expect(OILWAIT, 'premise: it waits').not.toBeNull() })
const undo = () => doing(() => { expect(globalUndo().ok).toBe(true) })
const behind = (f: () => void) => act(async () => { writeInputs(f); notify() })
const yes = async () => { await press(tid('oil-yes')); said = []; await press(tid('oilconf-save')) }
const hours = () => [row().allday, row().date, row().oil ?? null]

describe.each([['one man', [HEX]], ['two men', [HEX, CINDER]]])('%s in it', (_n, people) => {
  it('made a full day, dragged to Saturday, the full day undone behind the question: not moved, two hours still', async () => {
    await world(people, HOURS); await edit({ allday: true }); await drag()
    expect(OILWAIT!.gate.plan, 'premise: a full day is asked').toEqual([{ iso: SAT, amt: 1 }])
    await undo()
    expect(hours().slice(0, 2), 'premise').toEqual([false, 'Jul 15'])
    await yes()
    expect([...hours(), said]).toEqual([false, 'Jul 15', null, [NOT_MOVED]])
  })
  it('a meeting made a duty, dragged, the kind undone: not moved, a meeting still', async () => {
    await world(people, { type: 'Meeting', title: null }); await edit({ type: 'Duty' }); await drag(); await undo()
    expect(row().type, 'premise').toBe('Meeting')
    await yes()
    expect([row().type, row().date, row().oil ?? null, said]).toEqual(['Meeting', 'Jul 15', null, [NOT_MOVED]])
  })
  it('a remark and a title undone: the same question, so it moves, with the words it has now', async () => {
    await world(people); await edit({ remarks: 'wrong man', title: 'Range' }); await drag(); await undo()
    await yes()
    expect([row().date, row().remarks, row().title, row().oil, said]).toEqual(['Jul 18', '', 'Trip', { [SAT]: 1 }, ['Moved to 18 Jul']])
  })
  it('its hours cut by somebody else: not moved, and the hours stay as they were cut', async () => {
    await world(people); await drag()
    await behind(() => { Object.assign(row(), { allday: false, s: 540, e: 660 }) })
    said = []
    await doing(() => { answerOilWait({ [SAT]: 1 }) })
    expect([...hours(), row().s, row().e, said]).toEqual([false, 'Jul 15', null, 540, 660, [NOT_MOVED]])
  })
  it('(pin) handed to somebody else: not moved', async () => {
    await world(people); await drag()
    await edit({}, ['dj'])
    await yes()
    expect([idsOf(row()).map(String), ...hours().slice(1), said]).toEqual([['dj'], 'Jul 15', null, [NOT_MOVED]])
  })
  it('(pin) the holiday it is dragged onto taken away: not moved', async () => {
    await world(people)
    await doing(() => { expect(holidayAdd({ kind: 'ph', name: 'Off', from: THU, to: THU }).ok).toBe(true); setOilList(null) })
    await drag(THU)
    await doing(() => { expect(holidayRemove(holidaysIn('2026').find(x => x.from === THU)! as any).ok).toBe(true) })
    await yes()
    expect([...hours(), said]).toEqual([true, 'Jul 15', null, [NOT_MOVED]])
  })
  it('(pin) nothing changed: moved, with its answer', async () => {
    await world(people, HOURS); await drag(); await yes()
    expect([...hours(), said]).toEqual([false, 'Jul 18', { [SAT]: 0.5 }, ['Moved to 18 Jul']])
  })
})
it('a run of days dragged by its middle keeps its length, and moves with the remark it has now', async () => {
  await world([HEX], { start: '2026-07-14', end: THU })
  await doing(() => { expect(commitChipMove({ kind: 'input', iid: row().iid } as any, WED, '2026-07-17')).toBe(false) })
  await behind(() => { row().remarks = 'kit' })
  await yes()
  expect([row().date, row().endDate, row().remarks, row().oil]).toEqual(['Jul 16', 'Jul 18', 'kit', { [SAT]: 1 }])
})
