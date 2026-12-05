Read-only review of the finished exported copy in `D:\rr\s2-223u3f3-astra`, including fix round 3. **Two findings survive.** No files changed. Tests and browser checks were **not run**, as instructed.

- **Astra-1 — P2 / Medium:** Escape loses keyboard focus when an open Archived row is deleted unseen.
- **Astra-2 — P3 / Low:** Escape from a deleted People row selects an unrelated Archived fold instead of search.

**Astra-1**

Setup and presses:

1. Kestrel (149’s admin) opens Admin → Users.
2. Osprey (149’s archived member) is under Archived. Kestrel opens that row and puts keyboard focus on Cancel.
3. Another authorised admin deletes Osprey before Kestrel’s page redraws.
4. Kestrel presses Escape.

The editor closes and Osprey’s row disappears, but focus stays on the page body. The keyboard has no visible position. It should reach the search box because no row or heading belonging to Osprey remains.

This breaks the brief’s “never to nothing” requirement and the [keyboard-return rule](D:/rr/s2-223u3f3-astra/raptor-port/docs/design-practices.md:418).

Cause: [UsersPanel.tsx:1943](D:/rr/s2-223u3f3-astra/raptor-port/src/ui/UsersPanel.tsx:1943) returns immediately for an Archived-row key. Once that person disappears, the lookup returns `null`, bypassing every fallback below it. [sheetfocus.ts:296](D:/rr/s2-223u3f3-astra/raptor-port/src/ui/sheetfocus.ts:296) receives no destination.

Exact fix:

1. Replace the Archived branch’s unconditional return with a preferred destination candidate.
2. Return that candidate if a row button still exists.
3. Otherwise continue through the shared fallback chain.
4. Use Archived’s button only for a non-deleted person still belonging to that group; otherwise reach search.
5. Preserve the existing ordinary Archived-row return and fold states. Run the first proof below and the existing Escape tests.

**Astra-2**

Setup and presses:

1. Kestrel (149’s admin) has Merlin (149’s archived member) under Archived, keeping that heading present.
2. Kestrel opens Osprey’s (149’s member) People row and focuses Cancel.
3. Another authorised admin archives and deletes Osprey before this page redraws.
4. Kestrel presses Escape.

Focus goes to Archived, although that group no longer contains Osprey. Pressing Enter then opens other people’s archived records. The brief specifies search when none of the deleted person’s rows or headings remains.

Cause: [UsersPanel.tsx:1951](D:/rr/s2-223u3f3-astra/raptor-port/src/ui/UsersPanel.tsx:1951) checks `archived` without excluding `deleted`. Deletion explicitly sets both flags in [person-delete.ts:202](D:/rr/s2-223u3f3-astra/raptor-port/src/state/person-delete.ts:202). The existing round-3 deletion test lacks another archived person, so the missing heading lets its search fallback work.

Exact fix:

1. Require `!P(pid)?.deleted` before selecting the Archived heading.
2. Keep the existing check that the person belongs to the page’s squadron.
3. If that condition fails, continue to search.
4. Run the second proof below alongside the existing archive-only case, which must still return to Archived.

The following is the **complete proposed test file**, containing one proof per finding. Save as `raptor-port/src/ui/zz-astra-u3-fix3-focus.test.tsx`.

**Not run; no output was produced.** From the code, the expected failures are body instead of search in the first test, and Archived’s button instead of search in the second.

```tsx
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function reload() {
  unitsLoad()
  accountsLoad()
}

function Live() {
  useVersion()
  return <UsersPanel shown />
}

function panel() {
  const page = render(<Live />)

  const $ = (selector: string): HTMLElement | null =>
    page.container.querySelector<HTMLElement>(selector)

  const press = async (selector: string) => {
    const button = $(selector)
    expect(button, selector).not.toBeNull()
    await act(async () => {
      fireEvent.click(button!)
    })
  }

  const focus = (selector: string) => {
    const button = $(selector)
    expect(button, selector).not.toBeNull()
    button!.focus()
    expect(document.activeElement).toBe(button)
  }

  const escape = async () => {
    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    })
  }

  return { $, press, focus, escape }
}

describe('Astra: U3 fix round 3 Escape destinations after deletion', () => {
  it('Astra-1: deleting an open archived person unseen returns Escape to search', async () => {
    signInAs('kestrel')
    expect(archivePerson(PID.osprey).bad).toBeNull()
    reload()

    const p = panel()
    await p.press('#accArchToggle')
    await p.press(
      `#accArchList .acc-row[data-person="${PID.osprey}"] .acc-tap`,
    )
    p.focus('#accArCancel')

    // A valid deletion reaches the data before this screen redraws,
    // following the existing round-3 tests' no-notify setup.
    expect(deletePerson(PID.osprey)).toBeNull()
    reload()

    expect(p.$('#accArCancel'), 'the old editor is still drawn').not.toBeNull()
    expect(document.activeElement).toBe(p.$('#accArCancel'))

    await p.escape()

    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`)).toBeNull()
    expect(p.$('#accFind')).not.toBeNull()
    expect(document.activeElement).toBe(p.$('#accFind'))
  })

  it('Astra-2: another archived person does not divert a deleted People row to Archived', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull()
    reload()

    const p = panel()
    expect(p.$('#accArchToggle')).not.toBeNull()
    expect(p.$('#accArchToggle')!.getAttribute('aria-expanded')).toBe('false')

    await p.press(
      `[data-testid="acc-groups"] .acc-row[data-person="${PID.osprey}"] .acc-tap`,
    )
    p.focus('#accEdCancel')

    // As in the existing round-3 deletion test: archive and delete
    // through the real doors, with no screen notification between.
    expect(archivePerson(PID.osprey).bad).toBeNull()
    reload()
    expect(deletePerson(PID.osprey)).toBeNull()
    reload()

    expect(p.$('#accEdCancel'), 'the old editor is still drawn').not.toBeNull()
    expect(document.activeElement).toBe(p.$('#accEdCancel'))

    await p.escape()

    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`)).toBeNull()
    expect(p.$('#accArchToggle'), 'Merlin keeps Archived present').not.toBeNull()
    expect(p.$('#accArchToggle')!.getAttribute('aria-expanded')).toBe('false')
    expect(p.$('#accFind')).not.toBeNull()
    expect(document.activeElement).toBe(p.$('#accFind'))
  })
})
```

Run from `raptor-port/`:

```text
npx vitest run src/ui/zz-astra-u3-fix3-focus.test.tsx
```

**Explicit negatives — conclusions from reading, not executed passes:**

- No additional hole found in the Plan-loss Escape path: it selects the home-group row when drawn, otherwise its heading.
- No additional hole found in returning to the particular copy opened, or in closing a group without manufacturing a fold-opening press.
- No additional exposure found through foreign-person search, folded counts, CAT choices, short-row account attributes or the Archived list.
- No additional hole found in “Edit on” destination checks, filter/search clearing, save-wait handling or Tracker Stay handling.
- No additional hole found in the one-open-row handling or the fixed checks for Plan gained or lost while a row is hidden.
- Excluded the brief’s filed regrouped-row behaviour, Cancel/Save focus behaviour, developer-console roads, stored-data-only harms and deferred U4–U6 work.
- No separate tidiness finding beyond the already-filed Users-panel split.

Rulings: none this session.