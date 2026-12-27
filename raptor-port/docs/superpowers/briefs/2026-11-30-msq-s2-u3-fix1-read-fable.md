Model: Fable 5.2 (claude-fable-5-2) — the reader named fable, blind, on the copy `D:\rr\s2-223u3f1-fable` only.

## Findings, one line each

- **F1 — MEDIUM (permissions).** Fix A guards one direction only for a row that was put away: a short row put out of sight whose man is then GIVEN Plan comes back open by itself with the old pick, and its Save lowers the Plan. Reproduced.
- **F2 — LOW (keyboard, fix E's aim).** Escape (and Cancel) on a short row whose group stands open only because it holds the open row folds the group, the man's row vanishes, and the keys go nowhere. Reproduced on two roads.
- No other hole found. The press-time guards of fix A, fixes B, C and D, and the words hold as far as I could read and test them (negatives at the end).

Both proofs were run one file at a time from `raptor-port`; both fail on the finished code as shown. I also ran the fix round's own two page test files (`msq-s2-u3-page.test.tsx` 24 passed, `msq-s2-rejudge10.test.tsx` 26 passed). No full suite, no build. My two proof files are left in `raptor-port/src/ui/`; nothing else in the copy was changed.

---

## F1 — a put-away short row, its man GIVEN Plan meanwhile, comes back open and its Save lowers the Plan (MEDIUM)

**The concrete failure**
- Who: Kestrel (149's own admin) on 149's Admin → Users. Hunter (142's admin) holds nothing of 149.
- Presses: opens "▸ 142", opens Hunter's short row, picks View (to GIVE him View), then types something in the search that hides the row.
- Meanwhile Saber (master admin) gives Hunter Plan of 149.
- Kestrel clears the search.
- What happens: Hunter's row is drawn OPEN under 142 with no press, View picked, "not saved". Save writes View, so the Plan Saber just gave is lowered to View. No note.
- What should happen: the row comes back closed, silently, exactly as the mirror case does (Plan TAKEN while put away — fix A's own test "the same row pressed under ▾ 150 — brought back closed").
- The rule: the read brief's fix A says "a Save after his Plan was taken (or given)… is refused… and the row put away and brought back is closed"; the fifth round's finding 2 (kept in `stillListed`'s comment) is that a put-away row is never brought back open with a pick whose Save does something the admin did not choose. D2626 (Plan is given and ended on purpose) is what the stale View undoes.
- Honest limit: once redrawn, the row's second line reads "also plans 149" and Hunter is also on People, so the screen is truthful at the Save. It is the same state a row left ON screen reaches by design (R5). What is wrong is only that a row he put away re-opens by itself holding a pick made when it meant something else. A worse variant by the same road: Ranger (View of 149), None picked, put away, given Plan — Save removes the Plan entirely (read, not separately run).

**Cause** — `raptor-port/src/ui/UsersPanel.tsx` line 1482, in `stillListed`:
`&& !(seen.at.people && !onPeople(v, pid))` asks only "was on People, now is not". The press-time guard (`listedNow`, line 2106) compares both ways (`onPeople(v, pid) === rowOnPeople`); this one does not.

**Fix, step by step**
1. Line 1482: replace the clause with `&& seen.at.people === onPeople(v, pid)`.
2. In the comment above `PageAt` (lines 1459–1465) change "whose man has since left People" to "whose man has since left People, or come onto it".
3. Add the test below to `msq-s2-rejudge10.test.tsx` §60-at-U3 beside `putAway` (it must fail first, then pass).
4. Re-run `msq-s2-rejudge10`, `msq-s2-rejudge5` and `msq-s2-u3-page` (own men and archived men are unaffected: for them the answer is the same before and after — true/true or false/false).

**The failing test — whole text (`raptor-port/src/ui/zz-fable-1.test.tsx`), run**
```tsx
// @vitest-environment jsdom
/* fable proof 1 — a short row PUT AWAY under his home's heading, its man GIVEN Plan of the page's squadron meanwhile:
   brought back, is it open with the old pick, and does its Save lower the Plan nobody on this screen saw given? */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { useState } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { changedWhileOpenWords } from './useraccess-model'
import { accountsLoad, levelIn, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { todayIso, unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { clearToast } from './toast'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => { cleanup(); clearToast(); document.getElementById('toastEl')?.remove(); document.getElementById('srSay')?.remove() })

function Live() { useVersion(); const [s] = useState(true); return <UsersPanel shown={s} /> }
const reload = () => { unitsLoad(); accountsLoad() }
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
const fold = (u: string) => `[data-testid="acc-folds"] [data-fold="${u}"]`
const under = (u: string, pid: string) => `[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`
const onPeople = (pid: string) => `[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`

describe('fable 1 — a put-away short row whose man was GIVEN Plan meanwhile', () => {
  it('Kestrel: Hunter holds nothing of 149; row open under 142, View picked; put away by the search; Saber gives Hunter Plan of 149; search cleared — the row must not come back open with View picked, and no Save may lower the Plan', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } }), 'setup: Kestrel ends Hunter\'s Plan of 149').toBeNull(); reload()
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    const click = async (s: string) => { await act(async () => { fireEvent.click($(s)!) }) }
    const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
    expect($(onPeople(PID.hunter)), 'premise: Hunter is not on People').toBeNull()
    await click(fold('u142'))
    await click(`${under('u142', PID.hunter)} .acc-tap`)
    await click('.acc-edit[data-short="1"] [data-line="view"]')
    expect($('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved'), 'premise: View picked, not saved').toBe('true')
    await find('zzzz')
    expect($('.acc-edit'), 'premise: put away').toBeNull()
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })), 'Saber gives Hunter Plan of 149').toBeNull(); reload(); notify() })
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Hunter holds Plan of 149 now').toBe('admin')
    vi.mocked(HOOKS.toast).mockClear()
    await find('')
    const reopened = !!$('.acc-edit')
    const where = $(`${onPeople(PID.hunter)} .acc-edit`) ? 'people' : $(`${under('u142', PID.hunter)} .acc-edit`) ? 'fold' : 'none'
    const pick = $('.acc-edit[data-short="1"] [aria-pressed="true"]')?.getAttribute('data-line') ?? null
    const unsaved = $('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved') ?? null
    if ($('#accEdSave')) await click('#accEdSave')
    reload()
    const got = { reopened, where, pick, unsaved, after: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }
    console.log('FABLE-1', JSON.stringify(got))
    expect({ reopened: got.reopened, after: got.after }).toEqual({ reopened: false, after: 'admin' })
  })
})
```
**What it printed**
```
FABLE-1 {"reopened":true,"where":"fold","pick":"view","unsaved":"true","after":"view","note":0}
AssertionError: expected { reopened: true, after: 'view' } to deeply equal { reopened: false, after: 'admin' }
Test Files  1 failed (1)   Tests  1 failed (1)
```

---

## F2 — Escape (and Cancel) where the group is open only for the open row: the group folds, his row vanishes, the keys go nowhere (LOW)

**The concrete failure — road (a), the everyday one**
- Who: Kestrel (149's own admin). Types "Ranger" in the search; "▾ 142" opens on the match; he opens Ranger's short row; clears the search. The row and "▾ 142" stay (decision 3).
- Presses Escape (the same happens with Cancel, and after a Save).
- What happens: the row closes, "142" folds itself in the same moment, Ranger's row is no longer on the page, and the keyboard is left on nothing (the page body). A keyboard user must tab from the top of the page again; a mouse user sees the man he was working on disappear.
- **Road (b):** Kestrel opens Hunter on People; Saber takes Hunter's Plan of 149; the page redraws and carries the open row under "▾ 142" (R5); Escape — same result.
- What should happen: the keys go back to the row that was open (fix E: "Escape on a row returns the keyboard to the copy of the man's row that was open"; his D2396 (p) "the keys back on the row"; the design guide's rule that the keys return to what opened it). The comment on line 2166 promises "his row wherever the page now draws it" — here the page draws it nowhere.

**Cause** — `UsersPanel.tsx`:
- `foldOpen` (line 1913): a group is open for `f.unit === rowPlace` or his tap/press/match. In both roads none of the latter holds, so the instant the row closes the group folds.
- `escRowAt` (lines 1918–1924) then finds no row in that group, no open row, and no other copy, and returns null; `useEscRow` hands null to `keysBack`.
- Older than this fix round in its root (U3 as first built), but it is the same promise fix E set out to keep, and the new place-keyed lookup does not cover it.

**Fix, step by step** (the choice in step 1 is a small product point — worth one line at his look)
1. Recommended: a group that held the open row stays open when the row closes by Cancel, Escape or its own Save. In `UsersPanel`, beside `pressFold`, add:
   `const closeRowHere = (found?: true) => { if (heldPlace && heldPlace !== PEOPLE_AT) setFolds(fo => (q ? { ...fo, q: { ...fo.q, [heldPlace]: true } } : { ...fo, tap: { ...fo.tap, [heldPlace]: true } })); closeRow(found) }`
2. Hand `closeRowHere` in place of `closeRow` to `PersonRow`'s `onClose` (line 2180) and to `useEscRow` (line 2170). Leave `pressFold` on the plain `closeRow` (a heading pressed over the row must still fold), and leave the Archived row's `onClose` (line 2266) as it is.
3. If he prefers the group to fold: instead make `escRowAt`'s last fallback the group's heading and let `useEscRow` focus an element that has no `.acc-tap` inside it (`row(k)?.querySelector('.acc-tap') ?? row(k)`), returning `[data-testid="acc-folds"] [data-fold="<place>"]`.
4. Add the test below to `msq-s2-u3-page.test.tsx`, fix round 1 E.

**The failing test — whole text (`raptor-port/src/ui/zz-fable-2.test.tsx`), run**
```tsx
// @vitest-environment jsdom
/* fable proof 2 — Escape on a short row whose group is drawn open ONLY because it holds the open row (decision 3): the
   search that opened "▾ 142" cleared, or the man carried there by a regrouping. Closed, where do the keys go? */
import { describe, it, expect, afterEach } from 'vitest'
import { useState } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { clearToast } from './toast'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => { cleanup(); clearToast(); document.getElementById('toastEl')?.remove(); document.getElementById('srSay')?.remove() })

function Live() { useVersion(); const [s] = useState(true); return <UsersPanel shown={s} /> }
const reload = () => { unitsLoad(); accountsLoad() }
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
const under = (u: string, pid: string) => `[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`
const onPeople = (pid: string) => `[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`
const where = (): string => {
  const a = document.activeElement as HTMLElement | null
  if (!a || a === document.body) return 'nowhere (the page body)'
  return a.id ? `#${a.id}` : a.getAttribute('data-fold') ? `heading ${a.getAttribute('data-fold')}` : a.className
}

describe('fable 2 — Escape where the group stands open only for the open row', () => {
  it('Kestrel finds "Ranger", opens his row under 142, clears the search (the row and "▾ 142" stay — decision 3), presses Escape: the keys must be on Ranger\'s row or on the 142 heading, never nowhere', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
    await find('Ranger')
    await act(async () => { fireEvent.click($(`${under('u142', PID.ranger)} .acc-tap`)!) })
    await find('')
    expect($(`${under('u142', PID.ranger)} .acc-edit`), 'premise: still open under 142, the search cleared').not.toBeNull()
    const cancel = $('#accEdCancel')!
    cancel.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    const got = { closed: !$('.acc-edit'), fold: $('[data-fold="u142"]')!.getAttribute('aria-expanded'), rowDrawn: !!$(under('u142', PID.ranger)), keys: where() }
    console.log('FABLE-2a', JSON.stringify(got))
    expect(got.closed).toBe(true)
    expect(got.keys).not.toBe('nowhere (the page body)')
  })
  it('Kestrel opens Hunter on People; Saber takes his Plan of 149 (the page redraws, the row carried under "▾ 142" — R5); Escape: the keys must not be nowhere', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($(`${onPeople(PID.hunter)} .acc-tap`)!) })
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload(); notify() })
    expect($(`${under('u142', PID.hunter)} .acc-edit`), 'premise: carried under 142, open').not.toBeNull()
    $('#accEdCancel')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    const got = { closed: !$('.acc-edit'), fold: $('[data-fold="u142"]')!.getAttribute('aria-expanded'), rowDrawn: !!$(`.acc-row[data-person="${PID.hunter}"]`), keys: where() }
    console.log('FABLE-2b', JSON.stringify(got))
    expect(got.closed).toBe(true)
    expect(got.keys).not.toBe('nowhere (the page body)')
  })
})
```
**What it printed**
```
FABLE-2a {"closed":true,"fold":"false","rowDrawn":false,"keys":"nowhere (the page body)"}
FABLE-2b {"closed":true,"fold":"false","rowDrawn":false,"keys":"nowhere (the page body)"}
AssertionError: expected 'nowhere (the page body)' not to be 'nowhere (the page body)'   (both tests)
Test Files  1 failed (1)   Tests  2 failed (2)
```

---

## The words people read (D2441) — what this change can show

- No new sentence is added by the fix round. The ones it now shows in new places read true there:
  - "Hunter’s row changed while it was open, so nothing was saved. Open it again." after a Save under "▾ 142" when his Plan was taken or given unseen — true, and he can open it again (his row is still under 142).
  - The short row's line on a desktop: "Pilot · CAT IP · admin · also plans 149" and "· master admin, full access" — the drawings' own words, even spacing by the test's reading of the style rules.
- One thing for his look, not a finding (it is fix C as the brief states it): when a search or a tick hides the man whose row is open, his heading reads "▾ 142 · 38 people" over an empty list, and nothing on the page says an unseen row with an unsaved pick is being held there. Pressing that heading drops the pick without a word (E9h was ruled for a row he can see). The leave-guard still counts it, so nothing is lost by leaving the page; the silent drop is only by that one press.
- The fixer's flagged reading (a heading folded over his open row during a search stays folded when the search is cleared) reads sensibly on screen; it is his to confirm, as the brief says.

## Explicit negatives (read, and where marked, run)

- **Fix A at a press:** Save, a line press, "Edit on 142 →" and the other-piece-of-open-work check all go through the one page function, which now compares both his place and whether People shows him — Plan taken or given unseen, opened on People or under the heading, is refused with the note (the round's four tests ran green here). I found no press that reaches a right the screen did not show. No loop from the new comparison on a draw (it settles in one draw).
- **Fix A, put away, Plan TAKEN:** closed silently, both rows (ran green).
- **Fix B:** the role words show on every short row (under a heading and a Plan holder's on People); a whole row still leaves its role to the badge. No account id, sign-in name or other squadron's detail is added to the short row. How it wraps on a narrow phone I could not judge from code — the walk's to see.
- **Fix C:** the held heading shows only what the search leaves in it (the hidden man is not drawn); a row opened on People holds no group open; an archived man's row holds none; folding closes exactly as Cancel (nothing written, guard count dropped). No way found for the held heading to reveal or reach anything the page did not already offer.
- **Fix D:** the CAT choices add only the page's own archived men — the list read is the page's squadron's alone; another squadron's archived men are on no list, so R6 holds.
- **Fix E:** opened under a heading, Escape returns the keys to that copy; opened on People, to People's (ran green); the Archived fold's row is found by its own list. The exception is F2.
- **"Edit on 142 →"** is untouched by this round; its press now also meets the stronger listed check, which only refuses more. Nothing new for a wrong man, wrong squadron or a lowered right.
- **Not findings, left out as briefed:** developer-tools roads (D2955), stored-data-only harm (D56), a scheduler who is not an admin (D785), the filed items (the regrouped row on screen keeping its pick, U4/U5/U6's parts, K11).
- **Not done:** no run of the app in a browser, no phone or desktop picture — this is a code read with tests; spacing and wrapping are the walk's.