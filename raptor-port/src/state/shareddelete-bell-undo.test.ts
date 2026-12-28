// @vitest-environment jsdom
/* UNDO AND REDO OF THE SCHEDULERS' BELL LINES ABOUT A SHARED INPUT ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2c — his D4347, D4490, D4493, D4495).
   An Undo takes the step's own lines away with the change, a Redo puts them back; a scheduler who stopped being one between
   them is left out, and neither press is ever refused because of a line. A line read before its Undo goes all the same and
   nobody is told, as every input line today: [BELL-WORDS-CLEAR] builds the answer his D2561 asks for.
   Who is told in the first place, the words and the save check: shareddelete-bell.test.ts. Somebody else's change between a
   person's own press and his Undo cannot happen in one browser today (docs/cannot-happen-today.md, others-change): it is
   made here with the Undo list kept. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { AVAIL, DRIFTER, FIVE, HEX, HUNTER, KESTREL, OUTLAW, RANGER, SABER, TALLY,
  added, deleted, filed, iid, lines, people, readers, the, told } from '../test-support/shareddelete-bell-kit'
import { INPUTS } from '../engine/inputs'
import { NOTICES } from './notices'
import { markAllNoticesRead } from './noticeseen'
import { accountsLoad, saveAccess, sessionFor, signIn, updateAccount } from './accounts'
import { setMe, setSession } from './auth'
import { unitsLoad } from './units'
import { archivePerson } from '../leavewar/sync'
import { commitAs } from '../command/commit'
import { deriveActor } from '../command/actor'
import { resyncBeforeEnlist, schedApplyEnd, schedStore } from './sched-commit'
import { globalRedo, globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const reload = () => { unitsLoad(); accountsLoad() }
/* `who` at the keyboard, the Undo list of whoever was there kept (a real sign-in empties it) */
const sit = (who: Who): void => { const [n, p] = SIGN[who]; setSession(sessionFor(signIn(n, p))); setMe(PID[who]) }
const meanwhile = (who: Who, back: Who, fn: () => void): void => { sit(who); fn(); reload(); sit(back) }
const ok = (r: { ok: boolean }, what: string): void => { expect(r.ok, `${what}: ${JSON.stringify(r)}`).toBe(true) }
const five = (who: string) => [`Deleted for all 5 people · ${who}`]

describe('a deleted shared input, undone and redone (D4347, D4490)', () => {
  for (const [who, name] of [['ranger', 'Ranger'], ['saber', 'Saber']] as const) {
    it(`by ${name}: the input is back exactly and no line is left; the Redo puts both back, the very same lines`, () => {
      filed('ranger', FIVE)
      const was = structuredClone(the())
      expect(deleted(who)).toBe(true)
      const bell = structuredClone(NOTICES)
      expect(told(HUNTER)).toEqual(five(name))
      ok(globalUndo(), 'Undo')
      expect([structuredClone(the()), NOTICES]).toEqual([was, []])
      ok(globalRedo(), 'Redo')
      expect([the(), NOTICES]).toEqual([null, bell])
      ok(globalUndo(), 'Undo again')
      expect([structuredClone(the()), NOTICES]).toEqual([was, []])
    })
  }
  it('read before the Undo: the line goes and nobody is told the input is back, as every input line today', () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    meanwhile('hunter', 'ranger', () => { markAllNoticesRead() })
    ok(globalUndo(), 'Undo')
    expect([the() != null, NOTICES]).toEqual([true, []])
  })
  it('undone, then deleted again: every scheduler is told afresh', () => {
    filed('ranger', [...FIVE, AVAIL]); expect(deleted('ranger')).toBe(true)
    ok(globalUndo(), 'Undo')
    expect(deleted('ranger')).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['Deleted for 5 people and ALL AVAIL · Ranger'], ['Deleted for 5 people and ALL AVAIL · Ranger']])
  })
})

describe('a reader who is no longer a scheduler of the squadron: neither press is refused (D4347, D2218, D2310)', () => {
  /* Kestrel holds Plan of 142 throughout; what ends is Hunter's or Kestrel's right */
  const ends: Array<[string, string, () => void]> = [
    ['Hunter’s sign-in switched off', HUNTER, () => { expect(updateAccount(ACCT.hunter, { on: false })).toBeNull() }],
    ['Hunter made a member', HUNTER, () => { expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull() }],
    ['Hunter archived', HUNTER, () => { expect(archivePerson(HUNTER).bad).toBeNull() }],
    ['Kestrel’s Plan of 142 ended', KESTREL, () => { expect(saveAccess(ACCT.kestrel, { grants: { u142: 'none' } })).toBeNull() }],
  ]
  const all = [SABER, HUNTER, KESTREL]
  const set = () => { signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); reload(); filed('ranger', FIVE) }
  for (const [name, gone, end] of ends) {
    it(`${name} before Ranger’s Undo: the Undo goes through and takes every line`, () => {
      set(); expect(deleted('ranger')).toBe(true)
      expect(lines().map(n => n.to).sort()).toEqual([...all].sort())
      meanwhile('saber', 'ranger', end)
      ok(globalUndo(), 'Undo')
      expect([the() != null, lines()]).toEqual([true, []])
    })
    it(`${name} between Ranger’s Undo and his Redo: the Redo goes through without that line; Undo and Redo again the same`, () => {
      set(); expect(deleted('ranger')).toBe(true)
      ok(globalUndo(), 'Undo')
      meanwhile('saber', 'ranger', end)
      for (const press of ['Redo', 'Redo again']) {
        ok(globalRedo(), press)
        expect([the(), lines().map(n => n.to).sort()], press).toEqual([null, all.filter(p => p !== gone).sort()])
        for (const p of [DRIFTER, HEX, OUTLAW, TALLY]) expect(told(p), p).toEqual(['Deleted · Ranger'])
        ok(globalUndo(), `Undo after ${press}`)
        expect([the() != null, lines()]).toEqual([true, []])
      }
    })
  }
  it('the same for a scheduler’s own delete: Hunter’s Redo leaves out Kestrel, whose Plan of 142 ended', () => {
    set(); expect(deleted('hunter')).toBe(true)
    ok(globalUndo(), 'Undo')
    meanwhile('saber', 'hunter', () => { expect(saveAccess(ACCT.kestrel, { grants: { u142: 'none' } })).toBeNull() })
    ok(globalRedo(), 'Redo')
    expect(lines().map(n => n.to)).toEqual([SABER])
  })
})

describe('the scheduler whose person was taken off, undone and redone (D4493)', () => {
  const set = () => { filed('ranger', [RANGER, HEX, TALLY]); added('hunter', [OUTLAW]); expect(people('ranger', [RANGER, HEX, TALLY])).toBe(true) }
  const adder = () => the().people.find((e: { p: string }) => e.p === OUTLAW)?.by
  it('Undo puts Outlaw back, still added by Hunter, and takes the line; Redo brings it back; taken off afresh, Hunter is told afresh', () => {
    set()
    const bell = structuredClone(NOTICES)
    expect(told(HUNTER)).toEqual(['Outlaw taken off · Ranger'])
    ok(globalUndo(), 'Undo')
    expect([adder(), NOTICES]).toEqual([HUNTER, []])
    ok(globalRedo(), 'Redo')
    expect([adder(), NOTICES]).toEqual([undefined, bell])
    ok(globalUndo(), 'Undo again')
    expect(people('ranger', [RANGER, HEX, TALLY])).toBe(true)
    expect(told(HUNTER)).toEqual(['Outlaw taken off · Ranger'])
  })
  it('Hunter made a member between them: neither press refused, the line left out', () => {
    set()
    ok(globalUndo(), 'Undo')
    meanwhile('saber', 'ranger', () => { expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull() })
    ok(globalRedo(), 'Redo')
    expect([adder(), lines(), told(OUTLAW)]).toEqual([undefined, [], ['You were taken off · Ranger']])
    ok(globalUndo(), 'Undo again')
    expect(adder()).toBe(HUNTER)
  })
  it('emptied to Outlaw and deleted: Undo and Redo the same (the words, D4664)', () => {
    filed('ranger', [RANGER]); added('hunter', [OUTLAW])
    expect(people('ranger', [OUTLAW])).toBe(true); NOTICES.length = 0
    expect(deleted('ranger')).toBe(true)
    const bell = structuredClone(NOTICES)
    expect(told(HUNTER)).toEqual(['Deleted, with only Outlaw in it · Ranger'])
    ok(globalUndo(), 'Undo'); expect([adder(), NOTICES]).toEqual([HUNTER, []])
    ok(globalRedo(), 'Redo'); expect([the(), NOTICES]).toEqual([null, bell])
  })
})

describe('a line goes, or comes back, only by the Undo or Redo of its own step (D4347; data-model.md §11)', () => {
  it('a command that only calls itself a restore takes none away, puts none back, and deletes no input with nobody told', () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    const raw = (fn: () => void): boolean => {
      const r = commitAs({ type: 'undo.restore', scope: { module: 'inputs' }, meta: null, apply: txn => { resyncBeforeEnlist(); txn.enlist(schedStore); fn(); schedApplyEnd() } },
        { actor: deriveActor(), origin: 'restore' }) as { ok?: boolean }
      return r.ok !== false
    }
    const line = structuredClone(lines()[0]!), was = NOTICES.length
    expect(raw(() => { NOTICES.splice(NOTICES.findIndex(n => n.id === line.id), 1) }), 'takes one away').toBe(false)
    expect(raw(() => { NOTICES.push({ ...line, id: 'nforged' }) }), 'puts one').toBe(false)
    expect(NOTICES.length).toBe(was)
    filed('ranger', FIVE)
    expect(raw(() => { INPUTS.splice(INPUTS.findIndex((r: { iid: string }) => r.iid === iid()), 1) }), 'a delete under that label').toBe(false)
    expect(the()).toBeTruthy()
  })
  it('an Undo of a filing tells no scheduler, and its Redo none', () => {
    signInAs('ranger'); filed('ranger', FIVE)
    ok(globalUndo(), 'Undo of the filing')
    expect([the(), readers()]).toEqual([null, []])
    ok(globalRedo(), 'Redo')
    expect(lines()).toEqual([])
  })
})
