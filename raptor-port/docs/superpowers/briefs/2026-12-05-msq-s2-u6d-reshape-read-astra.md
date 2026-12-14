GPT-6 Astra — I read an exported copy of commit f5daa150a.

The read is complete. **Two candidate failures need the host’s tests before they count as findings.** I could not run tests in this sandbox. No files were changed.

**Tests — NOT RUN**

I attempted the six existing files with:

```text
npx.cmd vitest run src/ui/askcard --no-cache
```

Vitest stopped before collecting tests:

```text
Error: EPERM: operation not permitted, mkdir 'C:\Users\User\AppData\Local\Temp\Y-20L7b8CsxvUOOc-oyPq\client'

Test Files  6 failed (6)
     Tests  no tests
```

This is a runner failure, not six failing test files. I did not independently verify the expected 96 passes.

Below is the complete proposed test file, `raptor-port/src/ui/askcard-reshape-astra-review.test.tsx`. It is **NOT RUN and was not written to disk**.

```tsx
// @vitest-environment jsdom
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AskCard } from './AskCard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000

type Kind = 'mouse' | 'touch'

function pointer(
  target: EventTarget,
  type: string,
  kind: Kind,
  id: number,
  x: number,
  buttons: number,
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const fields = {
    pointerType: kind, pointerId: id, isPrimary: true,
    clientX: x, clientY: 50, button: 0, buttons,
  }
  for (const [key, value] of Object.entries(fields))
    Object.defineProperty(event, key, { value })
  fireEvent(target, event)
}

function click(target: Element, kind: Kind, id: number, x: number) {
  const event = new MouseEvent('click', {
    bubbles: true, cancelable: true, detail: 1,
    button: 0, clientX: x, clientY: 50,
  })
  Object.defineProperties(event, {
    pointerType: { value: kind },
    pointerId: { value: id },
    isPrimary: { value: false },
  })
  fireEvent(target, event)
}

function Harness({ log }: { log: string[] }) {
  const [ask, setAsk] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button data-testid="outside" onContextMenu={e => {
        e.preventDefault()
        log.push('menu')
      }}>Other</button>
      <button ref={opener} data-testid="open"
        onClick={() => setAsk(true)}
        onKeyDown={e => {
          if (e.key === 'Delete') setAsk(true)
        }}>Delete</button>
      {ask && (
        <AskCard at={opener.current} testid="ask"
          label="Delete this?" question="Delete this?"
          onCancel={() => { log.push('cancel'); setAsk(false) }}>
          <button autoFocus onClick={() => setAsk(false)}>Cancel</button>
        </AskCard>
      )}
    </div>
  )
}

beforeEach(() => {
  clock = 1000
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})

afterEach(() => {
  cleanup()
  act(() => {
    pointer(document.body, 'pointerdown', 'mouse', 1, 9999, 1)
    pointer(document.body, 'pointercancel', 'mouse', 1, 9999, 0)
    fireEvent.keyDown(document.body, { key: 'Escape' })
  })
  vi.clearAllTimers()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('A1: a held Menu key keeps its pending menu until key-up', () => {
  const log: string[] = []
  render(<Harness log={log} />)
  fireEvent.keyDown(screen.getByTestId('open'), { key: 'Delete' })
  expect(screen.queryByTestId('ask')).not.toBeNull()

  const outside = screen.getByTestId('outside')
  act(() => {
    pointer(outside, 'pointerdown', 'mouse', 1, 300, 1)
    fireEvent.mouseDown(outside, { button: 0, buttons: 1 })
  })
  expect(screen.queryByTestId('ask')).toBeNull()

  // The cancelling mouse press is still held, or its release was lost.
  // Move keyboard focus without making another pointer press.
  act(() => {
    fireEvent.keyDown(outside, { key: 'Tab' })
    outside.focus()
    fireEvent.keyDown(outside, { key: 'ContextMenu' })
    clock += 600
    vi.advanceTimersByTime(600)
    fireEvent.keyDown(outside, { key: 'ContextMenu', repeat: true })
    fireEvent.keyUp(outside, { key: 'ContextMenu' })
    fireEvent.contextMenu(outside, { button: -1, detail: 0 })
  })

  expect(log).toEqual(['cancel', 'menu'])
})

it('A2: another device releasing cannot renew the opening tap', () => {
  const log: string[] = []
  render(<Harness log={log} />)
  const opener = screen.getByTestId('open')

  act(() => {
    // This mouse press began before the finger opens the card.
    pointer(document.body, 'pointerdown', 'mouse', 1, 800, 1)
    fireEvent.mouseDown(document.body, { button: 0, buttons: 1 })

    pointer(opener, 'pointerdown', 'touch', 7, 50, 1)
    fireEvent.touchStart(opener)
    pointer(opener, 'pointerup', 'touch', 7, 50, 0)
    fireEvent.touchEnd(opener)
    fireEvent.mouseDown(opener, { detail: 1 })
    fireEvent.mouseUp(opener, { detail: 1 })
    click(opener, 'touch', 7, 50)
  })
  expect(screen.queryByTestId('ask')).not.toBeNull()

  act(() => {
    clock += 1000
    vi.advanceTimersByTime(1000)
    // Only the older mouse press ends now.
    pointer(document.body, 'pointerup', 'mouse', 1, 800, 0)
    fireEvent.mouseUp(document.body, { button: 0, buttons: 0 })
    click(document.body, 'mouse', 1, 800)
  })
  expect(screen.queryByTestId('ask')).not.toBeNull()

  act(() => {
    clock += 50
    vi.advanceTimersByTime(50)
    // 1050 ms after the opening tap: this must answer Cancel.
    pointer(opener, 'pointerdown', 'touch', 8, 50, 1)
  })

  expect([!!screen.queryByTestId('ask'), log])
    .toEqual([false, ['cancel']])
})
```

**A1 — A repeating Menu key clears permission for its first, still-pending menu. NOT RUN.**

The sequence is: dismiss the card with a mouse press; keep that press held, or lose its release outside the window; reach another control by keyboard; hold the Menu key until it repeats, then release it.

For the key-up menu order described in the plan, the person should get that control’s keyboard menu. The code instead appears to suppress it.

The cause is [AskCard.tsx, line 75](/D:/rr/u6d-266b-astra/raptor-port/src/ui/AskCard.tsx:75): every repeated key-down assigns `false` to `menuKey`. That prevents a repeat from granting a *second* menu, but also revokes the first menu before it arrives. Existing tests cover repetition **after** the permitted menu; they do not cover repetition **before** it.

The fix, if reproduced:

1. A first Menu or Shift+F10 down grants the one pending menu.
2. Repeats of that same menu key preserve the existing value; they neither grant nor revoke it.
3. An unrelated key-down, an eaten event, or the permitted menu still clears it.
4. Keep the existing tests proving that repeats after consumption cannot grant another menu.

This is a suspected regression from the old key handling. It concerns the explicitly supported Menu key, not boundary §5.3’s unrecognised ways of opening a menu. The built expression matches the plan’s pseudocode, but fails rule 1’s promise for this ordering.

**Browser limitation:** the test models the plan’s measured key-up menu order and supplies the repeated key-down. I did not verify that combined sequence in Chromium or on a physical keyboard.

**A2 — An older mouse release can renew the card’s opening finger tap. NOT RUN.**

The sequence is: hold the mouse down before any card is open; tap Delete with a finger to open the card; wait one second; release the older mouse press; tap Delete again with a finger.

That last tap is more than 400 ms after the opening tap. It should close the card as Cancel. The code appears to leave the card up, treating the last tap as the opening tap’s second half.

The cause is [AskCard.tsx, line 117](/D:/rr/u6d-266b-astra/raptor-port/src/ui/AskCard.tsx:117): `ended()` updates whichever object `lastPress` currently names. It receives no event identity. Both the older mouse’s primary `pointerup` and its click can therefore rewrite the finger press’s `end`. The card’s `raiser` holds that same object by reference.

The fix, if reproduced:

1. Associate each tracked press with its pointer identity.
2. On release, update that pointer’s press only.
3. Associate clicks with the press that produced them, using their pointer identity where available and the corresponding release for compatibility mouse events.
4. Never update a captured raising press from another pointer’s release or click. Retain the existing delayed-touch-click and ordinary double-click tests.

This appears to be a retained fault in the rewritten tracker, rather than a new regression. It breaches rule 4’s “that press’s let-go” condition.

It is outside neither relevant boundary: no swallowing has begun during the overlapping devices, so §5.1’s next-press choice is not involved; the card has already been open for a second, so §5.2’s unrelated callback in the opening turn is not involved.

**Browser limitation:** jsdom supplies the two devices’ events; it does not demonstrate physical simultaneous mouse-and-touch behaviour.

**What I checked and found sound**

- **Question 1 — plan agreement:** the executable changes follow §2’s proposed code, including §9’s corrections. Rules 2 and 3 match their stated behaviour; A1 and A2 concern gaps in the proposed algorithm’s promises.
- **Question 2 — event shapes:** I found no additional fault in the inspected handling of ordinary mouse, touch and pen presses; right and middle buttons; the modelled button chord; either second-finger lift order; matching cancellation; keyboard clicks; or presses on another open card.
- **Question 3 — regressions and the other caller:** the patch leaves the four older test files unchanged. The input window’s close question still supplies a safe cancellation that only hides the question; its enable condition matches when that question is drawn. I found no separate caller-specific regression by inspection.
- **Question 4 — state lifetime:** `timer` starts only on the matching release, `restOff` protects against obsolete cleanup, and `twinChecked` permits at most one exemption per armed card. Keys clear `live`, and its zero-delay cleanup is present. The remaining concerns are the pending `menuKey` value and cross-pointer mutation of `raiser.end`, above.

I read the brief, the whole plan, the whole patch, the whole card component, the input window’s relevant call and close-question paths, and all six named test files. I did not seek the removed handoff block or either removed report.

**What I could not check**

No tests ran, including the existing probes of React’s scheduling outside `act`. No browser walk was performed. Layout, physical touch, native double-click and context-menu production, and the plan’s Chromium/WebKit measurements remain unverified by this read. The deliberate §5 boundaries and the two stated readings are not findings.

**Tidiness note — for the host to file, not fix here**

- **New responsibility in a busy file?** Yes: page-wide press tracking now includes event-turn lifetime tracking alongside card placement and focus.
- **Feature-only branch in a shared flow?** No new caller-specific branch: both card forms still use the shared hook.
- **Existing helper?** `lastpress.ts` already tracks the last pressed control, but does not provide pointer identity or press lifetime. It is related responsibility, not a drop-in replacement.

**Next:** the host should run the proposed tests, confirm the browser-dependent sequences, and count either candidate only after reproduction.

Walk: NOT DONE — this was the requested blind code read.  
Rulings: none this session.