// @vitest-environment jsdom
/* A SAVE THAT CHANGES NOTHING IS NO CHANGE (his D4590), so it makes no step of Undo and ends no Redo: each door that saves, saved again with what already stands. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, PEOPLE, PID, accountById, cs, moveUnit, note, noteOn, placeById, rawEnter, same, saveAccess, setPlace, start, steps, undo, undoState, updateAccount, updatePersonField, writeText } from '../test-support/undo-access-kit'
withThird()

describe('a save that changes nothing makes no step and ends no Redo', () => {
  const p1 = () => placeById('p1') as any
  const EMPTY: [string, () => void][] = [
    ['a sign-in name as it is', () => { saveAccess(ACCT.ranger, { name: accountById(ACCT.ranger)!.name.toUpperCase() }) }],
    ['a sign-in saved as it is', () => { updateAccount(ACCT.ranger, { name: accountById(ACCT.ranger)!.name.toUpperCase(), role: 'main', on: true }) }],
    ['a right as it is', () => { saveAccess(ACCT.ranger, { grants: { u149: 'view' } }) }],
    ['a place saved as it is', () => { setPlace({ id: 'p1', name: p1().name + ' ', tz: p1().tz }) }],
    ['a squadron moved to where it is', () => { moveUnit('u142', 'p1') }],
    ['a callsign as it is', () => { updatePersonField(PID.ranger, { callsign: ' ' + cs(PID.ranger) } as any) }],
    ['remarks on Quals as they are', () => { updatePersonField(PID.ranger, { remarks: ' ' } as any) }],
    ['a flight on Quals as it is', () => { updatePersonField(PID.ranger, { flight: ' ' + String((PEOPLE as any)[PID.ranger].flight ?? '') } as any) }],
    ['initials on Quals as they are', () => { updatePersonField(PID.ranger, { initials: ' ' + String((PEOPLE as any)[PID.ranger].initials ?? '') } as any) }],
    ['a day note as it is', () => { writeText('dn:1.0', '') }],
  ]
  it.each(EMPTY)('%s', (_n, act) => {
    start(); note(0, 'Mon'); same(undo(), 'goes'); const was = steps(); act(); same([steps(), undoState().canRedo], [was, true])
  })
  it('…and a blank box really emptied is a change', () => {
    start(); updatePersonField(PID.ranger, { remarks: 'x' } as any); const was = steps(); updatePersonField(PID.ranger, { remarks: ' ' } as any); same([steps() - was, (PEOPLE as any)[PID.ranger].remarks], [1, ''])
  })
  it('(the set-up: a day note on 149 is really written, and is one step)', () => {
    start(); rawEnter('u149'); note(0, 'On 149'); same([noteOn(0), steps(), undoState().undoLabel], ['On 149', 1, 'a day note']); same([undo(), noteOn(0)], ['goes', '']); expect(undoState().canUndo).toBe(false)
  })
})
