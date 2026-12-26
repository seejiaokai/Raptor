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
import { seen } from '../test-support/undo-access-kit'
withThird()
const ok = (x: any) => expect(x).toBeNull()
const undo = () => press('undo'), redo = () => press('redo')
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const role = (a: string, r: 'main' | 'admin') => ok(saveAccess(a, { role: r }))

describe('one step once needed an Undo on one squadron and a Redo on another: his changes on those have ended it (D4590), and no words send him round', () => {
  const start = () => {
    signInAs('saber'); rawEnter('u142')
    const r: any = addUnit('151', 'p1', ACCT.hunter); expect(r.ok, JSON.stringify(r)).toBe(true); const u = String(r.id)
    rawEnter(third.u150); give(ACCT.mako, u, 'plan')
    rawEnter('u142'); give(ACCT.hunter, u, 'none')
    ok(saveAccess(ACCT.hunter, { name: 'n1', grants: { [u]: 'plan' } }))
    rawEnter(third.u150); expect(seen(undo())).toBe('ENDED')
    rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'ad2' })); rawEnter('u142')
    return u
  }
  it('each of 142’s three says it has ended, once, and names no squadron to go to', () => {
    start(); same([seen(undo()), seen(undo()), seen(undo()), undoState().canUndo], ['ENDED', 'ENDED', 'ENDED', false])
  })
  it('by way of 149 and 150 it is ended all the same: nothing of it moves', () => {
    const u = start(); undo(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter(third.u150); expect(redo()).toBe('Pick 149 to redo what you undid there.'); rawEnter('u142')
    expect([seen(undo()), accountById(ACCT.hunter)!.name, right(ACCT.hunter, u)]).toEqual(['ENDED', 'n1', 'admin'])
  })
  it('with 149’s part cleared, the same', () => {
    start(); rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED')
  })
  it('150’s part has ended too: nothing to redo there, and 142 says the same', () => {
    start(); rawEnter(third.u150); expect(redo()).toBe('Nothing to redo.'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED')
  })
})

describe('a Plan given on 150, taken off on 142 and put back, his role changed there twice: what each Redo says', () => {
  it('150’s was ended by 142’s, and 142’s own by his newer changes there (D4590): nothing to redo anywhere, and the Plan, which ended as he was made a member, stays off', () => {
    signInAs('saber'); rawEnter(third.u150); give(ACCT.hunter, third.u150, 'plan'); rawEnter('u142'); give(ACCT.hunter, third.u150, 'none')
    expect(undo()).toBe('goes'); rawEnter(third.u150); expect(seen(undo())).toBe('ENDED')
    rawEnter('u142'); role(ACCT.hunter, 'main'); rawEnter(third.u150); expect(redo()).toBe('Nothing to redo.')
    rawEnter('u142'); role(ACCT.hunter, 'admin'); const a = redo(); rawEnter(third.u150); const b = redo(); rawEnter('u142'); const c = redo()
    same([a, b, c, undoState().redoWhy, right(ACCT.hunter, third.u150)], [...Array(4).fill('Nothing to redo.'), null])
  })
})
