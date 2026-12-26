// @vitest-environment jsdom
/* seat B, fourth set: rules only the save gate knows (a place's rename), and the master mark's Redo beside a right given since */
import { describe, expect, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { undoState } from '../undo'
import { accountById, saveAccess } from './accounts'
import { grantOfOn, moveUnit, placeById, placeIdOf, setPlace } from '../test-support/undo-places'
import { press, same } from '../test-support/undo-walk'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { seen } from '../test-support/undo-access-kit'
withThird()
const undo = () => press('undo'), redo = () => press('redo')
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const twoMasters = () => { signInAs('saber'); ok(saveAccess(ACCT.kestrel, { role: 'admin', master: true })); signInAs('saber') }
const TZ = 'Asia/Singapore'
const done = (r: any) => expect(r.ok, JSON.stringify(r)).toBe(true)

describe('Hunter (admin of 142, Plan of 149) renames a place on 142; on 149 he moves 149 away from it', () => {
  const start = () => {
    signInAs('hunter'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    return p
  }
  it('both of 142’s have ended, and say so (D4590)', () => { start(); same([seen(undo()), seen(undo())], ['ENDED', 'ENDED']) })
  it('for good: 149’s own undone, the name stays', () => {
    const p = start(); undo(); rawEnter('u149'); same(undo(), 'goes'); rawEnter('u142'); same([seen(undo()), (placeById(p) as any).name], ['ENDED', 'Charlie'])
  })
  it('the Redo of the rename the same', () => {
    signInAs('hunter'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); same(undo(), 'goes'); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    const a = redo(); rawEnter('u149'); same(undo(), 'goes'); rawEnter('u142'); same([seen(a), seen(redo()), (placeById(p) as any).name], ['ENDED', 'ENDED', 'Bravo'])
  })
})
describe('Saber: the same presses', () => {
  it('a master admin’s have ended the same', () => {
    signInAs('saber'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    same([seen(undo()), (placeById(p) as any).name], ['ENDED', 'Charlie'])
  })
})
describe('Osprey made a master admin and undone, then given a View: the mark’s Redo', () => {
  it.each(WHOM)('the View given %s: it is said once and passed over, the older Redo behind it goes, and it comes back once the View is taken off; or both have ended (his D4590)', who => {
    twoMasters(); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })); give(ACCT.ranger, 'u149', 'none')
    same([undo(), undo()], ['goes', 'goes']); act(who, () => give(ACCT.osprey, 'u142', 'view'), 'kestrel')
    if (redoOver(who)) return
    const a = redo(), b = redo(), r = right(ACCT.ranger, 'u149'), grey = undoState().canRedo
    act(who, () => give(ACCT.osprey, 'u142', 'none'), 'kestrel'); const c = redo()
    same([/Press Redo again for/.test(a) || a, b, r, grey, c], [true, 'goes', null, false, 'goes'])
  })
  it('the same from two picks, the View given on 142: both of 149’s Redos have ended, and each says so', () => {
    signInAs('saber'); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })); give(ACCT.ranger, 'u149', 'none')
    same([undo(), undo()], ['goes', 'goes']); rawEnter('u142'); give(ACCT.osprey, 'u142', 'view'); rawEnter('u149')
    same([seen(redo()), seen(redo()), !!accountById(ACCT.osprey)!.master, right(ACCT.ranger, 'u149')], ['ENDED', 'ENDED', false, 'view'])
    void third
  })
})
