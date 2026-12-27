// @vitest-environment jsdom
/* NO OIL FOR SOMEONE DELETED, ON OR AFTER THE DAY OF THE DELETE (the look-back's R1-3; D299, D321, D4491). A drag across his row,
   past that day, gave him awards on days he had left, and Undo then Redo put them back. The first test is the look-back's own,
   as saved (docs/superpowers/briefs/2026-12-13-c389-look-back/tests/R1-3.test.ts); the rest are the plan's neighbours
   (docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md §3). The drag window's own press: ui/draggrantoil.test.tsx. */
import { expect, it } from 'vitest'
import { ACCT, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { ownershipViolation } from '../state/perms'
import { oilNoneWords, oilPartWords, type OilPartGiven } from './engine/oilleft'
import { awardsOnDay, getState, grantOilDays, grantOil, grantTo, setDayAward, updateLedgerEntry } from '../leavewar/state/store'
import { deletePerson } from '../state/person-delete'
import { notify } from '../state/store'
import { globalUndo, globalRedo, undoMark } from '../undo'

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

/* ---- the neighbours (the plan's §3) ---- */
const D = ['2026-07-14', '2026-07-15', '2026-07-16']
const at = (ids: readonly string[], dates: readonly string[] = D) => ids.flatMap(personId => dates.map(date => ({ personId, date })))
const n = (id: string, dates: readonly string[] = D) => dates.map(d => awardsOnDay(id, d).length)
const cs = (id: string) => String((PEOPLE as any)[id].cs)
const SEVEN = () => getState().people.map(p => p.id).filter(id => id !== PID.ranger && id !== PID.hunter && (PEOPLE as any)[id] && !(PEOPLE as any)[id].deleted).slice(0, 7)

it('D4491 — eight people, three days, one deleted on the second: 22 awards, the note, one Undo, one Redo', () => {
  signInAs('hunter')
  const seven = SEVEN(), all = [...seven, PID.ranger]
  expect(seven).toHaveLength(7)
  expect(deletePerson(PID.ranger)).toBeNull()
  const was = all.map(id => n(id))
  const answer = grantOilDays(at(all), 1)
  expect(answer).toMatchObject({ left: [{ personId: PID.ranger, from: D[1], dates: [D[1], D[2]] }] })
  expect(oilPartWords(answer as OilPartGiven)).toBe('OIL granted, except to Ranger on 15–16 Jul. Ranger was deleted from 15 Jul.')
  const now = () => all.map((id, i) => n(id).map((x, j) => x - was[i]![j]!))
  const given = [...seven.map(() => [1, 1, 1]), [1, 0, 0]]
  expect(now()).toEqual(given)
  expect(globalUndo().ok).toBe(true)
  expect(now().flat().every(x => x === 0), 'the note’s Undo takes back all of it').toBe(true)
  expect(globalRedo().ok).toBe(true)
  expect(now()).toEqual(given)
})

it('only his row dragged: the days before are given and named; his barred days alone are refused, nothing written', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const answer = grantOilDays(at([PID.ranger]), 1)
  expect(oilPartWords(answer as OilPartGiven)).toBe('OIL granted for 14 Jul only. Ranger was deleted from 15 Jul.')
  const step = undoMark()
  expect(grantOilDays(at([PID.ranger], D.slice(1)), 1)).toBe('Blocked: Ranger was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul.')
  expect(undoMark(), 'no step made').toBe(step)
})

it('two deleted on different days, and on one day: everyone is named', () => {
  signInAs('hunter')
  const [, other, hex] = SEVEN()
  expect(deletePerson(PID.ranger)).toBeNull()
  expect(deletePerson(hex!, D[2])).toBeNull()
  const answer = grantOilDays(at([hex!, PID.ranger, other!]), 1)
  expect(oilPartWords(answer as OilPartGiven)).toBe(`OIL granted, except to 2 deleted people: ${cs(hex!)} from 16 Jul, Ranger from 15 Jul`)
  const l = (callsign: string, from: string) => ({ personId: callsign, callsign, from, dates: [D[2]!] })
  expect(oilPartWords({ left: [l('Hex', D[1]!), l('Ranger', D[1]!)], gaveDates: D, gavePeople: ['x'] })).toBe('OIL granted, except to 2 deleted people: Hex and Ranger from 15 Jul')
  expect(oilNoneWords([l('Hex', D[1]!), l('Ranger', D[2]!)])).toBe('Blocked: Hex was deleted from 15 Jul and Ranger from 16 Jul. Nothing was saved. Pick only earlier days.')
  expect(oilNoneWords([l('Hex', D[1]!), l('Ranger', D[1]!)])).toBe('Blocked: Hex and Ranger were deleted from 15 Jul. Nothing was saved. Pick only earlier days.')
})

it('an award given before the delete and undone never comes back by Redo; one taken away after it never by Undo', () => {
  signInAs('hunter')
  const other = SEVEN()[0]!, was = n(other)
  expect(grantOilDays(at([PID.ranger, other]), 1)).toBeNull()
  expect(globalUndo().ok).toBe(true)
  expect(deletePerson(PID.ranger)).toBeNull()
  globalRedo()
  expect(n(PID.ranger)).toEqual([0, 0, 0])
  expect(n(other), 'the step is passed over whole').toEqual(was)
})

it('the save check refuses a forged award in either store, lets a removal, a correction and an earlier day pass', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  notify()
  const e = (over: any = {}) => ({ id: 'forged', personId: PID.ranger, counter: 'oil', amount: 1, date: D[1], reason: 'x', approvedBy: 'Hunter', ...over })
  const env = (collection: string, after: any, before: any = null): any => ({
    type: 'lw.award', scope: { module: 'lw' }, origin: 'user', actor: { id: ACCT.hunter, personId: PID.hunter, role: 'admin' },
    changes: [{ store: 'lw', collection, id: collection === 'lwx.ledger' ? 'u149/forged' : 'forged', op: after ? 'put' : 'delete', before, after }] })
  const says = (x: any) => String(ownershipViolation(x) ?? '')
  expect(says(env('lw.ledger', e()))).toMatch(/deleted by then/)
  expect(says(env('lwx.ledger', e()))).toMatch(/deleted by then/)
  expect(says({ ...env('lw.ledger', e()), actor: { id: 'app', personId: null, role: 'system' } }), 'the app itself too').toMatch(/deleted by then/)
  expect(says(env('lw.ledger', null, e()))).not.toMatch(/deleted by then/)
  expect(says(env('lw.ledger', e({ amount: -1 })))).not.toMatch(/deleted by then/)
  expect(says(env('lw.ledger', e({ date: D[0] })))).not.toMatch(/deleted by then/)
  expect(says(env('lw.ledger', e({ personId: PID.hunter })))).not.toMatch(/deleted by then/)
})

it('a correction for him is still allowed, and a member is refused as before', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  expect(grantTo([PID.ranger], 'oil', -1, D[2]!, 'Correction')).toBeNull()
  signInAs('osprey')
  expect(grantOilDays(at([PID.hunter]), 1)).toBe('Only an admin can enter OIL')
})
