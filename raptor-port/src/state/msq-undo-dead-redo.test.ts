// @vitest-environment jsdom
/* READ 16, SEAT C (chat 596): C4 in full words — an undone step of the same right as one whose Redo has ended keeps a Redo that can never go,
   lit in front of the others (state/msq-undo-across.test.ts's own promise: "no Redo that can never go is left in front of the others"). */
import { describe, expect, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { globalRedo, globalUndo, undoState } from '../undo'
import { accountById, saveAccess } from './accounts'
import { grantOfOn, unitRows } from './units'
import { seen } from '../test-support/undo-access-kit'

withThird()
const said = (r: any) => (r.ok ? 'goes' : String(r.reason))
const undo = () => said(globalUndo()), redo = () => said(globalRedo())
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const saber = () => { signInAs('saber'); rawEnter('u142') }
const rowsOf = (a: string, u: string) => unitRows().grants.filter(g => g.account === a && g.unit === u).length
const lit = () => { const s = undoState(); return s.canRedo ? `lit: ${s.redoLabel}` : `grey: ${s.redoWhy}` }
const NONE = 'grey: Nothing to redo.'

describe('C4 in words', () => {
  it('two rights in one Save: no Redo is left lit', () => {
    saber(); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); give(ACCT.ranger, third.u150, 'none')
    const a = lit(), seen = [a, a === NONE ? '' : redo(), lit(), undoState().canRedo ? redo() : '', lit(), `rows ${rowsOf(ACCT.ranger, 'u149')}`].join(' | ')
    expect(a, `seen, press by press: ${seen}`).toBe(NONE)
  })
  it('a name and a right in one Save: no Redo is left lit', () => {
    saber(); ok(saveAccess(ACCT.ranger, { name: 'r2', grants: { u149: 'none' } })); give(ACCT.ranger, 'u149', 'view')
    expect([undo(), undo()]).toEqual(['goes', 'goes']); ok(saveAccess(ACCT.osprey, { name: 'r2' }))
    const a = lit(), seen = [a, a === NONE ? '' : redo(), lit(), undoState().canRedo ? redo() : '', lit(), `rows ${rowsOf(ACCT.ranger, 'u149')}`].join(' | ')
    expect(a, `seen, press by press: ${seen}`).toBe(NONE)
  })
  it('the Redo behind it has ended too (his D4590): Osprey’s View of 142, given last and undone first', () => {
    saber(); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); give(ACCT.ranger, 'u149', 'view'); give(ACCT.osprey, 'u142', 'view')
    expect([undo(), undo(), undo(), right(ACCT.osprey, 'u142')]).toEqual(['goes', 'goes', 'goes', null]); give(ACCT.ranger, third.u150, 'none')
    const pressed = [redo(), redo(), redo(), redo()]
    expect([right(ACCT.osprey, 'u142'), rowsOf(ACCT.ranger, 'u149')], `Redo said: ${pressed.join(' | ')}; then ${lit()}`).toEqual([null, 1])
  })
  it('from two picks: the View given again on 149 and undone; the Save on 142 has ended (D4590), so 149’s Redo can go, and does: one right, one row', () => {
    saber(); ok(saveAccess(ACCT.ranger, { grants: { u149: 'none', [third.u150]: 'none' } })); rawEnter('u149'); give(ACCT.ranger, 'u149', 'view')
    expect(undo()).toBe('goes'); rawEnter('u142'); expect(seen(undo())).toBe('ENDED'); give(ACCT.ranger, third.u150, 'none'); rawEnter('u149')   // (off already: nothing saved, nothing ended)
    expect([undoState().canRedo, redo(), right(ACCT.ranger, 'u149'), lit(), rowsOf(ACCT.ranger, 'u149')]).toEqual([true, 'goes', 'view', NONE, 1])
  })
})
