// @vitest-environment jsdom
/* seat B, third set: a right that no longer holds counted as one that stands (state/undo-wire.ts unborne); and the demo place's first change */
import { describe, it } from 'vitest'
import { ACCT, signInAs, third, withThird } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { accountById, saveAccess } from './accounts'
import { grantsOf, placeById, setPlace } from './units'
import { press, same } from '../test-support/undo-walk'
withThird()
const undo = () => press('undo'), redo = () => press('redo')

describe('Mako, first admin of 150 and moved into it: his first Plan row of 150 is still stored', () => {
  it('made a master admin, undone, redone, all on 150', () => {
    signInAs('saber'); rawEnter(third.u150)
    const bad = saveAccess(ACCT.mako, { role: 'admin', master: true }), rows = grantsOf(ACCT.mako).map(g => g.unit === third.u150 ? '150' : g.unit)
    same([bad, undo(), redo(), !!accountById(ACCT.mako)!.master, rows], [null, 'goes', 'goes', true, rows])
  })
  it('made a master admin, then an admin again: the second undone', () => {
    signInAs('saber'); rawEnter(third.u150)
    const a = saveAccess(ACCT.mako, { role: 'admin', master: true }), b = saveAccess(ACCT.mako, { role: 'admin', master: false })
    same([a, b, undo(), !!accountById(ACCT.mako)!.master, undo()], [null, null, 'goes', true, 'goes'])
  })
})
describe('the demo’s own place', () => {
  it('renamed for the first time, then undone', () => {
    signInAs('saber'); rawEnter('u142'); const p: any = placeById('p1')
    const r = setPlace({ id: 'p1', name: 'Alpha', tz: p.tz }); same([r.ok, undo()], [true, 'goes'])
  })
})
