// @vitest-environment jsdom
/* TWO LEAVES OF ONE DAY, REFUSED ONE AFTER THE OTHER, EACH UNDONE (the walk of 24 Dec 26, W6's H-05). The first Undo was refused, "Leave was
   added for Mon 20 Jul after your action", though nobody had added any: the leave the Undo itself brings back was taken for leave added since,
   and every earlier step was out of reach behind it (D148: Undo reverses your own changes; refused only where someone has changed the same
   thing since). D4093 stands: leave filed SINCE on the hours of the bid still refuses it, in its own words.
   Two leaves of one MORNING are no longer both refused: the second "Refuse" is stopped (D4510, until each keeps its own refused box), so
   those cases go on with the one that is. */
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { changeAbsenceById, openDates, placeApproved, recordsAt } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { writeInputs } from './store'
import { globalRedo, globalUndo } from '../undo'

useMsqWorld()
const RANGER = 'bane', MON = '2026-07-20'
const leaves = () => leaveInputsAt(RANGER, MON).map((r: any) => String(r.remarks)).sort()
const refusedBids = () => recordsAt(RANGER, MON).filter((r: any) => r.kind === 'request' && r.state === 'refused').length
const setHours = (iid: string, s: number, e: number) => expect(writeInputs(() => {
  const r = leaveInputsAt(RANGER, MON).find(x => String(x.iid) === iid) as any
  delete r.half; r.s = s; r.e = e
})).toBe(true)

let ranger: ReturnType<typeof deriveActor>
/** Saber (admin) refuses Ranger's Dentist (8 to 9), and his Bank (10 to 11) is then stopped; or a morning and an afternoon, both refused */
function refusals(timed: boolean) {
  signInAs('ranger'); ranger = deriveActor()   /* (asked first: a sign-in empties the Undo list, D148) */
  signInAs('saber'); openDates('2026-07-13', '2026-07-31')
  const day = [{ personId: RANGER, date: MON }]
  placeApproved(day, '*LL', { remarks: 'Dentist' }); placeApproved(day, 'LL*', { remarks: 'Bank' })
  const [a, b] = leaveInputsAt(RANGER, MON).map(x => String(x.iid)) as [string, string]
  if (timed) { setHours(a, 480, 540); setHours(b, 600, 660) }
  expect(changeAbsenceById(RANGER, MON, a, 'refused')).toBeNull()
  expect(changeAbsenceById(RANGER, MON, b, 'refused')).toBe(timed ? 'Delete the refused LL (AM) first. Then this LL can be refused' : null)
  expect(leaves()).toEqual(timed ? ['Bank'] : [])
}
/** leave of his filed from another device, by Ranger himself, while Saber stays signed in; `beside`: what stands there with it */
function rangerFiles(s: number, e: number, beside: string[] = []) {
  expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => {
    expect(writeInputs(() => { INPUTS.unshift({ iid: 'later', people: [{ p: RANGER }], type: 'OL', date: 'Jul 20', yr: 2026, s, e, remarks: 'Later' } as any) })).toBe(true)
  } }, { actor: ranger, origin: 'remote' })).toMatchObject({ ok: true })
  expect(leaves()).toEqual([...beside, 'Later'])
}

it('a morning and an afternoon: two Undos bring both back, two Redos refuse both again, and Undo again', () => {
  refusals(false)
  const undoBoth = () => {
    expect(globalUndo(), 'the first Undo').toMatchObject({ ok: true }); expect(leaves()).toHaveLength(1)
    expect(globalUndo(), 'the second Undo').toMatchObject({ ok: true }); expect(leaves()).toEqual(['Bank', 'Dentist'])
    expect(refusedBids()).toBe(0)
  }
  undoBoth()
  for (const n of ['first', 'second']) { const r = globalRedo() as any; expect([n, r.ok, r.reason ?? '']).toEqual([n, true, '']) }
  expect(leaves()).toEqual([]); expect(refusedBids()).toBe(2)
  undoBoth()
})
it('two leaves with set hours, both in the morning: the second stays approved, and Undo, Redo and Undo again move the first alone', () => {
  refusals(true)
  for (const [step, go, left, refused] of [['Undo', globalUndo, ['Bank', 'Dentist'], 0], ['Redo', globalRedo, ['Bank'], 1], ['Undo again', globalUndo, ['Bank', 'Dentist'], 0]] as const) {
    const r = go() as any
    expect([step, r.ok, r.reason ?? '', leaves(), refusedBids()]).toEqual([step, true, '', left, refused])
  }
})
it('one of the two refused, undone and redone: the other leave stood all along, so the Redo goes through', () => {
  signInAs('saber'); openDates('2026-07-13', '2026-07-31')
  const day = [{ personId: RANGER, date: MON }]
  placeApproved(day, '*LL', { remarks: 'Dentist' }); placeApproved(day, 'LL*', { remarks: 'Bank' })
  const [a, b] = leaveInputsAt(RANGER, MON).map(x => String(x.iid)) as [string, string]
  setHours(a, 480, 540); setHours(b, 600, 660)
  expect(changeAbsenceById(RANGER, MON, a, 'refused')).toBeNull(); expect(leaves()).toHaveLength(1)
  expect(globalUndo()).toMatchObject({ ok: true }); expect(leaves()).toHaveLength(2)
  const r = globalRedo() as any
  expect([r.ok, r.reason ?? '']).toEqual([true, '']); expect(leaves()).toHaveLength(1)
})
/* (the words say what stands in the way: his leave, on the hours of an older refused bid the Undo would leave standing; or, where his leave
   replaced the very bid this step made, that the bid was changed) */
const ADDED = 'added leave for Mon 20 Jul', CHANGED = 'changed this'
it.each([['the morning and the afternoon refused, 8 to 9', false, 480, 540, ADDED], ['…10 to 11', false, 600, 660, ADDED], ['…11 to 12', false, 660, 720, ADDED], ['…2 to 3 in the afternoon, the hours of the one coming back', false, 840, 900, CHANGED],
  ['the first of two mornings refused, 8 to 9, its own hours', true, 480, 540, CHANGED], ['…11 to 12, the morning’s but not its own', true, 660, 720, CHANGED],
] as const)('Ranger files leave since, %s: the Undo is refused and says who (D4093)', (_what, timed, s, e, said) => {
  refusals(timed); rangerFiles(s, e, timed ? ['Bank'] : [])
  const u = globalUndo()
  expect(u.ok).toBe(false)
  expect((u as any).reason).toMatch(new RegExp(`^Ranger ${said} after your action — it can’t be undone now\\.`))
  expect(leaves(), 'his newer leave stays, and nothing joins it').toEqual(timed ? ['Bank', 'Later'] : ['Later'])
})
it('Ranger files leave since on other hours of the day, 2 to 3 in the afternoon: the Undo goes through and his stays', () => {
  refusals(true); rangerFiles(840, 900, ['Bank'])
  expect(globalUndo()).toMatchObject({ ok: true })
  expect(leaves()).toEqual(['Bank', 'Dentist', 'Later'])
})
