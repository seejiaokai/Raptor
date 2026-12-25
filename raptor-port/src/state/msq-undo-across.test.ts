// @vitest-environment jsdom
/* WHAT HE DID ON ONE SQUADRON STANDS ON WHAT HE DID ON ANOTHER (his D2593, D4249): one admin, his own presses, two picks. Every refusal says where to
   go, following it always gets there, and no Redo that can never go is left in front of the others. From the blind reads of 25 Dec 26 (chat 596);
   undo/timeline.ts elsewhereFirst and endsRedo, state/undo-wire.ts standsOn, and its redesign the same night (rightsUnborne, restsOnMade, unborneNow). */
import { describe, expect, it } from 'vitest'
import { ACCT, PID, signInAs, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { globalRedo, globalUndo, undoState } from '../undo'
import { accountById, addAccount, linkablePeople, saveAccess, updateAccount } from '../state/accounts'
import { addUnit, grantOfOn, units } from '../state/units'
import { addRosterPerson } from '../state/roster-add'
import { notify } from '../state/store'
import { updatePersonField } from '../state/quals-write'
import { commitNewInput } from '../ui/inputedit'

withThird()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const saber = () => { signInAs('saber'); rawEnter('u142') }
const file = (person: string, remarks: string) => expect(commitNewInput({ person, type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks, sans: null, docIds: [] } as any)).toBeTruthy()
const has = (r: string) => INPUTS.some((x: any) => x.remarks === r)
const add = () => { const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true); return String(r.id) }
const FIRST = 'Undo your changes on 149 first.'

describe('the last admin of 151, handed over from two picks', () => {
  const start = () => { saber(); const u = add(); give(ACCT.hunter, u, 'plan'); rawEnter('u149'); give(ACCT.kestrel, u, 'none'); rawEnter('u142'); return u }
  it('Undo on 142 says where to go', () => { start(); expect([undo(), undo()].join(' | ')).toBe([FIRST, FIRST].join(' | ')) })
  it('and by way of 149 it goes', () => { start(); undo(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([undo(), undo()].join(' | ')).toBe('goes | goes') })
  it('Redo on 149 first says where to go', () => {
    const u = start(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect(undo()).toBe('goes'); expect(right(ACCT.hunter, u)).toBeNull(); rawEnter('u149')
    expect([redo(), redo()].join(' | ')).toBe('Redo your changes on 142 first. | Redo your changes on 142 first.')
  })
})

describe('a name let go on 142 and taken on 149', () => {
  it('a sign-in name', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    expect([undo(), undo()].join(' | ')).toBe([FIRST, FIRST].join(' | '))
  })
  it('a callsign', () => {
    saber(); const was = String((PEOPLE as any)[PID.ranger].cs); ok(updatePersonField(PID.ranger, { callsign: 'Quokka' } as any))
    rawEnter('u149'); ok(updatePersonField(PID.osprey, { callsign: was } as any)); rawEnter('u142')
    expect([undo(), undo()].join(' | ')).toBe([FIRST, FIRST].join(' | '))
  })
  it('by way of 149 both go, and the older step behind', () => {
    saber(); file(PID.ranger, 'Old'); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    undo(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([undo(), undo(), has('Old')]).toEqual(['goes', 'goes', false])
  })
})

describe('undone, then the same made again: no Redo left that can never go', () => {
  it('151 added, View of it given on 142, both undone, 151 added again: Redo', () => {
    saber(); const u = add(); give(ACCT.ranger, u, 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    add(); const s = undoState(); expect([s.canRedo ? `lit: ${s.redoLabel}` : s.redoWhy, s.canRedo ? redo() : '', s.canRedo ? redo() : ''].join(' | ')).toBe('Nothing to redo. |  | ')
  })
  it('…and an older undone step behind it is still redone', () => {
    saber(); const u = add(); give(ACCT.ranger, u, 'view'); file(PID.ranger, 'Late'); expect([undo(), undo(), undo()]).toEqual(['goes', 'goes', 'goes'])
    add(); expect([redo(), redo(), redo(), has('Late')].join(' | ')).toBe('goes | Nothing to redo. | Nothing to redo. | true')
  })
  it('a sign-in given, undone, given again: Redo', () => {
    saber(); const v = linkablePeople()[0]!; ok(addAccount('newman', v, 'main')); expect(undo()).toBe('goes'); ok(addAccount('newman', v, 'main'))
    const s = undoState(); expect([s.canRedo ? `lit: ${s.redoLabel}` : s.redoWhy, s.canRedo ? redo() : '', s.canRedo ? redo() : ''].join(' | ')).toBe('Nothing to redo. |  | ')
  })
  it('a sign-in given and undone on 142; its name given to another man on 149: no Redo is left', () => {
    saber(); const v = linkablePeople()[0]!; ok(addAccount('newman', v, 'main')); expect(undo()).toBe('goes')
    rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'newman' })); rawEnter('u142'); expect(redo()).toBe('Nothing to redo.')
  })
  it('151 added and undone, then 152 added in its colour slot: the older Redo behind it still goes', () => {
    saber(); file(PID.ranger, 'Old'); add(); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    const r: any = addUnit('152', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true)
    expect([redo(), redo(), has('Old'), units().some(u => u.num === '151')]).toEqual(['goes', 'Nothing to redo.', true, false])
  })
})

describe('a right taken off or lowered on 149, then the man’s sign-in changed on 142, which the right rests on', () => {
  const FIRST142 = 'Undo your changes on 142 first.'
  it.each([
    ['Hunter’s Plan taken off, then he is made a member', ACCT.hunter, 'none', () => updateAccount(ACCT.hunter, { role: 'main' }), 'admin'],
    ['Hunter’s Plan lowered to View, then he is made a member', ACCT.hunter, 'view', () => updateAccount(ACCT.hunter, { role: 'main' }), 'admin'],
    ['Ranger’s View taken off, then he is made a master admin', ACCT.ranger, 'none', () => saveAccess(ACCT.ranger, { role: 'admin', master: true }), 'view'],
  ] as const)('%s', (_n, man, to, change, was) => {
    saber(); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); give(man, 'u149', to); rawEnter('u142'); expect(change()).toBeNull(); rawEnter('u149')
    expect([undo(), undo()]).toEqual([FIRST142, FIRST142])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149')
    expect([undo(), right(man, 'u149'), undo(), right(ACCT.osprey, 'u142')]).toEqual(['goes', was, 'goes', null])
  })
})

describe('…read exactly: what his sign-in can still bear stands in nobody’s way', () => {
  const admin = (a: string) => ok(updateAccount(a, { role: 'admin' }))
  it('View of 149 taken off on 149, the man made an admin on 142: the View comes back at once, as an admin may hold it', () => {
    saber(); rawEnter('u149'); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142'); admin(ACCT.ranger); rawEnter('u149')
    expect([undo(), right(ACCT.ranger, 'u149'), accountById(ACCT.ranger)!.role]).toEqual(['goes', 'view', 'admin'])
  })
  it('a master mark taken off on 142, Plan of 149 given on 149: Undo on 142 waits, since a master admin holds no Plan', () => {
    saber(); ok(saveAccess(ACCT.hunter, { role: 'admin', master: true })); ok(saveAccess(ACCT.hunter, { role: 'admin', master: false }))
    rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u142'); expect([undo(), undo()]).toEqual([FIRST, FIRST])
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([undo(), accountById(ACCT.hunter)!.master]).toEqual(['goes', true])
  })
  it('one of his steps on 149 is itself stuck (a callsign since taken): Undo on 142 still says where to go', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    const was = String((PEOPLE as any)[PID.kestrel].cs); ok(updatePersonField(PID.kestrel, { callsign: 'Kite' } as any))
    expect(addRosterPerson({ cs: was, ini: '', seat: 'FCP', cat: 'C' } as any, '2026-07-10')).toBeNull(); notify()
    rawEnter('u142'); expect([undo(), undo()]).toEqual([FIRST, FIRST])
  })
})

describe('a new step ends only the Redo that is of the same thing', () => {
  const role = (a: string) => accountById(a)!.role
  it.each([['on one squadron', 'u142'], ['from two picks', 'u149']] as const)('%s: View given and undone, the man made an admin: its Redo goes', (_n, on) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); give(ACCT.ranger, 'u149', 'view'); expect(undo()).toBe('goes')
    rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); rawEnter(on)
    expect([redo(), right(ACCT.ranger, 'u149')]).toEqual(['goes', 'view'])
  })
  it('made an admin, then given View; both undone; his sign-in name changed: the View’s Redo goes', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); ok(saveAccess(ACCT.ranger, { name: 'ranger7' }))
    expect([redo(), right(ACCT.ranger, 'u149'), role(ACCT.ranger)]).toEqual(['goes', 'view', 'main'])
  })
  it.each([['on one squadron', 'u142'], ['from two picks', 'u149']] as const)('%s: View taken off, then made an admin; both undone; the View taken off again: the admin’s Redo goes', (_n, on) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' }))
    expect(undo()).toBe('goes'); rawEnter(on); expect(undo()).toBe('goes'); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142')
    expect([redo(), role(ACCT.ranger)]).toEqual(['goes', 'admin'])
  })
  it('Plan given and undone, then the man made a member: its Redo is said once and passed over, never lit for good', () => {
    saber(); give(ACCT.hunter, 'u149', 'none'); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); give(ACCT.hunter, 'u149', 'plan'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); ok(updateAccount(ACCT.hunter, { role: 'main' })); rawEnter('u149')
    expect([redo(), redo()]).toEqual(['goes', expect.stringMatching(/^Something else changed this/)])
    expect([undoState().canRedo, right(ACCT.osprey, 'u142'), right(ACCT.hunter, 'u149')]).toEqual([false, 'view', null])
  })
})
