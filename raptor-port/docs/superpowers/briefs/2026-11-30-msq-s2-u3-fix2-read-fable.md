Model: Fable 5.2 (claude-fable-5-2) — the reader named fable, blind, on the copy D:\rr\s2-223u3f2-fable.

## Findings, one line each
- F1 — LOW — Escape on a Plan holder's row opened on People, his Plan gone with nothing redrawn: the row closes and the keyboard is left on nothing (the page body). Proved by a failing test. Older than round 2 (round 1 gives the same); round 2's "never to nothing" was built for rows under a heading only, so this road is left open.
- No other claim survived. R2-1: no hole found. R2-2 as briefed (rows under a heading): no hole found. Words (D2441): round 2 shows no new sentence; no new fault in U3's sentences.

## F1 — LOW — Escape leaves the keys nowhere when the People row is gone as it closes

**The concrete failure**
- Who: Kestrel (149's own admin) on 149's Admin → Users, using the keyboard.
- Set-up: Hunter (142's admin, Plan of 149) stands on People and under "▸ 142", which is folded.
- Presses: Kestrel opens Hunter's row on People; the keys are on its Cancel. Hunter's Plan of 149 goes with nothing redrawn (a Plan replaced from a date as the day rolls — a grant carries a `from` date — or another admin's change not yet drawn). Kestrel presses Escape.
- What happens: the row closes; the draw that follows shows Hunter off People, 142 still folded; the keyboard is on the page body. The next Tab starts from the top of the page.
- What should: the keys on the nearest thing still on the page where he was working — the "▸ 142" heading that now holds his only row, or that row if 142 is open. This is round 2's own rule (R2-2: "never to nothing"; the design guide §2 it cites).
- With 142 open by his tap the same press puts the keys on Hunter's row under 142 — right, his only row then (my pin, passes).
- Variant by reading only, not run: a row under a heading whose squadron has one live man (150 is "1 person" in the test world); that man archived or posted out unseen; Escape — the heading itself is gone (decision 4), so `escBackAt` finds neither row nor heading.

**Cause** — `raptor-port/src/ui/UsersPanel.tsx`, `escBackAt`, lines 1933–1939.
- Line 1935: for a row on People it returns `escRowAt(key)?.querySelector('.acc-tap') ?? null`. `escRowAt` (lines 1919–1925) looks in People, then for an open row, then for any row of his on the page. Hunter is off People and 142 is folded, so all three miss.
- Lines 1937–1938: the heading fallback exists only for a key whose place is a squadron, and only for that one squadron.
- `useEscRow` (`raptor-port/src/ui/sheetfocus.ts` line 296) then calls `keysBack` with null.

**Fix, step by step** (all in `escBackAt`; `homeOn` and `todayIso` are already imported in the file)
1. Read the man from the key: `const pid = key.slice(cut + 1)`.
2. Add a helper inside it: `under(u)` = that squadron's row button for him inside `[data-testid="acc-folds"]`, else that squadron's `[data-fold]` heading, else null (the two selectors lines 1937–1938 already use).
3. Archived-fold key (`ARCH_AT`): unchanged.
4. People key: return his button inside `[data-testid="acc-groups"]`; if absent, `under(homeOn(pid, todayIso()))`. Drop the "any row of his" fallback for this path — `under(home)` gives the same row when his group is open, and the heading when it is folded.
5. Squadron key: return `under(at) ?? under(homeOn(pid, todayIso()))`.
6. Last resort for both (no row, no heading — the one-man squadron, or the page's own man archived unseen): the search box `#accFind`. That choice is my reading of "nearest sensible place"; the builder may prefer the Archived fold's button for an archived man.
7. Add my test below to `msq-s2-u3-page.test.tsx` under the R2-2 block, expecting the 142 heading.

**The failing test** — `D:\rr\s2-223u3f2-fable\raptor-port\src\ui\zz-fable-1.test.tsx`, run with `npx vitest run src/ui/zz-fable-1.test.tsx --reporter=verbose`. Whole text:

```tsx
// @vitest-environment jsdom
/* fable, the read of U3's fix round 2 — probes of R2-2 (where the keys go after Escape) */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess, levelIn } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const fold = async (u: string) => { await act(async () => { fireEvent.click($(`[data-testid="acc-folds"] [data-fold="${u}"]`)!) }) }
  const rowIn = (u: string, pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`)
  const ownRow = (pid: string) => $(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  return { $, fold, rowIn, ownRow, press, find }
}
const heading = (p: ReturnType<typeof panel>, u: string) => p.$(`[data-testid="acc-folds"] [data-fold="${u}"]`)!
const where = (p: ReturnType<typeof panel>) => {
  const a = document.activeElement as HTMLElement | null
  if (!a || a === document.body) return 'nowhere (the page body)'
  if (a === heading(p, 'u142')) return 'the 142 heading'
  if (a.classList.contains('acc-tap')) return `a row's button: ${a.closest('.acc-row')?.getAttribute('data-person')} ${a.closest('[data-testid="acc-folds"]') ? 'under a heading' : 'on People'}`
  return a.id || a.tagName
}

describe('fable 1 — Escape on a People row whose man left People with nothing redrawn', () => {
  it('Kestrel opens Hunter on People, the keys on Cancel; Hunter\'s Plan of 149 goes with nothing redrawn; Escape: closed — and the keys are somewhere on the page', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.hunter)!.querySelector('.acc-tap'))
    const cancel = p.ownRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!
    cancel.focus()
    /* (no notify: nothing redrawn — a Plan that ends as the date rolls, or another admin's change not yet drawn) */
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    expect(levelIn(ACCT.hunter, 'u149', todayIso())).not.toBe('admin')
    expect(p.ownRow(PID.hunter), 'the premise: the screen still shows him on People').not.toBeNull()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    console.log('F1a open:', !!p.$('.acc-edit'), '| on People:', !!p.ownRow(PID.hunter), '| 142 open:', heading(p, 'u142').getAttribute('aria-expanded'), '| keys:', where(p))
    expect(p.$('.acc-edit')).toBeNull()
    expect(where(p)).not.toBe('nowhere (the page body)')
  })
  it('pin: the same with 142 open by his tap — where do the keys go', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.ownRow(PID.hunter)!.querySelector('.acc-tap'))
    p.ownRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    console.log('F1b open:', !!p.$('.acc-edit'), '| keys:', where(p))
    expect(where(p)).not.toBe('nowhere (the page body)')
  })
  it('probe: Escape with the keys nowhere (a mouse user) on a row under a heading the search opened, search cleared', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('ranger')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    await p.find('')
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    await act(async () => { fireEvent.keyDown(document.body, { key: 'Escape' }) })
    console.log('F1c open:', !!p.$('.acc-edit'), '| 142 open:', heading(p, 'u142').getAttribute('aria-expanded'), '| keys:', where(p))
  })
  it('probe: Escape with the keys in the search box', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('ranger')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    await p.find('')
    p.$('#accFind')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    console.log('F1d open:', !!p.$('.acc-edit'), '| 142 open:', heading(p, 'u142').getAttribute('aria-expanded'), '| keys:', where(p))
  })
})
```

**What it printed** (ran; 1 failed, 3 passed):
```
F1a open: false | on People: false | 142 open: false | keys: nowhere (the page body)
 × … Kestrel opens Hunter on People … Escape: closed — and the keys are somewhere on the page
AssertionError: expected 'nowhere (the page body)' not to be 'nowhere (the page body)'
F1b open: false | keys: a row's button: prowler under a heading      ✓ (prowler is Hunter's person id in the test world)
F1c open: false | 142 open: false | keys: the 142 heading            ✓
F1d open: false | 142 open: false | keys: accFind                    ✓
 Tests  1 failed | 3 passed (4)
```

## Explicit negatives

**R2-1 (a put-away row whose man's People standing changed either way comes back closed, silently) — no hole found.**
- The one-line change in `stillListed` (UsersPanel.tsx line 1483) is asked on every draw of a row out of sight and at every other press (`pressPaths`' `still`), so it also closes at a press with nothing redrawn.
- Looked for a wrongful silent close — the row closing though his standing did not change — and found none: the held standing is taken only on a draw the row is on the page, and is compared under the search and ticks as they stood then. Another squadron's man is matched by callsign on People and under his heading alike, so the two never disagree under one search.
- Proved in `D:\rr\s2-223u3f2-fable\raptor-port\src\ui\zz-fable-2.test.tsx` (ran; 3 passed):
  - Hunter opened under 142 after a search, View picked, search changed, put away, a Role tick set and cleared, then brought back: open, View still picked, no note.
  - Ranger (View of 149, not on People) put away and brought back: open, None still picked.
  - Mako given Plan of 149 while put away, nothing redrawn, search cleared: closed, the Plan stands, no note.
- Still open with its pick after a put-away: a change between View and None on a man who is off People both before and after. By reading, the only pick left standing then is Plan, which gives what the admin meant either way; a pick made equal is let go. Not a finding.
- A row on the page when he is regrouped keeps its pick: filed ([MSQ-S2-U1-READS-LEFT] (f)), left out.

**R2-2 (Escape where the group folds back) — no hole found in the case briefed.**
- The keys go to the exact row where it is still drawn, else that group's heading; never to his People copy; no fold is opened; a later search typed and cleared leaves the group folded.
- With the keys in the search box they stay there; with the keys nowhere (a mouse user) they go to the heading.
- The function Escape uses to find where the keys go is the latest draw's, so it reads the page as it stands after the close. Admin → Squadrons, which passes no such function, is unchanged.
- Round 2's own tests pass in this copy: `msq-s2-u3-page.test.tsx` 28 of 28, `msq-s2-rejudge10.test.tsx` 27 of 27, each run alone.

**"Edit on 142 →", the folds, the search, the counts, the CAT choices, the Archived fold — nothing new found.**
- Round 2 touches none of them.
- Read again by code: the short row carries no account id; another squadron's men are found by callsign only; no fold lists an archived man.
- "Edit on" judges the row first, then the destination at the press and again after the pick lands, and opens through the page's one write under its own admin check.
- I did not re-walk every earlier round's proof.

**Words (D2441).**
- Round 2 can show no new sentence. Its only visible change is the keyboard ring landing on a heading after Escape.
- U3's sentences read again: "▸ 142 · 38 people" / "150 · 1 person", "Edit on 142 →", "also plans 149", "also views 149", "admin", "master admin, full access", and the D2730 Q13 note. Nothing to adjust.
- "No sign-in. Ask 142's admin to give him one first." beside "Edit on 142 →" reads oddly to one who is 142's admin. That is the U3 brief's decision 5, already named for his look, so not a new finding.

**Left out as not findings:** anything needing typed code (D2955), stored-data-only harm (D56), a scheduler who is not an admin (D785), and the filed items the brief lists.

My two proof files are left in the copy: `D:\rr\s2-223u3f2-fable\raptor-port\src\ui\zz-fable-1.test.tsx` and `D:\rr\s2-223u3f2-fable\raptor-port\src\ui\zz-fable-2.test.tsx`. No app code was changed, nothing was built, and the full suite was not run.