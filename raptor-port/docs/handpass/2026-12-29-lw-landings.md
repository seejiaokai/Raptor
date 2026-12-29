# The Leave War's grid stays where it lands, and a late second tap decides nothing — the evidence sheet (chat 648, 29 Dec 26)

Backlog items [LW-GRID-LANDINGS] and [LW-DOUBLETAP-LEFTOVERS] 8. Branch `claude/lw-landings-648`, on top of `claude/lw-approvals-phone-639` (pull request 1100). The plan: `raptor-port/docs/superpowers/plans/2026-12-29-lw-landings-plan.md`. **NOT FINISHED: step 5 (part B) has not been walked, and the last mends have not been walked (section 11).**

## 1. The eight answers and the size of the check

| # | Does it touch… | Answer | Why |
|---|---|---|---|
| 1 | money, earned leave, counts | YES, part B | which press approves a bid or clears a day, OIL days among them; no figure is worked out anew |
| 2 | the published record | NO | nothing of the schedule or its publishing |
| 3 | saved data | YES, part B | nothing new is stored, but a press refused or let through decides what is saved |
| 4 | a shared drawer | YES | one grid for the phone and the desktop, and every road that jumps it |
| 5 | a new gesture or mode | NO | no new control |
| 6 | a new surface | NO | |
| 7 | roles | NO | no sign-in, permission or what one person sees of another |
| 8 | the warning list | NO | |

**FULL.** Part A (the grid; an Undo's day) is medium risk: walked first by two fresh Opus, then read. Part B (the late second tap) is high risk: its plan read by an Astra and a fresh Opus before it was built, its code by two Astras and an Opus.

## 2. The causes

- **The grid:** it kept its place as "where the scroll came out", never as the day he asked for, so any later redraw worked the day out again from the screen, too late. An Opus planned the redesign; a fresh Fable found the cause blind, kept the design and put six things in it right (D4340).
- **An Undo** asked for the first day written, not the leave's earliest.
- **The late second tap:** each guard asked when the page HEARD the press, never when he made it.

**The worst of it, on the live app today:** on a desktop, a drag over two days within a second or so of opening the war picks wrong days: over 14 and 15 December 4, 5 or 7 days, 6 of 6 (the host, `D:/raptor-work/648/walk/host-dragopen.mjs`); this build the right two, 6 of 6. The window names the days it holds, so he can see it before he presses.

## 3. What was built, and the failing tests first

- **One note of the landing, one place that lands** (`Matrix.tsx`, `reanchor.ts`): the day asked for stands through every redraw until his own move. Red first: `landing.test.tsx` 31 of 37, `undo-wire.test.ts` 1, browser 5 of the 9 that apply.
- **A press is as old as its DOWN** (`presses.ts` `ageOf`, `apprmotion.ts`, `secondtap.ts`): "Approve all", a line that moved, the note's Undo, Delete, and the way out after a refused save each keep their own time from the moment they are DRAWN. Red first: `latetap.test.tsx` 32 of 43, `latetap-comes.test.tsx` 9 of 14, browser 10 of 10.
- **What comes under the finger** after a request's dates, the last day of "Pick dates…" or "Decide it in Approvals ›" is not pressed by the same double tap (`gridguard.ts` `useCameUnderFinger`).
- **A sideways wheel at the year's end** that moves nothing ends nothing (the walk's find; red first).
- **Opening is no slower:** measured in pairs, old against new, the processor slowed 4 times (`D:/raptor-work/648/reports/landings2.md`).

## 4. The roll-call

**The grid's roads:** the sixteen of `2026-12-28-lw-grid-blank.md` §4 (J1 to J16): every one ends in `land()`, the one place that writes a landing. Must NOT hold a day: his own scroll, by finger, wheel, scroll bar or pinch.

**The late second tap:**

| The thing pressed twice | Guarded by | Has it | Walked |
|---|---|---|---|
| "Approve all" | 0.6 s from its drawing | YES | NO, step 5 |
| a decided line; the line that moves up under the finger | 0.6 s from the move | YES | NO |
| the note's Undo; a new note in its place | its own time | YES | NO |
| the list after Undo or Back | 0.6 s | YES | NO |
| "Pick dates…", its last day; closed from outside | the place under the finger | YES, the second since the reads | NO |
| a request's dates; a date under "Also since you last looked" | the place under the finger | YES | NO |
| "Decide it in Approvals ›" | the place under the finger | YES | NO |
| "+n pending in …" | the place under the finger | YES, since the reads | NO |
| the drag window's Delete; its ✕ after a refused save | half a second from its drawing | YES | NO |
| the one-day window's Delete that names an OIL award | must not: asks nothing twice today (D4272, D4416, [ASK-TWICE-AMBER]) | — | — |
| Move | the grid's guard, pull request 1100 | YES | YES, W6b there |

## 5. The walk's five sizing lines

1. **Type:** C and a shared path on every road that moves the grid; medium risk for part A.
2. **What only a walk could find:** a road that lands elsewhere; a slide of a few pixels; a moment on another day; what his own scroll does after.
3. **What the ledger says:** the two walks of 28 Dec found eleven older faults of this kind that no test had.
4. **Chosen:** two fresh Opus side by side, 25 scenarios and a plain-user round each, phone and desktop, Chromium and Safari's engine, each fault tried on `main` too. Both orders held once by their check, mended and cleared. They ran on his PC; at 60 and 70 minutes they belonged in Claude's cloud (D4424): the host's miss.
5. **After:** its row in `raptor-port/docs/walk-ledger.md`.

## 6. The orders walked

On the frozen build `8dbefdbcc3` (`index-BnxJjCQ3.js`), 29 Dec 26, 08:16 to 09:32. Reports whole: `D:/raptor-work/648/reports/walk-grid-a.md`, `walk-grid-b.md`; orders `2026-12-29-lw-landings-walk-a.md`, `-b.md`.

- **A** (12 scenarios, 265 pictures): 11 of 12 pass whole. DEC on a desktop stands through every fold, Manning, Rearrange, window size, page and quick press; the last press wins; the first frame back is right. **A8 fails in part:** after his own sideways scroll a fold moves his first day 17 to 21 px, 18 of 18, older. Found besides: the wheel at the year's end (mended).
- **B** (13 scenarios, 313 pictures): all pass. Undo and Redo land on the change or leave the screen still; only the step changed, read back after a reload; every window named the man and the day under the finger. Two small older ones (section 14).

## 7. The cases carried by a test

| Case | Test |
|---|---|
| a leave that starts before the month in view, a period of one year held by another, a finger held while the grid redraws, sixty more | `landing.test.tsx` |
| the second press heard late, by finger, mouse, pen and key; the exact half second and 0.6 s | `latetap.test.tsx`, `latetap-comes.test.tsx` |
| the drag just after opening | `e2e/grid-jump-leavewar.spec.ts` |

## 8. The pictures

Kept: `kept/2026-12-29-lw-landings/` (the drag on opening, the live app and this build; an everyday picture). 578 on D, `D:/raptor-work/648/walks/2026-12-29-lw-landings/a/` (265) and `b/` (313).

## 9. The break tests

33 breaks of part A, each red in the end (six needed a sharper test), in `D:/raptor-work/648/reports/landings-build.md`; part B's, one or more a point, in `tap5-build.md`; the last mends' in `job2-mend.md`.

## 10. Errors seen

None on this build in either walk.

## 11. What was not walked, and why

- **Part B whole (step 5), and what was mended after the two walks:** the night ran out of hours. It is built, tested and read; nobody has pressed it on screen but the builder's ten browser scenarios. **Due before it goes live:** a walk by a fresh Opus and a second, its scenarios from Astra and a fresh Opus, in the cloud.
- **His own iPhone:** the 0.4 s wait after a finger lifts and the 6 px of a still finger are choices made without one.

## 12. The reads

Reports in `D:/raptor-work/648/read/` and `reports/`; every reader blind.

- **Part B's plan** (`plan5-astra.md`, `plan5-opus.md`): build with changes, all taken in.
- **The whole build** (`astra4-report.md`, `astra5-report.md`, `opus4-report.md`): eight finds with presses, new or in this job's reach, mended in `df17414261`, each failing first; the older ones filed.
- **That mend** (`astra9-report.md`, `astra10-report.md`, `opus8-report.md`): sound in design, not finished. **OPEN, each to be seen failing first, then mended, before the walk of part B:**
  1. "Pick dates…" closed by a press outside it (D4036): an Enter pressed between that press's lift and its late click takes its place, and the click then approves a line (Astra 1); a press that makes no click leaves the next tap at its place unguarded (Astra 1); the wait for its click ends by a clock, 0.5 s, and at any finger's cancel (the Opus: three lines written out); a control that never moved, "Approve all" within 24 px of the press, loses its first tap (Astra 1, new).
  2. The note's words, not only its Undo, held as it goes: the click may refuse the line under it (Astra 1, older); the same note over the grid, `OilLeftNote.tsx`, has no such guard (the Opus, older).
  3. Another squadron's war opens on the right day without the ring that opening the tab gives (D1177; the Opus, older).
  4. The test "…nor with the second finger down before the first click is heard" moves only the pretended clock: it needs a real wait past half a second (the Opus).
  5. A slide from a row that leaves under the finger is not heard as his (the Opus, no presses known).
  6. Astra 2, on the landings and Undo: a shared leave cut by one man's medical entry still lands on the first unchanged day (older); leave whose kind or half is changed on the same day through Inputs is not landed on at all (older); a squadron change just after an Undo that ended the landing may miss its opening day (older); every ordinary touch leaves one spent listener behind (new, harmless to a person). His cure for the first two is one: compare each person's days over the whole step.
  **30 Dec 26 (chat 666):** 3, 5 and the whole of 6 are mended, each seen failing first (`landing.test.tsx`, `undo-wire.test.ts`, `whoplaced.test.ts`). 4: the test now waits 0.7 s for real, and it FAILS on this build: the late click approves a leave. So it belongs with 1 and 2, still open.
- Whose click it is, `owner()`: job 1's sheet, section 12.

## 13. The gate counts

On his PC, one file at a time, 29 Dec 26 (`reports/job2-mend.md`): `undo-wire` 55, `undoland` 27, `reanchor` 9, `m4list` 112, `latetap` 45, `latetap-comes` 21, `landing` 46 (one of its tests made stricter after that run); types and lint clean. GitHub's full set by hand: green on `b14272762a` (run 52430852280, before the last mends); on `063d13f6ea`, those mends and `main` in it (run 52439621936), every group green but one test: the roll-call of war switches (`msq-guard-discard-warswitch.test.tsx`) reads the "+n pending in …" button's line word for word, and the mend had added a call to it. Its pattern now asks for the new line, as exactly; 134 passed, and red with the ask passed by. The set was started again on the last commit: `gh run list --branch claude/lw-landings-648 --limit 1`

## 14. What was found, and what became of each

| Find | What became of it |
|---|---|
| The faults of [LW-GRID-LANDINGS] 1 to 3 and 5 to 7, [LW-DOUBLETAP-LEFTOVERS] 8 | mended |
| MY LEAVE's line of the other period does nothing (point 4) | filed: a picture for him first |
| After his own scroll a fold or Manning moves his first day 17 to 21 px | older, no ruling: his to decide |
| 1 January wears today's ring in a year that does not hold today | older, no ruling: his to decide |
| A landing nobody pressed a month for can light the month beside it, on a desktop | older, small, filed |
| A page scrolled up or down by the finger ends the hold on the day, a phone in Chromium | known limit, told to him |
| What the last three reads found that is older | filed, both items |

**Tests that ask something else (D4503), to be put to him before it goes live:** two in `e2e/grid-jump-leavewar.spec.ts`. The return from Approvals waited until the hidden grid had drawn away from the landing month; it now expects that month to stay drawn. The phone's wake expected January to June drawn; it now expects May to September, the months round the day he comes back to. No decision of his set what they expected.

Walk: part A, two fresh Opus on his PC, 25 scenarios and two plain-user rounds, 578 pictures. Part B: NOT WALKED.
