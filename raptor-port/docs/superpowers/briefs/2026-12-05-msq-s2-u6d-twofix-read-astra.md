GPT-6 Astra — I read an exported copy of commit 726729628.

The review found **one candidate regression in the pointer fix, NOT RUN and not yet a confirmed finding**. I found no additional fault in the menu-key fix. The existing tests could not execute in this sandbox.

I read the brief first, the supplied patch, the plan, the card implementation, all seven card test files, and the input window’s relevant shared-hook calls. I did not read HANDOFF blocks or another reader’s report.

The candidate’s complete test follows. Suggested filename in the host’s disposable review copy: `raptor-port/src/ui/askcard-twofix-astra.test.tsx`.

**NOT RUN.** This models both the shared card and the direct-hook arrangement used by the input window; it is not a full input-window integration test.

```tsx
// @vitest-environment jsdom
import { useRef, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AskCard, useOffCard } from './AskCard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let clock = 1000

function pointer(
  target: Element,
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
  id: number,
  primary: boolean,
  x = 50,
  y = 50,
) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const fields = {
    pointerType: 'touch',
    pointerId: id,
    isPrimary: primary,
    button: 0,
    buttons: type === 'pointerdown' ? 1 : 0,
    clientX: x,
    clientY: y,
  }
  for (const [name, value] of Object.entries(fields)) {
    Object.defineProperty(event, name, { value })
  }
  act(() => { fireEvent(target, event) })
}

function advance(ms: number) {
  clock += ms
  act(() => { vi.advanceTimersByTime(ms) })
}

beforeEach(() => {
  clock = 1000
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})

afterEach(() => {
  cleanup()
  pointer(document.body, 'pointerdown', 999, true, 9999, 9999)
  pointer(document.body, 'pointercancel', 999, true, 9999, 9999)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function Harness({
  direct,
  cancelled,
}: {
  direct: boolean
  cancelled: () => void
}) {
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const directCard = useRef<HTMLDivElement>(null)
  const cancel = () => {
    cancelled()
    setOpen(false)
  }

  useOffCard(directCard, direct && open ? cancel : null)

  return (
    <div>
      <button
        type="button"
        ref={opener}
        data-testid="opener"
        onPointerDown={() => { if (!open) setOpen(true) }}
      >
        Open question
      </button>
      {open && (
        direct ? (
          <div
            ref={directCard}
            className="inped-xask"
            data-testid="question"
          >
            Keep editing?
          </div>
        ) : (
          <AskCard
            at={opener.current}
            testid="question"
            label="Keep editing?"
            question="Keep editing?"
            onCancel={cancel}
          >
            <button type="button" onClick={cancel}>Cancel</button>
          </AskCard>
        )
      )}
    </div>
  )
}

for (const direct of [false, true]) {
  it(`a recycled non-primary touch ID cannot renew the raising press: ${
    direct ? 'direct hook' : 'AskCard'
  }`, () => {
    const cancelled = vi.fn()
    render(<Harness direct={direct} cancelled={cancelled} />)
    const opener = screen.getByTestId('opener')

    // A is the primary finger. Its down raises the question.
    pointer(opener, 'pointerdown', 7, true)
    expect(screen.queryByTestId('question')).not.toBeNull()

    // B remains touching the card while A lifts.
    const card = screen.getByTestId('question')
    pointer(card, 'pointerdown', 8, false, 200, 200)
    pointer(opener, 'pointerup', 7, true)
    advance(1000)

    // A's ID is retired. A new non-primary contact C reuses it.
    // B is still active, so C is not the primary touch.
    pointer(card, 'pointerdown', 7, false, 210, 200)
    advance(20)
    pointer(card, 'pointerup', 7, false, 210, 200)

    // All fingers lift. This fresh primary tap is over a second
    // after A ended, so it must cancel, not count as A's twin.
    pointer(card, 'pointerup', 8, false, 200, 200)
    advance(50)
    pointer(opener, 'pointerdown', 9, true)

    expect(
      screen.queryByTestId('question'),
      'a new tap after the original double-tap window must close the card',
    ).toBeNull()
    expect(cancelled).toHaveBeenCalledTimes(1)
  })
}
```

The candidate concerns [the changed pointer-up listener](/D:/rr/u6d-270a/raptor-port/src/ui/AskCard.tsx:119).

1. A primary finger raises the card, then lifts while another finger remains down.
2. More than 400 ms passes.
3. A later non-primary finger reuses the first finger’s retired pointer ID, then lifts.
4. All fingers lift. A fresh tap near the original opening press follows.
5. The code is expected to leave the card up, swallowing that fresh tap as the original press’s second half. It should cancel the card.

The new listener checks the ID but drops the previous `isPrimary` guard. The later finger’s down is ignored, yet its up matches the retained ID and rewrites the original press’s `end`. The card retains that same object, so its double-tap allowance becomes recent again.

Retired pointer IDs may be reused; they are guaranteed unique among **active** pointers, not permanently unique. This event sequence is therefore permitted by the [Pointer Events specification](https://www.w3.org/TR/pointerevents/#dom-pointerevent-pointerid). I have **not** demonstrated this allocation pattern in the supported browsers or on the owner’s phone.

The narrow correction is to retain the old primary-pointer guard alongside the new ID check:

```ts
window.addEventListener('pointerup', e => {
  if (e.isPrimary !== false && lastPress && e.pointerId === lastPress.id) {
    lastPress.end = performance.now()
    hear(lastPress)
  }
}, true)
```

The host should first run the test unchanged against the exported revision, then against the earlier implementation and this correction. By inspection, the earlier primary-pointer guard excludes this sequence; that comparison was **not run**.

This candidate concerns a later ordinary tap being misclassified. It does not propose changing the plan’s decided behaviour for simultaneous devices or for a second finger pressing elsewhere.

The explicit negatives from the code read are:

- **Question 1, menu key:** repeats before the first menu preserve its allowance; repeats after consumption do not restore it. A different key’s repeat also leaves the state unchanged. A fresh unrelated key clears it, and a later menu-key repeat cannot restore it. Shift+F10 follows the same logic. No additional defect identified.
- **Question 1, pointer identity:** with distinct IDs, another mouse, pen or non-primary finger’s up cannot renew the raising press. A matching up records the release; a delayed touch click reactivates that record without changing its time. The recycled-ID candidate is the exception.
- **Question 1, missing up:** a click cannot manufacture an end time for an unfinished tracked press. A new primary down replaces the tracked press. A keyboard click clears `live`. No additional regression identified in these paths.
- **Question 2, double presses:** the existing mouse/touch matrix covers opening at down, up and click, with time and distance boundaries. The changed code preserves those ordinary sequences by inspection. Their current pass status is unverified.
- **Question 2, input window:** its direct `useOffCard` call still cancels only the close question through `setEscAsk(false)`. Neither fix adds a save, discard or window-close operation.
- **Question 3, lifetime:** the menu allowance is consumed once; keys and the zero-delay timer still clear `live`; clicks no longer refresh `end`. The candidate shows how a retained press can nevertheless receive a later release time.

The existing suite was **NOT RUN to test completion**. The cache-disabled attempt first stopped in the configuration runner. A subsequent attempt using the standard test sequencer reached the sandbox’s temporary-directory restriction:

```text
Error: EPERM: operation not permitted, mkdir
'C:\Users\User\AppData\Local\Temp\pphdO01gqKgA4fog15XB6\client'

Test Files  7 failed (7)
     Tests  no tests
```

Those are startup failures, not seven failed assertions. I cannot confirm the brief’s expected 101 passes. There is no failing output for the new candidate because it was not executed.

Walk: **NOT DONE — narrow read-only review.** No real touch, double-click, context-menu ordering or layout was verified. jsdom would test the supplied event sequence, not prove that a browser produces it.

Tidiness: the changed lines add no separate feature branch or new responsibility. The existing `lastpress.ts` helper remembers the anchor element, not a press’s lifetime, so it is not a direct substitute. No restructuring proposed.

Outside the brief: no additional findings raised.

Files changed: none. Rulings: none this session.

1. The host should run and disposition the candidate before treating this as a clean read, then rerun the unchanged card suite.