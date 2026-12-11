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
import { flushSaves, saveWaiting, onSavesLanded, onlyDocWritesWaiting } from '../storage/savewait'
import { SESSION } from '../state/auth'
import { toastLeftMs, toastShowing, keepToast } from './toast'
import { docWarning } from '../state/docs'

let reloadPage: () => void = () => { window.location.reload() }
/** replace the page reload (tests); returns the one it replaced */
export function setReloadSeam(fn: () => void): () => void { const prev = reloadPage; reloadPage = fn; return prev }

export async function logOut(): Promise<boolean> {
  /* THE POWER APPS BUILD HAS NO SIGN-OUT OF ITS OWN ([M365-HOSTING-TRIAL], the plan's T2; the design §3): Microsoft's
     player signed the person in, so ending the session here would hand him straight back to the sign-in, which would
     sign him in again. Its three buttons are hidden (Shell, Drawer, AccessScreen); this belt makes a missed or later
     caller do nothing — no Tracker question, no session change, no reload. He switches account with Microsoft's own
     sign-out. The literal mode test is folded away in every other build. */
  if (import.meta.env.MODE === 'powerapps') return false
  const go =await trackerMayLogOut(() => { setPage('tracker'); notify() })
  if (!go) return false
  /* A DOCUMENT WARNING ALREADY UP AT THE PRESS STAYS FOR THE TIME IT HAD LEFT (the reads of 11 Dec 26, combined R3 —
     his D3459: the reload waits "until the warning has had its normal time on screen"; that this covers a warning
     raised BEFORE the press, not only after it, is READING D3459, put to him). The session reset takes every
     other note down, as it always did ([ACCOUNTS]); this one it leaves, and reloadOnceRead below waits for it. */
  SIGNED_OUT = true; RELOADING = false
  const up = toastShowing()
  if (up && up.kind === 'blocked' && up.msg.startsWith(DOC_WARNING_LEAD)) keepToast(() => resetSession(null))
  else resetSession(null)
  notify()
  await flushSaves()
  if (!saveWaiting()) { reloadOnceRead(); return true }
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
   well after can ask it again. Each sign-out starts them afresh (logOut, above) — though once the reload is called
   nobody is let in on this page, so no later sign-out comes. */
let SIGNED_OUT = false, RELOADING = false, RELOAD_AT = 0
function goReload(): void {
  if (RELOADING) return
  RELOADING = true
  RELOAD_AT = Date.now()
  reloadPage()
}
/* how long after the reload was asked a page still standing is taken as not reloading: a reload under way replaces the
   page well inside this on any link that could load the app at all, and a press sooner is N4's second press */
const RELOAD_RETRY_MS = 2000
/* listen for the waiting saves to land; a second ask replaces the first, so one landing never reloads twice */
let stopOwed: (() => void) | null = null
function oweReload(): void { stopOwed?.(); stopOwed = onSavesLanded(reloadOnceRead) }

/* the lead every document warning opens with (state/docs.ts docWarning — it "stays whatever follows", D3458) */
const DOC_WARNING_LEAD = docWarning([]).split(':')[0] + ':'

/* THE RELOAD WAITS FOR A WARNING TO BE READ (his D3459, 9 Dec 26). Sign-out takes any note already up off the screen
   (clearToast at the session reset — [ACCOUNTS]) save a document warning, kept for the time it had left (logOut, above);
   so a note still up here is that one, or one raised after the press: above all a document's save refused or late,
   whose landing would otherwise reload the page the same instant and wipe the warning unread.
   The page waits for the note's own time on screen (ui/toast.ts toastLeftMs — from 4.2 s up to 12 s by its length),
   then reloads, if nobody has signed in meanwhile; a save that started waiting meanwhile owes the reload again. A Sign
   in pressed while only a document write held the reload changes none of this (S3 of chat 352's fix read): the press
   is held — nobody is let in — and the write's warning, where one then comes, still has its time before the reload;
   the person pressing may be the one who attached the file, signing straight back in. The
   warning is never carried across the reload: the fresh page starts with no note, so the next person at this computer
   never reads of a file that is not theirs. Nothing new on screen. */
let NOTE_WAIT: ReturnType<typeof setTimeout> | null = null
function reloadOnceRead(): void {
  if (SESSION) return
  const left = toastLeftMs()
  if (!left) { goReload(); return }
  if (NOTE_WAIT) clearTimeout(NOTE_WAIT)
  NOTE_WAIT = setTimeout(() => {
    NOTE_WAIT = null
    if (SESSION) return
    if (saveWaiting()) { oweReload(); return }
    reloadOnceRead()
  }, left)
}

/* THE NEXT PERSON PRESSES SIGN IN DURING THAT WAIT — THE PAGE RELOADS FIRST (the security read of 11 Dec 26, finding 1 —
   combined R2). The wait is spent on a page not yet reloaded, where the sign-in form works; a sign-in there used to
   drop the reload for good (the timer found someone in and gave up), and the next person worked on a page still
   holding the last squadron — its Tracker above all, kept for the life of the page. So the sign-in form (ui/Login.tsx)
   asks signInWaitsForReload (below) before it lets anyone in, and that asks reloadHeldForNote: where the reload is held
   only for a note already on screen it calls reloadNowForSignIn, and the page reloads to a clean sign-in, where the
   person signs in. Whoever presses with the note on screen has had it before him, and it is never shown to the next
   person anyway (D3459). Nothing is lost by it — no save is waiting. Where one IS, signInWaitsForReload says what
   happens: only a document write waiting, the press is held and nobody is let in (N3); a text save failed or unsent,
   the sign-in goes on, on this page, as before, since a reload would lose the save (the older owed path, above — D2205).
   The sign-in is never carried across the reload: a "signed in" mark kept for it would be a way in with no password. */
export function reloadHeldForNote(): boolean { return NOTE_WAIT != null && !SESSION && !saveWaiting() }
export function reloadNowForSignIn(): void {
  if (NOTE_WAIT) clearTimeout(NOTE_WAIT)
  NOTE_WAIT = null
  goReload()
}

/* THE SIGN-IN FORM'S ONE QUESTION: MUST THIS PRESS WAIT FOR SIGN-OUT'S RELOAD? (ui/Login.tsx submit, once the password
   is found right.) True means nobody is let in on this page, and the reload comes as soon as it can:
   - the reload is already called (N4 of chat 351's fix read — the security read's finding 2): a second press before the
     browser has replaced the page — Enter twice, a password manager's submit and then Enter — used to find the note's
     wait gone and sign in on the old page. It does nothing now: no session, no second reload. But a page still
     standing more than about two seconds after the reload was asked is not reloading (S4 of chat 352's fix read — all
     three readers): the load was stopped, or a "Reload site?" question was answered Cancel (the Tracker asks one while
     chart edits stand unsaved). Every later Sign in then did nothing, for good; now such a press asks the reload again
     — the browser's question comes back — and still nobody is let in on the old page.
   - the reload is held for a note to be read: R2, above — the page reloads now.
   - the reload is held ONLY for a document write (N3 — finding 1): R2's twin before any note has come. Sign-out waits up
     to three seconds for a write still on its way (storage/savewait.ts), and so does the note's wait where one started
     meanwhile (its timer, above, goes back to waiting on the saves); a sign-in then used to go through, and the owed
     reload, finding someone in, gave up for good. Now nobody is let in, and the page reloads the moment the write lands,
     is refused, or its wait ends — not sooner, since a reload over it would lose it — or, where that raised the write's
     warning, once the warning has had its time on screen (S3 of chat 352's fix read, D3459), the press held all the while.
   False where a TEXT save failed or is unsent: that hold has no end, and the sign-in goes on, on this page, as it always
   did (the older owed path, above — his D2205, held to be drawn first). Nothing new on screen. */
export function signInWaitsForReload(): boolean {
  if (RELOADING) {
    if (Date.now() - RELOAD_AT > RELOAD_RETRY_MS) { RELOAD_AT = Date.now(); reloadPage() }
    return true
  }
  if (reloadHeldForNote()) { reloadNowForSignIn(); return true }
  if (!SIGNED_OUT || SESSION || !onlyDocWritesWaiting()) return false
  if (NOTE_WAIT) clearTimeout(NOTE_WAIT)
  NOTE_WAIT = null
  oweReload()
  return true
}
