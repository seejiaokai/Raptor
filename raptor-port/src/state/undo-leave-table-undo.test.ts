// @vitest-environment jsdom
/* MAY HIS OWN UNDO OF LEAVE GO, OTHERS HAVING PRESSED SINCE? (D148, D4093, D4069, D4097, D4510) — the table's second part. How a row reads, and
   the one question behind them all: test-support/undo-leave-kit.ts. */
import { describe, expect, it } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { useMsqWorld } from '../test-support/msq-world'
import { R, TUE, bids, check, day, kept, morning, press, ranger, row, said, since, type Row } from '../test-support/undo-leave-kit'
import { globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()

/* ---- his Undo, others having pressed since ---- */
const AFTER: Row[] = [
  // Bank deleted, and what the rest of the morning has become
  ['Dentist Bank', 'delete Bank', 'Hunter: refuse Dentist', 'Hunter refused'],
  ['Dentist Bank', 'delete Bank', 'Hunter: wait Dentist; refuse Dentist', 'Hunter refused'],
  ['Dentist Bank', 'delete Bank', 'Hunter: wait Dentist', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
  ['Dentist Bank', 'delete Bank', 'Hunter: wait Dentist; approve Dentist', 'Hunter added'],
  ['Dentist Bank', 'delete Bank', 'Hunter: delete Dentist', 'goes: Bank 10:00-11:00'],
  ['Dentist Bank', 'delete Bank', 'Hunter: word Dentist', 'goes: Bank 10:00-11:00, Dentist! 08:00-09:00'],
  ['Dentist Bank', 'delete Bank', 'Hunter: time Dentist 09:00-10:00', 'goes: Bank 10:00-11:00, Dentist 09:00-10:00'],
  ['Dentist Bank', 'delete Bank', 'Hunter: time Dentist 09:30-10:30', 'Hunter added'],
  ['Dentist Bank', 'delete Bank', 'Ranger: file Later 11:30-12:00', 'goes: Bank 10:00-11:00, Dentist 08:00-09:00, Later 11:30-12:00'],
  ['Dentist Bank', 'delete Bank', 'Ranger: file Later 10:30-11:30', 'Ranger added'],
  ['Dentist Bank', 'delete Bank', 'Hunter: sick Flu 11:30-12:00', 'goes: Bank 10:00-11:00, Dentist 08:00-09:00, Flu medical'],
  ['Dentist Bank', 'delete Bank', 'Hunter: sick Flu 10:30-11:30', 'medical, leave'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: refuse Dentist', 'Hunter refused'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: refuse Dentist; wait Dentist', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: word Dentist', 'goes: Bank 10:00-11:00, Dentist! pending *LL'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: kind Dentist *OL', 'goes: Bank 10:00-11:00, Dentist pending *OL'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: approve Dentist', 'Hunter approved'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: delete Dentist', 'goes: Bank 10:00-11:00'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: delete Dentist; bid New *LL', 'Hunter added'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: word Dentist', 'goes: Bank 10:00-11:00, Dentist! refused *LL'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: wait Dentist', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: wait Dentist; refuse Dentist', 'Hunter refused'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: approve Dentist', 'Hunter added'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: approve Dentist; refuse Dentist', 'Hunter refused'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: delete Dentist', 'goes: Bank 10:00-11:00'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: bid New *LL', 'Hunter added'],
  ['Dentist- Bank', 'delete Bank', 'Hunter: bid New LL*', 'goes: Bank 10:00-11:00, Dentist refused *LL, New pending LL*'],
  ['Bank', 'delete Bank', 'Hunter: bid New *LL', 'Hunter added'],
  ['Bank', 'delete Bank', 'Hunter: bid New LL', 'Hunter added'],
  ['Bank', 'delete Bank', 'Hunter: bid New *LL; refuse New', 'Hunter refused'],
  ['Bank', 'delete Bank', 'Hunter: bid New LL*', 'goes: Bank 10:00-11:00, New pending LL*'],
  // a refusal of each half, one from before and one of since
  ['Dentist- Lunch School', 'delete Lunch', 'Hunter: refuse School', 'Hunter refused'],
  // Bank only re-worded or given other hours: beside a refusal made while it stood there it goes back, and never onto a morning refused since
  ['Dentist Bank', 'word Bank', 'Hunter: refuse Dentist', 'goes: Bank 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank', 'time Bank 10:30-11:30', 'Hunter: refuse Dentist', 'goes: Bank 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank', 'time Bank 14:00-15:00', 'Hunter: refuse Dentist', 'Hunter refused'],
  ['Dentist- Bank', 'time Bank 14:00-15:00', '', 'goes: Bank 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank', 'move Bank', 'Hunter: refuse Dentist', 'Hunter refused'],
  ['Dentist- Bank', 'move Bank', 'Hunter: word Dentist', 'goes: Bank 10:00-11:00, Dentist! refused *LL'],
  // the refused bid deleted (his D4093)
  ['Dentist- Bank', 'delete Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist- Bank', 'delete Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger added'],
  ['Dentist- Bank', 'delete Dentist', 'Ranger: time Bank 10:30-11:00', 'goes: Bank 10:30-11:00, Dentist refused *LL'],
  ['Dentist- Bank', 'delete Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist refused *LL'],
  ['Dentist- Bank', 'delete Dentist', 'Ranger: delete Bank; file Bank 10:00-11:00', 'Ranger added'],
  ['Dentist- Bank', 'delete Dentist', 'Hunter: delete Bank', 'goes: Dentist refused *LL'],
  ['Dentist- Bank', 'delete Dentist', 'Hunter: refuse Bank', 'Hunter changed'],
  ['Dentist- Noon', 'delete Dentist', 'Ranger: time Noon 11:00-14:00', 'goes: Dentist refused *LL, Noon 11:00-14:00'],
  ['Dentist- Bank', 'delete Dentist', 'Hunter: sick Flu 11:30-12:00', 'goes: Bank 10:00-11:00, Dentist refused *LL, Flu medical'],
  ['Dentist- Bank<', 'delete Dentist', 'Hunter: cut Bank', 'goes: Bank 10:00-11:00, Dentist refused *LL'],
  ['Dentist-', 'delete Dentist', 'Hunter: bid New *LL', 'Hunter added'],
  ['Dentist-', 'delete Dentist', 'Hunter: bid New LL*', 'Hunter changed'],
  // the waiting bid deleted, or refused
  ['Dentist? Bank', 'delete Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist? Bank', 'delete Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger added'],
  ['Dentist? Bank', 'delete Dentist', 'Ranger: time Bank 10:30-11:00', 'goes: Bank 10:30-11:00, Dentist pending *LL'],
  ['Dentist? Bank', 'delete Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist pending *LL'],
  ['Dentist? Bank', 'delete Dentist', 'Hunter: delete Bank', 'goes: Dentist pending *LL'],
  ['Dentist? Bank', 'delete Dentist', 'Hunter: refuse Bank', 'Hunter refused'],
  ['Dentist? Bank', 'delete Dentist', 'Hunter: sick Flu 11:30-12:00', 'medical, undo'],
  ['Dentist? Bank', 'delete Dentist', 'Hunter: sick Flu 14:00-15:00', 'goes: Bank 10:00-11:00, Dentist pending *LL, Flu medical'],
  ['Dentist? Bank<', 'delete Dentist', 'Hunter: cut Bank', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
  ['Dentist? Bank', 'refuse Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist pending *LL'],
  ['Dentist? Bank', 'word Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger changed'],
  ['Dentist- Bank', 'word Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger added'],
  ['Dentist? Bank', 'refuse Dentist', 'Hunter: delete Bank', 'goes: Dentist pending *LL'],
  ['Dentist? Bank', 'refuse Dentist', 'Hunter: sick Flu 11:30-12:00', 'medical, undo'],
  ['Dentist? Bank', 'refuse Dentist', 'Hunter: word Dentist', 'Hunter changed'],
  ['Dentist?', 'refuse Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger changed'],
  ['Dentist?', 'refuse Dentist', 'Hunter: wait Dentist; refuse Dentist', 'Hunter changed'],
  ['Dentist?', 'delete Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist?', 'delete Dentist', 'Hunter: file Later 14:00-15:00', 'goes: Dentist pending *LL, Later 14:00-15:00'],
  // approved leave refused, or sent back
  ['Dentist Bank', 'refuse Dentist', 'Hunter: word Dentist', 'Hunter changed'],
  ['Dentist Bank', 'refuse Dentist', 'Hunter: delete Dentist', 'Hunter changed'],
  ['Dentist Bank', 'refuse Dentist', 'Hunter: delete Bank', 'goes: Dentist 08:00-09:00'],
  ['Dentist Bank', 'refuse Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist 08:00-09:00'],
  ['Dentist Bank', 'wait Dentist', 'Hunter: refuse Dentist', 'Hunter changed'],
  ['Dentist Bank', 'wait Dentist', 'Hunter: delete Bank', 'goes: Dentist 08:00-09:00'],
  ['Dentist Bank', 'wait Dentist', 'Hunter: sick Flu 14:00-15:00', 'goes: Bank 10:00-11:00, Dentist 08:00-09:00, Flu medical'],
  // a refused bid replaced by a new one, or by leave filed (D4069)
  ['Dentist-', 'bid New *OL', '', 'goes: Dentist refused *LL'],
  ['Dentist-', 'file New 08:00-09:00', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist-', 'bid New *OL', 'Hunter: refuse New', 'Hunter changed'],
  // leave put back where newer leave now is
  ['Dentist', 'time Dentist 14:00-15:00', 'Ranger: file Later 08:30-09:30', 'Ranger added'],
  ['Dentist', 'move Dentist', 'Ranger: file Later 08:30-09:30', 'Ranger added'],
  ['Trip@', 'delete Trip', 'Ranger: file Later 08:30-09:30', 'Ranger added'],
  ['Trip@ Bank', 'delete Trip', 'Hunter: refuse Bank', 'Hunter refused'],
  ['Trip@ Bank?', 'delete Trip', 'Hunter: word Bank', 'goes: Bank! pending *LL, Trip 08:00-09:00'],
  // a medical that stood there when he pressed, and one made longer or moved since
  ['Flu+ Bank?', 'delete Bank', 'Hunter: word Flu', 'goes: Bank pending *LL, Flu! medical'],
  ['Flu+ Bank?', 'delete Bank', 'Hunter: time Flu 08:00-10:00', 'medical, undo'],
  ['Flu+ Bank?', 'delete Bank', 'Hunter: time Flu 08:00-08:30', 'goes: Bank pending *LL, Flu medical'],
  ['Flu+ Bank', 'wait Bank', 'Hunter: time Flu 09:30-10:30', 'Hunter changed'],
  // a medical deleted, or given other hours
  ['Flu+', 'delete Flu', 'Ranger: file Later 08:30-09:30', 'Ranger added'],
  ['Flu+', 'time Flu 14:00-15:00', 'Ranger: file Later 08:30-09:30', 'Ranger added'],
  ['Flu+', 'delete Flu', 'Hunter: bid New *LL', 'Hunter added'],
  ['Flu+', 'delete Flu', 'Ranger: file Later 09:30-10:30', 'goes: Flu medical, Later 09:30-10:30'],
  ['Flu+ Bank', 'delete Flu', 'Hunter: refuse Bank', 'goes: Bank refused *LL, Flu medical'],
  ['Flu+ Bank?', 'delete Flu', 'Hunter: word Bank', 'goes: Bank! pending *LL, Flu medical'],
  // an entry that stood there as a kind the rules let stand beside his, made one they keep apart since: the two never stood together as that
  ['Dentist?', 'attb Flu 08:00-12:00; delete Dentist', 'Hunter: type Flu ATT_C', 'medical, undo'],
  ['Dentist?', 'attb Flu 08:00-12:00; refuse Dentist', 'Hunter: type Flu ATT_C', 'medical, undo'],
  ['Dentist-', 'attb Flu 08:00-12:00; delete Dentist', 'Hunter: type Flu OL', 'Hunter added'],
  ['Bank', 'attb Flu 08:00-12:00; delete Bank', 'Hunter: type Flu ATT_C', 'medical, leave'],
  ['Bank', 'course Flu 08:00-12:00; delete Bank', 'Hunter: type Flu OL', 'Hunter added'],
  ['Flu+ Bank-', 'delete Flu', 'Hunter: wait Bank', 'Hunter added'],
  ['Flu+ Bank-', 'time Flu 14:00-15:00', 'Hunter: wait Bank', 'Hunter added'],
  // his leave stands beside the refusal made since in the afternoon, and never stood beside it in the morning it would go back to
  ['Bank', 'time Bank 14:00-15:00', 'Hunter: bid Long *LL; approve Long; time Long 06:00-13:30; refuse Long', 'Hunter refused'],
  // at the same PC, Saber's list kept
  ['Dentist Bank', 'delete Bank', 'Hunter here: wait Dentist; refuse Dentist', 'Hunter refused'],
  ['Dentist', 'word Dentist', 'Hunter here: refuse Dentist; approve Dentist', 'Hunter added'],
  ['Dentist?', 'delete Dentist', 'Hunter here: bid New *LL', 'Hunter added'],
]
describe('his Undo, others having pressed since', () => {
  it.each(AFTER)('%s · Saber: %s · %s → %s', (holds, does, then, answer) => {
    morning(holds); for (const p of does.split('; ')) press(p); since(then); const before = kept()
    check(globalUndo(), answer, before)
  })
})
it('leave over two days deleted, a refusal from before on the first and Hunter’s of since on the second: refused whole, and the second day is named', () => {
  morning('Dentist- Bank'); press('bid Shop *LL@tue'); press('approve Shop @tue'); press('time Shop 08:00-09:00')
  expect(writeInputs(() => { row('Bank').endDate = 'Jul 21' })).toBe(true); expect(day(TUE)).toBe('Bank 10:00-11:00, Shop 08:00-09:00')
  press('delete Bank'); since('Hunter: refuse Shop @tue'); check(globalUndo(), 'Hunter refused Tue', kept())
})
describe('who is named: whoever took his hours of that day, never who has since changed another day of his, or another man', () => {
  /* (Saber's own change, from his phone: named for it, the line would say it was he) */
  const phone = (type: string, apply: () => void) => expect(commitAs({ type, scope: { module: type === 'lw.edit' ? 'lw' : 'inputs' }, apply } as any, { actor: deriveActor(), origin: 'remote' })).toMatchObject({ ok: true })
  it.each([['bid New *LL', 'lw.edit', 'bid Other *LL@tue'], ['file Later 10:30-11:30', 'inputs.batch', 'file Other 10:30-11:30@tue']])('Hunter: %s, then %s: %s', (his, type, then) => {
    morning('Bank'); press('delete Bank'); since(`Hunter: ${his}`); phone(type, () => press(then)); check(globalUndo(), 'Hunter added', kept())
  })
  it('Hunter files leave for him, then Saber files the same hours for another man', () => {
    morning('Bank'); press('delete Bank'); since('Hunter: file Later 10:30-11:30')
    phone('inputs.batch', () => { writeInputs(() => { INPUTS.unshift({ iid: 'xOther', people: [{ p: 'prowler' }], by: 'stiff', at: Date.now(), type: 'OL', date: 'Jul 20', yr: 2026, allday: false, s: 630, e: 690, remarks: 'Other' } as any) }) })
    check(globalUndo(), 'Hunter added', kept())
  })
})
describe('one press takes Bank away and re-words the other leave of his; a refusal is made since that the other stands beside: Bank does not go back onto it', () => {
  it.each([['Shop', 'bid Long *LL; approve Long; time Long 06:00-13:30; refuse Long'], ['Dentist', 'bid Long LL*; approve Long; time Long 09:00-09:30; refuse Long']])('%s · Hunter: %s', (other, then) => {
    morning(`Bank ${other}`); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(row('Bank')), 1); row(other).remarks = `${other}!` })).toBe(true)
    since(`Hunter: ${then}`); check(globalUndo(), 'Hunter refused', kept())
  })
  it('the re-worded one alone: it stood beside the refusal already, and its Undo goes', () => {
    morning('Shop'); press('word Shop'); since('Hunter: bid Long *LL; approve Long; time Long 06:00-13:30; refuse Long')
    check(globalUndo(), 'goes: Long refused LL, Shop 14:00-15:00', kept())
  })
})
describe('a day no Leave War holds: newer leave or a medical is said once, and the step before goes', () => {
  const far = (n: string, type: string, h: [number, number]) => { INPUTS.unshift({ iid: `x${n}`, people: [{ p: R }], by: R, at: Date.now(), type, date: 'Jul 21', yr: 2031, allday: false, s: h[0], e: h[1], remarks: n } as any) }
  it.each([['OL', 'OL', /^Ranger added leave for .* after your action/], ['OL', 'ATT C', /^Ranger is on ATT C on 21 Jul/], ['ATT C', 'OL', /^Ranger added leave for .* after your action/]])('%s deleted, Ranger files %s since', (was, now, words) => {
    morning(''); press('bid Early LL*@tue'); expect(writeInputs(() => far('Trip', was, [480, 540]))).toBe(true); expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(row('Trip')), 1) })).toBe(true)
    expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => { writeInputs(() => far('Later', now, [510, 570])) } } as any, { actor: ranger, origin: 'remote' })).toMatchObject({ ok: true })
    /* (the filing of that same input goes with it) */
    expect(said(globalUndo())).toMatch(words); expect(said(globalUndo())).toMatch(/^A later change touches the same thing/); expect(said(globalUndo())).toBe('goes'); expect(bids(TUE)).toEqual([])
  })
})
