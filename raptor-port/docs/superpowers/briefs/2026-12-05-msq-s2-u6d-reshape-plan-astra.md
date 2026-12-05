GPT-6 Astra — I read an exported copy of commit 765577c32.

The separation from ordinary keyboard actions is an improvement, but the proposed rules still have gaps. I reproduced two failures and one conditional failure in memory against the trial code, using React and jsdom without changing any file.

These were standalone assertion checks, **not Vitest runs**. The complete Vitest cases below are **NOT RUN**; under the brief, the host must run them before counting the findings. I did not independently verify the reported 85 passing tests.

**1. Another pointer’s click ends the protection for the finger still held — blocking**

The sequence:

1. With the question card open, hold the mouse button down on its words.
2. While still holding it, put a finger on a control outside the card. The card closes as Cancel.
3. Release the mouse first.
4. Release the finger.

The mouse’s click ends `swallowRest`, although the protected finger is still down. The finger’s release can then press the control beneath it. In the reproduction, the control’s click handler ran.

This is outside §5 boundary 1: the mouse press began **before** the cancelling finger press. There was no new primary down afterward to invoke rule 3.

Cause: pointer identity guards the `pointerup` timer and `pointercancel`, but **every non-keyboard `click` calls `off()`**. The existing test for another pointer’s release sends its up and mouse-up, but omits its click.

Change the plan:

1. Carry the protected pointer’s identity through its completion events.
2. Another pointer’s click must not end that protection.
3. Use the click’s pointer identity where supplied; any compatibility fallback must establish that the protected pointer released.
4. Retain the separately declared rule that a genuinely new primary down ends protection.
5. Test both release orders, including clicks, before the browser walk.

Observed failure:

```text
FAIL earlier mouse release must not free held finger
Expected values to be strictly deep-equal:
  [
    'cancel',
+   'other-click'
  ]
```

**2. A right or middle press is mistaken for the raising left-click’s second half — blocking**

Left-click Delete to raise its question, then promptly right-click or middle-click the same control.

The question remains open. It should close as Cancel and suppress that outside press. Changing mouse buttons does not complete the original left-button double-click.

Cause: `Press` records position and release time, but no button or pointer kind. The twin check therefore accepts any primary pointer at that position.

Change the plan:

1. Record the raising button and pointer kind.
2. Require a compatible button and pointer kind for the twin allowance.
3. A different button must take the normal Cancel path.
4. For touch, do not require identical pointer IDs across separate taps: browsers may allocate a new ID.
5. Keep the existing legitimate mouse double-click and touch double-tap cases.

Both assertions failed:

```text
FAIL new mouse button 1 must cancel
FAIL new mouse button 2 must cancel

Actual:   { cardPresent: true,  log: [] }
Expected: { cardPresent: false, log: ['cancel'] }
```

**3. Releasing an already-used menu key reopens permission for a pointer menu — conditional; browser confirmation required**

The sequence represented by the test:

1. Hold a finger outside the question card, closing it.
2. Press Shift+F10. Its keyboard context menu passes.
3. Release F10 while Shift remains held.
4. The held finger produces a context menu with `button: 0`.

The second menu passes too. A schedule seat’s context-menu handler can remove its occupant; it does not check which device produced the menu.

Cause: the first menu consumes `menuKey`, but the matching F10 **keyup sets it back to true**. The flag then survives until another relevant event changes it. It is not evidence that the next menu belongs to the keyboard.

Observed failure:

```text
FAIL consumed menu key must not authorize a later finger menu
Expected values to be strictly deep-equal:
  [
    'cancel',
    'seat-menu',
+   'seat-menu'
  ]
```

The jsdom failure establishes the stale permission. It does **not** establish that a supported physical device produces the final `button: 0` menu in this sequence. The trial already uses that shape for a finger’s long-press menu, but §4 does not document measuring it. If the real event carries `button: 2`, this particular leak is blocked.

Change the plan:

1. Measure this sequence on the supported touch/pen browsers.
2. A keyboard menu already consumed must not be rearmed by the same key’s release.
3. Identify keyboard menus from the measured event signature wherever possible; do not treat a lingering key flag alone as provenance.
4. Preserve both documented keyboard orders: menu after keydown and menu after keyup.

**Complete Vitest cases — NOT RUN**

Proposed additions to `raptor-port/src/ui/askcard-reshape.test.tsx`, using that file’s existing harness and helpers. No file was created or edited.

```tsx
/* Preserve a click's pointer identity explicitly in jsdom. */
function identifiedClick(
  target: Element,
  pointerId: number,
  pointerType: 'mouse' | 'touch',
) {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    detail: 1,
    button: 0,
  })
  Object.defineProperties(event, {
    pointerId: { value: pointerId },
    pointerType: { value: pointerType },
    isPrimary: { value: false },
  })
  fireEvent(target, event)
}

it('an earlier mouse click cannot release protection for a held cancelling finger', () => {
  const log: string[] = []
  const seat = cardUp(log)

  act(() => {
    fireEvent.pointerDown(
      screen.getByTestId('ask'),
      P('mouse', 1, { buttons: 1 }),
    )
  })
  act(() => {
    fireEvent.pointerDown(seat, P('touch', 7, { buttons: 1 }))
    fireEvent.touchStart(seat)
  })
  expect(up()).toBe(false)

  act(() => {
    fireEvent.pointerUp(
      document.body,
      P('mouse', 1, { buttons: 0 }),
    )
    fireEvent.mouseUp(document.body)
    identifiedClick(document.body, 1, 'mouse')
  })
  act(() => {
    fireEvent.pointerUp(seat, P('touch', 7, { buttons: 0 }))
    fireEvent.touchEnd(seat)
    identifiedClick(seat, 7, 'touch')
  })

  expect(log).toEqual(['cancel'])
})

for (const button of [1, 2]) {
  it(`button ${button} after a raising left-click is not its twin`, () => {
    const log: string[] = []
    render(<Harness log={log} raise="click" />)
    const del = screen.getByTestId('del')

    act(() => { press(del, 'mouse', 1, 50, 50) })
    expect(up()).toBe(true)
    clock += 100

    act(() => {
      fireEvent.pointerDown(del, P('mouse', 1, {
        clientX: 50,
        clientY: 50,
        button,
        buttons: button === 2 ? 2 : 4,
      }))
    })

    expect([up(), log]).toEqual([false, ['raise', 'cancel']])
  })
}

it('a consumed F10 menu is not rearmed by F10 release for a finger menu', () => {
  const log: string[] = []
  const seat = cardUp(log)

  act(() => {
    fireEvent.pointerDown(seat, P('touch', 7, { buttons: 1 }))
    fireEvent.touchStart(seat)
  })
  act(() => {
    fireEvent.keyDown(seat, { key: 'Shift', shiftKey: true })
    fireEvent.keyDown(seat, { key: 'F10', shiftKey: true })
    fireEvent.contextMenu(seat, { button: -1, detail: 0 })
  })
  expect(log).toEqual(['cancel', 'seat-menu'])

  act(() => {
    fireEvent.keyUp(seat, { key: 'F10', shiftKey: true })
    fireEvent.contextMenu(seat, { button: 0, detail: 0 })
  })

  expect(log).toEqual(['cancel', 'seat-menu'])
})
```

**What I found sound**

- **Question 1:** ordinary keys and their repeats no longer end the protection; keyboard clicks with `detail: 0` pass without releasing a held pointer.
- **Question 1:** another pointer’s up cannot start the timer, and another pointer’s cancellation cannot directly end protection. The click gap above remains.
- **Question 1:** a new primary down ends an existing protection; a secondary finger’s down is suppressed while that protection exists.
- **Question 2:** the patch leaves positioning, focus restoration, Escape handling and the WebKit card tap handler unchanged. I found no separate regression caused solely by moving arming into `useLayoutEffect`.
- **Question 2:** the existing cases cover legitimate raising double-clicks, keyboard opening, presses on the card and interaction between two cards.
- **Question 3:** a later unrelated click does not replace a card’s captured raising-press reference; keydown and keyboard clicks clear `live`.

**Remaining limits of the shape**

`live` is still a timing inference, not proof of causation. A zero-delay timer schedules a later task; it does not delimit exactly the event that caused a card. An unrelated callback can commit a card before that timer clears `live`. Conversely, a deferred React commit can miss its genuine raising press.

Therefore, “a delayed card only loses the allowance” is not guaranteed: a delayed card could commit while a *different* press is live and borrow that press instead. I did not reproduce that through a current app caller, so I am not counting it as an additional finding.

The 400 ms tail likewise needs browser evidence. The cited measurements describe ordinary event ordering, not a maximum delay under every native-menu or stalled-page condition. I did not establish a delayed-tail failure.

**The four declared boundaries**

1. Keep the deliberate new-device-down escape for now. It provides recovery after a lost release. It does not cover finding 1’s earlier-held device.
2. Accept losing double-click protection after an asynchronous opening. Correct the stronger claim that timing alone guarantees the card cannot borrow another press.
3. Restrict uncertain menu events cautiously, but resolve the consumed-key rearming case above.
4. Keeping the “first finger on the card” case separate is reasonable. Its promised walk must include either finger lifting first, with a hold exceeding 400 ms.

**Simpler alternative**

I found no smaller automatic inference that reliably preserves every promised case. An explicit opening-origin argument would be clearer: the caller supplies the press that actually raised the card; keyboard and asynchronous openings supply none. That removes `live` and its timer, but costs changes to every opening route, including the calendar’s store-driven route. It gives up the plan’s “no caller changes” advantage.

**Tidiness note — filed here, not fixed**

- **New responsibility in a busy file?** Yes: application-wide press tracking and suppression now sit beside card rendering and placement. A dedicated module would make their lifetime easier to review.
- **Feature-only branch in a shared flow?** No new caller-specific exception was added; the behavior remains shared by both card forms.
- **Existing helper?** `lastpress.ts` records an anchoring control, including keyboard actions. It does not establish pointer identity or causal origin, so substituting it would not solve these failures.

I read the brief, plan, patch, both complete card versions, all five specified test files and `lastpress.ts`. I read no earlier reviewer report and did not seek the removed handoff block. No files changed.

Walk: NOT DONE — this was a read-only plan review; physical touch, native menus and React timing in Chromium/WebKit remain unverified.  
Rulings: none this session.

**BUILD WITH THE CHANGES ABOVE**.