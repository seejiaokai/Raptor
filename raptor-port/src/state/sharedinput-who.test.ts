// @vitest-environment jsdom
/* WHO MAY CHANGE A SHARED INPUT: THE PERSON IT WAS FIRST FILED FOR ALONE ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §2, §3, §6). His rulings:
   D4665 — an input first filed for one person alone may be changed and deleted for everyone by that person too, while he is in it,
           beside whoever filed it and a scheduler, also after others are added; adding others never changes who filed it;
   D4667 — he gives and changes its one OIL answer as well. Whose bell asks stays its filer's (D762 reading 3).
   What limits him is what limits its filer: the kinds and the members' switch (D655, D658), where a scheduler put it (D1388).
   Kept as one mark on his own entry in the input's list (`first`), written by the filing alone (engine/inputown.ts markFirst), read by
   one reader (engine/inputs.ts firstOf). Who is told: sharedinput-who-bell.test.ts. The words: ui/sharedinput-who.test.tsx.
   The world and the doors: test-support/shareddelete-bell-kit.ts. Ranger, Hex, Outlaw are members who can sign in; Tally has none. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, mem, on } from '../test-support/msq-world'
import { ALL, AVAIL, DAY, HEX, HUNTER, MEETING, OUTLAW, RANGER, SABER, TALLY, added, approved, deleted, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, firstOf, idsOf, shapeProblem } from '../engine/inputs'
import { markFirst, pieceOf, putPerson, swapPerson, toPeople } from '../engine/inputown'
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
const marks = (r: Rec = the()): string[] => (r.people as Rec[]).filter(e => 'first' in e).map(e => `${e.p}:${e.first}`)
const said = (): string[] => vi.mocked(HOOKS.toast).mock.calls.map(c => String(c[0]))
/* the members' switch, turned with nobody's Undo list touched */
const flip = (onNow: boolean) => { if (onNow) delete mem['sqn142_u142@memberfile']; else mem['sqn142_u142@memberfile'] = 'false' }
const find = (id: string): Rec => INPUTS.find((r: Rec) => r.iid === id)
const drop = () => { INPUTS.splice(INPUTS.indexOf(the()), 1) }

describe('the person an input was first filed for alone changes and deletes it beside its filer, also after others are added (D4665)', () => {
  it('Hex, first and alone, adds Outlaw: it is still Ranger’s filing; Ranger and Hex each change it, Outlaw only takes himself out', () => {
    filed('ranger', [HEX])
    expect([marks(), firstOf(the())]).toEqual([[`${HEX}:true`], HEX])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([inIt(), the().by, firstOf(the())]).toEqual([[HEX, OUTLAW], RANGER, HEX])
    expect([may('ranger'), may('hex'), may('outlaw')]).toEqual([YES, YES, NO])
    expect(again('ranger', { remarks: 'by Ranger' })).toBe(true)
    expect(again('hex', { sTime: '11:00', eTime: '12:00' })).toBe(true)
    expect(again('outlaw', { remarks: 'by Outlaw' })).toBe(false)
    expect(people('outlaw', [HEX])).toBe(true)
    expect([the().by, the().remarks, the().s, firstOf(the())]).toEqual([RANGER, 'by Ranger', 660, HEX])
  })
  for (const who of ['ranger', 'hex']) it(`…and ${who} deletes it for everyone`, () => {
    filed('ranger', [HEX]); expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect(deleted('outlaw')).toBe(false)
    expect(deleted(who)).toBe(true)
    expect(the()).toBeNull()
  })
  it('whoever adds the others: Saber, Ranger, Hex; and ALL AVAIL or ALL, which narrows D770 for him alone', () => {
    for (const [who, more] of [['saber', [OUTLAW]], ['ranger', [OUTLAW]], ['hex', [OUTLAW]], ['saber', [AVAIL]], ['ranger', [ALL]], ['hex', [AVAIL]]] as const) {
      filed('ranger', [HEX]); added(who, more)
      expect([may('hex'), the().by, marks()], `${who} adds ${more}`).toEqual([YES, RANGER, [`${HEX}:true`]])
      expect(again('hex', { remarks: 'his' }), `${who} adds ${more}`).toBe(true)
    }
  })
  it('a scheduler who files for Hex alone is its filer in the same way (reading 4)', () => {
    filed('saber', [HEX])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([the().by, may('hex'), may('outlaw')]).toEqual([SABER, YES, NO])
  })
  it('filed for several from the start, or for Hex and ALL AVAIL: nobody is its first person, whoever is named first and whoever files it', () => {
    for (const who of ['ranger', 'saber']) for (const list of [[HEX, TALLY], [TALLY, HEX], [HEX, AVAIL], [AVAIL, HEX], [AVAIL]]) {
      filed(who, list)
      expect([marks(), firstOf(the()), may('hex')], `${who} for ${list}`).toEqual([[], null, NO])
    }
  })
  it('filed for Hex on the Leave War, and a bid of his approved there, then made a Meeting: he has it', () => {
    signInAs('hunter')
    const had = new Set(INPUTS.map((r: Rec) => r.iid))
    expect(fileStraight([{ personId: HEX, date: DAY }], 'OD').done).toBe(1)
    const od = INPUTS.find((r: Rec) => !had.has(r.iid)) as Rec
    expect([marks(od), od.by]).toEqual([[`${HEX}:true`], HUNTER])
    signInAs('hunter')
    expect(commitInput(od, { ...draftOf(od), ...MEETING }, [HEX, OUTLAW])).toBe(true)
    signInAs('hex')
    expect([find(od.iid).by, mayEditInput(find(od.iid))]).toEqual([HUNTER, true])
    expect(removeInput(find(od.iid))).toBe(true)
    approved(HEX)
    expect(marks()).toEqual([`${HEX}:true`])
    expect(people('hunter', [HEX], MEETING)).toBe(true); added('hunter', [OUTLAW])
    expect([the().by, may('hex'), again('hex', { remarks: 'his' })]).toEqual([HUNTER, YES, true])
  })
  it('Hunter’s own leave, its next day approved by Saber, then a Meeting with Tally added: Saber filed it, and Hunter has it still, asked in his member view', () => {
    approved(HUNTER)
    expect(setCell(HUNTER, '2026-07-22', 'LL')).toBe(true)
    signInAs('saber'); setBidStates([{ personId: HUNTER, date: '2026-07-22' }], 'approved')
    const leave = leaveInputAt(HUNTER, DAY) as Rec
    expect([leave.by, leave.endDate, firstOf(leave)], 'the premise: one leave of two days, Saber’s approval').toEqual([SABER, 'Jul 22', HUNTER])
    expect(commitInput(leave, { ...draftOf(leave), ...MEETING }, [HUNTER, TALLY])).toBe(true)
    signInAs('hunter'); switchRoleView()
    try { expect(mayEditInput(find(leave.iid))).toBe(true) } finally { switchRoleView() }
  })
  it('a member files for himself: the mark is on him and is saved with the filing', () => {
    filed('ranger', [RANGER])
    expect(marks()).toEqual([`${RANGER}:true`])
    const kept = () => (schedRecordsNow().get(`inputs/${iid()}`)!.value as Rec).people
    expect(kept()).toEqual(the().people)
    /* …and one filed for two is saved with none, though its record is made for the first of them */
    filed('ranger', [HEX, OUTLAW])
    expect([marks(), kept()]).toEqual([[], the().people])
  })
  it('the marker sets it on the one named person and clears it everywhere else; the shape refuses two (its one writer)', () => {
    const r: Rec = { people: [{ p: HEX, first: true }, { p: OUTLAW, first: true }] }
    expect(shapeProblem({ ...r, type: 'Meeting', date: 'Jul 21', yr: 2026 })).not.toBe('')
    markFirst(r); expect(r.people).toEqual([{ p: HEX }, { p: OUTLAW }])
    r.people = [{ p: HEX, by: RANGER }]; markFirst(r); expect(r.people).toEqual([{ p: HEX, by: RANGER, first: true }])
    r.people = [{ p: AVAIL, first: true }]; markFirst(r); expect(r.people).toEqual([{ p: AVAIL }])
  })
  it('the old shape: its one person is read as the first, his entry marked with the list; not where somebody was in it before', () => {
    const old = (o: Rec = {}): Rec => ({ person: HEX, by: RANGER, at: 5, type: 'Meeting', ...o })
    expect([firstOf(old()), toPeople(old()).people]).toEqual([HEX, [{ p: HEX, by: RANGER, at: 5, first: true }]])
    for (const o of [{ leftAt: { [OUTLAW]: 1 } }, { grp: 'g' }, { grpBy: RANGER }, { person: AVAIL }, { person: null }]) {
      expect([firstOf(old(o)), marks(toPeople(old(o)))], JSON.stringify(o)).toEqual([null, []])
    }
  })
  it('a piece the app cuts copies the entry, the mark with it', () => {
    filed('ranger', [HEX])
    expect(firstOf(pieceOf(the()))).toBe(HEX)
  })
})

describe('his right ends when he is out of it, and is not his again if someone puts him back (D4665 reading 3)', () => {
  const back = () => { expect([inIt().includes(HEX), firstOf(the()), may('hex')]).toEqual([true, null, NO]) }
  it('by its window', () => {
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    expect(people('saber', [OUTLAW])).toBe(true)
    expect(firstOf(the())).toBeNull()
    added('saber', [HEX]); back()
  })
  it('by its row on the schedule', () => {
    filed('ranger', [HEX], { start: '2026-07-15' }); added('ranger', [OUTLAW])
    const row = () => `g:2.${DAYS[2]!.ground.findIndex((g: Rec) => !!g && g.src === iid())}`
    signInAs('saber')
    expect(rowTake(placeOnRow(row(), HEX))).toBe('done')
    expect(inIt()).toEqual([OUTLAW])
    expect(rowPut(`${row()}.+`, HEX)).toBe('done')
    back()
  })
  it('by an Unavailable row’s swap', () => {
    filed('ranger', [HEX], { type: 'Other', goes: 'u' }); added('ranger', [OUTLAW])
    signInAs('saber')
    expect(reassignInput(`${iid()}~${HEX}`, TALLY)).toBe(true)
    expect(inIt()).toEqual([TALLY, OUTLAW])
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
    expect([firstOf(the()), mayEditInput(the())]).toEqual([HEX, true])
    expect(globalRedo().ok).toBe(true)
    expect([inIt(), firstOf(the())]).toEqual([[OUTLAW], null])
  })
  it('a one-person input in the old shape handed over in its window: the newcomer is never read as the first', () => {
    filed('ranger', [HEX])
    signInAs('saber')
    expect(writeInputs(() => { const r = the(); r.person = HEX; delete r.people })).toBe(true)
    expect(commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })).toBe(true)
    expect([inIt(), firstOf(the()), the().hand, the().leftAt]).toEqual([[OUTLAW], null, 1, { [HEX]: 1 }])
  })
})

describe('the one person who is not the first (D4665 reading 5, D655, D763)', () => {
  it('Outlaw, put in Hex’s place, adds Tally: saved, still Ranger’s filing; from then on he only takes himself out', () => {
    filed('ranger', [HEX])
    expect(people('saber', [OUTLAW])).toBe(true)
    expect(may('outlaw')).toEqual(YES)
    expect(people('outlaw', [OUTLAW, TALLY])).toBe(true)
    expect([inIt(), the().by, marks()]).toEqual([[OUTLAW, TALLY], RANGER, []])
    expect([again('outlaw', { remarks: 'more' }), may('outlaw'), may('ranger')]).toEqual([false, NO, YES])
    expect(people('outlaw', [TALLY])).toBe(true)
  })
  it('…and so does the last one left of several', () => {
    filed('ranger', [HEX, OUTLAW])
    expect(people('hex', [OUTLAW])).toBe(true)
    expect(people('outlaw', [OUTLAW, TALLY])).toBe(true)
    expect([the().by, may('outlaw'), may('ranger')]).toEqual([RANGER, NO, YES])
  })
})

describe('what the save check refuses, made by hand (D4665)', () => {
  const refused = (who: string, fn: () => void, what: string) => {
    signInAs(who)
    const was = JSON.stringify(INPUTS)
    expect(writeInputs(fn), what).toBe(false)
    expect(JSON.stringify(INPUTS), `${what}: nothing kept`).toBe(was)
  }
  const own = (p: string, by = p, more: Rec = {}) => ({ p, by, at: Date.now(), ...more })
  it('the mark put on an entry that stood, on a new entry, or taken off his: by its filer, by him, by another man in it', () => {
    filed('ranger', [HEX, OUTLAW])
    for (const who of ['ranger', 'outlaw', 'hex']) refused(who, () => { the().people[1].first = true }, `${who}: on an entry that stood`)
    refused('ranger', () => { the().people = [...the().people, own(TALLY, RANGER, { h: 1, first: true })]; the().hand = 1 }, 'on a new entry')
    filed('ranger', [HEX]); added('ranger', [OUTLAW])
    refused('ranger', () => { delete the().people[0].first }, 'taken off Hex')
    filed('ranger', [HEX])
    refused('hex', () => { the().people = [...the().people.map((e: Rec) => ({ p: e.p, by: e.by, at: e.at })), own(OUTLAW, HEX, { h: 1, first: true })]; the().hand = 1 }, 'passed to the man he adds')
  })
  it('a filing for two with one of them marked; the control, one marked', () => {
    const rec = (ps: Rec[]) => ({ iid: 'ihand', type: 'Meeting', date: 'Jul 21', yr: 2026, allday: false, s: 540, e: 600, remarks: '', mod: '2026-07-15', by: RANGER, at: Date.now(), modBy: RANGER, modAt: Date.now(), people: ps })
    refused('ranger', () => { INPUTS.push(rec([own(HEX, RANGER, { first: true }), own(OUTLAW, RANGER)])) }, 'two, Hex marked')
    refused('ranger', () => { INPUTS.push(rec([own(HEX, RANGER, { first: 'yes' })])) }, 'a mark that is not the app’s')
    refused('ranger', () => { INPUTS.push(rec([own(AVAIL, RANGER, { first: true })])) }, 'on ALL AVAIL')
    signInAs('ranger')
    expect(writeInputs(() => { INPUTS.push(rec([own(HEX, RANGER, { first: true })])) }), 'the control').toBe(true)
  })
  it('one in the old shape gets its list with the mark only where he was read as its first', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => { const r = the(); r.person = HEX; r.leftAt = { [OUTLAW]: 1 }; r.hand = 1; delete r.people })).toBe(true)
    refused('ranger', () => { toPeople(the()); the().people[0].first = true }, 'somebody was in it before him')
    signInAs('ranger')
    expect(writeInputs(() => { toPeople(the()) }), 'the control').toBe(true)
  })
  it('who filed it changed as others are added, by Hex or by the one person who is not the first', () => {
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

describe('the mark is not made, or taken off one who stays, by writing the input back to the old shape by hand (D4665; the code reads of 28 Dec 26)', () => {
  /** one person and no list, as inputs were saved before the list; what else it said of who was in it, gone */
  const toOld = (p: string, more: Rec = {}) => { const r = the(); r.person = p; delete r.people; delete r.leftAt; Object.assign(r, more) }
  const refused = (who: string, fn: () => void, what: string) => {
    signInAs(who)
    const was = JSON.stringify(INPUTS)
    expect(writeInputs(fn), what).toBe(false)
    expect(JSON.stringify(INPUTS), `${what}: nothing kept`).toBe(was)
  }
  it('Outlaw, put in Hex’s place by Saber, writes himself in as the one it was first filed for: refused, and Saber’s name on his entry stands', () => {
    filed('ranger', [HEX]); expect(people('saber', [OUTLAW])).toBe(true)
    refused('outlaw', () => toOld(OUTLAW), 'himself, the list gone')
    refused('outlaw', () => toOld(OUTLAW, { leftAt: { [HEX]: 1 } }), 'the same, saying Hex was in it before')
    expect([firstOf(the()), the().people[0].by]).toEqual([null, SABER])
    expect(people('outlaw', [OUTLAW, TALLY])).toBe(true)
    expect(may('outlaw'), 'he only takes himself out').toEqual(NO)
  })
  it('Ranger, its filer, makes one filed for two Hex’s alone, or takes the mark off Hex, who stays; and Hex writes his own back', () => {
    filed('ranger', [HEX, TALLY])
    refused('ranger', () => toOld(HEX), 'one of two made the first')
    filed('ranger', [HEX])
    refused('ranger', () => toOld(HEX, { leftAt: { x: 1 } }), 'Hex’s mark taken off')
    refused('hex', () => toOld(HEX), 'the first himself, the list gone')
    expect(firstOf(the())).toBe(HEX)
  })
  it('one already in the old shape: the person in it does not become its first by dropping what says somebody was in it before, nor stop being it', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX, { leftAt: { [OUTLAW]: 1 }, hand: 1 }))).toBe(true)
    refused('hex', () => { delete the().leftAt }, 'Hex drops it')
    refused('ranger', () => { delete the().leftAt }, 'Ranger drops it for him')
    refused('hex', () => { the().leftAt = 0 }, 'emptied')
    signInAs('hex')
    expect(writeInputs(() => { toPeople(the()) }), 'the control: its honest rewrite with the list').toBe(true)
    expect(firstOf(the())).toBeNull()
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX))).toBe(true)
    expect(firstOf(the()), 'the premise: read as the first').toBe(HEX)
    refused('ranger', () => { the().leftAt = { [OUTLAW]: 1 } }, 'said to have held somebody before him')
    refused('ranger', () => { the().person = OUTLAW }, 'handed on in the old shape')
    for (const g of [{ grp: 'g' }, { grpBy: RANGER }, { grp: 'g', grpBy: RANGER }]) refused('ranger', () => { Object.assign(the(), g) }, `put in a group: ${Object.keys(g)}`)
  })
  it('…nor by dropping the old group fields: they go only with the list, which then marks nobody', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX, { grp: 'g', grpBy: RANGER }))).toBe(true)
    expect(firstOf(the()), 'the premise').toBeNull()
    for (const who of ['hex', 'ranger']) refused(who, () => { delete the().grp; delete the().grpBy }, `${who} drops them`)
    signInAs('ranger')
    expect(writeInputs(() => { toPeople(the()) }), 'the control').toBe(true)
    expect([firstOf(the()), marks()]).toEqual([null, []])
  })
  it('his own Undo of the change that gave it its list takes the list off again, and Redo puts it back (the control)', () => {
    filed('ranger', [HEX]); signInAs('saber')
    expect(writeInputs(() => toOld(HEX))).toBe(true)
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([marks(), globalUndo().ok]).toEqual([[`${HEX}:true`], true])
    expect([the().person, the().people, firstOf(the())]).toEqual([HEX, undefined, HEX])
    expect(globalRedo().ok).toBe(true)
    expect([inIt(), marks()]).toEqual([[HEX, OUTLAW], [`${HEX}:true`]])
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

describe('its one OIL answer (D4667, D762)', () => {
  const SAT = '2026-07-18', duty = { type: 'Duty', start: SAT, title: '' }
  it('Hex changes the answer Ranger gave after adding Outlaw, for both; Outlaw may not; an amount the day does not give is refused', () => {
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
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [SAT]: 0.5 } })).toBe(false)
    expect(writeInputs(() => { the().oil = { [SAT]: 0.5 } })).toBe(false)
    expect(the().oil).toEqual({ [SAT]: 0 })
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
  it('says who keeps the right, and that adding people changes no filer (D4665, D4667)', () => {
    expect(INPUT_FILER_NOTE).toContain('D4665'); expect(INPUT_FILER_NOTE).toContain('D4667')
    expect(INPUT_FILER_NOTE).not.toContain('is one I filed from then on')
  })
})
