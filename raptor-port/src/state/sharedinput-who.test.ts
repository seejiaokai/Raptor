// @vitest-environment jsdom
/* WHO MAY CHANGE A SHARED INPUT, FILED FOR ONE PERSON AND THEN GIVEN OTHERS ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §2, §3, §6). His rulings:
   D4665 — the person it was filed for changes and deletes it for everyone too, while he is in it, beside whoever filed it and a
           scheduler, also after others are added; adding others never changes who filed it;
   D4667 — he gives and changes its one OIL answer as well. Whose bell asks stays its filer's (D762 reading 3).
   TURNED BY HIS D4760 (29 Dec 26): everyone named in it has that right, not the one it was first filed for alone, so the mark that
   said who that was (`first` on his entry) is written and read by nobody, and the cases that held it went with it. What binds him
   is what binds its filer: the kinds and the members' switch (D655, D658), where a scheduler put it (D1388).
   Everyone named, from the outset: sharedinput-keeps.test.ts. Who is told: sharedinput-who-bell.test.ts. The words: ui/sharedinput-who.test.tsx.
   The world and the doors: test-support/shareddelete-bell-kit.ts. Ranger, Hex, Outlaw are members who can sign in; Tally has none. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, mem, on } from '../test-support/msq-world'
import { ALL, AVAIL, DAY, HEX, HUNTER, MEETING, OUTLAW, RANGER, SABER, TALLY, added, approved, deleted, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { pieceOf, putPerson, swapPerson, toPeople } from '../engine/inputown'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { commitInput, commitInputEdit, draftOf, reassignInput, removeInput } from '../ui/inputedit'
import { placeOnRow, rowPut, rowTake } from '../ui/reqdoor'
import { fileStraight, setBidStates, setCell } from '../leavewar/state/store'
import { leaveInputAt, oilPendingFor } from '../leavewar/sync'
import { INPUT_FILER_NOTE, mayDeleteInput, mayEditInput } from './perms'
import { schedRecordsNow, resyncBeforeEnlist, schedApplyEnd, schedStore } from './sched-commit'
import { switchRoleView, writeInputs } from './store'
import { commitAs } from '../command/commit'
import { deriveActor } from '../command/actor'
import { globalRedo, globalUndo } from '../undo'
import { NOTICES } from './notices'

withThird()
beforeEach(() => { NOTICES.length = 0 })
// any: an input record is untyped (a verbatim port, src/engine/inputs.ts)
type Rec = any
const inIt = (): string[] => idsOf(the()).map(String)
const may = (who: string): boolean[] => { signInAs(who); return [mayEditInput(the()), mayDeleteInput(the())] }
const YES = [true, true], NO = [false, false]
const again = (who: string, over: Record<string, unknown> = {}): boolean => people(who, inIt(), over)
/** whoever carries the old mark of whom it was first filed for: nobody, since D4760 */
const marks = (r: Rec = the()): string[] => (r.people as Rec[]).filter(e => 'first' in e).map(e => String(e.p))
const said = (): string[] => vi.mocked(HOOKS.toast).mock.calls.map(c => String(c[0]))
/* the members' switch, turned with nobody's Undo list touched */
const flip = (onNow: boolean) => { if (onNow) delete mem['sqn142_u142@memberfile']; else mem['sqn142_u142@memberfile'] = 'false' }
const find = (id: string): Rec => INPUTS.find((r: Rec) => r.iid === id)
const drop = () => { INPUTS.splice(INPUTS.indexOf(the()), 1) }

describe('the person an input was filed for alone, and everyone added since, changes and deletes it beside its filer (D4665, D4760)', () => {
  it('Hex adds Outlaw: it is still Ranger’s filing; Ranger, Hex and Outlaw each change it, and Outlaw takes himself out', () => {
    filed('ranger', [HEX])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([inIt(), the().by]).toEqual([[HEX, OUTLAW], RANGER])
    expect([may('ranger'), may('hex'), may('outlaw')]).toEqual([YES, YES, YES])
    expect(again('ranger', { remarks: 'by Ranger' })).toBe(true)
    expect(again('hex', { sTime: '11:00', eTime: '12:00' })).toBe(true)
    expect(again('outlaw', { remarks: 'by Outlaw' })).toBe(true)
    expect(people('outlaw', [HEX])).toBe(true)
    expect([the().by, the().remarks, the().s, may('outlaw')]).toEqual([RANGER, 'by Outlaw', 660, NO])
  })
  for (const who of ['ranger', 'hex', 'outlaw']) it(`…and ${who} deletes it for everyone`, () => {
    filed('ranger', [HEX]); expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect(deleted(who)).toBe(true)
    expect(the()).toBeNull()
  })
  it('whoever adds the others: Saber, Ranger, Hex; and ALL AVAIL or ALL', () => {
    for (const [who, more] of [['saber', [OUTLAW]], ['ranger', [OUTLAW]], ['hex', [OUTLAW]], ['saber', [AVAIL]], ['ranger', [ALL]], ['hex', [AVAIL]]] as const) {
      filed('ranger', [HEX]); added(who, more)
      expect([may('hex'), the().by], `${who} adds ${more}`).toEqual([YES, RANGER])
      expect(again('hex', { remarks: 'his' }), `${who} adds ${more}`).toBe(true)
    }
  })
  it('a scheduler who files for Hex alone is its filer in the same way (reading 4)', () => {
    filed('saber', [HEX])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([the().by, may('hex'), may('outlaw')]).toEqual([SABER, YES, YES])
  })
  it('filed for several from the start, or for Hex and ALL AVAIL: Hex the same, whoever is named first and whoever files it; for ALL AVAIL alone, not', () => {
    for (const who of ['ranger', 'saber']) for (const list of [[HEX, TALLY], [TALLY, HEX], [HEX, AVAIL], [AVAIL, HEX], [AVAIL]]) {
      filed(who, list)
      expect([marks(), may('hex')], `${who} for ${list}`).toEqual([[], list.includes(HEX) ? YES : NO])
    }
  })
  it('filed for Hex on the Leave War, and a bid of his approved there, then made a Meeting: he has it', () => {
    signInAs('hunter')
    const had = new Set(INPUTS.map((r: Rec) => r.iid))
    expect(fileStraight([{ personId: HEX, date: DAY }], 'OD').done).toBe(1)
    const od = INPUTS.find((r: Rec) => !had.has(r.iid)) as Rec
    expect([idsOf(od), od.by]).toEqual([[HEX], HUNTER])
    signInAs('hunter')
    expect(commitInput(od, { ...draftOf(od), ...MEETING }, [HEX, OUTLAW])).toBe(true)
    signInAs('hex')
    expect([find(od.iid).by, mayEditInput(find(od.iid))]).toEqual([HUNTER, true])
    expect(removeInput(find(od.iid))).toBe(true)
    approved(HEX)
    expect(people('hunter', [HEX], MEETING)).toBe(true); added('hunter', [OUTLAW])
    expect([the().by, may('hex'), again('hex', { remarks: 'his' })]).toEqual([HUNTER, YES, true])
  })
  it('Hunter’s own leave, its next day approved by Saber, then a Meeting with Tally added: Saber filed it, and Hunter has it still, asked in his member view', () => {
    approved(HUNTER)
    expect(setCell(HUNTER, '2026-07-22', 'LL')).toBe(true)
    signInAs('saber'); setBidStates([{ personId: HUNTER, date: '2026-07-22' }], 'approved')
    const leave = leaveInputAt(HUNTER, DAY) as Rec
    expect([leave.by, leave.endDate, idsOf(leave)], 'the premise: one leave of two days, Saber’s approval').toEqual([SABER, 'Jul 22', [HUNTER]])
    expect(commitInput(leave, { ...draftOf(leave), ...MEETING }, [HUNTER, TALLY])).toBe(true)
    signInAs('hunter'); switchRoleView()
    try { expect(mayEditInput(find(leave.iid))).toBe(true) } finally { switchRoleView() }
  })
  it('nobody is marked as the one it was first filed for: not in the filing, in the text it is saved as, in a list made of the old shape, nor in a piece the app cuts (D4760)', () => {
    const kept = () => (schedRecordsNow().get(`inputs/${iid()}`)!.value as Rec).people
    for (const list of [[RANGER], [HEX], [HEX, OUTLAW], [AVAIL]]) {
      filed('ranger', list)
      expect([marks(), kept(), marks(pieceOf(the()))], `for ${list}`).toEqual([[], the().people, []])
    }
    const old = (o: Rec = {}): Rec => ({ person: HEX, by: RANGER, at: 5, type: 'Meeting', ...o })
    expect(toPeople(old()).people).toEqual([{ p: HEX, by: RANGER, at: 5 }])
    for (const o of [{ leftAt: { [OUTLAW]: 1 } }, { grp: 'g' }, { grpBy: RANGER }, { person: AVAIL }]) expect(marks(toPeople(old(o))), JSON.stringify(o)).toEqual([])
  })
})

describe('his right ends when he is out of it, and is his again once he is put back (D4760)', () => {
  const back = () => { expect([inIt().includes(HEX), may('hex')]).toEqual([true, YES]) }
  it('by its window', () => {
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    expect(people('saber', [OUTLAW])).toBe(true)
    expect(may('hex')).toEqual(NO)
    added('saber', [HEX]); back()
  })
  it('by its row on the schedule', () => {
    filed('ranger', [HEX], { start: '2026-07-15' }); added('ranger', [OUTLAW])
    const row = () => `g:2.${DAYS[2]!.ground.findIndex((g: Rec) => !!g && g.src === iid())}`
    signInAs('saber')
    expect(rowTake(placeOnRow(row(), HEX))).toBe('done')
    expect([inIt(), may('hex')]).toEqual([[OUTLAW], NO])
    signInAs('saber')
    expect(rowPut(`${row()}.+`, HEX)).toBe('done')
    back()
  })
  it('by an Unavailable row’s swap', () => {
    filed('ranger', [HEX], { type: 'Other', goes: 'u' }); added('ranger', [OUTLAW])
    signInAs('saber')
    expect(reassignInput(`${iid()}~${HEX}`, TALLY)).toBe(true)
    expect([inIt(), may('hex')]).toEqual([[TALLY, OUTLAW], NO])
    signInAs('saber')
    expect(reassignInput(`${iid()}~${TALLY}`, HEX)).toBe(true)
    back()
  })
  it('he takes himself out: his right goes with him; his Undo gives both back, and Redo takes them again', () => {
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    expect(people('hex', [OUTLAW])).toBe(true)
    expect([may('hex'), again('hex', { remarks: 'x' })]).toEqual([NO, false])
    added('ranger', [HEX]); back()
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    expect(people('hex', [OUTLAW])).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect([inIt(), mayEditInput(the())]).toEqual([[HEX, OUTLAW], true])
    expect(globalRedo().ok).toBe(true)
    expect([inIt(), mayEditInput(the())]).toEqual([[OUTLAW], false])
  })
  it('a one-person input in the old shape handed over in its window: who held it before is kept', () => {
    filed('ranger', [HEX])
    signInAs('saber')
    expect(writeInputs(() => { const r = the(); r.person = HEX; delete r.people })).toBe(true)
    expect(commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })).toBe(true)
    expect([inIt(), the().hand, the().leftAt]).toEqual([[OUTLAW], 1, { [HEX]: 1 }])
  })
})

describe('the one person it was not filed for (D4760, D655)', () => {
  it('Outlaw, put in Hex’s place, adds Tally: saved, still Ranger’s filing; from then on he changes it for everyone', () => {
    filed('ranger', [HEX])
    expect(people('saber', [OUTLAW])).toBe(true)
    expect(may('outlaw')).toEqual(YES)
    expect(people('outlaw', [OUTLAW, TALLY])).toBe(true)
    expect([inIt(), the().by]).toEqual([[OUTLAW, TALLY], RANGER])
    expect([again('outlaw', { remarks: 'more' }), may('outlaw'), may('ranger')]).toEqual([true, YES, YES])
    expect(people('outlaw', [TALLY])).toBe(true)
  })
  it('…and so does the last one left of several', () => {
    filed('ranger', [HEX, OUTLAW])
    expect(people('hex', [OUTLAW])).toBe(true)
    expect(people('outlaw', [OUTLAW, TALLY])).toBe(true)
    expect([the().by, may('outlaw'), may('ranger')]).toEqual([RANGER, YES, YES])
  })
})

describe('what the save check refuses, made by hand (D4665)', () => {
  const refused = (who: string, fn: () => void, what: string) => {
    signInAs(who)
    const was = JSON.stringify(INPUTS)
    expect(writeInputs(fn), what).toBe(false)
    expect(JSON.stringify(INPUTS), `${what}: nothing kept`).toBe(was)
  }
  it('who filed it changed as others are added, by Hex or by the one put in his place', () => {
    filed('ranger', [HEX])
    refused('hex', () => { putPerson(the(), OUTLAW, { by: HEX, at: Date.now() }); the().by = HEX }, 'Hex')
    expect(people('saber', [OUTLAW])).toBe(true)
    refused('outlaw', () => { putPerson(the(), TALLY, { by: OUTLAW, at: Date.now() }); the().by = OUTLAW }, 'Outlaw')
  })
  it('the old group fields put on an input that had none', () => {
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    refused('hex', () => { the().grp = 'g1'; the().grpBy = HEX }, 'both')
    refused('hex', () => { the().grpBy = HEX }, 'one alone')
  })
  it('his one-person input handed to another: at the door and by hand, as today; holding others, he leaves and adds in one save as its filer may', () => {
    filed('ranger', [HEX])
    vi.mocked(HOOKS.toast).mockClear()
    expect(people('hex', [OUTLAW])).toBe(false)
    expect(said()).toEqual(['Only a scheduler can move an input to another person'])
    refused('hex', () => { swapPerson(the(), HEX, OUTLAW, { by: HEX, at: Date.now() }) }, 'to Outlaw')
    refused('hex', () => { swapPerson(the(), HEX, OUTLAW, { by: HEX, at: Date.now() }); putPerson(the(), TALLY, { by: HEX, at: Date.now() }) }, 'to Outlaw and Tally')
    added('ranger', [OUTLAW])
    expect(people('hex', [OUTLAW, TALLY])).toBe(true)
    expect([inIt(), the().by, may('hex')]).toEqual([[OUTLAW, TALLY], RANGER, NO])
  })
  it('the members’ switch off, a kind he may not file for others, after he has left, and the place a scheduler set (D655, D658, D1388)', () => {
    filed('ranger', [HEX], { type: 'Other', goes: 'g' }); added('ranger', [OUTLAW])
    flip(false)
    expect(may('hex')).toEqual(NO)
    refused('hex', () => { the().remarks = 'off' }, 'the switch off')
    flip(true)
    refused('hex', () => { the().type = 'LL' }, 'retyped to a leave')
    expect(again('saber', { goes: 'u' })).toBe(true)
    refused('hex', () => { delete the().acc; delete the().schedPlaced }, 'moved back')
    expect(again('hex', { remarks: 'his' }), 'the rest is his').toBe(true)
    expect(again('saber', { type: 'LL', allday: true, title: '' })).toBe(true)
    expect(may('hex')).toEqual(NO)
    refused('hex', () => { the().remarks = 'on a leave' }, 'a leave')
    expect(again('saber', { type: 'Meeting' })).toBe(true)
    expect(people('hex', [OUTLAW])).toBe(true)
    refused('hex', () => { the().remarks = 'gone' }, 'after leaving')
    refused('hex', drop, 'deleted after leaving')
  })
})

/* (its cases of the mark itself went with the mark, D4760: who put each person in is what the list still protects, D4663) */
describe('the list of its people is not taken off by writing the input back to the old shape by hand (the code reads of 28 Dec 26)', () => {
  /** one person and no list, as inputs were saved before the list; what else it said of who was in it, gone */
  const toOld = (p: string, more: Rec = {}) => { const r = the(); r.person = p; delete r.people; delete r.leftAt; Object.assign(r, more) }
  const refused = (who: string, fn: () => void, what: string) => {
    signInAs(who)
    const was = JSON.stringify(INPUTS)
    expect(writeInputs(fn), what).toBe(false)
    expect(JSON.stringify(INPUTS), `${what}: nothing kept`).toBe(was)
  }
  it('Outlaw, put in Hex’s place by Saber, writes himself in as its one person with no list: refused, and Saber’s name on his entry stands', () => {
    filed('ranger', [HEX]); expect(people('saber', [OUTLAW])).toBe(true)
    refused('outlaw', () => toOld(OUTLAW), 'himself, the list gone')
    refused('outlaw', () => toOld(OUTLAW, { leftAt: { [HEX]: 1 } }), 'the same, saying Hex was in it before')
    expect(the().people[0].by).toBe(SABER)
  })
  it('Ranger, its filer, or Hex in it, takes the list off one filed for two, or for Hex alone', () => {
    filed('ranger', [HEX, TALLY])
    for (const who of ['ranger', 'hex']) refused(who, () => toOld(HEX), `${who}: Tally dropped with it`)
    filed('ranger', [HEX])
    for (const who of ['ranger', 'hex']) refused(who, () => toOld(HEX), `${who}: Hex’s own`)
    refused('ranger', () => toOld(HEX, { leftAt: { x: 1 } }), 'with somebody said to have been in it before')
  })
  it('one already in the old shape is not handed on by hand, nor put in a group; its honest rewrite with the list goes', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX))).toBe(true)
    refused('ranger', () => { the().person = OUTLAW }, 'handed on in the old shape')
    for (const g of [{ grp: 'g' }, { grpBy: RANGER }, { grp: 'g', grpBy: RANGER }]) refused('ranger', () => { Object.assign(the(), g) }, `put in a group: ${Object.keys(g)}`)
    signInAs('ranger')
    expect(writeInputs(() => { toPeople(the()) }), 'the control').toBe(true)
    expect([inIt(), marks()]).toEqual([[HEX], []])
  })
  it('his own Undo of the change that gave it its list takes the list off again, and Redo puts it back (the control)', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX))).toBe(true)
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect(globalUndo().ok).toBe(true)
    expect([the().person, the().people]).toEqual([HEX, undefined])
    expect(globalRedo().ok).toBe(true)
    expect(inIt()).toEqual([HEX, OUTLAW])
  })
})

describe('Undo and Redo of his own step (D4665, D148)', () => {
  const ok = (r: { ok: boolean }, what: string) => expect(r.ok, `${what}: ${JSON.stringify(r)}`).toBe(true)
  /* [what, the set-up, who presses, the step] */
  const STEPS: Array<[string, () => void, string, () => boolean]> = [
    ['Hex takes himself and Outlaw out in one save', () => { filed('ranger', [HEX]); added('ranger', [OUTLAW, TALLY]) }, 'hex', () => people('hex', [TALLY])],
    ['Hex deletes it', () => { filed('ranger', [HEX]); added('ranger', [OUTLAW]) }, 'hex', () => deleted('hex')],
    ['Hex adds Tally', () => { filed('ranger', [HEX]) }, 'hex', () => people('hex', [HEX, TALLY])],
    ['Outlaw, put in Hex’s place, adds Tally', () => { filed('ranger', [HEX]); expect(people('saber', [OUTLAW])).toBe(true) }, 'outlaw', () => people('outlaw', [OUTLAW, TALLY])],
  ]
  for (const [what, setUp, , step] of STEPS) {
    it(`${what}: undone, redone and undone again, exactly`, () => {
      setUp()
      const was = structuredClone(the()), shot = () => structuredClone(the())
      expect(step()).toBe(true)
      const is = shot()
      ok(globalUndo(), 'Undo'); expect(shot()).toEqual(was)
      ok(globalRedo(), 'Redo'); expect(shot()).toEqual(is)
      ok(globalUndo(), 'Undo again'); expect(shot()).toEqual(was)
    })
    it(`${what}: with the members’ switch off since, neither its Undo nor its Redo goes`, () => {
      setUp()
      expect(step()).toBe(true)
      const is = structuredClone(the())
      flip(false)
      expect(globalUndo().ok).toBe(false); expect(structuredClone(the())).toEqual(is)
      flip(true); ok(globalUndo(), 'on again'); flip(false)
      const was = structuredClone(the())
      expect(globalRedo().ok).toBe(false); expect(structuredClone(the())).toEqual(was)
      flip(true)
    })
  }
  it('a save made by hand that only calls itself an Undo is asked one way, as any other', () => {
    const raw = (fn: () => void): boolean => (commitAs({ type: 'undo.restore', scope: { module: 'inputs' }, meta: null, apply: txn => { resyncBeforeEnlist(); txn.enlist(schedStore); fn(); schedApplyEnd() } },
      { actor: deriveActor(), origin: 'restore' }) as { ok?: boolean }).ok !== false
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    const e = structuredClone(the().people[0])
    expect(people('hex', [OUTLAW])).toBe(true)
    signInAs('hex')
    expect(raw(() => { the().people = [e, ...the().people]; the().remarks = 'mine again' })).toBe(false)
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    const whole = structuredClone(the())
    expect(deleted('ranger')).toBe(true)
    signInAs('hex')
    expect(raw(() => { INPUTS.push(whole) })).toBe(false)
  })
})

describe('its one OIL answer (D4667, D4760, D762)', () => {
  const SAT = '2026-07-18', duty = { type: 'Duty', start: SAT, title: '' }
  it('Hex changes the answer Ranger gave after adding Outlaw, for both; Outlaw changes it too; an amount the day does not give is refused', () => {
    filed('ranger', [HEX], duty)
    signInAs('ranger')
    expect(commitInput(the(), draftOf(the()), [HEX], { oil: { [SAT]: 0.5 } })).toBe(true)
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect(the().oil).toEqual({ [SAT]: 0.5 })
    signInAs('hex')
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [SAT]: 0 } })).toBe(true)
    expect(the().oil).toEqual({ [SAT]: 0 })
    expect(writeInputs(() => { the().oil = { [SAT]: 1 } }), 'more than its hours give').toBe(false)
    expect(writeInputs(() => { the().oil = { '2026-07-21': 0.5 } }), 'a day it does not cover').toBe(false)
    signInAs('outlaw')
    expect(writeInputs(() => { the().oil = { [SAT]: 1 } }), 'Outlaw: more than its hours give').toBe(false)
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [SAT]: 0.5 } })).toBe(true)
    expect(the().oil).toEqual({ [SAT]: 0.5 })
  })
  it('still owed, it is asked on Ranger’s bell and only his, once Hex has added Outlaw; Hex may still answer it', () => {
    on(15)
    filed('ranger', [HEX], duty)
    const asks = (who: string, pid: string) => { signInAs(who); return oilPendingFor(pid).some(x => x.iid === iid()) }
    expect([asks('hex', HEX), asks('ranger', RANGER)]).toEqual([true, false])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([asks('ranger', RANGER), asks('hex', HEX), asks('outlaw', OUTLAW)]).toEqual([true, false, false])
    signInAs('hex')
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [SAT]: 0.5 } })).toBe(true)
    expect(asks('ranger', RANGER)).toBe(false)
  })
})

describe('the note the server’s rules are translated from (D200; docs/data-model.md §11 word for word: perms.test.ts)', () => {
  it('says who has the right, and that adding people changes no filer (D4665, D4760)', () => {
    expect(INPUT_FILER_NOTE).toContain('D4665'); expect(INPUT_FILER_NOTE).toContain('D4760')
    expect(INPUT_FILER_NOTE).not.toContain('is one I filed from then on')
  })
})
