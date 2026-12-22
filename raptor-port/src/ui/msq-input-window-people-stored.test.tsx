// @vitest-environment jsdom
/* …AND WHAT IS STORED IS WHAT WAS SHOWN (22 Dec 26 — ui/msq-input-window-people.test.tsx, ui/msq-oil-list-question-people
   .test.tsx): the window's save after a man taken out and put back, and the List's question once its people changed, each
   read again from the store. In a file of their own, since the reload re-reads the whole store. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { setInpEdit } from './pops'

withThird()
afterEach(async () => { setStoredRowProbe(null); await guardTeardown() })
const HEX = 'rocky', CINDER = 'ammo', SAT = '2026-07-18'
const row = () => INPUTS[0] as any
let wb: Whiteboard
async function start(second: () => void) {
  wb = new Whiteboard()
  wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table')
    wireRows(wb); writeSeedRows(wb)
    expect(commitInput(null, draftOf({ person: HEX, type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [HEX], { oil: { [SAT]: 1 } })).toBe(true)
    second()
  })
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })

it('the List’s question for Cinder, his hand-over undone behind it: Hex and his Yes are what is stored', async () => {
  await start(() => { expect(commitInput(row(), draftOf(row()), [CINDER], { oil: { [SAT]: 1 } })).toBe(true) })
  await press($('[data-oilrev]'), '"OIL"')
  await press(tid('oil-no'))
  await press($('#undoBtn'), 'Undo')
  await press(tid('oilconf-save'))
  await reload()
  expect([idsOf(row()), row().oil]).toEqual([[HEX], { [SAT]: 1 }])
})
it('a man out and back, the second man undone, a remark saved: Hex’s, by Undo, Redo and a reload alike', async () => {
  await start(() => { expect(commitInput(row(), draftOf(row()), [HEX, CINDER])).toBe(true) })
  await doing(() => setInpEdit(row()))
  await press($(`[data-pp="${HEX}"]`)); await press($(`[data-pp="${HEX}"]`))
  await press($('#undoBtn'), 'Undo')
  await typeIn('#inpEditRmk', 'Bring keys')
  await press($('#inpEditSave'))
  const now = () => [idsOf(row()), row().remarks, row().oil]
  expect(now()).toEqual([[HEX], 'Bring keys', { [SAT]: 1 }])
  await doing(() => { expect(globalUndo().ok).toBe(true) })
  expect(now()).toEqual([[HEX], '', { [SAT]: 1 }])
  await doing(() => { expect(globalRedo().ok).toBe(true) })
  await reload()
  expect(now()).toEqual([[HEX], 'Bring keys', { [SAT]: 1 }])
})
