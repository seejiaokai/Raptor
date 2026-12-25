// @vitest-environment jsdom
/* W1 (the walk of 25 Dec 26), in the world as it first opens: no sign-in, right or place stored yet, only the demo's own. The first change stores every
   sign-in at once; that must not make one man's step the other's (undo-wire.ts asRead). A new step ends only the Redo of the same record or thing (his D2593). */
import { describe, expect, it } from 'vitest'
import { ACCT, mem, signInAs, useMsqWorld } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { globalRedo, globalUndo, undoState } from '../undo'
import { accountById, saveAccess, updateAccount } from './accounts'

useMsqWorld()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const ok = (x: any) => expect(x).toBeNull()
const same = (a: unknown, b: unknown) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`SEEN ${x} EXPECTED ${y}`) }
const name = (a: string) => accountById(a)!.name

describe('the first change of all to a sign-in', () => {
  it('(the premise: nothing of the sign-ins is stored yet)', () => { expect(Object.keys(mem).filter(k => k.includes('account:'))).toEqual([]) })
  it.each([
    ['his sign-in name', () => ok(updateAccount(ACCT.hunter, { name: 'zulu' }))],
    ['his role', () => ok(updateAccount(ACCT.hunter, { role: 'main' }))],
  ] as const)('149: Osprey’s sign-in name changed and undone; 142: Hunter, %s; 149: Osprey’s Redo is still there and goes', (_n, change) => {
    signInAs('saber'); rawEnter('u149'); ok(updateAccount(ACCT.osprey, { name: 'xray' })); same([undo(), undoState().canRedo], ['goes', true])
    rawEnter('u142'); change(); const was = JSON.stringify(accountById(ACCT.hunter)); rawEnter('u149')
    same([undoState().canRedo, redo(), name(ACCT.osprey), JSON.stringify(accountById(ACCT.hunter)) === was], [true, 'goes', 'xray', true])
  })
  it('Ranger’s on 142, then Osprey’s on 149: the Undo on 142 waits for nothing and leaves Osprey’s alone', () => {
    signInAs('saber'); rawEnter('u142'); const was = name(ACCT.ranger); ok(saveAccess(ACCT.ranger, { name: 'r1' })); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { name: 'o1' })); rawEnter('u142')
    same([undo(), name(ACCT.ranger), name(ACCT.osprey), redo(), name(ACCT.ranger), name(ACCT.osprey)], ['goes', was, 'o1', 'goes', 'r1', 'o1'])
  })
})
