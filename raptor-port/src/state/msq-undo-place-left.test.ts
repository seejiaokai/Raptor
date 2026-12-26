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
withThird()
const undo = () => press('undo'), redo = () => press('redo')
const ok = (x: any) => expect(x).toBeNull()
const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
const twoMasters = () => { signInAs('saber'); ok(saveAccess(ACCT.kestrel, { role: 'admin', master: true })); signInAs('saber') }
const TZ = 'Asia/Singapore'
const done = (r: any) => expect(r.ok, JSON.stringify(r)).toBe(true)
const FIRST = 'Undo your changes on 149 first.'

describe('Hunter (admin of 142, Plan of 149) renames a place on 142; on 149 he moves 149 away from it', () => {
  const start = () => {
    signInAs('hunter'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    return p
  }
  it('Undo on 142 says where to go', () => { start(); same([undo(), undo()], [FIRST, FIRST]) })
  it('the premise: by way of 149 it goes', () => {
    const p = start(); undo(); rawEnter('u149'); same(undo(), 'goes'); rawEnter('u142'); same([undo(), (placeById(p) as any).name], ['goes', 'Bravo'])
  })
  it('the Redo of the rename the same', () => {
    signInAs('hunter'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); same(undo(), 'goes'); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    const a = redo(); rawEnter('u149'); same(undo(), 'goes'); rawEnter('u142'); same([a, redo()], [FIRST, 'goes'])
  })
})
describe('Saber: the same presses', () => {
  it('nothing in the way of a master admin', () => {
    signInAs('saber'); rawEnter('u142'); done(moveUnit('u149', { name: 'Bravo', tz: TZ })); const p = placeIdOf('Bravo')
    done(setPlace({ id: p, name: 'Charlie', tz: TZ })); rawEnter('u149'); done(moveUnit('u149', { name: 'Delta', tz: TZ })); rawEnter('u142')
    same(undo(), 'goes')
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
  it('the same from two picks, the View given on 142: it says where to go, and the older Redo is reached', () => {
    signInAs('saber'); rawEnter('u149'); ok(saveAccess(ACCT.osprey, { role: 'admin', master: true })); give(ACCT.ranger, 'u149', 'none')
    same([undo(), undo()], ['goes', 'goes']); rawEnter('u142'); give(ACCT.osprey, 'u142', 'view'); rawEnter('u149')
    const a = redo(), b = redo(); same([/^Undo your changes on 142 first/.test(a) || a, b], [true, 'goes'])
    void third
  })
})
