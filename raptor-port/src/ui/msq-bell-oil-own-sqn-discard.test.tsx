// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { BUG_CATS } from '../state/reports-model'
import { discardStanding } from './discard'
import { ACCT, PID, withThird, moveMan, signInAs, pastMidnight } from '../test-support/msq-world'
import { $, tid, app, doing, press, topPick, guardTeardown } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { saveAccess } from '../state/accounts'
import { holidayAdd } from '../leavewar/state/store'
import { oilPendingFor } from '../leavewar/sync'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, OILASK } from './pops'

withThird()
afterEach(guardTeardown)

it('D2233 — Discard cannot open a different day of the same input', async () => {
  await app()
  const d = draftOf({ person: PID.hunter, type: 'Duty', title: 'Whole weekend', date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: true, remarks: '' })
  await doing(() => { expect(commitInput(null, d, [PID.hunter])).toBe(true) })
  const row = INPUTS.find(r => r.title === 'Whole weekend')!
  expect(oilPendingFor(PID.hunter)).toEqual([{ iid: row.iid, iso: '2026-07-18', days: ['2026-07-18', '2026-07-19'] }])
  await topPick('u149')
  await press($('#topnav a[data-page="help"]'))
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { $('#bugText')!.focus() })
  await act(async () => {
    fireEvent.change($('#bugText')!, { target: { value: 'Keep this' } })
  })
  await press($('#notifyBell'))
  expect(discardStanding()).not.toBeNull()
  await doing(() => { row.oil = { '2026-07-18': 0 } })
  expect(oilPendingFor(PID.hunter)).toEqual([{ iid: row.iid, iso: '2026-07-19', days: ['2026-07-19'] }])
  await press(tid('discard-go'))
  expect([UNIT, INPEDIT, OILASK]).toEqual(['u149', null, null])
  expect(($('#bugText') as HTMLTextAreaElement).value).toBe('Keep this')
})

it('D762, D769 — the bell opens the actual holiday question and its answer saves', async () => {
  signInAs('hunter')
  const fri = '2026-07-17'
  const d = draftOf({ person: 'rocky', type: 'Duty', title: 'Shared Friday', date: 'Jul 17', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['rocky', PID.ranger])).toBe(true)
  signInAs('saber')
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
  pastMidnight()
  signInAs('kestrel')
  expect(holidayAdd({ kind: 'ph', name: 'Holiday', from: fri, to: fri }).ok).toBe(true)
  signInAs('saber')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  await app('hunter')
  const live = () => INPUTS.find(r => r.title === 'Shared Friday')!
  expect(oilPendingFor(PID.hunter)).toContainEqual({ iid: live().iid, iso: fri, days: [fri] })
  await press($('#notifyBell'))
  expect(tid('oilconf')?.textContent).toContain('17 Jul')
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect(live().oil?.[fri]).toBe(1)
})
