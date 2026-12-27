/* THE HISTORY RULE — loaded into every test file of both suites (vite.config.ts setupFiles; the Leave War suite's own setup
   imports it), in the pattern of the marks guard and the entry checker beside it. Never part of the app.

   After EVERY command any test runs, and every Undo and Redo, what the change history kept is held against what the command
   did to people's days (D263, D2243, D3461). The history was mended four times for the presses somebody had thought of, and
   each time the next press nobody had thought of told it wrong. So the presses here are whatever any test makes, and a new
   feature's own tests hold its history without knowing it.

   It reads only the command's own before and after, what the re-filing bodies said (leavewar/state/moved.ts) and the lines
   the command kept. It walks no days: a man's record is one run, so what can go wrong goes wrong at an EDGE — a changed
   record's first and last day, and the day either side.

   The rules (the plan docs/superpowers/plans/2026-12-23-lw-round15-history-one-subject-plan.md §5):
   1 nothing false    a line "remarks: X → Y" is so: a record of his said X there, and what it became says Y; or, in a squadron the
                      record had no day in until this press, or where the press gave it to somebody else, that same record said X
                      where it was and says Y there now (D4432)
   2 nothing lost     his words on a day changed: a line says it, on that day, in the squadron that is his there
   3 once             never the same thing twice on one day in one squadron, about one input
   4 right place      a line is told to those it is about, and to nobody else: on each edge day of a squadron's copy, one of them is
                      that squadron's, and the copy is filed under one who is. Whom a line about an input is about is worked out
                      here from the records: the people in it before AND after the press; where nobody stays, on the days it reached
                      those it holds now, on the days it left those who had them; never one put in or taken out by it. Its row says
                      whether it is about the whole of the input or about one man. A man put in or taken out is told where rule 16 says too
                      (D4514). Where its giver may
                      not tell that squadron: a line about a record of a Leave War, in that war's squadron; any other, in one that is one
                      of its own men's today; never in the giver's, or the one on screen, as such (D2194); and never of a day still to
                      come of what is the giver's alone, which its own squadron is told of (D4512), an OIL answer aside (D2262)
   5 reversal         an Undo or a Redo is told on its step's own days, squadron by squadron, and on no other; a step that did
                      nothing but place waiting bids, or change them, and was told nowhere, has none (D4435, D4511). A waiting bid's
                      change of kind is told where somebody else made it, or an admin his own, and never where its member did
   6 readers          a line whose man still has that day in an input it names, the day being its squadron's of that input, is headed
                      with him, and its tap lands on that day; one about an input as a whole is headed as the input reads now; with
                      no day picked its tap lands on one of the line's own days; and an OLDER line about an input this press changed
                      still leads to it, unless it is a man's who no longer has it, or its squadron has no day of it now, or none in
                      the week on screen, or it is kept for another squadron's day and none of its own days in that week is its
                      squadron's of the input (D2243, D4432). A line about ONE man no longer in it (put in, taken out) leads to
                      HIS PART instead, worked out here from the records (`PARTS`): an input that holds him, made in the press that put
                      him in or took him out, of the kind and title the input then had, followed by its id. It lands on a day the line
                      is about, the day looked at first, on his own row; where no part of his stands on such a day, or two do, it is
                      no button if the input is listed under Unavailable, and leads to the shared row if it is not: to nowhere, though
                      that row stands on the day looked at (none looked at: on a day of the line), is found in the press that writes it
   7 cost             a line keeps runs of days, never a list of them, and no two of its runs touch
   8 nothing in silence   a record that takes over days another of his gave up in the same press says what it came from
   9 nobody unheard   a man's day changed: something is told on it, in the squadron that is his there; on a day his giver may not tell
                      it of, that squadron told of that very record on another day will do; and a posting, an award, a balance or a
                      grade changed: a line of his says it, somewhere
   10 files           the files he holds on a day changed: a line of that day says documents, or that the record came or went
   11 which half      a line about leave of his that was and is one half of a day says that half (D4419)
   12 not deleted     no line says a bid was deleted where what it became stands
   13 left behind     a squadron with no day of an input left is told of its days and of nothing else, under one who was in it, by his
                      name; no line there, its row, its heading and its Undo included, names what the input is now; and NO line of any
                      squadron, older or this press's own, kept as its own or standing in for another, is headed by the input or
                      leads to it from a day of it that is not that squadron's NOW (D4432, D2194). Its TAP, from the week on screen or a
                      day of it, lands on a day of the input that is that squadron's; a line kept for another squadron's day (a day it
                      reached is another's now), on one of its own days or nowhere. Asked of the people in it and the roster as they
                      are, here; nothing is remembered of what the roster was when a line was kept. A tap to his part (6): a day of
                      THAT part that is that squadron's
   14 which part      a line about leave names a part of the day that leave has, its hours where they were set (D4434); its row
                      keeps the part it says; its tap goes to the leave of that part; and a row about anything else keeps no part
   15 a bid gone      a waiting bid that went, and became nothing, is marked as gone, by its code (D1460, D1480)
   16 told in both    a man put into an input others are in, or taken out of it: a line about him says so, on each day, in the squadron that is
                      his there and in each the input stands in by those who stay; where one of those is his own squadron's that day, in the
                      input's own alone, that of the first named of them. Another squadron than his, that still has a day of it; and unless its
                      giver may not tell it (D4514, D4432)
   17 one to one      in a decision of the Leave War each approved leave put back is a bid of its own, with its own remark, till tick and
                      files, or what the same press changed them to and told; and a refused bid that stood stands after it, or became
                      something. After ANY command, Undo or Redo no half of a day holds two bids. A refused bid that goes some other way
                      is told of on its day, in the words of a bid's own line: replaced, deleted or removed (never by the new leave's,
                      whatever that says, nor by an OIL award's), or its own man cleared it; in an Undo or a Redo, it is one the
                      step itself brought or took. So no refusal is lost to another (D4510)

   Not here: how many times the writer looks at the list and at the days (state/history-cost.test.ts counts those). */
import { afterEach, beforeAll, beforeEach } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { unitOf } from '../storage/unitid'
import { storeLoaded } from './entry-checker'
import type { ELogRow, DayRun } from '../engine/editlog'
import type { Change, CommitEnvelope, LogicalCollection } from '../command/types'

/* WHICH RECORDS CARRY A MAN'S DAYS — every collection answers, so a new one does not compile until someone has: 'days', held
   against the rules below; 'own', its lines are written by a body of its own and are about something else (a posting, a figure,
   the schedule); 'none', it tells nothing */
const CARRIES: Record<LogicalCollection, 'days' | 'own' | 'none'> = {
  inputs: 'days', 'lw.cell': 'days',
  days: 'own', 'sched.book': 'own', 'sched.mutes': 'own', 'sched.week': 'none', 'sched.issuance': 'own', 'sched.retraction': 'own',
  plan: 'own', people: 'own', settings: 'none', 'insights.role': 'own', notices: 'none', weekstash: 'none',
  'lw.war': 'none', 'lw.ledger': 'own', 'lw.opening': 'none', 'lw.balance': 'own', 'lw.grade': 'own', 'lw.oilpolicy': 'none',
  'lw.postouts': 'own', 'lw.label': 'none', 'lw.current': 'none', 'lw.config': 'own',
  /* (another squadron's stored war, written as its man is archived or deleted: state/changelines.ts crossLines) */
  'lwx.profile': 'none', 'lwx.rec': 'own', 'lwx.ledger': 'own',
  'trk.marks': 'none', 'trk.dates': 'none', 'trk.roster': 'none', 'trk.layout': 'none', 'trk.syls': 'none', 'trk.plan': 'none',
  'trk.pace': 'none', 'trk.lulls': 'none', 'trk.eventinfo': 'none', 'trk.catalogue': 'none', 'trk.courses': 'none', 'trk.flex': 'none',
}

type Mods = {
  C: typeof import('../command'); E: typeof import('../engine/editlog'); I: typeof import('../engine/inputs')
  R: typeof import('../engine/roster'); P: typeof import('../engine/people'); L: typeof import('../engine/lineinput')
  M: typeof import('../leavewar/state/moved'); W: typeof import('../state/changelines'); J: typeof import('../ui/changesjump')
  V: typeof import('../ui/changesmodel'); U: typeof import('../engine/unitview'); T: typeof import('../undo/timeline')
  A: typeof import('../state/perms')
}
let X: Mods | null = null
let KEPT = new WeakMap<object, ELogRow[]>()
const FAILS: string[] = []
/* A TEST THAT MAKES UP AN UNDO'S LINE ITSELF, to see it kept out (state/history-reversal.test.ts), says so: rule 5 is not asked
   of the rest of that test, whose Undo lines are not the app's */
let MADE_UP = false
/* …and one that slips a line of its own into a real change (state/history-own-leave.test.ts) names its words: that line is not
   the app's, and is left out; every other line of the command is held as ever */
let NOT_THE_APPS: RegExp | null = null
export const madeUpOnPurpose = (words?: RegExp): void => { if (words) NOT_THE_APPS = words; else MADE_UP = true }

/* what was found since the test began, handed over: for the rule's own test, which spoils a history on purpose
   (testing/history-rule.test.ts) */
export const takeFinds = (): string[] => FAILS.splice(0)

const clock = (n: any) => { const two = (x: number) => String(x).padStart(2, '0'); return `${two(Math.floor(+n / 60) % 24)}:${two(+n % 60)}` }
/* one man's share of one record: its days, what it says, and what a reader would call a change of it */
type Hold = { ref: string; at: string; man: string; known: boolean; run: DayRun; says: any; kind: string; bid: any | null; looks: string }
const shift = (iso: string, n: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const on = (h: { run: DayRun }, d: string) => h.run[0] <= d && d <= h.run[1]

function holds(m: Mods, c: Change, side: 'before' | 'after'): Hold[] {
  const known = (p: string) => !!(m.P.PEOPLE as any)[p] && !m.I.placeholderOf({ people: [{ p }] })
  const words = (r: any) => m.W.WORDS.map(w => w.read(r)).concat(m.W.docSet(r).join('+')).join(' | ')
  if (c.collection === 'inputs') {
    const r: any = c.id === '__order' ? null : c[side], run = r && m.I.inputSpanIso(r)
    if (!run) return []
    const times = r.allday ? 'all day' : `${r.half || ''} ${r.s}-${r.e}`
    const looks = [r.type, times, m.I.titleOf(r.type, r.title), r.cx ? `CX ${r.cxr || ''}` : '', words(r)].join(' · ')
    return m.I.idsOf(r).map(String).map(man => ({ ref: m.M.inputRef(c.id), at: c.collection + c.id, man, known: known(man), run, says: r, kind: String(r.type), bid: null, looks }))
  }
  const list: any[] = Array.isArray(c[side]) ? (c[side] as any[]) : [], id = String(c.id)
  const date = id.slice(id.lastIndexOf(':') + 1), rest = id.slice(0, id.lastIndexOf(':')), man = rest.slice(rest.lastIndexOf(':') + 1)
  return list.filter(r => r && r.kind === 'request').map(r => {
    const kind = String(r.code || '').replace(/[*]/g, ''), says = { type: kind, remarks: r.remarks, till: r.till, docIds: r.docIds, bid: true }
    const looks = [r.code, r.state, words(says)].join(' · ')
    return { ref: m.M.bidRef(r.id), at: c.collection + c.id, man, known: known(man), run: [date, date] as const, says, kind, bid: r, looks }
  })
}

/* WHAT EACH PRESS MADE FOR A MAN IT PUT INTO AN INPUT OR TOOK OUT OF ONE, read off its records alone: "<input>|<man>", then the press's step
   and the inputs it made that hold him, of the kind and title the input had as he joined it or left it (rule 6). No line is read here */
const PARTS = new Map<string, Array<{ step: string; made: string[] }>>()
const looksLike = (m: Mods, r: any) => `${r.type}|${m.I.titleOf(r.type, r.title)}`
function noteParts(m: Mods, env: CommitEnvelope): void {
  const ins: any[] = env.changes.filter(c => c.collection === 'inputs' && c.id !== '__order')
  const men = (r: any): string[] => m.I.idsOf(r).map(String), made = ins.filter(c => !c.before && c.after)
  if (made.length) for (const c of ins) if (c.before && c.after) {
    const b = men(c.before), a = men(c.after)
    for (const [r, went] of [[c.before, b.filter(p => !a.includes(p))], [c.after, a.filter(p => !b.includes(p))]] as Array<[any, string[]]>) for (const p of went) {
      const his = made.filter(x => men(x.after).includes(p) && looksLike(m, x.after) === looksLike(m, r)).map(x => String(x.id)), k = `${c.id}|${p}`
      if (his.length) PARTS.set(k, [...(PARTS.get(k) ?? []), { step: m.E.elogStepId(env.seq), made: his }])
    }
  }
}
/* his part of an input as it stands now, through every press since. `told`: the history on screen still holds each press's two lines, the
   one that he went and the one of what was made. The app has nothing else to follow, so a part not told may go unfound */
type Part = { rec: any; told: boolean }
function partsOfHis(m: Mods, iid: string, man: string, told = true, seen = new Set<string>()): Part[] {
  if (seen.has(iid)) return []
  seen.add(iid)
  const rec: any = m.I.inpById(iid)
  if (rec && m.I.holds(rec, man)) return [{ rec, told }]
  const lines = (step: string, id: string, one: boolean) => m.E.ELOG.rows.some(r => r.step === step && r.sub === man && !!(r as any).one === one && m.L.lineNames(r, id) && (one || (r.sect === 'abs' && !r.fld && !r.from && !r.to)))
  const out = (PARTS.get(`${iid}|${man}`) ?? []).flatMap(({ step, made }) => made.flatMap(id => partsOfHis(m, id, man, told && lines(step, iid, true) && lines(step, id, false), seen)))
  return out.filter((p, i) => out.findIndex(q => q.rec === p.rec) === i)
}

function checkCommand(m: Mods, env: CommitEnvelope, rows: ELogRow[]): string[] {
  const bad: string[] = []
  const carried = env.changes.filter(c => CARRIES[c.collection] === 'days')
  const B = carried.flatMap(c => holds(m, c, 'before')), A = carried.flatMap(c => holds(m, c, 'after'))
  const mine = rows.filter(r => !r.rv && !NOT_THE_APPS?.test(r.lbl)), at = (r: ELogRow, d: string) => m.E.rowTouches(r, d)
  const name = (p: string) => String((m.P.PEOPLE as any)[p]?.cs ?? p)
  /* the squadron that is his on a day; null, where the person who pressed may write nothing there, or he has none. His own
     change to a bid or an input of his alone, on a day still to come, may be told there all the same (D4512), and so may his going from
     one he shares (D4514) */
  const today = m.R.rosterToday(), own = new Set(carried.filter(c => JSON.stringify(c.before ?? null) !== JSON.stringify(c.after ?? null)).map(c => c.collection + c.id))
  const me = String(env.actor?.personId ?? ''), others = new Set([...B, ...A].filter(h => h.man !== me).map(h => h.at))
  const alone = [...B, ...A].filter(h => h.man === me && own.has(h.at) && !others.has(h.at))
  const going = B.filter(h => !h.bid && h.man === me && A.some(a => a.at === h.at) && !A.some(a => a.at === h.at && a.man === me))
  const his = [...alone, ...going]
  const home = (man: string, d: string) => { const u = m.R.homeUnitOf(man, d); return u && (HOOKS.elogUnitOk(u) || (d > today && his.some(h => h.man === man && on(h, d)))) ? u : null }
  const there = (r: ELogRow, man: string, d: string) => { const u = home(man, d); return at(r, d) && (!u || r.u === u) }
  const names = (r: ELogRow, man: string) => r.sub === man || m.L.lineIds(r).some(i => [...B, ...A].some(h => h.man === man && h.ref === m.M.inputRef(i)))
  const refs = new Set(A.map(h => h.ref))
  const became = (h: Hold) => new Set([h.ref, ...m.M.becameIn(env, h.ref, r => refs.has(r))])
  const NEXT = new Map(B.map(h => [h, became(h)]))
  /* (looked up, never searched for, a line at a time: 300 leaves in one save) */
  const group = <T,>(xs: readonly T[], key: (x: T) => string) => { const by = new Map<string, T[]>(); for (const x of xs) { const k = key(x), l = by.get(k); if (l) l.push(x); else by.set(k, [x]) } return (k: string) => by.get(k) ?? [] }
  const ofRef = group([...B, ...A], h => h.ref), ofMan = group([...B, ...A], h => h.man), linesOf = group(mine, r => String(r.sub ?? ''))
  const recordsOf = (r: ELogRow) => m.L.lineIds(r).flatMap(i => ofRef(m.M.inputRef(i)))
  /* HAS A SQUADRON, NOW, THE DAY ASKED OF AN INPUT (no day asked, or one the input is not on: any day of it)? Rules 6 and 13. Worked out
     here from the people in it and the roster as they are, nothing remembered: the reader's own rule (engine/lineinput.ts) a second time, so a
     slip in the reader is caught here, a wrong rule only by the tests */
  const namedIn = (x: any): string[] => m.I.idsOf(x).map(String).filter((p: string) => !m.I.placeholderOf({ people: [{ p }] }))
  const sqnHas = (u: string, x: any, day?: string): boolean => {
    const sp = m.I.inputSpanIso(x), men = namedIn(x)
    if (!sp) return false
    if (!men.length) return m.I.inputUnitOf(x) === u
    if (day && sp[0] <= day && day <= sp[1]) return men.some(p => m.R.homeUnitOf(p, day) === u)
    return men.some(p => [sp[0], ...m.R.homeChangesOf(p, sp[0], sp[1])].some(d => m.R.homeUnitOf(p, d) === u))
  }
  const leftIt = (r: ELogRow, x: any, day?: string) => !!r.u && !sqnHas(r.u, x, day)
  /* WHERE A TAP LANDS (rules 6 and 13). The tap itself is asked: jumpOf for a line of the squadron in view; for another squadron's, whose
     programme rows are not on screen, lineGoes, which gives the tap its day. That day is held against two answers worked out here, from the
     people and the roster: is it the squadron's of the input now (`hasDay`), and is the line kept for another squadron's day
     (`keptForOther`)? */
  const week = [0, 1, 2, 3, 4, 5, 6].map(i => m.E.dateOfDi(i) ?? '')         // (the week on screen: the jump answers for no other)
  const tapDay = (q: ELogRow, pick: string | null): string | null => {
    if (q.u !== m.U.UNIT) return m.L.lineGoes(q, week, pick)?.day ?? null
    const j = m.J.jumpOf({ rows: [q], iid: q.iid } as any, week, pick)
    return j ? week[j.di] ?? null : null
  }
  const hasDay = (u: string, x: any, d: string): boolean => { const sp = m.I.inputSpanIso(x); return !!sp && sp[0] <= d && d <= sp[1] && sqnHas(u, x, d) }
  const covers = (x: any, d: string): boolean => { const sp = m.I.inputSpanIso(x); return !!sp && sp[0] <= d && d <= sp[1] }
  const theirDay = (u: string, x: any, d: string): boolean => { const men = namedIn(x); return men.length ? men.some(p => m.R.homeUnitOf(p, d) === u) : m.I.inputUnitOf(x) === u }
  const keptForOther = (q: ELogRow, x: any): boolean => !!q.u && m.E.lineRuns(q).now.some(([f, t]) => [f, t, ...namedIn(x).flatMap(p => m.R.homeChangesOf(p, f, t))].some(d => !theirDay(q.u!, x, d)))
  const say = (rule: number, text: string) => bad.push(`rule ${rule}: ${text}`)
  /* A LINE ABOUT ONE MAN WHO IS IN NONE OF THE INPUTS IT NAMES ANY MORE, in the squadron in view: its tap is held against his part. True, it
     was judged here; false, no part of his is owed and it led to the shared row, or that row stands on no day asked of: judged by that input,
     as any line is */
  const goneFrom = (q: ELogRow): boolean => !!(q as any).one && !!q.sub && !!q.iid && q.u === m.U.UNIT && !m.L.lineIds(q).some(i => { const x = m.I.inpById(i); return !!x && m.I.holds(x, q.sub) })
  const partTap = (q: ELogRow, pick: string | null): boolean => {
    const man = String(q.sub), parts = m.L.lineIds(q).flatMap(i => partsOfHis(m, i, man)), from = pick ?? 'the week'
    const about = week.filter(d => d && m.E.rowTouches(q, d))
    const stand = (d: string) => parts.filter(p => p.told && hasDay(q.u!, p.rec, d) && m.I.sansShownOn(p.rec, d))
    const owed = [...(pick && about.includes(pick) ? [pick] : []), ...about].find(d => stand(d).length === 1)
    const shared = m.L.lineIds(q).map(i => m.I.inpById(i) as any).filter(x => x && !m.I.listedUnavail(x))
    const j = m.J.jumpOf({ rows: [q], iid: q.iid } as any, week, pick)
    if (!j) {
      const row = shared.find(x => (pick ? [pick] : about).some(d => hasDay(q.u!, x, d)))
      if (owed) say(6, `${show(q)} is no button from ${from}, though his own part of it, ${stand(owed)[0]!.rec.iid}, stands on ${owed}`)
      else if (row) say(6, `${show(q)} is no button from ${from}, though ${row.iid}, one row for everyone, stands there`)
      return !!owed || !!row || !shared.length
    }
    const to = week[j.di] ?? '', id = /^iu:([^~]+)/.exec(j.keys[j.keys.length - 1] ?? '')?.[1] ?? '', part = parts.find(p => String(p.rec.iid) === id)?.rec
    if (!part) {
      if (!owed && shared.some(x => String(x.iid) === id)) return false
      say(6, `${show(q)} lands, from ${from}, on ${id || j.keys.join()}, which is no part of his that the press which put him in or took him out made`)
    }
    else if (!m.E.rowTouches(q, to)) say(6, `${show(q)} lands, from ${from}, on ${to}, a day the line is not about`)
    else if (!covers(part, to)) say(6, `${show(q)} lands, from ${from}, on ${to}, a day his part is not on`)
    else if (!hasDay(q.u!, part, to)) say(13, `${show(q)} lands, from ${from}, on ${to}, which is not ${q.u}'s day of his part`)
    else if (stand(to).length > 1) say(6, `${show(q)} lands, from ${from}, on one of two parts of his on ${to}, and nothing says which`)
    else if (owed && to !== owed && stand(to).length) say(6, `${show(q)} lands, from ${from}, on ${to}, though his part stands on ${owed}, which comes first`)
    else if (ids(part).length > 1 && !j.keys.includes(`iu:${id}~${man}`)) say(6, `${show(q)} lands, from ${from}, on another's row of ${id}`)
    return true
  }
  const show = (r: ELogRow) => `"${r.lbl}: ${r.from} → ${r.to}" (${r.u}, ${name(String(r.sub ?? ''))}, ${JSON.stringify(m.E.lineRuns(r))})`

  const word = (r: ELogRow) => (r.sect === 'abs' ? m.W.WORDS.find(w => r.lbl.endsWith(` · ${w.name}`)) : undefined)
  const said = mine.filter(word)
  /* 1 */
  for (const r of said) {
    if (!r.sub) continue                                          // (an input naming nobody, kept from an older build: nobody's days)
    const w = word(r)!
    for (const d of new Set(m.E.lineRuns(r).now.flat())) {
      const was = B.filter(h => on(h, d) && w.read(h.says) === r.from)
      const arrived = () => B.some(h => h.man === r.sub && w.read(h.says) === r.from && [h.run[0], ...m.R.homeChangesOf(h.man, h.run[0], h.run[1])].every(x => m.R.homeUnitOf(h.man, x) !== r.u)
        && A.some(a => a.ref === h.ref && a.man === h.man && on(a, d) && w.read(a.says) === r.to))
      const handed = () => B.some(h => w.read(h.says) === r.from && !A.some(a => a.ref === h.ref && B.some(b => b.ref === a.ref && b.man === a.man))
        && A.some(a => a.ref === h.ref && a.man === r.sub && on(a, d) && w.read(a.says) === r.to))
      /* (under one who had no part of it before: only on a day he has it now. Handed over and moved, it was told on the old man's day) */
      if (!was.some(h => A.some(a => NEXT.get(h)!.has(a.ref) && (h.man === r.sub || (a.man === r.sub && on(a, d))) && w.read(a.says) === r.to)) && !arrived() && !handed()) say(1, `${show(r)} is not so on ${d}`)
    }
  }
  /* 3 */
  said.forEach((r, i) => said.slice(i + 1).forEach(q => {
    const apart = (x: ELogRow) => x.lbl.replace(/ \d.*? · /, ' · ')
    if (r.u === q.u && r.sub === q.sub && r.from === q.from && r.to === q.to && apart(r) === apart(q)
      && (!r.iid || m.L.lineIds(r).some(id => m.L.lineNames(q, id))) && m.E.lineRuns(r).now.some(x => m.E.lineRuns(q).now.some(y => x[0] <= y[1] && y[0] <= x[1]))) say(3, `${show(r)} twice: ${show(q)}`)
  }))
  /* 4 */
  const ids = (x: any): string[] => (x ? m.I.idsOf(x).map(String) : []), isCrowd = (p: string) => !!m.I.placeholderOf({ people: [{ p }] })
  const recOf = (id: string, side: 'before' | 'after'): any => { const c = carried.find(x => x.collection === 'inputs' && String(x.id) === id); return c ? c[side] ?? null : null }
  const war = (env.scope as any)?.module === 'lw'
  /* whose an input is on a day, by those who stay in it: its named people's squadrons there; ALL AVAIL alone, the input's own */
  const staysIn = (x: any, stay: string[], d: string): string[] => {
    const men = stay.filter(p => !isCrowd(p)), us = men.length ? men.map(p => m.R.homeUnitOf(p, d)) : stay.length ? [m.I.inputUnitOf({ ...x, people: m.I.peopleOf(x).filter((e: any) => stay.includes(String(e.p))) })] : []
    return us.filter((u): u is string => !!u)
  }
  /* …and the squadrons beside his own that hear of a man put in or taken out of `x` on a day (`now`, the input after the press) */
  const alsoHear = (x: any, now: any, stay: string[], man: string, d: string): string[] => {
    const its = staysIn(x, stay, d), mans = m.R.homeUnitOf(man, d), lead = ids(x).find(p => stay.includes(p) && !isCrowd(p))
    return (mans && its.includes(mans) ? (lead ? [m.R.homeUnitOf(lead, d)] : its) : its).filter((u): u is string => !!u && u !== mans && m.I.inputTouches(now, u))
  }
  /* (a record of another squadron's stored war names its squadron outright: state/changelines.ts crossLines) */
  const otherWars = new Set(env.changes.filter(c => c.collection.startsWith('lwx.')).map(c => unitOf(String(c.id))))
  for (const r of mine) if (r.sect === 'abs' && r.sub && (m.P.PEOPLE as any)[r.sub]) {
    const its = recordsOf(r)
    if (its.length && !its.some(h => h.man === r.sub)) say(4, `${show(r)} is under a man who is not in its input`)
    if (r.iid && !its.length) say(4, `${show(r)} is about an input, ${r.iid}, which the command did not change`)
    /* the record it tells of, and the one that became it (an input re-filed under a new id) */
    const a = r.iid ? recOf(r.iid, 'after') : null, prev = r.iid && !recOf(r.iid, 'before') ? B.find(h => !h.bid && h.man === r.sub && NEXT.get(h)!.has(m.M.inputRef(r.iid!))) : undefined
    const b = r.iid ? recOf(r.iid, 'before') ?? prev?.says ?? null : null, now = a || b
    const stay = ids(b).filter(p => ids(a).includes(p))
    /* (in a squadron it has left: as it was there, of the people who stay in it, or of all it had where nobody does) */
    const theirs = a && b && r.u && !m.I.inputTouches(a, r.u) && m.I.inputTouches(b, r.u) ? (stay.length ? stay : ids(b)) : ids(now)
    const whole = !!now && (theirs.length !== 1 || isCrowd(theirs[0]!))
    const some = !!(r as any).one || r.fld === 'whose'
    if (now && r.all && (some || !whole)) say(4, `${show(r)} says it is about the whole of an input, and is about ${some ? 'the men put in or taken out' : 'one man'}`)
    if (now && !r.all && !some && !war && whole) say(4, `${show(r)} is about an input of several and does not say so`)
    const about = r.fld === 'whose' && !(r as any).one && now ? { now: ids(a), was: ids(b) } : ((p: string[]) => (stay.length || !a || !b ? { now: p, was: p } : { now: p, was: ids(b) }))(!now || !r.all ? [r.sub] : stay.length ? stay : ids(now))
    /* whose squadrons they are on a day: ALL AVAIL stands for the input's own (before, on the days it left) */
    const homesOn = (side: 'now' | 'was', d: string) => about[side].map(p => (isCrowd(p) ? m.I.inputUnitOf(side === 'now' ? a || b : b || a) : (m.P.PEOPLE as any)[p] ? m.R.homeUnitOf(p, d) : null))
    const may = (u: string, d: string) => HOOKS.elogUnitOk(u) || (d > today && !/ · OIL$/.test(r.lbl) && his.some(h => on(h, d) && m.R.homeUnitOf(h.man, d) === u))
    const joined = (r as any).one && now ? (ids(b).includes(r.sub) && !ids(a).includes(r.sub) ? b : a) : null
    const runs = m.E.lineRuns(r), told = [...new Set([...runs.now, ...runs.was].flat())], left = new Set(runs.was.flat())
    /* where it stands in, on days its giver may not tell their own squadron */
    const standsIn = !r.iid && env.stamp?.lw ? r.u === env.stamp.lw : [...about.now, ...about.was].some(p => (isCrowd(p) ? r.u === HOOKS.elogOwnUnit() || r.u === m.U.UNIT : m.R.homeUnitOf(p, today) === r.u))
    for (const d of told) {
      /* (a copy told only of the days left shows itself on those: either side may answer for a day it is on) */
      const hs = [...(runs.now.some(x => x[0] <= d && d <= x[1]) ? homesOn('now', d) : []), ...(left.has(d) || !runs.was.length ? homesOn('was', d) : [])]
      if (hs.some(u => !u || u === r.u) || (!r.iid && otherWars.has(r.u!))) continue
      if (joined && alsoHear(joined, a, stay, r.sub!, d).includes(r.u!)) continue
      if (hs.some(u => !may(u!, d)) && standsIn) continue
      say(4, `${show(r)} is told in a squadron that has nobody of it on ${d}: ${hs.join(', ')}`)
    }
    const there = (p: string) => told.some(d => { const u = m.R.homeUnitOf(p, d); return !u || u === r.u })
    const men = [...new Set(r.fld === 'whose' ? [...about.now, ...about.was] : about.now)].filter(p => !isCrowd(p) && (m.P.PEOPLE as any)[p])
    /* (a hand-over is under the one who has it now, ALL AVAIL too) */
    if (told.length && (isCrowd(r.sub) ? r.fld !== 'whose' : !there(r.sub)) && ![...runs.now, ...runs.was].some(x => x[0] !== x[1]) && men.some(there)) say(4, `${show(r)} is filed under one who is never that squadron's on its days`)
  }
  /* 16 */
  if (env.actor?.personId != null) for (const c of carried) if (c.collection === 'inputs' && c.before && c.after) {
    const b: any = c.before, a: any = c.after, was = ids(b), now = ids(a), stay = was.filter(p => now.includes(p))
    if (was.length === 1 && now.length === 1) continue
    for (const p of [...was, ...now].filter(q => !stay.includes(q) && !isCrowd(q) && (m.P.PEOPLE as any)[q])) {
      const left = was.includes(p), x = left ? b : a, sp = m.I.inputSpanIso(x)
      if (!sp) continue
      const turns = [p, ...stay.filter(q => !isCrowd(q))].flatMap(q => m.R.homeChangesOf(q, sp[0], sp[1]))
      for (const d of new Set([sp[0], sp[1], ...turns, ...turns.map(t => shift(t, -1)).filter(t => t >= sp[0])])) {
        const mans = m.R.homeUnitOf(p, d)
        for (const u of new Set([mans, ...alsoHear(x, a, stay, p, d)])) {
          if (!u || !(HOOKS.elogUnitOk(u) || (p === me && left && (u === mans ? d > today : d >= today)))) continue
          if (!mine.some(r => (r as any).one && r.sub === p && r.iid === String(c.id) && r.u === u && at(r, d))) say(16, `${name(p)} was ${left ? 'taken out of' : 'put into'} ${String(c.id)}, and ${u} is not told so on ${d}`)
        }
      }
    }
  }
  /* 5 — …a waiting bid's change of kind */
  if (env.actor?.personId != null && (env.scope as any)?.module === 'lw') for (const h of B) if (h.known && h.bid?.state === 'pending') {
    const next = A.filter(a => a.bid?.state === 'pending' && NEXT.get(h)!.has(a.ref) && String(a.bid.code) !== String(h.bid.code))
    if (!next.length) continue
    const line = mine.some(r => r.fld === 'kind' && !r.iid && r.sub === h.man && next.some(a => at(r, a.run[0]))), hisOwn = String(env.actor.personId) === h.man && !m.A.actorIsAdmin(env.actor)
    if (line === hisOwn) say(5, `${name(h.man)}'s waiting ${h.bid.code} of ${h.run[0]} became ${next[0]!.bid.code}, ${hisOwn ? 'by himself, and it is told' : 'by another, or an admin, and no line says so'}`)
  }
  /* 12 (a leave with a day deleted out of it goes on as its other days, and is not asked) */
  for (const r of mine) if (r.fld === 'deleted' && !r.iid) for (const h of B) {
    if (h.bid && h.man === r.sub && h.run[0] === r.date && String(h.bid.code) === r.itype && [...NEXT.get(h)!].some(n => n !== h.ref)) say(12, `${show(r)} was not deleted: it is ${[...NEXT.get(h)!].join(', ')} now`)
  }
  /* 11 */
  for (const r of mine) if (r.sect === 'abs' && r.iid) {
    const cut = (h: Hold) => (m.I.isLeave(h.kind) && !h.says.allday ? { am: ' (AM)', pm: ' (PM)' }[String(h.says.half)] : undefined)
    const its = recordsOf(r).filter(h => h.man === r.sub || r.fld === 'whose'), half = its[0] && cut(its[0])
    if (half && its.every(h => cut(h) === half) && ![r.lbl, r.from, r.to].some(t => String(t ?? '').includes(half))) say(11, `${show(r)} is about${half} and does not say so`)
  }
  /* 7 */
  for (const r of mine) {
    if (r.days || r.wdays) say(7, `${show(r)} keeps a list of days`)
    for (const rs of [r.runs, r.wruns]) if (rs && m.E.joinRuns(rs).length !== rs.length) say(7, `${show(r)} has runs that touch`)
  }
  /* the days worth asking about, a man at a time */
  const men = new Map<string, Set<string>>()
  for (const h of [...B, ...A]) if (h.known) { const s = men.get(h.man) ?? new Set(); for (const d of [h.run[0], h.run[1], shift(h.run[0], -1), shift(h.run[1], 1)]) s.add(d); men.set(h.man, s) }
  for (const [man, days] of men) for (const d of days) {
    const b = B.filter(h => h.man === man && on(h, d)), a = A.filter(h => h.man === man && on(h, d))
    if (!b.length && !a.length) continue
    /* (on a day he may not be told there, that squadron was told of the very record on another day: one past in a squadron its giver has
       no rights in is told nowhere, D2194. Never where it was told nothing of it) */
    const heard = () => { const u = m.R.homeUnitOf(man, d); return !!u && !home(man, d) && [...b, ...a].some(h => mine.some(r => r.u === u && m.L.lineIds(r).some(i => m.M.inputRef(i) === h.ref))) }
    /* 2 — of every record he had that day and what it became, the line by its own two words (not where its giver may not tell that
       squadron, and the one that would stand in has no day of it left: it hears of the days alone, D4432) */
    const nobodyTo = (x: Hold, y: Hold) => { const u = m.R.homeUnitOf(man, today); return !home(man, d) && !x.bid && !y.bid && !!u && m.I.inputTouches(x.says, u) && !m.I.inputTouches(y.says, u) }
    for (const x of b) for (const y of a) if (NEXT.get(x)!.has(y.ref) && meet(x, y)) for (const w of m.W.WORDS) {
      const from = w.read(x.says), to = w.read(y.says)
      if (w.turned(x.says, y.says) && !nobodyTo(x, y) && !heard() && !said.some(r => word(r) === w && names(r, man) && r.from === from && r.to === to && there(r, man, d))) say(2, `${name(man)}'s ${w.name} of ${d} went "${from}" → "${to}", and no line says it there`)
    }
    /* 9 */
    const looks = (hs: Hold[]) => hs.map(h => h.looks).sort().join(' + ')
    /* (a bid placed is no line, alone or beside what stands) */
    const placed = (h: Hold) => h.bid && h.bid.state === 'pending' && !B.some(x => NEXT.get(x)!.has(h.ref))
    /* (nor is a refused bid he clears himself, with a paper or without; a waiting one that goes is rule 15's) */
    const ownBid = String(env.actor?.personId ?? '') === man && b.every(h => h.bid) && a.every(h => h.bid) && (!a.length || files(b) === files(a))
    /* (nobody signed in: a test working the war by itself. Whose decision it was is what a line says, and there is no who) */
    const nobody = env.actor?.personId == null
    if (looks(b) !== looks(a.filter(h => !placed(h))) && !ownBid && !nobody && !mine.some(r => there(r, man, d)) && !heard()) say(9, `${name(man)}'s ${d} went "${looks(b)}" → "${looks(a)}", and nothing is told on it${home(man, d) ? ` in ${home(man, d)}` : ''}: the command kept ${rows.map(r => `"${r.lbl}" (${r.u})`).join(', ') || 'no line'}, pressed by ${env.actor?.role} ${env.actor?.personId ?? 'nobody'}`)
    /* 10 */
    const stands = a.filter(h => !placed(h))
    if (b.length && stands.length && files(b) !== files(stands) && !mine.some(r => there(r, man, d) && / · documents$| · dates$|added|deleted|taken|removed|replaced|moved/.test(r.lbl))) say(10, `${name(man)}'s files of ${d} went "${files(b)}" → "${files(stands)}", and no line of the day accounts for it`)
  }
  /* 9 — …and a record of the war that is no day of his: his posting, an award, a balance, his grade (a man made, archived, restored or
     deleted in the same command is said by that) */
  const entries = (x: any): any[] => (Array.isArray(x) ? x : x ? [x] : []), field = (r: ELogRow) => String(r.fld ?? '')
  if (env.actor?.personId != null && !/^person\./.test(env.type)) for (const c of env.changes) {
    const told9 = (man: string, what: string, mark: (r: ELogRow) => boolean) => { if (!linesOf(man).some(mark)) say(9, `${name(man)}'s ${what} changed, and nothing is told of it`) }
    const id = String(c.id), b: any = c.before ?? {}, a: any = c.after ?? {}
    if (c.collection === 'lw.grade' && c.after) told9(id, 'grade', r => field(r) === 'grade')
    if (c.collection === 'lw.balance' && c.after) told9(id.slice(0, id.lastIndexOf(':')), 'balance', r => /^(balance|carried)$/.test(field(r)))
    if (c.collection === 'lw.postouts' && id !== 'all' && !env.changes.some(x => x.collection === 'people' && !x.before && String(x.id) === id)
      && ['from', 'to', ...(a.to ? ['poOutcome'] : [])].some(k => String(b[k] ?? '') !== String(a[k] ?? ''))) told9(id, 'posting', r => field(r) === 'posting')
    if (c.collection === 'lw.ledger') {
      const [was, now] = [entries(c.before), entries(c.after)]
      for (const e of [...was, ...now]) if (JSON.stringify(was.find(x => x.id === e.id)) !== JSON.stringify(now.find(x => x.id === e.id))) told9(String(e.personId ?? ''), 'award', r => !r.iid && !r.fld && /^Leave War · /.test(r.lbl))
    }
  }
  /* do two records of one day hold a part of it in common? A morning and an afternoon do not */
  function meet(x: Hold, y: Hold): boolean {
    const half = (h: Hold) => (h.bid ? (String(h.bid.code).startsWith('*') ? 'am' : String(h.bid.code).endsWith('*') ? 'pm' : '') : h.says.allday ? '' : String(h.says.half ?? ''))
    const [p, q] = [half(x), half(y)]
    return !p || !q || p === q
  }
  function files(hs: Hold[]): string { return [...new Set(hs.flatMap(h => m.W.docSet(h.says)))].sort().join('+') }
  /* 8 — an old part nobody carried on, and a new one nobody explained, on one day of his (two halves of a day, each re-filed
     to a bid of its own, are both explained) */
  for (const a of A) for (const b of B) {
    if (!a.known || a.man !== b.man || a.ref === b.ref || NEXT.get(b)!.has(a.ref)) continue
    /* (two records that were there before and are there after changed their own days: each one's line says so) */
    if (B.some(h => h.ref === a.ref) && refs.has(b.ref)) continue
    const days = [b.run[0], b.run[1], a.run[0], a.run[1]].filter(d => on(b, d) && on(a, d)
      && !B.some(h => h.man === a.man && NEXT.get(h)!.has(a.ref) && on(h, d)) && !A.some(h => h.man === b.man && NEXT.get(b)!.has(h.ref) && on(h, d)))
    if (!days.length) continue
    /* (leave a Move brought there: only where it is the very entry asked about, never because something else of his landed beside it) */
    if (m.M.movedIn(env).some(x => x.personId === a.man && days.includes(x.to) && B.some(h => h.man === a.man && h.ref === m.M.inputRef(x.iid) && NEXT.get(h)!.has(a.ref)))) continue
    /* (a waiting bid brought by a Move onto the day an approved leave left in that same Move: the bid keeps its id, so nothing became it. Said by
       two lines, the bid's own on the day it landed and the leave's on the day it left: with either missing it is asked as any other) */
    const moved = (its: (r: ELogRow) => boolean) => mine.some(r => r.fld === 'moved' && there(r, a.man, days[0]!) && r.sub === a.man && its(r))
    if (a.bid && !b.bid && B.some(h => h.ref === a.ref) && moved(r => !r.iid && r.itype === a.bid.code && r.date === a.run[0])
      && moved(r => m.L.lineIds(r).some(i => m.M.inputRef(i) === b.ref || NEXT.get(b)!.has(m.M.inputRef(i))))) continue
    /* a clean start, nothing going on: a refused bid new leave or a new bid replaces (D4098), a bid an input is filed over
       (D3044), an absence of another kind filed over his leave */
    /* (the very same absence under another id, its words, days and hours as they were: a test world put back between two
       tests, its unnamed inputs numbered afresh. Nothing could be told of it) */
    if (!b.bid && !a.bid && a.looks === b.looks && a.run[0] === b.run[0] && a.run[1] === b.run[1]) continue
    /* (one input deleted and another added in one save: both said, each by its own line) */
    const line = (h: Hold, what: string) => mine.some(r => r.lbl.includes(` ${what} · `) && m.L.lineIds(r).some(i => m.M.inputRef(i) === h.ref))
    if (!refs.has(b.ref) && !B.some(h => h.ref === a.ref) && line(b, 'deleted') && line(a, 'added')) continue
    if (b.bid ? b.bid.state === 'refused' || (!a.bid && (env.scope as any)?.module !== 'lw') : !a.bid && a.kind !== b.kind) continue
    say(8, `${name(a.man)}'s ${days[0]} passed from ${b.ref} (${b.looks}) to ${a.ref} (${a.looks}), and nobody said so`)
  }
  /* 13 — what a squadron with no day of it left is told (D4432, D2243): that it went, by the name it had there; never what it is now,
     not in the words, nor in what the row keeps, nor in the item it stands under */
  const labels = (x: any): string[] => [String(x.type), m.I.titleOf(x.type, x.title), ...(x.allday || x.half ? [] : [`${clock(x.s)}–${clock(x.e)}`])].filter(Boolean)
  for (const c of carried) if (c.collection === 'inputs' && c.before && c.after) {
    const b: any = c.before, a: any = c.after, fresh = labels(a).filter(t => !labels(b).includes(t) && !labels(b).some(z => z.includes(t)))
    /* (a day of it sent back to a bid is a day of it still) */
    const bidIn = (u: string) => B.filter(h => h.ref === m.M.inputRef(c.id)).some(h => A.some(x => x.bid && NEXT.get(h)!.has(x.ref) && m.R.homeUnitOf(x.man, x.run[0]) === u))
    for (const r of mine) if (r.iid === String(c.id) && r.u && m.I.inputTouches(b, r.u) && !m.I.inputTouches(a, r.u) && !bidIn(r.u)) {
      if (!(r as any).one && r.fld !== 'whose' && r.fld !== 'moved' && !/ · dates$/.test(r.lbl)) say(13, `${show(r)} is told in a squadron it has left, and is not about its days`)
      if (r.fld !== 'whose' && !(ids(b).includes(String(r.sub)) && ids(b).some(p => r.lbl.includes(name(p))))) say(13, `${show(r)} is told in a squadron it has left, and is not under, or does not name, one who was in it there`)
      const seen = [r.lbl, r.from, r.to, r.itype, r.iname, r.part, m.V.itemOf(r, m.E.lineRuns(r).now[0]?.[0]).title].join(' | '), leak = fresh.find(t => seen.includes(t))
      if (leak) say(13, `${show(r)} tells a squadron it has left what it is now: "${leak}" in ${seen}`)
    }
  }
  /* …and NO line about it, older or this command's own, in whichever squadron and however it came to be kept there, is headed by it or
     leads to it from a day that is not that squadron's of it now: every such line is asked (the newest alone was, and an older one
     kept as standing in went on following the input behind it), at its runs' edges and where one of its people changes squadron */
  for (const c of carried.filter(x => x.collection === 'inputs' && x.after).slice(0, 2)) {
    const x: any = c.after, about = TOLD.filter(r => !r.rv && !!r.u && r.sect === 'abs' && m.L.lineNames(r, String(c.id))).slice(-24)
    for (const q of about) {
      const now = m.E.lineRuns(q).now, gone = leftIt(q, x)
      const edges = now.flatMap(([f, t]) => [f, t, ...namedIn(x).flatMap(p => m.R.homeChangesOf(p, f, t))])
      /* …and where its tap lands, from the week on screen and from each of those days in it. (A day the input is not on is its programme
         row's, on a published day the request has since left: not asked) */
      if (m.L.lineIds(q).length === 1) for (const pick of [null, ...new Set(edges.filter(d => week.includes(d)))]) {
        if (goneFrom(q) && partTap(q, pick)) continue
        const to = tapDay(q, pick), sp = m.I.inputSpanIso(x), from = pick ?? 'the week'
        if (!to || !sp || to < sp[0] || to > sp[1]) continue
        if (!hasDay(q.u!, x, to)) { say(13, `the line ${show(q)} lands, from ${from}, on ${to}, which is not ${q.u}'s day of its input`); break }
        if (keptForOther(q, x) && !m.E.rowTouches(q, to)) { say(13, `the line ${show(q)} lands, from ${from}, on ${to}, a day that is none of its own, though it is kept for another squadron's day`); break }
      }
      const day = gone ? now[0]?.[0] : edges.find(d => leftIt(q, x, d))
      if (!gone && !day) continue
      if (m.L.lineItem(q, day).inp || m.L.lineInputOn(q, day)) { say(13, `the line ${show(q)} is headed by, or leads to, what its input is now, though ${q.u} has ${gone ? 'no day of it' : `not ${day} of it`}`); break }
    }
  }
  /* 14 — the part of the day (D4419, D4434): one of the leave's own, kept on the row as it is said, and the tap goes to the leave of that part */
  const PART = /\((AM|PM|\d\d:\d\d–\d\d:\d\d)\)/g
  const partOf = (h: Hold): string => (h.bid ? (String(h.bid.code).startsWith('*') ? 'AM' : String(h.bid.code).endsWith('*') ? 'PM' : '') : !m.I.isLeave(h.kind) || h.says.allday || (!h.says.half && (h.says.s == null || h.says.e == null)) ? '' : h.says.half ? String(h.says.half).toUpperCase() : `${clock(h.says.s)}–${clock(h.says.e)}`)
  const standing = new Set(A)
  for (const r of mine) if (r.sect === 'abs' && r.itype && r.part && !m.I.isLeave(String(r.itype).replace(/[*]/g, ''))) say(14, `${show(r)} keeps a part of the day (${r.part}), and is not about leave`)
  for (const r of mine) if (r.sect === 'abs' && r.sub && m.I.isLeave(String(r.itype ?? '').replace(/[*]/g, ''))) {
    const days = [...m.E.lineRuns(r).now, ...m.E.lineRuns(r).was].flat(), theirs = r.iid ? recordsOf(r).filter(h => h.man === r.sub || r.fld === 'whose') : []
    const its = theirs.length ? theirs : ofMan(r.sub).filter(h => days.some(d => on(h, d)))
    const said = [...new Set([...`${r.lbl} ${r.from} ${r.to}`.matchAll(PART)].map(x => x[1]!))], has = its.map(partOf)
    for (const p of said) if (its.length && !has.includes(p) && (/:/.test(p) || !has.includes(''))) say(14, `${show(r)} says (${p}), which no leave of it is: ${[...new Set(has)].join(', ')}`)
    if (its.length && has.every(p => /:/.test(p)) && !said.length) say(14, `${show(r)} is about leave of set hours, and gives none`)
    const lblPart = [...r.lbl.matchAll(PART)].map(x => x[1]!)
    if (r.iid && r.fld && r.fld !== 'kind' && lblPart.length === 1 && String(r.part ?? '').toUpperCase() !== lblPart[0]) say(14, `${show(r)} says (${lblPart[0]}), and its row keeps "${r.part ?? ''}"`)
    /* (a line that its leave was deleted leads nowhere, though another of the very same hours was filed in the same save) */
    const day = m.E.lineRuns(r).now[0]?.[0], there = day && !(r as any).one && r.fld !== 'deleted' && lblPart.length === 1 ? ofMan(r.sub).filter(h => standing.has(h) && !h.bid && on(h, day) && partOf(h) === lblPart[0]) : []
    if (r.iid && r.u && day && there.length && m.I.isLeave(there[0]!.kind) && m.R.homeUnitOf(r.sub, day) === r.u) { const go: any = m.L.lineInputOn(r, day); if (!go || !there.some(h => h.ref === m.M.inputRef(go.iid))) say(14, `${show(r)} is about the ${lblPart[0]} leave, and leads to ${go ? go.iid : 'nothing'}`) }
  }
  /* 15 — a waiting bid that went, and became nothing, is marked as gone, by its code: his own window strikes it by that alone (D1460, D1480) */
  if (env.actor?.personId != null) for (const h of B) if (h.bid && h.known && h.bid.state === 'pending' && NEXT.get(h)!.size === 1 && !refs.has(h.ref)
    && !linesOf(h.man).some(r => at(r, h.run[0]) && r.itype === h.bid.code && (r.fld === 'deleted' || r.fld === 'withdrawn'))) say(15, `${name(h.man)}'s ${h.bid.code} of ${h.run[0]} is gone, and no line is marked so`)
  /* 17 — asked of the saved records alone: the leave a day of his has no more, against the bids it did not have before; on each record's
     first and last day and the day either side of it, so of a day cut out of the middle of a leave too. (With nobody signed
     in it is a test working the war by itself: its world, put back between two tests outside any command, is met by the next one) */
  if (/^lw\.decide/.test(env.type) && env.actor?.personId != null) for (const man of new Set(B.filter(h => h.says.lw).map(h => h.man))) for (const d of new Set([...B, ...A].filter(h => h.man === man).flatMap(h => [...h.run, shift(h.run[0], -1), shift(h.run[1], 1)]))) {
    const fresh = A.filter(h => h.bid && h.man === man && on(h, d) && !B.some(b => b.ref === h.ref))
    const back = B.filter(h => !h.bid && h.man === man && on(h, d) && h.says.lw && m.I.isLeave(h.kind) && !A.some(a => !a.bid && a.man === man && on(a, d) && (a.ref === h.ref || NEXT.get(h)!.has(a.ref))))
    const same = (h: Hold, x: Hold) => m.W.docSet(h.says).slice(0, 20).every(f => m.W.docSet(x.says).includes(f)) && m.W.WORDS.filter(w => w.name !== 'documents')
      .every(w => w.read(h.says) === w.read(x.says) || said.some(r => word(r) === w && r.sub === man && r.from === w.read(h.says) && r.to === w.read(x.says)))
    for (const h of back) {
      const i = fresh.findIndex(x => same(h, x))
      if (i < 0) say(17, `${name(man)}'s ${h.looks} of ${d} was put back, and no bid of its own stands for it`)
      else fresh.splice(i, 1)
    }
  }
  bad.push(...twoOnAHalf(env))
  const ofItsGoing = (r: ELogRow) => r.sect === 'abs' && /: (refused bids? replaced|deleted$|bid removed$)/.test(r.lbl)
  for (const h of B) if (h.bid?.state === 'refused' && h.known && !refs.has(h.ref) && NEXT.get(h)!.size === 1) {
    if (/^lw\.decide/.test(env.type)) say(17, `${name(h.man)}'s refused ${h.bid.code} of ${h.run[0]} went in a decision, and became nothing`)
    else if (env.actor?.personId != null && String(env.actor.personId) !== h.man && !mine.some(r => ofItsGoing(r) && at(r, h.run[0]) && names(r, h.man))) say(17, `${name(h.man)}'s refused ${h.bid.code} of ${h.run[0]} went, and no line says so`)
  }
  /* 6 — of one man's line a command and one about the whole of an input, the squadron in view's own */
  const inView = (r: ELogRow) => r.iid && r.sub && r.u === m.U.UNIT && !(r as any).one && (m.P.PEOPLE as any)[r.sub] && m.E.ELOG.rows.includes(r)
  for (const one of [mine.find(r => !r.all && inView(r)), mine.find(r => r.all && inView(r))]) {
    const day = one && m.E.lineRuns(one).now[0]?.[0]
    const inp: any = one && day && m.L.lineIds(one).map(i => m.I.inpById(i) as any).find(x => { const sp = x && m.I.inputSpanIso(x); return sp && (one.all || m.I.holds(x, one.sub)) && !leftIt(one, x, day) && sp[0] <= day && day <= sp[1] && !String(x.date).startsWith('20') })
    if (!one || !day || !inp) continue
    /* (an input is kept with its day as "Jul 14"; a test that files a draft's own picture, dated 2026-07-14, has one no page draws) */
    const line = m.V.linesFor([day]).find(l => l.rows.includes(one))
    if (!line) say(6, `${show(one)} is not in the list of ${day}`)
    else {
      /* (an old filing of several records is headed by its count, its men listed under it: D663) */
      const heads = one.all ? ids(inp) : [String(one.sub)], title = m.V.itemOf(one, day).title
      if (!(one as any).grp && !heads.every(p => title.includes(name(p)))) say(6, `${show(one)} stands under "${title}"`)
      /* (…and it lands there: on the day picked; from the week, on one of the line's own days) */
      if (week.includes(day)) for (const pick of [day, null]) {
        const j = m.J.jumpOf(line, week, pick), to = j ? week[j.di] ?? '' : ''
        if (!j) say(6, `${show(one)} goes nowhere from ${pick ?? 'the week'}, though it stands there`)
        else if (pick ? to !== pick : !m.E.rowTouches(one, to)) say(6, `${show(one)} lands on ${to} from ${pick ?? 'the week'}, ${pick ? 'not on the day picked' : 'a day that is none of its own'}`)
      }
    }
  }
  /* …and the newest OLDER line about an input this command changed (two inputs a command are enough) */
  for (const c of carried.filter(x => x.collection === 'inputs' && x.before && x.after).slice(0, 2)) {
    const x: any = m.I.inpById(c.id), sp = x && m.I.inputSpanIso(x)
    if (!sp || !(sp[0] <= week[6]! && week[0]! <= sp[1]) || String(x.date).startsWith('20')) continue
    let q: ELogRow | undefined
    for (let i = m.E.ELOG.rows.length - 1; i >= 0 && !q; i--) { const r = m.E.ELOG.rows[i]!; if (!r.rv && !rows.includes(r) && r.sect === 'abs' && m.L.lineNames(r, String(x.iid))) q = r }
    if (q && goneFrom(q) && partTap(q, null)) continue
    if (!q || m.L.lineIds(q).length > 1 || leftIt(q, x) || !(q.all || (q as any).one || !q.sub || m.I.holds(x, q.sub))) continue
    /* (it leads to a day that is its squadron's of the input: none in the week on screen, and it is no button; and a line kept for another
       squadron's day leads only to one of its own days: none of those its squadron's of the input in this week, and it is no button) */
    const theirs = week.filter(d => (q.u ? hasDay(q.u, x, d) : sp[0] <= d && d <= sp[1]))
    if (!theirs.length || (keptForOther(q, x) && !theirs.some(d => m.E.rowTouches(q!, d)))) continue
    if (!tapDay(q, null)) say(6, `the older line ${show(q)} no longer leads to its input, which stands from ${sp[0]} to ${sp[1]}`)
  }
  const changed = new Set(carried.filter(x => x.collection === 'inputs' && x.id !== '__order').map(x => String(x.id)))
  if (PARTS.size && changed.size) for (const q of TOLD.filter(r => !r.rv && r.sect === 'abs' && goneFrom(r) && !m.L.lineIds(r).some(i => changed.has(i))
    && m.L.lineIds(r).some(i => (PARTS.get(`${i}|${r.sub}`) ?? []).some(c => c.made.some(id => changed.has(id) || !m.I.inpById(id))))).slice(-8)) for (const pick of [null, ...week.filter(d => m.E.rowTouches(q, d))]) partTap(q, pick)
  return bad
}

/* 17 — the bids of a man's day, after a command and after its Undo: never two on one half */
const bidsOf = (x: unknown): any[] => (Array.isArray(x) ? x : []).filter(r => r?.kind === 'request')
const refusedIds = (x: unknown): string[] => bidsOf(x).filter(r => r.state === 'refused').map(r => String(r.id))
function twoOnAHalf(env: CommitEnvelope): string[] {
  const half = (r: any) => (String(r.code).startsWith('*') ? 'am' : String(r.code).endsWith('*') ? 'pm' : '')
  return env.changes.filter(c => c.collection === 'lw.cell').flatMap(c => bidsOf(c.after).flatMap((r, i, all) => all.slice(i + 1).filter(q => !half(r) || !half(q) || half(r) === half(q))
    .map(q => `rule 17: ${c.id} holds two bids of one half: ${r.code} ${r.state} and ${q.code} ${q.state}`)))
}
/* …the refused bids each command brought or took, by its step */
const REFUSED = new Map<string, Set<string>>()

/* 5 — his (D3461): a change and its Undo meet in one list */
function checkRestore(m: Mods, env: CommitEnvelope, rows: ELogRow[]): string[] {
  const rv = rows.filter(r => r.rv), steps = rv[0]?.steps ?? (env.causedBy == null ? [] : [m.E.elogStepId(env.causedBy)])
  const told = m.E.elogStepUnits(steps), bad: string[] = twoOnAHalf(env)
  const its = [...steps, ...(env.causedBy == null ? [] : [m.E.elogStepId(env.causedBy)])].map(s => REFUSED.get(s))
  if (its.some(Boolean)) for (const c of env.changes) if (c.collection === 'lw.cell') for (const id of refusedIds(c.before)) {
    if (!bidsOf(c.after).some(r => String(r.id) === id) && !its.some(s => s?.has(id))) bad.push(`rule 17: a refused bid of ${c.id} went in an Undo or a Redo whose step never touched it`)
  }
  /* (cells whose waiting bids alone differ, one of them there after the step itself: the restore's own before and after, turned round for
     an Undo) */
  const texts = (x: unknown, waiting: boolean) => (Array.isArray(x) ? x : []).filter((r: any) => (r.kind === 'request' && r.state === 'pending') === waiting).map((r: any) => JSON.stringify(r)).sort()
  const [was, now] = rv[0]?.rv === 'undo' ? ['after', 'before'] as const : ['before', 'after'] as const
  const waitingOnly = env.changes.length > 0 && env.changes.every(c => c.collection === 'lw.cell' && texts(c[was], false).join() === texts(c[now], false).join() && texts(c[now], true).some(r => !texts(c[was], true).includes(r)))
  if (!MADE_UP && m.T.reversalsAreTold() && env.actor?.personId != null && rv.length && !told.size && waitingOnly) bad.push(`rule 5: "${rv[0]!.lbl}" takes back waiting bids placed or changed, which nobody was told of`)
  const ins = env.changes.filter(c => c.collection === 'inputs' && c.id !== '__order'), x: any = ins[0]
  if (ins.length === 1 && x.before && x.after) for (const r of rv) for (const [there, gone] of [[x.before, x.after], [x.after, x.before]]) {
    /* (`gone`: the side with no day in that squadron) */
    if (r.u && m.I.inputTouches(there, r.u) && !m.I.inputTouches(gone, r.u)) { const t = m.I.inpLabel(gone); if (t !== m.I.inpLabel(there) && r.lbl.includes(t)) bad.push(`rule 13: "${r.lbl}" names, in ${r.u}, what it is where ${r.u} has no day of it`) }
  }
  /* (a step that told nothing keeps its Undo on its records' days: a bid placed) */
  if (MADE_UP || !m.T.reversalsAreTold() || ![...told.values()].some(ls => m.E.lineDays(ls).length) || env.actor?.personId == null) return bad
  for (const u of new Set([...told.keys(), ...rv.map(r => r.u ?? '')])) {
    const want = JSON.stringify(m.E.lineDays(told.get(u) ?? [])), got = JSON.stringify(m.E.lineDays(rv.filter(r => (r.u ?? '') === u)))
    if (want !== got) bad.push(`rule 5: the step was told in ${u} on ${want}, and its ${rv[0]?.rv ?? 'Undo'} on ${got}`)
  }
  return bad
}

/* every line kept since the test began, whichever squadron's */
const TOLD: ELogRow[] = []
const FIRST = HOOKS.elogKept   // the stamp guard's (testing/histstamp-guard.ts), set before this one: each is handed every line
HOOKS.elogKept = (r, kind) => { FIRST(r, kind); TOLD.push(r); const env = X?.C.activeEnvelope(); if (env) { const l = KEPT.get(env); if (l) l.push(r); else KEPT.set(env, [r]) } }

beforeAll(async () => {
  if (X || !storeLoaded()) return
  const [C, E, I, R, P, L, M, W, J, V, U, T, PERMS] = await Promise.all([
    import('../command'), import('../engine/editlog'), import('../engine/inputs'), import('../engine/roster'), import('../engine/people'), import('../engine/lineinput'),
    import('../leavewar/state/moved'), import('../state/changelines'), import('../ui/changesjump'), import('../ui/changesmodel'), import('../engine/unitview'), import('../undo/timeline'), import('../state/perms')])
  const m: Mods = X = { C, E, I, R, P, L, M, W, J, V, U, T, A: PERMS }
  C.onCommit(env => {
    if (env.origin !== 'restore') noteParts(m, env)
    if ((env.origin !== 'user' && env.origin !== 'restore') || !m.W.changeLinesOn()) return
    /* (its lines are kept among its last effects: asked after them) */
    C.deferEffect(() => { C.deferEffect(() => {
      if (env.origin === 'user') REFUSED.set(m.E.elogStepId(env.seq), new Set(env.changes.filter(c => c.collection === 'lw.cell').flatMap(c => [...refusedIds(c.before), ...refusedIds(c.after)])))
      const rows = KEPT.get(env) ?? [], bad = env.origin === 'user' ? checkCommand(m, env, rows) : checkRestore(m, env, rows)
      for (const b of bad) FAILS.push(`[history-rule] ${env.type} — ${b}`)
    }) })
  })
}, 60_000)
beforeEach(() => { FAILS.length = 0; TOLD.length = 0; REFUSED.clear(); PARTS.clear(); MADE_UP = false; NOT_THE_APPS = null; KEPT = new WeakMap() })
afterEach(() => { if (FAILS.length) { const all = FAILS.splice(0); throw new Error(`${all.slice(0, 8).join('\n')}${all.length > 8 ? `\n… and ${all.length - 8} more` : ''}`) } })
