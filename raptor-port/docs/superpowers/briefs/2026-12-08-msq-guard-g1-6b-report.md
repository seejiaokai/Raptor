# G1-6b — "Discard what you typed?" at a floating window's ✕ and Escape, and at the Tracker's three windows: the builder's report (chat 323, 8 Dec 26)

The brief: `2026-12-08-msq-guard-g1-6-brief.md` (Revision 3 over Revision 2 over the body), G1-6b only; from the second
Fable check (`2026-12-08-msq-guard-g1-6b-brief-fable-check.md`): part 1, F1's Tracker side, F2, F7, part 4's G1-6b row,
part 5's tests and browser cases 7 and 8. Built by a fresh Opus 5.5, on `claude/msq-s1-guard-6ae5e1`, in three commits.

## Status

**READY FOR INDEPENDENT REVIEW.** Every G1-6b case is built, each new test seen failing on the old code first, and
green. One existing browser test (the date calendar's "Every Thursday") was re-pointed with its ruling named. Card 157 is
pinned, not built, as the brief says.

## What it does now, in plain words

- **Floating windows.** On the Inputs calendar's settings, the SANS calendar's settings, "Add a holiday", "Every Monday"
  (any weekday) and the Calendar window, a ✕ or Escape with two or more boxes changed asks "Discard what you typed?"
  before closing (his D3413 140 A). The card stands inside the window, 9px under the ✕, right edges together, as the
  Input window's own question does at its ✕ and Escape (his D1626). Keep editing puts the caret back and saves nothing;
  Discard closes the window as the ✕ did before.
- **The Calendar window's ✕** also closes the forms it carries: a holiday half typed, an "Every …" rule, a holiday sheet
  read in. It now asks for whichever of them has two boxes changed. With nothing typed it closes quietly, as before.
- **Cancel never asks** (140 A). Save saves and closes with no card. One box changed closes quietly.
- **The Input window keeps its own question** (his D1622); it is not touched.
- **The Tracker's "Edit details" and "Edit poke-ball"** have no ✕. A tap on their dark surround (his D3613 121 A) or
  Escape asks, with the card at the window's top right corner, 8px in and 48px down (his D3436 152 A; picture 10). If
  Discard closes "Edit poke-ball" while the syllabus editor is open under it, both close, as the surround did before.
- **The Tracker's flex settings** ask at their ✕, scrim and Escape, with the card from the ✕.
- **Every Tracker card is drawn on the page's body**, so the Tracker's own button style never restyles Discard and Keep
  editing; they wear the card's own look (Fable F1, F2).
- **While a Tracker card stands**, the Tracker's Delete and Ctrl+Z act on nothing behind it, and the flex settings'
  Escape leaves the key to the card (Fable F7).
- **"Add a holiday" opened over by "Every Monday"** still drops its typing with nothing asked. This is card 157,
  unanswered; it is pinned as today's behaviour, not built.

## Changes

Part (1), commit "part (1)": the floating windows.
- `src/ui/FloatWindow.tsx`: a new `asks` prop listing the forms a window's ✕ and Escape close. With two boxes changed
  in any of them, the ✕ and Escape ask through the one helper (`askDiscard`); otherwise they close as before.
- `src/ui/InputsSettings.tsx`, `SansSettings.tsx`, `HolidaysPanel.tsx`, `EveryWeekday.tsx`, `DaysWindow.tsx`: each
  passes `asks` (the Calendar window: the holiday, the weekday rule, the sheet read in).
- `src/test-support/msq-guard-testkit.ts`: the Calendar's ✕ over a sheet read in, re-pointed: the card required, then
  Discard (his D3413 140 A, D3613 Q-B2).
- New `src/ui/msq-guard-discard-float.test.tsx` (34 tests).

Part (2), commit "part (2)": the Tracker's three windows.
- `src/tracker/role.js`: the seam. The app installs its asker (`setTrackerDiscardAsk`); the Tracker calls
  `trackerDiscardAsk(window, at)` and gets a promise, or nothing when no form asks. The Tracker still never imports the
  app.
- `src/tracker/app/core.js` (granted): `closeAsking` and its counter. The two Escape branches ask in place of
  `closeInfo()` / `closeEdit()`. `handleUndoKey` and `handleDeleteKey` return at once while a card stands.
- `src/tracker/components/Modals.jsx`: the two surrounds ask.
- `src/tracker/components/FlexSettings.jsx`: its ✕, scrim and Escape ask. Its Escape first leaves the key to a card
  standing or to a key another listener already took.
- New `src/ui/trackerdiscard.ts`: the app's asker for the Tracker. It finds the Tracker's form at risk for that window,
  names it, makes the stand-in span on the body the card hangs from, and removes it when answered.
- `src/ui/App.tsx`: one import.
- New `src/ui/msq-guard-discard-tracker.test.tsx` (25 tests).
- Comment-only rewording in `FloatWindow.tsx` and the part (1) test file.

Part (3), this commit: the browser cases and this report.
- `e2e/msq-guard-discard.spec.ts`: six G1-6b cases (desktop and his iPhone, 402 × 874 with touch).
- `e2e/datecal.spec.ts`: the "Every Thursday" desktop test's second Escape re-pointed. From and Until are both changed
  by then, so the card is required, then Discard (his D3413 140 A).
- `docs/file-map.md`: one line per part.

## Checks, with real counts

All run from `raptor-port`, with the output saved in `D:/raptor-work/chats/guard-323-out/`.

| Check | Result |
|---|---|
| Part (1) tests, `src/ui/msq-guard-discard-float` | PASS — 34 of 34 |
| Part (1) neighbours: the window files' own tests, Leave War double-tap, guard count / open / note | 445 passed, 1 failed (the Calendar's ✕ over a sheet read in — the new behaviour); re-pointed: 3 of 3 PASS |
| Part (2) tests, `src/ui/msq-guard-discard-tracker` | PASS — 25 of 25 |
| Part (2) the Tracker's test files by path filter (17 files) | PASS — 414 of 414 |
| The guard files `src/ui/msq-guard-`, `src/state/perms-scan`, `src/test-support/no-app-import` (34 files) | 1453 passed, 10 to-do, 1 timed out: an Input-window Medical-tab sweep in `msq-guard-input-sqn`, at 20 s, while the lint ran beside it. That file alone: PASS — 70 of 70 (1 to-do). It touches nothing G1-6b changed. |
| `tsc -b`, parts (1) and (2) | PASS — 0 errors each |
| `npm run lint:changed`, parts (1) and (2) | PASS — "Code check: no new finding" |
| Under the checks lock (taken and released): `npm run build` | PASS |
| `e2e/msq-guard-discard.spec.ts --project=raptor` | PASS — 29 of 29 (6 new) |
| The same file plus `inputs-sans-calendar`, `inputs-calendar`, `oilwait`, `datecal`, `oil-uncancel-load` (`--project=raptor`, port 4336) | 176 passed, 1 failed: `datecal`'s "Every Thursday" second Escape (the new behaviour, which my read before building had missed); re-pointed, `datecal` alone: PASS — 28 of 28 |
| `npm run smoke:tracker` (port 4337) | PASS — 472 passed, 0 failed |
| `npm run lint:changed`, part (3) | PASS — "Code check: no new finding" |
| `npm run docsize` | PASS — "docsize OK — every record accounted for". The two size tripwires it notes (the handoff file and the backlog) are as they stood at G1-4, deferred by D29 — not this build's. |
| `npm run readings` | PASS — 23 open, none of G1-6b's files or windows |
| The full unit suite | NOT RUN, as the brief says |

## Failing-first evidence per test

- **Part (1), 34 tests.** The final test file, run on the files from before the build (backed up with their paths
  kept, then restored byte for byte): 24 failed, 10 passed. The 10 that pass are named as such:
  - eight pins: one box at ✕ and at Escape, Cancel and Save (Inputs settings and holiday), the Calendar with nothing
    typed, and the Input window's own question;
  - card 157's pin;
  - the census that every `<FloatWin` in the app is one of the ten listed, which guards against a new window being
    missed rather than asserting the change.

  The roll-call itself ("the five counted forms pass `asks`") failed on the old code. Every other failure was "no card
  came up".
- **Part (2), 25 tests.** The final test file on the old sources: 16 failed, 9 passed. The 9 that pass are pins:
  Cancel and Save at each window, one box, the syllabus editor alone, and a member's read-only flex window.
- **F7 by hand.** With core.js's two key guards cut, the Delete and Ctrl+Z tests failed (2 failed). With the flex
  Escape's two lines cut, the two flex-Escape tests failed (2 failed). Both files were restored byte for byte.
- **The six browser cases.** The sources from before the build were put back with their paths kept, the bundle was
  built, and the run went: 6 of 6 failed, each waiting for a card that never came. The sources were restored byte for
  byte, rebuilt, and the run went 29 of 29.
- **Re-pointed tests.** The Calendar's ✕ over a sheet read in (testkit) and `datecal`'s second Escape each failed on
  the new code, as expected, before re-pointing; each now names his D3413 140 A.

## Each Fable fix with the test that holds it

- **F1, the Tracker's side:** a stand-in span on the body, 44px wide, its right edge 8px in from the window's right and
  its lower edge 39px under its top, removed when answered. Held by: unit tests "the stand-in on the body … gone";
  browser "Edit details (picture 10) — the card at the top right corner, 8px in and 48px down, on the body"; "Edit
  poke-ball … the card at the top right corner"; the iPhone tap aimed at ☰.
- **F2:** every Tracker card drawn on the body; the flex settings' stand-in laid over its ✕. Held by: the browser
  "Edit details" case, which compares the background, border, corner radius, padding and font size of Discard and Keep
  editing with the same card raised from the Inputs settings' ✕; the flex browser case (on the body, right edges
  together, 9px under the ✕).
- **F7:**
  - The flex Escape leaves the key to the card: "Escape — … the window under it still open", and "F7, the other order"
    (another Escape-list entry open first).
  - Delete under a card: "Edit chart layout, every ball selected, the flex settings' card up — Delete … nothing
    deleted".
  - Ctrl+Z under a card: "a chart step made, then 'Edit poke-ball' … Ctrl+Z undoes nothing".
  - One difference from F7's wording: F7 says Delete with a line selected under the poke-ball card. The guard is one
    counter for any Tracker card, so Delete was held under the flex card, with every ball selected in Edit chart layout
    (where Delete acts), and Ctrl+Z under the poke-ball card.
- **Part 1 (the re-read):** the names and seams as built tonight. The seam's install is in a new app file, not
  `ui/guard.ts`; `formsAtRisk` is narrowed by `trackerFormWindow`.
- **Part 4's G1-6b row:** only its files were touched (plus the testkit, `e2e/datecal.spec.ts` and `docs/file-map.md`
  for the re-points and the map).
- **Part 5's tests:**
  1. Save pins: at each window.
  2. A door while the card stands: "a door by the keys" (the floating windows and "Edit details").
  3. Closed by another road: "the window closed by another road" (the floating windows; "Edit details" by a door's
     closing step).
  4. The ✕ pressed again by a pointer: the floating windows.
  5. The roll-call over every `<FloatWin`: done.
  6. Item 9: the unit files that press `win-days-x` ran in the neighbour runs; the browser files that press
     `win-days-x` / `win-inputsset-x` ran under the lock.
- **Browser cases 7 and 8:**
  - 7: the holiday's ✕ on a desktop and his iPhone (the window not pulled taller, the card whole), and Escape on the
    front window of two.
  - 8: "Edit details" Escape and surround (the iPhone tap aimed at ☰ lands on the surround, ☰ not opened), F1's
    measures, F2's look, the flex ✕ / Escape / scrim, and "Edit poke-ball"'s surround.

## Saved data

No saved shape changed. Keep editing saves nothing and Discard closes as the old close did; both are held by the "nothing
saved" assertions in both unit files.

## Open items

1. **A Tracker-only close with no repaint of the app's** would leave a standing card on screen until the next repaint.
   The card's `open()` is re-checked only on the app's own notify, not the Tracker's. It cannot happen today: a press
   off the card is eaten, and the keys are guarded. If a later change lets the Tracker close a window by itself while
   a card stands, it would show.
2. **Card 157** is pinned (today: nothing asked, the holiday's typing dropped), not built.
3. **Browser case 6** (the raised New-period sheet) is G1-6a's, not built here.
4. **Not run here:** the Leave War's browser files (`leavewar`, `doubletap-more-leavewar`, in the `lw-*` projects).
   Read, not run: they press only untyped or one-box ✕. GitHub's run covers them.
5. **My read before building missed one browser file:** `datecal`'s Escape with two boxes changed. The run under the
   lock found it, and it is re-pointed. The miss: I searched for presses of the ✕, not of Escape.
6. **Reads owed:** Astra and a fresh, blind Opus on the finished code (the standing code read). Also Fable, his
   standing call for the multi-squadron build's bug checks.
7. The holiday's short box is filled "FDY" in the tests, because "FOU" equals the box's hint and changes nothing.

## Readings

- The builder's:
  - The flex settings counted as a form (G1-1's reading, kept).
  - Escape's card hangs from the ✕ ("every similar question follows" in D1626, read to cover Escape).
  - The flex scrim and Escape hang their card from the ✕ too.
  - The seam answers "nothing" (close in the same turn) rather than a promise already settled, so one box still closes
    without a flicker.
  - A counter, not a yes/no flag, for "a card stands", so two asks cannot clear each other.
  - `closeAsking` lives in `core.js` beside the flag.
  - F7's Delete held under the flex card (above).
- Ruled, cited: his D3442 reading 16 (the window's name on the card, "ST-01 details"); his D3413 140 A, D3613 121 A,
  D3436 152 A, D1626, D1622.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: FloatWindow + five windows ask at ✕/Escape (part 1); the Tracker's three windows ask across a new seam, F1, F2, F7 (part 2); six browser cases, datecal re-pointed, this report (part 3)
Checks: see the table above — each named run PASS; the full unit suite NOT RUN (as briefed)
Open items: seven, above; reads owed — Astra, a fresh blind Opus, Fable
Readings: the builder's seven, above; ruled D3442 reading 16 cited
```
