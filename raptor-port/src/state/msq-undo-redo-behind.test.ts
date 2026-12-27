// @vitest-environment jsdom
/* the findings of seat A, each as what he presses and what he reads */
import { expect, it } from 'vitest'
import { ACCT, PID, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { INPUTS } from '../engine/inputs'
import { undoState } from '../undo'
import { accountById, saveAccess } from './accounts'
import { grantOfOn } from './units'
import { commitNewInput } from '../ui/inputedit'
import { redo, start, undo } from '../test-support/undo-steps'
import { seen } from '../test-support/undo-access-kit'

withThird()
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? 'none'
const save = (a: string, w: any) => expect(saveAccess(a, w)).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => save(a, { grants: { [u]: l } })
const file = (person: string, remarks: string) => expect(commitNewInput({ person, type: 'Duty', allday: true, half: '', start: '2026-07-20', end: '2026-07-20', sTime: '', eTime: '', remarks, sans: null, docIds: [] } as any)).toBeTruthy()
const has = (r: string) => INPUTS.some((x: any) => x.remarks === r)

/* Hunter: View of 149. On 149: raised to Plan, lowered to View, both undone. On 142: made a member. */
const lost = () => {
  start(); give(ACCT.hunter, 'u149', 'view'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  rawEnter('u142'); save(ACCT.hunter, { role: 'main' }); rawEnter('u149')
}
it('F1 two picks: both of 149’s Redos were ended by his change on 142 (D4590), each says so, and neither comes back once that is undone', () => {
  lost(); const a = [redo(), redo(), redo()]; rawEnter('u142'); a.push(undo()); rawEnter('u149'); a.push(redo(), redo())
  expect([...a.map(seen), right(ACCT.hunter, 'u149')], a.join('\n')).toEqual(['ENDED', 'ENDED', 'ENDED', 'goes', 'ENDED', 'ENDED', 'view'])
})
it('F1 control: one press only before he goes to 142: the same', () => {
  lost(); const a = [redo()]; rawEnter('u142'); a.push(undo()); rawEnter('u149'); a.push(redo(), redo())
  expect([...a.map(seen), right(ACCT.hunter, 'u149')], a.join('\n')).toEqual(['ENDED', 'goes', 'ENDED', 'ENDED', 'view'])
})
it('F1 one squadron: made a member, then an admin again by hand: both Redos have ended (his D4590; by another admin: msq-undo-redo-chain)', () => {
  start(); give(ACCT.hunter, 'u149', 'view'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  save(ACCT.hunter, { role: 'main' }); const a = [redo(), redo()]; save(ACCT.hunter, { role: 'admin' }); a.push(redo(), redo())
  expect([...a, right(ACCT.hunter, 'u149')], a.join('\n')).toEqual([...Array(4).fill('Nothing to redo.'), 'view'])
})
it('F1 from the other squadron: 149’s Plan was ended by the View on 142, and that View’s Redo by his new change there (D4590): nothing to redo on either', () => {
  start(); give(ACCT.hunter, 'u149', 'view'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u142'); give(ACCT.hunter, 'u149', 'view'); expect(undo()).toBe('goes')
  rawEnter('u149'); expect(seen(undo())).toBe('ENDED'); rawEnter('u142'); save(ACCT.hunter, { role: 'main' }); rawEnter('u149'); const a = [redo()]
  rawEnter('u142'); save(ACCT.hunter, { role: 'admin' }); a.push(redo()); rawEnter('u149'); a.push(redo()); rawEnter('u142'); a.push(redo())
  expect(a).toEqual(Array(4).fill('Nothing to redo.'))
})
it('F2 View given and undone, the man made a master admin, one squadron: the older Redo behind it has ended with it (his D4590; by another admin: msq-undo-right-unbearable)', () => {
  start(); give(ACCT.ranger, 'u149', 'none'); file(PID.ranger, 'Late'); give(ACCT.osprey, 'u142', 'view'); give(ACCT.ranger, 'u149', 'view')
  /* (undone in the order that leaves the View’s Redo newest) */
  give(ACCT.hunter, third.u150, 'none'); expect(undo()).toBe('goes'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  expect(redo()).toBe('goes'); save(ACCT.ranger, { role: 'admin', master: true })
  const a = [redo(), redo(), redo()]
  expect({ lit: undoState().canRedo, hunter: right(ACCT.hunter, third.u150), ranger: right(ACCT.ranger, 'u149') }, a.join('\n')).toEqual({ lit: false, hunter: 'view', ranger: 'none' })
  expect(has('Late')).toBe(true)
})
it('F2 control: the same with Plan and a member: both have ended', () => {
  start(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.osprey, 'u142', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  save(ACCT.hunter, { role: 'main' }); const a = [redo(), redo()]
  expect([...a, right(ACCT.osprey, 'u142')]).toEqual(['Nothing to redo.', 'Nothing to redo.', 'none'])
})
it('F3 a Redo on 149 ended by his change on 142, since put right by hand: on 150 the grey arrow does not name 149 (D4590), and 149’s says it has ended', () => {
  start(); rawEnter('u149'); give(ACCT.hunter, 'u149', 'view'); give(ACCT.hunter, 'u149', 'plan'); expect(undo()).toBe('goes')
  rawEnter('u142'); save(ACCT.hunter, { role: 'main' }); rawEnter('u149'); const a = redo()
  rawEnter('u142'); save(ACCT.hunter, { role: 'admin' }); rawEnter(third.u150); const w = undoState().redoWhy
  rawEnter('u149'); expect([seen(a), undoState().canRedo, seen(undoState().redoWhy), w]).toEqual(['ENDED', false, 'ENDED', 'Nothing to redo.'])
})
it('F4 (needs a man who has moved squadron) made a master admin, undone, Redo', () => {
  start(); rawEnter(third.u150); save(ACCT.mako, { role: 'admin', master: true }); expect(undo()).toBe('goes')
  expect([redo(), accountById(ACCT.mako)!.master]).toEqual(['goes', true])
})
