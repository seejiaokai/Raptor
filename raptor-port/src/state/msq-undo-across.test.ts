// @vitest-environment jsdom
/* WHAT HE DID ON ONE SQUADRON STANDS ON WHAT HE DID ON ANOTHER (his D2593, D4249): one admin, his own presses, two picks. Every refusal says where to
   go, following it always gets there, and no Redo that can never go is left in front of the others. From the blind reads of 25 Dec 26 (chat 596);
   undo/timeline.ts elsewhereFirst and endsRedo, state/undo-wire.ts standsOn, and its redesign the same night (unborne, restsOnMade). */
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
  it('a sign-in given and undone on 142; its name given to another man on 149: no Redo is left', () => {
    saber(); const v = linkablePeople()[0]!; ok(addAccount('newman', v, 'main')); expect(undo()).toBe('goes')
    rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'newman' })); rawEnter('u142'); expect(redo()).toBe('Nothing to redo.')
  })
  it('151 added and undone, then 152 added in its colour slot: the older Redo behind it has ended too', () => {
    saber(); file(PID.ranger, 'Old'); add(); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    const r: any = addUnit('152', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true)
    expect([redo(), redo(), has('Old'), units().some(u => u.num === '151')]).toEqual(['Nothing to redo.', 'Nothing to redo.', false, false])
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

describe('a new step of his ends his Redo on that squadron, whatever it is of (his D4590)', () => {
  const NONE = 'Nothing to redo.'
  const role = (a: string) => accountById(a)!.role
  it.each([['on one squadron', 'u142', [NONE, null]], ['from two picks', 'u149', ['goes', 'view']]] as const)('%s: View given and undone, the man made an admin: its Redo', (_n, on, left) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); give(ACCT.ranger, 'u149', 'view'); expect(undo()).toBe('goes')
    rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); rawEnter(on)
    expect([redo(), right(ACCT.ranger, 'u149')]).toEqual(left)
  })
  it('made an admin, then given View; both undone; his sign-in name changed: both Redos have ended', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); ok(updateAccount(ACCT.ranger, { role: 'admin' })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); ok(saveAccess(ACCT.ranger, { name: 'ranger7' }))
    expect([redo(), right(ACCT.ranger, 'u149'), role(ACCT.ranger)]).toEqual([NONE, null, 'main'])
  })
  it.each([['on one squadron', 'u142', [NONE, 'main']], ['from two picks', 'u149', ['goes', 'admin']]] as const)('%s: View taken off, then made an admin; both undone; the View taken off again: the admin’s Redo', (_n, on, left) => {
    saber(); rawEnter(on); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142'); ok(updateAccount(ACCT.ranger, { role: 'admin' }))
    expect(undo()).toBe('goes'); rawEnter(on); expect(undo()).toBe('goes'); give(ACCT.ranger, 'u149', 'none'); rawEnter('u142')
    expect([redo(), role(ACCT.ranger)]).toEqual(left)
  })
  const planThenMember = (on: string, first = 'goes') => {
    saber(); give(ACCT.hunter, 'u149', 'none'); rawEnter(on); give(ACCT.osprey, 'u142', 'view'); give(ACCT.hunter, 'u149', 'plan'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); ok(updateAccount(ACCT.hunter, { role: 'main' })); rawEnter(on); expect(redo()).toBe(first)
  }
  it('on one squadron: Plan given and undone, then the man made a member: its Redo has ended, and the one behind it, never lit for good', () => {
    planThenMember('u142', NONE); expect(redo()).toBe(NONE)
    expect([undoState().canRedo, right(ACCT.osprey, 'u142'), right(ACCT.hunter, 'u149')]).toEqual([false, null, null])
  })
  it('newer work of his on 142 in the way of a Redo on 149: said once, the older Redo behind it goes, and it comes back once that is undone', () => {
    saber(); rawEnter('u149'); give(ACCT.hunter, 'u149', 'none'); expect(undo()).toBe('goes'); give(ACCT.osprey, 'u142', 'view')
    ok(updateAccount(ACCT.hunter, { role: 'main' })); file(PID.osprey, 'Older'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); give(ACCT.hunter, third.u150, 'plan'); rawEnter('u149')
    expect([redo(), redo(), has('Older')]).toEqual([expect.stringMatching(/^Undo your changes on 142 first\. Press Redo again for: /), 'goes', true])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149'); expect([redo(), accountById(ACCT.hunter)!.role]).toEqual(['goes', 'main'])
  })
  it('from two picks: it says where to go, and there it goes', () => {
    planThenMember('u149'); expect([redo(), redo()]).toEqual(['Undo your changes on 142 first.', 'Undo your changes on 142 first.'])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149'); expect([redo(), right(ACCT.hunter, 'u149')]).toEqual(['goes', 'admin'])
  })
})

describe('an Undo he pressed on one squadron stands in the way of one on the other: the words lead on, never round in a circle', () => {
  it('a sign-in name taken and let go on 142, then on 149: nothing is refused that is free now', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'zulu' })); ok(saveAccess(ACCT.ranger, { name: 'us' })); rawEnter('u149')
    ok(saveAccess(ACCT.osprey, { name: 'zulu' })); ok(saveAccess(ACCT.osprey, { name: 'us9' })); rawEnter('u142')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); rawEnter('u149'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  })
  it('a callsign the same, one Undo pressed on 142: 149 sends him back there, and then goes', () => {
    saber(); const r = String((PEOPLE as any)[PID.ranger].cs), o = String((PEOPLE as any)[PID.osprey].cs)
    ok(updatePersonField(PID.ranger, { callsign: 'Quokka' } as any)); ok(updatePersonField(PID.ranger, { callsign: r } as any)); rawEnter('u149')
    ok(updatePersonField(PID.osprey, { callsign: 'Quokka' } as any)); ok(updatePersonField(PID.osprey, { callsign: o } as any)); rawEnter('u142')
    expect(undo()).toBe('goes'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['Undo your changes on 142 first.', 'Undo your changes on 142 first.'])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  })
  it('the other admin of 151 undone on 142: the last admin’s step on 149 asks for that Redo, and all of it then goes', () => {
    saber(); const u = add(); give(ACCT.hunter, u, 'plan'); rawEnter('u149'); give(ACCT.kestrel, u, 'none'); give(ACCT.kestrel, u, 'plan'); rawEnter('u142')
    expect([undo(), undo()]).toEqual(['goes', FIRST]); rawEnter('u149'); expect([undo(), undo()]).toEqual(['Redo your changes on 142 first.', 'Redo your changes on 142 first.'])
    rawEnter('u142'); expect(redo()).toBe('goes'); rawEnter('u149'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
    rawEnter('u142'); expect([undo(), undo(), units().some(x => x.num === '151')]).toEqual(['goes', 'goes', false])
  })
  it('a step made on 151, whose adding is undone too: the Redo behind it on 149 sends him to 142, where 151 was added', () => {
    saber(); const u = add(); rawEnter(u); ok(updateAccount(ACCT.ranger, { name: 'one' })); rawEnter('u149'); ok(updateAccount(ACCT.ranger, { name: 'two' }))
    expect(undo()).toBe('goes'); rawEnter(u); expect(undo()).toBe('goes'); rawEnter('u142'); expect(undo()).toBe('goes')
    rawEnter('u149'); expect([redo(), redo()]).toEqual(['Redo your changes on 142 first.', 'Redo your changes on 142 first.'])
    rawEnter('u142'); expect(redo()).toBe('goes'); rawEnter('u149'); expect(redo()).toBe('Redo your changes on 151 first.')
    rawEnter(u); expect(redo()).toBe('goes'); rawEnter('u149'); expect([redo(), accountById(ACCT.ranger)!.name]).toEqual(['goes', 'two'])
  })
  it('a role given on 149 and undone before he gave a View on 142: it has no part in that View’s Redo', () => {
    saber(); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })); expect(undo()).toBe('goes')
    rawEnter('u142'); give(ACCT.osprey, 'u142', 'view'); expect(undo()).toBe('goes'); expect([redo(), right(ACCT.osprey, 'u142')]).toEqual(['goes', 'view'])
  })
})
