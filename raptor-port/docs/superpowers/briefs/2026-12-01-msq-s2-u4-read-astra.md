**One finding: P3 — an extra separator remains beneath the open Add form.**

Reviewed the supplied export identified as `claude/msq-s2-u4-225` at `cce35111a`, using `READ-BRIEF.md` and `READ-U4.patch`. I did not consult another reader’s report or a walk report. No files were changed, and no application code or tests were run.

**Finding 1 — the Add form bypasses the page’s separator rules**

As Kestrel on Admin → Users:

1. Open **+ Add a person**.
2. Type `Viper` into its callsign field.
3. Search for `zzqq`, which matches nobody.

The form and its typing remain, correctly. But a horizontal separator stands between the form and **Nobody matches.** The work order requires that message to stand alone beneath the form, without a separator.

The same cause produces **three separators instead of two** when the form is open with no search.

Cause: [UsersPanel.tsx:2306](D:/cx/u4r-astra/raptor-port/src/ui/UsersPanel.tsx:2306) renders an unconditional `<hr className="adm-sep" />` after the Add form. It sits outside the model’s two separator decisions.

The existing [D3095 test:259](D:/cx/u4r-astra/raptor-port/src/ui/msq-s2-page.test.tsx:259) explicitly expects `['top', 'add', 'rule', 'nobody']`. That expectation preserves the fault instead of detecting it.

This is an existing rendering site missed by U4’s page-wide rule, rather than a newly added separator. I have applied the current reading brief’s explicit “no rule” requirement.

Exact fix:

1. Remove the unconditional separator after the Add form.
2. Retain the separators controlled by `view.rules.a` and `view.rules.b`.
3. Change the existing D3095 expectation to `['top', 'add', 'nobody']`.
4. Retain its typing-preservation assertions and add both cases below.

Complete proof file, ready to save as `raptor-port/src/ui/zz-astra-proof-1.test.tsx`:

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

function Live() {
  useVersion()
  return <UsersPanel shown />
}

async function openTypedAddForm() {
  signInAs('kestrel')
  const page = render(<Live />)

  const el = (selector: string): HTMLElement => {
    const found = page.container.querySelector<HTMLElement>(selector)
    expect(found, `Expected ${selector} to exist`).not.toBeNull()
    return found!
  }

  await act(async () => {
    fireEvent.click(el('#accAddOpen'))
  })
  await act(async () => {
    fireEvent.change(el('#accAddCs'), {
      target: { value: 'Viper' },
    })
  })

  const search = async (value: string) => {
    await act(async () => {
      fireEvent.change(el('#accFind'), {
        target: { value },
      })
    })
  }

  const callsign = () =>
    (el('#accAddCs') as HTMLInputElement).value

  return { page, el, search, callsign }
}

it('D3095: nobody matches stands beneath the typed Add form without a separator', async () => {
  const p = await openTypedAddForm()

  await p.search('zzqq')

  expect(p.callsign()).toBe('Viper')
  expect(p.page.container.querySelectorAll('#accNoMatch')).toHaveLength(1)
  expect(p.el('#accNoMatch').textContent).toBe('Nobody matches.')

  expect(
    p.page.container.querySelectorAll(
      '#accWaitHead, .od-head, #accArchived, [data-fold], .od-cols',
    ),
  ).toHaveLength(0)

  expect(
    p.page.container.querySelectorAll('hr.adm-sep'),
    'No separator may remain beneath the Add form when nothing matches',
  ).toHaveLength(0)

  await p.search('')

  expect(p.callsign()).toBe('Viper')
  expect(p.page.container.querySelector('.od-head')).not.toBeNull()
  expect(p.page.container.querySelectorAll('hr.adm-sep')).toHaveLength(2)
})

it('R1: opening Add a person does not introduce a third page separator', async () => {
  const p = await openTypedAddForm()

  expect(p.callsign()).toBe('Viper')
  expect(p.page.container.querySelector('#accWaitHead')).not.toBeNull()
  expect(p.page.container.querySelector('.od-head')).not.toBeNull()
  expect(
    p.page.container.querySelectorAll('[data-fold]').length,
  ).toBeGreaterThan(0)

  expect(
    p.page.container.querySelectorAll('hr.adm-sep'),
    'Only the separator under Waiting and the separator above squadron folds',
  ).toHaveLength(2)
})
```

**Test output: none — NOT RUN.** The sandbox prohibits writing or running files. From the rendering code, the predicted failures are **expected 0 separators, received 1** in the first test and **expected 2, received 3** in the second. These are predictions, not captured runner output.

When execution is available, run this file alone from `raptor-port`:

```text
npx vitest run src/ui/zz-astra-proof-1.test.tsx
```

**Coverage and missing-call-site review**

I traced the following production surfaces and their connections, including existing code outside the patch:

| Object or path | Expected visible sign and working gesture | Readers, writers and consumers checked |
|---|---|---|
| Own live people, including people without sign-ins | People heading, columns and A–Z rows; row opens its permitted actions | Roster membership, shared matcher, filter model, `PersonRow`, row judgement and press checks |
| Foreign Plan holders on People | Callsign search finds them; foreign sign-in search does not | Planner membership, callsign-only matching, short-row rendering and placement checks |
| Other squadrons’ live people | Squadron heading with whole count; heading opens matching short rows | `foldsOf`, squadron ordering, model visibility, fold choices and renderer |
| Archived people belonging to the page’s squadron | Archived count and fold; matching search opens it; row provides rename/restore/delete | Archived matching, both fold-state layers, `ArchivedRow`, retained draft and press-time visibility |
| Deleted people, placeholders and foreign archived people | No qualifying row or matching heading | Membership exclusions before group rendering |
| Waiting requests | Every request remains with Give access and Refuse, regardless of search | `waitingHere`, `Waiting`, approval draft and write paths |
| Add a person | Form remains beneath the top controls, retaining entered fields | Page-owned Add work, form rendering, Add/Cancel and date selection; **separator fault above** |
| Search and Filter | Search controls group visibility; active ticks remain visible; Clear removes ticks | One matcher, `usersView`, `withPage`, Filter popup and Showing line |
| Empty states and separators | One appropriate “Nobody matches.”; no empty searched heading or columns | Ordered groups, `nobody`, both model separator decisions and actual JSX |
| Open row hidden by search or ticks | Typing retained, still counted, restored when visible; no change note caused by search | Page-owned work, `PageAt`, `ListAt`, `hisOwnAsBefore`, `stillListed`, reports to the guard |
| Row actions | Save, access changes, Archive, Restore and Delete act on the row actually opened | Current-list and placement checks, row write wrappers and other-open-work rejudgement |
| Bell posting and Plan-line landings | Users opens at the qualifying ringed row, with its group available | Notice eligibility, Admin intent, `useRingLanding`, search/fold writes and scroll target |
| “Edit on …” | Destination row opens; search and ticks cannot hide it | Admin row-open request, intent consumer, landing writes and open-work consumer |
| Overlays and keyboard handling | Filter/calendar closes appropriately; Escape closes the eligible visible editor and returns focus | Filter handling, date calendar, row Escape registration and fallback target |
| Future groups | No premature Outgoing, Incoming or From other squadrons heading | Empty, inactive model entries; U5/U6 exclusions respected |

Role coverage considered Saber as master admin; Hunter as home admin, foreign Plan holder and foreign View holder; Kestrel and Mako as their respective squadrons’ admins; and Ranger/Osprey as members. I checked the Admin page gate as well as the distinctions between whole own-squadron rows and short foreign rows. I did not assume that direct rendering of `UsersPanel` proves the outer page gate.

The concrete failure scenarios were prioritised from specialised paths to ordinary listing:

| Priority | Setup and action | Required result; observation that would disprove it |
|---|---|---|
| 1 | Archived fold initially open or closed → matching search → fold press → changed search → clear | Search-time choice resets while the prior non-search choice survives. A lasting search-time override would disprove it. |
| 2 | Open a foreign or duplicated Plan row → type → search hides its group → clear | Draft and open-work count survive, with one editor in the selected place. Lost typing, a change note or a second editor would disprove it. |
| 3 | Open Add → type → unmatched search → clear | Form unchanged and only the permitted separators. **Confirmed failure.** |
| 4 | Requests waiting, with approval work open → unmatched search → approve/refuse | Requests and controls remain available; search does not alter their eligibility or draft. |
| 5 | Foreign sign-in search on 142, 149 and 150, compared with an unrelated search and a callsign positive control | No row, heading or empty-state difference reveals the foreign sign-in. |
| 6 | Active Filter tick empties People → type and clear search | Search hides People entirely; clearing restores its ordinary heading, columns and empty line while retaining the tick. |
| 7 | Search or fold hides a target → bell, Plan-line or Edit-on landing | The appropriate landing writes reach Users; Edit-on clears both query and ticks. |
| 8 | Matching squadron fold → manually close → change query → clear | Closed matching heading still counts as a match; changed query releases its temporary choice; clear restores the saved choice. |
| 9 | Open work → own search/fold action versus external change or stale press | Own visibility changes do not masquerade as external changes; genuine stale work is still judged before writing. |
| 10 | Normal page and partial matches across group combinations | Correct order, whole heading counts, A–Z rows and only applicable separators. |

These are static review scenarios, not claims that the gestures passed in a browser.

**Explicit negatives**

I found no additional confirmed U4 defect in these paths:

- Group visibility uses the actual matching rows; I found no separate sign-in-sensitive “has a match” check.
- Foreign Plan holders use callsign-only matching even when they also appear on People.
- Waiting requests are not filtered by the query.
- People is a plain heading, and searched-away People loses its Showing line and columns.
- A manually closed matching fold still prevents a false “Nobody matches.”
- Non-search and search-time fold choices are stored separately.
- Other-squadron groups holding open work retain that work across search hiding; guard reporting comes from page-owned work.
- The Archived fold’s state reaches the retrospective visibility checks as well as rendering.
- U4 adds no data-storage format or permission-grant writer.
- The changed spacing selector targets Waiting specifically.

I did not report the known Showing denominator, U5 grouping/deduplication, U6 jumps or KR work as defects.

**Limits**

The changed files, the four named test files, the shared list model and relevant caller paths were read. Existing assertions were assessed as code, not accepted as passing evidence.

I could not verify test compilation, actual failures, browser layout, phone spacing, scrolling, hit targets, overlay stacking or real keyboard focus. No runtime, build, full-suite or visual approval is implied by this report.

**Rulings:** none recorded; this was a read-only review.