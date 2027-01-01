/* THE TRACKER'S LOGIN SEAM, on its own so Raptor can reach it without loading
   the Tracker (7 Sep 26). Raptor's resetSession calls it at every login and
   logout — long before (and whether or not) the Tracker tab is ever opened.
   Importing core.js for that would drag the whole chart engine and its
   syllabus data (~280 KB) into Raptor's first download, which is exactly what
   the tab's lazy chunk exists to avoid. So it lives here, a few lines with no
   imports; core.js subscribes when it eventually loads.

   It carried a FILE LOCK from 7 Sep 26 (the owner's second word: everyone
   edits, "except the file portion which is admin only"), written from the
   login and the admin's view-as flip. SUPERSEDED 23 Sep 26 — D121: "For the
   tracker, admin and member should have the same access authority." The lock
   is gone; the Tracker reads no role, and the File menu is everyone's.

   What stays is the login SESSION. Undo is per login session and never
   reaches another user (owner, 13 Sep 26), so core.js ends its session on
   this signal — the history, the open windows and the modes the last person
   left. The [HUMAN-RETEST] walk (23 Sep 26, F10) found a member undoing the
   admin's mark through a history that had survived the logout. The file name
   is kept so the seam's one import path does not move. */
/* THE TRACKER'S ONE ADMIN GATE (owner D1014, 18 Oct 26 — narrows D121): the flex settings — their figures and their
   on / off switch (D1006) — are an admin's alone to change; everything else in the Tracker stays everyone's. So the
   Tracker reads ONE answer about the signed-in person again, "is he an admin?", and only for that. It crosses here,
   with no imports, for the reason the rest of this file does (Raptor's logout and store read this file, and must not
   pull the Tracker's chart engine in with it): Raptor's side (peoplewire.ts) hands in a function that
   asks Raptor's one permissions module (state/perms.ts) each time — the session can change under an open tab (logout,
   the admin's member view). The page seam wires it as its chunk loads, before the Tracker is first drawn, so nobody
   wired is only a unit test that never loads the page: the answer is yes, the same answer Raptor's side gives the
   headless engine (peoplewire.ts trackerAdminForTracker) — the standalone Tracker's reason, its one user being everyone,
   went with D1538 ([TRK-STANDALONE-LEFTOVERS], 5 Nov 26). The command gate still refuses a member's write inside Raptor (perms.ts
   COMMAND_OPS 'trk.flex' — a Setting, the admin's), so this is the screen's answer, never the only lock. */
let adminFn = null
export function setTrackerAdmin(fn) { adminFn = typeof fn === 'function' ? fn : null }
export function trackerIsAdmin() { if (!adminFn) return true; try { return !!adminFn() } catch (_) { return false } }

const sessionSubs = new Set()
export function endTrackerSession() { sessionSubs.forEach(f => { try { f() } catch (_) {} }) }
export function onTrackerSessionEnd(f) { sessionSubs.add(f); return () => sessionSubs.delete(f) }

/* ASK BEFORE A LOGOUT (owner, 23 Sep 26 — D129): logging out with unsaved chart
   edits asks Save / Discard / Stay first, so the next person on the browser
   never lands on someone else's half-done chart (the F10 fix had kept it waiting
   behind ✓ Save changes for whoever signed in next). Raptor's Logout awaits this
   BEFORE resetSession; core.js answers once it has loaded (a Tracker never
   opened has nothing unsaved). `show` brings the Tracker tab to the front first,
   so the question is asked over the chart it is about, whatever page the person
   pressed Logout on. Resolves true to log out, false to stay. */
let beforeLogout = null
export function onBeforeTrackerLogout(f) { beforeLogout = f }
export async function trackerMayLogOut(show) {
  if (!beforeLogout) return true
  try { return (await standing(Promise.resolve(beforeLogout(show)))) !== false } catch (_) { return true }
}
/* THE QUESTION STANDING (step KR-2 — the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §5 step 4): the
   sign-out's or a door's unsaved-edits question while it is asked, kept until it has settled WHOLE — its own clean-up after
   the answer included (core.js clears `switchAsking` in a `finally`) — so a door pressed while it stands can wait for it to
   be gone before asking its own (trackerSwitchAskAtDoor, below). Only kept: nothing that asks changes. */
/** @type {Promise<unknown> | null} */
let asked = null
/** @template T @param {Promise<T>} p @returns {Promise<T>} */
function standing(p) {
  asked = p
  const gone = () => { if (asked === p) asked = null }
  p.then(gone, gone)
  return p
}

/* ASK BEFORE A PICK TAKES THE TRACKER AWAY (multi-squadron batch 1's second half §16 D2′; his D2318, kept by D2395 — the
   drawing f2d): the Tracker follows the squadron picked, so a pick in the Schedules menu (or a bell tap) that moves his own
   pages off it would leave unsaved chart edits behind. So the pick
   asks first, the sign-out's question with its own words: "Save them before switching to 142?", Save them / Discard them /
   Stay. Asked WHERE HE IS — never jumping to the Tracker page first (core.js raises it over any page). Raptor's pick
   (state/pick.ts, state/belltap.ts) calls trackerSwitchAsk: null — nothing to ask (no Tracker loaded, no unsaved edit),
   the pick goes on at once; else a promise, true to go on, false to stay. core.js registers { needs, ask }. A pick of a
   squadron he only views asks too, where the Tracker is no longer offered (his D2637, D2381; which picks ask: state/pick.ts). */
let beforeSwitch = null
export function onBeforeTrackerSwitch(f) { beforeSwitch = f && typeof f.needs === 'function' && typeof f.ask === 'function' ? f : null }
/* would trackerSwitchAsk ask — asked of nothing, showing nothing (the ☰ menu's pick closes the menu first when it will:
   ui/Drawer.tsx, through state/pick.ts pickWillAsk) */
export function trackerSwitchNeeds() {
  try { return !!beforeSwitch && !!beforeSwitch.needs() } catch (_) { return false }
}
/* …AND BEFORE THE SWITCH TO THE MEMBER VIEW AND BACK (his D2627 A20; the guard rail's plan §4.4, step K5): asked always,
   both ways, wherever there are unsaved chart edits — on his own squadron too. `to` is what the question names: a pick
   hands the squadron's number ("…before switching to 142?" — byte for byte as before), the view switch "the member view",
   or "the admin view" with `back` ("…before switching back to the admin view?").
   `still` (G1-fix4 item 2 — the fourth reads' security S1, Fable F4): the caller's own "is this press still one that would
   go through", handed to the question and judged right after his answer, before Save or Discard acts — false is a Stay
   (core.js). Raptor's door helpers judge the same way before they close anything (leavewar/ui/sheetask.ts) */
/** @param {string} to @param {boolean} [back] @param {() => boolean} [still] */
export function trackerSwitchAsk(to, back = false, still = undefined) {
  if (!beforeSwitch) return null
  try {
    if (!beforeSwitch.needs()) return null
    return standing(Promise.resolve(beforeSwitch.ask(String(to), !!back, still)).then(v => v !== false, () => true))
  } catch (_) { return null }
}
/* …AS A DOOR THAT GOES THROUGH ASKS IT (step KR-2 — his D2825, which keeps this question and drops every refusal for open
   work; the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §5 steps 3b and 4). Two things can stand in
   the way of drawing the question, and each is open work the press goes through:
   - (3b) a box another of the Tracker's jobs asked (a name, a choice: core.js `dlg`) — its shade covers the bar, so the
     press came by the keys. Today the question is then silently not asked (core.js ask's `if (dlg) return false`). Here
     the job is ENDED and its box and every one queued behind it answered cancelled first (trackerCloseOpen('dlg') — the
     same closer a door's closing step calls), so an import does not take the cancelled answer as "Skip this one" and ask
     the next; then the question is asked over the page he is on. The box is gone even if he then answers Stay (the plan's
     reading R4);
   - (4) the question itself, already standing (a door pressed by the keys while it is up): that one is answered Stay —
     its own door then does nothing — and this press waits until it has settled whole, its clean-up included, before
     asking its own; so the flag that says the question is up is never cleared under the new question (the plan's
     reading R5).
   Resolves as trackerSwitchAsk does: null — nothing to ask; else a promise, true to go on. Since KR-3 the pick (state/pick.ts, behind its movesTrackerAway gate) and the
   view switch both ways (state/store.ts switchFrom) call it; since KR-4 the bell's door (state/belltap.ts enterForLine,
   through state/pick.ts trackerAtDoor) and the landing (state/store.ts landOwn) do too. */
let stayFn = null
export function onTrackerStay(f) { stayFn = typeof f === 'function' ? f : null }
/* (`still` — handed on to the question, as trackerSwitchAsk's: G1-fix4 item 2) */
/** @param {string} to @param {boolean} [back] @param {() => boolean} [still] @returns {Promise<boolean> | null} */
export function trackerSwitchAskAtDoor(to, back = false, still = undefined) {
  if (!beforeSwitch) return null
  if (asked) {
    const old = asked
    if (stayFn) { try { stayFn() } catch (_) { /* never stops a door */ } }
    /* (after that wait the press is judged before its own question is drawn: one that will not go through asks nothing) */
    return old.then(() => {
      if (typeof still === 'function' && !still()) return false
      const p = trackerSwitchAskAtDoor(to, back, still)
      return p === null ? true : p
    })
  }
  if (!trackerSwitchNeeds()) return null
  trackerCloseOpen('dlg')
  return trackerSwitchAsk(to, back, still)
}
/* …AND A DOOR THAT GOES THROUGH WITH NOTHING TO ASK OF ITS OWN (step KR-3 — a pick that leaves the Tracker where it is,
   state/pick.ts): a question another press left standing (the sign-out's or a door's) is answered Stay, as above — its own
   press then does nothing — and this press waits until it has settled whole before it goes on, so the earlier press never
   goes on after this one and nothing is left open at the entry. null — no question stands; else a promise, always true. */
/** @returns {Promise<boolean> | null} */
export function trackerStayStanding() {
  if (!asked) return null
  const old = asked
  if (stayFn) { try { stayFn() } catch (_) { /* never stops a door */ } }
  return old.then(() => true, () => true)
}

/* THE GUARD RAIL'S VIEW OF THE TRACKER'S WINDOWS (the guard rail's plan, docs/superpowers/plans/
   2026-11-25-msq-pick-guard-build1.md §3.1 "The Tracker's windows" — K1c): Raptor's guard (ui/guard.ts) answers "is anything
   open?" for a pick, the member-view switch and a bell line (his D2403, D2596, D2597). The Tracker's windows are known only
   inside core.js, which Raptor must not import (the head of this file), so core.js hands three answers over here, as it
   hands its switch question (above): what is open — each window state of its read-only table TRK_WINDOWS that is open, with
   whether it counts and whether it sits behind the phone's Flow chart tab (`behind: 'info'`); whether its unsaved-edits
   question is up (`trackerAsking`, the `trkask` row: drawn over whatever page he is on); and one closer for the windows
   that only show things (his D2597, D2654 E2, E4) — one by its id, or all of them. Never loaded: nothing open, nothing to
   close, no question. */
let windowsFn = null
export function onTrackerWindows(f) { windowsFn = typeof f === 'function' ? f : null }
/** each Tracker window open now — `{ id, counts, behind }` — or none while the Tracker is not loaded or not drawn */
export function trackerWindowsOpen() {
  if (!windowsFn) return []
  try { const w = windowsFn(); return Array.isArray(w) ? w : [] } catch (_) { return [] }
}
/* G1-1 — HOW MUCH EACH OF THE TRACKER'S FORMS HOLDS (his D3349, D3613 Q-A: "every window or row he fills in" — "Edit
   details", the event editor of Edit chart layout and the flex settings; the KR plan §16.3): one `{ boxes, always? }` a form
   open now — one box each of its fields typed or picked differently from how it opened — each form on its own (D3413,
   144 A). The Tracker hands its answer over as it loads; never loaded: none. Read by ui/guard.ts (the `trk` row's
   counts), never by the Tracker itself. */
let formFn = null
export function onTrackerFormCount(f) { formFn = typeof f === 'function' ? f : null }
/** the Tracker's forms open now, each its count — none while it is not loaded or no form of it is open */
export function trackerFormCount() {
  if (!formFn) return []
  try { const c = formFn(); return Array.isArray(c) ? c.filter(x => x && typeof x.boxes === 'number') : [] } catch (_) { return [] }
}
/* …AND WHICH WINDOW A COUNT IS (G1-2 — the card's second line names the form whose count asks: a fresh Fable's read of the
   names, "Back to the builder" 2): the TRK_WINDOWS id of the window that reported this very count (one of
   trackerFormCount's), so ui/guard.ts reads the name from that window and never from the first Tracker window on the page
   (Show All's, open under "Edit details", would be named instead). Never loaded: null. */
let formWinFn = null
export function onTrackerFormWindow(f) { formWinFn = typeof f === 'function' ? f : null }
/** the TRK_WINDOWS id of the window whose count this is — null if none of the open forms reported it */
export function trackerFormWindow(count) {
  if (!formWinFn) return null
  try { const w = formWinFn(count); return typeof w === 'string' ? w : null } catch (_) { return null }
}
/* G1-6b — "DISCARD WHAT YOU TYPED?" AT THE WAYS OUT OF THE TRACKER'S THREE FORMS (his D3413 140 A: "✕ and Escape ask on every
   window as a tap outside does … Cancel never"; D3613 121 A; the G1-6 brief's Revision 3 and its second Fable check, F7):
   "Edit details", "Edit poke-ball" and the flex settings ask first, at their surround (the flex settings' scrim), Escape and
   the flex settings' ✕ — never at Cancel or Save. The question is the app's, so the app hands its asker in here, the way it
   hands in "is he an admin?" above (ui/trackerdiscard.ts, loaded with the app); the Tracker calls it at those ways out
   (core.js closeAsking) with the window's TRK_WINDOWS id and the way's own control (the flex ✕), or none. null — nothing to
   ask (no form of that window holds two changed boxes, or nobody handed an asker in): close at once, in this same turn;
   else a promise, true for Discard. */
let discardAskFn = null
export function setTrackerDiscardAsk(fn) { discardAskFn = typeof fn === 'function' ? fn : null }
/** @param {string} win @param {Element | null} [at] @returns {Promise<boolean> | null} */
export function trackerDiscardAsk(win, at) {
  if (!discardAskFn) return null
  try { const p = discardAskFn(win, at || null); return p && typeof p.then === 'function' ? p : null } catch (_) { return Promise.resolve(false) }   // it could not be asked: the form stays, nothing typed is lost
}
/* ANY "DISCARD WHAT YOU TYPED?" CARD STANDING, WHICHEVER PRESS ASKED IT (the fix round's item 1, chat 325 — Astra's finding 1):
   a door's card (a squadron picked, the view switch, the bell, an Undo, Logout) as well as one the Tracker asked itself. The
   app hands its reader in here (ui/trackerdiscard.ts — ui/discard.ts discardStanding); the Tracker's Ctrl+Z and Delete stand
   aside while it says yes (core.js handleUndoKey, handleDeleteKey), so no chart step is made behind the question. No reader
   handed in (the Tracker alone, its own tests): false */
let cardStandingFn = null
export function setTrackerCardStanding(fn) { cardStandingFn = typeof fn === 'function' ? fn : null }
export function trackerCardStanding() { if (!cardStandingFn) return false; try { return !!cardStandingFn() } catch (_) { return false } }
let askingFn = null
export function onTrackerAsking(f) { askingFn = typeof f === 'function' ? f : null }
/** the Tracker's unsaved-edits question is up — asked by a pick or a sign-out, over whatever page he is on */
export function trackerAsking() { if (!askingFn) return false; try { return !!askingFn() } catch (_) { return false } }
let closeShownFn = null
export function onTrackerCloseShown(f) { closeShownFn = typeof f === 'function' ? f : null }
/** closes a Tracker window that only shows things, by its id — or, with none, every one open */
export function trackerCloseShown(id) { if (!closeShownFn) return; try { closeShownFn(id) } catch (_) { /* never stops a door */ } }
/* …AND THE CLOSER OF EVERY OTHER WINDOW (step KR — his D2825, 27 Nov 26: a door that goes through closes what is open, by
   its own way out, half-typed work dropped; the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §3's
   `trk` row, §5 step 3b). One closer, by its TRK_WINDOWS id or, with none, every window of the table that refuses: each by
   the function its own Close or Cancel calls in core.js. A question box asked by a job (a name, a choice — `dlg`) is ENDED
   first and then answered cancelled, it and every one waiting behind it, so a job that asks more than one question stops
   rather than taking the cancelled answer as "Skip this one" and asking the next. Never the unsaved-edits question a door
   itself asks (`trkask` — D2825 keeps it). No door calls it yet (KR-2's closing step will). Never loaded: nothing to close. */
let closeOpenFn = null
export function onTrackerCloseOpen(f) { closeOpenFn = typeof f === 'function' ? f : null }
/** closes a Tracker window that refuses a door, by its id — or, with none, every one open; a job's question ended first */
export function trackerCloseOpen(id) { if (!closeOpenFn) return; try { closeOpenFn(id) } catch (_) { /* never stops a door */ } }
/* …AND "EDIT CHART LAYOUT" LEFT OPEN, AT THE VIEW SWITCH THAT DOES NOT MOVE HIS PAGES (step KR-6 — his D2827 B, 27 Nov 26:
   it closes at the member-view switch on his own squadron too, as on another, where the Tracker's move closes it, D2654
   E3). The editor is a mode, not a window (TRK_WINDOWS' `counts: 'no'`), so no door's closer reaches it; state/store.ts
   enterRoleView calls this once the switch has gone through with his pages where they were. core.js leaves the editor by
   the very path "✓ Done editing chart" runs, dropping nothing. Never loaded: nothing to close. */
let endArrangeFn = null
export function onTrackerEndArrange(f) { endArrangeFn = typeof f === 'function' ? f : null }
/** leaves "Edit chart layout" if it is open, as its own Done does — nothing saved, nothing dropped */
export function trackerEndArrange() { if (!endArrangeFn) return; try { endArrangeFn() } catch (_) { /* never stops a door */ } }
