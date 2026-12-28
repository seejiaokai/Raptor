// @vitest-environment jsdom
/* A SCHEDULER REPLACES AN INPUT'S ONLY PERSON ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26). His rulings:
   D759 (7), D755 (2) — a scheduler who takes the filer out of an input becomes its filer;
   D4239 — whoever filed it may still change and delete it after a scheduler has added people;
   D4492 — a filer who takes HIMSELF out stays its filer.
   The schedule's row (ui/reqdoor.ts) and the swap of one man of several (ui/inputedit.tsx reassignInput) passed the filing on; an
   input of ONE person re-pointed by its window, by its Unavailable row or by a medical's question did not, so the man replaced kept a
   filer's right over other people's input. All of them save through commitInputEdit, which passes it on now.
   The second reads of 28 Dec 26: the schedule's row wrote the scheduler over a filer who was NOT the man replaced, so two doors
   answered one act differently; and a leave the Leave War approved lost its approver. One function answers for every door
   (perms.ts filerAfter; its own table: filer-after.test.ts).
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { DAY, HEX, HUNTER, LEAVE as DAYOFF, MEETING, OUTLAW, RANGER, SABER, approved, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf, leadOf } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { commitEditMedChoices, commitEditUpchit, commitInput, commitInputEdit, draftOf, medAskFor, reassignInput, removeInput, setInpField } from '../ui/inputedit'
import { rowPut } from '../ui/reqdoor'
import { leaveInputAt } from '../leavewar/sync'
import { setBidStates, setCell } from '../leavewar/state/store'
import { placedFacts } from '../leavewar/ui/placedfacts'
import { NOTICES } from './notices'
import { mayDeleteInput, mayEditInput } from './perms'
import { switchRoleView } from './store'
import { globalRedo, globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const now = () => [idsOf(the()).map(String), String(the().by)]
const may = () => [mayEditInput(the()), mayDeleteInput(the())]

/* [the door, what was filed for one man, what Saber does: Outlaw in his place] */
const LEAVE = { type: 'LL', allday: true, sTime: '', eTime: '', title: '' }
const DOORS: Array<[string, Record<string, unknown>, () => boolean]> = [
  ['its window', {}, () => commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })],
  ['its Unavailable row', { type: 'Other', goes: 'u' }, () => reassignInput(iid(), OUTLAW)],
  ['a leave’s Unavailable row', LEAVE, () => reassignInput(iid(), OUTLAW)],
  ['its row on the schedule', { start: '2026-07-15' }, () => {
    const at = DAYS[2]!.ground.findIndex((g: { src?: string } | null) => !!g && g.src === iid())
    return at >= 0 && rowPut(`g:2.${at}`, OUTLAW) === 'done'
  }],
]

describe('the filing passes to the scheduler who replaces the only person, who filed it (D759 (7), D755 (2))', () => {
  for (const [door, over, replace] of DOORS) {
    it(`by ${door}: Saber is its filer, Ranger may not change or delete it, for Outlaw alone or with Hex added; Undo and Redo carry the filer`, () => {
      filed('ranger', [RANGER], over)
      signInAs('saber')
      expect(replace()).toBe(true)
      expect(now()).toEqual([[OUTLAW], SABER])
      expect(globalUndo().ok).toBe(true); expect(now(), 'undone').toEqual([[RANGER], RANGER])
      expect(globalRedo().ok).toBe(true); expect(now(), 'redone').toEqual([[OUTLAW], SABER])
      signInAs('ranger'); expect(may(), 'Outlaw’s alone').toEqual([false, false])
      expect(people('saber', [OUTLAW, HEX])).toBe(true)
      signInAs('ranger'); expect(may(), 'with Hex in it').toEqual([false, false])
      expect(removeInput(the())).toBe(false)
      expect(now()).toEqual([[OUTLAW, HEX], SABER])
    })
  }
  it('by a medical’s question, asked before it is handed over: the entry and each kept piece are Saber’s filing', () => {
    const med = { allday: true, sTime: '', eTime: '', title: '', docIds: ['d1'] }
    filed('hunter', [OUTLAW], { ...med, type: 'ATT C', start: '2026-07-22' })
    filed('ranger', [RANGER], { ...med, type: 'ATT B', start: DAY, end: '2026-07-23' })
    const had = new Set(INPUTS.map((r: { iid: string }) => r.iid))
    signInAs('saber')
    const d = { ...draftOf(the()), person: OUTLAW }, ask = medAskFor(the(), d)
    expect(ask && ask !== 'refused' && ask.kind, 'the premise: the clash is asked about').toBe('clash')
    // any: the question's shape is the clash one, asserted above
    expect(commitEditMedChoices(the(), d, ask as any, ['old'], [])).toBe(true)
    const mine = [the(), ...INPUTS.filter((r: { iid: string }) => !had.has(r.iid))]
    expect(mine.map(r => [leadOf(r), r.type, r.by])).toEqual(mine.map(() => [OUTLAW, 'ATT B', SABER]))
  })
  it('…and by an upchit’s summary', () => {
    const med = { allday: true, sTime: '', eTime: '', title: '', docIds: ['d1'] }
    /* (each was down until the Friday before, so each has something to close) */
    filed('hunter', [OUTLAW], { ...med, type: 'ATT C', start: '2026-07-16', end: '2026-07-17' })
    filed('ranger', [RANGER], { ...med, type: 'ATT C', start: '2026-07-16', end: '2026-07-17' })
    filed('ranger', [RANGER], { ...med, type: 'Upchit', start: DAY })
    signInAs('saber')
    expect(commitEditUpchit(the(), { ...draftOf(the()), person: OUTLAW }, [])).toBe(true)
    expect(now()).toEqual([[OUTLAW], SABER])
  })
})

describe('who filed it is left alone (D759 (7), D4239, D4492)', () => {
  for (const [door, over, replace] of DOORS) {
    const leave = over === LEAVE                                              // (a leave for another is an admin's to file)
    it(`a scheduler replaces a man who did not file it, by ${door}: whoever filed it for him keeps it`, () => {
      filed(leave ? 'hunter' : 'ranger', [HEX], over)
      signInAs('saber'); expect(replace()).toBe(true)
      expect(now()).toEqual([[OUTLAW], leave ? HUNTER : RANGER])
      if (leave) return
      signInAs('ranger'); expect(may()).toEqual([true, true])
    })
  }
  it('…and one who took himself out first: Saber drops Outlaw on Hex’s puck, and Ranger may still change and delete it (D4492)', () => {
    filed('ranger', [RANGER, HEX], { start: '2026-07-15' })
    expect(people('ranger', [HEX])).toBe(true)
    signInAs('saber'); expect(DOORS[3]![2]()).toBe(true)
    expect(now()).toEqual([[OUTLAW], RANGER])
    signInAs('ranger'); expect(may()).toEqual([true, true])
  })
  /* on a leave the Leave War approved, `by` with `at` is who approved it and when (leavewar/ui/placedfacts.ts) */
  for (const [door, put] of [
    ['its Unavailable row', (r: { iid: string }) => reassignInput(r.iid, OUTLAW)],
    ['its window', (r: { iid: string }) => commitInputEdit(r, { ...draftOf(r), person: OUTLAW })],
    ['the save of a list of people', (r: { iid: string }) => commitInput(r, draftOf(r), [OUTLAW])],
  ] as const) {
    it(`a leave Hunter bid for and approved himself, handed on by ${door}: it still says Hunter approved it`, () => {
      signInAs('hunter')
      expect(setCell(HUNTER, DAY, 'LL')).toBe(true)
      setBidStates([{ personId: HUNTER, date: DAY }], 'approved')
      const l = leaveInputAt(HUNTER, DAY) as unknown as { iid: string; by?: string; lw?: string }
      expect([String(l.by), !!l.lw], 'the premise').toEqual([HUNTER, true])
      const approval = placedFacts(HUNTER, DAY)[0]!.decided!
      expect(approval.what).toBe('Approved')
      signInAs('saber'); expect(put(l)).toBe(true)
      const r = INPUTS.find((x: { iid: string }) => x.iid === l.iid) as typeof l
      expect([idsOf(r).map(String), String(r.by)]).toEqual([[OUTLAW], HUNTER])
      expect(placedFacts(OUTLAW, DAY).map(f => f.decided)).toEqual([approval])
    })
  }
  it('one man’s part cut into an input of his own is no taking-out: the rest and his own piece are both still Ranger’s (D759 (4))', () => {
    filed('ranger', [RANGER, HEX], { type: 'OD', allday: true, sTime: '', eTime: '', title: '' })
    const was = new Set(INPUTS.map((r: { iid: string }) => r.iid))
    signInAs('saber')
    expect(setInpField(the(), 'rmks', 'via Darwin', RANGER)).not.toBe(false)
    const own = INPUTS.filter((r: { iid: string }) => !was.has(r.iid))
    expect(own.map((r: { by?: string }) => [idsOf(r).map(String), String(r.by)]), 'his own piece').toEqual([[[RANGER], RANGER]])
    expect(now()).toEqual([[HEX], RANGER])
  })
  it('a scheduler changes its hours or its words, not its person', () => {
    filed('ranger', [RANGER])
    signInAs('saber')
    expect(commitInputEdit(the(), { ...draftOf(the()), eTime: '11:00', remarks: 'bring ID' })).toBe(true)
    expect(now()).toEqual([[RANGER], RANGER])
  })
  it('a scheduler hands on an input he filed for himself: it stays his filing', () => {
    filed('saber', [SABER])
    expect(commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })).toBe(true)
    expect(now()).toEqual([[OUTLAW], SABER])
  })
})

/* "Approved on the Leave War" is a word about a leave. An admin who makes that leave something else ends it, as a member's own change of it does; it
   used to stay on the Meeting unseen, whose `by` was then read as an approval and passed to nobody (the third reads of 28 Dec 26) */
describe('a leave the Leave War approved, made something else by a scheduler: its approval is gone, and it is filed like any other (D759 (7), D755 (2))', () => {
  const mark = () => [...now(), the().lw ?? null]
  it('Hunter’s own leave made a Meeting, Outlaw then put in his place: it is Saber’s, and Hunter, seeing the app as a member, may not change or delete it', () => {
    approved(HUNTER)
    expect(people('saber', [HUNTER], MEETING)).toBe(true); expect(mark(), 'the approver files it').toEqual([[HUNTER], HUNTER, null])
    expect(people('saber', [OUTLAW])).toBe(true); expect(mark()).toEqual([[OUTLAW], SABER, null])
    signInAs('hunter'); switchRoleView()
    try { expect(may()).toEqual([false, false]) } finally { switchRoleView() }
  })
  for (const [door, go] of [
    ['its window', () => commitInputEdit(the(), { ...draftOf(the()), ...MEETING, person: OUTLAW })],
    ['the save of a list of people', () => commitInput(the(), { ...draftOf(the()), ...MEETING }, [OUTLAW])],
  ] as const) it(`its kind and its person changed in one save, by ${door}: Saber’s`, () => {
    approved(HUNTER); signInAs('saber')
    expect(go()).toBe(true); expect(mark()).toEqual([[OUTLAW], SABER, null])
  })
  it('made a course and handed on by its Unavailable row: Saber’s', () => {
    approved(HUNTER)
    expect(people('saber', [HUNTER], { type: 'CSE', allday: true, sTime: '', eTime: '' })).toBe(true)
    expect(reassignInput(iid(), OUTLAW)).toBe(true); expect(mark()).toEqual([[OUTLAW], SABER, null])
  })
  it('a second person put in by the same save goes through, and the two may be made leave after; leave still approved takes no second person', () => {
    approved(HEX)
    expect(people('saber', [HEX, OUTLAW]), 'still that leave').toBe(false)
    expect(people('saber', [HEX, OUTLAW], MEETING)).toBe(true); expect(mark()).toEqual([[HEX, OUTLAW], HUNTER, null])
    expect(people('saber', [HEX, OUTLAW], DAYOFF)).toBe(true); expect(mark()[0]).toEqual([HEX, OUTLAW])
  })
  it('Undo gives back the whole approved leave, Redo takes it again', () => {
    approved(HEX)
    const was = JSON.stringify(the())
    expect(people('saber', [HEX], MEETING)).toBe(true)
    expect(globalUndo().ok).toBe(true); expect(JSON.stringify(the())).toBe(was)
    expect(globalRedo().ok).toBe(true); expect(mark()).toEqual([[HEX], HUNTER, null])
  })
})
