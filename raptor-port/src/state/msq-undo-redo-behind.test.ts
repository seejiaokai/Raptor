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
it('F1 two picks: the way on followed, the second Redo is lost for good', () => {
  lost(); const a = [redo(), redo(), redo()]; rawEnter('u142'); a.push(undo()); rawEnter('u149'); a.push(redo(), redo())
  expect([...a, right(ACCT.hunter, 'u149')].slice(-3), a.join('\n')).toEqual(['goes', 'goes', 'view'])
})
it('F1 control: one press only before he goes to 142: both come back', () => {
  lost(); const a = [redo()]; rawEnter('u142'); a.push(undo()); rawEnter('u149'); a.push(redo(), redo())
  expect([...a, right(ACCT.hunter, 'u149')].slice(-3), a.join('\n')).toEqual(['goes', 'goes', 'view'])
})
it('F1 one squadron: made a member, then an admin again by hand', () => {
  start(); give(ACCT.hunter, 'u149', 'view'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.hunter, 'u149', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  save(ACCT.hunter, { role: 'main' }); const a = [redo(), redo()]; save(ACCT.hunter, { role: 'admin' }); a.push(redo(), redo())
  expect([...a, right(ACCT.hunter, 'u149')].slice(-3), a.join('\n')).toEqual(['goes', 'goes', 'view'])
})
it('F1 from the other squadron: what stood in the way of 149’s Redo is put right; the Redo on 142 behind it names 149 and is not lost', () => {
  start(); give(ACCT.hunter, 'u149', 'view'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u142'); give(ACCT.hunter, 'u149', 'view'); expect(undo()).toBe('goes')
  rawEnter('u149'); expect(undo()).toBe('goes'); rawEnter('u142'); save(ACCT.hunter, { role: 'main' }); rawEnter('u149'); const a = [redo()]
  rawEnter('u142'); save(ACCT.hunter, { role: 'admin' }); a.push(redo()); rawEnter('u149'); a.push(redo()); rawEnter('u142'); a.push(redo())
  expect(a.slice(1), a.join('\n')).toEqual(['Redo your changes on 149 first.', 'goes', 'goes'])
})
it('F2 View given and undone, the man made a master admin, one squadron: the older Redo behind it is reached', () => {
  start(); give(ACCT.ranger, 'u149', 'none'); file(PID.ranger, 'Late'); give(ACCT.osprey, 'u142', 'view'); give(ACCT.ranger, 'u149', 'view')
  /* (undone in the order that leaves the View’s Redo newest) */
  give(ACCT.hunter, third.u150, 'none'); expect(undo()).toBe('goes'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  expect(redo()).toBe('goes'); save(ACCT.ranger, { role: 'admin', master: true })
  const a = [redo(), redo(), redo()]
  expect({ lit: undoState().canRedo, hunter: right(ACCT.hunter, third.u150), ranger: right(ACCT.ranger, 'u149') }, a.join('\n')).toEqual({ lit: false, hunter: 'none', ranger: 'none' })
  expect(has('Late')).toBe(true)
})
it('F2 control: the same with Plan and a member: said once, passed over', () => {
  start(); give(ACCT.hunter, 'u149', 'none'); give(ACCT.hunter, 'u149', 'plan'); give(ACCT.osprey, 'u142', 'view'); expect([undo(), undo()]).toEqual(['goes', 'goes'])
  save(ACCT.hunter, { role: 'main' }); const a = [redo(), redo()]
  expect(right(ACCT.osprey, 'u142'), a.join('\n')).toBe('view')
})
it('F3 a Redo on 149 passed over and since put right: on 150 the grey arrow names 149 (D4248)', () => {
  start(); rawEnter('u149'); give(ACCT.hunter, 'u149', 'view'); give(ACCT.hunter, 'u149', 'plan'); expect(undo()).toBe('goes')
  rawEnter('u142'); save(ACCT.hunter, { role: 'main' }); rawEnter('u149'); const a = redo()
  rawEnter('u142'); save(ACCT.hunter, { role: 'admin' }); rawEnter(third.u150); const w = undoState().redoWhy
  rawEnter('u149'); expect([undoState().canRedo, w], a).toEqual([true, 'Pick 149 to redo what you undid there.'])
})
it('F4 (needs a man who has moved squadron) made a master admin, undone, Redo', () => {
  start(); rawEnter(third.u150); save(ACCT.mako, { role: 'admin', master: true }); expect(undo()).toBe('goes')
  expect([redo(), accountById(ACCT.mako)!.master]).toEqual(['goes', true])
})
