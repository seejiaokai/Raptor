// @vitest-environment jsdom
/* 593-R10: with the check put right, it still speaks when one of the move's two lines is lost, or is told of another day */
import { afterEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { elogFlush, type ELogRow } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { moveCells, openDates, placeApproved, setCell } from '../leavewar/state/store'
import { takeFinds } from '../testing/history-rule'

useMsqWorld()
const R = 'bane', D = (n: number) => `2026-07-${n}`, kept = HOOKS.elogKept
afterEach(() => { HOOKS.elogKept = kept; takeFinds() })
const rules = () => { elogFlush(); return [...new Set(takeFinds().map(f => +(f.split('rule ')[1] ?? '0').split(':')[0]!))].sort((a, b) => a - b) }
const cells = (...ns: number[]) => ns.map(n => ({ personId: R, date: D(n) }))
function press(turn: (r: ELogRow) => ELogRow[], leaveOn = [21], bids = [20]) {
  signInAs('saber'); expect(openDates(D(13), D(31))).toBe('set')
  expect(placeApproved(cells(...leaveOn), 'LL', { remarks: 'Dentist' }).approved).toBe(leaveOn.length)
  for (const b of bids) expect(setCell(R, D(b), 'LL', { remarks: 'Bank' })).toBe(true)
  expect(rules(), 'the set-up').toEqual([])
  HOOKS.elogKept = r => { for (const x of turn(r)) kept(x) }
  expect(moveCells(cells(...bids, ...leaveOn), 1)).toBe('moved')
  return rules()
}
const isBid = (r: ELogRow) => !r.iid && r.fld === 'moved', isLeave = (r: ELogRow) => !!r.iid && r.fld === 'moved'
describe('a waiting bid moved onto the day an approved leave left', () => {
  it('both told: nothing found', () => { expect(press(r => [r])).toEqual([]) })
  it('a leave of two days, two waiting bids before it: nothing found', () => { expect(press(r => [r], [21, 22], [19, 20])).toEqual([]) })
  it('the bid’s line lost: found', () => { expect(press(r => (isBid(r) ? [] : [r]))).toContain(8) })
  it('the leave’s line lost: found', () => { expect(press(r => (isLeave(r) ? [] : [r]))).toContain(8) })
  it('two bids, the line of the one that landed there lost: found', () => { expect(press(r => (isBid(r) && r.date === D(21) ? [] : [r]), [21], [19, 20])).toContain(8) })
})
