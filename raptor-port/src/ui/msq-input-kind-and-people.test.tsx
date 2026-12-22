// @vitest-environment jsdom
/* ONE SAVE THAT TAKES ALL AVAIL OUT AND CHANGES THE KIND (the read by seven of 22 Dec 26 — Astra 2's finding 1). The kind was
   judged by whoever led the input BEFORE the save: ALL AVAIL, which may not be on an overseas duty, though the save left
   Rocky alone (D711, D712, D778; the window's own picker had no objection). */
import { afterEach, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { setInpEdit } from './pops'

withThird()
afterEach(guardTeardown)
const SAT = '2026-07-18'
const it0 = () => INPUTS[0] as any
const says = () => [idsOf(it0()), it0().type, it0().oil]
async function start(people: string[]) {
  signInAs('saber'); INPUTS.length = 0
  expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), people, { oil: { [SAT]: 1 } })).toBe(true)
  await app('saber')
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => setInpEdit(it0()))
}
const kind = (v: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: v } }) })

it('ALL AVAIL out, Duty to OD, No OIL: saved as one step, filed where an overseas duty is', async () => {
  await start(['allavail', 'rocky'])
  await press($('[data-ph="allavail"]'))
  expect(tid('pp-count')?.textContent).toContain('1 picked')
  await kind('OD')
  await press(tid('oil-revise'))
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect(says()).toEqual([['rocky'], 'OD', { [SAT]: 0 }])
  const plain = draftOf({ person: 'ammo', type: 'OD', date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  const as = [it0().acc, it0().odGround]
  await doing(() => { expect(globalUndo().ok).toBe(true) })
  expect(says()).toEqual([['allavail', 'rocky'], 'Duty', { [SAT]: 1 }])
  await doing(() => { expect(commitInput(null, plain, ['ammo'], { oil: { [SAT]: 0 } })).toBe(true) })
  const od = INPUTS.find((r: any) => r.type === 'OD') as any
  expect(as, 'as one filed so from the start').toEqual([od.acc, od.odGround])
})
it('with two left, and over two days, which ALL AVAIL may not be on either', () => {
  signInAs('saber'); INPUTS.length = 0
  expect(commitInput(null, draftOf({ person: 'allavail', type: 'Duty', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ['allavail', 'rocky', 'ammo'])).toBe(true)
  expect(commitInput(it0(), { ...draftOf(it0()), end: '2026-07-19' }, ['rocky', 'ammo'])).toBe(true)
  expect([idsOf(it0()), it0().endDate]).toEqual([['rocky', 'ammo'], 'Jul 19'])
})
it('ALL AVAIL still in it: refused, and nothing is saved', () => {
  signInAs('saber'); INPUTS.length = 0
  expect(commitInput(null, draftOf({ person: 'allavail', type: 'Duty', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ['allavail', 'rocky', 'ammo'])).toBe(true)
  expect(commitInput(it0(), { ...draftOf(it0()), type: 'OD' }, ['allavail', 'rocky'])).toBe(false)
  expect([idsOf(it0()), it0().type]).toEqual([['allavail', 'rocky', 'ammo'], 'Duty'])
})
