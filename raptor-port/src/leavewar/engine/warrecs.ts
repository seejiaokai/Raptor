// THE WAR'S OWN RECORDS ([ARCH-STACK] step 4, phases 2–3).
//
// A leave war stores ONLY what is its own (design §1, clash check B1):
//   - REQUESTS — a member's bid and the admin's decision on it while it is
//     undecided or refused. Approving a request turns it into an Input (the one
//     absence record) and deletes it; nothing "approved" is ever stored here.
//   - OIL CREDITS — FO/HO, generated from published weekend/PH work or an
//     accepted duty input (`auto`, with the work times). An OIL AWARD an admin
//     gives by hand is NOT stored here any more ([OIL-AWARD-IS-A-GRANT], D147,
//     D400, D402, 29 Sep 26): it is ONE kind of record, a positive OIL entry in
//     the ledger, and the war DRAWS it on its day (`awardContrib` below, laid in
//     by `state/merge.ts`) — the way it draws an absence from the Inputs.
//   - NOTICES — "your LL bid was replaced by ATT C (filed by …)", kept until the
//     person or an admin taps "OK, seen" (catalogue owner rule + clash check B6).
//   (UNA — the war's own "out of the manning" record of his D1338 — went on 25 Oct 26 with D1356: an Other filed under
//     the schedule's Unavailable list takes its place, an Inputs-page input the war reads; a stored one is dropped on read,
//     `isRetiredUna`.)
// Several can sit on one person/date (a morning bid and an afternoon bid, a
// worked morning beside an afternoon bid, a refused AM beside a pending PM), so a
// date holds a LIST. What the box shows is derived (`dayview.ts`), never stored.
//
// Rules per person/date, enforced by `readRecs` on load and by every writer:
//   - at most one UNDECIDED request per half (a full-day one takes both);
//   - at most one refused request per half. New leave or a bid overlapping
//     it takes the whole refusal on that date, never a separate other half (D4069);
//   - at most one (automatic) credit;
//   - notices unlimited.

import { formatCell, parseCell, type Portion } from './codes'
import type { LedgerEntry } from './counters'
import { AM, PM, FULL, isLeaveCode, isSickCode, overlaps, portionOf, type Contrib, type RequestState, type Win } from './dayview'

/** ITS PLACE AT ITS ADDRESS ([DB-READINESS] group A, phase 3 — plan §8 P3-CELL-DIFF; the design's `LeaveBid.sortIndex`).
 *  Every record is its own stored row now, so the order of the list at a person/date rides on each record: minted by
 *  the store when a record arrives or moves (command/ord.ts — its neighbours' places, a record still in order keeps its
 *  own), and the list is read back by (ord, id). Absent only on a record not yet placed. */
interface Placed { ord?: number }

export interface RequestRec extends Placed {
  id: string
  kind: 'request'
  /** the stored notation, portion marks included: `LL`, `*LL`, `OL*` */
  code: string
  state: RequestState
  /** the date a closed-bidding move took it from (the dotted mark) */
  shiftedFrom?: string
  /** what an un-approval carried back from the Input, consumed by the next
   *  approval: the moved marks (design §2.2, FB3-03) — the remark is the request's own `remarks` since M3 */
  carried?: Carried
  /** THE REQUEST'S OWN WORDS AND PAPERS (owner D1210, D1226, D1150, D1159; M3 7.1): its remarks (as an input's), the
   *  "till <date>" tick where his hand choice differs from the default (D953), and its documents — ids in the document
   *  drawer (`state/docs`), carried into the Input on approval and back on a put-back (B9) */
  remarks?: string
  till?: boolean
  docIds?: string[]
  /** WHO PLACED IT AND WHEN (the overhaul's M4, 8.6 — the Approvals list's order and its PLACED column, the entry window's
   *  "Placed" line): the person id of whoever placed the bid and the moment, ms. Kept across a move, a re-typed kind on the
   *  same half and a put-back (the approved Input carries them as `lwBy` / `lwAt`); restored as recorded by Undo and Redo
   *  (a restore writes the image back). A request saved before M4 has none (it sorts first and shows a dash — D401). */
  placedBy?: string
  placedAt?: number
  /** WHO LAST DECIDED IT AND WHEN (M4 8.3 — "Already refused by Hex", the entry window's "Decided" line): set when an admin
   *  refuses it; cleared when it goes back to pending. An approval turns it into an Input, whose `by` names the approver. */
  decidedBy?: string
  decidedAt?: number
}

/** who placed a request and who decided it — copied wherever a request is rebuilt (a move keeps who placed it; a move
 *  makes it pending again, so who decided it is dropped there by the mover) */
export function requestStamps(r: Pick<RequestRec, 'placedBy' | 'placedAt' | 'decidedBy' | 'decidedAt'>, decided = true): Pick<RequestRec, 'placedBy' | 'placedAt' | 'decidedBy' | 'decidedAt'> {
  return {
    ...(r.placedBy ? { placedBy: r.placedBy } : {}), ...(typeof r.placedAt === 'number' ? { placedAt: r.placedAt } : {}),
    ...(decided && r.decidedBy ? { decidedBy: r.decidedBy } : {}), ...(decided && typeof r.decidedAt === 'number' ? { decidedAt: r.decidedAt } : {}),
  }
}

/** the words and papers a request carries, copied wherever a request is rebuilt (a move, a put-back, a re-typed bid) */
export function requestWords(r: Pick<RequestRec, 'remarks' | 'till' | 'docIds'>): Pick<RequestRec, 'remarks' | 'till' | 'docIds'> {
  return { ...(r.remarks ? { remarks: r.remarks } : {}), ...(r.till !== undefined ? { till: r.till } : {}), ...(r.docIds?.length ? { docIds: [...r.docIds] } : {}) }
}
/** the most files a bid, or a leave the war approved, takes. It stops only ADDING (D4338): nothing that reads or rewrites one
 *  cuts its files, so one that already holds more keeps them all. */
export const MAX_REQ_DOCS = 20
/** HOW MANY FILES IT WOULD HAVE, WHERE THAT IS TOO MANY (D4338): `wanted` is past the limit and names a file not in `held`,
 *  those it has now. 0 where it may be saved. */
export function tooManyFiles(held: readonly string[], wanted: readonly string[]): number {
  const all = new Set(wanted), had = new Set(held)
  return all.size > MAX_REQ_DOCS && [...all].some(id => !had.has(id)) ? all.size : 0
}
export interface Carried { remarks?: string; lwMoved?: Record<string, string> }

/** WHO GAVE THIS OIL, in the words the squadron reads (owner, 21 Sep 26).
 *  A hand-typed award carries a name or a post, typed by the admin who gave
 *  it. An automatic credit has no person behind it — the evidence is the
 *  published weekend or public holiday it was earned on, or the duty input
 *  the owner accepted — so it says which of those it was. One helper, because
 *  the day window and the OIL tracker must not word it differently. */
/* Takes an automatic credit record (`oil: 'auto'`) or any day-view credit
   contribution (`auto` set on the schedule's, absent on an award). */
export function creditGiver(c: { oil?: 'auto'; auto?: boolean; givenBy?: string; via?: 'schedule' | 'input' } | null | undefined): string {
  if (!c) return ''
  /* THE EVIDENCE ALWAYS WINS ON AN AUTOMATIC CREDIT (N16, 21 Sep 26).
     A "a name always wins" rule stood here for a few hours on 21 Sep, written
     when an award the schedule took over carried the admin's name on the very
     record the schedule owned. Under N16 nothing is taken over — the award is
     its own record and keeps its own name — so a name on an automatic credit
     can only be contamination from the retired takeover, and honouring it
     would attribute the SCHEDULE's day to an admin who never granted it. */
  if (c.oil === 'auto' || c.auto) return c.via === 'input' ? 'Duty input' : 'Weekend/PH'
  return c.givenBy ?? ''
}

export interface CreditRec extends Placed {
  id: string
  kind: 'credit'
  code: 'FO' | 'HO'
  /** Always `auto` now: the OIL pass generated it and may take it away again.
   *  The hand-typed `manual` credit is retired ([OIL-AWARD-IS-A-GRANT], 29 Sep
   *  26) — an award is a ledger entry (D402), and a stored `manual` record is
   *  demo data, DROPPED on read, never converted (D401). */
  oil: 'auto'
  /** why it was earned (FLT, SIM + Duty, an input's type) */
  note?: string
  /** WHERE AN AUTOMATIC CREDIT CAME FROM (owner, 21 Sep 26 — he wants the
   *  giver shown on automatic OIL too, as "Weekend/PH", or "Duty input" where
   *  the credit came from a duty-and-commitments input he accepted rather than
   *  from the published schedule).
   *  It is RECORDED rather than worked out from the reason, because the two
   *  are genuinely indistinguishable there: the schedule's own reasons are
   *  FLT / SIM / Duty and one of the input types is also called Duty, so a
   *  Duty input and a duty desk would read identically. */
  via?: 'schedule' | 'input'
  /** the work times, minutes of the day (clash check B8). None = the whole day
   *  for every overlap check (owner Q7). They come off the published schedule,
   *  which knows the hours; an award is not an attendance record (N13) and has
   *  none. */
  spans?: Array<[number, number]>
}

export interface NoticeRec extends Placed {
  id: string
  kind: 'notice'
  /** the REPLACED bid's notation */
  code: string
  /** what it was when replaced */
  was: 'pending'
  /** what replaced it, in the app's words: `ATT C`, `published schedule` */
  byType: string
  /** who did it, frozen at the time: a callsign, or `the published schedule` */
  byWho: string
  /** the command that replaced it — "OK, seen" clears every notice it made */
  seq: number
  at: string
  /** WHAT THE BID CARRIED, KEPT (the overhaul's M4, 9.3a — M3's leftover (7)): a bid replaced whole by a clashing input lost
   *  its remarks and documents from every record; they stay here, shown on the day's list, and are offered onto the
   *  replacing leave of the same man (`iid` — the input that replaced it; leavewar/sync.ts carryReplaced) */
  remarks?: string
  docIds?: string[]
  iid?: string
}

export type WarRec = RequestRec | CreditRec | NoticeRec
/** personId → date → records. Sparse. */
export type Recs = Record<string, Record<string, WarRec[]>>

export const MAX_REC_NOTE = 40
/** The optional "given by" — on a hand-typed credit here, and on the OIL
 *  tracker's grant, which re-exports THIS one rather than keeping its own.
 *  Two literals for one box is the drift seam the house rules name: the
 *  tracker's had lived in the store since 2 Sep 26, and a second copy was
 *  written here on 20 Sep 26 at a different number before it was caught. */
export const MAX_GIVEN_BY = 40
/** The most days one grant may be worth. A year of OIL in a single entry is a
 *  typo, not a decision; corrections go through the OIL tracker's ledger. */
export const MAX_GRANT_DAYS = 365
export const MAX_CARRIED_REMARK = 200

/* ---- ids ---------------------------------------------------------------- */
let SEQ = 0
/** A fresh record id. Random enough that two tabs / an undo replay never
 *  collide on one address; ids are only compared within one person/date. */
export function newRecId(prefix = 'r'): string {
  SEQ = (SEQ + 1) % 1e6
  return `${prefix}${Date.now().toString(36)}${SEQ.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/* ---- reading ------------------------------------------------------------ */
export function recsAt(recs: Recs, personId: string, date: string): readonly WarRec[] {
  return recs[personId]?.[date] ?? []
}
export const isRequest = (r: WarRec): r is RequestRec => r.kind === 'request'
export const isCredit = (r: WarRec): r is CreditRec => r.kind === 'credit'
export const isNotice = (r: WarRec): r is NoticeRec => r.kind === 'notice'

/** The window a request's notation takes. */
export function requestWin(code: string): Win {
  const p = parseCell(code)?.portion ?? 'full'
  return p === 'am' ? AM : p === 'pm' ? PM : FULL
}

// D4069, D4090 — even a partial overlap takes the entire refused request on this date.
// Use the leave's real hours here, since its box can show just one half across noon.
export function wouldClear(list: readonly WarRec[], wins: readonly Win[]): RequestRec[] {
  return list.filter((r): r is RequestRec => isRequest(r) && r.state === 'refused' &&
    wins.some(w => overlaps(requestWin(r.code), w)))
}

// Only hours newly covered by leave count, even if one input was split or joined.
export function addedLeaveHours(after: readonly Win[], covered: readonly Win[]): Win[] {
  let added = [...after]
  for (const [start, end] of covered) {
    added = added.flatMap(([s, e]): Win[] => {
      if (e <= start || s >= end) return [[s, e]]
      const rest: Win[] = []
      if (s < start) rest.push([s, start])
      if (e > end) rest.push([end, e])
      return rest
    })
  }
  return added
}

// D4098 — read one day's command images before pairing decisions. An incoming move
// is new here even though it kept its id. The caller excludes bids moved elsewhere.
export function replacedRefusals(before: readonly WarRec[], after: readonly WarRec[], leave: readonly Win[]): RequestRec[] {
  const wins = [...leave]
  const prior = new Map(before.filter(isRequest).map(r => [r.id, r]))
  const kept = new Set(after.map(r => r.id))
  for (const r of after) {
    if (!isRequest(r) || r.state === 'refused') continue
    const old = prior.get(r.id)
    if (!old || old.state !== r.state || old.code !== r.code) wins.push(requestWin(r.code))
  }
  return wouldClear(before, wins).filter(r => !kept.has(r.id))
}

// A move into the day, a change of hours or a new decision can replace an older refusal.
// A change of words or stamps cannot. Keep the original records for history and Undo.
export function settleRefused(before: readonly WarRec[], list: readonly WarRec[]): { list: WarRec[]; removed: RequestRec[] } {
  const prior = new Map(before.filter(isRequest).map(r => [r.id, r]))
  const older: RequestRec[] = []
  const wins: Win[] = []
  for (const r of list) {
    if (!isRequest(r)) continue
    const old = prior.get(r.id)
    if (r.state === 'refused' && old?.state === 'refused') older.push(r)
    else if (!old || old.state !== r.state || old.code !== r.code) wins.push(requestWin(r.code))
  }
  const removed = wouldClear(older, wins)
  const gone = new Set<WarRec>(removed)
  return { list: list.filter(r => !gone.has(r)), removed }
}

/** The window a credit takes: its work times, else the whole day. Several
 *  spans are joined end to end for the box (their union is what overlaps). */
export function creditWins(c: CreditRec): Win[] {
  return c.spans && c.spans.length ? c.spans.map(([s, e]) => [s, e] as Win) : [FULL]
}

/* ---- the half an HO takes (owner, D1164, 21 Oct 26) ---------------------- */
/** "An HO — half a day of OIL credited — is drawn in a half of its day's cell, the morning or the afternoon, as a half
 *  day's leave is"; an FO stays a whole-day box. The half rides in the contribution's `win` (AM or PM) — what the grid
 *  draws from — while every overlap test keeps reading the real hours in `wins` (the medical's pattern,
 *  `absences.ts contribsOfInput`), so no clash, charge or manning figure moves with the drawing. */
export type Half = 'am' | 'pm'
export const halfWin = (h: Half): Win => (h === 'pm' ? PM : AM)

/** AN AWARD'S HALF — the half the admin picked, the morning unless he picked the afternoon (D1164). Only an HO (an
 *  award worth exactly half a day) has one; a stored HO without it — given before D1164 — reads as the morning, so it
 *  still loads (D401). Null for an FO. */
export function awardHalf(e: { amount: number; half?: Half }): Half | null {
  return e.amount === 0.5 ? (e.half === 'pm' ? 'pm' : 'am') : null
}

/** AN AUTOMATIC HO'S HALF — the half the work fell in. THE RULE is the reading said to him with D1164's picture, "work
 *  starting before noon, the morning": the earliest work stretch starting before 12:00 puts it in the morning, one
 *  starting at 12:00 or later in the afternoon. (An HO is at most six hours of work, so a stretch across noon — 10:00 to
 *  14:00 — goes by where it started; the stretch itself still clashes by its real hours.) A credit the schedule
 *  reported no hours for reads as the morning, the same default as an award. Null for an FO, which stays a whole day. */
export function creditHalf(c: Pick<CreditRec, 'code' | 'spans'>): Half | null {
  if (c.code !== 'HO') return null
  if (!c.spans?.length) return 'am'
  return Math.min(...c.spans.map(s => s[0])) < 720 ? 'am' : 'pm'
}

/** THE HALF A NEW HO TAKES BY DEFAULT (D1164's reading — "an HO sharing its day with a half day's leave takes the other
 *  half"): where exactly one half of the day already holds a half-day box — a half day's leave, a medical or ATT B in a
 *  half, or another HO — the other half; otherwise the morning. A refused bid, a notice and a tail from the day before
 *  are not boxes on this day; a whole-day entry holds no one half (D1167 draws an HO beside it). `exceptId` leaves out
 *  the award being changed, so its own half never pushes it away. The admin may still pick either. */
export function freeHalfFor(all: readonly Contrib[], exceptId?: string): Half {
  let am = false, pm = false
  for (const c of all) {
    if (c.id === exceptId || c.kind === 'notice' || c.spill || c.state === 'refused') continue
    const halfBox = c.kind === 'credit' ? c.code === 'HO' : isLeaveCode(c.code) || isSickCode(c.code) || c.code === 'ATTB'
    if (!halfBox) continue
    const p = portionOf(c.win)
    if (p === 'am') am = true
    else if (p === 'pm') pm = true
  }
  return am && !pm ? 'pm' : 'am'
}

/** A request's portion. */
export const portionOfCode = (code: string): Portion => parseCell(code)?.portion ?? 'full'
const halvesOf = (p: Portion): Array<'am' | 'pm'> => (p === 'full' ? ['am', 'pm'] : [p])

/** The war's records at one address as day-view contributions. */
export function recContribs(list: readonly WarRec[]): Contrib[] {
  const out: Contrib[] = []
  for (const r of list) {
    if (r.kind === 'request') {
      const cell = parseCell(r.code)
      out.push({ id: r.id, kind: 'request', code: cell?.type ?? r.code, win: requestWin(r.code), state: r.state, ...(r.shiftedFrom ? { movedFrom: r.shiftedFrom } : {}) })
    } else if (r.kind === 'credit') {
      /* ONE contribution per credit, however many work stretches it has: the
         envelope is what the box shows, the stretches are what clashes read */
      const ws = creditWins(r)
      const env: Win = [Math.min(...ws.map(w => w[0])), Math.max(...ws.map(w => w[1]))]
      /* AN HO IS DRAWN IN THE HALF ITS WORK FELL IN (D1164): the box takes the half, and its real hours — every
         stretch, however many, or the whole day where none was reported — ride in `wins`, which every clash reads, so
         an HO worked in the morning beside an afternoon's leave stays no clash and one on the same hours stays one,
         exactly as before. An FO keeps its envelope. */
      const h = creditHalf(r)
      const box: Pick<Contrib, 'win' | 'wins'> = h ? { win: halfWin(h), wins: ws } : { win: env, ...(ws.length > 1 ? { wins: ws } : {}) }
      out.push({ id: r.id, kind: 'credit', code: r.code, ...box, auto: true, ...(r.via ? { via: r.via } : {}), ...(r.note ? { note: r.note } : {}) })
    } else {
      out.push({ id: r.id, kind: 'notice', code: parseCell(r.code)?.type ?? r.code, win: FULL })
    }
  }
  return out
}

/** An OIL AWARD — a positive OIL ledger entry — as the day-view contribution
 *  the war draws on its date ([OIL-AWARD-IS-A-GRANT], D402, 29 Sep 26). ONE
 *  builder, used by the store's merge and by the engine's seed sources, so the
 *  two can never disagree about what an award looks like. The AMOUNT is its
 *  worth (`days`) and every reader reads it; FO / HO is only how the box is
 *  labelled — HO for half a day, FO for anything else (Astra, plan read F05).
 *  No `auto`, no `via`, no hours: an award is not an attendance record (N13),
 *  so it clashes with nothing (D80), stands nobody down and counts on no
 *  manning. Its window is only where it is DRAWN (D1164): an HO in the half the admin picked (`awardHalf`), anything
 *  else the whole day. */
export function awardContrib(e: LedgerEntry): Contrib {
  const h = awardHalf(e)
  return {
    id: e.id, kind: 'credit', code: h ? 'HO' : 'FO', win: h ? halfWin(h) : FULL, days: e.amount,
    ...(e.reason ? { note: e.reason } : {}), ...(e.givenBy ? { givenBy: e.givenBy } : {}),
  }
}

/** Whether a ledger entry is an OIL AWARD — the one kind of hand-given OIL
 *  (a NEGATIVE OIL entry is a correction, never drawn on the grid — D402). */
export const isOilAward = (e: { counter: string; amount: number }): boolean => e.counter === 'oil' && e.amount > 0

/* ---- the per-address rules ---------------------------------------------- */
/** Why a list breaks the per-address rules, or null when it is sound. */
export function listProblem(list: readonly WarRec[]): string | null {
  const live = { am: 0, pm: 0 }, refused = { am: 0, pm: 0 }
  /* ONE EARNED CREDIT PER DAY. The award that could sit beside it (N16) is a
     ledger entry now ([OIL-AWARD-IS-A-GRANT]) and never reaches this list.
     A rejection here makes `readRecs` answer null and `readWars` throw away
     EVERY war — so it stays a bound on corruption, never a rule a legitimate
     write can meet. */
  let credits = 0
  const ids = new Set<string>()
  for (const r of list) {
    if (ids.has(r.id)) return 'duplicate id'
    ids.add(r.id)
    if (r.kind === 'credit') {
      if (++credits > 1) return 'two earned credits'
      continue
    }
    if (r.kind !== 'request') continue
    const tally = r.state === 'refused' ? refused : live
    for (const h of halvesOf(portionOfCode(r.code))) if (++tally[h] > 1) return `two ${r.state === 'refused' ? 'refused' : 'undecided'} requests on the ${h === 'am' ? 'morning' : 'afternoon'}`
  }
  return null
}

/* ---- validation on load (untrusted storage) ------------------------------ */
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const REQ_STATES = new Set(['pending', 'acknowledged', 'refused'])
const ISO = /^\d{4}-\d{2}-\d{2}$/
const isSpan = (x: unknown): x is [number, number] =>
  Array.isArray(x) && x.length === 2 && x.every(n => Number.isInteger(n) && n >= 0 && n <= 1439) && (x[0] as number) <= (x[1] as number)

function readCarried(x: unknown): Carried | undefined {
  if (!isObj(x)) return undefined
  const out: Carried = {}
  if (typeof x.remarks === 'string' && x.remarks.trim()) out.remarks = x.remarks.slice(0, MAX_CARRIED_REMARK)
  if (isObj(x.lwMoved)) {
    const m: Record<string, string> = {}
    for (const [k, v] of Object.entries(x.lwMoved)) if (ISO.test(k) && typeof v === 'string' && ISO.test(v)) m[k] = v
    if (Object.keys(m).length) out.lwMoved = m
  }
  return Object.keys(out).length ? out : undefined
}

/** One stored record, or null when it is not one. A record carrying the
 *  retired `source`, or an `approved` state, is REJECTED (design §2.2 — the
 *  demo data is reset, not migrated). A bad note or `carried` is dropped, the
 *  record kept (design §19 FB4-03). */
export function readRec(x: unknown): WarRec | null {
  const r = readRecBody(x)
  /* its place at its address survives a reload ([DB-READINESS] group A, phase 3); a bad one is dropped and re-minted */
  if (r && isObj(x) && typeof x.ord === 'number' && Number.isFinite(x.ord)) r.ord = x.ord
  return r
}
function readRecBody(x: unknown): WarRec | null {
  if (!isObj(x) || typeof x.id !== 'string' || !x.id || 'source' in x) return null
  if (x.kind === 'request') {
    if (typeof x.code !== 'string' || !parseCell(x.code) || typeof x.state !== 'string' || !REQ_STATES.has(x.state)) return null
    /* a stored Ack reads as waiting (D1158 — Ack goes; D401 — an old shape still loads, nothing converted) */
    const r: RequestRec = { id: x.id, kind: 'request', code: x.code.trim().toUpperCase(), state: (x.state === 'acknowledged' ? 'pending' : x.state) as RequestState }
    if (typeof x.shiftedFrom === 'string' && ISO.test(x.shiftedFrom)) r.shiftedFrom = x.shiftedFrom
    const c = readCarried(x.carried)
    if (c?.lwMoved) r.carried = { lwMoved: c.lwMoved }
    /* its words: its own, or — an older saved shape (D401) — the remark an un-approval carried */
    if (typeof x.remarks === 'string' && x.remarks.trim()) r.remarks = x.remarks.slice(0, MAX_CARRIED_REMARK)
    else if (c?.remarks) r.remarks = c.remarks
    if (typeof x.till === 'boolean') r.till = x.till
    if (Array.isArray(x.docIds)) {
      const ids = [...new Set((x.docIds as unknown[]).filter((d): d is string => typeof d === 'string' && !!d.trim() && d.length <= 120))]
      if (ids.length) r.docIds = ids
    }
    /* who placed it and who decided it (M4 8.6) — a request saved before M4 has none and is kept as it is (D401) */
    const who = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 80
    const when = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0
    if (who(x.placedBy)) r.placedBy = x.placedBy
    if (when(x.placedAt)) r.placedAt = x.placedAt
    if (who(x.decidedBy)) r.decidedBy = x.decidedBy
    if (when(x.decidedAt)) r.decidedAt = x.decidedAt
    return r
  }
  if (x.kind === 'credit') {
    /* Only the AUTOMATIC credit is a war record ([OIL-AWARD-IS-A-GRANT]); a
       stored `manual` one is retired demo data — `readRecs` drops it before it
       gets here (D401), so reaching this line with one is a malformed record. */
    if ((x.code !== 'FO' && x.code !== 'HO') || x.oil !== 'auto') return null
    const r: CreditRec = { id: x.id, kind: 'credit', code: x.code, oil: 'auto' }
    /* WHERE AN AUTOMATIC CREDIT CAME FROM SURVIVES A RELOAD (Astra, 21 Sep 26).
       Dropped here, a credit earned off an accepted DUTY INPUT read as
       "Weekend/PH" after a reload — and on a PROTECTED date, which both halves
       of the OIL pass skip, it would never heal. */
    if (x.via === 'schedule' || x.via === 'input') r.via = x.via
    const note = typeof x.note === 'string' && x.note.trim() ? x.note.trim().slice(0, MAX_REC_NOTE) : undefined
    if (note) r.note = note
    /* A retired take-over snapshot (`manual`) or the award fields it copied
       outwards (`days`, `givenBy`) are IGNORED, never read: the award they
       carried is demo data, not converted (D401), and reading them would hand
       the award's worth to the schedule's record. */
    if (Array.isArray(x.spans)) {
      const sp = (x.spans as unknown[]).filter(isSpan) as Array<[number, number]>
      if (sp.length) r.spans = sp
    }
    return r
  }
  if (x.kind === 'notice') {
    if (typeof x.code !== 'string' || !parseCell(x.code) || (x.was !== 'pending' && x.was !== 'acknowledged')) return null
    if (typeof x.byType !== 'string' || typeof x.byWho !== 'string' || typeof x.seq !== 'number' || typeof x.at !== 'string') return null
    const n: NoticeRec = { id: x.id, kind: 'notice', code: x.code, was: 'pending', byType: x.byType.slice(0, 40), byWho: x.byWho.slice(0, 60), seq: x.seq, at: x.at }
    /* what the replaced bid carried (M4 9.3a) — a notice saved before M4 has none and is kept as it is (D401) */
    if (typeof x.remarks === 'string' && x.remarks.trim()) n.remarks = x.remarks.slice(0, MAX_CARRIED_REMARK)
    if (Array.isArray(x.docIds)) {
      const ids = [...new Set((x.docIds as unknown[]).filter((d): d is string => typeof d === 'string' && !!d.trim() && d.length <= 120))]
      if (ids.length) n.docIds = ids
    }
    if (typeof x.iid === 'string' && x.iid && x.iid.length <= 80) n.iid = x.iid
    return n
  }
  return null
}

/** A stored record in a RETIRED shape the reader drops rather than refuses:
 *  a hand-typed `manual` credit — an OIL award from before awards became
 *  ledger entries ([OIL-AWARD-IS-A-GRANT], 29 Sep 26). Demo data, never
 *  converted (D401); REFUSING it would make `readRecs` null and re-seed every
 *  war, so it is skipped and everything beside it is kept. */
export const isRetiredAward = (x: unknown): boolean =>
  isObj(x) && x.kind === 'credit' && x.oil === 'manual'
/** …and a UNA, the war's own "out of the manning" record of D1338, retired with D1356 (25 Oct 26): demo data (D56), dropped
 *  the same way, so a war that holds one still loads whole. */
export const isRetiredUna = (x: unknown): boolean => isObj(x) && x.kind === 'una'

/** A whole war's records, or null when anything is malformed or breaks the
 *  per-address rules — the caller then re-seeds the war blob (reset, don't
 *  migrate: an old-shape blob is replaced, never half-read). */
export function readRecs(x: unknown): Recs | null {
  if (!isObj(x)) return null
  const out: Recs = {}
  for (const [pid, row] of Object.entries(x)) {
    if (!isObj(row)) return null
    const kept: Record<string, WarRec[]> = {}
    for (const [date, list] of Object.entries(row)) {
      if (!ISO.test(date) || !Array.isArray(list)) return null
      const read: WarRec[] = []
      for (const leaf of list) {
        if (isRetiredAward(leaf) || isRetiredUna(leaf)) continue
        const r = readRec(leaf); if (!r) return null; read.push(r)
      }
      const recs = read
      if (listProblem(recs)) return null
      if (recs.length) kept[date] = recs
    }
    if (Object.keys(kept).length) out[pid] = kept
  }
  return out
}

/* ---- immutable edits (every writer goes through these) ------------------ */
/** A new Recs with the list at one address replaced (an empty list removes
 *  the address, and an empty person row goes with it). */
export function withList(recs: Recs, personId: string, date: string, list: readonly WarRec[]): Recs {
  const row = { ...(recs[personId] ?? {}) }
  if (list.length) row[date] = [...list]
  else delete row[date]
  const out = { ...recs }
  if (Object.keys(row).length) out[personId] = row
  else delete out[personId]
  return out
}

/** The undecided request touching a half (or either half, for 'full'). */
export function liveRequestsOn(list: readonly WarRec[], portion: Portion): RequestRec[] {
  const want = new Set(halvesOf(portion))
  return list.filter((r): r is RequestRec => r.kind === 'request' && r.state !== 'refused' &&
    halvesOf(portionOfCode(r.code)).some(h => want.has(h)))
}
