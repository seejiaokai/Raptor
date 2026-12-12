/* The login page — markup mirrored 1:1 from the reference (same classes,
   same ids, same copy), behaviour through the store's session state.
   [ACCOUNTS] (26 Sep 26): the card stands for the defence-mail sign-in (D166 (2)) —
   the username plays the defence mail address, the password the organisation's
   (Microsoft checks both at the database step; the app never keeps a password).
   state/accounts.ts signIn turns what was typed into one of: in, as that callsign;
   his account switched off; on no list (ask for access); or asked and waiting (D204 —
   the guest view a switch once opened to a person waiting is removed, D2239). The card
   itself is unchanged (the 7 Aug 26 "login page stays simple"). */
import { useEffect, useReducer, useRef, useState } from 'react'
import { signIn, sessionFor } from '../state/accounts'
import { resetSession, notify, setPage } from '../state/store'
import { takeReopen } from './pagedownload'
import { SaveBand, useBandUp } from './SaveStatus'
import { saveWaiting, saveSending, onlyDocWritesWaiting, saveRefused, onSaveStatus } from '../storage/savewait'
import { reloadOwed, keepNameForReload, signedInHere, signInWaitsForReload } from './logout'
import { whoKey } from '../state/docs'
import { peekKeptName, dropKeptName, noteKeptName } from './signinhold'

/* the words of the held sign-in (his D2205, D2322 — pictures 10, f6b, f6a) */
const HELD_WAITING = 'Waiting for the last change on this page to save.'
const HELD_NOT_YET = 'The last change has not saved yet — check the connection. Sign in waits until it saves.'
const KEPT_SAVED = 'Saved. Press Sign in again.'
/* WHAT THE HOLD WAITS FOR: A CHANGE — a text save refused, not yet sent, or on its way (step G; his D2205 M2, D2322), as
   storage/savewait.ts saveSettling read it before the bring-in of main, 11 Dec 26. A document write not yet confirmed
   now counts as "waiting" there too (the hosting trial), and that wait is not this hold's: it ends by itself within
   three seconds, and sign-out's own gate holds the press for it (ui/logout.ts signInWaitsForReload — a press that does
   nothing on screen, so another person's press can still take the last person's warning down at once, his D3469) */
const changeSettling = (): boolean => saveSending() || (saveWaiting() && !onlyDocWritesWaiting())

export function Login() {
  /* the page after the owed reload: his name kept (ui/signinhold.ts — read, thrown away at the press of Sign in), with
     "Saved. Press Sign in again." until he presses it */
  const [user, setUser] = useState(() => peekKeptName() || '')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [kept, setKept] = useState(() => !!peekKeptName())
  /* A SIGN-IN HELD WHILE THE LAST CHANGE ON THIS PAGE SAVES (batch 1's second half §8 — step G; his D2205 M2, D2322;
     picture 10): on a shared computer the last person signed out with a change still waiting; signing in now would save
     it under the next person's name. So the press is held — "Signing in…", greyed, one line under it — until it lands:
     then the sign-out's owed reload runs first (ui/logout.ts — it gives him a fresh Tracker), his typed name kept for the
     card after it, never the password; with no reload owed, he is signed in by himself. A refused save turns the line to
     "not saved yet"; the "Not saved" band above keeps its Retry. */
  const [held, setHeld] = useState(false)
  const typed = useRef({ user: '', pass: '' })
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  /* a save that failed shows here too, across the top, the page moved down under it (D1657); a browser's "Not kept" band the same (D1901) */
  const bandUp = useBandUp()

  /* true: let in on this page. false: a wrong password, or sign-out's reload comes first (the gate, below) */
  const enter = (u: string, p: string): boolean => {
    const r = signIn(u, p)
    if (r.kind === 'bad') { setErr('Incorrect username or password.'); return false }
    setErr('')
    /* sign-out's reload still held for a warning to be read (ui/logout.ts, his D3459): the page reloads FIRST and nobody
       is let in on this one, which still holds the last person's squadron (the security read of 11 Dec 26 — R2). The
       person signs in on the clean page; a wrong password, above, keeps its message and the wait. The same where the
       reload is held only for a document write — it comes when the write lands — where sign-out is still sending its
       saves, and where the reload is already called and the browser has not replaced the page yet: there this press
       does nothing, or, on a page still standing some seconds after, asks the reload again (N3, N4 of chat 351's fix
       read; S4 of chat 352's; T3 of its third read). The gate is told WHOSE password was right — the session this
       press would start, not yet set — since the person who signed out alone waits out a document warning: the files
       are his; anyone else gets the reload with no wait for a warning — at once, or once a save still on its way has
       ended — and from his press the warning is off the page (T1 of chat 352's third read, U1 of its fourth, D3459). */
    const next = sessionFor(r)
    if (signInWaitsForReload(whoKey(next))) return false
    /* someone signed in on this page: no reload is owed to it any more (step G) — only once the gate above let him in */
    signedInHere()
    /* resetSession (state/store.ts), not the bare setSession — a login must land
       the incoming session on a clean view, not whatever page/selection/preview
       the PREVIOUS session (on a shared browser) left behind. */
    resetSession(next)
    /* after Retry on a failed page download reloaded the app, its page reopens by itself (D1635): read once, thrown away;
       only someone let into the app goes there — the access screens keep their own first screen */
    const back = takeReopen()
    if (back && r.kind === 'ok') setPage(back)
    notify()
    return true
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (held) return
    const wasKept = kept
    /* a wrong name or password is said at once, never held — and drops nothing: on the "Saved. Press Sign in again."
       card a mistyped password keeps the card and his kept name, so the reload on its way, or his next press, still
       keeps it (D2322 — the narrow read of the kept-name fix, chat 361, 12 Dec 26) */
    const r = signIn(user, pass)
    if (r.kind === 'bad') { setErr('Incorrect username or password.'); return }
    setKept(false); dropKeptName()
    if (changeSettling()) {
      setErr('')
      /* JOINED WITH THE HOSTING TRIAL'S GATE (the bring-in of main, 11 Dec 26): the held press is still a press of Sign in
         with a right password, so sign-out's gate is told of it now, not only when the hold ends — from another person's
         press the last person's document warning is off the page at once, and the reload is arranged for the moment the
         save lands (ui/logout.ts signInWaitsForReload; his D3469). Its answer is not needed here: the press is held
         either way (his D2205, D2322), and enter asks the gate again before anyone is let in */
      signInWaitsForReload(whoKey(sessionFor(r)))
      typed.current = { user, pass }
      keepNameForReload(user)
      setHeld(true)
      return
    }
    /* the kept card's press keeps his name for any reload the gate asks again inside enter (ui/logout.ts reAskReload —
       Astra's F1 of the same reads); a press that lets him in clears it (signedInHere) */
    keepNameForReload(wasKept ? user : '')
    if (enter(user, pass) || !wasKept) return
    /* the press the "Saved. Press Sign in again." card asked for, held by sign-out's gate all the same — the owed reload
       on its way, or a document warning of his still on screen (ui/logout.ts signInWaitsForReload): nobody is let in, and
       the page after the reload keeps his name, as D2322 says, never an empty card (the bring-in of main's reads, 12 Dec
       26 — the fresh Opus read's F1, the security read's F2): kept for a reload still to come, and written now for one
       already asked */
    noteKeptName(user)
    setPass(''); setKept(true)
  }
  /* while held: every change of the saver redraws the line, and its landing ends the hold */
  useEffect(() => {
    if (!held) return
    const off = onSaveStatus(() => {
      if (changeSettling()) { redraw(); return }
      off()
      setHeld(false)
      /* the sign-out's reload is owed: it runs (or has run) — never sign in on a page about to go. The card shows what the
         page after it will (picture f6a) — his name, the password empty, "Saved. Press Sign in again." — so a reload held
         back (a "Leave site?" answered Stay) never leaves him waiting: one more press asks sign-out's gate, which asks the
         reload again — he signs in on the page after it, his name still kept (submit, above) */
      if (reloadOwed()) { setPass(''); setKept(true); return }
      /* …and where the hosting trial's gate holds the press for a reload on its way by another road (sign-out still
         sending, the reload already asked, a document warning being read — ui/logout.ts), the same card: the name stays
         kept for the page after it */
      if (!enter(typed.current.user, typed.current.pass)) { setPass(''); setKept(true); return }
      keepNameForReload('')
    })
    return off
  }, [held])

  return (
    <div className={'login' + (bandUp ? ' band-up' : '')} id="login">
      <SaveBand screen />
      <div className="login-wrap">
        {/* the squadron eyebrow ("142") was removed at the owner's ask
            (8 Sep 26); the .lb-unit CSS is left in place, unused, harmless */}
        {/* the mark: a raptor in the stoop, wings swept, tail split */}
        <div className="lb-mark">
          <svg className="lb-glyph" viewBox="0 -2 60 64" role="img" aria-label="TALON"><path d="M3 8 Q4.9 38.3 24 62 Q11.5 35.8 3 8 Z M16 0 Q17.4 35.0 42 60 Q26.6 31.0 16 0 Z M31 -2 Q36.4 23.5 58 38 Q42.9 19.1 31 -2 Z" /></svg>
          <span className="lb-word">TALON</span>
        </div>
        {/* the name it stands for (D1590, D1606): Training, Availability, Leave & Ops Nexus */}
        <div className="lb-sub"><b>T</b>raining · <b>A</b>vailability<br />
          <b>L</b>eave &amp; <b>O</b>ps <b>N</b>exus</div>

        <form className="login-card" id="loginForm" onSubmit={submit}>
          {/* each label names its box (React Doctor label-has-associated-control, 6 Nov 26): a screen reader reads
              "Username" on the box, and a press on the word puts the caret there; nothing drawn changes */}
          <label htmlFor="luser">Username</label>
          {/* eslint-disable-next-line react-doctor/no-autofocus -- the sign-in card is the whole page and the username its first box: the caret waits there so a person types straight away, as the app has always opened (the 7 Aug 26 "login page stays simple") */}
          <input id="luser" autoComplete="username" placeholder="username" autoFocus
            value={user} onChange={e => setUser(e.target.value)} />
          {/* the page after the owed reload (picture f6a): one line under the kept name */}
          {kept && <p className="lnote kept" id="lkept">{KEPT_SAVED}</p>}
          <label htmlFor="lpass">Password</label>
          <input id="lpass" type="password" autoComplete="current-password" placeholder="password"
            value={pass} onChange={e => setPass(e.target.value)} />
          <div className="err" id="lerr">{err}</div>
          <button className="go" type="submit" disabled={held}>{held ? 'Signing in…' : 'Sign in'}</button>
          {/* held (pictures 10, f6b): one line under the button, "not saved yet" once a save was refused */}
          {held && <p className="lnote" id="lheld" role="status">{saveRefused() ? HELD_NOT_YET : HELD_WAITING}</p>}
          {/* the demo-credentials hint (a/a · user/user) is deliberately NOT
              printed here any more (owner, 24 Aug 26 — "can u not show the
              admin and user login on the front page?"). The accounts
              themselves are unchanged — this hides the reminder from the
              public page, it does not secure the prototype auth. */}
        </form>

        <details className="login-build">
          <summary>build <b id="bstamp">29JUL·B55</b></summary>
          <div className="bt"><b>React port</b>. The single-file reference (build 29JUL·B55) is being ported engine-first: the validation engine, the amendment machinery and the state store are across with their regression assertions; the screens are arriving surface by surface, each rendered from the same markup builders the reference uses so the page you see is the page the 728-assertion suite verifies.</div>
        </details>
      </div>
    </div>
  )
}
