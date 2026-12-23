// @vitest-environment jsdom
/* THE BELL PRESSED WHILE THAT VERY INPUT'S WINDOW IS OPEN ASKS ITS QUESTION (the read by seven of 22 Dec 26 — five seats).
   The hand-off was taken up only when another record came into the window, so Back and then the bell said "confirm your
   OIL" and asked nothing (D769: the bell goes to the question; D762). */
import { afterEach, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { NOTICES } from '../state/notices'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, OILASK, OILDAYS, setInpEdit } from './pops'

withThird()
afterEach(guardTeardown)
const SAT = '2026-07-18', SUN = '2026-07-19'
const live = () => INPUTS.find((r: any) => r.title === 'Job') as any
async function open() {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; NOTICES.splice(0)
    expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title: 'Job', date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: true, remarks: '' }), [PID.saber], { oil: { [SAT]: 1 } })).toBe(true)
  })
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => setInpEdit(live()))
}
const bell = () => press($('#notifyBell'), 'the bell')
const asked = () => tid('oilconf')?.textContent ?? null

it('the question opens over the window, about the open day alone; Back and the bell again opens it again', async () => {
  await open()
  await bell()
  expect(INPEDIT).toBe(live())
  expect(asked()).toContain('Sun 19 Jul')
  expect([OILASK, OILDAYS]).toEqual([null, null])
  await press(tid('oilconf-cancel'))
  expect(asked()).toBeNull()
  await bell()
  expect(asked()).toContain('Sun 19 Jul')
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect(live().oil).toEqual({ [SAT]: 1, [SUN]: 0 })
})
it('what he has typed stays, and is saved with the answer', async () => {
  await open()
  await typeIn('#inpEditRmk', 'Bring keys')
  await bell()
  expect(asked()).toContain('Sun 19 Jul')
  expect(($('#inpEditRmk') as HTMLInputElement).value).toBe('Bring keys')
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect([live().oil, live().remarks]).toEqual([{ [SAT]: 1, [SUN]: 0 }, 'Bring keys'])
})
it('the kind changed in the window to one that earns nothing: nothing is asked, and nothing waits to open later', async () => {
  await open()
  await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'Personal' } }) })
  await bell()
  expect([asked(), OILASK, OILDAYS]).toEqual([null, null, null])
})
