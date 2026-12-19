// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { archivePerson, restoreArchivedPerson } from '../leavewar/sync'
import { inSquadron } from '../leavewar/engine'
import { absencesAt } from '../leavewar/state/merge'
import {
  canBidOn, clearCells, getState, moveCells, openDates, recordsAt, setBidState, setCell, setCellRange,
} from '../leavewar/state/store'

useMsqWorld()

it('D320 — no new or moved member bids in the closed gap between stints', () => {
  const id = PID.ranger
  const past = '2026-07-14', gap = '2026-07-17', back = '2026-07-20'
  const bids = (day: string) => recordsAt(id, day).filter(r => r.kind === 'request' && r.state === 'pending')
  signInAs('saber')
  expect(setCell(id, past, 'LL')).toBe(true)
  setBidState(id, past, 'approved')
  const oldLeave = absencesAt(id, past).map(a => a.id)
  expect(oldLeave).toHaveLength(1)
  expect(archivePerson(id).bad).toBeNull()
  expect(restoreArchivedPerson(id, back)).toBe(true)
  expect(openDates('2026-07-15', '2026-07-21')).toBe('set')
  expect(signInAs('ranger').kind).toBe('ok')
  const row = getState().people.find(p => p.id === id)!
  expect([past, '2026-07-15', gap, '2026-07-19', back].map(day => inSquadron(row, day)))
    .toEqual([true, false, false, false, true])

  expect.soft(canBidOn(id, gap), '17 July offered for bidding').toBe(false)
  expect.soft(setCell(id, gap, 'LL'), 'LL accepted on 17 July while away').toBe(false)
  expect.soft(bids(gap).length, 'pending bids in the gap').toBe(0)
  // Clear any wrongly accepted bid before exercising each independent write.
  const cells = [gap, '2026-07-18'].map(date => ({ personId: id, date }))
  if (bids(gap).length) clearCells(cells)
  expect(bids(gap)).toHaveLength(0)
  expect.soft(setCellRange(id, gap, '2026-07-18', 'LL').written, 'range inside the gap').toBe(0)
  clearCells(cells)
  expect(bids(gap)).toHaveLength(0)
  expect(setCell(id, back, 'LL')).toBe(true)
  const original = bids(back)
  expect(original).toHaveLength(1)
  expect.soft(moveCells([{ personId: id, date: back }], -3), '20 July moved into gap').not.toBe('moved')
  expect.soft(bids(gap)).toHaveLength(0)
  expect.soft(bids(back)).toEqual(original)
  expect(absencesAt(id, past).map(a => a.id)).toEqual(oldLeave)
})
