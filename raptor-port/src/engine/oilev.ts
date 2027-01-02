/* =====================================================================
   THE OIL EVIDENCE BLOCK — [OIL-AUTO-REMOVE], 21 Sep 26
   (docs/superpowers/specs/2026-09-21-oil-auto-remove-decisions.md §7.1,
   §7.3, §7.4, §9.1, §9.2, §9.3)

   ONE place that says what earns OIL on a day, and the ONE body that computes
   it. Before this, the credit came from two disagreeing sources: the day's
   ISSUED snapshot for schedule work, and LIVE `INPUTS` for a duty-and-
   commitments claim. So revising an OIL answer on a published Saturday moved
   the credit at once and produced no amendment, and an overseas-duty answer
   could never produce one at all, because OD has no row on the programme.

   THE ANSWER: the day carries an OIL EVIDENCE BLOCK, and credit comes only from
   it. On an ISSUED day the block is FROZEN into the snapshot (`Day.oilev`,
   attached by publish.ts's daySnap) and the credit pass reads nothing else. On
   the live working copy the block is DERIVED ON READ from the current inputs,
   roster and day content plus the scheduler's stored decisions — never stored,
   so it cannot go stale, and a parked plan restored months later re-derives it
   rather than resurrecting an obsolete one (§9.3).

   WHAT IS STORED on a day is only the DECISIONS (`Day.oild`): the whole-day
   blanket, the per-item marks and the three-state per-person decisions. Those
   are the owner's choices and they are the day's content. Everything else — the
   input projection, the resolved sentinel participants — exists on the issued
   snapshot only.

   THREE STATES, NOT A FLAG (§9.1). A per-person-per-event decision is `inherit`
   (absent — follow the member's own answer and the ordinary rules), `allow`
   (this man earns from this event whatever the member's answer said) or `deny`.
   `allow` and `deny` both outrank the member's answer; the member's answer is
   stored on his own input and is NEVER overwritten, so lifting an override
   brings his word back and the Inputs page still shows him what he said.

   NOTHING OVERRIDES INELIGIBILITY. A dormant input, a cancelled row, a day that
   cannot earn at all, work with no written times, an SC spare, AVALON/BB, an ⓘ
   info row — all stay at nothing whatever the three-state says. An `allow` is
   permission to count real work, never permission to invent it. That is why the
   decisions are applied to the work the day's own rules produced (engine/oil.ts)
   rather than being a second source of work.

   Ordinary TS style — a new file, not a ported engine body.
   ===================================================================== */
import { DAYS } from './data'
import { UNIT } from './unitview'
import { qualify } from '../storage/unitid'
import { INPUTS, inputsOnDay, inputUnitOf, inpId, inpWin, oilAsks, dateOrd, dateIx, inputReadPass, idsOf, namedOf, placeholderOf, entryOf, leadOf } from './inputs'
import { weekKeyOfOrd } from './weeks-data'
import { CURWEEK } from './waves'
import { stashHas, stashDays, standingRowIn } from './weekstash'
import { unsavedWeek } from './weekctx'   // functions only both ways, so the import loop is safe
import { dayIso } from './verid'
import { standsOn } from './overlay'
import { PEOPLE, whoId, isSpecial } from './people'
import { HOOKS } from './hooks'
import { dayOilWork, oilItemDefaults, envMin, uniformOil, inputItemKey, rowItemKey, groundItemKey, openEndRows, oilRuleValsNow, type OilWork, type OilRuleVals } from './oil'

/* the item-address grammar lives in engine/oil.ts, beside the walk that tags
   every span with it — re-exported here so callers of the evidence block have
   one import. */
export { inputItemKey, rowItemKey, groundItemKey }

/* ---- the stored decisions (Day.oild — day content) ---------------------- */

export type OilDecision = 'allow' | 'deny'

export interface OilDecisions {
  /** the whole-day blanket: nothing today earns. A FACT about the day, not a
   *  stamp on the rows, so it covers anything added later — and it MASKS the
   *  marks beneath it rather than deleting them (§2.1 item 7, §9.1). */
  blanket?: 1
  /** item key → the scheduler's mark on the whole item.
   *  `0` = this item earns nobody anything.
   *  `1` = this item earns EVERYONE on it, whatever the seat's own default
   *  ([OIL-SEATS-CAN-EARN], 22 Sep 26). The `1` exists because from step 3 a
   *  seat can default OFF — an SC spare, an AVALON or BB line, an AVALON desk —
   *  and D24 says the admin must be able to switch such a line ON. Absent means
   *  "no decision": the seat's own default answers. NOTHING WRITES THE `1` YET;
   *  it is the shape the switch needs, landed with the two readers below so the
   *  guards and the switch stop sharing one boolean. */
  items?: Record<string, 0 | 1>
  /** `<personId>|<itemKey>` → allow | deny (§9.1). */
  people?: Record<string, OilDecision>
  /** `<personId>|i:<iid>` → the HOLDING of that request the decision was made under (its `Input.hand` then, absent = 0) —
   *  written beside a `people` entry about a request, and only then ([DB-READINESS] group A, phase 6 (a)). A decision about
   *  a man the request has LEFT since that holding (`Input.leftAt[pid]` greater than it) reads as nothing
   *  (pruneHandedOverDecisions), so handing a request on writes no day at all — and A → B → A cannot bring A's old refusal
   *  back. A `people` entry with no `pa` entry reads as made under the first holding (0). */
  pa?: Record<string, number>
  /** `<personId>|<itemKey>` → HOW MANY EARLIER DECISIONS LIE UNDER THE ONE IN `people`: 1 or more, absent = none. Each was
   *  tapped over by its opposite, so they alternate, and this one number is all that stood before, whole: a credit with 2 is a
   *  credit, over a refusal, over a credit. Written and read by ui/oilmode.ts toggleOilPerson alone. A memory, never a
   *  decision: nobody is credited or refused from it, and oilDecisionsKey does not read it, so it is no change to a day.
   *  It lives only beside its decision and is void with it. */
  kept?: Record<string, number>
}

/* ---- the derived halves (issued snapshots only) -------------------------- */

/** One OIL-bearing input covering the day's date, frozen at publication (§7.1
 *  item 4). This is what lets an OD claim — which never lands on the programme
 *  — be part of the issued document at all, and what makes revising an answer
 *  on a published day an amendment like any other change. */
export interface OilInputEv {
  /** the input's own stable id: the decision address that survives an edit (§7.4) */
  iid: string
  /** ONLY ON A BLOCK FROZEN BEFORE THE ONE-RULE BUILD (one claim a man): its one man, or the placeholder that held the
   *  request. A claim made since carries `people` and `ph` and no `person`. Read through `claimPeople` / `claimPh`
   *  below — and `legacyClaim`, which says which rule a claim is read by. */
  person?: string
  /** EVERY NAMED PERSON IN THE INPUT, in the order they joined (step 2 (a) of the one-rule build, 12 Oct 26 — owner D762:
   *  one answer for everyone in it; the plan §4.7). Absent on a block frozen before it. */
  people?: string[]
  /** its ALL AVAIL / ALL entry, or null */
  ph?: string | null
  type: string
  /** does the TYPE ask for OIL at all (`oilAsks`) */
  asks: boolean
  /** its standing on the programme: 'g' landed · 'u' unavailable · 'r' dormant · '' fresh */
  acc: string
  /** THE ONE LANDED ROW'S OWN STATE, frozen here so every covered day can read
   *  it (job 2, 22 Sep 26). A request lands ONE row, on its FIRST day, by
   *  design — so asking "is there a row on the day being paid?" answered NO on
   *  every other day it covers, and a Saturday the member had answered YES for
   *  credited nothing. The row's state travels with the claim instead:
   *  `unlanded` never landed · `active` a live row · `cx` cancelled ·
   *  `info` shown-only · `gone` its row was deleted · `elsewhere` landed on a
   *  week nobody has loaded. */
  stand: 'unlanded' | 'active' | 'cx' | 'info' | 'gone' | 'elsewhere'
  /** its window on this date, rolled; null when it carries no usable one */
  win: [number, number] | null
  /** the MEMBER's own answer for this date — null = unanswered. Never overwritten. */
  ans: number | null
}

export interface OilEvidence {
  /** the date this block belongs to, so a frozen block can never be read against another day */
  iso: string
  /** can this day earn at all — a weekend, or the war's public holiday.
   *  NOT an "off day" (owner, D21, 22 Sep 26: "nope"). An off day is time GIVEN
   *  to a man, not a holiday he was called in on, so working it earns nothing.
   *  This comment used to list it and was the drift Fable's M10 named. */
  earns: boolean
  /** the scheduler's decisions (a copy of Day.oild) */
  d: OilDecisions
  /** every OIL-bearing input covering the date */
  inputs: OilInputEv[]
  /** item key → the people a sentinel on that item stands for, frozen (§7.3) */
  sent: Record<string, string[]>
  /** DOES THIS BLOCK RECORD MEMBERSHIP ON EVERY DAY ([OIL-SEATS-CAN-EARN] step
   *  9, D44)? Every block written from that step on does, earning day or not,
   *  so an entry that is ABSENT means "there is no puck on that seat" — a known,
   *  honest nobody.
   *
   *  A block frozen by an EARLIER build carries no flag, and its absences mean
   *  something quite different: it recorded nothing at all on a non-earning day,
   *  and nothing for a duty or sim placeholder on any day, because the walk did
   *  not reach those seats yet. Reading those absences as "nobody" would be a
   *  lie, and resolving them LIVE would be worse — an issued day's count would
   *  move the moment somebody filed leave, which is the one thing D44 forbids
   *  (OSE-T-02). So the flag's absence is what makes the reader say "membership
   *  not recorded" and invent nothing. Same shape, and the same reason, as
   *  `stand` on a claim. */
  mem?: 1
  /** THE LOGIC VALUES THIS DAY'S OIL IS WORKED OUT FROM ([OIL-WORK-START] — owner, D592 (4), 5 Oct 26: "a published day
   *  keeps the OIL it went out with"; D48, D142; all three, D2044). The nominal report lead, the debrief after landing and the full-day
   *  line, as they stood when the block was built — so on an ISSUED day, as they stood at publication. Every reader of
   *  the block's OIL uses THESE (oilDayWork, oilAmount below), which is what stops a Logic change moving published OIL
   *  with nothing pending: "Nominal report before T/O" 3h → 2h30 took a published full day to a half, the four
   *  sign-offs standing (the Codex stack check's W1).
   *
   *  Only on a day that earns — a day that credits nobody has no OIL for a value to move. ABSENT on a block frozen by
   *  an earlier build: its readers fall back to today's values, as that build did, and nothing reads pending for it
   *  (oilRuleShift) — demo data, D56; it must still load and read. */
  rv?: OilRuleVals
}

export const EMPTY_OIL_EVIDENCE: OilEvidence = { iso: '', earns: false, d: {}, inputs: [], sent: {}, mem: 1 }

/** WHO IS BEHIND A PLACEHOLDER ON THIS SEAT — the ONE body every reader asks
 *  (Fable correction 2). The count chip, its tap, the mode's opened pucks and
 *  the row's people list all come through here, or the chip says 27 and the tap
 *  says "Nobody is behind this puck on this day" — which is what happened when
 *  they were four separate readers.
 *
 *  IT RESOLVES NOTHING ITSELF. The answer is whatever the day's own block wrote
 *  down: live on a working copy, because the block is rebuilt on every read;
 *  frozen inside an issued document, because the block IS the record. That is
 *  the whole of D44, and it is why this takes the block rather than a day index
 *  — a reader holding an issued block cannot accidentally be handed today's
 *  availability.
 *
 *  THREE ANSWERS, because they are three different facts and one of them must
 *  never be read as another:
 *  · `resolved`   — the day wrote this seat down. An EMPTY list is a real
 *                   answer here: a puck nobody is free for stands for nobody,
 *                   and the screen should say 0 rather than go quiet.
 *  · `none`       — the day records membership and wrote nothing for this seat,
 *                   so there is no puck on it (or its row carries no times the
 *                   rules could resolve anyone against).
 *  · `unrecorded` — the block predates membership being kept (see `mem`).
 *                   Nothing is known and nothing may be invented. */
export function oilSentOf(ev: OilEvidence | null | undefined, item: string):
  { people: string[]; state: 'resolved' | 'none' | 'unrecorded' } {
  const sent = (ev && ev.sent) || {}
  if (item && Object.prototype.hasOwnProperty.call(sent, item)) return { people: [...sent[item]], state: 'resolved' }
  return { people: [], state: ev && ev.mem ? 'none' : 'unrecorded' }
}

/* a plain deep copy — the evidence block must never hand back a live reference
   into the day it was read from (see oilEvidence below). */
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

/* ---- item identity (§7.4) ------------------------------------------------
   Decisions are keyed by what SURVIVES an ordinary member edit. `commitInputEdit`
   DELETES and RECREATES an accepted ground row, and `acceptInput` builds a fresh
   one, so a mark hung on the row — or on its rid — vanishes when a member edits
   his own remarks or times, and his default "yes" comes back at the next
   publication: an admin override undone by an ordinary member edit, silently.
   So an INPUT-DERIVED item is addressed by the INPUT's own id, and only a
   hand-built row by its `rid` (the addressing the amendment book already uses).
   The grammar itself is `inputItemKey` / `rowItemKey` / `groundItemKey`, in
   engine/oil.ts beside the walk that stamps it onto every span.

   A change of person, date or type makes it a DIFFERENT thing: the input keeps
   its id, so its item address survives, but the projection records the new
   person — and a decision addressed to the old man no longer matches anyone the
   item earns for, so it stops applying. A copied row starts with no decision,
   like a new one, because a copy is minted a fresh rid (`stripRowIds`). */

/* ---- the decision algebra ------------------------------------------------ */

/** TWO READERS, NOT ONE ([OIL-SEATS-CAN-EARN] §4, Fable R2-2). The single
 *  boolean `itemOn` was doing two jobs: it answered the GUARDS ("may anything
 *  under this item earn at all?") and it was also read as the SWITCH's own
 *  state. Once the mark has three values that stops working — six callers treat
 *  the answer as a boolean, and `!undefined` is true, so making one function
 *  three-valued would send every puck inert and make every item tap report the
 *  item masked. So the two questions get two functions and neither can drift.
 *
 *  MASKED — can nothing under this item earn? The blanket, or an explicit `0`.
 *  Semantics identical to the old `itemOn`, inverted so the name says what it
 *  tests: an item with NO mark is not masked, and neither is a forced-on `1`. */
export function itemMasked(ev: OilEvidence, item: string): boolean {
  if (ev.d.blanket) return true
  return !!(item && ev.d.items && ev.d.items[item] === 0)
}

/** THE MARK ITSELF — the scheduler's own decision about this item, apart from
 *  the blanket over it. `undefined` means he has made none, which is what lets
 *  the switch tell "he turned it off" from "nobody has touched it" (the blanket
 *  MASKS the marks beneath rather than deleting them, §2.1 item 7, so the mark
 *  must stay readable underneath one or turning the blanket off would not bring
 *  the marks back). */
export function itemMark(ev: OilEvidence, item: string): 0 | 1 | undefined {
  if (!item || !ev.d.items) return undefined
  const v = ev.d.items[item]
  return v === 0 ? 0 : v === 1 ? 1 : undefined
}

/** The three-state decision for one man on one item; undefined = inherit. */
export function personDecision(ev: OilEvidence, person: string, item: string): OilDecision | undefined {
  if (!item || !ev.d.people) return undefined
  return ev.d.people[`${person}|${item}`]
}

/** Does this man earn from this item — `allow`/`deny` outranking `dflt`, which
 *  is the ordinary rule's own answer (yes for schedule work, the member's own
 *  answer for an input claim). Ineligibility is decided before this is asked. */
export function earnsFrom(ev: OilEvidence, person: string, item: string, dflt: boolean): boolean {
  if (itemMasked(ev, item)) return false
  const dec = personDecision(ev, person, item)
  if (dec) return dec === 'allow'
  /* AN ITEM FORCED ON BEATS THE SEAT'S OWN DEFAULT ([OIL-SEATS-CAN-EARN] §4).
   *  This is D24's switch: an AVALON line or an SC spare earns nothing by
   *  default, and the admin must be able to say "this one did". The man's own
   *  decision is asked FIRST, above, so taking one man off a line the admin
   *  forced on still works — without that order the `1` would make him earn
   *  again the instant his override was written (Codex OSE-R2-01). */
  if (itemMark(ev, item) === 1) return true
  return dflt
}

/* ---- the ONE body behind the screen and the credit ------------------------ */

/** THE SEAT'S OWN ANSWER for one man on one item, before any decision is
 *  applied: does this piece of work earn by default?
 *
 *  IT EXISTS BECAUSE THE SCREEN AND THE CREDIT MUST NOT ANSWER IT SEPARATELY
 *  (Fable R2-1 and Codex OSE-R2-01, found from opposite ends). The mode used to
 *  carry its own `itemDefaultFor`, which returned true whenever there was no
 *  claim. Once a seat can default OFF that is wrong in the worst direction: the
 *  man would draw GLOWING while the credit pass credited him nothing, and his tap would
 *  write `deny` for a credit he never had — so `allow` became unreachable and
 *  D24's only door would not exist. Both now derive from here.
 *
 *  A CLAIM is answered by the MEMBER (§2.2 — the OIL question is put to him and
 *  his word is the default); anything else is answered by the span the day's own
 *  rules produced. A man with no span at all defaults to yes, which is what the
 *  input half's D18 extras rely on. */
export function spanDefault(day: any, ev: OilEvidence, person: string, item: string): boolean {
  /* A CLAIM: everyone it reaches starts where the one body below puts him (claimDefault) — the people in the input and
     the men behind its placeholder on the input's ONE answer (D762, D753), so a switch starts where the credit does */
  const claim = ev.inputs.find(i => inputItemKey(i.iid) === item)
  if (claim && (claimPeople(claim).includes(String(person)) || claimPh(claim))) return claimDefault(day, ev, claim, person)
  const spans = (oilDayWork(day, ev)[person] || []).filter(w => String(w.item || '') === item)
  /* ANY of them, not every one (the look-back's R1-4, 28 Dec 26 — D4497): a man on both MAIN and SPARE of one shift has
     two spans under one address, and the credit (oilEarnedWork) counts the one that earns. Asking for every one drew
     both his pucks switched off while he earned, and his first tap changed nothing. A man on SPARE alone is still off. */
  return spans.length ? spans.some(w => w.dflt !== false) : true
}

/** WHAT THE ITEM'S SWITCH SHOULD DRAW — `on`, `off`, or `mixed`.
 *
 *  MIXED IS NOT A CURIOSITY: an SC shift holds MAIN seats (which earn) and SPARE
 *  seats (which do not) under ONE item address, and a duty row can hold a named
 *  man beside an ALL AVAIL. Two titles could not describe that, and the switch
 *  would tell the admin something false about half the row (Fable S8).
 *
 *  The admin's own mark answers outright when he has made one; otherwise the
 *  spans speak.
 *
 *  AN ITEM NOBODY IS STANDING ON YET used to read ON, reasoned as "put a man
 *  there and he earns, and OIL7 says the switch covers later additions too".
 *  That is right for an ordinary row and FALSE for an exempt one: put a man on
 *  an empty AVALON RUNNER and he earns nothing, yet the switch read "Earns OIL
 *  — tap to stop this item earning", and tapping it on a published day would
 *  have cost a real amendment for a decision that moves no OIL (walk, 22 Sep
 *  26, on the AVALON desk's two empty rows). The empty case now asks the WALK
 *  what a man there would get, instead of counting a row with nobody on it. */
export function itemState(day: any, ev: OilEvidence, item: string): 'on' | 'off' | 'mixed' {
  const mark = itemMark(ev, item)
  if (mark === 0) return 'off'
  if (mark === 1) return 'on'
  let on = 0, off = 0
  const work = oilDayWork(day, ev)
  for (const person of Object.keys(work)) {
    for (const w of work[person]) {
      if (String(w.item || '') !== item) continue
      if (w.dflt === false) off++; else on++
    }
  }
  if (off && on) return 'mixed'
  if (off) return 'off'
  if (on) return 'on'
  /* nobody on the row: its own kind is the only honest answer */
  return oilItemDefaults(day).get(item) === false ? 'off' : 'on'
}

/* ---- building the block -------------------------------------------------- */

/** every OIL-bearing input covering `iso`, projected (§7.1 item 4). Reads live
 *  INPUTS — which is exactly right while this is the LIVE candidate, and is
 *  never reached on an issued day, whose block is frozen. */
/** The ONE row a request landed on, wherever it sits, reduced to what the
 *  credit needs to know. A request lands once (`acceptInput` refuses a second
 *  landing for the same id), so this is a search for a single row across every
 *  LOADED day — not a per-day question.
 *
 *  NOT FOUND is the case that needs care, because it means two opposite things
 *  and they credit opposite ways:
 *    · the row was DELETED out from under the claim — it earns nothing, and a
 *      test has pinned that since R-2 (21 Sep 26);
 *    · the row is simply on a week nobody has LOADED — the claim stands, which
 *      is the whole point of this repair.
 *  They are told apart by the request's FIRST covered day, which is where
 *  `acceptInput` puts the row. If that day is in front of us and carries no
 *  row, the row is gone. If it is not loaded at all, the row is elsewhere and
 *  we simply cannot see it.
 *
 *  THE WEEK NOBODY HAS LOADED IS READ TOO ([OIL-XWEEK-ELSEWHERE], 22 Sep 26 —
 *  Fable F2 and Codex rank 3, and both wanted it closed before the branch could
 *  go live). It used to stop at the loaded week and file the rest as a limit,
 *  and the limit was described wrongly: a request anchored in another week does
 *  not read `elsewhere`, because every `'g'` is cleared on a week swap, so it
 *  reads `acc:''` and the credit pass credited it at a short-circuit before the standing
 *  was consulted at all. A repair written against the `elsewhere` branch would
 *  never have fired. A ten-day Training cancelled on its row therefore went on
 *  paying its weekend in the following week — a day paid for work the schedule
 *  itself says did not happen, and one that can be frozen into a publication.
 *
 *  So the anchor's own week is resolved from the request's first date and its
 *  stashed days are searched. What each answer means:
 *    · no stash entry at all — that week was never edited, so no row was ever
 *      made there, so nothing contradicts the man's own answer: `unlanded`;
 *    · a stash entry that cannot be read — we know the week WAS touched and
 *      cannot see how. Codex asked for the conservative answer here and is
 *      right: absence of evidence about a week somebody worked in is not
 *      evidence of work. `elsewhere` now means exactly that, and does not credit;
 *    · a row found — its own state, the same as a loaded one. */
function landedStanding(row: any): OilInputEv['stand'] {
  const acc = String(row.acc || '')
  /* THE INPUT'S OWN MARKS DECIDE, FOR EVERY DAY IT COVERS — AND FIRST (step 4 of the one-rule build — owner D760 reading
     1: "a cancelled input earns nobody OIL"; the plan §4.7: `stand` from the input itself, with no row lookup). They
     were the ROW's until then, read off whichever loaded day its one row stood on. Before "under Unavailable" too: a
     cancelled input filed there has no row, read 'unlanded', and earned again on the member's own answer (found by the
     re-expressed tests, 12 Oct 26). */
  if (row.cx) return 'cx'
  if (row.info) return 'info'
  if (acc === 'r' || acc === 'u') return 'unlanded'       // dormant, or filed under Unavailable (it has no row)
  const key = String(inpId(row))
  for (let i = 0; i < DAYS.length; i++) {
    /* the request's STANDING row — never a dead `kept` one another day holds (overlay.ts standsOn; Astra's round-3 read,
       finding 1: a dead cancelled row found first credited nothing for the live one) */
    const hit = standsOn(DAYS[i], key, row)
    if (hit) return hit.cx ? 'cx' : hit.info ? 'info' : 'active'
  }
  /* `dateIx` is the app's own "is this label one of the loaded days", and it
     resolves BOTH sides under the right year convention — the day labels under
     the loaded week's, the request's under its own `yr`. Comparing the day
     label against the ROW's year (which is what this did) reads the anchor day
     as not loaded across a New Year boundary (Fable F7). Pinned by
     `engine/crossyear.test.ts` §"the OIL credit asks the app's own question". */
  if (dateIx(row.date, row.yr) >= 0) return acc === 'g' ? 'gone' : 'unlanded'
  return stashStanding(dateOrd(row.date, row.yr), key)
}

/* The anchor row's state in a week that is not on screen. Memoised on the
   stashed BLOB ITSELF, the way leavewar/sync.ts's STASH_OIL_CACHE already does:
   the evidence is rebuilt once per puck, and parsing a whole week for every one
   of them would be felt. Keyed on the blob and not on a counter deliberately —
   a counter that can restart (stashClear) serves a stale answer under a key
   that looks fresh, which is a hard defect to see. A rewritten week is a new
   string, so it misses correctly. */
function stashStanding(first: number | null, key: string): OilInputEv['stand'] {
  if (first == null) return 'unlanded'
  const wk = weekKeyOfOrd(first)
  /* the loaded week is DAYS, which was just scanned; its stash blob is the
     stale one written on the way IN and must never be read back over it */
  if (!wk || wk === CURWEEK || !stashHas(wk)) return 'unlanded'
  /* ONE BODY for "the rows by request in a stashed week" ([REQ-ORPHAN-ROW], 28 Sep 26 — Fable F7): the parse and its
     memo (keyed on the stored blob, for the reason above) moved to weekstash.ts stashGroundBySrc, which the request door's
     rowElsewhere reads too, so the two can never read a stashed week two ways. The answers here are unchanged. */
  /* the row that STANDS there ([DB-READINESS] phase 6 (c) — weekstash.ts standingRowIn): a row whose request was since
     retyped, re-dated off its day or deleted is not its row. A request whose only row there is landed on read reads
     'unlanded' — the same credit as 'active': both credit the man's own answer (ui/oilmode.ts) */
  const hit = standingRowIn(wk, key)
  if (hit === 'unreadable') return 'elsewhere'            // stashed and unreadable
  return hit ? (hit.row.cx ? 'cx' : hit.row.info ? 'info' : 'active') : 'unlanded'
}

/* WHO A CLAIM NAMES — ONE reader for a claim in either shape (the plan §4.7): a claim made since the one-rule build
   carries its people; one frozen before it carries its one `person`, a man or a placeholder. */
export const claimPeople = (c: any): string[] =>
  !c ? [] : Array.isArray(c.people) ? c.people.map(String) : (c.person != null && c.person !== '' && !isSpecial(c.person) ? [String(c.person)] : [])
export const claimPh = (c: any): string | null =>
  !c ? null : c.ph !== undefined ? (c.ph == null ? null : String(c.ph)) : (c.person != null && isSpecial(c.person) ? String(c.person) : null)
/* …and its part of a key: the named ids sorted, then the placeholder — for a claim of one it is that one id, so a day
   issued before the build keeps the key it went out with */
/** A CLAIM FROZEN BEFORE THE ONE-RULE BUILD — it names one `person` and no `people`. Such a block is the record of a
 *  day that has gone out, and it keeps the OIL it went out with (owner D48, D142): it is read by YESTERDAY's rule — the
 *  holder on his own answer, a man the scheduler had put on its row and the crowd of a placeholder dropped there on
 *  an ordinary yes, off that day's own frozen row (`legacyDefault`, `landedExtras`). The only old-shape code kept
 *  beside inputs.ts peopleOf (the plan §4.7). A live day never makes one. */
export const legacyClaim = (c: any): boolean => !!c && !Array.isArray(c.people)
const claimWho = (c: any): string => { const ph = claimPh(c); return claimPeople(c).slice().sort().concat(ph ? [ph] : []).join('+') }

export function projectOilInputs(iso: string): OilInputEv[] {
  const ord = +String(iso).replace(/-/g, '')
  const out: OilInputEv[] = []
  /* the schedule in view's own claims — the day being frozen is its (multi-squadron step 3) */
  for (const row of inputsOnDay(UNIT, iso) as any[]) {
    if (!row || !idsOf(row).length || !oilAsks(row.type)) continue
    const a = dateOrd(row.date, row.yr)
    if (a == null) continue
    const b = row.endDate ? dateOrd(row.endDate, row.yr) ?? a : a
    if (ord < a || ord > b) continue
    const w = inpWin(row)
    const ans = (row.oil || {})[iso]
    out.push({
      iid: String(inpId(row)),
      people: namedOf(row).map((e: any) => String(e.p)),
      ph: placeholderOf(row) ? String(placeholderOf(row).p) : null,
      type: String(row.type || ''),
      asks: true,
      acc: String(row.acc || ''),
      stand: landedStanding(row),
      win: w && w[1] > w[0] ? [w[0], w[1]] : null,
      ans: typeof ans === 'number' ? ans : null,
    })
  }
  /* deterministic order, so an unchanged day serialises byte-identically and a
     reordered INPUTS array is not read as a change (§9.2). */
  out.sort((x, y) => (x.iid < y.iid ? -1 : x.iid > y.iid ? 1 : 0))
  return out
}

/** THE ONE BODY (§9.3). The day's OIL evidence as it stands right now: the
 *  stored decisions, the projected inputs and the resolved sentinel membership.
 *  The preview, the amendment comparison, the signature binding and publication
 *  all call THIS, so they cannot disagree about what is being signed.
 *
 *  `day` defaults to the loaded week's day, which is what every caller in the
 *  app wants; passing one explicitly is for tests and for a stashed week. */
/** Drop every per-person override that names a man who no longer holds the
 *  request it is about — or who holds it again, but was decided about under an
 *  earlier holding. Mutates the COPY oilEvidence has already made — never
 *  `DAYS`. Row items (`r:`) are not assignments and are never touched.
 *  `as` — one request read as this image has it, not as it stands now (inputEarns, of an input before a change). */
function pruneHandedOverDecisions(dec: OilDecisions, day: any, as?: any): void {
  const ppl = dec && dec.people
  if (!ppl) return
  const drop = (k: string) => { delete ppl[k]; if (dec.pa) delete dec.pa[k]; if (dec.kept) delete dec.kept[k] }
  for (const k of Object.keys(ppl)) {
    const cut = k.indexOf('|')
    if (cut < 0) continue
    const person = k.slice(0, cut), item = k.slice(cut + 1)
    if (!item.startsWith('i:')) continue                     // only a REQUEST can change hands
    const iid = item.slice(2)
    const inp = as && String(inpId(as)) === iid ? as : (INPUTS as any[]).find(r => r && String(inpId(r)) === iid)
    if (!inp) continue                                       // orphan: already inert, leave it be
    /* A DECISION ABOUT A MAN THE REQUEST HAS LEFT SINCE IT WAS MADE IS VOID ([DB-READINESS] group A, phase 6 (a);
       data-model.md §9 rule 9). Handing the request away and BACK (A → B → A) makes him its holder again, and a refusal
       made under his FIRST holding would match and take his day a second time. Until phase 6 a write-side pass cleared
       the old holder's refusal on every loaded day and every saved week at each hand-over (ui/oilmode.ts
       clearOilPersonDecisions, gone) — a pass that rewrote days nobody holds, which the database's day lock refuses
       (D450). Now the hand-over writes the request alone: `leftAt[pid]` = the holding at which it left him, and a decision
       about him made under an earlier holding (`pa`) reads as nothing. An extra (D18) handed the request keeps his
       refusal — it never left him (Fable's red team, F2). An Undo of the hand-over puts `leftAt` back with the person. */
    const left = inp.leftAt && inp.leftAt[person]
    if (left != null && Number((dec.pa && dec.pa[k]) || 0) < Number(left)) { drop(k); continue }
    /* A PERSON IN THE INPUT'S OWN LIST (step 2 (a) of the one-rule build — the plan §4.1, §4.7): his entry carries `h`,
       the input's holding when he was put in, so a decision made about him under an EARLIER holding — he left and was
       put back — reads as nothing; one made since stands. (`leftAt`, above, says the same for a record in the old shape.) */
    const pa = Number((dec.pa && dec.pa[k]) || 0)
    const ent = entryOf(inp, person)
    if (ent) { if (pa < Number(ent.h || 0)) drop(k); continue }
    /* …AND A MAN BEHIND ITS PLACEHOLDER — one of the crowd, who has no entry of his own. Who a placeholder stands for
       is worked out from who is free, so it changes as people file leave, and a decision is never thrown away because
       the man it names happens to be busy today (it would credit him in silence the moment he was free again). It is
       read against the PLACEHOLDER's own holding: ALL AVAIL taken off the input and dropped back is a new holding,
       and a switch made under the old one does not silently come back (Fable's read of the plan, F11). */
    const ph = placeholderOf(inp)
    if (ph) { if (pa < Number(ph.h || 0)) drop(k); continue }
    drop(k); continue
  }
  if (!Object.keys(ppl).length) delete (dec as any).people
  if (dec.pa && !Object.keys(dec.pa).length) delete dec.pa
  if (dec.kept && !Object.keys(dec.kept).length) delete dec.kept
}

export function oilEvidence(di: any, day?: any): OilEvidence {
  /* one read of the inputs' per-person lines for the whole block (inputs.ts inputReadPass): the ALL AVAIL crowd is
     worked out once a placeholder on the day (leavewar/sync.ts availableFor), and nothing in here writes the inputs */
  return inputReadPass(() => oilEvidenceNow(di, day))
}
function oilEvidenceNow(di: any, day?: any): OilEvidence {
  di = +di
  const d = day || DAYS[di]
  const iso = HOOKS.oilDayISO(di)
  const earns = !!d && !!iso && HOOKS.oilEarningDay(di)
  /* THE DECISIONS ARE COPIED, NEVER ALIASED — found by hand in the running app,
     21 Sep 26. `daySnap` freezes this block onto the issued day, so handing back
     the LIVE `oild` object made the frozen evidence track every later edit: mark
     one more man on a published Saturday and the issued document silently agreed
     with you, the delta read as "no change", and the day could never be amended.
     The whole point of the block is that the issued answer stops moving. */
  const dec: OilDecisions = clone((d && d.oild) || {})
  /* A DECISION DIES WITH THE ASSIGNMENT (Codex M1, 22 Sep 26). A scheduler's
     override names a man AND an item; when a request changes hands, the old
     holder's key must stop deciding — on every day, in every week, including
     weeks nobody has open. Since [DB-READINESS] group A phase 6 (a) this is the
     ONLY place it happens: no write clears it (a hand-over writes no day — D450),
     and a decision made under an earlier holding of the request is dropped here
     too (the A → B → A case — pruneHandedOverDecisions).

     It is safe to do here, and only here: this runs on the
     LIVE day only — an issued day carries its own frozen block, written once at
     publication and never recomputed — and it works on the COPY above, so the
     stored day is untouched and the issued record cannot move.

     ONLY on a positive mismatch: the request still exists and names somebody
     else. An ORPHANED key, whose request is gone, is deliberately left alone —
     it is already inert (no input, no span, nothing to decide), and dropping it
     would move the day's evidence for no reason, which is exactly how the
     phantom amendment in job 3 was made.

     Runs BEFORE the non-earning bail: a day that earns nothing today may earn
     tomorrow (a holiday declared late), and the copy every reader is handed
     should be clean whichever it is. */
  pruneHandedOverDecisions(dec, d)
  /* A DAY WITH NO DATE CAN ANSWER NOTHING — who is free at a time needs the
     date to ask about. It is the only way out of here that records nothing. */
  if (!iso) return { iso: '', earns: false, d: dec, inputs: [], sent: {}, mem: 1 }
  const sent: Record<string, string[]> = {}
  /* the walk that finds the day's work is the SAME walk the credit uses, so the
     frozen membership can never be resolved for an item the credit does not
     measure (or missed for one it does). It hands each sentinel its item key. */
  dayOilWork(d, {
    expandAll: (win, item) => {
      const people = HOOKS.oilSentinel(iso as string, win, d)
      if (item) sent[item] = people
      return people
    },
  })
  /* A ROW WITH A START AND NO END COUNTS ITS CROWD TOO ([ALLAVAIL-OPEN-ROW], D360, 28 Sep 26), over the window the
     rest of the schedule assumes for it (oil.ts `openEndRows`). The walk above never reaches it — its credit is refused,
     and stays refused: this writes the MEMBERSHIP only, which the credit reads solely for rows the walk measures. So the
     count shows, the window lists the men, the crowd is frozen at publication like any other (D44), and nobody is
     credited a thing from a guessed hour (D31). */
  for (const r of openEndRows(d)) {
    if (!r.puck || Object.prototype.hasOwnProperty.call(sent, r.item)) continue
    sent[r.item] = HOOKS.oilSentinel(iso as string, [r.st, r.st + r.len], d)
  }
  const ins = projectOilInputs(iso as string)
  /* AND THE REQUEST HALF'S OWN MEMBERSHIP ([OIL-SEATS-CAN-EARN] step 6). An
     accepted request's row is the one row the walk above skips whole — its credit
     comes down a separate route — so a placeholder standing on it would be
     resolved nowhere and written down nowhere, and an issued day could not hold
     its people still.

     THE REQUEST'S OWN WINDOW, NOT THE ROW'S (Fable M6, the same trap as D18's
     extras): an all-day request lands a row with no times at all, so reading the
     row would gather nobody on exactly the request that covers most of the day.

     Only a row that actually stands a placeholder is asked. A request with no
     puck on it writes no entry, so an ordinary day's block is byte-identical to
     before and nothing reads as changed. */
  /* …SINCE THE ONE-RULE BUILD THE PLACEHOLDER IS ONE OF THE INPUT'S OWN PEOPLE (`ph` on the claim — D753, D755), so it
     is the CLAIM that is asked, not its row; nobody NAMED in the input is in its crowd (he earns as himself). */
  for (const inp of ins) {
    if (!inp.win || !claimPh(inp) || !oilInputEligible(d, inp)) continue
    const named = claimPeople(inp)
    sent[inputItemKey(inp.iid)] = (HOOKS.oilSentinel(iso as string, inp.win, d) || []).filter((p: any) => !named.includes(String(p)))
  }
  /* AND AN INPUT THAT NEVER ASKS THE OIL QUESTION — "PERSONAL" (owner D778, 12 Oct 26: "Personal is not work" / "So all
     avail all can go on personal"; [OIL-PERSONAL-PLACEHOLDER], phase 7, back in the one record's shape). The loop above
     runs over the claims, and only a kind that ASKS projects one (projectOilInputs → oilAsks) — so the puck of a
     Personal input was written down nowhere: no count, no window, nothing frozen at publication, on any day (D27, D37:
     the count shows wherever the puck stands; D44: frozen on every day). *(Between step 2 (d) of the one-rule build
     and D778 no such input could exist — a placeholder was offered only for the six kinds that all ask — and this
     pass was gone.)*

     MEMBERSHIP ONLY. Nothing here reaches the credit: `inputs` (what an input's people and crowd are paid from) is not
     touched, so the men behind the puck earn nothing — exactly as a man NAMED in a Personal input earns nothing.
     Pinned by oilpersonalcrowd.test.ts.

     The same conditions as the loop above, read off the input itself: it holds a placeholder, covers this day, is not
     taken off, cancelled or information only (its own marks — D760), and its own window measures something. Nobody
     NAMED in it is in its crowd. `r.iid`, never `inpId`: a read must not mint an id. */
  { const ord = +String(iso).replace(/-/g, '')
    for (const r of inputsOnDay(UNIT, iso) as any[]) {
      if (!r || !r.iid || oilAsks(r.type) || !placeholderOf(r) || String(r.acc || '') === 'r' || r.cx || r.info) continue
      const item = inputItemKey(String(r.iid))
      if (Object.prototype.hasOwnProperty.call(sent, item)) continue
      const a = dateOrd(r.date, r.yr)
      if (a == null) continue
      const b = r.endDate ? dateOrd(r.endDate, r.yr) ?? a : a
      if (ord < a || ord > b) continue
      const w = inpWin(r)
      if (!w || !(w[1] > w[0])) continue
      const named = namedOf(r).map((e: any) => String(e.p))
      sent[item] = (HOOKS.oilSentinel(iso as string, [w[0], w[1]], d) || []).filter((p: any) => !named.includes(String(p)))
    } }
  /* A DAY THAT EARNS NOBODY ANYTHING STILL KNOWS WHO IS BEHIND ITS PUCKS
     ([OIL-SEATS-CAN-EARN] step 9; D27, D44). The count is a SCHEDULING fact —
     dropped anywhere, a placeholder works out who would attend — and until now
     it existed only as a by-product of working out the credit, so five days a
     week the puck stood for nobody and the chip said nothing.
     The credit half stays exactly where it was: `inputs` is left empty and
     `earns` false, so every reader of what a day CREDITS is byte-identical to
     before. Only the membership is now kept. */
  if (!earns) return { iso, earns: false, d: dec, inputs: [], sent, mem: 1 }
  /* …and the Logic values the day's OIL is worked out from, as they stand now — frozen with the rest of the block when
     the day is published ([OIL-WORK-START], D592 (4)). The live candidate always carries today's. */
  return { iso: iso as string, earns: true, d: dec, inputs: ins, sent, mem: 1, rv: oilRuleValsNow() }
}

/* ---- the Logic values a block kept ([OIL-WORK-START], D592 (4)) ------------ */

/** The values a block's OIL is worked out from: its own kept three — or null, which every reader takes as "today's".
 *  A block is stored, and storage is untrusted (rules.ts rulesLoad says why): three real numbers or nothing, so a
 *  hand-edited or half-written record can never push text into the arithmetic. */
export function oilKeptVals(ev: OilEvidence | null | undefined): OilRuleVals | null {
  const r: any = ev && ev.rv
  const n = (v: any) => typeof v === 'number' && isFinite(v) && v >= 0
  if (!(r && n(r.reportLead) && n(r.debrief) && n(r.oilFullMin))) return null
  /* the assumed flight length (D2046, D2044) — kept since it existed; a block kept before has none, read as today's (D56) */
  return n(r.fltLen) ? { reportLead: r.reportLead, debrief: r.debrief, oilFullMin: r.oilFullMin, fltLen: r.fltLen }
    : { reportLead: r.reportLead, debrief: r.debrief, oilFullMin: r.oilFullMin }
}
/** whether a block's kept values are today's — the cheap first test before any record is worked out; a kept set
 *  without the flight length reads today's for it (oil.ts dayOilWork) */
export function oilValsSame(kept: OilRuleVals, now: OilRuleVals): boolean {
  return kept.reportLead === now.reportLead && kept.debrief === now.debrief && kept.oilFullMin === now.oilFullMin
    && (kept.fltLen == null || kept.fltLen === now.fltLen)
}

/** WHAT ONE MAN'S DAY IS WORTH under a block — nothing, a half (0.5) or a full day (1): the envelope of his earning
 *  work against the block's OWN full-day line. The ONE body the credit (leavewar/sync.ts), the board's figures
 *  (ui/oilmode.ts) and the publish reminder below read, so a published day's screen and its credit cannot answer with
 *  two different thresholds. */
export function oilAmount(ev: OilEvidence | null | undefined, spans: OilWork[]): number {
  const kept = oilKeptVals(ev)
  return uniformOil(envMin(spans.map(w => [w.s, w.e] as [number, number])), kept ? kept.oilFullMin : null)
}

/** A man's work on the day as an OIL record keeps it: clipped to the date and merged where the pieces touch — the
 *  stored shape of a credit's worked times (leavewar/sync.ts writes exactly this beside the FO / HO). Here, and not in
 *  the sync wire where it began, so the record that is WRITTEN and the comparison that says a published record would
 *  change are one body. */
export function oilWorkSpans(spans: OilWork[]): Array<[number, number]> {
  const clipped = spans.map(w => [Math.max(0, w.s), Math.min(1439, w.e)] as [number, number]).filter(([a, b]) => a <= b)
  clipped.sort((a, b) => a[0] - b[0])
  const out: Array<[number, number]> = []
  for (const [a, b] of clipped) {
    const last = out[out.length - 1]
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out
}

/** One man's OIL record for a day: what he is credited (0.5 | 1) and the worked times written beside it. */
export interface OilRec { amt: number; spans: Array<[number, number]> }
/** person → his record, for every man this day credits under this block */
function oilRecordsOf(day: any, ev: OilEvidence): Record<string, OilRec> {
  const out: Record<string, OilRec> = {}
  const work = oilEarnedWork(day, ev)
  for (const p of Object.keys(work)) { const v = oilAmount(ev, work[p]); if (v) out[p] = { amt: v, spans: oilWorkSpans(work[p]) } }
  return out
}
const recKey = (r: OilRec | null) => r ? `${r.amt}:${r.spans.map(x => x.join('-')).join('+')}` : ''

/** WOULD TODAY'S LOGIC VALUES WRITE THIS DAY'S OIL DIFFERENTLY? Each man whose OIL record for the day would change if it
 *  were published again with nothing else touched: the record under the values the block kept (`was`) and under today's
 *  (`now`) — null for no credit at all. Empty when nothing would move.
 *
 *  THIS IS HOW A LOGIC CHANGE IS TOLD (owner, D592 (4): "a typed time or a Logic value changed afterwards reads as a
 *  pending change"; D45 — nothing on a published schedule changes unacknowledged): publish.ts oilDelta turns a non-empty
 *  answer into ONE pending change on the day, which takes the sign-offs down (D103) and clears the moment the value is
 *  put back (D98). The same body answers for a day the four have signed and not yet published (publish.ts oilRvBoundOk).
 *
 *  THE RECORD, NOT ONLY THE AMOUNT (both plan challenges, 6 Oct 26 — Astra's finding 2, Sol's finding 2; the builder's
 *  first cut compared amounts alone). A credit is written with its worked times, and those times are read downstream:
 *  the Leave War's clash check sets them against a leave or a bid on the same day, and the day's sheet prints them. A
 *  debrief raised from two hours to four leaves a full day a full day and moves "worked until 11:00" to 13:00 — a
 *  change to the published record, which D592 says reads pending and D45 says must be acknowledged. Comparing amounts
 *  alone froze the record correctly and then left no door to put the new value through.
 *  AND NOT THE BARE VALUES EITHER: a Logic change that would write this day's records exactly as they stand raises
 *  nothing here — an amendment that changes nothing a reader could see is the shape this file has refused since
 *  oilEvidenceKey ("the key records what the day credits"), and D186's printed brief lead is compared the same way,
 *  only where the day prints one (publish.ts faceRuleValsCompared).
 *
 *  Both sides are the SAME day and the SAME block — its own content, decisions, claims and crowd; only the three values
 *  differ, so nothing else that moved since can read as this. A block with no kept values (an earlier build's) has
 *  nothing to compare and answers empty. */
export function oilRuleShift(day: any, ev: OilEvidence | null | undefined): Array<{ person: string; was: OilRec | null; now: OilRec | null }> {
  const kept = oilKeptVals(ev)
  if (!day || !ev || !ev.earns || !kept) return []
  const now = oilRuleValsNow()
  if (oilValsSame(kept, now)) return []
  const a = oilRecordsOf(day, ev), b = oilRecordsOf(day, { ...ev, rv: now })
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()
    .filter(p => recKey(a[p] || null) !== recKey(b[p] || null)).map(p => ({ person: p, was: a[p] || null, now: b[p] || null }))
}
/** one side of that answer as a stable string — what the pending entry and the sign-offs' binding carry */
export const oilShiftKey = (rows: Array<{ person: string; was: OilRec | null; now: OilRec | null }>, side: 'was' | 'now') =>
  rows.map(r => `${r.person}:${recKey(r[side])}`).join(',')

/* ---- the read-only render pass ([OIL-SEATS-CAN-EARN] §5 step 1) -----------
   Consolidating the mode's item guard onto the evidence turns an O(1) property
   read into a whole evidence build — the day's work walk plus the input
   projection — and from step 9 it is asked per row and per puck on every day,
   every repaint, not just on a weekend inside the mode (Fable R2-7, S4;
   docs/performance.md Part 1).

   SO IT IS MEMOISED — BUT NEVER ON (day identity, store version), WHICH IS
   UNSAFE (OSE-T-01, found by the targeted check on the fold). The day is
   mutated IN PLACE and the version only advances at notify, while the
   post-mutation epilogue runs VALIDATION first — and validation asks whether
   the day would earn. A cache filled by the previous paint would hand
   validation the PRE-change evidence, so switching off the last earning item
   could leave an obsolete OIL warning standing on the day. The same window
   covers signing and publication, which read the authoritative answer in the
   same breath as a mutation.

   So: the authoritative calculation stays UNCACHED, and the cache exists only
   inside an explicitly opened read-only pass — the two HTML builders, which
   write nothing. Outside a pass every call recomputes, which is the behaviour
   this step inherits and must not change.

   Keyed on the day OBJECT as well as the index, because `withDaySnap` swaps a
   snapshot into `DAYS[di]` for the same index: a pass that spans the swap must
   MISS rather than serve the live day's answer inside the issued document. */
let OIL_PASS: Map<number, { d: any; ev: OilEvidence }> | null = null
/* the same pass holds the day's WORK WALK, for the same reason and with the
   same safety. From step 3 the walk is asked by `spanDefault` — once per PUCK,
   and again by `itemState` once per row — where before it ran once per credit
   pass. Keyed on the EVIDENCE object, which is itself per-day and stable only
   inside a pass, and the day object is verified as well so a snapshot swapped in
   under the same index can never be served the live day's work. */
let OIL_WORK: Map<OilEvidence, { d: any; work: Record<string, OilWork[]> }> | null = null

/** Run `fn` as a read-only pass, memoising each day's evidence for its duration.
 *  NOTHING INSIDE MAY WRITE `DAYS`, `INPUTS` or `PEOPLE`. A nested pass reuses
 *  the outer one and only the outermost clears, so the cache can never outlive
 *  the paint that opened it. */
export function oilReadPass<T>(fn: () => T): T {
  const outer = OIL_PASS
  if (!outer) { OIL_PASS = new Map(); OIL_WORK = new Map() }
  try { return fn() } finally { if (!outer) { OIL_PASS = null; OIL_WORK = null } }
}

/** THE DAY'S WORK, resolved against the evidence's own membership — the ONE
 *  walk the credit, the seat default and the switch's state all read, so none of
 *  them can disagree with the others about what the day contains. On an issued
 *  day `ev.sent` is the frozen membership, so an ALL AVAIL event's people cannot
 *  change under the reader (§7.3). Uncached outside a read pass, exactly like
 *  the evidence itself (OSE-T-01). */
export function oilDayWork(day: any, ev: OilEvidence): Record<string, OilWork[]> {
  if (OIL_WORK) {
    const hit = OIL_WORK.get(ev)
    if (hit && hit.d === day) return hit.work
  }
  /* …under the Logic values the block kept ([OIL-WORK-START], D592 (4)): an issued day's work is measured with the
     report lead and the debrief it went out with; a block with none (the working copy's always has today's) reads today's */
  const work = dayOilWork(day, { expandAll: (_win, item) => (item && ev.sent[item]) || [], rv: oilKeptVals(ev) })
  if (OIL_WORK) OIL_WORK.set(ev, { d: day, work })
  return work
}

/** The evidence a DAY OBJECT carries: the frozen block on an issued snapshot,
 *  else the live candidate. This is what every reader should ask — inside a
 *  version preview (ui/html.ts withDaySnap) DAYS[di] IS the snapshot, so the
 *  same call returns the issued answer without the caller knowing. */
export function oilEvidenceOf(di: any, day?: any): OilEvidence {
  const d = day || DAYS[+di]
  if (d && d.oilev) return d.oilev as OilEvidence      // already frozen: nothing to compute
  if (OIL_PASS && d) {
    const hit = OIL_PASS.get(+di)
    if (hit && hit.d === d) return hit.ev
    const ev = oilEvidence(di, d)
    OIL_PASS.set(+di, { d, ev })
    return ev
  }
  return oilEvidence(di, d)
}

/* ---- serialisation (§9.2) ------------------------------------------------
   ONE ALWAYS-PRESENT AGGREGATE VALUE PER DAY, not one key per fact. The
   canonical diff ignores a key that newly APPEARS unless `rowKeyOf` recognises
   its owning row, and ignores one that DISAPPEARS — and `rowKeyOf` knows only
   the crew-slot families. So "one key per fact" would change the digest and
   still emit no amendment item. The whole block serialises to a single
   deterministic string under one synthetic per-day address instead: always
   present, always compared, byte-identical when nothing changed.

   THE COST, stated: the amendment item reads "the OIL decisions on this day
   changed" rather than naming each man. One line instead of twelve, and the
   history still holds the before and after through the edit log. A per-man item
   would need canonicalDiff taught the identity lifecycle — a bigger job, and
   not in this build. */
const sortedPairs = (o: any) => Object.keys(o || {}).sort().map(k => `${k}=${(o as any)[k]}`).join(',')

export function oilDecisionsKey(dec: OilDecisions | undefined): string {
  const d = dec || {}
  /* EMPTINESS, NOT PRESENCE (Fable, 21 Sep 26). This used to test whether the
     sub-maps EXIST, so `{ people: {} }` — a record with nothing in it — keyed as
     '||' where a day nobody had touched keyed as ''. A published day left in
     that state would read as changed for ever and offer an amendment with an
     empty OIL item. `tidy()` deletes empty maps on every UI write, so no path
     reaches it today; a parked plan, an undo snapshot or any future writer that
     skips tidy would. Cheaper to make the key itself safe than to rely on every
     writer remembering. */
  const items = sortedPairs(d.items), people = sortedPairs(d.people)
  if (!d.blanket && !items && !people) return ''
  return [d.blanket ? 'B' : '', items, people].join('|')
}

/** A FROZEN BLOCK WRITTEN BEFORE `stand` EXISTED HAS NONE, and the key must not
 *  read that absence as a change (Fable F3, 22 Sep 26 — and it was a real
 *  defect: every already-published weekend carrying a claim would have reported
 *  "1 pending" and gone unsigned the moment the owner opened the app, which is
 *  exactly the manufactured-amendment shape §9 of the hand-pass sheet is about).
 *
 *  CORRECTED, Codex rank 4, 22 Sep 26. The first repair guessed the missing
 *  value from `acc` — `'g'` meant `active`, anything else `unlanded`. That guess
 *  is the same false premise `3df527d` had to undo in the credit reader: a day
 *  published while its row was CANCELLED keyed `active` here and `cx` live, so
 *  a day the credit agrees is unchanged still offered an amendment nobody asked
 *  for. Two readers of one stored fact, and only one of them was repaired.
 *
 *  So the key reads it the way the credit does — `effectiveStand`, which runs the
 *  OLD rule against the day being read, which for an issued block is the frozen
 *  schedule itself. One body, one answer.
 *
 *  `day` is optional only because the key is exported; both production callers
 *  pass it (`oilDelta` passes the frozen day, `currentBind` the live one). With
 *  no day and a legacy input there is nothing to reconstruct from, so the old
 *  guess remains as the last resort rather than a silent wrong answer. */
function standIn(day: any, i: OilInputEv): OilInputEv['stand'] {
  if (i.stand) return i.stand
  if (day) return effectiveStand(day, i)
  return String(i.acc || '') === 'g' ? 'active' : 'unlanded'
}

/** DOES THIS STANDING LET THE CLAIM EARN? The one body — the credit asks it and
 *  so does the key, so they cannot disagree about a day. */
function standEarns(st: OilInputEv['stand']): boolean {
  return st !== 'cx' && st !== 'info' && st !== 'gone' && st !== 'elsewhere'
}

/** THE MEMBERSHIP TAIL of a key, serialised the one way ([OIL-SEATS-CAN-EARN]
 *  step 9b). Kept beside the two keys that use it so they cannot spell it
 *  differently. */
const memKey = (ev: OilEvidence) => Object.keys(ev.sent || {}).sort().map(k => `${k}=${[...ev.sent[k]].sort().join('+')}`).join(',')

/** EVERYTHING IN A KEY EXCEPT ITS MEMBERSHIP TAIL. Membership is always the
 *  LAST field, so this is one cut — and deriving the signature projection from
 *  the comparison key rather than writing it out again is what stops the two
 *  drifting apart. Exported because `oilBoundOk` has to apply it to a string
 *  STORED by an earlier build, which is the only other place it is legitimate. */
export const oilKeyNoMem = (k: string) => { const i = String(k || '').lastIndexOf('|'); return i < 0 ? '' : String(k).slice(0, i) }

/** THE PUBLICATION COMPARISON'S KEY — what "this day has changed" is measured
 *  on. `mem` is false only where the two sides cannot honestly be compared on
 *  membership at all: an issued block written before it was recorded (see
 *  `oilDelta`). */
export function oilEvidenceKey(ev: OilEvidence | null | undefined, day?: any, mem = true): string {
  /* THE KEY RECORDS WHAT THE DAY CREDITS, NOT AN INTERNAL WORD (22 Sep 26). It used
     to serialise the standing itself, so a claim whose row simply moved to a
     week nobody has loaded — `active` to `unlanded`, both of which credit exactly
     the same — moved the key and offered an amendment with no OIL behind it.
     That is the manufactured-amendment shape this branch has now met three
     times. Two values, and they are the two the credit makes: earns, or does
     not. Every standing change that moves OIL still moves the key. */
  if (!ev) return ''
  const sent = mem ? memKey(ev) : ''
  /* A DAY THAT EARNS NOBODY ANYTHING STILL HAS A CROWD TO COMPARE
     ([OIL-SEATS-CAN-EARN] step 9b, D44). It used to key to '' and stop, so a
     change in who was behind a puck on a Tuesday was invisible to the
     publication comparison — and D44 says the issued day keeps the people it
     went out with on EVERY day, earning or not, with the difference raising the
     ordinary pending mark. Membership is the whole of what such a day has, so
     it is the whole of its key, and a day with no puck on it still keys to ''
     and reads exactly as before. */
  /* …AND IT SAYS THAT IT CANNOT EARN (the look-back's R1-1, 28 Dec 26 — D2, D43, D142). `no` stands where the decisions
     would. Without it a day whose whole work is a placeholder keyed the same as an EARNING day with nothing decided and
     no input on it, so a holiday declared or taken away on that published day read 0 pending: the crew never got the
     OIL, or kept it, with no amendment to publish. The crowd stays the LAST field, which oilKeyNoMem cuts. Pinned by
     oilholidaycrowd.test.ts. */
  if (!ev.earns) return sent ? `${ev.iso}|no||${sent}` : ''
  const ins = keyedInputs(ev).map(i => insSeg(day, i)).join(',')
  return `${ev.iso}|${oilDecisionsKey(keyedDecisions(ev))}|${ins}|${sent}`
}
/** THE REQUESTS THE COMPARISON IS MEASURED ON — every one but a DORMANT one (owner, D174 / D176, 25 Sep 26: a request
 *  that was not there when the day was published, filed since and taken off — or taken off at publication and since
 *  deleted — "is no pending change — the day reads 0"). That held on a working day, where the request axis alone
 *  speaks; on a day that EARNS this key spoke too, and it carried every request covering the date, a dormant one
 *  included — which credits nobody (oilInputEligible) — so its mere presence, or its going, read "What this day earns
 *  changed" and took the four sign-offs down (walker C of the ALL AVAIL check, 9 Oct 26; older than that job — the
 *  same key is on main). A request that STANDS and is then taken off still moves the key: it is in the issued side and
 *  in neither side's dormant set (D114). One body for the key and for oilMovedInputsOnly. Pinned by
 *  oildormantkey.test.ts. */
const keyedInputs = (ev: OilEvidence): OilInputEv[] => ev.inputs.filter(i => i.acc !== 'r')
/** …AND THE DECISIONS THE COMPARISON IS MEASURED ON — every one but a decision about a REQUEST that is not among those
 *  (Astra's read of the code, 9 Oct 26: the repair above was incomplete). A scheduler's switch about one man on a
 *  request (`people['<man>|i:<request>']`), or about the request itself (`items['i:<request>']`), decides nothing once
 *  the request is off the programme or gone — and it was read two ways: dropped on read while the request stood without
 *  its row (pruneHandedOverDecisions), kept once the request was deleted (an orphan). So deleting a taken-off request
 *  that had ever had a man switched read "1 pending" and broke the sign-offs with nobody's OIL moved. In the COMPARISON
 *  such a decision is in neither side. The stored decisions are not touched: an Undo, or putting the request back on
 *  the programme, finds them as they were. A decision about an ordinary row (`r:`) is never filtered. */
function keyedDecisions(ev: OilEvidence): OilDecisions {
  const d = ev.d || {}
  if (!d.items && !d.people) return d
  const live = new Set(keyedInputs(ev).map(i => inputItemKey(i.iid)))
  const gone = (item: string) => item.startsWith('i:') && !live.has(item)
  const pick = (m: any, itemOf: (k: string) => string) => {
    if (!m) return m
    const out: any = {}
    for (const k of Object.keys(m)) if (!gone(itemOf(k))) out[k] = m[k]
    return out
  }
  return { ...d, items: pick(d.items, k => k), people: pick(d.people, k => k.slice(k.indexOf('|') + 1)) }
}
/** one input's part of the key — ONE spelling, shared with oilMovedInputsOnly below. The answer is Yes (1) or No (0), never
 *  the amount stored beside it: the credit is worked from the hours and the Logic values, which have parts of their own, so a
 *  Yes given again at another amount is no change to the day (the same rule as publish.ts oilAnsBoundOk, 22 Dec 26). */
const insSeg = (day: any, i: OilInputEv) => `${i.iid}:${claimWho(i)}:${i.type}:${i.acc}:${standEarns(standIn(day, i)) ? 'y' : 'n'}:${i.win ? i.win.join('-') : ''}:${i.ans == null ? '' : i.ans > 0 ? 1 : 0}`

/** THE DECISIONS THAT DIFFER between two days' evidence, of those the comparison is measured on (keyedDecisions): each under the name the history
 *  keeps it by (oilDecisionsOf), so "To go out" can say whose they are (D4780, [OIL-DECISION-NAME]) */
export function oilDecisionsMoved(now: OilEvidence | null | undefined, was: OilEvidence | null | undefined): string[] {
  const [a, b] = [was, now].map(ev => oilDecisionsOf(ev && ev.earns ? keyedDecisions(ev) : undefined))
  return [...new Set([...a!.keys(), ...b!.keys()])].filter(k => (a!.get(k) ?? '') !== (b!.get(k) ?? ''))
}
/** each decision by itself: the whole day's `day`, an item's `row|<item>`, one person's on an item `man|<person>|<item>` */
export const oilDecisionsOf = (d: OilDecisions | undefined): Map<string, string> => new Map([
  ...(d?.blanket ? [['day', '1'] as [string, string]] : []),
  ...Object.entries(d?.items ?? {}).map(([k, v]): [string, string] => ['row|' + k, String(v)]),
  ...Object.entries(d?.people ?? {}).map(([k, v]): [string, string] => ['man|' + k, String(v)]),
])

/** WHEN ONLY THE INPUTS MOVED THE OIL KEY ([LEAVE-LATE-PUBLISHED], D109 / D114's "one act, one change"). A request
 *  edited after publishing moves its own window in the block's input projection, so the OIL comparison reads a change
 *  beside the input comparison's — two items for one edit. This names the inputs whose part of the key moved WHEN
 *  NOTHING ELSE did (the decisions, the crowd, whether the day earns at all), so the pending count can fold the OIL
 *  line into those inputs' own lines; null when anything else moved, which stays its own OIL line. */
export function oilMovedInputsOnly(now: OilEvidence | null | undefined, nowDay: any, was: OilEvidence | null | undefined, wasDay: any, mem = true): { iids: string[], people: string[] } | null {
  if (!now || !was || !!now.earns !== !!was.earns) return null
  if (now.earns && oilDecisionsKey(keyedDecisions(now)) !== oilDecisionsKey(keyedDecisions(was))) return null
  const iids: string[] = []
  if (now.earns) {
    const a = new Map(keyedInputs(was).map(i => [String(i.iid), insSeg(wasDay, i)]))
    const b = new Map(keyedInputs(now).map(i => [String(i.iid), insSeg(nowDay, i)]))
    new Set([...a.keys(), ...b.keys()]).forEach(id => { if (a.get(id) !== b.get(id)) iids.push(id) })
  }
  /* …and WHO a placeholder stands for (D44's frozen crowd): a leave filed by a man in ALL AVAIL's crowd takes him out
     of it — the same act (Fable S11, Q7). The caller folds only when every man who left or joined is one whose input
     changed. */
  const people: string[] = []
  if (mem) {
    const ks = new Set([...Object.keys(was.sent || {}), ...Object.keys(now.sent || {})])
    ks.forEach(k => { const x = new Set(Array.from((was.sent || {})[k] || [])), y = new Set(Array.from((now.sent || {})[k] || []))
      x.forEach(p => { if (!y.has(p)) people.push(String(p)) }); y.forEach(p => { if (!x.has(p)) people.push(String(p)) }) })
  }
  return iids.length || people.length ? { iids, people } : null
}

/** THE SIGNATURE'S KEY — the SAME block, projected differently (D45, OSE-T-03).
 *
 *  A change in availability NEVER invalidates a signature. The owner made that a
 *  standing test in his own words: nothing on a published schedule may change
 *  without the scheduler acknowledging it — and a man filing leave is not the
 *  scheduler changing his mind about what he approved. The pending mark above is
 *  how that change IS acknowledged.
 *
 *  So the two projections are not a tidy-up: the key a signature binds to used to
 *  carry membership, which meant an availability-only change took down a
 *  signature the owner said it must not. Everything else about the block still
 *  invalidates — a changed OIL decision, a claim that stopped earning — because
 *  those ARE changes of mind about what was approved.
 *
 *  …EXCEPT AN INPUT'S OIL ANSWER (his D2800, D2801 — 26 Nov 26: "Later = 'not my
 *  call'. Each next sign-off asks again until someone answers. An OIL answer doesn't
 *  clear names already signed"; "Yes, any OIL answer"). A scheduler without the
 *  authority to decide OIL signs by Later, and management, signing a later box,
 *  answers — so the names already given must stand through the answer, wherever it
 *  is given (the list, the input's own "OIL?" sign, a bell line: all write the
 *  input's `oil`). The answer is read here as unanswered, so the key is the one an
 *  unanswered day has always had. Only the signature's key: the publication
 *  comparison (oilEvidenceKey) keeps the answer, so on a PUBLISHED day an answer is
 *  still a change waiting (D103's count, the publish button).
 *
 *  …BUT ONLY THE ANSWER TO A QUESTION THAT STOOD OPEN WHEN THEY SIGNED (his D2868,
 *  D2869 — 27 Nov 26, "as recommended"): an answer CHANGED after a name was given
 *  clears the names signed over it, and on a published day too the open question's
 *  answer leaves them. So the binding also keeps each input's answer as it stood at
 *  signing (oilAnsKept, the binding's `oa`): engine/publish.ts signBoundOk fails a kept
 *  answer that moved, and reads the pending comparison and the Logic check with the
 *  open-at-signing answers read as unanswered (oilAnsAtSign). Whether the day earns at
 *  all is the day's own fact (HOOKS.oilEarningDay), never an answer's. */
export function oilSignKey(ev: OilEvidence | null | undefined, day?: any): string {
  if (!ev || !ev.earns) return ''
  return oilKeyNoMem(oilEvidenceKey({ ...ev, inputs: ev.inputs.map(i => (i.ans == null ? i : { ...i, ans: null })) }, day))
}

/** EACH INPUT'S OIL ANSWER AS IT STANDS — kept in a signature's binding (`oa`), so a later read can tell an answer to a
 *  question that was open at signing (kept null: it leaves the names — D2800, D2868) from an answer the names were
 *  signed over and that has since changed (kept a number: it clears them — D2869). */
export function oilAnsKept(ev: OilEvidence | null | undefined): Record<string, number | null> {
  const out: Record<string, number | null> = {}
  /* only the inputs the key and the comparison read (keyedInputs): a request taken off the programme counts for nothing
     on the day, so a change of its answer must not clear the names (the fresh Fable code read, F2, 28 Nov 26) */
  for (const i of ev ? keyedInputs(ev) : []) out[i.iid] = i.ans == null ? null : i.ans
  return out
}
/** THE EVIDENCE AS A SIGNATURE SAW IT, ANSWERS ONLY: each input whose question stood open when the binding was made
 *  (`oa[iid]` null) reads unanswered again; every other input as it is now. An answer the binding kept that has since
 *  moved is failed on its own (publish.ts oilAnsBoundOk), so it needs no restoring here. Returns the same object when
 *  nothing is to be read back, so a caller can skip the work. */
export function oilAnsAtSign(ev: OilEvidence, oa: Record<string, number | null> | null | undefined): OilEvidence {
  if (!oa || !ev || !ev.inputs.some(i => i.ans != null && Object.prototype.hasOwnProperty.call(oa, i.iid) && oa[i.iid] == null)) return ev
  return { ...ev, inputs: ev.inputs.map(i => (i.ans != null && Object.prototype.hasOwnProperty.call(oa, i.iid) && oa[i.iid] == null ? { ...i, ans: null } : i)) }
}

/** DOES THIS ISSUED DAY PREDATE THE RECORD OF WHO IS BEHIND ITS PUCKS, AND WOULD
 *  REPUBLISHING IT CREDIT SOMEBODY IT DID NOT CREDIT (owner, 22 Sep 26 — "ok fix this
 *  first")?
 *
 *  A block frozen by an earlier build carries no `mem` flag, and its blanks mean
 *  "we did not write this down", not "nobody was there" — `oilSentOf` says
 *  exactly that on the chip. The publication comparison reads an older EARNING
 *  block on membership anyway, so the same blank makes the day read "1 pending"
 *  with no cell marked and nothing in History. Something changed · I cannot show
 *  you what · and the one place you would look was never written down.
 *
 *  This does not change either reader. It lets the DAY say what it does know:
 *  the issued page was written before these seats were counted, and republishing
 *  will credit the men behind them. True whichever way the bigger question is
 *  answered, which is why it is built before that question is.
 *
 *  Narrow on purpose. Only an issued block that EARNS, carries no `mem`, and has
 *  a live crowd standing on an item it has no entry for at all — a day whose
 *  every puck the old build did record stays silent, as it should. */
export function oilOldBlockCrowd(issued: OilEvidence | null | undefined, live: OilEvidence | null | undefined): boolean {
  if (!issued || !live || !issued.earns || issued.mem) return false
  const had = issued.sent || {}
  return Object.keys(live.sent || {}).some(k =>
    (live.sent[k] || []).length > 0 && !Object.prototype.hasOwnProperty.call(had, k))
}

/** THE SAME KEY AS THE BUILD BEFORE `stand` WROTE IT — six parts per claim, not
 *  seven. Kept for exactly one purpose: a signature binding frozen by that build
 *  stores this string, and the only way to ask "is the day still what he signed"
 *  is to write today's content the way he saw it written. Never used to compare
 *  two live keys, and never written anywhere new. */
export function oilKeyBeforeStand(ev: OilEvidence | null | undefined): string {
  if (!ev || !ev.earns) return ''
  const ins = ev.inputs.map(i => `${i.iid}:${claimWho(i)}:${i.type}:${i.acc}:${i.win ? i.win.join('-') : ''}:${i.ans == null ? '' : i.ans}`).join(',')
  const sent = Object.keys(ev.sent).sort().map(k => `${k}=${[...ev.sent[k]].sort().join('+')}`).join(',')
  return `${ev.iso}|${oilDecisionsKey(ev.d)}|${ins}|${sent}`
}

/** DID JOB 2 CHANGE WHAT THIS DAY CREDITS? The old rule looked for the request's
 *  row on the day being credited; the new one reads the ONE anchor row's standing,
 *  wherever it sits, and lets it govern every day the request covers. For most
 *  days the two agree. Where they do not — a Saturday covered by a request
 *  anchored on the Friday, which credited nothing before and credits a full day now —
 *  the day's credit moved when the build changed, and no signature given before
 *  the change can honestly still cover it.
 *
 *  This is the guard Codex asked for in rank 4: an old binding is never accepted
 *  merely because it matches an old serialiser. */
export function oilUpgradeMovedMoney(day: any, ev: OilEvidence | null | undefined): boolean {
  if (!ev || !ev.earns) return false
  for (const inp of ev.inputs) {
    const before = !(!inp.asks || inp.acc === 'r' || !inp.win) &&
      (inp.acc !== 'g' || effectiveStand(day, { ...inp, stand: undefined } as any) === 'active')
    if (before !== oilInputEligible(day, inp)) return true
  }
  return false
}

/* ---- what the block says a day EARNS ------------------------------------- */

/** CAN THIS CLAIM EARN AT ALL, before any decision is asked? Structural
 *  ineligibility, which nothing overrides — an `allow` is permission to count
 *  real work, never permission to invent it (§9.1).
 *
 *  A claim the member never asked about, a DORMANT one (the scheduler removed
 *  it) or one with no readable window earns nothing, and never did. The part
 *  that was missing: a claim which LANDED on the programme is answered by the
 *  row it landed on, and the schedule half deliberately skips every `src` row so
 *  the claim owns it — so nobody was reading that row's own state. Cancel the
 *  row, or turn it ⓘ info-only, and the claim went on paying for work the
 *  schedule itself says did not happen (Astra + Fable, 21 Sep 26; fixed under
 *  R-2). §3.3 has always said anything cancelled earns nothing, and ⓘ is the
 *  same judgement the green bar makes about a row that gave a man nothing (O-1).
 *  A row that has been deleted outright takes its claim with it for the same
 *  reason. */
export function oilInputEligible(day: any, inp: OilInputEv): boolean {
  if (!inp.asks || inp.acc === 'r' || !inp.win) return false
  /* the ONE row's state, frozen onto the claim at projection — NOT a lookup on
     the day being credited, which is what made a multi-day request credit nothing on
     every day but the one its row happened to sit on (job 2).
     THE `acc !== 'g'` SHORT-CIRCUIT THAT USED TO SIT HERE IS GONE
     ([OIL-XWEEK-ELSEWHERE]): it answered "pays" before the standing was read,
     and since every `'g'` is cleared on a week swap it caught every request
     anchored in another week — including one whose row had been cancelled. The
     standing now decides alone, and it says `unlanded` for everything that
     genuinely never landed, which credits exactly as before. */
  return standEarns(effectiveStand(day, inp))
}

/** A BLOCK FROZEN BEFORE `stand` EXISTED CARRIES NONE, AND THE CREDIT MUST NOT
 *  READ THAT ABSENCE AS "FINE" (Codex rank 1, 22 Sep 26 — and it refuted the
 *  reasoning in 195943e, which repaired only the key).
 *
 *  Left alone, the test above read `undefined !== 'cx'` and answered YES: an
 *  already-ISSUED day whose row had been cancelled started CREDITING, with no
 *  amendment and the frozen schedule still saying the work did not happen.
 *  OIL out of nowhere on a published record — worse than the phantom
 *  amendment it replaced.
 *
 *  The premise that made it — that `acc:'g'` meant "landed and paying" — was
 *  simply wrong: the pre-job-2 reader rejected cancelled, info-only and missing
 *  rows outright. So the old value is not guessed from `acc`. It is
 *  RECONSTRUCTED by running the old rule against the very day being read, which
 *  for an issued block is the frozen schedule itself — the one place that
 *  actually records what was true when the day went out. */
function effectiveStand(day: any, inp: OilInputEv): OilInputEv['stand'] {
  if (inp.stand) return inp.stand
  if (String(inp.acc || '') !== 'g') return 'unlanded'
  const row = (day && day.ground || []).find((g: any) => g && String(g.src || '') === inp.iid)
  if (!row) return 'gone'                                           // the old rule: no row, no claim
  return row.cx ? 'cx' : row.info ? 'info' : 'active'
}

/** The work that actually earns on a day, after the day's OIL evidence is
 *  applied: the schedule's own work minus what the decisions take out, plus the
 *  duty-and-commitments claims the evidence carries. `id -> spans`.
 *
 *  Both halves come from the SAME block, which is the whole point: on an issued
 *  day that block is the frozen document, so the credit follows the schedule the
 *  squadron was given and nothing else. */
/** The people a SCHEDULER added to a request's landed row, beside the man who
 *  filed it — D18. Read off the day being credited, so a man standing on the row is
 *  credited on the day he is actually on it and not on every day the request
 *  happens to cover. Sentinels are never real work here; the requester is
 *  excluded because the input half already carries him. */
/** The men the SCHEDULER stood on a claim's landed row beside the requester
 *  (D18). EXPORTED because the mode has to ask exactly this question too:
 *  `oilEligible` used to fall back to `dayOilWork`, whose ground walk skips
 *  every `src` row whole, so an extra the credit pass was crediting was drawn INERT —
 *  "nothing measurable to earn from here" — with no item and no switch. The
 *  screen contradicted the credit about a man's entitlement and offered no way
 *  to change it (walk find, 22 Sep 26). One body, so they cannot disagree. */
/** The row an accepted request landed on, if it is still live. A cancelled or
 *  information-only row is not work, so it has nobody on it for this purpose. */
/* ITS row — never one carrying `kept` ([DB-READINESS] phase 6 (c), the FULL check: Astra's final read #1). A kept row is a
   version's or a plan's row brought back although its request could not stand there — gone, off the day, or filed under
   Unavailable (D363) — and a man on it earns nothing from the request. The mark is exact both ways: the view clears it from
   a row that can stand (overlay.ts rule 3), and an issued day keeps it as it was at issue, so the frozen document reads
   what it went out with (D2, D142). */
function landedRow(day: any, iid: string): any {
  const row = (day && day.ground || []).find((g: any) => g && String(g.src || '') === iid && !g.kept)
  return (!row || row.cx || row.info) ? null : row
}

/** DOES THIS REQUEST'S ROW STAND A PLACEHOLDER ON IT — in the name box, or in
 *  the extras under it? ([OIL-SEATS-CAN-EARN] step 6, D46.) BOTH places, because
 *  a placeholder can sit in either and the first rewrite covered only the extras
 *  (Codex OSE-R2-04). A row that carries one needs its crowd resolved once and
 *  written down, so the day can hold those people still after it is issued. */
export function landedHasSentinel(day: any, iid: string): boolean {
  const row = landedRow(day, iid)
  if (!row) return false
  for (const v of [row.who, ...(row.more || [])]) {
    const id = whoId(v)
    if (id && isSpecial(id)) return true
  }
  return false
}

/** `crowd` is the people a placeholder on the row stands for, ALREADY RESOLVED —
 *  the day's own written-down membership (`ev.sent`), frozen on an issued day and
 *  live on the working copy. It is passed in rather than looked up here, because
 *  a body that resolved availability itself would let an ISSUED day's crowd move
 *  when somebody files leave, which is the one thing D44 forbids.
 *
 *  A NAMED MAN IN THE NAME BOX WHO IS NOT THE REQUEST'S OWN HOLDER IS GATHERED TOO (owner, D470, 1 Oct 26 —
 *  [OIL-REQ-NAMEBOX], [DB-READINESS] phase 7). It was deliberately left out when the extras were built: in every
 *  ordinary path that box holds the man who filed the request, and crediting whoever is in it was a second change to who
 *  earns with no case behind it. The case was put to him — a scheduler puts another man in the box, who then does the
 *  work — and he ruled yes: that man earns as a man added under the row does. The HOLDER is never gathered here (`add`
 *  drops him): he stays in the request half, on his own answer, so he still earns when his name has been replaced on
 *  the row — and his own No is never buried under an ordinary yes. */
export function landedExtras(day: any, iid: string, owner: string, crowd?: string[] | null): string[] {
  const row = landedRow(day, iid)
  if (!row) return []
  const out: string[] = []
  const add = (v: any) => {
    const id = whoId(v)
    if (!id || id === owner || isSpecial(id) || !PEOPLE[id]) return
    if (!out.includes(id)) out.push(id)
  }
  add(row.who)                                            // the name box, when it holds someone other than the holder (D470)
  for (const v of (row.more || [])) add(v)
  /* the crowd joins the men the scheduler typed, rather than replacing them: a
     row can carry a name AND a placeholder, and both are people who were there.
     The requester is dropped by `add` — he is already in the input half, and
     crediting him here would bury his own No under an ordinary yes. */
  if (landedHasSentinel(day, iid)) (crowd || []).forEach(add)
  return out
}

/** DOES THIS MAN EARN BY DEFAULT FROM THIS REQUEST — the ONE answer, before any decision of the scheduler's is applied.
 *  Read by the credit (`oilEarnedWork`, just below) and by each man's switch (`spanDefault` → ui/oilmode.ts), so the
 *  screen and the credit cannot answer it two ways.
 *
 *  SINCE THE ONE-RULE BUILD (step 2 (d), 12 Oct 26 — owner D762, D753, D755) THERE IS ONE DEFAULT: everyone the input
 *  reaches — its people, and the men behind its placeholder — follows the input's ONE answer for the day. The three
 *  cases below are how a claim FROZEN BEFORE that build still answers (legacyClaim → legacyDefault), and nothing else:
 *
 *  · THE HOLDER — the man the request is filed for: his own answer (§2.2), as always.
 *  · ANYONE ELSE ON A NAMED MAN'S REQUEST — a man the scheduler typed onto its row (D18, D470) or one of the crowd of a
 *    placeholder the scheduler dropped there (D46): YES, as always.
 *  · A REQUEST HELD BY A PLACEHOLDER — an input filed for ALL AVAIL / ALL ([INPUT-ALL-AVAIL]; owner D702, D711 (1),
 *    9 Oct 26: "the filer answers the OIL question once and the scheduler may switch any one man — a man behind it does
 *    not change his own answer"). Nobody behind it has a record, so nobody has an answer of his own: a man the
 *    SCHEDULER typed onto the row still defaults YES (he was put there by name), and a man who is there only as one of
 *    the crowd follows the FILER's answer for the day — more than 0, he earns; 0 or not answered yet, he does not. A
 *    man who is both counts as typed. The answer is no cap on the amount: it admits the work, and the man's own day
 *    decides half or full (oilAmount).
 *
 *  Both halves it reads are inside an issued day's own record — the typed men on the day's row, the answer in the
 *  block's `inputs` — so a published day answers from what it went out with (D44, D142). `typed` lets a caller that
 *  asks about many men hand over the row's typed men once. Pinned by oilplaceholderclaim.test.ts. */
export function claimDefault(day: any, ev: OilEvidence, claim: OilInputEv, person: string, typed?: string[]): boolean {
  const own = claim.ans != null && claim.ans > 0
  /* ONE DEFAULT FOR EVERYBODY (owner D762, D753, D755 — the one-rule build, step 2 (d); the plan §4.7): everyone the
     input reaches — its people, and the men behind its placeholder — follows the input's ONE answer for the day. */
  if (!legacyClaim(claim)) return own
  return legacyDefault(day, claim, person, typed)
}
/* yesterday's defaults, for a claim frozen before the one-rule build (legacyClaim, above): the holder — his own answer;
   anyone else on a NAMED man's request — yes (D18, D46, D470 as they stood); on a request a placeholder held — yes for
   a man the scheduler typed onto its row, the filer's answer for a man there only as one of the crowd (D711 (1)) */
function legacyDefault(day: any, claim: OilInputEv, person: string, typed?: string[]): boolean {
  const own = claim.ans != null && claim.ans > 0
  if (String(claim.person) === String(person)) return own
  if (!isSpecial(claim.person)) return true
  return (typed || landedExtras(day, claim.iid, String(claim.person))).includes(String(person)) || own
}

export function oilEarnedWork(day: any, ev: OilEvidence): Record<string, OilWork[]> {
  const out: Record<string, OilWork[]> = {}
  if (!ev.earns) return out
  const put = (person: string, w: OilWork) => { (out[person] = out[person] || []).push(w) }
  /* the schedule half — the frozen participants resolve every sentinel, so an
     issued ALL AVAIL event's people cannot change under the reader (§7.3) */
  const work = oilDayWork(day, ev)
  for (const person of Object.keys(work)) {
    for (const w of work[person]) {
      /* THE SPAN'S OWN DEFAULT, not a hard `true` ([OIL-SEATS-CAN-EARN] §4).
         The hard true was correct while every seat earned; from step 4 an SC
         spare, an AVALON or BB line and an AVALON desk reach this walk carrying
         `false`, and crediting them would be silent OIL — the exact opposite of
         D24. `w.dflt !== false` rather than `w.dflt` so a span written by an
         older build, or by any future producer that forgets the field, keeps
         today's answer instead of silently ceasing to credit. */
      if (!earnsFrom(ev, person, String(w.item || ''), w.dflt !== false)) continue
      put(person, w)
    }
  }
  /* the input half — a claim earns on its own evidence, with the input's answer as the default and the admin's
     three-state over the top (§9.1) */
  for (const inp of ev.inputs) {
    if (!oilInputEligible(day, inp) || !inp.win) continue            // dormant / cancelled / unreadable: nothing to allow
    const item = inputItemKey(inp.iid)
    /* the span carries the default that actually decided it, so a reader of the work can tell WHY a claim credited
       without re-deriving it */
    const span = (dflt: boolean): OilWork => ({ s: (inp.win as any)[0], e: (inp.win as any)[1], src: (inp.type || 'Duty').trim() as any, item, dflt, via: 'input' })
    const own = inp.ans != null && inp.ans > 0
    if (legacyClaim(inp)) { legacyEarned(day, ev, inp, item, span, put); continue }
    /* ONE CLAIM AN INPUT, ONE ANSWER FOR EVERYONE IN IT (owner D762, 11 Oct 26; D753; the plan §4.7): every named
       person of the claim, and every man of the crowd behind its placeholder who is not named in it, earns through
       the input's own item when its answer for the day is more than 0 — unless the scheduler's switch for him says
       otherwise (earnsFrom, `<person>|i:<iid>`). A placeholder is not a man and is never put into the work. The crowd
       is the day's own written-down membership (`ev.sent`), so an issued day credits the people it went out with
       (D44). No man can earn twice: a man named in the input is never in its crowd (oilEvidence, above). */
    const named = claimPeople(inp)
    for (const p of named) if (earnsFrom(ev, p, item, own)) put(p, span(own))
    if (claimPh(inp)) for (const p of (ev.sent[item] || [])) {
      if (named.includes(String(p)) || isSpecial(p) || !PEOPLE[p]) continue
      if (earnsFrom(ev, String(p), item, own)) put(String(p), span(own))
    }
  }
  return out
}
/* THE INPUT HALF AS IT WAS, for a claim frozen before the one-rule build (legacyClaim) — the holder on his own answer
   (D18: "for 2 he should earn" — the man who filed it and a second man the scheduler put on its row, each with his own
   override; the claim's window, never the row's — Fable M6), then the men on its row and the crowd of a placeholder
   there, each on yesterday's default. Kept whole so a day that has gone out keeps the OIL it went out with (D48,
   D142); nothing made since reaches it. */
function legacyEarned(day: any, ev: OilEvidence, inp: OilInputEv, item: string, span: (dflt: boolean) => OilWork, put: (person: string, w: OilWork) => void): void {
  const own = inp.ans != null && inp.ans > 0, holder = String(inp.person)
  const held = isSpecial(holder)
  if (!held && earnsFrom(ev, holder, item, own)) put(holder, span(own))
  const typed = held ? landedExtras(day, inp.iid, holder) : undefined
  for (const extra of landedExtras(day, inp.iid, holder, ev.sent[item])) {
    const dflt = legacyDefault(day, inp, extra, typed)
    if (!earnsFrom(ev, extra, item, dflt)) continue
    put(extra, span(dflt))
  }
}

/** THE LOADED WEEK AND THE INPUTS AS THEY STOOD BEFORE A COMMAND — its squadron, its week, its seven days and every input: the records
 *  the command's own before-image already holds (state/sched-commit.ts tellBegin), never a copy. */
export interface OilWorld { unit: string; wk: string; days: readonly any[]; inputs: readonly any[] }

/** DOES THIS INPUT EARN `person`, NAMED IN IT, ANYTHING ON THIS DATE — or, asked of nobody, ANYBODY — by its answer (`yes`; No and not
 *  answered are the same) and OIL Earn's switches over it: the day's "No OIL earned", the item, and each person's own, which can stop
 *  one under a Yes or let one earn under a No? For the bell's lines, which go by each reader's own OIL (his D4763, D4765 to D4768;
 *  state/notices.ts oilFacts). The decisions alone, on the working copy of whichever week holds the date, of the input's own
 *  squadron, whichever schedule is picked: its kind, its marks and whether the day can earn are the caller's to ask. A week with
 *  no saved copy holds no switches, and its programme is worked out as opening it would (weekctx.ts unsavedWeek): who is on it says who stands behind
 *  an ALL AVAIL that day (a SANS person only then, D2329; one flying at those hours not).
 *  `world` — ASKED OF AN INPUT BEFORE A CHANGE, IN THE WORLD BEFORE IT (30 Dec 26): the day comes from it where its squadron and week
 *  match, and those behind ALL AVAIL are worked out from the inputs it holds. Read after the save, someone who stood behind ALL AVAIL
 *  and was then added by name is already busy with this input, so he would seem to have earned nothing before. `inp` itself is read as it is handed in, so a
 *  person the change took off still has his switch.
 *  Those behind its ALL AVAIL or ALL count as anybody, each by his own switch, worked out as the day's evidence works them out
 *  (oilEvidenceNow: over the input's own window, nobody named in it) — BUT WITH THE INPUT'S OWN ROW LEFT OFF THE DAY: the row is made
 *  again only after the bell has spoken, and in a week not on screen from the inputs as they stand now, so on either side it can hold people
 *  the input does not. Whom it keeps busy, the inputs of that side say. */
export function inputEarns(inp: any, iso: string, yes: boolean, person?: string, world?: OilWorld): boolean {
  return inputEarners(inp, iso, yes, world)(person)
}
/** …the same question, for whoever asks it of several people: the day, its switches and its crowd read once. `own` — one person who is in
 *  it by name OR BEHIND ITS ALL AVAIL: does it earn him anything; null, he is in it neither way. For whoever filed it (D4769's reading 5) */
export function inputEarners(inp: any, iso: string, yes: boolean, world?: OilWorld): ((person?: string) => boolean) & { own: (person: string) => boolean | null } {
  const unit = inputUnitOf(inp) ?? UNIT, wk = weekKeyOfOrd(+String(iso).replace(/-/g, '')), held = qualify(unit, wk)
  /* (the loaded week is DAYS; its stored copy is the stale one written on the way in — stashStanding, above) */
  const days: readonly any[] = world && world.days.length && world.unit === unit && world.wk === wk ? world.days
    : unit === UNIT && wk === CURWEEK ? DAYS : stashHas(held) ? stashDays(held)?.days || [] : unsavedWeek(held).days
  const day = days.find((_d, i) => dayIso(wk, i) === iso)
  const d: OilDecisions = clone((day && day.oild) || {})
  pruneHandedOverDecisions(d, day, inp)
  const iid = String(inpId(inp)), ev: OilEvidence = { ...EMPTY_OIL_EVIDENCE, d }, item = inputItemKey(iid)
  const named = new Set<string>(namedOf(inp).map((e: any) => String(e.p)))
  let crowd: string[] | undefined
  const behind = (): string[] => crowd ??= standBehind()
  const standBehind = (): string[] => {
    const w = placeholderOf(inp) && !itemMasked(ev, item) ? inpWin(inp) : null
    if (!w || !(w[1] > w[0])) return []
    const bare = day && { ...day, ground: ((day.ground || []) as any[]).filter(g => !g || String(g.src || '') !== iid) }
    return (HOOKS.oilSentinel(iso, [w[0], w[1]], bare, unit, world?.inputs) || []).map(String).filter(p => !named.has(p))
  }
  let any: boolean | undefined
  const earns = (person?: string): boolean => person != null ? named.has(person) && earnsFrom(ev, person, item, yes)
    : (any ??= [...named].some(p => earnsFrom(ev, p, item, yes)) || behind().some(p => earnsFrom(ev, p, item, yes)))
  return Object.assign(earns, { own: (person: string): boolean | null => (named.has(person) || behind().includes(person) ? earnsFrom(ev, person, item, yes) : null) })
}

/** WOULD ANYBODY EARN ANYTHING ON THIS DAY AS IT STANDS? What the day's
 *  publish reminder asks before it speaks (§2.3). Reads the LIVE candidate,
 *  because the whole point is that the day has NOT gone out yet — so this is
 *  "there is money here waiting on a publication", not "money has landed". */
export function oilWouldEarn(di: any): boolean {
  const d = DAYS[+di]
  if (!d) return false
  const ev = oilEvidence(di)
  if (!ev.earns) return false
  const work = oilEarnedWork(d, ev)
  for (const p of Object.keys(work)) {
    if (oilAmount(ev, work[p])) return true
  }
  return false
}
