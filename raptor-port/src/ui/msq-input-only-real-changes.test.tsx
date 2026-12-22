// @vitest-environment jsdom
/* A CHANGE IS WHAT SAVE WOULD WRITE, NEVER WHAT A BOX WAS LEFT HOLDING (23 Dec 26, the sixth redesign of the open window —
   ui/inputparts.ts PARTS; his D4359, D4360, D1622). "All day" unticked, a time typed and "all day" ticked again; Fly
   unticked and ticked; the till-date tick turned and then taken off the form by a new kind or by his Undo: the form showed exactly what was saved, and the ✕ still asked "Close it and lose
   them?", while Save moved the date the late mark reads, took an Undo step and threw his Redo away.
   And the other side of it: a tick put back to what its dates say IS a change where the saved one was a hand choice.
   Through the real window, its boxes and the top bar's own buttons; what is stored is read again after a reload. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { on as clockOn, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, note, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf, isLateInput } from '../engine/inputs'
import { postOut } from '../leavewar/sync'
import { setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { installGlobalUndo } from '../state/undo-wire'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { undoState } from '../undo/timeline'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
let wb: Whiteboard, said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); installGlobalUndo(); await guardTeardown() })
const HEX = 'rocky', ACE = 'dj'
const row = () => INPUTS[0] as any
const file = (people: string[], x: any = {}) =>
  expect(commitInput(null, { ...draftOf({ person: people[0], type: 'Duty', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), ...x }, people)).toBe(true)
const edit = (x: any) => expect(commitInput(row(), { ...draftOf(row()), ...x }, idsOf(row()).map(String))).toBe(true)
const offer = (start = '2026-07-20', end = '') => ({ _new: true, person: HEX, type: 'SANS Availability', start, end, allday: true, s: 360, e: 1080, sans: { f: true, o: true } })
/* the input made, its window open on the Inputs page, on Wed 15 Jul */
async function world(make: () => void) {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb); make() })
  await doing(() => setInpEdit(row()))
}
const reload = () => doing(() => { INPUTS.length = 0; hydrate(wb) })
const undo = () => press($('#undoBtn'), 'Undo')
const redo = () => press($('#redoBtn'), 'Redo')
const pressSave = () => press($('#inpEditSave'), 'Save')
const X = () => press(tid('win-inputedit-x'), 'the input window’s ✕')
const kind = (value: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value } }) })
const allday = () => $('#inpEditAllday') as HTMLInputElement
const flip = () => act(async () => { allday().click() })
const tick = () => $('#inpEditTill') as HTMLInputElement | null
const fly = () => $('#inpEditSans input') as HTMLInputElement
/* the form shows the saved input: the ✕ closes at once */
async function nothingToLose() {
  await X()
  expect([INPEDIT, !!tid('inped-escask')]).toEqual([null, false])
}
/* …and a Save two days later writes nothing: no stamp, no Undo step, the Redo there still, nothing said, not LATE */
async function savesNothing(what: string[] = []) {
  const was = JSON.stringify(row()), steps = [undoState().undoLabel, undoState().canRedo]
  clockOn(17); said = []
  await pressSave()
  expect({ shut: INPEDIT, rec: JSON.stringify(row()), steps: [undoState().undoLabel, undoState().canRedo], late: isLateInput(row()), said })
    .toEqual({ shut: null, rec: was, steps, late: false, said: what })
}

describe('hours left under "all day"', () => {
  async function typedUnder() {
    await world(() => file([ACE]))
    await flip(); await typeIn('#inpEditStart', '07:00'); await flip()
    expect([allday().checked, $('#inpEditStart')?.closest('[hidden]') != null], 'premise: all day again, the times out of sight').toEqual([true, true])
  }
  it('the ✕ closes at once', async () => { await typedUnder(); await nothingToLose() })
  it('Save writes nothing', async () => { await typedUnder(); await savesNothing() })
  it('…nor after a look at another kind and back', async () => { await typedUnder(); await kind('Meeting'); await kind('Duty'); await savesNothing() })
  it('a document added beside them is a document added: the date the late mark reads is not moved', async () => {
    await world(() => file([ACE]))
    const was = row().mod
    clockOn(17)
    await doing(() => { expect(commitInput(row(), { ...draftOf(row()), sTime: '07:00', docIds: ['doc-1'] }, [ACE])).toBe(true) })
    expect([row().docIds ?? row().docId, row().mod]).toEqual([expect.anything(), was])
  })
})

describe('a tick, or a title, put back as it was', () => {
  const sansDay = () => { expect(postOut(HEX, '2026-07-01', 'sans')).toBe(true); expect(commitInput(null, offer(), [HEX])).toBe(true) }
  it('Fly unticked and ticked again: the ✕ closes at once', async () => {
    await world(sansDay)
    await press(fly()); await press(fly())
    expect(fly().checked).toBe(true)
    await nothingToLose()
  })
  it('…and Save writes nothing', async () => { await world(sansDay); await press(fly()); await press(fly()); await savesNothing() })
  it('the kind’s own name typed as its title', async () => {
    await world(() => file([ACE]))
    await typeIn('#inpEditOwnTitle', 'Trip'); await typeIn('#inpEditOwnTitle', 'Duty')
    await savesNothing()
  })
})

describe('the till-date tick, on a kind that has none', () => {
  /* an offer of Hex's made a duty and saved; in its window the tick is turned, and his Undo makes it an offer again */
  async function turnedThenUndone() {
    await world(() => {
      expect(postOut(HEX, '2026-07-01', 'sans')).toBe(true)
      expect(commitInput(null, offer(), [HEX])).toBe(true); edit({ type: 'Duty' })
    })
    expect(tick()?.checked, 'premise: one day of duty prints no date').toBe(false)
    await press(tick())
    expect(tick()!.checked, 'premise: turned').toBe(true)
    await undo()
    expect([row().type, tick()], 'premise: an offer again, which has no tick').toEqual(['SANS Availability', null])
  }
  it('his Undo takes it and the note names it; Redo does not bring it back', async () => {
    await turnedThenUndone()
    expect(note()).toContain('till-date tick')
    await redo()
    expect([row().type, tick()?.checked]).toEqual(['Duty', false])
  })
  it('the ✕ closes at once', async () => { await turnedThenUndone(); await nothingToLose() })
  it('Save writes nothing, and his Redo is still there', async () => {
    await turnedThenUndone(); await savesNothing()
    await redo()
    expect(row().type).toBe('Duty')
  })
  it('turned, an upchit picked and a duty again: the tick is as it is saved, and Save writes nothing', async () => {
    await world(() => file([HEX]))
    await press(tick())
    expect(tick()!.checked).toBe(true)
    await kind('Upchit')
    expect(tick(), 'premise: an upchit has none').toBeNull()
    await kind('Duty')
    expect(tick()!.checked).toBe(false)
    await savesNothing()
  })
})

/* (a tick back at its default is written as "no choice", which must not be read as "says nothing of it": found in the redesign's
   own trial, never on this branch) */
describe.each([['one man', [HEX]], ['two men', [HEX, ACE]]])('a date unticked and saved, ticked again — %s', (_n, who) => {
  async function back() {
    await world(() => { file(who, { start: '2026-07-14', end: '2026-07-16' }); edit({ till: false }) })
    expect([row().till, tick()!.checked], 'premise: saved unticked').toEqual([false, false])
    await press(tick())
    expect(tick()!.checked).toBe(true)
  }
  it('Save writes it', async () => {
    await back(); await pressSave(); await reload()
    expect([row().till ?? null, INPEDIT]).toEqual([null, null])
  })
  it('the ✕ asks', async () => {
    await back(); await X()
    expect(!!tid('inped-escask')).toBe(true)
  })
})
