// @vitest-environment jsdom
/* A RECORD MADE OUT OF ANOTHER TAKES A PLACE OF ITS OWN IN THE LIST (command/ord.ts; D148). Every input carries its place, `ord`, and a copy that
   kept the one it was made from stood in the list out of its turn: another man's leave was given a new place instead, in the same press, and
   that was a change of it. Once somebody had since changed that leave, the press could no longer be undone, though nothing it had touched
   had changed (a blind read, 25 Dec 26). Asked here of every body that makes one record out of another: a move, a leave cut in two, a
   medical cut out of leave, and the two that split a medical entry. Saber, the master admin, presses; Hunter is 142's other admin, on a device
   of his own. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { deriveActor } from '../command'
import { commitAs, commandStream } from '../command/commit'
import { INPUTS, holds } from '../engine/inputs'
import { writeInputs } from '../state/store'
import { applyMedPlan, mintMedSegments } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { changeAbsenceById, moveRecords, openDates, placeApproved, setBidStates } from './state/store'
import { leaveInputsAt } from './sync'

useMsqWorld()
afterEach(() => { vi.restoreAllMocks() })
/* two records of one place are told apart by their ids, which are the moment and a number drawn (engine/newid.ts). The moment stands still here, so
   a case that needs the ids in an order draws the numbers from low, or from high, up */
/* (an id stands in the order it was made, by the clock of the device that made it, D4882: so these come from devices whose clocks differ) */
const idsFrom = (low: number) => { let n = 0; vi.spyOn(Date, 'now').mockImplementation(() => 1_783_900_000_000 + Math.round(low * 1e6) + ++n) }
const R = 'bane', H = 'prowler'
const D = (n: number) => `2026-07-${n}`
const leaveOf = (p: string, day: number) => leaveInputsAt(p, D(day))[0] as any
let hunter: ReturnType<typeof deriveActor>
const world = () => { signInAs('hunter'); hunter = deriveActor(); signInAs('saber'); expect(openDates(D(13), D(31))).toBe('set') }
const place = (p: string, days: number[]) => expect(placeApproved(days.map(n => ({ personId: p, date: D(n) })), 'LL', { remarks: p }).approved).toBe(days.length)
/** Hunter, from his own device, refuses one man's leave of a day */
const hunterRefuses = (p: string, day: number) =>
  expect(commitAs({ type: 'lw.decide', scope: { module: 'lw' }, apply: () => { expect(changeAbsenceById(p, D(day), String(leaveOf(p, day).iid), 'refused')).toBeNull() } } as any, { actor: hunter, origin: 'remote' })).toMatchObject({ ok: true })
/** the inputs the last command wrote */
const wrote = () => { const s = commandStream(); return s[s.length - 1]!.changes.filter(c => c.collection === 'inputs' && c.id !== '__order').map(c => String(c.id)) }
/** every input's place, each its own */
const ownPlaces = () => { const ords = INPUTS.map((x: any) => x.ord); expect(new Set(ords).size, 'no two inputs in one place').toBe(ords.length) }

describe('one leave moved to another day', () => {
  it.each([['another man’s leave filed after it', [R, H]], ['another man’s leave filed before it', [H, R]]])('%s: not written by the move, and refused by Hunter since, no bar to its Undo', (_what, order) => {
    world(); for (const p of order) place(p, [p === R ? 22 : 28])
    const his = String(leaveOf(H, 28).iid)
    expect(moveRecords([{ personId: R, date: D(22), id: String(leaveOf(R, 22).iid), kind: 'absence' }], 1)).toBe('moved')
    expect(wrote()).not.toContain(his); ownPlaces()
    hunterRefuses(H, 28)
    expect(globalUndo()).toMatchObject({ ok: true })
    expect(leaveInputsAt(R, D(22))).toHaveLength(1)
  })
  it.each([['of the same man, another day', R, 27], ['of another man', H, 28]] as const)('Hunter refuses other leave, %s, after the Undo: the Redo goes', (_what, p, day) => {
    world(); place(R, [22]); place(p, [day])
    expect(moveRecords([{ personId: R, date: D(22), id: String(leaveOf(R, 22).iid), kind: 'absence' }], 1)).toBe('moved')
    expect(globalUndo()).toMatchObject({ ok: true })
    hunterRefuses(p, day)
    expect(globalRedo()).toMatchObject({ ok: true })
    expect(leaveInputsAt(R, D(23))).toHaveLength(1)
  })
})

/* a leave cut in two keeps the first part's id and place; the second is a record of its own, right after it. With the one place for both, and
   a third part whose id fell between theirs, nothing fitted between two equal places, and EVERY input of everybody was numbered afresh */
describe('one leave of 20 to 26 Jul with days refused out of it', () => {
  const refuse = (day: number) => expect(setBidStates([{ personId: R, date: D(day) }], 'refused')).toMatchObject({ decided: 1 })
  /* (the ids in the order: the first part's, the third's, the second's) */
  const cutTwice = () => {
    world(); idsFrom(0.1); place(R, [20, 21, 22, 23, 24, 25, 26]); place(H, [28])
    idsFrom(0.9); refuse(22); idsFrom(0.5); refuse(24)
    const ids = [20, 23, 25].map(n => String(leaveOf(R, n).iid))
    expect([ids[0]! < ids[2]!, ids[2]! < ids[1]!], 'the premise').toEqual([true, true])
    return ids
  }
  it('the 22nd, then the 24th: the parts stand in the order of their days, each in a place of its own, and no other input is written', () => {
    const ids = cutTwice()
    expect(wrote().sort()).toEqual([ids[1], ids[2]].sort()); ownPlaces()
    expect(INPUTS.filter(x => ids.includes(String(x.iid))).map(x => x.date)).toEqual(['Jul 20', 'Jul 23', 'Jul 25'])
  })
  it('…and once Hunter has refused other leave since, his Undo of it goes', () => {
    cutTwice(); hunterRefuses(H, 28)
    expect(globalUndo()).toMatchObject({ ok: true })
  })
  it('a medical filed over its 23rd: the same', () => {
    world(); idsFrom(0.1); place(R, [20, 21, 22, 23, 24, 25, 26]); place(H, [28]); const his = String(leaveOf(H, 28).iid)
    idsFrom(0.9); expect(writeInputs(() => { INPUTS.unshift({ iid: 'med', people: [{ p: R }], date: 'Jul 23', yr: 2026, allday: true, type: 'ATT C' } as any) })).toBe(true)
    expect(INPUTS.filter(x => holds(x, R) && x.type === 'LL'), 'the premise: cut in two').toHaveLength(2)
    expect(wrote()).not.toContain(his); ownPlaces()
  })
})

describe('a medical entry split by another', () => {
  const ord = (n: number) => 20260700 + n
  /* (another man's entry right after it, the last in the list; and one filed since, which goes in before everything: the places no longer
     count up from the first, and a list numbered afresh gives everybody a new one) */
  const file = () => {
    world()
    expect(writeInputs(() => { for (const [iid, p] of [['a-med', R], ['his', H]] as const) INPUTS.push({ iid, people: [{ p }], date: 'Jul 13', endDate: 'Jul 20', yr: 2026, allday: true, type: 'ATT C' } as any) })).toBe(true)
    expect(writeInputs(() => { INPUTS.unshift({ iid: 'since', people: [{ p: H }], date: 'Jul 29', yr: 2026, allday: true, type: 'Meeting' } as any) })).toBe(true)
    return INPUTS.find(x => x.iid === 'a-med') as any
  }
  it.each<[string, (r: any) => void]>([
    ['its middle taken, the rest going on as an entry of its own', r => { applyMedPlan([{ row: r, action: 'trim', newEndOrd: ord(14), tail: { startOrd: ord(17), endOrd: ord(20) } }]) }],
    ['its middle given up, the piece after it an entry of its own', r => { r.endDate = 'Jul 14'; mintMedSegments(r, [{ startOrd: ord(17), endOrd: ord(20) }]) }],
  ])('%s: another man’s entry is not written', (_what, split) => {
    const r = file()
    expect(writeInputs(() => split(r))).toBe(true)
    const both = INPUTS.filter(x => holds(x, R) && x.type === 'ATT C').map(x => String(x.iid))
    expect(both, 'the premise: two entries').toHaveLength(2)
    expect(wrote().sort()).toEqual(both.sort()); ownPlaces()
  })
})
