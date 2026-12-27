// @vitest-environment jsdom
/* LEAVE IS KNOWN AGAIN UNDER A NEW ID (D148, D4510). Saber's press cuts, moves or shares out a leave, so on a day it still stands it stands under a
   new id. Hunter then refuses the other leave of that day: the two stand together NOW, so Saber's Undo or Redo goes, as it would had the leave kept its
   id. Every road that gives a leave a new id has its row; a control row is a road that keeps the id, or a day the leave has left. The question behind
   them: test-support/undo-leave-kit.ts. */
import { describe, expect, it } from 'vitest'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { changeAbsenceById, decideRequestById, moveRecords, setCell } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { useMsqWorld } from '../test-support/msq-world'
import { MON, R, SAT, bids, check, day, kept, morning, press, row, said, since } from '../test-support/undo-leave-kit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()
const FRI = '2026-07-17', SUN = '2026-07-19'
const on = (n: string, d: string) => leaveInputsAt(R, d).find((x: any) => String(x.remarks).startsWith(n)) as any
const decide = (n: string, to: 'refused' | 'pending' | 'removed') => () => expect(changeAbsenceById(R, SAT, String(on(n, SAT).iid), to)).toBeNull()
const move = (n: string, days: string[], by: number) => () => expect(moveRecords(days.map(date => ({ personId: R, date, id: String(on(n, date).iid), kind: 'absence' as const })), by)).toBe('moved')
const sick = (date: string, h?: [number, number]) => () => expect(writeInputs(() => { INPUTS.unshift({ iid: 'xFluDay', people: [{ p: R }], by: R, at: Date.now(), type: 'ATT C', date, yr: 2026, ...(h ? { allday: false, s: h[0], e: h[1] } : { allday: true }), remarks: 'Flu' } as any) })).toBe(true)
const own = (n: string, change: (x: any) => void) => () => expect(writeInputs(() => change(ownInputOf(row(n), R)))).toBe(true)
const edit = (n: string, change: (x: any) => void) => () => expect(writeInputs(() => change(row(n)))).toBe(true)
const fromFriday = (n: string) => edit(n, x => { x.date = 'Jul 17'; x.endDate = 'Jul 20' })
const reword = (n: string) => edit(n, x => { x.remarks = `${n}!` })
const night = () => expect(writeInputs(() => { INPUTS.unshift({ iid: 'xNight', people: [{ p: R }], by: R, at: Date.now(), type: 'OL', date: 'Jul 17', endDate: 'Jul 20', yr: 2026, allday: false, s: 1200, e: 120, remarks: 'Night' } as any) })).toBe(true)

/* [the road, what Monday holds, set up, his press, which other leave Hunter refuses, Monday then, Monday after the Undo] */
type Road = [string, string, () => void, () => void, string, string, string]
const NONE = () => {}
const BANK = 'Bank 10:00-11:00, Dentist refused *LL'
const NEW_ID: Road[] = [
  ['its Saturday refused', 'Dentist Bank<', NONE, decide('Bank', 'refused'), 'Dentist', BANK, BANK],
  ['its Saturday sent back to pending', 'Dentist Bank<', NONE, decide('Bank', 'pending'), 'Dentist', BANK, BANK],
  ['its Saturday deleted', 'Dentist Bank<', NONE, decide('Bank', 'removed'), 'Dentist', BANK, BANK],
  ['its Saturday moved to Tuesday', 'Dentist Bank<', NONE, move('Bank', [SAT], 3), 'Dentist', BANK, BANK],
  ['all of it moved on by a day', 'Dentist Bank<', NONE, move('Bank', [FRI, SAT, SUN, MON], 1), 'Dentist', BANK, BANK],
  ['a medical on its Saturday', 'Dentist Bank<', NONE, sick('Jul 18'), 'Dentist', BANK, BANK],
  ['a medical over the morning of its Monday: the hours after noon stay', 'Lunch< School', NONE, sick('Jul 20', [570, 690]), 'School', 'Flu medical, Lunch 12:01-14:00, School refused LL*', 'Lunch 10:00-14:00, School refused LL*'],
  ['a medical early on Tuesday, over the tail of its last night', 'Shop', night, sick('Jul 21', [0, 360]), 'Shop', 'Night 20:00-23:59, Shop refused LL*', 'Night 20:00-02:00, Shop refused LL*'],
  ['his part of a shared leave re-worded', 'Dentist Bank&', NONE, own('Bank', x => { x.remarks = 'Bank!' }), 'Dentist', 'Bank! 10:00-11:00, Dentist refused *LL', BANK],
  ['his part of a shared leave given other hours of the morning', 'Dentist Bank&', NONE, own('Bank', x => { x.s = 630; x.e = 690 }), 'Dentist', 'Bank 10:30-11:30, Dentist refused *LL', BANK],
  ['his part of a shared leave made another kind', 'Dentist Bank&', NONE, own('Bank', x => { x.type = 'LL' }), 'Dentist', BANK, BANK],
  ['a medical on the Saturday of a shared leave', 'Dentist Bank&', fromFriday('Bank'), sick('Jul 18'), 'Dentist', BANK, BANK],
]
/* leave across noon is counted in one half and stands in both: it stands beside a refusal of either */
const ACROSS_NOON: Road[] = [
  ['re-worded, the afternoon refused', 'Lunch School', NONE, reword('Lunch'), 'School', 'Lunch! 10:00-14:00, School refused LL*', 'Lunch 10:00-14:00, School refused LL*'],
  ['re-worded, the morning refused', 'Lunch Dentist', NONE, reword('Lunch'), 'Dentist', 'Dentist refused *LL, Lunch! 10:00-14:00', 'Dentist refused *LL, Lunch 10:00-14:00'],
  ['its Saturday refused, and the afternoon of its Monday', 'Lunch< School', NONE, decide('Lunch', 'refused'), 'School', 'Lunch 10:00-14:00, School refused LL*', 'Lunch 10:00-14:00, School refused LL*'],
]
const CONTROLS: Road[] = [
  ['a medical on its Friday: the rest keeps the id', 'Dentist Bank<', NONE, sick('Jul 17'), 'Dentist', BANK, BANK],
  ['re-worded whole', 'Dentist Bank<', NONE, reword('Bank'), 'Dentist', 'Bank! 10:00-11:00, Dentist refused *LL', BANK],
  ['made longer by a day', 'Dentist Bank<', NONE, edit('Bank', x => { x.endDate = 'Jul 21' }), 'Dentist', BANK, BANK],
  ['made another kind', 'Dentist Bank<', NONE, edit('Bank', x => { x.type = 'OL' }), 'Dentist', BANK, BANK],
  ['a bid for Sunday approved, which joins the leave of Saturday and that of Monday', 'Bank Shop', () => {
    press('delete Bank')
    for (const d of [SAT, MON]) { setCell(R, d, '*LL', { remarks: 'Trip' }); expect(decideRequestById(R, d, bids(d)[0]!.id, 'approved')).toBe(true) }
    setCell(R, SUN, '*LL', { remarks: 'Trip' })
  }, () => { const id = String(on('Trip', MON).iid); expect(decideRequestById(R, SUN, bids(SUN)[0]!.id, 'approved')).toBe(true); expect(String(on('Trip', MON).iid), 'one leave now').not.toBe(id) }, 'Shop', 'Shop refused LL*, Trip am', 'Shop refused LL*, Trip am'],
]
const undoGoes = ([, holds, set, does, other, now, after]: Road) => {
  morning(holds); set(); does(); since(`Hunter: refuse ${other}`); expect(day(), 'they stand together now').toBe(now)
  expect(`${said(globalUndo())} | ${day()}`).toBe(`goes | ${after}`)
}
const redoGoes = ([, holds, set, does, other, now, after]: Road) => {
  morning(holds); set(); does(); expect(said(globalUndo())).toBe('goes'); since(`Hunter: refuse ${other}`); expect(day(), 'they stand together now').toBe(after)
  expect(`${said(globalRedo())} | ${day()}`).toBe(`goes | ${now}`)
}
describe('the other leave of the day refused since, his Undo goes', () => {
  it.each(NEW_ID)('%s', (...r) => undoGoes(r))
  it.each(ACROSS_NOON)('leave across noon: %s', (...r) => undoGoes(r))
  it.each(CONTROLS)('control: %s', (...r) => undoGoes(r))
})
describe('his Undo, the other leave of the day refused since, his Redo goes', () => {
  it.each(NEW_ID)('%s', (...r) => redoGoes(r))
  it.each(ACROSS_NOON)('leave across noon: %s', (...r) => redoGoes(r))
  it.each(CONTROLS)('control: %s', (...r) => redoGoes(r))
})

describe('the leave stands elsewhere now: it does not go back beside a refusal made since', () => {
  it.each<[string, string, () => void, string]>([
    ['his part of a shared leave put on the afternoon', 'Dentist Bank&', own('Bank', x => { x.s = 840; x.e = 900 }), 'Dentist'],
    ['all of it moved to the days after', 'Dentist Bank<', move('Bank', [FRI, SAT, SUN, MON], 4), 'Dentist'],
    ['a medical has its morning, and the refusal is of the morning', 'Dentist Lunch<', sick('Jul 20', [570, 690]), 'Dentist'],
    ['leave across noon put on the afternoon', 'Dentist Lunch', edit('Lunch', x => { x.s = 780 }), 'Dentist'],
  ])('%s', (_what, holds, does, other) => {
    morning(holds); does(); since(`Hunter: refuse ${other}`); check(globalUndo(), 'Hunter refused', kept())
  })
})
