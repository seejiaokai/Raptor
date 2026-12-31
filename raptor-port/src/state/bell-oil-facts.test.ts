// @vitest-environment jsdom
/* WHAT THE BELL KNOWS OF AN INPUT'S OIL BEFORE IT PICKS A WORD ([INFO-ONLY-BELL], 30 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-info-only-bell-plan.md, "The design", parts 1 to 4): the world before the save, the answers that save
   gave, and who earns (engine/oilev.ts inputEarns). His rulings: D4762, D4763, D4765 to D4769, D4863.
   The words themselves, through the real doors: state/sharedinput-keeps-bell.test.ts. Sat 18 and Sun 19 Jul 26 are the week's non-working days. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { AVAIL, HEX, OUTLAW, RANGER, TALLY, filed, iid, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf, inpWin } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { CURWEEK } from '../engine/waves'
import { inputEarns, type OilWorld } from '../engine/oilev'
import { activeEnvelope } from '../command'
import { commitInput, draftOf, mergeOil } from '../ui/inputedit'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { NOTICES, OIL_OPEN, common, oilFacts, oilGivenOf, oilWords, type OilFacts } from './notices'
import { loadWeek, writeInputs } from './store'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19', SAT2 = '2026-07-25', SUN2 = '2026-07-26'
type Ans = Record<string, number>
const DUTY = { type: 'Duty', start: SAT, title: '' }
const save = (over: Record<string, unknown>, oil?: Ans, list = idsOf(the()).map(String)): void => {
  signInAs('saber'); expect(commitInput(the(), { ...draftOf(the()), ...over }, list, oil ? { oil } : undefined)).toBe(true)
}
const duty = (oil?: Ans, people = [HEX, OUTLAW], over: Record<string, unknown> = DUTY): void => { filed('ranger', people, over); if (oil) save({}, oil) }
const tap = (di: number, ...ps: string[]): void => { signInAs('saber'); for (const p of ps) toggleOilPerson(di, p, `i:${iid()}`) }
/** the loaded week and the inputs as they stand now, as the command's own copy of them stands before it (state/sched-commit.ts tellBegin) */
const world = (): OilWorld => ({ unit: 'u142', wk: CURWEEK, days: structuredClone(DAYS), inputs: structuredClone(INPUTS) })
const behind = (iso: string, di: number): string[] => { const w = inpWin(the())!; return HOOKS.oilSentinel(iso, [w[0], w[1]], DAYS[di]).map(String).filter(p => !idsOf(the()).map(String).includes(p)) }
const someone = (iso = SAT, di = 5): string => behind(iso, di).find(p => ![RANGER, OUTLAW, HEX].includes(p))!

describe('who earns, asked of the world before a save (engine/oilev.ts inputEarns)', () => {
  it('one behind ALL AVAIL on alone under a No, then added by name: he earned before, read of the inputs as they stood', () => {
    duty({ [SAT]: 0 }, [OUTLAW, AVAIL]); const him = someone(); tap(5, him)
    const was = world(), b = structuredClone(the()); save({ type: 'Personal' }, undefined, [OUTLAW, AVAIL, him])
    expect(inputEarns(b, SAT, false), 'the inputs as they stand now have him busy with it').toBe(false)
    expect(inputEarns(b, SAT, false, undefined, was)).toBe(true)
  })
  it('its own row, made again only after the bell has spoken, keeps nobody it no longer holds out of its ALL AVAIL', () => {
    duty({ [SAT]: 0.5 }, [HEX, AVAIL]); const old = structuredClone(DAYS)
    expect(old[5].ground.some((g: any) => g.src === iid()), 'the premise: its row, Hex on it').toBe(true)
    save({}, undefined, [AVAIL]); expect(behind(SAT, 5), 'the premise: free once the row is made again').toContain(HEX)
    old[5].oild = { people: Object.fromEntries(behind(SAT, 5).filter(p => p !== HEX).map(p => [`${p}|i:${iid()}`, 'deny'])) }
    expect(inputEarns(the(), SAT, true, undefined, { ...world(), days: old })).toBe(true)
  })
  it('the switches of the world handed in, for its own squadron’s week alone; of any other week its stored copy', () => {
    duty({ [SAT]: 0.5 }); const open = world(); tap(5, HEX); const off = world()
    expect([open, off].map(w => inputEarns(the(), SAT, true, HEX, w))).toEqual([true, false])
    expect(inputEarns(the(), SAT, true, HEX, { ...open, unit: 'u149' }), 'another squadron’s days are no matter of it').toBe(false)
    expect(inputEarns(the(), SAT, true, HEX, { ...open, wk: '20/07/2026' }), 'nor another week’s').toBe(false)
    expect(inputEarns(the(), SAT, true, HEX, { ...open, days: [] }), 'none handed in: as they stand').toBe(false)
    duty({ [SAT2]: 0.5 }, [HEX, OUTLAW], { ...DUTY, start: SAT2 }); const here = CURWEEK, was = world()
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, true); loadWeek(here)
    expect(inputEarns(the(), SAT2, true, HEX, was)).toBe(false)
    signInAs('saber'); loadWeek('20/07/2026'); setOilBlanket(5, false); loadWeek(here); expect(inputEarns(the(), SAT2, true, HEX, was), 'the switch off again').toBe(true)
  })
})

describe('the answers a save gave (ui/inputedit.tsx mergeOil, state/notices.ts noteOilGiven)', () => {
  /** the days noted as given by a command that merges these answers into the duty */
  const given = (answers: Ans, first?: (r: any) => void): string[] => {
    let days: string[] = []
    signInAs('saber')
    expect(writeInputs(() => { first?.(the()); the().oil = mergeOil(the(), answers); days = [...oilGivenOf(activeEnvelope())?.get(iid()) ?? []].sort() })).toBe(true)
    return days
  }
  it('a day whose Yes or No is another, or that then has none; a day handed back as it stands is not one, nor an amount', () => {
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 0 })).toEqual([SAT])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 0.5, [SUN]: 0 })).toEqual([SUN])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 1 })).toEqual([])
    duty({ [SAT]: 0.5 }); expect(given({ [SAT]: 1 }, r => { delete r.oil }), 'its old one dropped by the same save').toEqual([SAT])
  })
  it('kept by its own command alone, and outside every command by none', () => {
    duty(); expect(given({ [SAT]: 0 })).toEqual([SAT]); expect(given({ [SAT]: 0 })).toEqual([])
    expect(mergeOil(the(), { [SAT]: 0.5 })).toEqual({ [SAT]: 0.5 }); expect(oilGivenOf(null)).toBeUndefined()
  })
})

describe('what a change did to each reader’s OIL (state/notices.ts oilFacts)', () => {
  /** the change made to a copy of the duty, in the world as it stands: what is true of this reader ('' whoever filed it: anybody's OIL) */
  const change = (from: Record<string, unknown>, to: Record<string, unknown>, given?: string[]): OilFacts => {
    const b = { ...structuredClone(the()), ...from }; return oilFacts(b, { ...structuredClone(b), ...to }, world(), given && new Set(given))
  }
  const of = (f: OilFacts, who: string): string => { const x = f.of(who); return (['before', 'bare', 'now', 'unmarked', 'kept'] as const).filter(k => x[k]).join(' ') }
  const three = (f: OilFacts): string[] => [of(f, HEX), of(f, OUTLAW), of(f, '')]
  const ALL = 'before bare now unmarked kept', AWAY = { date: 'Jul 17' }

  it('his own by the answer and by his switch, anybody’s for whoever filed it: off under a Yes, on under a No', () => {
    duty({ [SAT]: 0.5 }); tap(5, HEX); expect(three(change({}, { title: 'x' }))).toEqual(['', ALL, ALL])
    duty({ [SAT]: 0 }); tap(5, HEX); expect(three(change({}, { title: 'x' }))).toEqual([ALL, '', ALL])
    tap(5, HEX, OUTLAW); expect(three(change({}, { title: 'x' }))).toEqual(['', ALL, ALL])
  })
  it('one behind ALL AVAIL switched on: anybody’s, nobody’s own; "No OIL earned": nobody’s', () => {
    duty({ [SAT]: 0 }, [OUTLAW, AVAIL]); const him = someone(); expect(of(change({}, { title: 'x' }), '')).toBe('')
    tap(5, him); const f = change({}, { title: 'x' }); expect([of(f, him), of(f, OUTLAW), of(f, '')]).toEqual(['', '', ALL])
    signInAs('saber'); setOilBlanket(5, true); expect(of(change({}, { title: 'x' }), '')).toBe('')
  })
  it('each mark, put on and taken off: as it stood, without the marks, as it stands, without the info mark alone', () => {
    duty({ [SAT]: 0.5 })
    expect(of(change({}, { info: true }), HEX), 'info on').toBe('before bare unmarked'); expect(of(change({ info: true }, { info: undefined }), HEX), 'info off').toBe('bare now unmarked kept')
    for (const off of [{ cx: true }, { acc: 'r' }]) {
      const on = { cx: undefined, acc: 'g' }
      expect(of(change({}, off), HEX)).toBe('before bare'); expect(of(change(off, on), HEX)).toBe('bare now unmarked kept')
      expect(of(change(off, { ...on, info: true }), HEX), 'still marked info only').toBe('bare unmarked')
    }
  })
  it('its days: away and back; an answer given in the save, changed, or gone with everybody it held, is not one kept; a day not answered waits', () => {
    duty({ [SAT]: 0.5 }); expect(of(change({}, AWAY), HEX)).toBe('before bare'); expect(of(change(AWAY, { date: 'Jul 18' }), HEX)).toBe('now unmarked kept')
    expect(of(change(AWAY, { date: 'Jul 18' }, [SAT]), HEX), 'given afresh, the same').toBe('now unmarked'); expect(of(change({}, { oil: { [SAT]: 0 } }), HEX)).toBe('before bare')
    const gone = change(AWAY, { date: 'Jul 18', people: [{ p: OUTLAW }] }), one = { people: [{ p: HEX }] }
    expect(gone.gone()).toBe(false); const none = change({ ...AWAY, ...one }, { date: 'Jul 18', people: [{ p: OUTLAW }] }); expect([none.gone(), of(none, OUTLAW)]).toEqual([true, 'now unmarked'])
    expect([change({}, { date: 'Jul 25' }).waits(), change({}, AWAY).waits(), change({}, { title: 'x' }).waits()]).toEqual([true, false, false])
  })
  it('a day of a week not on screen, by its stored switches; one behind ALL AVAIL then', () => {
    duty({ [SAT2]: 0 }, [OUTLAW, AVAIL], { ...DUTY, start: SAT2 }); const here = CURWEEK
    signInAs('saber'); loadWeek('20/07/2026'); const him = someone(SAT2, 5); tap(5, him); loadWeek(here)
    const f = change({}, { date: 'Jul 24', people: [{ p: OUTLAW }, { p: him }] }); expect([of(f, ''), of(f, him), of(f, OUTLAW)]).toEqual(['before bare', '', ''])
  })
  it('whose it is, for whoever filed it: named in it, or it is for ALL AVAIL, though he is busy then and stands behind it on no day; and it earns him nothing on any day (D4863)', () => {
    const his = (f: OilFacts): boolean[] => [f.within(RANGER), f.none(RANGER)], all = [AVAIL].map(p => ({ p })), two = [HEX, OUTLAW].map(p => ({ p })), me = [HEX, RANGER].map(p => ({ p }))
    duty({ [SAT]: 0.5 }, [HEX, OUTLAW]); expect(his(change({}, { title: 'x' })), 'for others, by name').toEqual([false, false])
    expect([his(change({ people: me }, { title: 'x' })), his(change({ people: all }, { title: 'x' }))], 'named in it, or behind it: he earns').toEqual([[true, false], [true, false]])
    expect([his(change({ people: two }, { people: me })), his(change({ people: me }, { people: two })), his(change({ people: me }, { people: all }))], 'put in, taken off, or then behind it').toEqual([[false, false], [false, false], [true, false]])
    tap(5, RANGER); expect([his(change({ people: me }, { title: 'x' })), his(change({ people: all }, { title: 'x' }))], 'switched off').toEqual([[true, true], [true, true]])
    tap(5, RANGER); filed('ranger', [RANGER, TALLY], { ...DUTY, title: 'Another' }); duty({ [SAT]: 0.5 }, [AVAIL]); expect(behind(SAT, 5), 'the premise: he stands behind nothing').not.toContain(RANGER)
    const f = change({}, { title: 'x' }); expect([his(f), of(f, '')], 'busy').toEqual([[true, true], ALL])
  })
  it('those behind ALL AVAIL are worked out once a day and a side, however many read; never for a change its OIL has no part in', () => {
    duty({ [SAT]: 0 }, [HEX, OUTLAW, AVAIL]); const was = HOOKS.oilSentinel; let asks = 0
    HOOKS.oilSentinel = (...x) => { asks++; return was(...x) }
    try {
      const f = change({}, { cx: true }); for (const p of [HEX, OUTLAW, '', '']) f.of(p)
      expect(asks).toBe(2)
      const b = structuredClone(the()); asks = 0
      expect(common(b, { ...b, remarks: 'bring charts' }, HEX)).toEqual([{ k: 'rmk' }]); common(b, { ...b, oil: { [SAT]: 0.5 } }, HEX); common(b, { ...b, s: 480 }, HEX)
      expect(asks, 'a remark, an answer, the hours').toBe(0)
    } finally { HOOKS.oilSentinel = was }
  })
})

/* THE SWITCH OF OIL_OPEN (the plan, "What it does not do", question 2; the sheet's find 20), set as the bell was first built: ask him before
   turning it. The other one, find 23, went with his answer (D4769) */
describe('the words picked (state/notices.ts oilSay, oilWords): who reads that a Yes ended (D4769), and the switch of OIL_OPEN both ways', () => {
  type Open = Partial<typeof OIL_OPEN>
  const line = (b: any, a: any, him: string, filer: boolean, given: string[], open?: Open): string[] =>
    oilWords(common(b, a, him, true), b, a, oilFacts(b, a, world(), new Set(given)), him, filer, open && { ...OIL_OPEN, ...open }).map(p => JSON.stringify(p))
  const none = '"noil":true', again = '"oil":"again"', others = '"oth":true'
  const has = (lines: string[], w: string): boolean => lines.some(x => x.includes(w))

  const WEEKEND = { ...DUTY, allday: true, sTime: '', eTime: '', end: SUN }
  /** the duty as it stands made one day long, no answer given: does each of these read the ending, that it earns others alone (D4863), or "again"? */
  const cut = (day: string, ...ps: string[]): string[] => {
    const b = structuredClone(the()), a = { ...structuredClone(b), date: day, endDate: undefined }
    return ps.map(p => { const l = line(b, a, p, p === RANGER, []); return has(l, none) ? 'ends' : has(l, others) ? 'others' : has(l, again) ? 'again' : '' })
  }
  it('a Yes ends while one still earns by his own switch under a No (find 23): told to all but those it still earns for, and whoever filed it (D4769)', () => {
    duty({ [SAT]: 0, [SUN]: 1 }, [HEX, OUTLAW], { ...DUTY, allday: true, sTime: '', eTime: '', end: SUN }); tap(5, HEX)
    expect(cut('Jul 18', HEX, OUTLAW, RANGER)).toEqual(['', 'ends', ''])
  })
  it('one switched off all along reads the Yes that ends; whoever filed it, named in it, only where nobody earns any more or his own OIL ends (D4769)', () => {
    duty({ [SAT]: 0, [SUN]: 1 }, [HEX, OUTLAW, RANGER], WEEKEND); tap(5, HEX); tap(6, OUTLAW)
    expect(oilFacts(structuredClone(the()), structuredClone(the()), world()).of(OUTLAW).before, 'the premise: off, he earned nothing').toBe(false)
    /* (D4863: Hex earns on, so whoever filed it reads "for others, not you"; before, "which earns no OIL") */
    expect(cut('Jul 18', HEX, OUTLAW, RANGER), 'his own ends while Hex earns on').toEqual(['', 'ends', 'others'])
    tap(6, RANGER); expect(cut('Jul 18', HEX, OUTLAW, RANGER), 'switched off all along himself').toEqual(['', 'ends', ''])
    tap(5, HEX); expect(cut('Jul 18', HEX, OUTLAW, RANGER), 'nobody earns any more').toEqual(['ends', 'ends', 'ends'])
  })
  it('one begins to earn under a kept No by the move that ends the Yes: "again" to him; to whoever filed it where nobody earned just before, or where it is his own (D4769, D4767)', () => {
    duty({ [SAT]: 0, [SUN]: 1 }, [HEX, OUTLAW], WEEKEND); tap(5, HEX); tap(6, HEX); const long = structuredClone(the())
    const b = { ...structuredClone(long), date: 'Jul 19', endDate: undefined }, a = { ...structuredClone(long), endDate: undefined }
    const read = (p: string): string => { const l = line(b, a, p, p === RANGER, []); return has(l, none) ? 'ends' : has(l, again) ? 'again' : '' }
    expect([HEX, OUTLAW, RANGER].map(read), 'Hex begins, Outlaw ends: whoever filed it, not in it, the date alone').toEqual(['again', 'ends', ''])
    tap(6, OUTLAW); expect([HEX, OUTLAW, RANGER].map(read), 'nobody earned just before').toEqual(['again', 'ends', 'again'])
    duty({ [SAT]: 0, [SUN]: 1 }, [HEX, RANGER], WEEKEND); tap(5, HEX, RANGER); tap(6, RANGER); const two = structuredClone(the())
    const b2 = { ...structuredClone(two), date: 'Jul 19', endDate: undefined }, a2 = { ...structuredClone(two), endDate: undefined }
    expect([HEX, RANGER].map(p => has(line(b2, a2, p, p === RANGER, []), again)), 'Hex earned all along; his own begins').toEqual([false, true])
  })
  it('moved to days answered in that save, a Yes and a No, to someone it earned nothing just before (find 20): the date and the answer; or "again" too', () => {
    duty({ [SAT]: 0.5 }); tap(5, HEX)
    const b = structuredClone(the()), a = { ...structuredClone(b), date: 'Jul 25', endDate: 'Jul 26', oil: { [SAT]: 0.5, [SAT2]: 0.5, [SUN2]: 0 } }
    const all = (open?: Open) => [HEX, OUTLAW, RANGER].map(p => has(line(b, a, p, p === RANGER, [SAT2, SUN2], open), again))
    expect([HEX, OUTLAW, RANGER].map(p => has(line(b, a, p, p === RANGER, [SAT2, SUN2]), '"k":"oil","v":"mix"')), 'the answer, to each').toEqual([true, true, true])
    expect([all(), all({ keptYesOnly: true }), all({ keptYesOnly: false })]).toEqual([[false, false, false], [false, false, false], [true, false, false]])
  })
  it('…and everybody it held replaced by that save: never "again", either way', () => {
    duty({ [SAT]: 0.5 }, [HEX]); const b = { ...structuredClone(the()), date: 'Jul 17' }
    const a = { ...structuredClone(b), date: 'Jul 18', endDate: 'Jul 19', people: [{ p: OUTLAW }], oil: { [SAT]: 0.5, [SUN]: 0 } }
    for (const by of [true, false]) expect(has(line(b, a, RANGER, true, [SAT, SUN], { keptYesOnly: by }), again), `kept alone ${by}`).toBe(false)
  })
  it('its hours and its people alone, the only one who earned taken off: whoever filed it reads no ending, as built (his to answer, the plan’s third question)', () => {
    duty({ [SAT]: 0 }); tap(5, HEX); const b = structuredClone(the()), a = { ...structuredClone(b), s: 480, people: [{ p: OUTLAW }] }
    expect(oilFacts(b, a, world()).of(''), 'the premise: anybody earned before, nobody now').toMatchObject({ before: true, now: false })
    expect(has(line(b, a, RANGER, true, []), none)).toBe(false)
  })
  it('…its mirror, a No given in the save that brings back one switched on alone: the answer alone; or both, the answer first (D4768, reading 5)', () => {
    duty({ [SAT]: 0 }); tap(5, HEX); const a = structuredClone(the()), b = { ...structuredClone(a), date: 'Jul 17', oil: undefined }
    expect(line(b, a, HEX, false, [SAT])).toEqual(['{"k":"when","a":"2026-07-18","b":"2026-07-18"}', '{"k":"oil","v":"n","first":true}'])
    expect(line(b, a, HEX, false, [SAT], { keptYesOnly: false })).toEqual(['{"k":"oil","v":"n","first":true}', '{"k":"when","a":"2026-07-18","b":"2026-07-18","oil":"again"}'])
    expect(has(line(b, a, OUTLAW, false, [SAT], { keptYesOnly: false }), again)).toBe(false)
  })
  it('…a day that waits for its answer is none given: nothing, either way, though his own switch earns him some (D4768, reading 5)', () => {
    duty({ [SAT]: 0 }); tap(5, HEX); const a = { ...structuredClone(the()), oil: undefined }, b = { ...structuredClone(a), date: 'Jul 17' }
    expect(oilFacts(b, a, world()).of(HEX), 'the premise').toMatchObject({ before: false, now: true, kept: false })
    for (const by of [true, false]) expect(line(b, a, HEX, false, [], { keptYesOnly: by })).toEqual(['{"k":"when","a":"2026-07-18","b":"2026-07-18"}'])
  })
  it('…and a Yes told in that save says it by itself, either way', () => {
    duty({ [SAT]: 0.5 }); const a = structuredClone(the()), b = { ...structuredClone(a), date: 'Jul 17', oil: undefined }
    for (const by of [true, false]) expect(has(line(b, a, HEX, false, [SAT], { keptYesOnly: by }), again)).toBe(false)
  })
})
