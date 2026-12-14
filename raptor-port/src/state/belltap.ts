/* THE BELL'S TAP ACROSS SQUADRONS — what a tap on the bell or on one of its lines does when the thing it is about belongs
   to another squadron than the page's (batch 1's second half, the plan
   docs/superpowers/plans/2026-11-22-multi-sqn-b1-second-half.md §7 item 5 (R9), §15 D3, §16 D3′; his D2325 — picture
   f9's words). Read by ui/topstate.ts bellTap / openNotice and by the bar's lit bell (ui/Shell.tsx); held by
   ui/msq-bell-tap.test.ts.
   - THE ACCESS ALERT (§15 D3): the bell is lit by unseen requests of the squadrons switched on in HIS bell
     (state/bellsqn.ts bellShows — a master admin's other squadrons off by default, D2198); a request of a squadron he
     switched off waits on that squadron's Waiting list and its Admin badges (accounts.ts waitingCount, the page's
     squadron's), never lighting the bell. accounts.ts accessAlert / unseenRequests keep every squadron of his: the seen
     mark (markRequestsSeen) is about what was on screen, not about the switch.
   - THE TAP (§15 D3): the newest such request; its squadron entered when it is not the page's own (below), then Admin →
     Users, the toast "1 waiting for access to 149" — the count of that squadron's Waiting list, the one he lands on.
   - A LINE OF ANOTHER SQUADRON (R9): entered first, only where his own pages may be that squadron's (perms.ts
     ownPageMayBe — a Plan holder of it, a master admin, his home); where they may not, the caller opens nothing (the line
     is only read — never his own squadron's page at that line's day, which would show the wrong war or a row not there).
   ENTERING IS NAVIGATION, NOT A COMMAND: nothing saved, the Undo list untouched (D148), by the one entry sign-in and
   midnight take (state/store.ts enterSquadron), an open Leave War window holding the war's step (state/typing-hold.ts).
   Phase 3's squadron menu routes its pick through the same entry; the pick's own question for unsaved Tracker edits
   (§16 D2′) is asked here too (night job 2, 23 Nov 26; since step KR-4 through the pick's own step, state/pick.ts
   trackerAtDoor), and an entry made here counts as his pick for the band of a window left open
   (state/typing-hold.ts enteredByPick).
   - THE SQUADRON NUMBERS on a line (lineSqn, lineHome, at the foot — night job 4, 23 Nov 26; since step BL1, his D2624,
     every line's own squadron and a named man's home, while more than one squadron is switched on): read by the bell's
     list. */
import { unseenRequests, currentAdminAccountId, waitingCount, type AccessRequest } from './accounts'
import { bellShows, bellShown } from './bellsqn'
import { me, pageUnit, ownPageMayBe } from './perms'
import { enterSquadron, ownPageRefused } from './store'
import { trackerAtDoor } from './pick'
import { refuse, closeOpen, passOf, askDiscardAt, type GuardOpts, type DiscardWhich } from './guard'
import { saveGoing, waitForSave } from './doorwait'
import { holdNow } from './typing-hold'
import { unitById, homeOn, todayIso } from './units'
import { lineUnit, isAcctNotice, type Notice } from './notices'
import { CURPAGE } from './view'

/** the unseen requests that light HIS bell — those of the squadrons switched on in it */
export function bellRequests(): AccessRequest[] {
  const pid = me()
  if (!pid || !currentAdminAccountId()) return []
  return unseenRequests().filter(r => bellShows(String(pid), r.unit))
}
export const bellAccessAlert = (): boolean => bellRequests().length > 0
/** the request a tap on the bell opens: the newest of those (ties: the later in the list) */
export function newestBellRequest(): AccessRequest | null {
  let best: AccessRequest | null = null
  for (const r of bellRequests()) if (!best || r.at >= best.at) best = r
  return best
}

export type LineEntry = 'here' | 'entered' | 'no' | 'asked' | 'refused'
/** bring the page to squadron `u` for a line or request about it: 'here' — his own pages already are `u`'s (or the line
 *  names none, stored before — D56); 'entered' — `u` entered; 'no' — his own pages may not be `u`'s; 'asked' — the
 *  Tracker's question for unsaved chart edits is up first (§16 D2′ — the menu's own question), or a save still going is
 *  waited for — one the door's own closing started among them: the caller stops, and `again` runs the tap once more after
 *  Save or Discard, or once the save has landed (nothing after Stay); 'refused' — the guard refused it, or what was open
 *  could not all be closed: the caller stops.
 *  THE BELL'S DOOR, A DOOR THAT GOES THROUGH (step KR-4 — his D2825; the KR plan §5; D2594, D2627 A9, A13, A20, D2838):
 *  nothing open refuses it — what is open closes and anything half typed is dropped, with no note; "Not saved" still
 *  refuses it, the Retry note under the pressed line ("…then press this line again.") or the bell ("…then press the bell
 *  again."). Its doors: a bell line ('line'), the lit bell and the bell's OIL tap ('bell'), the OIL list's card ('card' —
 *  `opts.skip` its own list, left open). In this order, the whole tap run again by `again` after anything that waited, so
 *  every check is made again then (§5 step 5):
 *  1. the squadron already his pages' → 'here'; one his pages may never be → 'no' (nothing asked: what such a tap then
 *     opens is the page door's to judge — state/store.ts setPage);
 *  2. "Not saved" → refused, nothing closed, nothing changed (state/guard.ts refuse — the one refusal left);
 *  3. a save still going → the doors' one wait (state/doorwait.ts);
 *  4. the Tracker (state/pick.ts trackerAtDoor — the pick's own step, shared, never copied): its question where the entry
 *     moves it, a box another of its jobs asked ended first; where it does not, a question another press left standing is
 *     answered Stay and waited for. Stay: nothing closed, nothing changed;
 *  6. what is open closed (state/guard.ts closeOpen, `opts.skip` left out) — the focused box left first while this
 *     squadron is still in view, so a box that saves as it is left saves here;
 *  7. a save that closing started → the same wait, then the tap again (landed: through; "Not saved": refused with the
 *     Retry note, what closed staying closed); a press meanwhile drops it, nothing said;
 *  8. the entry, as built. Nothing the caller would set is set before this answers: a caller sets what it sets only on
 *     'here', 'entered' or 'no'.
 *  "DISCARD WHAT YOU TYPED?" FIRST (G1-2b — his D3349: a bell line is one of the ways a form is lost; drawn and shown to him
 *  on card 154, 04a and 04b; the KR plan §16.2 step 3a): after 1–3, before the Tracker (4) — this question first, then the
 *  Tracker's (Q-I). A form the tap would lose holding enough → the card at the control pressed; 'asked'. Keep editing:
 *  nothing more, the line unread. Discard: `again` is handed his answer (the forms named, with any the press carried), and
 *  every other `again` hands back what the press already carries — so a tap run again after the Tracker's question, or a
 *  save it waited for, never asks twice (the G1-2b brief's Fable check F1). `loses` — the forms the tap loses: every form
 *  the closing closes ('all'), or with them a form only the page change after the entry loses ('signout' — Help's "Report
 *  a problem", his D3442 reading 6: the caller knows what its tap opens — tapLoses, below; F4).
 *  `valid` — THE WHOLE PENDING TAP, READ WITHOUT WRITING (G1-fix5 item 9 — Astra's read of fix round 4, finding 3): what the
 *  caller's tap, run again, would still open — the line still his and its input still there, the OIL question still his, the
 *  request still waiting. Judged with his right in the Tracker's `still`, so a target gone while "Save them before
 *  switching to …?" stands leaves the chart untouched (a Stay — before, "Discard them" dropped it, or "Save them" saved it,
 *  for a tap that then found nothing); and the tap is then run again, so its own first checks handle what is gone (an
 *  input's line: no squadron entered, his open work kept, the line read, "That input is gone" — his D3368). */
export function enterForLine(u: string | null | undefined, again?: (carried?: readonly string[]) => void, door = 'line', opts: GuardOpts = {}, loses: DiscardWhich = 'all', valid?: () => boolean): LineEntry {
  if (!u || u === pageUnit('own')) return 'here'
  if (!ownPageMayBe(u)) return 'no'
  if (refuse(door, u, opts)) return 'refused'
  if (saveGoing()) { waitThenAgain(again, opts.discard); return 'asked' }
  const d = askDiscardAt(opts, loses)
  if (d) { void d.go.then(go => { if (go && again) again([...(opts.discard ?? []), ...d.named]) }); return 'asked' }
  /* (the Tracker's question judges this door's own first check again right after his answer, before Save or Discard acts —
     his pages may still be the line's squadron: G1-fix4 item 2, the fourth reads' security S1. Before, his right gone while
     it stood, "Discard them" dropped the chart edits and the tap run again stopped at 'no') */
  const still = () => ownPageMayBe(u) && (!valid || valid())
  const ask = trackerAtDoor(u, still)
  /* (Save or Discard: the tap again, as before. A bell LINE answered as a Stay — his own, or because the target went
     meanwhile — with the target gone and his right kept: the line again too, so its own first check says what is gone and
     marks it read, nothing entered — his D3368. The bell's own taps and the OIL list's card simply stay: run again, a tap of
     the bell with nothing left to open would open the bell's list instead. His right gone: nothing, as before) */
  const sayGone = () => door === 'line' && !!valid && ownPageMayBe(u) && !valid()
  if (ask) { void ask.then(go => { if (again && (go || sayGone())) again(opts.discard) }); return 'asked' }
  if (!closeOpen(opts.skip ?? [], passOf(opts))) return 'refused'
  if (saveGoing()) { waitThenAgain(again, opts.discard); return 'asked' }
  enterSquadron(u, holdNow() === 'war', true)
  return pageUnit('own') === u ? 'entered' : 'no'
}
/* the doors' one wait, then the tap run again from its first check — never a wait of this door's own; the answer the press
   carries handed back with it */
function waitThenAgain(again?: (carried?: readonly string[]) => void, carried?: readonly string[]): void {
  void waitForSave().then(r => { if (r === 'go' && again) again(carried) })
}
/** what a bell tap loses beyond what the closing closes: a tap that opens a page other than the one shown loses that
 *  page's forms too (Help's "Report a problem" — his D3442 reading 6; the G1-2b brief's Fable check F4) */
export const tapLoses = (page: string | null | undefined): DiscardWhich => (page && page !== CURPAGE ? 'signout' : 'all')

/** the bell's tap on an access request: false when none lights his bell. The toast names the squadron landed on. Refused
 *  (its squadron's entry, or Admin through the page door where the squadron in view does not offer it): the tap was
 *  taken — true — Admin → Users not opened, no toast, the request still unseen and the bell still lit (B9).
 *  `open` — Admin → Users opened through the page door, handed the toast as what it runs once the page is there: since
 *  step KR-4 the page door can stop after its first ask passed (a save its closing started, then "Not saved"), and a
 *  stopped tap says no "waiting for access" (the brief's F2) */
/*  `carried` — his "Discard" answer, when the tap is run again after it (G1-2b — the Fable check F1): handed to the entry and
    to the page door's ask, whose kept press is the one the page door's landing then reads — and to `open` itself, as `o`
    (G1-5 — the brief's §6.3: the run again re-calls the same `open`, which never sees a new `carried`, so the page change it
    makes carries the answer from here, and a form already named is never asked about twice) */
export function openBellRequest(open: (then: () => void, o: GuardOpts) => void, toast: (s: string) => void, carried?: readonly string[]): boolean {
  const rq = newestBellRequest()
  if (!rq) return false
  requestTap(open, toast, rq, me(), carried, true)
  return true
}
/* THE TAP IS BOUND TO THE REQUEST PRESSED — ITS ID AND SQUADRON (G1-fix8 item 2 — his D2233; Astra's read of fix round 7,
   finding 3): every run again of the tap — after the entry's "Discard what you typed?" card, the Tracker's question, a save
   it waited for — is this same request's, judged first thing. Before, the run again picked the newest waiting request
   afresh: the 149 request he pressed answered while the card stood, Discard took the 142 request under the same answer —
   Help's report gone for a request he never pressed. Gone on a run again: nothing, as below (no `gone`) */
function requestTap(open: (then: () => void, o: GuardOpts) => void, toast: (s: string) => void, rq: AccessRequest, who: ReturnType<typeof me>, carried: readonly string[] | undefined, first: boolean): void {
  const again = (c: readonly string[] | undefined = carried) => { requestTap(open, toast, rq, who, c, false) }
  /* THE REQUEST STILL WAITING, AND HE STILL THE ONE WHO PRESSED — the tap's one "still stands", built once into its opts
     (G1-fix7 — the reads of fix round 6: Opus F2, Astra 2): judged after the Tracker's answer before it saves or drops the
     chart (G1-fix5 item 9, the entry's `valid`), and — riding in `o` to `open` — by the page door after its "Discard what
     you typed?" card or a wait (state/store.ts goneSince). Before, a request another admin answered while that card stood
     still took him off Help, the report gone, to say "0 waiting for access to 142". No `gone`: the bell pressed again
     with nothing left would open its list — he stays where he was, nothing said */
  const waiting = (): boolean => me() === who && bellRequests().some(x => x.id === rq.id && x.unit === rq.unit)
  if (!first && !waiting()) return
  const o: GuardOpts = { ...(carried ? { discard: [...carried] } : {}), still: waiting }
  const w = enterForLine(rq.unit, again, 'bell', o, tapLoses('admin'), waiting)
  if (w === 'asked' || w === 'refused') return
  if (ownPageRefused('admin', 'bell', o, again)) return
  open(() => {
    const here = pageUnit('own')
    const num = unitById(here)?.num ?? here
    toast(`${waitingCount()} waiting for access to ${num}`)
  }, o)
}

/** THE SQUADRON NUMBERS ON A BELL LINE (step BL1 of the guard rail's plan, §19.5 as the bell section's step-0 read states
 *  it — docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md "BL1 exactly"; his D2624: "whenever the bell shows
 *  more than one squadron, every line of a squadron wears its squadron number … whichever squadron is picked … with one
 *  squadron shown, no numbers"; D2638; the approved drawings e3d, e3h). Read by ui/topbits.tsx BellList, which draws them.
 *  - WHEN: only while his Show row has more than one squadron switched on (bellsqn.ts bellShown — "shows" is the Show
 *    buttons switched on, D2654 E9i). One switched on: AS BUILT, neither of these two numbers. For the line's own
 *    number that is his rule (D2624: "with one squadron shown, no numbers"). For a named man's HOME number it is the
 *    build's choice, taken from the section's page ("one squadron shown: no numbers at all"); his D3326 (5 Dec 26)
 *    rules the other way: Hunter's name wears his home number on Kestrel's one-squadron bell too, as his D2654 E6 has it.
 *    NOT YET BUILT: this code still draws no number there; the bell's next steps change it ([MSQ-S3-BELL]). A bell
 *    with one switched on, or none, or no Show row at all, is the bell as it was, the one mark it had kept
 *    (lineOtherSqn, below).
 *  - A LINE'S OWN (lineSqn): the number of the line's squadron (notices.ts lineUnit — its stamp; a line stored before
 *    reads as his home, D56) — his home's lines too, so nothing changes meaning at a pick. It was the lines of a squadron
 *    other than his home alone, until D2624. None on his own account's lines (§15 D5, D2319: "no squadron mark"): they
 *    are about him, not a squadron. None for a squadron no longer in the store (its number cannot be read).
 *  - A NAME'S HOME (lineHome): a line that carries a subject man — today a squadron's Plan line (`sqplan.who`) — whose
 *    squadron is another than the line's wears his home squadron's number after his name ("149 · Hunter 142 · Given
 *    Plan of 149", D2638, D2652 N1 a). Worked out HERE from the line's subject; the writer of the line adds no number to
 *    its words (the plan §21.3's contract with the Users section). His home is read on the LINE'S OWN DAY (the builder's
 *    call, named in the build report): the line says where he was when it happened, and does not change when he moves.
 *  `shown` — the squadrons switched on, where the caller has them already (the list asks once a draw, not once a line). */
export interface SqnMark { unit: string; num: string }
const numbersShow = (pid: string, iso: string, shown?: readonly unknown[]): boolean => (shown ?? bellShown(pid, iso)).length > 1
const markOf = (unit: string | null | undefined): SqnMark | null => {
  const num = unit ? unitById(unit)?.num : undefined
  return unit && num != null ? { unit, num: String(num) } : null
}
export function lineSqn(n: Notice, pid: string, iso: string = todayIso(), shown?: readonly unknown[]): SqnMark | null {
  if (isAcctNotice(n) || !numbersShow(pid, iso, shown)) return null
  return markOf(lineUnit(n))
}
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
export function lineHome(n: Notice, pid: string, iso: string = todayIso(), shown?: readonly unknown[]): SqnMark | null {
  if (isAcctNotice(n) || !numbersShow(pid, iso, shown)) return null
  const p: any = (n.what || [])[0]
  const who = p && p.k === 'sqplan' && p.who != null ? String(p.who) : ''
  const u = lineUnit(n)
  if (!who || !u) return null
  const home = homeOn(who, typeof n.day === 'string' && ISO_DAY.test(n.day) ? n.day : iso)
  return home && home !== u ? markOf(home) : null
}
/** WITH ONE SQUADRON SWITCHED ON, OR NONE, A LINE FROM ANOTHER SQUADRON KEEPS THE MARK IT HAD — for every person, with
 *  a Show row or without one. D2624's rule is about a bell that shows more than one squadron; the rest is "as today" —
 *  the bell before step BL1 — where a line of a squadron that is not his home says which squadron it is from, the grey
 *  number after its name (his D2202: "each line shows which squadron it is from"; picture p3b). Such a line still reaches
 *  him: an input he is named in stays on his bell whatever Show says (notices.ts noticeLive) — Ranger, 142's member with
 *  no Show row, named in a 149 input; Hunter or Saber with 149 switched off, the same. Never in the column, never
 *  coloured.
 *  WHY IT ASKS THE SQUADRONS SWITCHED ON, NOT THE SHOW ROW (chat A282's fix round 1 — the Opus reader's finding 1, the
 *  Fable reader's B1): step BL1 kept this mark only for a man with no Show row, so Hunter's 149 line lost its number the
 *  moment he switched 149 off and read exactly like a 142 line, while Ranger's identical line kept its "149".
 *  THE ONE SQUADRON SHOWN wears none ("with one squadron shown, no numbers", D2624): with 149 alone switched on, 149's
 *  lines are bare, as step BL1 built it. A line about himself from his HOME, listed there beside them, wears none
 *  either — it wore none before the step, and nothing of his says otherwise: left as it stands, a question put to him in
 *  the fix round's report. `shown` — the squadrons switched on, where the caller has them. */
export function lineOtherSqn(n: Notice, pid: string, iso: string = todayIso(), shown?: readonly { id: string }[]): SqnMark | null {
  if (isAcctNotice(n)) return null
  const on = shown ?? bellShown(pid, iso)
  if (on.length > 1) return null
  const u = lineUnit(n)
  if (!u || u === homeOn(pid, iso) || (on.length === 1 && u === on[0]!.id)) return null
  return markOf(u)
}
/** the number a line wears for its own squadron, as words — lineSqn's, or the kept mark of a bell with one squadron
 *  switched on or none; for a reader that needs no squadron id */
export function lineSqnMark(n: Notice, pid: string, iso: string = todayIso()): string | null {
  return (lineSqn(n, pid, iso) ?? lineOtherSqn(n, pid, iso))?.num ?? null
}
