// THE ABSENCE LAYER'S READ OF THE INPUTS PAGE ([ARCH-STACK] step 4, phase 1).
//
// An absence is ONE record — the Raptor Input. The Leave War never stores a
// copy of it; it DERIVES what each person/date shows from the Inputs, here,
// on read (design §1, §3). This module is the one statement of "which Inputs
// show on the war, on which dates, over which part of the day":
//   - war-visible types = leave ∪ medical ∪ course (CSE) ∪ overseas duty (OD)
//     (clash check B2, owner Q8);
//   - each covered date gets the Input's daily window in minutes; an overnight
//     window also leaves a SPILL tail on the next date, which counts for
//     clashes there but is shown and charged on its own date (H6);
//   - a medical Input reads by the owner's six-hour half rule (the war and the
//     balances only know halves — clash check H2), and since his D2968
//     (answered Q12 A — D3031 on the day-window branch) a LEAVE whose set
//     hours run ACROSS NOON counts by the same rule: each carries the half it
//     counts as AND its real hours, which every clash is still judged on
//     (owner, 20 Sep 26: two leaves in one morning at times that do not
//     overlap are allowed); any other leave, a course, an overseas duty and a
//     commitment keep their real times alone.
// Everything that decides what the combination MEANS is `engine/dayview.ts`.

import { dateOrd, inpType, inpWin, inputSilent, isDownchit, isLeave, isPersonal } from '../engine/inputs'
import { addDays } from './engine'
import { AM, PM, FULL, type Contrib, type Win } from './engine/dayview'
import type { Portion } from './engine'

/* the Leave War's typed doorway to the schedule's inputs and roster lives in ./schedrecs (see its head); passed on from
   here so every import of it stays as it was */
export { warInputs, warLines, rosterBody, type WarInput, type InputRead } from './schedrecs'
import type { WarInput, InputRead } from './schedrecs'


/* 'Feb 11' -> '2026-02-11', through dateOrd so the two directions cannot
   disagree about what a label means. Null for anything unreadable. `yr` is
   the ROW'S anchor year (engine/inputs.ts, 24 Aug 26) — a bare label on an
   input belongs to the year the row was created under, not to whatever week
   Raptor happens to have loaded when the sync runs. */
export function labelToISO(lbl: unknown, yr?: unknown): string | null {
  const ord = dateOrd(lbl, yr)
  if (ord == null) return null
  const p = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(ord / 10000)}-${p(Math.floor(ord / 100) % 100)}-${p(ord % 100)}`
}

/* NOON BELONGS TO THE AFTERNOON (owner, 20 Sep 26, [S4-BUGHUNT]): "12:00 —
   afternoon, half a day." The morning's last minute is 720 and the
   afternoon's first is 721, so a window recorded as starting at exactly
   12:00 sat on the boundary and the app answered two ways about it: the
   clash test (strict) said it did not touch the morning, while the box, the
   charge and the manning count (inclusive) said it did. An OL 12:00–14:00
   therefore showed as a whole day, cost a whole day of balance and removed a
   whole person from manning — while a morning bid was still allowed beside
   it. One reading now: a custom window that starts at noon and runs past it
   starts at 12:01. A window that ENDS at noon is untouched, and so are both
   half presets. */
function realWin(row: InputRead): [number, number] | null {
  const w = inpWin(row)
  if (!w) return null
  return w[0] === 720 && w[1] > 720 ? [721, w[1]] : [w[0], w[1]]
}

/* THE PART OF THE DAY A ROW WITH SET HOURS COUNTS AS, BY ITS LENGTH — the one body a medical and a leave share.
   allday and the two half presets are exact. A CUSTOM window counts as a half day at six hours or less (exactly six is a
   half) and a whole day past that. Which half: the side of noon the window sits on, its midpoint deciding a straddler — a
   middle at exactly 12:00 the morning. The window is measured as `realWin` reads it, so one starting at exactly 12:00 is
   measured from 12:01. A thin row with neither flag nor times fails closed to the whole day, the same call inpWin itself
   makes. The half minutes are HALF_AM/HALF_PM's own: [0,720] / [721,1439]. */
function portionByLength(row: InputRead): Portion {
  if (row.allday) return 'full'
  if (row.half === 'am') return 'am'
  if (row.half === 'pm') return 'pm'
  if (row.s != null && row.e != null) {
    const w = realWin(row)
    if (w && w[1] - w[0] <= 360) {
      if (w[1] <= 720) return 'am'
      if (w[0] >= 721) return 'pm'
      return (w[0] + w[1]) / 2 <= 720 ? 'am' : 'pm'
    }
  }
  return 'full'
}

/* A LEAVE WITH SET HOURS COUNTS BY ITS LENGTH (his D2968, answered Q12 A — D3031 on the day-window branch — 29 Nov 26:
   "based on duration"; six hours or less a half day, more a whole day, the half by the side of noon its middle falls on).
   Until then a custom window rounded OUT to the halves it touched, so a 10:00–14:00 leave read as the whole day — on the
   box, off the balance and out of the manning — a code choice with no ruling behind it. Across noon it is now the medical's
   own rule and the medical's own body: 10:00–14:00 half a day, the morning (a middle at exactly 12:00 is the morning — the
   agent's reading, READING D3031, put to him); 08:00–14:01 the whole day.
   A LEAVE WHOLLY INSIDE ONE HALF IS LEFT AS IT WAS — that half, whatever its length (12:30–19:00 the afternoon, half a
   day), where a medical of those hours is a whole day. Not a rule of his: an open question, put to him (chat 226). By the
   length alone it would be a whole day, and so would the piece the app itself leaves when a medical cuts a whole-day leave
   — "keep leave from 2pm" (owner, 20 Sep 26; inputgate.ts): 14:00–23:59 would take a whole day off his balance beside the
   medical's morning, where his rule is that the leave pays its own afternoon (scenarios-bughunt.test.ts, "straddling
   noon"). Until he answers (READING D3031 — what "a leave with set hours" covers), only a leave ACROSS noon changes.
   Its REAL hours still decide every clash (`inputWindow`). */
export function rowPortion(row: InputRead): Portion {
  if (row.allday) return 'full'
  if (row.half === 'am') return 'am'
  if (row.half === 'pm') return 'pm'
  if (row.s != null && row.e != null) {
    const w = realWin(row)
    if (w) {
      if (w[1] <= 720) return 'am'
      if (w[0] >= 721) return 'pm'
    }
  }
  return portionByLength(row)
}

/* A MEDICAL row's portion runs on the owner's own rule (17 Aug 26):
   AM/PM are the halves, and a CUSTOM window — "which they should not" file,
   but the form allows — counts as a half day at six hours or less ("6 hours
   or less as half day"; exactly six is a half) and a full day past that.
   Which half: the side of noon the window sits on, its midpoint deciding a
   straddler. The owner stated this one for the medical types; since his D2968
   a leave across noon counts the same way (`rowPortion`, the same body). */
export function medRowPortion(row: InputRead): Portion {
  return portionByLength(row)
}

/* Raptor spells two medical types with a space; the war stores them
   spaceless so `parseCell` round-trips. Everything else maps through. */
const LW_FOR_INPUT: Record<string, string> = { 'ATT B': 'ATTB', 'ATT C': 'ATTC' }
/* A COMMITMENT UNDER UNAVAILABLE IS DRAWN BY ITS LETTERS (his D1356 an Other "OTH", D1375 an Attach "ATCH" — ATT is the
   medical codes; the others the agent's own short forms, his to change): each kind its own few letters, in C1's outlined
   look (D1370 — leavewar/engine/codes.ts `COMMIT_CODES`). A course keeps CSE, as it always had. */
export const COMMIT_CODE: Record<string, string> = {
  Other: 'OTH', Attach: 'ATCH', Training: 'TRG', Meeting: 'MTG', Personal: 'PERS', Appointment: 'APPT', Duty: 'DTY', Event: 'EVT',
}
export function warCodeOf(rawType: unknown): string {
  const c = COMMIT_CODE[inpType(rawType)]
  if (c) return c
  const t = String(rawType).trim().toUpperCase()
  return LW_FOR_INPUT[t] ?? t
}

/** Does this Input type show on the war BY ITS KIND? Leave, medical, course, overseas duty (clash check B2) — wherever it
 *  sits on the schedule, except a course or an overseas duty a scheduler took out of Unavailable (`warCounts`, D1389). Upchit and SANS never do (catalogue rule 6, owner Q15). The other commitments show by WHERE they
 *  are filed, not by kind — `warCounts`. */
export function warVisible(type: unknown): boolean {
  if (isLeave(type) || isDownchit(type)) return true
  const t = String(type ?? '').trim().toUpperCase()
  return t === 'CSE' || t === 'OD'
}
/** A course or an overseas duty — the two kinds the war shows by kind that a scheduler can take out of Unavailable. */
function isAwayKind(type: unknown): boolean {
  const t = String(type ?? '').trim().toUpperCase()
  return t === 'CSE' || t === 'OD'
}
/** DOES THIS INPUT SHOW ON THE WAR, AND COUNT HIM OUT? What `warVisible` says of its kind — or, for any other commitment
 *  (Training, Meeting, Attach, Duty, Event, Appointment, Personal, Other), whether it stands under the schedule's
 *  Unavailable list (`acc:'u'` — filed there by itself, by its filer's "Goes to" or by a scheduler's "→ Unavail"): his
 *  D1357 (25 Oct 26 — "any commitment under the schedule's Unavailable list counts him out on the Leave War, whatever its
 *  kind … by 1 or 0.5 for a half day"), D1356, D1374. One on the Ground Programme, or taken back out (Reject), does not. */
export function warCounts(row: InputRead | null | undefined): boolean {
  if (!row || typeof row !== 'object') return false
  /* A COURSE OR AN OVERSEAS DUTY A SCHEDULER TOOK OUT OF UNAVAILABLE COUNTS HIM BACK IN (his D1381, D1389, D1390 —
     26 Oct 26): only Unavailable counts him out, as for every other commitment. The war asks what the schedule asks
     (engine/inputs.ts isAway — the night's code read, F1):
       - a COURSE is a commitment: out only while it stands under Unavailable ('u', where it lands by itself, D1372) and is
         neither cancelled nor information only. Rejected ('r'), on the Ground Programme ('g') — or with NO mark, which is
         what a course on the Ground Programme carries while its week is not on screen (state/holderbase.ts works 'g' out
         for the week on screen only) — it counts him in; reading "no mark" as filed counted him out again the moment the
         scheduler looked at another week.
       - an OVERSEAS DUTY sits under Unavailable by its kind, mark or none: out unless a scheduler took it out ('r', 'g').
     Leave and medical are not filed this way and count wherever they sit. */
  if (isAwayKind(row.type)) {
    if (String(row.type).trim().toUpperCase() === 'CSE') return row.acc === 'u' && !inputSilent(row)
    return row.acc !== 'r' && row.acc !== 'g' && !(row.odGround && row.acc !== 'u')
  }
  if (warVisible(row.type)) return true
  /* …unless it is cancelled or information only: silent everywhere else — no warning, no OIL, free for ALL AVAIL — so on
     the war too (the code read's F2) */
  return row.acc === 'u' && isPersonal(row.type) && !inputSilent(row)
}

const halfWin = (p: Portion): Win => (p === 'am' ? AM : p === 'pm' ? PM : FULL)

/** The part of EACH covered date an Input takes, plus the overnight tail it
 *  leaves on the following date (null when it ends by midnight).
 *
 *  A LEAVE WHOSE SET HOURS RUN ACROSS NOON FOR SIX HOURS OR LESS gets the two
 *  windows a medical gets, for the same two reasons (his D2968, answered
 *  Q12 A — D3031 on the day-window branch): `win` is the HALF its length
 *  makes it — the box, the balance's charge and the manning count; `real` is
 *  its typed hours — every clash, every bid it replaces and what a medical
 *  cuts out of it. So a leave of 10:00–14:00 is drawn and charged as a
 *  morning, and still refuses an afternoon bid over its last two hours,
 *  exactly as a medical of those hours does. Every other leave (longer across
 *  noon: the whole day; wholly inside one half: that half — `rowPortion`), a
 *  course, an overseas duty and a commitment keep one window, their typed
 *  hours, read by the halves they touch — as they always were.
 *
 *  A MEDICAL gets two windows, because the owner's rules want two different
 *  things from it (20 Sep 26, confirmed at the [S4-BUGHUNT] planning step —
 *  "allow both, judge on real times"):
 *    - `win` is the HALF the six-hour rule gives it (H2). That is what the
 *      box shows, what manning removes and what the medical total counts —
 *      the war and the balances only know halves.
 *    - `real` is the hours actually recorded on the form. That is what every
 *      CLASH and every bid REPLACEMENT is judged on (owner answer H3, as
 *      overruled: "leave vs leave (and leave vs medical) overlap is judged on
 *      REAL TIMES"). Without it a two-hour appointment owned the whole
 *      morning, so leave half an hour after it ended was refused — or, filed
 *      first, was silently deleted.
 *  `real` is left off when it would be the same window, so nothing downstream
 *  has to care about the distinction for an all-day or half-preset medical. */
export function inputWindow(row: InputRead): { win: Win; real?: Win; tail: Win | null } {
  if (isDownchit(row.type)) {
    const win = halfWin(medRowPortion(row))
    if (row.allday || row.half === 'am' || row.half === 'pm' || row.s == null || row.e == null) return { win, tail: null }
    const w = realWin(row)
    if (!w) return { win, tail: null }
    const real: Win = [w[0], Math.min(w[1], 1439)]
    /* H6 applies to a medical too — "a record running past midnight counts on
       the second date, for clashes". Leave, courses and overseas duty got the
       tail from the start; the medical branch returned none, so an HL from
       20:00 to 02:00 let next morning's leave through untouched (rules-first
       red team, 20 Sep 26). The tail is spill-only: it is never shown and
       never charged on the second date, it only clashes there. */
    const tail: Win | null = w[1] > 1439 ? [0, w[1] - 1440] : null
    return { win, real: real[0] === win[0] && real[1] === win[1] ? undefined : real, tail }
  }
  if (row.allday) return { win: FULL, tail: null }
  if (row.half === 'am') return { win: AM, tail: null }
  if (row.half === 'pm') return { win: PM, tail: null }
  const w = realWin(row)
  if (!w || row.s == null || row.e == null) return { win: FULL, tail: null }
  /* a leave across noon that its length makes a HALF day (D2968): the half it counts as, its typed hours beside it. Six
     hours from before noon end by 18:00, so it leaves no tail. */
  if (isLeave(row.type) && w[0] <= 720 && w[1] >= 721) {
    const p = rowPortion(row)
    if (p !== 'full') return { win: halfWin(p), real: [w[0], w[1]], tail: null }
  }
  if (w[1] <= 1439) return { win: [w[0], w[1]], tail: null }
  return { win: [w[0], 1439], tail: [0, w[1] - 1440] }
}

/** THE HOURS OF EACH DATE A LEAVE REALLY TAKES — its typed hours where it has them, else the whole day or its half
 *  (`inputWindow`'s `real`, kept to the date: an overnight tail is the next date's). What the two gates that ask "does
 *  this change add time to leave the war approved?" read (sync.ts warLeaveAdds, state/person-delete.ts): they compared a
 *  leave's typed hours before and after a change, and still do — the half a leave across noon COUNTS as since his D2968
 *  is for the box, the charge and the manning, never for them. Any other kind: the one window it has. */
export function takenWindow(row: InputRead): Win {
  const w = inputWindow(row)
  return isLeave(row.type) ? w.real ?? w.win : w.win
}

/** THE LONGEST RUN OF DAYS A READ WALKS — ten years. A stop, so a malformed span cannot spin a read; never a length an input
 *  may really have: at 400 days a course of thirteen months ended on a weekend nobody was asked about (22 Dec 26). */
export const LONGEST_RUN = 3700
/** The ISO dates an Input covers, start to end (a capped walk: LONGEST_RUN). */
export function inputDates(row: InputRead): string[] {
  const start = labelToISO(row.date, row.yr)
  if (!start) return []
  let end = row.endDate ? labelToISO(row.endDate, row.yr) ?? start : start
  if (end < start) end = start
  const out: string[] = []
  for (let d = start, n = 0; d <= end && n < LONGEST_RUN; d = addDays(d, 1), n++) out.push(d)
  return out
}

/** personId → date → the absences on it (spill tails included). */
export type AbsenceIndex = Map<string, Map<string, Contrib[]>>

/** One Input's contributions, date by date. */
export function contribsOfInput(row: InputRead | null | undefined): Array<[string, Contrib]> {
  if (!row || typeof row !== 'object' || !warCounts(row) || !row.person || !row.iid) return []
  const { win, real, tail } = inputWindow(row)
  const code = warCodeOf(row.type)
  /* (an object of date → the date it moved from, as the war writes it) */
  const moved = (row.lwMoved && typeof row.lwMoved === 'object' ? row.lwMoved : {}) as Record<string, string>
  const out: Array<[string, Contrib]> = []
  for (const d of inputDates(row)) {
    const c: Contrib = { id: String(row.iid), kind: 'absence', code, win }
    /* a medical's real hours ride as `wins` — the field every overlap test
       already reads (`winsOf`), built for a credit worked in stretches. The
       half in `win` still drives the box, manning and the medical total.
       A leave across noon that counts as a half the same (his D2968): `win`
       the half — box, charge, manning — `wins` its typed hours. */
    if (real) c.wins = [real]
    if (row.lw) c.lw = true
    /* whose war approved it (W2-F2): the merge keeps it in that squadron's war alone */
    const lwU = row.lw && typeof row.lwU === 'string' && row.lwU ? row.lwU : undefined
    if (lwU) c.lwU = lwU
    if (moved[d]) c.movedFrom = moved[d]
    out.push([d, c])
    if (tail) out.push([addDays(d, 1), { id: String(row.iid), kind: 'absence', code, win: tail, spill: true, ...(lwU ? { lwU } : {}) }])
  }
  return out
}

/** Build the whole index from a list of Inputs (boot, a reset, `loadWars`). */
export function buildAbsenceIndex(rows: readonly (InputRead | null | undefined)[]): AbsenceIndex {
  const ix: AbsenceIndex = new Map()
  for (const row of rows) addInput(ix, row)
  return ix
}

export function addInput(ix: AbsenceIndex, row: InputRead | null | undefined): void {
  /* (a missing row gives no contributions, so the loop below only ever runs with a row and its person's id) */
  const person = (row && String(row.person)) as string
  for (const [d, c] of contribsOfInput(row)) {
    let byDate = ix.get(person)
    if (!byDate) { byDate = new Map(); ix.set(person, byDate) }
    const list = byDate.get(d)
    if (list) list.push(c)
    else byDate.set(d, [c])
  }
}

/** What makes a leave the SAME leave: who, what type, which days, which part
 *  of the day — everything but its remarks, documents and bookkeeping. A
 *  remarks-only edit keeps it; the Inputs editor uses it to tell the two
 *  apart (design §5.4). */
export function leaveKey(row: InputRead): string {
  return [row.person, warCodeOf(row.type), labelToISO(row.date, row.yr), row.endDate ? labelToISO(row.endDate, row.yr) : '',
    row.allday ? 1 : 0, row.half ?? '', row.allday ? '' : row.s ?? '', row.allday ? '' : row.e ?? ''].join('|')
}

/** Only the Input fields `contribsOfInput` reads — the per-person signature
 *  the index rebuilds on (design §4.1, FB2-08: remarks, docs, acc, mod … are
 *  deliberately out, so a remarks edit never rebuilds anything). */
export function absenceSignature(row: InputRead | null | undefined): string {
  if (!row || !warCounts(row)) return ''
  /* where a commitment is filed (`acc`) is in the signature: under Unavailable it is on the war, taken out it is not */
  return [row.iid, row.type, row.date, row.endDate ?? '', row.yr ?? '', row.allday ? 1 : 0,
    row.half ?? '', row.s ?? '', row.e ?? '', row.lw ? 1 : 0, JSON.stringify(row.lwMoved ?? null), row.acc ?? '', row.lwU ?? ''].join('|')
}

/* ---- the other direction: a war leave → the one Input ------------------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const INPUT_FOR_WAR: Record<string, string> = { ATTB: 'ATT B', ATTC: 'ATT C', OTH: 'Other', ATCH: 'Attach' }

/** '2026-07-15' → the Input's label + its anchor year ('Jul 15', 2026). The
 *  year rides `yr`, so the label never needs a suffix and never re-anchors
 *  when another week is loaded (engine/inputs.ts, 24 Aug 26). */
export function isoToInputDate(iso: string): { date: string; yr: number } {
  return { date: `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`, yr: +iso.slice(0, 4) }
}
/** An end date on the SAME anchor year as the start: a span crossing 31 Dec
 *  carries the year suffix dateOrd reads. */
function endLabel(startIso: string, endIso: string): string {
  const { date, yr } = isoToInputDate(endIso)
  return yr === +startIso.slice(0, 4) ? date : `${date} ${yr}`
}

export interface WarLeave {
  person: string
  /** war notation, portion marks included: LL, *LL, OL*, ATTC … */
  code: string
  from: string
  to: string
  /** the war it was approved in (provenance, design §5.4); none = filed on
   *  the Inputs page */
  lw?: string
  remarks?: string
  lwMoved?: Record<string, string>
  mod?: string
}

/** The Input row a war leave is — the ONE absence record. `iid` is left for
 *  the inputs door to mint. */
export function inputRowFor(w: WarLeave): WarInput {
  const lead = w.code.startsWith('*'), trail = w.code.endsWith('*')
  const bare = w.code.replace(/\*/g, '')
  const { date, yr } = isoToInputDate(w.from)
  const row: WarInput = { person: w.person, date, yr, type: INPUT_FOR_WAR[bare] ?? bare, remarks: w.remarks ?? '' }
  if (w.to > w.from) row.endDate = endLabel(w.from, w.to)
  if (lead) { row.allday = false; row.half = 'am'; row.s = 0; row.e = 720 }
  else if (trail) { row.allday = false; row.half = 'pm'; row.s = 721; row.e = 1439 }
  else row.allday = true
  if (w.lw) row.lw = w.lw
  if (w.lwMoved && Object.keys(w.lwMoved).length) row.lwMoved = { ...w.lwMoved }
  if (w.mod) row.mod = w.mod
  return row
}
