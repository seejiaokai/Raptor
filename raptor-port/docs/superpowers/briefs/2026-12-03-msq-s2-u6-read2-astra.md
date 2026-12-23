GPT-6 Astra (`gpt-6-astra`).

Read the exported copy identified as `04d3d97a1`, limited to fix rounds 2 and 3 after `c5bbc8d11`. **Two medium findings**, both in the changed jump timing. I found no additional defect in the Save guard, today’s counts, Filter calculation, pinned-row changes or left-column change.

There is no history or comparison patch in this copy, so round attribution rests on your file list and the source’s round annotations. No file was changed. No other reader’s or walk report was opened.

**1. Medium — input that moved nothing can cancel the next jump**

At the page’s bottom:

1. Press Incoming when the page cannot scroll any farther.
2. Press Page Down; nothing moves.
3. Within 120 ms, press People.

People’s own smooth scroll is mistaken for movement caused by the earlier Page Down. People loses its held highlight and never gets its white heading flash. Another jump can light during the journey.

**Cause:** [UsersJumps.tsx:458](/D:/cx/u6r3-astra/raptor-port/src/ui/UsersJumps.tsx:458) retains the last scrolling-input timestamp for the component’s lifetime. Starting a new run at line 265 replaces its clocks but retains that timestamp. Lines 465–467 consequently cancel the newer run.

**Fix:**

1. Put the input timestamp on the individual `Run`.
2. Initialize it to `-Infinity` whenever a press or landing starts a run.
3. Record and read scrolling input against that current run only.

**Proof:** `input that moved nothing before a newer jump cannot cancel that jump`, supplied below.

The in-memory component probe reproduced:

| Expected | Observed |
|---|---|
| People held lit; People heading white | Others lit; People heading not white |

**2. Medium — a scrollbar drag can leave the previous jump lit**

At the page’s bottom, press Incoming when the page cannot move farther. Wait half a second, then drag the page’s scrollbar upward until People is in view. **Incoming remains held lit.**

**Cause:** [UsersJumps.tsx:294](/D:/cx/u6r3-astra/raptor-port/src/ui/UsersJumps.tsx:294) now leaves a run that has moved nothing active until 1.5 seconds. The input listeners recognize wheel, touch and scrolling keys, but not a scrollbar drag. Its scroll is therefore treated as the jump’s delayed first movement. Before this round’s change, the 120 ms resting clock had already finished that run.

**Fix:**

1. When requesting the scroll, calculate its destination after allowing for the pinned band and the page’s scroll limits.
2. Record whether the request can actually move the page.
3. For a request that cannot move it, let the 120 ms clock finish the run while retaining the jump’s hold.
4. Keep delayed-first-scroll protection for requests whose destination differs from the current position.

The subsequent scrollbar movement then takes the existing “scroll after rest” path and releases the hold.

**Proof:** `a real scrollbar drag after a settled no-movement jump ends its hold`, supplied below.

The in-memory component probe reproduced:

| Expected | Observed |
|---|---|
| People lit after scrolling upward | Incoming still lit |

**Proof file and execution limits**

The ordinary single-file command was attempted:

```text
npx.cmd vitest run src/ui/kbscroll.test.ts
```

Vitest exited before collection because the read-only environment refused creation of its temporary `client` directory. **Zero tests ran.**

I subsequently reproduced both mismatches without writing files, using the production jump component and its production pure model functions in an in-memory Node/jsdom harness. Geometry, timers and native scroll delivery were controlled; unused data dependencies were stubbed. This confirms the component’s event handling, not real browser geometry.

The following complete Vitest file was **not written or run**. Suggested filename: `src/ui/zz-astra-proof-1.test.tsx`.

```tsx
// @vitest-environment jsdom
import React from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { UsersJumps } from './UsersJumps'
import type { Jump } from './usersfilter-model'

const restore: Array<() => void> = []
let rootStyle: string | null = null

function patch(target: object, key: string, value: unknown) {
  const before = Object.getOwnPropertyDescriptor(target, key)
  Object.defineProperty(target, key, {
    configurable: true, writable: true, value,
  })
  restore.push(() => {
    if (before) Object.defineProperty(target, key, before)
    else Reflect.deleteProperty(target, key)
  })
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  for (const undo of restore.splice(0).reverse()) undo()
  if (rootStyle === null) document.documentElement.removeAttribute('style')
  else document.documentElement.setAttribute('style', rootStyle)
  vi.useRealTimers()
})

const jumps: Jump[] = [
  { key: 'people', words: 'People', short: 'People',
    count: 1, onPage: true, shows: true },
  { key: 'outgoing', words: 'Outgoing', short: 'Outgoing',
    count: 1, onPage: true, shows: true },
  { key: 'incoming', words: 'Incoming', short: 'Incoming',
    count: 1, onPage: true, shows: true },
  { key: 'others', words: 'From other squadrons', short: 'Others',
    count: 1, onPage: true, shows: true },
]

function fixture() {
  vi.useFakeTimers({
    toFake: ['Date', 'setTimeout', 'clearTimeout'], now: 0,
  })
  rootStyle = document.documentElement.getAttribute('style')
  document.documentElement.style.setProperty('--topbar-h', '0px')

  patch(window, 'innerHeight', 800)
  patch(window, 'innerWidth', 1017)
  patch(window, 'scrollY', 400)
  patch(document.documentElement, 'scrollHeight', 1200)
  patch(document.documentElement, 'clientWidth', 1000)
  patch(window, 'matchMedia', () => ({ matches: false }))
  patch(globalThis, 'requestAnimationFrame',
    (f: FrameRequestCallback) =>
      window.setTimeout(() => f(Date.now()), 16))
  patch(globalThis, 'cancelAnimationFrame',
    (id: number) => window.clearTimeout(id))

  const requested = vi.fn()
  patch(HTMLElement.prototype, 'scrollIntoView', requested)

  // The document ends at y=400. Incoming cannot rise farther.
  const tops: Record<string, number> = {
    accPeopleHead: 200,
    accOutHead: 660,
    accInHead: 770,
    accOtherHead: 880,
  }
  const originalRect = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      if (this.id === 'accTop') return new DOMRect(0, 0, 300, 36)
      const top = tops[this.id]
      return top === undefined
        ? originalRect.call(this)
        : new DOMRect(0, top - window.scrollY, 300, 20)
    },
  )

  const view = render(
    <div id="page-admin">
      <div id="accTop" />
      <aside className="adm-rail">
        <UsersJumps
          jumps={jumps} onUsers openFold={() => {}} landing={null}
        />
      </aside>
      <h4 id="accPeopleHead">People</h4>
      <h4 id="accOutHead">Outgoing</h4>
      <h4 id="accInHead">Incoming</h4>
      <h4 id="accOtherHead">From other squadrons</h4>
    </div>,
  )

  const press = (key: string) => {
    const button = view.container.querySelector<HTMLButtonElement>(
      `[data-jump="${key}"]`,
    )!
    act(() => {
      fireEvent.pointerDown(button)
      fireEvent.mouseDown(button)
      fireEvent.mouseUp(button)
      fireEvent.click(button, { detail: 1 })
    })
  }
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  const scroll = (y: number) => act(() => {
    Object.defineProperty(window, 'scrollY', { value: y })
    window.dispatchEvent(new Event('scroll'))
  })
  const lit = () => view.container
    .querySelector<HTMLElement>('[data-jump][aria-current]')
    ?.dataset.jump

  press('incoming')
  expect(lit()).toBe('incoming')
  expect(requested).toHaveBeenCalled()
  expect(window.scrollY).toBe(400)
  return { press, tick, scroll, lit }
}

it('input that moved nothing before a newer jump cannot cancel that jump', () => {
  const p = fixture()
  p.tick(40)
  act(() => fireEvent.keyDown(document.body, { key: 'PageDown' }))
  expect(window.scrollY).toBe(400) // No movement at the bottom.

  p.tick(20)
  p.press('people')
  expect(p.lit()).toBe('people')

  p.tick(16)
  p.scroll(350) // The newer jump's first native scroll event.
  p.tick(200)

  expect({
    lit: p.lit(),
    white: document.getElementById('accPeopleHead')?.dataset.jumpwhite,
  }).toEqual({ lit: 'people', white: 'on' })
  // Current behavior: { lit: 'others', white: undefined }.
})

it('a real scrollbar drag after a settled no-movement jump ends its hold', () => {
  const p = fixture()
  p.tick(500)
  expect(document.getElementById('accInHead')?.dataset.jumpwhite).toBe('on')

  // Right-hand scrollbar, outside the 1000px content width.
  act(() => fireEvent.pointerDown(document.documentElement, {
    pointerId: 1, pointerType: 'mouse',
    clientX: 1008, clientY: 650, buttons: 1,
  }))
  act(() => fireEvent.pointerMove(document.documentElement, {
    pointerId: 1, pointerType: 'mouse',
    clientX: 1008, clientY: 350, buttons: 1,
  }))
  p.scroll(100)
  act(() => fireEvent.pointerUp(document.documentElement, {
    pointerId: 1, pointerType: 'mouse',
    clientX: 1008, clientY: 350, buttons: 0,
  }))
  p.tick(200)

  expect(p.lit()).toBe('people')
  // Current behavior: 'incoming'.
})
```

Run it with:

```text
npx vitest run src/ui/zz-astra-proof-1.test.tsx
```

**Coverage and explicit negatives**

The following are source-review conclusions, not claims of passing tests.

| Surface or path | What should be visible and usable; review result |
|---|---|
| Short row in a squadron fold, From other squadrons, and View only | Each uses the same access editor and Save guard. I found no bypass after a sign-in rename, access change, or change followed by reversal. |
| Whole and archived rows | Save and the direct writing buttons pass through the common judge. I checked Suspend/Enable, Give sign-in, Archive, Delete, Restore and Save name; no missing guard found. Access choices stage changes before Save. |
| Undo, Redo and reopening | Recorded changes catch access that changed and returned to its opening value. Reopening takes a fresh baseline. Unrelated people’s changes are excluded. No new defect found. |
| Desktop jumps on every Admin page | The list retains its place; another page has no lit jump; pressing one opens Users before requesting its scroll. No additional defect found. |
| Phone jumps and leaving Users | The phone uses the same jump component. The changed spent-landing handling prevents an old landing from being replayed on remount. No additional defect found. |
| Search, Filter, folds and repeated jumps | Search-hidden groups lose their hold; a newer run clears the older white/fade clocks; opening a group does not write data or close an edited row. The two input-order failures above remain. |
| Pinned rows and keyboard lift | The changed exclusion prevents lowering a box inside a sticky ancestor. The pad is removed when Users leaves view, and the width-change subscription updates whether Users is visible. No new source defect found. |
| Left column | The added internal scroll padding reserves room for focus outlines. No new source defect found; actual clipping remains unverified. |
| Filter panel | Its top and visible bottom now use the same coordinate system through the shared screen helper. Resize/scroll listeners are removed on cleanup. No new calculation defect found. |
| Today’s counts | Squadrons and the other-squadron headings share the date rule, including the new exclusion for a due posting with no outcome. Folds retain their names; search and ticks preserve whole counts. Midnight and wake notifications trigger recalculation. No new defect found. |

The two D3101 interpretations and the cross-squadron held-jump question you reserved remain **outside the findings**.

**What I could not check**

- The exact baseline diff or commit identity independently, without history or a patch.
- Any Vitest pass: the runner failed before collection.
- Real browser scrolling, clipping, focus outlines, zoom or iPhone keyboard behavior.

Other relevant test inputs remain `msq-s2-u6-d3101.test.tsx`, `msq-s2-u6-model.test.ts`, `msq-s2-u6-page.test.tsx`, and `kbscroll.test.ts`.

**Tidiness note — changed lines only**

- **New responsibility in a busy file:** extracting the jump clock helps, but its input timestamp remains outside the run it describes; finding 1 identifies the consequence.
- **Feature-specific logic in a shared flow:** the keyboard change uses the existing page pad and a generic sticky-ancestor check. I found no separate tidiness defect there.
- **An existing helper to reuse:** Filter now reuses the screen-coordinate helper. The access-history reader introduces another list of account-access fields beside the opening snapshot; sharing that definition deserves consideration, but I found no present mismatch.

Rulings: none this session.

