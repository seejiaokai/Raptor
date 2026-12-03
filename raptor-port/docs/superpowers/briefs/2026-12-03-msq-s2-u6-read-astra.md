Model: GPT-6 Astra  
Model id: `gpt-6-astra`

**Seven P2 findings. I would return U6 for fixes.** These are source-supported failures with proposed proofs, not executed failures. No file was changed and no test was run.

I reviewed the supplied files for `c5bbc8d11`, with application code identified as `1faa8066e`. This copy has neither Git history nor `READ-U6.patch`, so I could not independently verify the stated range.

**1. P2 — Renaming a sign-in does not invalidate an open short row**

Kestrel opens Hunter’s short row under 142 or “From other squadrons” and picks View. Saber changes Hunter’s sign-in name. Kestrel opens 150’s fold, then saves. The selected access is saved without the required changed-row note. Ranger’s row in “View only” has the same omission. With nothing picked, Save closes silently instead of giving the note.

D3101 says Save stops whenever another admin changed that man while the row was open. The rename need not be overwritten for this refusal requirement to be broken.

Cause: [UsersPanel.tsx:501](D:/cx/u6r-astra/raptor-port/src/ui/UsersPanel.tsx:501) captures account identity, role, enabled state and access lines, but excludes the sign-in name. The whole-row snapshot includes the name; the short-row snapshot deliberately omits it.

Fix:

1. Include the sign-in name in the short row’s captured facts.
2. Preserve that opening baseline through folds, searches and subsequent picks.
3. Refuse through the existing close-and-note path, with no write.
4. Also fix finding 2; adding this field alone cannot detect changes subsequently reversed.

Proof: the rename cases in proposed proof file 1 below.

**2. P2 — Changing access and changing it back revives an old Save**

Kestrel opens Hunter’s short row and picks View while Hunter holds Plan. Saber removes Plan and restores it. Save then lowers the restored Plan to View without the changed-row note.

The same mechanism occurs through Undo followed by Redo while the short row remains open. That route tests the builder’s own-Undo interpretation; the another-admin route independently violates D3101.

Cause: [UsersPanel.tsx:891](D:/cx/u6r-astra/raptor-port/src/ui/UsersPanel.tsx:891) compares only current values with opening values. The short-row judging path does not remember an intervening access change. Returning to the opening values therefore erases the evidence.

Fix:

1. Capture a change version when the row opens, alongside its value snapshot.
2. Advance it for relevant authoritative account, grant and person/home changes, including Undo and Redo.
3. Check it before guarded writes. Returning to identical values must not revive an opening.
4. Refresh the baseline only on a fresh opening or the archived row’s own successful Save name.
5. Reuse the existing command revision machinery in [commit.ts:379](D:/cx/u6r-astra/raptor-port/src/command/commit.ts:379). Account for grant additions and deletions, including deleted-and-recreated grants; comparing only surviving grant IDs is insufficient.

A render-time “changed” flag alone is insufficient: two changes can arrive before the next render.

Proposed complete file for findings 1–2: `src/ui/zz-astra-proof-1.test.tsx`.

```tsx
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import {
  withThird, third, signInAs, PID, ACCT, SIGN, type Who,
} from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import {
  accountById, accountsLoad, levelIn, saveAccess,
  sessionFor, signIn, updateAccount,
} from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { commandStream } from '../command'
import { globalUndo, globalRedo } from '../undo/timeline'
import { changedWhileOpenWords } from './useraccess-model'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

const reload = () => { unitsLoad(); accountsLoad() }
const notes = (callsign: string) =>
  vi.mocked(HOOKS.toast).mock.calls.filter(
    c => c[0] === changedWhileOpenWords(callsign),
  ).length

function as<T>(who: Who, write: () => T): T {
  const previousSession = SESSION
  const previousMe = ME
  const session = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!session) throw new Error(`Cannot sign in as ${who}`)
  setSession(session)
  setMe(session.pid)
  try {
    return write()
  } finally {
    setSession(previousSession)
    setMe(previousMe)
  }
}

function Live() {
  useVersion()
  return <UsersPanel shown />
}

function page() {
  const rendered = render(<Live />)
  const $ = (selector: string) =>
    rendered.container.querySelector<HTMLElement>(selector)
  const press = async (selector: string) => {
    const button = $(selector)
    expect(button, `Control exists: ${selector}`).not.toBeNull()
    await act(async () => { fireEvent.click(button!) })
  }
  return { $, press }
}

type Surface = 'fold' | 'block' | 'view'

async function openShort(p: ReturnType<typeof page>, surface: Surface) {
  const who = surface === 'view' ? 'ranger' : 'hunter'
  let list: string
  if (surface === 'fold') {
    await p.press('[data-testid="acc-folds"] [data-fold="u142"]')
    list = '[data-testid="acc-folds"] .acc-list[data-unit="u142"]'
  } else if (surface === 'view') {
    await p.press('#accViewToggle')
    list = '#accViewList'
  } else {
    list = '#accOtherList'
  }
  await p.press(`${list} [data-person="${PID[who]}"] .acc-tap`)
  expect(p.$('.acc-edit[data-short="1"]')).not.toBeNull()
  return who
}

const renameCases = (['fold', 'block', 'view'] as const)
  .flatMap(surface => [false, true].map(picked => ({ surface, picked })))

describe('D3101: a sign-in rename invalidates every short-row Save', () => {
  it.each(renameCases)(
    '$surface, picked=$picked: refuse Save once, preserve access',
    async ({ surface, picked }) => {
      signInAs('kestrel')
      const p = page()
      const who = await openShort(p, surface)
      const callsign = who === 'hunter' ? 'Hunter' : 'Ranger'
      const beforeAccess = levelIn(ACCT[who], 'u149', todayIso())

      if (picked) {
        const line = who === 'hunter' ? 'view' : 'none'
        await p.press(`.acc-edit[data-short="1"] [data-line="${line}"]`)
      }

      const newName = `${who}.changed@mail`
      // The normal full-row Save uses this writer for a sign-in rename.
      expect(as('saber', () =>
        updateAccount(ACCT[who], { name: newName }),
      )).toBeNull()
      reload()

      await p.press(
        `[data-testid="acc-folds"] [data-fold="${third.u150}"]`,
      )
      expect(p.$('.acc-edit[data-short="1"]')).not.toBeNull()

      vi.mocked(HOOKS.toast).mockClear()
      const beforeCommands = commandStream().length
      await p.press('#accEdSave')
      reload()

      expect({
        name: accountById(ACCT[who])!.name,
        access: levelIn(ACCT[who], 'u149', todayIso()),
        notes: notes(callsign),
        open: !!p.$('.acc-edit'),
        commands: commandStream().length - beforeCommands,
      }).toEqual({
        name: newName,
        access: beforeAccess,
        notes: 1,
        open: false,
        commands: 0,
      })
    },
  )
})

describe('D3101: restoring opening values never revives an old Save', () => {
  it.each(['another admin', 'Undo then Redo'] as const)(
    '%s: Plan -> None -> Plan still invalidates the open row',
    async route => {
      signInAs('kestrel')
      if (route === 'Undo then Redo') {
        // Make giving Plan the latest real command.
        expect(saveAccess(ACCT.hunter, {
          grants: { u149: 'none' },
        })).toBeNull()
        reload()
        expect(saveAccess(ACCT.hunter, {
          grants: { u149: 'plan' },
        })).toBeNull()
        reload()
      }

      const p = page()
      await openShort(p, 'fold')
      await p.press('.acc-edit[data-short="1"] [data-line="view"]')

      await act(async () => {
        if (route === 'another admin') {
          expect(as('saber', () => saveAccess(ACCT.hunter, {
            grants: { u149: 'none' },
          }))).toBeNull()
        } else {
          expect(globalUndo().ok).toBe(true)
        }
        reload()
        notify()
      })

      expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBeNull()
      expect(p.$('.acc-edit[data-short="1"]')).not.toBeNull()

      await act(async () => {
        if (route === 'another admin') {
          expect(as('saber', () => saveAccess(ACCT.hunter, {
            grants: { u149: 'plan' },
          }))).toBeNull()
        } else {
          expect(globalRedo().ok).toBe(true)
        }
        reload()
        notify()
      })

      expect(levelIn(ACCT.hunter, 'u149', todayIso())).toBe('admin')
      expect(p.$('.acc-edit[data-short="1"]')).not.toBeNull()
      expect(
        p.$('.acc-edit [data-line="view"]')?.getAttribute('aria-pressed'),
      ).toBe('true')

      vi.mocked(HOOKS.toast).mockClear()
      const beforeCommands = commandStream().length
      await p.press('#accEdSave')
      reload()

      expect({
        access: levelIn(ACCT.hunter, 'u149', todayIso()),
        notes: notes('Hunter'),
        open: !!p.$('.acc-edit'),
        commands: commandStream().length - beforeCommands,
      }).toEqual({
        access: 'admin',
        notes: 1,
        open: false,
        commands: 0,
      })
    },
  )
})
```

**Output: not run.** Predicted failures: picked rename cases save the selected access and give zero changed-row notes; unpicked cases close with zero such notes. Both change-and-restore cases save View and give zero such notes. The other-admin cases use real account writers to deliver the change; they do not test a remote synchronization transport.

**3. P2 — A posting with no outcome remains counted after departure**

Post Harrier out of 149 on 16 July with no outcome chosen. Before that date he counts. On the date, his row says “posted out 16 Jul” and he remains listed, but both Squadrons and another squadron’s folded heading still count him.

D303 explicitly keeps this outcome as “off the manpower, nothing else.” D3100 and D3128 require the count to stop at departure.

Cause: [usersfilter-model.ts:250](D:/cx/u6r-astra/raptor-port/src/ui/usersfilter-model.ts:250) only excludes future arrivals. Its reader, `postingAheadOf`, returns nothing after a departure date arrives. Since this outcome neither archives nor deletes the person, roster filtering does not remove him.

Fix:

1. Read whether the person is within the saved posting window on the requested day, including postings belonging to another squadron.
2. Use that result in the shared count consumed by both surfaces.
3. Keep the folded rows unchanged: the person must remain listed.
4. Reuse the existing posting-window reader where applicable. Do not alter engine bodies or infer presence solely from a future-posting reader.

This finding concerns the explicit no-outcome posting, not SANS.

Proposed complete file: `src/ui/zz-astra-proof-2.test.ts`.

```ts
// @vitest-environment jsdom
import { expect, it } from 'vitest'
import {
  withThird, signInAs, pastMidnight,
} from '../test-support/msq-world'
import { postOut, postingPendingTag } from '../leavewar/sync'
import { todayIso } from '../state/units'
import { countToday, usersView, NO_FILTER } from './usersfilter-model'
import { squadronRows } from './squadrons-model'

withThird()

it('a no-outcome posting stops counting on its date but keeps its folded row', () => {
  signInAs('kestrel')
  expect(countToday('u149', todayIso())).toBe(10)
  expect(postOut('har9', '2026-07-16', 'none')).toBe(true)
  expect(
    countToday('u149', todayIso()),
    'he still counts the day before leaving',
  ).toBe(10)

  expect(pastMidnight()).toBe('2026-07-16')
  expect(postingPendingTag('har9')).toBe('posted out 16 Jul')
  const squadron = squadronRows(todayIso()).find(r => r.id === 'u149')!

  signInAs('hunter')
  const fold = usersView('u142', todayIso(), '', NO_FILTER)
    .folds.find(f => f.unit === 'u149')!
  expect(fold.rows).toContain('har9')

  expect({
    count: countToday('u149', todayIso()),
    fold: fold.count,
    wordsEnd: squadron.sub.match(/\d+ people$/)?.[0],
  }).toEqual({
    count: 9,
    fold: 9,
    wordsEnd: '9 people',
  })
})
```

**Output: not run.** Predicted final result: `{ count: 10, fold: 10, wordsEnd: '10 people' }`.

**4. P2 — Crossing the phone breakpoint leaves Users’ visibility stale**

Start on desktop Admin → Users without drilling into a category, then narrow the window below 821px. The stylesheet hides the pane and shows the phone’s category list, but Users still treats itself as visible and retains its root pad.

The reverse also fails: start on the phone category list, then widen to desktop. The pane becomes visible while its `shown` property remains false, so its pad and active jump behavior remain absent until another parent redraw.

Cause: [AdminPage.tsx:284](D:/cx/u6r-astra/raptor-port/src/ui/AdminPage.tsx:284) reads `HOOKS.isPhone()` during rendering without subscribing to width changes. The responsive subscription exists only in the child at [UsersPanel.tsx:2460](D:/cx/u6r-astra/raptor-port/src/ui/UsersPanel.tsx:2460); that child cannot refresh its parent’s `shown` calculation.

Fix:

1. Subscribe to responsive state in the parent that decides `onScreen`.
2. Derive visibility from that subscribed state.
3. Pass consistent visibility and width information down.
4. Verify both transitions without a click or unrelated store update.

Proposed complete file: `src/ui/zz-astra-proof-3.test.tsx`.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage } from './AdminPage'
import { HOOKS } from '../engine/hooks'
import { clearAdminOpen } from '../state/view'

withThird()

const phone0 = HOOKS.isPhone
const width0 = Object.getOwnPropertyDescriptor(window, 'innerWidth')!

afterEach(async () => {
  cleanup()
  await K.guardTeardown()
  clearAdminOpen()
  HOOKS.isPhone = phone0
  Object.defineProperty(window, 'innerWidth', width0)
})

function width(n: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true, value: n,
  })
}

it('desktop Users becoming the phone category list removes its pad', async () => {
  signInAs('kestrel')
  clearAdminOpen()
  HOOKS.isPhone = () => window.innerWidth <= 820
  width(1440)
  render(<div id="page-admin"><AdminPage /></div>)

  expect(
    document.querySelector('.adm-shell')!.classList.contains('drilled'),
  ).toBe(false)
  expect(
    document.documentElement.style.getPropertyValue('--pin-band'),
  ).not.toBe('')

  await act(async () => {
    width(700)
    window.dispatchEvent(new Event('resize'))
  })

  expect(document.querySelector('.adm-jumps')).toBeNull()
  expect(
    document.documentElement.style.getPropertyValue('--pin-band'),
  ).toBe('')
})

it('the phone category list becoming desktop Users installs its pad', async () => {
  signInAs('kestrel')
  clearAdminOpen()
  HOOKS.isPhone = () => window.innerWidth <= 820
  width(700)
  render(<div id="page-admin"><AdminPage /></div>)

  expect(
    document.documentElement.style.getPropertyValue('--pin-band'),
  ).toBe('')

  await act(async () => {
    width(1440)
    window.dispatchEvent(new Event('resize'))
  })

  expect(document.querySelector('.adm-jumps')).not.toBeNull()
  expect(
    document.documentElement.style.getPropertyValue('--pin-band'),
  ).not.toBe('')
})
```

**Output: not run.** Predicted failures: the shrinking case retains `21px` in jsdom; the expanding case retains an empty pad. The production stylesheet supplies the corresponding hidden/visible pane change; jsdom does not prove rendered visibility.

**5. P2 — The keyboard adjustment moves the list for an already-visible pinned search**

With the page scrolled down and the search pinned below the top bar, bringing up the keyboard invokes the page adjustment. The search is already visible, but the adjustment treats it as hidden behind the entire pinned band. It scrolls the list backward even though the search stays pinned.

Cause: [kbscroll.ts:359](D:/cx/u6r-astra/raptor-port/src/ui/kbscroll.ts:359) applies the full pinned clearance to every focused page element. The fix-round CSS exemption for controls inside the pinned row does not reach this calculation.

Fix:

1. Calculate clearance for the focused element.
2. A control within the pinned search row must clear the top bar, not its own entire band.
3. Ordinary content below the pinned rows must retain the full clearance.
4. Preserve current behavior where no pad is present.

Proposed complete file: `src/ui/zz-astra-proof-4.test.ts`.

```ts
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { keepAboveKeyboard, dropLifts } from './kbscroll'

const height0 = Object.getOwnPropertyDescriptor(window, 'innerHeight')!

afterEach(() => {
  dropLifts()
  document.body.innerHTML = ''
  document.documentElement.style.removeProperty('scroll-padding-top')
  document.documentElement.style.removeProperty('--pin-band')
  delete (document.documentElement as any).scrollTop
  Object.defineProperty(window, 'innerHeight', height0)
  vi.restoreAllMocks()
})

it('typing in the already-visible pinned Users search does not move the list', () => {
  const root = document.documentElement
  root.style.setProperty('scroll-padding-top', '57px')
  root.style.setProperty('--pin-band', '93px')
  Object.defineProperty(window, 'innerHeight', {
    configurable: true, value: 800,
  })

  let pageY = 300
  Object.defineProperty(root, 'scrollTop', {
    configurable: true,
    get: () => pageY,
    set: v => { pageY = Math.max(0, Math.min(2000, v)) },
  })

  document.body.innerHTML = `
    <div id="page-admin">
      <section id="admUsers">
        <div id="accTop">
          <div class="od-topwrap" style="position:sticky">
            <input id="accFind" style="scroll-margin-top:0">
          </div>
        </div>
      </section>
    </div>
  `
  const search = document.querySelector<HTMLInputElement>('#accFind')!
  vi.spyOn(search, 'getBoundingClientRect').mockImplementation(() => ({
    top: 67, bottom: 103, left: 0, right: 200,
    width: 200, height: 36, x: 0, y: 67, toJSON() {},
  }))

  const moved = keepAboveKeyboard(search, {
    height: 460, offsetTop: 0, scale: 1,
  })

  expect({ moved, pageY }).toEqual({ moved: 0, pageY: 300 })
})
```

**Output: not run.** Predicted result: `{ moved: 91, pageY: 209 }`. This isolates the calculation; actual keyboard behavior remains a browser check.

**6. P2 — Filter uses the wrong coordinate system when the iPhone pans the screen**

The app already supports an iPhone mode where element rectangles are measured from the visible screen’s top. Filter combines that rectangle with `visualViewport.offsetTop + height`, which is a different coordinate system.

For a visible height of 393px, pan of 184px and panel top of 70px, the permitted height becomes 499px instead of 315px. A sufficiently tall panel extends under the keyboard, defeating the requirement that its last tick and Clear all remain reachable inside the panel.

Cause: [UsersFilter.tsx:71](D:/cx/u6r-astra/raptor-port/src/ui/UsersFilter.tsx:71) performs its own conversion instead of using the existing `screenBox` conversion documented and implemented in [kbscroll.ts:98](D:/cx/u6r-astra/raptor-port/src/ui/kbscroll.ts:98).

Fix:

1. Use `screenBox(vv).bottom` when a visual viewport is available.
2. Subtract the panel’s rectangle top and the required gap in that same coordinate system.
3. Retain the existing resize/scroll refitting and cleanup.
4. Check both supported coordinate modes; do not change unrelated layout-coordinate variables.

Proposed complete file: `src/ui/zz-astra-proof-5.test.tsx`.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { UsersFilterBox } from './UsersFilter'
import { NO_FILTER } from './usersfilter-model'
import { screenBox } from './kbscroll'

const vv0 = Object.getOwnPropertyDescriptor(window, 'visualViewport')

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.querySelector('[data-kbprobe]')?.remove()
  if (vv0) Object.defineProperty(window, 'visualViewport', vv0)
  else delete (window as any).visualViewport
})

it('Filter ends above the keys when boxes are measured from the visible top', () => {
  const vv = Object.assign(new EventTarget(), {
    height: 393, offsetTop: 184, offsetLeft: 0, scale: 1,
  })
  Object.defineProperty(window, 'visualViewport', {
    configurable: true, value: vv,
  })

  const prior = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: Element) {
      const top = this.hasAttribute('data-kbprobe')
        ? -184
        : this.id === 'accFilterPanel' ? 70 : null
      if (top === null) return prior.call(this)
      const height = this.hasAttribute('data-kbprobe') ? 684 : 500
      return {
        top, bottom: top + height, left: 0, right: 300,
        width: 300, height, x: 0, y: top, toJSON() {},
      }
    })

  render(
    <UsersFilterBox
      f={NO_FILTER}
      onChange={() => {}}
      unit="u149"
      cats={['IP', 'IW', 'IR', 'FI', 'A', 'B', 'C', 'D', 'OCU']}
    />,
  )
  fireEvent.click(document.getElementById('accFilter')!)

  const panel = document.getElementById('accFilterPanel')!
  expect(screenBox(vv).bottom).toBe(393)
  expect(panel.style.maxHeight).toBe('315px')
})
```

**Output: not run.** Predicted height: `499px`, against expected `315px`. The coordinate mode is supported explicitly by existing application code; I did not reproduce it on a physical iPhone.

**7. P2 — A gesture that moves nothing cancels the held jump and pending white**

On a short page with no scroll travel, press Incoming, then turn the wheel or press PageDown before the 120ms rest timer completes. The page cannot move, but Incoming loses its held state, People becomes lit, and Incoming never turns white.

Cause: [UsersJumps.tsx:383](D:/cx/u6r-astra/raptor-port/src/ui/UsersJumps.tsx:383) ends the hold on an input event without establishing movement. The cancellation at line 271 also stops the pending white timers. The existing no-movement test covers input after rest, not this interval.

Fix:

1. Record a possible user interruption and its starting scroll position.
2. End the hold only when actual resulting page movement is established, distinguishing it from the jump’s own run.
3. Preserve the hold and pending white when nothing moves.
4. Replace the existing expectation that explicitly permits cancellation at the page’s end during a run; it contradicts this brief.

Proposed complete file: `src/ui/zz-astra-proof-6.test.tsx`.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { UsersJumps } from './UsersJumps'
import type { Jump } from './usersfilter-model'

const restore: Array<() => void> = []

function patch(target: object, key: string, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(target, key)
  Object.defineProperty(target, key, {
    configurable: true, writable: true, value,
  })
  restore.push(() => {
    if (original) Object.defineProperty(target, key, original)
    else Reflect.deleteProperty(target, key)
  })
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  for (const undo of restore.splice(0).reverse()) undo()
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

it.each(['wheel', 'PageDown'] as const)(
  '%s without page movement preserves Incoming and its pending white',
  input => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    patch(window, 'innerHeight', 800)
    patch(window, 'scrollY', 0)
    patch(document.documentElement, 'scrollHeight', 800)
    patch(window, 'matchMedia', () => ({ matches: false }))

    // The whole document fits: neither action can scroll it.
    const scrollIntoView = vi.fn()
    patch(HTMLElement.prototype, 'scrollIntoView', scrollIntoView)

    const boxes: Record<string, [number, number]> = {
      accTop: [70, 36],
      accPeopleHead: [150, 20],
      accOutHead: [260, 20],
      accInHead: [370, 20],
      accOtherHead: [480, 20],
    }
    const realRect = Element.prototype.getBoundingClientRect
    vi.spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const box = boxes[this.id]
        return box
          ? new DOMRect(0, box[0], 300, box[1])
          : realRect.call(this)
      })

    const view = render(
      <div id="page-admin">
        <div id="accTop" />
        <UsersJumps
          jumps={jumps}
          onUsers
          openFold={() => {}}
          landing={null}
        />
        <h4 id="accPeopleHead">People</h4>
        <h4 id="accOutHead">Outgoing</h4>
        <h4 id="accInHead">Incoming</h4>
        <h4 id="accOtherHead">From other squadrons</h4>
      </div>,
    )
    const incoming = view.container.querySelector<HTMLButtonElement>(
      '[data-jump="incoming"]',
    )!

    act(() => {
      fireEvent.pointerDown(incoming)
      fireEvent.mouseDown(incoming)
      fireEvent.click(incoming, { detail: 1 })
    })
    expect(incoming.getAttribute('aria-current')).toBe('location')
    expect(scrollIntoView).toHaveBeenCalledWith({
      block: 'start', behavior: 'smooth',
    })

    act(() => {
      vi.advanceTimersByTime(40)
      if (input === 'wheel') {
        fireEvent.wheel(document.body, { deltaY: 100 })
      } else {
        fireEvent.keyDown(document.body, { key: 'PageDown' })
      }
    })
    act(() => { vi.advanceTimersByTime(121) })

    expect({
      lit: view.container.querySelector('[data-jump][aria-current]')
        ?.getAttribute('data-jump'),
      white: document.getElementById('accInHead')?.dataset.jumpwhite,
      y: window.scrollY,
    }).toEqual({ lit: 'incoming', white: 'on', y: 0 })
  },
)
```

**Output: not run.** Predicted result: `{ lit: 'people', white: undefined, y: 0 }`.

The individual inputs I would run from `raptor-port`, after creating these proposed files, are:

```text
npx vitest run src/ui/zz-astra-proof-1.test.tsx
npx vitest run src/ui/zz-astra-proof-2.test.ts
npx vitest run src/ui/zz-astra-proof-3.test.tsx
npx vitest run src/ui/zz-astra-proof-4.test.ts
npx vitest run src/ui/zz-astra-proof-5.test.tsx
npx vitest run src/ui/zz-astra-proof-6.test.tsx
```

**What I traced and found sound**

This is a source assessment, not a runtime pass. I ranked the specialised short-row writers first, then date-dependent counts, visibility transitions, keyboard consumers and jump timing.

| Qualifying surface or path | Required sign and gesture; result of the read |
|---|---|
| Short rows in a squadron fold, the named block and View only | Each uses the same short editor and Save. Findings 1–2 apply through that shared writer. No separate persisted writer was found behind None, View or Plan; those buttons change the draft. |
| Whole rows in People, Outgoing and Incoming | Save, Suspend/Enable, Give sign-in, Archive and both Delete presses pass through the existing guard. I found no missing guard call among these writers. |
| Archived rows | Restore, Restore as, Save name and both Delete presses are guarded. Only a successful Save name refreshes that row’s baseline. |
| Four jump targets | Their production heading IDs, order and counts come from the same page view. I found no independent jump-count calculation, extra Waiting/View only/Archived jump, or squadron-fold jump. |
| Desktop Users card across Admin categories | The category remains a real `.adm-cat` button; the jump list is a sibling portal, not a nested button or second Users state. Off-Users presses open Users before running. |
| Phone row and Add | The same jump component supplies the measured phone alternatives. Add remains one full-width control below the pinned wrapper. I found no duplicate Add introduced by U6. |
| Fold, search and tick changes | Jump visibility uses the page model; search-hidden groups remain in position but grey. Opening a group is a fold-state operation, with no new account writer or Undo command. |
| Successive jumps and landings | A newer run drops the older run’s timers and white mark. Keyboard activation targets the heading; pointer activation does not focus the destination heading. Finding 7 concerns interruption before rest. |
| Root-pad consumers | Runs, landings, Add, cleared search, Tab styling and keyboard adjustment are wired to pinned clearance. Findings 4–5 identify the missing visibility update and focused-control exception. |
| Filter overlay | Outside press/Escape and listener cleanup are present. Finding 6 concerns its height calculation. |
| Leaving Users | Category changes and unmount paths remove the pad. I found no additional leak in leaving Admin, sign-out or member-view removal; breakpoint changes are the exception in finding 4. |
| Date/count consumers | Squadrons and other-squadron headings share today’s-count logic. They therefore share finding 3. Incoming tags in folds do not add sign-in details. |

The role trace covered the own-admin, foreign Plan-holder and master-admin paths represented by Kestrel, Hunter, Saber and Mako across 142, 149 and 150, plus member denial. The proofs concentrate on the smallest production paths that expose the failures; they do not constitute an executed cross-product of those roles.

I also checked:

- D3097’s Plan sentence matches the ruled wording.
- D3098 schedules the cleared-search return to the open row and cancels obsolete scheduled work.
- Empty, unfiltered People retains its column heads and omits the empty-message line.
- Incoming-only folds can retain every name while showing zero counted people.
- Short Save submits only the selected squadron’s grant.
- A changed snapshot refusal uses the existing single close-and-note path.
- Ordinary observed changes to whole-row captured facts remain guarded, including ordinary Undo/Redo with a redraw.

**Judgment of the open readings**

| Reading | Judgment |
|---|---|
| D3101 covers the whole opening, including a later pick or a Save with nothing picked | **Supported** by “while the row was open” and “whenever.” |
| D3101 captures every access line, role, sign-in and enabled state | **Supported.** Treating “sign-in” as account ID while excluding its name is **contradicted**; finding 1. |
| Equality at Save proves nothing changed while open | **Contradicted**; finding 2. This is an additional, unnamed restriction imposed by the implementation. |
| The admin’s own Undo counts as another-admin change | **His to decide.** It is a reasonable consistency choice, but extends the literal “another admin.” |
| One press discovers several changed pieces of open work | **His to decide** for the resulting grouped notes and closures. I did not treat the unconfirmed reading as a new rule. |
| R3: the column scrolls internally only when taller than its room | **Supported.** Actual clipping still needs browser verification. |
| R5/R6: open the target fold, then run; white after rest; latest action supersedes earlier work | **Supported.** The exact rest timings remain the stated host interpretation. |
| R7: real page movement ends the hold; a no-movement gesture does not | **Supported by this brief.** The backlog reading allowing a wheel at the end to cancel during a run is **contradicted**; finding 7. |
| R7: last-screen place tracking can select the next group after a hold ends | **Supported** by D3103. It must not defeat an intact hold. |
| R8: one active stopping clearance, with no effect elsewhere | **Supported.** Findings 4–6 identify incomplete implementation. |
| R10: keys go to the destination only after keyboard activation | **Supported.** Blurring whichever control previously held focus on a mouse press is a further choice for his look; it is broader than simply avoiding destination focus. |
| Phone alternatives selected by measurement | **Supported** by D3126. |
| Counts all-or-none within a phone layout | **His to decide.** “Wherever they fit” does not expressly choose this policy. |
| Incoming tag only in the home fold; incoming-only fold retained at zero | **Supported** by D3128. No additional outgoing/block tag is required by that ruling. |
| Empty People retaining heads; spaces-only search treated as cleared | **Supported.** “Nearest” on the following frame is an implementation reading consistent with the requirement. |

The remaining item-1 choices—grey buttons remaining keyboard reachable, no hover treatment, precise spacing/fill/tag gaps, count intensity, the three-button arrangement, browser-native run duration and Filter overlapping the jumps—remain **his look**, without another concrete source failure established here. Using Chromium wheel input as evidence for a finger flick, or replaying a drawing as evidence for physical-device behavior, remains a **verification limitation**, not confirmation.

**What I could not check**

- No proposed proof was written, compiled or executed. Setup assertions and harness behavior therefore remain unverified.
- No browser walk, screenshots, physical iPhone keyboard, Safari zoom/pinch, clipping, touch smoothness or measured focus placement was checked.
- No full suite or build was run, as instructed.
- Without history or the patch, changed-line attribution relies on the supplied brief and files.
- The mandatory initial handoff read exposed U6 progress metadata that the brief said would be removed. The brief read also returned security-only §8. Neither supplied evidence for these findings; I sought no other reader’s report or walk report.
- The review crossed one context compaction. I did not reopen or consume a pasted U6 handoff afterward.
- Two parallel source-audit helpers worked within this same copy. They were part of this review, not additional independent reviewer seats.

KR, U7 Transfer, Display navigation, U8’s browser tests, screen-reader behavior and stored-demo-data-only problems were not promoted to findings.

**Tidiness note — three questions for the host to file**

1. Should the added short-row snapshot share its captured facts and change-version handling with the existing row snapshot, instead of adding another definition inside the already busy Users panel?
2. Should the shared keyboard flow read the focused element’s required clearance, rather than applying a feature-wide pinned-band branch to every control?
3. Should Filter reuse the existing `screenBox` helper instead of maintaining another viewport conversion?

Rulings: none made or recorded.