// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { awardsOnDay, grantOilDays, grantOil, setDayAward, updateLedgerEntry } from '../leavewar/state/store'
import { deletePerson } from '../state/person-delete'
import { notify } from '../state/store'
import { globalUndo, globalRedo } from '../undo'

useMsqWorld()

it('D299, D321 — only the past part of a dragged OIL grant survives the deletion cutoff', () => {
  signInAs('hunter')
  const personId = PID.ranger
  const dates = ['2026-07-14', '2026-07-15', '2026-07-16']
  const cells = dates.map(date => ({ personId, date }))
  const counts = () => dates.map(date => awardsOnDay(personId, date).length)
  expect(grantOilDays(cells, 1)).toBeNull()
  expect(counts()).toEqual([1, 1, 1])
  expect(deletePerson(personId)).toBeNull()
  notify()
  expect(counts()).toEqual([1, 0, 0])

  grantOilDays(cells, 1)
  expect.soft(counts(), 'FO awards before, on and after deletion').toEqual([2, 0, 0])
  expect(globalUndo().ok).toBe(true)
  expect(counts()).toEqual([1, 0, 0])
  expect(globalRedo().ok).toBe(true)
  expect.soft(counts(), 'Redo must restore only the historical grant').toEqual([2, 0, 0])

  // Remove the dragged entries so a single award is tried against an empty day.
  expect(globalUndo().ok).toBe(true)
  expect(counts()).toEqual([1, 0, 0])
  setDayAward(personId, dates[1]!, 0.5)
  expect.soft(awardsOnDay(personId, dates[1]!), 'single award on deletion day').toHaveLength(0)
  grantOil([personId], 1, dates[2]!, 'Duty')
  expect.soft(awardsOnDay(personId, dates[2]!), 'tracker award after deletion').toHaveLength(0)
  const past = awardsOnDay(personId, dates[0]!)[0]!
  updateLedgerEntry(past.id, { date: dates[2]! })
  expect.soft(awardsOnDay(personId, dates[0]!).map(a => a.id), 'a move cannot cross the cutoff').toContain(past.id)
})
