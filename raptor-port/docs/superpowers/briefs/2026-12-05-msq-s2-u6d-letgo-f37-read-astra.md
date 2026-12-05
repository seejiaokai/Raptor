GPT-6 Astra — I read an exported copy of commit e202bbe45.

Two gaps found by code inspection. Both proof tests below are **NOT RUN**; the host must reproduce them before they count as verified findings. No new defect found in the release-once change. No files changed, no tests run, and no excluded reports sought.

**F1 — The opened day’s Delete question still consumes the OIL question’s first answer click.**

Steps:

1. Open a day containing an unanswered weekend duty.
2. Focus that input and press Delete, raising “Delete this input?”
3. Use the keyboard to open the input, then activate Save.
4. Click “Yes: credit” once in the OIL question.

The day’s Delete card remains mounted. Its page-wide listener treats the answer click as a press outside that card, closes it and swallows the click. “Yes” remains unpicked. Nothing is deleted or saved, but the same two-click fault remains through another window.

Cause: the new clearing block in [InputWindow.tsx](/D:/rr/u6d275-astra/raptor-port/src/ui/InputWindow.tsx:1482) clears only that editor’s four local cards. The day owns its separate card in [InputsCal.tsx](/D:/rr/u6d275-astra/raptor-port/src/ui/InputsCal.tsx:1198). [useOffCard](/D:/rr/u6d275-astra/raptor-port/src/ui/AskCard.tsx:153) recognises another question card, but a blocking OIL sheet is not one.

Exact fix:

1. Register each active question card’s existing Cancel callback in the shared card mechanism; unregister it when that card closes.
2. When this editor opens any of its four blocking questions, cancel the registered cards in a layout effect, before the user can press an answer.
3. Invoke their actual Cancel callbacks; do not manufacture a pointer press or start swallowing events.
4. Keep the ordinary outside-click rule unchanged. Clicking Add while a card is up must still only close the card.

This addresses the missing ownership boundary without teaching the editor about individual calendar or posting-sheet state variables.

**F2 — A Save refused for conflicting edits leaves “Close it and lose them?” up.**

Steps:

1. Change an existing input’s remarks.
2. Change those same remarks behind the window, producing “Changed while this window was open.”
3. Raise “Close it and lose them?”
4. Activate Save with the keyboard, or press Enter in Remarks.

Save correctly refuses until the conflicting values are settled, but the close question remains. The promised behaviour is to close that question even when saving is refused.

Cause: [InputWindow.tsx](/D:/rr/u6d275-astra/raptor-port/src/ui/InputWindow.tsx:742) returns through `held || undecided()` **before** reaching `setEscAsk(false)`. This contradicts the brief’s “whatever it does next” promise and the corresponding recorded description of the fix. The held-window return has the same ordering, although this proof targets the reachable conflict refusal.

Exact fix: move `setEscAsk(false)` to the first statement of `save()`, before both early guards. Leave the guards, refusal message and draft preservation unchanged.

**Complete proof file — NOT RUN**

Suggested name: `raptor-port/src/ui/zz-read-gpt-6-astra-1.test.tsx`. It contains both findings, including the button and text-box routes for F2.

```tsx
// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { InputEditor } from './InputWindow'
import {
  initStore,
  notify,
  setSession,
  writeInputs,
} from '../state/store'
import {
  setCalMonth,
  setInpMode,
  setInpView,
  setPage,
} from '../state/view'
import { setMe } from '../state/auth'
import { INPUTS } from '../engine/inputs'
import { HOOKS, storeBackend } from '../engine/hooks'
import {
  initStore as lwInitStore,
  setRole as lwSetRole,
} from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setInpEdit } from './pops'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
let serial = 0

const seed = JSON.stringify(INPUTS)
const realToast = HOOKS.toast
const said: string[] = []
const admin = 'stiff'
const filedAt = new Date(2026, 8, 1, 8).getTime()

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)

function get(selector: string): HTMLElement {
  const el = query(selector)
  expect(el, `Required control: ${selector}`).not.toBeNull()
  return el!
}

const tid = (id: string) =>
  query(`[data-testid="${id}"]`)

const live = (iid: string): any =>
  INPUTS.find((r: any) => r.iid === iid)

async function key(el: HTMLElement, value: string) {
  await act(async () => {
    el.focus()
    el.dispatchEvent(new KeyboardEvent('keydown', {
      key: value,
      bubbles: true,
      cancelable: true,
    }))
  })
}

// Native button activation by Enter/Space produces a detail-zero click.
// jsdom does not supply that default action from a dispatched keydown.
async function keyboardButton(el: HTMLElement) {
  await act(async () => {
    el.focus()
    el.click()
  })
}

function pointerEvent(target: Element, type: string) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  })
  const fields = {
    pointerType: 'mouse',
    pointerId: 1,
    isPrimary: true,
    button: 0,
    buttons: type === 'pointerdown' ? 1 : 0,
    clientX: 600,
    clientY: 400,
  }
  for (const [name, value] of Object.entries(fields)) {
    Object.defineProperty(event, name, { value })
  }
  target.dispatchEvent(event)
}

async function pointerPress(el: HTMLElement) {
  await act(async () => {
    pointerEvent(el, 'pointerdown')
    el.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
    pointerEvent(el, 'pointerup')
    el.dispatchEvent(new MouseEvent('mouseup', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
    el.dispatchEvent(new MouseEvent('click', {
      bubbles: true, cancelable: true, detail: 1,
      clientX: 600, clientY: 400,
    }))
  })
}

async function typeRemarks(value: string) {
  const el = get('#inpEditRmk') as HTMLInputElement
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, 'value',
    )!.set!.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function record() {
  const row: any = {
    iid: `astra-f37-${++serial}`,
    yr: 2026,
    type: 'Duty',
    date: 'Oct 17',
    allday: true,
    s: 0,
    e: 1439,
    remarks: 'as filed',
    mod: '2026-09-01',
    by: admin,
    at: filedAt,
    people: [{ p: admin, by: admin, at: filedAt }],
  }
  await act(async () => {
    expect(writeInputs(() => { INPUTS.push(row) })).toBe(true)
    notify()
  })
  return live(row.iid)
}

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = {
    getItem: k => mem.get(k) ?? null,
    setItem: (k, v) => { mem.set(k, v) },
    keys: () => [...mem.keys()],
  }
  initStore()
  setSession({ user: admin, role: 'admin' })
  setMe(admin)
  lwInitStore(memoryBackend())
  lwSetRole('admin')
  setPage('inputs')
  setInpMode('member')
  setInpView('cal')
  setCalMonth({ y: 2026, m: 10 })
  said.length = 0
  HOOKS.toast = ((message: string) => {
    said.push(message)
  }) as any

  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => {
    root.render(<><InputsPage /><InputEditor /></>)
  })
  await act(async () => {
    setCalMonth({ y: 2026, m: 10 })
    notify()
  })
})

afterEach(async () => {
  await act(async () => {
    root.unmount()
    setInpEdit(null)
  })
  pointerEvent(document.body, 'pointerdown')
  pointerEvent(document.body, 'pointercancel')
  document.body.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape', bubbles: true,
  }))
  HOOKS.toast = realToast
  host.remove()
  _resetFloatWins()
  setSession(null)
  storeBackend.impl = null
})

it('F1: a day Delete card cannot consume the OIL answer above it', async () => {
  const row = await record()
  const count = INPUTS.length

  await key(get('[data-icday="2026-10-17"]'), 'Enter')
  const opener = get(
    `[data-testid="idy-row-${row.iid}"] [data-testid="idy-open"]`,
  )
  await key(opener, 'Delete')
  expect(tid('idy-ask'), 'premise: the day asks before deleting')
    .not.toBeNull()

  // Model reaching the same input with the keyboard, with no pointer press.
  await key(opener, 'Enter')
  expect(tid('win-inputedit')).not.toBeNull()
  await keyboardButton(get('#inpEditSave'))
  expect(tid('oilconf'), 'premise: Save asks about the weekend duty')
    .not.toBeNull()

  const yes = get('[data-testid="oil-yes"]')
  expect(yes.getAttribute('aria-pressed')).toBe('false')
  await pointerPress(yes)

  expect(INPUTS.length, 'nothing has been saved or deleted').toBe(count)
  expect(live(row.iid)).toBeTruthy()
  expect(
    yes.getAttribute('aria-pressed'),
    'the FIRST pointer press must pick Yes',
  ).toBe('true')
  expect(
    (get('[data-testid="oilconf-save"]') as HTMLButtonElement).disabled,
  ).toBe(false)
})

it.each(['Save button', 'Enter in Remarks'] as const)(
  'F2: conflict refusal closes the close card through %s',
  async route => {
    const row = await record()
    await act(async () => {
      setInpEdit(row)
      notify()
    })
    await typeRemarks('my unsaved words')

    // Model a separate edit arriving behind this open window.
    await act(async () => {
      expect(writeInputs(() => {
        live(row.iid).remarks = 'their newer words'
      })).toBe(true)
      notify()
    })
    expect(tid('inped-clash'), 'premise: the remarks conflict')
      .not.toBeNull()

    await keyboardButton(get('[data-testid="win-inputedit-x"]'))
    expect(tid('inped-escask'), 'premise: close asks first')
      .not.toBeNull()
    said.length = 0

    if (route === 'Save button') {
      await keyboardButton(get('#inpEditSave'))
    } else {
      await key(get('#inpEditRmk'), 'Enter')
    }

    expect(said.join(' | ')).toContain('Choose which to keep first')
    expect(tid('win-inputedit')).not.toBeNull()
    expect((get('#inpEditRmk') as HTMLInputElement).value)
      .toBe('my unsaved words')
    expect(live(row.iid).remarks).toBe('their newer words')
    expect(
      tid('inped-escask'),
      'choosing Save ends the close question even when Save is refused',
    ).toBeNull()
  },
)
```

There is **no observed failing output**. Predicted failures: F1 receives `aria-pressed="false"` instead of `"true"`; both F2 cases receive the still-mounted close card instead of `null`.

**Routes checked**

| Entry | Route through the changed code |
|---|---|
| Add / Save by mouse | Outside-card interception happens before the button activates. |
| Add / Save by keyboard | Calls `save(false)`. |
| Enter in Title, Attached to, Remarks | Calls `save(false)` and prevents the key’s default action. |
| “No document” | Clears the document question, focuses Save, then calls `save(true)`. |
| Document question | Raised by the document check in `save()`. |
| Upchit summary | Raised by `save()`, or by deleting an upchit that gives days back. |
| Medical clash | Raised by the medical-overlap check in `save()`. |
| OIL question | Raised by either save branch, “Change…”, “Answer…”, or the opening effect consuming `OILASK`. |
| Drag / bell / schedule hand-off | Reaches the opening effect through the pending-OIL hand-off. |
| Answers inside blocking questions | Continue through the appropriate save/delete continuation; they do not all call `save()` again. |

The opened day provides a concrete external-card route for F1. I also inspected the Leave War cards’ Cancel handlers; they are outside the new editor-local clearing block. I did not establish a separate normal keyboard route from a blocking posting sheet to this editor, so I am not claiming another reproduced case there.

**The host’s broader reading**

The code implements cancellation of all four local cards whenever any blocking question is present. This is compatible with the rulings, but D3287 does not explicitly decide that whole policy.

Each local cancellation is safe:

- The close card preserves the draft.
- Delete and Take me out abandon the proposed removal.
- The swap card abandons opening the other input and preserves the current draft. That other input is not opened later automatically; `swapOk` is set only by “Discard and open.”

I found no local card whose Cancel performs an unsafe action. Automatically dismissing a card raised *after* a blocking question also follows from this implementation; that is part of the broader interpretation, not wording expressly settled by D3287.

**Explicit checks against the brief**

- **Part 1.1:** The three release guards work independently for mouse, touch and pen. A duplicate release, non-primary release or different pointer ID cannot stamp the recorded release. With cancellation and no later matching release, `end` stays null and cannot qualify as a twin. A new primary down replaces the tracked object without replacing a mounted card’s retained reference.
- **Part 1.2:** Ordinary down/up/click raising and the delayed touch-click path retain the intended reference and timestamp. The direct input-window hook uses the same mechanism. A release whose down was not heard no longer refreshes an already-ended press; actual outside-window browser event sequences remain unverified.
- **Part 1.3:** Clicks do not change the release time. Keys and the timer clear `live`; the twin check still has its time, distance, pointer-kind and button limits. The plan’s admitted same-turn timing boundary remains.
- **Part 2.1:** All local sheet-raising routes reach the new clearing condition. External ownership is missed: F1.
- **Part 2.2:** Closing the close card alone discards no words and does not prevent asking again. Ordinary validation refusals preserve the draft. The earlier conflict/held return bypasses the closing step: F2.
- **Part 2.3:** The render adjustment converges: it only turns active cards off, and the preceding swap guards also only clear state. It neither grants swap permission nor invokes Delete. Card focus restoration yields when another control already holds focus; blocking questions take focus through their existing focus handling. Actual browser focus transitions were not exercised.
- **Part 2.4:** The mouse half remains intact: pressing Add outside an active card cancels that card and swallows the remaining pointer events, so Add is not activated.

Tidiness, filed in this report only: the release guard is small and cohesive. The editor’s new block adds shared question coordination to an already large component and enumerates only local owners; F1 demonstrates that limitation. Any extraction should reuse the existing Cancel callbacks rather than duplicate their effects.

Outside the brief: no additional findings reported.

Walk: **NOT DONE**. Tests: **NOT RUN**, including the supplied suite. jsdom proofs model event delivery; they do not establish real touch, double-click, context-menu behaviour, layout or hit testing.

Rulings: none this session.