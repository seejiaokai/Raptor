// @vitest-environment jsdom
/* THE HISTORY RULE GOES RED (testing/history-rule.ts). It stands behind every test of the app, so nobody would notice if it
   stopped looking. Here each of its rules is shown a history that is wrong in its own way, a real press whose line is spoiled
   as it is kept, and must say so; and the same press, its line left alone, must pass. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { elogFlush, type ELogRow } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { placeApproved } from '../leavewar/state/store'
import { setLeaveRemarks } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { writeInputs } from '../state/store'
import { takeFinds } from './history-rule'

const JUMP = vi.hoisted(() => ({ broken: false }))
vi.mock('../ui/changesjump', async real => {
  const m = await real<typeof import('../ui/changesjump')>()
  return { ...m, jumpOf: (...a: Parameters<typeof m.jumpOf>) => (JUMP.broken ? null : m.jumpOf(...a)) }
})

useMsqWorld()
const P = 'bane', D = (n: number) => `2026-07-${n}`
const leave = (): any => INPUTS.find(x => x.type === 'LL' && holds(x, P))
const kept = HOOKS.elogKept
afterEach(() => { HOOKS.elogKept = kept; JUMP.broken = false; takeFinds() })
/* the rules that spoke, once each */
const rules = () => { elogFlush(); return [...new Set(takeFinds().map(f => +/— rule (\d+):/.exec(f)![1]!))].sort((a, b) => a - b) }
/* every line of the next press as `turn` makes it: null, it was never kept; two, it was kept twice */
const spoil = (turn: (r: ELogRow) => Array<ELogRow>) => { HOOKS.elogKept = r => { for (const x of turn(r)) kept(x) } }
const three = () => {
  signInAs('saber')
  expect(placeApproved([15, 16, 17].map(n => ({ personId: P, date: D(n) })), 'LL', { remarks: 'Trip', docIds: ['a'] }).approved).toBe(3)
  expect(rules(), 'the filing itself').toEqual([])
}
const reword = () => expect(setLeaveRemarks(leave(), 'Private')).toBe(true)

describe('one leave re-worded', () => {
  it('told as it is: nothing found', () => { three(); reword(); expect(rules()).toEqual([]) })
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['said to be from words it never had', r => [{ ...r, from: 'Dentist' }], [1]],
    ['not told', () => [], [2, 9]],
    ['told on one of its days only', r => [{ ...r, end: D(15), runs: [[D(15), D(15)]] }], [2, 9]],
    ['told twice', r => [r, { ...r }], [3]],
    ['told in another squadron', r => [{ ...r, u: 'u149' }], [2, 4, 9]],
    ['told of another man', r => [{ ...r, sub: 'stiff' }], [1, 4]],
    ['its days kept as a list', r => [{ ...r, days: [D(15), D(16), D(17)] }], [7]],
  ])('%s', (_what, turn, want) => {
    three(); spoil(turn); reword()
    expect(rules()).toEqual(want)
  })
  it('a tap on it that goes nowhere', () => { three(); JUMP.broken = true; reword(); expect(rules()).toEqual([6]) })
  it.each([
    ['its Undo told on a day more', [[D(15), D(18)]]], ['its Undo told on a day fewer', [[D(15), D(16)]]],
  ] as Array<[string, ELogRow['runs']]>)('%s', (_what, runs) => {
    three(); reword(); expect(rules()).toEqual([])
    spoil(r => [{ ...r, runs, end: runs![0]![1] }])
    expect(globalUndo().ok).toBe(true)
    expect(rules()).toEqual([5])
  })
})
it('a morning’s leave re-worded, its half not said', () => {
  signInAs('saber')
  expect(placeApproved([{ personId: P, date: D(15) }], '*LL', { remarks: 'Trip' }).approved).toBe(1)
  expect(rules(), 'the filing itself').toEqual([])
  spoil(r => [{ ...r, lbl: r.lbl.replace(' (AM)', '') }]); reword()
  expect(rules()).toEqual([11])
})
describe('records', () => {
  it('a part of a leave that goes on under a new id with nobody saying so', () => {
    three()
    /* (a body that cuts the last day into a record of its own, and forgets to say what it came from) */
    expect(writeInputs(() => { const r = leave(); INPUTS.push({ ...r, iid: 'copy', date: 'Jul 17', endDate: undefined }); r.endDate = 'Jul 16' })).toBe(true)
    expect(rules()).toEqual([8])
  })
  it('a file that goes with nothing told of it', () => {
    three(); spoil(() => [])
    expect(writeInputs(() => { const r = leave(); delete r.docIds; delete r.docId })).toBe(true)
    expect(rules()).toEqual([2, 9, 10])
  })
  it('the day a man’s squadron changes: his leave told in the old one alone', () => {
    three()
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    rules()
    spoil(r => (r.u === 'u149' ? [] : [r])); reword()
    expect(rules()).toEqual([2, 9])
  })
})
