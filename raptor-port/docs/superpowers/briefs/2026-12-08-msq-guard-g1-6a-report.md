# G1-6a — "Discard what you typed?" on the Leave War: every window's head ✕, a tap outside, Escape, the OIL tracker's award editor and credit bar: the builder's report (chat 325, 9 Dec 26)

The brief: `2026-12-08-msq-guard-g1-6-brief.md` (Revision 3 over Revision 2 over the body), G1-6a only; from the second
Fable check (`2026-12-08-msq-guard-g1-6b-brief-fable-check.md`): part 1 (1a–1d), F1's Leave War side, F3, F4, F5, F6,
F8, F9, F10, the caller's five named traps, part 4's G1-6a row, part 5's tests (Missing 1–9) and browser cases 1–6, part
6 items 1–4; from the first Fable check, F1, F3, F4 and F6 as they hold. Two reader findings sent by the coordinator
mid-build are built too (below). Built by a fresh Opus 5.5, on `claude/msq-s1-guard-g16a-325`, in three commits.

## Status

**READY FOR INDEPENDENT REVIEW**, with one stop. Every G1-6a case is built, each new test seen failing on the old code
first, and green; the six browser cases pass at his iPhone's 402 × 874 with touch and a desktop's 1536 × 864, and all
eleven failed on the old code. Two existing tests were re-pointed, each with its ruling named.

**The stop (reader finding "counts added up", its second half):** a DOOR's card (Undo, a pick, a switch, the bell,
Logout) still names the whole OIL tracker once, "OIL tracker" — never "OIL credits · Cinch" for the bar, and never the
two forms of one window apart. The door's names come from `ui/discard-names.ts` (the `oil-sheet` namer, `lwName`, which
puts every name through `oneName`, and `sheetHead`) and from `state/guard.ts` (`warSheetCounts`, one entry per window);
the grant covered one line there and one in `ui/DiscardCard.tsx`, both used for the tracker's own card. Not built —
for the coordinator (Open items 1).

## What it does now, in plain words

- **Every Leave War window's ✕** (22 of them, in 17 windows — the bid window, Selected days, New leave war, the OIL
  tracker, Manning, the counters, Grades, the event windows and the rest): with two or more boxes typed or changed, the
  ✕ asks "Discard what you typed?", the card hanging under the ✕. Keep editing gives the box back with the caret in it;
  Discard closes the window exactly as the ✕ did before. One box closes quietly, as before. Cancel and Save never ask.
- **A tap outside a window that closes on one** (the dark surround on a desktop, the whole page on a phone): asks the
  same, the card hanging from what was tapped — a button, a day on the grid, an award — or, on bare page, from the
  window's ✕. Discard closes the window and does nothing more: the squadron menu is not opened, the day not opened.
- **Escape** asks the same, the card from the ✕; Escape on the card is Keep editing. With any card on the page (a door's
  card too), the window's own Escape, its Tab hold and the move mode's Escape stand aside.
- **The two windows that leave the grid live** (Selected days and the Required panel): a click on another day with two
  boxes typed asks, the card from that day; Discard closes the panel and then opens that day, as the click does today.
- **The box left first:** at the ✕ and a tap outside, the box holding the keys is left before anything is counted, so
  what it saves when left (Grades' names, "OIL lasts", a held bid's words) is saved — on his iPhone a tap moves no focus.
  Never at Escape, which abandons, as before.
- **The OIL tracker's award editor** (pictures 12a, 12b): a click outside it with two boxes changed asks, named "OIL
  tracker" — the card from the award clicked, or, on bare page, at the editor's top right corner, 8px in and 48px down.
  Discard drops the change and the click then does what it does today (that award opens).
- **The credit bar** (pictures 11a, 11b): a man picked and a box typed asks, named in his words, "OIL credits · Drifter"
  (several men: "OIL credits · Drifter, Ridge +2") — from the award clicked, or over the bar's right end, 9px above it.
  Picked alone, it folds quietly. One click that would close both the editor and the bar asks once, naming both.
- **The bar now folds when the press is let go**, not when it lands — so sliding the list never asks or folds.
- **Counted one by one** (reader finding): the tracker's editor and bar, and the event window's event and its presets'
  add row, are each counted on their own — one box in each closes quietly; a form of two still asks.
- **The OIL record is untouched** by the card, by Keep editing and by Discard, everywhere: byte for byte in the unit
  tests, and the war's whole stored record in the browser.

## Changes

**Part (1)** — commit `1d3ecee6d`:
- `src/leavewar/ui/Sheet.tsx` — `SheetX`, the window's own guarded ✕ every head uses; the scrim, the page-wide touch
  shield and Escape ask through one way out; the shield, Escape and the Tab hold stand aside while any card stands
  (F10); the read-only strip leaves the card live (F8); a grid-day click held for the two windows that do not block (F3).
- `src/leavewar/ui/sheetask.ts` (new) — the pieces the frame and the tracker share: whether a count asks, the one ask
  naming the window by its head, the box left first, what a tap hangs the card from (F4), the stand-in for a ✕ a form
  has not (F1).
- `src/leavewar/ui/select.ts` — move mode's Escape stands aside while a card stands (reader finding, below).
- The 17 window files whose 22 head ✕ are now `SheetX`.
- Tests: `src/ui/msq-guard-discard-lw.test.tsx` (30), `src/ui/msq-guard-discard-lw-grid.test.tsx` (13).

**Part (2)** — commit `e69bbbe73`:
- `src/leavewar/ui/OilTracker.tsx` — one listener for a click outside the editor and the bar (F5); one question naming
  whichever would close; the card from what was clicked, else from the stand-in (F1); Discard re-presses the click; the
  bar folds on the let-go; the tracker's own ✕, scrim and shield left to the window.
- `src/leavewar/ui/sheetcount.ts` — `formsOneByOne`; `src/leavewar/ui/EventSheet.tsx` counts with it.
- `src/ui/discard-names.ts` — `asGiven` (the granted line): a name the card prints as given, so "·" survives (F6).
- `src/ui/DiscardCard.tsx` — prints it so (the granted line).
- `src/leavewar/ui/sheetask.ts` — the code check's `flushSync` finding kept with its reason.
- Tests: `src/ui/msq-guard-discard-oil.test.tsx` (22); re-pointed `oiltracker.test.tsx`, `g1-sheet-count-b.test.tsx`.
- The three G1-6a test files now set up three squadrons (`withThird`, his D2630 — the guard's roll-call R9 failed on
  part (1)'s two without it), the Leave War store the world's own.

**Part (3)** — with this report:
- `e2e/msq-guard-discard-leavewar.spec.ts` (new) — the browser cases 1–6, eleven tests; the phone cases in the
  `lw-phone` project set to 402 × 874 with touch, the desktop cases in `lw-desktop` at 1536 × 864.
- `src/leavewar/ui/sheetask.ts` — the stand-in is now the card's own width (the browser found the editor's card
  247px too far right: under a control in the left half of its window the card lines up by its left edge).
- `src/leavewar/ui/Sheet.tsx`, `sheetask.ts` and the two part-(1) test files — comments reworded so a choice of the
  builder's no longer reads as a reading of his words (the document check's readings rule).
- `docs/file-map.md` — a line for each part.

## Checks, with real counts

All run from `raptor-port`, the output in `D:/raptor-work/325/g16a-out/`. Every build and browser run under the checks
lock, taken and released.

| Check | Result |
|---|---|
| Part (1) tests: `msq-guard-discard-lw` 30, `msq-guard-discard-lw-grid` 13 | PASS — 43 of 43 |
| Part (2) tests: `msq-guard-discard-oil` | PASS — 22 of 22 |
| After part (3)'s stand-in change, the three files | PASS — 65 of 65 |
| The Leave War's unit tests by path filter, `src/leavewar` (354 files) — part (1) | 4 timed out while another run went beside it (bid bubble, double-tap windows, person window, whole leave); those four files alone: PASS — 158 of 158 |
| The same — part (2), with the two re-pointed tests | PASS — 5,600 passed, 4 expected to fail, 20 skipped (as at the base) |
| The guard files, `src/ui/msq-guard-` (35 files) — part (2) | 1,515 passed, 1 failed: the roll-call R9 (three G1-6a files without `withThird`); fixed — R9 and the three files: PASS — 129 of 129 |
| The guard files again, after part (3) (35 files) | 1,513 passed, 10 to-do, 3 failed in `msq-guard-input-sqn` (two timed out at 20 s, one after them) while the document check ran beside it; that file alone: PASS — 70 of 70 (1 to-do). It touches nothing G1-6a changed — the same file G1-6b's report saw time out. |
| `npm run build` (part 1, part 2; part 3's built by each browser run) | PASS |
| `npm run lint:changed`, parts (1) and (2) | PASS — "no new finding" (part 2 after keeping the `flushSync` finding with its reason) |
| `e2e/msq-guard-discard-leavewar.spec.ts`, `lw-phone` + `lw-desktop` | PASS — 11 of 11 (11 skipped: each case in the other project) |
| Every `*leavewar.spec.ts` browser file, `lw-phone` + `lw-desktop` (part 5 item 9: `leavewar`, `doubletap-leavewar`, `doubletap-more-leavewar`, `inputrange-leavewar`, `wholeleave-leavewar`, `step4-leavewar` and the rest) | PASS — 569 passed (before this file was added) |
| G1-6b's `e2e/msq-guard-discard.spec.ts --project=raptor` | PASS — 29 of 29 |
| `npm run readings` | PASS — 23 open, none of G1-6a's files |
| `npm run docsize`, part (3) | PASS — "docsize OK — every record accounted for" (its first run asked for this file's name to end "leavewar", so the Leave War's rulings load with it, and for five comments to stop calling a choice of the builder's a reading — both done). The handoff file and the backlog over their tripwires, as at the base, deferred by D29 — not this build's. |
| `npm run lint:changed`, part (3) | PASS — "Code check: no new finding" |
| The full unit suite | NOT RUN, as the brief says |

## Failing-first evidence per test

- **Part (1), 43 tests.** The final files run on the sources from before the build (every changed source set back to
  the base, the new ones moved away, then restored byte for byte — the status the same after): 31 failed, 12 passed.
  The 12 that pass, named as such:
  - eleven pins: one box at the ✕, Escape and a tap outside; Cancel with two boxes; Save with two boxes; the read-only
    strip's Close (his D3442 reading 17); Grades' name box and "OIL lasts" at Escape save nothing; at a panel that does
    not block, one box, a drag's own trailing click, and a press that is not a day;
  - "a second ask while the card stands: one card, never two" — the helper's own guarantee, held here for the Leave
    War's ask; it passes on the old code (nothing asked there at all).
  Every other failure was "no card came up" or "closed without asking". The roll-call ("no head ✕ is a bare button")
  failed on the old code, 22 bare ✕.
- **Part (2), 22 tests.** On part (1)'s code: 18 failed, 4 passed — three pins (one box at another award; the editor's
  Cancel; picked alone folds quietly) and "Escape: the card from the ✕", which part (1) built. On the sources from
  before the build: 19 failed, those three pins passed.
- **Both runs repeated after `withThird`** (same counts: 31 / 12 and 18 / 4).
- **The six browser cases, eleven tests.** The sources from before the build put back, the bundle built from them, the
  run: 11 of 11 failed, each waiting for a card that never came. Restored byte for byte, rebuilt: 11 of 11 pass.
- **Re-pointed tests**, each failing on the new code before re-pointing:
  - `oiltracker.test.tsx`, "a tap outside the bar clears it": a press alone now folds nothing, the click folds it (F5;
    D2175's rule, now the bar's).
  - `g1-sheet-count-b.test.tsx`, the presets opened from an event: counts 1, 2, 3 where they were 2, 3, 4 — the event
    and the add row counted one by one (D3413 144 A).

## Each Fable fix with the test that holds it

- **Part 1 (1a–1d)** — 22 head ✕ through `SheetX`: the roll-call in `msq-guard-discard-lw` (no bare ✕ left; "Back"
  alone by name). The check's "twenty-one" is a slip of its own sum (12 + 10); all 22 are built and counted.
- **F1** (no ✕: the top right corner, the bar's right end) — `msq-guard-discard-oil` (the stand-in, gone once answered)
  and the browser's 12b (8px in, 48px down, ±1) and 11b (9px above the bar, 8px in, ±1). The presets view, with no ✕,
  hangs Escape's card from its Back.
- **F3** (Discard at a panel that does not block opens the day) — `msq-guard-discard-lw-grid` (Selected days and the
  Required panel) and browser case 3.
- **F4** (the card from the control: the day's cell, never the box in it; an award; a picked name) — the grid file
  ("the td, not the box in it"), the oil file (from the award), browser cases 2, 3, 5.
- **F5** (one listener, one question; the bar folds on the let-go) — the oil file ("ONE card naming both, the editor
  first"; "a slide of the list folds nothing").
- **F6** (the exact string "OIL credits · …", the dot kept) — the oil file (exact name; several men "+2") and browser
  11a / 11b.
- **F8** (the card live under the read-only strip) — `msq-guard-discard-lw` (strip tests).
- **F9** (a refused name in the event presets) — `msq-guard-discard-lw`.
- **F10** (the shield, Escape and Tab stand aside) — `msq-guard-discard-lw` (Escape on the card is Keep editing; Tab
  inside the card) and the grid file (move mode's Escape).
- **The caller's five traps** — Discard does what the press does today (squadron menu not opened, browser case 1;
  the other day not opened, case 2); Cancel and Save never ask (pins); the ask at the way out, never inside the close
  (the door and the window's own close untouched); one box quietly (pins); blur first, never at Escape (pins).
- **Missing 1–9** — 1 Save with two boxes (pin); 2 a second ask while a card stands, one card never two; 3 the card
  dropped when its window goes by another road; 4 the ✕ pressed again is Keep editing; 5 the bid window's Discard
  goes through its own close (`closeKeeping`), so it writes what the ✕ wrote before — **not held by a test of its own**
  (Open items 7); 6 the OIL record byte for byte; 7 F8, F5, F6, F9; 8 the roll-call, over 22; 9 the existing tests
  that press a ✕, the scrim or Escape with two boxes, found by search before building (the two re-pointed above).

**Reader finding: Escape over a door's card.** With Selected days open, two boxes typed and a door's card standing
(Undo, a pick, a switch, the bell, Logout), Escape was the window's: it closed the panel under the card. Now Escape,
Tab and move mode's Escape stand aside for any card on the page: Escape there is Keep editing, the panel and its words
kept. Held by the grid file (Selected days, the Required panel, move mode) — failing first.

**Reader finding: counts added up (D3413 144 A).** The tracker added the editor, the person picked and the bar; the
event window added the event and the add row — so one box in each asked. Each form is now counted on its own: one box
each closes quietly; a form of two asks. Held by the oil file's four "one by one" tests and the re-pointed presets
test — failing first. Its second half (the door's card naming the bar) is the stop above.

## Saved data — the OIL record

No saved shape changed. OIL is earned leave — time off banked, never pay. Every OIL test takes the war's whole state
(the ledger of awards and corrections, the OIL policy, every figure) before and after, and asserts it byte for byte the
same after the card, after Keep editing and after Discard — at the editor, the bar and the tracker's ✕ and Escape; and
"OIL lasts" changed and focused, Escape saves nothing. The four OIL browser cases (11a, 11b, 12a, 12b) compare the war's
whole stored record the same way. Keep editing saves nothing; Discard closes as the old close did.

## Open items

1. **The door's names for the OIL tracker (the stop).** At a door the tracker is named "OIL tracker" once. To name the
   bar "OIL credits · Cinch" there, and two forms apart, the door's namer needs to read the window's own forms: e.g.
   `sheetHead` reading a name the tracker sets on its panel (printed through `asGiven`), and `warSheetCounts` giving
   one entry per form. Both are outside the grant (`ui/discard-names.ts` beyond its line; `state/guard.ts`).
2. **The card's little pointer at a stand-in** sits at the card's middle, pointing into the form (12b) or the bar
   (11b) — the stand-in is the card's own width so the card's right edge is right whichever way it lines up. The ✕'s
   cards point at the ✕. If he wants the pointer at the corner, it is `ui/AskCard.tsx`'s (off limits).
3. **Picture 12b low on the screen:** with the editor near the foot of the screen, the card goes above the corner (the
   card's own rule, the same for a ✕). The browser case brings the editor to the middle first.
4. **Reads owed:** Astra and a fresh, blind Opus on the finished code (the standing code read); Fable, his standing
   call for the multi-squadron build's bug checks. Scenario design (Astra and a fresh Fable) was the coordinator's.
5. **Not run here:** the raptor project's other browser files and the Tracker smoke — G1-6a changes no file of theirs.
   GitHub's run covers them.
6. Part (1) was committed without `withThird` in its two test files (the guard's roll-call R9 caught it in part 2's
   run); fixed in part (2).
7. The second check's Missing 5 has no test of its own: the bid window's Discard with a held bid's words changed and
   two other boxes. The code path is the ✕'s own close, unchanged; a reader may want it held.

## Readings

- The builder's (each named here, none written as his rule in the code):
  1. Blur first at the ✕ and a tap outside, never at Escape.
  2. After Discard at a window that does not block, the day's own window opens (F3).
  3. The award editor replaced by another award's Edit… (from the day list) asks nothing (not pinned).
  4. A new drag over Selected days drops what was typed there, nothing asked — as today; filed beside
     [LW-SILENT-DROPS] (pinned only as "a drag's own trailing click asks nothing").
  5. Picking another person on the credit bar empties it, nothing asked — as today; the fourth line of
     [LW-SILENT-DROPS].
  6. The bar folds on the let-go (F5).
  7. A tap outside's card hangs from the control tapped (a grid day's cell, an award, a picked name, a button), else
     from the ✕; a control inside a scheduler window under a raised sheet hangs it from the sheet's ✕ (browser case 6:
     Keep editing is then the point at its middle, measured).
  8. Discard at the tracker's click-away presses the click again, so it does what it would have done (card 154 part
     1's words, read to cover a click as well as a tap).
  9. The ⚙ with the bar half typed now asks (a click outside the bar) — the helpers' "looks like a fault" item.
  10. The presets view has no ✕: Escape's card hangs from its Back.
  11. Two forms of one window counted one by one: the forms with two or more boxes added together; with none, the
      largest single form (so one box each never asks).
  12. The stand-in is the card's own width (Open items 2).
  13. The read-only strip's Close asks nothing (his D3442 reading 17 — ruled, pinned).
- Ruled, cited: his D3349, D3613 121 A, D3413 140 A, 142 A, 144 A, D3436 152 A, D3442 readings 7, 13, 16, 17, D2175,
  D2176, D2630; card 154 part 1.

```
Status: READY FOR INDEPENDENT REVIEW — one stop: the door's names for the OIL tracker (Open items 1)
Changes: 22 head ✕, the scrim, the shield and Escape ask (part 1); the award editor and the credit bar, counted one by one (part 2); eleven browser cases, this report (part 3)
Checks: see the table above — each named run PASS; the full unit suite NOT RUN (as briefed)
Open items: seven, above; reads owed — Astra, a fresh blind Opus, Fable
Readings: the builder's thirteen, above; ruled D3442 readings 7, 13, 16, 17 cited
```
