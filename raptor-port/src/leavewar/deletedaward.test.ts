// @vitest-environment jsdom
/* NO OIL FOR SOMEONE DELETED, ON OR AFTER THE DAY OF THE DELETE (the look-back's R1-3; D299, D321, D4491). A drag across his row,
   past that day, gave him awards on days he had left, and Undo then Redo put them back. The first test is the look-back's own,
   as saved (docs/superpowers/briefs/2026-12-13-c389-look-back/tests/R1-3.test.ts); the rest are the plan's neighbours
   (docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md §3). The drag window's own press: ui/draggrantoil.test.tsx. */
import { expect, it } from 'vitest'
import { ACCT, PID, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { PEOPLE, deletedSince } from '../engine/people'
import { ownershipViolation } from '../state/perms'
import { oilNoneWords, oilPartWords, type OilPartGiven } from './engine/oilleft'
import { awardsOnDay, clearCells, getState, grantOilDays, grantOil, grantTo, setDayAward, setWarDeletedProbe, updateLedgerEntry } from '../leavewar/state/store'
import { postOut, runPoOutcomes, setWarWorldDoor } from '../leavewar/sync'
import { setConflictChecker } from '../command'
import { deletePerson, deletedRestoreProblem } from '../state/person-delete'
import { notify } from '../state/store'
import { globalUndo, globalRedo, undoMark, undoState } from '../undo'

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

/* ---- how he left, and whose man he is ---- */
const RUN = (from: string) => { expect(postOut(PID.ranger, from, 'delete')).toBe(true); runPoOutcomes(); notify() }

it('a Delete posting that has run bars him from the day it ran; one still to come bars nothing', () => {
  signInAs('hunter')
  RUN('2026-07-20')
  expect((PEOPLE as any)[PID.ranger].deleted, 'still to come').toBeFalsy()
  expect(grantOilDays(at([PID.ranger], ['2026-07-14', '2026-07-22']), 1), 'a posting not yet run').toBeNull()
  expect(n(PID.ranger, ['2026-07-14', '2026-07-22'])).toEqual([1, 1])

  RUN('2026-07-12')
  expect((PEOPLE as any)[PID.ranger], 'it ran today').toMatchObject({ deleted: true, deletedFrom: D[1] })
  const days = ['2026-07-11', '2026-07-13', ...D], was = n(PID.ranger, days)
  expect(grantOilDays(at([PID.ranger], days), 1)).toMatchObject({ left: [{ personId: PID.ranger, from: D[1], dates: [D[1], D[2]] }] })
  expect(n(PID.ranger, days).map((x, i) => x - was[i]!), 'the days after his posting and before his delete too').toEqual([1, 1, 1, 0, 0])
})

it('D321 — posted out on 1 Jul, deleted on 15 Jul: OIL for 10 Jul may still be given, by any door', () => {
  signInAs('hunter')
  expect(postOut(PID.ranger, '2026-07-01', 'overseas')).toBe(true); runPoOutcomes(); notify()
  expect(deletePerson(PID.ranger)).toBeNull()
  expect(grantOilDays(at([PID.ranger], ['2026-07-10']), 1)).toBeNull()
  expect(setDayAward(PID.ranger, '2026-07-11', 0.5)).toBeNull()
  expect(grantOil([PID.ranger], 1, '2026-07-09', 'Duty')).toBeNull()
  expect(n(PID.ranger, ['2026-07-09', '2026-07-10', '2026-07-11'])).toEqual([1, 1, 1])
  expect(setDayAward(PID.ranger, D[1]!, 0.5)).toBe('Blocked: Ranger was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul.')
})

it('awards taken away in one press before the delete do not come back by Undo after it, his or anyone’s', () => {
  signInAs('hunter')
  const other = SEVEN()[0]!, FRI = '2026-07-17', cells = at([PID.ranger, other], [FRI])
  expect(grantOilDays(cells, 1)).toBeNull()
  const ids = [PID.ranger, other].flatMap(id => awardsOnDay(id, FRI).map(a => a.id))
  expect(ids).toHaveLength(2)
  clearCells(cells, ids)
  expect([n(PID.ranger, [FRI]), n(other, [FRI])], 'both taken away').toEqual([[0], [0]])
  expect(deletePerson(PID.ranger)).toBeNull()
  globalUndo()
  expect(n(PID.ranger, [FRI]), 'never his').toEqual([0])
  expect(n(other, [FRI]), 'the step is passed over whole').toEqual([0])
})

it('149’s admin and 149’s own deleted man: the same, on 149’s war', () => {
  signInAs('kestrel')
  expect(deletePerson(PID.osprey)).toBeNull()
  expect(grantOilDays(at([PID.osprey, PID.kestrel]), 1)).toMatchObject({ left: [{ personId: PID.osprey, from: D[1], dates: [D[1], D[2]] }] })
  expect([n(PID.osprey), n(PID.kestrel)]).toEqual([[1, 0, 0], [1, 1, 1]])
})

it('one war alone on the page: the door and the save check still refuse', () => {
  setWarWorldDoor(null)
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  expect(setDayAward(PID.ranger, D[1]!, 1)).toMatch(/^Blocked: Ranger was deleted/)
  const after = { id: 'forged', personId: PID.ranger, counter: 'oil', amount: 1, date: D[1], reason: 'x', approvedBy: 'Hunter' }
  const env: any = { type: 'lw.award', scope: { module: 'lw' }, origin: 'user', actor: { id: ACCT.hunter, personId: PID.hunter, role: 'admin' },
    changes: [{ store: 'lw', collection: 'lw.ledger', id: 'forged', op: 'put', before: null, after }] }
  expect(String(ownershipViolation(env) ?? '')).toMatch(/deleted by then/)
})

it('the last check takes a part-given grant back: nothing is given, and no note may say it was', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const other = SEVEN()[0]!, was = [n(PID.ranger), n(other)]
  setConflictChecker(() => 'someone else changed it first')
  expect(grantOilDays(at([PID.ranger, other]), 1)).toBe('This change could not be saved.')
  expect([n(PID.ranger), n(other)]).toEqual(was)
})

/* ---- the gaps the break tests found (28 Dec 26): each fails when the one line it names is taken out ---- */
const GONE = { ranger: 'Blocked: Ranger was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul.' }

it('his barred days are taken out before any other check: one in no war does not cost everyone else theirs', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const other = SEVEN()[0]!, was = n(other), FAR = '2031-01-06'
  expect(grantOilDays([{ personId: other, date: FAR }], 1), 'the day is in no war').toBe('A day picked is in no war')
  expect(grantOilDays([...at([other]), { personId: PID.ranger, date: FAR }], 1)).toMatchObject({ left: [{ personId: PID.ranger, dates: [FAR] }] })
  expect(n(other).map((x, i) => x - was[i]!)).toEqual([1, 1, 1])
})

it('the tracker’s grant to several asks of each of them, not of the first alone, and gives nobody anything', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const other = SEVEN()[0]!, was = n(other)
  expect(grantOil([other, PID.ranger], 1, D[1]!, 'Duty')).toBe(GONE.ranger)
  expect([n(other), n(PID.ranger)]).toEqual([was, [0, 0, 0]])
})

it('another pool’s credit after his delete is as it was: given, changed, undone and redone', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const his = (counter: string) => getState().ledger.filter(e => e.personId === PID.ranger && e.counter === counter && e.date === D[2]).map(e => e.amount)
  expect(grantTo([PID.ranger], 'ccl', 2, D[2]!, 'Late entry')).toBeNull()
  expect(his('ccl')).toEqual([2])
  const id = getState().ledger.find(e => e.personId === PID.ranger && e.counter === 'ccl' && e.date === D[2])!.id
  expect(updateLedgerEntry(id, { amount: 3 })).toBeNull()
  expect(his('ccl')).toEqual([3])
  for (const [go, reads] of [[globalUndo, [2]], [globalUndo, []], [globalRedo, [2]], [globalRedo, [3]]] as const) {
    expect(go().ok).toBe(true)
    expect(his('ccl')).toEqual(reads)
  }
})

it('a correction of his OIL after his delete is as it was: given, changed, undone and redone', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const his = () => getState().ledger.filter(e => e.personId === PID.ranger && e.counter === 'oil' && e.date === D[2]).map(e => e.amount)
  expect(grantTo([PID.ranger], 'oil', -1, D[2]!, 'Correction')).toBeNull()
  const id = getState().ledger.find(e => e.personId === PID.ranger && e.counter === 'oil' && e.date === D[2])!.id
  expect(updateLedgerEntry(id, { amount: -2 })).toBeNull()
  expect(his()).toEqual([-2])
  for (const [go, reads] of [[globalUndo, [-1]], [globalUndo, []], [globalRedo, [-1]], [globalRedo, [-2]]] as const) {
    expect(go().ok).toBe(true)
    expect(his()).toEqual(reads)
  }
})

/* a change made by hand, asked of the save check itself: what no door of the app sends, or sends only with a door's own refusal gone */
const forged = (changes: any[]): string => String(ownershipViolation({
  type: 'lw.award', scope: { module: 'lw' }, origin: 'user', actor: { id: ACCT.hunter, personId: PID.hunter, role: 'admin' }, changes } as any) ?? '')
const award = (over: any = {}) => ({ id: 'forged', personId: PID.ranger, counter: 'oil', amount: 1, date: D[1], reason: 'x', approvedBy: 'Hunter', ...over })
const put = (after: any, before: any = null) => ({ store: 'lw', collection: 'lw.ledger', id: 'forged', op: 'put', before, after })

it('the save check asks of an OIL award alone, and passes an entry left exactly as it was', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  notify()
  expect(forged([put(award(), award({ reason: 'before' }))]), 'changed: refused').toMatch(/deleted by then/)
  expect(forged([put(award(), award())]), 'left as it was').not.toMatch(/deleted by then/)
  expect(forged([put(award({ counter: 'ccl' }))]), 'another pool').not.toMatch(/deleted by then/)
})

it('the save check reads his delete from the rows as saved and as the same command leaves them, never from memory', () => {
  signInAs('hunter')
  const p = (PEOPLE as any)[PID.ranger], row = JSON.parse(JSON.stringify(p))
  const gone = { ...row, deleted: true, deletedFrom: D[1] }
  expect(forged([put(award())]), 'nobody deleted').not.toMatch(/deleted by then/)
  expect(forged([{ store: 'raptor', collection: 'people', id: PID.ranger, op: 'put', before: row, after: gone }, put(award())]), 'deleted by the command that gives it').toMatch(/deleted by then/)
  try {
    Object.assign(p, { deleted: true, deletedFrom: D[1] })
    expect(forged([put(award())]), 'a mark in memory that nobody saved').not.toMatch(/deleted by then/)
  } finally { delete p.deleted; delete p.deletedFrom }
})

it('three deleted on one day: the names read as a list', () => {
  const l = (callsign: string) => ({ personId: callsign, callsign, from: D[1]!, dates: [D[2]!] })
  const three = [l('Hex'), l('Ranger'), l('Piston')]
  expect(oilPartWords({ left: three, gaveDates: D, gavePeople: ['x'] })).toBe('OIL granted, except to 3 deleted people: Hex, Ranger and Piston from 15 Jul')
  expect(oilNoneWords(three)).toBe('Blocked: Hex, Ranger and Piston were deleted from 15 Jul. Nothing was saved. Pick only earlier days.')
})

/* the save check stands behind each door and behind Undo, and would refuse the same things in words that tell him nothing, so what is
   asked here is what only the door, or only Undo's own check, does: its words, and a step passed over before it is pressed */
it('an award’s edit asks of him too: refused from his delete on in the window’s own words, let through on an earlier day', () => {
  signInAs('hunter')
  expect(grantOilDays(at([PID.ranger], [D[0]!, D[1]!]), 1)).toBeNull()
  const [early, late] = [D[0]!, D[1]!].map(d => awardsOnDay(PID.ranger, d)[0]!.id)
  /* the delete takes the later one away, so none stands there today: his day is handed to the store as sync.ts hands it, the award still there */
  setWarDeletedProbe(pid => (pid === PID.ranger ? D[1]! : null))
  try {
    expect(updateLedgerEntry(late!, { amount: 0.5 })).toBe(GONE.ranger)
    expect(updateLedgerEntry(early!, { amount: 0.5 })).toBeNull()
    expect([D[0]!, D[1]!].map(d => awardsOnDay(PID.ranger, d)[0]!.amount)).toEqual([0.5, 1])
  } finally { setWarDeletedProbe(deletedSince) }
})

/* a delete made by hand ends every Redo, so only a Delete posting that runs by itself at midnight leaves one standing */
it('a Redo left standing over midnight, when his Delete posting runs, is passed over and says why', () => {
  const why = 'Ranger has been deleted — that change can\'t be undone', other = SEVEN()[0]!, cells = at([PID.ranger, other], [D[2]!])
  signInAs('hunter')
  expect(postOut(PID.ranger, D[2]!, 'delete')).toBe(true)
  expect(grantOilDays(cells, 1)).toBeNull()
  expect(globalUndo().ok).toBe(true)
  expect(undoState().canRedo).toBe(true)
  pastMidnight()
  expect((PEOPLE as any)[PID.ranger]).toMatchObject({ deleted: true, deletedFrom: D[2] })
  expect(undoState()).toMatchObject({ canRedo: false, redoWhy: why })
  expect(globalRedo()).toEqual({ ok: false, reason: why })
  expect([n(PID.ranger, [D[2]!]), n(other, [D[2]!])]).toEqual([[0], [0]])
})

it('an Undo that would bring his award back is passed over before it is pressed, never offered and then refused', () => {
  signInAs('hunter')
  const cells = at([PID.ranger], [D[2]!])
  expect(grantOilDays(cells, 1)).toBeNull()
  clearCells(cells, awardsOnDay(PID.ranger, D[2]!).map(a => a.id))
  expect(undoState().undoLabel).toBe('removing Ranger’s OIL award')
  expect(deletePerson(PID.ranger)).toBeNull()
  expect(undoState().undoLabel).not.toBe('removing Ranger’s OIL award')
  globalUndo()
  expect(n(PID.ranger, [D[2]!])).toEqual([0])
})

for (const collection of ['lw.ledger', 'lwx.ledger']) it(`Undo's own check, asked of ${collection}: his OIL award from the delete on, and nothing else of his`, () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const back = (over: any = {}) => deletedRestoreProblem([{ op: 'put', collection, id: 'forged', before: null, after: award(over) }], 'undo', 'lw', 'lw.award')
  for (const date of [D[1], D[2]]) expect(back({ date }), date).toMatch(/^Ranger has been deleted/)
  expect(back({ date: D[0] }), 'an earlier day').toBeNull()
  expect(back({ amount: -1 }), 'a correction').toBeNull()
  expect(back({ counter: 'ccl' }), 'another pool').toBeNull()
  expect(back({ personId: PID.hunter }), 'another man').toBeNull()
})

it('the days read first to last, whichever way they were picked', () => {
  signInAs('hunter')
  expect(deletePerson(PID.ranger)).toBeNull()
  const back = ['2026-07-16', '2026-07-15', '2026-07-14', '2026-07-13']
  expect(oilPartWords(grantOilDays(at([PID.ranger, SEVEN()[0]!], back), 1) as OilPartGiven)).toBe('OIL granted, except to Ranger on 15–16 Jul. Ranger was deleted from 15 Jul.')
  expect(oilPartWords(grantOilDays(at([PID.ranger], back), 1) as OilPartGiven)).toBe('OIL granted for 13–14 Jul only. Ranger was deleted from 15 Jul.')
})
