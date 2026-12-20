/* The login page — markup mirrored 1:1 from the reference (same classes,
   same ids, same copy), behaviour through the store's session state.
   [ACCOUNTS] (26 Sep 26): the card stands for the defence-mail sign-in (D166 (2)) —
   the username plays the defence mail address, the password the organisation's
   (Microsoft checks both at the database step; the app never keeps a password).
   state/accounts.ts signIn turns what was typed into one of: in, as that callsign;
   his account switched off; on no list (ask for access); or asked and waiting (D204 —
   the guest view a switch once opened to a person waiting is removed, D2239). The card
   itself is unchanged (the 7 Aug 26 "login page stays simple"). */
import { useState } from 'react'
import { signIn, sessionFor } from '../state/accounts'
import { resetSession, notify } from '../state/store'
import { setPage } from '../state/view'
import { takeReopen } from './pagedownload'
import { timingOn, timingMark, now as timingNow } from './timing'
import { SaveBand, useBandUp } from './SaveStatus'
import { signInWaitsForReload } from './logout'
import { whoKey } from '../state/docs'

export function Login() {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  /* a save that failed shows here too, across the top, the page moved down under it (D1657); a browser's "Not kept" band the same (D1901) */
  const bandUp = useBandUp()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const r = signIn(user, pass)
    if (r.kind === 'bad') { setErr('Incorrect username or password.'); return }
    /* the ?timing readout's mark (D2481): sign in pressed and accepted — nothing at all without the switch */
    if (timingOn()) timingMark({ kind: 'signin', t: timingNow() })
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
    if (signInWaitsForReload(whoKey(next))) return
    /* resetSession (state/store.ts), not the bare setSession — a login must land
       the incoming session on a clean view, not whatever page/selection/preview
       the PREVIOUS session (on a shared browser) left behind. */
    resetSession(next)
    /* after Retry on a failed page download reloaded the app, its page reopens by itself (D1635): read once, thrown away;
       only someone let into the app goes there — the access screens keep their own first screen */
    const back = takeReopen()
    if (back && r.kind === 'ok') setPage(back)
    notify()
  }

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
          <label htmlFor="lpass">Password</label>
          <input id="lpass" type="password" autoComplete="current-password" placeholder="password"
            value={pass} onChange={e => setPass(e.target.value)} />
          <div className="err" id="lerr">{err}</div>
          <button className="go" type="submit">Sign in</button>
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
