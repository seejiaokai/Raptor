// @vitest-environment jsdom
/* WHO MAY DO WHAT, CHANGED ON ONE SQUADRON AND THEN ON ANOTHER (his D2593; D4590, 26 Dec 26): one admin, his own presses, two picks. The later change ends the
   earlier squadron's for good, Undo and Redo, each said once; the later squadron's own all go, and no Redo that can never go is left in front of the others. The
   presses are those of the blind reads of 25 Dec 26 (chat 596), which until D4590 were sent from squadron to squadron (undo/timeline.ts newChange). */
import { describe, expect, it } from 'vitest'
import { ACCT, PID, signInAs, third, withThird } from '../test-support/msq-world'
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
import { seen } from '../test-support/undo-access-kit'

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

describe('the last admin of 151, handed over from two picks', () => {
  const start = () => { saber(); const u = add(); give(ACCT.hunter, u, 'plan'); rawEnter('u149'); give(ACCT.kestrel, u, 'none'); rawEnter('u142'); return u }
  it('Undo on 142: both of 142’s have ended, each says so, and 151 stays with Hunter its admin', () => { const u = start(); expect([seen(undo()), seen(undo()), undoState().canUndo, right(ACCT.hunter, u)]).toEqual(['ENDED', 'ENDED', false, 'admin']) })
  it('…for good: 149’s own undone, 142’s do not come back', () => { start(); undo(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), seen(undo()), units().some(u => u.num === '151')]).toEqual(['ENDED', 'ENDED', true]) })
  it('Redo on 149 waits for nothing on 142', () => {
    const u = start(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), right(ACCT.hunter, u)]).toEqual(['ENDED', 'admin']); rawEnter('u149')
    expect([redo(), right(ACCT.kestrel, u), redo()]).toEqual(['goes', null, 'Nothing to redo.'])
  })
})

describe('a name let go on 142 and taken on 149', () => {
  it('a sign-in name', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    expect([seen(undo()), seen(undo()), accountById(ACCT.ranger)!.name, accountById(ACCT.osprey)!.name]).toEqual(['ENDED', 'ENDED', 'ranger', 'us'])
  })
  it('a callsign', () => {
    saber(); const was = String((PEOPLE as any)[PID.ranger].cs); ok(updatePersonField(PID.ranger, { callsign: 'Quokka' } as any))
    rawEnter('u149'); ok(updatePersonField(PID.osprey, { callsign: was } as any)); rawEnter('u142')
    expect([seen(undo()), seen(undo()), (PEOPLE as any)[PID.ranger].cs]).toEqual(['ENDED', 'ENDED', 'Quokka'])
  })
  it('the older step behind it, an input, is reached; the name stays ended when 149’s is undone', () => {
    saber(); file(PID.ranger, 'Old'); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' })); rawEnter('u142')
    expect(seen(undo())).toBe('ENDED THEN'); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([undo(), seen(undo()), has('Old'), accountById(ACCT.ranger)!.name]).toEqual(['goes', 'ENDED', false, 'ranger'])
  })
})

describe('undone, then the same made again: no Redo is left (his D4590)', () => {
  it('151 added, View of it given on 142, both undone, 151 added again: Redo', () => {
    saber(); const u = add(); give(ACCT.ranger, u, 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    add(); const s = undoState(); expect([s.canRedo ? `lit: ${s.redoLabel}` : s.redoWhy, s.canRedo ? redo() : '', s.canRedo ? redo() : ''].join(' | ')).toBe('Nothing to redo. |  | ')
  })
  it('…nor of an older undone step behind it', () => {
    saber(); const u = add(); give(ACCT.ranger, u, 'view'); file(PID.ranger, 'Late'); expect([undo(), undo(), undo()]).toEqual(['goes', 'goes', 'goes'])
    add(); expect([redo(), redo(), redo(), has('Late')].join(' | ')).toBe('Nothing to redo. | Nothing to redo. | Nothing to redo. | false')
  })
  it('a sign-in given, undone, given again: Redo', () => {
    saber(); const v = linkablePeople()[0]!; ok(addAccount('newman', v, 'main')); expect(undo()).toBe('goes'); ok(addAccount('newman', v, 'main'))
    const s = undoState(); expect([s.canRedo ? `lit: ${s.redoLabel}` : s.redoWhy, s.canRedo ? redo() : '', s.canRedo ? redo() : ''].join(' | ')).toBe('Nothing to redo. |  | ')
  })
  it('a sign-in given and undone on 142; its name given to another man on 149: its Redo has ended, and says so', () => {
    saber(); const v = linkablePeople()[0]!; ok(addAccount('newman', v, 'main')); expect(undo()).toBe('goes')
    rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'newman' })); rawEnter('u142'); expect([undoState().canRedo, seen(redo()), seen(redo())]).toEqual([false, 'ENDED', 'ENDED'])
  })
  it('151 added and undone, then 152 added in its colour slot: the older Redo behind it has ended too', () => {
    saber(); file(PID.ranger, 'Old'); add(); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    const r: any = addUnit('152', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true)
    expect([redo(), redo(), has('Old'), units().some(u => u.num === '151')]).toEqual(['Nothing to redo.', 'Nothing to redo.', false, false])
  })
})

describe('a right taken off or lowered on 149, then the man’s sign-in changed on 142, which the right rests on: 149’s have ended, and nothing half done comes back', () => {
  it.each([
    ['Hunter’s Plan taken off, then he is made a member', ACCT.hunter, 'none', () => updateAccount(ACCT.hunter, { role: 'main' }), null],
    ['Hunter’s Plan lowered to View, then he is made a member', ACCT.hunter, 'view', () => updateAccount(ACCT.hunter, { role: 'main' }), 'view'],
    ['Ranger’s View taken off, then he is made a master admin', ACCT.ranger, 'none', () => saveAccess(ACCT.ranger, { role: 'admin', master: true }), null],
  ] as const)('%s', (_n, man, to, change, stays) => {
    saber(); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); give(man, 'u149', to); rawEnter('u142'); expect(change()).toBeNull(); rawEnter('u149')
    expect([seen(undo()), seen(undo())]).toEqual(['ENDED', 'ENDED'])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149')
    expect([seen(undo()), right(man, 'u149'), seen(undo()), right(ACCT.osprey, 'u142')]).toEqual(['ENDED', stays, 'ENDED', 'view'])
  })
})

describe('…whatever his sign-in could still bear: made on another squadron, the later change ends it all the same', () => {
  const admin = (a: string) => ok(updateAccount(a, { role: 'admin' }))
  it('View of 149 taken off on 149, the man made an admin on 142: the View stays off, though an admin may hold it', () => {
    saber(); rawEnter('u149'); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142'); admin(ACCT.ranger); rawEnter('u149')
    expect([seen(undo()), right(ACCT.ranger, 'u149'), accountById(ACCT.ranger)!.role]).toEqual(['ENDED', null, 'admin'])
  })
  it('a master mark taken off on 142, Plan of 149 given on 149: the mark is not put back, since a master admin holds no Plan', () => {
    saber(); ok(saveAccess(ACCT.hunter, { role: 'admin', master: true })); ok(saveAccess(ACCT.hunter, { role: 'admin', master: false }))
    rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u142'); expect([seen(undo()), seen(undo())]).toEqual(['ENDED', 'ENDED'])
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), !!accountById(ACCT.hunter)!.master]).toEqual(['ENDED', false])
  })
  it('one of his steps on 149 is itself stuck (a callsign since taken): Undo on 142 says the same', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    const was = String((PEOPLE as any)[PID.kestrel].cs); ok(updatePersonField(PID.kestrel, { callsign: 'Kite' } as any))
    expect(addRosterPerson({ cs: was, ini: '', seat: 'FCP', cat: 'C' } as any, '2026-07-10')).toBeNull(); notify()
    rawEnter('u142'); expect([seen(undo()), seen(undo()), accountById(ACCT.ranger)!.name]).toEqual(['ENDED', 'ENDED', 'ranger'])
  })
})

describe('a new step of his ends his Redo on that squadron, whatever it is of (his D4590)', () => {
  const NONE = 'Nothing to redo.'
  const role = (a: string) => accountById(a)!.role
  it.each([['on one squadron', 'u142', [NONE, null]], ['from two picks', 'u149', ['ENDED', null]]] as const)('%s: View given and undone, the man made an admin: its Redo', (_n, on, left) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); give(ACCT.ranger, 'u149', 'view'); expect(undo()).toBe('goes')
    rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); rawEnter(on)
    expect([seen(redo()), right(ACCT.ranger, 'u149')]).toEqual(left)
  })
  it('made an admin, then given View; both undone; his sign-in name changed: both Redos have ended', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); ok(saveAccess(ACCT.ranger, { name: 'ranger7' }))
    expect([redo(), right(ACCT.ranger, 'u149'), role(ACCT.ranger)]).toEqual([NONE, null, 'main'])
  })
  it.each([['on one squadron, both undone', 'u142', 'goes', [NONE, 'main']], ['from two picks, the View’s own ended', 'u149', 'ENDED', ['goes', 'admin']]] as const)('%s: View taken off, then made an admin; the View taken off again: the admin’s Redo', (_n, on, first, left) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' }))
    expect(undo()).toBe('goes'); rawEnter(on); expect(seen(undo())).toBe(first); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142')   // (off already, from two picks: saves nothing, ends nothing)
    expect([redo(), role(ACCT.ranger)]).toEqual(left)
  })
  const planThenMember = (on: string, first = 'goes') => {
    saber(); give(ACCT.hunter, 'u149', 'none'); rawEnter(on); give(ACCT.osprey, 'u142', 'view'); give(ACCT.hunter, 'u149', 'plan'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); ok(updateAccount(ACCT.hunter, { role: 'main' })); rawEnter(on); expect(seen(redo())).toBe(first)
  }
  it('on one squadron: Plan given and undone, then the man made a member: its Redo has ended, and the one behind it, never lit for good', () => {
    planThenMember('u142', NONE); expect(redo()).toBe(NONE)
    expect([undoState().canRedo, right(ACCT.osprey, 'u142'), right(ACCT.hunter, 'u149')]).toEqual([false, null, null])
  })
  it('newer work of his on 142 has ended a Redo on 149: said once, the older Redo behind it goes, and it stays ended once that is undone', () => {
    saber(); rawEnter('u149'); give(ACCT.hunter, 'u149', 'none'); expect(undo()).toBe('goes'); give(ACCT.osprey, 'u142', 'view')
    ok(updateAccount(ACCT.hunter, { role: 'main' })); file(PID.osprey, 'Older'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); give(ACCT.hunter, third.u150, 'plan'); rawEnter('u149')
    expect([seen(redo()), redo(), has('Older')]).toEqual(['ENDED THEN', 'goes', true])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149'); expect([seen(redo()), accountById(ACCT.hunter)!.role]).toEqual(['ENDED', 'admin'])
  })
  it('from two picks: both have ended, each says so, and neither comes back once 142’s is undone', () => {
    planThenMember('u149', 'ENDED'); expect([seen(redo()), seen(redo())]).toEqual(['ENDED', 'ENDED'])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149'); expect([seen(redo()), right(ACCT.hunter, 'u149')]).toEqual(['ENDED', null])
  })
})

describe('changes on one squadron, then on the other: the last squadron’s go, the first’s have ended, and no words lead round in a circle', () => {
  it('a sign-in name taken and let go on 142, then on 149: nothing is refused that is free now', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'zulu' })); ok(saveAccess(ACCT.ranger, { name: 'us' })); rawEnter('u149')
    ok(saveAccess(ACCT.osprey, { name: 'zulu' })); ok(saveAccess(ACCT.osprey, { name: 'us9' })); rawEnter('u142')
    expect([seen(undo()), seen(undo())]).toEqual(['ENDED', 'ENDED']); rawEnter('u149'); expect([undo(), undo(), accountById(ACCT.osprey)!.name]).toEqual(['goes', 'goes', 'us9'])
  })
  it('a callsign the same, one Undo pressed on 142: 149 waits for nothing there', () => {
    saber(); const r = String((PEOPLE as any)[PID.ranger].cs), o = String((PEOPLE as any)[PID.osprey].cs)
    ok(updatePersonField(PID.ranger, { callsign: 'Quokka' } as any)); ok(updatePersonField(PID.ranger, { callsign: r } as any)); rawEnter('u149')
    ok(updatePersonField(PID.osprey, { callsign: 'Quokka' } as any)); ok(updatePersonField(PID.osprey, { callsign: o } as any)); rawEnter('u142')
    expect(seen(undo())).toBe('ENDED'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); expect(seen(undo())).toBe('ENDED'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['Nothing to undo.', 'Nothing to undo.'])
  })
  it('the other admin of 151 given on 142 stays, ended: the last admin’s steps on 149 both go, and 151 is never left without one', () => {
    saber(); const u = add(); give(ACCT.hunter, u, 'plan'); rawEnter('u149'); give(ACCT.kestrel, u, 'none'); give(ACCT.kestrel, u, 'plan'); rawEnter('u142')
    expect([seen(undo()), seen(undo())]).toEqual(['ENDED', 'ENDED']); rawEnter('u149'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); expect(redo()).toBe('Pick 149 to redo what you undid there.'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['Nothing to undo.', 'Nothing to undo.'])
    rawEnter('u142'); expect([seen(undo()), seen(undo()), units().some(x => x.num === '151'), right(ACCT.hunter, u)]).toEqual(['ENDED', 'ENDED', true, 'admin'])
  })
  it('151 added on 142, a step made on it, one on 149: only 149’s can still be taken, and its Redo sends him nowhere', () => {
    saber(); const u = add(); rawEnter(u); ok(updateAccount(ACCT.ranger, { name: 'one' })); rawEnter('u149'); ok(updateAccount(ACCT.ranger, { name: 'two' }))
    expect(undo()).toBe('goes'); rawEnter(u); expect(seen(undo())).toBe('ENDED'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); expect([redo(), redo()]).toEqual(['goes', 'Nothing to redo.'])
    rawEnter('u142'); expect(redo()).toBe('Nothing to redo.'); rawEnter('u149'); expect(redo()).toBe('Nothing to redo.')
    rawEnter(u); expect(redo()).toBe('Nothing to redo.'); rawEnter('u149'); expect([redo(), accountById(ACCT.ranger)!.name, units().some(x => x.num === '151')]).toEqual(['Nothing to redo.', 'two', true])
  })
  it('a role given on 149 and undone before he gave a View on 142: it has no part in that View’s Redo', () => {
    saber(); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })); expect(undo()).toBe('goes')
    rawEnter('u142'); give(ACCT.osprey, 'u142', 'view'); expect(undo()).toBe('goes'); expect([redo(), right(ACCT.osprey, 'u142')]).toEqual(['goes', 'view'])
  })
})
