// @vitest-environment jsdom
/* THE HISTORY RULE GOES RED (testing/history-rule.ts). It stands behind every test of the app, so nobody would notice if it
   stopped looking. Here each of its rules is shown a history that is wrong in its own way, a real press whose line is spoiled
   as it is kept, and must say so; and the same press, its line left alone, must pass. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { elogFlush, type ELogRow } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { gradesList, openDates, placeApproved, setBidStates, setCell, setDayAward, setPersonGrade } from '../leavewar/state/store'
import { leaveInputsAt, postOut } from '../leavewar/sync'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalUndo } from '../undo'
import { enterSquadron, writeInputs } from '../state/store'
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
    ['said to be from words it never had', r => [{ ...r, from: 'Dentist' }], [1, 2]],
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
/* (Hunter stays 142's; Ranger is 149's from the 16th) */
describe('a meeting of Hunter and Ranger, and one of ALL AVAIL and Ranger', () => {
  const HUNTER = 'prowler'
  const meeting = (men: string[], more: object = {}) => {
    signInAs('saber')
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'Meeting', people: men.map(p => ({ p })), date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
    expect(rules(), 'the filing itself').toEqual([])
    return INPUTS.find(x => x.iid === 'm') as any
  }
  const save = (r: any, change: object, men: string[]) => expect(commitInput(r, { ...draftOf(r), ...change }, men)).toBe(true)
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['not marked as about the whole', r => [{ ...r, all: undefined }], [4]],
    ['told in a squadron with nobody in it', r => [r, { ...r, u: 'u150' }], [4]],
    ['149 not told', r => (r.u === 'u149' ? [] : [r]), [2, 9]],
    ['149’s copy filed under 142’s man', r => [r.u === 'u149' ? { ...r, sub: HUNTER } : r], [4]],
  ])('re-worded: %s', (_what, turn, want) => {
    const r = meeting([HUNTER, P]); spoil(turn)
    save(r, { remarks: 'Private' }, [HUNTER, P])
    expect(rules()).toEqual(want)
  })
  it('Ranger taken out as its hours change: 149 told of the hours too', () => {
    const r = meeting([HUNTER, P])
    spoil(x => (/ · times$/.test(x.lbl) ? [x, { ...x, u: 'u149' }] : [x]))
    save(r, { allday: false, half: 'am' }, [HUNTER])
    expect(rules()).toEqual([4, 13])
  })
  it('one man’s input said to be about the whole', () => {
    const r = meeting([HUNTER]); spoil(x => [{ ...x, all: 1 }])
    save(r, { remarks: 'Private' }, [HUNTER])
    expect(rules()).toEqual([4])
  })
  it('an older line about the whole that dies when Ranger leaves', () => {
    const r = meeting([P, HUNTER], { date: 'Jul 15' })
    save(r, { remarks: 'Private' }, [P, HUNTER]); expect(rules()).toEqual([])
    JUMP.broken = true
    save(r, {}, [HUNTER])
    expect(rules()).toEqual([6])
  })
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

/* (Ranger is 149's from the 16th, and the leave is cut back to the 15th as its kind changes) */
describe('a squadron left behind (D4432)', () => {
  const cut = () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'LL', people: [{ p: P }], date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true }); expect(rules()).toEqual([])
  }
  const save = () => expect(commitInput(leave(), { ...draftOf(leave()), type: 'OL', end: D(15) } as any, [P])).toBe(true)
  const in149 = (turn: (r: ELogRow) => ELogRow) => (r: ELogRow) => [r.u === 'u149' ? turn(r) : r]
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['told the new kind in words', in149(r => ({ ...r, lbl: r.lbl.replace('LL', 'OL') })), [13]],
    ['its row kept as the new kind', in149(r => ({ ...r, itype: 'OL' })), [13]],
    ['told of the kind too', r => (/ · type$/.test(r.lbl) ? [r, { ...r, u: 'u149' }] : [r]), [4, 13]],
  ])('%s', (_what, turn, want) => { cut(); spoil(turn); save(); expect(rules()).toEqual(want) })
  it('its Undo told by the new kind', () => {
    cut(); save(); rules(); spoil(in149(r => ({ ...r, lbl: r.lbl.replace('LL', 'OL') })))
    expect(globalUndo().ok).toBe(true); expect(rules()).toEqual([13])
  })
})
describe('the part of the day (D4419, D4434)', () => {
  const at = [{ personId: P, date: D(20) }]
  const hours = () => {
    signInAs('saber'); expect(placeApproved(at, '*LL', { remarks: 'Trip' }).approved).toBe(1)
    expect(writeInputs(() => { const r = leave(); delete r.half; r.s = 600; r.e = 660 })).toBe(true); expect(rules()).toEqual([])
  }
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []],
    ['its hours said as a half', r => [{ ...r, lbl: r.lbl.replace('10:00–11:00', 'AM') }], [14]],
    ['its hours not said', r => [{ ...r, lbl: r.lbl.replace(' (10:00–11:00)', '') }], [14]],
    ['its row without them', r => [{ ...r, part: undefined }], [14]],
  ])('leave of set hours deleted: %s', (_what, turn, want) => {
    hours(); spoil(turn); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(leave()), 1) })).toBe(true)
    expect(rules()).toEqual(want)
  })
  it('two halves approved in one press, the afternoon’s line leading to the morning', () => {
    signInAs('saber'); setCell(P, D(20), '*LL'); setCell(P, D(20), 'LL*'); expect(rules()).toEqual([])
    spoil(r => { const am = leaveInputsAt(P, D(20)).find(x => (x as any).half === 'am')!; return [{ ...r, iid: String(am.iid), iids: undefined }] })
    expect(setBidStates(at, 'approved').decided).toBe(2)
    expect(rules()).toEqual([11, 14])
  })
})
describe('a waiting bid that goes', () => {
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told as it is', r => [r], []], ['not marked as gone', r => [{ ...r, fld: undefined, itype: undefined }], [15]],
  ])('taken by an input: %s', (_what, turn, want) => {
    signInAs('saber'); expect(setCell(P, D(20), 'LL')).toBe(true); rules(); spoil(turn)
    expect(writeInputs(() => { INPUTS.push({ iid: 'm', type: 'CCL', people: [{ p: P }], date: 'Jul 20', yr: 2026, allday: true } as any) })).toBe(true)
    expect(rules()).toEqual(want)
  })
  /* (a record of 149's Leave War about a man who is 142's by now; its giver holds rights in 149 alone) */
  it.each<[string, (r: ELogRow) => ELogRow[], number[]]>([
    ['told in 149, whose Leave War it stood in', r => [r], []], ['told in a squadron of neither', r => [{ ...r, u: 'u150' }], [4]], ['told nowhere', () => [], [9, 15]],
  ])('deleted by Kestrel from 149’s Leave War, on a day Osprey is 142’s: %s', (_what, turn, want) => {
    signInAs('kestrel'); openDates(D(15), D(30))
    signInAs('osprey'); expect(setCell('osp9', D(22), 'LL')).toBe(true)
    signInAs('saber'); expect(moveMan('osp9', 'u142')).toMatchObject({ ok: true })
    signInAs('kestrel'); enterSquadron('u149'); rules(); spoil(turn)
    expect(setCell('osp9', D(22), '')).toBe(true)
    expect(rules()).toEqual(want)
  })
})
describe('a record of the war that is no day of his, told nowhere', () => {
  it.each<[string, () => unknown]>([
    ['his grade', () => expect(setPersonGrade(P, gradesList()[0]!.id)).toBe(true)], ['his posting', () => expect(postOut(P, D(24), 'overseas')).toBe(true)],
    ['an award', () => expect(setDayAward(P, D(18), 1, { note: 'Duty' })).toBeNull()],
  ])('%s', (_what, press) => { signInAs('saber'); rules(); spoil(() => []); press(); expect(rules()).toEqual([9]) })
})
