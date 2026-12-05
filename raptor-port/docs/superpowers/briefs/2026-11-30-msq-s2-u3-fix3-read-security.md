Model: Opus 5.5 (claude-opus-5-5), the security reader (D1411), blind, on the copy D:\rr\s2-223u3f3-security.

**Result: no hole found.** Fix round 3 changes only where the keyboard lands after Escape closes a row on Admin → Users. No claim of mine survived, so no finding lines.

I read the whole brief, including its §"Read first" item 3 before forming any view on access (D2956): the platform-and-database section of how-we-work-when-needed.md and data-model.md's note of 8 Nov 26. Who may do what is decided by the app's own roles, and the database refuses nobody. So the question for this round is whether the new places the keys land let a person, using the app's own controls, see or reach anything the screen did not show.

Where I looked: escBackAt in raptor-port/src/ui/UsersPanel.tsx (lines 1941–1953); useEscRow and keysBack in raptor-port/src/ui/sheetfocus.ts (lines 240–245 and 282–298); the render of the folds and the Archived fold in UsersPanel.tsx (lines 2286–2320); PersonRow and ForeignEditor (lines 1000–1032 and 840–907).

**Negatives (P = proved by my test raptor-port/src/ui/zz-security-1.test.tsx, run alone from raptor-port: 1 file, 2 tests, both passed):**

1. (P) Escape never opens a fold, so it draws no other squadron's men. Set-up: Kestrel (149's admin) opens Hunter (142's admin, Plan of 149) on People. Hunter's Plan of 149 is taken away with nothing redrawn. Kestrel presses Escape. The row closes and the keys land on the 142 heading, which stays folded. No 142 rows are drawn and the Archived fold stays shut.
2. (P) Pressing what the keys landed on gives no more than a mouse tap would. Kestrel presses the focused 142 heading, then Hunter's row. His row carries no account id and opens only as the short row, never his whole editor. His sign-in is never on the page. The short row's Save is there by design (U1): it writes only 149's own line. Fix round 3 does not touch it.
3. (P) The Archived-fold landing is limited to the page's own men. Set-up: a 142 man held on 149's page only by a Plan (Hunter) is archived unseen while Kestrel has him open. On Escape the keys do not land on 149's Archived fold, and are never left on nothing. Opened by hand, that fold does not hold him (R6). The code keeps this by checking that he is not another squadron's man (line 1951).
4. Not by test: every new landing is something already drawn on the page. A folded group draws no rows, and the Archived list is drawn only while open, so the keys cannot land on a hidden row of another squadron's man. Only this page draws rows of this kind, and the panel is mounted once (AdminPage.tsx line 337), so the page-wide search for "his row anywhere" cannot pick up a copy on another page. The search box is the last place the keys go.
5. Not by test: Escape still closes the row the way Cancel does, with nothing saved. The new code only moves the keys, after the row has closed and the page has redrawn, so it cannot reach a man or a right the screen did not show. A man deleted unseen also goes to the search box without the page breaking: looking up his home squadron with no record of him just finds nothing.

**The test file as run:**
```tsx
// @vitest-environment jsdom
/* SECURITY READER — negatives on U3 fix round 3 (escBackAt). Escape's new landings must never open a fold, never reach
   another squadron's man's sign-in, never draw an editor or a Save for a man the screen did not show. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess, accountOfPid } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { PEOPLE } from '../engine/people'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }

describe('security: fix round 3 landings reach nothing the screen did not show', () => {
  it('Hunter (142 admin, Plan of 149) opened by Kestrel on People, Plan removed unseen, Escape: keys on the 142 heading, nothing opened; pressing it shows Hunter only as a short row with no sign-in and no Save', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!) })
    $('#accEdCancel')!.focus()
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    await esc()
    expect($('.acc-edit'), 'closed').toBeNull()
    const h = $('[data-testid="acc-folds"] [data-fold="u142"]')!
    expect(document.activeElement).toBe(h)
    expect(h.getAttribute('aria-expanded'), 'no fold opened by Escape').toBe('false')
    expect($('[data-testid="acc-folds"] .acc-list[data-unit="u142"]'), 'no rows of 142 drawn').toBeNull()
    expect($('#accArchList'), 'Archived fold not opened').toBeNull()
    /* the person presses what the keys are on (Enter = its click) */
    await act(async () => { fireEvent.click(document.activeElement as HTMLElement) })
    const row = $(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.hunter}"]`)!
    expect(row.hasAttribute('data-acct'), 'his short row carries no account id').toBe(false)
    await act(async () => { fireEvent.click(row.querySelector('.acc-tap')!) })
    expect($('.acc-edit[data-short="1"]'), 'opens SHORT: the page\'s own line only (U1, by design)').not.toBeNull()
    expect($('.acc-edit:not([data-short])'), 'never his whole editor').toBeNull()
    expect(page.container.textContent ?? '', 'his sign-in never shown').not.toContain(accountOfPid(PID.hunter)!.name)
  })
  it('a 142 man held on 149 only by a Plan, archived unseen while Kestrel has him open: Escape never lands on 149\'s Archived fold, and that fold never holds him', async () => {
    signInAs('kestrel')
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"] .acc-tap`)!) })
    $('#accEdCancel')!.focus()
    /* (stands for 142's admin archiving him in another window, unseen here) */
    ;(PEOPLE as any)[PID.hunter].archived = true
    try {
      reload()
      await esc()
      expect($('.acc-edit'), 'closed').toBeNull()
      expect(document.activeElement, 'not on 149\'s Archived fold for 142\'s man').not.toBe($('#accArchToggle'))
      expect(document.activeElement === document.body, 'never on nothing').toBe(false)
      const t = $('#accArchToggle')
      if (t) {
        await act(async () => { fireEvent.click(t) })
        expect($(`#accArchList .acc-row[data-person="${PID.hunter}"]`), '149\'s Archived fold holds only 149\'s men (R6)').toBeNull()
      }
    } finally { (PEOPLE as any)[PID.hunter].archived = false }
  })
})
```

It printed: "Test Files 1 passed (1), Tests 2 passed (2)".

Two notes on the test:
- My first draft wrongly expected no Save on the short row. That run failed on that one line only. The Save is by design: it writes only the page's own squadron's line, so I corrected the test rather than raising a finding.
- The second test marks Hunter archived straight in the test's data, to stand in for another admin archiving him in another window. It is a test set-up only, not a road a person can take.

Files: the test is at D:\rr\s2-223u3f3-security\raptor-port\src\ui\zz-security-1.test.tsx. I changed nothing else in the copy.