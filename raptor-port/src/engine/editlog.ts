import type { DayDid } from './waiting'
import { inputsOnDay, inputSpanIso } from './inputs'
import { SCHED, dayCurVer } from './publish'
import { DAYS } from './data'
import { PEOPLE } from './people'
import { HOOKS, store } from './hooks'
import { ridKey, posKey } from './rowids'
import { waveValue } from './restore'
import { CURWEEK } from './waves'
import { dayIso, verSeq } from './verid'
import { REPORTING_LABEL } from './reporting'
import { UNIT, BOOT_UNIT } from './unitview'
import { homeUnitOf } from './roster'
import { histKind, histStamp, isHistPage, type HistKind, type HistPage } from './histclass'

/* THE EDIT LOG (owner, 11 Aug 26) — who changed which detail, when, and what
   it was before. The board's History toggle reads it two ways: a bubble on
   one detail, and a listed view of the lot in time order.

   WHAT IT IS NOT, and the owner was told so before it was built: this is a
   session log, not an audit trail. The schedule itself lives in one browser
   and clears on reload (HANDOFF's first bullet — no shared data), so the log
   can only hold what was typed on THIS device since login, and `who` is
   whoever is logged in here. The day the app gains a server, `HOOKS.whoami`
   starts returning other people's names and nothing else here changes; that
   is the whole reason the name arrives through a hook rather than being read
   from the session directly (the engine must stay free of state/).

   It is deliberately NOT in histSnap(): an undo restores the schedule, it
   does not un-happen. Undoing a change leaves its entry standing and adds
   nothing new — the log records what a person did, and pressing undo is
   itself something a person did to the schedule, not to the record of it.
   A log you can rewrite by pressing undo is not a log. */

/* THE CHANGE HISTORY ([DRAFT-PENDING], 28 Sep 26 — D168, D170, D336 (b)). The session log above grew into the
   squadron's change history, which the one changes window reads:
   - DURABLE: saved through the settings store (one row per line since [DB-READINESS] phase 4.3 — below) and loaded at boot, and NO LONGER cleared at sign-in or
     sign-out (D336 (b), built on yes and put on his look card) — the history is the squadron's record, shared by
     everyone on the browser; what is NEW is per person (state/changes.ts). Still OUTSIDE undo, as it always was:
     written raw, never a command-layer record, so the global undo never rewinds it. Until the database another
     device never sees these lines (one browser per store) — said here, never on screen.
   - WEEK-SAFE: every line keeps its CALENDAR day (`date`, ISO), taken when it is written. `di` alone named a day of
     whichever week was loaded, so a Monday line made on the week of 13 Jul showed under 20 Jul's Monday too.
   - `end` — the last day of an absence line that spans days; `iid` — the input a line is about.

   ONE STORED ROW PER LINE ([DB-READINESS] group A, phase 4.3 — plan §2.5's matrix; Fable F2-01/F2-02, Astra R2-06). The
   history was ONE record, rewritten whole by a save queued on the microtask queue — after the command's saved group
   had gone, so a line never travelled with its command (and never appeared in its change-log batch). Now each line is
   `settings/elog:<lineId>`, written the moment it is KEPT (inside the command, at its latched effects — so a refused
   command still leaves none), and a line kept with no command running goes through a door of its own (setElogDoor —
   the state layer opens a tiny command for it) so it is never a bare write:
   - `lineId` — the line's identity, minted per page life and rising (`<page>.<n>`); `t` — its wall clock. The history's
     ORDER is (t, lineId) — the same on every reload and on every client (two tabs' lines interleave by time) — and
     "seen" and an account's `seenFrom` are POSITIONS in it (state/changes.ts);
   - `seq` — only the line's place in the list loaded NOW (1, 2, 3 … at boot; the next as each is kept). Never stored:
     two browsers' numbers would mean nothing to each other. The database's `EditLog.seq` is its own, store-assigned;
   - the 2,000 cap deletes the oldest line's row in the same write that adds the newest; a boot loads the newest 2,000
     by (t, lineId). */
export type ELogRow = {
  seq: number         // its place in the list loaded now — never stored (see above)
  lineId: string      // the line's identity: `<page>.<n>`, rising within a page life; its row is `elog:<lineId>`
  t: number           // wall clock at the moment of the edit
  who: string         // display name, from HOOKS.whoami() -- the signed-in callsign since [ACCOUNTS]
  pid?: string | null  // the person behind it (HOOKS.whoamiId), so the changes window can draw a renamed callsign live
  di: number | null   // which day of the week LOADED at the time it landed on (null for a note with no day)
  date: string | null // the calendar day (ISO) it is on — the week it belongs to; null for a line with no day
  end?: string        // the last calendar day, for a line that spans days (an absence)
  wdate?: string      // the span BEFORE the change, when it moved (Astra DP-05): an absence moved from 1–2 Aug to 6–7 Aug
  wend?: string       //   shows on both spans, never on the days between
  iid?: string        // the input the line is about (an absence line)
  grp?: string        //   and, for one record of a SHARED input, its group id — the changes window files the men of one filing under one item (D663)
  itype?: string      //   and its TYPE, so a gone input's item keeps its name ("Input · Ranger · LL" — [CHG-BY-ITEM], Astra FR-04)
  part?: string       //   and which part of its day a line about leave is about: 'am', 'pm', or its set hours (leavewar/leavewords.ts LeavePart)
  iname?: string      //   and its own TITLE where it had one ([INPUT-OWN-TITLE]) — a deleted "Sports day" is not headed "Event"
  iids?: string[]     // EVERY input the line is about, when more than one (a war move files the moved day as a new record —
                      //   the line keeps the one it left too, so "To go out" finds it by id: Astra's round-3 read, R3-02)
  runs?: DayRun[]     // the EXACT days after, as runs — the first and last day of each — when they are more than one run (a gap
                      //   day between is untouched — R3-03): a line about an input that runs to 31 Dec 9999 never lists its days
  wruns?: DayRun[]    //   and before
  days?: string[]     // …or listed one by one: the war's own decision lines, whose days are the cells dragged, and lines kept
  wdays?: string[]    //   before the runs (23 Dec 26). Read by lineRuns and rowTouches alone, below
  all?: 1             // the line is about the input as a WHOLE (several people, or ALL AVAIL): it belongs to the input, whoever
                      //   is in it now, and `sub` is only the name this squadron's copy is kept under (engine/lineinput.ts)
  po?: string         // on a line of an act nobody pressed (no name, D2808): the person whose posting out, run on its date, did it (`unsigned`, below)
  sub?: string        // the PERSON a Quals, Leave War or absence line is about, by his id (a rename never loses it — Astra 03)
  fld?: string        //   and which of his details (q, seat, pers, san, sxo, archived, deleted, cs, a qualification's key;
                      //   'roster' — added to the roster; 'posting' — a posting out or in, [CHG-BY-ITEM]; 'whose' — an input of one
                      //   handed to another man, who is in `sub` (state/changelines.ts — 13 Oct 26, so History tells it on his puck))
  sect?: string       // what a line with no key is about — 'abs' (an absence, the Leave War), 'quals', 'day' — which the
                      //   changes window reads to file it under its item (ui/changesmodel.ts itemOf; Group by Where went, D345)
  u?: string          // the unit (squadron) whose history it is — the unit in view when it was kept (the full check of
                      //   multi-squadron batch 1, 18 Nov 26: one history for both squadrons showed 149's lines, private
                      //   reasons included, in 142's changes window, and either squadron's sweep cleared both). The list in
                      //   memory holds the unit in view's lines only (elogLoad, read again at a unit switch); a saved line
                      //   with none is the boot unit's (only the demo's stored data has none — D56)
  /* WHICH STEP, AND WHICH STEPS AN UNDO TOOK BACK ([DRAFT-COUNT-AFTER-UNDO] — his D3461, D3462; the plan
     docs/superpowers/plans/2026-12-11-draft-count-after-undo.md, its stored part read by a fresh Fable first, whose simpler
     shape this is). Nothing else ties an Undo's line to the lines it took back: by it the Undo stands on the days,
     and in the view, of what it plays (elogRowsForDates; histclass.ts; ui/changesmodel.ts linesFor). Every line is listed (D338) */
  step?: string       // the step (one person's command, as Undo knows it) whose line this is — elogStepId, given as the line is kept
  rv?: 'undo' | 'redo' //   on an Undo's or a Redo's own line: which
  steps?: string[]    //   and the steps it took back or brought back (the step and any change the app folded into it)
  /* THE PLACE OF A LINE ([DRAFT-COUNT-HANDOVER] step (2), the count — his D3466, D3954, D3956, D4569; the design
     docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md §2). A line with a `key` names its place, a line without one — a row
     added or removed, a cancel, an input's own change, a warning hidden — had none. Read today for a cancelled row's name
     and reason (ui/changesmodel.ts cxWords, D4572), an input's lines on its present day (elogInputDays) and the stamp below;
     the rest was read by the count of what is "new", which is out (D4585), and is still kept: it cannot be filled in later. A keyed line can also distinguish the field or note within a shared address. A keyless line without them (kept before
     12 Dec 26 — demo data, D56) is its own place and counts while unseen, as it always did */
  pl?: string         // the netting place: `row:<rid path>` (several rows of one line joined by `|`), `cx:<rid key>`, `hide:<mute key>` or `hide-row:<rid>:<mute key>`, `inp:<iid>[:<field>]`, `sign:<role>`, `note:<rid>`, `role`, `fly`, `wave`
  /* THE STAMP (step 7 of [DRAFT-COUNT-HANDOVER] — his D4204, D4293 T9): worked out from the line itself as it is kept, in
     push below and nowhere else (engine/histclass.ts holds the table). A line with none was kept before it; what its fields
     prove decides (affectsSchedule) */
  page?: HistPage     // the page the line belongs to
  affects?: boolean   //   and whether it is under "Affects schedule" in All changes, or under "Everything" alone
  pv?: [string, string] // the place's value before and after, where `from` / `to` are words and not the value ('' — not there / off)
  /* WHAT ITS STEP DID TO EACH DAY THAT IS OUT (engine/waiting.ts DayDid), by the calendar day: on the first line of the step alone, worked
     out from the day before and after the step and never from the line's words. "To go out" names a change's maker from it. A line kept
     before it has none, and nobody is named for what that step did */
  did?: Record<string, DayDid>
  /* this line's own record did not read whole (set as it is read, never saved). "To go out" does not follow the lines before it in order
     of time (elogStanding): a plan may have been put in there, and what was done before that may be another plan's */
  dark?: 1
  key: string        // the slot key, '' for a structural note
  lbl: string         // WHAT it was, in words — frozen at log time, see below
  from: string
  to: string
}

/* 2,000 rows (was 400 while the log lived only as long as the tab). One row is a handful of short strings; 2,000 of
   them is a few hundred KB in the browser's store beside the weeks — a busy fortnight of several schedulers. The
   oldest leave first; the database keeps the history properly, with its own retention. */
export const ELOG: { rows: ELogRow[]; cap: number; next: number } = { rows: [], cap: 2000, next: 1 }

/* test and admin-sweep helper: the in-memory list emptied (the saved record follows on the next save). A sign-out
   no longer calls it (D336 (b)). */
export function elogClear() { ELOG.rows.length = 0; ELOG.next = 1; OVER = [] }

/* the calendar day of a day index of the week loaded NOW — taken at write time, so a week switch never moves it */
export function dateOfDi(di: number | null | undefined): string | null {
  if (di == null || !Number.isFinite(+di) || +di < 0 || +di > 6) return null
  try { return dayIso(CURWEEK, +di) } catch (_) { return null }
}

/* today's calendar day, in the browser's own time — the day a line with no schedule day of its own is on (a roster
   change, the history cleared) */
export function todayIso(): string {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/* does a line cover this calendar day? (an absence line covers every day from `date` to `end`, and — when it moved —
   every day of the span it came from, `wdate` to `wend`; never the days between the two. When its days are not one run
   it keeps them exactly — `runs`, `wruns`, or listed in `days`, `wdays` — and only those count: a gap day between is
   untouched, Astra's round-3 read) */
const inSpan = (a: string | null | undefined, b: string | null | undefined, iso: string) =>
  !!a && a <= iso && iso <= (b && b > a ? b : a)
/* a RUN of days: the first and the last of them */
export type DayRun = readonly [string, string]
export type LineDays = { date?: string | null; end?: string | null; wdate?: string | null; wend?: string | null; days?: readonly string[]; wdays?: readonly string[]; runs?: readonly DayRun[]; wruns?: readonly DayRun[] }
/* THE DAYS A LINE NAMES, AS RUNS — the days it reached (`now`) and the days it left (`was`). The one reading of a line's days
   for anything that carries them on (an Undo's line, whose history a line is, a deleted leave's days in the person window):
   `date`–`end` read by hand is only the OUTER edge of a line that keeps its exact days. */
const oneRun = (a?: string | null, b?: string | null): DayRun[] => (a ? [[a, b && b > a ? b : a]] : [])
const eachDay = (ds: readonly string[]): DayRun[] => ds.map(d => [d, d] as const)
export function lineRuns(r: LineDays): { now: DayRun[]; was: DayRun[] } {
  return {
    now: r.runs ? r.runs.slice() : r.days ? eachDay(r.days) : oneRun(r.date, r.end),
    was: r.wruns ? r.wruns.slice() : r.wdays ? eachDay(r.wdays) : oneRun(r.wdate, r.wend),
  }
}
const inRuns = (rs: readonly DayRun[], iso: string) => rs.some(r => r[0] <= iso && iso <= r[1])
const nextDay = (iso: string): string => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10) }
/** runs of days in order, those that touch or overlap made one */
export function joinRuns(rs: readonly DayRun[]): DayRun[] {
  const out: DayRun[] = []
  for (const r of [...rs].sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0))) {
    const last = out[out.length - 1]
    if (last && (r[0] <= last[1] || r[0] === nextDay(last[1]))) { if (r[1] > last[1]) out[out.length - 1] = [last[0], r[1]] }
    else out.push(r)
  }
  return out
}
/** every day these lines name, reached or left, as runs: what an Undo of them is told on */
export const lineDays = (rs: readonly LineDays[]): DayRun[] =>
  joinRuns(rs.flatMap(r => { const x = lineRuns(r); return [...x.now, ...x.was] }).filter(r => isoOk(r[0]) && isoOk(r[1])))
/* …and is it one of the days the line REACHED, not one it left (where a tap on the line first looks) */
export const lineReaches = (r: LineDays, iso: string): boolean => inRuns(lineRuns(r).now, iso)
export function rowTouches(r: LineDays, iso: string): boolean {
  return (r.runs ? inRuns(r.runs, iso) : r.days ? r.days.includes(iso) : inSpan(r.date, r.end, iso))
    || (r.wruns ? inRuns(r.wruns, iso) : r.wdays ? r.wdays.includes(iso) : inSpan(r.wdate, r.wend, iso))
}

/* the seven calendar days of a week key ('dd/mm/yyyy', its Monday) */
export function weekDates(weekKey: string = CURWEEK): string[] {
  const out: string[] = []
  for (let i = 0; i < 7; i++) { try { out.push(dayIso(weekKey, i)) } catch (_) { /* a malformed key reads no days */ } }
  return out
}

/* every line on any day of a week, NEWEST FIRST — the changes window's whole data path for a week — by the one answer to "is this
   line on this day" (rowTouches): a line that keeps its exact days is on those alone, so a week lying BETWEEN two of them holds none
   of it (the outer span said it did, and the phone promised gold dots there).
   Keep the original calendar dates. A detail also belongs to the live input's days,
   including the particular Undo or Redo line that plays that detail — the days it is on now IN THE SQUADRON IN VIEW, whose
   history this list is: a day of it that is another squadron's is never one (D2194, D4432). */
export function elogInputDays(days: string[]): Map<string, string[]> {
  const live = new Map<string, string[]>()
  for (const day of days) for (const input of inputsOnDay(UNIT, day)) {
    const span = inputSpanIso(input)
    if (!span || input.acc === 'r' || !inSpan(span[0], span[1], day)) continue
    const key = 'inp:' + input.iid, here = live.get(key) || []
    here.push(day); live.set(key, here)
  }
  return live
}
/** What a posting out did to an INPUT as it ran by itself: kept for "To go out" to read (`po`, above), and not yet listed in any window, dot or bubble
 *  (its seats' lines are, as ever). They belong in All changes, with no name (D263, D337): owed, for nothing new is put before him unseen (D1625), [POSTING-RUN-LINES]. */
export const unlisted = (r: ELogRow): boolean => !!(r.po && r.iid)
export function inputDetail(r: ELogRow): string | undefined {
  return r.iid && r.pl?.startsWith('inp:' + r.iid + ':') ? 'inp:' + r.iid : undefined
}
export function elogRowsForDates(days: string[]): ELogRow[] {
  const live = elogInputDays(days), steps = new Map<string, ELogRow[]>()
  return ELOG.rows.filter(r => {
    if (unlisted(r)) return false
    const input = inputDetail(r)
    if (input && live.has(input)) {
      if (r.step) {
        const lines = steps.get(r.step) || []
        lines.push(r); steps.set(r.step, lines)
      }
      return true
    }
    return days.some(d => rowTouches(r, d)) || !!r.steps?.some(step => steps.get(step)?.some(line => {
      const d = r.rv === 'undo' ? line.wdate ?? line.date : line.date
      return d && rowTouches(r, d)
    }))
  })
}
export function elogWeekRows(weekKey: string = CURWEEK): ELogRow[] {
  return elogRowsForDates(weekDates(weekKey)).reverse()
}
/* THE STEPS UNDONE NOW: over the whole history, oldest first, an Undo's line marks the steps it names and a Redo's unmarks
   them. Asked by a person's own list of leave (leavewar/ui/personleave.ts) */
export function undoneSteps(): Set<string> {
  const out = new Set<string>()
  for (const r of ELOG.rows) {
    if (r.rv === 'undo') for (const s of r.steps || []) out.add(s)
    else if (r.rv === 'redo') for (const s of r.steps || []) out.delete(s)
  }
  return out
}
/** is this the line that put the day out under this number? (An amendment taken back leaves its number to the next one) */
export const elogPutOut = (r: ELogRow, iso: string, seq: number): boolean => r.date === iso && r.sect === 'day' && r.lbl === `Published — ${seq ? 'AL' + seq : 'the Original'}`
/** THE HISTORY AS "TO GO OUT" READS IT FOR ONE DAY: which lines stand (not an Undo's or a Redo's own, nor one taken back), and the
 *  place of the line that put the day out as it now stands (-1: not kept). One body for the list (ui/pendlist.ts) and for the step
 *  that parks a plan or puts one in (state/changelines.ts), so the two cannot read the history two ways. */
export function elogStanding(di: number, iso: string): { active: (r: ELogRow) => boolean; out: number; wall: number } {
  const undone = undoneSteps(), rows = ELOG.rows
  const active = (r: ELogRow) => !r.rv && !(r.step && undone.has(r.step))
  const ver = dayCurVer(di), seq = ver == null ? null : verSeq(ver)
  let out = -1, wall = 0
  rows.forEach((r, i) => {
    if (seq != null && active(r) && elogPutOut(r, iso, seq)) out = i
    if (r.dark) wall = i + 1      // the first place past every record that will not read
  })
  return { active, out, wall }
}

/* ---- saving and loading (D336 (b); one row per line since [DB-READINESS] group A, phase 4.3) ---- */
const ROW_PFX = 'elog:'
/* the page's own part of every lineId, and its counter — a line kept later in this page life sorts after one kept
   earlier, even within the same millisecond */
const PAGE = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
let LINE_N = 0
const mintLineId = () => `${PAGE}.${(++LINE_N).toString(36).padStart(6, '0')}`
/* A PARKING'S TICKET (engine/drafts.ts; engine/waiting.ts DayDid `park`): a parked plan keeps it, and the record of that parking is
   kept under it, so the two find each other without a plan's id (used again after a delete) and without the clock. Never the shape
   of a lineId or of a step. */
let TICKET_N = 0
export const elogTicket = (): string => `${PAGE}.p${(++TICKET_N).toString(36)}`
/* a step's identity on the saved lines: this page life's part and the command's number — `<page>.s<seq>`, never the shape
   of a lineId. An Undo reaches only this page life's steps, so the number needs no more than the page to be unique. */
export const elogStepId = (seq: number) => `${PAGE}.s${seq.toString(36)}`
/* EACH STEP'S LINES, this page life, as they were kept — for two things its Undo's line cannot say for itself. WHERE THEY
   WERE FILED, AND ON WHICH DAYS (R6 of chat 346's reads, Fable F2): a step's line about one man is
   filed in HIS squadron, whatever squadron is in view (push, below) — so its Undo's line, which names nobody, must go
   there too, or the two never meet in one list and that squadron still counts the change taken back (D3461). Kept for
   every step of the sign-in, as long as the Undo list itself: no cap — capped at 500, the oldest steps' Undo and Redo
   were filed in the squadron in view (N7 of chat 351's fix read, Astra) — and emptied with the Undo list at every sign-in
   and sign-out (state/store.ts resetSession, elogStepUnitsClear; D148: the list clears when they sign out).
   And WHETHER THE CHANGE AFFECTED THE SCHEDULE: an Undo's line goes with the change it reverses (D4204 — histStamp). */
const STEP_LINES = new Map<string, ELogRow[]>()
function noteStepLine(r: ELogRow): void {
  const s = STEP_LINES.get(r.step!)
  if (s) { s.push(r); return }
  STEP_LINES.set(r.step!, [r])
}
export function elogStepUnitsClear(): void { STEP_LINES.clear() }
/* the lines an Undo's or a Redo's own line takes back or brings back: those filed in its squadron, or, where it had to be
   filed in another, all of them */
function linesReversed(r: ELogRow): ELogRow[] {
  const all = (r.steps || []).flatMap(st => STEP_LINES.get(st) || []), here = all.filter(x => x.u === r.u)
  return here.length ? here : all
}
/* the squadrons the given steps' lines were filed in, this page life, each with the days of its own lines (rowTouches
   reads them) — none known: empty */
export function elogStepUnits(steps: readonly string[]): Map<string, LineDays[]> {
  const out = new Map<string, LineDays[]>()
  for (const st of steps) for (const r of STEP_LINES.get(st) ?? []) { const l = out.get(r.u!); if (l) l.push(r); else out.set(r.u!, [r]) }
  return out
}
/* the history's order: (t, lineId) — a position is the pair */
export type LinePos = { at: number; lineId: string }
export const posOf = (r: { t: number; lineId: string }): LinePos => ({ at: r.t, lineId: r.lineId })
export function posCmp(a: LinePos, b: LinePos): number {
  return a.at - b.at || (a.lineId < b.lineId ? -1 : a.lineId > b.lineId ? 1 : 0)
}
const lineCmp = (a: ELogRow, b: ELogRow) => posCmp(posOf(a), posOf(b))
/* where the history stands NOW — the newest line's position, or "nothing before this moment" when there is none: what an
   account made now remembers as `seenFrom` (every line after it is news to him) */
export function elogNow(): LinePos {
  const last = ELOG.rows[ELOG.rows.length - 1]
  return last ? posOf(last) : { at: Date.now(), lineId: '' }
}
/* a line as its row stores it: everything but its in-memory place */
function rowValue(r: ELogRow): any { const { seq: _seq, ...rest } = r; return rest }
function writeRow(r: ELogRow) { store.set(ROW_PFX + r.lineId, rowValue(r)) }
function dropRow(r: ELogRow) { store.set(ROW_PFX + r.lineId, null) }

/* kept for the callers that asked for "save now" (a sign-out, the tests): every line is saved as it is kept, so there is
   nothing left to write */
/* a sign-out keeps every line still held before the session ends (the line already names who) */
export function elogFlush(): void { flushHeld() }
const str = (v: any) => (typeof v === 'string' ? v : '')
const isoOk = (v: any) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
/* read the saved history back (boot): every `elog:` row, in (t, lineId) order, the newest `cap`, numbered afresh. Read
   defensively and never written back: a row that will not read, or lacks its time, is left as it is and not read (only
   an explicit delete removes a row — plan §2.2); its id is its key's. The old whole-history record (`settings/elog`)
   is never read: the fold turns it into rows (elogConverter, state/settingsrows.ts). */
/* the saved lines of the squadron in view past its limit, left by one who might not delete them (push): not read, and deleted
   with the next line kept by one who may */
let OVER: ELogRow[] = []
/* what its step did, as stored: a day that does not read whole is left out, and nobody is named by it */
function didIn(v: any): Record<string, DayDid> | undefined {
  const obj = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x), words = (x: any) => Array.isArray(x) && x.every(w => typeof w === 'string')
  const pair = (x: any) => words(x) && x.length === 2, places = (x: any, of: any[]) => Array.isArray(x) && x.every(i => Number.isInteger(i) && i >= 0 && i < of.length)
  const did = (d: any) => (!d.at || (obj(d.at) && Object.values(d.at).every(pair)))
    && (!d.of || (obj(d.of) && Object.values(d.of).every((l: any) => obj(l) && words(l.lines) && places(l.was, l.lines) && places(l.now, l.lines))))
  /* (a plan put in, a plan parked: engine/waiting.ts DayDid. A day kept with the earlier `plan` pair, on the branch alone, is not read) */
  const good = (d: any) => obj(d) && did(d) && !d.plan && (!d.put || (obj(d.put) && typeof d.put.of === 'string' && (!d.put.base || (obj(d.put.base) && did(d.put.base)))
      && (d.put.vs == null || Number.isInteger(d.put.vs)) && (!d.put.back || (obj(d.put.back) && Object.values(d.put.back).every(b => obj(b) && did(b))))))
    && (!d.park || (obj(d.park) && words(Object.values(d.park))))
  const days = obj(v) ? Object.entries(v).filter(([iso, d]) => isoOk(iso) && good(d)) as [string, DayDid][] : []
  return days.length ? Object.fromEntries(days) : undefined
}
export function elogLoad(): void {
  const rows: ELogRow[] = []
  for (const k of store.keys(ROW_PFX)) {
    const x = store.get(k, null)
    if (!x || typeof x !== 'object' || Array.isArray(x) || !Number.isFinite(x.t)) continue
    /* the unit in view's lines only — another squadron's history is never in the list a reader walks */
    const u = typeof x.u === 'string' && x.u ? x.u : BOOT_UNIT
    if (u !== UNIT) continue
    const r: ELogRow = {
      seq: 0, lineId: k.slice(ROW_PFX.length), t: +x.t, who: str(x.who), pid: typeof x.pid === 'string' ? x.pid : null,
      di: Number.isFinite(x.di) ? +x.di : null, date: isoOk(x.date) ? x.date : null,
      key: str(x.key), lbl: str(x.lbl), from: str(x.from), to: str(x.to), u,
    }
    if (isoOk(x.end)) r.end = x.end
    if (isoOk(x.wdate)) { r.wdate = x.wdate; if (isoOk(x.wend)) r.wend = x.wend }
    if (typeof x.iid === 'string' && x.iid) r.iid = x.iid
    if (typeof x.itype === 'string' && x.itype) r.itype = x.itype
    if (typeof x.iname === 'string' && x.iname) r.iname = x.iname
    if (typeof x.part === 'string' && x.part) r.part = x.part
    if (typeof x.grp === 'string' && x.grp) r.grp = x.grp
    if (typeof x.sect === 'string' && x.sect) r.sect = x.sect
    if (typeof x.sub === 'string' && x.sub) { r.sub = x.sub; if (typeof x.fld === 'string' && x.fld) r.fld = x.fld }
    /* whose posting out did it: on a line with no name alone */
    if (typeof x.po === 'string' && x.po && !r.who && r.pid == null) r.po = x.po
    /* …and the mark that the line is about ONE person put into or taken out of an input (logAction, below) — it was
       saved and never read back, so a reload undid what the mark is for (Fable's second read, finding 1 — 12 Oct 26;
       pinned across a save and a load in ui/reqdoor.test.tsx) */
    if (r.sub && (x.one === 1 || x.one === true)) (r as any).one = 1
    if (r.iid && (x.all === 1 || x.all === true)) r.all = 1
    const strs = (v: any, ok: (s: string) => boolean) => Array.isArray(v) ? v.filter((s: any) => typeof s === 'string' && ok(s)) : []
    const ids = strs(x.iids, s => !!s), ds = strs(x.days, isoOk), ws = strs(x.wdays, isoOk)
    if (ids.length > 1) r.iids = ids
    if (ds.length) r.days = ds
    if (ws.length) r.wdays = ws
    const runsIn = (v: any): DayRun[] => (Array.isArray(v) ? v.filter((p: any) => Array.isArray(p) && p.length === 2 && isoOk(p[0]) && isoOk(p[1]) && p[0] <= p[1]).map((p: any): DayRun => [p[0], p[1]]) : [])
    const rn = runsIn(x.runs), wn = runsIn(x.wruns)
    if (rn.length) r.runs = rn
    if (wn.length) r.wruns = wn
    /* …and its step, and an Undo's or a Redo's steps ([DRAFT-COUNT-AFTER-UNDO]): read back, so a reload counts the same */
    if (typeof x.step === 'string' && x.step) r.step = x.step
    if (x.rv === 'undo' || x.rv === 'redo') { r.rv = x.rv; r.steps = strs(x.steps, s => !!s) }
    /* …and a keyless line's place and its values there ([DRAFT-COUNT-HANDOVER], the count): read back, or a reload loses a cancelled row's name and an input's lines on its new day */
    if (typeof x.pl === 'string' && x.pl) { r.pl = x.pl; if (Array.isArray(x.pv) && x.pv.length === 2 && typeof x.pv[0] === 'string' && typeof x.pv[1] === 'string') r.pv = [x.pv[0], x.pv[1]] }
    /* …and its stamp (engine/histclass.ts): a line without one stays without one, and its fields decide each time it is read */
    if (isHistPage(x.page) && typeof x.affects === 'boolean') { r.page = x.page; r.affects = x.affects }
    const did = didIn(x.did)
    if (did) r.did = did
    if (x.did != null && Object.keys(did ?? {}).length !== (x.did && typeof x.did === 'object' ? Object.keys(x.did).length : -1)) r.dark = 1
    rows.push(r)
  }
  rows.sort(lineCmp)
  ELOG.rows.length = 0
  OVER = rows.slice(0, -ELOG.cap)
  rows.slice(-ELOG.cap).forEach((r, i) => { r.seq = i + 1; ELOG.rows.push(r) })
  ELOG.next = ELOG.rows.length + 1
}

/* A COMMAND THAT IS REFUSED LEAVES NO LINE. A line written while a command runs is held and kept only if the command
   commits (the command layer's latch — command/latch.ts names logEdit/logAction among the effects it holds). The
   engine cannot import the command layer, so the state layer installs the deferral here (state/store.ts wireStore);
   headless, every line is written at once, as before. */
let DEFER: ((fn: () => void) => boolean) | null = null
export function setElogDefer(fn: ((fn: () => void) => boolean) | null) { DEFER = fn }
/* A LINE KEPT WITH NO COMMAND RUNNING (a toggle's line written after its own command, an idle note) still reaches
   storage as a saved group of its own, with its change-log batch — never a bare write ([DB-READINESS] group A, phase
   4.1/4.3). The state layer installs the door: `(type, fn)` runs `fn` inside a command of that type (state/store.ts
   wireStore); headless, `fn` just runs. `elog.sweep` uses the same door. */
/* (the door answers false when its command was refused — the sweep then answers -1, never its count; anything else it
   answers, nothing included, is a save that went through) */
let DOOR: ((type: string, fn: () => void) => boolean | void) | null = null
export function setElogDoor(fn: ((type: string, fn: () => void) => boolean | void) | null) { DOOR = fn }
function throughDoor(type: string, fn: () => void): boolean { if (DOOR) return DOOR(type, fn) !== false; fn(); return true }
/* A LINE GIVEN WITH NO COMMAND RUNNING IS HELD for the rest of the turn ([DB-READINESS] group A, the group-wide walk's
   finding H2, 30 Sep 26). The board's in-place edits and a text box make their change first and open the command that
   saves it right after, so their line used to go out through the door as a SECOND saved group, before the edit's own.
   Held, it is handed to the next command that begins in this turn (elogAdoptHeld, installed by the state layer on the
   command layer's pipeline start) and kept among that command's latched effects: one saved group, one batch, and no
   line if that command is refused. A line no command claims goes through the door at the end of the turn, as before.
   With no door (headless) a line is kept at once, as it always was. */
const HELD: Array<() => void> = []
let HELD_QUEUED = false
function hold(keep: () => void) {
  if (!DOOR) { keep(); return }
  HELD.push(keep)
  if (!HELD_QUEUED) { HELD_QUEUED = true; queueMicrotask(flushHeld) }
}
function flushHeld() {
  HELD_QUEUED = false
  const h = HELD.splice(0)
  if (!h.length) return
  throughDoor('elog.line', () => { for (const k of h) k() })
  /* the screen was drawn in the turn that gave the line, before it was kept: draw again, so the history shows it */
  HOOKS.renderStatus()
}
/** hand every held line to the command now beginning (its latched effects keep them, in order) */
export function elogAdoptHeld(): void {
  if (!HELD.length || !DEFER) return
  const h = HELD.splice(0)
  for (const k of h) if (!DEFER(k)) HELD.push(k)
}

/* THE ADMIN SWEEP (owner, 25 Aug 26 — "clear the history of edits. On specific
   dates or a range or from this day till history onwards"). Bounds are wall
   clock ms, [lo, hi) — either side null for open-ended. The CALLER turns
   calendar dates into LOCAL midnights, because the list prints local dates
   (elogWhen) and an entry cleared "on 25/8" must be one the list showed as
   25/8. Engine-pure on purpose: the role gate and the period grammar live at
   the one funnel in ui/inputedit.tsx, the same split the data sweep uses.
   NOT undoable and not snapshot-carried — the log was never in histSnap (see
   the header above), so clearing it is permanent, which is exactly what the
   Admin panel's wording promises.
   ONE NAMED COMMAND ([DB-READINESS] group A, phase 4.3 — Astra R2-06): `elog.sweep` deletes EXACTLY the lines it
   swept, each its row, and `said` — the caller's line recording that history was cleared, and by whom — is kept in
   the same saved group, with one change-log batch. The lines to delete are chosen before anything is removed.
   A SWEEP THE GATE REFUSES answers -1 and leaves the list in memory as it was (helper "left2", 21 Nov 26: a refused
   sweep once answered its count, and Admin → Data said "Cleared 1 entry"). */
export function elogSweep(lo: number | null, hi: number | null, dry?: boolean, said?: (n: number) => string | null): number {
  const hit = (r: ELogRow) => (lo == null || r.t >= lo) && (hi == null || r.t < hi)
  const gone = ELOG.rows.filter(hit)
  const n = gone.length
  if (dry || !n) return n
  const was = ELOG.rows.slice(), wasNext = ELOG.next
  const ok = throughDoor('elog.sweep', () => {
    const drop = new Set(gone.map(r => r.lineId))
    const keep = ELOG.rows.filter(r => !drop.has(r.lineId))
    ELOG.rows.length = 0
    keep.forEach(r => ELOG.rows.push(r))
    for (const r of gone) dropRow(r)
    const text = said ? said(n) : null
    if (text) logAction(null, text, { date: todayIso(), sect: 'day' })
  })
  if (ok) return n
  ELOG.rows.length = 0
  was.forEach(r => ELOG.rows.push(r))
  ELOG.next = wasNext
  return -1
}

/* THE LOG'S ADDRESSES MOVE WITH THE KEY SPACE (audit, 12 Aug 26). A delete
   or reorder renumbers every index-addressed key — keys.ts rewrites pending,
   changes, added and the issued ALs, and until this hook it left ELOG alone,
   so an old row kept its BIRTH key forever: the changes list then jumped to
   whatever row had slid into that address and pinned one man's history onto
   another, while the row that really held the edit answered hover with
   nothing. keys.ts calls this with the same `move` it applies to the
   amendment book, so the two can never drift again.
   `move` returning null means the addressed row itself was deleted: the key
   is dropped and the entry becomes a plain keyless row — still listed (what
   was typed is still true), just no longer a jump, exactly like a
   structural sentence. The deletion's own "what it held" line sits beside
   it in the list.
   HELD LIKE A LINE ([DB-READINESS] group A, phase 4.3): the renumbering is applied when the command that caused it is
   kept (its latched effects, in order with the lines it logs — each `move` maps the key space of its moment, so the
   order is the same as applied at once), each changed line's row rewritten there; a refused command renumbers nothing
   — the log is not a record the command layer rolls back, so it must never be changed before the command stands. */
export function elogRemap(move: (k: any) => any) {
  const apply = () => {
    for (const r of ELOG.rows) {
      if (!r.key || noteOf(r)) continue   // (a day note's line is found by the note itself — lineKey, below)
      // A day note's place is a weekday's, not a date's: moving one never renumbers another week's lines (chat 592, 25 Dec 26).
      if (r.key.startsWith('dn:') && r.date !== dateOfDi(dayOf(r.key))) continue
      const m = move(r.key); const k = m == null ? '' : m
      if (k !== r.key) { r.key = k; writeRow(r) }
    }
  }
  if (DEFER && DEFER(apply)) return
  apply()
}

/* WHERE A LINE'S DETAIL STANDS NOW, the one answer of every reader that asks it (the bubble, the dots, the changes window, its
   tap). A row's key holds the row's own id and never moves. A DAY NOTE has only its place on the day (`dn:4.1`), which a delete or
   a drag above it moves, and so do an Undo, a day template and a switch of plans: renumbering the kept lines at the first two
   (elogRemap) left them wrong after the others (28 Dec 26). Each keeps its note's own id beside the place (`pl`, logEdit), so the
   place is read here, off the loaded week: '' where the note is on that day no more — the line stays listed, with nowhere to go.
   A line of a week not loaded keeps the place it was written with; nothing on screen can be asked about it (onLoadedDay). */
const noteOf = (r: ELogRow): string => r.key && r.key.startsWith('dn:') && r.pl?.startsWith('note:') ? r.pl.slice(5) : ''
export function lineKey(r: ELogRow): string {
  const rid = noteOf(r), di = rid ? dayOf(r.key) : null
  if (di == null || r.date !== dateOfDi(di)) return r.key
  const i = (DAYS[di]?.notes || []).findIndex((n: any) => n?.rid === rid)
  return i < 0 ? '' : `dn:${di}.${i}`
}

/* Which keys address a PERSON rather than text — a flying seat carries no
   prefix, and d:/s:/g:/a: are the duty, sim, ground and programme crews.
   Everything else in the grammar is a typed field. Parsing the key beats
   testing whether the value happens to be in PEOPLE: a scheduler can type
   "bane" into a remarks box, and that must not print as a callsign. */
/* keys.ts's keyDay does exactly this, and is deliberately not imported: keys.ts
   imports publish.ts for SCHED, and publish.ts calls in here, so taking the
   import would close a three-module load cycle to save two lines. */
function dayOf(key: string) {
  const c = key.indexOf(':')
  const n = parseInt((c < 0 ? key : key.slice(c + 1)).split('.')[0]!, 10)
  return (Number.isFinite(n) && n >= 0 && n < DAYS.length) ? n : null
}

const PERSON_PFX = ['d', 's', 'g', 'a']
function isPersonKey(key: string) {
  const c = key.indexOf(':')
  return c < 0 ? true : PERSON_PFX.includes(key.slice(0, c))
}

/* a stored value as the log KEEPS it. '—' rather than an empty string, because "changed to nothing" has to be visible
   in a bubble. A person key keeps the PERSON'S ID, never his callsign of the day ([DRAFT-PENDING], Fable F4, 28 Sep 26):
   the history is durable now, and a callsign can be renamed or — once its man is archived — given to someone new (D286),
   so a frozen callsign would read months of old lines as the wrong man. Readers say it through `elogVal`. */
function say(key: string, v: any) {
  const s = String(v == null ? '' : v)
  if (!s) return '—'
  return s
}
/* a line's before or after, as a reader should see it NOW: a person key's value is a person, named by his live callsign
   (the elogWho pattern); anything else as typed. A value the roster does not hold reads as stored. */
export function elogVal(r: { key: string; from: string; to: string }, side: 'from' | 'to'): string {
  const v = r[side]
  if (!v || v === '—' || !r.key || !isPersonKey(r.key)) return v
  return (PEOPLE as any)[v] ? String((PEOPLE as any)[v].cs) : v
}
export { isPersonKey }

/* WHAT the changed detail is called, in plain words — "MONSOON 1 · FCP",
   "Duty · SOF", "Ground · MASS BRIEF · start".

   Computed at LOG time and frozen into the row, never derived when the list
   renders. The row it names can be deleted a minute later, and re-deriving
   then would either throw or print the wrong row's name once the indices
   below it shift up. The key is kept alongside for the bubble to match on;
   the words are the record.

   state/view.ts's slotTitle() answers a similar question for the arm
   picker's title, and is deliberately NOT reused: it emits HTML with inline
   styles, it covers only the seat and crew keys, and it lives in state/,
   which the engine cannot import. If a third caller ever wants this, merge
   THAT one into this — not the other way round. */
export const TXT_FLD: any = {
  cs: 'callsign', msn: 'mission', to: 'take-off', ld: 'land', br: 'brief', rl: 'rally',
  str: 'start', end: 'end', prog: 'item', sub: 'detail', role: 'role',
  label: 'label', rmks: 'remarks',
}
export const NOTE_LBL: any = {
  dn: 'Day note', sn: 'Sim notes', pn: 'Programme notes',
  dtn: 'Duty notes', gn: 'Ground notes',
}

/* WHICH JET of a line, for the four keys that address one aircraft rather than
   the formation — a flying seat, `fr:` remarks and `st:` stores. Two seats in
   one formation printed identically before (11 Aug 26): the demo Monday opens
   with two "VL BFM" lines of two jets each, so "VL BFM · FCP" and "VL · stores"
   each named four different details. The bubble was never wrong — it matches on
   the key — but the changes list is the surface you read after the fact.
   Empty where there is nothing to tell apart, so a single-ship reads as it
   always did, and empty on a formation that has gone (the caller is inside the
   try, and a missing line falls through to 'Schedule' as before). */
export function jetOf(f: any, ai: any) {
  return (f && (f.aircraft || []).length > 1) ? `#${+ai + 1} ` : ''
}

/* `days` (25 Sep 26): which day list to read the names from — the live DAYS by default; the pending list
   (ui/pendlist.ts) names a REMOVED row from the issued version it was removed from, where it still stands */
export function keyLabel(key: any, days: any[] = DAYS): string {
  /* accepts EITHER key form (Fable #7): the stored log key is rid-anchored,
     but this reads live rows by position, so resolve a rid key to its current
     positional address first. A note / positional / gone-row key is unchanged
     by posKey (a gone row → null → keep the raw key, which falls through to the
     'Schedule' fallback below). */
  const pk = posKey(key, days)
  const k = String(pk == null ? key : pk), c = k.indexOf(':')
  try {
    /* a flying seat: di.gi.li.ai.seat — named by the line it is in, then the
       jet, then the seat */
    if (c < 0) {
      const a = k.split('.')
      const f = days[+a[0]].waves[+a[1]].formations[+a[2]]
      const seat = a[4] === 'p' ? 'FCP' : a[4] === 'w' ? 'RCP' : String(a[4] || '').toUpperCase()
      return `${f.cs || 'Line'} ${f.msn || ''}`.trim() + ` · ${jetOf(f, a[3])}${seat}`
    }
    const p = k.slice(0, c), a = k.slice(c + 1).split('.'), d = days[+a[0]]
    const fld = (n: number) => TXT_FLD[a[n]] ? ` · ${TXT_FLD[a[n]]}` : ''
    if (NOTE_LBL[p]) return NOTE_LBL[p]
    if (p === 'd') return `Duty · ${d.dutywaves[+a[1]].rows[+a[2]].role || 'row'}`
    if (p === 'dl') return `Duty block · ${d.dutywaves[+a[1]].label || 'label'}`
    if (p === 'dr') return `Duty · ${d.dutywaves[+a[1]].rows[+a[2]].role || 'row'}${fld(3)}`
    if (p === 's') return `Sim · ${String(a[1]).toUpperCase()} ${d.sims[a[1]][+a[2]].label || ''}`.trim()
    if (p === 'sr') return `Sim · ${String(a[1]).toUpperCase()} ${d.sims[a[1]][+a[2]].label || ''}`.trim() + fld(3)
    if (p === 'g') return `Ground · ${d.ground[+a[1]].prog || 'row'}`
    if (p === 'gr') return `Ground · ${d.ground[+a[1]].prog || 'row'}${fld(2)}`
    if (p === 'a') return `Programme · ${d.allhands[+a[1]].prog || 'row'}`
    if (p === 'ap') return `Programme · ${d.allhands[+a[1]].prog || 'row'}${fld(2)}`
    if (p === 'wl') return `Wave · ${d.waves[+a[1]].label || 'label'}`
    const f = () => d.waves[+a[1]].formations[+a[2]]
    /* on an SC line the B box is the crew's in-time, not a brief (owner, 24 Aug 26; [SC-B-CHANGE-SAYS-BRIEF]) */
    /* a standby line's TO / LD are its shift's start and end ([STANDBY-UNDO-WORDS], 20 Oct 26 — D1083, D1085) */
    if (p === 'ff') return `${f().cs || 'Line'}${a[3] === 'br' && d.waves[+a[1]].kind === 'sc' ? ' · in-time' : d.waves[+a[1]].standalone && (a[3] === 'to' || a[3] === 'ld') ? (a[3] === 'to' ? ' · start' : ' · end') : fld(3)}`
    /* fr: and st: are per-AIRCRAFT (…li.ai), unlike ff:/ar:/at: above and
       below, which address the formation — so these two carry the jet */
    if (p === 'fr') return `${f().cs || 'Line'} · ${jetOf(f(), a[3])}remarks`
    if (p === 'it') return `${d.waves[+a[1]].label || 'Wave'} · ${REPORTING_LABEL}`
    if (p === 'st') return `${f().cs || 'Line'} · ${jetOf(f(), a[3])}stores`
    if (p === 'ar') return `${f().cs || 'Line'} · area`
    if (p === 'at') return `${f().cs || 'Line'} · area time`
    if (p === 'tr') return `${d.waves[+a[1]].label || 'Wave'} · traffic`
  } catch (_) {}
  return 'Schedule'
}

/** WHOSE HISTORY A LINE IS KEPT IN, the one answer: the writer (push) and a line that tells several days (state/changelines.ts
 *  wordLines, which gives each squadron its own days) both ask it. Null: its giver may file it nowhere. */
export function elogUnitFor(row: LineAt & { pid?: string | null }, unit?: string, war?: string): string | null {
  /* whose history it is, read now, not when a held line is kept: a line about one man with no schedule place (his Quals,
     his absence, his posting — `sub` with no key) is his own squadron's, wherever it was made from (the master changing a
     149 man from 142's view filed it in 142's history, which 142's members read — the fix's blind read, F2); any other
     line, the unit in view's */
  /* (the fix read, 18 Nov 26 — Astra 3, Opus 3: `sub` is a PERSON only where the roster has him — a mission-role answer's
     `sub` is its formation's row id, read as a man with no home and filed under the demo's 142; and a writer that knows
     whose line it is says so — an Undo or Redo of one man's change, filed with the change it takes back) */
  /* (the second fix read, security H5: a squadron only where the person giving the line may file there — elogMayFile; else
     elogStandIn, below) */
  /* (the reshape plan §3.2 A-i — the day always given: the line's own date, today when it has none) */
  const man = row.sub && !row.key && (PEOPLE as any)[row.sub] && !(PEOPLE as any)[row.sub].special ? row.sub : null
  const theirs = unit || (man ? homeUnitOf(man, isoOk(row.date) ? row.date! : todayIso()) : null) || UNIT
  return elogMayFile(theirs, row) ? theirs : elogStandIn(man, theirs, war)
}
/** WHERE A LINE GOES WHOSE OWN SQUADRON (`not`) ITS GIVER MAY NOT TELL, the one answer; null, nowhere. A line about a record of a
 *  Leave War: that war's squadron (`war`), whose record it is and whose admins alone may change it. Any other about a man: the
 *  squadron that is his TODAY. Never the giver's own as such, nor the one on screen, which may have nothing to do with him
 *  (Hunter, 142's, moving to 150, read 149's page and changed his own leave, and 149 was told both his remarks, 23 Dec 26;
 *  D2194). A line about nobody, an Undo's or a Redo's own: the squadron on screen, else its giver's own (a 142 member with View
 *  of 149, 149 on screen, undoing his own input's change). */
export function elogStandIn(man: string | null, not = '', war?: string): string | null {
  const ok = (u: string | null): string | null => (u && u !== not && HOOKS.elogUnitOk(u) ? u : null)
  if (war) return ok(war)
  return man ? ok(homeUnitOf(man, todayIso())) : ok(UNIT) ?? ok(HOOKS.elogOwnUnit())
}
/** may the person giving this line have it kept in this squadron: by their rights there, or let in for what the line is (an Undo's
 *  or a Redo's own, D3461; a change to what is their own, D4512; their going from an input of others, D4514). The write guard asks the
 *  very same (state/perms.ts elogLetIn), of the line as it is kept, its words and its maker with it. */
export const elogMayFile = (unit: string, row: LineAt & { pid?: string | null; who?: string; lbl?: string }): boolean => HOOKS.elogUnitOk(unit) || HOOKS.elogLetIn(unit, row)
/* the one writer: gives the line its identity and place, saves its row, and keeps the newest `cap` — the oldest line's
   row deleted in the same write. Held while a command runs (DEFER) — the identity is given when the line is KEPT, so a
   refused command burns none and the order is the order kept; kept with no command running, it goes through the door
   (a saved group of its own, with its batch). */
function push(row: Omit<ELogRow, 'seq' | 'lineId'>, unit?: string, war?: string, was?: HistKind) {
  const r0 = row as ELogRow
  if (PO?.length && !row.who && row.pid == null) r0.po = (row as any).one && r0.sub && PO.includes(r0.sub) ? r0.sub : PO.at(-1)!
  const u = elogUnitFor(row, unit, war)
  if (u == null) return
  const keep = () => {
    /* the step it is a line of, asked as it is kept — inside its command (the state layer answers: state/store.ts) */
    const st = row.rv ? null : HOOKS.elogStep()
    /* (a line let into a squadron its giver holds no rights in, of what is their own alone (D4512), may hold only what elogMayFile was asked of: it goes without) */
    const did = row.rv || u !== UNIT || !HOOKS.elogUnitOk(u) ? null : HOOKS.elogDid(row.pid ?? null, r0.po ? r0.iid : undefined)
    const r = { ...row, u, lineId: mintLineId(), seq: ELOG.next++, ...(st != null ? { step: elogStepId(st) } : {}), ...(did && { did }) } as ELogRow
    /* THE STAMP, from the line itself — the one place it is written, so no writer can forget it (D4204). `was`: what an
       Undo's line takes back, where that wrote no line to read it from (LineAt) — read here, never saved */
    Object.assign(r, histStamp(r, r.rv ? linesReversed(r) : [], was))
    /* the list in memory is the unit in view's only (elogLoad); another squadron's line is saved, and read with it */
    if (u === UNIT) ELOG.rows.push(r)
    writeRow(r)
    /* (noted once the save has taken it: a line the gate refuses was told nowhere, and an Undo must not follow it there) */
    if (r.step) noteStepLine(r)
    HOOKS.elogKept(r, r.rv ? 'reversal' : histKind(r))
    /* (the list is trimmed only by one who may delete its lines: a line may be let into a squadron its giver holds no rights
       in — D3461, D4512 — and the delete it then caused was refused, out of a press that had gone through) */
    if (!HOOKS.elogUnitOk(UNIT)) return
    for (const r of OVER.splice(0)) dropRow(r)
    while (ELOG.rows.length > ELOG.cap) dropRow(ELOG.rows.shift()!)
  }
  if (DEFER && DEFER(keep)) return
  hold(keep)
}

/* (`pl` with `pv`: a change whose words on screen are not what it is known by — a jet's stores, kept by the stores' own keys. `lines:`:
   which line of a wave's list was touched, engine/publish.ts markInTimes) */
export type EditField = 'role' | 'fly' | `lines:${string}` | { waveBefore: string } | { pl: string; pv: [string, string] }

/* Record one value change. Called from the two choke points every schedule
   write already passes through — noteChange() in slots.ts and markEdit() in
   publish.ts — and only when the caller hands over both values. That is what
   keeps the log free of noise: afterSchedMutate()'s bare markEdit() epilogue
   fires after EVERY mutation and carries no key, and the structural
   markEdit(key) calls that follow an add carry a key but no values. Neither
   reaches here, so neither leaves a phantom row. */
export function logEdit(key: any, from: any, to: any, field?: EditField) {
  if (key == null || from === undefined || to === undefined) return
  /* stored rid-anchored, so a delete or reorder never renumbers the log's
     addresses (keys.ts is inert on a rid key) and elogFor/elogAllFor find the
     row by translating the query in. say() only reads the prefix, and keyLabel
     accepts either form, so both take the incoming key. The log is session-only
     and never migrated, so an id-less row simply logs its positional key. */
  const store = String(ridKey(key, DAYS))
  const a = say(store, from), b = say(store, to)
  if (a === b) return
  /* a person key compares by person: the same man stored once as his id and once as a legacy callsign is no change */
  if (isPersonKey(store) && elogVal({ key: store, from: a, to: b }, 'from') === elogVal({ key: store, from: a, to: b }, 'to')) return
  const di = dayOf(store)
  // A3, A5 (D3466): dn: moves or disappears and three independent edits share fr:. Keep the bubble's address.
  const note = di != null && store.startsWith('dn:') && DAYS[di]?.notes?.[+store.split('.')[1]!]?.rid
  const row: Omit<ELogRow, 'seq' | 'lineId'> = { t: Date.now(), who: HOOKS.whoami(), pid: HOOKS.whoamiId(), di, date: dateOfDi(di), key: store, lbl: keyLabel(key), from: a, to: b }
  if (note) row.pl = 'note:' + note
  else if (typeof field === 'string') row.pl = field
  else if (field && 'pl' in field) { row.pl = field.pl; row.pv = field.pv }
  else if (di != null && store.startsWith('wl:')) {
    // B1 (D3466): keep each editor's words for the window. Only the picker can also change the kind.
    const pos = posKey(store, DAYS)
    const wave = pos && DAYS[di]?.waves?.[+pos.split('.')[1]!]
    if (wave) {
      row.pl = 'wave'
      row.pv = [field?.waveBefore ?? waveValue(wave, from), waveValue(wave)]
    }
  }
  push(row)
}

/* LINES OF AN ACT NOBODY PRESSED (a posting out that runs by itself on its date, D2808): they carry no name. `po`: the people whose postings did it, the
   last of them last. Each such line keeps one (ELogRow.po: a line about one of them, theirs), so "To go out" names whoever set that posting from what the
   run itself says it did, never from how things look afterwards (ui/pendlist.ts setOf). */
let PO: readonly string[] | undefined
export function unsigned(write: () => void, po?: readonly string[]): void {
  const { whoami, whoamiId } = HOOKS, was = PO
  HOOKS.whoami = () => ''; HOOKS.whoamiId = () => null; PO = po
  try { write() } finally { HOOKS.whoami = whoami; HOOKS.whoamiId = whoamiId; PO = was }
}

/* Record something that is not a value change — a line, wave, row or note
   added or removed. Those go through markEdit() with NO key on purpose (a
   delete must not re-mark the address it just removed), so there is nothing
   for logEdit to compare; the calling site names the action instead, in the
   same words its toast already uses. */
/* `at` (28 Sep 26, [DRAFT-PENDING]): a line with no day of the loaded week names its own calendar days — an absence
   (an input, a Leave War record) is on ITS dates, which may lie in any week; `iid` names the input it is about. */
export type LineAt = {
  date?: string | null; end?: string | null; wdate?: string | null; wend?: string | null
  iid?: string | null; itype?: string; iname?: string; part?: string; grp?: string; key?: string; sect?: string; from?: string; to?: string; sub?: string; fld?: string
  iids?: string[]; days?: string[]; wdays?: string[]
  runs?: DayRun[]; wruns?: DayRun[]
  one?: 1 | boolean
  all?: 1             // about the INPUT AS A WHOLE, not about one man's days (below, logAction)
  unit?: string       // whose history the line is, where its writer knows it (an Undo / Redo of one man's change) — never stored as such: it becomes the row's `u`
  war?: string        // a line about a record of a Leave War: that war's squadron, for elogStandIn alone. Never stored, and never on a line that names an input (`iid`)
  rv?: 'undo' | 'redo'; steps?: string[]   // an Undo's or a Redo's own line: which, and the steps it reversed ([DRAFT-COUNT-AFTER-UNDO])
  was?: HistKind      // …and the kind of change it reversed, where that change wrote no line of its own (D4204) — it decides the line's stamp and is never stored
  pl?: string; pv?: [string, string]       // a keyless line's netting place, and its values there ([DRAFT-COUNT-HANDOVER], the count — ELogRow above)
}
export function logAction(di: any, text: string, at?: LineAt) {
  const d = di == null ? null : +di
  const date = at && at.date ? at.date : dateOfDi(d)
  const row: Omit<ELogRow, 'seq' | 'lineId'> = {
    t: Date.now(), who: HOOKS.whoami(), pid: HOOKS.whoamiId(), di: d, date, key: (at && at.key) || '', lbl: text,
    from: (at && at.from) || '', to: (at && at.to) || '',
  }
  if (at && at.end && date && at.end > date) row.end = at.end
  /* the days it left, only where they are not the very days it reached — asked of the exact runs too: 15 to 17 Jul shortened
     to the 15th and the 17th has the same outer edges, and left the 16th */
  const left = !!at && (at.wdate !== date || (at.wend || at.wdate) !== (row.end || date) || JSON.stringify(at.wruns ?? []) !== JSON.stringify(at.runs ?? []))
  if (at && at.wdate && left) {
    row.wdate = at.wdate
    if (at.wend && at.wend > at.wdate) row.wend = at.wend
  }
  if (at && at.iid) row.iid = at.iid
  if (at && at.itype) row.itype = at.itype
  if (at && at.iname) row.iname = at.iname
  if (at && at.part) row.part = at.part
  if (at && at.grp) row.grp = at.grp
  if (at && at.sect) row.sect = at.sect
  if (at && at.sub) { row.sub = at.sub; if (at.fld) row.fld = at.fld }
  /* a line about ONE person put into or taken out of an input (state/changelines.ts) is marked as HIS, on the saved line:
     the changes window keeps his name on it and History tells it on his row alone by this mark - which was handed in
     here and never stored (the one-rule job's walk, shares C and J, 12 Oct 26; pinned in ui/reqdoor.test.tsx) */
  if (at && at.one && at.sub) (row as any).one = 1
  /* …and a line about the INPUT AS A WHOLE, one that holds several people or ALL AVAIL, says that on the row: `sub` is then only
     the man its squadron's copy is kept under, and no reader may take him for whom the line is about (the four blind reads of
     23 Dec 26: once he was taken out, the line went dead under his name, though the leave it was about stood). Never beside
     `one`, nor on a hand-over, which is about the two men of it */
  if (at && at.all && at.iid && !at.one && at.fld !== 'whose') row.all = 1
  if (at && at.iids && at.iids.length > 1) row.iids = at.iids.slice()
  if (at && at.days && at.days.length) row.days = at.days.slice()
  if (at && at.wdays && at.wdays.length) row.wdays = at.wdays.slice()
  if (at && at.runs && at.runs.length) row.runs = at.runs.slice()
  if (at && at.wruns && at.wruns.length && left) row.wruns = at.wruns.slice()
  if (at && at.rv) { row.rv = at.rv; row.steps = (at.steps || []).slice() }
  if (at && at.pl) { row.pl = at.pl; if (at.pv) row.pv = [String(at.pv[0]), String(at.pv[1])] }
  push(row, (at && at.unit) || undefined, (at && at.war) || undefined, (at && at.was) || undefined)
}

/* newest first, optionally narrowed to one day — the listed view's whole
   data path. A copy, so a caller cannot sort the live log out of order. */
/* one day = that CALENDAR day of the loaded week (a line keeps its date; its weekday index alone would match the same
   weekday of every week — Fable's final read, F9) */
const onDay = (r: ELogRow, di: number) => { const iso = dateOfDi(di); return iso ? rowTouches(r, iso) : r.di === di }
export function elogRows(di?: any): ELogRow[] {
  const rows = (di == null) ? ELOG.rows.slice() : ELOG.rows.filter(r => onDay(r, +di))
  return rows.reverse()
}

/* the newest entry for one detail — what the bubble shows collapsed */
/* a line is about the loaded week's copy of a detail only when its calendar day is that day of the loaded week — a
   positional or note key ('dn:0.0') would otherwise match the same weekday of every week */
function onLoadedDay(r: ELogRow, k: string): boolean {
  if (r.date == null) return true
  const di = dayOf(k)
  return di == null || r.date === dateOfDi(di)
}
/* EVERY KEY THE BUBBLE ANSWERS for on the loaded week ([HIST-PHONE-HIDE], D345 — the gold dots): the row-anchored key
   of each line that `elogFor` would find, by `onLoadedDay`'s own test — ONE body, so a dot never promises a bubble that
   is not there. Built fresh for each pass (≤2,000 lines — well under a millisecond, and only while History is on): a
   remembered set went stale when a delete renumbered a note's key in place, which moves neither the count nor the next
   number (Fable's plan read, F4 — elogRemap). */
export function elogKeySet(): Set<string> {
  const set = new Set<string>()
  for (const r of ELOG.rows) { const k = lineKey(r); if (k && onLoadedDay(r, k)) set.add(k) }
  return set
}
export function elogFor(key: any): ELogRow | null {
  const k = String(ridKey(key, DAYS))            // translate the DOM key in — the log stores rid keys
  for (let i = ELOG.rows.length - 1; i >= 0; i--) { const r = ELOG.rows[i]!; if (lineKey(r) === k && onLoadedDay(r, k)) return r }
  return null
}

/* EVERY entry for one detail, OLDEST FIRST — the expanded bubble and an
   unfolded group in the list (owner, 11 Aug 26: "it will show every change
   related to that"). Oldest first because this one is a story rather than a
   feed: you read how the detail got to where it is, and the last line is what
   it says now. The flat list stays newest-first, which is the opposite and
   deliberately so — that answers "what just happened", this answers "how did
   this end up like this". */
export function elogAllFor(key: any): ELogRow[] {
  const k = String(ridKey(key, DAYS))            // translate the DOM key in — the log stores rid keys
  return ELOG.rows.filter(r => lineKey(r) === k && onLoadedDay(r, k))
}

/* ONE ROW PER DETAIL for the grouped view (owner, 11 Aug 26), newest-touched
   first, each carrying its own changes oldest-first.

   A STRUCTURAL entry has no key, so it cannot be grouped with anything — a
   line removed and a wave added are different events that happen to share an
   empty address. Each stays its own group of one, keyed by its position in
   the log so two identical sentences never fold together. */
export type ELogGroup = { key: string; lbl: string; di: number | null; rows: ELogRow[]; last: number; lastIx: number }
export function elogGroups(di?: any): ELogGroup[] {
  const src = (di == null) ? ELOG.rows : ELOG.rows.filter(r => onDay(r, +di))
  const by = new Map<string, ELogGroup>()
  src.forEach((r, i) => {
    const id = noteOf(r) ? r.pl! : r.key || `\u0000act${i}`
    let g = by.get(id)
    if (!g) { g = { key: lineKey(r), lbl: r.lbl, di: r.di, rows: [], last: 0, lastIx: -1 }; by.set(id, g) }
    g.rows.push(r)
    /* the group's NAME is the newest one's — keyLabel is frozen per row, so a
       line renamed between two edits would otherwise head its own group with
       the name it has since stopped having */
    g.lbl = r.lbl; g.di = r.di; g.last = r.t; g.lastIx = i
  })
  /* NEWEST-TOUCHED FIRST, DETERMINISTICALLY (13 Sep 26): order by the newest
     row's POSITION in the log, not its wall-clock stamp. Edits made in one tick
     can share a millisecond, and a ms-tie left the order to depend on how fast
     the loop ran — a flake once the per-edit work grew (a note takes a rid at
     each baseline). The log is appended in edit order, so lastIx is exact
     recency and never ties. `last` is kept for the display stamp only. */
  return [...by.values()].sort((a, b) => b.lastIx - a.lastIx)
}

/* "11/8 14:32" — ALWAYS the date, day/month, then the clock (owner, 11 Aug 26:
   "There is no date stated on the change too like for e.g 11/8").

   It used to print the clock alone for anything changed today and add the date
   only once that stopped being true, on the reasoning that a scheduler working
   a day does not need telling twice that it is still today. The owner asked
   for the date outright, and he is right for a reason worth writing down: the
   log is stamped with a WALL clock but the rows are about SCHEDULE days, so a
   bare "14:32" beside "Monday" invites reading it as 14:32 on the Monday being
   planned. The date removes that, and a tab left open past midnight stops
   silently relabelling yesterday's work as today's.
   `now` is still taken for the tests; nothing reads it any more. */
/* WHO made a change, by his LIVE callsign ([ACCOUNTS] — D166 (5) and the one-identity rule;
   Fable's code read, 26 Sep 26): read through the person the row keeps, so a rename since is
   followed, as every other list follows it; the name as recorded only when the row has none. */
export function elogWho(r: { who?: any; pid?: string | null }): string {
  return String((r.pid && (PEOPLE as any)[r.pid] && (PEOPLE as any)[r.pid].cs) || r.who || '')
}
export function elogWhen(t: number, _now?: number) {
  const d = new Date(t)
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()}/${d.getMonth() + 1} ${hm}`
}
