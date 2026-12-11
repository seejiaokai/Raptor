/* THE ONE LOGOUT — the top bar's button (Shell) and the phone drawer's both
   come here, so a question that must come first cannot be missed by one of
   them. The Tracker is asked first (owner, 23 Sep 26 — D129): unsaved chart
   edits get Save / Discard / Stay, over the Tracker tab, before the session
   ends. resetSession stays the one session-change path (state/store.ts).
   Resolves true when the person was logged out, false when they chose to stay.

   SIGN-OUT RELOADS THE PAGE (multi-squadron batch 1, step 2 — plan §3.4). With two units the memory holds more than one
   person's world: the unit in view's week and settings, the other units' saved weeks and planning calendars kept this
   session, every screen's own memory. resetSession puts the unit in view back to the boot unit and clears the session,
   but a reload is the one step that leaves nothing of the last person's units behind for the next one at this browser.
   The order stays as it was — the Tracker's question, then the session ended — and then every save still queued is
   sent, and only then the page reloads. While a save is still waiting (it failed, or the browser refused it) the page is
   NOT reloaded: on an iPhone a reload would lose it unasked (storage/savewait.ts), so the session is ended and the
   failed-save band stays up with its Retry, as it does anywhere else. The reload is a seam so the unit tests, which run
   with no page to reload, can see that it is called and in what order. */
import { resetSession, notify, setPage } from '../state/store'
import { trackerMayLogOut } from '../tracker/role.js'
import { flushSaves, saveSending, saveWaitingOrSending, onSavesLanded, onlyDocWritesWaiting } from '../storage/savewait'
import { SESSION } from '../state/auth'
import { toastLeftMs, toastShowing, keepToast, hushToast } from './toast'
import { docWarning, whoKey } from '../state/docs'

let reloadPage: () => void = () => { window.location.reload() }
/** replace the page reload (tests); returns the one it replaced */
export function setReloadSeam(fn: () => void): () => void { const prev = reloadPage; reloadPage = fn; return prev }

/* SIGN-OUTS THAT OVERLAP ARE ONE (U3 of chat 352's fourth read — Astra's finding 1, T3's twin). A second call while the
   first is still at work — its Tracker question open, or its saves still being sent — used to run beside it: each asked
   the saver to send, and with one group on its way and another queued, the ask that found the queue empty came back
   and asked the reload while the other was still sending the second group. The second call is now handed the first's
   own answer: one question, one send, one look at what still waits, one reload.
   …AND WHILE THE TRACKER'S QUESTION IS OPEN, THE SECOND PRESS BRINGS IT BACK IN SIGHT (V3 of chat 353's fifth read —
   Fable's F4). The Tracker's own rule did that before sign-outs were made one (tracker/app/core.js
   onBeforeTrackerLogout: "A question already up is answered first" — it shows the Tracker and answers no); handed the
   first's answer, a second Logout — reached by the keyboard from another page; the question's shade stops the mouse —
   no longer came to it, and did nothing that could be seen. ASKING is true from the Tracker bringing itself forward
   for this sign-out's question until that question is answered and acted on; a press then shows the Tracker again and
   is still the same sign-out. A Tracker with nothing to ask never brings itself forward, so a second press then moves
   no page. Nothing new on screen. */
let OUT: Promise<boolean> | null = null
let ASKING = false
const showTracker = (): void => { setPage('tracker'); notify() }
export function logOut(): Promise<boolean> {
  if (OUT && ASKING) showTracker()
  OUT ??= signOut().finally(() => { OUT = null })
  return OUT
}
async function signOut(): Promise<boolean> {
  /* THE POWER APPS BUILD HAS NO SIGN-OUT OF ITS OWN ([M365-HOSTING-TRIAL], the plan's T2; the design §3): Microsoft's
     player signed the person in, so ending the session here would hand him straight back to the sign-in, which would
     sign him in again. Its three buttons are hidden (Shell, Drawer, AccessScreen); this belt makes a missed or later
     caller do nothing — no Tracker question, no session change, no reload. He switches account with Microsoft's own
     sign-out. The literal mode test is folded away in every other build. */
  if (import.meta.env.MODE === 'powerapps') return false
  let go = false
  try { go = await trackerMayLogOut(() => { ASKING = true; showTracker() }) } finally { ASKING = false }
  if (!go) return false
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
     raised BEFORE the press, not only after it, is READING D3459, put to him). The session reset takes every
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
     the next person, of the other squadron, signing in on this same page and getting the first squadron's Tracker, which
     keeps the squadron it first loaded for the life of the page, tracker/storage.js). The moment the waiting save lands
     — his Retry, or the saver getting through by itself — and nobody has signed in since, the page reloads: the sign-in
     screen comes back as it was, now with nothing of the last person's squadron in memory. Someone signed in before it
     landed keeps his session (a reload would sign him out unasked). */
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
  reloadPage()
}
/* listen for the waiting saves to land; a second ask replaces the first, so one landing never reloads twice */
let stopOwed: (() => void) | null = null
function oweReload(then: () => void = reloadOnceRead): void { stopOwed?.(); stopOwed = onSavesLanded(then) }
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
  reloadPage()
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
/** the warning's wait ended before its time, where one is running — written once (it stood three times over) */
function endNoteWait(): void { if (NOTE_WAIT) { clearTimeout(NOTE_WAIT); NOTE_WAIT = null } }
function reloadOnceRead(): void {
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
   happens: only a document write waiting, the press is held and nobody is let in (N3); a text save failed or unsent,
   the sign-in goes on, on this page, as before, since a reload would lose the save (the older owed path, above — D2205).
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
   False where a TEXT save failed or is unsent: that hold has no end, and the sign-in goes on, on this page, as it always
   did (the older owed path, above — his D2205, held to be drawn first). Nothing new on screen. */
export function signInWaitsForReload(who: string | null = null): boolean {
  if (RELOADING) {
    if (performance.now() - RELOAD_AT > RETRY_MS) reAskReload()
    return true
  }
  /* the person who signed out, signing straight back in; anyone else — or a press that names nobody — is another person */
  const same = who != null && OUT_BY != null && who === OUT_BY
  if (SIGNED_OUT && !SESSION && (SENDING || saveSending())) {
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
  if (!SIGNED_OUT || SESSION || !onlyDocWritesWaiting()) return false
  if (!same) otherPressed()
  endNoteWait()
  oweReload()
  return true
}
