/* THE MARK OF A STEP TAKEN BACK OR TAKEN AGAIN (his D4359, 22 Dec 26 — an open input's window follows his own Undo or Redo and
   asks nothing). A window can only tell his Undo from somebody else's change by this count, so it rises once for each
   Undo and each Redo that went through, before the page moves to the change, and never where nothing was put back. */
import { beforeEach, describe, expect, it } from 'vitest'
import { anyone, definePermission, installBaselineInvariants } from '../command'
import { _resetCommandEngine, commitAs } from '../command/commit'
import { _resetPermissions } from '../command/permissions'
import { _resetInvariants } from '../command/harness'
import { _resetEffectContexts } from '../command/latch'
import { makeStore } from '../command/_fake'
import type { Actor } from '../command'
import { globalRedo, globalUndo, installUndo, registerUndoStore, restoreMark, setCutoverModules, setUndoHooks, subscribeUndo } from './index'
import { _resetTimeline } from './timeline'

const BOSS: Actor = { id: 'boss', role: 'admin', personId: 'boss', session: {} }
const HAWK: Actor = { id: 'hawk', role: 'admin', personId: 'hawk', session: {} }
let s: ReturnType<typeof makeStore>
const put = (v: number, actor = BOSS, origin: 'user' | 'remote' = 'user') => commitAs(
  { type: 'test.put', scope: { module: 'settings' }, apply: txn => { txn.enlist(s.store); s.set('x', { v }) } }, { actor, origin })
beforeEach(() => {
  _resetCommandEngine(); _resetPermissions(); _resetInvariants(); _resetEffectContexts(); _resetTimeline()
  installBaselineInvariants(); definePermission('test.put', anyone); installUndo()
  setUndoHooks({ currentActor: () => BOSS })
  s = makeStore('S', 'settings'); registerUndoStore(s.store, ['settings']); setCutoverModules(['settings'])
})

describe('the mark', () => {
  it('rises once for each Undo and each Redo that goes through, and never for a change', () => {
    const at = restoreMark()
    put(1); put(2)
    expect(restoreMark() - at, 'a change is no Undo').toBe(0)
    const seen = [globalUndo, globalUndo, globalRedo].map(f => { expect(f().ok).toBe(true); return restoreMark() - at })
    expect(seen).toEqual([1, 2, 3])
  })
  it('has risen before the page lands, and those listening are told after it has', () => {
    put(1)
    const at = restoreMark(), seen: string[] = []
    const off = subscribeUndo(() => { seen.push('told ' + (restoreMark() - at)) })
    setUndoHooks({ currentActor: () => BOSS, snapView: () => ({
      accept: () => { seen.push('asked ' + (restoreMark() - at)); return null },
      land: () => { seen.push('landed ' + (restoreMark() - at)) },
    }) })
    globalUndo(); globalRedo(); off()
    expect(seen).toEqual(['asked 0', 'landed 1', 'told 1', 'asked 1', 'landed 2', 'told 2'])
  })
  it('does not rise where there is nothing to take, where somebody else changed it since, or at a landing refused', () => {
    const at = restoreMark()
    expect([globalUndo().ok, globalRedo().ok]).toEqual([false, false])
    put(1)
    setUndoHooks({ currentActor: () => BOSS, snapView: () => ({ accept: () => 'No.', land: () => {} }) })
    expect(globalUndo().ok).toBe(false)
    setUndoHooks({ currentActor: () => BOSS })
    put(2, HAWK, 'remote')
    expect(globalUndo().ok).toBe(false)
    expect(restoreMark() - at).toBe(0)
  })
  it('does not rise where the save fails: the value and the step stand, and the next press takes it', () => {
    put(1)
    const at = restoreMark(), write = s.store.write!
    s.store.write = () => { throw new Error('the store refused') }
    expect([globalUndo().ok, s.get('x'), restoreMark() - at]).toEqual([false, { v: 1 }, 0])
    s.store.write = write
    expect([globalUndo().ok, s.get('x'), restoreMark() - at]).toEqual([true, undefined, 1])
    s.store.write = () => { throw new Error('the store refused') }
    expect([globalRedo().ok, restoreMark() - at]).toEqual([false, 1])
  })
})
