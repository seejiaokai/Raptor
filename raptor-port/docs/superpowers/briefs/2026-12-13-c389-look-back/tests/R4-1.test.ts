// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, signInAs, signOut, withThird } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { accountById, levelIn, saveAccess, updateAccount } from '../state/accounts'
import { pickSquadron } from '../state/pick'
import { todayIso } from '../state/units'
import { globalRedo, globalUndo, undoState } from '../undo/timeline'

withThird()

it('D2593, D148 — changes made on 149 wait there for both Undo and Redo', async () => {
  async function pick(unit: string) {
    await pickSquadron(unit)
    expect(UNIT).toBe(unit)
  }
  for (const change of ['plan', 'view', 'suspend'] as const) {
    signInAs('saber')
    await pick('u149')
    const read = () => change === 'suspend' ? accountById(ACCT.osprey)!.on
      : levelIn(ACCT.mako, 'u149', todayIso())
    const before = read()
    expect(before).toBe(change === 'suspend' ? true : null)
    expect(change === 'suspend' ? updateAccount(ACCT.osprey, { on: false })
      : saveAccess(ACCT.mako, { grants: { u149: change } })).toBeNull()
    const after = read()
    expect(after).toBe(change === 'suspend' ? false : change === 'plan' ? 'admin' : 'view')

    await pick('u142')
    const undo = undoState()
    const taken = globalUndo().ok
    expect.soft(read(), `149 ${change} after Undo on 142`).toBe(after)
    expect.soft(undo).toMatchObject({ canUndo: false, undoWhy: expect.stringContaining('149') })
    expect.soft(taken).toBe(false)
    expect(UNIT).toBe('u142')

    await pick('u149')
    // If 142 already took the step, put it back so the Redo check starts from a real Undo on 149.
    if (taken) expect(globalRedo().ok).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect(read()).toBe(before)
    await pick('u142')
    const redo = undoState()
    const restored = globalRedo().ok
    expect.soft(read(), `149 ${change} after Redo on 142`).toBe(before)
    expect.soft(redo).toMatchObject({ canRedo: false, redoWhy: expect.stringContaining('149') })
    expect.soft(restored).toBe(false)
    expect(UNIT).toBe('u142')

    await pick('u149')
    if (restored) expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    expect(read()).toBe(after)
    expect(globalUndo().ok).toBe(true)
    signOut()
  }
})
