# The Leave War's phone grid blank after Approvals, and the double tap on "Open for bidding" — the evidence sheet (chat 642, begun 28 Dec 26)

Backlog item [LW-APPROVALS-PHONE-FLAKE]. Branch `claude/lw-approvals-phone-639`. Finished 29 Dec 26 by chat 648, one part stopped on and put to him: whose click it is where the browser names none (section 12).

## 1. The eight answers and the size of the check

| # | Does it touch… | Answer | Why |
|---|---|---|---|
| 1 | money, earned leave, counts | NO | it draws the grid and hears presses; no figure is worked out |
| 2 | the published record | NO | nothing of the schedule or its publishing |
| 3 | saved data | NO | nothing stored changes |
| 4 | a shared drawer | YES | one drawing engine serves the phone and the desktop grid and every jump to a day; one guard serves every window over the grid |
| 5 | a new gesture or mode | NO | no new control |
| 6 | a new surface | NO | |
| 7 | roles | NO | |
| 8 | the warning list | NO | |

The rule gives **WALK**. He asked for the full bug check (28 Dec 26), so it is done as **FULL**. The walk comes first, then the reads (§5's table: a WALK, or any doubt).

## 2. The causes (two fresh Fables, each blind)

**The blank grid: the app's fault, and not about Approvals** (the report: `D:/raptor-work/642/report-blank.md`; its recordings in `blank-work/`). Any jump to a month not drawn yet draws a window round it and scrolls there in the same step; the grid's note of "the months in view" is read just before that scroll, so it still names the months just left. Only the scroll's own event puts the note right. Where the drawing's next beat runs before that event, it throws the new months away and draws the old ones, then finds its mistake.
- **Who can meet it:** the recordings of 28 Dec (37 of 40) held the grid's scroll events back, which no phone does. With nothing held: Chromium 0 of 100 returns and 0 of about 290 month presses, slowed 4 times too; Playwright's WebKit (Safari's engine, its Windows build) 46 of 48 presses of a month not drawn, with the roster's groups folded, and 0 of 18 with the full roster. On a real iPhone: not known, likely enough.
- **Roads:** a month button, a request's dates on Approvals, Undo and Redo, a landing kept while Approvals was up, the bell's line (read, not pressed); on a desktop only while the year is still filling in. Not a period picked on the grid.
- **A second road, found on the way** (Chromium, nothing held, 8 of 8): a month not drawn pressed, then Approvals inside the redraw. The jump's scroll event reaches the grid once it is hidden, where its place reads as the year's start, so the hidden grid draws January; back on Grid the month stands blank for 46 to 117 ms (307 to 325 slowed 4 times).

**The double tap: the app's fault, and the test's too** (the report: `D:/raptor-work/642/report-tap.md`; the recordings beside it in `tap-work/`). The grid's guard kept its 0.6 s by a timer of the page and judged a click by when the page heard it, not by when the finger pressed. A slow device hears late: the timer has run, and the second tap opens the day behind. The same delay between a ✕'s lift and its click (over 1 s) armed no guard at all; and a tap made after the moment, his own, could be eaten.
- **Who can meet it:** a person on a phone or tablet about six times slower than his PC, by a plain double tap on the ✕ of a window that draws no shade: the day panel (2 of 12 at 6 times slower, 5 of 12 at 10), the number pad's Done, a move banner, the person window, the Calendar window, the slim Approvals bar. On "Open for bidding" itself a real double tap is always eaten by a second guard; only a second tap 0.5 to 0.6 s after the first gets through. Harm small: a window opens, nothing is saved.
- **The failed run on GitHub:** the test's own two reads of the page between its taps made them 0.7 s or more apart on a slow machine (reproduced, 1 of 8 at 5 times slower, 8 of 8 at 8).

## 3. What was built, and the failing tests first

**The blank grid** (`leavewar/ui/Matrix.tsx`). (a) Where a jump lands with its redraw, the view is read again right after its scroll: one line, no scroll written. (b) A scroll event that finds the grid hidden is not read: the grid's place is then 0, the year's start (the second road; the host's own design, not the report's).
- Failing first: `src/leavewar/ui/jump-view.test.tsx`, both red before. The second was red for the wrong reason at first (it did not wait for the grid to rest) and was mended before it was believed. Each mend taken out alone turns its own test red and no other; both in, 2 of 2.
- The 14 other Leave War unit files that scroll the grid: all passed. Types clean.
- Browser: `e2e/grid-jump-leavewar.spec.ts`, four tests, 12 of 12 on the mended app (three times each, his PC). Broken on purpose, twice each: without (a) the return and the month press red ("2027-10 drawn, no day in view", the recorded blank itself), 4 of 4; without (b) the second road red, 2 of 2; without the wake its own test red, 2 of 2; nothing else red in any.
- **A test replaced (D4503):** "on a phone the grid shown again after Approvals draws the month in view by itself (his picture, 28 Oct 26)" in `e2e/leavewar.spec.ts` looked once, after fixed waits. The return test in the new file walks the same road and asks more: a drawn day in view at every look. The wake it no longer held has its own test, on a desktop.
- **Safari's engine** (Playwright's WebKit as an iPhone, nothing held back, the roster folded, real builds side by side): before the mend 7 of 24 month presses lost their days after showing them, after it 0 of 24 (`D:/raptor-work/642/blank-work/wk-watch.mjs`). It is not his iPhone.
- **On GitHub's machines** (28 Dec, run 52310178058, no retries): the return, the month press and Approvals pressed as a month lands, each 40 of 40 at full speed and 40 of 40 slowed 3 times.
- **By real finger taps in Safari's engine, the host** (the roster folded, `D:/raptor-work/642/walk/host/calib.mjs`): the live app lost the days in 19 of 20 presses, the mended one in 0 of 40. Counted again with the PC quiet: 19 of 20, and 0 of 20. (Walker A, on a busy PC, saw 2 of 76 on the live app: his folded passes there prove little by themselves; on the way back from Approvals he saw the live app blank 4 of 5 times and the mended one never.)

**The double-tap guard, as first built, replaced on 29 Dec by the record below** (`leavewar/ui/Matrix.tsx` `guardGrid`; `ui/madeat.ts`). Its moment is asked of the press by the browser's own stamp, with no timer; a press counts as fresh while one of its own events is still being heard, however late. Every pass the guard gave stands (the report's table, checked line by line against the code).
- Failing first: `src/leavewar/ui/doubletap-busy.test.tsx`, 4 of its 5 red on the code before (run here), 5 of 5 green after. The fifth holds what must not change.
- The eight guard test files after the mend: 121 passed.
- Browser: three new tests, the page held busy at the chosen moment; red on the app before the mend in the investigator's run (not repeated here). Both guard files on the mended app, his PC, phone project: 36 passed, 0 failed (28 Dec, `D:/raptor-work/642/e2e-tap.log`).
- **A test that tells time another way (D4503):** `src/leavewar/ui/doubletap.test.tsx`, "a finger's second tap 0.5 s after the close…": it used to move only the page's timers; now it moves the page's clock too. It expects the same two answers at the same two times. No test's expected answer turned.
- **The browser tests' double tap** (`e2e/app.ts` `fingerDoubleTap`, both guard files): a finger's, 0.2 s apart by its own stamps, nothing read between. It first counted the lifts by the touch, and lost one on a busy machine (4 of 40 on GitHub, 19 of 160 watched): both taps heard before the window went, the second finger's `touchend` went to what was no longer on the page. It counts the pointer's lift now. Then all 36 tests of both files, 40 times at full speed and 40 slowed 3 times: 2,880 of 2,880 (run 52315603577, no retries).

**The double tap built again: one record of presses for the whole app** (29 Dec 26, `ui/presses.ts`; the plan's step 3). The reads showed the guard asking the wrong press when the second finger is down before the first tap's click is heard. The app now keeps its last presses, each with its number, place and time, and ties every click to its own; the grid's guard (`gridguard.ts`), the question cards (`AskCard.tsx`) and the text boxes' replayed press (`textedit.ts`) all ask it.
- **Whose design:** a first Fable's was built and read; the same fault still stood, so a fresh Opus and a fresh Astra each designed it blind (D4597) and Astra's was built. One Fable too many was asked on the way, found by the plan's own check and put right.
- Failing first: 21 breaks on the first build and 38 on the one that stands, each red; the seven points of its reads, each red first and each new line broken once; the small ones after them, each red first, by the host.
- A press the app refuses is now heard by everyone as taken away: a puck, a row or a window no longer stays in the air with no finger on it. A held row is put back by it, and only by its own finger's.

## 4. The roll-call

**The thing (1): the grid after a jump of its own.** Every road that moves it to a day ends in one place (`Matrix.tsx` `jumpTo`), so each has the mend. "Shows": once the day's month has shown, it stays. The marks are the walk's.

| # | The road, as he presses it | Can the month be one not drawn? | Works | What else is painted there | Walked |
|---|---|---|---|---|---|
| J1 | a month button, phone | YES | YES | the lit month; the pinned names | A1, A6, A8, A13 |
| J2 | a month button, desktop, while the year still fills in | YES | YES; DEC slides back, older | the same | A7, A8, A9 |
| J3 | a request's dates on Approvals | YES | YES; one road wrong in WebKit, older | the slim "Back to Approvals" bar, the day's ring | A3, A12 |
| J4 | Undo, the change on a month out of view | YES | YES | the ring | A4, A5 |
| J5 | Redo, the same | YES | YES | the ring | A4 |
| J6 | back from Approvals after another period was picked | YES, phone (his picture of 28 Oct 26) | YES | nothing | A1, A2 |
| J7 | back from Balances or the OIL tab, the same way | YES | YES | nothing | A1, A2, A14 |
| J8 | the bell's Leave War line | YES | YES | the ring | A3, B11 |
| J9 | a line of My leave, in his person window | YES | YES; the other period's line does nothing, older | the person window | A12, A14 |
| J10 | a clash's line | YES | YES | the day's window, opened | A12, a person with no row not done |
| J11 | a day of the under-manned list | YES | YES | the list closes; its guard | A12 |
| J12 | "Show" on the manning note | NO, it moves up the page, not along the days (its place in the walk: that it still does) | YES; a tap at 0.7 s stops it, older | the Manning rows | B8 |
| J13 | a period picked on the grid; a new period made; the first visit | NO, the months are drawn round the landing in the same step | YES; slides on opening, older | nothing | A2, A12 |
| J14 | the Leave War left for another page, a jump kept meanwhile, and back | YES | YES | nothing | A3, A4 |
| J15 | a month button while an entry is being moved | YES | YES | the move banner, the cells that take it | A10 |
| J16 | Approvals, Balances, OIL or another page pressed in the moment a month lands | YES, the second road | YES | the page over it | A1 |

**The thing (2): the second tap after a window's way out.** One guard (`guardGrid`), armed by every window over the grid through one door.

| # | The window, its way out | Second guard of its own? | Works | Walked |
|---|---|---|---|---|
| G1 | the day panel's ✕ | NO, this guard alone | YES | B1, B2, B3, B6, B7 |
| G2 | the number pad's Done | NO | YES | B4 |
| G3 | the move banner's Confirm and Cancel; the event's | NO | YES | B4, B5 |
| G4 | the person window's ✕ | NO | YES over the grid; NO over the page's top, older | B4, B13 |
| G5 | the Calendar window's ✕ (from ⚙) | NO | YES over the grid; NO over ⚙, older | B4 |
| G6 | the slim "Back to Approvals" bar's ✕ | NO | YES | B4, B10 |
| G7 | the one-day window; the drag window | YES | YES; Move pressed twice at 0.45 s NO, older | B4, B5, B6 |
| G8 | ⚙ Settings; the event window; the Events list; the Manning sheet; a counter's window; the OIL tracker; the event box | some | YES; Edit presets' ‹ NO, older | B4 |
| G9 | the Required rows' panel and rename form; the under-manned list; New period; Open for bidding | YES | YES; the under-manned list tapped outside NO, older | B4 |
| G10 | "Show ›" on the manning note (0.45 s, by any press) | NO | YES | B8 |
| G11 | what must still get through: a later tap on the spot, a quick tap elsewhere, a month button, the top bar, a key, a tap after a window closed by a key, a scroll or the grid itself | must not be eaten, because each is his own press | YES; 1 of 8 lost on a page slowed 6 times | B6, B7 |

**The thing (3), since 29 Dec: the one record of presses.** Every place that asks it: the grid's guard (G1 to G11); every question card and what stands behind it (`AskCard.tsx`, `DiscardCard.tsx`: Inputs, the board, Admin → Users, the Leave War's windows); the OIL question, the OIL list and its bar (`OilConfirm.tsx`, `OilDayList.tsx`, `OilLeftNote.tsx`); the day's list (`DayList.tsx`); the focus a sheet gives back (`sheetfocus.ts`); the schedule's text boxes (`textedit.ts`). Must NOT have it: the medical, upchit and document questions, the document viewer and the templates (guards of their own or none, older, [LW-DOUBLETAP-LEFTOVERS] 9); Admin → Users' Archive (chat 644's branch).

## 5. The walk's five sizing lines

1. **The type of change:** C (a gesture: what a second tap does) and a shared path drawn on every road that jumps the grid. Medium risk: many controls share both. No money, permission, published record or saved data.
2. **What only a walk could find:** whether each road and each window really ends in the two mended places; an order of presses nobody listed; a blank of 0.05 to 0.3 s in Safari's engine, which no unit test draws. Already held by tests: the landing's re-read and the hidden scroll event (`jump-view.test.tsx`, `e2e/grid-jump-leavewar.spec.ts`, 240 of 240 on GitHub, half of them slowed 3 times); the guard's rules (eight unit files, 121; both double-tap browser files).
3. **What the ledger says:** the guard's two earlier walks (11 and 15 Nov 26) took one walker each, 144 and 315 pictures, and a re-walk each, because the reads found windows and ways the first walk had not pressed. So every window and every road is named here.
4. **The walk chosen:** two fresh Opus side by side on the frozen build `977ebd21fc` (`index-BnlRoc12.js`): A the grid (15 scenarios), B the second tap (15), a plain-user round each (A on a phone, B on a desktop), about 90 minutes, an estimate. Beyond the required sizes: a phone on its side, 1024 and 768 wide by touch, 2560 wide. Each fault tried on `main` too. The orders: `raptor-port/docs/superpowers/briefs/2026-12-28-lw-grid-blank-walk-a.md` and `-b.md`; the two lists they come from beside them. Carried by a test, not walked again: 40 returns each way.
5. **After the walk:** its row in `raptor-port/docs/walk-ledger.md`. This job is walk first, so it is not one of the ten that need both checks counted under D4692 unless §5 of the order says so at the close.

**The lessons of the order's §7.11, checked once against the scenarios.** 1: A1, A2, A10, A13. 2, 20: A7, B6. 3: A10, B8. 4: B4. 5, 28: B9, A12. 6, 7, 21: his iPhone's look (the order of Safari's events, a real fling). 9, 15, 24: A13. 10, 46: A1, A2, A7. 11: A8. 12: A12, B4. 13, 26: A8. 14, 35, 36: B7. 17, 40: A6, A11. 19: B4, B12. 22, 30: the recorder; each phone tap's picture. 23, 32: B7, A2. 25: A12. 27: B9, B10. 29: B14. 31, 37: A8, A9. 44, 49, 54: B1, B2, B3, B6. 45, 52: A4, A7. 47: A11. 48: A6. 51: A7, B6. 55: B12. 56: B7. 57: A7. 59, 61: B4. 60: A10, B7. 63: B15. 66: A10.
Cannot apply: 8 (nothing new to see), 16, 38, 41 (no typed box or focus ring changed), 18 (no print), 23b, 33 (no words or layout), 34, 39 (no pinned part changed; A13 looks), 42, 43, 50, 53 (no saved-data guard or count), 58, 62 (rights cannot be taken away meanwhile today). Lessons 64, 65 and any past 66: to be read against the scenarios before the sheet is closed.

## 6. The orders walked

Two fresh Opus on the frozen build `977ebd21fc`, each fault tried on `main` too. Their reports whole: `D:/raptor-work/642/walk/report-a.md` and `report-b.md`.

**A, the grid** (Chromium and Safari's engine, phone and desktop; about 65 minutes):

| | Order | Result |
|---|---|---|
| A1 | October pressed, Approvals 13 to 593 ms later, back | right every time: 16, 7 slowed 4 times, 15 in Safari's engine; `main` blank on return 4 of 5 there |
| A2 | Approvals, 27 picked, 26 picked back, Grid; and by Balances | nothing lost, 12 of 12 |
| A3 | a request's dates; the bell's line | day at the names' edge, ringed, its row in view |
| A4, A5 | Undo and Redo, the change in view and out of view, and in the other period | right; in view, the screen stays still (D672) |
| A6 | 15 jumps an engine, groups folded and not | nothing lost |
| A7 | month then month, request then month, a month then his own finger or wheel | the last action wins, 0 of his scrolls undone |
| A8, A9 | DEC and SEP on a desktop, wide, slowed 4 and 10 times | SEP right; **DEC slides back, older** (section 14) |
| A10 | a month pressed while an entry is being moved | Move stays on, lands, one Undo |
| A11 | the phone turned, 6 turns an engine | in view, no blank; the first day ends behind the names, older |
| A12 | every other road of the roll-call | right, but for the two older faults of section 14 |
| A13 | the pinned dates against the grid, 12 jumps | out of step in 0 of about 160 frames each |
| A14, A15 | as Ranger; the records after a reload | right; the counts the same three times |

**B, the second tap** (phone, tablet widths, desktop; about 72 minutes):

| | Order | Result |
|---|---|---|
| B1, B2, B3 | a window's ✕ twice, 200 to 580 ms, full speed and slowed 4 and 6 times | opened nothing: 0 of 36, 0 of 6, 0 of 24; `main` slowed 6 times opened the day 9 of 12, 2 of 3, 2 of 4 |
| B4 | about 45 ways out of a window, once each | right over the grid; over ⚙ and MY LEAVE the second tap opens what stands there, older |
| B5 | Move twice | right at 200 ms; at about 450 ms the second press is taken as the landing, **older** |
| B6, B7 | what must still get through | 40 px away, another day, a month, the top bar, a key: all worked; the same spot 0.8 s later on a page slowed 6 times lost 1 of 8 (`main` 4 of 6) |
| B8 to B11 | "Show ›", a request's dates, "Back ▴", the bell's line, each twice | nothing decided; three older faults (section 14) |
| B12 to B15 | the Discard question, as Ranger, over midnight, the records | right |

The two plain-user rounds: 77 and 65 pictures, every everyday task worked; what they met is in section 14.

**The rebuilt double tap, walked again** (29 Dec 26, 07:40 to 08:27; one fresh Opus on the frozen build `fe1ea9860a`, `index-Tis_KjPt.js`, on his PC; order `2026-12-29-lw-press-record-walk.md`; report `D:/raptor-work/648/reports/walk-press.md`). In the busy runs the page heard the second press before the first one's click, the order that broke the old guard.

| | Order | Result |
|---|---|---|
| W1, W2, W6 | nine windows' ways out tapped twice, 80 to 550 ms, quick and busy; 20 px off | nothing opened, 8 of 8 each over eight windows; **Calendar's ✕ opens Settings, older** |
| W2 | his own tap 60 px off, on a page busy at the first press | lost, 56 of 56; `main` 21 of 21, **older** |
| W3, W4 | question cards answered twice: a counter, the day's list, a posting, Inputs, the OIL question, the board | one thing done each time; **Admin → Users' Archive twice opens the next row, older** |
| W5, W8 | the same spot again from 0.65 s on; another place at once | worked every time, Chromium and WebKit |
| W6b, W7 | Move, and Undo, each pressed twice | lands nothing; two steps back |
| W9, W10 | what was saved, after a reload; as Ranger | right |
| W11 | the Events list's ✕ twice, the bell under it | 0 of 28 opened it; `main` 6 of 6 on a busy page. To him (section 11) |

**What its reads changed, walked in Claude's cloud** (29 Dec 26, 10:05 to 10:40; one fresh Opus, thinking high; order `2026-12-29-lw-press-mend-walk.md`, held once by its check, mended, cleared; build `c73b433059`, `index-DSrxy2Kr.js`, against `main` `59926bcd74`; 296 pictures, count right, the deciding ones opened by the host).

| | Order | Result |
|---|---|---|
| PB | an ordinary round of the schedule, the board and the Leave War, desktop and phone | no word lost, no dead press but the known one on a puck, no puck or window left held |
| R1 | a button pressed from a text box, by mouse and finger; then slid off | acts at the first press, the word saved; slid off a day's button, nothing: right; **slid off a lit Undo, the caret goes, 7 of 7, older** (D4408) |
| R2 | the OIL list's and the holiday window's ways out, twice | one thing done each time |
| R3 | a question raised as a second finger lands on a puck, or on the grid | nothing lifted, 8 of 8; `main` picked the puck, 2 of 2 |
| R4 | a press off a question card, held 0.6 s, and on a busy page | the card closed, the button under it not pressed, 16 of 16 |
| R5 | the first walk's double taps again, on a busy page | nothing opened, answered or placed |
| R6 | his own next press at once, Chromium and WebKit | works; **two quick taps on two days: the second may press "Auto-approve" in the window that came up, 6 of 6, older** |
| R7 | what is saved, after a reload | 404 records, the same |

Two steps NOT DONE: a puck has no window to open; no second Delete could be brought under the first in the day's list. Faults 1 and 3 of its report repeated by the host on his PC (`D:/raptor-work/648/walk/host-cloudfinds.mjs`).

## 7. The cases carried by a test

| Case | Test | What it proves |
|---|---|---|
| 80 returns from Approvals, 80 month presses, 80 of Approvals pressed as a month lands, half of them slowed 3 times | `e2e/grid-jump-leavewar.spec.ts` on GitHub (run 52310178058) | 240 of 240: no look without a drawn day once the days show |
| each double tap 80 times, half of them slowed 3 times | both double-tap browser files on GitHub (run 52315603577) | 2,880 of 2,880 opened nothing |
| what each window's second tap meets: the grid's guard, or its press eaten as it lands | `e2e/app.ts` `secondTapMet`, asked in both files since 29 Dec 26 | the first tap closed the window and the second really met the guard |

## 8. The pictures

1,466, on D: `D:/raptor-work/642/walks/2026-12-28-lw-grid/a/` (464) and `b/` (1,002). Kept here, `kept/2026-12-28-lw-grid-blank/`:
- `double-tap-main.png` and `double-tap-new.png`: the day panel's ✕ tapped twice, 0.2 s apart, the page slowed 6 times. On the live app Cinch's Saturday opens; on the mended one nothing does.
- `back-from-approvals-new.png`: October back from Approvals, Safari's engine, whole.
- `dec-slides-back.png`: the older DEC fault, DEC pressed and the grid slid back to 24 Oct to 15 Dec.
- `everyday.png`: the grid after the plain-user round.
The blank itself lasts 0.05 to 0.3 s and is held by the recorder's counts, not by a picture.

**The two later walks:** about 580 on D, `D:/raptor-work/648/walks/2026-12-29-lw-presses/a/`, and the cloud walk's in `D:/raptor-work/648/walks/2026-12-29-lw-press-mend/`.

## 9. The break tests

| Taken out | Red | Green |
|---|---|---|
| the view read again at the landing | unit: the month press; browser: the return, the month press | the rest |
| the hidden grid's scroll event left unread | unit: the event heard hidden; browser: Approvals pressed as a month lands | the rest |
| the wake on being shown again (older code) | browser: the desktop's year | the rest |
| the first tap's click swallowed (browser, 29 Dec 26) | 33 of the 36 double-tap tests | the 3 that are no double tap |
| the grid's guard off for second taps | exactly the 15 tests whose second tap reaches the grid | the other 21 |
| no second click made | the same 15, and the day panel's › | the other 20 |
| the other eater off (`eatAnswerTwin`) | 16 of the 17 whose second press is eaten as it lands | the event box's Edit, which has a guard of its own |
| the roster's day cells hidden, the headings left; one striped cell shown | all 4 phone tests of the grid's jumps | the desktop's wake |
| OIL's ✕ closing to the Grid | the return, at its D1506 line | the other 4 |
| the wake | both wake tests, phone and desktop | the rest |
| the double-tap mend (the code before it) | 4 of 5 in `doubletap-busy.test.tsx`; the three new browser tests, by the investigator | the fifth |

**The record of presses (29 Dec):** 38 breaks on the build that stands, each red, listed with the test that caught it in `D:/raptor-work/648/reports/press-build2.md`; those of its mends in `press-mend.md`. The small mends after them: each test red before its line and green after.

## 10. Errors seen

None on either build in either walk. (A page crashed once, on the live app, in the host's own script with the PC full: not looked into.)

## 11. What was not walked, and why

From the two scenario lists, set aside before the walk:
- **The Calendar's offer to make a missing period, and the weekend-work warning's** (Astra 18): both open the same New period sheet and land by the same road as A12, which is walked.
- **Undo of an award, of a Required figure and of a day's class** (Astra 13, in part): all come back by the one landing; A4 drives it with a leave and with an event.
- **The Grades window and the document viewer over the Leave War:** each stops a second tap by a guard of its own, not changed here.
- **A guest's visit:** there is no guest view any more (D2239).

Not reachable here:
- **His own iPhone:** the order in which its Safari delivers a tap and a scroll, and a real flick of the finger. Safari's engine on a PC stands in for it; it is not the phone.

For him to say (no ruling found, or one that only says "may"):
- **The bell under the Events list's ✕,** a phone: the second quick tap no longer opens it. D1984 accepted that it "may" open. Recommended: leave as built.
- **The Calendar's ✕ tapped twice opens Settings** (older).
- **What Safari on his iPhone tells of a tap:** a page of six double taps, put up for him, https://claude.ai/artifact/5z4V9WAkWJXgCyswm7XLAS.

Not walked, held by tests alone:
- **Every small mend after `c73b433059`,** the commit the cloud walk pressed: a second tap heard late, an eaten tap's mouse press, three quick taps, a slid first finger, a finger taken away, and the redesign of whose click it is. No button, window or word changed with them.
- **`main` brought in on 29 Dec** (chat 647's shared inputs): its new cards stand on the same question card; GitHub's full check is the proof.

## 12. The reads

On `4e1af43064`, 29 Dec 26, each blind to the walk and to the other: one Astra and one fresh Opus (medium risk). Reports: `D:/raptor-work/642/read/astra-report.md`, `opus-report.md`.
- **Of this job, both reproduced in a failing test by the host:** the second finger down before the first tap's click is heard, on the ✕ (Opus, F3) or 20 px beside it (Astra, 5): the day could still open. A fresh Fable was given the cause and the redesign (D4340).
- **Of this job's tests, mended 29 Dec 26:** the double tap's helper could pass with the guard never asked (both readers), and the test that took the old one's place held less than it (both readers).
- **Older:** filed, [LW-GRID-LANDINGS] 7 and [LW-DOUBLETAP-LEFTOVERS] 8.

**The rebuilt double tap** (medium risk; each pair, an Astra and a fresh Opus, blind to the walks and to each other; the reports in `D:/raptor-work/648/read/`):
- **The first new build** (`astra-report.md`, `opus-report.md`): seven claims seen failing as tests by the host. Three were this job's, and the design was given up for the pair's.
- **The one that stands** (`astra2-report.md`, `opus2-report.md`): sound; seven points, all side effects or older, mended in `c73b433059`.
- **That mend** (`astra3-report.md`, `opus3-report.md`): a second tap heard a second late; an eaten tap's mouse press; a finger taken away ending another's drag. Mended in `79f2c0bd7d` and `ba9b7643e5`; the older ones filed.
- **Those** (`astra6-report.md`, `opus5-report.md`): three quick taps heard late; a first finger that slid a little; a second finger steering a held row. Mended in `bdef0ce195` and `33b9d2a49e`; the older ones filed.
- **The small ones after them** (`astra7-report.md`, `opus6-report.md`): three quick taps, the middle one a few pixels aside, still wrong: a line-by-line mend had failed three times, so a fresh Fable redesigned the guess, `owner()` (`reports/fable-owner.md`; 198 of 11,342 orders wrong before, none after).
- **That redesign, STOPPED ON** (`astra8-report.md`, `opus7-report.md`): both found an order it newly gets wrong. The host saw the Opus's fail as tests, one of them on a card's Delete: two taps about 0.7 s apart on a page busy over 0.6 s, a few pixels aside, where the browser names no click. Not patched again (D4597); put to him; the next round's order is `docs/superpowers/briefs/2026-12-29-lw-press-owner-redesign-brief.md`. **Against the live app:** its card fails 19 of these 22 card tests, this one 1.

## 13. The gate counts

**29 Dec 26, the record of presses.** On his PC, one file at a time: `presses` 43, `askcard-second-down-first` 21, `askcard-reshape` 27, `askcard-letgo-once` 4, `askcard-press-overlap` 2, `askcard-twofix-astra` 2, `doubletap-busy` 52, `gridguard` 12, `rowdrag` 38, `drag` 67; types and lint clean. GitHub's quick checks green on `79f2c0bd7d`, `38db8edf4d` and `bd2919f30a`. The same code with job 2 on top passed GitHub's full set at `79f2c0bd7d` (run 52430852280). `main` (chat 647's shared inputs) brought in on 29 Dec, 11:12. **The full check on the last commit is the pull request's own: read it there.**

## 14. What was found, and what became of each

| Find | What became of it |
|---|---|
| The guard judged a tap by when the page heard it | mended, above |
| A tap 0.9 s after a ✕ on a device about ten times slower, because the window still shows (4 of 4) | filed, [LW-GUARD-FROM-THE-DRAW] |
| A call of the guard that does not qualify takes a standing guard away: read in the code, no presses reach it | noted there |
| The walk: 7 older faults of the grid's landing (A) and 11 of the second tap (B), all on `main` too, each seen again by the host | filed with its ruling: [LW-GRID-LANDINGS], [LW-DOUBLETAP-LEFTOVERS] 8; the ones that break a ruling are the night's job 2 |
| A second finger down before the first tap's click is heard: the guard asked the wrong press (the reads) | mended: the record of presses (sections 3 and 12), walked, gone |
| The walks of 29 Dec: Calendar's ✕ over the gear; Admin → Users' Archive twice; his own tap 60 px off on a busy page | older: [LW-DOUBLETAP-LEFTOVERS] 8, his to decide; chat 644's branch; filed, 11 |
| What the reads of 29 Dec found and the build did not bring | filed, [LW-DOUBLETAP-LEFTOVERS] 9, 10, 12 and 13 |
| On a phone busy about half a second, the ✕ of the OIL tracker or Open for bidding tapped twice opens the bell's list (the tests' own trace, 29 Dec 26, the page held busy) | the Events list's is accepted (D1984); these two noted in [LW-DOUBLETAP-LEFTOVERS] 8 |

## 15. The gap his iPhone showed: a click that names its finger and calls itself a mouse's (chat 656, 29 Dec 26)

His choice: "fix the gap first". The change is `src/ui/presses.ts` alone (`bbc8b21b46`): a click that carries a finger's own number is that finger's, whatever kind it calls itself. The eight answers stand as in section 1: a shared path (4) YES, the rest NO: **WALK, medium risk, the walk first, then the two reads.**

**Failing first:** 11 tests in `presses.test.ts`, 1 in `askcard-second-down-first.test.tsx`, 1 in `msq-input-answers-double-tap.test.tsx`; then 56, 22 and 39 passed. The every-order test asks 13,788 more orders, named as his iPhone names them: 3,332 of 25,130 wrong before, none after. **Four breaks** of the new lines, each red.

**The stand-in for his iPhone, proved on both builds first** (`open({names: 'iphone'})` in `press-walk-lib.mjs`). His clicks carry the time the page hears them; left with Chromium's own time the older build passed, 0 wrong of 3, so the stand-in was too kind. Given his time: "Post out" tapped twice, 0.7 s apart and 4 px aside on a busy page, on a screen 568 by 240 where the question's Delete stands over that button: **before the fix the man was deleted with the question unread, 3 of 3; with it, 0 of 3** (`D:/raptor-work/656/walk/try2.mjs`). Where the second tap makes no click at all, as on his phone, neither build deletes.

**The walk's five sizing lines**
1. **The type of change:** C, a gesture (what a second tap does), on a path every window, question and text box shares.
2. **What only a walk could find:** a place that keeps its own memory of presses and never asks the record; what a tap he means meets after a second tap that made no click; a text box's own mouse press, which has no number. Held by tests: which press each click is given, in 25,130 orders.
3. **What the ledger says:** four walks of the double tap in this job alone, one or two walkers each, 15 to 72 minutes; each found older faults beside the change, and the reads found what no walk pressed.
4. **The walk chosen:** two fresh Opus side by side on his PC, 15 scenarios: A the questions, forms and text boxes (7), B the Leave War's windows, the grid and the lists (8), a plain-user round each (A on a phone, B on a desktop). About 45 minutes. Beyond phone and desktop: 568 by 240, 402 by 600, 1180 by 820 by touch, WebKit. The orders: `docs/superpowers/briefs/2026-12-29-lw-iphone-names-walk-a.md` and `-b.md`; the two blind lists they come from: `D:/raptor-work/656/read/design-astra.md`, `design-opus.md`. Nothing of either list was set aside. Carried by a test: the thousands of orders of taps at one spot.
5. **After the walk:** its row in the ledger. Walk first, so not one of D4692's ten unless its close says so.

**The lessons of the order's section 7.11, checked once.** 1: A1 (with and without the amber line, three screens). 2, 20: A5, B3. 3, 22, 30: each result's picture. 4: B1. 5, 28: A1. 6, 7, 21: his iPhone's look. 12, 19, 55: A1 to A4, B1, B7. 13: B3. 14, 59: the places that hear clicks for themselves, found by a search of the code; the three nobody had walked are B2. 25: B4. 35, 36: A2, in a real browser. 45, 49, 52, 54: A5, B1 (a tap after the time is up; a press that moves nothing). 51: B1, B5. 57: A4. 60: B3. 63: A3, A7, B8.
Cannot apply: 8, 9, 15, 23, 23b, 24, 27, 31, 33, 34, 37 to 41, 47 (nothing new to see, no layout, no words); 10, 11, 17, 18, 29, 32, 48 (no page left, no figure, no date, no print, no reading); 16, 26, 42 to 44, 46, 50, 53, 56, 58, 61, 62, 64 to 69 (no guard on saved data, count, right, waiting press or name changed: the change says only whose click it is).

**Walk A, done** (22:13 to 23:23 with the PC full and the app restarted between; 132 pictures, no page error; report `D:/raptor-work/656/walk/a/a-report.md`). **Nothing new; two older faults.** "Heard": the second press was made before the first click was heard.

| | Order | Result |
|---|---|---|
| PA | an ordinary round as Ranger and Saber, phone | no dead press, no lost word |
| A1 | "Post out" twice, three screens; the question's Delete twice; the calendar's today twice; Kestrel, 149's last admin | the question stood 36 of 36, all heard; one posting saved or one man deleted, nothing opened; Kestrel stays |
| A2 | a second tap with no click, then a text box, 0.3 to 8.6 s on | caret in and letters kept at the first tap, 28 of 28, 16 of 16, 15 of 15 |
| A3, A4 | a meeting for three; Admin → Users' rows; "Make an admin on 150" | one thing done each time, nothing pressed behind |
| A5 | held 0.9 s, then tapped | the lift acts once; the wanted tap 0.9 s on opens its day |
| A6 | a finger and a mouse, a resting finger | right, but for the two faults below |
| A7 | after a reload | as left |

- **The day panel's ✕ twice opens Settings** (a wide touch screen, a phone on its side): older, seen again by the host on both builds, 6 of 6 each; 0 of 3 where the second tap makes no click. Filed, [LW-DOUBLETAP-LEFTOVERS] 8.
- **A finger resting on a question's words, its Cancel clicked by a mouse, the finger lifted: what lay under the question is chosen** ("Overseas Sqn"): older, seen again by the host on both builds; two devices at once, nothing saved until "Post out". Accepted as it stands: the card's own note says two pointers at once are not covered, on purpose.

**Walk B, done** (22:10 to 23:30, the same pause between; 371 pictures, no page error; report `D:/raptor-work/656/walk/b/b-report.md`; the deciding pictures opened by the host). **Nothing new; four older faults.**

| | Order | Result |
|---|---|---|
| PB | an ordinary round, desktop, then phone | no dead press, no lost word |
| B1 | five windows' ways out twice, a day of the grid behind | 90 of 90 opened nothing, all heard; the same spot 0.8 s later worked 90 of 90; WebKit 15 of 15 |
| B2 | three small things a tap closes | **two older faults** (below); the ⋯ menu only closes, the second tap places LL, which stood under the finger throughout |
| B3 | Move twice; a second press held, slid, scrolled; swipe and pinch; a bid placed twice | nothing landed or opened unasked |
| B4 | quick taps he means: the number pad, Approve, Undo | each counts where the browser sends its click: 11 typed 24 of 24, five approved 18 of 18, Undo two steps 12 of 12 |
| B5 | Refuse four times; 18 months; ten taps on one day | refused once; 108 of 108; nothing stuck |
| B6 | In-time lines, the board's note, two text boxes | the word and the note kept; **two older faults** (below) |
| B7, B8 | by mouse; after a reload | right; as left |

- **The four, seen again by the host on both builds** and filed with their cure, [LW-DOUBLETAP-LEFTOVERS] 16: Approvals' "Pick dates…" closed by a double tap decides somebody's leave; a ☰ line under the open squadron list opens the next line's page (the only one met as his iPhone makes its taps, on a busy page); the board's ✓ twice opens the bell; an In-time line's ✕ twice takes two lines.
- **As his iPhone makes them, quick repeats on one spot count once** (11 typed fast gives 1; three quick Undos, one step): the phone's own, the same on both builds, and only his phone can show it.

**The two code reads, after the walk** (medium risk: one Astra, one fresh Opus, thinking high, each blind to the walks and to the other; on `src/` as at `bbc8b21b46`; reports `D:/raptor-work/656/read/code-astra-report.md`, `code-opus-report.md`). Every claim run by the host as a test, on this build and on the older record:
- **The Opus: the change sound.** One behaviour held by no test: added, it fails on the older record. Comments no longer true: corrected. Its two faults are the older ones the walk met, filed; the one it feared on his iPhone (a line's own Approve tapped twice under the open calendar) pressed by the host: nobody decided, 0 of 3 (`walk/host/pick.mjs`).
- **Astra: two claimed as new, both true as tests, neither one a person can meet.** A pen that uses one number again and again, on a browser whose clicks say mouse: no such device known; Chromium's own pen did it before too. A refused tap, another tap, then the refused one's text box again, all inside 0.6 s: one more tap needed, on Chromium phones before too. Two older ones by reading. All filed, [LW-DOUBLETAP-LEFTOVERS] 16. So nothing of the app changed after the walk but comments, and nothing is walked again.
- **D4597's stop was not met:** where a press has a number of its own, as his iPhone gives it, every click found its press.

**Gates of this part.** On his PC, one file at a time: `presses` 57, `doubletap-busy` 52, `askcard-second-down-first` 22, `msq-input-answers-double-tap` 39; types and the code check clean. GitHub's full check green on `bbc8b21b46` (run 52533419389), quick checks on the saves after it; **the last full check is the pull request's own: read it there.**

**Not checked:** a real iPhone on this build (his look: quick double taps); an iPad with its pen; WebKit but for ten scenarios; the older faults' cure (filed). **Guide:** no route needed, nothing new to press.
