// @vitest-environment jsdom
/* ONE SQUADRON (D148, D4093, D4510, D4568, D4590; docs/undo-contract.md section 4). Saber cuts, moves or re-words a leave of Ranger's, takes it back, and the
   other leave of that day is refused. By another admin: the leave stands beside that refusal already, so the Redo goes, though it would give the leave a new
   id. By Saber himself: his own new change has ended his Redo (D4590). More roads with others pressing: undo-leave-pieces.test.ts. */
import { describe, expect, it } from 'vitest'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { changeAbsenceById, clearCells, moveRecords, placeApproved, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { WHOM, act, redoOver } from '../test-support/by-whom'
import { useMsqWorld } from '../test-support/msq-world'
import { MON, R, SAT, TUE, day, morning, press, row, said } from '../test-support/undo-leave-kit'
import { globalRedo, globalUndo, undoState } from '../undo'
import { writeInputs } from './store'

useMsqWorld()
const FRI = '2026-07-17', SUN = '2026-07-19'
const idOn = (n: string, d: string) => String((leaveInputsAt(R, d) as any[]).find(x => String(x.remarks).startsWith(n)).iid)
const decide = (to: 'refused' | 'pending' | 'removed') => () => expect(changeAbsenceById(R, SAT, idOn('Bank', SAT), to)).toBeNull()
const move = (days: string[], by: number) => () => expect(moveRecords(days.map(date => ({ personId: R, date, id: idOn('Bank', date), kind: 'absence' as const })), by)).toBe('moved')
const sick = (date: string, h?: [number, number]) => () => expect(writeInputs(() => { INPUTS.unshift({ iid: 'xFluDay', people: [{ p: R }], by: R, at: Date.now(), type: 'ATT C', date, yr: 2026, ...(h ? { allday: false, s: h[0], e: h[1] } : { allday: true }), remarks: 'Flu' } as any) })).toBe(true)
const own = (change: (x: any) => void) => () => expect(writeInputs(() => change(ownInputOf(row('Bank'), R)))).toBe(true)
const reword = () => expect(writeInputs(() => { row('Lunch').remarks = 'Lunch!' })).toBe(true)

describe.each(WHOM)('his press, his Undo, the other leave of that day refused %s, his Redo: it goes, or his own refusal has ended it', who => {
  /* [the road, what Monday holds, his press, which other leave he refuses, Monday after the Redo] */
  const BANK = 'Bank 10:00-11:00, Dentist refused *LL'
  it.each<[string, string, () => void, string, string]>([
    ['its Saturday refused', 'Dentist Bank<', decide('refused'), 'Dentist', BANK],
    ['its Saturday sent back to pending', 'Dentist Bank<', decide('pending'), 'Dentist', BANK],
    ['its Saturday deleted', 'Dentist Bank<', decide('removed'), 'Dentist', BANK],
    ['its Saturday moved to Tuesday', 'Dentist Bank<', move([SAT], 3), 'Dentist', BANK],
    ['all of it moved on by a day', 'Dentist Bank<', move([FRI, SAT, SUN, MON], 1), 'Dentist', BANK],
    ['a medical on its Saturday', 'Dentist Bank<', sick('Jul 18'), 'Dentist', BANK],
    ['Ranger’s part of a shared leave re-worded', 'Dentist Bank&', own(x => { x.remarks = 'Bank!' }), 'Dentist', 'Bank! 10:00-11:00, Dentist refused *LL'],
    ['Ranger’s part of a shared leave given other hours', 'Dentist Bank&', own(x => { x.s = 630; x.e = 690 }), 'Dentist', 'Bank 10:30-11:30, Dentist refused *LL'],
    ['a medical over the morning of leave across noon', 'Lunch< School', sick('Jul 20', [570, 690]), 'School', 'Flu medical, Lunch 12:01-14:00, School refused LL*'],
    ['leave across noon re-worded, and the afternoon refused', 'Lunch School', reword, 'School', 'Lunch! 10:00-14:00, School refused LL*'],
  ])('%s', (_road, holds, does, other, then) => {
    morning(holds); does(); expect(said(globalUndo())).toBe('goes'); act(who, () => press(`refuse ${other}`)); if (redoOver(who)) return
    expect(undoState().canRedo).toBe(true)
    expect(`${said(globalRedo())} | ${day()}`).toBe(`goes | ${then}`)
  })
})

/* What is in the way is back by his own Undo. Another admin's word on the Tuesday is no matter to it: it is his own, so the Redo waits for him and is never passed over for good. */
describe.each(WHOM)('two days deleted in the drag window, a bid on the Monday, both undone, the Tuesday’s leave re-worded %s, his Redo of the bid', who => {
  const OWN = 'You changed this somewhere else after this action — it can’t be undone now.'
  const start = () => {
    morning(''); for (const [date, remarks] of [[MON, 'Bank'], [TUE, 'Other']] as const) expect(placeApproved([{ personId: R, date }], 'LL', { remarks }).approved).toBe(1)
    expect(clearCells([MON, TUE].map(date => ({ personId: R, date }))).written).toBe(2); expect(setCell(R, MON, '*LL', { remarks: 'New' })).toBe(true)
    expect([said(globalUndo()), said(globalUndo())]).toEqual(['goes', 'goes']); act(who, () => press('word Other'))
  }
  it('it is said to be his own, at each press', () => { start(); if (redoOver(who)) return; expect([said(globalRedo()), said(globalRedo())]).toEqual([OWN, OWN]); expect(undoState().canRedo).toBe(true) })
  it('once the Monday’s leave is deleted, by another admin too, the bid comes back', () => { start(); if (redoOver(who)) return; globalRedo(); act(who, () => press('delete Bank')); expect(`${said(globalRedo())} | ${day()}`).toBe('goes | New pending *LL') })
})

it.each(WHOM)('a medical filed %s in the way of his Redo of leave: the sentence ends with a full stop', who => {
  morning(''); press('file Trip 10:00-11:00'); expect(said(globalUndo())).toBe('goes'); act(who, () => press('sick Flu 10:30-11:30')); if (redoOver(who)) return
  expect(said(globalRedo())).toMatch(/^Ranger is on ATT C on 20 Jul .*leave can't go over a medical[.]$/)
})
