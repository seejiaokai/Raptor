Astra’s blind review found two holes:

- **P2 — Restoring Plan while a row is hidden preserves an old choice that can overwrite the restored Plan.**
- **P2 — Escape after clearing a search returns focus to the wrong copy, or loses it entirely.**

These are source-confirmed findings. **Neither proof was run; neither produced output.** No files were changed. The complete proposed test files follow.

**1. P2 — A hidden row survives Plan being restored**

**Concrete failure**

1. Saber opens Admin → Users on 149.
2. Under 142, he opens Hunter, chooses **None**, and saves, removing Hunter’s Plan of 149.
3. He reopens Hunter under 142, chooses **View**, and leaves it unsaved.
4. He searches for **Osprey**, hiding Hunter’s editor.
5. He presses the top **Undo**, restoring Hunter’s Plan.
6. He clears the search.

Hunter’s editor returns **open with View still selected**. Pressing Save replaces the restored Plan with View.

The hidden editor should close silently and discard its choice when Hunter’s membership of People changes. Clearing the search should bring back a closed row, with Plan intact. This is fix A’s “taken (or given)” guard and its put-away-row requirement, applying D2730 Q13. It is separate from the excluded case of a regrouped row that remained on screen.

**Cause**

[UsersPanel.tsx:1482](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/UsersPanel.tsx:1482) checks only **was on People → no longer on People**:

```ts
&& !(seen.at.people && !onPeople(v, pid))
```

It accepts **was not on People → now on People**. Consequently, the hidden-row check at [line 1547](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/UsersPanel.tsx:1547) leaves the editor open. When search is cleared, [line 1555](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/UsersPanel.tsx:1555) records the new People membership, so the subsequent Save accepts the old View choice.

**Exact fix**

1. Replace the final condition in `stillListed` with:
   ```ts
   && seen.at.people === onPeople(v, pid)
   ```
2. Retain its existing early return for a row that was visible. That preserves the separately filed on-screen regrouping behaviour.
3. Retain the existing silent closure for hidden rows.
4. Add this regression beside the existing hidden-Plan-removal test, then run both directions and the existing row-rejudging tests.

**Complete proposed file:** `raptor-port/src/ui/astra-u3-fix1-hidden-plan.test.tsx`

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, levelIn } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { pickSquadron } from '../state/pick'
import { notify } from '../state/store'
import { globalUndo } from '../undo/timeline'
import { HOOKS } from '../engine/hooks'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function Live() {
  useVersion()
  return <UsersPanel shown />
}

it('closes a hidden short row when Undo restores its Plan', async () => {
  signInAs('saber')
  await act(async () => {
    await pickSquadron('u149')
  })

  const page = render(<Live />)
  const query = (selector: string) =>
    page.container.querySelector<HTMLElement>(selector)

  const need = (selector: string): HTMLElement => {
    const element = query(selector)
    if (!element) throw new Error(`Missing control: ${selector}`)
    return element
  }

  const click = async (selector: string) => {
    await act(async () => {
      fireEvent.click(need(selector))
    })
  }

  const find = async (value: string) => {
    await act(async () => {
      fireEvent.change(need('#accFind'), { target: { value } })
    })
  }

  const reload = () => {
    unitsLoad()
    accountsLoad()
  }

  const row =
    '[data-testid="acc-folds"] .acc-list[data-unit="u142"] ' +
    `.acc-row[data-person="${PID.hunter}"]`
  const editor = '.acc-edit[data-short="1"]'

  expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')

  // Every change uses the row's controls.
  await click('[data-testid="acc-folds"] [data-fold="u142"]')
  await click(`${row} .acc-tap`)
  await click(`${editor} [data-line="none"]`)
  await click('#accEdSave')

  await act(async () => {
    reload()
    notify()
  })

  expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBeNull()
  expect(
    query(
      '[data-testid="acc-groups"] ' +
      `.acc-row[data-person="${PID.hunter}"]`,
    ),
  ).toBeNull()

  await click(`${row} .acc-tap`)
  await click(`${editor} [data-line="view"]`)
  expect(need(editor).getAttribute('data-unsaved')).toBe('true')

  await find('Osprey')
  expect(query(editor)).toBeNull()

  vi.mocked(HOOKS.toast).mockClear()

  // The same command used by the top Undo control.
  await act(async () => {
    expect(globalUndo().ok).toBe(true)
    reload()
    notify()
  })

  expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')

  await find('')

  const reopened = query(editor) !== null
  if (query('#accEdSave')) await click('#accEdSave')
  reload()

  const changedNotes = vi.mocked(HOOKS.toast).mock.calls.filter(
    call => String(call[0]).includes('changed while it was open'),
  ).length

  expect({
    reopened,
    held: levelIn(ACCT.hunter, 'u149', todayIso()),
    changedNotes,
  }).toEqual({
    reopened: false,
    held: 'admin',
    changedNotes: 0,
  })
})
```

**Not run.** The source predicts `reopened: true` and `held: 'view'`, failing the final assertion.

**2. P2 — Escape loses the original location after a search-opened fold closes**

**Concrete failure**

1. Kestrel opens Admin → Users on 149, with 142 folded.
2. He searches for **Hunter**. Search opens 142.
3. He opens Hunter’s row **under 142**.
4. He clears the search. The open editor correctly keeps 142 open.
5. With keyboard focus on Cancel, he presses **Escape**.

Closing the editor also folds 142: it was opened by search, not by a heading press. The focus resolver cannot find Hunter’s original row, so it selects Hunter’s **People copy** instead.

Repeat with **Ranger**, who has no People copy: focus has no return target and is left on the document body.

Expected: return to the original row when it remains visible; otherwise return to the **142 heading**, the nearest surviving control at that location. This follows fix E’s same-copy requirement and [the keyboard guidance](D:/rr/s2-223u3f1-astra/raptor-port/docs/design-practices.md:419): return to the opener, or the nearest sensible place when it is gone.

**Cause**

- [UsersPanel.tsx:1913](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/UsersPanel.tsx:1913) correctly stops holding the fold open once the editor closes and search is empty.
- [UsersPanel.tsx:1922](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/UsersPanel.tsx:1922) then falls back from the exact location to **any copy** of that person.
- [sheetfocus.ts:292](D:/rr/s2-223u3f1-astra/raptor-port/src/ui/sheetfocus.ts:292) can return focus only to a row’s `.acc-tap`; it has no heading fallback.

The added Escape tests cover manually opened headings, which remain open after Escape. They do not cover this search-opened path.

**Exact fix**

1. Separate locating the open editor from locating its focus-return target.
2. Add an optional focus-return resolver to `useEscRow`, preserving its current default for other callers.
3. For Users, resolve the saved `place|pid` to that exact row’s button. If a foreign fold’s row is gone, resolve to that fold’s `[data-fold]` heading.
4. Remove the cross-copy fallback for this case.
5. Preserve the existing fold-state rules: do not manufacture a remembered heading press merely to retain focus.
6. Add both cases below and retain the existing People, manually opened fold, and Filter/Escape-order tests.

**Complete proposed file:** `raptor-port/src/ui/astra-u3-fix1-escape.test.tsx`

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

it.each(['hunter', 'ranger'] as const)(
  'Escape returns to 142 after search opened %s and clearing search kept its editor open',
  async who => {
    signInAs('kestrel')

    const page = render(<Live />)
    const query = (selector: string) =>
      page.container.querySelector<HTMLElement>(selector)

    const need = (selector: string): HTMLElement => {
      const element = query(selector)
      if (!element) throw new Error(`Missing control: ${selector}`)
      return element
    }

    const click = async (selector: string) => {
      await act(async () => {
        fireEvent.click(need(selector))
      })
    }

    const find = async (value: string) => {
      await act(async () => {
        fireEvent.change(need('#accFind'), { target: { value } })
      })
    }

    const heading =
      '[data-testid="acc-folds"] [data-fold="u142"]'
    const row =
      '[data-testid="acc-folds"] .acc-list[data-unit="u142"] ' +
      `.acc-row[data-person="${PID[who]}"]`

    expect(need(heading).getAttribute('aria-expanded')).toBe('false')

    await find(who === 'hunter' ? 'Hunter' : 'Ranger')
    expect(need(heading).getAttribute('aria-expanded')).toBe('true')

    await click(`${row} .acc-tap`)
    await find('')

    expect(query(`${row} .acc-edit`)).not.toBeNull()
    expect(need(heading).getAttribute('aria-expanded')).toBe('true')

    const cancel = need(`${row} #accEdCancel`)
    cancel.focus()
    expect(document.activeElement).toBe(cancel)

    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    })

    expect(query('.acc-edit')).toBeNull()
    expect(need(heading).getAttribute('aria-expanded')).toBe('false')
    expect(query(row)).toBeNull()
    expect(document.activeElement).toBe(need(heading))
  },
)
```

**Not run.** The source predicts the last assertion fails: Hunter’s case targets his People button; Ranger’s case has no connected return target.

**Explicit negatives**

From source inspection, I found no additional hole in these paths:

- Foreign-person search uses callsign, without matching hidden sign-in names.
- Foreign fold rows and counts exclude archived, deleted and placeholder people. Archived rows remain confined to the page’s own squadron.
- CAT choices include the page’s own archived people, without including foreign archived people.
- Short-row markup omits account IDs; its editor omits sign-in, Role, Suspend, Archive and Delete controls. Its Save sends only the displayed squadron’s access choice.
- Opening another copy closes the former editor and discards its choice.
- A hidden open row holds its fold open; pressing the heading cancels that row and preserves the requested folded state after search clears.
- The direct Save guard compares People membership in both directions when Plan changes without a redraw.
- “Edit on” checks the destination and authority before picking and after waiting. I found no additional wrong-person or wrong-squadron landing through the save-wait, refusal or Tracker Stay paths.
- The desktop role-word override addresses the identified CSS hiding rule. **Rendered spacing and appearance remain unverified.**

I did not re-file the brief’s excluded or already recorded issues. No browser walk, test execution, compilation or visual verification was performed.

Rulings: none.