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
import { logAction, unsigned, keyLabel, elogMayFile, elogStepId, elogStepUnits, elogStandIn, elogUnitFor, joinRuns, lineDays, lineRuns, ELOG, elogPutOut, elogStanding, type DayRun as Run, type ELogRow, type LineAt } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import type { HistKind } from '../engine/histclass'
import { stepSeqs } from '../undo/timeline'
import { describeFor } from '../undo/describe'
import { parseHideDetail } from '../engine/hidedetail'
import { hideKey, hidePlace } from '../engine/warnhide'
import { workingWarn } from '../engine/validate'
import { decodeRoleId, roleAnswerName, roleSideWord } from '../engine/mission-role'
import type { RoleIdentity } from '../engine/mission-role'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { PEOPLE, sansAheadDate } from '../engine/people'
import { homeChangesOf, homeUnitOf, rosterToday } from '../engine/roster'
import { UNIT } from '../engine/unitview'
import { weekDates } from '../engine/editlog'
import { isOD, inputHere, inputSpanIso, inputSquadrons, inputTouches, inputUnitOf, stayedIn, INPUTS, isFly, isLeave, titleOf, toOf, isSansAvail, sansLetters, holds, idsOf, leadOf, namedOf, peopleOf, placeholderOf, remarksTyped, tillShown, tillTurned } from '../engine/inputs'
import { parseVerId, dayIso, verId, verSeq } from '../engine/verid'
import { dayApproved, dayCurVer, daySnapOf } from '../engine/publish'
import type { Day } from '../engine/schema'
import { lineOf, whatChanged, type DayDid, type Did, type Put } from '../engine/waiting'
import { isoDayWords } from '../engine/weekstash'
import { qualColsOf } from '../engine/qualcols'
import { actorIsAdmin, lwUnitNow, setAppsWords } from './perms'
import { deletionDid } from './deletiondid'
import { rowDocIds } from './docs'
import { localOf, split } from '../storage/unitid'
import { contribsOfInput, warLines as inputPeople, warVisible, type WarInput } from '../leavewar/absences'
import { outcomeOf } from '../leavewar/engine/people'
import { addedLeaveHours, replacedRefusals, type WarRec } from '../leavewar/engine/warrecs'
import { codeInWords } from '../leavewar/engine/codes'
import { portionOf, winsOf, type Win } from '../leavewar/engine/dayview'
import { codePart, isSetHours, labelWithHalf, leaveHalf, leavePart, rowNames, withPart, type LeavePart } from '../leavewar/leavewords'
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
const kindWords = (inp: any) => withPart(String(inp.type), leavePart(inp))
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
/* WHAT EVERY LINE ABOUT AN INPUT KEEPS OF IT, read off one record of it, never off its before and its after together: which of the
   two a squadron knows is the teller's to say (tellDays) */
function lineAbout(iid: string, x: any, extra: TellAt = {}): TellAt {
  /* every absence line keeps WHOSE it is, by id (`sub` — Fable's read of the fixes, FF4): "To go out" finds its line by it
     when the input it was about has since been re-filed under another id (a move on the war) */
  /* …and, for one record of a SHARED input, its group id: the changes window files the men of one filing under one
     item (D663) — a line each is still written, "To go out" finding a line by its man */
  const rec = x || {}
  /* ABOUT THE WHOLE OF IT (`all`), where the input it tells of holds several people, or ALL AVAIL or ALL: everything but one man
     put in or taken out, and a hand-over, which are about the men of them. `sub` is then a filing name and nothing more */
  const whole = !extra.one && extra.fld !== 'whose' && (idsOf(rec).length !== 1 || !!placeholderOf(rec))
  return { iid, sect: 'abs', sub: String(leadOf(rec) ?? ''), ...rowNames(rec), ...(whole ? { all: 1 } : {}), ...extra }
}
/* WHOSE LEAVE WAR THIS COMMAND'S WAR RECORDS STAND IN: the loaded war's squadron, stamped as the command ran, never the page on
   screen. Handed on (`war`) by the lines about those records and no others, a bid, a posting, an award, a balance, a grade:
   where their giver may not tell the man's squadron of the day, that one is told (engine/editlog.ts elogStandIn). A record of
   another squadron's stored war (`lwx.*`) names that squadron outright instead: the loaded war is not its own */
const warOf = (env: CommitEnvelope): string | undefined => env.stamp?.lw ?? lwUnitNow() ?? undefined
/* ---- RUNS OF DAYS ----
   Every list of days a line is told on is a list of RUNS — a first day and a last day — never one entry a day. An input may
   run "until further notice", to 31 Dec 9999 (a SANS availability): no line stores or joins a day list of that length (round
   15's history redesign, 23 Dec 26 — a walk over the half-days of such a record took a person's Delete from 7 s to 23 s). */
const runOf = (s: Span | null): Run | null => (s ? [s.date, s.end] : null)
const dayRuns = (ds: Iterable<string>): Run[] => joinRuns([...ds].map(d => [d, d] as const))

const runsText = (rs: readonly Run[]) => rs.map(r => spanWords({ date: r[0], end: r[1] })).join(', ')
/* the days a line reached and the days it left, as the history keeps them (editlog.ts lineRuns reads them back): the outer
   edges, and the exact runs only where there are several */
const daysAt = (on: readonly Run[], left: readonly Run[] = []): TellAt => ({
  date: on.length ? on[0]![0] : undefined, end: on.length ? on[on.length - 1]![1] : undefined, runs: on.length > 1 ? [...on] : undefined, days: undefined,
  wdate: left.length ? left[0]![0] : undefined, wend: left.length ? left[left.length - 1]![1] : undefined, wruns: left.length > 1 ? [...left] : undefined, wdays: undefined,
})
/* WHO A LINE IS ABOUT, on the days it reached and on the days it left. A line about an input is about the people in it before AND
   after the press, ALL AVAIL counting as one of them; where nobody stays, each side is asked of its own record: the days it reached
   are about the people it holds now, the days it LEFT about those who had them (Hunter's meeting, handed to Ranger and moved in one
   save, had its old days told under Ranger, in Ranger's squadron); an input added or deleted has one side only. Never a man the same press
   put in or took out: his own line tells him that, on his own days, and what became of a meeting he has left is not his squadron's to
   hear (the blind reads of 23 Dec 26). `home`: the squadron ALL AVAIL stands for on each side, the input's own (engine/inputs.ts
   inputUnitOf). */
type About = { now: readonly string[]; was: readonly string[]; home?: { now: string | null; was: string | null } }
function aboutOf(b: any, a: any): About {
  const ids = (x: any): string[] => (x ? idsOf(x).map(String) : [])
  const after = new Set(ids(a)), stay = ids(b).filter(p => after.has(p))
  return { now: stay.length ? stay : ids(a || b), was: stay.length ? stay : ids(b || a), home: { now: inputUnitOf(a || b), was: inputUnitOf(b || a) } }
}
const isPlaceholder = (p: string) => !!placeholderOf({ people: [{ p }] })
/* THE ONE TELLER OF A LINE ABOUT PEOPLE'S DAYS (D263, D2243). A line names days, and each day is told in the history of the
   squadron that is the man's on THAT day: a line whose days lie in two squadrons is two lines, each carrying its own runs of
   days, those it reached and those it left. So no line about an absence is filed by a record's span or by its first day,
   and an Undo, which goes where its step's lines went, lands on each squadron's own days by itself.
   An input of several is one line for them all, told on the days any of them is that squadron's, and kept there under a named
   man who is (`sub`: the line's own where he is), ALL AVAIL only where nobody named is.
   IT IS HANDED FACTS, NEVER A FINISHED LINE. A squadron the input has left altogether hears that it left, and no more (his D4432):
   not its new kind, title or hours, in the words, on the row or in its item's heading. So a line about an input is worded
   here, for each squadron, of the input as THAT squadron last had it (`knownTo`); the callers once worded it of the input as it
   is now, before anybody had asked who would read it. */
type Telling = {
  /* 'days': that it came, went, moved or changed hands, told to every squadron whose days it touches, before or after.
     'rest': anything else about it, told only where it still has a day; where it has none on the line's days, on the days it stands
     on now */
  of: 'days' | 'rest'
  words: string | ((x: any, on: readonly Run[]) => string)
  at: TellAt                      // its days and its marks; an input's name, kind and part are the teller's to add
  about?: About
  iid?: string; b?: any; a?: any  // the input it is about, before the press and after it
  also?: ReadonlyArray<{ home: string; run: Run }>   // squadrons that hear it beside those of the people it is about, and on which days (D4514)
  oil?: 1                         // an OIL answer's line: told only where its giver holds rights (D2262)
  stands?: any                    // the input as it stands after the press, whichever of its two sides the line is worded by (placeFor)
  now?: readonly Held[]           // every record it tells of, as it stands now (a line about several: inputs, and bids they became)
  gone?: readonly string[]        // the teller's own: squadrons already found to have been left
}
/* THE APP'S OWN WORDS IN THE COMMAND RUNNING: what the teller has worded, kept beside the command it worded it in. A line let into a
   squadron its giver holds no rights in must be one of these, word for word (state/perms.ts elogOwnOk, 5). Written here alone, and read
   through setAppsWords alone: nothing else can add to it */
const APPS_WORDS = new WeakMap<object, Set<string>>()
/* (…and WHOSE line it is: of whom, of which input, whether of his part of it, and for which squadron, `u`. The words alone let one about
   another man in under its giver's name, and one worded for 142 into 150, which the app tells less: D4432) */
const wordsOf = (r: any): string => JSON.stringify(['lbl', 'from', 'to', 'itype', 'iname', 'part', 'grp', 'fld', 'sub', 'iid', 'one', 'u', 'pl', 'pv'].map(k => String(r[k] ?? '')))
const worded = (u: string, lbl: string, at: TellAt): void => {
  const env = activeEnvelope()
  if (!env) return
  const had = APPS_WORDS.get(env), its = wordsOf({ ...at, lbl, u })
  if (had) had.add(its); else APPS_WORDS.set(env, new Set([its]))
}
function tellDays(t: Telling): void {
  const { at, b = null, a = null } = t, days = lineRuns(at)
  const about: About = t.about ?? { now: [String(at.sub ?? '')], was: [String(at.sub ?? '')] }
  const mine = a && t.iid ? heldInput(t.iid, a) : null, now = t.now ?? (mine ? [mine] : [])
  const has = (h: string | null) => !h || now.some(x => heldIn(x, h))
  /* the input as a squadron knows it: as it is now where it has a day of it, as it was where it has none left, with those of it the
     line is about (one the same press took out hears that in a line of his own) */
  const were = new Set(about.was)
  const knownTo = (h: string | null): any => (a && (!b || has(h)) ? a : a ? { ...b, people: peopleOf(b).filter((e: any) => were.has(String(e.p))) } : b)
  /* (…and the values kept with its place (`pv`: who is in it, its days) go to a squadron that still has a day of it. One it has left
     hears that, and keeps nothing on the row of what the input is now: D4432) */
  const placeFor = (h: string | null): TellAt => (at.pv && t.stands && h && !inputTouches(t.stands, h) ? { ...at, pv: undefined } : at)
  const rowFor = (h: string | null): TellAt => (t.iid ? lineAbout(t.iid, knownTo(h), placeFor(h)) : at)
  const say = (h: string | null, on: readonly Run[]) => (typeof t.words === 'string' ? t.words : t.words(knownTo(h), on))
  /* 1. WHOSE DAY EACH DAY IS, asked of the roster alone, a man's days cut where his squadron CHANGES (engine/roster.ts
     homeChangesOf) and never asked day by day. A man the roster does not have has no squadron */
  type Part = { side: 'now' | 'was'; man: string; home: string | null; run: Run; also?: 1 }
  const parts: Part[] = []
  for (const side of ['now', 'was'] as const) for (const man of about[side]) {
    const onRoster = !!(PEOPLE as any)[man], ph = isPlaceholder(man)
    for (const run of days[side]) {
      if (ph || !onRoster) { parts.push({ side, man, run, home: ph ? about.home?.[side] ?? null : null }); continue }
      let from = run[0]
      for (const d of [...homeChangesOf(man, run[0], run[1]), null]) {
        const to = d == null ? run[1] : prevIso(d)
        if (from <= to) parts.push({ side, man, run: [from, to], home: homeUnitOf(man, from) })
        if (d != null) from = d
      }
    }
  }
  for (const { home, run } of t.also ?? []) parts.push({ side: 'now', man: String(at.sub ?? ''), home, run, also: 1 })
  const all = joinRuns(days.now.length ? days.now : days.was)
  if (!parts.length) { logAction(null, say(null, all), rowFor(null)); return }    // (about nobody, or on no day)
  const byHome = new Map<string | null, Part[]>()
  for (const p of parts) { const l = byHome.get(p.home); if (l) l.push(p); else byHome.set(p.home, [p]) }
  /* 2. WHO HEARS OF IT (D4432) */
  const gone = new Set<string | null>(t.gone)
  if (t.of === 'rest' && now.length) {
    for (const h of [...byHome.keys()]) if (!has(h)) { byHome.delete(h); gone.add(h) }
    if (!byHome.size) { tellDays({ ...t, of: 'days', at: { ...at, ...daysAt(joinRuns(now.map(x => x.run))) }, gone: [...gone] as string[] }); return }
  }
  /* a squadron's own copy: its days, under its own man. One told only of the days it LEFT shows the line on those */
  const copyOf = (h: string | null, ps: readonly Part[]): { on: Run[]; at: TellAt } => {
    const runs = (side: Part['side']) => joinRuns(ps.filter(p => p.side === side).map(p => p.run))
    const came = runs('now'), was = runs('was'), on = came.length ? came : was, own = String(at.sub ?? '')
    const men = [...new Set(ps.filter(p => !came.length || p.side === 'now').map(p => p.man))], named = men.filter(m => !isPlaceholder(m))
    return { on, at: { ...rowFor(h), sub: named.find(m => m === own) ?? named[0] ?? men[0], ...daysAt(on, came.length ? was : []) } }
  }
  /* 3. MAY ITS GIVER TELL THAT SQUADRON, asked of the finished copy as that squadron would keep it (his rights there, an Undo's own line,
     a change to what is his own: D3461, D4512, D4514); where not, the one that stands in, asked a man at a time (engine/editlog.ts
     elogStandIn), and never one step 2 left out: Ranger, 142's, moved his leave onto 149's days as a medical, and 142 was handed what
     149 might not be told. (A squadron told only because the input is its own has none to stand in for it.)
     REFUSED WHOLE, THE COPY IS ASKED AGAIN FROM TODAY ON, AND THEN FROM TOMORROW ON. Osprey, 149's but 150's on the 16th alone, files leave
     of 14 to 21 Jul that day: of 149's days two are past, and nothing past is told in a squadron he has no rights in today (D2194), so
     they would have silenced the five to come. The right is no wider: all of it is asked of the shorter copy, by the same body
     (perms.ts elogOwnOk). And nothing of that squadron's then stands in elsewhere: it was told */
  const pid = HOOKS.whoamiId(), who = HOOKS.whoami(), today = rosterToday(), by = new Map<string, { h: string | null; ps: Part[] }>()
  const mayTell = (h: string, ps: readonly Part[]): boolean => {
    const c = copyOf(h, ps), lbl = say(h, c.on), { war: _war, ...row } = c.at
    if (!t.oil) worded(h, lbl, row)
    return elogMayFile(h, { ...row, lbl, who, pid })
  }
  let cut = false    // (a copy cut may have as many parts as the whole one, and is still not the line as it was given)
  for (const [h, whole] of byHome) {
    let ps: Part[] = whole, may = !!h && mayTell(h, whole)
    if (h) for (const from of [today, nextIso(today)]) if (!may) {
      const ahead = whole.flatMap(p => shared([p.run], [from, '9999-12-31']).map((run): Part => ({ ...p, run })))
      if (ahead.length && mayTell(h, ahead)) { ps = ahead; may = cut = true }
    }
    for (const p of ps) {
      if (p.also && !may) continue
      /* (a man the roster does not have: filed as a line about nobody always was) */
      const u = !h ? elogUnitFor({ sub: p.man, date: p.run[0] }, undefined, at.war) : may ? h : elogStandIn(isPlaceholder(p.man) ? null : p.man, h, at.war)
      if (u == null || gone.has(u)) continue
      const l = by.get(u)
      /* (told as that squadron knows it, where some of the days are its own) */
      if (!l) by.set(u, { h, ps: [p] }); else { l.ps.push(p); if (h === u || (!has(l.h) && has(h))) l.h = h }
    }
  }
  /* (told whole to one squadron: the line as it was given; cut in any way, each copy is written from its own days. A copy kept where
     it only stands in carries no mark of it: on a day that is not that squadron's of the input, no reader follows it, whatever it was
     when it was written: engine/lineinput.ts) */
  for (const [unit, { h, ps }] of by) {
    if (!cut && by.size === 1 && ps.length === parts.length) { logAction(null, say(h, all), { ...rowFor(h), sub: copyOf(h, ps).at.sub, unit }); return }
    const c = copyOf(h, ps); logAction(null, say(h, c.on), { ...c.at, unit })
  }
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
  /* told to the squadrons of the people it is about (aboutOf, tellDays) */
  const about = aboutOf(b, a), sub = String(leadOf(a || b) ?? '')
  const put = (of: Telling['of'], words: Telling['words'], marks: TellAt, more: Pick<Telling, 'oil'> = {}) => tellDays({ of, words, iid, b, a, about, stands: a, at: { sub, ...marks }, ...more })
  /* EVERY INPUT LINE SAYS ITS PLACE ([DRAFT-COUNT-HANDOVER] step (2), the count — his D3466, D3956; engine/editlog.ts `pl`,
     `pv`): the input itself (`inp:<id>` — there, or not), one of its details (`inp:<id>:<detail>`, the line's own from → to its
     value, or `pv` where those are words and not the value) or its membership (`inp:<id>:people`). By it a detail is told on the
     days the input stands on now, and a line is known for an input's own beside the war's decision, which has none
     (engine/histclass.ts). The detail's name is never a word a person reads. (Its remark, till date and documents: wordLines) */
  const detail = (f: string, pv?: [unknown, unknown]): TellAt => ({ pl: `inp:${iid}:${f}`, ...(pv ? { pv: [String(pv[0]), String(pv[1])] as [string, string] } : {}) })
  const here = (on: boolean): TellAt => ({ pl: `inp:${iid}`, pv: on ? ['', '1'] : ['1', ''] })
  /* whether it is on the programme is read as the week on screen now shows it: since [DB-READINESS] phase 6 (c) a request's
     row is worked out AFTER its command (state/holderbase.ts, phase 8), so its `acc` in the envelope is the one it had
     before — this line is written at phase 9, after the working-out (Fable's round-3 F4.3) */
  const live: any = liveOf(iid)
  const accNow = (x: any) => (live ? live.acc : x && x.acc)
  if (!b && a) {
    const s = sa
    put('days', `${whoOf(a)} · ${labelWithHalf(a)} ${war ? 'approved on the Leave War' : 'added'} · ${spanWords(s)}${accNow(a) === 'g' ? ' (on the programme)' : accNow(a) === 'u' ? ' (under Unavailable)' : ''}${tail}`,
      { date: s && s.date, end: s && s.end, ...here(true) })
    return
  }
  if (b && !a) {
    const s = sb
    /* HIS LEAVE DELETED OFF THE WAR — on the Inputs page, the board, an edit window — carries the machine mark the person
       window strikes it through by (THE MACHINE MARKS, below; the code read's 2, 29 Oct 26: it went from his list without a
       word). Only leave, and never the war's own "approval taken back", whose mark warInputLines writes. `itype` is already
       its kind; an Input's days are one run (its date to its end), so it needs no `days` */
    const mark = !war && isLeave(b.type) && !FILED_ON_WAR.has(String(b.type)) ? { fld: 'deleted' } : {}
    put('days', `${whoOf(b)} · ${labelWithHalf(b)} ${war ? 'approval taken back (back to a bid)' : 'deleted'} · ${spanWords(s)}${tail}`,
      { date: s && s.date, end: s && s.end, ...mark, ...here(false) })
    return
  }
  if (!a || !b) return
  /* named as every screen names it — by its own title where it has one ([INPUT-OWN-TITLE], D716 (2)); its kind is in
     `itype`, and a change of kind has its own line below; a half-day leave says its half (D4419) */
  const who = whoOf(a), what = labelWithHalf(a)
  const both = { date: sa && sa.date, end: sa && sa.end, wdate: sb && sb.date, wend: sb && sb.end }
  /* …of anything of it but its days */
  const tellOf = (words: string, marks: TellAt, more?: Pick<Telling, 'oil'>) => put('rest', words, { ...both, ...marks }, more)
  /* WHO IS IN IT. One person replaced by another in an input of one is the hand-over it always was — "whose: Ranger →
     Tally". Otherwise ONE LINE A PERSON put in or taken out, each filed under that person (`sub`), so the changes
     window and History find his line (the one-rule build, step 2 (c) — owner D755; the plan §4.4: "one line of the
     change history per thing that changed"). */
  { const A = idsOf(a).map(String), B = idsOf(b).map(String)
    // A8 (D736, D3956): every route edits the same membership, even when the window names only one person.
    const people = detail('people', [JSON.stringify(B.slice().sort()), JSON.stringify(A.slice().sort())])
    const inA = new Set(A), inB = new Set(B)
    const out = B.filter(p => !inA.has(p)), inn = A.filter(p => !inB.has(p))
    if (A.length === 1 && B.length === 1 && out.length === 1) tellDays({ of: 'days', words: `${labelWithHalf(b)} ${spanWords(sb)} · whose`, iid, b, a: b, about: { ...about, now: A, was: B }, stands: a, at: { sub, ...both, from: cs(B[0]), to: cs(A[0]), fld: 'whose', ...people } })
    else {
      /* …on the days it is about: a man put in, the input's days as he joins it; a man taken out, its days (and its name) as
         he left it — where the same save also moved the input, he was never on the others (Astra's finding 6, 23 Dec 26) */
      /* …AND BOTH SQUADRONS HEAR IT, HIS AND THE INPUT'S (his D4514): 142's meeting of Hunter and Ranger, Ranger 149's that day. The input's
         are those it stands in without him, by the people who STAY in it, day by day. On a day one of those is his own squadron's it is the
         meeting's OWN squadron alone, that of the first named of them (engine/inputs.ts inputUnitOf's question, of that day): 142's Cutter
         out of a meeting of 142's Hunter that also names 149's Osprey is 142's news alone, and 149's Ranger out of it is both's. One the
         input has left altogether hears that by its days' line, and no more (D4432) */
      const standing = (x: any): Array<{ run: Run; units: string[]; own: string | null }> => {
        const stay = stayedIn(x, x === a ? b : a), run = runOf(spanOf(x))
        if (!stay || !run) return []
        const units = inputSquadrons(stay), first = namedOf(stay)[0], cuts = [...new Set([run[0], ...namedOf(stay).flatMap((e: any) => homeChangesOf(String(e.p), run[0], run[1]))])].sort()
        return cuts.map((d, i) => ({ run: [d, i + 1 < cuts.length ? prevIso(cuts[i + 1]!) : run[1]] as Run, units: units.filter(u => inputHere(stay, d, u)), own: first ? homeUnitOf(String(first.p), d) : inputUnitOf(stay) }))
      }
      const stands = { a: inn.length ? standing(a) : [], b: out.length ? standing(b) : [] }
      const elsewhere = (p: string, x: any): Array<{ home: string; run: Run }> => (isPlaceholder(p) || !(PEOPLE as any)[p] ? [] : stands[x === a ? 'a' : 'b'].flatMap(s => {
        const cuts = [s.run[0], ...homeChangesOf(p, s.run[0], s.run[1])]
        return cuts.flatMap((d, i) => {
          const mans = homeUnitOf(p, d), its = s.units.includes(mans!) ? s.units.filter(u => u === s.own && u !== mans) : s.units
          return its.filter(u => inputTouches(a, u)).map(home => ({ home, run: [d, i + 1 < cuts.length ? prevIso(cuts[i + 1]!) : s.run[1]] as Run }))
        })
      }))
      const his = (p: string, x: any, s: Span | null, words: string, home = about.home) => tellDays({ of: 'days', words, iid, b: x, a: x, about: { now: [p], was: [p], home }, also: elsewhere(p, x), stands: a, at: { sub: p, one: 1, date: s && s.date, end: s && s.end, ...people } })
      for (const p of inn) his(p, a, sa, `${cs(p)} · ${what} ${spanWords(sa)} · added${tail}`)
      for (const p of out) his(p, b, sb, `${cs(p)} · ${labelWithHalf(b)} ${spanWords(sb)} · taken out${tail}`, { now: inputUnitOf(b), was: inputUnitOf(b) })
    } }
  /* (marked `fld: 'kind'` — see THE MACHINE MARKS below — so a man's own window can tell a leave re-typed by someone else) */
  if (!same(a.type, b.type)) tellOf(`${who} · ${spanWords(sa)} · type`, { from: kindWords(b), to: kindWords(a), fld: 'kind', ...detail('type') })
  // A2, A22 (D3956): the words can hide a year, an explicit title or which days earn leave.
  const oilValue = (oil: unknown) => JSON.stringify(oil ?? null, Object.keys(oil || {}).sort())
  if (!same(sa, sb)) put('days', x => `${whoOf(x)} · ${labelWithHalf(x)}${tail} · dates`, { ...both, from: spanWords(sb), to: spanWords(sa), ...detail('dates', [JSON.stringify(sb), JSON.stringify(sa)]) })
  /* the times as a reader sees them — stored times rewritten under an all-day record are no change to it ([HIST-PHONE-HIDE]
     walk: a Save that changed nothing wrote "times: all day → all day") */
  if (clockWords(b) !== clockWords(a)) tellOf(`${who} · ${what} ${spanWords(sa)} · times`, { from: timeWords(b), to: timeWords(a), ...detail('times') })
  /* its title — the name people read (D715): "title: Event → Sports day"; an untitled side is said by its kind's name.
     Compared BY ITSELF — the title each side stores, not the name each side shows (Astra's read of the code, 1): the
     first cut wrote this line only where the kind stood still, so "Sports day" (an Event) saved as "Guard shift" (a
     Duty) said "Event → Duty" and nothing of the title. Two untitled kinds still write the kind's line alone: their
     names moved because the kind did, and no title changed. */
  if (!same(titleOf(b.type, b.title), titleOf(a.type, a.title))) tellOf(`${who} · ${spanWords(sa)} · title`, { from: labelWithHalf(b), to: labelWithHalf(a), ...detail('title', [titleOf(b.type, b.title) || '', titleOf(a.type, a.title) || '']) })
  /* where an Attach is to (D1373 — the code read's F3: a To changed wrote no line, as every change to an input does — D263) */
  if (isFly(a.type) && toOf(b.to) !== toOf(a.to)) tellOf(`${who} · ${spanWords(sa)} · to`, { from: toOf(b.to) || '—', to: toOf(a.to) || '—', ...detail('to', [toOf(b.to) || '', toOf(a.to) || '']) })
  /* (its remark, its till-date tick and its documents: wordLines, below, for every door alike) */
  if (!same(b.acc || '', accNow(a) || '')) tellOf(`${who} · ${what} ${spanWords(sa)} · filed`, { from: filWords(filOf(b, b.acc)), to: filWords(filOf(a, accNow(a))), ...detail('filed', [b.acc || '', accNow(a) || '']) })
  /* (…where what it earns reads differently now, or an answer on a day it covers changed though the words did not) */
  if (oilWords(b) !== oilWords(a) || !same(oilOn(b, sa), oilOn(a, sa))) tellOf(`${who} · ${what} ${spanWords(sa)} · OIL`, { from: oilWords(b), to: oilWords(a), ...detail('oil', [oilValue(b.oil), oilValue(a.oil)]) }, { oil: 1 })
  /* THE SCHEDULER'S MARKS, THE INPUT'S OWN since step 4 of the one-rule build (owner D760: "a CX the scheduler puts on a
     row that came from an input cancels the input itself"; the red box and "information only" go with it). Until then
     the board logged a sentence against the DAY ("CX — WX — this item"); the change is the input's now, so its line is
     written here, once, with the rest of what an input's change says — one line a mark that moved, the reason in it. */
  { const cxW = (x: any) => (x.cx ? `cancelled${x.cxr ? ' — ' + String(x.cxr) : ''}` : 'not cancelled')
    if (cxW(b) !== cxW(a)) tellOf(`${who} · ${what} ${spanWords(sa)} · CX`, { from: cxW(b), to: cxW(a), ...detail('cx') })
    if (!!b.flag !== !!a.flag) tellOf(`${who} · ${what} ${spanWords(sa)} · red box`, { from: b.flag ? 'on' : 'off', to: a.flag ? 'on' : 'off', ...detail('flag') })
    if (!!b.info !== !!a.info) tellOf(`${who} · ${what} ${spanWords(sa)} · information only`, { from: b.info ? 'yes' : 'no', to: a.info ? 'yes' : 'no', ...detail('info') })
    /* the LATE mark dropped or brought back (D1586) — kept on the input for everyone now, so who did it is answerable here */
    if (!!b.lateOff !== !!a.lateOff) tellOf(`${who} · ${what} ${spanWords(sa)} · LATE mark`, { from: b.lateOff ? 'hidden' : 'shown', to: a.lateOff ? 'hidden' : 'shown', ...detail('late') }) }
  /* WHAT A SANS AVAILABILITY OFFERS (found building D629, 7 Oct 26 — the plan §3.8): a change to the Fly / OFT / AMT
     ticks alone wrote no line at all — the one thing a person reads on that record that the list above never compared.
     Only where both sides are a SANS availability: a change of type is the type line's to say. */
  if (isSansAvail(b.type) && isSansAvail(a.type) && offerWords(b) !== offerWords(a))
    tellOf(`${who} · ${what} ${spanWords(sa)} · F / O / A`, { from: offerWords(b) || '—', to: offerWords(a) || '—', ...detail('offer') })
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
     · `part`  — which part of its day, where not the whole: 'am', 'pm', or its hours (leavewar/leavewords.ts LeavePart);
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
  const war = warOf(env), unit = war ?? UNIT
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
    tellDays({ of: 'days', words: `Leave War · ${cs(pid)} · ${code} ${dayWord(date)}: refused ${gone.length === 1 ? 'bid' : 'bids'} replaced by new leave`, at: { date, sect: 'abs', sub: pid, war } })
  }
  return replaced
}

function warLines(env: CommitEnvelope, replaced: Set<string>): void {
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
  const admin = actorIsAdmin(env.actor), war = warOf(env)
  const say = (x: R, what: string, extra: any = {}) =>
    tellDays({ of: 'days', words: `Leave War · ${cs(x.pid)} · ${codeWords(x.rec.code)} ${dayWord(x.date)}${what ? ': ' + what : ''}`.replace('  ', ' '), at: { date: x.date, sect: 'abs', sub: x.pid, part: codePart(x.rec.code) || undefined, war, ...extra } })
  /* a MEMBER WITHDRAWING HIS OWN PENDING BID (the Leave War overhaul's M4, 8.4 — the admin's "Also since you last looked"
     lists it, and this line is the only record of it: the request itself is gone). Not a decision, so it was never a line;
     it is one now, marked `fld: 'withdrawn'` and carrying the bid's code in `itype` (a war line has no input, so that field
     is otherwise unused), so leavewar/sync.ts alsoSince can find it by its mark and never by its words. A re-typed kind on
     the same day (the old request goes, a new one comes) is no withdrawal. */
  const actorPid = env.actor && env.actor.personId != null ? String(env.actor.personId) : null
  /* WHAT A BID BECAME IS ASKED OF THE BODY THAT RE-FILED IT (leavewar/state/moved.ts), never guessed from what else arrived: LL
     (AM) and LL (PM) typed over by one whole day are both that one bid now. The first guess took it, and the second half was told
     as deleted, which nobody had done (a blind read, 23 Dec 26) */
  const requests = new Map([...came, ...both.map(x => [x.now.rec.id, x.now] as const)].filter(([, x]) => x.rec.kind === 'request'))
  const answered = new Set<string>()
  /* what stands after the command, and which of it an older input became: asked of the records, never of the day they are on */
  const there = new Set<string>([...requests.keys()].map(bidRef)), old: string[] = []
  for (const c of env.changes) if (c.collection === 'inputs' && c.id !== '__order') { if (c.after) there.add(inputRef(c.id)); if (c.before) old.push(inputRef(c.id)) }
  const went = new Set(old.flatMap(r => becameIn(env, r, x => there.has(x))))
  /* a request that left one day and reached another is a MOVE (the record keeps its id) */
  for (const [id, g] of gone) {
    const c = came.get(id)
    if (c && g.rec.kind === 'request') { came.delete(id); say(c, `moved from ${dayWord(g.date)}`, { wdate: g.date, fld: 'moved', itype: String(c.rec.code || '') }); continue }
    const on = g.rec.kind === 'request' ? becameIn(env, bidRef(id), r => there.has(r)) : []
    const next = on.flatMap(r => requests.get(r.slice(2)) ?? [])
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
      if (on.length) continue          // approved: the Input's own line says it
      if (admin) say(g, 'deleted', { fld: 'deleted', itype: String(g.rec.code || '') })
      else if (actorPid === g.pid && g.rec.state === 'pending') say(g, 'bid withdrawn', { fld: 'withdrawn', itype: String(g.rec.code || '') })
    }
  }
  for (const [, c] of came) {
    if (answered.has(c.rec.id)) continue
    /* a request that reappears because its approval was taken back is said by the Input's own line; a bid a member
       places is not a decision (D263 names decisions) — only a request that arrives already decided is a line */
    if (c.rec.kind === 'request') { if (!went.has(bidRef(c.rec.id)) && c.rec.state !== 'pending') say(c, STATE_WORD[c.rec.state] || c.rec.state); continue }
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
    for (const r of bl) {
      if (am.has(r.id) || replaced.has(r.id)) continue
      const what = r.kind === 'request' ? (covered(pid, date) ? 'bid taken away — an input covers it' : 'bid removed') : ''
      /* …each with the machine mark his person window strikes it through by, its code with its half ('*LL'), so the struck
         line is rebuilt as the bid was (THE MACHINE MARKS, above; the code read's 2, 29 Oct 26) */
      if (what) tellDays({ of: 'days', words: `Leave War · ${cs(pid)} · ${codeWords(r.code)} ${dayWord(date)}: ${what}`.replace('  ', ' '), at: { date, sect: 'abs', sub: pid, war: warOf(env), fld: 'deleted', itype: String(r.code || '') } })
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
type WarInputs = { said: Set<Change> }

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
/* (`f`: the detail an input's line of it names as its place, `inp:<id>:<f>`; `raw`: the value itself, where `read` is words: engine/editlog.ts
   `pl`, `pv`) */
export const WORDS: ReadonlyArray<{ name: string; f: string; turned: (b: Said, a: Said) => boolean; read: (r: Said) => string; raw?: (r: Said) => string }> = [
  /* as typed: one saved with its date in it before D948, saved again without, is no change of remarks */
  { name: 'remarks', f: 'remarks', turned: (b, a) => { const bids = !!b.bid && !!a.bid; return remarkOf(b, bids) !== remarkOf(a, bids) }, read: r => remarkOf(r) || '—', raw: r => remarkOf(r) },
  /* the tick (D953). A date or kind change that flips its default says so in its own line (dates, type), so this one is
     written where the default held, or where the save turned it against the new default as well (tillTurned) */
  { name: 'till date', f: 'till', turned: tillTurned, read: r => (tillShown(r) ? 'shown' : 'hidden') },
  /* which files, never their order: a leave joined to another keeps the other's order */
  { name: 'documents', f: 'docs', turned: (b, a) => !same(docSet(b), docSet(a)), read: r => docsWords(docSet(r).length), raw: r => docSet(r).join(',') },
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
/* has this squadron a day of it? */
const heldIn = (x: Held, unit: string): boolean => (x.inp ? inputTouches(x.inp, unit) : homeUnitOf(x.pid, x.run[0]) === unit)
const requestsIn = (list: unknown): any[] => (Array.isArray(list) ? list.filter((r: any) => r && r.kind === 'request') : [])
/* the days two lists of runs share, and what is left of one without the other */
const shared = (rs: readonly Run[], x: Run): Run[] => rs.flatMap((r): Run[] => {
  const a = r[0] > x[0] ? r[0] : x[0], b = r[1] < x[1] ? r[1] : x[1]
  return a <= b ? [[a, b]] : []
})
const without = (rs: readonly Run[], x: Run): Run[] => rs.flatMap((r): Run[] => x[1] < r[0] || x[0] > r[1] ? [r] : [
  ...(r[0] < x[0] ? [[r[0], prevIso(x[0])] as const] : []), ...(x[1] < r[1] ? [[nextIso(x[1]), r[1]] as const] : []),
])

type WordLine = { was: Held; now: Held; name: string; f: string; pv?: [string, string]; from: string; to: string; label: string; part: LeavePart; runs: Run[]; stands: Held[]; ids: Map<string, string> }
const partOf = (x: Held): LeavePart => (x.inp ? leavePart(x.inp) : codePart(x.code))
/* the part of the day a words line is about, the one the old record and the new one share: the part it is now; where it is a whole
   day now, the part it was (a morning joined into a whole day is still the morning whose remark changed, D4419); and a bid cannot
   hold set hours, so leave of set hours sent back to one is told by the hours it had (D4434). Only leave has a part: a morning's
   leave made a meeting of 14:00 is told as the meeting it is */
function partShared(was: Held, now: Held): LeavePart {
  if (now.inp && !isLeave(now.inp.type)) return ''
  const b = partOf(was), a = partOf(now)
  return a && !(!now.inp && isSetHours(b)) ? a : b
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
      const part = partShared(was, now), label = inp ? labelWithHalf(inp, part) : withPart(codeInWords(now.code.replace(/[*]/g, '')), part)
      const which = !inp ? 'bid' : warVisible(inp.type) ? `${whoOf(inp)} ${aboutOf(was.inp, inp).now.join()}` : now.ref
      const key = JSON.stringify([which, label, sub, w.name, from, to])
      let l = lines.get(key)
      if (!l) lines.set(key, l = { was, now, name: w.name, f: w.f, ...(w.raw ? { pv: [w.raw(was.says), w.raw(now.says)] as [string, string] } : {}), from, to, label, part, runs: [], stands: [], ids: new Map() })
      l.runs.push(...runs)
      l.stands.push(now)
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
    /* (an input handed to another man is the same input, told once, of him who holds it now, ON THE DAYS HE HOLDS IT: none of its old
       days was his. Handed over, moved and re-worded in one save, its remark was told under the new man on the day the old one had) */
    if (same && !men.some(m => his(same, m))) tell(was, same, [same.run])
    for (const man of men.length ? men : ['']) {
      const still = same && his(same, man) ? same : null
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
    if (!inp) { tellDays({ of: 'days', words: (_x, on) => `Leave War · ${cs(l.was.pid)} · ${l.label} ${runsText(on)} · ${l.name}`, at: { sect: 'abs', sub: l.was.pid, part: l.part || undefined, war: warOf(env), ...days, ...words } }); continue }
    /* those there now first, then by their first day */
    const ids = [...l.ids].sort((p, q) => +after.has(inputRef(q[0])) - +after.has(inputRef(p[0])) || (p[1] < q[1] ? -1 : 1)).map(([id]) => id)
    tellDays({ of: 'rest', words: (x, on) => `${whoOf(x)} · ${labelWithHalf(x, l.part)} ${runsText(on)} · ${l.name}`, iid: ids[0]!, b: l.was.inp, a: l.now.inp, now: l.stands, about: aboutOf(l.was.inp, inp),
      at: { sub: String(leadOf(inp) ?? ''), iids: ids, part: l.part || undefined, ...days, ...words, pl: `inp:${ids[0]!}:${l.f}`, pv: l.pv } })
  }
}

/* Losing one half and gaining the other on the same day is an edit in place.
   Leave that day to the Input's own line. */
function lostOnly(lost: Set<string>, gained: Set<string>): string[] {
  const days = (halves: Set<string>, but: Set<string>) => new Set([...halves].filter(h => !but.has(h)).map(h => h.slice(0, 10)))
  const back = days(gained, lost)
  return [...days(lost, gained)].filter(day => !back.has(day)).sort()
}

function warInputLines(env: CommitEnvelope): WarInputs {
  const res: WarInputs = { said: new Set() }
  /* the bids of the command, by what is said of them: a leave sent back became one */
  const bids = new Map<string, { date: string; state: string }>()
  for (const c of env.changes) if (c.collection === 'lw.cell') for (const r of requestsIn(c.after)) bids.set(bidRef(r.id), { date: cellParts(String(c.id)).date, state: String(r.state) })
  type Group = {
    p: string
    t: string
    was: Set<string>
    changes: Array<{ c: Change; b: string[]; a: string[]; same: boolean; h: { was: Set<string>; now: Set<string> } }>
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
      g = { p: man, t: ref.type, was: new Set(), changes: [] }
      groups.set(k, g)
    }
    const wasH = halvesOf(before, man), nowH = halvesOf(after, man)
    const b = daysOf(wasH), a = daysOf(nowH)
    const same = wasH.size === nowH.size && [...wasH].every(h => nowH.has(h))
    g.changes.push({ c, b, a, same, h: { was: wasH, now: nowH } })
    for (const day of b) g.was.add(day)
  }
  for (const g of groups.values()) {
    const told = env.type === 'lw.move' ? movedIn(env).filter(m => m.personId === g.p && m.type === g.t) : []
    /* WHAT EACH RECORD LOST AND GAINED, asked of it and of the pieces it was cut into, never of the man's leaves together: "Dentist"
       refused and "Bank" kept on one morning, the morning was still held, and the refusal was told nowhere. A piece re-filed under a
       new id holds what the old one held: neither lost nor gained */
    type Rec = Group['changes'][number]
    const here = new Map(g.changes.filter(x => x.c.after).map(x => [inputRef(x.c.id), x])), cameOf = new Map(g.changes.map(x => [x, [x]]))
    const turned = { was: new Map<Rec, Set<string>>(), now: new Map<Rec, Set<string>>() }
    for (const x of g.changes) {
      const next = becameIn(env, inputRef(x.c.id), r => here.has(r)).map(r => here.get(r)!)
      for (const y of next) cameOf.get(y)!.push(x)
      turned.was.set(x, new Set([...x.h.was].filter(h => ![x, ...next].some(y => y.h.now.has(h)))))
    }
    for (const x of g.changes) turned.now.set(x, new Set([...x.h.now].filter(h => !cameOf.get(x)!.some(y => y.h.was.has(h)))))
    const lost = new Set([...turned.was.values()].flatMap(s => [...s])), gained = new Set([...turned.now.values()].flatMap(s => [...s]))
    const gone = lostOnly(lost, gained)
    const fresh = lostOnly(gained, lost)
    if (!gone.length && !fresh.length && !told.length) continue
    /* Point the decision at the record holding the landing days (R3-01), and keep the
       other records of the decision with it (R3-02). A remark, till date or document
       changed beside it keeps its own line: wordLines. */
    const changed = g.changes.filter(x => !x.same)
    for (const x of changed) res.said.add(x.c)
    /* A PIECE OF THE DECISION: a day, the part of it, and THE RECORD IT IS OF (D4419, D4434). The part is the record's own: its set
       hours, else the half it lost or gained that day, both halves its whole day. So two leaves of one day are two pieces, and a
       line leads to the leave it is about: nothing downstream looks a record up by its day again */
    const sideOf = (x: Rec, side: 'was' | 'now'): any => (side === 'was' ? x.c.before : x.c.after)
    const piecesOn = (d: string, side: 'was' | 'now'): Array<{ part: LeavePart; x: Rec | null }> => {
      /* (of the leaves that went from that day, or came to it, alone; where none did, of every one on it) */
      const other = side === 'was' ? gained : lost, halves = (of: Set<string>, but?: Set<string>) => (['am', 'pm'] as const).filter(p => of.has(`${d}|${p}`) && !but?.has(`${d}|${p}`))
      const moved = (x: Rec) => halves(turned[side].get(x)!, other), some = g.changes.some(x => moved(x).length)
      const out = [...changed, ...g.changes.filter(x => x.same)].flatMap(x => {
        const own = some ? moved(x) : halves(x.h[side]), k = leavePart(sideOf(x, side))
        return own.length ? [{ part: (isSetHours(k) ? k : own.length === 2 ? '' : own[0]!) as LeavePart, x: x as Rec | null }] : []
      })
      return out.length ? out : [{ part: '' as LeavePart, x: null }]
    }
    type Days = { part: LeavePart; was: string[]; now: string[]; of: { was: Rec[]; now: Rec[] } }
    const parts = new Map<LeavePart, Days>()
    const partOf = (part: LeavePart): Days => { let x = parts.get(part); if (!x) parts.set(part, x = { part, was: [], now: [], of: { was: [], now: [] } }); return x }
    const add = (part: LeavePart, side: 'was' | 'now', d: string, x: Rec | null) => { const y = partOf(part); y[side].push(d); if (x) y.of[side].push(x) }
    /* (which of the leaves of that part held that day: Move names days, not records) */
    const carrier = (d: string, side: 'was' | 'now', part: LeavePart): Rec | null => {
      const on = changed.filter(x => x.h[side].has(`${d}|am`) || x.h[side].has(`${d}|pm`))
      return on.find(x => leavePart(sideOf(x, side)) === part) ?? on[0] ?? null
    }
    if (told.length) for (const m of told) { const part = (m.hours ?? codePart(m.code)) as LeavePart; add(part, 'was', m.from, carrier(m.from, 'was', part)); add(part, 'now', m.to, carrier(m.to, 'now', part)) }
    else {
      // Without Move's dates, include the whole of each new piece that reached a fresh day.
      const isFresh = new Set(fresh), both = gone.length && fresh.length
      const landed = both ? g.changes.filter(x => !x.c.before && x.a.some(d => isFresh.has(d))) : []
      const toDays = [...new Set([...fresh, ...landed.flatMap(x => x.a)])]
      for (const d of toDays) for (const y of piecesOn(d, 'now')) add(y.part, 'now', d, y.x)
      for (const d of new Set([...gone, ...(both ? toDays.filter(d => g.was.has(d)) : [])])) for (const y of piecesOn(d, 'was')) add(y.part, 'was', d, y.x)
    }
    const code = (x: Days) => withPart(codeInWords(g.t, false, null), x.part)
    const say = (d: Pick<Days, 'was' | 'now' | 'of'> & { part?: LeavePart }, text: string | ((left: boolean) => string), more: TellAt = {}) => {
      const landing = d.now.length > 0
      const iids = [...new Set([...(landing ? [...d.of.now, ...d.of.was] : d.of.was), ...(parts.size < 2 ? changed : [])].map(x => String(x.c.id)))]
      const now = dayRuns(d.now), was = dayRuns(d.was)
      /* (`left`: a squadron told only of days it left) */
      const left = (on: readonly Run[]) => landing && !now.some(x => shared(on, x).length)
      tellDays({ of: 'days', words: (_x, on) => `${cs(g.p)} · ${typeof text === 'string' ? text : text(left(on))}`, at: { iid: iids[0] ?? '', iids, sect: 'abs', sub: g.p, itype: g.t, part: d.part || undefined, ...(landing ? daysAt(now, was) : daysAt(was)), ...more } })
    }
    const text = (ds: string[]) => runsText(dayRuns(ds))
    /* a leave that left as one half and landed as another (a morning moved to an afternoon): one line, each end by its own; a
       squadron it left is told the half it had there, and the days it went to (D4432) */
    const left = [...parts.values()].filter(x => !x.was.length || !x.now.length)
    const odd = left.some(x => x.was.length) && left.some(x => x.now.length) ? left : []
    if (odd.length) {
      const at = (side: 'was' | 'now') => odd.filter(x => x[side].length), ends = (side: 'was' | 'now') => at(side).map(x => `${code(x)} ${text(x[side])}`).join(', ')
      say({ was: odd.flatMap(x => x.was), now: odd.flatMap(x => x.now), of: { was: odd.flatMap(x => x.of.was), now: odd.flatMap(x => x.of.now) } }, left => `moved on the Leave War · ${ends('was')} → ${left ? text(at('now').flatMap(x => x.now)) : ends('now')}`, { fld: 'moved' })
    }
    const saidAsOne = new Set(odd)
    for (const x of parts.values()) {
      if (saidAsOne.has(x)) continue
      if (x.was.length && x.now.length) say(x, `${code(x)} moved on the Leave War · ${text(x.was)} → ${text(x.now)}`, { fld: 'moved' })
      else if (x.was.length) {
        const st = x.of.was.flatMap(y => becameIn(env, inputRef(y.c.id), r => bids.has(r))).map(r => bids.get(r)!).find(q => x.was.includes(q.date))?.state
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
/* THE DAYS A PERSON IS SANS AND THE DAYS THEY ARE POSTED OUT, before a command and after it, as runs of days (the day a run ends is not in
   it; '' no end). A line that changes them keeps both (`pl` "person:days"), for one line can change some days and not others: a tick
   taken off on Saturday says nothing of Friday, and "To go out" must know whose act Friday's answer is (D4780; ui/pendlist.ts dayMark).
   Read off the person (engine/people.ts sansOnP) and the posting still to run, which stands in the war's store. Null: no day changed. */
function daysOf(env: CommitEnvelope | undefined, pid: string): { pl: string; pv: [string, string] } | null {
  const its = (kind: string) => env?.changes.find(c => c.collection === kind && (String(c.id) === pid || c.id === 'all')), post = its('lw.postouts'), man = its('people')
  const days = (side: 'before' | 'after') => {
    const p: any = (man ? man[side] : (PEOPLE as any)[pid]) || {}, kept: any = post?.[side], w: any = post?.id === 'all' ? kept?.[pid] : kept
    const run = w?.to && !w.gone ? nextIso(String(w.to)) : null, ahead = run && w.poDone !== run ? run : null
    const sans = post ? (outcomeOf(w) === 'sans' ? ahead : null) : sansAheadDate((PEOPLE as any)[pid]), san: [string, string][] = Array.isArray(p.sanWas) ? p.sanWas.map((s: any) => [String(s[0] || ''), String(s[1] || '')]) : []
    if (p.san) san.push([String(p.sanFrom || ''), ''])
    if (sans) san.push([sans, ''])
    return JSON.stringify({ san, archived: p.archived ? [['', '']] : outcomeOf(w) === 'overseas' && ahead ? [[ahead, '']] : [] })
  }
  const was = days('before'), now = days('after')
  return was === now ? null : { pl: 'person:days', pv: [was, now] }
}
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
    const at = (d: string, extra: any = {}) => ({ date: d, sect: 'abs', sub: pid, fld: 'posting', war: warOf(env), ...extra })
    const b: any = bm[pid] || {}, a: any = am[pid] || {}
    const name = `Leave War · ${cs(pid)}`
    const bOut = b.to ? nextIso(String(b.to)) : null, aOut = a.to ? nextIso(String(a.to)) : null
    const aWord = OUTCOME_WORD[String(a.poOutcome || '')] || '', days = daysOf(env, pid) ?? {}
    if (bOut !== aOut) {
      if (!bOut && aOut) logAction(null, `${name} · posting out ${dayWord(aOut)}${aWord ? ' · ' + aWord : ''}`, at(aOut, days))
      else if (bOut && !aOut) logAction(null, `${name} · posting out taken back · ${dayWord(bOut)}`, at(bOut, days))
      else if (bOut && aOut) logAction(null, `${name} · posting out changed · ${dayWord(bOut)} → ${dayWord(aOut)}${aWord ? ' · ' + aWord : ''}`, at(aOut, { wdate: bOut, ...days }))
    } else if (aOut && String(b.poOutcome || '') !== String(a.poOutcome || '')) {
      logAction(null, `${name} · posting out ${dayWord(aOut)} · outcome`, at(aOut, { from: OUTCOME_WORD[String(b.poOutcome || '')] || '—', to: aWord || '—', ...days }))
    }
    const bIn = b.from ? String(b.from) : null, aIn = a.from ? String(a.from) : null
    /* (marked: the day he came is no part of his going, and "To go out" names who set that: ui/pendlist.ts) */
    const IN = { pl: 'posting:in' }
    if (bIn !== aIn) {
      if (!bIn && aIn) logAction(null, `${name} · posting in ${dayWord(aIn)}`, at(aIn, IN))
      else if (bIn && !aIn) logAction(null, `${name} · posting in taken back · ${dayWord(bIn)}`, at(bIn, IN))
      else if (bIn && aIn) logAction(null, `${name} · posting in changed · ${dayWord(bIn)} → ${dayWord(aIn)}`, at(aIn, { wdate: bIn, ...IN }))
    }
  }
}
function ledgerLines(c: Change, whose: Pick<LineAt, 'unit' | 'war'>): void {
  /* ONE ENTRY PER CHANGE since the ledger went into small pieces ([OIL-AWARD-IS-A-GRANT], 29 Sep 26); an array is still
     read, entry by entry, so a change from before that shape says the same */
  const bl: any[] = Array.isArray(c.before) ? c.before : c.before ? [c.before] : []
  const al: any[] = Array.isArray(c.after) ? c.after : c.after ? [c.after] : []
  const bm = new Map(bl.map(r => [r.id, r])), am = new Map(al.map(r => [r.id, r]))
  const award = (e: any) => e && e.counter === 'oil' && +e.amount > 0
  const iso = (d: any) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
  /* (`whose`: the loaded war's squadron as `war`; another squadron's stored war, through the second store, names its squadron
     outright — `unit`, job 2's Astra 4) */
  const at = (e: any) => ({ date: iso(e.date) ? e.date : localToday(), sect: 'abs', sub: String(e.personId || ''), ...whose })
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
  /* its dates as every other date in the window: "Mon 13 Jul → Wed 15 Jul" (owner D4293 T14) */
  if (b.date !== a.date) logAction(null, `${item} · moved`, { ...at, from: isoDayWords(b.date), to: isoDayWords(a.date) })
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
  const at = (extra: any = {}) => ({ date: isoDay(a.day), sect: 'abs', sub: pid, fld: 'balance', itype: kind, war: warOf(env), ...extra })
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
  logAction(null, `Leave War · ${cs(pid)} · Grade`, { date: isoDay(last && last.from), sect: 'abs', sub: pid, fld: 'grade', war: warOf(env), from: String(note.from ?? '—'), to: String(note.to ?? '—') })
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
  const days = daysOf(env, pid)
  for (const [field, v] of seen) logAction(null, `${name} · ${field}`, { ...at, from: v.from, to: v.to, sub: pid, fld: v.fld, ...(days && (v.fld === 'san' || v.fld === 'archived') && days) })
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
/* WHAT A STEP THAT WROTE NO LINE CHANGED — asked only for the line its Undo or Redo writes, which would otherwise have
   nothing to go by and be shown under "Affects schedule" whatever it took back (his D4204: "Undo and Redo go with the
   change they reverse"). Read off the step's own records, and only where every one of them says the same:
   · calendar notes alone — one dragged before another, its people put in another order (noteLines writes no line);
   · bids alone — one placed, or its remarks, papers or till date (warLines: "a member placing his own bid is not a
     decision"). A box of the Leave War holds requests, the schedule's own credits and notices; only a request is a bid,
     never approved leave, which is an Input. So every record of the box that MOVED must be one, before and after;
   · a man's initials, flight or remarks — shown on the Quals page alone (personLines names no such line).
   The bell's lines a step wrote are no change of their own. Anything else, or two kinds in one step: undefined, and the
   line is never hidden (engine/histclass.ts histStamp). */
const QUALS_PAGE_ALONE: ReadonlySet<string> = new Set(['initials', 'flight', 'remarks'])
function linelessKind(forward: readonly Change[]): HistKind | undefined {
  const kinds = new Set(forward.filter(c => c.collection !== 'notices').map((c): HistKind | undefined => {
    const b: any = c.before, a: any = c.after
    if (c.collection === 'plan') return localOf(String(c.id)).startsWith('pp:') ? 'calendarNote' : undefined
    if (c.collection === 'lw.cell') {
      const bl: any[] = Array.isArray(b) ? b : [], al: any[] = Array.isArray(a) ? a : []
      const moved = [...bl.filter(r => !al.some(x => same(x, r))), ...al.filter(r => !bl.some(x => same(x, r)))]
      return moved.length && moved.every(r => r && r.kind === 'request') ? 'bidOrAward' : undefined
    }
    if (c.collection === 'people' && b && a) {
      const moved = [...new Set([...Object.keys(b), ...Object.keys(a)])].filter(k => !same(b[k], a[k]))
      return moved.length && moved.every(k => QUALS_PAGE_ALONE.has(k)) ? 'otherTick' : undefined
    }
    return undefined
  }))
  return kinds.size === 1 ? [...kinds][0] : undefined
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
  /* a bid placed is not listed (D263, D4417), nor is a member's change of his own waiting bid to another kind, so neither is the Undo or the
     Redo of either (his D4435, D4511). A step that did tell a line, an admin's change of it or one with a new remark, has told its days */
  if (!own.length && onlyWaitingBids(entry.forward || [])) return
  /* (in each squadron, by what the step was about there: D4432) */
  const what = (h: string | undefined) => reversalWords(describeFor(entry, h), dir)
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
  /* …and in the view of the change it reverses (D4204): by the step's own lines, or by what it changed where it wrote none */
  const was = told.size ? undefined : linelessKind(entry.forward || [])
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
    if (wrote) for (const h of homes) logAction(null, what(h), { date: localToday(), sect: 'day', ...rev, was, unit: h })
    return
  }
  for (const h of homes) for (const [date, end] of homes.length < 2 ? sorted : lineDays(told.get(h!) ?? [])) logAction(null, what(h), { date, end, sect: 'day', ...rev, was, unit: h })
}
/* a step that put waiting bids on the war, or changed waiting ones, and did nothing else: on each day every other record stands as it stood,
   and a waiting bid is there that was not, or was not so. (A bid only taken off is not one: its going is news) */
const onlyWaitingBids = (forward: readonly Change[]): boolean => forward.length > 0 && forward.every(c => {
  if (c.collection !== 'lw.cell') return false
  const waiting = (r: any) => r.kind === 'request' && r.state === 'pending', list = (x: unknown): any[] => (Array.isArray(x) ? x : [])
  const was = list(c.before), now = list(c.after), rest = (x: any[]) => x.filter(r => !waiting(r))
  return same(rest(was), rest(now)) && now.some(r => waiting(r) && !was.some(q => same(q, r)))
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

/* WHAT A STEP DID TO EACH DAY THAT IS OUT (engine/waiting.ts; HOOKS.elogDid, installed by state/store.ts): from the command's own record
   of the day before it and after it, so no control has to say it and none can say it wrongly. Handed to the first line kept of the step.
   Not for a day not out (nothing waits on it), nor where the command itself put a version out or took one back.

   A CHANGE NO LINE HAS TOLD YET waits for its maker's next line. Words typed in the Traffic window go into the day as they are typed, and
   their line is given when the box is left: any save in between took the words with it, and the line came with the command after, which had
   changed no day. So the two are told as one, from the day before the first to the day after the last. Only his own, one straight after the
   other: another's change to that day, an automatic one, an Undo, or a version out or taken back ends the wait, and nobody is named.
   A ROW THAT CAME FROM AN INPUT IS NO PART OF "straight after": the app works it out again from the input after every command
   (state/holderbase.ts), so a version loaded with a meeting's older row never stood as its command left it. What it worked out so is
   told by the same step's next line (`rest`, the step), the one given once the day is drawn again: "Friday is now Plan B". ({}: a step that
   changed the day and changed nothing, for the app put it all back.) */
/** an input whose line a command moved: from and to, each `<squadron>|<date>`, undefined where it was on no day, or is on none now */
export type LineMove = { input: string; from?: string; to?: string }
type Untold = { pid: string; was: any; now: any; rest?: number | null }
const ownRows = (d: any) => d && { ...d, ground: (Array.isArray(d.ground) ? d.ground : []).filter((g: any) => !(g?.src && !g.kept)) }
const asLeft = (left: any, now: any): boolean => same(left, now) || same(ownRows(left), ownRows(now))
/* what a step did with a day's plans, worked out as it was done (plansIn): told with its maker's next line */
type Plans = { pid: string; put?: NonNullable<DayDid['put']>; park?: NonNullable<DayDid['park']> }
/* THE LINES A STEP'S INPUTS MOVED (D4780, D4782; 2 Jan 27). A meeting's line goes to another day by the meeting's dates, and no command records that:
   the app works the line out after it. So dates cut short and put back left it on another day, and no history line said who had moved it. The step now
   says so (state/sched-commit.ts linesMoved), for the days of every week, open or not: a later move of another's with that week closed has to end the earlier
   one's. Told with the same step's next line, or never: it is known before that step's lines are kept. */
const UNTOLD = { days: new Map<string, Untold>(), off: new Map<string, Untold>(), plan: new Map<string, Plans>() }     // each by the day's own record
/* (`pid` null: a posting out that ran by itself, whose lines carry no name) */
let MOVED: { pid: string | null; step: number; days: Map<string, NonNullable<DayDid['at']>> } | null = null
const ranByItself = (env: CommitEnvelope): boolean => env.origin === 'projection' && env.type === 'lw.postoutRun'
export function rowsMoved(env: CommitEnvelope, moves: readonly LineMove[]): void {
  const pid = env.origin === 'user' ? env.actor?.personId ?? null : null
  MOVED = null
  if ((pid == null && !ranByItself(env)) || !moves.length) return
  const days = new Map<string, NonNullable<DayDid['at']>>()
  const tell = (day: string | undefined, input: string, it: [string, string]) => {
    const [unit, iso] = (day ?? '').split('|')
    /* (on a day that is not out too: another day of its week may be, and reads by which week holds the line) */
    if (unit === UNIT && iso) days.set(iso, { ...days.get(iso), ['m|' + input]: it })
  }
  for (const m of moves) { tell(m.from, m.input, ['1', '']); tell(m.to, m.input, ['', '1']) }
  if (days.size) MOVED = { pid: pid == null ? null : String(pid), step: env.seq, days }
}
const TAKEN = new WeakSet<CommitEnvelope>()
function takeIn(env: CommitEnvelope): void {
  if (TAKEN.has(env)) return
  TAKEN.add(env)
  const pid = env.origin === 'user' ? env.actor?.personId : null
  const tell = (of: Map<string, Untold>, id: string, was: any, now: any) => {
    const t = of.get(id)
    if (pid == null || was == null || now == null) of.delete(id)
    else of.set(id, { pid: String(pid), was: t && t.rest === undefined && t.pid === String(pid) && asLeft(t.now, was) ? t.was : was, now })
  }
  for (const c of env.changes as any[]) {
    const id = String(c.id)
    if (c.collection === 'days') {
      tell(UNTOLD.days, id, c.before, c.after)
      for (const of of [UNTOLD.off, UNTOLD.plan]) if (of.get(id)?.pid !== String(pid)) of.delete(id)      // another's change to the day ends every wait on it
    }
    /* the warnings hidden on it: a hide, and what a version loaded or a plan put in its place brought with it */
    else if (c.collection === 'sched.mutes') tell(UNTOLD.off, id, c.before ?? [], c.after ?? [])
  }
  /* (after the days: a plan put in sets where the day's untold change starts from) */
  for (const c of env.changes as any[]) if (c.collection === 'sched.book' && !same(c.before?.cd, c.after?.cd)) plansIn(env, c, pid == null ? null : String(pid))
  for (const c of env.changes as any[]) if (c.collection === 'sched.book' && !same(c.before?.cv, c.after?.cv)) for (const of of Object.values(UNTOLD)) of.delete(String(c.id))
}

/* A PLAN PARKED, A PLAN PUT IN (engine/waiting.ts DayDid, lineOf; D99, D4597). A day with several plans is not built in the order
   things were pressed, so the step that parks a plan and the step that puts one in each say so here, from the command's own record
   of the day's book before it and after it, as it is done. No door says anything, and nothing reads a plan's id back out of the
   history afterwards (which is how a look or a copy took another's name three times: an id is used again, a copy looks like a
   switch, and the first copy of a day leaves a plan that had no id).
   - PARKED: every plan that is not the live day after the step and was the live day before it, or was not there (the first
     "+ Alt Plan" turns the day as it stood into the first of them). Under its ticket (engine/drafts.ts parkedNow) goes where its
     stretch of acts began: the putting-in the live day stood on.
   - PUT IN: the plan that was parked before the step and is the live day after it: the ticket it took up, and its base. A copy
     ("+ Alt Plan") parks and puts nothing in: the live day goes on with its own acts, so a copy can take nobody's name.
   A delete, a rename and a delete down to one park nothing and put nothing in: they leave no record, and need none. */
const ticketOf = (plan: any): string => (Array.isArray(plan?.parked) && typeof plan.parked[0] === 'string' ? plan.parked[0] : '')
function plansIn(env: CommitEnvelope, book: any, pid: string | null): void {
  const id = String(book.id), { unit, local } = split(id), [week, n] = local.split('#'), di = +n!
  if (pid == null || unit !== UNIT || week !== CURWEEK || !dayApproved(di)) { UNTOLD.plan.delete(id); return }
  const iso = dayIso(week!, di), b = book.before ?? {}, a = book.after ?? {}
  const was: any[] = Array.isArray(b.dr) ? b.dr : [], now: any[] = Array.isArray(a.dr) ? a.dr : []
  const held = UNTOLD.plan.get(id), mine = held && held.pid === pid ? held : undefined, t: Plans = { pid, ...(mine?.park && { park: { ...mine.park } }), ...(mine?.put && { put: mine.put }) }
  const { active, wall } = elogStanding(di, iso), rows = ELOG.rows
  const parked = now.filter(x => x && x.id !== a.cd && ticketOf(x) && (x.id === b.cd || !was.some(y => y && y.id === x.id)))
  if (parked.length) {
    /* (the live day put in by a step that has no line yet: where its stretch began cannot be named) */
    const on = mine?.put ? '?' : rows[lineOf(rows, iso, active, wall).put]?.lineId ?? ''
    for (const x of parked) (t.park ??= {})[ticketOf(x)] = on
  }
  const from = was.find(x => x && x.id === a.cd && x.id !== b.cd)
  if (from) {
    t.put = planPutIn(from, mine?.park?.[ticketOf(from)], di, iso, rows, active)
    /* what he changed on the plan he left and no line had told is not this plan's: the day's untold change starts again, from the
       plan as it was parked to the day as the step left it (what the putting-in itself altered) */
    const day: any = (env.changes as any[]).find(c => c.collection === 'days' && String(c.id) === id)
    if (day?.after != null && from.d != null) UNTOLD.days.set(id, { pid, was: from.d, now: day.after })
    else UNTOLD.days.delete(id)
  }
  if (t.park || t.put) UNTOLD.plan.set(id, t)
}
/* WHAT A PARKED PLAN BRINGS AS IT IS PUT IN. Three cases, each decided by what is kept and never by a guess, nor by the clock:
   1. Parked before the day went out as it now stands (its stamp names an earlier issue, or none; or the record of its parking
      stands before the line that put the day out, which tells a day taken back and put out again under the same number):
      nothing has been done on it since, so all it differs by from the day that went out stood on it then. That is its base,
      measured here, once.
   2. Parked since, and the record of that parking is kept (found by its ticket): its base is the base of the putting-in its
      stretch began with (it was put in before, and what it brought then is what it brings now); it began with none: it was the
      live day as the day went out, or a copy of what was, and brought nothing.
   3. Parked since and no record (its line is gone, or was never kept), or a plan with no stamp (parked before this was built):
      nothing is known. No ticket, no base, and "To go out" names nobody for what it brings.
   EACH ISSUE BY ITSELF, for an amendment can be taken back and an older one stand again: the day of every issue the plan was parked
   before is measured now (`back`), and for the others the putting-in its stretch began with has said it. */
function planPutIn(from: any, untold: string | undefined, di: number, iso: string, rows: readonly ELogRow[], active: (r: ELogRow) => boolean): Put {
  const ticket = ticketOf(from), then = ticket ? Number(from.parked[1]) : NaN, ver = dayCurVer(di), issue = ver == null ? -1 : verSeq(String(ver))
  if (!ticket || !Number.isInteger(then)) return { of: '' }
  let p = -1                                                              // the line that keeps the record of its parking
  if (untold == null) for (p = rows.length - 1; p >= 0 && !(active(rows[p]!) && rows[p]!.did?.[iso]?.park?.[ticket] != null); p--);
  /* the issue of this number went out after that line: a number is used again once its amendment is taken back */
  const outSince = (k: number, i: number) => i >= 0 && rows.some((r, j) => j > i && active(r) && elogPutOut(r, iso, k)), before = (k: number) => k > then || outSince(k, p)
  const on = untold ?? (p >= 0 ? rows[p]!.did![iso]!.park![ticket]! : null)
  if (on == null && !before(issue)) return { of: '' }
  const at = on && on !== '?' ? rows.findIndex(r => r.lineId === on) : -1, had = at >= 0 && active(rows[at]!) ? rows[at]!.did?.[iso]?.put : undefined
  const back: Record<string, Did> = { ...had?.back, ...(had?.vs != null && { [had.vs]: had.base ?? {} }) }
  /* (of an issue taken back since, or of another that had this one's number) */
  for (const k of Object.keys(back)) if (+k > issue || outSince(+k, at)) delete back[k]
  for (let k = 0; k <= issue; k++) {
    const snap: any = before(k) ? daySnapOf(di, verId(iso, k)) : null
    if (snap?.d && from.d) back[k] = whatChanged(snap.d as Day, from.d as Day, di) ?? {}
  }
  const base = back[issue]
  delete back[issue]
  return { of: ticket, vs: issue, ...(base && (base.at || base.of) && { base }), ...(Object.keys(back).length && { back }) }
}
/** for a line of this person's, now being kept: all he did to the days that are out that no line has told. `ran`: for a line, with no name, of a posting
 *  out that ran by itself, about this input: where its line went, told once */
export function elogDidNow(pid: string | null, ran?: string): Record<string, DayDid> | null {
  const env = activeEnvelope()
  if (env && ran && MOVED && MOVED.pid === null && MOVED.step === elogStepNow()) {
    const k = 'm|' + ran, out: Record<string, DayDid> = {}
    for (const [iso, at] of MOVED.days) if (at[k]) { out[iso] = { at: { [k]: at[k]! } }; delete at[k] }
    return Object.keys(out).length ? out : null
  }
  if (!env || pid == null || env.origin === 'restore') return null
  if (env.type !== 'elog.line') takeIn(env)
  const out: Record<string, DayDid> = {}, its = new Set(env.changes.map(c => String(c.id)))
  const told = <T extends { pid: string }>(of: Map<string, T>, did: (t: T, di: number, id: string) => DayDid | null) => {
    for (const [id, t] of [...of]) {
      const { unit, local } = split(id), [week, n] = local.split('#'), di = +n!
      if (t.pid !== String(pid) || unit !== UNIT) continue
      of.delete(id)
      const now = week === CURWEEK && dayApproved(di) ? did(t, di, id) : null
      if (!now) continue
      const iso = dayIso(week!, di), had = out[iso]
      out[iso] = { ...had, ...now, ...((had?.at || now.at) && { at: { ...had?.at, ...now.at } }) }
    }
  }
  /* (as the day stands: a day put in its place since, by no command, is not what he left) */
  const step = elogStepNow()
  told(UNTOLD.days, (t, di, id) => {
    if (!its.has(id)) return (t.rest === undefined || t.rest === step) && asLeft(t.now, DAYS[di]) ? whatChanged(t.was, DAYS[di] as Day, di) ?? (whatChanged(t.was, t.now, di) && {}) : null
    UNTOLD.days.set(id, { pid: t.pid, was: t.now, now: t.now, rest: step })
    return whatChanged(t.was, t.now, di)
  })
  told(UNTOLD.off, t => {
    const [a, b]: Set<string>[] = [new Set(t.was), new Set(t.now)], moved = [...new Set([...a, ...b])].filter(k => a.has(k) !== b.has(k))
    return moved.length ? { at: Object.fromEntries(moved.map(k => ['h|' + k, a.has(k) ? ['h', ''] : ['', 'h']])) } : null
  })
  told(UNTOLD.plan, t => ({ ...(t.put && { put: t.put }), ...(t.park && { park: t.park }) }))
  if (MOVED && MOVED.step === step && MOVED.pid === String(pid)) {
    for (const [iso, at] of MOVED.days) out[iso] = { ...out[iso], at: { ...out[iso]?.at, ...at } }
    MOVED = null
  }
  return Object.keys(out).length ? out : null
}

/* ---- the subscriber ---- */
export function changeLinesFor(env: CommitEnvelope): void {
  try {
    /* A POSTING OUT THAT RUNS BY ITSELF ON ITS DATE keeps what it did to each input, as a person's command does, with no name (D2808), each line saying whose
       posting it was (state/deletiondid.ts): "To go out" reads it there */
    if (ranByItself(env)) {
      const did = deletionDid(env), liveOf = liveInputs()
      for (const c of env.changes) { const whose = c.collection === 'inputs' ? did.get(String(c.id)) : undefined; if (whose) unsigned(() => inputLines(c, false, liveOf), whose) }
      return
    }
    if (env.origin !== 'user') return
    keepLineUnit(env)
    const war = !!(env.scope && (env.scope as any).module === 'lw')
    const replaced = replacementLines(env)
    /* in a Leave War decision the approvals are read by the halves they cover (warInputLines) — which is also what tells
       the war's own side which request left because it was approved, and which came back because an approval was taken
       back, so neither is said twice */
    const liveOf = liveInputs()
    const wi: WarInputs = war ? warInputLines(env) : { said: new Set() }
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
      else if (c.collection === 'lw.ledger') ledgerLines(c, { war: warOf(env) })
      else if (c.collection === 'lwx.ledger') ledgerLines(c, { unit: split(String(c.id)).unit || undefined })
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
      // A28 (D2001): the mute key already identifies the person and both items across changes of time.
      const change = h && env.changes.find(c => c.collection === 'sched.mutes' && String(c.id).endsWith('#' + h.di))
      if (h && change) {
        const before = Array.isArray(change.before) ? change.before : []
        const after = Array.isArray(change.after) ? change.after : []
        const unchanged = new Set(h.hidden ? before : after)
        const key = (h.hidden ? after : before).find(k => !unchanged.has(k))
        // C4: keep the owning row while it still exists. A clash, a shared
        // warning or a whole-day issue has no single row to take it away.
        const matches = (workingWarn().byDay[h.di]?.warns || []).filter((w: unknown) => hideKey(w) === key)
        const pl = hidePlace(key, matches)
        logAction(h.di, `Warning · ${h.words}`, { sect: 'day', from: h.hidden ? 'flagged' : 'hidden', to: h.hidden ? 'hidden' : 'flagged again', ...(key ? { pl, pv: h.hidden ? ['', 'h'] : ['h', ''] } : {}) })
      }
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
      warLines(env, replaced)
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
  setAppsWords((env, row) => !!APPS_WORDS.get(env)?.has(wordsOf(row)))
  onCommit(noteTurnStep)
  onCommit(takeIn)
  onCommit(changeLinesFor)
}
