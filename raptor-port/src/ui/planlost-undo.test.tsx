// @vitest-environment jsdom
/* THE UNDO OF A STEP THAT ENDED A SQUADRON'S LAST PLAN, WHERE THE PLAN DOES NOT COME BACK (his D4720's sentence; the code
   read of 28 Dec 26). Hunter, an admin of 142, makes Ranger a member by mistake on Admin → Users; Ranger held the only Plan
   of 150. The Save says what it cost. His Undo gives Ranger his role back, never the Plan (only 150's own admins or a master
   admin give it — D2626), so its note says it again: 150 still waits for a master admin. */
import { afterEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, ACCT, PID } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { accountById, accountsLoad, levelIn, saveAccess, updateAccount } from '../state/accounts'
import { addUnit, setGrant, todayIso, unitRows, unitsLoad } from '../state/units'
import { globalRedo, globalUndo } from '../undo/timeline'
import { planNotBack } from '../state/planlost'
import { clearToast, toast, toastShowing } from './toast'
import { HOOKS } from '../engine/hooks'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()
const ok = (r: any) => { expect(r === null || r?.ok === true, 'SET-UP ' + JSON.stringify(r)).toBe(true); unitsLoad(); accountsLoad(); return r }
afterEach(async () => { await guardTeardown(); document.getElementById('toastEl')?.remove() })

const ASK = 'Only a master admin can plan 150 now. Ask one to make an admin of 150.'
const note = () => ({ msg: toastShowing()?.msg, warn: toastShowing()?.kind === 'warn' })
/* `who` opens Ranger's row, makes him a member and saves; `second`: Kestrel holds Plan of 150 too */
const demoted = async (who: 'hunter' | 'saber', second = false, suspended = false): Promise<string> => {
  signInAs('saber')
  ok(saveAccess(ACCT.ranger, { role: 'admin' }))
  const u = ok(addUnit('150', 'p1', ACCT.ranger)).id
  if (suspended) ok(updateAccount(ACCT.ranger, { on: false }))
  if (second) ok(setGrant(ACCT.kestrel, u, 'admin', PID.kestrel))
  await app(who); await goAdmin()
  HOOKS.toast = toast as any
  await press($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.ranger}"] .acc-tap`), "Ranger's row")
  await typeIn('#accEdRole', 'main')
  clearToast()
  await press($('#accEdSave'), 'Save')
  return u
}

describe('the Undo of "made a member", its Plan of 150 left out', () => {
  it('by an admin who may not give Plan of 150: the role is back, and the note says who can plan 150', async () => {
    const u = await demoted('hunter')
    expect(note().msg).toBe(`Saved. ${ASK}`)
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect([accountById(ACCT.ranger)!.role, levelIn(ACCT.ranger, u, todayIso())]).toEqual(['admin', null])
    expect(note()).toEqual({ msg: `Undid: Ranger’s role. ${ASK}`, warn: true })
    /* its Redo takes the role again and costs 150 nothing more: its plain note */
    clearToast()
    await doing(() => { ok(globalRedo()) })
    expect(note()).toEqual({ msg: 'Redid: Ranger’s role', warn: false })
  })
  it('by a master admin: the Plan is back with the role, so the plain note', async () => {
    const u = await demoted('saber')
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect([accountById(ACCT.ranger)!.role, levelIn(ACCT.ranger, u, todayIso())]).toEqual(['admin', 'admin'])
    expect(note()).toEqual({ msg: 'Undid: Ranger’s role', warn: false })
  })
  it('a suspended holder made a member, undone by a master admin: his Plan is back, so nothing is left out — the plain note', async () => {
    signInAs('saber')
    ok(saveAccess(ACCT.ranger, { role: 'admin' }))
    const u = ok(addUnit('150', 'p1', ACCT.ranger)).id
    ok(updateAccount(ACCT.ranger, { on: false }))
    await app('saber')
    HOOKS.toast = toast as any
    await doing(() => { ok(saveAccess(ACCT.ranger, { role: 'main' })) })
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect([accountById(ACCT.ranger)!.role, unitRows().grants.some(g => g.account === ACCT.ranger && g.unit === u && g.level === 'admin')]).toEqual(['admin', true])
    expect(note()).toEqual({ msg: 'Undid: Ranger’s role', warn: false })
  })
  it('a suspended holder made a member by an admin who may not give the Plan: nobody could plan 150 before either, so both notes are plain', async () => {
    const u = await demoted('hunter', false, true)
    expect(accountById(ACCT.ranger)!.role, 'SET-UP saved').toBe('main')
    expect(note().msg ?? '').not.toContain('150')
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect([accountById(ACCT.ranger)!.role, levelIn(ACCT.ranger, u, todayIso())]).toEqual(['admin', null])
    expect(note()).toEqual({ msg: 'Undid: Ranger’s role', warn: false })
  })
  it('a suspended holder’s Plan ended, undone: it stands again, and the note says nothing of who can plan 150', async () => {
    signInAs('saber')
    ok(saveAccess(ACCT.ranger, { role: 'admin' }))
    const u = ok(addUnit('150', 'p1', ACCT.ranger)).id
    ok(updateAccount(ACCT.ranger, { on: false }))
    await app('saber')
    HOOKS.toast = toast as any
    await doing(() => { ok(saveAccess(ACCT.ranger, { grants: { [u]: 'none' } } as any)) })
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect(unitRows().grants.some(g => g.account === ACCT.ranger && g.unit === u && g.level === 'admin')).toBe(true)
    expect([note().msg!.includes('Only a master admin'), note().warn]).toEqual([false, false])
  })
  it('an admin’s View of 150 ended, undone: a View is no Plan, so the note says nothing of who can plan 150', async () => {
    signInAs('saber')
    ok(saveAccess(ACCT.ranger, { role: 'admin' }))
    const u = ok(addUnit('150', 'p1', ACCT.ranger)).id
    ok(saveAccess(ACCT.kestrel, { grants: { [u]: 'view' } } as any))
    ok(updateAccount(ACCT.ranger, { on: false }))
    await app('saber')
    HOOKS.toast = toast as any
    await doing(() => { ok(saveAccess(ACCT.kestrel, { grants: { [u]: 'none' } } as any)) })
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect(levelIn(ACCT.kestrel, u, todayIso())).toBe('view')
    expect([note().msg!.includes('Only a master admin'), note().warn]).toEqual([false, false])
  })
  /* no presses are known that reach this one: the question is asked straight */
  it('a holder who is a master admin now plans 150 by that: nothing to say', () => {
    signInAs('saber')
    ok(saveAccess(ACCT.ranger, { role: 'admin' }))
    const u = ok(addUnit('150', 'p1', ACCT.ranger)).id, rows = [{ unit: u, account: ACCT.ranger }]
    ok(saveAccess(ACCT.ranger, { role: 'main' })); ok(saveAccess(ACCT.ranger, { role: 'admin' }))
    expect(planNotBack(rows as any), 'the premise').toEqual([u])
    ok(saveAccess(ACCT.ranger, { role: 'admin', master: true } as any))
    expect(planNotBack(rows as any)).toEqual([])
  })
  it('with a second holder of the Plan: 150 can still be planned, so the plain note', async () => {
    await demoted('hunter', true)
    clearToast()
    await doing(() => { ok(globalUndo()) })
    expect(note()).toEqual({ msg: 'Undid: Ranger’s role', warn: false })
  })
})
