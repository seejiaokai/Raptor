Model: Opus 5.5 (claude-opus-5-5), the fresh Opus reader of the read of four on U3's fix round 3.

**Findings: 1 — LOW: Escape on a row in the Archived fold whose man is deleted with nothing redrawn still leaves the keyboard on the page body.**

**F1 (LOW, keyboard ring only, nothing seen or written): round 3's "never to nothing" stops short of the Archived fold's own row**
- **Who and set-up:** Kestrel (149's admin) is on Admin → Users. Osprey (149's member) is archived. Kestrel opens the Archived fold, presses Osprey's row, and has the keys on its Cancel. Another admin then deletes Osprey, and Kestrel's screen is not redrawn. This is the same "changed unseen" class round 3 itself accepted from Fable 1 (its own third test deletes Osprey unseen).
- **Presses:** Escape.
- **What happens:** the row closes and the redraw drops Osprey from the Archived fold. He was 149's only archived man, so the Archived fold's button goes too. The keyboard is left on the page body, so the next Tab starts from the top of the page.
- **What should happen** (round 3's own aim in the preface, and its code comment's last line, "Never the page body"): the Archived fold's button where it is still drawn, otherwise the search box. That is the same tail round 3 gives a People row whose man is archived or deleted unseen.
- **Cause:** `raptor-port/src/ui/UsersPanel.tsx`, line 1943, the first line of the function that decides where the keys go after Escape:
  `if (at === ARCH_AT) return escRowAt(key)?.querySelector<HTMLElement>('.acc-tap') ?? null`
  Round 3 left this line as it was, and round 2's comment claims an Archived-fold row "stays drawn when it closes". That is untrue once its man is deleted unseen, and the row-finder then finds nothing.
  - If he is restored unseen instead, it is fine: the row-finder falls back to his People row.
- **Fix, step by step:**
  1. Change line 1943 to:
     `if (at === ARCH_AT) return escRowAt(key)?.querySelector<HTMLElement>('.acc-tap') ?? document.getElementById('accArchToggle') ?? document.getElementById('accFind')`
     The Archived fold's button is the heading over the row he was in, as round 3 treats a group's heading.
  2. In the comment above the function, reword "A row in the Archived fold stays drawn when it closes: its own button, found as before" to: its own button where it is drawn (his People row if he was restored unseen), else the Archived fold's button, else the search box.
  3. Add the test below to `msq-s2-u3-page.test.tsx` under round 3's group. Add a second case where another archived 149 man remains, which should land on the Archived fold's button.
- **I tried the fix in my copy, then reverted it:** with step 1 in place, the proof passed and the round 3 page test file still passed 32 of 32. The app code in my copy is now as handed to me; the proof fails again.
- **The failing test,** `raptor-port/src/ui/zz-opus-1.test.tsx`, run alone; it failed on the finished code:
```tsx
// @vitest-environment jsdom
/* opus read of U3 fix round 3, proof 1: a row opened in the Archived fold whose man is deleted with nothing redrawn —
   Escape closes it and the keys land on the page body (round 3's "never to nothing" not reached for the ARCH branch). */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }

describe('opus 1 — Escape on an Archived fold row whose man was deleted unseen', () => {
  it('Kestrel opens archived Osprey in the Archived fold; Osprey is deleted with nothing redrawn; Escape: the keys are never on nothing', async () => {
    signInAs('kestrel')
    expect(archivePerson(PID.osprey).bad, 'setup: Osprey archived').toBeNull(); reload()
    await act(async () => { notify() })
    const page = render(<Live />)
    const $ = (s: string) => page.container.querySelector(s) as HTMLElement | null
    await act(async () => { fireEvent.click($('#accArchToggle')!) })
    const tap = $(`#accArchList .acc-row[data-person="${PID.osprey}"] .acc-tap`)
    expect(tap, 'the premise: Osprey in the Archived fold').not.toBeNull()
    await act(async () => { fireEvent.click(tap!) })
    $('#accArCancel')!.focus()
    expect(document.activeElement?.id).toBe('accArCancel')
    /* another admin deletes him; nothing redrawn */
    expect(deletePerson(PID.osprey), 'deleted').toBeNull(); reload()
    expect($(`#accArchList .acc-row[data-person="${PID.osprey}"]`), 'the premise: the screen still shows him').not.toBeNull()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect($('#accArCancel'), 'closed').toBeNull()
    expect($(`.acc-row[data-person="${PID.osprey}"]`), 'no row of his anywhere').toBeNull()
    console.log('focus after Escape:', document.activeElement === document.body ? 'BODY' : (document.activeElement as HTMLElement).id || (document.activeElement as HTMLElement).outerHTML.slice(0, 80))
    console.log('archived toggle drawn:', !!$('#accArchToggle'))
    expect(document.activeElement, 'never the page body').not.toBe(document.body)
  })
})
```
  It printed `focus after Escape: BODY` and `archived toggle drawn: false`, then failed: `AssertionError: never the page body: expected <body>… not to be <body>…` (1 test, 1 failed).

**What round 3 does as intended (checked against the code, and the existing round 3 page tests pass 32 of 32 when run alone):**
- A People row whose Plan holder's Plan went unseen gives the keys to his row under his home squadron's group if that group is open, else to its heading. No fold is opened for it.
- A People row whose man is still on People goes to his People button, never his copy in his home squadron's group.
- A group's row goes to that group's row or heading first, then his home's, then any row of his still drawn.
- The page's own man archived unseen goes to the Archived fold's button. If the Archived fold is open and shows him, it goes to his row there. A man archived unseen whose home is another squadron, and a deleted man, go to the search box.

**Negatives (each checked, no hole found):**
- The keys never land on another man's row: every row it looks for is the closed row's own man.
- Folded groups draw no rows, so the keys never go to a row hidden inside a fold.
- The Users list is drawn once in the whole app, so the Archived fold's button and the search box are always the ones on this page.
- The search box is always drawn. The Archived fold's button is chosen only when it is drawn, which already accounts for the Filter's ticks.
- Nothing a person sees changes: no new words, no fold opened, no count or row added.
- Nothing is saved and no access changes. Another squadron's men and sign-ins are no more visible than before, since the change only moves the keys to buttons already on screen.
- The keys move only on an Escape that closed the row. They are never moved when the keys are already somewhere else on the page.

No other claim survived. The one proof file I left in my copy is `D:\rr\s2-223u3f3-opus\raptor-port\src\ui\zz-opus-1.test.tsx`.