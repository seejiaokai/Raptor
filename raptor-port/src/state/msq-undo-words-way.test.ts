// @vitest-environment jsdom
/* READ 16, SEAT C (chat 596): the one rule, what is left of the lists, lost work. Each test is one finding or its control. */
import { describe, expect, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { globalRedo, globalUndo, undoState } from '../undo'
import { accountById, saveAccess, updateAccount } from './accounts'
import { addUnit, grantOfOn, unitRows, units } from './units'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { seen } from '../test-support/undo-access-kit'

withThird()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const saber = () => { signInAs('saber'); rawEnter('u142') }
const add = () => { const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true); return String(r.id) }
const rowsOf = (a: string, u: string) => unitRows().grants.filter(g => g.account === a && g.unit === u).length

describe('C1: a Redo said once and passed over comes back, and so must the Redo behind it (point 3)', () => {
  it('from two picks: Plan then View of 149 given on 149, both undone, the man made a member on 142: both have ended for good (D4590)', () => {
    saber(); give(ACCT.hunter, 'u149', 'none'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view')
    expect([undo(), undo(), right(ACCT.hunter, 'u149')]).toEqual(['goes', 'goes', null])
    rawEnter('u142'); ok(updateAccount(ACCT.hunter, { role: 'main' })); rawEnter('u149')
    expect([seen(redo()), seen(redo())], 'each said, and no press promised that would be refused').toEqual(['ENDED', 'ENDED'])
    rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter('u149')
    expect([seen(redo()), seen(redo()), right(ACCT.hunter, 'u149')]).toEqual(['ENDED', 'ENDED', null])
  })
  it.each(WHOM)('on one squadron, made a member %s and put right by hand: he is made an admin again; or his own change has ended both Redos (D4590)', who => {
    signInAs('saber'); ok(saveAccess(ACCT.kestrel, { role: 'admin', master: true })); signInAs('saber'); rawEnter('u142'); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view')
    expect([undo(), undo(), right(ACCT.hunter, 'u149')]).toEqual(['goes', 'goes', null])
    act(who, () => ok(updateAccount(ACCT.hunter, { role: 'main' })), 'kestrel'); if (redoOver(who)) return
    /* (the Redo behind it, the View, rests on it and would be refused too: it is not promised, D4611) */
    const first = redo(); expect(first, 'the premise: said once').toBe('Something else changed this after your action — it can’t be undone now.')
    const second = redo()
    act(who, () => ok(updateAccount(ACCT.hunter, { role: 'admin' })), 'kestrel')
    expect([redo(), redo(), right(ACCT.hunter, 'u149')], `the second press said: ${second}; Redo now: ${JSON.stringify(undoState())}`).toEqual(['goes', 'goes', 'view'])
  })
})

describe('C2: the words never name a squadron that has nothing to do with it (point 1)', () => {
  /* 142: Ranger lets "us" go. 149: Osprey takes "us", letting "us9" go. 150: Mako takes "us9". 151: a View given, nothing to do with any name. */
  const chain = () => {
    saber(); const u = add(); ok(saveAccess(ACCT.ranger, { name: 'ranger' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'us' }))
    rawEnter(third.u150); ok(saveAccess(ACCT.mako, { name: 'us9' })); return u
  }
  it('with nothing on 151: only 150’s, the last, goes; 142’s and 149’s have ended (D4590), whichever is pressed', () => {
    chain(); rawEnter('u142'); expect(undo()).toMatch(/^Can’t undo that, .* on 149 since\./)
    rawEnter(third.u150); expect(undo()).toBe('goes'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); expect(undo()).toMatch(/^Can’t undo that, .* on 150 since\./); rawEnter('u142'); expect([seen(undo()), accountById(ACCT.ranger)!.name]).toEqual(['ENDED', 'ranger'])
  })
  it('a View given on 151 since: Undo on 142 still names 149, the change that ended it, never 151', () => {
    const u = chain(); rawEnter(u); give(ACCT.hunter, u, 'view'); rawEnter('u142')
    expect(undo()).toMatch(/^Can’t undo that, .* on 149 since\./)
  })
  it('…and whatever is pressed on the three, his View on 151 is never taken away', () => {
    const u = chain(); rawEnter(u); give(ACCT.hunter, u, 'view'); rawEnter(third.u150); expect(seen(undo())).toBe('ENDED'); rawEnter('u149'); expect(seen(undo())).toBe('ENDED')
    rawEnter('u142'); expect([seen(undo()), accountById(ACCT.ranger)!.name, right(ACCT.hunter, u)]).toEqual(['ENDED', 'ranger', 'view'])
  })
})

describe('C3: a way on that needed an Undo on one squadron and a Redo on another: there is none to find since D4590, and nothing half done', () => {
  /* 142: 151 added (Kestrel its admin). 150: Hunter given Plan of 151. 142: Kestrel taken off 151; then, in ONE Save, Kestrel renamed and given Plan of 151 again.
     149: Osprey takes Kestrel’s old sign-in name, which ends all of it but itself. */
  const setUp = () => {
    saber(); const u = add(); rawEnter(third.u150); give(ACCT.hunter, u, 'plan'); rawEnter('u142'); give(ACCT.kestrel, u, 'none')
    ok(saveAccess(ACCT.kestrel, { name: 'kes2', grants: { [u]: 'plan' } })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'ad9' }))
    rawEnter(third.u150); expect(seen(undo())).toBe('ENDED'); rawEnter('u142'); return u
  }
  it('Redo on 150, Undo on 149, then Undo on 142: only 149’s goes', () => {
    const u = setUp(); rawEnter(third.u150); expect(redo()).toBe('Nothing to redo.'); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142')
    expect([seen(undo()), accountById(ACCT.kestrel)!.name, right(ACCT.kestrel, u)]).toEqual(['ENDED', 'kes2', 'admin'])
  })
  it('Undo on 142 says each has ended, and names nowhere to go', () => {
    setUp(); expect([seen(undo()), seen(undo()), seen(undo()), undoState().canUndo]).toEqual(['ENDED', 'ENDED', 'ENDED', false])
  })
})

describe('C4: an undone step of the same right as one whose Redo has ended can never go: no Redo of it is left, and never two rows of one right (point 3)', () => {
  it('one Save takes Ranger’s View of 149 and of 150 off; View of 149 given again; both undone; then his View of 150 taken off', () => {
    saber(); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo(), right(ACCT.ranger, 'u149'), rowsOf(ACCT.ranger, 'u149')]).toEqual(['goes', 'goes', 'view', 1])
    give(ACCT.ranger, third.u150, 'none')
    const s = undoState(), a = s.canRedo ? redo() : s.redoWhy, b = undoState().canRedo ? redo() : ''
    expect({ rows: rowsOf(ACCT.ranger, 'u149'), lit: s.canRedo ? `lit: ${s.redoLabel}` : 'grey', pressed: [a, b] }).toEqual({ rows: 1, lit: 'grey', pressed: ['Nothing to redo.', ''] })
  })
  it('one Save renames Ranger and takes his View of 149 off; View given again; both undone; then Osprey takes that name', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'r2', grants: { u149: 'none' } })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo(), right(ACCT.ranger, 'u149'), rowsOf(ACCT.ranger, 'u149')]).toEqual(['goes', 'goes', 'view', 1])
    ok(saveAccess(ACCT.osprey, { name: 'r2' }))
    const s = undoState(), a = s.canRedo ? redo() : s.redoWhy, b = undoState().canRedo ? redo() : ''
    expect({ rows: rowsOf(ACCT.ranger, 'u149'), lit: s.canRedo ? `lit: ${s.redoLabel}` : 'grey', pressed: [a, b] }).toEqual({ rows: 1, lit: 'grey', pressed: ['Nothing to redo.', ''] })
  })
  it('…and taken off afterwards, he has no View of 149 left', () => {
    saber(); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); give(ACCT.ranger, third.u150, 'none')
    if (undoState().canRedo) redo()
    if (right(ACCT.ranger, 'u149')) give(ACCT.ranger, 'u149', 'none')
    expect([right(ACCT.ranger, 'u149'), rowsOf(ACCT.ranger, 'u149'), units().some(x => x.id === 'u149')]).toEqual([null, 0, true])
  })
})
