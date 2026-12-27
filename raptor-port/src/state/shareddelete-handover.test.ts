// @vitest-environment jsdom
/* A SCHEDULER REPLACES AN INPUT'S ONLY PERSON ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of 28 Dec 26). His rulings:
   D759 (7), D755 (2) — a scheduler who takes the filer out of an input becomes its filer;
   D4239 — whoever filed it may still change and delete it after a scheduler has added people;
   D4492 — a filer who takes HIMSELF out stays its filer.
   The schedule's row (ui/reqdoor.ts) and the swap of one man of several (ui/inputedit.tsx reassignInput) passed the filing on; an
   input of ONE person re-pointed by its window, by its Unavailable row or by a medical's question did not, so the man replaced kept a
   filer's right over other people's input. All of them save through commitInputEdit, which passes it on now.
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { DAY, HEX, OUTLAW, RANGER, SABER, filed, iid, people, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf, leadOf } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { commitEditMedChoices, commitEditUpchit, commitInputEdit, draftOf, medAskFor, reassignInput, removeInput } from '../ui/inputedit'
import { rowPut } from '../ui/reqdoor'
import { NOTICES } from './notices'
import { mayDeleteInput, mayEditInput } from './perms'
import { globalRedo, globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const now = () => [idsOf(the()).map(String), String(the().by)]
const may = () => [mayEditInput(the()), mayDeleteInput(the())]

describe('the filing passes to the scheduler who replaces the only person, who filed it (D759 (7), D755 (2))', () => {
  /* [the door, what Ranger filed for himself, what Saber does] */
  const DOORS: Array<[string, Record<string, unknown>, () => boolean]> = [
    ['its window', {}, () => commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })],
    ['its Unavailable row', { type: 'Other', goes: 'u' }, () => reassignInput(iid(), OUTLAW)],
    ['a leave’s Unavailable row', { type: 'LL', allday: true, sTime: '', eTime: '', title: '' }, () => reassignInput(iid(), OUTLAW)],
    ['its row on the schedule', { start: '2026-07-15' }, () => {
      const at = DAYS[2]!.ground.findIndex((g: { src?: string } | null) => !!g && g.src === iid())
      return at >= 0 && rowPut(`g:2.${at}`, OUTLAW) === 'done'
    }],
  ]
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

describe('who filed it is left alone (D759 (7), D4239)', () => {
  it('a scheduler replaces a man who did not file it: Ranger, who filed it for Hex, keeps it', () => {
    filed('ranger', [HEX])
    signInAs('saber')
    expect(commitInputEdit(the(), { ...draftOf(the()), person: OUTLAW })).toBe(true)
    expect(now()).toEqual([[OUTLAW], RANGER])
    signInAs('ranger'); expect(may()).toEqual([true, true])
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
