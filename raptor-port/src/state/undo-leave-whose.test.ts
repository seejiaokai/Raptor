// @vitest-environment jsdom
/* WHOSE ENTRY STANDS IN THE WAY (D148, D4093; docs/undo-contract.md section 4). Saber's step can't be undone, because Hunter has put something on its hours
   since. Saber then changes that too and takes his change back: the entry stands as Hunter left it, and is Hunter's. He is named, once, and the next
   press takes the step before. Said to be Saber's own ("You changed this somewhere else…"), it was said at every press, and every older step was out of
   reach. How the words read: test-support/undo-leave-kit.ts. */
import { describe, expect, it } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { sliceInput } from '../leavewar/sync'
import { useMsqWorld } from '../test-support/msq-world'
import { R, TUE, day, hunter, kept, morning, press, row, said, since } from '../test-support/undo-leave-kit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()
const ADDED = /^Hunter added leave for Mon 20 Jul after your action/, REFUSED = /^Hunter refused a bid for Mon 20 Jul after your action/
const APPROVED = /^Hunter approved the bid for Mon 20 Jul after your action/
const OVER_LEAVE = /^Ranger is on ATT C on 20 Jul/, OVER_BID = /^Can’t undo that — Ranger’s ATT C now holds 20 Jul/

/* [what Monday holds, his step, Hunter's press, his change of what Hunter put there, the words] */
type Row = [string, string, string, string, RegExp]
const ROWS: Row[] = [
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', 'delete Later', ADDED],
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', 'time Later 14:00-15:00', ADDED],
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', 'time Later 10:30-11:00', ADDED],
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', 'time Later 14:00-15:00; time Later 10:30-11:30', ADDED],
  ['Bank', 'delete Bank', 'bid New *LL', 'delete New', ADDED],
  ['Bank', 'delete Bank', 'bid New *LL', 'refuse New', ADDED],
  ['Bank', 'delete Bank', 'bid New *LL', 'move New', ADDED],
  ['Dentist-', 'delete Dentist', 'file Later 08:30-09:30', 'delete Later', ADDED],
  ['Dentist? Bank', 'delete Bank', 'approve Dentist', 'word Dentist', APPROVED],
  ['Dentist? Bank', 'delete Bank', 'approve Dentist', 'refuse Dentist', APPROVED],
  ['Bank', 'delete Bank', 'sick Flu 10:30-11:30', 'delete Flu', OVER_LEAVE],
  ['Bank', 'delete Bank', 'sick Flu 10:30-11:30', 'word Flu', OVER_LEAVE],
  ['Bank', 'delete Bank', 'sick Flu 10:30-11:30', 'time Flu 14:00-15:00', OVER_LEAVE],
  ['Dentist?', 'delete Dentist', 'sick Flu 08:30-09:30', 'word Flu', OVER_BID],
  ['Dentist?', 'delete Dentist', 'file Flu 08:30-09:30; type Flu ATT_C', 'time Flu 08:30-09:00', OVER_BID],
]
const CONTROLS: Row[] = [
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', '', ADDED],
  ['Bank', 'delete Bank', 'file Later 10:30-11:30', 'word Later', ADDED],
  ['Dentist Bank', 'delete Bank', 'refuse Dentist', 'wait Dentist', REFUSED],
  ['Bank', 'delete Bank', 'sick Flu 10:30-11:30', '', OVER_LEAVE],
]
/* he changes what Hunter put there, and takes the change back; `more`: his Redo of it and his Undo again */
function takenBack([holds, step, hunter, then]: Row, more = false) {
  morning(holds); press('bid Early LL*@tue'); press(step); since(`Hunter: ${hunter}`)
  const stood = kept(); if (!then) return
  const his = then.split('; '); for (const p of his) press(p)
  for (const go of more ? [globalUndo, globalRedo, globalUndo] : his.map(() => globalUndo)) expect(said(go())).toBe('goes')
  expect(kept(), 'as Hunter left it').toBe(stood)
}
function saidOnce(words: RegExp) {
  const first = said(globalUndo()); expect(first).toMatch(words); expect(first).toMatch(/[.] Press Undo again for: /)
  expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
}
describe('his Undo: said once, by Hunter’s name, and the step before goes', () => {
  it.each(ROWS)('%s · Saber: %s · Hunter: %s · Saber: %s, Undo', (...r) => { takenBack(r); saidOnce(r[4]) })
  it.each(CONTROLS)('control: %s · Saber: %s · Hunter: %s · Saber: %s', (...r) => { takenBack(r); saidOnce(r[4]) })
  it.each([ROWS[0]!, ROWS[1]!, ROWS[11]!])('%s · Saber: %s · Hunter: %s · Saber: %s, Undo, Redo, Undo', (...r) => { takenBack(r, true); saidOnce(r[4]) })
})

/* the same of his Redo. His change of Hunter's still stands here: it is no filing, whoever's hand is the last */
describe('his Redo: said once, by Hunter’s name, and the undone step before goes', () => {
  it.each<[string, string, string, RegExp]>([
    ['file Trip 10:00-11:00', 'sick Flu 10:30-11:30', 'word Flu', OVER_LEAVE],
    ['file Trip 10:00-11:00', 'sick Flu 10:30-11:30', 'time Flu 10:30-11:00', OVER_LEAVE],
  ])('Saber: %s, Undo · Hunter: %s · Saber: %s', (step, hunter, then, words) => {
    morning(''); press(step); press('bid Early LL*@tue'); expect([said(globalUndo()), said(globalUndo())]).toEqual(['goes', 'goes'])
    since(`Hunter: ${hunter}`); press(then)
    const first = said(globalRedo()); expect(first).toMatch(words); expect(first).toMatch(/[.] Press Redo again for: /)
    expect(said(globalRedo())).toBe('goes'); expect(day(TUE)).toBe('Early pending LL*')
  })
})

describe('the medical, or the approval, is Hunter’s, though Saber’s phone or one more medical has touched it since', () => {
  const phone = (type: string, apply: () => void) => expect(commitAs({ type, scope: { module: type === 'lw.edit' ? 'lw' : 'inputs' }, apply } as any, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
  const step = (holds: string, does: string) => { morning(holds); press('bid Early LL*@tue'); press(does) }
  const medical = (iid: string, type: string, more: object) => ({ iid, people: [{ p: R }], by: 'prowler', at: Date.now(), type, date: 'Jul 20', yr: 2026, allday: true, remarks: iid, ...more }) as any
  const hunters = (apply: () => void) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => { writeInputs(apply) } } as any, { actor: hunter, origin: 'remote' })).toMatchObject({ ok: true })
  it('the bid Hunter approved, re-worded from Saber’s phone', () => {
    step('Dentist? Bank', 'delete Bank'); since('Hunter: approve Dentist'); phone('inputs.batch', () => press('word Dentist')); saidOnce(APPROVED)
  })
  it('Hunter’s medical, re-worded from Saber’s phone', () => {
    step('Dentist?', 'delete Dentist'); since('Hunter: sick Flu 08:30-09:30'); phone('inputs.batch', () => press('word Flu')); saidOnce(OVER_BID)
  })
  it('leave filed from Saber’s phone, and made a medical by Hunter', () => {
    step('Dentist?', 'delete Dentist'); phone('inputs.batch', () => press('file Later 08:30-09:30')); since('Hunter: type Later ATT_C'); saidOnce(OVER_BID)
  })
  it('Hunter’s medical of four days, its Saturday cut out from Saber’s phone: Monday’s part has a new id', () => {
    step('Dentist?', 'delete Dentist'); hunters(() => { INPUTS.unshift(medical('Flu', 'ATT C', { date: 'Jul 17', endDate: 'Jul 20' })) })
    phone('inputs.batch', () => { writeInputs(() => { const x = row('Flu'); INPUTS.splice(INPUTS.indexOf(x), 1, sliceInput(x, '2026-07-17', '2026-07-17', true) as any, sliceInput(x, '2026-07-19', '2026-07-20', false) as any) }) })
    expect(INPUTS.filter((x: any) => x.remarks === 'Flu')).toHaveLength(2); saidOnce(OVER_BID)
  })
  it('Hunter’s medical, in the place of an older one on the same hours, in one press', () => {
    step('Flu+ Bank?', 'delete Bank'); hunters(() => { INPUTS.splice(INPUTS.indexOf(row('Flu')), 1, medical('Gum', 'HL', { allday: false, s: 480, e: 540 })) })
    saidOnce(/^Can’t undo that — Ranger’s HL now holds 20 Jul/)
  })
})

describe('what is his own stays his: he can still take it away, so it is said until he does', () => {
  const phone = (w: string) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => press(w) } as any, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
  it('Hunter’s leave of the afternoon, put on these hours by Saber from his phone', () => {
    morning('Bank'); press('bid Early LL*@tue'); press('delete Bank'); since('Hunter: file Later 14:00-15:00'); phone('time Later 10:30-11:30')
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(/^You changed this somewhere else after this action/)
    phone('time Later 14:00-15:00'); expect(said(globalUndo())).toBe('goes')
  })
  it('…Hunter’s medical the same, in the medical’s words', () => {
    morning('Bank'); press('bid Early LL*@tue'); press('delete Bank'); since('Hunter: sick Flu 14:00-15:00'); phone('time Flu 10:30-11:30')
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(OVER_LEAVE)
    phone('time Flu 14:00-15:00'); expect(said(globalUndo())).toBe('goes')
  })
})
