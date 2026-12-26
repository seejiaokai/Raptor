// @vitest-environment jsdom
/* MAY HIS OWN REDO OF LEAVE GO, OTHERS HAVING PRESSED BETWEEN? AND SEVERAL STEPS OF HIS, ONE BEHIND THE OTHER (D148, D4093, D4069, D4097, D4510) — the
   table's third part. How a row reads, and the one question behind them all: test-support/undo-leave-kit.ts. */
import { describe, expect, it } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { setRequestWords } from '../leavewar/state/store'
import { useMsqWorld } from '../test-support/msq-world'
import { R, TUE, bid, check, day, hunter, kept, morning, press, row, said, since, type Row } from '../test-support/undo-leave-kit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()

/* ---- his Redo, others having pressed between ---- */
const BETWEEN: Row[] = [
  ['Dentist Bank', 'refuse Dentist', 'Hunter: refuse Bank', 'Hunter changed'],
  ['Dentist Bank', 'refuse Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger added'],
  ['Dentist Bank', 'refuse Dentist', 'Ranger: time Bank 10:30-11:00', 'goes: Bank 10:30-11:00, Dentist refused *LL'],
  ['Dentist Bank', 'refuse Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank', 'refuse Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist Bank', 'refuse Dentist', 'Hunter: sick Flu 11:30-12:00', 'goes: Bank 10:00-11:00, Dentist refused *LL, Flu medical'],
  ['Dentist Bank<', 'refuse Dentist', 'Hunter: cut Bank', 'goes: Bank 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank&', 'refuse Dentist', 'Ranger: own Bank', 'goes: Bank! 10:00-11:00, Dentist refused *LL'],
  ['Dentist Bank&', 'wait Dentist', 'Ranger: own Bank', 'goes: Bank! 10:00-11:00, Dentist pending *LL'],
  ['Dentist Bank', 'wait Dentist', 'Ranger: word Bank', 'goes: Bank! 10:00-11:00, Dentist pending *LL'],
  ['Dentist Bank', 'wait Dentist', 'Ranger: time Bank 09:30-11:00', 'Ranger added'],
  ['Dentist Bank', 'wait Dentist', 'Ranger: file Later 11:30-12:00', 'Ranger added'],
  ['Dentist Bank', 'wait Dentist', 'Hunter: sick Flu 11:30-12:00', 'medical, redo'],
  ['Dentist Bank', 'wait Dentist', 'Hunter: delete Bank', 'goes: Dentist pending *LL'],
  ['Dentist Bank<', 'wait Dentist', 'Hunter: cut Bank', 'goes: Bank 10:00-11:00, Dentist pending *LL'],
  ['Dentist Bank', 'delete Bank', 'Hunter: refuse Dentist', 'goes: Dentist refused *LL'],
  ['Dentist? Bank', 'delete Bank', 'Hunter: refuse Dentist', 'goes: Dentist refused *LL'],
  ['Dentist Bank', 'time Bank 14:00-15:00', 'Hunter: refuse Dentist', 'goes: Bank 14:00-15:00, Dentist refused *LL'],
  ['Dentist Shop', 'time Shop 10:00-11:00', 'Hunter: refuse Dentist', 'Hunter refused'],
  ['Shop', 'time Shop 10:00-11:00', 'Hunter: bid Long *LL; approve Long; time Long 06:00-13:30; refuse Long', 'Hunter refused'],
  ['', 'attb Flu 08:00-12:00; bid New *LL', 'Hunter: type Flu ATT_C', 'medical, redo'],
  ['Bank-', 'sick Flu 08:00-09:00', 'Hunter: wait Bank', 'Hunter added'],
  ['Bank', 'move Bank', 'Hunter: bid New *LL@tue', 'Hunter added Tue'],
  ['Bank', 'move Bank', 'Ranger: file Later 11:30-12:00@tue', 'goes: '],
  ['Bank', 'move Bank', 'Ranger: file Later 10:30-12:00@tue', 'Ranger added Tue'],
  ['Bank?', 'move Bank', 'Ranger: file Later 11:30-12:00@tue', 'Ranger added Tue'],
  ['Bank?', 'move Bank', 'Ranger: file Later 14:00-15:00@tue', 'goes: '],
]
describe('his Undo, others having pressed, then his Redo', () => {
  it.each(BETWEEN)('%s · Saber: %s, Undo · %s → %s', (holds, does, then, answer) => {
    morning(holds); for (const p of does.split('; ')) press(p); expect(said(globalUndo())).toBe('goes'); since(then); check(globalRedo(), answer, kept())
  })
})

/* ---- his own later presses are taken back first, whatever they were ---- */
describe('several presses of his own: every Undo goes, then every Redo', () => {
  it.each([
    ['Dentist Bank', 'delete Bank; refuse Dentist'], ['Dentist Bank', 'delete Bank; wait Dentist; refuse Dentist'], ['Dentist Bank', 'wait Dentist; refuse Dentist; delete Bank; approve Dentist'],
    ['Dentist- Bank', 'delete Bank; wait Dentist; refuse Dentist'], ['Dentist- Bank', 'delete Bank; approve Dentist; refuse Dentist'], ['Dentist- Bank', 'delete Dentist; file Later 11:30-12:00; delete Later'],
    ['Dentist? Bank', 'delete Dentist; time Bank 09:30-11:00; word Bank'], ['Dentist? Bank', 'refuse Dentist; delete Dentist; delete Bank; bid New *OL; approve New'], ['Bank', 'wait Bank; move Bank'],
    ['Dentist? Bank<', 'delete Dentist; cut Bank'], ['Flu+ Bank', 'wait Bank; refuse Bank; delete Bank'], ['Trip@ Bank', 'wait Bank; word Bank; delete Trip; approve Bank'],
  ])('%s · %s', (holds, list) => {
    morning(holds); const stood = [kept()]
    for (const p of list.split('; ')) { press(p); stood.push(kept()) }
    const got: string[] = []
    for (let i = stood.length - 2; i >= 0; i--) got.push(`${said(globalUndo())}, ${kept() === stood[i] ? 'as it was' : day()}`)
    for (let i = 1; i < stood.length; i++) got.push(`${said(globalRedo())}, ${kept() === stood[i] ? 'as it was' : day()}`)
    expect(got).toEqual(got.map(() => 'goes, as it was'))
  })
})

/* ---- a step that can never be taken back is said once, and never keeps the ones before it out of reach (the undo contract, section 4) ---- */
describe('refused once, by name; the next press takes the step before', () => {
  it.each<[string, string, string]>([
    ['Dentist- Bank', 'delete Bank', 'Hunter: wait Dentist; refuse Dentist'],
    ['Dentist? Bank', 'delete Dentist', 'Ranger: file Later 11:30-12:00'],
    ['Dentist? Bank', 'delete Dentist', 'Hunter: sick Flu 11:30-12:00'],
    ['Dentist Bank', 'delete Bank', 'Ranger: file Later 10:30-11:30'],
    ['Dentist Bank', 'delete Bank', 'Hunter: sick Flu 10:30-11:30'],
    ['Bank', 'delete Bank', 'Hunter: bid New *LL'],
  ])('%s · Saber bids for Tuesday, then: %s · %s', (holds, does, then) => {
    morning(holds); press('bid Early LL*@tue'); press(does); since(then)
    const first = globalUndo() as any; expect([first.ok, String(first.reason)]).toEqual([false, expect.stringMatching(/ Press Undo again for your older change: /)])
    expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
  it('his own later bid, approved by Hunter since, stands on the refused bid he deleted: both are said once, and the step before goes', () => {
    morning('Dentist-'); press('bid Early LL*@tue'); press('delete Dentist'); press('bid New *LL'); since('Hunter: approve New')
    expect(said(globalUndo())).toMatch(/^Hunter /); expect(said(globalUndo())).toMatch(/^Hunter /)
    expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
  it.each<[string, string, string]>([
    ['Dentist-', 'delete Dentist; file Later 08:30-09:30', 'Ranger: word Later'],
    ['Dentist? Bank', 'delete Bank; refuse Dentist', 'Hunter: word Dentist'],
  ])('%s · Saber: %s, his own last step then changed by another (%s): both are said once, and the step before goes', (holds, does, then) => {
    morning(holds); press('bid Early LL*@tue'); for (const p of does.split('; ')) press(p); since(then)
    expect(said(globalUndo())).toMatch(/^(Ranger|Hunter) changed this after your action/)
    expect(said(globalUndo())).toMatch(/^A later change touches the same thing and can’t be undone[.] Press Undo again for your older change: /)
    expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
  const phone = (w: string) => commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => press(w) } as any, { actor: deriveActor(), origin: 'remote' })
  it('his own leave filed from his phone since: said each time, and the Undo goes once he takes that leave away there', () => {
    morning('Dentist-'); press('delete Dentist')
    expect(phone('file Later 08:30-09:30')).toMatchObject({ ok: true })
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(/^You changed this somewhere else after this action — it can’t be undone now[.]/)
    expect(phone('delete Later')).toMatchObject({ ok: true }); expect(`${said(globalUndo())} | ${day()}`).toBe('goes | Dentist refused *LL')
  })
  it('…a medical the same, in its own words', () => {
    morning('Dentist?'); press('delete Dentist'); expect(phone('sick Flu 08:30-09:30')).toMatchObject({ ok: true })
    for (let i = 0; i < 2; i++) check(globalUndo(), 'medical, undo', kept())
    expect(phone('delete Flu')).toMatchObject({ ok: true }); expect(`${said(globalUndo())} | ${day()}`).toBe('goes | Dentist pending *LL')
  })
  it('…and with a later step of his on another day blocked for good: his own leave is still said as his own', () => {
    morning('Dentist-'); press('delete Dentist'); press('bid Early LL*@tue'); since('Hunter: bid Late *LL@tue'); expect(phone('file Later 08:30-09:30')).toMatchObject({ ok: true })
    expect(said(globalUndo())).toMatch(/^Hunter changed this/)
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(/^You changed this somewhere else after this action/)
  })
  it('his own leave from his phone, and Hunter changed the day’s own list too: Hunter is named, once', () => {
    morning('Dentist-'); press('bid Early LL*@tue'); press('delete Dentist'); expect(phone('file Later 08:30-09:30')).toMatchObject({ ok: true }); since('Hunter: bid New LL*')
    expect(said(globalUndo())).toMatch(/^Hunter changed this/); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
  /* Bank stands on Monday and Tuesday, and something of his own stands in the way on Monday */
  const twoDays = (more = '', his = 'file') => { morning('Bank'); expect(writeInputs(() => { row('Bank').endDate = 'Jul 21' })).toBe(true); press('bid Early LL*'); press('delete Bank'); if (more) press(more); expect(phone(`${his} Later 10:30-11:30`)).toMatchObject({ ok: true }) }
  it.each([['file', 'Later 10:30-11:30'], ['sick', 'Later medical']])('his own from his phone on one day (%s), and Hunter’s leave on the other: Hunter’s will not go away, so it is the one said, once', (his, left) => {
    twoDays('', his); since('Hunter: file Trip 10:30-11:30@tue')
    expect(said(globalUndo())).toMatch(/^Hunter added leave for Tue 21 Jul after your action/); expect(said(globalUndo())).toBe('goes'); expect(day()).toBe(left)
  })
  it('his own leave from his phone on one day, and a later step of his on the other day only blocked for good: his own leave is what is said, and the Undo goes once it is gone', () => {
    twoDays('bid Shop LL*@tue'); expect(commitAs({ type: 'lw.edit', scope: { module: 'lw' }, apply: () => { setRequestWords(R, TUE, bid('Shop', TUE).id, { remarks: 'Shop!' }) } } as any, { actor: hunter, origin: 'remote' })).toMatchObject({ ok: true }); expect(said(globalUndo())).toMatch(/^Hunter changed this/)
    for (let i = 0; i < 2; i++) expect(said(globalUndo())).toMatch(/^You changed this somewhere else after this action/)
    expect(phone('delete Later')).toMatchObject({ ok: true }); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('Bank 10:00-11:00, Shop! pending LL*')
  })
  it('Hunter made a leave longer, Ranger then changed the end it had before: Hunter put it on the new hours, and is named', () => {
    morning('Dentist- Bank'); press('delete Dentist'); since('Hunter: time Bank 09:30-11:00'); since('Ranger: time Bank 09:30-10:30; time Bank 09:30-11:00')
    check(globalUndo(), 'Hunter added', kept())
  })
  it('a medical Hunter filed since, and something else Saber did on his phone after it: still said once', () => {
    morning('Dentist?'); press('bid Early LL*@tue'); press('delete Dentist'); since('Hunter: sick Flu 08:30-09:30'); expect(phone('file Other 08:00-09:00@tue')).toMatchObject({ ok: true })
    check(globalUndo(), 'medical, undo', kept()); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('Other 08:00-09:00')
  })
})
