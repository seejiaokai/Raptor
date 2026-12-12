/* THE TWO PAGES OF THE SIGN-IN BY MICROSOFT, IN THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T2; the
   design §5; the drawings and words he approved: docs/mock/2026-12-06-trial-signin/, his D3383).

   Drawn by App.tsx in place of the sign-in card when nobody is signed in (no card exists in this build):
   - 'refused' → "This account isn't on the list" (§5.1): no button and no way to ask — in the trial a request would be
     saved only in the stranger's own browser, where no admin sees it (D3365; D293's "Request access" stands in every
     other build). Its words as drawn (D3383): no word "trial", no "can't be added".
   - anything else with no session → "Microsoft hasn't answered yet" (§5.2), with Retry — so a session lost by a route
     nobody foresaw lands on a page with a way forward, never a blank screen. While Microsoft is asked its button reads
     "Asking Microsoft…" and cannot be pressed again; its colour stays, only its words change (the look page's note).
     A press that must wait for a save holds it grey for one round of the claw, still reading "Retry" (D3456).
   While the first answer is awaited this is never mounted: boot() holds the first paint and the start-up claw shows,
   nothing added (D3381).

   Both pages are the sign-in card's look — the mark and "TALON", one card — in classes the app already has, because a
   new rule in the shared stylesheet would change the normal build; both carry the failed-save / "Not kept" band, as the
   sign-in and access screens do (D1657, D1901). No name or address of the person is shown: none is ever read. */
import { useVersion } from '../ui/useStore'
import { SaveBand, useBandUp } from '../ui/SaveStatus'
import { paRetryBusy, paState, retryPaSignIn } from './signin'

// eslint-disable-next-line react-doctor/only-export-components -- the two pages' words he approved (D3383), read by the gate and by its tests, which hold them to those words
export const PA_WORDS = {
  refused: {
    h: 'This account isn’t on the list',
    p: [
      'TALON opens only for the Microsoft accounts on its list. There’s nothing to press or wait for here.',
      'TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the screen or in the Power Apps app’s menu, then sign in with that account.',
    ],
  },
  noanswer: {
    h: 'Microsoft hasn’t answered yet',
    p: [
      'TALON asked Microsoft who’s signed in and has had no answer. That’s usually a slow connection.',
      'Retry asks again. If Microsoft still doesn’t answer, close TALON and open it again.',
    ],
    btn: 'Retry',
    busy: 'Asking Microsoft…',
  },
} as const

/* THE HELD RETRY'S GREY (his D3456, 9 Dec 26; drawn for him first). Set on the button itself: the sign-in card's `.go`
   has no unpressable look of its own, and a rule added to the shared stylesheet would change the normal build. Solid,
   never see-through (a half-transparent cyan over a dark card reads as a fault — the day button's note,
   scheduler/04-pucks-sections.css); the app's own greys; the hover's brightening off. */
const HELD_LOOK = { background: 'var(--edge-2)', color: 'var(--ink-2)', cursor: 'default', filter: 'none' } as const

export function PaGate() {
  useVersion()
  const bandUp = useBandUp()
  const st = paState()
  const refused = st === 'refused'
  /* unpressable while Microsoft is asked — "Asking Microsoft…", those words for that alone — and, for one round of the
     claw, after a press that could not reload because a save still waits, so that press reads as tried (D1636;
     signin.ts holdRetry): grey, its word still "Retry", no new words (D3456) */
  const busy = paRetryBusy()
  const asking = st === 'waiting'
  const w = refused ? PA_WORDS.refused : PA_WORDS.noanswer
  return (
    <div className={'login' + (bandUp ? ' band-up' : '')} id="login">
      <SaveBand screen />
      <div className="login-wrap">
        <div className="lb-mark">
          <svg className="lb-glyph" viewBox="0 -2 60 64" role="img" aria-label="TALON"><path d="M3 8 Q4.9 38.3 24 62 Q11.5 35.8 3 8 Z M16 0 Q17.4 35.0 42 60 Q26.6 31.0 16 0 Z M31 -2 Q36.4 23.5 58 38 Q42.9 19.1 31 -2 Z" /></svg>
          <span className="lb-word">TALON</span>
        </div>
        <div className="login-card acc-card" id="paCard">
          <h2 className="acc-h">{w.h}</h2>
          {w.p.map(t => <p className="acc-p" key={t}>{t}</p>)}
          {!refused && (
            <button type="button" className="go" id="paRetry" disabled={busy} aria-busy={asking || undefined}
              style={busy && !asking ? HELD_LOOK : undefined}
              onClick={() => retryPaSignIn()}>{asking ? PA_WORDS.noanswer.busy : PA_WORDS.noanswer.btn}</button>
          )}
        </div>
      </div>
    </div>
  )
}
