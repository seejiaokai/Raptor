// @vitest-environment jsdom
/* THE BELL'S OIL LINES HELD AGAINST THE OIL ITSELF, OVER RANDOM SAVES ([INFO-ONLY-BELL], 30 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-info-only-bell-plan.md; his D4762, D4763, D4765 to D4768). Written line by line, the bell left people
   with an untrue last word on a new road each time it was checked (the sheet docs/handpass/2026-12-29-info-only-bell.md, finds 7 to 23), so
   the one rule (state/notices.ts oilFacts, oilSay) is checked by what it is for, not by its roads: random people change one input, one
   save often several things at once, and after each what every reader reads is held against what the save did to his OIL.
   THE TRUTH IS WORKED OUT APART FROM THE BELL: who is credited is the OIL credit's own body over the day's own picture (engine/oilev.ts
   oilEarnedWork over engine/publish.ts daySnap), the week of the next Saturday opened for the reading and put back; which answers a save
   gave, dropped and kept is this test's own book (`Book`, below), never read from the bell.
   HELD OF EVERY LINE: an ending and a return are said where the rulings have them said and nowhere else, once; "but info only" once
   wherever the mark alone stops the OIL as a cancel comes off or the input is put back or filed, and nowhere else; an answer is told if,
   and only if, one was given for a day not asked about just before, or says another thing now, with its Yes or No.
   LEFT OUT, each named where it is counted (`leave`) and worked out from the save, never from the words read: an ending while a day waits
   for its answer (D4768, reading 5); an ending or a return by the input's people or its hours alone, and a return by its kind (the plan,
   "What it does not do", question 3); a return an answer of that save says (question 2);
   a return with everybody it held replaced. NOT HELD AT ALL: whoever did it (D4763); an Undo and a Redo (D2437, D2561); taps in OIL Earn
   (D4766); answers told to nobody (D781, D818). "Cancelled" and "Taken off the programme" may say nothing of the OIL (D4768); a date or
   kind changed while it stays cancelled, marked or off the programme earns nobody anything before or after, so nothing may be said
   (reading 8).
   NOT MET HERE: another input that changes who is behind ALL AVAIL, holidays, versions and plans loaded back, postings. */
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
import { _resetTimeline } from '../undo/timeline'
import { oilAskPlan } from '../leavewar/sync'
import { commitInput, draftOf, mergeOil, oilGate, removeInput, staysRejected } from '../ui/inputedit'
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
/** the input and its answers as they stand, and who is credited from it: as it stands; were it not marked info only; were it not cancelled, rejected or marked */
interface Side { r: any; book: Book; crowd: Set<string>; credit: Credit; unmarked: Credit; bare: Credit }

/* ---- the truth ---- */
const covers = (r: any, iso: string): boolean => oilAskPlan(r).some(p => p.iso === iso)
/** who is credited from the input, day by day: the credit's own body over each day's own picture, with its marks as they stand or left
 *  aside. ONE OLDER FAULT OF THE CREDIT IS SET RIGHT HERE, or the bell would be held to it ([OIL-SECOND-WEEK-STALE], 30 Dec 26, a road of
 *  the hunt): a cancel or an "information only" mark taken off is still read, for a day of the input's second week, off its row in the
 *  first week's saved copy (engine/oilev.ts stashStanding), until that copy is written again. The input's own marks decide (D760) */
function credited(): Pick<Side, 'crowd' | 'credit' | 'unmarked' | 'bare'> {
  const { cx, info, acc } = the(), out = { crowd: new Set<string>(), credit: new Map() as Credit, unmarked: new Map() as Credit, bare: new Map() as Credit }
  /** the day's credit; or as it would be with none of its marks on it, on the input and on its row, both put back at once */
  const who = (di: number, aside: boolean): Set<string> => {
    const r = the(), rows = DAYS[di].ground.filter((g: any) => String(g.src ?? '') === iid()), had = [r, ...rows].map(x => [x, x.cx, x.info] as const)
    if (aside) { for (const x of [r, ...rows]) x.cx = x.info = undefined; if (acc === 'r') r.acc = 'g' }
    try {
      const { d } = daySnap(di), its = d.oilev.inputs.find((x: any) => String(x.iid) === iid())
      if (its && (aside || (!cx && !info && (its.stand === 'cx' || its.stand === 'info')))) its.stand = 'active'
      for (const p of d.oilev.sent[`i:${iid()}`] ?? []) out.crowd.add(String(p))                         // who stands behind its ALL AVAIL, by the day's own evidence
      const work = oilEarnedWork(d, d.oilev)
      return new Set(Object.keys(work).filter(p => work[p]!.some(w => w.item === `i:${iid()}`)))
    } finally { if (aside) { for (const [x, c, i] of had) { if (c === undefined) delete x.cx; else x.cx = c; if (i === undefined) delete x.info; else x.info = i } if (acc !== undefined) r.acc = acc } }
  }
  const read = (di: number, iso: string): void => {
    const now = who(di, false), free = cx || info || acc === 'r' ? who(di, true) : now
    out.credit.set(iso, now); out.unmarked.set(iso, cx || acc === 'r' ? now : free); out.bare.set(iso, free)
  }
  if (covers(the(), SAT)) read(5, SAT)
  if (covers(the(), SUN)) read(6, SUN)
  if (covers(the(), SAT2)) { loadWeek(NEXT); read(5, SAT2); loadWeek(HERE) }
  return out
}
const booked = (r: any): Book => Object.fromEntries(Object.entries(r.oil ?? {}).map(([d, v]) => [d, Number(v) > 0]))
const state = (): Side => ({ r: structuredClone(the()), book: booked(the()), ...credited() })
/** does the input earn this person anything, or anybody, on any day — or on these days alone? */
const earns = (credit: Credit, who: string, days?: readonly string[]): boolean =>
  [...credit].some(([iso, ps]) => (!days || days.includes(iso)) && (who ? ps.has(who) : ps.size > 0))
const silent = (r: any): boolean => !!r.cx || !!r.info || r.acc === 'r'
/* the kinds here that can earn, a course too; a Personal earns none */
const ASKS = new Set(['Duty', 'Meeting', 'Other', 'CSE'])
const asked = (r: any): string[] => (ASKS.has(r.type) && !silent(r) ? oilAskPlan(r).map(p => p.iso) : [])
/** the book after a save: what the people, the kind and the hours dropped, then the answers given; the days it kept, and those it gave */
function kept(b: any, a: any, book: Book, oil: Record<string, number> | undefined): { book: Book; kept: string[]; gave: string[] } {
  const gone = !idsOf(b).some(p => idsOf(a).includes(p)), price = (r: any): number => (r.allday ? 1 : (r.e - r.s) >= 360 ? 1 : 0.5)
  const left: Book = {}
  if (!gone && ASKS.has(a.type)) for (const d of Object.keys(book)) if (!book[d] || price(b) === price(a)) left[d] = book[d]!
  const now = { ...left }, given = new Set<string>()
  for (const [d, v] of Object.entries(oil ?? {})) { if (left[d] !== v > 0) given.add(d); now[d] = v > 0 }
  return { book: now, kept: Object.keys(now).filter(d => d in book && book[d] === now[d] && !given.has(d)), gave: [...given] }
}

/* ---- what the lines may say ---- */
/** how many endings, returns and answers were held against their lines, and those left out, each by its name: a judge that asks nothing passes everything */
const HELD = { ends: 0, returns: 0, answers: 0, spared: 0, replaced: 0 }, LEFT: Record<string, number> = {}
const leave = (why: string): void => { LEFT[why] = (LEFT[why] ?? 0) + 1 }
/** how often each phrase was printed (some without their first letter, which the line makes small after another part) */
const PHRASES = ['which earns no OIL', 'which earn no OIL', 'Marked info only, which earns no OIL', 'No longer info only, so it earns OIL again', 'cancelled, so it earns OIL again', 'cancelled, but info only, so it earns no OIL',
  'ack on the programme, so it earns OIL again', 'ack on the programme, but info only, so it earns no OIL', 'iled under Unavailable, and it earns OIL again', 'iled under Unavailable, but info only, so it earns no OIL',
  ', so it earns OIL again, OIL answered', 'OIL answered: Yes', 'OIL answered: No', 'OIL answer changed'] as const
const PRINTED: Record<string, number> = Object.fromEntries(PHRASES.map(w => [w, 0]))
const days = (r: any): string => [r.date, r.endDate ?? r.date].join()
/** what is wrong with what these people read of one save by `by`, '' being nothing: `keeps` the days whose answer it kept, `gave` those it answered */
function judge(by: string, was: Side, now: Side, keeps: readonly string[], quiet: boolean, gave: readonly string[]): string[] {
  const { r: b } = was, { r: a } = now, bad: string[] = []
  const before = idsOf(b).map(String), after = idsOf(a).map(String), filer = String(b.by), nobody = !before.some(p => after.includes(p))
  const moved = days(b) !== days(a), retyped = b.type !== a.type, lifted = (!!b.cx && !a.cx) || (b.acc === 'r' && a.acc !== 'r'), unmarked = !!b.info && !a.info
  const alone = !moved && !retyped && !lifted && !!b.info === !!a.info                                   // its people or its hours alone
  const open = asked(a).filter(d => !(d in now.book)), waits = open.length > 0
  /* the answers to tell (D4762): given for a day it did not ask about just before, or saying another thing now; of one whose people are all new, each is a first */
  const news = gave.filter(d => asked(a).includes(d) && (nobody || !asked(b).includes(d) || was.book[d] !== now.book[d]))
  const vals = asked(a).map(d => now.book[d]), whole = vals.every(v => v === true) ? 'Yes' : vals.every(v => v === false) ? 'No' : ''
  const yesEnded = !news.length && !silent(a) && asked(b).some(d => was.book[d]) && asked(a).every(d => now.book[d] === false)
  for (const p of new Set([...before, ...after, filer])) {
    if (p === AVAIL || p === by) continue                                                                // whoever did it
    const isFiler = p === filer && String(a.by) === p, both = before.includes(p) && after.includes(p)
    const lines = told(p), line = lines[0] ?? ''
    const answer = /OIL answer/.test(line), info = line.split('but info only, so it earns no OIL').length - 1
    const end = /which earns? no OIL/.test(line), again = /earns OIL again/.test(line)
    for (const w of PHRASES) if (line.includes(w)) PRINTED[w]!++
    const say = (why: string): void => { bad.push(`${why}: ${p}${isFiler ? ' (filed it)' : ''} [${earns(was.credit, p)}/${earns(was.credit, '')} -> ${earns(now.credit, p)}/${earns(now.credit, '')}] reads "${line}"`) }
    if (lines.length > 1) say('two lines of one save')
    if ((line.match(/earns? (OIL again|no OIL)/g) ?? []).length > 1) say('how the OIL stands said twice')
    if (!isFiler && !both) { if (/OIL/.test(line)) say('put in or taken off, and told of the OIL'); continue }
    if (quiet) { if (/OIL/.test(line)) say('an answer nobody is to be told of'); continue }
    if (!!a.cx || a.acc === 'r') { if (/OIL/.test(line)) say('cancelled or off the programme, and told of the OIL'); continue }
    /* whoever filed it goes by anybody's; for a new date or kind by his own too, where he is in it before and after, by name or behind its ALL AVAIL (D4769) */
    const within = (before.includes(p) || was.crowd.has(p)) && (after.includes(p) || now.crowd.has(p))
    const own = isFiler ? '' : p, readers = isFiler && within && (moved || retyped) ? [own, p] : [own]
    const comes = (w: string): boolean => !earns(was.credit, w) && earns(now.credit, w)
    const ended = readers.some(w => earns(was.credit, w) && !earns(now.credit, w)), back = readers.some(comes)
    if (answer !== news.length > 0) say(answer ? 'an answer told, and none was given' : `an answer given for ${news.join()} is not told`)
    else if (answer) { HELD.answers++; const v = /OIL answer(?:ed: | changed to )(Yes|No)/.exec(line)?.[1] ?? ''; if (v !== whole) say(`the answer is ${whole || 'neither'}`) }
    if (/earns? no OIL, OIL answer(ed: | changed to )Yes|earns OIL again, OIL answer(ed: | changed to )No/.test(line)) say('the answer has the last word against his own')
    if (info !== (lifted && a.info && earns(now.unmarked, own) ? 1 : 0)) say('"but info only", and the mark alone does not stop it; or it does, and that is not said')
    /* it ends: said, but for what is named; a Yes that ends, to each whom it earns nothing now, everybody replaced or not (D4769) */
    const stopped = yesEnded && !earns(now.credit, own)
    if (yesEnded && !stopped && !ended) HELD.spared++
    if (stopped && nobody && !ended) HELD.replaced++
    const hush = stopped ? '' : waits ? 'an ending: a day waits for its answer (D4768, reading 5)' : alone ? 'an ending: its people or its hours alone (question 3)' : news.length && whole === 'No' ? 'said by the No' : ''
    if (end !== (stopped || (ended && !hush))) say(end ? 'it ended, and it did not' : 'its end is not told')
    if (ended) { if (!hush || hush === 'said by the No' || (alone && answer)) HELD.ends++; else leave(hush) }
    /* it comes back: on what took a mark off, unless an answer given is what earns it; or on its new days, by an answer kept */
    const byMark = (lifted || unmarked) && comes(own) && (!news.length || (earns(now.credit, own, keeps) && earns(was.bare, own)))
    const byDays = moved && !nobody && readers.some(w => comes(w) && earns(now.credit, w, keeps)), idle = isFiler && (after.includes(p) || now.crowd.has(p)) && !earns(now.credit, p)
    /* (whoever filed it, in it himself, by name or behind its ALL AVAIL: never that it earns again where it earns him none, whoever else it does, D4769) */
    const owed = back && !end && !idle && (byMark || byDays)
    if (again !== owed) say(again ? 'again, and it is none' : 'its return is not told')
    if (owed) HELD.returns++
    else if (back) leave(idle && !end && (byMark || byDays) ? 'a return: not to whoever filed it, whom it earns none (D4769)' : end ? 'a return: his own OIL ends by it (D4769)' : nobody ? 'a return: everybody replaced' : answer ? 'a return: the answer given says it (question 2)' : waits ? 'a return: a day waits for its answer' : 'a return: its people, hours or kind alone (question 3)')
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
    signInAs('saber')                                                                                 // the road before leaves nothing: neither its input, whose people would be busy with it, nor "No OIL earned", nor a step to undo
    if (the()) expect(removeInput(the())).toBe(true)
    for (const di of [5, 6]) if ((DAYS[di] as any).oild?.blanket) setOilBlanket(di, false)
    loadWeek(NEXT); if ((DAYS[5] as any).oild?.blanket) setOilBlanket(5, false); loadWeek(HERE); _resetTimeline()
    filed('ranger', people, { type: 'Duty', title: '', start: SAT, ...over })
    if (oil) { signInAs('ranger'); expect(commitInput(the(), draftOf(the()), [...people], { oil })).toBe(true) }
    this.trail.push(`ranger files ${the().type} ${days(the())} for ${people.join('+')} ${JSON.stringify(the().oil ?? {})}`)
    this.last = state()
  }
  private judged(by: string, what: string, oil: Record<string, number> | undefined, quiet = false): void {
    this.trail.push(what); this.steps++
    const lines = structuredClone(NOTICES), was = this.last, { book, kept: keeps, gave } = kept(was.r, the(), was.book, oil)
    if (JSON.stringify(Object.entries(book).sort()) !== JSON.stringify(Object.entries(booked(the())).sort())) this.bad.push(`${this.trail.join(' ; ')} => the book is wrong: ${JSON.stringify([book, the().oil])}`)
    const now = state()
    NOTICES.splice(0, NOTICES.length, ...lines)                                                       // (the lines of the save alone)
    this.last = now
    for (const w of judge(by, was, now, keeps, quiet, gave)) this.bad.push(`${this.trail.join(' ; ')} => ${w}`)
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
  /** whoever is credited from it now */
  earners(): Set<string> { return new Set([...this.last.credit.values()].flatMap(x => [...x])) }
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

describe('his small fix, by itself (D4769; the finds 23, 27 and 28)', () => {
  it('a Yes that ends while one earns on by his own switch, or begins to; and where the only one in it, switched off, is replaced', () => {
    const at = { ...HELD }
    const a = new Road([HEX, OUTLAW], { ...ALLDAY, end: SUN }, { [SAT]: 0, [SUN]: 1 }); a.tap(SAT, HEX); a.save('saber', { end: '' })
    const b = new Road([HEX, OUTLAW, TALLY], {}, { [SAT]: 0 }); b.tap(SAT, HEX); b.tap(SUN, 'the day'); b.save('saber', { start: SUN }, undefined, yes); b.save('saber', { start: SAT }); b.tap(SUN, 'the day')
    const c = new Road([HEX], {}, { [SAT]: 0.5 }); c.tap(SAT, HEX); c.save('saber', { start: FRI }, [OUTLAW])
    const d = new Road([HEX], {}, { [SAT]: 0.5 }); d.tap(SAT, HEX); d.save('saber', { type: 'Personal' }, [OUTLAW])
    expect([...a.bad, ...b.bad, ...c.bad, ...d.bad]).toEqual([]); expect([a, b, c, d].map(x => x.steps)).toEqual([1, 2, 1, 1])
    expect([HELD.spared - at.spared, HELD.replaced - at.replaced], 'the premise: both mixes were met').toEqual([4, 2])
  })
})

describe('the two roads that were left, by themselves (the plan, "Why two roads were left")', () => {
  it('the only one who earns, taken off by the save that makes it another kind that can earn; everybody replaced as it moves away', () => {
    const a = new Road([HEX, OUTLAW], {}, { [SAT]: 0 }); a.tap(SAT, HEX); a.save('saber', { type: 'Meeting' }, [OUTLAW])
    const b = new Road([OUTLAW, AVAIL], {}, { [SAT]: 0 }); b.tap(SAT, b.behind()); b.save('saber', { type: 'CSE' }, [OUTLAW])
    const c = new Road([HEX], {}, { [SAT]: 0.5 }); c.save('saber', { start: FRI }, [OUTLAW]); c.save('saber', { start: SAT }, [TALLY], yes)
    expect([...a.bad, ...b.bad, ...c.bad]).toEqual([]); expect([a, b, c].map(x => x.steps)).toEqual([1, 1, 2])
  })
  it('the same answer for a new day, beside one that earns again, and after "No OIL earned"', () => {
    const a = new Road([HEX, OUTLAW], {}, { [SAT]: 0.5 }); a.save('saber', { start: SUN }, undefined, yes); a.tap(SUN, HEX); a.save('saber', { start: SAT, end: SAT2 }, undefined, yes)
    const b = new Road([HEX, OUTLAW], { ...ALLDAY, end: SUN }, { [SAT]: 1, [SUN]: 1 }); b.tap(SAT, 'the day'); b.save('saber', { end: '' }); b.save('saber', { start: SAT2 }, undefined, yes)
    const c = new Road([HEX, OUTLAW], {}, { [SAT]: 0 }); c.tap(SAT, HEX); c.save('saber', { start: SUN }, undefined, no); c.save('saber', { start: SAT, end: SAT2 }, undefined, no)
    expect([...a.bad, ...b.bad, ...c.bad]).toEqual([]); expect([a, b, c].map(x => x.steps)).toEqual([2, 2, 2])
  })
  it('still marked info only as its cancel comes off, as it is put back, and as it is filed under Unavailable; one switched off, one on alone', () => {
    const bad: string[] = [], held = PHRASES.filter(w => w.includes('but info only')).map(w => PRINTED[w]!)
    for (const [on, off] of [[CX(true), CX(false)], [ACC('r'), ACC('g')], [ACC('r'), ACC('u')]] as const) for (const v of [0.5, 0]) {
      const a = new Road([HEX, OUTLAW], { type: 'Other', title: 'Base visit' }, { [SAT]: v }); a.tap(SAT, HEX)
      a.press('takes it off, marked info only', r => { on(r); INFO(true)(r) }); a.press('brings it back, still marked', off); a.press('takes the mark off', INFO(false)); bad.push(...a.bad)
    }
    expect(bad).toEqual([]); expect(PHRASES.filter(w => w.includes('but info only')).map((w, i) => PRINTED[w]! - held[i]!), 'each read by the one or the other, and by whoever filed it').toEqual([4, 4, 4])
  })
})

/* RANDOM ROADS, FROM FIXED SEEDS: `RUNS` roads a test of `STEPS` steps each, from each of these seeds on, chosen because the rule as it
   stood before the two roads were closed fails in each of them; 112 and 117, because it fails in them as it stood before D4769. To hunt further, raise them here and run this file alone */
const RUNS = 4, STEPS = 12, NAMED = [3, 31, 48, 112, 117], CROWD = [1016, 1030, 1057]
const rng = (seed: number) => (): number => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }
/** one road from this seed */
function wander(seed: number, crowd: boolean): Road {
  const r = rng(seed * 7919 + 13), pick = <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!, luck = (p: number): boolean => r() < p
  const answer = (): boolean | undefined => (luck(0.1) ? undefined : luck(0.6))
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
      if (luck(the().type === 'Personal' ? 0.8 : 0.2)) Object.assign(over, { type: pick(['Duty', 'Meeting', 'Personal', 'Other', 'CSE']) })
      if (luck(0.3)) for (const p of [pick([HEX, OUTLAW, RANGER, TALLY, ...(crowd ? [AVAIL, him, him] : [])]), ...(luck(0.3) ? [pick([HEX, OUTLAW])] : [])]) if (!people.delete(p)) people.add(p)
      /* whoever earns taken off, its kind changed with it more often than not: an ending with no new date to stand on */
      const e = road.earners(), behind = [...e].some(x => !people.has(x)), stay = [...people].filter(p => !(e.has(p) || (p === AVAIL && behind)))
      if (e.size && stay.length && luck(0.15)) {
        people.clear(); for (const p of stay) people.add(p)
        if (luck(0.7)) over.type = pick(['Duty', 'Meeting', 'Other', 'CSE'].filter(k => k !== the().type))
        if (luck(0.5)) { delete over.start; delete over.end }
      }
      if ((over.type ?? the().type) === 'CSE') people.delete(AVAIL)                                   // a course is for the people named in it
      if (!people.size) people.add(TALLY)
      if (luck(0.1)) over.remarks = `note ${i}`
      road.save(people.has(OUTLAW) && idsOf(the()).includes(OUTLAW) && luck(0.2) ? 'outlaw' : pick(ACTORS), over, [...people], answer, luck(0.3))
    } else if (act === 'row') {
      /* a mark that stands comes off more often than another goes on, or most roads would end cancelled */
      const { cx, info, acc } = the(), stands = [...(cx ? ['cx'] : []), ...(info ? ['info'] : []), ...(acc === 'r' ? ['acc'] : [])]
      const does = new Set([stands.length && luck(0.8) ? pick(stands) : pick(['cx', 'info', 'acc']), ...(luck(0.3) ? [pick(['cx', 'info', 'info'])] : [])])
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
  it('…and between them, with the finds above, every phrase was printed and every kind of news held', ({ skip }) => {
    if (HELD.answers < RUNS * 6) skip()                                                                // (one of the tests run by itself)
    expect(PHRASES.filter(w => !PRINTED[w]), JSON.stringify({ PRINTED, HELD, LEFT })).toEqual([])
  })
})
