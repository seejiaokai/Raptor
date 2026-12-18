# [BANNER-OLD-FINDS] — walk sheet (FULL tier, chat 271, 4 Dec 26)

The walker's record. The fix walked is on branch `claude/banner-old-finds-271`, building on commit 4997018a6. The changes:
- **L1** — where the keys go after Load / Keep editing.
- **L5** — the plans rename window's buttons on one press.
- **L8** — a window over the board's banner.

Brief: `docs/superpowers/briefs/2026-12-04-bof271-walk-brief.md`. Scenario lists:
- Fable's: `…-scenarios-fable.md` (its "M" rows).
- Astra's: `…-scenarios-astra.md` (its "★" rows).

The rows below are the union of the two, each named by both designers' numbers ("F-" = Fable, "A-" = Astra).

**Build walked.** All cited steps ran on bundle `index-Cl-izWRK.js`. That is the host's rebuild of 17:27:25, which changed only how the rename window's buttons and the window watcher are written, not their behaviour. Each run logs its bundle on its third line.
- Before that rebuild, only my own script-debugging runs ran (old bundle `index-Dh1T7nv5.js`). None is cited, and their folders were emptied by the later runs.
- One keyboard run straddled the rebuild. It was stopped and run again in full.

**How.**
- **PC:** Chromium started with `--force-device-scale-factor=1.25` and a 1536×864 window, with no screen size emulated. The page read 1536×864 at 1.25.
- **Phone:** WebKit 402×874, touch, `isMobile`.
- **Server:** the built folder served on port 4272. It was stopped at the end.
- **Fixture:** built through the app's own controls (Traffic window, sign-offs, Publish / Publish AL, the board's "+", "+ Alt Plan"). Each fixture step is asserted:
  - Monday: Original → AL1 → AL2, with ALL AVAIL on SODB from AL2, plus one unpublished edit (DRAFT ONE).
  - Tuesday: Original + AL1, nothing waiting.
  - Sunday: three plans.
- **Bridge:** none used. No step needed a saved-plan look banner on an edit surface.

**Script.**
- Files: `scripts/handpass/bof271-walk.mjs` and its lib `bof271-lib.mjs`.
- One run per size and group: `SIZE=PC|PH GROUP=K|R|W|U`, with `ONLY=<ids>` to run single scenarios.
- Each step asserts the right behaviour, so a re-run is the re-walk (`BOF_RUN=rewalk` gives a fresh folder).

**Pictures.** All under `docs/img/handpass/2026-12-04-banner-old-finds/walk/`:
- One folder per size and group (`PC-K`, `PH-K`, `PC-R`, `PH-R`, `PC-W`, `PH-W`, `PC-U`, `PH-U`).
- Single-scenario reruns sit in `only-…` sub-folders.
- Three more folders: `PC-W-W6-cap` (W6 again, window resized to the screen's foot), `probe-w6` (the W6 fault narrowed down) and `probe` (the phone surround tap, see R6).
- `fixture-*` pictures are the fixture's own Traffic-window presses.

**Which run is cited.** Where a scenario was rerun after a script fix, the rerun is the cited one. Its folder is named in the row.

## Results

Size key: PC = the 125% window; PH = phone; both = each size run.

### L1 — the keys after Load / Keep editing

| Designers' numbers | Size | Result | What I saw | Pictures |
|---|---|---|---|---|
| F-K1, F-K2, A-4 | PC, week and board | PASS | Enter on "Load onto working copy" arms it. The keys land on **Keep editing** in the same banner (week: Monday's column; board: the side column, never the week behind), with a white ring painted. Nothing scrolled, and "← Back" did not move by a pixel. Shift+Tab reaches "Discard 1 edit & load — confirm"; Enter there loads AL1, with the note "Monday is back to AL1. Viewers still see AL2." | PC-K/PC-001…004 (week), PC-017…020 (board) |
| F-H4 (keys after the load) | PC, week and board | RECORDED | After the load closes the look, the keys are on the page itself: nothing focused, on both surfaces. | as above |
| A-6 | PC week and board; phone week | PASS | One Undo puts DRAFT ONE back, and no issued version is added. On the phone, View-only still shows "AL2 — as issued" / Signed AL2 after the load. | PC-K/PC-005, PC-021; PH-K/PH-009 |
| F-K4, A-13 | PC, week and board | PASS | Three rounds each by Enter and by Space: Load → keys on Keep editing (armed); Keep editing → keys back on Load (plain). The edit is kept every round. | PC-K/PC-006–007, PC-022–023 |
| F-K5 (held Enter, expected "never loads") | PC, week and board | PASS | Enter held for 1.5 s on Load (one press, then 30 repeats): it ends armed, with the keys on Keep editing; nothing loaded. Armed, then Enter held on Keep editing: it ends plain, keys on Load; nothing loaded. | PC-K/PC-008–009, PC-024–025 |
| F-K6 | PC, week and board | PASS | Space on Load arms (keys on Keep editing). Space on the confirm, reached by Shift+Tab, loads. One Undo puts it back. | PC-K/PC-010, PC-026 |
| F-K7, A-15 (mouse) | PC, week and board | PASS | Mouse presses of Load, Keep editing and the confirm act as before, and leave no ring on any banner button. That holds when the keys reached Load first and the mouse then pressed it, and when armed by the keys and Keep editing pressed by mouse. | PC-K/PC-011–014, PC-027–030 |
| F-K8, A-15 (finger) | phone, week and board | PASS | Tap Load arms, tap Keep editing un-arms, tap Load arms, tap the confirm loads. No scroll (page, board and Live Checks all at 0), Back's box unchanged, no ring, no keys on the banner. Each tap has a picture about 80 ms after the lift and a settled one. | PH-K/PH-001–008 (week), PH-010–017 (board) |
| F-K9 (+ A-16) | PC, week and board | PASS | Tuesday at AL1 with nothing waiting: Enter on Load closes the look with "Tuesday is already at AL1."; no Undo step, no error. Keys afterwards: on the page (RECORDED, H4). An older version (Original) with nothing to discard loads on one press, with no "Discard 0". | PC-K/PC-015–016, PC-031–032 |
| F-K3 (the board-and-week orders) | PC | PASS | Look opened on the board, board closed unarmed (the week's look still up), armed by the keys on the week: keys on the week's Keep editing. Then Keep editing back to Load, board opened, armed by the keys there: keys on the board's Keep editing. Edit kept. | PC-K/only-K3,A14/PC-001–002 |
| A-14 (+ F-K13) | PC, board | PASS | Armed by the keys, then 10 s idle: the keys stay on Keep editing. Picking Original clears the arm, with the keys on the plans selector, not the banner. Back to AL1: plain. Day chip to Tuesday and back: plain, the keys not pulled to an old confirm, and the first Load press only arms. Leaving Edit Schedule and coming back: the same. | PC-K/only-K3,A14/PC-003–005 |
| F-K10, A-5 | PC, week | PASS | Monday at AL1 armed by the keys, then Tuesday's Load reached and pressed by Enter: Tuesday armed with the keys on Tuesday's Keep editing, and Monday back to plain. Keep editing puts the keys on Tuesday's Load. Both edits kept. The same with both days at "Original". | PC-K/PC-036–037 |
| F-K14 (Unpublish's own armed confirm) | — | NOT REACHED | It needs a published day whose OIL credit has already landed in the Leave War and been bid against. That cannot be built through the app's doors inside this walk (a Leave War bid flow of its own), and I found no test-bridge door to it (the check that decides it is not reachable from the page). | — |

### L5 — the plans rename window

| Designers' numbers | Size | Result | What I saw | Pictures |
|---|---|---|---|---|
| F-R1, F-R3, A-7, A-8 | both, 18 renames each | PASS | 18 of 18 closed on one press of Done with the name saved, on both sizes. The doors were the week's pencil, the board's pencil and Manage plans; the press points were the centre, 3 px inside the top and 3 px inside the bottom. The plan tabs re-wrapped both ways (one, two and three rows on the phone). Measured in the page, the window's height and Done's box were the same at press and at lift every time. On the phone, the picture 80 ms after the tap already shows the window gone and the keys on the plans selector. | PC-R/only-R1/*, PH-R/only-R1/* (e.g. PH-010–012) |
| F-R2 | both | PASS | Renaming the live plan, whose name the note quotes. The note grew from one to two lines and the window from 277 to 295 px (PC) / 293 to 325 (phone). One press of Done closed it every time, name saved. | PC-R/PC-001–002; PH-R/PH-023–024 |
| F-R4, A-3 | both | PASS | A name typed for one plan, then one press on another plan's tab: the first plan is renamed, the pressed tab is selected with its own name, and the live plan is unchanged. Delete plan then deleted the plan shown, not the renamed one. Undo once brings the deleted plan back; Undo again takes back the rename. | PC-R/PC-003–005; PH-R/PH-026–028 |
| F-R5, A-1, A-2 | both | PASS | With a name typed, one press each acts on the first press under the new name: Select makes the plan live and says so; ✕ closes and saves; Delete plan deletes it, with the note "“Doomed plan name” plan deleted". Undo presses (RECORDED): Select takes 2 (switch, then rename), ✕ takes 1, Delete plan takes 2 (delete, then rename). | PC-R/PC-006–008; PH-R/PH-030–034 |
| F-R6, A-9 | both | PASS | Refused with their toast and the old name kept: an empty name, spaces only, and the other plan's name. Done closes the window after a refusal (RECORDED); Enter after a refusal leaves it open. Escape drops a typed name with no toast. Enter then Done: one step, no second toast. 26 letters typed: 24 kept. The same name with spaces round it: no step, no toast. A press on the dark surround saves and closes. | PC-R/PC-009–017; PH-R/only-R6,R7,A12/PH-001–009 |
| A-10 (every close route) | both | PASS | ✕ and the surround save a typed name, as before. Escape drops it. Each closes once and leaves the page or board behind it in place. | in R6 and R7 above |
| F-R7, A-11 | both | PASS | Each rename by Done, Enter-then-Done, ✕ or a press outside is exactly one Undo step, and Redo brings it back. After a reload and signing in again, the names are kept. | PC-R/only-R7/*; PH-R/only-R6,R7,A12/PH-010–011 |
| A-12 | both | PASS | Deleting down to one plan: the live content stays. The window shows its empty state, Done closes it on one press, and the menu reads "Live working copy". | PC-R/PC-020–021; PH-R/only-R6,R7,A12/PH-013, PH-015 |

### L8 — a window over the board's banner (PC, 1536×864 at 125%)

| Designers' numbers | Size | Result | What I saw | Pictures |
|---|---|---|---|---|
| F-W1, A-17, A-18 | PC, both windows | PASS | Grip by keys: Home, End, then eight → presses. At every stop the window sat 8 px under the banner, and every banner button was reachable at its centre. After End it came back up. | PC-W/PC-001–004, PC-020–023 |
| F-W2 | PC, both windows | PASS | Grip dragged over 1 s, flicked in 150 ms each way, and double-clicked: clear at rest every time. Mid-drag (RECORDED): it was already following, 9 px under. | PC-W/PC-005–008, PC-024–027 |
| F-W3, A-22 | PC | PASS | Both windows open together, each clear of the banner through Home and End. Their stacking (410 / 411) did not change; the plans menu opened and closed over them. The first Escape closed the changes window (opened last), the second closed ALL AVAIL, and the board stayed. | PC-W/PC-039–040 |
| F-W4, A-19, A-23 | PC, both windows | PASS | Clear after every step: Load armed then un-armed (banner redrawn); another version; Back to live (window back to its corner, 113); look again; armed; Tuesday by its chip with its own look; the window retargeted (count pressed again / another tab). | PC-W/PC-016–019, PC-035–038 |
| F-W5, F-W7, A-21 | PC, both windows | PASS | A tap on the window's bar does not pin it: it follows Home. Dragged over the banner, it kept his place through Home, Keep editing and End. Closed and reopened, it is the app's again and follows. | PC-W/PC-009–012, PC-028–031 |
| **F-W6, A-20 (a window only resized)** | PC, both windows | **FAIL** | Detail below the table. | PC-W/PC-013–015, PC-032–034; PC-W-W6-cap/PC-001–006; probe-w6/PC-003–004 |
| F-W8 | PC | PASS | Enter on Load with ALL AVAIL open: armed, the window moved down 27 px clear of the taller banner, and the keys stayed on Keep editing. | PC-W/PC-041 |
| F-W9, H3 (expected clear) | PC, both windows | PASS | The Live Checks box was scrolled until the banner was out of sight, a window opened (it took the corner, 113), then the box was scrolled back. The window moved down clear of the banner. For ALL AVAIL the scroll back was by the mouse wheel. The changes window (380 wide) covers the whole narrow column, so there the box's scroll position was set by the script as a stand-in. Split grip dragged shorter and taller (RECORDED): stayed clear. | PC-W/only-W9/PC-001–004 |
| A-24 | PC | PASS | Closed, narrowed, reopened: it opens clear. Opened on the week, then the board with a look armed: it follows the board's banner. Board closed with it open: back at 96 on the week. Board reopened: still follows. | PC-W/PC-046–048 |
| F-W10 (squeezed screen) | PC 1050×864 and 768×432 | RECORDED | At 1050: clear, height 540. At 768×432 the board is stacked (no grip): the window stands at 96, 312 tall, with its bar on screen. The banner had scrolled out of view with the board, so nothing was covered. | PC-W/PC-049–050 |
| F-W12, A-25 (phone panel) | phone | PASS | ALL AVAIL is the bottom panel (12 from each side, 12 from the foot) through arm and Keep editing. Dragged down 160, it kept his place when armed again. On its side (874×402, RECORDED): clear of the banner, armed and scrolled back, but see the lead below. Upright again: his dragged place kept. | PH-W/PH-001–013 |
| A-25, its desktop → phone → desktop round trip for a moved or resized window | — | NOT WALKED | Time; only the phone turned on its side was walked. | — |

**F-W6 / A-20 in detail (the FAIL).**
- **What happens.** The window was resized taller by its corner and never moved. The **first** narrowing of the side column by the grip (Home) sends it **up to 113 px, the corner it takes when there is no banner**. There it covers the banner's "← Back to live copy", the confirm and Keep editing: all three measured covered at their centres, 108 px of overlap.
- **The rest behaves.** End brings it back to 185. A second Home places it correctly (229, held 623 tall). Its width and left edge stay his throughout.
- **Reproduced four times:**
  - in the full run, for both windows;
  - in the rerun with the window resized to the screen's foot (PC-W-W6-cap), for both windows;
  - with a small resize (+60, a window that fits);
  - with a +200 resize (probe-w6).
- **What narrows it down.** In the probe, arming Load by mouse first (the banner replaced, the older door) and only then Home placed it correctly. So the slip is on the new "banner only changed size" door, on its first use after a corner resize.
- **What he would see.** Pictures probe-w6/PC-004 and PC-W/PC-014 show the ALL AVAIL window lying over the banner's Back and Load. His remaining way to the banner's buttons is to move the window.

### Plain-user round (Fable §3)

| Designers' numbers | Size | Result | What I saw | Pictures |
|---|---|---|---|---|
| Fable §3 | PC | PASS | Monday's AL1 looked at on the week; armed, Keep editing, armed, loaded; Undo. Board opened, ALL AVAIL opened, AL1 looked at on the board, side column dragged narrower, Back to live copy, window closed, Done. Plans menu → pencil, name typed, Done (closed on one press), plan switched from the menu ("Sunday is now “Sunday backup”."). A picture after every press; no errors. | PC-U/PC-001–017 |
| Fable §3 | phone | PASS | The same by finger. ALL AVAIL is left to W12 on the phone. | PH-U/PH-001–014 |

**Count: 35 rows.** 30 PASS, 1 FAIL (F-W6 / A-20), 2 RECORDED (F-H4, F-W10), 1 NOT REACHED (F-K14), 1 NOT WALKED (A-25's round trip). Inside PASS rows, RECORDED parts are named in the row.

**Not walked, from the must-walk lists:**
- **A-28** (version E's drawing and the neighbouring controls, side by side). It needs the drawing check against version E's approved pictures, which the host holds. The walk only measured that Back's box and the words' box did not move when the banner armed (K1).

**Not walked, outside the must-walk lists:** F-R8, F-R9, F-R10, F-R11, F-K11, F-K12, F-W11, A-26, A-27, F-K-neg.

## Script faults met and fixed during the walk (not the app)

1. Reaching Load by a press on the banner's words then Tab fails on the board. Four Tabs ended on a day chip, and Enter changed the day. Now the keys go on "← Back" and Tab reaches Load; a miss stops the step instead of pressing blind. (See lead 3.)
2. While a day shows a look, that day's head on the week carries no board button. The script now opens the board by another day's button and then the day chip. (Lead 1.)
3. ALL AVAIL was looked for under the AL1 look, but the row only exists from AL2. The window group now looks at AL2.
4. A banner left armed by one scenario was "armed" again by the next one, which pressed the confirm and loaded. The window group now un-arms first and checks DRAFT ONE is still there before every scenario.
5. The phone's View-only reader looked for the Traffic words in the day's text; they live in their own window. It now reads "AL2 — as issued" and the Signed chip. The picture always showed AL2.
6. R7's step count for "Enter then Done" was read after the Enter. It is now read before; the rerun shows one step.
7. **The phone surround tap.** A tap 10 px below the rename window was snapped by the test browser onto the window's own foot, so the window stayed open. That happens with no name typed too: in `probe/`, the press began on the surround and the click landed on the window's foot. At 60 px below, it closes and saves in every case. Now pressed at 60 px. (Lead 5.)
8. W9: the wheel over the narrow column went into the changes window. Fixed as described in that row.

## Leads seen in passing (to check, not findings)

1. **No board button on a day showing a look.** While Monday showed a look on Edit Schedule's week, Monday's day head carried the look's selector and no board ("Templates") button. To reach the board for that day: another day's button, then the day chip. PC-K/PC-034. Check against the rulings for whether that is meant.
2. **Window past the screen's foot on a phone on its side.** At 874×402 with the look armed, the ALL AVAIL window stood from 265 to 465 px, past the screen's foot at 402. Its style capped it at 125 px tall, but it was drawn 200 tall. Its bar was on screen. PH-W/PH-011.
3. **Tab after a press on the board.** After a press on the board banner's words (nothing there takes a press), Tab started from the top of the page, not from the banner. The board redraws the banner after the press. A keyboard user who clicks into the side column then tabs starts over at the top bar.
4. **Keys on the page after the look closes.** After Load completes or the look closes, the keys are left on the page (H4 / K9, both surfaces), not on a nearby control. RECORDED for the host's decision.
5. **A tap just below the rename window (iPhone).** On the test browser a tap 10 px below the window lands on its foot and does not close it, as it does with nothing typed. Whether his iPhone snaps taps the same way can only be seen there; for his look card.
6. **The name box's serif letters.** The rename window's name box draws in a serif face on WebKit (already filed as L7). Seen in PH-R pictures.

## Errors, reach, time

- **Errors:** none. No page error, console error or "ResizeObserver loop" message in any cited run (checked on every run, both sizes).
- **Not reachable:**
  - F-K14 (why: in its row).
  - A-28 (needs the host's drawing check).
  - A-25's round trip (time).
  - Only his iPhone can show the on-screen keyboard dropping as Done is tapped (F-R1/A-7). The stand-in browser has no keyboard.
- **Time:** about 17:00–17:55 by the shell's clock: building, writing the script, and the runs (PC keyboard 222 s, phone keyboard 73 s, PC rename 206 s, phone rename 293 s, PC windows 200 s, phone windows 64 s, plain-user rounds 74 s / 89 s, plus reruns).
- **Lock:** no test suite was run. The build at the start was made with the checks lock free.

Walk: FULL, 35 rows on PC (Chromium at 125%) and phone (WebKit 402), 30 PASS / 1 FAIL / 2 RECORDED / 1 not reached / 1 not walked — pictures in `docs/img/handpass/2026-12-04-banner-old-finds/walk/`.
