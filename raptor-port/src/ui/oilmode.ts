/* =====================================================================
   THE "OIL EARN" MODE, AND THE GREEN EDGE ON THE PUCK
   [OIL-AUTO-REMOVE] §2.1, §2.2, §2.10, §7.6 — owner, 21 Sep 26.

   The owner designed the interface himself: instead of fighting the derived
   credit in the Leave War, ask about the EVENT, on the board, at the source.

     "An OIL Earn button at the top of the day. Weekend / public-holiday days
      only. Pressed, it goes green and the board enters OIL mode. Every person
      who would earn OIL that day wears a glowing green puck. Tap a puck to take
      the glow off; tap again to put it back."

   ONE DOOR, not three: this replaces the per-row OIL button and the separate
   OIL panel earlier drafts proposed.

   WHAT THE MODE MUST CARRY (all agreed in the session):
   1. Per-person-per-EVENT. Tapping a man's puck on one event removes THAT
      event's hours from his day; his other events keep glowing and keep counting.
   2. The figure is recomputed on WHAT IS LEFT, first start to last end, gaps
      included (his 29 Aug rule, re-confirmed 21 Sep). NOT the sum of the
      remaining events. So unticking one puck often changes nothing — another
      event still spans the day — and occasionally a one-hour event costs half a
      day, because it was holding the far end.
   3. So EVERY PUCK SHOWS ITS FIGURE LIVE, FO or HO, in place of the
      qualification letter. That is the mitigation for (2) and is not optional:
      without it the mode looks broken.
   4. Full day and half day are visually distinct: a solid glow is a full day, an
      outline only is a half.
   5. Tapping the ITEM'S NAME toggles the whole item, and everyone's glow
      recalculates. Needed because unticking nine men is not the same as marking
      the item — a tenth added later would otherwise earn silently.
   6. A sentinel (ALL / ALL AVAIL) opens into real pucks inside the mode, or its
      people cannot be tapped at all.
   7. The whole-day blanket is a FACT about the day, not a stamp on the rows, so
      it covers anything added later. Row and person marks survive underneath it
      and come back when it is turned off.

   AND THE MEMBER GETS THE FIRST WORD (§2.2): his own answer to the OIL question
   on his input decides whether that input's puck glows by DEFAULT; the admin can
   override it by tapping. His answer is never overwritten, so lifting the
   override brings his word back.

   The decisions themselves, their three states and what they mean live in
   engine/oilev.ts; this file is the board's half of it plus the one figure
   reader the issued schedule's green edge shares.
   ===================================================================== */
import { DAYS } from '../engine/data'
import { INPUTS, inpId, inpWin, inpMeta, inpLabel, inpKindTag, inputOn, oilAsks, shortYear } from '../engine/inputs'
import { PEOPLE, whoId, isSpecial } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { dayOilWork, oilCapableItems, openEndRows, rowItemKey, groundItemKey, inputItemKey, type OilWork } from '../engine/oil'
import { landedExtras, claimPeople, claimPh, legacyClaim, oilEvidence, oilEvidenceOf, oilEarnedWork, oilAmount, oilKeptVals, oilInputEligible, oilSentOf, personDecision, itemMasked, itemMark, itemState, spanDefault, type OilEvidence, type OilDecisions } from '../engine/oilev'
import { OILDAY, setOilDay, afterSchedMutate, esc } from '../state/view'
import { parseHM, win, hm24 } from '../engine/time'
import { VCONF } from '../engine/rules'
import { whoArr } from '../engine/slots'
import { isDraftVer } from '../engine/drafts'
import { undoMark } from '../undo'
import { glyphSvg, TICKET_INNER } from './glyphs'

export { rowItemKey, groundItemKey, inputItemKey }

/* ---- the mode ------------------------------------------------------------ */

/** Is the OIL Earn button drawn on this day at all? Weekends, the war's public
 *  holidays and off-day-tagged days only — five days a week the board is
 *  unchanged (§2.8). */
export function oilShown(di: any): boolean { return HOOKS.oilEarningDay(+di) }
/** Is this day's board in OIL mode right now? */
export function oilModeOn(di: any): boolean { return OILDAY != null && +OILDAY === +di }

/** Enter or leave the mode. Nothing is written — the mode only decides what the
 *  board draws and what a tap means. */
export function toggleOilMode(di: any): boolean {
  const on = !oilModeOn(di)
  setOilDay(on ? +di : null)
  /* where Undo stood when the door opened — see oilUndoBoundary */
  OIL_UNDO_DOOR = on ? undoMark() : null
  return on
}

/* ---- Undo stops at the door (fix 5, corrected 22 Sep 26) ------------------
   Undo already reverses an OIL tap correctly, and that is worth keeping — it is
   the natural way to take back a mis-tap, measured in the running app: 18 bars,
   tap a puck, 17, press Undo, 18 again. One reviewer wanted the mode CLOSED on
   Undo, which would take that away, so it is not followed as written.

   What the walk actually caught is different: Undo does not STOP at the mode.
   It walks back whatever the last change was, so with the mode open it removed
   a ground-programme row from the day — a schedule change, made from a screen
   that says the schedule cannot be changed.

   So the rule is a BOUNDARY, not a door. Opening the mode marks the spot Undo
   stood at; inside, it walks back OIL decisions freely down to that spot; the
   press that would reach PAST it closes the mode instead, and the one after
   that behaves normally, outside. The mark is the timeline's own position, not
   a count of presses — a count could not survive a redo, a refused press, or
   anything else writing in between. */
let OIL_UNDO_DOOR: number | null = null

/** Was this Undo press CONSUMED by closing the mode? The one body; the Undo
 *  button asks it before it does anything else.
 *
 *  A mode entered without going through `toggleOilMode` has no recorded door
 *  (only tests reach the state that way). That reads as "the door is right
 *  here", which errs towards closing the mode rather than towards reaching
 *  past it into the schedule — the safe direction for a screen whose whole
 *  purpose is that the day underneath does not move. */
export function oilUndoBoundary(): boolean {
  if (OILDAY == null) return false
  if (OIL_UNDO_DOOR != null && undoMark() !== OIL_UNDO_DOOR) return false
  setOilDay(null)
  OIL_UNDO_DOOR = null
  return true
}

/* ---- reading the day's figures ------------------------------------------- */

/** The evidence a day is showing: the FROZEN block on an issued day (so a
 *  reader's green edge says exactly what the credit says), the live candidate on
 *  a working copy. Inside a version preview DAYS[di] IS the snapshot, so this
 *  needs no argument to get the right answer. */
export function evOf(di: any): OilEvidence { return oilEvidenceOf(+di) }

export type OilAmt = 'FO' | 'HO' | null
/* against the full-day line of the block the day is SHOWING — an issued day's own kept value, today's on a working
   copy ([OIL-WORK-START], D592 (4); engine/oilev.ts oilAmount, the body the credit reads) */
const amtOf = (ev: OilEvidence, spans: OilWork[]): OilAmt => {
  const v = oilAmount(ev, spans)
  return v === 1 ? 'FO' : v === 0.5 ? 'HO' : null
}

/* the day's earning work per person, in ONE place — every figure on every
   surface is measured from this, so the bar, the mode and the count chip can
   never disagree about what a man earned or about which events earned it. */
function oilDaySpans(di: any, ev: OilEvidence = evOf(di)): Record<string, OilWork[]> {
  const d = DAYS[+di]
  if (!d || !ev.earns) return {}
  return oilEarnedWork(d, ev)
}

/** EVERY PERSON'S FIGURE FOR THE DAY — `personId -> FO | HO`. The man's DAY,
 *  never what one event earned (§2.10): first start to last end, gaps included,
 *  so a man on four rows has ONE figure. Where that figure is SHOWN is O-1's
 *  question, answered in oilFigureFor below. */
export function oilDayFigures(di: any): Record<string, OilAmt> {
  const ev = evOf(di), work = oilDaySpans(di, ev)      // ONE evidence read for the day's work and its full-day line
  const out: Record<string, OilAmt> = {}
  for (const person of Object.keys(work)) { const a = amtOf(ev, work[person]); if (a) out[person] = a }
  return out
}

/** One man's figure for the day — what the green edge draws and what the mode
 *  prints on his pucks.
 *
 *  THE FIGURE IS ALWAYS HIS DAY (owner, 21 Sep 26 — O-1). There is no such thing
 *  as a per-event OIL figure: the measure runs first-start to last-end across the
 *  whole day including the gaps, and inventing a number per event would make a
 *  man on four rows read as four separate part-days.
 *
 *  WHAT `item` CHANGES IS WHERE IT IS SHOWN, not what it says. Pass an item and
 *  the figure is WITHHELD unless that event actually counted towards his day —
 *  so an ⓘ info-only row, an event switched off, a man the scheduler denied and a
 *  row with no written times all show nothing. The owner asked for this on being
 *  shown an ⓘ row wearing a green bar: "I thought the green should show for
 *  individual pucks on individual events?" Green now means "this row counted
 *  towards his day", which is what the mode already says when a puck is tapped
 *  off. A man on four rows where two counted shows the figure twice.
 *  This SUPERSEDES §2.10 / OIL21, which repeated it on every puck he wore. */
export function oilFigureFor(di: any, person: any, item?: string): OilAmt {
  const ev = evOf(di), spans = oilDaySpans(di, ev)[String(person)] || []
  const a = amtOf(ev, spans)
  if (!a || item == null) return a
  return spans.some(w => String(w.item || '') === item) ? a : null
}

/* ---- the mode's own reads ------------------------------------------------- */

/** IS THIS ITEM MASKED — can nothing under it earn (the blanket, or its own
 *  `0`)? The guard every reader in this file asks before it draws or writes.
 *
 *  IT READS THE DAY'S EVIDENCE, NOT THE DAY'S LIVE DECISIONS
 *  ([OIL-SEATS-CAN-EARN] §5 step 1; F2, confirmed by both reviewers). The rule
 *  was written twice and the two copies read DIFFERENT SOURCES: this one read
 *  `DAYS[di].oild` — the live day — while the credit read `ev.d`, the block
 *  frozen onto the issued document. They agree today only because publishing
 *  swaps one for the other, so it was a seam rather than a live defect; it is
 *  shut here because every step after this one adds another reader, and the
 *  screen contradicting the credit about a man's earned leave is the failure
 *  this whole change is built to avoid.
 *
 *  Named `masked` rather than `on` deliberately (Fable R2-2). From step 3 the
 *  mark has three values, and "on" would no longer tell an item nobody has
 *  touched from one forced on — which is the switch's question, `oilItemMark`
 *  below, and not this one's. */
export function oilItemMasked(di: any, item: string): boolean {
  return itemMasked(evOf(di), item)
}

/** THE SCHEDULER'S OWN MARK on this item — `0` off, `1` on, absent no decision
 *  — read apart from the blanket over it, which masks marks rather than
 *  deleting them. This is the SWITCH's question; `oilItemMasked` is the guards'. */
export function oilItemMark(di: any, item: string): 0 | 1 | undefined {
  return itemMark(evOf(di), item)
}

export function oilBlanketOn(di: any): boolean { return !!((DAYS[+di] || {}).oild || {}).blanket }

/** Does this man earn from THIS item, as the board must draw it — the ordinary
 *  rules plus the scheduler's three-state on top. Structural ineligibility has
 *  already decided when he carries no work for the item at all, in which case he
 *  is not offered a toggle. */
export function oilPersonOn(di: any, person: any, item: string): boolean {
  const ev = evOf(di)
  if (oilItemMasked(di, item)) return false
  const dec = personDecision(ev, String(person), item)
  if (dec) return dec === 'allow'
  return effectiveDefault(di, ev, String(person), item)
}

/** The ordinary rule's own answer for one man on one item, before any override:
 *  the SEAT's own default for schedule work, the MEMBER'S OWN ANSWER for a
 *  duty-and-commitments claim (§2.2 — "the OIL question is posed to the member,
 *  so we delegate to the member to decide as well, but ultimately the admin can
 *  still overwrite").
 *
 *  IT NO LONGER ANSWERS `true` FOR EVERYTHING WITHOUT A CLAIM (Fable R2-1 /
 *  Codex OSE-R2-01 — the sharpest finding of round 2, and both reviewers reached
 *  it from opposite ends). Once a seat can default OFF that old answer would draw
 *  a default-off man GLOWING while the credit pass credited him nothing, and his tap would
 *  write `deny` for a credit he never had — making `allow` unreachable, so D24's
 *  only door would not exist. `spanDefault` is the ONE body, and the credit reads
 *  it too, so the screen and the credit cannot disagree. */
function itemDefaultFor(di: any, ev: OilEvidence, person: string, item: string): boolean {
  return spanDefault(DAYS[+di] || {}, ev, person, item)
}

/** …and the default AS THE ITEM MARK LEAVES IT. An item the admin has forced ON
 *  earns for everyone standing on it, so THAT is what a person tap must be
 *  compared against: comparing against the seat's own answer would delete the
 *  refusal the moment it was written, and the `1` would credit the man again the
 *  same instant (Codex OSE-R2-01, second half). */
function effectiveDefault(di: any, ev: OilEvidence, person: string, item: string): boolean {
  return itemMark(ev, item) === 1 ? true : itemDefaultFor(di, ev, person, item)
}

/** WHY a man is not earning from an item — because the three reasons read
 *  identically today and only one of them is a mistake (hand pass finding 13 /
 *  Fable M3, 22 Sep 26). One sentence covered "the scheduler took him off",
 *  "he said No himself" and "nobody has asked him", and the third is the one
 *  that costs a man credit in silence: a request handed to a new holder arrives
 *  unanswered, and unanswered was drawn with the wording of a refusal.
 *
 *  `denied`   — a scheduler's own mark on this man.
 *  `declined` — the member answered No, which is his word and stands (§2.2).
 *  `unasked`  — the question exists for him and has no answer yet.
 *  `never`    — this KIND of work earns nothing by default: an SC spare standing
 *               by at home, an AVALON or BB line, an AVALON desk (D24). The FIFTH
 *               state, added with the seat defaults rather than at the wording
 *               pass (Fable R2-10) — without it the mode would spend the rest of
 *               the build telling an admin a man "earns nothing from this event
 *               — tap to put him back on it" about a man who was never on it.
 *  `off`      — anything else (ordinary schedule work switched off).
 *  `filerNo` / `filerUnasked` — a man behind an input filed for ALL AVAIL / ALL ([INPUT-ALL-AVAIL], D711 (1)): he has
 *               no answer of his own; whoever FILED it answered No, or has not answered yet. Without these two he fell
 *               to `never` — "this kind of event earns nothing by default" — which is false of a Duty. */
export type OilOffWhy = 'denied' | 'declined' | 'unasked' | 'never' | 'off' | 'filerNo' | 'filerUnasked'
/** WHAT AN OIL EXPLANATION CALLS A CLAIM ([INPUT-OWN-TITLE]; Sol's read of the code, 2): its own title, in quotes, where
 *  it has one — "answered No for this “Sports day”" — and its kind where it has none, exactly as before. The name is
 *  looked up HERE, for the words only, from the input as the day being read holds it (`inputOn`: an issued face reads
 *  its frozen copy). The OIL evidence itself never learns a title: it is no part of what is compared or priced. */
export function oilClaimWhat(di: any, claim: { iid?: any, type?: any } | null | undefined): string {
  const kind = String((claim && claim.type) || '').trim()
  const d: any = di == null ? null : DAYS[+di]
  const inp: any = claim && claim.iid != null ? inputOn(String(claim.iid), d ? d.dt : null) : null
  return inp && inpKindTag(inp) ? `“${inpLabel(inp)}”` : kind
}
export function oilOffReason(di: any, person: any, item: string): { why: OilOffWhy, what: string } {
  const ev = evOf(di)
  const dec = personDecision(ev, String(person), item)
  if (dec === 'deny') return { why: 'denied', what: '' }
  /* A MAN'S OWN INPUT — he is its only person: the answer is HIS, and the words say so ("answered No", "has not
     answered yet"). An input of several, and the men behind ALL AVAIL, follow ONE answer that is whoever filed it's,
     the one's it was first filed for alone (D4667) or an admin's (owner D762): the words say that, never that the man refused (the one-rule build, step 2 (d)). */
  // eslint-disable-next-line react-doctor/js-set-map-lookups -- each input's own short list of people, searched once for one man
  const inp = ev.inputs.find(i => inputItemKey(i.iid) === item && claimPeople(i).includes(String(person)))
  if (inp && claimPeople(inp).length === 1 && !claimPh(inp)) {
    const what = oilClaimWhat(di, inp)
    return { why: inp.ans == null ? 'unasked' : 'declined', what }
  }
  if (inp && !itemDefaultFor(di, ev, String(person), item))
    return { why: inp.ans == null ? 'filerUnasked' : 'filerNo', what: oilClaimWhat(di, inp) }
  const held = heldClaim(ev, item)
  if (held && !itemDefaultFor(di, ev, String(person), item))
    return { why: held.ans == null ? 'filerUnasked' : 'filerNo', what: oilClaimWhat(di, held) }
  if (!itemDefaultFor(di, ev, String(person), item)) return { why: 'never', what: '' }
  return { why: 'off', what: '' }
}

/** THE REQUEST BEHIND THIS ITEM WHEN A PLACEHOLDER HOLDS IT — an input filed for ALL AVAIL / ALL ([INPUT-ALL-AVAIL]) —
 *  else undefined. Read off the day's own evidence, so an issued day answers from what it went out with. */
function heldClaim(ev: OilEvidence, item: string) {
  return item && item.startsWith('i:') ? ev.inputs.find(i => inputItemKey(i.iid) === item && !!claimPh(i)) : undefined
}
/** …and what the ALL AVAIL window says above its "Who earns OIL" list for such a request, or '' when the ordinary hint
 *  is the true one (the filer answered Yes; any other kind of row). The men behind it start where the FILER's answer
 *  puts them (D711 (1)), so "Tap a puck to stop a man earning" over a list of men who earn nothing would invite a tap
 *  that does the opposite of what it says. */
export function oilHeldClaimHint(di: any, item: string): string {
  const held = heldClaim(evOf(di), item)
  if (!held || (held.ans != null && held.ans > 0)) return ''
  const what = oilClaimWhat(di, held) || 'request'
  /* IT STATES THE DEFAULT, NEVER "NOBODY EARNS" (Sol's read of the code, 9 Oct 26): once the scheduler has credited one
     man — or typed one onto the row — a flat "so nobody behind it earns" contradicted the count and the lit puck
     beside it; and the instruction is the one that is right for a mixed list. */
  const how = 'Tap an unlit puck to credit a man; tap a lit one to stop his credit.'
  /* the answer, naming nobody (his D2856, round 3's F1; D2802): "Whoever filed this … answered No" was untrue where an
     admin answered No on the day's OIL list */
  return held.ans == null
    ? `The OIL question for this ${what} has not been answered yet, so by default nobody behind it earns. ${how}`
    : `The OIL answer for this ${what} is No, so by default nobody behind it earns. ${how}`
}

/** What the mode shows on ONE puck: whether it glows, and the man's figure for
 *  the day. `null` figure with `on` true means he is on the item but the day
 *  measures him nothing yet (no written times) — the puck glows nothing. */
export function oilPuck(di: any, person: any, item: string): { on: boolean; amt: OilAmt } {
  return { on: oilPersonOn(di, person, item), amt: oilFigureFor(di, person, item) }
}

/** THE PEOPLE A SENTINEL PUCK STANDS FOR, for the mode to open into real pucks
 *  (§2.1 item 6) and for the issued schedule's count chip (§7.6). On an issued
 *  day this is the FROZEN membership, so the puck's answer cannot change under
 *  the reader; on a working copy it resolves live. */
export function oilSentinelPeople(di: any, item: string, _win?: [number, number] | null): string[] {
  /* THE ONE RESOLVER, and it hands back a COPY. On a published day the list is
     a slice of the ISSUED document; nothing writes to it today, but one in-place
     sort() in some future caller would rewrite what the squadron was given —
     which is exactly the shape of the aliasing bug found by hand in this build.

     THE LIVE FALLBACK THAT USED TO SIT HERE IS GONE ([OIL-SEATS-CAN-EARN] step
     9, OSE-T-02). It read "the frozen list if there is one, else work it out
     now", which is fine on a working copy and wrong inside an ISSUED document:
     a snapshot that recorded nothing for this seat would quietly answer with
     TODAY's availability, so the issued day's count moved the moment somebody
     filed leave — the one thing D44 forbids. The day's block is now written on
     every day, so the working copy has a list of its own and nothing needs
     inventing. `win` is kept only because callers know it and a future reader
     may want it; nothing here resolves from it any more. */
  return oilSentOf(evOf(di), item).people
}

/* ---- writing a decision -------------------------------------------------- */

/* Every write lands on `DAYS[di].oild` — the day's own content, so it rides the
   snapshot, a parked plan, an undo and the persistence funnel exactly like a
   typed time does, and publishing it is a real amendment (§7.2). The derived
   halves of the evidence are never stored. */
function decOf(di: any): OilDecisions {
  const d = DAYS[+di]
  if (!d.oild) d.oild = {}
  return d.oild
}
/* an empty decisions object is DELETED rather than left behind, so a day the
   scheduler has undone every mark on serialises identically to one he never
   touched — otherwise turning a mark on and off again would read as a change
   forever and offer an empty amendment. */
function tidyDay(d: any): void {
  const dec = d && d.oild
  if (!dec) return
  if (dec.items && !Object.keys(dec.items).length) delete dec.items
  /* a holding stamp lives only beside its decision (phase 6 (a)) */
  if (dec.pa) for (const k of Object.keys(dec.pa)) if (!dec.people || dec.people[k] == null) delete dec.pa[k]
  if (dec.pa && !Object.keys(dec.pa).length) delete dec.pa
  /* how many decisions lie under one is counted only beside it (toggleOilPerson) */
  if (dec.kept) for (const k of Object.keys(dec.kept)) if (!dec.people || dec.people[k] == null) delete dec.kept[k]
  if (dec.kept && !Object.keys(dec.kept).length) delete dec.kept
  if (dec.people && !Object.keys(dec.people).length) delete dec.people
  if (!dec.blanket && !dec.items && !dec.people) delete d.oild
}
function tidy(di: any): void { tidyDay(DAYS[+di]) }

/* A DECISION DIES WITH THE ASSIGNMENT IT WAS MADE ABOUT (Codex scenario 7, 22 Sep 26) — the rule stands, and since
   [DB-READINESS] group A phase 6 (a) it is kept on READ alone: engine/oilev.ts pruneHandedOverDecisions ignores a decision
   about a man who no longer holds the request, and — the A → B → A case — one made about him under an earlier holding of
   it (`oild.pa` beside `people`, the request's `hand`). The write-side clear that stood here (clearOilPersonDecisions)
   rewrote every loaded day and every saved week at each hand-over: days nobody holds, which the database's day lock
   refuses (D450). A hand-over now writes the request alone; an Undo of it puts the holding back, and the refusal with it.
   A stale decision is never dropped at a later save either — kept inert, the Undo can still bring it back (phase 6
   plan §3 (a)). */

/** The whole-day blanket (§2.1 item 7). A FACT about the day: it MASKS every row
 *  and person mark rather than deleting them, so turning it off brings them all
 *  back exactly as they were. */
export function setOilBlanket(di: any, on: boolean): void {
  /* through the OIL command, not the mutation backstop — see SCHED_TYPES.oil */
  schedWrite(SCHED_TYPES.oil, () => {
    const dec = decOf(di)
    if (on) dec.blanket = 1; else delete dec.blanket
    tidy(di)
    afterSchedMutate()
  })
}

/** Toggle a whole ITEM (§2.1 item 5). Marked items are stored, unmarked ones are
 *  absent, so the default "everything earns" costs nothing on the record. */
export function toggleOilItem(di: any, item: string): boolean {
  /* the same rule one level up: the blanket masks every item mark, so a tap
     under it must not rewrite one. The board already refuses this gesture; this
     is the writer's own guard behind it. */
  if (!item || oilBlanketOn(di)) return false
  /* the guards above run OUTSIDE the command so a refused tap mints no entry at
     all; everything that writes runs inside it (see SCHED_TYPES.oil) */
  schedWrite(SCHED_TYPES.oil, () => {
  const dec = decOf(di)
  /* THE CYCLE, AND WHY IT HAS FOUR STOPS RATHER THAN TWO (Fable R2-2).
     This only ever wrote `0` or deleted, so there was no stored value that meant
     "this one DID earn" — and once a seat defaults off, D24's switch would draw
     on an AVALON line and do nothing at all.

       marked 0                  -> clear it, back to no decision
       marked 1                  -> 0
       unmarked, earning         -> 0     (an ORDINARY row: unchanged, as today)
       unmarked, earning nothing
         or only partly          -> 1     (the new stop, and the only way in)

     So an ordinary row never reaches the `1`: unset -> 0 -> unset, exactly the
     behaviour a scheduler has now. Only a row that would earn nothing, or only
     partly, can be forced on. */
  const m = oilItemMark(di, item)
  if (m === 0) { if (dec.items) delete dec.items[item] }
  else if (m === 1) { dec.items = dec.items || {}; dec.items[item] = 0 }
  else {
    const st = itemState(DAYS[+di] || {}, evOf(di), item)
    dec.items = dec.items || {}
    dec.items[item] = st === 'on' ? 0 : 1
  }
  tidy(di)
  afterSchedMutate()
  })
  return !oilItemMasked(di, item)
}

/** HOW MANY EARLIER DECISIONS LIE UNDER THE ONE THAT STANDS (`kept`). Storage is untrusted: anything but a whole number of
 *  1 or more reads as none. */
const underOf = (dec: OilDecisions, k: string): number => {
  const n = dec.kept && dec.kept[k]
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : 0
}

/** Toggle ONE MAN on ONE item — the three-state write (§9.1).
 *
 *  TWO TAPS ARE NO TAP (D24, D45, D103; the third design of it, 28 Dec 26). THE RULE is what he earns with nothing decided;
 *  it moves under a decision (MAIN given or taken away, FLIES ticked, the line switched on). So every tap is one of two, and
 *  each is the other's exact reverse:
 *    AWAY FROM THE RULE — a decision is laid on top. What stood under it stays there, counted in `kept`.
 *    BACK TO THE RULE — the decision on top comes off, and what lay under it stands again: the opposite decision, or nothing.
 *  A decision is only ever laid over one that agrees with the rule, so it is always the opposite of the one below: the pile
 *  alternates, and its height is all there is to store. ANY FIXED DEPTH FAILS: refused, credited over it, tapped off and on —
 *  a memory of one gave the credit back without the refusal under it, and the person earned where their neighbour did not.
 *  Nothing has to be told when the rule moves, which is what lets a hand-over or an answer write no day at all (D450).
 *
 *  `stood` is the decision AS IT STANDS (personDecision): one voided by a hand-over is nothing, so a tap lays its decision on
 *  nothing and never brings the void one back. Every road: oiltwotapsall.test.tsx. */
export function toggleOilPerson(di: any, person: any, item: string): boolean {
  if (!item || !person) return false
  /* A TAP UNDER A MASK MUST NOT REWRITE WHAT THE MASK HIDES (21 Sep 26). The
     blanket and the item switch MASK the decisions beneath them (§9.1);
     `oilPersonOn` therefore answers false for every man under one, whatever his
     own decision says. Reading that masked false back as the man's own answer
     meant a tap DELETED a stored `deny` — or wrote an `allow` over a member's own
     No — while the puck stayed dim and said nothing. Lift the mask weeks later
     and he earns a day nobody granted him.
     The guard sits BEFORE decOf so a masked tap does not even mint an empty
     record. The board refuses the gesture and says which mask is on; this is the
     writer's own belt, so no future caller can repeat it. */
  if (oilItemMasked(di, item)) return false
  const ev = evOf(di), want = !oilPersonOn(di, person, item)
  const stood = personDecision(ev, String(person), item)
  const back = want === effectiveDefault(di, ev, String(person), item)
  /* the reads above and the guards before them run OUTSIDE the command; only the
     write is inside it, so a refused tap leaves nothing to undo */
  schedWrite(SCHED_TYPES.oil, () => {
    const dec = decOf(di), k = `${person}|${item}`
    dec.people = dec.people || {}
    /* how many will lie under what is on top after this tap; below none, nothing is left on top either */
    const under = back ? underOf(dec, k) - 1 : stood ? underOf(dec, k) + 1 : 0
    if (under < 0) delete dec.people[k]
    else dec.people[k] = want ? 'allow' : 'deny'
    if (under > 0) (dec.kept = dec.kept || {})[k] = under
    else if (dec.kept) delete dec.kept[k]
    /* A DECISION ABOUT A REQUEST SAYS WHICH HOLDING OF IT IT WAS MADE UNDER ([DB-READINESS] group A, phase 6 (a)) —
       the request's hand-over count now. It is void once the request has LEFT the man it names since then (the
       request's `leftAt`, written by the hand-over — engine/oilev.ts pruneHandedOverDecisions): handing it away and
       back cannot bring it back to life. A man the scheduler put on the row as an extra (D18) keeps his refusal when
       the request is handed TO him (it never left him — the phase-6 plan, F2), and loses it once it leaves him, exactly
       as the old write-side clear decided. A row item (`r:`) has no holder to change.
       One stamp for the whole pile: it was all made while he held it, and whatever voids it sets a holding above today's,
       so a stamp renewed by a tap and one left alone are never told apart. */
    if (under >= 0 && item.startsWith('i:')) {
      const inp: any = (INPUTS as any[]).find(r => r && String(inpId(r)) === item.slice(2))
      dec.pa = dec.pa || {}
      dec.pa[k] = Number((inp && inp.hand) || 0)
    }
    tidy(di)
    afterSchedMutate()
  })
  return want
}

/* ---- the board's markup --------------------------------------------------- */

/** THE DAY'S OWN CONTROL BAR — ONE bar, not two panels (owner, 21 Sep 26:
 *  "Perhaps combine them into a single bar? … It can still remain on the phone
 *  at that position? just merged", then "a looks better" of the two comps).
 *
 *  Templates and OIL Earn were a full-width panel each at the top of the day's
 *  own content: two rows of vertical space, each with a heading and a sub-line,
 *  and both reading as part of the schedule rather than as controls. They are
 *  one compact row now, headed THIS DAY, with the buttons where the eye already
 *  goes for controls on every other section header.
 *
 *  The buttons carry a slight tint of the app's ACCENT — his word, "since
 *  settings usually have some blue to it. Make the buttons slightly stand out".
 *  A tint and an edge, never the solid fill, which belongs to Done and Publish
 *  day and has to keep meaning "this is the action that finishes the job".
 *
 *  IN THE MODE the bar changes job: it stops offering the way in and becomes the
 *  mode's own strip — the heading goes green and reads OIL EARN, Templates steps
 *  aside (it does nothing in this mode), and what is left is the day blanket,
 *  the way out, and one line saying what a tap does.
 *
 *  WHERE IT IS DRAWN. On a PHONE this bar is the whole control, in and out. On a
 *  DESKTOP the way IN rides the board's action row instead (he circled the empty
 *  stretch of it), so the bar appears there only once the mode is on — at which
 *  point it is not a duplicate button, it is the blanket and the instruction.
 *  CSS picks; the builder never asks the width, so a resize answers instantly.
 *
 *  ONE FIT LESSON, from the comp that had to be drawn before this was built: at
 *  390px "✓ Done with OIL" ran off the right edge. Re-draw the comp — or, as on
 *  22 Sep 26, MEASURE THE BUILT BAR at 390px — before lengthening any label
 *  here.
 *
 *  IT IS "✓ OIL done", NOT "✓ Done" (walk find, 22 Sep 26 — hand-pass finding
 *  8). On a DESKTOP, with the mode on, this bar's button and the board's own
 *  `#sbDone` were BOTH on screen reading "✓ Done", four characters apart and
 *  doing different things: this one leaves the mode, that one closes the whole
 *  board. Measured at 390px before changing it — five characters shorter than
 *  the label that overflowed, and it still fits with room to spare. */
/* WHAT A TAP SAYS UNDER THE DAY'S SWITCH — ONE SENTENCE, ONE SOURCE, IN HIS OWN WORDS (owner D845, 14 Oct 26).
   With "Nothing today earns" on, a tap that would switch one man or one event is refused. The note said "Nothing on
   this day earns. Turn that off first." — and he asked what "that" was: the sentence only made sense to whoever
   remembered pressing the switch (D844). A first cut quoted the switch's own label; shown it built — two lines on a
   phone — he gave the shorter "Turn off the switch first.", and chose it over "the day's switch", which was put to him
   because every event's mark and every man's puck is a switch here too. Said from three places: a man's
   puck and an event's own OIL mark (ui/board.ts) and a man in the ALL AVAIL window (ui/AvailWindow.tsx). Until the walk
   of 14 Oct only the first had the approved words — and that one cannot be tapped, the puck being inert there — while
   the two a person can see kept the old ones (D843). The event's own refusal already names what to turn back on. */
export const DAY_EARNS_NOTHING = 'Nothing on this day earns. Turn off the switch first.'
export function dayBarHTML(di: any, tplBtn: string, canEdit = true): string {
  /* a reader who cannot edit the day is not offered the mode at all, rather than
     offered it and refused at the click (Fable, 21 Sep 26) */
  const oil = canEdit && oilShown(di)
  const on = oilModeOn(di)
  const bl = oilBlanketOn(di)
  if (!oil && !tplBtn) return ''
  const head = on ? `<span class="daybar-h on">OIL EARN</span>` : `<span class="daybar-h">THIS DAY</span>`
  /* THE PHONE BAR WEARS THE DESKTOP'S MARKS (owner D1793, 8 Nov 26): OIL's ticket before "OIL Earn", as the board's own
     bar draws it on a desktop (D1704); the way out, "✓ OIL done", keeps none (notes-marks.md §4 (g)). */
  const oilBtn = !oil ? ''
    : on
      ? `<button class="mbtn daybtn done" data-oilmode="${di}" title="Leave OIL mode and edit the schedule again">✓ OIL done</button>`
      : `<button class="mbtn daybtn" data-oilmode="${di}" title="Show who earns OIL on this day, and change it">${glyphSvg(TICKET_INNER)}OIL Earn</button>`
  /* THE DAY'S SWITCH IS A SWITCH (owner D1782, 8 Nov 26 — the pictures round's Q3, A). It was a button reading "Nothing
     today earns" in both states, which read as the app saying nobody earned while a man plainly did; only its amber fill
     told on from off, and a phone has no hover. Now the Logic page's own slider (01-logic.css .lgmix), off grey, on in the
     switch's cyan, its words saying what on does. His refusal words stay (D845, DAY_EARNS_NOTHING above). A checkbox, so
     Space works by the keys; the press is read in board.ts boardMbtn. */
  const blankBtn = on
    ? `<label class="lgmix daysw" title="Anything added to this day later earns no OIL either."><input type="checkbox" role="switch" data-oilblank="${di}"${bl ? ' checked' : ''}>No OIL earned</label>`
    : ''
  return `<div class="sb-panel daybar${on ? ' oilon' : ''}">`
    + `<div class="sb-ph">${head}<span class="gctl">${on ? '' : tplBtn}${blankBtn}${oilBtn}</span></div>`
    + (on
      ? `<div class="daybar-note">${bl
        ? 'Nothing on this day earns OIL. Turn off the switch and each man earns as he did before.'
        : 'Tap a puck to take a man off that event · tap an item to stop the whole item earning'}</div>`
      : '')
    + `</div>`
}

/** An item's NAME, as a toggle, for the mode (§2.1 item 5). Replaces the row's
 *  ordinary editable name box while the mode is on: the board is read-only for
 *  schedule editing in OIL mode, so the name has nothing else to do, and a
 *  disabled box cannot be tapped. */
export function oilItemCellHTML(di: any, item: string, name: any, cls: string): string {
  const txt = String(name || '').trim()
  /* PLAIN WORDS FOR A PLAIN FACT (step 10, D31). This used to say "This row has
     no identity yet", which is the app talking to itself about its own data. */
  if (!item) return `<span class="${cls} oilitem none" title="This row has not been saved yet — once the day is saved it can be switched on its own">${esc(txt)}</span>`
  /* AN EVENT THAT CAN NEVER EARN OFFERS NO SWITCH (Fable, 21 Sep 26). The switch
     used to be drawn on every row with an id, so an AVALON line, its desk, an SC
     spare, a cancelled row, an ⓘ row and a desk with no written times all read
     "Earns OIL — tap to stop this item earning" while sitting beside pucks that
     already said they earn nothing. Worse, on a published day a tap wrote a real
     decision, so the day grew an amendment for something that moves no OIL.
     An EMPTY ordinary row keeps its switch — put a man on it and he earns, and
     OIL7 says the switch covers later additions too. */
  if (!oilCapableItems(DAYS[+di] || {}, oilKeptVals(evOf(di))).has(item)) {
    /* A CLAIM ROW IS NOT AN INERT ROW, AND MUST NOT BORROW ITS WORDS (walk
       find, 22 Sep 26 — hand-pass finding 13). `oilCapableItems` is derived
       from the SCHEDULE walk, and a request's credit never goes through it:
       the requester is credited from his own answer (the input half) and D18's
       extras are each decided on their own puck. So a live claim's item is
       absent from the capable set for a reason that has nothing to do with
       being unable to earn — and the row was reading "Nothing on this row can
       earn OIL" directly beside a puck reading "Talisman earns half a day".
       Both sentences on screen at once, four rows of it on the everything-
       Saturday, contradicting each other about OIL.

       A landed request's row carries the INPUT's key (groundItemKey), so both
       the Personal Inputs echo and the ground row it landed on arrive here
       with `i:`. A claim that is genuinely dead — cancelled, ⓘ, taken off,
       or in a week that cannot be read — keeps the ordinary wording, because
       there it is true. */
    const claim = String(item).startsWith('i:')
      ? (evOf(di).inputs || []).find((i: any) => String(i.iid) === String(item).slice(2))
      : null
    if (claim && (claim.stand === 'active' || claim.stand === 'unlanded')) {
      /* AN INPUT FILED FOR ALL AVAIL / ALL HAS NO PUCK OF A MAN ON ITS ROW TO TAP ([INPUT-ALL-AVAIL]): the people behind
         it are in the window its count opens (D38), each starting where the filer's answer puts him (D711 (1)) */
      /* …and one TAKEN OFF the programme has no row and so no count to tap (walker B, 9 Oct 26: its Personal Inputs
         line still said "tap the count") — it says what is true of it */
      if (claimPh(claim) && !claimPeople(claim).length)
        return claim.acc === 'r'
          ? `<span class="${cls} oilitem none" title="This request is off the programme, so nobody earns from it">${esc(txt) || '&nbsp;'}</span>`
          : `<span class="${cls} oilitem none" title="This request follows the answer of whoever filed it — tap the count to switch one person">${esc(txt) || '&nbsp;'}</span>`
      /* ONE ANSWER FOR EVERYONE ON IT (owner D762) — it said "answered for each person on it" until step 3 of the
         one-rule build, which predates D762; and where the row holds named people AND a placeholder (D753, D755) the
         count is a door too */
      return `<span class="${cls} oilitem none" title="This request has one answer for everyone on it — tap a puck on this row${claimPh(claim) ? ', or the count,' : ''} to switch one person, not the row itself">${esc(txt) || '&nbsp;'}</span>`
    }
    /* A START AND NO END ([ALLAVAIL-OPEN-ROW], D360): not "nothing can earn" — it could, once it has an end. Its crowd is
       counted over an assumed hour; here, where OIL is decided, the admin is told none is worked out, and why. */
    if (openEndRows(DAYS[+di] || {}).some(r => r.item === item))
      return `<span class="${cls} oilitem none" title="${esc(OIL_OPEN_END)}">${esc(txt) || '&nbsp;'}</span>`
    return `<span class="${cls} oilitem none" title="Nothing on this row can earn OIL, so there is nothing to switch off">${esc(txt) || '&nbsp;'}</span>`
  }
  /* FIVE STATES, FIVE SENTENCES, SHIPPED WITH THE DEFAULTS RATHER THAN AT THE
     WORDING PASS (Fable R2-10). From this step the switch can be in more states
     than its two old titles could describe, and the wrong ones are not harmless:
     "Earns OIL — tap to stop this item earning" on an AVALON line that earns
     nothing would be the screen telling the admin something false about OIL,
     for the seven steps between here and the wording pass.

     MIXED is not a curiosity either (Fable S8): an SC shift holds MAIN seats
     that earn and SPARE seats that do not under ONE item address, and a duty
     row can hold a named man beside an ALL AVAIL. Neither "earns" nor "earns
     nothing" is true of that row. */
  const masked = oilItemMasked(di, item)
  const mark = oilItemMark(di, item)
  const st = itemState(DAYS[+di] || {}, evOf(di), item)
  const ttl = oilBlanketOn(di) ? 'Nothing on this day earns — the day blanket is on'
    : mark === 0 ? 'Earns nothing — tap to let it earn again'
      : mark === 1 ? 'Set to earn — tap to stop this item earning'
        : st === 'mixed' ? 'Part of this row earns — tap to make all of it earn'
          : st === 'off' ? 'This kind of event earns nothing — tap to make it earn'
            : 'Earns OIL — tap to stop this item earning'
  /* THE PAINT HAS TO CARRY AS MANY STATES AS THE WORDS DO (walk, 22 Sep 26).
     Above, five sentences. Below, there were two colours — green for earning,
     struck-out grey for switched off by hand — and everything that was not
     switched off by hand fell into the green. So an AVALON line, whose own
     tooltip reads "This kind of event earns nothing", was drawn in exactly the
     colour that means "this is earning". D24 says the four exempt kinds all
     start OFF; on screen they started green, which is the one thing the colour
     exists to say. Step 4 is what created the case — before it these kinds were
     skipped before the walk and drew no switch at all.
     `dflt` is off-by-default: quiet, not struck out, because nobody struck it
     out — it is a kind that has never earned, and one tap turns it on. */
  const cl = masked ? ' off' : st === 'mixed' && mark == null ? ' on mixed' : (st === 'off' && mark == null) ? ' dflt' : ' on'
  return `<span class="${cls} oilitem${cl}" data-oilitem="${esc(item)}" data-oilday="${+di}"`
    + ` title="${esc(ttl)}">${esc(txt) || '&nbsp;'}</span>`
}

/** WHY A CLAIM'S PUCK IS INERT, in the app's own words (Fable F5, 22 Sep 26).
 *  "Nothing measurable to earn from here" is true and useless when the reason is
 *  a scheduler's mark on ANOTHER day: a request that runs Friday into Saturday,
 *  cancelled on its Friday row, drew an inert puck on the Saturday and sent the
 *  scheduler looking round the Saturday, where there is nothing to find. So when
 *  the reason IS the one row, the row's own day and what was done to it are
 *  named. Everything else keeps the plain words — there is no row to name, and
 *  inventing one would be worse than saying little. */
/** A REQUEST THAT NEVER ASKS THE OIL QUESTION ([OIL-PERSONAL-PLACEHOLDER], phase 7) — its reason, or '' when the item
 *  is anything else. Since its placeholder's crowd is counted, the window's "Who earns OIL" half lists the men behind it
 *  — and "nothing measurable" beside a row with written times would send the scheduler looking for a missing time. The
 *  kind is the reason, so the kind is said: on each man's puck (inertWhy) and as the half's own hint (AvailWindow — the
 *  walk, walker A's O2: the hint invited a tap that could do nothing). Read off the ROW on the installed day (`srcType`,
 *  written with the row), so an issued face says what the record says; the live request only where an older row
 *  carries none. */
export function oilNoAskWhy(di: any, item: string): string {
  if (!item || !item.startsWith('i:')) return ''
  const iid = item.slice(2)
  if ((evOf(di).inputs || []).some((i: any) => String(i.iid) === iid)) return ''
  const g = ((DAYS[+di] || {}).ground || []).find((x: any) => x && x.src != null && String(x.src) === iid && !x.kept)
  const req = (INPUTS as any[]).find(r => r && String(r.iid || '') === iid)
  const type = (g && g.srcType) || (req && req.type)
  if (!g || !type || oilAsks(type)) return ''
  return inputEarnsNoOilWhy(type)
}
/** Why a request of a kind that never asks the OIL question earns nothing (D804, D778): leave and medical by their group,
 *  the rest (Personal, SANS availability) by their own name — a medical kind's own name ("medically down — no flying, may
 *  still work") does not read as a sentence. */
export function inputEarnsNoOilWhy(type: any): string {
  const meta: any = inpMeta(type)
  if (meta && meta.grp === 'leave') return 'leave earns no OIL'
  if (meta && (meta.grp === 'med' || meta.grp === 'upchit')) return 'a medical request earns no OIL'
  return `a ${String((meta && meta.name) || type).trim()} request earns no OIL`
}
/** What a tap on a placeholder's body says in the mode (the host's reading 1, put to him at his look): it is nobody, and
 *  the men behind it are switched in the window its count opens. */
export const PLACEHOLDER_WHY = 'the people behind it are switched in the window its count opens'
/** The placeholder's reason on its row (F3 of the Opus code read, 8 Nov 26): where nobody behind it can earn there, the
 *  window switches nobody, so it says the row's own reason in words already ruled — D360's for a row with no end, the
 *  kind's for a request that never asks (D804, D778) — and only otherwise where its men are switched. The day's switch
 *  and an event switched off say their own refusals before this (board.ts boardArmClick). */
export function placeholderWhy(di: any, item: string): string {
  if (item && openEndRows(DAYS[+di] || {}).some(r => r.item === item)) return inertWhy(di, item)
  return (item && oilNoAskWhy(di, item)) || PLACEHOLDER_WHY
}
/** A puck drawn elsewhere than oilSeatHTML that cannot earn on its row — a request that never asks (D804) — made inert
 *  in the mode as oilSeatHTML's are (D1783, D65): the same markup, its own puck kept as drawn, so nothing it looks like
 *  changes; only the tap now says why and picks nobody. */
export function oilInertWrap(person: any, why: string, inner: string): string {
  const p = (PEOPLE as any)[person]
  if (!p) return inner
  /* a placeholder here stands on a request that never asks, so nobody behind it earns: the kind's reason is true of it
     too, where "switched in the window" sent him to a window that switches nobody (F3 of the Opus code read) */
  const w = why
  return `<span class="seat oilpk inert" title="${esc(p.cs)} — ${esc(w)}" data-oilsay="${esc(inertSays(p.cs, w))}">${inner}</span>`
}
/** What a tap on an inert puck says (owner D1783): what the tap did, the man its subject, then the reason as a sentence. */
export function inertSays(cs: string, why: string): string {
  const w = String(why).trim()
  return `Nothing changed for ${cs}. ${w.charAt(0).toUpperCase()}${w.slice(1)}${/[.!?]$/.test(w) ? '' : '.'}`
}
export function inertWhy(di: any, item: string): string {
  /* (owner D1783, 8 Nov 26: "nothing measurable to earn from here" gave nothing to act on; it now says what is missing.
     True of every case that reaches it: a man is drawn inert here only where the day's own rules give him no span of
     work on this row — no written times, a cancelled or ⓘ row, a row not yet saved, or a request whose row no longer
     counts — the kinds that earn only when switched on (D24) carry a switch instead, and a day that cannot earn offers
     no OIL Earn at all.) */
  const plain = 'this row gives him no working hours to count OIL from'
  /* a row with a start and no end ([ALLAVAIL-OPEN-ROW], D360 — Fable's final read F1): the men behind its placeholder say
     the row's own reason, as the window's footer and the row's switch do — a tap on one of them copies this into the
     footer, and it used to replace D360's sentence with the generic one above */
  if (item && openEndRows(DAYS[+di] || {}).some(r => r.item === item)) return OIL_OPEN_END.charAt(0).toLowerCase() + OIL_OPEN_END.slice(1)
  if (!item || !item.startsWith('i:')) return plain
  const iid = item.slice(2)
  const inp = (evOf(di).inputs || []).find((i: any) => String(i.iid) === iid)
  if (!inp) return oilNoAskWhy(di, item) || plain
  const what = oilClaimWhat(di, inp) || 'request'
  const row = (INPUTS as any[]).find(r => r && String(inpId(r)) === iid)
  const when = row && row.date ? ` on ${String(row.date)}` : ''
  /* (the INPUT is cancelled, not its row — owner D760; it said "his Training's row … is cancelled" until step 4 of the
     one-rule build) */
  if (inp.stand === 'cx') return `his ${what}${when} is cancelled, so nothing is earned from it`
  if (inp.stand === 'info') return `his ${what}${when} is information only, so nothing is earned from it`
  if (inp.stand === 'gone') return `his ${what}'s row has been taken off the programme, so nothing is earned from it`
  if (inp.stand === 'elsewhere') return `his ${what}'s row is in a week that cannot be read, so nothing is earned from it until that week is opened`
  return plain
}

/** One PUCK inside the mode: the ordinary puck, glowing or not, wearing the
 *  man's figure for the day in place of his qualification letter, and tappable.
 *  A man the day measures NOTHING for (no written times, a cancelled row, a
 *  spare, AVALON/BB, an ⓘ row) carries no work at all, so he is drawn plain and
 *  inert — an allow is permission to count real work, never to invent it. */
export function oilSeatHTML(di: any, person: any, item: string, pk: (oil: any) => string): string {
  const p = (PEOPLE as any)[person]
  if (!p) return ''
  /* A PLACEHOLDER IS NEVER A SWITCH ([INPUT-ALL-AVAIL]; walker B of its check, 9 Oct 26). An input filed for ALL AVAIL /
     ALL carries the placeholder as its PERSON, and the request's own line under Personal Inputs draws that person's
     puck through here — so it came out as a man's switch: "ALL AVAIL earns nothing yet — tap to take him off this
     event". It is nobody, it is never credited (engine/oilev.ts oilEarnedWork), and a tap wrote a decision about
     nobody. Its puck is drawn; the men behind it are switched in the window its count opens. */
  /* A TAP ON A PUCK THAT CANNOT EARN SAYS WHY AND PICKS NOTHING (owner D1783, 8 Nov 26 — the pictures round's Q4, A). The
     reason used to live only in the hover title, so on a phone the tap picked the man and said nothing. Each inert puck
     now carries what its tap says — "Nothing changed for <callsign>." then the reason — read by board.ts boardArmClick;
     a puck under a mask carries which mask, the words being the refusals he already ruled (D845). */
  const says = (why: string) => ` data-oilsay="${esc(inertSays(p.cs, why))}"`
  if (isSpecial(person)) return `<span class="seat oilpk inert" title="${esc(p.cs)} — ${PLACEHOLDER_WHY}"${says(PLACEHOLDER_WHY)}>${pk(null)}</span>`
  const eligible = oilEligible(di, person, item)
  if (!eligible) return `<span class="seat oilpk inert" title="${esc(p.cs)} — ${esc(inertWhy(di, item))}"${says(inertWhy(di, item))}>${pk(null)}</span>`
  /* UNDER A MASK THE PUCK IS NOT A CONTROL. The old markup left it tappable and
     its title actively invited the tap — "tap to put him back on it" — while the
     tap could only destroy the decision the mask was hiding. It keeps the man's
     day figure, because he may still be earning from other events; what it loses
     is the tap target and the lie. */
  if (oilItemMasked(di, item)) {
    const why = oilBlanketOn(di) ? 'nothing on this day earns' : 'this event earns nobody'
    return `<span class="seat oilpk inert" title="${esc(p.cs)} — ${why}, so this cannot be changed here" data-oilmask="${oilBlanketOn(di) ? 'day' : 'event'}">`
      + pk({ on: false, amt: oilFigureFor(di, person, item) }) + `</span>`
  }
  const { on, amt } = oilPuck(di, person, item)
  let ttl: string
  if (on) {
    ttl = `${p.cs} earns ${amt === 'FO' ? 'a full day' : amt === 'HO' ? 'half a day' : 'nothing yet'} — tap to take him off this event`
  } else {
    /* the three OFF states are three different facts and must not share a
       sentence — see oilOffReason. "Not answered" is the one that used to read
       as a refusal while quietly costing a man his day. */
    const { why, what } = oilOffReason(di, person, item)
    const thing = what ? `this ${what}` : 'this event'
    ttl = why === 'unasked'
      ? `${p.cs} has not answered the OIL question for ${thing} yet — tap to put him on it`
      : why === 'declined'
        ? `${p.cs} answered No for ${thing} — tap to put him on it anyway`
        : why === 'denied'
          ? `${p.cs} was taken off this event — tap to put him back on it`
          /* THE FIFTH, and it is the one D24 exists for: he was never ON this
             kind of work, so "put him BACK on it" would be a lie about what the
             scheduler did. This is the spare standing by at home, the AVALON or
             BB line, the AVALON desk — and the owner's words for the way out are
             exactly this tap ("the admin can just easily click credit OIL"). */
          /* a man behind an input filed for ALL AVAIL / ALL: the answer is the FILER's, never his own (D711 (1)) */
          : why === 'filerNo'
            ? `${p.cs} — whoever filed ${thing} answered No to OIL; tap to credit him anyway`
            : why === 'filerUnasked'
              ? `${p.cs} — the OIL question for ${thing} has not been answered yet; tap to credit him`
          : why === 'never'
            ? `${p.cs} — this kind of event earns nothing by default; tap to credit him`
            : `${p.cs} earns nothing from this event — tap to put him back on it`
  }
  return `<span class="seat oilpk${on ? ' on' : ' off'}" data-oilp="${esc(String(person))}" data-oilitem="${esc(item)}" data-oilday="${+di}" title="${esc(ttl)}">`
    + pk({ on, amt }) + `</span>`
}

/** Is there anything for this man to earn from this item at all? Asked of the
 *  day's own rules (engine/oil.ts), with every decision lifted, so a `deny`
 *  cannot make a man look ineligible and strand him with no way back. */
export function oilEligible(di: any, person: any, item: string): boolean {
  const d = DAYS[+di]
  if (!d || !item) return false                            // no OIL address: a row with no id must never lend it hours
  const ev = evOf(di)
  if (!ev.earns) return false
  /* a claim-derived item is eligible when the claim itself is live — ONE body
     decides that, shared with the credit (oilInputEligible), so the mode can
     never offer a toggle on a claim the credit path has already ruled out. */
  // eslint-disable-next-line react-doctor/js-set-map-lookups -- each input's own short list of people, searched once for one man
  const inp = ev.inputs.find(i => inputItemKey(i.iid) === item && claimPeople(i).includes(String(person)))
  if (inp) return oilInputEligible(d, inp)
  /* D18's EXTRAS — the second man the scheduler stood on a claim's row. The
     fallback below asks `dayOilWork`, whose ground walk skips every `src` row
     whole, so he had no span tagged with the claim's item and came back
     ineligible: drawn inert, "nothing measurable to earn from here", no item
     and no switch — while `oilEarnedWork` was crediting him. Measured on the
     everything-Saturday: a man on NOTHING, dragged onto a landed Training row
     through the row's own drop zone, was credited HO and told he earned nothing.
     Same question, same body as the credit now (walk find, 22 Sep 26).

     Asked WITHOUT the decision: eligibility means "could this man earn from
     this item", and it must not move when somebody switches him off, or his
     puck would go inert and he could never be switched back on. */
  const claim = ev.inputs.find(i => inputItemKey(i.iid) === item)
  /* …since the one-rule build the men behind an input's own placeholder (its crowd, as the day wrote it down); a man
     on its row is IN the input, and was answered above. A block frozen before it is read by yesterday's rule. */
  if (claim && claim.win && oilInputEligible(d, claim) && (legacyClaim(claim)
    ? landedExtras(d, claim.iid, String(claim.person), ev.sent[item]).includes(String(person))
    : !!claimPh(claim) && (ev.sent[item] || []).map(String).includes(String(person)))) return true
  const work = dayOilWork(d, { expandAll: (win, it) => oilSentinelPeople(di, it, win), rv: oilKeptVals(ev) })
  return (work[String(person)] || []).some(w => String(w.item || '') === item)
}

/** THE WINDOW A GROUND ROW'S PLACEHOLDER IS RESOLVED AGAINST
 *  ([OIL-SEATS-CAN-EARN] step 6). A row that came from an accepted REQUEST takes
 *  the request's own window, never the row's: an all-day request lands a row
 *  with no times at all, so reading the row would leave its crowd undrawn on
 *  exactly the request that covers most of the day — the same trap Fable M6
 *  found on the credit side of D18's extras. Any other ground row answers null
 *  here and the caller uses the row's written times. */
export function oilClaimWin(di: any, src: any): [number, number] | null {
  const iid = String(src || '')
  if (!iid) return null
  const inp = (evOf(di).inputs || []).find((i: any) => String(i.iid) === iid)
  return (inp && inp.win) ? [inp.win[0], inp.win[1]] : null
}

/** Every person a ROW shows in the mode, in order: its named crew with any
 *  sentinel opened out into the real people it stands for (§2.1 item 6). */
/* THE ROW'S OWN PEOPLE — and since [ALL-AVAIL-WINDOW] (D38) a PLACEHOLDER STAYS
   A PLACEHOLDER HERE, in the earn mode as well as outside it.

   It used to expand: inside the mode a placeholder became the individual pucks
   of the men behind it, drawn along the row, each tappable to take one man off
   ([OIL-SEATS-CAN-EARN] step 7). That door was built for a real reason — step 5
   made those seats EARN, and crediting a crowd the scheduler cannot correct is
   worse than not crediting it. THE DOOR HAS NOT BEEN REMOVED, IT HAS MOVED: the
   counter chip now opens the window, and the window is where a man is switched
   off. That is what the owner asked for in D38 — the window replaces the
   in-row crowd as well as the bubble of names.

   It also removes a divergence rather than adding one: the WEEK never expanded
   a placeholder inline, so the board and the week drew the same row two
   different ways inside the mode. They agree now.

   What it still does is dedupe and drop an id the roster no longer holds, which
   is why the call sites keep calling it rather than reading `who` raw. */
export function oilRowPeople(di: any, whos: any[], item: string, _win?: [number, number] | null): string[] {
  const out: string[] = []
  const push = (id: any) => { if (id && (PEOPLE as any)[id] && out.indexOf(id) < 0) out.push(id) }
  for (const v of whos) push(whoId(v))
  return out
}

/* ---- the issued schedule's green edge, and the sentinel's summary --------- */

/** The OIL decoration an ordinary person's puck wears on the schedule (§2.10) —
 *  his figure for the DAY, shown on the events that COUNTED towards it (O-1,
 *  owner 21 Sep 26; see oilFigureFor). Null five days a week and on any day that
 *  earns nothing, so nothing is emitted at all and the printed schedule is
 *  byte-identical to before. */
export function oilBarOf(di: any, id: any, item?: string): { bar: 'FO' | 'HO' } | null {
  const a = oilFigureFor(di, id, item)
  return a ? { bar: a } : null
}

/** The ITEM a slot key belongs to — how a seat renderer, which knows only the
 *  key it is drawing, finds the row's OIL address. */
export function oilItemOfKey(di: any, key: any): string {
  const s = String(key || ''), c = s.indexOf(':')
  const d: any = DAYS[+di] || {}
  if (!s) return ''                                       // no seat address at all
  /* A FLYING SEAT: `di.wave.line.aircraft.seat`, the one key grammar with no
     prefix (slots.ts flyRef). It used to answer '' here, which was true of the
     only question then being asked — no sentinel is ever planted in a cockpit.
     Since O-1 the ordinary bar needs this address too, and answering '' would
     have silently stripped the green edge off every sortie and every SC shift,
     which is exactly the kind of row that earns a weekend day. The LINE is the
     item, the same address dayOilWork tags a flying span with.
     A CANCELLED ROW OF THE LINE HAS NONE (the look-back's R1-4, 28 Dec 26 — D4497, D1, D31): dayOilWork skips that row,
     but its puck was handed the whole line's address, so a man also on another row of the line wore the green edge on
     the cancelled one, and a tap there took away what the other row earned him. */
  if (c < 0) {
    const a = s.split('.')
    const w = (d.waves || [])[+a[1]], f = w && (w.formations || [])[+a[2]]
    const ac = f && (f.aircraft || [])[+a[3]]
    return f && !(ac && ac.cx) ? rowItemKey(f.rid) : ''
  }
  const p = s.slice(0, c), a = s.slice(c + 1).split('.')
  if (p === 'g') { const r = (d.ground || [])[+a[1]]; return r ? groundItemKey(r) : '' }
  if (p === 'a') { const r = (d.allhands || [])[+a[1]]; return r ? rowItemKey(r.rid) : '' }
  if (p === 'd') { const b = (d.dutywaves || [])[+a[1]], r = b && (b.rows || [])[+a[2]]; return r ? rowItemKey(r.rid) : '' }
  if (p === 's') { const r = (((d.sims || {})[a[1]]) || [])[+a[2]]; return r ? rowItemKey(r.rid) : '' }
  return ''
}

/** WHICH OF THE TWO ANSWERS IS THIS? (step 10, D37; D44.) Since the count
 *  shows on every day, the same puck can show two different numbers — the list
 *  the day WENT OUT with, and the list as things stand today. A number that does
 *  not say which is worse than no number, because the scheduler cannot tell
 *  whether he is reading a record or a live count.
 *
 *  ONE BODY, so the chip and the window cannot drift. They used to be two: the
 *  chip decided from the version it was drawn in, the tap's sentence decided
 *  from whether the day carried a frozen block. Both reached the same answer by
 *  different routes, which is the exact shape that once put a chip reading 27
 *  over a tap saying nobody was behind the puck. `oilwords.test.tsx` asserts the
 *  two share a vocabulary; this makes that structural rather than a coincidence.
 *
 *  The argument is the VERSION the chip was drawn in — empty means the working
 *  copy — because that is the fact both callers already hold. */
export const OIL_FROM_ISSUED = 'who was free when this day was issued'
export const OIL_FROM_LIVE = 'who is free as things stand now'
/* A PARKED PLAN IS NOT AN ISSUED DAY ([ALL-AVAIL-WINDOW], 23 Sep 26). A plan
   is kept WITHOUT a frozen membership (drafts.ts strips `oilev` as it parks the
   day), so its crowd is worked out now, against the plan's own rows — the live
   answer. Reading every version as "issued" put a false sentence on the chip's
   title and in the window whenever the board's plan selector showed a plan. */
export const oilFromWords = (ver: any) => (ver && !isDraftVer(ver) ? OIL_FROM_ISSUED : OIL_FROM_LIVE)
/** THE ASSUMED LENGTH, AS SAID ([ALLAVAIL-OPEN-ROW], D360): the Logic tab's "Assumed length, no end time" in words —
 *  "an hour" at its default, "2 hours", "90 minutes". */
export const openLenWords = (min: number) =>
  min === 60 ? 'an hour' : min % 60 === 0 ? `${min / 60} hours` : `${min} minutes`
/** WHAT THE ADMIN IS TOLD WHERE OIL IS DECIDED, about a row with a start and no end ([ALLAVAIL-OPEN-ROW], D360 — owner,
 *  28 Sep 26: "need to say something like no oil worked out due end time to the admin"). One wording for the window's
 *  "Who earns OIL" half and the row's switch in OIL Earn mode: its crowd is counted over an assumed hour, but nobody is
 *  credited from a guessed time (D31). */
export const OIL_OPEN_END = 'No OIL worked out — this row has no end time'
/** WHAT A DRAG IS TOLD INSIDE OIL EARN (ui/drag.ts — the day underneath does not move while a scheduler decides what it
 *  earns). "…deciding what it earns", never "what it pays": OIL is earned leave, not pay (D25) — the on-screen half of
 *  [OIL-WORDS], pinned with the Logic page's sentences by oilscreenwords.test.ts. */
export const OIL_NO_MOVE = 'Leave OIL Earn before moving anyone — the day cannot change while you are deciding what it earns'
/** A placeholder on a row the day could not count for — the "?" chip's title (D31: never a silent absence). Distinct
 *  from the older issued day's "?" (`unrecorded`). No start at all, or a start and end that measure nothing. */
export const OIL_NO_START = 'No start time — give it a time to count who can attend'
export const OIL_NO_LENGTH = 'It starts and ends at the same time — give it an end to count who can attend'
/** THE EVENT'S OWN WORDS, for the title bar of [ALL-AVAIL-WINDOW] (D38).
 *
 *  READ FROM THE MODEL, NEVER FROM THE PAGE. board.ts's `oilItemName` reads the
 *  name back off a `[data-oilitem]` cell, which is right for a history line —
 *  the mode has already drawn it there. It is WRONG here for two reasons: those
 *  cells exist only while the earn mode is on, and the window opens on any day
 *  with the mode off (the mode rule, 22 Sep 26); and the window outlives the row
 *  that opened it, because he goes on editing the schedule behind it.
 *
 *  Every kind of row the placeholder may land on is walked, because D33 lets it
 *  land nearly everywhere: a ground row, a Common Programme row, a duty desk, a
 *  sim row, and a flying line (refused today, but the engine keeps a belt for
 *  data that arrived by copy before the refusal existed — so it is walked here
 *  rather than assumed impossible). A claim is named by WHAT IT IS, never by
 *  what is drawn in its cell — hand-pass finding 14, which produced history
 *  lines like "Sidewinder earns nothing from SidewinderFO". */
export function oilItemLabel(di: any, item: string): { name: string, when: string, s: number | null, e: number | null, found: boolean, puck: boolean, cx: boolean, info: boolean, assumed: boolean } {
  const d: any = DAYS[+di] || {}
  const hhmm = (v: any) => { const t = String(v || '').replace(':', '').trim()
    return t.length === 4 ? `${t.slice(0, 2)}:${t.slice(2)}` : t }
  const span = (a: any, b: any) => { const x = hhmm(a), y = hhmm(b)
    return x && y ? `${x}–${y}` : x || y || '' }
  const dayLbl = shortYear(String(d.dt || d.dow || '').trim())
  /* THE EVENT'S WINDOW IN MINUTES, as well as its words: [ALL-AVAIL-WINDOW]
     asks whether it sits inside a crowd man's own brief or debrief (D38). An
     open end is left open rather than guessed — a row with no end time cannot
     be said to clash with anything, and inventing one would put a flag on a
     man for a clash that may not exist. */
  /* `f` — WHAT THE ROW ITSELF SAYS, so a list that cannot be worked out is
     explained by its real reason (Fable F1, 23 Sep 26): a placeholder still on
     the row (`puck`), a cancelled row (`cx`), an information-only row (`info`).
     The OIL walk skips all three, and the window used to call every one of them
     "no puck on this row any more" while the puck sat there behind it. */
  /* A START AND NO END ([ALLAVAIL-OPEN-ROW], D360, 28 Sep 26): the row's crowd is counted over the length the rest of
     the schedule assumes for it (oil.ts `openEndRows` — `open`, a sim its own), so the window is titled with THAT
     window and says it is assumed ("18:30–19:30 · no end time, an hour assumed"), and its flags measure the same one.
     It no longer reads "no usable start and end times" beside a count. A row with no start is still left open. */
  const out = (name: any, a?: any, b?: any, sm?: number | null, em?: number | null, found = true,
               f: { puck?: boolean, cx?: boolean, info?: boolean } = {}, open?: number) => {
    let w = span(a, b)
    const s0 = sm != null ? sm : parseHM(a)
    let e0 = em != null ? em : parseHM(b)
    const assumed = open != null && s0 != null && e0 == null
    if (assumed) { e0 = s0! + open!; w = `${span(a, hm24(e0))} · no end time, ${openLenWords(open!)} assumed` }
    const ww = s0 != null && e0 != null ? win(s0, e0) : null
    return { name: String(name || 'This event').trim() || 'This event',
             when: [dayLbl, w].filter(Boolean).join(' · '),
             s: ww ? ww[0] : null, e: ww ? ww[1] : null, found,
             puck: !!f.puck, cx: !!f.cx, info: !!f.info, assumed }
  }
  /* the OIL walk's own test for a placeholder: an id that resolves special */
  const sentOn = (vals: any[]) => vals.some(v => { const id = whoId(v); return !!id && isSpecial(id) })
  const flags = (r: any, vals: any[]) => ({ puck: sentOn(vals), cx: !!(r && r.cx), info: !!(r && r.info) })
  /* NOT FOUND is said, not guessed (Fable S14): the window outlives the row
     that opened it, and a row deleted behind it must read as GONE — never as a
     confident "0 available" under the old title. */
  const lost = (name: string) => out(name, '', '', null, null, false)
  if (!item) return lost('This event')
  /* A LANDED REQUEST IS READ FROM ITS LANDED ROW ON THE INSTALLED DAY — never
     from the live Inputs page (Astra 1 + Fable F2, 23 Sep 26, found by both).
     The row is part of the day, so an issued snapshot keeps the name and the
     times it went out with, while INPUTS is global and not frozen: reading it
     here retitled an issued window with TODAY's request, measured its flags
     over today's times, and called the row gone once the request was deleted —
     while the issued schedule still showed it. On the working copy the landed
     row is rebuilt from the live request on every edit, so the two agree.
     ITS WINDOW IS THE ONE ITS CROWD WAS RESOLVED OVER: the row carries the
     request's own times (acceptInput writes them), and a row with no usable
     times is an all-day request, whose crowd `inpWin` resolves over the whole
     day — so the flags and the membership measure one window. */
  if (item.startsWith('i:')) {
    const iid = item.slice(2)
    /* its row, never a `kept` one (a row brought back although the request could not stand there — oilev.ts landedRow) */
    const g = (d.ground || []).find((x: any) => x && x.src != null && String(x.src) === iid && !x.kept)
    if (!g) return lost('Request')
    const s0 = parseHM(g.str), e0 = parseHM(g.end)
    const timed = s0 != null && e0 != null && s0 !== e0
    return out(g.prog || 'Request', timed ? g.str : '', timed ? g.end : '', timed ? null : 0, timed ? null : 1439,
      true, flags(g, [g.who, ...(g.more || [])]))
  }
  for (const r of (d.ground || [])) if (r && groundItemKey(r) === item)
    return out(r.prog, r.str, r.end, null, null, true, flags(r, [r.who, ...(r.more || [])]), VCONF.openEnd)
  for (const r of (d.allhands || [])) if (r && rowItemKey(r.rid) === item)
    return out(r.prog, r.str, r.end, null, null, true, flags(r, [...whoArr(r), ...(r.more || [])]), VCONF.openEnd)
  for (const b of (d.dutywaves || [])) for (const r of ((b && b.rows) || []))
    if (r && rowItemKey(r.rid) === item) return out(r.role, r.str, r.end, null, null, true, flags(r, [r.id, ...(r.more || [])]), VCONF.openEnd)
  for (const k of Object.keys(d.sims || {})) for (const r of ((d.sims[k]) || []))
    if (r && rowItemKey(r.rid) === item) return out(`${String(k).toUpperCase()} · ${r.label || ''}`.trim(), r.str, r.end,
      null, null, true, flags(r, [r.p, r.w, ...(r.pax || []), ...(r.more || [])]), VCONF.simLen)
  for (const w of (d.waves || [])) for (const f of ((w && w.formations) || []))
    if (f && rowItemKey(f.rid) === item) return out([f.cs, f.msn].filter(Boolean).join(' · '), f.to, f.ld)
  return lost('This event')
}
/** WHAT THE HISTORY CALLS A REQUEST — the type's LONG name ("overseas duty"),
 *  or what was typed on an "Other" (hand pass finding 14, 21 Sep 26: a claim is
 *  named by what it IS, never by what is drawn in its cell). ONE body for the
 *  board's history line and the window's, so a switch made in either place
 *  reads the same a week later. '' when the item is not a request. */
export function oilRequestName(item: string): string {
  if (!item || !item.startsWith('i:')) return ''
  const r = (INPUTS as any[]).find(x => x && String(inpId(x)) === item.slice(2))
  const meta: any = r ? inpMeta(r.type) : null
  /* its own title first ([INPUT-OWN-TITLE], D716 (2)): a request the filer named is called that; an untitled one keeps
     the wording it had */
  return r ? String(inpKindTag(r) ? inpLabel(r) : ((meta && meta.name) || inpLabel(r) || '')).trim() : ''
}
/** WHAT THE HISTORY CALLS AN EVENT — ONE body for the board's line and the
 *  window's (Fable F5, 23 Sep 26: a switch made in the window on a sim row read
 *  "OFT · EP1" in History where the same switch from the board read
 *  "EP1"). Moved here from board.ts so the two can never name one row apart.
 *  A REQUEST by its long type name (oilRequestName). Anything else by the name
 *  the mode has drawn in its item cell, read back off the page — the board's
 *  reading since 21 Sep 26, and valid for the window too, because the earn
 *  switch exists only while the mode is on, and the mode lives on an open board
 *  that has drawn those cells. Matched by attribute so no key needs escaping. */
export function oilItemHistName(di: any, item: string): string {
  if (!item) return 'this event'
  const t = oilRequestName(item)
  if (t) return t
  if (typeof document === 'undefined') return 'this event'
  for (const el of Array.from(document.querySelectorAll(`[data-oilitem][data-oilday="${+di}"]`)))
    if ((el as HTMLElement).dataset.oilitem === item) return ((el.textContent || '').trim()) || 'this event'
  return 'this event'
}
/** THE SENTENCE A SWITCH OF ONE MAN LEAVES — in the history, on the board's
 *  toast and in the window's footer. One body, so a switch made in the window
 *  and the same switch made on the board can never be worded apart (Fable S7:
 *  the window's switch used to leave no history line at all). */
export const oilPersonSays = (cs: string, name: string, on: boolean) =>
  on ? `${cs} earns OIL from ${name} again` : `${cs} earns nothing from ${name}`
/** THE FOUR STATES OF A SENTINEL PUCK (§7.6, as the owner refined it: "if
 *  everyone in the all avail or all puck is granted OIL, it should be green").
 *  ALL / ALL AVAIL is not a person and cannot carry a person's figure — the men
 *  behind one puck can earn a full day, a half day and nothing at once. So:
 *
 *    behind the puck            the puck                  the count chip
 *    everyone a FULL day        full-height green bar      plain, `9`
 *    everyone HALF a day        half-height paler bar      plain, `9`
 *    nobody earns               no bar                     plain, `9`
 *    MIXED                      no bar                     green, `6 of 9 earn`
 *
 *  The mixed case is the BUILD's call, not the owner's — flag it if reopened. A
 *  mixed puck and an earns-nothing puck both wear no bar, so the CHIP is what
 *  tells them apart: green with a fraction means "some of these men earn", plain
 *  means none do. That beats inventing a third bar style for a state that has no
 *  single honest figure.
 *
 *  Returns null where the puck is not a resolved sentinel at all (a sentinel in a
 *  flying seat earns nobody anything, and the day's own rules never expand it). */
export function oilSentinelSummary(di: any, item: string):
  { bar: 'FO' | 'HO' | null; n: number; earn: number; earns: boolean; unrecorded?: true; nostart?: string } | null {
  const ev = evOf(di)
  if (!item) return null
  /* ON EVERY DAY NOW ([OIL-SEATS-CAN-EARN] step 9, D27). The count is a
     SCHEDULING fact — who would attend — and it used to exist only as a
     by-product of working out the credit, so five days a week the puck stood
     for nobody and this returned null. */
  const got = oilSentOf(ev, item)
  /* an ISSUED document written before membership was kept (OSE-T-02): it does
     not know, and nothing may be invented for it */
  if (got.state === 'unrecorded') return { bar: null, n: 0, earn: 0, earns: !!ev.earns, unrecorded: true }
  if (got.state === 'none') {
    /* A PLACEHOLDER ON A ROW NOBODY CAN BE COUNTED FOR ([ALLAVAIL-OPEN-ROW], D360; D31 — never a silent absence). A
       row with a start and no end is now counted (over its assumed length), so what is left here is a row with NO
       start, or one that starts and ends at the same minute: a "?" chip, its own state and its own words — never the
       older issued day's "?" — that opens the window on the row's reason. Asked of the row the chip is drawn on
       (DAYS[di] is the issued snapshot while an issued face is built, so the record's own row answers). A seat with
       no placeholder, a cancelled row and an ⓘ row stay chipless, as before. */
    const l = oilItemLabel(di, item)
    if (l.found && l.puck && !l.cx && !l.info && (l.s == null || l.e == null || l.e <= l.s))
      return { bar: null, n: 0, earn: 0, earns: !!ev.earns, nostart: l.s == null ? OIL_NO_START : OIL_NO_LENGTH }
    return null                                          // no puck on this seat: no chip, as before
  }
  const people = got.people
  /* a day that earns nobody anything has no figures to add up — the count is
     the whole of what it can honestly say */
  if (!ev.earns) return { bar: null, n: people.length, earn: 0, earns: false }
  /* measured ON THIS ROW, not across the man's day (O-3, re-examined under O-1).
     The chip used to count anyone earning ANYWHERE that day, so a row switched
     off could still read "1 of 45 earn". The owner left that alone only because
     the green bar meant the same thing; now that the bar is withheld on a row
     that gave a man nothing, the two agree again — and they must, because they
     sit on the same puck. */
  const amts = people.map(p => oilFigureFor(di, p, item))
  const n = people.length, earn = amts.filter(Boolean).length
  const all = (v: OilAmt) => n > 0 && amts.every(a => a === v)
  return { bar: all('FO') ? 'FO' : all('HO') ? 'HO' : null, n, earn, earns: true }
}

/* `oilSentinelList` LIVED HERE and is deleted with [ALL-AVAIL-WINDOW] (D38).
   It built the one-line string of names the count chip's tap used to toast —
   the "bubble of names" the owner called not intuitive. The window replaced it,
   and nothing in the app called this any more; only tests did, which is a
   function no user can reach being kept alive by its own coverage. Its two real
   assertions were not lost: the issued-versus-live read moved onto
   `oilSentinelPeople` (the one resolver, which the window calls), and the
   which-answer-is-this phrase became `oilFromWords` above, shared with the chip
   so the two cannot drift. See oilcount.test.tsx and oilwords.test.tsx. */
