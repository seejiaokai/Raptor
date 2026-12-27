// @vitest-environment jsdom
/* …and in the app as first opened, nothing of the sign-ins or places stored yet: the very first Save writes the demo's own rows out, and may still change nothing
   ([REDO-OVER-NEWER-WORK] 4, his D4590). A file of its own: its world has no third squadron, whose adding would store them. */
import { expect, it } from 'vitest'
import { mem, useMsqWorld } from '../test-support/msq-world'
import { ACCT, accountById, name, note, noteOn, placeById, rawEnter, same, setPlace, start, steps, undo, undoState, updateAccount } from '../test-support/undo-access-kit'
useMsqWorld()
it('(the premise: nothing of the sign-ins is stored yet)', () => { start(); expect(Object.keys(mem).filter(k => k.includes('account:'))).toEqual([]) })
it('“US” typed over “us”, the very first Save: no step, nothing to undo here', () => {
  start(); updateAccount(ACCT.ranger, { name: 'US' }); same(steps(), 0); rawEnter('u149'); name(ACCT.osprey, 'o1'); rawEnter('u142')
  same([undoState().canUndo, undoState().undoWhy], [false, 'Pick 149 to undo your last change there.'])
})
it('…and the first true change after it goes back as it should', () => {
  start(); updateAccount(ACCT.ranger, { name: 'US' }); name(ACCT.ranger, 'r1'); same([undo(), accountById(ACCT.ranger)!.name, accountById(ACCT.osprey)!.name], ['goes', 'us', 'us9'])
})
it('the demo’s place saved with a space at the end: no step, an older Redo stays', () => {
  start(); note(0, 'Mon'); undo(); const p: any = placeById('p1'); setPlace({ id: 'p1', name: p.name + ' ', tz: p.tz })
  same([undoState().canUndo, undoState().canRedo], [false, true]); same(noteOn(0), '')
})
