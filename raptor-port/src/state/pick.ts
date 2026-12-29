/* THE PICK — the Schedules menu's one act (ui/SquadronMenu.tsx; the second-half plan §3 item 3): the squadron picked comes
   into view, every page that follows it with it, through state/store.ts enterSquadron — the path sign-in and midnight
   take (an open Leave War window holds the war's step, state/typing-hold.ts). Navigation, not a command: nothing saved,
   the Undo list untouched (D148).
   UNSAVED CHART EDITS ARE ASKED ABOUT FIRST (§16 D2′; his D2318, kept by D2395 — the drawing f2d): the Tracker follows the
   squadron picked, so a pick that moves his own pages off it (state/perms.ts ownPageIfPicked) would take it away from
   those edits. The Tracker asks "Save them before switching to 142?" — Save them, Discard them, Stay — where he is
   (tracker/role.js trackerSwitchAsk); the pick goes on only after Save or Discard. With nothing to ask the pick is made at
   once, as before.
   A SQUADRON HE ONLY VIEWS ASKS TOO (his D2637): his own pages stay his squadron's there, but while it is picked he is
   offered only its View-only Sched and Help (D2381), so the Tracker holding the edits is out of reach until he picks his
   own back. The same question, from the top bar and the ☰ menu alike. The member-view switch is not a pick: it comes
   through state/store.ts switchRoleView, never here.
   NOTHING OPEN REFUSES IT (his D2825, step KR-3): what is open closes at the pick and anything half typed is dropped, with
   no note; "Not saved" still refuses it (D2594). A FORM WITH TWO OR MORE BOXES CHANGED IS ASKED ABOUT FIRST (his D3349 —
   steps G1-2a, G1-2b): "Discard what you typed?" at every press (step 3a below). Four presses reach this door: the top bar's list, the ☰ menu's list,
   Admin → Users' "Edit on 142 →" (ui/UsersPanel.tsx editOnPress) and Admin → Squadrons' "Make an admin on 150 →"
   (ui/SquadronsPanel.tsx makeAdminOn). */
import { UNIT } from '../engine/unitview'
import { enterSquadron, notify } from './store'
import { holdNow } from './typing-hold'
import { trkUnitNow, ownPageIfPicked, ownPageMayBe, readableUnits } from './perms'
import { unitById, todayIso } from './units'
import { trackerSwitchAsk, trackerSwitchNeeds, trackerSwitchAskAtDoor, trackerStayStanding } from '../tracker/role.js'
import { refuse, refusalAt, type GuardOpts } from './guard'
import { saveGoing, waitForSave, dropDoorWait, closeThenEnter, discardFirst } from './doorwait'

/* the pick would move the Tracker off the squadron it is on — his pages leave it, or it is held there for chart work while
   his pages are elsewhere (the member view, D2395) — or bring up a squadron he only views, where the Tracker is not
   offered (D2637, D2381). The bell's entry never reaches the last: it stops first at a squadron his own pages may not be
   (state/belltap.ts enterForLine). */
/* the squadron picked is still his to read today — asked first in every step of the door that may have waited (the card's
   wait, a save's, the Tracker's question — inside it, before Save or Discard acts: trackerAtDoor's `still`, G1-fix4 item 2):
   his right may go meanwhile (another admin takes his Plan of it), and a pick he
   may no longer make must ask nothing, close nothing and drop nothing (G1-6d, G1-fix2 item 11, G1-fix3 item 1 — the
   security reads of chat 325) */
function mayRead(u: string): boolean {
  return readableUnits(todayIso()).includes(u)
}
/* THE PRESS'S OWN "STILL STANDS", JUDGED WITH HIS RIGHT (G1-fix8 item 1 — his D2233; Astra's read of fix round 7, finding 2):
   a pick that goes on to open something on the squadron picked — "Edit on 142 →", a man's whole row there — hands the pick
   its own `still` (state/guard.ts GuardOpts: the man still that squadron's, the admin still its admin), and the pick judges
   it wherever it judges mayRead: after the card's wait, a save's, inside the Tracker's question before Save or Discard
   acts, and before anything closes. Before, his move landing while "Discard what you typed?" stood, Discard closed the
   other form and picked 142, and only the landing then found no row to open. False: nothing is asked, closed or picked,
   and its `gone` runs (the page drawn again, so its own judging closes the row and says its one note) */
const stands = (u: string, opts: GuardOpts): boolean => mayRead(u) && (!opts.still || opts.still())
/* true — the press stops here: his right gone (silent, as built), or its own `still` false (its `gone` run) */
function goneNow(u: string, opts: GuardOpts): boolean {
  if (!mayRead(u)) return true
  if (!opts.still || opts.still()) return false
  opts.gone?.()
  return true
}
function movesTrackerAway(u: string): boolean {
  const bound = trkUnitNow()
  return !!bound && (ownPageIfPicked(u) !== bound || !ownPageMayBe(u))
}
/** the Tracker's question before an entry of `u`, asked the way a door that refused for open work asked it: null —
 *  nothing to ask (no Tracker loaded, the entry leaving his pages on it with the Tracker still offered, no unsaved edit);
 *  else a promise, true to go on. NO CALLER SINCE STEP KR-4: the pick and the bell's door (state/belltap.ts enterForLine)
 *  both ask as a door that goes through (trackerAtDoor, below). KR-5's Part A left it; whether it goes is decided when
 *  G1-1 is built (KR-5 brief, Part B) */
export function askBeforeEntering(u: string): Promise<boolean> | null {
  if (!movesTrackerAway(u)) return null
  return trackerSwitchAsk(String(unitById(u)?.num ?? u))
}
/** would a pick of `u` be refused by the guard — asking nothing, saying nothing. Since his D2825 (step KR-3) only "Not
 *  saved" refuses a pick (D2594): the ☰ menu reads it before it touches its own list, so a refused pick closes the menu
 *  and the Retry note stands at the foot (his D2627 A16; the plan §4.3) */
export function pickRefused(u: string): boolean {
  return u !== UNIT && !!refusalAt('pick', u)
}
/** would a pick of `u` ask that question first — asking nothing (the ☰ menu closes itself first when it will, so the
 *  question is not drawn under its panel: ui/Drawer.tsx — the walk of 23 Nov 26, F2). A pick refused for "Not saved" asks
 *  nothing: it is refused before the question (the KR plan §5 step 2); nor does a pick of a squadron he can no longer read,
 *  which stops before it (mayRead, below — G1-fix3 item 1), so the ☰ menu is not closed for a question never asked */
export function pickWillAsk(u: string): boolean {
  return u !== UNIT && mayRead(u) && !refusalAt('pick', u) && movesTrackerAway(u) && trackerSwitchNeeds()
}

/* THE ENTRY — the door's last step (the KR plan §5 step 8): the squadron entered, as built. What was open has been closed
   just before it, in the same run (state/doorwait.ts closeThenEnter → state/guard.ts closeOpen — the windows that only
   show things and Logic's and Quals' edit modes among them, D2596, D2597, D2627 A4), so a Stay or a refusal has closed
   nothing. The war's hold is still asked as a belt: the closing leaves no war sheet open (D4 holds it). */
function enterPicked(u: string): void {
  enterSquadron(u, holdNow() === 'war', true)
  notify()
}
/* THE TRACKER'S PART OF THE DOOR (the KR plan §5 steps 3b and 4). A pick that moves the Tracker asks its question as a door
   that goes through asks it (tracker/role.js trackerSwitchAskAtDoor): a box another of its jobs asked is ended first, and
   a question already standing is answered Stay and waited for whole before this one is asked. A pick that leaves the
   Tracker where it is asks nothing of its own, but a question another press left standing (raised before, this press made
   by the keys — its shade covers the bar) is answered Stay and waited for all the same: the earlier press never goes on
   after this one, as a press waiting for a save is dropped by the next (state/doorwait.ts); and nothing stays open at the
   entry (the KR plan §5 step 6d). Shared with the bell's door (state/belltap.ts enterForLine — step KR-4, never a copy of
   its own).
   …ITS QUESTION HANDED THE PRESS'S OWN `still` (G1-fix4 item 2 — the fourth reads' security S1, Fable F4): judged inside the
   Tracker right after his answer, before Save or Discard acts — a press that no longer stands is a Stay. The pick's: the
   squadron is still his to read (mayRead); the bell's door hands its own (state/belltap.ts — his pages may still be the
   line's squadron). Before, his right taken while this question stood, "Discard them" dropped his chart edits and the pick
   then stopped at afterAsk — the edits gone for a pick that never happened */
export function trackerAtDoor(u: string, still: () => boolean = () => mayRead(u)): Promise<boolean> | null {
  if (movesTrackerAway(u)) return trackerSwitchAskAtDoor(String(unitById(u)?.num ?? u), false, still)
  return trackerStayStanding()
}
/* THE PICK'S DOOR (his D2825 — the KR plan §5; D2594, D2627 A9, A13, A20, D2838). In this order, each check made again after
   anything that waited:
   1. the squadron already in view → nothing, as today;
   2. "Not saved" → refused with the Retry note by the control (ui/guardnote.ts), nothing closed, nothing changed — the one
      refusal left (the guard's ask: ui/guard.ts guardAsk, which since step KR-4 refuses every door for that alone);
   3. a save still going → wait for the saver's own answer (state/doorwait.ts — never a timer of the door's own, D87), then
      start again from 1: landed, it goes on; "Not saved", 2 refuses. Dropped by his next press;
   4. the Tracker (trackerAtDoor, above): its question about unsaved chart edits — Stay, and nothing more is closed or
      changed;
   5. after Save or Discard, 1 to 3 again;
   6. what is open closed (state/guard.ts closeOpen): the focused box left first while this squadron is still in view, so a
      box that saves as it is left saves here and one that refuses its value drops it silently; then every window, row,
      form and Leave War sheet by its own close, half-typed work dropped, no note;
   7. a save that closing started → the same wait: landed, 1 and 2 once more, then the entry; "Not saved", refused with the
      Retry note, the squadron unchanged, what closed staying closed; a press meanwhile drops it, nothing said;
   8. the entry (enterPicked).
   With no save going and no question to ask the pick is synchronous, as today: UNIT has changed when this returns. */
/* EVERY PRESS OF THE PICK ASKS "DISCARD WHAT YOU TYPED?" (step 3a, doorwait.ts discardFirst — his D3349): the top bar's list
   (G1-2a, G1-0's drawing), the ☰ menu's list and Admin → Users' "Edit on 142 →" (G1-2b — drawn and shown to him on card 154,
   01 and 06). "Edit on 142 →" asks only for another form open on the page: the short row it sits in holds one choice at most,
   so it never asks by itself (the placements' fact 1) */
export function pickSquadron(u: string, opts: GuardOpts = {}): void | Promise<void> {
  /* a press of a door drops a press still waiting for a save (the plan's reading, named for him) */
  dropDoorWait()
  return pickFrom(u, opts)
}
function pickFrom(u: string, opts: GuardOpts): void | Promise<void> {
  if (u === UNIT) return
  /* a squadron he can no longer read (his right gone while the card stood) stops here, before the Tracker is asked about
     it (G1-fix3 item 1 — the third reads' security S1: it asked "…switching to 149?" and its Discard dropped his edits) */
  if (goneNow(u, opts)) return
  if (refuse('pick', u, opts)) return
  if (saveGoing()) return waitForSave().then(r => { if (r === 'go') return pickFrom(u, opts) })
  /* 3a — his question first; Discard → the whole order again, carrying the answer (step 5) */
  const discard = discardFirst(opts)
  if (discard) return discard.then(o => { if (o) return pickFrom(u, o) })
  const ask = trackerAtDoor(u, () => stands(u, opts))
  if (!ask) return closeThenPick(u, opts)
  /* (a Stay — his own, or the question's because the press no longer stood: there its `gone` runs, as after every wait) */
  return ask.then(go => { if (go) return afterAsk(u, opts); goneNow(u, opts) })
}
function afterAsk(u: string, opts: GuardOpts): void | Promise<void> {
  if (u === UNIT || goneNow(u, opts) || refuse('pick', u, opts)) return
  if (saveGoing()) return waitForSave().then(r => { if (r === 'go') return afterAsk(u, opts) })
  /* (3a again, for a form at risk the answer it carries does not name — one opened while the Tracker asked) */
  const discard = discardFirst(opts)
  if (discard) return discard.then(o => { if (o) return afterAsk(u, o) })
  return closeThenPick(u, opts)
}
/* steps 6 to 8: `opts` (the rows a press leaves open, the answer it carries) travels with the one press the whole way */
/* …and its own last check that the squadron is still his to read (G1-6d — the security read of chat 325): the card's wait
   (step 3a) or a save's lets his right go meanwhile — a Plan of it taken — and the pick must not enter a squadron he can no
   longer read, never leaning on the midnight re-entry check to move him home after (state/msq-guard-pick-rights.test.tsx) */
/* …ASKED BEFORE THE CLOSING TOO (G1-fix2 item 11 — the second reads' Opus F6): asked only in the closing's last step, a pick
   refused for rights had already closed every open window and one-box form, which close only at a door that goes through
   (ui/guard.ts closeOpen), for a pick that never happened. Now a squadron he can no longer read stops the pick here, before
   anything closes; the check in the last step stays, for a right lost during a save the closing waits for. (Silent, as
   the last step's check is: a note saying why is his call) */
function closeThenPick(u: string, opts: GuardOpts): void | Promise<void> {
  if (goneNow(u, opts)) return
  return closeThenEnter(opts, () => u === UNIT || refuse('pick', u, opts) || goneNow(u, opts), () => enterPicked(u))
}
