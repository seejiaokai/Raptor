// @vitest-environment jsdom
/* ANSWERING SATURDAY LEAVES FRIDAY AS IT WAS SIGNED (chat 507's row 8; the redesigned fixes,
   docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-2.md, part D; D762, D2869): the bell's question wrote every day of the
   duty, so a "No" to Saturday turned Friday's Yes into a No and took off the name signed over it. Through the question, the
   save, Undo, Redo and a reload; in a file of its own, since the reload re-reads the whole store. */
import { afterEach, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { isScheduler } from '../engine/people'
import { resetSched, signRoleOk } from '../engine/publish'
import { updatePersonField } from '../state/quals-write'
import { afterSchedMutate } from '../state/view'
import { NOTICES } from '../state/notices'
import { markAllNoticesRead } from '../state/noticeseen'
import { hydrate, wirePersist, writeSeedRows } from '../state/persist'
import { holidayAdd } from '../leavewar/state/store'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { saveOilDay } from './oilday'
import { writeSign } from './oilsign'
import { bellTap } from './topstate'
import { setOilList } from './pops'

withThird()
afterEach(guardTeardown)
const FRI = '2026-07-17', SAT = '2026-07-18'
const live = () => INPUTS.find((r: any) => r.title === 'Weekend job') as any

it('Friday answered Yes on the day list and signed; Saturday opened by the bell, answered No: Friday\'s Yes and its name stand, one Undo, and a reload keeps both', async () => {
  await app('saber')
  await doing(() => {
    INPUTS.length = 0
    expect(holidayAdd({ kind: 'ph', name: 'Friday off', from: FRI, to: FRI }).ok).toBe(true)
    setOilList(null); NOTICES.splice(0)
  })
  const wb = new Whiteboard()
  await doing(() => {
    if (!isScheduler(PID.saber)) expect(updatePersonField(PID.saber, { tick: 'sched' })).toBeNull()
    resetSched()
    Object.assign(DAYS[4], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
    afterSchedMutate()
    const d = draftOf({ person: PID.saber, type: 'Duty', title: 'Weekend job', date: 'Jul 17', endDate: 'Jul 18', yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, d, [PID.saber])).toBe(true)
    expect(saveOilDay(FRI, FRI, { [live().iid]: 'y' }, 'u142')).toBe(1)
    writeSign(4, 'sked', PID.saber)
  })
  expect(signRoleOk(4, 'sked'), 'the premise: Friday is signed over its Yes').toBe(true)
  wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  wirePersist(wb); writeSeedRows(wb)
  await doing(() => { markAllNoticesRead(); bellTap() })
  expect.soft(tid('oilconf')?.textContent, 'Saturday alone is asked').toContain('falls on Sat 18 Jul')
  await press(tid('oil-no') || tid('oil-none'), 'No OIL'); await press(tid('oilconf-save'), 'Save')
  expect.soft(live().oil).toEqual({ [FRI]: 1, [SAT]: 0 })
  expect.soft(signRoleOk(4, 'sked'), 'nobody touched Friday').toBe(true)
  await doing(() => { expect(globalUndo().ok).toBe(true) })
  expect(live().oil).toEqual({ [FRI]: 1 })
  expect(signRoleOk(4, 'sked')).toBe(true)
  await doing(() => { expect(globalRedo().ok).toBe(true) })
  expect(live().oil).toEqual({ [FRI]: 1, [SAT]: 0 })
  await doing(() => { INPUTS.length = 0; hydrate(wb) })
  expect(live().oil).toEqual({ [FRI]: 1, [SAT]: 0 })
})
