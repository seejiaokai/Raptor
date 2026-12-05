Astra’s blind read found **three holes**:

- **P2 — Search loses the unfinished row’s group, breaking both “keep open” and Cancel-by-fold.**
- **P2 — CAT choices omit categories held only by the page’s archived people.**
- **P3 — Escape from a duplicated Plan holder’s group row returns keyboard focus to the wrong copy.**

These are source-confirmed findings. **No tests or app were run; no output was produced.** The complete test files below are proposed proofs, ready to place under `raptor-port/src/ui/`. I changed no files and consulted no other reader.

**1. P2 — Search loses the unfinished row’s group**

**Concrete failure.** Kestrel, administering 149, searches for Ranger, opens his short row under 142 and chooses None without saving. Changing the search to Osprey closes the 142 heading while retaining Ranger’s unfinished choice. U3 decision 3 requires the group holding the open row to remain open whatever the search does.

There is a second route through the same fault: manually open 142, open Ranger, choose None, then search for Osprey. The manually opened heading remains open. Press it to fold 142, then clear the search. Ranger’s editor returns with None still selected. Folding should have cancelled that unfinished choice under D2654 E9h.

**Cause.** [UsersPanel.tsx:1892](/D:/rr/s2-223u3-astra/raptor-port/src/ui/UsersPanel.tsx:1892) locates the open row using lists already reduced by search and filter. At [line 2065](/D:/rr/s2-223u3-astra/raptor-port/src/ui/UsersPanel.tsx:2065), this produces `null` when Ranger is hidden. Both the keep-open rule and the cancellation check at [line 2121](/D:/rr/s2-223u3-astra/raptor-port/src/ui/UsersPanel.tsx:2121) then lose his group. The unfinished work remains held.

**Exact fix.**

1. Keep the existing filtered placement for deciding which row is visible and for checks against the screen actually shown.
2. Separately calculate the retained editor’s placement from current membership without search or filter: use the equivalent of `usersView(unit, today, '', NO_FILTER)` with `editing` and `openAt`.
3. Use that retained placement to keep its group open.
4. When that group’s heading is pressed closed, call `closeRow()` using the retained placement, including when search hides the row.
5. Preserve the existing checks that close work after a real membership or rights change. Do not make a nonmatching person visible merely to retain his group.
6. Add both regressions below.

Proposed file: `astra-u3-fold-retention.test.tsx`. **Not run; printed nothing.** The predicted failures are an actual `"false"` instead of `"true"` in the first test, and unfinished work remaining `true` instead of `false` in the second.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { levelIn } from '../state/accounts'
import { todayIso } from '../state/units'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { workOn } from './guard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function Live() {
  useVersion()
  return <UsersPanel shown />
}

function panel() {
  const page = render(<Live />)
  const get = (selector: string): HTMLElement => {
    const element = page.container.querySelector<HTMLElement>(selector)
    expect(element, selector).not.toBeNull()
    return element!
  }
  const click = async (selector: string) => {
    await act(async () => { fireEvent.click(get(selector)) })
  }
  const find = async (value: string) => {
    await act(async () => {
      fireEvent.change(get('#accFind'), { target: { value } })
    })
  }
  return { get, click, find }
}

const heading = '[data-testid="acc-folds"] [data-fold="u142"]'
const ranger =
  `[data-testid="acc-folds"] .acc-list[data-unit="u142"] ` +
  `.acc-row[data-person="${PID.ranger}"]`

it('keeps the unfinished row’s group open when search hides its person', async () => {
  signInAs('kestrel')
  const p = panel()

  await p.find('Ranger')
  await p.click(`${ranger} .acc-tap`)
  await p.click(`${ranger} [data-line="none"]`)
  expect(workOn('userrow')).toBe(true)

  await p.find('Osprey')

  expect(workOn('userrow')).toBe(true)
  expect(p.get(heading).getAttribute('aria-expanded')).toBe('true')
})

it('folding the retained group cancels work even while search hides its person', async () => {
  signInAs('kestrel')
  const p = panel()

  await p.click(heading)
  await p.click(`${ranger} .acc-tap`)
  await p.click(`${ranger} [data-line="none"]`)
  expect(workOn('userrow')).toBe(true)

  await p.find('Osprey')
  expect(p.get(heading).getAttribute('aria-expanded')).toBe('true')
  await p.click(heading)

  expect(workOn('userrow')).toBe(false)
  expect(levelIn(ACCT.ranger, 'u149', todayIso())).toBe('view')

  await p.find('')
  expect(p.get(heading).getAttribute('aria-expanded')).toBe('false')
  await p.click(heading)
  await p.click(`${ranger} .acc-tap`)
  expect(
    p.get(`${ranger} [data-line="view"]`).getAttribute('aria-pressed'),
  ).toBe('true')
})
```

**2. P2 — CAT choices omit people in the page’s own Archived group**

**Concrete failure.** Kestrel adds Finch to 149 as a pilot with CAT FI and no sign-in. FI appears in Filter. He archives Finch, opens Archived, then opens Filter again. If nobody live holds FI, the FI choice has disappeared, although Finch remains in the archived list governed by that filter.

U3 decision 14 requires CAT choices to come from everyone the filter governs. The admin should still be able to select FI to find Finch.

**Cause.** [usersfilter-model.ts:115](/D:/rr/s2-223u3-astra/raptor-port/src/ui/usersfilter-model.ts:115) builds the category population from own live people, Plan holders and other squadrons’ live folds. It omits `all.archived`. Yet [line 121](/D:/rr/s2-223u3-astra/raptor-port/src/ui/usersfilter-model.ts:121) applies those same category ticks to archived people.

**Exact fix.**

1. Add `...all.archived` to the population used to collect category choices.
2. Use only the page’s own archived list; continue excluding other squadrons’ archived people.
3. Retain the existing category order, selected-category retention and independence from the search.
4. Add the regression below, plus a boundary test confirming that a category held only by another squadron’s archived person is not offered.

Proposed file: `astra-u3-archived-cat.test.tsx`. **Not run; printed nothing.** The predicted failure is the missing `cat:FI` button after archiving.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function Live() {
  useVersion()
  return <UsersPanel shown />
}

it('offers a CAT held only by a person in this squadron’s Archived group', async () => {
  signInAs('kestrel')
  const page = render(<Live />)

  const query = (selector: string) =>
    page.container.querySelector<HTMLElement>(selector)
  const get = (selector: string): HTMLElement => {
    const element = query(selector)
    expect(element, selector).not.toBeNull()
    return element!
  }
  const click = async (selector: string) => {
    await act(async () => { fireEvent.click(get(selector)) })
  }
  const change = async (selector: string, value: string) => {
    await act(async () => {
      fireEvent.change(get(selector), { target: { value } })
    })
  }

  await click('#accFilter')
  expect(query('[data-ftick="cat:FI"]'), 'no FI in the seed').toBeNull()
  await click('#accFilter')

  await click('#accAddOpen')
  await change('#accAddCs', 'Finch')
  await change('#accAddIni', 'FN')
  await change('#accAddSeat', 'FCP')
  await change('#accAddCat', 'FI')
  await click('#accAdd')
  await click('#accAddCancel')

  const pid = Object.keys(PEOPLE).find(
    id => (PEOPLE as any)[id]?.cs === 'Finch',
  )
  expect(pid, 'Finch was added through the form').toBeTruthy()

  await click('#accFilter')
  expect(query('[data-ftick="cat:FI"]'), 'FI offered while live').not.toBeNull()
  await click('#accFilter')

  await click(
    `[data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`,
  )
  await click('#accEdArchive')
  await click('#accArchToggle')
  expect(
    query(`#accArchived .acc-row[data-person="${pid}"]`),
    'Finch is in the page’s own Archived group',
  ).not.toBeNull()

  await click('#accFilter')
  expect(
    query('[data-ftick="cat:FI"]'),
    'FI must remain offered because the filter governs Finch',
  ).not.toBeNull()

  await click('[data-ftick="cat:FI"]')
  expect(
    query(`#accArchived .acc-row[data-person="${pid}"]`),
  ).not.toBeNull()
})
```

**3. P3 — Escape returns focus to the wrong copy of a Plan holder**

**Concrete failure.** Kestrel opens 142 on 149’s Users page. Hunter appears both in People and under 142 because he plans 149. Kestrel opens Hunter’s row under 142, puts keyboard focus on Cancel and presses Escape. The editor closes, but focus moves to Hunter’s People row above, rather than the row just closed.

The keyboard return rule is to return to that row’s own button: the D2396(p) implementation contract recorded in [sheetfocus.ts:275](/D:/rr/s2-223u3-astra/raptor-port/src/ui/sheetfocus.ts:275), alongside the design practices’ keyboard-return requirement.

**Cause.** [UsersPanel.tsx:2130](/D:/rr/s2-223u3-astra/raptor-port/src/ui/UsersPanel.tsx:2130) finds the open copy first, then falls back to the first row with that person’s identifier. After closure, neither copy has the open-row class. The focus restoration at [sheetfocus.ts:292](/D:/rr/s2-223u3-astra/raptor-port/src/ui/sheetfocus.ts:292) therefore resolves to People, which comes first.

**Exact fix.**

1. Preserve the opened row’s location alongside its person identifier for Escape handling.
2. Resolve both the open editor and its replacement closed row within that location: People, the particular squadron’s list, or Archived.
3. Include location in the Escape registration identity so opening the same person in the other location replaces the old registration.
4. Restore focus to that location’s `.acc-tap` after closure. If a real regrouping removed it, resolve the person’s current valid location.
5. Add the duplicate-row regression below; retain the existing single-row and Filter-first Escape checks.

Proposed file: `astra-u3-escape-place.test.tsx`. **Not run; printed nothing.** The predicted failure is that `document.activeElement` equals Hunter’s People button instead of his 142-group button.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function Live() {
  useVersion()
  return <UsersPanel shown />
}

it('Escape returns focus to the folded-group copy that was opened', async () => {
  signInAs('kestrel')
  const page = render(<Live />)

  const get = (selector: string): HTMLElement => {
    const element = page.container.querySelector<HTMLElement>(selector)
    expect(element, selector).not.toBeNull()
    return element!
  }
  const click = async (selector: string) => {
    await act(async () => { fireEvent.click(get(selector)) })
  }

  const people =
    `[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"]`
  const folded =
    `[data-testid="acc-folds"] .acc-list[data-unit="u142"] ` +
    `.acc-row[data-person="${PID.hunter}"]`

  await click('[data-testid="acc-folds"] [data-fold="u142"]')
  expect(get(`${people} .acc-tap`)).not.toBe(get(`${folded} .acc-tap`))

  await click(`${folded} .acc-tap`)
  expect(page.container.querySelectorAll('.acc-edit').length).toBe(1)
  expect(get(`${folded} .acc-edit`)).toBeTruthy()

  get(`${folded} #accEdCancel`).focus()
  expect(document.activeElement).toBe(get(`${folded} #accEdCancel`))

  await act(async () => {
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  })

  expect(page.container.querySelector('.acc-edit')).toBeNull()
  expect(document.activeElement).toBe(get(`${folded} .acc-tap`))
  expect(document.activeElement).not.toBe(get(`${people} .acc-tap`))
})
```

**Explicit negatives**

Within the paths inspected, I found no additional surviving claim concerning:

- Foreign sign-in search: foreign people, including duplicated Plan holders, are matched by callsign rather than sign-in.
- Foreign short rows exposing whole account editors, sign-in identifiers in their row attributes, or Archive/Restore/Delete controls.
- Foreign archived people entering the page’s Archived list or live folds.
- Search or filter reducing a squadron heading’s whole live-person count.
- “Edit on” offering a home editor without the required home-admin right, or bypassing the target/right rechecks at the press and after waiting.
- “Edit on” proceeding after an unsaved-work refusal, failed save or Tracker Stay answer.
- A successful “Edit on” landing retaining search/filter restrictions or opening two editors simultaneously.
- The ordinary Plan-bell landing failing to open the required foreign group.

These are **static-read negatives, not executed test passes**. I did not assess rendered layout or claim browser evidence. I excluded the brief’s already-filed regrouped-pick issue, deferred work and developer-tools-only routes.

Rulings: none this session.