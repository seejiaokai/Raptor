// @vitest-environment jsdom
/* THE MARK, READ BY A COMPONENT (ui/undofollow.ts useUndoMark — his D4359): drawn again by a step taken back, even where
   nothing else on the page changed. */
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { anyone, definePermission, installBaselineInvariants } from '../command'
import { _resetCommandEngine, commitAs } from '../command/commit'
import { makeStore } from '../command/_fake'
import { globalRedo, globalUndo, installUndo, registerUndoStore, restoreMark, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { useUndoMark } from './undofollow'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const BOSS: any = { id: 'boss', role: 'admin', personId: 'boss', session: {} }
beforeEach(() => {
  _resetCommandEngine(); _resetTimeline(); installBaselineInvariants(); definePermission('test.put', anyone); installUndo()
  setUndoHooks({ currentActor: () => BOSS })
})
afterEach(cleanup)

it('is drawn again at each Undo and Redo, and at nothing else', async () => {
  const s = makeStore('S', 'settings'); registerUndoStore(s.store, ['settings']); setCutoverModules(['settings'])
  const drawn: number[] = [], at = restoreMark()
  const Box = () => { drawn.push(useUndoMark() - at); return null }
  render(<Box />)
  const put = (v: number) => commitAs({ type: 'test.put', scope: { module: 'settings' }, apply: txn => { txn.enlist(s.store); s.set('x', { v }) } }, { actor: BOSS, origin: 'user' })
  await act(async () => { put(1); put(2) })
  await act(async () => { globalUndo() })
  await act(async () => { globalUndo(); globalRedo() })
  expect(drawn).toEqual([0, 1, 3])
})
