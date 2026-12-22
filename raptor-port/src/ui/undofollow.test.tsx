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
import { replacedSays, useUndoMark } from './undofollow'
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

/* the reviewed words (22 Dec 26): the people first, by who the window showed just before against who it shows now */
const P = ['Hex'], AT = (n: number) => ['Hex', 'Cinder', 'Saint', 'Ace', 'Saber'].slice(0, n)
it.each([
  ['the same people, in any order', ['Hex', 'Cinder'], ['Cinder', 'Hex'], []],
  ['everyone changed', ['Cinder'], P, ['This input is for Hex again, not Cinder.']],
  ['everyone changed, two for two', ['Ace', 'Saber'], AT(2), ['This input is for Hex and Cinder again, not Ace and Saber.']],
  ['one back', ['Cinder'], ['Cinder', 'Hex'], ['Hex is back on this input.']],
  ['two back', ['Ace'], ['Ace', ...AT(2)], ['Hex and Cinder are back on this input.']],
  ['back, where nobody was left', [], P, ['Hex is back on this input.']],
  ['one back and one off', ['Ace', 'Cinder'], ['Ace', 'Hex'], ['Hex is back on this input. Cinder is off it.']],
  ['one back and two off', ['Ace', 'Cinder', 'Saint'], ['Ace', 'Hex'], ['Hex is back on this input. Cinder and Saint are off it.']],
  ['one off', AT(2), P, ['Cinder is off this input.']],
  ['two off', AT(3), P, ['Cinder and Saint are off this input.']],
  ['three names are all said', ['Pike'], ['Pike', ...AT(3)], ['Hex, Cinder and Saint are back on this input.']],
  ['of more than three, the first three', ['Pike'], ['Pike', ...AT(5)], ['Hex, Cinder, Saint and 2 more are back on this input.']],
])('the people: %s', (_, before, now, says) => { expect(replacedSays([], before, now)).toEqual(says) })
it('the parts: one sentence for them all, in the window’s order, after the people', () => {
  expect(replacedSays(['remarks'], P, P)).toEqual(['Your change to Remarks was replaced.'])
  expect(replacedSays(['remarks', 'type'], P, P)).toEqual(['Your changes to Type and Remarks were replaced.'])
  expect(replacedSays(['goes', 'to', 'dates', 'till', 'remarks', 'docs', 'sans', 'hours', 'title', 'type'], ['Cinder'], P)).toEqual(['This input is for Hex again, not Cinder.',
    'Your changes to Type, Title, “To”, “Goes to”, Availability, Duration, Document, Remarks, the till-date tick and Dates were replaced.'])
})
