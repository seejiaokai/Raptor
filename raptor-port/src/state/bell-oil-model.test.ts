// @vitest-environment jsdom
/* THE BELL'S OIL LINES HELD AGAINST THE OIL ITSELF, OVER RANDOM SAVES ([INFO-ONLY-BELL], 30 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-info-only-bell-plan.md; his D4762, D4763, D4765 to D4768). Written line by line, the bell left people
   with an untrue last word on a new road each time it was checked (the sheet docs/handpass/2026-12-29-info-only-bell.md, finds 7 to 23), so
   the one rule (state/notices.ts oilFacts, oilWords) is checked by what it is for, not by its roads: random people change one input, one
   save often several things at once, and after each what every reader reads is held against what the save did to his OIL.
   THE TRUTH IS WORKED OUT APART FROM THE BELL: who is credited is the OIL credit's own body over the day's own picture (engine/oilev.ts
   oilEarnedWork over engine/publish.ts daySnap), the week of the next Saturday opened for the reading and put back; which answers a save
   gave, dropped and kept is this test's own book (`Book`, below), never read from the bell.
   LEFT OUT, each by a ruling, at the place in `judge` that leaves it out: whoever did it (D4763); an Undo and a Redo (D2437, D2561); taps in
   OIL Earn (D4766); "Cancelled" and "Taken off the programme" (D4768); a day that waits for its answer (D4768, reading 5); hours or
   people alone, and any other end or return with its days as they were, a kind that still asks and no answer told (his to answer); nobody
   it held left (D4762); find 23, a Yes that ends while one still earns by his own switch, and find 20, a day answered in that same save (his to
   answer); answers told to nobody (D781, D818). A date or kind changed while it stays cancelled, marked or off the programme earns
   nobody anything before or after, so nothing may be said (reading 8). The press that puts the info mark on is not left out (D4763). */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { AVAIL, HEX, HUNTER, OUTLAW, RANGER, SABER, TALLY, filed, iid, the, told } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { daySnap } from '../engine/publish'
import { oilEarnedWork } from '../engine/oilev'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { activeEnvelope } from '../command'
import { globalRedo, globalUndo } from '../undo'
import { oilAskPlan } from '../leavewar/sync'
import { commitInput, draftOf, mergeOil, oilGate, staysRejected } from '../ui/inputedit'
import { setOilBlanket, toggleOilPerson } from '../ui/oilmode'
import { NOTICES, noteQuietOil } from './notices'
import { loadWeek, writeInputs } from './store'

withThird()
beforeEach(() => { NOTICES.length = 0 })

const FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19', MON = '2026-07-20', SAT2 = '2026-07-25'
const HERE = '13/07/2026', NEXT = '20/07/2026'
/** who saves, and who he is: Saber and Hunter (admins), Ranger (a member), who files them all, and Outlaw (a member) while he is in it */
const PERSON = { saber: SABER, hunter: HUNTER, ranger: RANGER, outlaw: OUTLAW }
type Actor = keyof typeof PERSON
const ACTORS: readonly Actor[] = ['saber', 'saber', 'hunter', 'ranger']
/** a day → its answer, Yes or No */
type Book = Record<string, boolean>
type Credit = Map<string, Set<string>>
interface Side { r: any; book: Book; credit: Credit }

/* ---- the truth ---- */
const covers = (r: any, iso: string): boolean => oilAskPlan(r).some(p => p.iso === iso)
/** who is credited from the input, day by day: the credit's own body over each day's own picture. ONE OLDER FAULT OF THE CREDIT IS SET RIGHT
 *  HERE, or the bell would be held to it (30 Dec 26, a road of the hunt): a cancel or an "information only" mark taken off is still read, for
 *  a day of the input's second week, off its row in the first week's saved copy (engine/oilev.ts stashStanding), until that copy is
 *  written again. The input's own marks decide (D760) */
function credited(): Credit {
  const out: Credit = new Map()
  const read = (di: number, iso: string): void => {
    const { d } = daySnap(di), its = d.oilev.inputs.find((x: any) => String(x.iid) === iid())
    if (its && !the().cx && !the().info && (its.stand === 'cx' || its.stand === 'info')) its.stand = 'active'
    const work = oilEarnedWork(d, d.oilev)
    out.set(iso, new Set(Object.keys(work).filter(p => work[p]!.some(w => w.item === `i:${iid()}`))))
  }
  if (covers(the(), SAT)) read(5, SAT)
  if (covers(the(), SUN)) read(6, SUN)
  if (covers(the(), SAT2)) { loadWeek(NEXT); read(5, SAT2); loadWeek(HERE) }
  return out
}
const booked = (r: any): Book => Object.fromEntries(Object.entries(r.oil ?? {}).map(([d, v]) => [d, Number(v) > 0]))
const state = (): Side => ({ r: structuredClone(the()), book: booked(the()), credit: credited() })
/** does the input earn this person anything, or anybody, on any day — or on these days alone? */
const earns = (s: Side, who: string, days?: readonly string[]): boolean =>
  [...s.credit].some(([iso, ps]) => (!days || days.includes(iso)) && (who ? ps.has(who) : ps.size > 0))
const silent = (r: any): boolean => !!r.cx || !!r.info || r.acc === 'r'
const ASKS = new Set(['Duty', 'Meeting', 'Other'])
const asked = (r: any): string[] => (ASKS.has(r.type) && !silent(r) ? oilAskPlan(r).map(p => p.iso) : [])
/** the book after a save: what the people, the kind and the hours dropped, then the answers given; and the days it kept */
function kept(b: any, a: any, book: Book, oil: Record<string, number> | undefined): { book: Book; kept: string[]; gave: boolean } {
  const gone = !idsOf(b).some(p => idsOf(a).includes(p)), price = (r: any): number => (r.allday ? 1 : (r.e - r.s) >= 360 ? 1 : 0.5)
  const left: Book = {}
  if (!gone && ASKS.has(a.type)) for (const d of Object.keys(book)) if (!book[d] || price(b) === price(a)) left[d] = book[d]!
  const now = { ...left }, given = new Set<string>()
  for (const [d, v] of Object.entries(oil ?? {})) { if (left[d] !== v > 0) given.add(d); now[d] = v > 0 }
  return { book: now, kept: Object.keys(now).filter(d => d in book && book[d] === now[d] && !given.has(d)), gave: given.size > 0 }
}

/* ---- what the lines may say ---- */
/** how many endings and returns were held against their line, and how many a ruling left out: a judge that asks nothing passes everything */
const HELD = { ends: 0, returns: 0, left: 0 }
const days = (r: any): string => [r.date, r.endDate ?? r.date].join()
/** what is wrong with what these people read of one save by `by`, '' being nothing */
function judge(by: string, was: Side, now: Side, keeps: readonly string[], quiet: boolean): string[] {
  const { r: b } = was, { r: a } = now, bad: string[] = []
  const before = idsOf(b).map(String), after = idsOf(a).map(String), filer = String(b.by)
  const moved = days(b) !== days(a), retyped = b.type !== a.type, lifted = (!!b.cx && !a.cx) || (b.acc === 'r' && a.acc !== 'r')
  const open = asked(a).filter(d => !(d in now.book)), waits = open.length > 0, nobody = !before.some(p => after.includes(p))
  const yesEnded = asked(b).some(d => was.book[d]) && !silent(a) && asked(a).every(d => now.book[d] === false) && !nobody
  /* another end or return: its hours or its people alone, or its days as they were and a kind that still asks — his to answer */
  const other = !moved && !(retyped && !ASKS.has(a.type)) && !lifted && !!b.info === !!a.info
  for (const p of new Set([...before, ...after, filer])) {
    if (p === AVAIL || p === by) continue                                                              // whoever did it
    const isFiler = p === filer && String(a.by) === p, both = before.includes(p) && after.includes(p)
    const lines = told(p), line = lines[0] ?? ''
    const end = /which earns? no OIL/.test(line), again = /earns OIL again/.test(line), info = /but info only, so it earns no OIL/.test(line)
    const answer = /OIL answer/.test(line), plainNo = /OIL answer(ed: No|(ed)? changed to No)/.test(line)
    const say = (why: string): void => { bad.push(`${why}: ${p}${isFiler ? ' (filed it)' : ''} [${earns(was, p)}/${earns(was, '')} -> ${earns(now, p)}/${earns(now, '')}] reads "${line}"`) }
    if (lines.length > 1) say('two lines of one save')
    if ((line.match(/earns? (OIL again|no OIL)/g) ?? []).length > 1) say('how the OIL stands said twice')
    if (!isFiler && !both) { if (/OIL/.test(line)) say('put in or taken off, and told of the OIL'); continue }
    if (quiet) { if (/OIL/.test(line)) say('an answer nobody is to be told of'); continue }
    if (!silent(b) && (!!a.cx || a.acc === 'r')) { if (/OIL/.test(line)) say('cancelled or taken off, and more'); continue }      // "Cancelled", "Taken off the programme"
    /* whoever filed it goes by anybody's; for a new date or kind by his own too, where he is named before and after */
    const readers = isFiler ? ['', ...(both && (moved || retyped) ? [p] : [])] : [p]
    const ended = readers.some(w => earns(was, w) && !earns(now, w)), back = readers.some(w => !earns(was, w) && earns(now, w))
    const keptEarns = readers.some(w => earns(now, w, keeps))
    if (info && !(a.info && lifted)) say('info only, and it is not')
    if (again && !keptEarns && !readers.some(w => earns(now, w, open))) say('again, by no answer that was kept')       // on a day that waits, by a switch alone
    if (again && !back) say('again, and it earned him some all along or earns him none')
    if (end && !ended && !yesEnded) say('it ended, and it did not')
    if (end && back && !yesEnded) say('it ended, and it came back')
    if (nobody) { HELD.left += ended || back ? 1 : 0; continue }                                       // nobody it held is left
    if (ended) {
      const left = waits || (other && !answer)                                                         // a day waits; another end
      if (left) HELD.left++; else HELD.ends++
      if (!left && !end && !(answer && (moved ? plainNo : true))) say('its end is not told')               // a new date's end: only a plain No says it
    }
    if (back) {
      const left = !again && !answer && (other || (yesEnded && end) || !(lifted || keptEarns || (b.info && !a.info)))          // another return; find 23; find 20
      if (left) HELD.left++; else HELD.returns++
      if (!left && !again && !answer) say('its return is not told')
    }
  }
  return bad
}

/* ---- the steps ---- */
/** one input, changed step by step; every step is judged, and what is wrong is kept with the road to it */
class Road {
  readonly bad: string[] = []
  readonly trail: string[] = []
  steps = 0
  private last: Side
  constructor(people: readonly string[], over: Record<string, unknown>, oil?: Record<string, number>) {
    signInAs('saber')                                                                                 // no day left with "No OIL earned" by the road before
    for (const di of [5, 6]) if ((DAYS[di] as any).oild?.blanket) setOilBlanket(di, false)
    loadWeek(NEXT); if ((DAYS[5] as any).oild?.blanket) setOilBlanket(5, false); loadWeek(HERE)
    filed('ranger', people, { type: 'Duty', title: '', start: SAT, ...over })
    if (oil) { signInAs('ranger'); expect(commitInput(the(), draftOf(the()), [...people], { oil })).toBe(true) }
    this.trail.push(`ranger files ${the().type} ${days(the())} for ${people.join('+')} ${JSON.stringify(the().oil ?? {})}`)
    this.last = state()
  }
  private judged(by: string, what: string, oil: Record<string, number> | undefined, quiet = false): void {
    this.trail.push(what); this.steps++
    const lines = structuredClone(NOTICES), was = this.last, { book, kept: keeps } = kept(was.r, the(), was.book, oil)
    if (JSON.stringify(Object.entries(book).sort()) !== JSON.stringify(Object.entries(booked(the())).sort())) this.bad.push(`${this.trail.join(' ; ')} => the book is wrong: ${JSON.stringify([book, the().oil])}`)
    const now = state()
    NOTICES.splice(0, NOTICES.length, ...lines)                                                       // (the lines of the save alone)
    this.last = now
    for (const w of judge(by, was, now, keeps, quiet)) this.bad.push(`${this.trail.join(' ; ')} => ${w}`)
  }
  /** its window's Save, the OIL question answered by `answer` where one is put: a day at a time; undefined, not answered */
  save(who: Actor, over: Record<string, unknown>, people = idsOf(the()).map(String), answer?: (iso: string) => boolean | undefined, openOnly = false): boolean {
    signInAs(who); NOTICES.length = 0
    const draft: any = { ...draftOf(the()), ...over }, say = HOOKS.toast
    if (draft.end && draft.end <= draft.start) draft.end = ''
    HOOKS.toast = () => {}
    try {
      const g = staysRejected(the(), draft, people) ? { kind: 'none' as const } : oilGate(draft, the(), people, openOnly ? { days: 'open' } : {})
      if (g.kind === 'refused') return false
      const oil: Record<string, number> = {}
      if (g.kind === 'ask') for (const p of g.plan) { const v = answer?.(p.iso); if (v !== undefined) oil[p.iso] = v ? p.amt : 0 }
      const some = Object.keys(oil).length ? oil : undefined
      if (!commitInput(the(), draft, people, some ? { oil: some } : undefined)) return false
      this.judged(PERSON[who], `${who} saves ${JSON.stringify(over)} for ${people.join('+')}${some ? ` answering ${JSON.stringify(some)}` : ''}`, some)
      return true
    } finally { HOOKS.toast = say }
  }
  /** the row's own buttons, in one command, with the answer asked for as a mark comes off (D816) */
  press(what: string, fn: (r: any) => void, answer?: (iso: string) => boolean | undefined, quiet = false): void {
    signInAs('saber'); NOTICES.length = 0
    const as = structuredClone(the()); fn(as)
    const oil: Record<string, number> = {}
    if (!silent(as)) for (const p of ASKS.has(as.type) ? oilAskPlan(as) : []) if (as.oil?.[p.iso] == null) { const v = answer?.(p.iso); if (v !== undefined) oil[p.iso] = v ? p.amt : 0 }
    const some = Object.keys(oil).length ? oil : undefined
    expect(writeInputs(() => { fn(the()); if (some) the().oil = mergeOil(the(), some); if (quiet) noteQuietOil(activeEnvelope(), iid()) })).toBe(true)
    this.judged(SABER, `saber ${what}${some ? ` answering ${JSON.stringify(some)}` : ''}${quiet ? ' quietly' : ''}`, some, quiet)
  }
  private unjudged(what: string): void { this.trail.push(what); NOTICES.length = 0; this.last = state() }
  /** a tap in OIL Earn: nobody is told, and what he earns is another from here on (D4766) */
  tap(iso: string, who: string): void {
    signInAs('saber'); const di = iso === SUN ? 6 : 5
    if (iso === SAT2) loadWeek(NEXT)
    if (who === 'the day') setOilBlanket(di, !(DAYS[di] as any).oild?.blanket); else toggleOilPerson(di, who, `i:${iid()}`)
    if (iso === SAT2) loadWeek(HERE)
    this.unjudged(`tap ${who} on ${iso}`)
  }
  /** an Undo or a Redo: its lines are the recorded ones (D2437, D2561) */
  again(undo: boolean): void {
    signInAs('saber')
    if (!(undo ? globalUndo() : globalRedo()).ok || !the()) return
    this.unjudged(undo ? 'undo' : 'redo')
  }
  /** one behind its ALL AVAIL on the Saturday who is nobody else here */
  behind(): string { return HOOKS.oilSentinel(SAT, [540, 600], DAYS[5]).map(String).find(p => ![HEX, OUTLAW, RANGER, TALLY, SABER, HUNTER].includes(p))! }
}
const CX = (on: boolean) => (r: any): void => { if (on) r.cx = true; else delete r.cx }
const INFO = (on: boolean) => (r: any): void => { if (on) r.info = true; else delete r.info }
const ACC = (to: string) => (r: any): void => { r.acc = to }
const yes = (): boolean => true, no = (): boolean => false
const ALLDAY = { allday: true, sTime: '', eTime: '' }

describe('the finds by themselves, in fixed order', () => {
  it('moved, rejected or marked, and brought back by another road (finds 7, 10 and 13)', () => {
    const a = new Road([HEX, OUTLAW], {}, { [SAT]: 0.5 })
    a.save('saber', { start: MON }); a.press('rejects it', ACC('r')); a.save('saber', { start: SAT }); a.press('puts it back', ACC('g'))
    a.press('marks it info only', INFO(true)); a.save('saber', { start: FRI }); a.press('takes the mark off', INFO(false)); a.save('saber', { start: SAT })
    const b = new Road([HEX, OUTLAW], { type: 'Other', title: 'Base visit' }, { [SAT]: 0.5 })
    b.tap(SAT, HEX); b.press('rejects it', ACC('r')); b.press('files it under Unavailable', ACC('u')); b.press('takes it out', ACC('r'))
    const c = new Road([HEX, OUTLAW], { ...ALLDAY, end: SUN }, { [SAT]: 1, [SUN]: 1 })
    c.tap(SAT, HEX); c.save('saber', { end: '' }); c.save('saber', { start: SUN }); c.save('saber', { start: SAT })
    expect([...a.bad, ...b.bad, ...c.bad]).toEqual([])
  })
  it('the only one who earns, taken off by name or from behind ALL AVAIL by the save that moves it (find 18)', () => {
    const a = new Road([HEX, OUTLAW], {}, { [SAT]: 0 }); a.tap(SAT, HEX); a.save('saber', { start: FRI }, [OUTLAW])
    const b = new Road([OUTLAW, AVAIL], {}, { [SAT]: 0 }); b.tap(SAT, b.behind()); b.save('saber', { start: FRI }, [OUTLAW])
    expect([...a.bad, ...b.bad]).toEqual([])
  })
  it('the three of the two blind reads: a day lost beside an answer; one behind ALL AVAIL, then named; a Yes given afresh', () => {
    const a = new Road([HEX, OUTLAW], { ...ALLDAY, end: SUN }, { [SAT]: 1, [SUN]: 1 })
    a.tap(SUN, HEX); a.save('saber', { start: SUN, end: SAT2 }, undefined, d => d === SUN)
    const b = new Road([OUTLAW, AVAIL], {}, { [SAT]: 0 }), him = b.behind(); b.tap(SAT, him); b.save('saber', { type: 'Personal' }, [OUTLAW, AVAIL, him])
    const c = new Road([HEX, OUTLAW], {}, { [SAT]: 0.5 }); c.save('saber', { start: FRI }); c.save('saber', { start: SAT, eTime: '17:00' }, undefined, yes)
    c.press('rejects it', ACC('r')); c.save('saber', { type: 'Meeting', eTime: '10:00' }, undefined, yes)
    expect([...a.bad, ...b.bad, ...c.bad]).toEqual([])
  })
})

/* RANDOM ROADS, FROM FIXED SEEDS: `RUNS` roads a test of `STEPS` steps each, from each of these seeds on (22 and 31 each found a fault in
   the five bodies the one rule took the place of). To hunt further, raise them here and run this file alone */
const RUNS = 4, STEPS = 12, NAMED = [1, 21, 29], CROWD = [1001, 1005, 1009]
const rng = (seed: number) => (): number => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }
/** one road from this seed */
function wander(seed: number, crowd: boolean): Road {
  const r = rng(seed * 7919 + 13), pick = <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!, luck = (p: number): boolean => r() < p
  const answer = (): boolean | undefined => (luck(0.05) ? undefined : luck(0.5))
  const on = pick([{ start: SAT }, { start: SAT }, { start: FRI }, crowd ? { start: SUN } : { ...ALLDAY, start: SAT, end: SUN }])
  const road = new Road(crowd ? pick([[HEX, AVAIL], [OUTLAW, HEX, AVAIL], [AVAIL, OUTLAW]]) : pick([[HEX, OUTLAW], [HEX, OUTLAW, RANGER], [HEX]]), { type: pick(['Duty', 'Duty', 'Other']), title: 'Range', ...on })
  /* its first answers, then somebody switched another way than the answer: most roads worth walking begin there */
  road.save('ranger', {}, undefined, answer); const him = crowd ? road.behind() : HEX
  road.tap(on.start === SUN ? SUN : SAT, pick([him, HEX, him]))
  for (let i = 0; i < STEPS; i++) {
    const act = pick(['save', 'save', 'save', 'save', 'save', 'save', 'row', 'row', 'row', 'tap', 'tap', pick(['undo', 'quiet'])])
    if (act === 'save') {
      const over: Record<string, unknown> = {}, people = new Set(idsOf(the()).map(String))
      if (luck(0.65)) Object.assign(over, crowd || luck(0.5) ? { start: pick([FRI, SAT, SAT, SUN, MON, SAT2]), end: '' } : pick([{ start: SAT, end: SUN }, { start: FRI, end: SAT }, { start: SUN, end: SAT2 }, { start: SAT, end: SAT2 }]))
      if (luck(0.25)) Object.assign(over, pick<Record<string, unknown>>([ALLDAY, { allday: false, sTime: '09:00', eTime: '10:00' }, { allday: false, sTime: '08:00', eTime: '10:00' }, { allday: false, sTime: '09:00', eTime: '17:00' }]))
      if (luck(the().type === 'Personal' ? 0.8 : 0.2)) Object.assign(over, { type: pick(['Duty', 'Meeting', 'Personal', 'Other']) })
      if (luck(0.3)) for (const p of [pick([HEX, OUTLAW, RANGER, TALLY, ...(crowd ? [AVAIL, him, him] : [])]), ...(luck(0.3) ? [pick([HEX, OUTLAW])] : [])]) if (!people.delete(p)) people.add(p)
      if (!people.size) people.add(TALLY)
      if (luck(0.1)) over.remarks = `note ${i}`
      road.save(people.has(OUTLAW) && idsOf(the()).includes(OUTLAW) && luck(0.2) ? 'outlaw' : pick(ACTORS), over, [...people], answer, luck(0.3))
    } else if (act === 'row') {
      /* a mark that stands comes off more often than another goes on, or most roads would end cancelled */
      const { cx, info, acc } = the(), stands = [...(cx ? ['cx'] : []), ...(info ? ['info'] : []), ...(acc === 'r' ? ['acc'] : [])]
      const does = new Set([stands.length && luck(0.8) ? pick(stands) : pick(['cx', 'info', 'acc']), ...(luck(0.15) ? [pick(['cx', 'info'])] : [])])
      const to = acc === 'r' ? (the().type === 'Other' && !crowd && luck(0.6) ? 'u' : 'g') : 'r'
      road.press([...does].map(k => (k === 'cx' ? `cancel ${!cx}` : k === 'info' ? `info only ${!info}` : `goes ${acc ?? ''} -> ${to}`)).join(' and '),
        x => { if (does.has('cx')) CX(!cx)(x); if (does.has('info')) INFO(!info)(x); if (does.has('acc')) ACC(to)(x) }, answer)
    } else if (act === 'tap') road.tap(pick([SAT, SAT, SUN, SAT2]), luck(0.1) ? 'the day' : pick([...idsOf(the()).map(String).filter(p => p !== AVAIL), him]))
    else if (act === 'undo') { road.again(true); if (luck(0.5)) road.again(false) } else if (!silent(the()) && ASKS.has(the().type)) road.press('answers', () => {}, no, true)
  }
  return road
}
describe('random saves by random people: no line says more, or less, than the save did to the reader’s OIL', () => {
  for (const first of [...NAMED, ...CROWD]) {
    const crowd = CROWD.includes(first)
    it(`${crowd ? 'with' : 'without'} ALL AVAIL, seeds ${first} to ${first + RUNS - 1}`, () => {
      const held = HELD.ends + HELD.returns, roads = Array.from({ length: RUNS }, (_x, n) => wander(first + n, crowd))
      expect(roads.flatMap(r => r.bad)).toEqual([])
      expect(HELD.ends + HELD.returns - held, 'endings and returns held against their lines').toBeGreaterThan(RUNS / 2)
    })
  }
})
