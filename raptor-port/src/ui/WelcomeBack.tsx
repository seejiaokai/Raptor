/* HIS OWN "WELCOME BACK" ([ONE-DOOR], owner D305, 27 Sep 26 — "I also want that option for the user to update his own
   quals"). Restore on Admin → Users sets `back` on his Person (leavewar/sync.ts restoreBody — every Restore, with or
   without an account: round 1, Fable F12 / Astra 5); on his first sign-in after it he is told, under the top bar on
   every page, to check his quals and CAT. It changes nothing (D284). "Check my quals" opens his own Quals row (he edits
   it — D149); "Later" puts it away. Either clears `back` — his OWN row only (state/accounts.ts markBackSeen, the
   `person.backSeen` command). An admin in the member view (D292) sees his own, never another's; a person waiting and
   an account suspended never reach the Shell. The words are the approved mock-up's (docs/mock/one-door.html
   §6, D322). */
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { me, roleOf } from '../state/perms'
import { markBackSeen } from '../state/accounts'
import { focusQualsRow } from '../state/view'
import { notify, setPage } from '../state/store'
import { UNIT } from '../engine/unitview'
import { homeOn, todayIso } from '../state/units'
import './postout.css'

export function WelcomeBack() {
  const id = me()
  const who = roleOf()
  if (!id || (who !== 'admin' && who !== 'member')) return null
  const p = (PEOPLE as any)[id]
  if (!p || !p.back || p.archived || p.deleted) return null
  /* ONLY ON HIS OWN SQUADRON (D2628 C4, D2627 A18 — the guard rail's plan §18.5, step K6): with another squadron in view
     the card waits, his `back` mark kept — so "Check my quals" never brings his own squadron back without a word (a View
     holder) nor opens another squadron's Quals where his row is not (a Plan holder); it is drawn again once his own
     squadron is in view. The page door below is its belt (§4.1 row 12). */
  if (UNIT !== homeOn(id, todayIso())) return null
  const seen = (then?: () => void) => {
    const bad = markBackSeen()
    if (bad) { HOOKS.toast(bad, 'warn'); return }
    if (then) then()
    notify()
  }
  return (
    <div className="back-prompt welcome-back" id="welcomeBack">
      <span><b>Welcome back, {p.cs}</b> — check your quals and CAT.</span>
      {/* ("Discard what you typed?" first where Quals' page change loses a form of two boxes — his D3446, card 156 part 1, round
          four's picture 04. What the press sets — his card seen, his row outlined — goes on the door's `then` (the KR-4 rule), so
          Keep editing writes nothing; a mark the app refuses now warns on Quals, not on the page he was on — named for his look in
          the G1-5 report: R4) */}
      <button className="abtn primary" id="welcomeCheck" onClick={() => { setPage('quals', {}, () => seen(() => focusQualsRow(id))) }}>Check my quals</button>
      <button className="abtn" id="welcomeLater" onClick={() => seen()}>Later</button>
    </div>
  )
}
