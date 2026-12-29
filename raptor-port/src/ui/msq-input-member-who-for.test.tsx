// @vitest-environment jsdom
/* A MEMBER'S INPUT WINDOW SAYS WHO IT IS FOR ON THE SCHEDULE TOO (22 Dec 26, the fifth redesign of the open window; D654, D655). The
   schedule's pop-up has a Person list for an admin and none for a member: with somebody else picked on the Inputs page and the
   window carried there, nothing named him, and Add filed it for that man unseen. The people picker he used stays with him.
   Through the real window, its pucks and the page tabs. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { setPage } from '../state/view'
import { commitInput, draftOf, newInputSeed } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
const HEX = 'rocky'
const realToast = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const row = () => INPUTS[0] as any
const puck = (id: string) => press($(`[data-pp="${id}"]`), PEOPLE[id].cs)
const lit = () => [...document.querySelectorAll('[data-pp][aria-pressed="true"]')].map(e => e.getAttribute('data-pp')).sort()
const whoShown = () => !!tid('pp') || !!$('#inpEditPerson') || !!$('#inpEditPersonFixed')
const toSched = () => press($('[data-page="viewsched"]'), 'Sched')
const choose = (sel: string, value: string) => act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
const add = () => press($('#inpEditSave'), 'Add')

describe('a new input', () => {
  async function fresh() {
    await app('ranger')
    await doing(() => { INPUTS.length = 0; setPage('inputs') })
    await doing(() => setInpEdit({ ...newInputSeed('2026-07-15'), type: 'Duty' }))
  }
  it('himself and Hex picked, Sched, himself taken out: Hex is shown, and it is filed for Hex', async () => {
    await fresh()
    await press(tid('pp-several')); await puck(HEX)
    await toSched(); await puck(PID.ranger)
    const seen = whoShown()
    await add()
    expect([idsOf(row()), seen]).toEqual([[HEX], true])
  })
  it('Hex picked in the one-person list, then Sched: Hex is shown, and it is filed for Hex', async () => {
    await fresh()
    await choose('#inpEditPerson', HEX)
    await toSched()
    const seen = whoShown()
    await add()
    expect([idsOf(row()), seen]).toEqual([[HEX], true])
  })
  it('…and by name, where the kind was picked in the window too', async () => {
    await app('ranger')
    await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpEdit(newInputSeed('2026-07-15')) })
    await choose('#inpEditType', 'Duty')
    await choose('#inpEditPerson', HEX)
    expect(($('#inpEditPerson') as HTMLSelectElement).value).toBe(HEX)
    await toSched()
    expect(($('#inpEditPop') as HTMLElement).hidden).toBe(false)
    const visible = $('#inpEditPop')?.textContent
    await add()
    expect(INPUTS.length).toBe(1)
    expect(idsOf(INPUTS[0])).toEqual([HEX])
    expect(visible).toContain('Hex')
  })
  it('(pin) his own, nobody else picked: the pop-up is the plain one it was', async () => {
    await fresh()
    await toSched()
    expect(whoShown()).toBe(false)
    await add()
    expect(idsOf(row())).toEqual([PID.ranger])
  })
})

describe('a saved input', () => {
  async function saved(who: string) {
    await app('ranger')
    await doing(() => {
      INPUTS.length = 0; setPage('inputs')
      expect(commitInput(null, draftOf({ person: who, type: 'Duty', title: 'Trip', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), [who])).toBe(true)
    })
    await doing(() => setInpEdit(row()))
  }
  it('Hex’s duty turned to himself in the pop-up: the people are still there to see, and to put right', async () => {
    await saved(HEX)
    await press(tid('pp-several')); await puck(PID.ranger)
    await toSched(); await puck(HEX)
    expect(lit()).toEqual([PID.ranger])
    await puck(HEX)
    expect(lit()).toEqual([HEX, PID.ranger].sort())
    await add()
    expect([idsOf(row()), INPEDIT]).toEqual([[HEX, PID.ranger], null])
  })
  /* (until 28 Dec 26 this Add was refused, as a scheduler's alone. Who is in an input is changed by whoever filed it or by a scheduler:
     D763, D4239; since D4760 by everyone named in it too) */
  it('…and turned to himself and added so, it is his, still filed by him: he filed it, so he changes who is in it (D763, D4239)', async () => {
    await saved(HEX)
    await press(tid('pp-several')); await puck(PID.ranger)
    await toSched(); await puck(HEX)
    expect(lit()).toEqual([PID.ranger])
    await add()
    expect([idsOf(row()), row().by, INPUTS.length, INPEDIT]).toEqual([[PID.ranger], PID.ranger, 1, null])
  })
  it('his own duty, Hex picked beside him and himself taken out: the same', async () => {
    await saved(PID.ranger)
    await press(tid('pp-several')); await puck(HEX)
    await toSched(); await puck(PID.ranger)
    expect(lit()).toEqual([HEX])
    await puck(PID.ranger); await add()
    expect([idsOf(row()), INPEDIT]).toEqual([[PID.ranger, HEX], null])
  })
})
