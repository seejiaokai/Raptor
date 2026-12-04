GPT-6 Astra — I read an exported copy of commit 4710d615a.

**Two issues reproduced in the double-press fix.** I found no further failure in the held-key or second-finger fixes in the simulated sequences checked.

No files changed. I ran 58 in-memory assertions against the actual `useOffCard` implementation using React and jsdom: **55 passed, 3 failed**, representing the two issues below. These were isolated handler checks, not the repository’s Vitest suite or a browser walk. The complete Vitest reproduction below is **NOT RUN**; the host must run it before accepting the findings.

**1. Medium — a click that did not raise the card can prevent an outside press from closing it.**

Two sequences fail:

- Click an ordinary control, then raise a question through the keyboard within 400 ms. Press near the earlier click. The question stays open, although that earlier click did not raise it.
- Open a question and leave it up for several seconds. Click inside it near its edge, then press just outside within 400 ms and 24 px. The question stays open.

Expected: the outside press answers Cancel and activates nothing underneath.

Cause: `AskCard.tsx`, lines 87 and 107–111. Every pointer click replaces `lastClick`. The first outside press reads that mutable global value. The condition `lc.t >= armedAt - DOUBLE_MS` accepts clicks arbitrarily later than the card’s opening. Nothing establishes that the remembered click actually raised this card. Clicking inside the card also leaves `twinChecked` unused.

Fix:

1. Associate the double-press allowance with the particular pointer gesture that raised that card.
2. Preserve that gesture’s identity and coordinates across its down, up and click, so opening on down or release remains supported.
3. Give keyboard-opened cards no pointer twin allowance.
4. Do not refresh an open card’s allowance from subsequent clicks inside it or elsewhere.
5. Keep the existing time and distance boundary tests alongside both failing cases below.

**2. Medium — one card can swallow a press on another card’s own button.**

Sequence:

1. Open card A with a pointer click.
2. Open card B through the keyboard before A’s 400 ms allowance expires.
3. Press B’s own button within 24 px of A’s opening click.

Observed in the handler reproduction: B’s button does nothing, and A remains open.

Expected under the existing two-card behavior: A answers Cancel, while B’s button receives its press normally.

Cause: `AskCard.tsx`, lines 107–116. A performs its twin check **before** recognizing that the target belongs to another question card. It starts swallowing the press and returns before reaching that exception. B’s own containment check cannot undo propagation already stopped by A.

Fix: recognize a target inside another question card before testing the twin allowance. Cancel the outside card without swallowing that press. Preserve the earlier check that leaves presses inside the card itself untouched.

This reproduces the event-routing failure. Whether these coordinates occur in the real two-card layout still needs a browser check; jsdom supplies no layout.

**Failing assertion output**

```text
FAIL F1 unrelated click then Delete key
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

true !== false

FAIL F1 click on old card words
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

true !== false

FAIL F2 own button of second card
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

false !== true

RESULT 55 passed, 3 failed
```

**Complete Vitest reproduction — NOT RUN**

Proposed temporary filename: `raptor-port/src/ui/askcard-fix-astra-repro.test.tsx`. It was not created. This tests the shared handler directly, with explicit pointer fields and no invented geometry.

```tsx
// @vitest-environment jsdom
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useOffCard } from './AskCard'

let now = 1000
let log: string[] = []

function pointer(target: EventTarget, type: string, x = 100) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const fields = {
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
    clientX: x,
    clientY: 100,
    button: 0,
    buttons: type === 'pointerdown' ? 1 : 0,
  }
  for (const [key, value] of Object.entries(fields)) {
    Object.defineProperty(event, key, { value })
  }
  act(() => { target.dispatchEvent(event) })
}

function click(target: Element, x = 100) {
  pointer(target, 'pointerdown', x)
  fireEvent.mouseDown(target, { clientX: x, clientY: 100 })
  pointer(target, 'pointerup', x)
  fireEvent.mouseUp(target, { clientX: x, clientY: 100 })
  fireEvent.click(target, { detail: 1, clientX: x, clientY: 100 })
}

function Card(p: { name: string; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useOffCard(ref, p.close)
  return (
    <div ref={ref} className="askcard" data-testid={p.name}>
      <span data-testid={`${p.name}-words`}>Question?</span>
      <button
        data-testid={`${p.name}-keep`}
        onClick={() => {
          log.push(`${p.name}-keep`)
          p.close()
        }}
      >
        Keep
      </button>
    </div>
  )
}

function Harness() {
  const [a, setA] = useState(false)
  const [b, setB] = useState(false)
  return (
    <div>
      <button
        data-testid="open-a"
        onClick={() => setA(true)}
        onKeyDown={e => { if (e.key === 'Delete') setA(true) }}
      >
        Open A
      </button>
      <button
        data-testid="open-b"
        onKeyDown={e => { if (e.key === 'Delete') setB(true) }}
      >
        Open B
      </button>
      <button data-testid="other" onClick={() => log.push('other')}>
        Other
      </button>
      {a && (
        <Card name="a" close={() => {
          log.push('a-cancel')
          setA(false)
        }} />
      )}
      {b && (
        <Card name="b" close={() => {
          log.push('b-cancel')
          setB(false)
        }} />
      )}
    </div>
  )
}

beforeEach(() => {
  now = 1000
  log = []
  vi.spyOn(performance, 'now').mockImplementation(() => now)
  // Clear the module-wide remembered click between cases.
  fireEvent.click(window, { detail: 0 })
})

afterEach(() => {
  pointer(window, 'pointercancel')
  cleanup()
  vi.restoreAllMocks()
})

it('F1 unrelated click then Delete key', () => {
  render(<Harness />)
  click(screen.getByTestId('other'))

  now = 1100
  fireEvent.keyDown(screen.getByTestId('open-a'), { key: 'Delete' })
  expect(screen.queryByTestId('a')).not.toBeNull()

  now = 1200
  pointer(screen.getByTestId('other'), 'pointerdown')
  expect(screen.queryByTestId('a')).toBeNull()
})

it('F1 click on old card words', () => {
  render(<Harness />)
  click(screen.getByTestId('open-a'))

  now = 10000
  click(screen.getByTestId('a-words'))
  expect(screen.queryByTestId('a')).not.toBeNull()

  now = 10100
  pointer(screen.getByTestId('other'), 'pointerdown', 101)
  expect(screen.queryByTestId('a')).toBeNull()
})

it('F2 own button of second card', () => {
  render(<Harness />)
  click(screen.getByTestId('open-a'))

  now = 1100
  fireEvent.keyDown(screen.getByTestId('open-b'), { key: 'Delete' })
  expect(screen.queryByTestId('b')).not.toBeNull()

  now = 1200
  click(screen.getByTestId('b-keep'))

  expect(log.includes('b-keep')).toBe(true)
  expect(log.includes('a-cancel')).toBe(true)
})
```

**Answers to the brief’s questions**

| Question | Checked result |
|---|---|
| **1 — F1’s ordinary double presses** | All 36 simulated combinations passed: mouse/touch, opening on down/up/click, offsets 1/23/25 px, intervals 399/401 ms. At 399 ms, 1 and 23 px retain the card; 25 px cancels. At 401 ms, all three cancel. |
| **1 — A1’s held keys** | Shift, a letter, Enter, Space and Escape passed for mouse and touch, including repeated keydown while held and key release after the pointer click. Keyboard activation passed; the pointer click remained blocked. |
| **1 — A2’s second finger** | Non-primary down was blocked, and the first finger’s click remained blocked with either lift order. The window-level interception applies before handlers on a handle, bar, button or cell. Each real surface was not separately driven. |
| **2 — R1’s quick next press** | Passed: cancelling an already-open card consumed the first press; the next ordinary press acted once. |
| **2 — release outside the window** | With no up or click delivered, the next keyboard activation still worked immediately, followed by a working ordinary pointer press. |
| **2 — presses on cards** | A press on the sole card’s own button within the twin window passed. The two-card exception fails as finding 2 describes. |
| **2 — card keyboard controls** | The changed handler does not intercept ordinary card key events. Native Enter/Space activation and Escape across all actual card callers were not browser-tested. |
| **3 — `lastClick` lifetime** | An old click alone expired correctly. A subsequent click can refresh it incorrectly, and an unrelated recent click can be adopted: finding 1. |
| **3 — `held` lifetime** | Primary up clears `held`; primary cancel removes the swallowing listeners. Secondary up does neither. With a missed up, `held` remains true indefinitely until another terminating event, although keys and zero-detail clicks pass. |
| **3 — unmount and another card** | Unmounting did not release the original press’s click. Raising another card during that held press also left the original click blocked, and the new card accepted a subsequent fresh press. |
| **4 — other changed lines** | No additional failure found in the posting-sheet comment or the two added test files. Their coverage is narrower than the brief’s full set of cases. |

**Limits and tidiness**

I read the fix patch, the relevant original-change context, the complete shared card implementation, the added tests, existing outside-card tests, and the surrounding posting, calendar, input-window, opened-day and drag handling.

The executed checks loaded the actual handler code into memory with its TypeScript annotations removed. They did not execute the full application. No real double-click, touch synthesis, pointer capture, browser keyboard ordering, layout or iPhone behavior was verified. Two exploratory failures depended on inserting a keyboard-generated click between pointerup and the pointer’s remaining events; I excluded them because that browser ordering was not established.

On the three tidiness questions:

- **New responsibility:** the always-active global click recorder adds gesture history to a component already responsible for positioning, focus and dismissal.
- **Feature-specific branch in a shared flow:** none found; the fixes apply to every question card.
- **Existing helper:** `lastpress.ts` already records the originating control, and `DateBox.tsx` has a double-tap shield. Neither is a direct replacement, but the new global recorder and duplicated thresholds deserve consolidation around explicit opening-gesture ownership.

**Next:** run the three Vitest reproductions, reproduce the two-card coordinates in the browser, then fix and recheck those paths.

Walk: NOT DONE — isolated code review and simulated handler checks only.  
Rulings: none this session.

