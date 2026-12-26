// @vitest-environment jsdom
/* seat B, targeted, second set. Every press is one his screen offers: a man's whole row only on his own squadron's page, another squadron's man only
   on the line of the page's squadron (ui/UsersPanel.tsx ForeignEditor). */
import { describe, expect, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { undoState } from '../undo'
import { accountById, saveAccess } from './accounts'
import { addUnit, grantOfOn } from './units'
import { press, same } from '../test-support/undo-walk'
withThird()
const ok = (x: any) => expect(x).toBeNull()
const undo = () => press('undo'), redo = () => press('redo')
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const role = (a: string, r: 'main' | 'admin') => ok(saveAccess(a, { role: r }))

describe('one step needs an Undo on one squadron and a Redo on another', () => {
  const start = () => {
    signInAs('saber'); rawEnter('u142')
    const r: any = addUnit('151', 'p1', ACCT.hunter); expect(r.ok, JSON.stringify(r)).toBe(true); const u = String(r.id)
    rawEnter(third.u150); give(ACCT.mako, u, 'plan')
    rawEnter('u142'); give(ACCT.hunter, u, 'none')
    ok(saveAccess(ACCT.hunter, { name: 'n1', grants: { [u]: 'plan' } }))
    rawEnter(third.u150); expect(undo()).toBe('goes')
    rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'ad2' })); rawEnter('u142')
    return u
  }
  it('the words say where to go', () => {
    start(); const a = undo(), b = undo(); if (![a, b].every(x => /^(Undo|Redo) your changes on (149|150) first[.]$/.test(x))) throw new Error(`SEEN ${a} | ${b}`)
  })
  it('the premise: by way of 149 and 150 it goes', () => {
    const u = start(); undo(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter(third.u150); expect(redo()).toBe('goes'); rawEnter('u142')
    expect([undo(), accountById(ACCT.hunter)!.name, right(ACCT.hunter, u)]).toEqual(['goes', 'ad2', null])
  })
  it('with 149’s part cleared, the words name 150', () => {
    start(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect(undo()).toBe('Redo your changes on 150 first.')
  })
  it('with 150’s part cleared, the words name 149', () => {
    start(); rawEnter(third.u150); expect(redo()).toBe('goes'); rawEnter('u142'); expect(undo()).toBe('Undo your changes on 149 first.')
  })
})

describe('a Redo said once on 150, put right by hand on 142: what 142’s own Redo says of it', () => {
  it('142’s own has ended (his D4590), its grey arrow names 150, and there it comes back', () => {
    signInAs('saber'); rawEnter(third.u150); give(ACCT.hunter, third.u150, 'plan'); rawEnter('u142'); give(ACCT.hunter, third.u150, 'none')
    expect(undo()).toBe('goes'); rawEnter(third.u150); expect(undo()).toBe('goes')
    rawEnter('u142'); role(ACCT.hunter, 'main'); rawEnter(third.u150); expect(redo()).toBe('Undo your changes on 142 first.')
    rawEnter('u142'); role(ACCT.hunter, 'admin'); const a = redo(); rawEnter(third.u150); const b = redo(); rawEnter('u142'); const c = redo()
    same([a, b, c, undoState().redoWhy, right(ACCT.hunter, third.u150)], ['Pick 150 to redo what you undid there.', 'goes', 'Nothing to redo.', 'Nothing to redo.', 'admin'])
  })
})
