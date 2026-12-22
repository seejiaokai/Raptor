/* THE ONE LOGOUT — the top bar's button (Shell), the phone drawer's and the
   access screen's "Sign out" all come here, so a question that must come first
   cannot be missed by one of them. The Tracker is asked before the session ends
   (owner, 23 Sep 26 — D129): unsaved chart edits get Save / Discard / Stay, over
   the Tracker tab — last of the questions, after any Discard card and after
   Selected days has saved its words (D4331). resetSession stays the one
   session-change path (state/store.ts). Resolves false on Keep editing, on Stay,
   or when Selected days is waiting after a refused save (D4276); and always in
   the Power Apps build, which has no sign-out of its own (signOut, below).

   SIGN-OUT RELOADS THE PAGE (multi-squadron batch 1, step 2 — plan §3.4). With two units the memory holds more than one
   person's world: the unit in view's week and settings, the other units' saved weeks and planning calendars kept this
   session, every screen's own memory. resetSession puts the unit in view back to the boot unit and clears the session,
   but a reload is the one step that leaves nothing of the last person's units behind for the next one at this browser.
   The questions come first and the session ends after them; then every save still queued is sent, and only then the
   page reloads. While a save is still waiting (it failed, or the browser refused it) the page is NOT reloaded: on an
   iPhone a reload would lose it unasked (storage/savewait.ts), so the session is ended and the failed-save band stays up
   with its Retry, as it does anywhere else — the reload is owed, and comes once the save lands (oweReload).
   The reload is a seam so the unit tests, which run with no page to reload, can see that it is called and in what order. */
// eslint-disable-next-line react-doctor/no-flush-sync -- Selected days (the drag window) must be off the page before the very next step asks whether it closed: left to React's own time it would still read as open, and Logout would stop as if its words had been refused (signOut, D4331). state/guard.ts closeWarPicked may not import React, so it is handed over from here
import { flushSync } from 'react-dom'
import { resetSession, notify, setPage } from '../state/store'
import { trackerMayLogOut } from '../tracker/role.js'
import { flushSaves, saveSending, saveWaitingOrSending, onSavesLanded, onlyDocWritesWaiting } from '../storage/savewait'
import { SESSION } from '../state/auth'
import { pageOffered } from '../state/perms'
import { noteKeptName } from './signinhold'
import { askDiscardAt, closeWarBidsOnSignOut, closeWarPicked, warPickedOpen, whileLeavingBy } from '../state/guard'
import { guardRow, formsAtRisk, closeNamedForm, closeAsADoor, GUARD_ROWS } from './guard'
import { toastLeftMs, toastShowing, keepToast, hushToast } from './toast'
import { docWarning, whoKey } from '../state/docs'

let reloadPage: () => void = () => { window.location.reload() }
/** replace the page reload (tests); returns the one it replaced */
export function setReloadSeam(fn: () => void): () => void { const prev = reloadPage; reloadPage = fn; return prev }

/* G1-3 — "DISCARD WHAT YOU TYPED?" AT LOGOUT (his D3349, D3413 138 A; D2592's order — one question at a time, never one over
   the other — as his D3436 narrowed it; the G1-3 brief, docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md, its
   Revisions 2, 3 and 3a). The ask sits HERE, inside the one Logout, so no press of it can miss it (the brief's F6):
   (a) ONE card for every counted form — a sign-out loses them all — the Input window named on its grey line with anything
       else half typed, never the window's own question first (his D3436, card 148 A; drawn: round three's picture 03, the
       window in front named first). It counts at one change (his D3413 141 A), so the window alone asks too. Its own
       question stays at its ✕ and at another input opened over it; at Logout it is never asked. The card hangs from the
       Logout pressed (round two's picture 02, on the top bar and in the ☰ menu). Keep editing: he stays signed in, nothing
       changed. Past the card, or where none was due, Selected days saves its words and closes before anything else goes
       (D4331);
   (b) Discard: every form the card named is closed, each by its row's own quiet close (his D3413 144 A, "Discard closes every
       open form"; his D3436 for the Input window — its row's close is its Cancel, never its ✕, which asks), then an
       UNCHANGED Input window is closed with no question, card or no card (ruled D3442, card 154's reading 12) — so it never
       stands over the Tracker's question — and, after a Discard, every other open form with it;
   (c) the Tracker's own question about unsaved chart edits (D129). Discard, then the Tracker's Stay: he stays signed in on
       the Tracker, what he discarded gone and not stored (ruled D3442, card 154's reading 11); what Selected days saved as it
       closed stays saved.
   `menu` — the menu the press stood in (the ☰ menu's Logout): kept open under the card, closed once it is answered, either
   way, and at once where nothing is asked — so on Discard it is gone before the Tracker's question (F2) */
export type LogOutOpts = { menu?: () => void }
/* the Input window's two shapes (ui/guard.ts — on the Inputs page and floating over another) */
const INPUT_ROWS = ['inputedit', 'inputdlg'] as const
/** (b): the Input window open and unchanged is closed with no question, by its own Cancel (the row's close) */
function closeUnchangedInput(): void {
  for (const id of INPUT_ROWS) {
    const row = guardRow(id)
    if (!row?.open() || formsAtRisk([], r => r.id === id).length) continue
    row.close?.()
    return
  }
}
/* SIGN-OUTS THAT OVERLAP ARE ONE (U3 of chat 352's fourth read — Astra's finding 1, T3's twin). A second call while the
   first is still at work — its Tracker question open, or its saves still being sent — used to run beside it: each asked
   the saver to send, and with one group on its way and another queued, the ask that found the queue empty came back
   and asked the reload while the other was still sending the second group. The second call is now handed the first's
   own answer: one question, one send, one look at what still waits, one reload.
   …AND WHILE THE TRACKER'S QUESTION IS OPEN, THE SECOND PRESS BRINGS IT BACK IN SIGHT (V3 of chat 353's fifth read —
   Fable's F4). The Tracker's own rule did that before sign-outs were made one (tracker/app/core.js
   onBeforeTrackerLogout: "A question already up is answered first" — it shows the Tracker and answers no); handed the
   first's answer, a second Logout — reached by the keyboard from another page; the question's shade stops the mouse —
   no longer came to it, and did nothing that could be seen. ASKING is set from the Tracker bringing itself forward
   for this sign-out's question until that question is answered and acted on; a press then shows the Tracker again and
   is still the same sign-out. A Tracker with nothing to ask never brings itself forward, so a second press then moves
   no page. Nothing new on screen.
   (JOINED WITH G1-3, above, at the bring-in of main, 11 Dec 26: the one sign-out now starts with "Discard what you
   typed?", so a second press while that card is up is the same sign-out too and asks nothing again. ASKING holds the
   very step that brought the Tracker forward — only where it is offered, and with the forms he answered Discard for —
   so the second press repeats that step and no other. A second press's own menu closes as the first's does: once the
   card is answered, and at once where none is up — CARD is the card's answer while it is awaited.) */
let OUT: Promise<boolean> | null = null
let ASKING: (() => void) | null = null
let CARD: Promise<unknown> | null = null
export function logOut(o: LogOutOpts = {}): Promise<boolean> {
  if (OUT) {
    ASKING?.()
    if (o.menu) { const shut = o.menu; void (CARD ?? Promise.resolve()).then(shut, shut) }
    return OUT
  }
  OUT = signOut(o).finally(() => { OUT = null })
  return OUT
}
async function signOut(o: LogOutOpts): Promise<boolean> {
  /* THE POWER APPS BUILD HAS NO SIGN-OUT OF ITS OWN ([M365-HOSTING-TRIAL], the plan's T2; the design §3): Microsoft's
     player signed the person in, so ending the session here would hand him straight back to the sign-in, which would
     sign him in again. Its three buttons are hidden (Shell, Drawer, AccessScreen); this belt makes a missed or later
     caller do nothing — no question, no Tracker question, no session change, no reload. He switches account with
     Microsoft's own sign-out. The literal mode test is folded away in every other build. */
  if (import.meta.env.MODE === 'powerapps') return false
  /* G1-3 (a): "Discard what you typed?" comes FIRST — before the Tracker's question and before anything of the sign-out
     itself, so Keep editing leaves him signed in with nothing changed: no session ended, no note kept or taken down, no
     reload — and so nothing of the document warning's wait, below (his D3459, D3469), which runs only once the sign-out
     goes on */
  const asked = askDiscardAt({}, 'signout')
  let answer = true
  if (asked) { CARD = asked.go; try { answer = await asked.go } finally { CARD = null } }
  o.menu?.()
  if (!answer) return false
  /* D4331: THE DRAG WINDOW'S WORDS ARE TRIED FIRST, before any other half-typed work goes. If they will not save he stays
     signed in (D4276), so everything else must still be as he typed it, whatever he answered: the forms below, and the
     chart edits the Tracker asks about after them (its question still comes last — D3436).
     ACCEPTED, NOT FIXED (D4182, 22 Dec 26): one remark typed over EMPTY days has no entry to be saved on and is too little to
     bring up the card, so it goes as the window closes here, and the Tracker's Stay then leaves him signed in without it.
     Only the web build has a Logout of its own; the Microsoft build has none (above). */
  if (warPickedOpen() && !whileLeavingBy('logout', () => closeAsADoor(() => closeWarPicked(flushSync)))) return false
  /* (the forms he answered Discard for, carried with the press — never a module flag — into the Tracker's page change, so
     it is never asked again: the brief's row 14) */
  const discard = asked?.named
  /* (closed as a door closes — the box holding the keys left first, in the closing mode — so a box refusing its value as it is
     left drops it silently, never a sentence said while he signs out: the fix round's item 8, Fable's F6) */
  whileLeavingBy('logout', () => closeAsADoor(() => {
    for (const id of discard ?? []) closeNamedForm(id)
    closeUnchangedInput()
    /* …AND, HIS DISCARD GIVEN, EVERY OTHER OPEN FORM, BELOW THE ASKING COUNT TOO (G1-fix2 item 10 — the second reads' Astra 4;
       his D3413 144 A, "Discard closes every open form"; ruled D3442, card 154's reading 11: Discard, then the Tracker's Stay,
       leaves him signed in on the Tracker with what he discarded gone). Closed by each form's own quiet closer, in the same
       closing mode. Only here: an Undo still closes only what its step closes, and a Logout that asked nothing closes
       only Selected days and an unchanged Input window (both above) before the Tracker's question */
    // (a Leave War window named above has had its close: never tried twice)
    if (asked) for (const row of GUARD_ROWS) {
      if (row.id === 'lwsheet' && discard?.includes(row.id)) continue
      if (row.form && row.open()) closeNamedForm(row.id)
    }
  }))
  /* the Tracker tab comes forward for its question only where it is offered: in the member view over a draft held on
     another squadron, opening it would count as opening one of his own pages and move the Tracker off that draft
     (state/store.ts landOnOfferedPage); the question is then asked over the page he is on (core.js) */
  const show = (): void => { if (pageOffered('tracker')) { setPage('tracker', discard ? { discard } : {}); notify() } }
  let go = false
  try { go = await trackerMayLogOut(() => { ASKING = show; show() }) } finally { ASKING = null }
  if (!go) return false
  // A bid saves its held edits on close. Do that while its author is still signed in.
  if (!whileLeavingBy('logout', closeWarBidsOnSignOut)) return false
  /* EACH SIGN-OUT STARTS THE GATE'S STATE AFRESH (T1, T5 of chat 352's third read): the reload not yet asked, its
     re-ask wait back at its first length, no note's wait and no owed reload left from an earlier sign-out on this page
     (this one sets its own, below) — and WHO signed out, read before the session ends, with nobody else yet known to
     have pressed Sign in. (A sign-out with nobody in — no button offers one, and presses that overlap are one, U3 —
     would keep the person the last one found, and what another person's press had hushed would stay hushed: U1 of
     the fourth read, otherPressed below.) */
  SIGNED_OUT = true; RELOADING = false; RELOAD_AT = 0; RETRY_MS = RELOAD_RETRY_MS
  endNoteWait()
  stopOwed?.(); stopOwed = null
  if (SESSION) { OUT_BY = whoKey(SESSION); OTHER_PRESSED = false }
  /* A DOCUMENT WARNING ALREADY UP AT THE PRESS STAYS FOR THE TIME IT HAD LEFT (the reads of 11 Dec 26, combined R3 —
     his D3459: the reload waits "until the warning has had its normal time on screen"; that this covers a warning
     raised BEFORE the press, not only after it, ruled D3469). The session reset takes every
     other note down, as it always did ([ACCOUNTS]); this one it leaves, and reloadOnceRead below waits for it. */
  const up = toastShowing()
  if (up && up.kind === 'blocked' && up.msg.startsWith(DOC_WARNING_LEAD)) keepToast(() => resetSession(null))
  else resetSession(null)
  if (OTHER_PRESSED) hushToast()
  notify()
  /* STILL SENDING (T3 of chat 352's third read — Fable's F1): the sign-in screen is already up while the queued saves
     go out, and a right password pressed then was let in on the old page — the lines below, finding someone in, gave
     the reload up for good. The gate holds such a press (signInWaitsForReload), and the lines below then reload or
     owe the reload as they always did. Counted, though sign-outs that overlap are now one (U3, above) and it never
     passes 1. It marks THIS sign-out's own send — not the saver's state, which savewait's saveSending reads. */
  SENDING++
  try { await flushSaves() } finally { SENDING-- }
  /* never over a save still being sent (U3): one in flight is not "waiting" (storage/savewait.ts), so the question is
     the one every road to the reload asks (saveWaitingOrSending — V1 of chat 353's fifth read) — the reload is owed
     until it lands, and the gate holds a press meanwhile as it does during the send */
  if (!saveWaitingOrSending()) { reloadOnceRead(); return true }
  /* …and the reload is OWED, not dropped (the full check of multi-squadron batch 1, 18 Nov 26 — the blind reads found
     the next person, of the other squadron, signing in on this same page and getting the first squadron's Tracker, as it
     then was; since his D2395 the Tracker follows his pages, tracker/storage.js). The moment the waiting save lands
     — his Retry, or the saver getting through by itself — and nobody has signed in since, the page reloads: the sign-in
     screen comes back as it was, now with nothing of the last person's squadron in memory. Someone signed in before it
     landed keeps his session (a reload would sign him out unasked). */
  /* (since step G — batch 1's second half §8, his D2322: a sign-in pressed meanwhile is HELD until the save lands
     (ui/Login.tsx), so nobody can sign in on this page before it; the name he typed rides the reload — ui/signinhold.ts —
     and the card after it says "Saved. Press Sign in again." Joined with the hosting trial's gate at the bring-in of
     main, 11 Dec 26: the kept name is written when the page's reload is asked, on both roads below.) */
  oweReload()
  return true
}

/* WHAT THE SIGN-IN FORM'S GATE READS (signInWaitsForReload, below — N3 and N4 of chat 351's fix read; the security read
   of 11 Dec 26, its findings 1 and 2). SIGNED_OUT: someone signed out on this page, which therefore owes a reload for
   as long as it lives. RELOADING: the reload has been called and the browser has not replaced the page yet — or never
   will (S4 of chat 352's fix read, below): RELOAD_AT is when it was last asked, so a press on a page still standing
   well after can ask it again, and RETRY_MS how long "well after" now is. SENDING: a sign-out is still sending the
   queued saves (T3 of chat 352's third read). OUT_BY: who signed out — the key state/docs.ts keeps a file's person
   by (whoKey) — and OTHER_PRESSED: someone else has since pressed Sign in with a right password (T1 of that read,
   reloadOnceRead below). Each sign-out starts them all afresh, with the note's wait and the owed reload (signOut,
   above) — though once the reload is called nobody is let in on this page, so no later sign-out comes. */
let SIGNED_OUT = false, RELOADING = false, RELOAD_AT = 0, SENDING = 0
let OUT_BY: string | null = null, OTHER_PRESSED = false
/** A failed save at startup has no previous session on this page to clear (D2205). */
export const signedOutHere = (): boolean => SIGNED_OUT && !SESSION
/* ANOTHER PERSON HAS PRESSED SIGN IN — NOTHING OF THE LAST PERSON'S WARNING STAYS DRAWN OR IS READ OUT (U1 of chat
   352's fourth read — Fable's F1, the security read's F1, Opus's F1). T1 stopped the reload waiting for the warning
   and left the warning itself up: in front of the one who had pressed for the whole of another write's wait (up to
   3 s); drawn, and handed to a screen reader, by a write ending after his press, in the instant the reload was
   asked; and standing on the page asked to reload, which stays painted until the browser has the fresh one — for
   good where the load is stopped or "Reload site?" answered Cancel. So at his press the note is taken off the page at
   once, the screen reader's copy with it, and none is drawn on this page until a session next starts or ends
   (ui/toast.ts hushToast): a warning a write raises afterwards is never painted or said. The person who signed out,
   pressing, comes nowhere near this: his warning keeps its whole time. Nothing new on screen. */
function otherPressed(): void { OTHER_PRESSED = true; hushToast() }
/* THE RE-ASK'S WAIT (S4 of chat 352's fix read; T5 of its third read — the security read's L1, L2). A press on a page
   still standing this long after the reload was last asked asks it again; a press sooner is N4's second press. Not a
   promise that a reload under way lands inside it: on a slow link the first answer can take longer, and a press then
   restarts the load — so the wait doubles on each re-ask (2, 4, 8 s …) up to RELOAD_RETRY_MAX_MS, and a person
   pressing every few seconds cannot keep a slow reload from landing. Counted on the page's own clock
   (performance.now), which a change of the computer's time does not move — as the note's own time now is too
   (ui/toast.ts toastLeftMs — U2 of chat 352's fourth read; T5 had moved only this wait). */
const RELOAD_RETRY_MS = 2000, RELOAD_RETRY_MAX_MS = 30000
let RETRY_MS = RELOAD_RETRY_MS

/* Both the first reload and a re-ask end the card's hold here. A save landing
   can still leave a warning to read, so it cannot make that promise (D3953). */
const reloadListeners = new Set<() => void>()
export function onReloadAsked(fn: () => void): () => void {
  reloadListeners.add(fn)
  return () => { reloadListeners.delete(fn) }
}
function askReload(): void {
  if (KEPT) noteKeptName(KEPT)
  for (const fn of reloadListeners) fn()
  reloadPage()
}

/* THE ONE DOOR TO THE FIRST RELOAD — AND NEVER OVER A SAVE WAITING OR BEING SENT (V1 of chat 353's fifth read — all
   four readers). U3 put that question at sign-out's own end and at the gate; the warning's wait ending by time, the
   re-ask and reloadHeldForNote still asked only "is one waiting?" (saveWaiting — a save on its way is not), and with a
   store that answers late the group being sent was abandoned, on an iPhone with no question asked. Each of those
   roads now asks the one question itself (storage/savewait.ts saveWaitingOrSending), and it is asked HERE as well, so
   a caller that comes straight to this door — reloadNowForSignIn is exported — cannot pass it either: held, the
   reload is owed, and looked at again when the save lands (reloadOnceRead). reAskReload, the one other caller of the
   page's reload, asks the same. */
function goReload(): void {
  if (RELOADING) return
  if (saveWaitingOrSending()) { oweReload(); return }
  RELOADING = true
  RELOAD_AT = performance.now()
  askReload()
}
/* listen for the waiting saves to land; a second ask replaces the first, so one landing never reloads twice */
let stopOwed: (() => void) | null = null
function oweReload(then: () => void = reloadOnceRead): void {
  stopOwed?.()
  stopOwed = onSavesLanded(() => {
    stopOwed = null
    then()
  })
}
/* THE RELOAD ASKED AGAIN, on a page still standing after it was asked (S4). Never over a waiting save (T2 of chat 352's
   third read — the security read's F2: every other road to the reload asks first; this one did not, and on an iPhone
   a save waiting then would be lost unasked) — nor over one BEING SENT (V1 of chat 353's fifth read): with one
   waiting or on its way the reload is owed, as sign-out owes it, and asked again here when the save lands. Still
   nobody is let in. */
function reAskReload(): void {
  if (SESSION) return
  if (saveWaitingOrSending()) { oweReload(reAskReload); return }
  RELOAD_AT = performance.now()
  RETRY_MS = Math.min(RETRY_MS * 2, RELOAD_RETRY_MAX_MS)
  askReload()
}

/* the lead every document warning opens with (state/docs.ts docWarning — it "stays whatever follows", D3458) */
const DOC_WARNING_LEAD = docWarning([]).split(':')[0] + ':'

/* THE RELOAD WAITS FOR A WARNING TO BE READ (his D3459, 9 Dec 26). Sign-out takes any note already up off the screen
   (clearToast at the session reset — [ACCOUNTS]) save a document warning, kept for the time it had left (signOut, above);
   so a note still up here is that one, or one raised after the press: above all a document's save refused or late,
   whose landing would otherwise reload the page the same instant and wipe the warning unread.
   The page waits for the note's own time on screen (ui/toast.ts toastLeftMs — what is left of its 4.2 s up to 12 s
   by its length, counted on the page's own clock and never more than the 12 s: U2 of chat 352's fourth read),
   then reloads, if nobody has signed in meanwhile; a save that started waiting meanwhile — or is being sent when the
   time ends (V1 of chat 353's fifth read) — owes the reload again. A Sign
   in pressed BY THE PERSON WHO SIGNED OUT while only a document write held the reload changes none of this (S3 of
   chat 352's fix read): the press is held — nobody is let in — and the write's warning, where one then comes, still
   has its time before the reload; he attached the file, and is signing straight back in.
   NOT SO ONCE ANYONE ELSE HAS PRESSED SIGN IN WITH A RIGHT PASSWORD (T1 of chat 352's third read — the security read's
   F1): S3 kept the wait for every presser, so the next person, standing at the card he had just pressed, read the
   last person's file names for the warning's whole time. From that press on the reload waits for no note — it comes
   the moment it can: once a write still on its way has ended, at once where none is — and it stays so, whoever
   presses after. The warning itself is down from that press and none is drawn after it (otherPressed, above — U1 of
   the fourth read: T1 had left it up, and a write ending then drew it in the instant the reload was asked). The
   warning is never carried across the reload: the fresh page starts with no note, so the next person at this computer
   never reads of a file that is not theirs. Nothing new on screen. */
let NOTE_WAIT: ReturnType<typeof setTimeout> | null = null
/* The card may hear about a landing before sign-out's own listener does.
   Wait for that listener (including a pending document), the initial send,
   or the warning timer. With none left, nothing can ask a later reload. */
export const signOutStillWaiting = (): boolean => SENDING > 0 || stopOwed !== null || NOTE_WAIT !== null
/** the warning's wait ended before its time, where one is running — written once (it stood three times over) */
function endNoteWait(): void { if (NOTE_WAIT) { clearTimeout(NOTE_WAIT); NOTE_WAIT = null } }
function reloadOnceRead(): void {
  /* (someone signed in on this page before the save landed keeps his session; no reload is owed to it any more — step G) */
  if (SESSION) return
  const left = OTHER_PRESSED ? 0 : toastLeftMs()
  if (!left) { goReload(); return }
  endNoteWait()
  NOTE_WAIT = setTimeout(() => {
    NOTE_WAIT = null
    if (SESSION) return
    if (saveWaitingOrSending()) { oweReload(); return }
    reloadOnceRead()
  }, left)
}

/* THE NEXT PERSON PRESSES SIGN IN DURING THAT WAIT — THE PAGE RELOADS FIRST (the security read of 11 Dec 26, finding 1 —
   combined R2). The wait is spent on a page not yet reloaded, where the sign-in form works; a sign-in there used to
   drop the reload for good (the timer found someone in and gave up), and the next person worked on a page still
   holding the last squadron — its Tracker above all, kept for the life of the page. So the sign-in form (ui/Login.tsx)
   asks signInWaitsForReload (below) before it lets anyone in, and that asks reloadHeldForNote: where the reload is held
   only for a note already on screen and the one pressing is not the person who signed out, it calls
   reloadNowForSignIn, and the page reloads to a clean sign-in, where the person signs in — the note is not his to
   read (D3459). The person who signed out is held instead, the note keeping its time (T1 of chat 352's third read,
   below). Nothing is lost by it — no save is waiting or being sent (V1 of chat 353's fifth read: it asked only for
   one waiting; and reloadNowForSignIn, called over one all the same, has the reload owed at goReload's door, not
   made). Where one IS waiting, signInWaitsForReload says what
   happens: only a document write waiting, the press is held and nobody is let in (N3); for a failed or unsent text
   save after sign-out, the card itself holds the press since a reload would lose the save (D2205).
   The sign-in is never carried across the reload: a "signed in" mark kept for it would be a way in with no password. */
export function reloadHeldForNote(): boolean { return NOTE_WAIT != null && !SESSION && !saveWaitingOrSending() }
export function reloadNowForSignIn(): void {
  endNoteWait()
  goReload()
}

/* THE SIGN-IN FORM'S ONE QUESTION: MUST THIS PRESS WAIT FOR SIGN-OUT'S RELOAD? (ui/Login.tsx submit, once the password
   is found right.) `who` is the account whose password was right, by the key OUT_BY keeps (state/docs.ts whoKey) — no
   session is set for it. True means nobody is let in on this page, and the reload comes as soon as it can — for
   anyone but the person who signed out, who alone waits out a document warning (T1 of chat 352's third read), at
   once, or once a save still on its way has ended; and from another person's press no warning is on the page (U1):
   - the reload is already called (N4 of chat 351's fix read — the security read's finding 2): a second press before the
     browser has replaced the page — Enter twice, a password manager's submit and then Enter — used to find the note's
     wait gone and sign in on the old page. It does nothing now: no session, no second reload. But a page still
     standing more than about two seconds after the reload was asked is not reloading (S4 of chat 352's fix read — all
     three readers): the load was stopped, or a "Reload site?" question was answered Cancel (the Tracker asks one while
     chart edits stand unsaved). Every later Sign in then did nothing, for good; now such a press asks the reload again
     — the browser's question comes back — and still nobody is let in on the old page. The wait doubles on each ask,
     and a save waiting then is never reloaded over (reAskReload, above — T5, T2 of the third read).
   - sign-out is still sending the queued saves (T3 of the third read): held; signOut's own next lines reload, or owe
     the reload — and where that send ends with a text save failed, the NEXT press goes on as D2205's path does.
   - a save is being sent by any other road, sign-out's own send over (U3 of the fourth read): held, and no line of
     signOut is left to run. Where the reload is owed it comes when the save lands; where it waits for a warning, the
     person who signed out keeps that wait (and its end, finding the save still on its way, owes the reload — V1 of
     chat 353's fifth read). ANOTHER person's press ends the warning's wait and owes the reload, so it comes the
     moment the save lands (V2 of that read — Fable's F3: the press was hushed and held with no reload arranged, and
     he stood at a blank card for the rest of a warning nobody could see, up to 12 s after the save had landed).
   - the reload is held for a note to be read: R2, above — the page reloads now; but for the person who signed out
     the press is held and the reload comes when the note's time ends, nobody let in (T1(b)).
   - the reload is held ONLY for a document write (N3 — finding 1): R2's twin before any note has come. Sign-out waits up
     to three seconds for a write still on its way (storage/savewait.ts), and so does the note's wait where one started
     meanwhile (its timer, above, goes back to waiting on the saves); a sign-in then used to go through, and the owed
     reload, finding someone in, gave up for good. Now nobody is let in, and the page reloads the moment the write lands,
     is refused, or its wait ends — not sooner, since a reload over it would lose it — or, for the person who signed out
     and where that raised the write's warning, once the warning has had its time on screen (S3 of chat 352's fix read,
     D3459), the press held all the while; anyone else, and anyone after him, gets it with no such wait (T1(a)).
   False for failed or unsent text alone: after sign-out the card itself holds the press (D2205). */
export function signInWaitsForReload(who: string | null = null): boolean {
  if (RELOADING) {
    if (performance.now() - RELOAD_AT > RETRY_MS) reAskReload()
    return true
  }
  /* the person who signed out, signing straight back in; anyone else — or a press that names nobody — is another person */
  const same = who != null && OUT_BY != null && who === OUT_BY
  if (signedOutHere() && (SENDING || saveSending())) {
    if (!same) otherPressed()
    if (OTHER_PRESSED && !SENDING) { endNoteWait(); oweReload() }
    return true
  }
  if (reloadHeldForNote()) {
    if (same && !OTHER_PRESSED) return true
    otherPressed()
    reloadNowForSignIn()
    return true
  }
  if (!signedOutHere()) return false
  if (!onlyDocWritesWaiting()) {
    /* A TEXT SAVE FAILED OR UNSENT — the gate still answers false, and the sign-in form now HOLDS the press itself until
       the save lands (ui/Login.tsx, step G — his D2205 M2, D2322, built by the multi-squadron batch; joined at the
       bring-in of main, 11 Dec 26). On the hosting trial the press was let in here, and the session it started took the
       last person's warning off the page; held, ANOTHER person now stands at the card with nobody signed in — so his
       press takes the warning down, and none is drawn while he waits, as it does on every other road (otherPressed,
       above; his D3469: "the moment anyone else presses Sign in it goes at once"). The person who signed out keeps it. */
    if (!same && saveWaitingOrSending()) otherPressed()
    return false
  }
  if (!same) otherPressed()
  endNoteWait()
  oweReload()
  return true
}

/* the name typed into a held sign-in, kept for the card after the owed reload — never the password */
let KEPT = ''
export function keepNameForReload(name: string): void { KEPT = name }
/** tests only, beside setReloadSeam: a real reload replaces the page, and the page after it starts with none of the
 *  gate's state; the seam's reload replaces nothing, so a test that draws "the page after the reload" clears it here */
export function freshPageSeam(): void {
  SIGNED_OUT = false; RELOADING = false; RELOAD_AT = 0; RETRY_MS = RELOAD_RETRY_MS
  OUT_BY = null; OTHER_PRESSED = false
  endNoteWait()
  stopOwed?.(); stopOwed = null
  KEPT = ''
}
