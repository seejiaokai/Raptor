Model: Opus 5.5 (claude-opus-5-5), the fresh blind Opus reader of the U3 fix round 4 read.

Summary: I found one low finding and no hole that reaches data, a write or another squadron's sign-ins. Round 4 keeps its promise: after Escape the keys never land on nothing, on every road I tried. One small inconsistency is left from round 3: step 2 can send the keys to a heading over a list that does not hold the man.

Findings:
- F1 — LOW (focus only; nothing written, nothing reached that the page does not already show; the road was round 3's, kept by round 4).

**F1. Step 2 ("where he stands today") puts the keys on his home squadron's heading even when he is no longer live there.**
- **Who and set-up:** Kestrel (149's admin) opens Hunter (142's admin, holding Plan of 149) on People, with the keys on Cancel. Saber (master admin) archives Hunter while Kestrel's screen does not redraw.
- **Presses:** Escape.
- **What happens:** the row closes. Hunter is now off People and in no list on the page. The keys go to the folded "142" heading. Enter there opens 142's live men, and Hunter is not among them.
- **What should happen:** the order's own rule for step 4 (R4-2: the Archived fold's button only for a man that fold holds) applies here too. A heading that cannot hold him is not "where he stands today". With no row or heading of his place left, the keys should go to step 3 (his row anywhere), then the search box.
- **Rulings:** design guide §2 (the opener, or the nearest sensible place); the fix-4 brief's step 2 and step 4; R4-2's reasoning.
- The same road is taken by a man of another squadron whose People row is open when he is deleted unseen.
- **Cause:** `raptor-port/src/ui/UsersPanel.tsx`, line 1957:
  `const order = [...place, ...under(homeOn(pid, todayIso())), who, ...(archHoldsHim ? [ARCH_HEAD] : []), '#accFind']`
  `under(home)` always lists the home heading. `homeOn` still answers 142 for an archived or deleted man, and the folds draw only live men.
- **Fix, step by step:**
  1. In `escBackAt`, after `const ARCH_HEAD = '#accArchToggle', man = P(pid)`, add: `const live = !!man && !man.archived && !man.deleted`.
  2. Change line 1957 to: `const order = [...place, ...(live ? under(homeOn(pid, todayIso())) : []), who, ...(archHoldsHim ? [ARCH_HEAD] : []), '#accFind']`.
  3. Add to step 2 of the comment: "only for a man live today — an archived or deleted man stands under no heading".
  - I applied this on my copy and then reverted it. With it: my failing test passes, all 35 tests in `msq-s2-u3-page.test.tsx` pass (round 3's Hunter-Plan-gone test still gets the 142 heading, because he is live), and my probes in `zz-opus-1` still pass.
- **Failing test** (`raptor-port/src/ui/zz-opus-2.test.tsx`, run on its own):
```tsx
// @vitest-environment jsdom
/* opus reader probe, fix round 4 — step 2 ("where he stands today") for a man of another squadron who is ARCHIVED unseen
   under his open People row: does the keys' answer go to a heading over a list that does not hold him? */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, SIGN } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad } from '../state/units'
import { archivePerson } from '../leavewar/sync'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function asOther<T>(who: keyof typeof SIGN, fn: () => T): T {
  const s0 = SESSION, me0 = ME
  const s1 = sessionFor(signIn(SIGN[who][0], SIGN[who][1]) as any)
  setSession(s1); setMe(s1.pid)
  try { return fn() } finally { setSession(s0); setMe(me0) }
}
function Live() { useVersion(); return <UsersPanel shown /> }
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }

describe('opus probe 2', () => {
  it('Kestrel opens Hunter (a Plan holder, home 142) on People; Saber archives Hunter unseen; Escape', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!) })
    $(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] #accEdCancel`)!.focus()
    const r = asOther('saber', () => archivePerson(PID.hunter))
    console.log('archive said', r.bad); reload()
    await esc()
    const a = document.activeElement as HTMLElement
    console.log('-> ', a === document.body ? 'BODY' : a.id || a.getAttribute('data-fold') || a.closest('.acc-row')?.getAttribute('data-person'),
      '| 142 holds Hunter:', !!$(`[data-testid="acc-folds"] .acc-row[data-person="${PID.hunter}"]`), '| edit open:', !!$('.acc-edit'))
    expect(a, 'never a heading over a list that does not hold him (step 4\'s own rule, R4-2): the search box').toBe($('#accFind'))
  })
})
```
- **What it printed (finished code, run):**
  - `archive said null`
  - `->  u142 | 142 holds Hunter: false | edit open: false`
  - `AssertionError: never a heading over a list that does not hold him (step 4's own rule, R4-2): the search box: expected <button class="abtn" …(2)></button> to be <input id="accFind" …(4)></input>`
  - `Tests 1 failed (1)`
- **Judgement:** small, and you may decide to accept it as it is. It only matters because round 4 claims one order "for every key" and guards step 4 by this rule but not step 2.

**Explicit negatives (checked, and probed where noted):**
1. **The one exit holds.** Every key (People, a squadron's group, the Archived fold) goes through the one loop, and the search box, which the page always draws, is last. A candidate that is drawn but cannot take the keys would leave them on nothing. The only such candidate is a row's button disabled for the signed-in person's own row, and that man's row can never be the open one. Headings, the Archived fold's button and the search box are never disabled.
2. **R4-1 is closed.** An Archived-fold row whose man is deleted unseen sends the keys to the fold's button while the fold stands, else to the search box. The builder's three tests pass, and all 35 tests of the U3 page file pass.
3. **R4-2 is closed for the Archived fold's button.** `archHoldsHim` matches what the fold lists (`usersListOf`'s archived list: the page's own roster, archived, not deleted, not a placeholder). The Filter ticks can still hide one archived man while the fold stands for others. I found no road through the app's own controls where archiving changes a tick's answer: archiving suspends the sign-in, which does not change the Role tick. Not a finding.
4. **Builder's choice 2 (restored unseen):** probed in `raptor-port/src/ui/zz-opus-1.test.tsx` (3 passed):
   - A: the fold still stands → its button.
   - B: he was the only archived man → his People row.
   - C: the fold opened by the search "mer" → its button, now folded, though his People row is drawn.
   - This matches the group-heading rule (choice 1). I judge both choices defensible: the keys stay where he was working, never on nothing, and nothing is opened.
5. **Builder's choice 1** (a man moved between two other squadrons unseen → the old heading first): consistent with step 1. Where the old heading is gone (a squadron's only live man moved), step 2 catches him, so never nothing.
6. **Computing every candidate up front** (home squadron, the person record, the archived check) cannot throw for a deleted or missing man: `homeOn` falls back and never throws.
7. **Nothing round 4 adds opens a fold, writes anything or changes what is seen.**
   - The selectors are scoped to the page's own lists. The Squadrons panel's rows carry no `data-person`.
   - The row-finder for Escape (`escRowAt`) and the timing of `useEscRow` / `keysBack` are unchanged.
   - A key of the Archived fold arises only for a row really drawn in that fold.
8. **No security or access road:** round 4 only chooses where the keys go. Every target is a control the page already draws for this admin.

My proof files are `raptor-port/src/ui/zz-opus-1.test.tsx` and `raptor-port/src/ui/zz-opus-2.test.tsx` in `D:\rr\s2-223u3f4-opus`. My trial of the fix in `UsersPanel.tsx` was reverted, and `zz-opus-2` fails again on the finished code. I did not run the full suite and did not build.