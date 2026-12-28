// @vitest-environment jsdom
/* WHO IS TOLD WHEN A MEMBER WHO MAY CHANGE A SHARED INPUT TAKES SOMEONE OFF IT ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §4, §6.8). His rulings: D4663 — ALL AVAIL or ALL off it,
   whoever put it there: every scheduler of the squadron; someone a scheduler added off it: that scheduler alone, naming only
   the people he added; the person taken off, those in it and its filer as today; when a scheduler takes them off, nobody
   anew. D4664 — "Deleted, with only Outlaw in it". D4665 — the person it was first filed for may do it too. D4490 — nobody
   reads two lines for one press. D4668 (his "6A") — ALL AVAIL is named beside a count, never counted as a person; and a
   scheduler taken off by the very save reads on that one line whom of his it took off, and ALL AVAIL.
   The world and the doors: test-support/shareddelete-bell-kit.ts. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT } from '../test-support/msq-world'
import { ALL, AVAIL, DRIFTER, HEX, HUNTER, KESTREL, MEETING, NOMAD, OUTLAW, RANGER, SABER, TALLY, added, approved, deleted, filed, forged, iid, lines, people, readers, the, told, toldWhole } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { putPerson, takePerson } from '../engine/inputown'
import { activeEnvelope } from '../command/commit'
import { NOTICES, noteReplacedBid } from './notices'
import { setStoredRowProbe } from './perms'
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
  /* A save made by hand that changes this one line — "added" said for "taken off", the second part left out, another man named in
     it, a replaced bid made up or dropped — is the server's to refuse, as it is for every ordinary line: no press makes one, and the
     app's own save check does not look (his D4182; [SHARED-INPUT-SMALL] (r)). The next three tests asked for that refusal until
     28 Dec 26; they hold what the app writes. */
  it('which of the two it says: added when the save put him in, taken off when it took him off (a hand-made line that swaps the two is the server’s to refuse, D4182)', () => {
    const line = () => NOTICES.find(n => n.to === SABER)!
    const cases: Array<[string, string[], () => void, 'in' | 'out']> = [
      ['taken off', [HEX, SABER], () => { takePerson(the(), SABER); takePerson(the(), OUTLAW) }, 'out'],
      ['added', [HEX, TALLY], () => { takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) }, 'in'],
    ]
    for (const [what, first, change, says] of cases) {
      filed('ranger', first); added('saber', [OUTLAW]); signInAs('ranger')
      expect(forged(() => {}, change), what).toEqual({ ok: true, why: '' })
      expect(line().what, what).toEqual([{ k: says }, { k: 'rem', who: [OUTLAW] }])
    }
  })
  /* (only a leave or a medical replaces a bid, and a member files neither for another man, so no save a member can make by a door
     writes this one today) */
  it('"replaces your LL bid" is said last on that line where the save replaced a bid of his (one made up, dropped or changed by hand is the server’s to refuse, D4182)', () => {
    const replaced = (): void => { noteReplacedBid(activeEnvelope(), iid(), SABER, 'LL'); takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) }
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW]); signInAs('ranger')
    expect(forged(() => {}, replaced)).toEqual({ ok: true, why: '' })
    expect(his()).toEqual(['You were added, Outlaw taken off · replaces your LL bid · Ranger'])
  })
  it('Undo and Redo carry the line whole, its second part too (a hand-made save that leaves that part out, or names another man in it, is the server’s to refuse, D4182)', () => {
    filed('ranger', [HEX, SABER, TALLY]); added('saber', [OUTLAW]); signInAs('ranger')
    expect(inIt()).toEqual([HEX, SABER, TALLY, OUTLAW])
    expect(people('ranger', [HEX, TALLY])).toBe(true)
    const bell = structuredClone(NOTICES)
    expect(his()).toEqual(['You were taken off, Outlaw taken off · Ranger'])
    globalUndo(); expect([inIt(), his()]).toEqual([[HEX, SABER, TALLY, OUTLAW], []])
    globalRedo(); expect([inIt(), NOTICES]).toEqual([[HEX, TALLY], bell])
  })
})

/* The save check looks at a command twice where the saved row differs from the page's copy (perms.ts storedRowViolation), the
   second time on a copy of the command. An honest save must pass both looks. */
describe('an honest save judged a second time, against the saved row', () => {
  afterEach(() => setStoredRowProbe(null))
  /** the saved row is the input as it stands now, less a mark the page alone carries, so the two differ */
  const differs = (): void => {
    const saved = JSON.stringify(the()); the().acc = 'g'          // the landing's own mark, never saved
    setStoredRowProbe((col, id) => (col === 'inputs' && id === iid() ? saved : null))
  }
  it('a scheduler put in, a bid of his replaced: saved, his one line whole', () => {
    filed('ranger', [HEX, TALLY]); added('saber', [OUTLAW]); signInAs('ranger')
    differs()
    const change = (): void => { noteReplacedBid(activeEnvelope(), iid(), SABER, 'LL'); takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) }
    expect(forged(() => {}, change)).toEqual({ ok: true, why: '' })
    expect(told(SABER)).toEqual(['You were added, Outlaw taken off · replaces your LL bid · Ranger'])
  })
  it('two schedulers in one save, one put in and one taken off, each losing a person he had added, and ALL AVAIL gone: at a first look and at a second', () => {
    for (const second of [false, true]) {
      setStoredRowProbe(null)
      filed('ranger', [HEX, HUNTER, AVAIL]); added('saber', [OUTLAW]); added('hunter', [TALLY]); signInAs('ranger')
      if (second) differs()
      const change = (): void => {
        for (const p of [HUNTER, OUTLAW, TALLY, AVAIL]) takePerson(the(), p)
        putPerson(the(), SABER, { by: RANGER, at: Date.now() })
      }
      expect(forged(() => {}, change), `second look: ${second}`).toEqual({ ok: true, why: '' })
      expect([told(SABER), told(HUNTER)], `second look: ${second}`).toEqual([['You were added, Outlaw, ALL AVAIL taken off · Ranger'], ['You were taken off, Tally, ALL AVAIL taken off · Ranger']])
    }
  })
})

describe('a scheduler’s whole line is still held to the letter (D4663)', () => {
  it('its reader made a list, another part put before it, or a copy sent to one not owed it: refused whole', () => {
    // any: a hand-made line, wrong on purpose
    const line = (): any => NOTICES.find(n => n.to === HUNTER)!
    const cases: Array<[string, () => void]> = [
      ['its reader a list of one', () => { line().to = [HUNTER] }],
      ['another part first', () => { line().what.unshift({ k: 'rbid', c: 'LL' }) }],
      ['a copy to Outlaw', () => { NOTICES.push({ ...structuredClone(line()), id: `${line().id}x`, to: OUTLAW }) }],
    ]
    for (const [name, tamper] of cases) {
      filed('ranger', [HEX, OUTLAW, AVAIL]); signInAs('ranger')
      const r = forged(tamper, () => { takePerson(the(), AVAIL) })
      expect([r.ok, r.why.includes('a scheduler\'s line of a shared input nothing in this command owes')], `${name}: ${r.why}`).toEqual([false, true])
      expect([inIt(), NOTICES.length], `${name}: nothing kept`).toEqual([[HEX, OUTLAW, AVAIL], 0])
    }
  })
})
