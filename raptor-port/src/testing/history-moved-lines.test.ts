// @vitest-environment jsdom
/* 593-R10: a waiting bid and the approved leave of the next day, moved together, so the bid lands on the day the leave left.
   What "Changes" says on each day. Runs on the live app's code too, which has no standing check of the history */
import { describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { globalRedo, globalUndo } from '../undo'
import { moveCells, openDates, placeApproved, recordsAt, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'

const CHECK = Object.values(import.meta.glob('../testing/history-rule.ts'))[0] as undefined | (() => Promise<{ takeFinds(): string[] }>)
useMsqWorld()
const R = 'bane', D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const on = (n: number, rv?: string) => { elogFlush(); return ELOG.rows.filter(r => r.rv === rv && rowTouches(r, D(n))).map(r => r.lbl).sort() }
const holds = (n: number) => [...leaveInputsAt(R, D(n)).map(r => `approved ${r.remarks}`), ...recordsAt(R, D(n)).filter(r => r.kind === 'request').map(r => `${(r as any).state} ${(r as any).remarks}`)]
const finds = async () => (CHECK ? (await CHECK()).takeFinds() : [])
const cell = (...ns: number[]) => ns.map(n => ({ personId: R, date: D(n) }))
function world(bidOn: number, leaveOn: number[]) {
  signInAs('saber'); expect(openDates(D(13), D(31))).toBe('set')
  expect(placeApproved(cell(...leaveOn), 'LL', { remarks: 'Dentist' }).approved).toBe(leaveOn.length)
  expect(setCell(R, D(bidOn), 'LL', { remarks: 'Bank' })).toBe(true)
  wipe()
}

describe('Saber drags over Ranger’s waiting LL and the approved LL beside it, and moves both one day', () => {
  it('waiting on the 20th, approved on the 21st, one day later: each day says what came and what went', async () => {
    world(20, [21])
    expect(moveCells(cell(20, 21), 1)).toBe('moved')
    expect([20, 21, 22].map(holds)).toEqual([[], ['pending Bank'], ['approved Dentist']])
    const said = [20, 21, 22].map(n => on(n))
    await finds()
    const BID = 'Leave War · Ranger · LL 21 Jul: moved from 20 Jul', LEAVE = 'Ranger · LL moved on the Leave War · 21 Jul → 22 Jul'
    expect(said).toEqual([[BID], [BID, LEAVE].sort(), [LEAVE]])
  })
  it('approved on the 20th, waiting on the 21st, one day earlier', async () => {
    world(21, [20])
    expect(moveCells(cell(20, 21), -1)).toBe('moved')
    const said = [19, 20, 21].map(n => on(n))
    await finds()
    const BID = 'Leave War · Ranger · LL 20 Jul: moved from 21 Jul', LEAVE = 'Ranger · LL moved on the Leave War · 20 Jul → 19 Jul'
    expect(said).toEqual([[LEAVE], [BID, LEAVE].sort(), [BID]])
  })
  it('its Undo and its Redo are told on the same three days', async () => {
    world(20, [21])
    expect(moveCells(cell(20, 21), 1)).toBe('moved')
    expect(globalUndo().ok).toBe(true)
    expect([20, 21, 22].map(holds)).toEqual([['pending Bank'], ['approved Dentist'], []])
    expect(globalRedo().ok).toBe(true)
    const told = ['undo', 'redo'].map(rv => [20, 21, 22].map(n => on(n, rv).length > 0))
    await finds()
    expect(told).toEqual([[true, true, true], [true, true, true]])
  })
})
it.skipIf(!CHECK)('the standing check of the history finds nothing wrong with that move', async () => {
  world(20, [21])
  expect(moveCells(cell(20, 21), 1)).toBe('moved')
  elogFlush()
  expect(await finds()).toEqual([])
})
