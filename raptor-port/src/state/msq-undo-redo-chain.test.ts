// @vitest-environment jsdom
/* seat B, targeted */
import { describe, expect, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { undoState } from '../undo'
import { accountById, saveAccess } from './accounts'
import { grantOfOn } from './units'
import { press, same } from '../test-support/undo-walk'
import { WHOM, act, redoOver } from '../test-support/by-whom'
withThird()
const ok = (x: any) => expect(x).toBeNull()
const undo = () => press('undo'), redo = () => press('redo')
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const role = (a: string, r: 'main' | 'admin') => ok(saveAccess(a, { role: r }))

describe('a Redo said once and passed over: what stood behind it, of the same right', () => {
  it.each(WHOM)('one squadron: Hunter raised to Plan of 150, then taken off; both undone; made a member %s; the Redos pressed; made an admin again: both come back; or his own change has ended them (D4590)', who => {
    signInAs('saber'); ok(saveAccess(ACCT.kestrel, { role: 'admin', master: true })); signInAs('saber'); rawEnter('u142'); give(ACCT.hunter, third.u150, 'plan'); give(ACCT.hunter, third.u150, 'none')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); act(who, () => role(ACCT.hunter, 'main'), 'kestrel')
    if (redoOver(who)) return
    const a = redo(), b = redo(); act(who, () => role(ACCT.hunter, 'admin'), 'kestrel')
    same([a, b, redo(), right(ACCT.hunter, third.u150), redo(), right(ACCT.hunter, third.u150)], [a, b, 'goes', 'admin', 'goes', null])
  })
  it('two squadrons: the same on 150, his role changed on 142 and undone there', () => {
    signInAs('saber'); rawEnter(third.u150); give(ACCT.hunter, third.u150, 'plan'); give(ACCT.hunter, third.u150, 'none')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); rawEnter('u142'); role(ACCT.hunter, 'main'); rawEnter(third.u150)
    const a = redo(), b = redo(); rawEnter('u142'); expect(undo()).toBe('goes'); rawEnter(third.u150)
    same([a, b, redo(), right(ACCT.hunter, third.u150), redo(), right(ACCT.hunter, third.u150)], [a, b, 'goes', 'admin', 'goes', null])
  })
})
describe('the grey arrow (D4248) and a Redo said once', () => {
  it('Redo on 150 sent him to 142; put right there by hand: 142’s grey Redo names 150', () => {
    signInAs('saber'); rawEnter(third.u150); give(ACCT.hunter, third.u150, 'plan'); expect(undo()).toBe('goes'); rawEnter('u142'); role(ACCT.hunter, 'main'); rawEnter(third.u150)
    const a = redo(); rawEnter('u142'); role(ACCT.hunter, 'admin'); const grey = undoState().redoWhy; rawEnter(third.u150)
    same([a, grey, undoState().canRedo, redo()], [a, 'Pick 150 to redo what you undid there.', true, 'goes'])
  })
})
