/* THE SIGN-IN BY MICROSOFT, IN THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T2; his D3365, D3381 —
   D3383; the design: docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md §1, §2, §4).

   Inside the Power Apps player there is no sign-in card: the player has already signed the person in to Microsoft, and
   its library answers who that is. This module asks, matches the answer against the two test accounts the build knows
   (identity.ts), and makes the session the sign-in card would have made — by the same four steps, in the same order
   (Login.tsx submit): resetSession(sessionFor(result)), the page a failed-download Retry asked to reopen (D1635), then
   notify(). It never calls signIn(name, password): that one matches the renameable sign-in name and checks the seeded
   password, which this build has no use for.

   ONE MODULE-LEVEL STATE, never React state (StrictMode runs effects twice; this must run once):
     'idle'     nothing asked yet
     'waiting'  asked; the claw shows (D3381 — the app's own start-up claw, nothing added) until the first of:
     'in'       a session is made — the app, or its own "Your access is suspended" screen (D3382)
     'refused'  an account that is not one of the two, or an answer with no usable ids — "not on the list" (D3383)
     'noanswer' no answer within PA_ANSWER_MAX_MS, a refusal by the player, the library failing to load, or no digest
                in this browser — "Microsoft hasn't answered yet", with Retry
   Every answer, rejection and clock carries the attempt it belongs to; the first line of each handler drops anything
   for an attempt a Retry replaced, or that lands once the state has left 'waiting' — so a late answer never swaps a
   page under his finger, and a second answer never makes a second session.

   Why a clock of our own: Microsoft's library (1.6.0) has no time limit anywhere — with no player to answer, the
   promise never settles. It keeps a good answer for the life of the page, so a Retry after a merely late answer gets
   in at once; an answer that came with no ids comes back the same on every Retry, so that one is 'refused', not
   'noanswer'. Nothing of the answer is logged, stored, or put on the page: a refusal by the player logs one fixed line,
   never its arguments. */
import { loadPowerAppsApp } from './sdk'
import { digestHex, identityKey, matchTrial } from './identity'
import { accountById, sessionFor, type SignIn } from '../state/accounts'
import { PEOPLE } from '../engine/people'
import { resetSession, notify } from '../state/store'
import { SESSION } from '../state/auth'
import { setPage } from '../state/view'
import { REOPEN_KEY, RETRY_MIN_MS, takeReopen } from '../ui/pagedownload'
import { onSavesLanded, saveWaiting } from '../storage/savewait'

export const PA_ANSWER_MAX_MS = 10_000

export type PaState = 'idle' | 'waiting' | 'in' | 'refused' | 'noanswer'

/* which demo account and person each test account opens as (D3365): public demo facts already in the source, so code,
   never build input — Saber, the demo's master admin, and Ranger, a member */
const SLOTS = {
  admin: { account: 'acad', person: 'stiff', name: 'ad' },
  member: { account: 'acus', person: 'bane', name: 'us' },
} as const

let state: PaState = 'idle'
let attempt = 0
let primed: Promise<unknown> | null = null
let clock: ReturnType<typeof setTimeout> | null = null
let settled: (() => void)[] = []
/* Microsoft's library did not download on this page (askPlayer) */
let libraryFailed = false

/* THE SEAMS the tests replace: the ask itself (Microsoft's getContext) */
const askPlayer = async (): Promise<unknown> => {
  /* a library file that did not come is a no-answer of its own kind: the browser keeps a failed file failed for the
     life of the page, so asking again here could never get it (retryPaSignIn, below) */
  let lib: Awaited<ReturnType<typeof loadPowerAppsApp>>
  try { lib = await loadPowerAppsApp() } catch (e) { libraryFailed = true; throw e }
  if (!lib) throw new Error('no Power Apps library in this build')
  return lib.getContext()
}
let ask: () => Promise<unknown> = askPlayer
/** replace the ask (tests); returns the one it replaced */
export function setAskSeam(fn: () => Promise<unknown>): () => Promise<unknown> { const prev = ask; ask = fn; return prev }

/** The sign-in's state now, for the gate's pages. */
export function paState(): PaState { return state }

/** Back to nothing asked (tests). */
export function resetPaSignInForTests(): void {
  if (clock) clearTimeout(clock)
  if (retryHeld !== null) clearTimeout(retryHeld)
  retryHeld = null; heldNote = null
  owedReload?.(); owedReload = null; freshPageAt = 0
  clock = null; state = 'idle'; attempt = 0; primed = null; settled = []; ask = askPlayer; libraryFailed = false
  reloadPage = () => { window.location.reload() }
}

/* a promise the caller may drop: a rejection is never an unhandled one */
function quiet<T>(p: Promise<T>): Promise<T> { p.catch(() => {}); return p }

/** At the very top of boot(): send the ask at once, so it is on its way while storage boots. */
export function primePaAnswer(): void {
  if (primed) return
  try { primed = quiet(ask()) } catch { primed = Promise.reject(new Error('ask threw')); quiet(primed) }
}

/* EVERY WAY OUT OF 'waiting' ENDS HERE — the answer, the refusal, the clock. The screen is told FIRST and the waiting
   start-up let go LAST: let go first, a fault in the telling came after start-up had gone on with a session, which was
   then cleared with the state left 'in' (Astra's round-3 read, 10 Dec 26, finding 1). A fault in the telling ends as
   any fault of the app's own does (faulted, below). Never throws. */
function leave(next: Exclude<PaState, 'idle' | 'waiting'>): void {
  if (clock) clearTimeout(clock)
  clock = null
  state = next
  try { notify() } catch { faulted(attempt); return }
  /* the outcome stands: a reopen note read on the way here is spent */
  heldNote = null
  release()
}
/* let go everyone waiting on the outcome (startPaSignIn) — the last step of every way out */
function release(): void {
  const waiters = settled
  settled = []
  for (const w of waiters) w()
}

/* A FAULT OF THE APP'S OWN while an answer, a refusal or the clock is handled — the session's making failing part-way,
   the screen's telling failing — was caught by nothing: the claw stood the whole ten seconds, over a session that might
   be half made (the round-2 security read, 10 Dec 26, finding 2). For the current attempt it always ends the same way,
   whatever had been reached: no session (cleared in a try of its own), the state 'noanswer' — the Retry page, whose
   Retry asks again — the screen told if it can be, and only then start-up let go. One fixed line, naming nothing of
   the answer or the fault. Never throws, and no step of it can stop the next: the attempt is checked first, and the
   line, the session's clearing, the note's return and the telling each sit in a try of their own — with the console
   itself failing after a failed telling, start-up once waited for ever under the claw (the round-4 reads, 10 Dec 26:
   Astra 1, Opus 3). */
function faulted(tag: number): void {
  if (tag !== attempt) return
  say('TALON: the sign-in could not be finished')
  if (clock) clearTimeout(clock)
  clock = null
  try { resetSession(null) } catch { /* the page below still comes */ }
  putNoteBack()
  state = 'noanswer'
  try { notify() } catch { /* the first paint reads the state itself */ }
  release()
}
/* the console's one line, which may itself fail (a console replaced by the page around the app) and stop nothing */
function say(line: string): void { try { console.warn(line) } catch { /* said or not, the sign-in goes on */ } }

/* THE REOPEN NOTE IS SPENT ONLY ONCE THE OUTCOME STANDS (Astra's round-4 read, 10 Dec 26, finding 3). The note of the
   page a failed-download Retry asked to reopen (pagedownload.ts) is read and thrown away as the outcome is made; a
   fault after that — the screen's telling failing — ended on the Retry page with the note gone, so the Retry that then
   got in opened the first page. The note's own words are kept while the outcome is made and, on a fault, written back
   exactly as they were: its age still runs from when it was written, and a note this same page wrote (never one for a
   sign-in here) reads as no note and so is never kept. */
let heldNote: string | null = null
function useNote(): string | null {
  let words: string | null = null
  try { words = sessionStorage.getItem(REOPEN_KEY) } catch { /* storage refused: no note */ }
  const back = takeReopen()
  heldNote = back ? words : null
  return back
}
function putNoteBack(): void {
  const words = heldNote
  heldNote = null
  if (words === null) return
  try { sessionStorage.setItem(REOPEN_KEY, words) } catch { /* storage refused: the first page opens, as before */ }
}

/* the clock and the player's refusals both land here */
function noAnswer(tag: number): void {
  if (tag !== attempt || state !== 'waiting') return
  leave('noanswer')
}

/* the account's state in THIS browser's copy of the demo decides between the app and its suspended screen (the design
   §2, contract (b)): a missing or deleted account, one now linked to another person, one switched off by hand or by a
   posting out, or a person archived or deleted — each an `off` session, never a ghost carrying a person the account
   does not hold */
function resultFor(slot: keyof typeof SLOTS): SignIn {
  const s = SLOTS[slot]
  const a = accountById(s.account)
  if (!a) return { kind: 'off', name: s.name }
  const p = (PEOPLE as any)[a.pid]
  if (a.pid !== s.person || !a.on || !p || p.archived || p.deleted) return { kind: 'off', name: a.name }
  return { kind: 'ok', account: a }
}

/* the same four steps as the sign-in card (Login.tsx submit), once per made session; the reopen note is read here and
   thrown away whatever the result — only someone let into the app goes to the page it names */
function makeSession(result: SignIn): void {
  resetSession(sessionFor(result))
  const back = useNote()
  if (back && result.kind === 'ok') setPage(back)
  leave('in')
}

async function onAnswer(tag: number, answer: unknown): Promise<void> {
  if (tag !== attempt || state !== 'waiting') return
  /* an empty answer — none at all — is not kept by Microsoft's library, so a Retry asks afresh and may get in: the
     Retry page, never "not on the list" (his D3386, 7 Dec 26; an answer naming a user with no ids stays 'refused') */
  if (!answer) { noAnswer(tag); return }
  /* only the pair is read — never a name or an address, which the player may also send */
  const user = (answer as any)?.user
  const key = user ? identityKey(user.tenantId, user.objectId) : null
  if (!key) { useNote(); leave('refused'); return }
  let hex: string
  try { hex = await digestHex(key) } catch { noAnswer(tag); return }
  if (tag !== attempt || state !== 'waiting') return
  const slot = matchTrial(hex)
  if (!slot) { useNote(); leave('refused'); return }
  makeSession(resultFor(slot))
}

function attach(p: Promise<unknown>, tag: number): void {
  clock = setTimeout(() => noAnswer(tag), PA_ANSWER_MAX_MS)
  p.then(a => onAnswer(tag, a).catch(() => faulted(tag)), () => {
    say('TALON: Microsoft did not answer who is signed in')
    noAnswer(tag)
  })
}

/** After the app's data has booted: wait for the answer. Resolves once the state leaves 'waiting'; never rejects. */
export function startPaSignIn(): Promise<void> {
  /* a second caller while the answer is still awaited waits for the same outcome — answered at once it could go on to
     the first paint before it (Astra's read of T2, 9 Dec 26, finding 2); once the outcome is known, at once */
  if (state === 'waiting') return new Promise<void>(res => { settled.push(res) })
  if (state !== 'idle') return Promise.resolve()
  attempt = 1
  state = 'waiting'
  const done = new Promise<void>(res => { settled.push(res) })
  if (!primed) primePaAnswer()
  attach(primed as Promise<unknown>, attempt)
  return done
}

/* the reload the fallback's Retry makes (below); a seam, as the logout's is, so the tests count it */
let reloadPage: () => void = () => { window.location.reload() }
/** replace the fallback's reload (tests); null puts the browser's back */
export function setPaReloadSeam(fn: (() => void) | null): void { reloadPage = fn ?? (() => { window.location.reload() }) }

/* A PRESS THAT CANNOT RELOAD STILL READS AS TRIED (D1636, the failed-page Retry's rule; the round-3 Opus read, 10 Dec
   26, finding 2): with a save still waiting the press showed nothing and the button stayed live. The button is held
   unpressable for one round of the claw (pagedownload.ts RETRY_MIN_MS, about 1.3 s), then comes back — grey and still
   reading "Retry" (his D3456, 9 Dec 26; PaGate.tsx draws it): "Asking Microsoft…" is only for when Microsoft is asked.
   Nothing new on screen. */
let retryHeld: ReturnType<typeof setTimeout> | null = null
const RETRY_RETELL_MS = 250
/** The Retry button cannot be pressed: Microsoft is being asked, or a press that could not reload is being shown as
    tried. The gate tells the two apart by the state: only 'waiting' is the ask. */
export function paRetryBusy(): boolean { return state === 'waiting' || retryHeld !== null }
function holdRetry(): void {
  if (retryHeld !== null) return
  /* the round over, the button must come back: if telling the screen faults, it is told once more a moment later
     (the round-4 Opus read, 10 Dec 26, finding 5 — it stayed busy and unpressable until something else repainted) */
  retryHeld = setTimeout(() => {
    retryHeld = null
    try { notify() } catch { setTimeout(() => { try { notify() } catch { /* the next paint reads it */ } }, RETRY_RETELL_MS) }
  }, RETRY_MIN_MS)
  notify()
}

/* the sign-in stands where only a fresh page is a way forward (retryPaSignIn, below, says why for each) */
function wantsFreshPage(): boolean { return state === 'in' || state === 'idle' || (state === 'noanswer' && libraryFailed) }

/* THE RELOAD A PRESS COULD NOT MAKE IS OWED, NOT DROPPED (his D3456, 9 Dec 26; as the sign-out's is, ui/logout.ts): one
   press is enough. The moment the waiting save lands — the "Not saved" band's Retry, or the saver getting through by
   itself — the page reloads with nothing more to press, if that press would still reload it: nobody signed in since,
   the sign-in still where only a fresh page helps, and no newer save waiting. Listened for once however often Retry
   is pressed; the button is never held for it — its one round is holdRetry's own. The reopen note is left as it is. */
let owedReload: (() => void) | null = null
function oweReload(): void {
  if (owedReload) return
  owedReload = onSavesLanded(() => {
    owedReload = null
    if (SESSION || !wantsFreshPage() || saveWaiting()) return
    askFreshPage()
  })
}

/* ONE FRESH PAGE AT A TIME (Astra's read of 495d8c09d, 9 Dec 26, finding 1): once a fresh page is on its way, a press
   before it replaces this one asked for it again — on a slow line, restarting the loading. Every reload of this Retry
   comes here. The mark lapses after FRESH_PAGE_GRACE_MS, so a reload the browser called off (its own "Leave site?"
   question, answered Stay) never leaves the button dead for good. */
const FRESH_PAGE_GRACE_MS = 10_000
let freshPageAt = 0
function askFreshPage(): void {
  if (freshPageAt && Date.now() - freshPageAt < FRESH_PAGE_GRACE_MS) return
  freshPageAt = Date.now()
  reloadPage()
}

/** The Retry of the "Microsoft hasn't answered yet" page. What a press does, by where the sign-in stands:
 *  - no answer came (the clock, a refusal by the player, an empty answer, a fault of the app's own): asks Microsoft
 *    again, with a fresh clock;
 *  - Microsoft's library itself did not download, or the page stands for a session lost some other way ('idle', or
 *    'in' with nobody signed in): reloads the page, which asks from the start — or, while a save still waits, holds
 *    the button for one round of the claw and reloads by itself once the save has landed;
 *  - a session in use, "not on the list", or an ask already waiting: nothing. */
export function retryPaSignIn(): void {
  /* the same page also stands for a session lost by a route nobody foresaw (the design §1: "a page with a way forward"):
     there nothing is waiting to be asked again, and the library keeps its first answer for the life of the page, so the
     way forward is a fresh page, which asks Microsoft from the start (T2's code read, 7 Dec 26: Opus F1, Fable F1) */
  /* never over a save still waiting — the app never reloads then (storage/savewait.ts; ui/pageload.tsx, ui/logout.ts
     the same): the press reloads nothing until that save has landed (the fix read, 7 Dec 26: F1), shows as tried
     meanwhile (holdRetry, above), and its reload then follows by itself (oweReload, above — D3456) */
  /* and never under a session in use: the page is drawn only with nobody signed in, and a press that reached here any
     other way must not take the app from a person working in it (Astra's read of T2, 9 Dec 26, finding 3) */
  if (SESSION) return
  /* and the same fresh page where Microsoft's library itself did not download: a browser keeps a failed file failed
     for the life of the page, so a new ask here would fail at once and bring this page straight back (the evidence
     behind D1633 and D1638, ui/pageload.tsx; the round-2 Opus read, 10 Dec 26, finding 1). The failed-page Retry's
     fresh fetch of the file is not made first, for that Retry's own reason in this build: the player's content rules
     refuse the app's own fetches, so it could never come and the reload would never follow (pageload.tsx, T3 (a)).
     Whether the player's reload alone brings a failed file back on an iPhone is the trial walk's to answer, as it is
     for that Retry. The reopen note is left as it is, so the page it names still opens after the fresh sign-in. */
  if (wantsFreshPage()) {
    if (saveWaiting()) { oweReload(); holdRetry() }
    else { owedReload?.(); owedReload = null; askFreshPage() }
    return
  }
  if (state !== 'noanswer') return
  attempt += 1
  state = 'waiting'
  let p: Promise<unknown>
  try { p = quiet(ask()) } catch { p = quiet(Promise.reject(new Error('ask threw'))) }
  attach(p, attempt)
  notify()
}
