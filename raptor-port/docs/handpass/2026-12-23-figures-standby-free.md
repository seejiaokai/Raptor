# Bug check: the day's figures read a man only standing by as free ([ROUND3-SMALL-BUILDS] (9), D2858)

Branch `claude/aircrew-tasked-537`, chat 537. The change: commit `acfc4fee4f` (`src/engine/avail.ts` only). Plan, its last part
winning: `docs/superpowers/plans/2026-12-23-figures-standby-free.md`. Pictures: `D:/raptor-work/537/walks/2026-12-23-figures-standby-free/`
(`A/`, `B/`, `P/`), the few that decide something copied to `docs/handpass/kept/2026-12-23-figures-standby-free/`.
Sections 1 to 6 were written before the walk by a fresh Opus that neither built nor walks. "To fill" marks what the walk and the
host write.

**Walkers never open this file.** Each brief carries only its own scenarios, the traps of §4 and its own lessons.

## 1. The eight answers and the tier

| # | Question | Answer |
|---|---|---|
| 1 | Money, or how many count as present | YES: how many are tasked and how many are free on a day. No OIL is worked out from it |
| 2 | The published record | YES: nothing is written, but a published day and an older version draw new figures |
| 3 | Saved data | NO: the figures are worked out when drawn, never saved |
| 4 | A shared drawer | YES: one ⓘ panel and one Available crew strip, each drawn on several screens |
| 5 | A new gesture or mode | NO: no control added or moved |
| 6 | A new surface | NO |
| 7 | Roles | NO: nobody gains or loses anything. The strip stays a scheduler's, the ⓘ everyone's |
| 8 | The warning list | NO: no warning reads these figures |

**Tier: FULL** (1 and 2). Ranked high risk by the host (the engine).

**The rulings:** D2858 (the figures read him free, the Leave War unchanged) narrows D1120. D2804 (any other task keeps him tasked,
that standby's desk stands by too). D2065 (he can be planned for other things). D1997 (its desk is a task once the wave flies).
D1043, D1045, D1046, D1061 (B or R typed, the tick, CX). D1118 (ATT B). D1372 (a course under Unavailable). D1645 (Undo with the ⓘ
open). D178, D187 (published days and looks back). D2614 (ALL AVAIL, not built).

**Readings the build made, each with a case on both sides, to be shown to him and never written as "passed" (lesson 32):**
(a) "the day's figures" covers "Free all day" and the strip: A2. (b) A standby man with a sim as well is offered in the waves clear
of the sim: A5. (c) On a day with no waves a standby man with half a day's leave is free all day, as any man with that leave is: B8.

## 2. The roll-call

Settled in the code at `acfc4fee4f`. `dayTasked` and `availByWave` have three callers: the ⓘ (`ui/html.ts dayInfoHTML`), the strip
(`ui/html.ts availHTML`) and the crew list (`ui/palette-html.ts`). SHOWS, USABLE and PAINTED are the walk's.

| # | Place | The mark, from the code | SHOWS | USABLE | PAINTED beside it | Scenario |
|---|---|---|---|---|---|---|
| R1 | Edit Schedule, a day's ⓘ: "Aircrew tasked", "Free all day" | HAS IT: the working copy | yes, both sizes (A1, A4) | opens; four ways to close | agrees with the strip and the crew list | A1, A4 |
| R2 | Scheduler Board, the ⓘ | HAS IT: the same panel | yes, both sizes (A4) | opens; the board stays put after closing | the same line by line | A4 |
| R3 | View-only Sched, the ⓘ (also the day's name and date), a day not published | HAS IT: the working copy | yes, by the button and the day's name (A4, A13) | opens and closes | the same line by line | A4, A13 |
| R4 | View-only Sched, the ⓘ, a published day as issued | HAS IT: the issued version and its own roster | yes: 5 tasked, 51 free (B1, B2) | opens, admin and member | nothing pending | B1, B2 |
| R5 | View-only Sched, the ⓘ, "Working draft" picked | HAS IT: the working copy | yes: 7 tasked, 49 free beside 5 and 51 as issued (B2) | opens, both sizes | "1 unpublished edit" beside it | B2 |
| R6 | Edit Schedule and the board, the ⓘ in a look back at an issued version | HAS IT: that version | Edit Schedule: yes, ORIG 5 and 51, AL1 7 and 49. **The board draws no ⓘ in a look back** (older, [LOOK-BACK-CREW-INFO]) | Edit Schedule only | no strip | B2 |
| R7 | Edit Schedule, "Available crew" open: names, "N can fly", "Available all day · N" | HAS IT | yes, both sizes (A2, A4) | his puck selects as any man's | he is listed once | A2, A4 |
| R8 | The same, folded: "N all day · +N 2nd wave · …" | HAS IT: worked out again on its own line | yes, the open strip's number (A1, A4) | folds both ways | two night waves read alike folded (older, [CREW-STRIP-WAVES]) | A1, A4 |
| R9 | Scheduler Board, the strip, open and folded | HAS IT: the same builder | yes, name for name as Edit Schedule (A4) | folds both ways | the same | A4 |
| R10 | Another saved plan selected for editing: ⓘ and strip | HAS IT: the selected plan is the working copy | yes: Plan A 5 and 51, Plan B 6 and 50 at every switch (B3) | switches | each publish held its own plan | B3 |
| R11 | View-only Sched, a saved plan previewed: ⓘ | KNOWN FAULT, not this job: it reads the plan in use ([DAYPOP-PLAN-PREVIEW]) | not judged | not judged | not judged | none |
| R12 | The strip on View-only Sched, in a look back, on a read-only board | MUST NOT, because it is drawn only where the day can be edited | not drawn, right (A13, B2) | none, not drawn | nothing in its place | A13, B2 |
| R13 | Crew list, no seat picked (Edit Schedule and board): the fade, "N free", the standby look | MUST NOT move, because it has read him free since D1120 | unmoved: "14 free", "7 free" (A2) | the standby look, not faded | hover: "AVALON standby, free for anything else" | A2, A4 |
| R14 | Crew list with a seat picked, the drag's reason, the green rings | MUST NOT, because they judge that seat (`slotBar`), never the day's list | unmoved (A12) | he lands in the seat, slow and quick | he stays under the pointer | A12 |
| R15 | "N SANS offering" and the SANS cards | MUST NOT, because they count what SANS men filed | unmoved: "2 SANS offering" (A11) | none, a count | unmoved | A11 |
| R16 | ⓘ: "Leave / downchit" | MUST NOT, because it counts whole-day absences only | moves only for whole-day absence (A9) | none, a figure | right | A9 |
| R17 | ⓘ: Waves, Formations, Aircraft lines, Sim rows, Duties, Ground items, Squadron-wide, issues | MUST NOT, because each counts rows or warnings | unmoved by standing by (A1) | none, figures | hiding an issue moved the issue count only | A1 |
| R18 | The day heading's flying count | MUST NOT, because it counts jets (`dayCount`) | as built (A7) | none, a figure | right | A7 |
| R19 | The next-week peek | MUST NOT, because it draws neither the ⓘ nor the strip (`ui/peek.ts`) | none, not drawn | none, not drawn | none, not drawn | settled in code |
| R20 | ALL AVAIL and ALL: the count, the window, the OIL it earns | MUST NOT, because `leavewar/sync.ts availableFor` asks both questions the old way (D2614 is its own job) | unmoved: 45 at 10:00, 45 at 20:00 with him left out, as today (B12) | the window lists him at 10:00 | no OIL from the 20:00 item (D2614) | B12 |
| R21 | Leave War: available counts and the grid | MUST NOT, because it has its own counts (`leavewar/engine/`) and never reads these | unmoved: 28 pilots, 18 WSOs (B12) | unmoved | unmoved | B12 |
| R22 | Insights, the warning list, OIL Earn | MUST NOT, because none imports `avail.ts`'s day figures | settled in code | settled in code | settled in code | §5, set aside |
| R23 | Export to Excel and as PDF | MUST NOT, because both print the flying lines only (`ui/export.ts schedRows`, and `ui/printpdf.ts` from its rows). Neither reads `avail.ts` or draws the ⓘ or the strip | settled in code | settled in code | settled in code | §5, set aside |
| R24 | Changes count, pending mark, sign-offs, the changes window | MUST NOT, because no figure is saved or compared. Only the walker's own edits count | no figure saved or pending (B1, B5) | as built | only the walker's own edits counted | B1, B5 |
| R25 | Inputs page and its calendar | MUST NOT, because they count inputs, never rows | settled in code | settled in code | settled in code | B11 opens it as a door |

**A stale note in the code, not on screen, corrected with the fixes (§11):** the head of `src/engine/waves.ts` still says crew on SC, AVALON and BB "still count as
tasked and still drop out of the available-crew pool". Found by the sizing step.

## 3. The five sizing lines (D607)

1. **Type:** A (a rule inside one shared calculation), with D (its answer drawn by the ⓘ, the open strip and the folded strip, on
   three pages and on issued faces) and G (published days, looks back, Undo, reload: read, not written).
2. **What only a walk could find:** whether each place shows it (R1 to R10), at both sizes; that ⓘ, strip and crew list agree after
   each real press; that a published day keeps its own figures while the working copy moves; that Undo moves them with the ⓘ open.
   23 tests in `figures-standby-free.test.ts` carry the arithmetic. They call the calculation directly and prove no screen.
3. **What the ledger says:** D, every walk found a fault. A, the fewest in the change itself. The likest rows: 19 Oct ([STANDBY-FLIES],
   three walkers, 4 faults, all in what was drawn), 21 Oct (the crew list and strip, the host alone, 1), 22 Nov (ALL AVAIL, two Opus
   walkers, 15 scenarios, about 464k tokens each, 0 in the change, 1 older), 25 Nov (the SANS strike, two Opus walkers, 0).
4. **The walk chosen:** two fresh Opus walkers, each in its own world, neither the builder: **A 13 scenarios, B 12**, and one short look
   on the PC (**P1**). No size beyond phone 402 and desktop 1536: the change moves no layout. No drawing exists for these figures, so
   no drawing check. On the second size only the drawing is walked again (A1, A2, A4, A7, A12), never the arithmetic.
   Time, from the last two measured Opus walks (3.3 to 3.7 minutes a scenario): **A 50 to 60 minutes, B 40 to 50, P1 about 5**.
   A cloud run adds about 10 for the clone, the install and the build.
5. **Its row** in `docs/walk-ledger.md`: added 23 Dec 26.

## 4. For both briefs: how to read, and the traps

**Read each time, before and after the press:** **T** "Aircrew tasked", **L** "Leave / downchit", **F** "Free all day" (all in the ⓘ);
**S** the strip ("Available all day · N", each wave's names and "N can fly"); **C** the crew list with no seat picked. **X** is a pilot
who starts free all day. The app is in "raptor-port"; the clock starts at Mon 13 Jul 2026, 09:00, UTC+08:00, and runs on.

- **Take the "before" after the empty wave is added.** A standby wave with hours is a band of its own on the strip, as built, so adding
  one cuts every man's waves again. Judge X and the figures, not other men's groups.
- **Half a day's leave ends at 12:00.** The second wave opens at 16:20 on Monday, 11:40 on Tuesday, 10:00 on Wednesday, 13:45 on
  Thursday. So on Tuesday and Wednesday ANY man with the morning on leave is in no flying wave: use Monday or Thursday.
- **F and S never match in number:** F counts SANS men, S does not. Ground crew are in neither. As built.
- **Publish on Friday:** it has no red warning in the demo. Monday to Thursday have.
- **The hand tick** (the dashed FLIES chip) is on the Scheduler Board only. Choose men the picked seat does not strike.
- **Not to report:** a saved plan's preview on View-only Sched ([DAYPOP-PLAN-PREVIEW]); ALL AVAIL leaving out a man in his standby
  hours, and his OIL from it (D2614).
- **Calibrate the read once:** X on an ordinary flying line must give T +1, F −1. A read that does not move there is broken.
- A guide, from the engine run outside the app (the app may add its own records): Monday T 40 F 18 L 2, Tuesday 26, 29, 3,
  Thursday 26, 30, 2, Friday 5, 51, 2, Saturday 1, 57, 0.

## 5. The scenarios

From: "As" is Astra's list, "Op" the fresh Opus's, "new" the sizing step's. Sizes: P phone 402 by touch, D desktop 1536.
Every phone tap has a picture within 100 ms and one settled.

| # | Set-up, by real presses | Read | The right result | Ruling | From | Walker, size | Result and picture |
|---|---|---|---|---|---|---|---|
| A1 | **The plain-user round.** Edit Schedule, Thursday: open the ⓘ and close it by Close, ✕, Escape and a press outside. Fold and open Available crew. Fold and open the crew list. Step its day ‹ ›. Pick a flying seat and plant a free man, move him to another line, move him to another day, take him off. Tap a standby man's puck in the strip and a free man's beside it. Hide one issue and bring it back. Next week and back | T, L, F, S, C after each | The three agree every time. Folded and open give one number. Nobody is listed twice. Both pucks do the same thing. Hiding moves the issue count only | D2858, D1120, D472 | As 11, As 13 part, Op 25 | A, P and D | PASS (P, C, D). A1-D-9wed-s |
| A2 | Thursday, "+ Wave" → AVALON. X in a MAIN front seat, then a WSO in a rear seat, then a pilot in a SPARE row. Again with BB: START and END typed, then both blank | T, F, S, C | T and F do not move. Each man once, under Available all day, in no wave. C: standby look, not faded, "N free" unmoved | D2858 | Op 1, Op 2 | A, P and D | PASS (P, D). T 26, F 29 unmoved. A2-D-6rows |
| A3 | "+ Block" → AVALON. X on SXO, two more dropped on "+ add", a fourth man on OPS O. Then take one off | T, F, S, C | All stay free, none tasked, each listed once | D2858, D2804 | As 2, Op 3, Op 4 | A, P | PASS (P, C); the third man by finger in Chrome only (O2). A3-C-8desk |
| A4 | **One state, every place.** With A2's AVALON and A3's desk standing, read the ⓘ on Edit Schedule, on the board and on View-only Sched, and the strip open and folded on Edit Schedule and the board. Close the ⓘ on the board by each of its ways | R1, R2, R3, R7, R8, R9, R13, and the words on each line | The same figures and names everywhere. After closing, the page under it is as it was | D2858 | new, both roll-calls | A, P and D | PASS (P, D). 26, 29, 3 everywhere. A4-D-6view-pop |
| A5 | X on BB 14:00 to 19:00, then an OFT row 09:00 to 11:00 with him. CX the sim, put it back, take him off it | T, F, S, C | With the sim: T +1, F −1, faded, offered in the waves clear of the sim, his BB hours blocking none. Sim cancelled or gone: free all day | D2804, D2065 | As 3, Op 5 | A, P | PASS (P, C). 26→27→26→27→26. A5-P-3with-s |
| A6 | X and Y on one AVALON shift. Type B 18:00, clear it. Type R, clear it | T, F, S | Typed: T +2, F −2, both offered only in waves clear of the shift. Cleared: both back | D1045 | As 7, Op 6 | A, P | PASS (P); O1 seen beside it. 26→28→26. A6-P-3B-s |
| A7 | On the board, X and Y on one shift and Z on the AVALON desk. Tick X's FLIES, untick it. Again on a BB shift | T, F, S, C, the heading's count | X and Z tasked, Y still free. Unticked: all free. On BB the AVALON desk does not move | D1061, D1997 | As 2, As 8, Op 7, Op 8 | A, P and D | PASS (P, D). AVALON 26→28→26, BB 26→27→26. A7-D-avalon-4crew |
| A8 | Thursday: X on AVALON and Z on its desk, both with Unavailable → "+ Add" → local leave, AM. Beside them a man with the same leave and no standby. Then Friday: a flying wave at 08:00 and X on BB 13:00 to 17:00, same leave | T, F, L, S | Thursday: not tasked, not all day, offered in wave 2 and in the AVALON's own band, exactly as the man beside them. Friday: in the BB band only | D2858, D2065 | As 1, Op 9, Op 10 | A, P | PASS (P). A8-P-Thu-3after-s |
| A9 | X on BB, then one at a time: local leave all day; ATT B; a course under Unavailable. Take each off again | T, L, F, S, C | Leave: L +1, F −1, not tasked, struck. ATT B: L +1, F −1, not tasked, "ATT B: no flying". Course: tasked, F −1 | D2858, D1118, D1372 | As 12, Op 11, Op 21 | A, D | PASS (D). A9-D-LL-5crew |
| A10 | "+ Wave" → SC, PM shift: X MAIN, Y SPARE, and an SC desk man. Flip Y SPARE → MAIN → SPARE. Tick Y's FLIES. Then give Y (standing by) AM leave | T, F, S | MAIN and desk tasked throughout. Y free, tasked as MAIN, free again, tasked when ticked. With AM leave Y is offered in wave 2 (before this change he was in no list) | D1120, D2858 | As 8, Op 19, Op 20 | A, D | PASS (D). A10-D-5main-s, -8flies-s |
| A11 | A SANS man with availability filed on a BB row. A ground-crew man on the AVALON desk | T, F, S, "N SANS offering" | SANS: T unmoved, still counted in F, not listed in S. Ground crew: T unmoved, in neither F nor S. "N SANS offering" unmoved | D2858 | Op 22, As 13 part | A, D | PASS (D). A11-D-7rows |
| A12 | X stands by on AVALON. Drag him from Available all day onto a morning flying seat: once slowly, once quickly. Phone: pick the seat, tap his name; then the drag by finger | T, F, S, C, and that he follows the pointer | T +1, F −1, gone from all day, offered only in waves clear of the flight. His standby hours block none | D2804, D2065 | Op 24 | A, P and D | PASS (P, C, D). A12-C-slow-2-over, A12-D-follow-quick |
| A13 | On a saved world, sign out and in as the member. View-only Sched, the day with X on AVALON: the ⓘ by the button and by the day's name | T, F, and what is not drawn | The figures the scheduler read. No Available crew strip | D2858 | Op 12 part | A, P | PASS (P). A13-P-6btn, -7name |
| B1 | Friday: X on AVALON, Z on its desk. Four sign-offs, Publish day. Read the ⓘ on Edit Schedule, the board and View-only Sched, as admin and as member | T, F, the pending count | X and Z free on every face. Nothing pending | D2858, D178 | As 4, Op 12 | B, D | PASS. B1-view-info-member |
| B2 | After B1, tick X's FLIES. Read as issued, then Working draft. Sign, Publish AL1. Look back at ORIG and at AL1 on Edit Schedule and the board | T, F on each face, the strip | Before AL1: issued unmoved, Working draft T +2 (X and Z). After: issued T +2. ORIG keeps the old figures, AL1 the new. No strip in a look back | D2858, D1997, D187 | As 4, Op 13 | B, D, View-only again at P | PASS; the board's look back has no ⓘ to read. B2-view-issued-before-AL1, -working-before-AL1 |
| B3 | A new day not published, X on AVALON. "+ Alt Plan", tick FLIES in Plan B only. Switch A, B, A, reading each. **Last press after the switch:** sign and Publish with Plan A on screen. Then Unpublish, switch to B, sign, publish | T, F, S on each plan, then the published face and the saved record | Each plan its own figures. The first publish holds A (free), the second B (tasked) | D2858 | As 6, new | B, D | PASS, twice. B3-view-published-A, -B |
| B4 | With the ⓘ open: Undo and Redo each of seat X on AVALON, seat Z on the desk, type B, tick FLIES, CX the row, file the leave. On Edit Schedule, then on the board by its own pair | T, F after every press, the ⓘ still open | The figures follow each press at once, both ways, and end where they began | D2858, D1645 | As 5, Op 14 | B, D; seat and tick again at P | PASS, D and P. B4-board-*, B4-week-*, B4-phone-* |
| B5 | After each of: seat on AVALON, desk with three men, tick, AM leave: reload. Next week and back. Another page and back after three seconds | T, F, S, the pending count, the saved record | The same figures as before the reload. The record holds the row, the tick and the leave, and no figure | D2858 | As 5, As 11 part, Op 15 | B, D | PASS. B5-leave-after-reload |
| B6 | X on BB: CX his row, then the shift, then delete the wave, putting each back. X and Y on AVALON with R typed: CX X's row, then the shift | T, F, S | Standing by: free throughout. Flying: X free once cancelled, Y still tasked, both free once the shift is cancelled | D1046 | As 7, Op 17 | B, D | PASS. B6-av-X-cx |
| B7 | X on an AVALON line and on the desk of a BB block. Make the AVALON fly, then the BB as well, then clear AVALON only | T, F, S | Free and listed once. Then tasked, counted once. Still tasked by the BB desk after AVALON is cleared | D2804, D1997 | Op 16 | B, D | PASS. B7-bb-only |
| B8 | Friday, no waves: X on an AVALON desk. Give X, and a man with nothing, AM leave. Take it off, give X whole-day leave. Then X on a BB row with no hours, AM leave again. **Then type the BB's hours, so it is the day's only wave** | T, F, L, S | Desk or blank BB: T unmoved, both men free all day with AM leave (reading c). Whole-day leave: L +1, off F. **With the hours typed both men are in no list: RECORD it, the two alike, not a FAIL (§7)** | D2858 | As 9, Op 18, new | B, D | PASS; last step RECORD, the two alike, filed [CREW-STRIP-HALF-DAY]. B8-hours-typed-strip |
| B9 | "+ Block" → pencil → "+ New", For wave BB; place it. An Empty block titled BB beside it. A man on each. Then a BB wave, ticked. Then an AVALON wave from a template of its own, and a day saved as a template and placed on another day | T, F | The BB template's desk is free until the BB flies. The block only named BB is a task throughout. Both templates' standby men read free | D2804, D1997 | As 10, new | B, D | PASS. B9-two-blocks |
| B10 | **Bad data.** In X's B and R boxes: "7", "25:90", "-", then the time the box shows again. BB with START only; END before START; START the same as END. B typed on an AVALON with nobody seated, its desk manned. X dropped twice on one desk row. ALL AVAIL on the desk | T, F, S, any note, the saved record | A refused time changes nothing. X free in every BB shape until it flies. B on the empty AVALON makes its desk man tasked. The second X is refused. ALL AVAIL moves no figure | D2858, D271, D1997 | new | B, D | PASS. B10-bad-* |
| B11 | X stands by on Thursday. From the Inputs page: AM leave, back to Edit Schedule after three seconds; delete it. A course filed there. Then a day of leave placed and approved for X on the Leave War | T, L, F, S on return, first frame | Each door gives what A8 and A9 give, with no reload | D2858, D1372 | new | B, D; the Inputs page door again at P | PASS, D and P. B11-war-approved-first-frame |
| B12 | Saturday: X on AVALON. An ALL AVAIL item on the Common Programme at 10:00, then at 20:00. Read its count and window before and after X is seated. The Leave War's available counts for the day, before and after. Then tick FLIES | ALL AVAIL's count, his OIL, the Leave War's counts, then T, F | 10:00: X counted. 20:00: X left out, as today (D2614, not a find). The Leave War's counts do not move. Only the tick moves T and F | D2858, D2614 | As 13, Op 23 | B, D | PASS. B12-aawin-* |
| P1 | **On the PC:** Friday, with X free, then tasked: the strip folded and open, and the ⓘ, at 402 and on a desktop started at 125% | Boxes measured | "N all day · +N …" keeps its line or wraps cleanly. The ⓘ's figures sit in one column. Folding moves no neighbour | none | new | the PC, P and D | PASS. One line at both sizes; two lines on the phone once a second wave and a night wave add their "+N", nothing cut |

**Set aside, each with its reason:**
- **As 14, CSV and PDF:** both are built from the flying lines and read nothing in `avail.ts` (R23). A walk could find nothing of this change.
- **As 13's Insights and OIL Earn:** neither reads these figures (R22), and the rule for when a standby row flies is not touched. The OIL an
  ALL AVAIL item gives does pass through `personBusy`, so it is kept, in B12.
- **As 6's View-only preview:** a known fault with its own item. The rest of As 6 is B3.
- **Op 23's "match the old build":** no old build is needed. B12 reads the Leave War before and after X is seated.

**Carried by tests, repeated cases only, each calling the calculation directly:** in `src/engine/figures-standby-free.test.ts`, R typed, the
tick and B typed giving the same answer; a cancelled seat, shift and desk row; AM leave on each of AVALON, BB, blank BB, the desk and an SC
SPARE; the Leave War's two questions answered as before. In `src/engine/rulesfirst-2-standby.test.ts`, W21.

## 6. The lessons of §7.11

| Lesson | Carried by, or why it cannot apply | Walker |
|---|---|---|
| 1 every state × every reading | A2 to A11, B6 to B8; each reads T, L, F, S and C | A, B |
| 2 a drag at ordinary speed | A12, slow and quick | A |
| 3 what tells him it happened, what is out of sight | A1 (the fold's arrow, the figures), A12 | A |
| 4 the page behind an open window | B4: the top bar works behind the ⓘ, and it must follow | B |
| 5 a box moved into sight | Cannot: nothing is moved into sight, no box added | none |
| 6 something handed to the phone | Cannot: no scroll, keyboard or bounce changed | none |
| 7 steered frame by frame | Cannot: no motion changed | none |
| 8 an approved drawing | Cannot: these figures have none, and no look changes | none |
| 9 lists measured, every kind of puck | P1; pilot, WSO and ground crew in A2, A11 | P1, A |
| 10 a page hidden and shown again | B11, B5; B11's phone half in WebKit | B |
| 11 a reading that depends on how much fits | Cannot: each figure is of its own day, never of what is in view | none |
| 12 every page a window opens from | A4, B1, B2: the ⓘ from all three | A, B |
| 13 a pinch part-way down | Cannot: no pinned part changed | none |
| 14 the keyboard walk's boxes | Cannot: no box added | none |
| 15 a bar over a scrolling area | Cannot: none changed | none |
| 16 after a refusal, type what the box shows | B10 | B |
| 17 what shows, hides or resizes a part | A1 presses the folds both ways, P1 measures | A, P1 |
| 18 print and download | Cannot: neither prints these figures (R23) | none |
| 19 a window over another, each way to close | A1, A4: the ⓘ over the board | A |
| 20 a gesture as a hand makes it | A12, the app's old drag. No gesture is new | A |
| 21 a test browser's touch is not his phone's | A12's finger drag: the sheet says his iPhone's own touch was not tried | A |
| 22 judged by what is drawn | A4: figures read from the picture | A |
| 23 what a tap should open, from the rulings | A1's two pucks side by side. No tap changed | A |
| 23b the layout lessons on every screen pictured | P1 | P1 |
| 24 against the top bar, to the page's foot | Cannot: nothing placed or measured there | none |
| 25 every place it can be put | A2 (front, rear, MAIN, SPARE, AVALON, BB), A3 ("+ add", a second row), B9 (templates), B10 (ALL AVAIL) | A, B |
| 26 what was under the finger stays there | A12 | A |
| 27 neighbours do not move | P1 | P1 |
| 28 on a phone, on screen before it is pressed | Every phone step: the "+ Wave" menu, the ⓘ, the strip | A, B |
| 29 the day turning | Cannot: the figures follow the day's date and never read today | none |
| 30 a picture within 100 ms of each tap | Every phone step | A, B |
| 31 a page fitted to the screen | Cannot: none changed | none |
| 32 a ruled word the build had to read | §1's readings (a), (b), (c), both sides in A2, A5, B8; B8's last line is the open one | A, B |
| 33 each line read as its reader | A4, A13: "Aircrew tasked", "Free all day", "all of them are under Available all day ↓", the crew list's hover words | A |

## 7. Before the walkers start: for the host

1. **B8's last line.** On a day whose only wave is a standby with hours, a man with half a day's leave is in no list, standing by or not.
   Older than this change and the same for every man, but it is the "falls out of every figure" the plan set out to end. Decide whether it
   is filed or fixed here. Until then it is recorded, not failed. **Decided: filed,** [CREW-STRIP-HALF-DAY]: it is
   the same for every man, and its cure is a new group he must see first.
2. **Prove the routes** (`docs/walk-scripts.md` §2): the FLIES chip on the phone board, "+ Alt Plan" and switching, the day template's
   placing, the leave on the Leave War. The labels here were read in the code, not on screen. **Done: all four
   proven in the running app before the walkers were sent.**
3. The note at the head of `src/engine/waves.ts` (§2). **Done (§11).**

## 8. Who walks what, where

Both start fresh, on high thinking (in the cloud it can be neither set nor read: write "not shown").

- **Walker A** (A1 to A13; phone first, then desktop; it alone signs off): **Claude's cloud, at once.** 50 to 60 minutes is over the
  15-minute line (D4370). WebKit for the phone's taps, the installed Chrome for A12's finger drag; if that will not work there, A12's phone
  half goes to the PC.
- **Walker B** (B1 to B12; desktop, with the phone halves named): **Claude's cloud, at once**, as every second walker of a high-risk walk
  (D4370). 40 to 50 minutes. It never signs off.
- **P1:** **his PC**, about 5 minutes, by the host or a fresh Opus: fit and exact looks stay there (D4370).
- A cloud start refused or failed: that walk on the PC, one at a time, the reason noted here.

| Walker | Where | Commit, bundle | Started, ended | Pass / fail / record / not done | Pictures |
|---|---|---|---|---|---|
| A | Claude's cloud, Opus 5.6 (its log's first line) | `7f7fc5e754`, index-DO1u51SM | 5:08 to 5:38 am | 13 / 0 / 0 / 0 | 598, counted |
| B | Claude's cloud, Opus 5.6 (its log's first line) | the same | 5:08 to 5:42 am | 12 / 0 / 1 (B8's last step) / 0 | 182, counted |
| P1 | the PC, a fresh Opus | the same build | before the two walks | 1 / 0 / 0 / 0 | in `P/` |

## 9. What the walk found, and each disposition

**No fault of this change.** Ten oddities were seen beside the scenarios. A fresh Opus reproduced all ten and compared the calculation before
and after the change (its scripts and pictures: `D:/raptor-work/537/job1/odd/`): none was caused or made worse by it.

| Seen | Disposition |
|---|---|
| A, O1: a standby man whose line flies is offered in a wave that overlaps his briefing | Older. Filed [STANDBY-FLIES-STRIP-START] |
| A, O2: on a phone, a third man is hard to add to a desk row by tap | Older, WebKit only. Added to [SANS-STANDBY-WALK-LEADS] (7) |
| A, O3: folded, two night waves read "+3 night · +23 night" | Older. Filed [CREW-STRIP-WAVES] |
| B1: the ALL AVAIL count waits until the typing leaves the section | Older. Filed [BOARD-COUNT-HELD] |
| B2: no warning for leave on a standby line | Not a fault: local leave may stand by (D605) |
| B3 and B6: a look back has no ⓘ on the board, and its crew list is today's | Older. Filed [LOOK-BACK-CREW-INFO] |
| B4: a wave with every line cancelled still cuts the strip | Older. Filed [CREW-STRIP-WAVES] |
| B5: a desk man with no hours is offered in the wave he is tasked by | Drafting only: such a day cannot be published (D2852) |
| B7: a press on the page closes the ⓘ | As built |
| B8: with one wave, a man on half a day's leave is in no list | Older, the same for every man. Filed [CREW-STRIP-HALF-DAY] |

The host opened four deciding pictures itself (the published Friday, its working draft, the ⓘ on View-only Sched, O1) and the kept ones below.
Lesson for §7.11: none, no fault got past the walk.

## 10. The reads

Three fresh readers of `acfc4fee4f`, blind to each other, to the walk and to this sheet (D4341):
- **Astra 1** (6.3, high; the saved and published record): PASS, no find.
- **Astra 2** (6.3, high; every route and refusal): PASS WITH FIXES. The new test's helper lost one of two BB waves; the engine note said the
  Leave War's question counts an SC SPARE, which it never did.
- **Opus** (high; who may act, his rulings, weakened tests): PASS WITH FIXES. The head comment of `waves.ts`; the agent's readings written as his
  ruling; no test held the screen. Security: nothing opens. Neither reworded test is weakened.

All real, all in notes and tests; none in the calculation.

**The last rounds, on the fixes alone:** the same three seats, fresh, read `2120941d7d`: PASS WITH FIXES each (the note's words on an SC MAIN, a desk
and SANS men; the drawn test read hidden ids, not the printed callsign). A fresh Astra and a fresh Opus read `6187a666fe`: PASS WITH FIXES each
(a test comment and a sentence said too much about D2614, now in [ALL-AVAIL-STANDBY]; the drawn test holds both who a puck stands for and the
callsign printed). No app code changed in any of them, no round found a fault in the calculation.

## 11. The fixes, and the re-walk

One commit, `2120941d7d`: the two notes corrected (the head of `waves.ts`; the engine note, his ruling now apart from the agent's readings), the
test helper keeps every band, and new cases: two BB bands, a cancelled row on a desk whose wave flies, an SC SPARE under both older questions, the
ALL AVAIL crowd through its real reader, and the drawn words of the ⓘ and the strip, open and folded. `avail.ts` and `html.ts` are as they were at
`acfc4fee4f`, so nothing on screen changed and nothing was walked again. The last blind round, on this commit alone: §10.

## 12. Break tests

Each fault put in by hand, seen red, taken out, the file then the same as before.

| Surface | Fault | Red |
|---|---|---|
| The ⓘ | the panel asks the old count | "Aircrew tasked" 41, not 40 (`figures-standby-drawn.test.ts`) |
| The strip, open and folded | the strip asks the old count | "Available all day" and the folded line, the same test |
| The strip's waves | standby hours close a wave again | the two BB bands and five older cases |
| The Leave War's questions | either one's default turned | the ALL AVAIL crowd's cases, the older default test |
| A standby desk that flies | its cancelled row counted | the new cancelled-desk case alone |

## 13. Errors seen

None from the app in any kept run. The walkers' and the PC look's early FAILs were their own scripts' mistakes, each run again whole.

## 14. The gates

On the PC, one file at a time: `figures-standby-free` 28, `figures-standby-drawn` 1; build, changed-code check and document check clean. GitHub's
run of the walked code: 26 passed, 4 skipped as not needed. Its run of the last push is read in pull request 1040. The two older tests reworded for D2858 (W21, and the crew list's D1120 test in
`src/ui/palette.test.ts`) keep every assertion they had, now named as the Leave War's question, and gain one for the day's figures: used to
describe a man standing by as tasked in the day's figures, now as free. His D2858 allows it (D4303).

## 15. What was not walked and why

Not walked: his iPhone's own touch (A12 runs in a test browser); a day published by an older build, which no press can make.

## 16. The closing lines

`Walk:` 25 scenarios by two fresh Opus walkers in Claude's cloud, 780 pictures, and a fit look on the PC: no fault of this change; five older ones filed.
`Not checked:` a finger drag on a real iPhone; a day published by an older version of the app.
`Docs:` the engine rules, the file map, the scheduler's rulings page. `docsize:` OK, every record accounted for.
