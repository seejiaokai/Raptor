GPT-6 Astra (`gpt-6-astra`)

Read-only review of the exported copy of `7a3b3e736`, branch `claude/msq-s2-u6c-242`, against `401d7fc15`.

**Two P2 findings.** Both follow from the code paths below. Their complete proof files are supplied **NOT RUN**: no files were written, and no test output is claimed. No other reader’s report or walk for this change was consulted.

## 1. P2 — Closing a subgroup fails to cancel its hidden row’s unsaved choice

**Failure**

1. Kestrel schedules Osprey and Raven to leave 149.
2. Hunter, on 142’s Users page, opens 149 → Outgoing → Osprey.
3. He picks View without saving.
4. He searches for Raven, hiding Osprey.
5. He closes 149’s Outgoing heading.
6. He clears the search.

Osprey returns **open with the unsaved View choice**, and Outgoing reopens. Folding the heading should have canceled the row, whether search showed it or not. This breaks the existing E9h behavior inherited by the new subgroups.

The retained choice also remains unsaved work for the guard; closing its heading has not accomplished the cancellation the control promises.

**Cause**

- [UsersPanel.tsx:2474](/D:/cx/u6c-astra/raptor-port/src/ui/UsersPanel.tsx:2474) derives `heldPart` from the **filtered** `view`.
- [UsersPanel.tsx:2238](/D:/cx/u6c-astra/raptor-port/src/ui/UsersPanel.tsx:2238) identifies the part through its visible `rows`. Once search hides Osprey, his part becomes unknown.
- [UsersPanel.tsx:2630](/D:/cx/u6c-astra/raptor-port/src/ui/UsersPanel.tsx:2630) therefore does not call `closeRow`, or preserve the closing press in the no-search fold choices.
- Clearing search identifies the part again. Its surviving open row then forces it open.

The parent fold already avoids this mistake: `heldPlace` falls back to a view with no search and no ticks.

**Exact fix**

1. Compute the open row’s ownership from a view with no search and no filter.
2. Derive `heldPart` from that ownership view, using `heldPlace` to retain the existing routing into “From other squadrons.”
3. Keep `pressPart`’s existing close-before-fold behavior; it will then recognize the hidden row and cancel it.
4. Pin this for both Outgoing and Incoming, with search hiding the row and with a filter hiding it.

**Proof file: `src/ui/zz-astra-proof-1.test.tsx` — NOT RUN**

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { postOut } from '../leavewar/sync'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

const originalPhone = HOOKS.isPhone
const originalScroll = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype, 'scrollIntoView',
)

afterEach(async () => {
  await K.guardTeardown()
  cleanup()
  HOOKS.isPhone = originalPhone
  if (originalScroll) {
    Object.defineProperty(
      HTMLElement.prototype, 'scrollIntoView', originalScroll,
    )
  } else {
    delete (HTMLElement.prototype as any).scrollIntoView
  }
})

function Live() {
  useVersion()
  return <UsersPanel shown />
}

const $ = (selector: string) =>
  document.querySelector<HTMLElement>(selector)

async function press(element: HTMLElement | null) {
  expect(element, 'the control exists').not.toBeNull()
  await act(async () => {
    fireEvent.pointerDown(element!)
    fireEvent.mouseDown(element!)
    fireEvent.mouseUp(element!)
    fireEvent.click(element!)
  })
}

async function search(value: string) {
  await act(async () => {
    fireEvent.change($('#accFind')!, { target: { value } })
  })
}

it('closing foreign Outgoing cancels its hidden unsaved row', async () => {
  HOOKS.isPhone = () => false
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value() {},
  })

  signInAs('kestrel')
  expect(postOut('osp9', '2027-01-04', 'overseas')).toBe(true)
  expect(postOut('rav9', '2027-01-04', 'overseas')).toBe(true)
  unitsLoad()
  accountsLoad()
  signInAs('hunter')

  render(<Live />)

  const outgoing = () => $('#accFOutHead-u149 button')
  const osprey = () =>
    $('#accFOutList-u149 [data-person="osp9"] .acc-tap')

  await press(
    $('[data-testid="acc-folds"] [data-fold="u149"]'),
  )
  await press(osprey())
  await press(
    $('.acc-edit[data-editing="osp9"] [data-line="view"]'),
  )

  expect(
    $('.acc-edit[data-editing="osp9"]')?.getAttribute('data-unsaved'),
    'premise: Osprey has an unsaved View choice',
  ).toBe('true')

  await search('raven')

  expect(
    $('.acc-edit[data-editing="osp9"]'),
    'premise: search hides Osprey',
  ).toBeNull()
  expect(
    $('#accFOutList-u149 [data-person="rav9"]'),
    'premise: Raven keeps the Outgoing heading on screen',
  ).not.toBeNull()
  expect(outgoing()?.getAttribute('aria-expanded')).toBe('true')

  await press(outgoing())
  expect(outgoing()?.getAttribute('aria-expanded')).toBe('false')

  await search('')

  expect(
    $('.acc-edit[data-editing="osp9"]'),
    'folding his heading must cancel his row even while search hides it',
  ).toBeNull()
  expect(
    outgoing()?.getAttribute('aria-expanded'),
    'the deliberate close must survive clearing search',
  ).toBe('false')

  await press(outgoing())
  await press(osprey())

  expect(
    $('.acc-edit[data-editing="osp9"]')?.hasAttribute('data-unsaved'),
  ).toBe(false)
  expect(
    $('.acc-edit[data-editing="osp9"] [data-line="none"]')
      ?.getAttribute('aria-pressed'),
    'opening him again must show the saved access',
  ).toBe('true')
})
```

**Output:** none — not run. Expected failure on this copy: after clearing search, the Osprey editor exists with its unsaved choice.

## 2. P2 — A jump from another Admin page competes with the open row’s search-clear scroll

**Failure**

1. On 149, Raven is Outgoing and Heron is Incoming.
2. Kestrel searches for Raven and opens his row.
3. He opens Squadrons.
4. He presses Incoming under Users.

The new path clears search and requests a scroll to Incoming. The existing search-clear effect then requests a scroll back to Raven on the next animation frame. The later request can interrupt the jump and leave the page at the open row instead of the group pressed.

D3169 promises the destination group. Ordinary manual search clearing should retain D3098’s open-row behavior; explicit navigation needs to take precedence.

**Cause**

- [UsersJumps.tsx:404](/D:/cx/u6c-astra/raptor-port/src/ui/UsersJumps.tsx:404) clears search before opening Users.
- [UsersPanel.tsx:2503](/D:/cx/u6c-astra/raptor-port/src/ui/UsersPanel.tsx:2503) treats every search clear with an open row alike and queues its `scrollIntoView({ block: 'nearest' })`.
- [UsersJumps.tsx:455](/D:/cx/u6c-astra/raptor-port/src/ui/UsersJumps.tsx:455) independently requests the destination heading’s scroll.
- Changing Admin categories keeps the Users component and its open row mounted, so this is reachable through ordinary controls.

The new card test checks search clearing without an open row. It cannot catch this interaction.

**Exact fix**

1. Distinguish a manual search clear from one performed for an explicit jump.
2. For a jump, suppress the open-row restoration associated with that clear and cancel any outstanding restoration it supersedes.
3. Let the jump scroll after Users and the destination group are drawn.
4. Preserve the row and its unsaved work; retain ordinary search-clear scrolling.
5. Pin the competing requests, then check the final destination in a browser with normal and reduced motion.

**Proof file: `src/ui/zz-astra-proof-2.test.tsx` — NOT RUN**

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { clearAdminOpen } from '../state/view'
import {
  archivePerson,
  postOut,
  restoreArchivedPerson,
} from '../leavewar/sync'
import { AdminPage } from './AdminPage'
import { useVersion } from './useStore'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()

const originalRect = Element.prototype.getBoundingClientRect
const originalPhone = HOOKS.isPhone
const originalScrollBy = window.scrollBy
const originalIntoView = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype, 'scrollIntoView',
)
const originalHeight = Object.getOwnPropertyDescriptor(
  window, 'innerHeight',
)
const originalY = Object.getOwnPropertyDescriptor(window, 'scrollY')
const originalDocumentHeight = Object.getOwnPropertyDescriptor(
  document.documentElement, 'scrollHeight',
)

afterEach(async () => {
  await K.guardTeardown()
  cleanup()
  clearAdminOpen()
  vi.unstubAllGlobals()

  Element.prototype.getBoundingClientRect = originalRect
  HOOKS.isPhone = originalPhone
  window.scrollBy = originalScrollBy
  document.documentElement.style.removeProperty('--topbar-h')

  if (originalIntoView) {
    Object.defineProperty(
      HTMLElement.prototype, 'scrollIntoView', originalIntoView,
    )
  } else {
    delete (HTMLElement.prototype as any).scrollIntoView
  }
  if (originalHeight) {
    Object.defineProperty(window, 'innerHeight', originalHeight)
  }
  if (originalY) {
    Object.defineProperty(window, 'scrollY', originalY)
  }
  if (originalDocumentHeight) {
    Object.defineProperty(
      document.documentElement, 'scrollHeight', originalDocumentHeight,
    )
  } else {
    delete (document.documentElement as any).scrollHeight
  }
})

function Live() {
  useVersion()
  return <div id="page-admin"><AdminPage /></div>
}

const $ = (selector: string) =>
  document.querySelector<HTMLElement>(selector)

async function press(element: HTMLElement | null) {
  expect(element, 'the control exists').not.toBeNull()
  await act(async () => {
    fireEvent.pointerDown(element!)
    fireEvent.mouseDown(element!)
    fireEvent.mouseUp(element!)
    fireEvent.click(element!)
  })
}

it('a cross-page Incoming jump is not overridden by search-clear row scrolling',
  async () => {
    HOOKS.isPhone = () => false
    window.scrollBy = () => {}

    // Explicit frames expose requests queued after the jump's own effects.
    let nextId = 0
    const frames = new Map<number, FrameRequestCallback>()
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
      frames.set(++nextId, fn)
      return nextId
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id)
    })

    async function paint() {
      for (let turn = 0; turn < 8 && frames.size; turn++) {
        const ids = [...frames.keys()]
        await act(async () => {
          for (const id of ids) {
            const fn = frames.get(id)
            frames.delete(id)
            fn?.(performance.now())
          }
        })
      }
      expect(frames.size, 'all queued frames settled').toBe(0)
    }

    const tops: Record<string, number> = {
      accTop: 0,
      accPeopleHead: 60,
      accOutHead: 300,
      accInHead: 900,
      accOtherHead: 1200,
    }
    Element.prototype.getBoundingClientRect = function () {
      const el = this as HTMLElement
      const top = el.matches('.acc-name') ? 400 : (tops[el.id] ?? 0)
      const height = el.id === 'accTop' ? 36 : 20
      return {
        top, bottom: top + height, height,
        left: 0, right: 500, width: 500, x: 0, y: top,
        toJSON() { return {} },
      } as DOMRect
    }
    Object.defineProperty(window, 'innerHeight', {
      configurable: true, value: 730,
    })
    Object.defineProperty(window, 'scrollY', {
      configurable: true, writable: true, value: 0,
    })
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true, value: 3000,
    })
    document.documentElement.style.setProperty('--topbar-h', '57px')

    const calls: Array<{ target: string; block: string | undefined }> = []
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value(this: HTMLElement, options?: ScrollIntoViewOptions | boolean) {
        calls.push({
          target: this.dataset.person
            ? `row:${this.dataset.person}`
            : this.id,
          block: typeof options === 'object' ? options.block : undefined,
        })
      },
    })

    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas')).toBe(true)
    expect(archivePerson('her9').bad).toBeNull()
    expect(restoreArchivedPerson('her9', '2026-12-14')).toBe(true)
    unitsLoad()
    accountsLoad()
    signInAs('kestrel')

    render(<Live />)
    await act(async () => {
      fireEvent.change($('#accFind')!, { target: { value: 'rav' } })
    })
    await press($('#accOutList [data-person="rav9"] .acc-tap'))
    expect($('.acc-row.od-row-on[data-person="rav9"]')).not.toBeNull()
    await paint()

    const squadrons = [...document.querySelectorAll<HTMLElement>(
      '.adm-cat',
    )].find(el =>
      el.querySelector('.adm-cat-l')?.firstChild?.textContent === 'Squadrons',
    )
    await press(squadrons ?? null)
    calls.length = 0

    await press($('.adm-jumps [data-jump="incoming"]'))

    expect($('#admUsers')?.classList.contains('on')).toBe(true)
    expect(($('#accFind') as HTMLInputElement).value).toBe('')
    expect(
      $('.acc-row.od-row-on[data-person="rav9"]'),
      'navigation must preserve the open row',
    ).not.toBeNull()
    expect(
      calls.some(c => c.target === 'accInHead' && c.block === 'start'),
      'premise: the jump requested Incoming',
    ).toBe(true)

    await paint()

    expect(
      calls[calls.length - 1],
      'no later open-row restoration may override the explicit destination',
    ).toEqual({ target: 'accInHead', block: 'start' })
  },
)
```

**Output:** none — not run. Expected failure on this copy: the final request is `{ target: 'row:rav9', block: 'nearest' }`.

This proof checks competing scroll commands. Actual browser position remains to be checked.

## Coverage and ranked scenarios

The following inventory distinguishes the production surfaces from their writers and readers.

| Surface or object | Visible sign and working gesture | Writer, reader or consumer |
|---|---|---|
| Foreign People, Outgoing and Incoming | Subheadings, whole counts, posting tags; open row, fold, Save, Cancel, Escape | `SquadronParts`, `ShortSub`, `partOf`, `pressPart`, existing row editors |
| Foreign row hidden by search or ticks | Heading still controls the row it owns | `heldPlace`, `heldPart`, open-work judge, leave guard |
| Plan/View holder appearing in two places | One search result; open work follows the existing routing | `usersView`, `shownOnce`, `openPlace`, `stillListed` |
| Bell and “Edit on” landing | Correct parent and subgroup opened; person ringed | `landFold`, `landWrites`, `useRingLanding` |
| Existing posting sheet | Saved outcome lit; chip/date edits; Delete card; Undo post out | `PostOutSheet` → `postOutOr` → `postOut` |
| One-day posting sheet | Overseas selected initially; Post out button and Delete card | `BidPicker` → `postOutOr` |
| Single-person drag posting sheet | Same choices; new selection gets fresh state | `SelectSheet`, keyed by selection → `postOutOr` |
| Ground crew | Two choices, no SANS; refusal never suggests SANS | Chip `noSans`; `postOutProblem` |
| Loaded and foreign due postings | Archive/suspend, SANS or delete once; held posting waits | Loaded/foreign passes, `poHeldReason`, saved outcome |
| Posting take-back and history | Explicit Undo post out reverses posting effects; ordinary Undo does not become that door | `takeBack`, posting command, timeline and notice readers |
| Posting consumers | War membership and manpower, Users groups/tags, squadron counts, bell lines | Posting window, `postingAheadOf`, `todayCount`, `postingPendingTag`, notices |
| Desktop Admin jumps | Available on other categories; clear search and reach chosen group | `UsersJumps`, `putFind`, `AdminPage.openUsers` |
| Phone jumps and opened-row slide | Names clear the pinned rows; no slide when already visible | `useNameInSight`, shared pinned-height calculation |
| Squadron pick | Old jump hold released; place determines current jump | `UsersJumps` unit handling; Users scroll effect |

Roles considered: own-squadron admin, admin holding Plan elsewhere, master admin, member/View-only reader, self, person without sign-in, suspended account, ground crew, archived/deleted person and last eligible admin. No nonexistent non-admin scheduler was assumed.

| Rank | Setup and action | Expected result | Observation disproving correctness | Assessment |
|---|---|---|---|---|
| 1 | Foreign mover has unsaved access; hide him, close his subgroup, clear search | Work canceled, subgroup stays closed | Old choice returns | Finding 1 |
| 2 | Foreign mover also holds View/Plan; search and clear; land through bell | One open editor follows its existing place; correct subgroup opens | Duplicate editor, lost choice or unopened destination | No separate fault found in routing |
| 3 | Existing Delete posting; move date to today; cancel, change chip or leave page | No deletion before confirmation; cancellation retains saved posting | Early write or stale confirmation | No separate fault found in examined paths |
| 4 | Ground crew opens each built posting door; replace the person/drag | Overseas initially lit, no SANS choice carried from another person | No lit choice or carried SANS | New-sheet keys/defaults support this; runtime unverified |
| 5 | Last eligible admin’s posting becomes due, including foreign world | Whole posting waits; no partial archive/suspension | Partial effects or completion mark while held | Hold checks present |
| 6 | Open row plus typed search; another Admin category → different jump | Chosen group wins without discarding work | Later scroll to the old row | Finding 2 |
| 7 | Search/ticks empty a foreign part, then are removed | Correct whole counts; search hides empty parts; ticks retain heading | Changed counts, duplicate names or missing heading | Model/render branches support this |
| 8 | Incoming/outgoing date arrives; reload, wake or switch squadron | Groups and tags follow current posting state; outcomes run once | Stale group or duplicate posting effects | Shared posting readers/passes traced; runtime unverified |
| 9 | Pick squadron after a jump; open a partly obscured row on either width | Old hold ends; name becomes visible once | Old jump persists or unnecessary repeated slide | Ordinary paths covered in supplied tests; browser behavior unverified |
| 10 | Attempt no-choice posting or change through production writer | Refusal before posting/take-back effects | Any new no-choice posting or changed side effect | Guard precedes writes |

## Explicit negatives

- All three built posting doors converge on `postOutOr` and `postOut`. The new refusal happens before move telling, `takeBack`, or the posting write.
- The one-day and drag sheets default to Overseas. Their production keys reset state for another person/date or selection.
- Tapping the lit chip sends no change. Delete still requires its confirmation card; Cancel/Escape remain available in code.
- The other-squadron parts use the same future-posting reader as the own page. Date ordering remains stable over callsign ordering.
- Counts use whole membership while displayed rows use search and ticks. Incoming is excluded from the outer count. Empty searching parts and tick-emptied parts have distinct rendering.
- Foreign rows retain the existing short editor and its access checks. The new layout does not introduce a second access writer.
- Subgroup keys contain the squadron identifier plus the part; they do not collide with the existing ordinary group keys.
- In the changed test hunks examined, legacy no-choice reader cases retain their assertions through explicit stored-record setup. Cases whose requested write is now forbidden instead assert refusal and retained state. I found no concrete unrelated assertion weakened in those hunks, but did not independently certify the claimed count of 70 cases.

## Open readings

| Reading | Judgment |
|---|---|
| Leave existing no-choice records and their bell text readable | **Supported** by D56 and D3164’s explicit treatment of practice data. |
| Include outcome in a foreign Outgoing tag | **Supported** by “laid out as its own page is” and reuse of that page’s tag. The full row expressly preserves Incoming’s tag but does not separately spell out every Outgoing suffix. |
| Held last-admin posting causes People plus Outgoing to exceed the outer heading | **Contradicted by the proposed premise.** `postedOutStays` recognizes missing/`none` outcomes, not a held Overseas/Delete posting. A held admin remains counted in People and the outer heading. The described discrepancy belongs to excluded legacy no-choice records. |
| Picked squadron opens at the top | **Permitted builder’s call**, expressly named in D3163; not an additional owner-approved visual result supplied by this read. |
| Cross-page jump also clears filter ticks | **His to decide.** D3169 names search. Keeping ticks can land at a heading saying “Nobody matches.” |
| Lit, armed Delete cannot itself cancel the confirmation | **His to decide.** Keeping a selected outcome and canceling a pending confirmation are different acts. Current code makes the lit chip inert; Cancel/Escape, another choice or a date action provide exits. |

Additional meanings the implementation supplies:

- “Four jumps” currently means the groups that exist: an empty Outgoing/Incoming group still has no jump.
- “Opens on Overseas” applies to a new posting; an existing posting retains its saved outcome.
- Read-only, locked posting sheets do not offer editable chips.

These should be recorded as readings where needed, rather than silently promoted to new rules.

The readings command completed successfully and reported **0 open readings** for the queried rulings. That does not settle the questions expressly listed in this brief.

## Limits

- Neither proof was written, compiled or run. No browser, phone, touch, keyboard-layout or rendered-position evidence was produced.
- The test-migration report named by the brief is absent from this export. Its available changed hunks were examined instead.
- This was a focused source trace through the changed behavior and its consumers. I did **not** complete the requested whole-file audit of every large file and caller; it must not be recorded as that wider certification.
- Existing stored-data-only problems, developer-tools-only routes, screen readers, the unbuilt Admin Post out door, Transfer and the guard’s KR note were excluded as instructed.
- No prohibited handoff block was introduced after compaction.

## Tidiness note — changed lines only

1. **New responsibility in a busy file:** subgroup rendering/ownership and another scroll decision were added to `UsersPanel`. The two findings show why ownership and scroll precedence need one explicit rule.
2. **Feature-only branch in shared flow:** the posting refusal belongs at the shared posting door. I found no new unrelated feature branch there to remove.
3. **Existing helper:** `pressPart` repeats `pressFold`’s state transition, but receives ownership derived differently. Reusing one close-and-fold operation, with correctly derived ownership, would reduce that divergence. `FoldGroup`, `foldIsOpen`, the posting reader and pinned-height calculation are already reused.

Filed for judgment only; nothing changed.

**Rulings:** none recorded — read-only review.