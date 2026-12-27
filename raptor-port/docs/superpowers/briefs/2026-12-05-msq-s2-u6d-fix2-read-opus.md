Opus 5.5 (claude-opus-5-5) — read an exported copy of commit 3d994e76d

# The second fixes' re-read: the question card's "a press off it is its Cancel" (fresh, blind Opus)

Subject: `READ-FIX2.patch` (4710d615a..3d994e76d): `src/ui/AskCard.tsx` and `src/ui/askcard-fixread.test.tsx`.
My tests: `raptor-port/src/ui/askcard-fix2-opus.test.tsx` in the copy (3 tests: 2 fail on 3d994e76d, 1 passes and is
recorded below as a sound negative). I ran the whole `src/ui/askcard` set: 5 files, 71 tests, **2 failed, 69 passed**.
With the two fixes proposed below tried in the copy (then reverted byte for byte), **71 of 71 passed**: the existing
fixread test for the keyboard's context-menu key still passes.

jsdom has no layout and makes no real touch, real double-click or real context menu. Where a finding depends on how a real
browser behaves, I say so.

---

## Finding O-A: `keyed` lets a real right-click's context menu through, so a right-click off the card can clear a seat

**Test:** `askcard-fix2-opus.test.tsx` › "O-A … Shift+right-click off the card on a seat (Windows order): the card goes,
the seat is NOT cleared". **FAIL** on 3d994e76d:

```
AssertionError: expected [ 'cancel', 'seat-cleared' ] to deeply equal [ 'cancel' ]
+   "seat-cleared",
 ❯ src/ui/askcard-fix2-opus.test.tsx:72:17
```

- **Steps:** a question card is up, for example in the input window over Edit Schedule. He right-clicks a seat on the
  schedule behind it while holding Shift, or taps any key while the right button is down.
- **What he sees:** the card closes, and the person in that seat is also taken off. On Edit Schedule a right-click on a
  seat clears it (`ui/Shell.tsx` onCtx). In an input's note a right-click on a puck removes that person
  (`InputsCal.tsx:1122`, `togglePuckPerson`). Both change saved data.
- **What he should see:** the card closes, and nothing else happens. A press off the card presses nothing.
- **Cause:** a key pressed while the press is held sets `keyed = true` (`next`, line 66). The first `contextmenu` that
  follows then passes untouched (line 47). On Windows, a right-click's own context menu comes after the button is let
  go, so it is the event that inherits `keyed`. Windows also repeats the keydown of a held Shift or Ctrl, which is enough
  to set it. The patch's comment says such a context menu is "never this press's rest", but it is. This rests on real
  browser behaviour (Windows sends the context menu after the let-go, and repeats a held modifier's keydown); the test
  replays that order.
- **Fix, step by step:**
  1. In `eat`, pass a context menu only when the keyboard made it, not the mouse's right button:
     `if (e.type === 'contextmenu' && keyed && (e as MouseEvent).button !== 2) { … }`. A right-click's context menu
     carries `button` 2. One made by the Menu key or Shift+F10 carries 0, which is what the existing fixread test
     sends.
  2. As a second guard, also set `keyed = false` when the primary pointerup arrives (in `eat`'s pointerup branch). Once
     the press is let go, any keydown ends the swallow through `next`, so `keyed` is never needed after that point.
  3. Keep O-A as the test that failed before the fix. Add a Mac-order version too: the context menu comes at the down
     and a key comes after it, and the result must still be eaten.
  Step 1, tried in the copy: O-A passes and the other 69 tests still pass.

## Finding O-C: `lost` ends a held finger's press when a different pointer moves

**Test:** `askcard-fix2-opus.test.tsx` › "O-C … finger held off the card, mouse moved, a key, the finger lifts: the
control under it is not pressed". **FAIL** on 3d994e76d:

```
AssertionError: expected [ 'cancel', 'seat-click' ] to deeply equal [ 'cancel' ]
+   "seat-click",
 ❯ src/ui/askcard-fix2-opus.test.tsx:112:17
```

- **Steps:** a touch-screen laptop or tablet with a touchpad, mouse or hovering pen. A card is up. He holds a finger on a
  control off the card, and the card closes as it should. While the finger is still down, the mouse or touchpad moves,
  or a pen hovers. He presses a key, then lifts the finger.
- **What he sees:** the control under his finger is pressed.
- **What he should see:** nothing pressed (the code read's Astra 1 rule: a key while the press is held does not let its
  click through).
- **Cause:** `lost` (lines 72–75) treats any primary `pointermove` with no button down as the press's let-go. But
  `isPrimary` is decided per kind of pointer: a mouse is always primary, and so is a pen. A buttonless mouse move or pen
  hover therefore sets `held = false` while the finger is still down. The next keydown then calls `off()` through
  `next`, and the finger's lift, mouse events and click all reach the control. This rests on real hardware (a mouse or
  pen alongside a touch screen); a phone alone cannot do it. The chance is low, but it is the exact hole the brief's
  question 3 asks about.
- **Fix, step by step:**
  1. Give `swallowRest` the press's `pointerType`. Both calls in `useOffCard`, the twin and the press off, pass
     `e.pointerType`.
  2. In `lost`, ignore a `pointermove` whose `pointerType` is not the held press's own:
     `… || (kind !== '' && (e as PointerEvent).pointerType !== kind)`. A mouse press is then ended only by the mouse
     coming back with no button down, which is the case O1 was written for. A finger's hold is ended only by its up,
     its cancel or the window's blur.
  3. Keep O-C as the test that failed before the fix.
  Tried in the copy: O-C passes and all 71 tests pass.

---

## Looked at and found sound (explicit negatives)

**Question 1: does each fix close its fault in every shape?**
- Raised by a click: `ended` runs at window capture before React's onClick and stamps the press's end and order, so the
  card's effect sees that press as its raiser (React 18 runs a discrete update's effects at once). Sound.
- Raised at the down: the raiser is read at mount with `end === null`, and the same object gets its end at the let-go.
  Sound. A key during that held press cannot remove the twin, because the raiser was fixed at mount. My test O-B
  (Shift's repeated keydown during the raising press, then the double-click's second half) **passes**, so this is not a
  finding.
- Raised at the let-go (the calendar's date, `calpick.ts` onUp, a bubble listener on the window): the window's capture
  `ended` has already run, and calpick's own `swallowClick` cannot hide the click from `ended`, which was registered
  earlier. Sound.
- Finger tap: the end is stamped at the pointer up and again at the compatibility click. Sound.
- Raised by Enter, Space or the Delete key: the window-capture keydown sets `lastKeyN` after the press's order, and the
  keyboard's click (`detail` 0) does too, so there is no raiser. Sound (fault 1 closed).
- A later click on the card's own words: a new pointerdown makes a new `lastPress` object, and the raiser keeps the old
  one, whose end is seconds old. Sound (fault 2 closed).
- Two cards: A raised by a click and B by a key, or the other way round, and a press on either card's own button. The
  check for "another question card" now comes before the twin, so the press reaches its button and the other card goes
  as its Cancel. Two cards both raised by clicks cannot happen: a click off A is eaten, so it cannot raise B. Sound
  (fault 3 closed).
- A let-go that never comes: blur, or the mouse back over the page with no button down, ends the hold. The Menu key and
  Shift+F10 pass through `keyed` (the existing fixread test). Sound apart from O-A and O-C.
- Raised by a timer or a save with no press of its own: I found no card in the app raised that way. Every `AskCard` and
  `useOffCard` caller raises from a press or a key. If one is added, a click on another control within 400 ms before it
  would still be taken for its raiser, which is fault 1's shape again. That is a note, not a finding today.

**Question 2: does a fix break a case that worked?**
- The double-click that raised the card (mouse and finger; raised at down, up or click; 1, 23 and 25 px; 399 and
  401 ms), R1's quick second press, a key after a press let go outside the window, a key while the press is held, a
  second finger, a press on the card itself, and Enter or Space on the card's buttons while the twin is held: all
  covered by the existing tests and all green (69 of 69, apart from my two).
- A real right-click off the card with no key pressed is eaten in both the Windows and Mac orders. That is right: it
  would otherwise clear a seat or remove a puck.
- A pen: while it touches, `buttons` is 1 and its hover ends after the up, so it is sound for a pen press on its own.
  A pen hover during a touch press is O-C.

**Question 3: can the new state outlive its moment or be fooled?**
- `lastPress` can stay with `end === null` for good, if its up was lost. A card raised later by a key gets no raiser,
  and one raised by a press gets a newer object. A raiser whose end is null never counts as a twin. Sound.
- `lastKeyN` only filters keys that come between the last let-go and the card's mount. That gap is empty for a raise by
  click, by down or by up. Sound.
- Buttonless moves from the same mouse during a held press: browsers report the held button in `buttons`, and Chrome's
  internal "fake mouse move" sends no pointermove, so there is no early end from the mouse itself. Pointers of another
  kind: O-C.
- `keyed`: see O-A.

**Seen, not a fault:** the input window's ✕ card turns its off-handling back on when the swap card ("Unsaved changes")
closes (`escAsk && !swap`). Its raiser is then the press that closed the swap card, so a quick second press beside it
is taken for a twin and the ✕ card stays. Both outcomes mean "Keep editing", so no harm. The old code did the same.

## What I could not check

- Real browsers: which `button` a keyboard-made `contextmenu` carries in each engine (proposed fix O-A step 1 assumes it
  is not 2), whether Windows repeats a held modifier's keydown in every engine, and whether a click comes after an
  Alt+Tab away and back during a held press (the `blur` route).
- Programmatic `.click()` calls that raise a card (SchedBoard, textedit). A click with `detail` 0 counts as a key, so
  such a card has no twin. The old code did the same, so this is not new; I did not trace whether any card is raised
  that way.
- No walk, no pictures (not part of this read).

## Tidiness (changed lines only; filed, not fixed)

1. A new responsibility in a busy file? Yes. A page-wide input tracker (`lastPress`, `order`, `lastKeyN` and three window
   listeners at load time) now sits in the card's component file.
2. A feature-only branch in a shared flow? Yes, mildly: `eat` now special-cases `contextmenu` with `keyed`, and `lost`
   is a third way to end a press. The swallow has grown to five pieces of state (`timer`, `held`, `keyed`, plus the
   listener pair).
3. A helper that already exists? Yes. `ui/lastpress.ts` already keeps "the press that landed last" from one page-wide
   capture listener. The press record (where, when let go, its order) and the key order could live there beside it,
   so there are not two trackers of the last press.
