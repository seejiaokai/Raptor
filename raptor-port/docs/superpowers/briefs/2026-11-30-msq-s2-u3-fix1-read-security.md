Model: Opus 5.5 (claude-opus-5-5). I was the security reader, working blind on D:\rr\s2-223u3f1-security only.

Summary: one LOW finding. No hole found in what an admin of one squadron can see of another squadron's men or their sign-ins.

Findings, one line each:
- S1 — LOW — A row put away under his home's heading comes back open after his Plan was GIVEN while it was out of sight. Its Save then lowers that Plan. The check for a put-away row asks the "on People" fact only one way, while the check at a press asks it both ways.

## S1 (LOW) — a Plan given while the row was put away is lowered by the old pick

**What happens:**
1. Hunter (142's admin) holds nothing of 149.
2. Kestrel (149's admin), on 149's page, opens "▸ 142", opens Hunter's short row there and picks View. It is not saved.
3. Kestrel types "zzzz" in the search, so the row is put away.
4. Saber (master admin) gives Hunter Plan of 149.
5. Kestrel clears the search.

Hunter's row under "▾ 142" comes back open, with View pressed and marked not saved. No note is shown. Save sends View, so the Plan Saber gave is lowered to View.

**What should happen:** the fix brief's fault A says a Plan "taken (or given)" is guarded. The fifth round's rule says a row is never brought back open with a pick its Save would act on. The mirror case, a Plan taken while put away, is closed silently by this same fix, and the press-time check refuses both directions. So this row should come back closed, with no note.

**Why it is only LOW:** when the row comes back, the screen does show the change. Hunter now stands on People, and his row reads "· also plans 149". That is the same screen as the accepted live case: row on screen, Plan given, page redrawn (row stays open with View, man on People; my probe printed `{"open":true,"pressed":"view","onPeopleNow":true}`). So the Save does not reach a right the screen hides. It is an asymmetry against the fix's own stated aim, and the host should decide.

**Cause:** `raptor-port/src/ui/UsersPanel.tsx`, `stillListed`, line 1482: `&& !(seen.at.people && !onPeople(v, pid))`. It closes the row only when he was on People and is not now. The reverse — not on People then, on People now — passes.

**Exact fix:**
1. In `UsersPanel.tsx` line 1482, replace `    && !(seen.at.people && !onPeople(v, pid))` with `    && seen.at.people === onPeople(v, pid)`.
2. Change the comment above `PageAt` (lines 1459–1465), "A row he put away whose man has since left People is not still listed", to "…whose standing on People has since changed either way…".
3. Keep `zz-security-2.test.tsx` below as the lasting test.

I tried this fix on the copy and then restored the file exactly; the test was confirmed failing again afterwards. With the fix in place:
- `zz-security-2`: 1 of 1 passed
- `msq-s2-rejudge10`: 26 of 26 passed
- `msq-s2-u3-page`: 24 of 24 passed
- `msq-s2-rejudge5`: 83 of 83 passed
- `msq-s2-rejudge9`: 15 of 15 passed

**The failing test** — `raptor-port/src/ui/zz-security-2.test.tsx`, whole text:
```tsx
// @vitest-environment jsdom
/* SECURITY READER — U3 fix round 1, finding S1 (low): a row put away under his home's heading whose man was GIVEN Plan
   of the page's squadron while it was out of sight comes back open with the pick made before, and its Save lowers the
   Plan given unseen. stillListed asks the "people" fact one way only (taken), where the press asks it both ways. */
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
afterEach(() => { cleanup(); clearToast() })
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

describe('S1 — put away under "▾ 142", his Plan of 149 GIVEN unseen, brought back', () => {
  it('Kestrel (149\'s admin) opens Hunter\'s (142\'s admin, holding nothing of 149) row under 142, picks View, puts it away by the search; Saber (master admin) gives Hunter Plan of 149; Kestrel clears the search — the row comes back closed, and no Save can lower the Plan', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } }), 'setup: Hunter holds nothing of 149').toBeNull(); reload()
    const pg = render(<Live />)
    const $ = (s: string) => pg.container.querySelector(s) as HTMLElement | null
    const click = async (s: string) => { await act(async () => { fireEvent.click($(s)!) }) }
    const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
    await click(fold('u142'))
    await click(`${under('u142', PID.hunter)} .acc-tap`)
    await click('.acc-edit[data-short="1"] [data-line="view"]')
    expect($('.acc-edit')?.getAttribute('data-unsaved'), 'premise: View picked, not saved').toBe('true')
    await find('zzzz')
    expect($('.acc-edit'), 'premise: put away').toBeNull()
    expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })), 'Saber gives Hunter Plan of 149').toBeNull()
    await act(async () => { reload(); notify() })
    expect(levelIn(ACCT.hunter, 'u149', todayIso()), 'premise: Hunter holds Plan of 149').toBe('admin')
    vi.mocked(HOOKS.toast).mockClear()
    await find('')
    const reopened = !!$('.acc-edit')
    if ($('#accEdSave')) await click('#accEdSave')
    reload()
    expect({ reopened, held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') })
      .toEqual({ reopened: false, held: 'admin', note: 0 })
  })
})
```
I ran it on the code as built. It printed:
```
AssertionError: expected { reopened: true, held: 'view', …(1) } to deeply equal { Object (reopened, held, ...) }
-   "held": "admin",
+   "held": "view",
-   "reopened": false,
+   "reopened": true,
 Tests  1 failed (1)
```

## Negatives

**Proved by my own test,** `raptor-port/src/ui/zz-security-1.test.tsx` (3 of 3 passed):
- **Fix A at the press, with a search typed.** Kestrel searches "hunt", opens Hunter's row under ▾142 and picks View. Saber takes the Plan with nothing redrawn. Save is refused, nothing is written, and the note shows once.
- **The S1 screen and its live twin.** In the put-away case the returning screen shows Hunter on People, "also plans 149" on his row, and the row not saved: `{"reopened":true,"pressed":"view","onPeopleNow":true,"plansWords":true,"unsaved":"true","notes":0}`. The live twin shows the same screen. This is why S1 is LOW and not a hidden write.

**By reading:**
- **The press-time check is complete both ways.** The check compares "on People" between the last draw and the store at the press, for either of his two rows, so a Plan taken or given with nothing redrawn is refused on Save, on a line press (the short row's own check) and on "Edit on" (it asks the same check). For a Plan holder, People and his home's fold apply the same search (callsign only) and the same Seat, CAT and Role ticks, "Plans 149" included. So a search or tick cannot make the two copies disagree and fool the check. A stale draw can only make a refusal more likely.
- **Fault C, the heading held open during a search, opens no window onto hidden men.** The open heading draws only the rows the search keeps. Pressing it only closes the row and writes nothing. The heading's count was already shown. The builder's test checks that the hidden man is not drawn.
- **Fault D, the CAT choices, adds only the page's own squadron's archived men.** That list is drawn only from the page's own squadron's men, so no other squadron's archived man is counted. The builder's model test pins "not on 149's page"; I ran that file: 20 of 20 passed.
- **Fault B is style only.** The role words were already in the short row's markup and visible on a phone; the desktop showing them matches the approved drawings. No sign-in or account id is added.
- **Fault E moves only where the keys land.** It writes nothing and reaches no one.
- **The fix's changes to opening and closing rows give no new road.** The editor is still drawn only in the place the row was pressed, and closing a heading only closes. "Edit on 142 →", its landing and its checks are not touched by the fix.

The two test files I added are `raptor-port/src/ui/zz-security-1.test.tsx` and `raptor-port/src/ui/zz-security-2.test.tsx`. The panel file is back exactly as it was; only those two test files were added to the copy.