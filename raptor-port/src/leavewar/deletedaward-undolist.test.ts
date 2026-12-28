// @vitest-environment jsdom
/* THE UNDO LIST GOES ON PAST AN OIL AWARD THAT CAN NEVER COME BACK (the look-back's R1-3, its plan §3.3; the OIL walk of 28 Dec 26, C22). Taking
   awards away from several people, one of them deleted since, is passed over for good. The grant beneath it, on the same records, was then
   refused at every press, and everything older was out of reach. It is now said once and passed over too.
   THE CONTROLS hold what follows every other refusal as it was (his choice of 25 Dec 26: [UNDO-LIST-MOVES-ON] is a job of its own): each repeats at
   every press. They passed on `main` as well. */
import { expect, it } from 'vitest'
import { PID, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { commitPeopleEdit } from '../state/people-settings-commit'
import { deletePerson } from '../state/person-delete'
import { notify } from '../state/store'
import { globalRedo, globalUndo, undoState } from '../undo'
import { awardsOnDay, clearCells, grantOilDays, placeApproved, setDayAward } from './state/store'
import { archivePerson, postOut } from './sync'

useMsqWorld()
const D = ['2026-07-14', '2026-07-15', '2026-07-16'] as const
const RANGER = PID.ranger, RUNE = 'pain', ACE = 'dj', PISTON = 'pump'
const at = (ids: readonly string[], dates: readonly string[] = D) => ids.flatMap(personId => dates.map(date => ({ personId, date })))
const n = (id: string) => D.map(d => awardsOnDay(id, d).length)
const give = (id: string, date: string) => { expect(setDayAward(id, date, 1, { note: 'Duty' })).toBeNull() }
const takeAway = (cells: { personId: string; date: string }[]) => { clearCells(cells, cells.flatMap(c => awardsOnDay(c.personId, c.date).map(a => a.id))) }
const gone = () => { expect(deletePerson(RANGER)).toBeNull(); notify() }
const undo = () => { const r = globalUndo(); return r.ok ? 'done' : r.reason }
const redo = () => { const r = globalRedo(); return r.ok ? 'done' : r.reason }
const LATER = 'A later change touches the same thing and can’t be undone.'
const PERSON = 'A later change to a person (added, archived, restored or posted) touches the same thing, so this can’t be undone — change it back by hand.'

it('D4491 — OIL given to two and taken away again, one of them deleted since: the grant is said once, then his older change is undone', () => {
  signInAs('hunter')
  give(ACE, D[0])
  expect(grantOilDays(at([RANGER, RUNE]), 1)).toBeNull()
  takeAway(at([RANGER, RUNE]))
  gone()
  give(PISTON, D[0])
  expect(undo(), 'Piston’s').toBe('done')
  expect(undo(), 'said once, and what comes next is named').toBe(LATER + ' Press Undo again for your older change: Ace’s OIL award.')
  expect(undoState().undoLabel).toBe('Ace’s OIL award')
  expect(undo()).toBe('done')
  expect([n(ACE), n(PISTON), n(RANGER), n(RUNE)], 'nothing of theirs came back').toEqual([[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]])
  expect(undoState(), 'nothing left: the grey arrow says why').toMatchObject({ canUndo: false, undoWhy: LATER })
  expect([redo(), redo()], 'and Redo gives both back').toEqual(['done', 'done'])
  expect([n(ACE), n(PISTON), n(RANGER), n(RUNE)]).toEqual([[1, 0, 0], [1, 0, 0], [0, 0, 0], [0, 0, 0]])
})

it('Redo the same way, his Delete posting having run at midnight', () => {
  signInAs('hunter')
  expect(postOut(RANGER, D[2], 'delete')).toBe(true)
  expect(grantOilDays(at([RANGER, RUNE], [D[2]]), 1)).toBeNull()
  takeAway(at([RUNE], [D[2]]))
  give(PISTON, D[0])
  expect([undo(), undo(), undo()]).toEqual(['done', 'done', 'done'])
  pastMidnight()
  expect((PEOPLE as any)[RANGER].deleted).toBe(true)
  expect(redo(), 'the grant is passed over; taking it away again is said once').toBe('An earlier undone change touches the same thing and can’t be redone. Press Redo again for your newer change: Piston’s OIL award.')
  expect(redo()).toBe('done')
  expect([n(PISTON), n(RANGER), n(RUNE)]).toEqual([[1, 0, 0], [0, 0, 0], [0, 0, 0]])
})

/* ---- the controls: every other refusal as on `main` ---- */
it('CONTROL: a delete in the way of a grant still standing: the same words at every press', () => {
  signInAs('hunter')
  give(ACE, D[0])
  expect(grantOilDays(at([RANGER, RUNE]), 1)).toBeNull()
  gone()
  expect([undo(), undo(), undo()]).toEqual([PERSON, PERSON, PERSON])
  expect(n(ACE)).toEqual([1, 0, 0])
})

it('CONTROL: an archive in the way: the same words at every press', () => {
  signInAs('hunter')
  give(ACE, D[0])
  expect((commitPeopleEdit(() => { (PEOPLE as any)[RUNE].q = 'C' }) as any).ok).not.toBe(false)
  expect(archivePerson(RUNE).bad).toBeNull(); notify()
  expect([undo(), undo(), undo()]).toEqual([PERSON, PERSON, PERSON])
  expect(n(ACE)).toEqual([1, 0, 0])
})

it('CONTROL: a step passed over for his leave, not for an award: the one beneath it repeats as it did', () => {
  signInAs('hunter')
  give(ACE, D[0])
  expect(placeApproved(at([RANGER], [D[2]]), 'LL', {}).approved).toBe(1)
  clearCells(at([RANGER], [D[2]]))
  gone()
  expect([undo(), undo(), undo()]).toEqual([LATER, LATER, LATER])
  expect(n(ACE)).toEqual([1, 0, 0])
})
