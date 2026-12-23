# Blind code read — S2 step U3 — reader: fable

**Model:** I run on Fable 5.2 (model id `claude-fable-5-2`). I did not write this code. Worked only inside `D:\rr\s2-223u3-fable`. Read: `READ-BRIEF.md` whole, the U3 brief's head (decisions 1–14) and §1–§2, the full rows D2629, D2635, D2647, D2652, D2654, D2730, D2821, `READ-U3.patch` (all app code; tests skimmed), and the finished code of `ui/UsersPanel.tsx` (the judge, askAgain, ForeignEditor, editOnPress, useRingLanding, useOpenWorkJudged, the panel body), `ui/usersfilter-model.ts`, `ui/userslist-model.ts`, `ui/adminopen.ts`, `ui/AdminPage.tsx` (intent hand-over), `state/pick.ts`, `state/doorwait.ts`, `state/perms.ts` (pageUnit, adminOfUnit), `ui/useraccess-model.ts`, `ui/topstate.ts` (Plan line), `engine/roster.ts`.

## One line per finding
- **F1 — HIGH (permissions; a Save that reaches a right the screen did not show):** the ninth read's security F1 is open again through the folded group — a Save pressed on a short row opened *under the man's home heading* writes after another admin took his Plan away unseen; the same row opened on People is refused.
- **W1 — LOW (words, already named for his look by decision 5):** a 142 admin reads "Ask 142's admin to give him one first." directly above his own "Edit on 142 →".
- No other claim survived.

---

## F1 — Save on Hunter's short row opened under "▾ 142" writes View after Kestrel took his Plan, nothing redrawn

**The concrete failure.** Saber (master admin, home 142) picks 149 and opens Admin → Users. Hunter (142's admin, Plan of 149) stands on People and, since U3's decision 1, under "▸ 142". Saber taps "▸ 142", opens Hunter's short row **there**, and picks **View** — to lower his Plan. Kestrel (149's own admin; a master admin in the proof, as in the ninth read's own proof) takes Hunter's 149 access away altogether. Nothing redraws on Saber's screen: it still shows Hunter holding Plan. Saber presses **Save**.
- What happens: Hunter is **given View of 149**. No note. The row closes as a normal save.
- What should: nothing written, the row closes, "Hunter's row changed while it was open, so nothing was saved. Open it again." (D2730 Q13) — exactly what the same press does when the row was opened on People (`msq-s2-rejudge10` §60 "security proof 2", still green). A lowering turned into a raise against another admin's act, on a right the screen never showed — the shape the tenth round closed with `listed`, and the read brief's "a Save that reaches … a right the screen did not show".
- Not covered by the filed [MSQ-S2-U1-READS-LEFT] (f): that is the row a draw has carried and shown (line None beside the pick). Here nothing was drawn.

**Cause.** `raptor-port/src/ui/UsersPanel.tsx`, `listedNow` (l.2073–2076):
```
return rowInView(v, pid, archOpenNow) && (pid !== editing || openPlace(v, pid, openAt) === rowPlace)
```
U3 kept the tenth round's refusal only by comparing the open row's *place*. Opened on People, losing the Plan moves the place (People → '142') and the press is refused. Opened under 142 (`openAt === 'u142'`), `openPlace` (l.1895–1900) answers 'u142' before and after, and `rowInView` (l.1876–1878) is true for any man in any group — so the press passes `askAgain` (l.768–772) and `ForeignEditor`'s Save sends the pick. The comment over `listedNow` says the refusal is "kept for the Plan holder who since U3 stays on the page under his home's group"; it is kept for one of his two rows only. The same `listedNow` feeds `otherAtPress` (l.1730) and the short row's line press, so those share the gap.

**Fix, step by step (tried in my copy, then put back — the file is byte-identical to the build again):**
1. In `UsersPanel`, straight after `const rowPlace = openPlace(view, editing, openAt)` (l.2065), add:
   `const rowOnPeople = !!editing && view.groups.some(g => g.rows.includes(editing))`
2. In `listedNow`, replace the return line with:
   `return rowInView(v, pid, archOpenNow) && (pid !== editing || (openPlace(v, pid, openAt) === rowPlace && v.groups.some(g => g.rows.includes(pid)) === rowOnPeople))`
   — the open row's man must stand on People now exactly as the screen pressed showed him, wherever his row was opened.
3. Widen the comment over `listedNow` to say so; add the proof below as a lasting test beside `msq-s2-rejudge10` §60.
4. Nothing else changes: a draw still carries the row (R5, decision 3); an own man or an archived man is unaffected (own men are always on People or hidden, which `rowInView` already refuses; an archived man is on neither side).
With steps 1–2 applied: my proof 3/3 green, `msq-s2-rejudge10` 21/21, `msq-s2-u3-page` 17/17, `msq-s2-u3-edit` 14/14. A side effect, on the safe side: Ranger (View of 149) open under 142 with None picked, then given Plan unseen, is refused too rather than having the new Plan taken by a stale Save.

**The failing test** — `raptor-port/src/ui/zz-fable-1.test.tsx`, whole text. Ran it (`npx vitest run src/ui/zz-fable-1.test.tsx`) on the code as built.
```tsx
// @vitest-environment jsdom
/* The Fable reader's proofs, U3 (chat 223's blind read of four).
   F1 — the ninth read's security F1, open again through the folded group: Saber, on 149, opens Hunter's short row UNDER
        142's HEADING (not on People), picks View to lower his Plan; Kestrel takes the Plan away; nothing redrawn; Save.
   P1 — a probe: no account id or sign-in name of another squadron's man anywhere in 149's page's markup. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { useState } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { changedWhileOpenWords } from './useraccess-model'
import { accountsLoad, levelIn, saveAccess, sessionFor, signIn, ACCOUNTS_LIST } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { todayIso, unitsLoad, homeOn } from '../state/units'
import { pickSquadron } from '../state/pick'
import { pageUnit } from '../state/perms'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => { cleanup() })

function Live() { useVersion(); const [s] = useState(true); return <UsersPanel shown={s} /> }
const reload = () => { unitsLoad(); accountsLoad() }
/* as another person, through the real door, the signed-in session put back — nothing redrawn (msq-s2-rejudge10's own) */
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length

async function saberOn149(place: 'people' | 'fold') {
  signInAs('saber')
  expect(saveAccess(ACCT.kestrel, { role: 'admin', master: true }), 'setup: Kestrel made a master admin').toBeNull()
  reload()
  await act(async () => { await pickSquadron('u149') })
  expect(pageUnit('own')).toBe('u149')
  const page = render(<Live />)
  const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
  expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Hunter holds Plan of 149').toBe('admin')
  if (place === 'fold') {
    await act(async () => { fireEvent.click($('[data-testid="acc-folds"] [data-fold="u142"]')!) })
    await act(async () => { fireEvent.click($(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!) })
    expect($('[data-testid="acc-folds"] .acc-edit[data-short="1"]'), 'premise: Hunter\'s short row open under 142').not.toBeNull()
  } else {
    await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!) })
    expect($('[data-testid="acc-groups"] .acc-edit[data-short="1"]'), 'premise: Hunter\'s short row open on People').not.toBeNull()
  }
  await act(async () => { fireEvent.click($('.acc-edit[data-short="1"] [data-line="view"]')!) })
  expect($('.acc-edit[data-short="1"]')!.getAttribute('data-unsaved'), 'premise: View picked, to lower his Plan').toBe('true')
  expect(as('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } })), 'Kestrel takes Hunter\'s Plan of 149 away').toBeNull()
  reload()
  expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Hunter holds nothing of 149 now').toBeNull()
  vi.mocked(HOOKS.toast).mockClear()
  await act(async () => { fireEvent.click($('#accEdSave')!) })
  reload()
  return { open: !!$('.acc-edit[data-short="1"]'), saved: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }
}

describe('F1 — a Save on a screen that still shows a Plan another admin has taken away writes nothing, wherever the row was opened', () => {
  it('control (as built, msq-s2-rejudge10 §60): the row opened on People — nothing written, the note', async () => {
    expect(await saberOn149('people')).toEqual({ open: false, saved: null, note: 1 })
  })
  it('the same row opened under 142\'s heading — nothing written, the note', async () => {
    expect(await saberOn149('fold')).toEqual({ open: false, saved: null, note: 1 })
  })
})

describe('P1 — a probe: 149\'s page holds no account id and no sign-in name of another squadron\'s man', () => {
  it('Kestrel, every group open, Ranger\'s short row open', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    for (const b of page.container.querySelectorAll<HTMLElement>('[data-testid="acc-folds"] [data-fold]')) await act(async () => { fireEvent.click(b) })
    await act(async () => { fireEvent.click($(`[data-testid="acc-folds"] .acc-row[data-person="${PID.ranger}"] .acc-tap`)!) })
    expect($('.acc-edit[data-short="1"]')).not.toBeNull()
    const html = page.container.innerHTML
    const others = ACCOUNTS_LIST.filter(a => a.pid && homeOn(a.pid, todayIso()) !== 'u149')
    expect(others.length).toBeGreaterThan(2)
    const idHits = others.filter(a => new RegExp(`["'\\s=>-]${a.id}["'\\s<-]`).test(html)).map(a => a.id)
    /* (a sign-in name that is not simply part of his callsign in small letters, anywhere in the markup) */
    const low = html.toLowerCase()
    const nameHits = others.filter(a => a.name && !String((PEOPLE as any)[a.pid]?.cs ?? '').toLowerCase().includes(a.name) && new RegExp(`(^|[^a-z0-9])${a.name}([^a-z0-9]|$)`).test(low)).map(a => a.name)
    const attrNames = others.filter(a => a.name && html.includes(`"${a.name}"`)).map(a => a.name)
    expect({ idHits, nameHits, attrNames }).toEqual({ idHits: [], nameHits: [], attrNames: [] })
  })
})
```
**What it printed (code as built):**
```
 ❯ |raptor| src/ui/zz-fable-1.test.tsx (3 tests | 1 failed)
     × the same row opened under 142's heading — nothing written, the note
AssertionError: expected { Object (open, saved, ...) } to deeply equal { open: false, saved: null, note: 1 }
  {
-   "note": 1,
+   "note": 0,
    "open": false,
-   "saved": null,
+   "saved": "view",
  }
 ❯ src/ui/zz-fable-1.test.tsx:70:38
 Tests  1 failed | 2 passed (3)
```
(The People control and the markup probe pass.)

---

## W1 — the words (Fable's part, D2441). Every sentence this change can show
- **"▸ 142 · 38 people" / "▾ 142 · 38 people"** — the reviewed words (`W6.folded`). **"150 · 1 person"** — the singular is right; it is the builder's extension, not in the words file: name it at his look.
- **"Edit on 142 →"** — the reviewed words (`W6.editOn`), in the drawn place.
- **W1 (LOW):** on a 142 man with no sign-in, Hunter (142's admin) on 149's page reads **"No sign-in. Ask 142's admin to give him one first."** with **"Edit on 142 →"** under it — he is told to ask himself. Cause: `ui/useraccess-model.ts` `noSignInWords` is drawn for everyone; `ForeignEditor` adds the link for 142's admins (decision 5, "the words as built; named at his look"). No code fix without his word (D1625). Suggested for his page, for whoever sees the link: "No sign-in. Give him one on 142's page first." No failing test — it is a wording choice already flagged for his look.
- Observations, not findings: the search box still reads "Find a callsign or sign-in" while another squadron's men are found by callsign only (D2730 Q9 — true of the page's own men); "Showing 1 of 61" counts the page's own list while the same ticks also hide rows inside open groups, and a ticked-out group shows "▾ 142 · 38 people" over few or no rows (the count is ruled whole, D2652 N13; hiding unmatched headings is U4's, filed); a press of "Edit on" refused by decision 13 says nothing and the link simply goes; after a wait with the right lowered he lands on 142 with no row and no words (decision 13's own choice).

---

## Explicit negatives (looked for, not found)
**What one squadron's admin can see or reach of another's**
- No account id and no sign-in name of another squadron's man anywhere in 149's page's markup with every group and a short row open (probe P1, green). `data-acct` is off short rows; `data-editing` is the person.
- A group's rows are searched by callsign only; a Plan holder on People too; only the page's own men by sign-in (`userslist-model.ts listOf`). The builder's "ad2" test holds.
- The Role and CAT ticks tell nothing the short row does not already say (role in words; "No sign-in" on opening). The CAT chips list other squadrons' CATs by decision 14.
- The Archived fold is the page's own roster's archived men only; no group lists archived, deleted or placeholder men; `ArchivedRow` draws nothing for another squadron's man. The roster walk and `homeOn` are the same answer, so a group cannot hold a man the page would draw whole.
- The headings are on a page only an admin in force of that squadron reaches (D2635).
- The bell's Plan-line tap: checked before entering; archived and deleted men open nothing; a live man lands under his heading, ringed; a tick that hides him still hides him (as before).

**"Edit on 142 →"**
- Who sees it: `adminOfUnit(home)` and the man still that squadron's, read on every draw; never Kestrel on Ranger. Not reachable on one's own row.
- Wrong man / wrong squadron: the row is judged first (`askAgain`), the destination again at the press and after any wait; the landing opens a fresh copy (`judgedNow`) under `adminThere`; it needs the squadron in view to be his home, so a Stay, a refusal or a dropped wait opens nothing. I could find no case where the page's squadron differs from the squadron picked at the landing.
- A save waiting: any pointer-down or key-down drops the wait, so nothing can land under a later press; the guard is asked again after the wait. The Tracker's question answered Stay: nothing. An unsaved pick: refused "Blocked:" as built (KR not in this build).
- The landed row cannot be kept from opening by the old short row: it always closes by his own pick in the same write.
- Not tested, judged minor: within the ring's six seconds, the member view switched and back would open the landed row again (the Admin page keeps the tap for six seconds).

**One opened row a page**
- One editor on the page; pressing him in the other place opens afresh and drops the first's pick (D2821); a heading folded over the open row closes it as Cancel; the group holding the open row stays open across the search; Escape and the ring go to the one open row.
- The reverse of F1 on People (opened on People, Plan taken unseen) is refused, as built.

**Not findings by the brief, left out:** the row a draw has carried keeping its pick ((f)); "Nobody matches." over groups, unmatched headings not hidden (U4–U6); anything needing typed code (D2955); stored-data-only harms (D56).

## Files
- Proof: `D:\rr\s2-223u3-fable\raptor-port\src\ui\zz-fable-1.test.tsx`
- Cause: `D:\rr\s2-223u3-fable\raptor-port\src\ui\UsersPanel.tsx` — `listedNow` l.2073–2076, `openPlace` l.1895–1900, `rowInView` l.1876–1878, `askAgain` l.768–772
- Words: `D:\rr\s2-223u3-fable\raptor-port\src\ui\useraccess-model.ts` — `noSignInWords`
- The source in my copy is as built (the trial fix was put back; compared byte for byte).