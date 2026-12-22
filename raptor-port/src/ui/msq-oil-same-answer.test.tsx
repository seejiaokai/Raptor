// @vitest-environment jsdom
/* THE ANSWER THAT STANDS, GIVEN AGAIN, CHANGES NOTHING (the read by seven of 22 Dec 26 — Astra 1's finding 5). The desktop
   List's "OIL" and the input's own window stamped "changed by" and took an Undo step of their own for it, so his next
   Undo put back a time nobody sees and not his last real change. A shared input's save already held to this
   (ui/inputedit.tsx commitInput), as does a window saved as it stands. */
import { afterEach, expect, it } from 'vitest'
import { PID, on, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { setInpView } from '../state/view'
import { globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
afterEach(guardTeardown)
const SAT = '2026-07-18'
const row = () => INPUTS.find((x: any) => x.title === 'Trip') as any
async function start(oil: Record<string, number>) {
  await app('saber')
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => {
    INPUTS.length = 0
    expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [PID.saber], { oil })).toBe(true)
    setInpView('table')
  })
  const at = row().modAt
  on(15, 14)
  expect(Date.now()).not.toBe(at)
  return at
}
const undoTakesTheDuty = async () => { await doing(() => { expect(globalUndo().ok).toBe(true) }); expect(row(), 'the first Undo takes back the duty itself').toBeUndefined() }

it('No again from the desktop List', async () => {
  const at = await start({ [SAT]: 0 })
  await press($('[data-oilrev]'))
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect(tid('oilconf')).toBeNull()
  expect(row().oil).toEqual({ [SAT]: 0 })
  expect.soft(row().modAt).toBe(at)
  await undoTakesTheDuty()
})
it('Yes again from the input’s own window: it closes, as a save with nothing changed does', async () => {
  const at = await start({ [SAT]: 1 })
  await doing(() => setInpEdit(row()))
  await press(tid('oil-revise'))
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect(INPEDIT).toBeNull()
  expect(row().oil).toEqual({ [SAT]: 1 })
  expect.soft(row().modAt).toBe(at)
  await undoTakesTheDuty()
})
it('an answer turned over is still a change, by both doors', async () => {
  const at = await start({ [SAT]: 0 })
  await press($('[data-oilrev]'))
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect([row().oil[SAT], row().modAt === at]).toEqual([1, false])
  const then = row().modAt
  on(15, 15)
  await doing(() => setInpEdit(row()))
  await press(tid('oil-revise'))
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect([row().oil[SAT], row().modAt === then]).toEqual([0, false])
})
