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
import { flushSaves, saveWaiting, onSavesLanded } from '../storage/savewait'
import { SESSION } from '../state/auth'
import { toastLeftMs } from './toast'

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
  resetSession(null); notify()
  await flushSaves()
  if (!saveWaiting()) { reloadOnceRead(); return true }
  /* …and the reload is OWED, not dropped (the full check of multi-squadron batch 1, 18 Nov 26 — the blind reads found
     the next person, of the other squadron, signing in on this same page and getting the first squadron's Tracker, which
     keeps the squadron it first loaded for the life of the page, tracker/storage.js). The moment the waiting save lands
     — his Retry, or the saver getting through by itself — and nobody has signed in since, the page reloads: the sign-in
     screen comes back as it was, now with nothing of the last person's squadron in memory. Someone signed in before it
     landed keeps his session (a reload would sign him out unasked). */
  onSavesLanded(reloadOnceRead)
  return true
}

/* THE RELOAD WAITS FOR A WARNING TO BE READ (his D3459, 9 Dec 26). Sign-out takes any note already up off the screen
   (clearToast at the session reset — [ACCOUNTS]), so a note still up here was raised after it: above all a document's
   save refused or late, whose landing would otherwise reload the page the same instant and wipe the warning unread.
   The page waits for the note's own time on screen (ui/toast.ts toastLeftMs — about 4.2–7 s by its length), then
   reloads, if nobody has signed in meanwhile; a save that started waiting meanwhile owes the reload again. The warning
   is never carried across the reload: the fresh page starts with no note, so the next person at this computer never
   reads of a file that is not theirs. Nothing new on screen. */
function reloadOnceRead(): void {
  if (SESSION) return
  const left = toastLeftMs()
  if (!left) { reloadPage(); return }
  setTimeout(() => {
    if (SESSION) return
    if (saveWaiting()) { onSavesLanded(reloadOnceRead); return }
    reloadOnceRead()
  }, left)
}
