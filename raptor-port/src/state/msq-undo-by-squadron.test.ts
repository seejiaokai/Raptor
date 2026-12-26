// @vitest-environment jsdom
/* UNDO AND REDO REACH ONLY THE SQUADRON ON SCREEN (his D2593, 24 Nov 26; D4248, D4249, 19 Dec 26), for a step whose records name no
   squadron too: an input, a man's sign-in, a right, a squadron added. Each used to be taken back from whichever squadron was picked, out of
   his sight, its file with it. The plan: docs/superpowers/plans/2026-12-25-undo-by-squadron-plan.md.
   The world: test-support/msq-world.ts, three squadrons; Saber the master admin, Hunter 142's admin with Plan of 149, Ranger 142's member. */
import { afterEach, describe, expect, it } from 'vitest'
import { ACCT, PID, on, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter, rawRole } from '../test-support/raw-entry'
import { INPUTS, leadOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { globalRedo, globalUndo, undoState } from '../undo'
import { commitNewInput, commitInputEdit, draftOf, removeInput } from '../ui/inputedit'
import { accountById, accountByName, addAccount, saveAccess, sessionFor, signIn, updateAccount } from './accounts'
import { addRosterPerson } from './roster-add'
import { archivePerson } from '../leavewar/sync'
import { addUnit, grantOfOn, moveUnit, setGrant, setPlace, unitById, units } from './units'
import { setMe, SESSION, setSession } from './auth'
import { notify, writeInputsBatch } from './store'
import { CURPAGE, setPage } from './view'
import { setTrackerUndo } from '../tracker/undo-bridge.js'
import { seen } from '../test-support/undo-access-kit'

withThird()

const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const why = () => { const s = undoState(); return [s.canUndo ? 'lit' : s.undoWhy, s.canRedo ? 'lit' : s.redoWhy] }
const trip = () => INPUTS.find((x: any) => x.remarks === 'Trip' || x.remarks === 'Trip north') as any
const file = (person: string = PID.ranger, more: object = {}) => commitNewInput({ person, type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks: 'Trip', sans: null, docIds: [], ...more } as any)
const right = (acct: string, unit: string) => grantOfOn(accountById(acct) as any, unit)?.level ?? null
const give = (acct: string, unit: string, line: 'none' | 'view' | 'plan') => expect(saveAccess(acct, { grants: { [unit]: line } })).toBeNull()
const saber = () => { signInAs('saber'); rawEnter('u142'); expect([undoState().canUndo, undoState().canRedo]).toEqual([false, false]) }
/* a 142 man with no sign-in yet */
const viper = (): string => {
  expect(addRosterPerson({ cs: 'Viper', ini: '', seat: 'FCP', cat: 'C' } as any, '2026-07-10')).toBeNull(); notify()
  return Object.keys(PEOPLE).find(k => (PEOPLE as any)[k].cs === 'Viper' && !(PEOPLE as any)[k].deleted)!
}

describe('an input made on 142 waits on 142', () => {
  it.each(['saber', 'hunter'] as const)('%s adds one: with 149 on screen nothing is taken and the arrow says where; back on 142 it goes, and its Redo waits there too', who => {
    signInAs(who); rawEnter('u142'); file(); expect(trip()).toBeTruthy()
    rawEnter('u149')
    expect([undo(), !!trip(), why()]).toEqual(['Pick 142 to undo your last change there.', true, ['Pick 142 to undo your last change there.', 'Nothing to redo.']])
    rawEnter('u142'); expect([why()[0], undo(), !!trip()]).toEqual(['lit', 'goes', false])
    rawEnter('u149'); expect([redo(), !!trip(), why()]).toEqual(['Pick 142 to redo what you undid there.', false, ['Nothing to undo.', 'Pick 142 to redo what you undid there.']])
    rawEnter('u142'); expect([redo(), !!trip()]).toEqual(['goes', true])
  })
  it('one that stood already, changed on 142: not offered with 149 on screen, and not taken back there', () => {
    saber(); const his = INPUTS.find((x: any) => String(leadOf(x)) === PID.ranger && (!Array.isArray(x.people) || x.people.length === 1)) as any
    expect(his, 'Ranger (142\'s member) has an input of his own in the demo').toBeTruthy()
    const before = his.remarks, now = () => (INPUTS.find((x: any) => x.iid === his.iid) as any).remarks
    expect(writeInputsBatch(() => { his.remarks = 'changed on 142' })).toBeTruthy()
    rawEnter('u149'); expect([undoState().canUndo, undo(), now()]).toEqual([false, 'Pick 142 to undo your last change there.', 'changed on 142'])
    rawEnter('u142'); expect([undo(), now()]).toEqual(['goes', before])
  })
  it('changed, then deleted: each waits, and comes back newest first', () => {
    saber(); file()
    const d = draftOf(trip()); expect(commitInputEdit(trip(), { ...d, remarks: 'Trip north' } as any)).toBeTruthy()
    expect(trip().remarks).toBe('Trip north')
    removeInput(trip()); expect(trip()).toBeUndefined()
    rawEnter('u149'); expect([undo(), trip()]).toEqual(['Pick 142 to undo your last change there.', undefined])
    rawEnter('u142'); expect([undo(), trip()?.remarks]).toEqual(['goes', 'Trip north']); expect([undo(), trip()?.remarks]).toEqual(['goes', 'Trip'])
  })
  it('his 149 change does not stand in front of the 142 one, and is taken on 149', () => {
    saber(); file(); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); rawEnter('u142')
    expect([undo(), !!trip(), right(ACCT.osprey, 'u142')]).toEqual(['goes', false, 'view'])
    expect(why()).toEqual(['Pick 149 to undo your last change there.', 'lit'])
    rawEnter('u149'); expect([undo(), right(ACCT.osprey, 'u142')]).toEqual(['goes', null])
  })
})

describe('what the grey arrow says (D4248)', () => {
  it('of three squadrons, the last one he changed; taken there, the one before it (inputs: neither ends the other)', () => {
    saber(); file(); rawEnter('u149'); file(PID.osprey); rawEnter(third.u150)
    expect(why()[0]).toBe('Pick 149 to undo your last change there.')
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter(third.u150)
    expect(why()).toEqual(['Pick 142 to undo your last change there.', 'Pick 149 to redo what you undid there.'])
  })
  it('of changes to who may do what, only the last squadron’s: 142’s has ended and is never pointed to (D4590)', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); rawEnter(third.u150)
    expect(why()[0]).toBe('Pick 149 to undo your last change there.')
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter(third.u150)
    expect(why()).toEqual(['Nothing to undo.', 'Pick 149 to redo what you undid there.'])
  })
  it('in the member view a 149 step cannot be taken there: "Nothing to undo."; back in the admin view it is named', () => {
    saber(); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); rawEnter('u142'); rawRole('main')
    expect(why()[0]).toBe('Nothing to undo.')
    rawRole('admin'); expect(why()[0]).toBe('Pick 149 to undo your last change there.')
  })
  it('a step here that is not undone in this app says so first (D350), whatever waits elsewhere', () => {
    saber(); const v = viper(); rawEnter('u149'); give(ACCT.osprey, 'u142', 'view'); rawEnter('u142')
    archivePerson(v); expect((PEOPLE as any)[v].archived, 'the premise: archived').toBeTruthy()
    expect(why()[0]).toMatch(/^Adding, archiving or restoring a person/)
  })
})

describe('who may do what, changed on 142 and then on 149: 142’s has ended for good, Undo and Redo, and says so (D4590)', () => {
  it('the same right, taken on 142 and given again on 149', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); give(ACCT.ranger, 'u149', 'view'); rawEnter('u142')
    expect([seen(undo()), seen(undo()), right(ACCT.ranger, 'u149')]).toEqual(['ENDED', 'ENDED', 'view'])
    rawEnter('u149'); expect([undo(), right(ACCT.ranger, 'u149')]).toEqual(['goes', null]); rawEnter('u142'); expect([seen(undo()), right(ACCT.ranger, 'u149')]).toEqual(['ENDED', null])
    rawEnter('u149'); expect(redo()).toBe('goes')
    rawEnter('u142'); expect(redo()).toBe('Nothing to redo.'); rawEnter('u149'); expect([redo(), right(ACCT.ranger, 'u149')]).toEqual(['Nothing to redo.', 'view'])
  })
  it('the same right, raised on 142 and lowered on 149: one row, the same words', () => {
    saber(); give(ACCT.hunter, 'u149', 'view'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u142')
    expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), right(ACCT.hunter, 'u149')]).toEqual(['ENDED', 'view'])
  })
  it('149’s place, changed on 142 and again on 149', () => {
    saber(); const p = setPlace({ name: 'Alpha', tz: 'Asia/Singapore' }) as any; expect(p.ok, JSON.stringify(p)).toBe(true)
    expect((moveUnit('u149', String(p.id)) as any).ok).toBe(true)
    rawEnter('u149'); expect((moveUnit('u149', 'p1') as any).ok).toBe(true); rawEnter('u142')
    expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED')
  })
  it.each(['saber', 'hunter'] as const)('%s gives a 142 man a sign-in on 142, then View of 149 on 149', who => {
    signInAs('saber'); rawEnter('u142'); const v = viper()
    signInAs(who); rawEnter('u142'); expect(addAccount('viper', v, 'main')).toBeNull(); const a = accountByName('viper')!.id
    rawEnter('u149'); give(a, 'u149', 'view'); rawEnter('u142')
    expect([seen(undo()), seen(undo()), !!accountById(a)]).toEqual(['ENDED', 'ENDED', true])
    rawEnter('u149'); expect([undo(), right(a, 'u149')]).toEqual(['goes', null])
    rawEnter('u142'); expect([seen(undo()), !!accountById(a)]).toEqual(['ENDED', true])
    rawEnter('u149'); expect(redo()).toBe('goes')
    rawEnter('u142'); expect(redo()).toBe('Nothing to redo.'); rawEnter('u149'); expect([redo(), right(a, 'u149')]).toEqual(['Nothing to redo.', 'view'])
  })
  it('Ranger made an admin on 142, then given Plan of 149 on 149', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); expect(updateAccount(ACCT.ranger, { role: 'admin' })).toBeNull()
    rawEnter('u149'); give(ACCT.ranger, 'u149', 'plan'); rawEnter('u142')
    expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), accountById(ACCT.ranger)!.role]).toEqual(['ENDED', 'admin'])
  })
  it('a sign-in name freed on 142 and taken on 149: said before any page moves', () => {
    saber(); expect(updateAccount(ACCT.ranger, { name: 'ranger2' })).toBeNull(); rawEnter('u149')
    expect(updateAccount(ACCT.osprey, { name: 'us' })).toBeNull(); rawEnter('u142'); setPage('inputs')
    expect([seen(undo()), seen(undo()), CURPAGE]).toEqual(['ENDED', 'ENDED', 'inputs'])
    rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), accountById(ACCT.ranger)!.name]).toEqual(['ENDED', 'ranger2'])
    rawEnter('u149'); expect(redo()).toBe('goes')
  })
  it('a new name for a man’s sign-in, with nothing standing on it: ended all the same, whatever 149’s change was of', () => {
    saber(); give(ACCT.ranger, 'u149', 'none'); expect(updateAccount(ACCT.osprey, { name: 'osprey2' })).toBeNull()
    rawEnter('u149'); give(ACCT.ranger, 'u149', 'view'); rawEnter('u142')
    expect([seen(undo()), accountById(ACCT.osprey)!.name, right(ACCT.ranger, 'u149')]).toEqual(['ENDED', 'osprey2', 'view'])
  })
})

describe('"+ New squadron" (D4249): undone only on the squadron he added it from, and only once it is empty', () => {
  const add = () => { saber(); const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true); return String(r.id) }
  it('with 151 on screen the arrow points back; on 142 it goes, and its Redo is on 142', () => {
    const u = add(); rawEnter(u)
    expect([undo(), !!unitById(u)]).toEqual(['Pick 142 to undo your last change there.', true])
    rawEnter('u142'); expect([undo(), !!unitById(u)]).toEqual(['goes', false]); expect([redo(), !!unitById(u)]).toEqual(['goes', true])
  })
  it('with a right given on it: its adding has ended, for good (D4590), and 151 stays', () => {
    const u = add(); rawEnter(u); give(ACCT.ranger, u, 'view'); rawEnter('u142')
    expect([seen(undo()), seen(undo()), !!unitById(u)]).toEqual(['ENDED', 'ENDED', true])
    rawEnter(u); expect(undo()).toBe('goes'); rawEnter('u142'); expect([seen(undo()), !!unitById(u)]).toEqual(['ENDED', true])
    /* what he undid on 151 is no Redo of 142's */
    expect(redo()).toBe('Pick 151 to redo what you undid there.'); expect(why()[1]).toBe('Pick 151 to redo what you undid there.')
  })
  it('the notes name it (D4249): "Undid: adding 151"', () => {
    add(); expect([undoState().undoLabel, undo(), undoState().redoLabel]).toEqual(['adding 151', 'goes', 'adding 151'])
  })
  it('added, undone, added again: no Redo brings a second 151', () => {
    const u = add(); expect(undo()).toBe('goes')
    const again: any = addUnit('151', 'p1', ACCT.kestrel); expect(again.ok, JSON.stringify(again)).toBe(true)
    expect([redo(), units().filter(x => x.num === '151').map(x => x.id), !!unitById(u)]).toEqual(['Nothing to redo.', [String(again.id)], false])
  })
  it('with an input filed while it was on screen: the same', () => {
    const u = add(); rawEnter(u); file(PID.kestrel); rawEnter('u142')
    expect([undo(), !!unitById(u)]).toEqual(['Undo your changes on 151 first.', true])
  })
})

describe('"+ New squadron" and the new squadron’s Tracker, whose steps are in a list of their own (D349)', () => {
  afterEach(() => setTrackerUndo(null))
  it('with something left to undo on 151’s Tracker: refused at every press, until it is undone there', () => {
    saber(); const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true)
    const u = String(r.id); let held = true
    setTrackerUndo({ holds: (x: string) => held && x === u })
    expect([undo(), undo(), !!unitById(u), why()[0]]).toEqual(['Undo your changes on 151’s Tracker first.', 'Undo your changes on 151’s Tracker first.', true, 'lit'])
    held = false; expect([undo(), !!unitById(u)]).toEqual(['goes', false])
  })
  it('another squadron’s Tracker work stops nothing', () => {
    saber(); const r: any = addUnit('151', 'p1', ACCT.kestrel), u = String(r.id)
    setTrackerUndo({ holds: (x: string) => x !== u })
    expect([undo(), !!unitById(u)]).toEqual(['goes', false])
  })
})

describe('a squadron he has left', () => {
  /* (his Plan of 149 ended by Saber while his own list stands: no two people do that in one browser today, so it is asked of the rule alone) */
  it('Hunter’s Plan of 149 ends: what he did there that names no squadron is his where he is (D2621), never lost', () => {
    signInAs('hunter'); rawEnter('u149'); file(PID.ranger); rawEnter('u142')
    expect(why()[0]).toBe('Pick 149 to undo your last change there.')
    const mine = SESSION
    setSession(sessionFor(signIn('ad', 'a'))); setMe(PID.saber); expect(setGrant(ACCT.hunter, 'u149', 'view', PID.hunter)).toMatchObject({ ok: true })
    setSession(mine); setMe(PID.hunter)
    expect([why()[0], undo(), !!trip()]).toEqual(['lit', 'goes', false])
  })
})
