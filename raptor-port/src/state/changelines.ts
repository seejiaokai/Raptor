/* THE CHANGE HISTORY'S LINES FOR WHAT THE CELL FUNNELS NEVER SEE ([DRAFT-PENDING], 28 Sep 26).

   A schedule cell writes its own line as it changes (engine/editlog.ts logEdit, from the mutation funnel). Everything
   else a person would want to see in the one changes window arrives here, from the command stream — ONE subscriber, so
   every door that writes the thing leaves its line and no door can forget (the "missing call site" this project keeps
   meeting), and no door writes a second one (Astra DP-03):

   · AN ABSENCE (the owner's D263, "2 yes": every change to an absence is a line — an input edited, cut by a medical,
     moved, deleted; the Leave War's approve, refuse, back-to-bid, move): `inputs/<iid>` before and after — added,
     deleted, and one line per thing a person reads that changed (whose, the type, the dates, the times, the remarks,
     where it is filed, the OIL answer). A line keeps the span AFTER (`date`–`end`) and the span BEFORE (`wdate`–`wend`),
     so it shows on the days it left and the days it reached, never on the days between (Astra DP-05) — but a changed
     remark, till date or document on exactly the days that held the old one, by man, day and half (wordLines). A door that
     knows WHY (a medical's split) hands its reason in with `elogReason`, inside its command.
   · THE LEAVE WAR (`lw.cell`, `warId:personId:date`): a request acknowledged, refused, put back to a bid, moved,
     deleted by an admin; an approval is the Input's own line ("approved on the Leave War"). THE LEDGER (`lw.ledger`,
     one record per entry — Astra DP-06): an OIL AWARD given, changed or taken, however it was given (the grid's +OIL
     panel, the OIL tracker — one kind of record since [OIL-AWARD-IS-A-GRANT], 29 Sep 26), and every other credit or
     correction, each on its own day. Automatic credits never make a line (they are the schedule's, not a person's). A
     member placing his own bid is not a line (D263 names decisions).
   · A PERSON'S LEAVE FIGURES (the Leave War overhaul's M5a — the build spec §3 "The change history", B6, reading 8): a
     typed figure (`lw.balance`) — "LVE balance 18 → 20", the "from" the running figure shown before the save (the
     gesture's note), "LVE carried fwd 2 → 3" where that changed; a grade (`lw.grade`) — "Grade Junior pilot → Senior
     pilot"; each filed under "Leave War · <him>" and read with who did it beside it ("· Ranger"). The grades list
     (`lw.grades`, the note's own words) and the lock (`lw.balLock`, "Balances locked for members") under the day.
   · QUALS (`people/<pid>`, Fable F5 / Astra DP-07): the callsign, CAT, seat, ground crew, SANS, SXO, a qualification
     tick, archived, deleted — dated the day it was made (a roster change is on no schedule day).
   · A PUBLISH OR A WITHDRAWAL (Fable F3 / Astra DP-07): read from the command's own boundary — the version ids carry the
     day and the number — "Published — AL1", "AL1 withdrawn".

   Only a person's own command (`origin: 'user'`) makes lines — a projection, a restore (Undo writes its own line, at
   its success — state/store.ts), a seed or a remote change never does. The lines are written inside the command's
   release (the history holds lines while a command runs — command/latch.ts), so a refused command leaves none.
   The subscriber is registered once, at boot (initStore). */
import { onCommit, activeEnvelope } from '../command'
import type { CommitEnvelope, Change } from '../command/types'
import { logAction, keyLabel, elogMayFile, elogStepId, elogStepUnits, elogUnitFor, joinRuns, lineDays, lineRuns, type DayRun as Run, type LineAt } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { stepSeqs } from '../undo/timeline'
import { parseHideDetail } from '../engine/hidedetail'
import { decodeRoleId, roleAnswerName, roleSideWord } from '../engine/mission-role'
import type { RoleIdentity } from '../engine/mission-role'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { PEOPLE } from '../engine/people'
import { homeChangesOf, homeUnitOf, rosterToday } from '../engine/roster'
import { UNIT } from '../engine/unitview'
import { isOD, inputSpanIso, inputUnitOf, INPUTS, inpLabel, inpKindTag, isFly, isLeave, titleOf, toOf, isSansAvail, sansLetters, holds, idsOf, leadOf, namedOf, placeholderOf, remarksTyped, tillShown, tillTurned } from '../engine/inputs'
import { parseVerId, dayIso } from '../engine/verid'
import { qualColsOf } from '../engine/qualcols'
import { actorIsAdmin, lwUnitNow } from './perms'
import { rowDocIds } from './docs'
import { localOf, split } from '../storage/unitid'
import { contribsOfInput, warLines as inputPeople, warVisible, type WarInput } from '../leavewar/absences'
import { addedLeaveHours, replacedRefusals, type WarRec } from '../leavewar/engine/warrecs'
import { codeInWords } from '../leavewar/engine/codes'
import { portionOf, winsOf, type Win } from '../leavewar/engine/dayview'
import { labelWithHalf, leaveCut, leaveHalf, leaveHours, withPart, type LeaveHalf } from '../leavewar/leavewords'
import { becameIn, bidRef, inputRef, movedIn } from '../leavewar/state/moved'

/* ---- the reason a door hands in (inside its command) ---- */
const REASONS = new Map<string, string>()
/* A reason lives for the command it was handed in for, and no longer: the subscriber reads it synchronously inside that
   command's commit and clears it; if the door is REFUSED no commit comes, so it is also dropped once this task ends —
   else it would ride the next, unrelated command that names the same input ([DRAFT-PENDING], Fable P12) */
let REASON_DROP = false
export function elogReason(iid: string | null | undefined, why: string) {
  if (!iid || !why) return
  REASONS.set(String(iid), why)
  if (!REASON_DROP) { REASON_DROP = true; queueMicrotask(() => { REASON_DROP = false; REASONS.clear() }) }
}

const pad = (n: number) => String(n).padStart(2, '0')
const cs = (pid: any) => ((PEOPLE as any)[pid] && (PEOPLE as any)[pid].cs) || String(pid || '')
/* WHO AN INPUT IS FOR, as a line names it (the one-rule build, step 2 — an input is one record with its people): its
   named people A to Z by callsign, then its placeholder; for an input of one, that one callsign — as every line has
   always read. */
const whoOf = (x: any): string => {
  const ph = placeholderOf(x)
  const names = namedOf(x).map((e: any) => String(cs(e.p))).sort((p: string, q: string) => p.localeCompare(q, undefined, { sensitivity: 'base' }))
  return names.concat(ph ? [String(cs(ph.p))] : []).join(', ')
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* '2026-08-01' → '1 Aug' (the day-first voice the rest of the app speaks) */
const dayWord = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return `${d} ${MON[(m || 1) - 1]}` }
/* a week id as the scheduler's records write it ('dd/mm/yyyy', its Monday) and a day index → the calendar day */
const dayIsoOf = (wk: string, di: number) => (Number.isFinite(di) && di >= 0 && di <= 6 ? dayIso(wk, di) : '')
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }

/* ---- an input ---- */
type Span = { date: string; end: string }
/* (its first and last day by the one body every list, the bell and the gate ask) */
function spanOf(inp: any): Span | null {
  const sp = inputSpanIso(inp)
  return sp && { date: sp[0], end: sp[1] }
}
const spanWords = (s: Span | null) => !s ? '' : s.end > s.date ? `${dayWord(s.date)}–${dayWord(s.end)}` : dayWord(s.date)
const hhmm = (m: any) => { const n = +m; return Number.isFinite(n) ? `${pad(Math.floor(n / 60) % 24)}:${pad(n % 60)}` : '' }
const clockWords = (inp: any) => inp.allday ? (inp.half === 'am' ? 'AM' : inp.half === 'pm' ? 'PM' : 'all day') : `${hhmm(inp.s)}–${hhmm(inp.e)}`
/* …a half-day leave's by its half, as the line names the leave itself (D4419). Whether they changed is asked of the clock */
const timeWords = (inp: any) => leaveHalf(inp)?.toUpperCase() ?? clockWords(inp)
/* the kind of absence a record is, as a line about its kind says it */
const kindWords = (inp: any) => withPart(String(inp.type), leaveHalf(inp), leaveHours(inp))
const FIL: Record<string, string> = { '': 'not on the programme', g: 'on the programme', u: 'under Unavailable', r: 'taken off the programme' }
const filWords = (a: any) => FIL[String(a || '')] ?? String(a || '')
/* an overseas duty's filing as words: no mark is under Unavailable, by its kind; its Ground mark is the programme (D1393 — the code
   read's F4) */
const filOf = (r: any, acc: any) => (isOD(r && r.type) && !acc ? (r.odGround ? 'g' : 'u') : acc)
/* AN INPUT'S OIL ANSWERS ON THE DAYS IT COVERS, by day. One kept for a day it has left earns nothing (D731 (7)), so no word counts
   it: an old No beside the new Saturday's Yes was told as "earns part OIL" */
const oilOn = (inp: any, s: Span | null): [string, unknown][] => {
  const o = inp && inp.oil
  return o && typeof o === 'object' ? Object.entries(o).filter(([d]) => !s || (s.date <= d && d <= s.end)).sort(([p], [q]) => (p < q ? -1 : 1)) : []
}
const oilWords = (inp: any) => {
  const v = oilOn(inp, spanOf(inp)).map(([, x]) => Number(x))
  return !v.length ? 'not asked' : v.some(x => x > 0) ? (v.every(x => x === 1) ? 'earns OIL' : 'earns part OIL') : 'earns no OIL'
}
const same = (a: any, b: any) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
/* what a SANS availability offers, as its row prints it: "F/O/A" — '' when it offers nothing (or is not one) */
const docsWords = (n: number) => (n ? `${n} document${n === 1 ? '' : 's'}` : 'none')
const offerWords = (inp: any) => (inp && isSansAvail(inp.type) ? sansLetters(inp) : '')

/* A COURSE OR AN OVERSEAS DUTY IS NEVER A WAR DECISION (round 2's FULL check — the fresh code read's F1): the war files it
   straight as the input it is (`lw.file`, his D1318 — "doesnt need an approval … directly approved like an input") and
   never approves, moves or takes one back (dayview OFF_WAR), so a Leave War command's line for it is an input's own —
   "added", "deleted" — never "approved on the Leave War" */
const FILED_ON_WAR = new Set(['CSE', 'OD'])
/* …and an Other or an Attach filed from the war (the code read's F4) — only a leave is ever the war's decision */
const warsOwn = (x: any): boolean => !!x && isLeave(x.type) && !FILED_ON_WAR.has(String(x.type))
/* (a line handed to the teller names no squadron: whose history it is, is the teller's to say, from the people it is about) */
type TellAt = Omit<LineAt, 'unit'> & { unit?: never }
/* WHAT EVERY LINE ABOUT AN INPUT KEEPS, whichever body writes it (inputLines, wordLines) */
function lineAbout(iid: string, b: any, a: any, extra: TellAt = {}): TellAt {
  /* every absence line keeps WHOSE it is, by id (`sub` — Fable's read of the fixes, FF4): "To go out" finds its line by it
     when the input it was about has since been re-filed under another id (a move on the war) */
  /* …and, for one record of a SHARED input, its group id: the changes window files the men of one filing under one
     item (D663) — a line each is still written, "To go out" finding a line by its man */
  const grp = (a || b || {}).grp
  const rec = a || b || {}
  /* ABOUT THE WHOLE OF IT (`all`), where the input it tells of holds several people, or ALL AVAIL or ALL: everything but one man
     put in or taken out, and a hand-over, which are about the men of them. `sub` is then a filing name and nothing more */
  const whole = !extra.one && extra.fld !== 'whose' && (idsOf(rec).length !== 1 || !!placeholderOf(rec))
  return { iid, sect: 'abs', sub: String(extra.sub ?? leadOf(rec) ?? ''), itype: String(rec.type || ''), ...(inpKindTag(a || b) ? { iname: inpLabel(a || b) } : {}), ...(grp ? { grp: String(grp) } : {}), ...(whole ? { all: 1 } : {}), ...extra }
}
/* ---- RUNS OF DAYS ----
   Every list of days a line is told on is a list of RUNS — a first day and a last day — never one entry a day. An input may
   run "until further notice", to 31 Dec 9999 (a SANS availability): no line stores or joins a day list of that length (round
   15's history redesign, 23 Dec 26 — a walk over the half-days of such a record took a person's Delete from 7 s to 23 s). */
const runOf = (s: Span | null): Run | null => (s ? [s.date, s.end] : null)
const dayRuns = (ds: Iterable<string>): Run[] => joinRuns([...ds].map(d => [d, d] as const))
/* in order, and joined where they overlap or touch */

const runsText = (rs: readonly Run[]) => rs.map(r => spanWords({ date: r[0], end: r[1] })).join(', ')
/* the days a line reached and the days it left, as the history keeps them (editlog.ts lineRuns reads them back): the outer
   edges, and the exact runs only where there are several */
const daysAt = (on: readonly Run[], left: readonly Run[] = []): TellAt => ({
  date: on.length ? on[0]![0] : undefined, end: on.length ? on[on.length - 1]![1] : undefined, runs: on.length > 1 ? [...on] : undefined, days: undefined,
  wdate: left.length ? left[0]![0] : undefined, wend: left.length ? left[left.length - 1]![1] : undefined, wruns: left.length > 1 ? [...left] : undefined, wdays: undefined,
})
/* WHO A LINE IS ABOUT, on the days it reached and on the days it left. A line about an input is about the people in it before AND
   after the press, ALL AVAIL counting as one of them; where nobody stays (it was handed over, added, deleted), the people it
   holds after, else those it held. Never a man the same press put in or took out: his own line tells him that, on his own days,
   and what became of a meeting he has left is not his squadron's to hear (the blind reads of 23 Dec 26). `home`: the squadron ALL
   AVAIL stands for on each side, the input's own (engine/inputs.ts inputUnitOf). */
type About = { now: readonly string[]; was: readonly string[]; home?: { now: string | null; was: string | null } }
function aboutOf(b: any, a: any): About {
  const ids = (x: any): string[] => (x ? idsOf(x).map(String) : [])
  const after = new Set(ids(a)), stay = ids(b).filter(p => after.has(p)), men = stay.length ? stay : ids(a || b)
  return { now: men, was: men, home: { now: inputUnitOf(a || b), was: inputUnitOf(b || a) } }
}
const isPlaceholder = (p: string) => !!placeholderOf({ people: [{ p }] })
/* THE ONE TELLER OF A LINE ABOUT PEOPLE'S DAYS (D263, D2243). A line names days, and each day is told in the history of the
   squadron that is the man's on THAT day: a line whose days lie in two squadrons is two lines, each carrying its own runs of
   days, those it reached and those it left. So no line about an absence is filed by a record's span or by its first day,
   and an Undo, which goes where its step's lines went, lands on each squadron's own days by itself.
   An input of several is one line for them all, told on the days any of them is that squadron's, and kept there under a named
   man who is (`sub`: the line's own where he is), ALL AVAIL only where nobody named is. `text` may be worked out from the days
   each squadron is told.
   `stands`: the days the input stands on now, for a line about anything of it but its days. A squadron it has left altogether
   hears that it left, from the days' own line, and no more (his D4432); one it still has a day in hears it all. Where only
   squadrons it left would hear, it is told on the days it stands on. */
function tellDays(text: string | ((on: readonly Run[]) => string), at: TellAt, about: About = { now: [String(at.sub ?? '')], was: [String(at.sub ?? '')] }, stands?: readonly Run[]): void {
  const days = lineRuns(at)
  const say = (on: readonly Run[]) => (typeof text === 'string' ? text : text(on))
  /* 1. WHOSE DAY EACH DAY IS, asked of the roster alone, a man's days cut where his squadron CHANGES (engine/roster.ts
     homeChangesOf) and never asked day by day. A man the roster does not have has no squadron */
  type Part = { side: 'now' | 'was'; man: string; home: string | null; run: Run }
  const parts: Part[] = []
  for (const side of ['now', 'was'] as const) for (const man of about[side]) {
    const known = !!(PEOPLE as any)[man], ph = isPlaceholder(man)
    for (const run of days[side]) {
      if (ph || !known) { parts.push({ side, man, run, home: ph ? about.home?.[side] ?? null : null }); continue }
      let from = run[0]
      for (const d of [...homeChangesOf(man, run[0], run[1]), null]) {
        const to = d == null ? run[1] : prevIso(d)
        if (from <= to) parts.push({ side, man, run: [from, to], home: homeUnitOf(man, from) })
        if (d != null) from = d
      }
    }
  }
  if (!parts.length) { logAction(null, say(joinRuns(days.now.length ? days.now : days.was)), at); return }    // (about nobody, or on no day)
  /* a squadron's own copy: its days, under its own man. One told only of the days it LEFT shows the line on those */
  const copyOf = (ps: readonly Part[]): { on: Run[]; at: TellAt } => {
    const runs = (side: Part['side']) => joinRuns(ps.filter(p => p.side === side).map(p => p.run))
    const now = runs('now'), was = runs('was'), on = now.length ? now : was, own = String(at.sub ?? '')
    const men = [...new Set(ps.filter(p => !now.length || p.side === 'now').map(p => p.man))], named = men.filter(m => !isPlaceholder(m))
    return { on, at: { ...at, sub: named.find(m => m === own) ?? named[0] ?? men[0], ...daysAt(on, now.length ? was : []) } }
  }
  const byHome = new Map<string | null, Part[]>()
  for (const p of parts) { const l = byHome.get(p.home); if (l) l.push(p); else byHome.set(p.home, [p]) }
  if (stands?.length) {
    const has = new Set(about.now.flatMap(man => (isPlaceholder(man) ? [about.home?.now ?? null] : stands.flatMap(r => [r[0], ...homeChangesOf(man, r[0], r[1])].map(d => homeUnitOf(man, d))))))
    for (const h of [...byHome.keys()]) if (h && !has.has(h)) byHome.delete(h)
    if (!byHome.size) { tellDays(text, { ...at, ...daysAt(stands) }, about); return }
  }
  /* 2. MAY ITS GIVER TELL THAT SQUADRON, asked of the line as that squadron would keep it (his rights there, an Undo's own line, his
     own leave: D3461, D4418). Days he may not tell their own squadron go with another squadron of this line that he may tell,
     else to his own, and never to the squadron on screen, which may have nothing to do with them */
  const pid = HOOKS.whoamiId(), may = new Set([...byHome].filter(([h, ps]) => h && elogMayFile(h, { ...copyOf(ps).at, pid })).map(([h]) => h))
  const mine = HOOKS.elogOwnUnit(), spare = [...may][0] ?? (mine && HOOKS.elogUnitOk(mine) ? mine : null)
  const by = new Map<string, Part[]>()
  for (const [home, ps] of byHome) for (const p of ps) {
    /* (a man the roster does not have: filed as a line about nobody always was) */
    const u = home ? (may.has(home) ? home : spare) : elogUnitFor({ sub: p.man, date: p.run[0] })
    if (u == null) continue                                      // (its giver may tell it nowhere)
    const l = by.get(u); if (l) l.push(p); else by.set(u, [p])
  }
  /* (told whole to one squadron: the line as it was given; cut in any way, each copy is written from its own days) */
  if (by.size === 1 && [...by.values()][0]!.length === parts.length) { const [[unit, ps]] = [...by] as [[string, Part[]]]; logAction(null, say(joinRuns(days.now.length ? days.now : days.was)), { ...at, sub: copyOf(ps).at.sub, unit }); return }
  for (const [unit, ps] of by) { const c = copyOf(ps); logAction(null, say(c.on), { ...c.at, unit }) }
}
/* the live inputs, by id: looked up once a command, never searched from the top for each record that changed (300 meetings
   re-worded in one save asked for 53,550 looks at the list) */
type LiveInputs = (iid: string) => any
function liveInputs(): LiveInputs {
  let by: Map<string, any> | null = null
  return iid => (by ??= new Map((INPUTS as any[]).filter(Boolean).map(r => [String(r.iid || ''), r]))).get(iid)
}
function inputLines(c: Change, warCmd: boolean, liveOf: LiveInputs): void {
  const war = warCmd && warsOwn(c.after || c.before)
  const b: any = c.before, a: any = c.after, iid = String(c.id)
  const why = REASONS.get(iid)
  const tail = why ? ` — ${why}` : ''
  const sb = spanOf(b), sa = spanOf(a)
  const at = (extra: TellAt = {}) => lineAbout(iid, b, a, extra)
  /* told to the squadrons of the people it is about (aboutOf, tellDays) */
  const about = aboutOf(b, a)
  const tell = (text: string, x: TellAt) => tellDays(text, x, about)
  /* …of anything of it but its days (his D4432) */
  const tellOf = (text: string, x: TellAt) => tellDays(text, x, about, sa ? [runOf(sa)!] : undefined)
  /* whether it is on the programme is read as the week on screen now shows it: since [DB-READINESS] phase 6 (c) a request's
     row is worked out AFTER its command (state/holderbase.ts, phase 8), so its `acc` in the envelope is the one it had
     before — this line is written at phase 9, after the working-out (Fable's round-3 F4.3) */
  const live: any = liveOf(iid)
  const accNow = (x: any) => (live ? live.acc : x && x.acc)
  if (!b && a) {
    const s = sa
    tell(`${whoOf(a)} · ${labelWithHalf(a)} ${war ? 'approved on the Leave War' : 'added'} · ${spanWords(s)}${accNow(a) === 'g' ? ' (on the programme)' : accNow(a) === 'u' ? ' (under Unavailable)' : ''}${tail}`,
      at({ date: s && s.date, end: s && s.end }))
    return
  }
  if (b && !a) {
    const s = sb
    /* HIS LEAVE DELETED OFF THE WAR — on the Inputs page, the board, an edit window — carries the machine mark the person
       window strikes it through by (THE MACHINE MARKS, below; the code read's 2, 29 Oct 26: it went from his list without a
       word). Only leave, and never the war's own "approval taken back", whose mark warInputLines writes. `itype` is already
       its kind; an Input's days are one run (its date to its end), so it needs no `days` */
    const mark = !war && isLeave(b.type) && !FILED_ON_WAR.has(String(b.type)) ? { fld: 'deleted' } : {}
    tell(`${whoOf(b)} · ${labelWithHalf(b)} ${war ? 'approval taken back (back to a bid)' : 'deleted'} · ${spanWords(s)}${tail}`,
      at({ date: s && s.date, end: s && s.end, ...mark }))
    return
  }
  if (!a || !b) return
  /* named as every screen names it — by its own title where it has one ([INPUT-OWN-TITLE], D716 (2)); its kind is in
     `itype`, and a change of kind has its own line below; a half-day leave says its half (D4419) */
  const who = whoOf(a), what = labelWithHalf(a)
  const base = (x: any) => at({ date: sa && sa.date, end: sa && sa.end, wdate: sb && sb.date, wend: sb && sb.end, ...x })
  /* WHO IS IN IT. One person replaced by another in an input of one is the hand-over it always was — "whose: Ranger →
     Tally". Otherwise ONE LINE A PERSON put in or taken out, each filed under that person (`sub`), so the changes
     window and History find his line (the one-rule build, step 2 (c) — owner D755; the plan §4.4: "one line of the
     change history per thing that changed"). */
  { const A = idsOf(a).map(String), B = idsOf(b).map(String)
    const inA = new Set(A), inB = new Set(B)
    const out = B.filter(p => !inA.has(p)), inn = A.filter(p => !inB.has(p))
    if (A.length === 1 && B.length === 1 && out.length === 1) tellDays(`${labelWithHalf(b)} ${spanWords(sb)} · whose`, base({ from: cs(B[0]), to: cs(A[0]), fld: 'whose' }), { ...about, now: A, was: B })
    else {
      /* …on the days it is about: a man put in, the input's days as he joins it; a man taken out, its days (and its name) as
         he left it — where the same save also moved the input, he was never on the others (Astra's finding 6, 23 Dec 26) */
      const his = (p: string, x: any, s: Span | null) => lineAbout(iid, x, x, { sub: p, one: 1, date: s && s.date, end: s && s.end })
      for (const p of inn) tellDays(`${cs(p)} · ${what} ${spanWords(sa)} · added${tail}`, his(p, a, sa), { ...about, now: [p], was: [p] })
      for (const p of out) tellDays(`${cs(p)} · ${labelWithHalf(b)} ${spanWords(sb)} · taken out${tail}`, his(p, b, sb), { now: [p], was: [p], home: { now: inputUnitOf(b), was: inputUnitOf(b) } })
    } }
  /* (marked `fld: 'kind'` — see THE MACHINE MARKS below — so a man's own window can tell a leave re-typed by someone else) */
  if (!same(a.type, b.type)) tellOf(`${who} · ${spanWords(sa)} · type`, base({ from: kindWords(b), to: kindWords(a), fld: 'kind' }))
  if (!same(sa, sb)) tell(`${who} · ${what}${tail} · dates`, base({ from: spanWords(sb), to: spanWords(sa) }))
  /* the times as a reader sees them — stored times rewritten under an all-day record are no change to it ([HIST-PHONE-HIDE]
     walk: a Save that changed nothing wrote "times: all day → all day") */
  if (clockWords(b) !== clockWords(a)) tellOf(`${who} · ${what} ${spanWords(sa)} · times`, base({ from: timeWords(b), to: timeWords(a) }))
  /* its title — the name people read (D715): "title: Event → Sports day"; an untitled side is said by its kind's name.
     Compared BY ITSELF — the title each side stores, not the name each side shows (Astra's read of the code, 1): the
     first cut wrote this line only where the kind stood still, so "Sports day" (an Event) saved as "Guard shift" (a
     Duty) said "Event → Duty" and nothing of the title. Two untitled kinds still write the kind's line alone: their
     names moved because the kind did, and no title changed. */
  if (!same(titleOf(b.type, b.title), titleOf(a.type, a.title))) tellOf(`${who} · ${spanWords(sa)} · title`, base({ from: labelWithHalf(b), to: labelWithHalf(a) }))
  /* where an Attach is to (D1373 — the code read's F3: a To changed wrote no line, as every change to an input does — D263) */
  if (isFly(a.type) && toOf(b.to) !== toOf(a.to)) tellOf(`${who} · ${spanWords(sa)} · to`, base({ from: toOf(b.to) || '—', to: toOf(a.to) || '—' }))
  /* (its remark, its till-date tick and its documents: wordLines, below, for every door alike) */
  if (!same(b.acc || '', accNow(a) || '')) tellOf(`${who} · ${what} ${spanWords(sa)} · filed`, base({ from: filWords(filOf(b, b.acc)), to: filWords(filOf(a, accNow(a))) }))
  /* (…where what it earns reads differently now, or an answer on a day it covers changed though the words did not) */
  if (oilWords(b) !== oilWords(a) || !same(oilOn(b, sa), oilOn(a, sa))) tellOf(`${who} · ${what} ${spanWords(sa)} · OIL`, base({ from: oilWords(b), to: oilWords(a) }))
  /* THE SCHEDULER'S MARKS, THE INPUT'S OWN since step 4 of the one-rule build (owner D760: "a CX the scheduler puts on a
     row that came from an input cancels the input itself"; the red box and "information only" go with it). Until then
     the board logged a sentence against the DAY ("CX — WX — this item"); the change is the input's now, so its line is
     written here, once, with the rest of what an input's change says — one line a mark that moved, the reason in it. */
  { const cxW = (x: any) => (x.cx ? `cancelled${x.cxr ? ' — ' + String(x.cxr) : ''}` : 'not cancelled')
    if (cxW(b) !== cxW(a)) tellOf(`${who} · ${what} ${spanWords(sa)} · CX`, base({ from: cxW(b), to: cxW(a) }))
    if (!!b.flag !== !!a.flag) tellOf(`${who} · ${what} ${spanWords(sa)} · red box`, base({ from: b.flag ? 'on' : 'off', to: a.flag ? 'on' : 'off' }))
    if (!!b.info !== !!a.info) tellOf(`${who} · ${what} ${spanWords(sa)} · information only`, base({ from: b.info ? 'yes' : 'no', to: a.info ? 'yes' : 'no' }))
    /* the LATE mark dropped or brought back (D1586) — kept on the input for everyone now, so who did it is answerable here */
    if (!!b.lateOff !== !!a.lateOff) tellOf(`${who} · ${what} ${spanWords(sa)} · LATE mark`, base({ from: b.lateOff ? 'hidden' : 'shown', to: a.lateOff ? 'hidden' : 'shown' })) }
  /* WHAT A SANS AVAILABILITY OFFERS (found building D629, 7 Oct 26 — the plan §3.8): a change to the Fly / OFT / AMT
     ticks alone wrote no line at all — the one thing a person reads on that record that the list above never compared.
     Only where both sides are a SANS availability: a change of type is the type line's to say. */
  if (isSansAvail(b.type) && isSansAvail(a.type) && offerWords(b) !== offerWords(a))
    tellOf(`${who} · ${what} ${spanWords(sa)} · F / O / A`, base({ from: offerWords(b) || '—', to: offerWords(a) || '—' }))
}

/* A FILING DONE UNDER THE DAY'S OWN COMMAND (accepting a request onto the programme, under Unavailable, taking it off):
   the board's catch-all command diffs every input against the last committed state, so the filing that moved is in its
   envelope and inputLines says it — once. A second writer for that door doubled every such line (Fable's final read, F1). */

/* ---- the Leave War ----
   THE MACHINE MARKS (the M5a build spec §3, finding 12). The person window shows a man, on his own window, each change
   SOMEONE ELSE made to his leave since he last opened it — a leave deleted (struck through for that visit), moved, or its
   kind changed (D1460) — and it must find those lines by a mark, never by parsing their words (sync.ts alsoSince refuses
   to, and so must every reader). Each such line carries, on the saved row (engine/editlog.ts ELogRow):
     · `sub`   — whose leave it is (his person id);
     · `fld`   — what happened: 'deleted' | 'moved' | 'kind' | 'back' — an approval taken back, the leave a request again
                 (M5a's person window: "put back to a bid"); ('withdrawn' is a member's own bid taken back, M4);
     · `itype` — the leave's code as it stands after (for 'deleted' the code that went: 'LL', '*LL', 'CCL' …);
     · `date` (and `end`) — the days it concerns now; for 'moved' also `wdate` (and `wend`) — the days it left;
     · `from` / `to` — for 'kind', the kind before and after as a line says it ('LL' → 'OL (PM)');
     · `pid`   — who made the change (written by logAction itself), `t` — when (ms).
   Who reads them: a row is "someone else's change to his leave" when `sub === <his id>`, `fld` is one of the four, and
   `String(pid) !== <his id>`. The lines are: a pending bid deleted, moved or re-typed on the war (warLines); approved
   leave deleted or moved on the war (warInputLines — `iid` the Input, `days`/`wdays` its exact days where not one run);
   an Input's kind changed on the Inputs page or the war (inputLines — 'kind', `iid` the Input); and an approved leave
   deleted, or a bid taken away by a clashing input, from the Inputs page (inputLines' delete, crossLines — 'deleted'). */
const cellParts = (id: string) => {
  const iDate = id.lastIndexOf(':'), rest = id.slice(0, iDate), iPid = rest.lastIndexOf(':')
  return { date: id.slice(iDate + 1), pid: rest.slice(iPid + 1) }
}
/* a bid's code as a line says it: "LL (AM)", as every sentence of the war writes a half day (D1525), never the stored "*LL" */
const codeWords = (code: unknown) => codeInWords(String(code || ''))
const STATE_WORD: Record<string, string> = { pending: 'back to a bid', acknowledged: 'acknowledged', refused: 'refused' }
// D4098 wording draft for independent review. Never mark this line as a deletion.
function replacementLines(env: CommitEnvelope): Set<string> {
  const replaced = new Set<string>()
  const kept = new Set<string>()
  const cells: { pid: string; date: string; before: WarRec[]; after: WarRec[] }[] = []
  for (const c of env.changes) {
    if (c.collection !== 'lw.cell') continue
    const before: WarRec[] = Array.isArray(c.before) ? c.before : []
    const after: WarRec[] = Array.isArray(c.after) ? c.after : []
    for (const r of after) kept.add(r.id)
    if (before.some(r => r.kind === 'request' && r.state === 'refused')) cells.push({ ...cellParts(String(c.id)), before, after })
  }
  if (!cells.length) return replaced
  const hours = new Map<string, { before: Win[]; after: Win[] }>()
  const unit = env.stamp?.lw ?? lwUnitNow() ?? UNIT
  // A direct approval files the refusal itself. All other doors count the new
  // hours for each person in the final input, including a tail after midnight.
  for (const c of env.changes) {
    if (env.type === 'lw.decide' || c.collection !== 'inputs' || c.id === '__order') continue
    for (const side of ['before', 'after'] as const) {
      const row = c[side] as WarInput | undefined
      if (!row || !isLeave(row.type)) continue
      for (const line of inputPeople([row])) for (const [date, contribution] of contribsOfInput(line)) {
        // Match leaveReplacements: another war's approval held no hours here.
        if (contribution.lwU && contribution.lwU !== unit) continue
        const key = `${line.person}|${date}`
        const day = hours.get(key) ?? { before: [], after: [] }
        day[side].push(...winsOf(contribution))
        hours.set(key, day)
      }
    }
  }
  for (const { pid, date, before, after } of cells) {
    const day = hours.get(`${pid}|${date}`)
    const leave = day ? addedLeaveHours(day.after, day.before) : []
    const gone = replacedRefusals(before, after, leave).filter(r => !kept.has(r.id))
    if (!gone.length) continue
    for (const r of gone) replaced.add(r.id)
    const code = gone.map(r => codeWords(r.code)).join(' / ')
    logAction(null, `Leave War · ${cs(pid)} · ${code} ${dayWord(date)}: refused ${gone.length === 1 ? 'bid' : 'bids'} replaced by new leave`, { date, sect: 'abs', sub: pid })
  }
  return replaced
}

function warLines(env: CommitEnvelope, approvedFor: Set<string>, backToBid: Set<string>, replaced: Set<string>): void {
  type R = { rec: any; pid: string; date: string }
  const gone = new Map<string, R>(), came = new Map<string, R>(), both: Array<{ was: R; now: R }> = []
  for (const c of env.changes) {
    if (c.collection !== 'lw.cell') continue
    const { date, pid } = cellParts(String(c.id))
    const bl: any[] = Array.isArray(c.before) ? c.before : [], al: any[] = Array.isArray(c.after) ? c.after : []
    const bm = new Map(bl.map(r => [r.id, r])), am = new Map(al.map(r => [r.id, r]))
    for (const r of bl) if (!am.has(r.id) && !replaced.has(r.id)) gone.set(r.id, { rec: r, pid, date })
    for (const r of al) if (!bm.has(r.id)) came.set(r.id, { rec: r, pid, date })
    for (const r of al) { const o = bm.get(r.id); if (o && !same(o, r)) both.push({ was: { rec: o, pid, date }, now: { rec: r, pid, date } }) }
  }
  const admin = actorIsAdmin(env.actor)
  const say = (x: R, what: string, extra: any = {}) =>
    tellDays(`Leave War · ${cs(x.pid)} · ${codeWords(x.rec.code)} ${dayWord(x.date)}${what ? ': ' + what : ''}`.replace('  ', ' '), { date: x.date, sect: 'abs', sub: x.pid, ...extra })
  /* a MEMBER WITHDRAWING HIS OWN PENDING BID (the Leave War overhaul's M4, 8.4 — the admin's "Also since you last looked"
     lists it, and this line is the only record of it: the request itself is gone). Not a decision, so it was never a line;
     it is one now, marked `fld: 'withdrawn'` and carrying the bid's code in `itype` (a war line has no input, so that field
     is otherwise unused), so leavewar/sync.ts alsoSince can find it by its mark and never by its words. A re-typed kind on
     the same day (the old request goes, a new one comes) is no withdrawal. */
  const actorPid = env.actor && env.actor.personId != null ? String(env.actor.personId) : null
  const cameOn = new Set([...came.values()].filter(x => x.rec.kind === 'request').map(x => `${x.pid}|${x.date}`))
  /* WHAT A BID BECAME IS ASKED OF THE BODY THAT RE-FILED IT (leavewar/state/moved.ts), never guessed from what else arrived: LL
     (AM) and LL (PM) typed over by one whole day are both that one bid now. The first guess took it, and the second half was told
     as deleted, which nobody had done (a blind read, 23 Dec 26) */
  const requests = new Map([...came, ...both.map(x => [x.now.rec.id, x.now] as const)].filter(([, x]) => x.rec.kind === 'request'))
  const answered = new Set<string>()
  /* a request that left one day and reached another is a MOVE (the record keeps its id) */
  for (const [id, g] of gone) {
    const c = came.get(id)
    if (c && g.rec.kind === 'request') { came.delete(id); say(c, `moved from ${dayWord(g.date)}`, { wdate: g.date, fld: 'moved', itype: String(c.rec.code || '') }); continue }
    const next = g.rec.kind === 'request' ? becameIn(env, bidRef(id), r => requests.has(r.slice(2))).map(r => requests.get(r.slice(2))!) : []
    if (next.length) {
      for (const x of next) {
        answered.add(x.rec.id)
        /* (a member re-typing his own bid is no decision) */
        if (String(x.rec.code) !== String(g.rec.code)) { if (admin || actorPid !== x.pid) say(x, 'kind changed', { fld: 'kind', itype: String(x.rec.code || ''), from: codeWords(g.rec.code), to: codeWords(x.rec.code) }) }
        else if (x.rec.state !== g.rec.state) say(x, STATE_WORD[x.rec.state] || x.rec.state)
      }
      continue
    }
    if (g.rec.kind === 'request') {
      if (approvedFor.has(`${g.pid}|${g.date}`)) continue          // approved — the Input's own line says it
      /* ITS KIND CHANGED (D1460): the old request goes and one of another code comes on the same day — one line, "kind
         changed LL → OL", never "deleted" (by an admin; a member re-typing his own bid is no decision, as before) */
      const retyped = admin ? [...came.entries()].find(([, x]) => x.rec.kind === 'request' && x.pid === g.pid && x.date === g.date && String(x.rec.code) !== String(g.rec.code)) : undefined
      if (retyped) { came.delete(retyped[0]); say(retyped[1], 'kind changed', { fld: 'kind', itype: String(retyped[1].rec.code || ''), from: codeWords(g.rec.code), to: codeWords(retyped[1].rec.code) }); continue }
      if (admin) say(g, 'deleted', { fld: 'deleted', itype: String(g.rec.code || '') })
      else if (actorPid === g.pid && g.rec.state === 'pending' && !cameOn.has(`${g.pid}|${g.date}`)) say(g, 'bid withdrawn', { fld: 'withdrawn', itype: String(g.rec.code || '') })
    }
  }
  for (const [, c] of came) {
    if (answered.has(c.rec.id)) continue
    /* a request that reappears because its approval was taken back is said by the Input's own line; a bid a member
       places is not a decision (D263 names decisions) — only a request that arrives already decided is a line */
    if (c.rec.kind === 'request') { if (!backToBid.has(`${c.pid}|${c.date}`) && c.rec.state !== 'pending') say(c, STATE_WORD[c.rec.state] || c.rec.state); continue }
  }
  for (const { was, now } of both) {
    /* a request re-typed in place, keeping its id — the same kind line (by anyone but its own member) */
    if (now.rec.kind === 'request' && String(was.rec.code) !== String(now.rec.code) && (admin || actorPid !== now.pid))
      say(now, 'kind changed', { fld: 'kind', itype: String(now.rec.code || ''), from: codeWords(was.rec.code), to: codeWords(now.rec.code) })
    if (now.rec.kind === 'request' && was.rec.state !== now.rec.state) say(now, STATE_WORD[now.rec.state] || now.rec.state)
  }
}
/* THE WAR'S RECORDS LEAVING IN A COMMAND THAT IS NOT THE WAR'S OWN. Two doors do it: an input filed over a man's bid (the
   Inputs page, the board's + Add, an edit window — leavewar/inputgate.ts replaceBids takes the clashing bid inside the
   INPUT's command; Fable P10), and a person deleted or archived (his records from that day on go inside the people
   command — Astra's final read, ASTRA-DP-FINAL-01). warLines reads only the war's own commands, so without this each left
   without a word. Each bid that left is ONE line on its day, and it says the cause only when the cause is IN the
   envelope: "an input covers it" only when an input in the same command covers that man on that day; otherwise
   plainly "bid removed". What arrives (the half of a bid an input kept, a notice) is not a decision and says nothing; a
   credit the schedule earned (`oil: 'auto'`) is never a line. An OIL award that leaves (a person deleted) is a LEDGER
   entry now, and says so through `ledgerLines`, on its own day ([OIL-AWARD-IS-A-GRANT]). */
function crossLines(env: CommitEnvelope, replaced: Set<string>): void {
  /* (asked of each input's span, never listed day by day: an input may run to 31 Dec 9999) */
  const over = new Map<string, Run[]>()
  const covered = (pid: string, d: string) => (over.get(pid) ?? []).some(r => r[0] <= d && d <= r[1])
  for (const c of env.changes) {
    if (c.collection !== 'inputs' || c.id === '__order' || !c.after) continue
    /* everyone the input names (one record an input, with the list of its people — the one-rule build, step 2) */
    const run = runOf(spanOf(c.after))
    if (run) for (const p of idsOf(c.after).map(String)) { const rs = over.get(p); if (rs) rs.push(run); else over.set(p, [run]) }
  }
  for (const c of env.changes) {
    if (c.collection !== 'lw.cell') continue
    const { date, pid } = cellParts(String(c.id))
    const bl: any[] = Array.isArray(c.before) ? c.before : [], al: any[] = Array.isArray(c.after) ? c.after : []
    const am = new Set(al.map(r => r.id))
    /* a request of his still on the day (the half of a bid an input kept) — then the bid is not gone from his list, and no
       struck line is drawn over the half that stands */
    const kept = al.some(r => r && r.kind === 'request')
    for (const r of bl) {
      if (am.has(r.id) || replaced.has(r.id)) continue
      const what = r.kind === 'request' ? (covered(pid, date) ? 'bid taken away — an input covers it' : 'bid removed') : ''
      /* …each with the machine mark his person window strikes it through by, its code with its half ('*LL'), so the struck
         line is rebuilt as the bid was (THE MACHINE MARKS, below; the code read's 2, 29 Oct 26) */
      const mark = kept ? {} : { fld: 'deleted', itype: String(r.code || '') }
      if (what) logAction(null, `Leave War · ${cs(pid)} · ${codeWords(r.code)} ${dayWord(date)}: ${what}`.replace('  ', ' '), { date, sect: 'abs', sub: pid, ...mark })
    }
  }
  /* …and a bid taken out of ANOTHER squadron's stored war, through the second store (leavewar/state/foreign.ts — A3: the
     master's Archive or Delete of a 149 man with 142's war loaded): one record a row, carrying its man and day, told in
     that squadron's history, the same words (job 2, 19 Nov 26 — Astra's 4; D337) */
  for (const c of env.changes) {
    if (c.collection !== 'lwx.rec') continue
    const r: any = c.before
    if (!r || typeof r !== 'object' || c.after != null || r.kind !== 'request') continue
    const pid = String(r.pid ?? ''), date = String(r.date ?? '')
    if (!pid || !date) continue
    const what = covered(pid, date) ? 'bid taken away — an input covers it' : 'bid removed'
    logAction(null, `Leave War · ${cs(pid)} · ${codeWords(r.code)} ${dayWord(date)}: ${what}`.replace('  ', ' '), { date, sect: 'abs', sub: pid, unit: split(String(c.id)).unit || undefined, fld: 'deleted', itype: String(r.code || '') })
  }
}
/* D263 — approving or taking back part of a leave can split one Input or join several.
   Compare each person's leave of each kind by half-days (D1145, D1146). A morning can
   move or be approved while the same kind of leave stays in the afternoon. Move itself
   knows all the days it carried, even those covered both before and after. */
type WarInputs = { said: Set<Change>; approvedFor: Set<string>; backToBid: Set<string> }

function halvesOf(inp: WarInput | undefined, man: string): Set<string> {
  const halves = new Set<string>()
  if (!inp) return halves
  for (const line of inputPeople([inp])) {
    if (String(line.person) !== man) continue
    for (const [date, k] of contribsOfInput(line)) {
      if (k.spill) continue
      const portion = portionOf(k.win)
      if (portion !== 'pm') halves.add(`${date}|am`)
      if (portion !== 'am') halves.add(`${date}|pm`)
    }
  }
  return halves
}

/* ---- WHAT AN ABSENCE SAYS: ITS REMARK, ITS TILL DATE, ITS DOCUMENTS (D263) ----
   One subject for every door: a man's run of days, and what it says. A record only carries the words. */
type Said = { type?: unknown; remarks?: unknown; till?: unknown; docIds?: unknown; docId?: unknown; bid?: boolean }
export const docSet = (r: Said) => [...new Set(rowDocIds(r))].sort()
/* a bid keeps "till 11 Feb" as a person typed it, and a leave cuts it out, the app printing that date from its own days (D948,
   leavewar/ui/wordskeeper.ts asKept). So a bid's remark is read as it is kept, and against a leave as the leave would keep it:
   approving "Trip till 11 Feb" changes nobody's words */
const remarkOf = (r: Said, asBid = r.bid) => (asBid ? String(r.remarks ?? '').trim() : remarksTyped(r.remarks, r))
export const WORDS: ReadonlyArray<{ name: string; turned: (b: Said, a: Said) => boolean; read: (r: Said) => string }> = [
  /* as typed: one saved with its date in it before D948, saved again without, is no change of remarks */
  { name: 'remarks', turned: (b, a) => { const bids = !!b.bid && !!a.bid; return remarkOf(b, bids) !== remarkOf(a, bids) }, read: r => remarkOf(r) || '—' },
  /* the tick (D953). A date or kind change that flips its default says so in its own line (dates, type), so this one is
     written where the default held, or where the save turned it against the new default as well (tillTurned) */
  { name: 'till date', turned: tillTurned, read: r => (tillShown(r) ? 'shown' : 'hidden') },
  /* which files, never their order: a leave joined to another keeps the other's order */
  { name: 'documents', turned: (b, a) => !same(docSet(b), docSet(a)), read: r => docsWords(docSet(r).length) },
]
/* …and a waiting or refused bid says all three as a leave does, whoever changes them (its documents his D3247, its remark and
   its tick his D4417). A bid placed was nothing before, so it tells nothing. */

/* ONE RECORD THAT HOLDS A MAN'S DAYS, as it was before the command or is after it: an input (`inp`), or a request on the war
   (its one day, `pid`, `code`). Days are one run. */
type Held = { ref: string; run: Run; says: Said; inp: any | null; pid: string; code: string }
const heldInput = (id: unknown, r: any): Held | null => {
  const run = runOf(spanOf(r))
  return run && { ref: inputRef(id), run, says: r, inp: r, pid: '', code: '' }
}
const heldBid = (pid: string, date: string, r: any): Held => ({
  ref: bidRef(r.id), run: [date, date], pid, code: String(r.code || ''), inp: null,
  says: { type: String(r.code || '').replace(/[*]/g, ''), remarks: r.remarks, till: r.till, docIds: r.docIds, bid: true },
})
const requestsIn = (list: unknown): any[] => (Array.isArray(list) ? list.filter((r: any) => r && r.kind === 'request') : [])
/* the days two lists of runs share, and what is left of one without the other */
const shared = (rs: readonly Run[], x: Run): Run[] => rs.flatMap((r): Run[] => {
  const a = r[0] > x[0] ? r[0] : x[0], b = r[1] < x[1] ? r[1] : x[1]
  return a <= b ? [[a, b]] : []
})
const without = (rs: readonly Run[], x: Run): Run[] => rs.flatMap((r): Run[] => x[1] < r[0] || x[0] > r[1] ? [r] : [
  ...(r[0] < x[0] ? [[r[0], prevIso(x[0])] as const] : []), ...(x[1] < r[1] ? [[nextIso(x[1]), r[1]] as const] : []),
])

type WordLine = { was: Held; now: Held; name: string; from: string; to: string; label: string; runs: Run[]; stands: Run[]; ids: Map<string, string> }
/* the half of the day a words line is about: the part the old record and the new one share. A morning joined into a whole day
   is still the morning whose remark changed. Set hours are neither half, and give none (D4419) */
const cutOf = (x: Held) => (x.inp ? leaveCut(x.inp) : x.code.startsWith('*') ? 'am' : x.code.endsWith('*') ? 'pm' : null)
function halfShared(was: Held, now: Held): LeaveHalf {
  const b = cutOf(was), a = cutOf(now)
  return a === 'hours' ? null : a ?? (b === 'hours' ? null : b)
}
/* EACH OLD PART IS ASKED WHAT STANDS FOR IT NOW, and its old words are told against that part's new ones, on the days the old
   part had. Two answers and no other: the same record, where it still holds his days; and what the body that re-filed it said
   it became (leavewar/state/moved.ts). Nothing is followed by its hours, its half or its kind: round 15 did, four times over,
   and told remarks nobody had changed. A part re-filed without a word is not compared at all: its coming and going have lines
   of their own, and those are true. */
function wordLines(env: CommitEnvelope): void {
  const before: Held[] = [], after = new Map<string, Held>()
  for (const c of env.changes) {
    if (c.collection === 'inputs' && c.id !== '__order') {
      const b = heldInput(c.id, c.before), a = heldInput(c.id, c.after)
      if (b) before.push(b)
      if (a) after.set(a.ref, a)
    } else if (c.collection === 'lw.cell') {
      const { date, pid } = cellParts(String(c.id))
      for (const r of requestsIn(c.before)) before.push(heldBid(pid, date, r))
      for (const r of requestsIn(c.after)) { const a = heldBid(pid, date, r); after.set(a.ref, a) }
    }
  }
  const moves = movedIn(env)
  const his = (x: Held, man: string) => (x.inp ? holds(x.inp, man) : x.pid === man)
  const lines = new Map<string, WordLine>()

  const tell = (was: Held, now: Held, runs: readonly Run[]) => {
    for (const w of WORDS) {
      if (!w.turned(was.says, now.says)) continue
      const from = w.read(was.says), to = w.read(now.says), inp = now.inp ?? was.inp
      const sub = inp ? String(leadOf(inp) ?? '') : was.pid
      /* one man's days of one kind of absence, changed the same way, are one line whichever records held them, but never a
         morning's and an afternoon's together (D4419: the line says its half); any other input's line is its own (two
         meetings of one morning) */
      const half = halfShared(was, now), label = inp ? labelWithHalf(inp, half) : codeInWords(now.code.replace(/[*]/g, ''), false, half)
      const which = !inp ? 'bid' : warVisible(inp.type) ? `${whoOf(inp)} ${aboutOf(was.inp, inp).now.join()}` : now.ref
      const key = JSON.stringify([which, label, sub, w.name, from, to])
      let l = lines.get(key)
      if (!l) lines.set(key, l = { was, now, name: w.name, from, to, label, runs: [], stands: [], ids: new Map() })
      l.runs.push(...runs)
      l.stands.push(now.run)
      /* the inputs it names hold his days after the press; the one that held them before, only if it is gone or his still */
      const first = runs.reduce((d, r) => (r[0] < d ? r[0] : d), was.run[1])
      const itself = after.get(was.ref)
      for (const x of [now, ...(was.inp && (!itself || holds(itself.inp, sub)) ? [was] : [])]) {
        const id = x.inp && x.ref.slice(2)
        if (id && !(l.ids.get(id)! <= first)) l.ids.set(id, first)
      }
    }
  }

  for (const was of before) {
    const men = was.inp ? idsOf(was.inp).map(String) : [was.pid]
    const same = after.get(was.ref)
    const next = becameIn(env, was.ref, r => after.has(r)).map(r => after.get(r)!)
    if (!same && !next.length) continue
    for (const man of men.length ? men : ['']) {
      /* (an input handed to another man is the same input, told of him who holds it now) */
      const still = same && (his(same, man) || !men.some(m => his(same, m))) ? same : null
      const pieces = next.filter(x => his(x, man))
      let left: Run[] = [was.run]
      const take = (x: Held, rs: readonly Run[]) => { if (rs.length) tell(was, x, rs); for (const r of rs) left = without(left, r) }
      /* a Move says where each day went: told on the day it left, of the record that holds the day it landed on */
      for (const m of moves) if (was.inp && m.personId === man && m.type === String(was.inp.type)) {
        const x = [...pieces, ...(still ? [still] : [])].find(y => y.inp && y.run[0] <= m.to && m.to <= y.run[1])
        if (x) take(x, shared(left, [m.from, m.from]))
      }
      if (still) take(still, shared(left, still.run))
      for (const x of pieces) take(x, shared(left, x.run))
      /* its days changed and nothing in their place: the same record, wherever it is now */
      if (still) take(still, left)
    }
  }

  for (const l of lines.values()) {
    const inp = l.now.inp ?? l.was.inp, days = daysAt(joinRuns(l.runs)), words = { from: l.from, to: l.to }
    if (!inp) { tellDays(on => `Leave War · ${cs(l.was.pid)} · ${l.label} ${runsText(on)} · ${l.name}`, { sect: 'abs', sub: l.was.pid, ...days, ...words }); continue }
    /* those there now first, then by their first day */
    const ids = [...l.ids].sort((p, q) => +after.has(inputRef(q[0])) - +after.has(inputRef(p[0])) || (p[1] < q[1] ? -1 : 1)).map(([id]) => id)
    tellDays(on => `${whoOf(inp)} · ${l.label} ${runsText(on)} · ${l.name}`, { ...lineAbout(ids[0]!, l.was.inp, l.now.inp), iids: ids, ...days, ...words }, aboutOf(l.was.inp, inp), joinRuns(l.stands))
  }
}

/* Losing one half and gaining the other on the same day is an edit in place.
   Leave that day to the Input's own line. */
function lostOnly(days: Set<string>, before: Set<string>, after: Set<string>): string[] {
  return [...days].filter(day => {
    const am = `${day}|am`, pm = `${day}|pm`
    const lost = (before.has(am) && !after.has(am)) || (before.has(pm) && !after.has(pm))
    const gained = (after.has(am) && !before.has(am)) || (after.has(pm) && !before.has(pm))
    return lost && !gained
  }).sort()
}

function warInputLines(env: CommitEnvelope): WarInputs {
  const res: WarInputs = { said: new Set(), approvedFor: new Set(), backToBid: new Set() }
  const came = new Map<string, string>()
  for (const c of env.changes) {
    if (c.collection !== 'lw.cell') continue
    const { date, pid } = cellParts(String(c.id))
    const bl: any[] = Array.isArray(c.before) ? c.before : [], al: any[] = Array.isArray(c.after) ? c.after : []
    const had = new Set(bl.map(r => r.id))
    for (const r of al) if (r.kind === 'request' && !had.has(r.id)) came.set(`${pid}|${date}`, String(r.state))
  }
  type Group = {
    p: string
    t: string
    was: Set<string>
    now: Set<string>
    wasH: Set<string>
    nowH: Set<string>
    set: { was: Map<string, Set<string>>; now: Map<string, Set<string>> }
    whole: { was: Set<string>; now: Set<string> }
    changes: Array<{ c: Change; b: string[]; a: string[]; same: boolean }>
  }
  const groups = new Map<string, Group>()
  const daysOf = (halves: Set<string>) => [...new Set([...halves].map(h => h.slice(0, 10)))]
  for (const c of env.changes) {
    if (c.collection !== 'inputs' || c.id === '__order') continue
    const before = c.before as WarInput | undefined
    const after = c.after as WarInput | undefined
    const ref = after ?? before
    /* a course or an overseas duty filed on the war is no decision of the war's (F1, above): it keeps its own line */
    if (!ref || !warsOwn(ref)) continue
    /* whose leave it is: the record's one person, in either stored shape (leave is always one person's) */
    const man = String(leadOf(ref) ?? '')
    if (!man) continue
    const k = `${man}|${ref.type}`
    let g = groups.get(k)
    if (!g) {
      g = { p: man, t: ref.type, was: new Set(), now: new Set(), wasH: new Set(), nowH: new Set(), set: { was: new Map(), now: new Map() }, whole: { was: new Set(), now: new Set() }, changes: [] }
      groups.set(k, g)
    }
    const wasH = halvesOf(before, man), nowH = halvesOf(after, man)
    const b = daysOf(wasH), a = daysOf(nowH)
    const same = wasH.size === nowH.size && [...wasH].every(h => nowH.has(h))
    g.changes.push({ c, b, a, same })
    for (const day of b) g.was.add(day)
    for (const day of a) g.now.add(day)
    for (const h of wasH) g.wasH.add(h)
    for (const h of nowH) g.nowH.add(h)
    /* (the halves a leave of set hours is counted as, and never took: by the hours it has) */
    const setIn = (m: Map<string, Set<string>>, inp: unknown, hs: Set<string>) => { const t = leaveHours(inp as any); if (t) for (const h of hs) { const x = m.get(h); if (x) x.add(t); else m.set(h, new Set([t])) } }
    setIn(g.set.was, before, wasH)
    setIn(g.set.now, after, nowH)
    /* (…and the days one record held whole, not a morning's leave and an afternoon's side by side) */
    for (const d of b) if (wasH.has(`${d}|am`) && wasH.has(`${d}|pm`)) g.whole.was.add(d)
    for (const d of a) if (nowH.has(`${d}|am`) && nowH.has(`${d}|pm`)) g.whole.now.add(d)
  }
  for (const g of groups.values()) {
    const told = env.type === 'lw.move' ? movedIn(env).filter(m => m.personId === g.p && m.type === g.t) : []
    const gone = lostOnly(g.was, g.wasH, g.nowH)
    const fresh = lostOnly(g.now, g.nowH, g.wasH)
    if (!gone.length && !fresh.length && !told.length) continue
    gone.forEach(d => res.backToBid.add(`${g.p}|${d}`))
    fresh.forEach(d => res.approvedFor.add(`${g.p}|${d}`))
    /* Point the decision at the record holding the landing days (R3-01), and keep the
       other records of the decision with it (R3-02). A remark, till date or document
       changed beside it keeps its own line: wordLines. */
    const changed = g.changes.filter(x => !x.same)
    for (const x of changed) res.said.add(x.c)
    const holds = (side: 'a' | 'b', ds: string[]) => {
      const want = new Set(ds)
      const matches = (x: Group['changes'][number]) => x[side].some(d => want.has(d))
      const x = changed.find(matches) ?? g.changes.find(matches)
      return x ? String(x.c.id) : ''
    }
    /* WHICH HALF EACH DAY OF IT IS (D4419): the half it lost or gained, or, of a day the piece only passed over, the half it
       has there; both, of two half-day leaves on one day. Different halves are told apart, a line each, and one decision that
       is all one half is one line. A leave of set hours is told by its hours, two of one morning a line each (his D4434) */
    type Part = 'am' | 'pm' | '' | `${number}:${string}`
    const partsIn = (d: string, side: 'was' | 'now'): Part[] => {
      const mine = side === 'was' ? g.wasH : g.nowH, other = side === 'was' ? g.nowH : g.wasH
      const all = (['am', 'pm'] as const).filter(p => mine.has(`${d}|${p}`)), turned = all.filter(p => !other.has(`${d}|${p}`))
      const ps = turned.length ? turned : all
      const hours = ps.flatMap(p => [...(g.set[side].get(`${d}|${p}`) ?? [])]) as Part[]
      if (!hours.length && (!ps.length || (ps.length === 2 && g.whole[side].has(d)))) return ['']
      return [...new Set([...hours, ...ps.filter(p => !g.set[side].has(`${d}|${p}`))])]
    }
    type Days = { part: Part; was: string[]; now: string[] }
    const parts = new Map<Part, Days>()
    const partOf = (part: Part): Days => { let x = parts.get(part); if (!x) parts.set(part, x = { part, was: [], now: [] }); return x }
    /* (Move names each day it carried, and by what: its hours, else its half by its code) */
    if (told.length) for (const m of told) { const x = partOf((m.hours ?? (m.code.startsWith('*') ? 'am' : m.code.endsWith('*') ? 'pm' : '')) as Part); x.was.push(m.from); x.now.push(m.to) }
    else {
      // Without Move's dates, include the whole of each new piece that reached a fresh day.
      const isFresh = new Set(fresh), both = gone.length && fresh.length
      const landed = both ? g.changes.filter(x => !x.c.before && x.a.some(d => isFresh.has(d))) : []
      const toDays = [...new Set([...fresh, ...landed.flatMap(x => x.a)])]
      for (const d of toDays) for (const h of partsIn(d, 'now')) partOf(h).now.push(d)
      for (const d of new Set([...gone, ...(both ? toDays.filter(d => g.was.has(d)) : [])])) for (const h of partsIn(d, 'was')) partOf(h).was.push(d)
    }
    const code = (x: Days) => (x.part === 'am' || x.part === 'pm' ? codeInWords(g.t, false, x.part) : withPart(codeInWords(g.t, false, null), null, x.part))
    const say = (days: Pick<Days, 'was' | 'now'>, text: string, more: TellAt = {}) => {
      const landing = days.now.length > 0, iid = landing ? holds('a', days.now) : holds('b', days.was)
      const on = { a: new Set(days.now), b: new Set(days.was) }
      const its = parts.size < 2 ? changed : changed.filter(x => x.a.some(d => on.a.has(d)) || x.b.some(d => on.b.has(d)))
      const iids = its.map(x => String(x.c.id))
      if (iids.includes(iid)) {
        iids.splice(iids.indexOf(iid), 1)
        iids.unshift(iid)
      }
      const now = dayRuns(days.now), was = dayRuns(days.was)
      tellDays(`${cs(g.p)} · ${text}`, { iid, iids, sect: 'abs', sub: g.p, itype: g.t, ...(landing ? daysAt(now, was) : daysAt(was)), ...more })
    }
    const text = (ds: string[]) => runsText(dayRuns(ds))
    /* a leave that left as one half and landed as another (a morning moved to an afternoon): one line, each end by its own */
    const left = [...parts.values()].filter(x => !x.was.length || !x.now.length)
    const odd = left.some(x => x.was.length) && left.some(x => x.now.length) ? left : []
    if (odd.length) {
      const ends = (side: 'was' | 'now') => odd.filter(x => x[side].length).map(x => `${code(x)} ${text(x[side])}`).join(', ')
      say({ was: odd.flatMap(x => x.was), now: odd.flatMap(x => x.now) }, `moved on the Leave War · ${ends('was')} → ${ends('now')}`, { fld: 'moved' })
    }
    const saidAsOne = new Set(odd)
    for (const x of parts.values()) {
      if (saidAsOne.has(x)) continue
      if (x.was.length && x.now.length) say(x, `${code(x)} moved on the Leave War · ${text(x.was)} → ${text(x.now)}`, { fld: 'moved' })
      else if (x.was.length) {
        const st = x.was.map(d => came.get(`${g.p}|${d}`)).find(s => s != null)
        say(x, st != null ? `${code(x)} approval taken back — ${STATE_WORD[st] || st} · ${text(x.was)}` : `${code(x)} approved leave deleted on the Leave War · ${text(x.was)}`,
          { fld: st != null ? 'back' : 'deleted' })
      } else say(x, `${code(x)} approved on the Leave War · ${text(x.now)}`)
    }

  }
  return res
}
/* A POSTING, set, changed or taken back on the war (Fable's final read, F4 — an admin's decision, D229, whose maker D169
   wants seen). The war keeps each man's window in the squadron (`from` his first day, `to` his last — the posting-out
   date he typed is the day after it), so the lines are that window's changes: "posting out 14 Oct · Overseas Sqn",
   "posting out changed · 14 Oct → 21 Oct", "posting out taken back", and the same for a posting in. On the day it
   RUNS the posting pass does it — no person, so no line. A man archived, restored or deleted in the same command is
   said by his Quals line ("archived", "deleted") and his window's change is part of that act, so it says nothing more
   (one act, one line). */
const OUTCOME_WORD: Record<string, string> = { overseas: 'Overseas Sqn', delete: 'Delete', sans: 'SANS', none: 'no outcome' }
function postoutLines(c: Change, env: CommitEnvelope): void {
  /* a person's own act on Admin → Users — Archive, Restore, Delete — is said by his Quals line ("archived", "deleted");
     his window's change is part of it (one act, one line). The Leave War's posting doors are the posting command
     (`lw.postout` — setting one, moving it, taking it back, before or after it ran: Astra's read of the fixes, 02), and
     there the posting line is the one line (personLines leaves out what the posting made) */
  if (env.type === 'person.archive' || env.type === 'person.restore' || env.type === 'person.delete') return
  /* one man's window per change since the war's records went into rows ([DB-READINESS] group A, phase 3 — its id is his
     person id); a change of the whole map, from before that shape, is still read man by man */
  const whole = c.id === 'all'
  const wrap = (v: unknown): any => (v && typeof v === 'object' ? (whole ? v : { [String(c.id)]: v }) : {})
  const bm: any = wrap(c.before), am: any = wrap(c.after)
  /* a man MADE in the same command (Add a person with his post-in date) is said by "added to the roster" */
  const quiet = new Set<string>()
  for (const x of env.changes) if (x.collection === 'people' && !x.before) quiet.add(String(x.id))
  for (const pid of new Set([...Object.keys(bm), ...Object.keys(am)])) {
    if (quiet.has(pid)) continue
    /* a Leave War line, keeping WHOSE it is and WHAT it is by id — the changes window files it under "Leave War · <him>"
       by these, never by its words ([CHG-BY-ITEM]; Fable F3, Astra 05) */
    const at = (d: string, extra: any = {}) => ({ date: d, sect: 'abs', sub: pid, fld: 'posting', ...extra })
    const b: any = bm[pid] || {}, a: any = am[pid] || {}
    const name = `Leave War · ${cs(pid)}`
    const bOut = b.to ? nextIso(String(b.to)) : null, aOut = a.to ? nextIso(String(a.to)) : null
    const aWord = OUTCOME_WORD[String(a.poOutcome || '')] || ''
    if (bOut !== aOut) {
      if (!bOut && aOut) logAction(null, `${name} · posting out ${dayWord(aOut)}${aWord ? ' · ' + aWord : ''}`, at(aOut))
      else if (bOut && !aOut) logAction(null, `${name} · posting out taken back · ${dayWord(bOut)}`, at(bOut))
      else if (bOut && aOut) logAction(null, `${name} · posting out changed · ${dayWord(bOut)} → ${dayWord(aOut)}${aWord ? ' · ' + aWord : ''}`, at(aOut, { wdate: bOut }))
    } else if (aOut && String(b.poOutcome || '') !== String(a.poOutcome || '')) {
      logAction(null, `${name} · posting out ${dayWord(aOut)} · outcome`, at(aOut, { from: OUTCOME_WORD[String(b.poOutcome || '')] || '—', to: aWord || '—' }))
    }
    const bIn = b.from ? String(b.from) : null, aIn = a.from ? String(a.from) : null
    if (bIn !== aIn) {
      if (!bIn && aIn) logAction(null, `${name} · posting in ${dayWord(aIn)}`, at(aIn))
      else if (bIn && !aIn) logAction(null, `${name} · posting in taken back · ${dayWord(bIn)}`, at(bIn))
      else if (bIn && aIn) logAction(null, `${name} · posting in changed · ${dayWord(bIn)} → ${dayWord(aIn)}`, at(aIn, { wdate: bIn }))
    }
  }
}
function ledgerLines(c: Change, unit?: string): void {
  /* ONE ENTRY PER CHANGE since the ledger went into small pieces ([OIL-AWARD-IS-A-GRANT], 29 Sep 26); an array is still
     read, entry by entry, so a change from before that shape says the same */
  const bl: any[] = Array.isArray(c.before) ? c.before : c.before ? [c.before] : []
  const al: any[] = Array.isArray(c.after) ? c.after : c.after ? [c.after] : []
  const bm = new Map(bl.map(r => [r.id, r])), am = new Map(al.map(r => [r.id, r]))
  const award = (e: any) => e && e.counter === 'oil' && +e.amount > 0
  const iso = (d: any) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
  /* (another squadron's stored war, through the second store, names its squadron — `unit`, job 2's Astra 4) */
  const at = (e: any) => ({ date: iso(e.date) ? e.date : localToday(), sect: 'abs', sub: String(e.personId || ''), ...(unit ? { unit } : {}) })
  /* AN OIL AWARD reads as it always did in the changes window — "Leave War · <him> · FO 9 Feb: OIL award given by …" —
     whichever door gave it, now with what it is worth (the amount, never worked back from its FO / HO label); any other
     entry by its counter as the app names it — OIL, ANNUAL, CCL … (D25: OIL) */
  const head = (e: any) => award(e)
    ? `Leave War · ${cs(e.personId)} · ${+e.amount === 0.5 ? 'HO' : 'FO'}${iso(e.date) ? ' ' + dayWord(e.date) : ''}`
    : `Leave War · ${cs(e.personId)} · ${String(e.counter || '').toUpperCase()} ${+e.amount > 0 ? '+' : ''}${e.amount}${iso(e.date) ? ' ' + dayWord(e.date) : ''}${e.reason ? ' — ' + e.reason : ''}`
  const worth = (e: any) => `${e.amount} ${+e.amount === 1 ? 'day' : 'days'}${e.reason ? ' — ' + e.reason : ''}${e.givenBy ? ' (given by ' + e.givenBy + ')' : ''}${iso(e.date) ? ' · ' + dayWord(e.date) : ''}`
  for (const e of al) {
    const o = bm.get(e.id)
    if (!o) logAction(null, award(e) ? `${head(e)}: OIL award given${e.givenBy ? ' by ' + e.givenBy : ''} · ${e.amount} ${+e.amount === 1 ? 'day' : 'days'}` : `${head(e)}: given`, at(e))
    /* a correction moved to another day shows on the day it left too (Fable F8; an award's day never moves — D260) */
    else if (!same(o, e)) logAction(null, award(e) ? `${head(e)}: OIL award changed` : `${head(e)}: changed`, { ...at(e), from: award(o) ? worth(o) : head(o), to: award(e) ? worth(e) : head(e), ...(o.date !== e.date && iso(o.date) ? { wdate: o.date } : {}) })
  }
  for (const e of bl) if (!am.has(e.id)) logAction(null, award(e) ? `${head(e)}: OIL award taken away` : `${head(e)}: taken away`, at(e))
}

/* ---- a note on the planning calendar (D710, 9 Oct 26 — confirmed 18 Oct 26) ----
   A note (state/plan.ts PLANPUCKS — its words and the people it carries, D684) had no line here at all, so the list a
   delete leaves of what it took away (D337) could not name a note the man was taken off, and a note changed by hand left
   no trace. One line a change, led by the note itself — its words, or "Note of people" where it has none — on its day. */
const noteName = (n: any) => { const t = String((n && n.text) || '').replace(/\s+/g, ' ').trim(); return t ? `Note “${t.slice(0, 60)}”` : 'Note of people' }
const csOf = (id: string) => (PEOPLE as any)[id]?.cs || id
function noteLines(c: Change): void {
  const b: any = c.before, a: any = c.after
  const n = a || b
  if (!n) return
  /* filed under "The day" by its own words (the fresh read of the night, 1): a `sub` would make the changes window read
     it as a man's Leave War item (changesmodel.ts itemOf) */
  const at = { date: String(n.date || ''), sect: 'day' }
  const item = noteName(b || a)
  if (!b) { logAction(null, `${noteName(a)} · added`, at); return }
  if (!a) { logAction(null, `${item} · taken away`, at); return }
  if (String(b.text || '') !== String(a.text || '')) logAction(null, `${item} · words`, { ...at, from: String(b.text || ''), to: String(a.text || '') })
  if (b.date !== a.date) logAction(null, `${item} · moved`, { ...at, from: String(b.date || ''), to: String(a.date || '') })
  const was = new Set<string>((b.ids || []).filter(Boolean)), now = new Set<string>((a.ids || []).filter(Boolean))
  for (const id of was) if (!now.has(id)) logAction(null, `${item} · ${csOf(id)} taken off`, at)
  for (const id of now) if (!was.has(id)) logAction(null, `${item} · ${csOf(id)} added`, at)
}

/* ---- a person's leave figures, his grade, the grades list and the lock (M5a — the build spec §3, B6, reading 8) ---- */
/* a figure as the Leave War writes it: whole, or a half .5 (D1246) */
const figWord = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? String(Math.round(n * 2) / 2) : '')
const isoDay = (d: unknown) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : localToday())
type BalNote = { k?: string; from?: { amount?: number; cf?: number } | null; to?: { amount?: number; cf?: number } }
function balanceLines(c: Change, env: CommitEnvelope): void {
  if (!c.after) return                       // a typed figure is only ever deleted by an Undo, which writes its own line
  const id = String(c.id), i = id.lastIndexOf(':')
  const pid = id.slice(0, i), kind = id.slice(i + 1)
  const a: any = c.after
  let note: BalNote = {}
  try { note = JSON.parse(env.detail || 'null') || {} } catch { /* a command with no note: read the record itself */ }
  /* the figures come from the SAVED ROW, never the caller's note (the security read's finding 2): "to" always the row;
     "from" — the running figure before the save, which the store writes into the note itself — only when the note's
     "to" is this row, else the line has no "from" */
  const to = { amount: a.amount, ...(typeof a.cf === 'number' ? { cf: a.cf } : {}) }
  const agrees = !!note.to && note.to.amount === to.amount && (note.to.cf ?? null) === ((to as any).cf ?? null)
  const from = agrees ? note.from ?? null : null
  const at = (extra: any = {}) => ({ date: isoDay(a.day), sect: 'abs', sub: pid, fld: 'balance', itype: kind, ...extra })
  const head = `Leave War · ${cs(pid)} · `
  const cfMoved = kind === 'LVE' && typeof to.cf === 'number' && (from ? (from.cf ?? 0) !== to.cf : to.cf !== 0)
  /* the figure's line — always but where the save changed only its carried-forward part (then that line alone) */
  if (!from) logAction(null, `${head}${kind} balance →`, at({ to: figWord(to.amount) }))
  else if (from.amount !== to.amount || !cfMoved) logAction(null, `${head}${kind} balance`, at({ from: figWord(from.amount), to: figWord(to.amount) }))
  if (cfMoved) {
    if (from && typeof from.cf === 'number') logAction(null, `${head}${kind} carried fwd`, at({ fld: 'carried', from: figWord(from.cf), to: figWord(to.cf) }))
    else logAction(null, `${head}${kind} carried fwd →`, at({ fld: 'carried', to: figWord(to.cf) }))
  }
}
function gradeLines(c: Change, env: CommitEnvelope): void {
  if (!c.after) return
  const pid = String(c.id)
  let note: { from?: string; to?: string } = {}
  try { note = JSON.parse(env.detail || 'null') || {} } catch { /* no note: the line still says the grade changed */ }
  const hist: any[] = Array.isArray((c.after as any).hist) ? (c.after as any).hist : []
  const last = hist[hist.length - 1]
  logAction(null, `Leave War · ${cs(pid)} · Grade`, { date: isoDay(last && last.from), sect: 'abs', sub: pid, fld: 'grade', from: String(note.from ?? '—'), to: String(note.to ?? '—') })
}
/* the squadron's grades list (its note: "add Ops B", "rename Ops A → Ops B", "Senior pilot +36", "move Ops A", "delete
   Ops A") and the one lock — no man's, so filed under the day they were changed ("The day") */
function configLines(env: CommitEnvelope): void {
  if (!env.changes.some(c => c.collection === 'lw.config')) return
  if (env.type === 'lw.grades') logAction(null, `Leave grades · ${env.detail || 'changed'}`, { date: localToday(), sect: 'day' })
  if (env.type === 'lw.balLock') {
    const ch: any = env.changes.find(c => c.collection === 'lw.config')
    const on = !!(ch && ch.after && ch.after.balLock)
    logAction(null, `Balances ${on ? 'locked' : 'unlocked'} for members`, { date: localToday(), sect: 'day' })
  }
}

/* ---- Quals ---- */
const PERSON_FIELDS: Record<string, string> = {
  cs: 'callsign', q: 'CAT', seat: 'seat', pers: 'ground crew', san: 'SANS', sxo: 'SXO', archived: 'archived', deleted: 'deleted',
}
const val = (v: any) => typeof v === 'boolean' ? (v ? 'yes' : 'no') : (v == null || v === '' ? '—' : String(v))
function personLines(c: Change, env?: CommitEnvelope): void {
  const b: any = c.before, a: any = c.after, pid = String(c.id)
  /* inside the posting command the archive and the SANS tick are what the POSTING made or took back — its own line says
     it (postoutLines; Astra's read of the fixes, 02) */
  const posting = !!env && env.type === 'lw.postout'
  const byPosting = (k: string) => posting && (k === 'archived' || k === 'san')
  if (a && a.special) return
  const at = { date: localToday(), sect: 'quals' }
  /* whose it is, by id, and what it is — "Quals · <him>" in the changes window ([CHG-BY-ITEM]; Fable F3, Astra 05) */
  if (!b && a) { logAction(null, `${a.cs || pid} · added to the roster`, { ...at, sub: pid, fld: 'roster' }); return }
  if (!a || !b) return
  /* absent, false and '' are the same "not set" — a tick added then cleared is no change */
  const norm = (v: any) => (v == null || v === false || v === '') ? null : v
  const qv = (v: any) => v === 'I' ? 'I (instructor)' : val(v)
  const seen = new Map<string, { from: string; to: string; fld: string }>()
  for (const k of Object.keys(PERSON_FIELDS)) {
    if (same(norm(b[k]), norm(a[k])) || byPosting(k)) continue
    seen.set(PERSON_FIELDS[k]!, { from: val(b[k]), to: val(a[k]), fld: k })
  }
  /* a qualification tick lives in the person's `quals` (Quals' own columns, named by their heading); a tick that is
     also a flag on the person (SANS, SXO) is said once */
  /* (the reshape plan §3.2 A-ii — Quals is an own page: a tick is named by the MAN'S OWN squadron's columns, on the day the
     line is filed, never the pick's — a master admin who picked 149 read a 142 man's tick under 149's heading) */
  for (const q of qualColsOf(homeUnitOf(pid, localToday()) ?? UNIT)) {
    const x = b.quals && b.quals[q.k], y = a.quals && a.quals[q.k]
    if (same(norm(x), norm(y)) || seen.has(q.h) || byPosting(q.k)) continue
    seen.set(q.h, { from: qv(x), to: qv(y), fld: q.k })
  }
  const name = seen.has('callsign') ? val(b.cs) : (a.cs || pid)
  /* each line keeps WHOSE detail it was and WHICH, by id (sub, fld): the words carry the callsign of the day, and a later
     rename must not lose who changed it (the To go out tab reads these — ui/pendlist.ts qualsLine; Astra's final read, 03) */
  for (const [field, v] of seen) logAction(null, `${name} · ${field}`, { ...at, from: v.from, to: v.to, sub: pid, fld: v.fld })
}

/* ---- publish / withdraw ---- */
const verWord = (seq: number) => seq === 0 ? 'the Original' : `AL${seq}`
function boundaryLines(env: CommitEnvelope): void {
  const bd: any = env.boundary
  if (!bd || !Array.isArray(bd.ids)) return
  for (const id of bd.ids) {
    const { iso, seq } = parseVerId(String(id))
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue
    if (bd.kind === 'publish') logAction(null, `Published — ${verWord(seq)}`, { date: iso, sect: 'day' })
    else if (bd.kind === 'unpublish') logAction(null, `${seq === 0 ? 'The Original' : 'AL' + seq} withdrawn`, { date: iso, sect: 'day' })
  }
}

/* ---- an undo or a redo (Astra DP-04) ----
   Written at the global undo's success (undo/timeline.ts `reversed`), never on a refusal, and never by the restore's own
   command (a restore is not a person's forward change — the subscriber skips it). The days are the step's own records:
   a day of a week (`days/<wk>#<di>`), an input's span before and after, a Leave War day, an issued version's day. One
   line per run of neighbouring days, in the undo's own words ("Undo — Warden put on RU 1 back seat"). */
/* the callsign of the formation a mission-role answer belongs to, read off the LOADED week by its row id — '' when
   the answer's week is not the one on screen or the formation has none (the caller falls back to the id) */
function roleFormationName(role: RoleIdentity): string {
  if (role.weekKey !== CURWEEK) return ''
  for (const d of DAYS) for (const w of d?.waves || []) for (const f of w?.formations || []) {
    if (f?.rid === role.formationRid) return String(f.cs || '').replace(/\s+/g, ' ').trim().slice(0, 80)
  }
  return ''
}
/* the squadron a change to men of the roster is filed with: each man's own, read on the day it is asked — one squadron
   only, and only a change made of the roster alone; '' otherwise (the squadron in view) */
/* (the reshape plan §3.2 A-i: each man's squadron on the DAY THE CHANGE IS FILED, named — today as it is made; for a step
   made before this page life kept its line, the day the step was made, else today) */
function peopleLineUnit(forward: readonly Change[], iso: string): string {
  const homes = new Set<string>()
  for (const c of forward) if (c.collection === 'people' && (PEOPLE as any)[String(c.id)]) homes.add(homeUnitOf(String(c.id), iso) ?? UNIT)
  return homes.size === 1 && forward.length > 0 && forward.every(c => c.collection === 'people') ? [...homes][0]! : ''
}
/* a user's change to men of the roster: the squadron its line was filed with as it was made, by the command's sequence
   number — what its Undo and Redo are filed with (logReversed). Bounded: the oldest forgotten past the Undo's reach. */
const LINE_UNIT = new Map<number, string>()
const LINE_UNIT_CAP = 500
function keepLineUnit(env: CommitEnvelope): void {
  if (typeof env.seq !== 'number') return
  const u = peopleLineUnit(env.changes, rosterToday())
  if (!u) return
  LINE_UNIT.set(env.seq, u)
  if (LINE_UNIT.size > LINE_UNIT_CAP) LINE_UNIT.delete(LINE_UNIT.keys().next().value as number)
}
/* the local day of a moment (the step's `madeAt`) */
const dayOfMs = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
/* the words of an Undo's or a Redo's own line: here, and what the save's guard holds such a line to (state/perms.ts) */
export const reversalWords = (label: string | undefined, dir: 'undo' | 'redo'): string => `${dir === 'undo' ? 'Undo' : 'Redo'}${label ? ' — ' + label : ''}`
export function logReversed(entry: { label?: string; forward?: Change[]; madeAt?: number }, dir: 'undo' | 'redo'): void {
  /* (runs of days, never one entry a day: a step may be about an input that runs to 31 Dec 9999) */
  const spans: Run[] = []
  const days = { add: (d: unknown) => { if (typeof d === 'string') spans.push([d, d]) } }
  const addSpan = (s: Span | null) => { if (s) spans.push([s.date, s.end]) }
  for (const c of entry.forward || []) {
    const id = String(c.id)
    if (c.collection === 'insights.role') { const role=decodeRoleId(id); if(role) days.add(role.dayISO) }
    /* a day of a week — its content, or the warnings hidden on it (`sched.mutes/<wk>#<di>`, [WARN-HIDE-KEPT]) */
    if (c.collection === 'days' || c.collection === 'sched.mutes') { const [wk, di] = id.split('#'); try { const iso = dayIsoOf(wk!, +di!); if (iso) days.add(iso) } catch (_) { /* a malformed id names no day */ } }
    else if (c.collection === 'inputs' && id !== '__order') { addSpan(spanOf(c.before)); addSpan(spanOf(c.after)) }
    else if (c.collection === 'lw.cell') days.add(cellParts(id).date)
    /* a ledger entry's Undo / Redo lands on its own day (both old and new, for a correction moved) — Astra's round-2
       read R2-04, Fable's N4 */
    else if (c.collection === 'lw.ledger') for (const e of [c.before, c.after]) { const d = e && (e as any).date; if (typeof d === 'string') days.add(d) }
    else if (c.collection === 'sched.issuance' || c.collection === 'sched.retraction') { const m = /:(\d{4}-\d{2}-\d{2})#/.exec(id); if (m) days.add(m[1]) }
    /* a note on the planning calendar writes its own line since D710, so its Undo / Redo lands on its day too (old and
       new, for a note moved) — the fresh read of the night, 2 */
    else if (c.collection === 'plan' && localOf(id).startsWith('pp:')) for (const e of [c.before, c.after]) { const d = e && (e as any).date; if (typeof d === 'string') days.add(d) }
  }
  /* WHICH STEPS IT REVERSED ([DRAFT-COUNT-AFTER-UNDO] — his D3461, D3462): the step and every change the app folded into
     it, on each of its lines — so a day's count takes back the step's own lines and this one with them (ui/changesmodel.ts
     netLines), on every day the step touched, across a reload */
  const rev = { rv: dir, steps: typeof (entry as any).seq === 'number' ? stepSeqs(entry as any).map(elogStepId) : [] }
  /* THE DAYS ARE THE STEP'S OWN LINES' DAYS, reached and left, and no other: an approval that joins Tuesday to Monday's leave
     is told on Tuesday, and so are its Undo and its Redo, for Monday's leave stands as it stood (D263, D3461). The lines
     name them whatever the record: a sign-off lives in the day's book record (`sched.book`), which the list above places
     on no day, and its Undo once wrote no line, the day still counting it (F4 of chat 345's walk, W3-1.6). The records' own
     days, above, are for a step that told nothing */
  const told = elogStepUnits(rev.steps)
  const own = lineDays([...told.values()].flat())
  const sorted = own.length ? own : joinRuns(spans.filter(isDays))
  /* a bid placed is not listed (D263, D4417), so neither is its Undo or its Redo (his D4435) */
  if (!own.length && onlyPlacesBids(entry.forward || [])) return
  const what = reversalWords(entry.label, dir)
  /* WHOSE HISTORY (the fix read, 18 Nov 26 — Astra 4, Opus 3b): a change to men of the roster (their Quals, their name)
     is filed with each man's own squadron (engine/editlog.ts push), so its Undo and Redo go there too — filed under the
     squadron in view, the master's Undo of Osprey's CAT made from 142 showed in 142's history and not in 149's. Men of
     one squadron only; any other step stays with the squadron in view. */
  /* …and the squadron is the one the change was filed with WHEN IT WAS MADE, kept by its sequence number — read again at
     the Undo, a man moved to another squadron at midnight in between took his Undo there (the second fix read, 18 Nov
     26 — Astra 5). A step made before this page life kept it (none now) reads the squadron now, as before. */
  const seq = (entry as any).seq
  const unit = (typeof seq === 'number' && LINE_UNIT.has(seq) ? LINE_UNIT.get(seq) : peopleLineUnit(entry.forward || [], typeof entry.madeAt === 'number' ? dayOfMs(entry.madeAt) : rosterToday())) || undefined
  /* …and any other step's Undo goes where the step's own lines were filed (R6 of chat 346's reads, Fable F2): a 142 man's
     input changed with 149 in view is filed in 142, and its Undo filed in 149 left 142 counting the change taken back
     (D3461). A step filed in two squadrons gets its line in each, on the days that squadron was told of: 149's history is
     not told of an Undo on a day only 142 heard about. A step with no line known this page life, the squadron in view, as
     before */
  const homes: (string | undefined)[] = unit ? [unit] : told.size ? [...told.keys()] : [undefined]
  if (!sorted.length) {
    /* an Undo line only where its change wrote a line of its own (the change-recording plan §11.9, walker A2-F5): the
       roster, the war's ledger and its postings write theirs dated today (changeLinesFor below), so their Undo does too;
       a Leave War ⚙ setting, opening or closing dates, a war's dates, the OIL policy and every settings record write none
       — until `[HIST-PER-PAGE]` gives Admin, Logic and the war's settings a place — so their Undo writes none either.
       Since M5a a typed figure, a grade, the grades list and the lock write theirs (balanceLines, gradeLines,
       configLines — the build spec §3), so their Undo and Redo do too; any other change to the war's ⚙ record still
       writes none (the grades list and the lock are told from it by what moved) */
    const lwOwn = (c: Change) => {
      if (c.collection === 'lw.balance' || c.collection === 'lw.grade') return true
      if (c.collection !== 'lw.config') return false
      const b: any = c.before || {}, a: any = c.after || {}
      return !same(b.grades, a.grades) || !!b.balLock !== !!a.balLock
    }
    const wrote = (entry.forward || []).some(c => c.collection === 'people' || c.collection === 'lw.ledger' || c.collection === 'lw.postouts' || lwOwn(c))
    if (wrote) for (const h of homes) logAction(null, what, { date: localToday(), sect: 'day', ...rev, unit: h })
    return
  }
  for (const h of homes) for (const [date, end] of homes.length < 2 ? sorted : lineDays(told.get(h!) ?? [])) logAction(null, what, { date, end, sect: 'day', ...rev, unit: h })
}
/* a step that put waiting bids on the war and did nothing else: every record that was there stands as it stood */
const onlyPlacesBids = (forward: readonly Change[]): boolean => forward.length > 0 && forward.every(c => {
  if (c.collection !== 'lw.cell') return false
  const list = (x: unknown): any[] => (Array.isArray(x) ? x : [])
  const was = new Map(list(c.before).map(r => [r.id, r])), now = list(c.after), fresh = now.filter(r => !was.has(r.id))
  return fresh.length > 0 && now.length - fresh.length === was.size && fresh.every(r => r.kind === 'request' && r.state === 'pending') && now.every(r => !was.has(r.id) || same(was.get(r.id), r))
})
const isDays = ([a, b]: Run): boolean => /^\d{4}-\d{2}-\d{2}$/.test(a) && /^\d{4}-\d{2}-\d{2}$/.test(b)

/* ---- WHICH STEP A LINE BELONGS TO ([DRAFT-COUNT-AFTER-UNDO] — his D3461, D3462; the plan's fresh Fable read, F1) ----
   Asked by the history's writer as each line is kept (HOOKS.elogStep, installed by state/store.ts): the command running —
   a person's own, or a change the app makes in it, which Undo folds into the person's step (undo/timeline.ts stepSeqs).
   A restore's own line (an Undo's or a Redo's) belongs to no step. A line given just AFTER its step's command — a
   cancelled line's reason, a day template, an OIL switch (ui/board.ts) — is kept through a command of its own
   (`elog.line`, engine/editlog.ts flushHeld) in the same turn: it belongs to the person's last step of that turn. */
let TURN_STEP: number | null = null
let TURN_CLEAR: ReturnType<typeof setTimeout> | null = null
function noteTurnStep(env: CommitEnvelope): void {
  if (env.origin !== 'user' || typeof env.seq !== 'number' || env.seq < 0) return
  TURN_STEP = env.seq
  /* the turn ends with the next task: every line held for the end of this one has been kept by then */
  if (!TURN_CLEAR) TURN_CLEAR = setTimeout(() => { TURN_STEP = null; TURN_CLEAR = null }, 0)
}
export function elogStepNow(): number | null {
  const env = activeEnvelope()
  if (!env) return null
  if (env.type === 'elog.line') return TURN_STEP
  if (env.origin !== 'user' && env.origin !== 'projection') return null
  return typeof env.seq === 'number' && env.seq >= 0 ? env.seq : null
}

/* ---- the subscriber ---- */
export function changeLinesFor(env: CommitEnvelope): void {
  try {
    if (env.origin !== 'user') return
    keepLineUnit(env)
    const war = !!(env.scope && (env.scope as any).module === 'lw')
    const replaced = replacementLines(env)
    /* in a Leave War decision the approvals are read by the halves they cover (warInputLines) — which is also what tells
       the war's own side which request left because it was approved, and which came back because an approval was taken
       back, so neither is said twice */
    const liveOf = liveInputs()
    const wi: WarInputs = war ? warInputLines(env) : { said: new Set(), approvedFor: new Set(), backToBid: new Set() }
    for (const c of env.changes) {
      if (c.collection === 'insights.role') {
        const role=decodeRoleId(c.id)
        if (!role) continue
        let detail:any=null
        try { detail=JSON.parse(env.detail || 'null') } catch { /* a copy's enclosing command may carry other facts */ }
        /* a copy (a day template) rides the day's own command, which carries no name: read the formation's callsign off
           the loaded week, where the copy has just landed. A line with no callsign is "Line", the app's word for it
           everywhere else (D340) — never its row code ([ROLE-BLANK-CALLSIGN], 6 Oct 26). */
        const name=roleAnswerName(env.detail)||roleFormationName(role)||'Line'
        const origin=typeof detail?.origin==='string'?detail.origin.slice(0,80):'copied with the day template'
        /* the side's word from the one body Undo's words read too (engine/mission-role.ts roleSideWord) */
        const side=(value:any)=>roleSideWord(value?.side)??'Unresolved'
        logAction(null,`${name} · mission role · ${origin}`,{date:role.dayISO,sect:'day',sub:role.formationRid,fld:'mission-role',from:side(c.before),to:side(c.after)})
      }
      /* (a record the war's own line has spoken for: its coming, going and days are told) */
      if (c.collection === 'inputs' && c.id !== '__order') { if (!wi.said.has(c)) inputLines(c, war, liveOf) }
      else if (c.collection === 'lw.ledger') ledgerLines(c)
      else if (c.collection === 'lwx.ledger') ledgerLines(c, split(String(c.id)).unit || undefined)
      else if (c.collection === 'lw.postouts') postoutLines(c, env)
      else if (c.collection === 'lw.balance') balanceLines(c, env)
      else if (c.collection === 'lw.grade') gradeLines(c, env)
      else if (c.collection === 'people') personLines(c, env)
      /* a note's id names its unit (`u149@pp:<id>` — step 2): its kind read with the unit split off */
      else if (c.collection === 'plan' && localOf(String(c.id)).startsWith('pp:')) noteLines(c)
    }
    wordLines(env)
    /* A WARNING HIDDEN, OR FLAGGED AGAIN ([WARN-HIDE-KEPT], owner D469, 1 Oct 26). A hide is kept with its day for
       everyone "until another person unhides it" — so who hid it, and when, has to be answerable from the change
       history. One line, led by its item (D340), under "The day" (D346), written from the command's own words. */
    if (env.type === 'sched.warnMute') {
      const h = parseHideDetail((env as any).detail)
      if (h && env.changes.some(c => c.collection === 'sched.mutes'))
        logAction(h.di, `Warning · ${h.words}`, { sect: 'day', from: h.hidden ? 'flagged' : 'hidden', to: h.hidden ? 'hidden' : 'flagged again' })
    }
    /* A NOTE MADE PUBLIC, OR SCHEDULER-ONLY AGAIN (D1588 — saved with the note and shared). The choice is everyone's now,
       so who made it is answerable here, as a hidden warning's is (the bug check of 3 Nov 26: the press wrote no line, only
       its Undo and Redo did). One line under the note's own item, from the command's own note (ui/interactions.ts). */
    if (env.type === 'sched.notePub' && env.changes.length) {
      let n: any = null
      try { n = JSON.parse((env as any).detail || 'null') } catch { /* no note: no line to write */ }
      if (n && typeof n.note === 'string') {
        const di = +n.note.slice(n.note.lastIndexOf(':') + 1)
        logAction(di, `${keyLabel(n.note)} · view-only`, { key: n.note, from: n.public ? 'scheduler-only' : 'public', to: n.public ? 'public' : 'scheduler-only' })
      }
    }
    if (war) {
      warLines(env, wi.approvedFor, wi.backToBid, replaced)
      configLines(env)
    } else crossLines(env, replaced)
    boundaryLines(env)
  } finally {
    REASONS.clear()
  }
}
function prevIso(iso: string): string {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 1)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}
function nextIso(iso: string): string {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

let wired = false
/* (read by the tests' standing rule: a test world that never wired the history has none to be held) */
export const changeLinesOn = (): boolean => wired
export function registerChangeLines(): void {
  if (wired) return
  wired = true
  onCommit(noteTurnStep)
  onCommit(changeLinesFor)
}
