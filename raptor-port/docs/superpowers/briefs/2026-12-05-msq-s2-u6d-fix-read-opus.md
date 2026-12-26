Opus 5.5 (claude-opus-5-5) — read an exported copy of commit 4710d615a

# The fixes' re-read — F1 (twin), A1 (`held`), A2 (second finger) in `src/ui/AskCard.tsx`

Read: `READ-FIX.patch` whole; `src/ui/AskCard.tsx` whole; `src/ui/InputWindow.tsx` (its `useOffCard` use); `src/ui/DateBox.tsx`
(the tap patch, SETTLE_MS 400 / SETTLE_PX 24); the three existing `askcard-*` test files; every other window/document
listener that stops propagation (`select.ts`, `caldrag.ts`, `InputsCal.tsx`, `mission-role-offer.ts`) and every
`dblclick` / `contextmenu` user in `src`.

My test file (in the copy only, not committed): `raptor-port/src/ui/askcard-fixread-opus.test.tsx` — 50 cases. Run:
`npx vitest run src/ui/askcard` → 4 files, 65 tests, **1 failed, 64 passed**. To confirm the failing case is caused by
the fixes, I reverse-applied the AskCard part of `READ-FIX.patch` to a throw-away copy of the file and ran the same tests
against it: that case PASSED there (and the 29 F1/A1 cases failed there, as they should) — the throw-away copy is deleted.

## Findings: 1

### O1 (low) — a press off the card that never gets its let-go now leaves the keyboard's context-menu key eaten until the next press (A1's `held` never clears)

- **Presses:** a question card up (e.g. "Delete Hex?") → press the mouse down off the card → the let-go never reaches the
  page (released outside the window, or the window loses the mouse mid-press — the case the scenario design's Astra 6
  names) → put the keyboard on a control that answers a right-click and press the Menu key or Shift+F10 (e.g. a person
  on an Inputs calendar puck, `InputsCal.tsx` `onContextMenu`, which toggles that person).
- **He sees:** the key does nothing — no menu, no toggle — and goes on doing nothing until he next presses the mouse or
  a finger somewhere. **He should see:** the key work at once, as before the fix (the brief's question 2, second bullet).
- **Cause:** `swallowRest` sets `held = true` and only a primary `pointerup` clears it. With no up, `held` stays true, so
  `next` returns early on every keydown (`if (e.type === 'keydown' && held) return`) and the swallow never ends by key.
  `contextmenu` is in `REST`, and `eat` stops and `preventDefault`s it with no keyboard check (only `click` has the
  `detail === 0` pass). Before the fix, that keydown called `off()` first, so the key's context menu went through.
  Enter and Space are not hurt (their click has `detail` 0 and passes) — only the key-made context menu is.
- **Failing test** (`askcard-fixread-opus.test.tsx`, "the context-menu key on another control next still opens its
  menu"):
  ```
  FAIL  src/ui/askcard-fixread-opus.test.tsx > Q2 — a press off the card let go outside the window (no up, no click ever comes) > the context-menu key on another control next still opens its menu
  AssertionError: expected [] to deeply equal [ 'other-menu' ]
  - Expected
  + Received
  - [
  -   "other-menu",
  - ]
  + []
   ❯ src/ui/askcard-fixread-opus.test.tsx:143:17
  ```
  Same test on the pre-fix AskCard: PASS.
- **Real-browser caveat:** jsdom cannot show when a real browser drops the let-go. On Windows, Chrome normally keeps the
  mouse captured and does deliver the up outside the window; the drop happens when something takes the mouse mid-press
  (a system key, a notification, switching windows), and possibly on a press on a native scrollbar (some Chrome builds
  have sent no up there — not verified). Whether a keyboard context menu in a real browser arrives as `contextmenu` on the
  focused element with no pointer before it is also a browser fact, not checked here. Hence "low".
- **Fix, step by step:**
  1. In `swallowRest`, also end "held" when the press is plainly over without its up: add
     `window.addEventListener('blur', lost, true)` and a `pointermove` listener that, for the primary pointer with
     `buttons === 0`, sets `held = false` (`const lost = () => { held = false }`); remove both in `off()`.
  2. In `eat`, let a key-made `contextmenu` pass the way a key-made click does: track the last event type seen by `next`
     (a keydown since the press's down) and, for `e.type === 'contextmenu'` arriving after a keydown and with no
     pointerdown since, return without stopping it (and `off()` if `!held`). Step 1 alone already closes the
     "focus lost" shape; step 2 closes the scrollbar shape too.
  3. Keep A1's own tests (`askcard-press-overlap.test.tsx`) and this one green.

## What I checked and found sound (one line each)

**Q1 — each fix closes its fault in every shape asked**
- F1, mouse and finger, card raised at the press's click, at its down and at its let-go: second half at 1 px and 23 px →
  card stays; 25 px → card goes as its Cancel; 399 ms stays; 401 ms goes; Delete pressed once only in every case (30 cases, all pass; all fail on the pre-fix file where the card should stay).
- F1 on the calendar ("Delete <name> now?" at the date's let-go, second half on the tap patch): the builder's test passes; the patch is left to drop on its own timer, harmless.
- A1: Shift, a letter, Enter, Space, Escape pressed while the press is held — mouse and finger — the release presses nothing (10 cases pass; all fail pre-fix).
- A1: a key held down with auto-repeat through the let-go — the release presses nothing, and the next press is ordinary. (In a real browser pointerup, mouseup and click of one mouse release come in one task, so a repeat key cannot fall between the up and the click; for a finger the refused touchend means no click at all.)
- A2: a second finger on a button, lifted before or after the first — nothing pressed, and the next tap is ordinary (2 cases pass). A handle: the builder's drag test passes. A bar or another man's cell: the down is stopped on the window in the capture phase, ahead of the floating window's bar and `select.ts`'s document listeners, so neither can start.

**Q2 — no case that worked is broken (other than O1)**
- R1: card up long before; a double-click on another control — first half answers Cancel, second half presses it once (passes).
- A key after a press let go outside the window: Enter on another control still presses it (passes); only the context-menu key fails (O1).
- A second finger during the press off is still that press's: the first finger's lift and click are swallowed (existing and new tests pass).
- A press ON the card within 400 ms of the raising click: answers the card's Delete — the twin check runs only after the "on the card" return (passes).
- Enter on the card's Cancel and Space on its Delete while the twin press is still held: each answers (passes) — a key-made click passes the swallow.

**Q3 — new state outliving its moment**
- `lastClick` 5 s old on the same spot: the first press off a later, keyboard-raised card is not a twin — the card goes (passes). Only a click in the last 400 ms counts, so a stale click cannot match.
- `held` is reset on: the first finger's / mouse's up (yes), pointercancel (ends the whole swallow), a card unmounted mid-press (the swallow is not tied to the card — unaffected), a new swallow started (`restOff()` ends the old one; the new one has its own `held`). Not reset on: a press whose up never comes — O1.
- `twinChecked` is consumed by the first off-card primary press only, so a third click (triple-click) answers Cancel, as it should.

## What I could not check (real-browser behaviour)

- **His Windows double-click time is 500 ms by default and is measured down-to-down;** the fix measures 400 ms from the first half's *click* (its up) to the second half's down. A slow but real double-click (e.g. down 0, up 60, second down 480 ms — still `detail` 2 to the browser) has 420 ms click-to-down and would answer Cancel. Most double-clicks are well inside 400 ms; the walk could time his own. 400 matches DateBox, so the two stay in step.
- **24 px on a phone:** Android's double-tap slop is far wider than 24 px, and WebKit may move a tap's click point to the nearest tappable thing (the card's own comment on P-F2), so a real double tap's two halves may land more than 24 px apart by the coordinates compared. Not measurable in jsdom — a walk on his iPhone could log the two points.
- Whether a real browser gives the second half of a double tap a `pointerdown` at all where double-tap zoom is active (iOS): if it zooms, no click comes and no card is raised — outside the fixes.
- Order of a second finger's pointer and touch events in WebKit, and whether any multi-finger touch can still produce a click: assumed per spec, not driven.

## Notes, not findings

- **The `armedAt` half of the twin test does nothing.** `lc.t >= armedAt - 400` is implied by `now - lc.t < 400` (now ≥ armedAt), so the "click that raised this card" is in fact "any pointer click in the last 400 ms". The only clicks that can arrive while a card is up without first passing its off-card check are clicks ON the card; so a tap on the card's words, then within 400 ms a tap 1–23 px off its edge, is taken as the twin and leaves the card up. I judge that consistent with "one double-click is one press" (two taps that close and that quick are a double tap), so not a finding — but the comment claims more than the code checks.
- `dblclick` in `REST` never eats anything: the swallow always ends at the click, before the browser sends `dblclick`. In the twin case the `dblclick` reaches the control that raised the card; no such control in `src` listens to `dblclick` (only the side-column grip in `board.ts`), so harmless today.
- A mouse press off the card held while a finger taps elsewhere (touch-screen laptop): the finger's primary down ends the swallow and the mouse's later click presses what it is over — present before the fixes, not changed by them.

## Tidiness note (changed lines only; filed, not fixed)

1. New responsibility in a busy file? A little: AskCard.tsx now keeps a module-wide click recorder (`lastClick`) beside the card; it is the card's own concern and small, but it is the second "same tap twice" guard in the app after DateBox's `useTapPatch` — with the same 400 ms / 24 px held as separate constants in each file.
2. Feature-only branch in a shared flow? No — `useOffCard` is the shared flow and the twin check applies to every card alike.
3. A helper that already exists? Partly: DateBox's `SETTLE_MS` / `SETTLE_PX` are the same numbers; exporting them (or one shared "double-click time and distance") would keep the two from drifting. The redundant `armedAt` test could go, or be made real (count any pointerdown the card sees, on it or off it, as using up the twin check).
