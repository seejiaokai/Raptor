// @vitest-environment jsdom
/* MAY HIS OWN UNDO OR REDO OF LEAVE GO? (D148, D4093, D4069, D4097, D4510) — the table's first part: nobody has done anything since; a step made
   again; a refusal known by who made it and when; records that carry no stamp; what the app does with his step. The rest: undo-leave-table-undo.test.ts
   and undo-leave-table-redo.test.ts. How a row reads, and the one question behind them all: test-support/undo-leave-kit.ts. */
import { describe, expect, it, vi } from 'vitest'
import { commandStream, systemActor } from '../command'
import { commitAs } from '../command/commit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { clearRecordById } from '../leavewar/state/store'
import { syncAbsences } from '../leavewar/sync'
import { useMsqWorld } from '../test-support/msq-world'
import { MON, R, SAT, TUE, bid, bids, check, day, hunter, kept, morning, press, row, said, since } from '../test-support/undo-leave-kit'
import { globalRedo, globalUndo } from '../undo'
import { writeInputs } from './store'

useMsqWorld()

/* ---- nobody has done anything since: it always goes, and gives back every record as it was ---- */
const PRESSES = (n: string) => [`refuse ${n}`, `wait ${n}`, `approve ${n}`, `delete ${n}`, `word ${n}`, `time ${n} 08:10-08:50`, `time ${n} 14:00-15:00`, `move ${n}`]
const NEW = ['file New 11:30-12:00', 'sick New 11:30-12:00', 'sick New 08:00-12:00', 'bid New *OL', 'bid New LL*']
describe('nothing done since: his Undo, his Redo and his Undo again go', () => {
  it.each(['Dentist', 'Dentist?', 'Dentist-', 'Trip@', 'Dentist Bank', 'Dentist? Bank', 'Dentist- Bank', 'Dentist Bank?', 'Trip@ Bank', 'Trip@ Bank?', 'Trip@ Bank-', 'Flu+ Bank', 'Flu+ Bank?', 'Flu+ Bank-', 'Dentist- Bank<', 'Dentist? Bank<'])('%s', list => {
    const names = list.split(' ').map(w => w.replace(/\W/g, '')), bad: string[] = []
    let tried = 0
    for (const p of [...names.flatMap(PRESSES), ...NEW]) {
      INPUTS.splice(0, INPUTS.length, ...INPUTS.filter((x: any) => !x.people?.some((q: any) => q.p === R))); for (const d of [MON, TUE, SAT]) for (const b of bids(d)) clearRecordById(R, d, b.id)
      morning(list); const was = kept()
      try { press(p) } catch { if (kept() === was) continue }   /* (a press the app does not take here is no row) */
      const now = kept(); if (now === was) continue
      tried++
      for (const [step, go, want] of [['Undo', globalUndo, was], ['Redo', globalRedo, now], ['Undo again', globalUndo, was]] as const) {
        const w = said(go()); if (w !== 'goes' || kept() !== want) { bad.push(`${p}: ${step} ${w === 'goes' ? 'gave ' + day() : w}`); break }
      }
    }
    expect(tried, 'presses tried').toBeGreaterThan(5)
    expect(bad).toEqual([])
  }, 60_000)
  it.each([
    ['Dentist Bank', 'window pending', 'Bank 10:00-11:00, Dentist pending *LL'], ['Dentist Bank<', 'window pending two', 'Bank 10:00-11:00, Dentist pending *LL'],
    ['Dentist Bank', 'window refused', 'Bank 10:00-11:00, Dentist refused *LL'],
  ])('%s · the drag window, %s: one of the two is changed and the other stays (D4510)', (holds, does, left) => {
    morning(holds); const was = kept(); press(does); const now = kept(); expect(day()).toBe(left)
    for (const [go, want] of [[globalUndo, was], [globalRedo, now], [globalUndo, was]] as const) { expect(said(go())).toBe('goes'); expect(kept()).toBe(want) }
  })
})

/* ---- his step made again is made then: his next Undo counts from his Redo ---- */
describe('Undo, another’s press, Redo, Undo again at once: it goes', () => {
  it.each<[string, string, string, string]>([
    ['Dentist Bank', 'delete Bank', 'Hunter: refuse Dentist', 'Bank 10:00-11:00, Dentist refused *LL'],
    ['Dentist? Bank', 'delete Bank', 'Hunter: refuse Dentist', 'Bank 10:00-11:00, Dentist refused *LL'],
    ['Dentist Bank', 'time Bank 14:00-15:00', 'Hunter: refuse Dentist', 'Bank 10:00-11:00, Dentist refused *LL'],
  ])('%s · Saber: %s, Undo · %s · Redo, Undo → %s', (holds, does, then, left) => {
    morning(holds); press(does); expect(said(globalUndo())).toBe('goes'); since(then); expect(said(globalRedo())).toBe('goes')
    expect(`${said(globalUndo())} | ${day()}`).toBe(`goes | ${left}`)
  })
})

describe('others having pressed, his Undo, and at once his Redo: it goes', () => {
  it.each([['refuse Dentist', 'Dentist refused *LL'], ['wait Dentist', 'Dentist pending *LL']])('Dentist Shop · Saber: Shop to 10:00–11:00 · Hunter: %s · Undo, Redo', (then, bidNow) => {
    morning('Dentist Shop'); press('time Shop 10:00-11:00'); since(`Hunter: ${then}`); expect(`${said(globalUndo())} | ${day()}`).toBe(`goes | ${bidNow}, Shop 14:00-15:00`)
    expect(`${said(globalRedo())} | ${day()}`).toBe(`goes | ${bidNow}, Shop 10:00-11:00`)
  })
})

/* ---- a refusal is known by who made it and when ---- */
describe('refused before by the same man, or at the same minute by another', () => {
  it('Hunter refused Dentist, Saber deletes Bank, Hunter sends Dentist back and refuses it again', () => {
    morning('Dentist Bank'); since('Hunter: refuse Dentist'); press('delete Bank'); since('Hunter: wait Dentist; refuse Dentist'); check(globalUndo(), 'Hunter refused', kept())
  })
  it('Saber refused Dentist, and Hunter’s clock gives his own refusal the same minute', () => {
    morning('Dentist- Bank'); press('delete Bank'); vi.setSystemTime(bid('Dentist').decidedAt - 120_000); since('Hunter: wait Dentist; refuse Dentist'); check(globalUndo(), 'Hunter refused', kept())
  })
})

it('refused since with no name kept on the refusal: still a refusal made since, and nobody is named', () => {
  morning('Dentist? Bank'); press('delete Bank')
  expect(commitAs({ type: 'lw.decide', scope: { module: 'lw' }, apply: () => { press('refuse Dentist'); const b = bid('Dentist'); delete b.decidedBy; delete b.decidedAt } } as any, { actor: hunter, origin: 'remote' })).toMatchObject({ ok: true })
  expect(said(globalUndo())).toMatch(/^A bid was refused for Mon 20 Jul after your action/)
})

/* ---- records no command of this session wrote, or that carry no stamp ---- */
describe('leave no command of this session wrote', () => {
  const appears = (more: object) => { INPUTS.unshift({ iid: 'xSeen', people: [{ p: R }], type: 'OL', date: 'Jul 20', yr: 2026, allday: false, s: 510, e: 570, remarks: 'Seen', ...more } as any); syncAbsences() }
  it('no command of this session filed it: refused once, naming nobody, and the step before goes', () => {
    morning('Dentist-'); press('bid Early LL*@tue'); press('delete Dentist'); appears({ at: Date.now() })
    expect(said(globalUndo())).toMatch(/^Leave was added for Mon 20 Jul after your action — it can’t be undone now[.]/); expect(said(globalUndo())).toBe('goes'); expect(day(TUE)).toBe('')
  })
  it('no command of this session filed it, and Hunter has changed the day’s own list: Hunter is named', () => {
    morning('Dentist-'); press('delete Dentist'); appears({ at: Date.now() }); since('Hunter: bid New LL*'); check(globalUndo(), 'Hunter changed', kept())
  })
})
describe('leave that carries another squadron’s name, or no stamp', () => {
  const arrives = (more: object, by: any = { actor: hunter, origin: 'remote' }) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => { writeInputs(() => { INPUTS.unshift({ iid: 'xSeen', people: [{ p: R }], type: 'LL', date: 'Jul 20', yr: 2026, allday: false, s: 510, e: 570, remarks: 'Seen', ...more } as any) }) } } as any, by)).toMatchObject({ ok: true })
  it('leave another squadron’s war approved is not this war’s: his refused bid goes back beside it', () => {
    morning('Dentist-'); press('delete Dentist'); arrives({ at: Date.now(), lw: true, lwU: 'u149' }, { actor: systemActor(), origin: 'seed' }); expect(said(globalUndo())).toBe('goes'); expect(bid('Dentist')?.state).toBe('refused')
  })
  it('filed before stamps were kept: the same leave, re-worded since, is no newer; another one is', () => {
    morning('Trip- Bank@'); expect(writeInputs(() => { delete row('Bank').at; delete row('Bank').by })).toBe(true); press('delete Trip'); since('Ranger: word Bank')
    expect(`${said(globalUndo())} | ${day()}`).toBe('goes | Bank! 10:00-11:00, Trip refused *LL')
    press('delete Trip'); since('Ranger: delete Bank'); arrives({ s: 600, e: 660 }); check(globalUndo(), 'Hunter added', kept())
  })
})
it('leave filed on the Inputs page over a medical is told the same as his Undo is', () => {
  morning('Flu+'); const toast = vi.spyOn(HOOKS, 'toast')
  try { press('file New 08:30-09:30') } catch { /* it saves nothing */ }
  expect(toast.mock.calls.map(c => c[0])).toContain('Ranger is on ATT C on 20 Jul (08:00–09:00) — leave can’t go over a medical'.replace('can’t', "can't"))
})

/* ---- what the app itself does as part of his step is judged with it ---- */
const byTheApp = (w: string) => expect(commitAs({ type: 'inputs.batch', scope: { module: 'inputs' }, apply: () => press(w) } as any, { actor: systemActor(), origin: 'projection', causedBy: commandStream().at(-1)!.seq })).toMatchObject({ ok: true })
it('his bid for Tuesday, and the app takes Bank out with it: Dentist refused since, his Undo is refused', () => {
  morning('Dentist Bank'); press('bid Early LL*@tue'); byTheApp('delete Bank')
  since('Hunter: refuse Dentist'); check(globalUndo(), 'Hunter refused', kept())
})
it('…and with Dentist refused before it, nothing done since: it goes', () => {
  morning('Dentist- Bank'); const was = kept(); press('bid Early LL*@tue'); byTheApp('delete Bank')
  expect(said(globalUndo())).toBe('goes'); expect(kept()).toBe(was)
})
