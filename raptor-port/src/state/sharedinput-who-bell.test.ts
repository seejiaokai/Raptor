// @vitest-environment jsdom
/* WHO IS TOLD WHEN A MEMBER WHO MAY CHANGE A SHARED INPUT TAKES SOMEONE OFF IT ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §4, §6.8). His rulings: D4663 — ALL AVAIL or ALL off it,
   whoever put it there: every scheduler of the squadron; someone a scheduler added off it: that scheduler alone, naming only
   the people he added; the person taken off, those in it and its filer as today; when a scheduler takes them off, nobody
   anew. D4664 — "Deleted, with only Outlaw in it". D4665 — the person it was first filed for may do it too. D4490 — nobody
   reads two lines for one press. D4668 (his "6A") — ALL AVAIL is named beside a count, never counted as a person; and a
   scheduler taken off by the very save reads on that one line whom of his it took off, and ALL AVAIL.
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT } from '../test-support/msq-world'
import { ALL, AVAIL, DRIFTER, HEX, HUNTER, KESTREL, MEETING, NOMAD, OUTLAW, RANGER, SABER, TALLY, added, approved, deleted, filed, forged, iid, lines, people, readers, the, told, toldWhole } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { putPerson, takePerson } from '../engine/inputown'
import { activeEnvelope } from '../command/commit'
import { NOTICES, noteReplacedBid } from './notices'
import { accountsLoad, saveAccess, updateAccount } from './accounts'
import { unitsLoad } from './units'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const inIt = (): string[] => idsOf(the()).map(String)
const OFF = 'ALL AVAIL taken off'

describe('ALL AVAIL or ALL taken off by a member who may: every scheduler is told (D4663)', () => {
  it('by Ranger, who filed it, whoever put it there: Saber and Hunter a line each; those in it as today; nobody of 149', () => {
    for (const by of ['ranger', 'saber'] as const) {
      filed('ranger', [HEX, OUTLAW]); added(by, [AVAIL])
      expect(people('ranger', [HEX, OUTLAW])).toBe(true)
      expect(toldWhole(SABER), `${by} put it in`).toEqual([`Safety brief · Tue 21 Jul — ${OFF} · Ranger`])
      expect([told(HUNTER), told(HEX), told(OUTLAW)], by).toEqual([[`${OFF} · Ranger`], [`${OFF} · Ranger`], [`${OFF} · Ranger`]])
      expect(readers(), by).toEqual([HUNTER, SABER, HEX, OUTLAW].sort())
    }
  })
  it('the line itself: it carries the input, so a tap opens it, and is 142’s', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect(lines().map(n => n.to).sort()).toEqual([HUNTER, SABER].sort())
    expect(lines()[0]).toMatchObject({ iid: iid(), by: RANGER, u: 'u142', what: [{ k: 'sqinp', iid: iid(), ids: [AVAIL], c: 'off' }] })
  })
  it('by Hex, whom it was first filed for alone (D4665): the same; Ranger, who filed it, reads today’s line', () => {
    filed('ranger', [HEX]); added('ranger', [OUTLAW, AVAIL])
    expect(people('hex', [HEX, OUTLAW])).toBe(true)
    expect([told(SABER), told(HUNTER), told(RANGER), told(HEX)]).toEqual([[`${OFF} · Hex`], [`${OFF} · Hex`], [`${OFF} · Hex`], []])
  })
  it('ALL the same; and ALL AVAIL changed for ALL, or for a man', () => {
    filed('ranger', [HEX, OUTLAW, ALL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect(told(SABER)).toEqual(['ALL taken off · Ranger'])
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX, OUTLAW, ALL])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([[`${OFF} · Ranger`], [`${OFF} · Ranger`]])
    filed('ranger', [AVAIL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect(told(SABER)).toEqual([`${OFF} · Ranger`])
  })
  it('with Outlaw, whom Saber had added, in the same save: Saber one line naming both, Hunter ALL AVAIL alone', () => {
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW, AVAIL])
    expect(people('ranger', [HEX, TALLY])).toBe(true)
    expect([told(SABER), told(HUNTER), told(OUTLAW)]).toEqual([['Outlaw, ALL AVAIL taken off · Ranger'], [`${OFF} · Ranger`], ['You were taken off · Ranger']])
  })
  it('a scheduler in the input reads today’s line and no other', () => {
    filed('ranger', [HEX, SABER, AVAIL])
    expect(people('ranger', [HEX, SABER])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([[`${OFF} · Ranger`], [`${OFF} · Ranger`]])
    expect(lines().map(n => n.to)).toEqual([HUNTER])
  })
  it('a scheduler its filer, not in it: today’s line, naming everyone, and no other', () => {
    filed('saber', [HEX]); added('hunter', [OUTLAW]); added('saber', [TALLY, AVAIL])
    expect(people('hex', [HEX, TALLY])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['Outlaw, ALL AVAIL taken off · Hex'], ['Outlaw, ALL AVAIL taken off · Hex']])
    expect(lines().map(n => n.to), 'Saber’s is the filer’s own line').toEqual([HUNTER])
  })
  it('a scheduler put in by that very save reads it on the one line he has, its filer or not', () => {
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW, AVAIL])
    expect(people('ranger', [HEX, TALLY, SABER, HUNTER])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['You were added, Outlaw, ALL AVAIL taken off · Ranger'], [`You were added, ${OFF} · Ranger`]])
    filed('saber', [HEX]); added('saber', [TALLY, AVAIL])
    expect(people('hex', [HEX, TALLY, SABER])).toBe(true)
    expect(told(SABER)).toEqual([`You were added, ${OFF} · Hex`])
  })
  it('a scheduler takes it off: nobody but those in it and its filer (D4663)', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('saber', [HEX, OUTLAW])).toBe(true)
    expect(readers()).toEqual([HEX, OUTLAW, RANGER].sort())
    expect(lines()).toEqual([])
  })
  it('a man of 149 is told only while he holds Plan of 142', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect(told(KESTREL)).toEqual([])
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); unitsLoad(); accountsLoad()
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect(told(KESTREL)).toEqual([`${OFF} · Ranger`])
  })
})

describe('someone a scheduler added, taken off by the one it was first filed for (D4663, D4665)', () => {
  it('Hex takes off Outlaw, whom Saber added: Saber alone, of his own man; Ranger as its filer, as today', () => {
    filed('ranger', [HEX]); added('saber', [OUTLAW]); added('hunter', [TALLY])
    expect(people('hex', [HEX, TALLY])).toBe(true)
    expect([told(SABER), told(HUNTER), told(RANGER), told(OUTLAW)]).toEqual([['Outlaw taken off · Hex'], [], ['Outlaw taken off · Hex'], ['You were taken off · Hex']])
  })
  it('…and off an approved leave made a Meeting: Hunter, who approved it, filed it: today’s line and no other', () => {
    approved(HEX)
    expect(people('hunter', [HEX], MEETING)).toBe(true)
    added('hunter', [OUTLAW])
    expect(people('hex', [HEX])).toBe(true)
    expect([told(HUNTER), lines().length]).toEqual([['Outlaw taken off · Hex'], 0])
  })
  it('one who is neither owes none: Outlaw takes himself out', () => {
    filed('ranger', [HEX]); added('saber', [OUTLAW, AVAIL])
    expect(people('outlaw', [HEX, AVAIL])).toBe(true)
    expect([told(SABER), lines().length]).toEqual([[], 0])
  })
})

describe('"Deleted, with only Outlaw in it" (D4664, D4663)', () => {
  it('Ranger empties it to Outlaw, whom Saber added, and deletes it: Saber alone', () => {
    filed('ranger', [HEX]); added('saber', [OUTLAW])
    expect(people('ranger', [OUTLAW])).toBe(true); NOTICES.length = 0
    expect(deleted('ranger')).toBe(true)
    expect([told(SABER), told(HUNTER), told(OUTLAW)]).toEqual([['Deleted, with only Outlaw in it · Ranger'], [], ['Deleted · Ranger']])
  })
})

describe('Undo, Redo and the save check (D4663)', () => {
  it('Ranger’s Undo takes the lines away with the change, and Redo brings them back', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    const was = lines().map(n => n.id).sort()
    expect(was.length).toBe(2)
    globalUndo()
    expect([inIt(), lines().length]).toEqual([[HEX, OUTLAW, AVAIL], 0])
    globalRedo()
    expect([inIt(), lines().map(n => n.id).sort()]).toEqual([[HEX, OUTLAW], was])
  })
  it('a hand-made save that leaves a scheduler untold, or makes up what it tells, is refused; the honest one goes through', () => {
    const drop = (): void => { const i = NOTICES.findIndex(n => n.to === HUNTER); if (i >= 0) NOTICES.splice(i, 1) }
    const twist = (): void => { const n = NOTICES.find(x => x.to === HUNTER); if (n) n.what = [{ k: 'sqinp', iid: iid(), ids: [OUTLAW], c: 'off' }] }
    const off = (): void => { takePerson(the(), AVAIL) }
    filed('ranger', [HEX, OUTLAW, AVAIL]); signInAs('ranger')
    expect(forged(drop, off).ok).toBe(false)
    expect(inIt()).toEqual([HEX, OUTLAW, AVAIL])
    expect(forged(twist, off).ok).toBe(false)
    expect(inIt()).toEqual([HEX, OUTLAW, AVAIL])
    expect(forged(() => {}, off).ok).toBe(true)
    expect(told(HUNTER)).toEqual([`${OFF} · Ranger`])
  })
  it('a scheduler whose sign-in is off is told nothing', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { on: false })).toBeNull(); unitsLoad(); accountsLoad(); NOTICES.length = 0
    expect(people('ranger', [HEX, OUTLAW])).toBe(true)
    expect([told(HUNTER), told(SABER)]).toEqual([[], [`${OFF} · Ranger`]])
  })
  it('a change that takes nobody off tells no scheduler', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    signInAs('ranger')
    expect(commitInput(the(), { ...draftOf(the()), remarks: 'room 4' }, [HEX, OUTLAW, AVAIL, DRIFTER])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([[], []])
  })
})

describe('ALL AVAIL is never counted as a person (D4668)', () => {
  it('three or more taken off, ALL AVAIL or ALL among them: the people counted, it named beside the count — for those in it and for the scheduler who added them', () => {
    for (const [ph, name] of [[AVAIL, 'ALL AVAIL'], [ALL, 'ALL']] as const) {
      filed('ranger', [HEX, DRIFTER]); added('saber', [OUTLAW, TALLY, ph])
      expect(people('ranger', [HEX, DRIFTER])).toBe(true)
      expect([told(HEX), told(SABER), told(HUNTER)], name).toEqual([[`2 people and ${name} taken off · Ranger`], [`2 people and ${name} taken off · Ranger`], [`${name} taken off · Ranger`]])
    }
    filed('ranger', [HEX, OUTLAW, TALLY, NOMAD, AVAIL])
    expect(people('ranger', [HEX])).toBe(true)
    expect(told(HEX)).toEqual(['3 people and ALL AVAIL taken off · Ranger'])
  })
  it('three or more added the same way', () => {
    for (const [ph, name] of [[AVAIL, 'ALL AVAIL'], [ALL, 'ALL']] as const) {
      filed('ranger', [HEX])
      expect(people('saber', [HEX, OUTLAW, TALLY, ph])).toBe(true)
      expect(told(HEX), name).toEqual([`2 people and ${name} added · Saber`])
    }
  })
  it('two are named as before, ALL AVAIL one of them; three people without it are counted as before', () => {
    filed('ranger', [HEX, OUTLAW, AVAIL])
    expect(people('ranger', [HEX])).toBe(true)
    expect(told(HEX)).toEqual(['Outlaw, ALL AVAIL taken off · Ranger'])
    filed('ranger', [HEX, OUTLAW, TALLY, NOMAD])
    expect(people('ranger', [HEX])).toBe(true)
    expect(told(HEX)).toEqual(['3 people taken off · Ranger'])
  })
})

describe('a scheduler taken off by the very save reads it all on his one line (D4668)', () => {
  const his = (): string[] => told(SABER)
  it('with Outlaw, whom he had added; with ALL AVAIL gone too; and with more than two', () => {
    filed('ranger', [HEX, SABER]); added('saber', [OUTLAW])
    expect(people('ranger', [HEX])).toBe(true)
    expect([his(), lines().length]).toEqual([['You were taken off, Outlaw taken off · Ranger'], 0])
    filed('ranger', [HEX, SABER, AVAIL]); added('saber', [OUTLAW])
    expect(people('ranger', [HEX])).toBe(true)
    expect(his()).toEqual(['You were taken off, Outlaw, ALL AVAIL taken off · Ranger'])
    expect(told(HUNTER), 'the other scheduler, as before').toEqual([`${OFF} · Ranger`])
    filed('ranger', [HEX, SABER, AVAIL]); added('saber', [OUTLAW, TALLY])
    expect(people('ranger', [HEX])).toBe(true)
    expect(his()).toEqual(['You were taken off, 2 people and ALL AVAIL taken off · Ranger'])
  })
  it('he had added nobody: ALL AVAIL’s going is said all the same; a person someone else added is not', () => {
    filed('ranger', [HEX, SABER, AVAIL]); added('hunter', [OUTLAW])
    expect(people('ranger', [HEX])).toBe(true)
    expect([his(), told(HUNTER)]).toEqual([[`You were taken off, ${OFF} · Ranger`], ['Outlaw, ALL AVAIL taken off · Ranger']])
    filed('ranger', [HEX, SABER]); added('hunter', [OUTLAW])
    expect(people('ranger', [HEX])).toBe(true)
    expect(his()).toEqual(['You were taken off · Ranger'])
  })
  it('he had added himself: his line never names him', () => {
    filed('ranger', [HEX]); added('saber', [SABER])
    expect(people('ranger', [HEX])).toBe(true)
    expect(his()).toEqual(['You were taken off · Ranger'])
    filed('ranger', [HEX]); added('saber', [SABER, OUTLAW])
    expect(people('ranger', [HEX])).toBe(true)
    expect(his()).toEqual(['You were taken off, Outlaw taken off · Ranger'])
  })
  it('its filer himself, taken off by the one it was first filed for: the same one line', () => {
    filed('saber', [HEX]); added('saber', [SABER, OUTLAW, AVAIL])
    expect(people('hex', [HEX])).toBe(true)
    expect([his(), told(HUNTER)]).toEqual([['You were taken off, Outlaw, ALL AVAIL taken off · Hex'], [`${OFF} · Hex`]])
  })
  it('another scheduler’s take-off owes neither part', () => {
    filed('ranger', [HEX, SABER, AVAIL]); added('saber', [OUTLAW])
    expect(people('hunter', [HEX])).toBe(true)
    expect([his(), told(HUNTER)]).toEqual([['You were taken off · Hunter'], []])
  })
  it('which of the two it says is checked, both ways: a hand-made save that tells him he was added when he was taken off, or the other way round, is refused whole', () => {
    const line = () => NOTICES.find(n => n.to === SABER)!
    const cases: Array<[string, string[], () => void, 'in' | 'out']> = [
      ['taken off, told he was added', [HEX, SABER], () => { takePerson(the(), SABER); takePerson(the(), OUTLAW) }, 'in'],
      ['added, told he was taken off', [HEX, TALLY], () => { takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) }, 'out'],
    ]
    for (const [what, first, change, told] of cases) {
      filed('ranger', first); added('saber', [OUTLAW]); signInAs('ranger')
      const r = forged(() => { line().what[0] = { k: told } }, change)
      expect([r.ok, inIt(), NOTICES.length], `${what}: ${r.why}`).toEqual([false, [...first, OUTLAW], 0])
      expect(forged(() => {}, change), `${what}: the control`).toEqual({ ok: true, why: '' })
      expect(line().what, what).toEqual([{ k: told === 'in' ? 'out' : 'in' }, { k: 'rem', who: [OUTLAW] }])
    }
  })
  /* (only a leave or a medical replaces a bid, and a member files neither for another man, so no save a member can make by a door
     writes this one today; the check holds the line to the bids the command itself noted, as its writer does) */
  it('"replaces your LL bid" on that line only where the save replaced a bid of his, and never left out', () => {
    const line = () => NOTICES.find(n => n.to === SABER)!
    const change = (): void => { takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) }
    const replaced = (): void => { noteReplacedBid(activeEnvelope(), iid(), SABER, 'LL'); change() }
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW]); signInAs('ranger')
    expect(forged(() => { line().what.push({ k: 'rbid', c: 'LL' }) }, change).ok, 'he had no bid').toBe(false)
    expect(forged(() => { line().what.pop() }, replaced).ok, 'left out').toBe(false)
    expect(forged(() => { line().what[2] = { k: 'rbid', c: 'OL' } }, replaced).ok, 'another kind').toBe(false)
    expect([inIt(), NOTICES.length], 'nothing kept').toEqual([[HEX, TALLY, OUTLAW], 0])
    expect(forged(() => {}, replaced), 'the control').toEqual({ ok: true, why: '' })
    expect(his()).toEqual(['You were added, Outlaw taken off · replaces your LL bid · Ranger'])
  })
  it('a hand-made save that leaves the second part out, or names another man in it, is refused; Undo and Redo carry it whole', () => {
    const at = (): number => NOTICES.findIndex(n => n.to === SABER)
    const off = (): void => { takePerson(the(), SABER); takePerson(the(), OUTLAW) }
    filed('ranger', [HEX, SABER, TALLY]); added('saber', [OUTLAW]); signInAs('ranger')
    expect(forged(() => { NOTICES[at()]!.what = [{ k: 'out' }] }, off).ok).toBe(false)
    expect(forged(() => { NOTICES[at()]!.what = [{ k: 'out' }, { k: 'rem', who: [TALLY] }] }, off).ok).toBe(false)
    expect(inIt()).toEqual([HEX, SABER, TALLY, OUTLAW])
    expect(people('ranger', [HEX, TALLY])).toBe(true)
    const bell = structuredClone(NOTICES)
    expect(his()).toEqual(['You were taken off, Outlaw taken off · Ranger'])
    globalUndo(); expect([inIt(), his()]).toEqual([[HEX, SABER, TALLY, OUTLAW], []])
    globalRedo(); expect([inIt(), NOTICES]).toEqual([[HEX, TALLY], bell])
  })
})
