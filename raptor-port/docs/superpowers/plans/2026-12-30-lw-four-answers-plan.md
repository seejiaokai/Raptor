# The Leave War: his four answers of 29 Dec 26, the plan (chat 666, 30 Dec 26)

Part of [LW-GRID-LANDINGS], on `claude/lw-landings-648`. HIGH risk: D4790 is a guard over windows that save leave. Written by an Opus from the code; to be read by Astra, then by a fresh Opus, one round each, before anything is built. Line numbers are of commit `19058179ee` and the uncommitted cure beside it.

Files it changes: raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/leavewar/ui/Sheet.tsx, raptor-port/src/leavewar/ui/FlyEdit.tsx, raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/ui/Chrome.tsx, raptor-port/src/leavewar/ui/DayPanel.tsx, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/WarSheet.tsx, raptor-port/src/leavewar/LeaveWarPage.tsx, raptor-port/src/leavewar/ui/reanchor.ts, raptor-port/src/leavewar/state/store.ts, raptor-port/src/ui/AskCard.tsx

Not touched: `ui/EventSheet.tsx` and `ui/keepbelow.ts` (chat 660's, pull request 1092).

## The rulings
D4790, D4791, D4792, D4793: open each full row first. Beside them: D262 (a quick tap elsewhere on the grid is his at once), D1985 (the same day tapped again after a press beside a window), D1984 (the bell under the Events list's ✕ is left alone), D4272 and D4062 (Delete, Approve all), D1177, D1266, D1449, D2158 (the ring), D1477 (a pressed month stays), D4503 (a test that turns round is named to him).

Open, not built either way until he answers: a mouse's click on a window just opened (D4790's open reading; built for a finger or a pen alone, the choice in one named line); the ring on the first open date in a year that does hold today (stays as it is); the day panel's ✕ over ⚙ (stays as it is).

## Step 1. D4790: a window just opened ignores a finger's tap
> **BEING REDESIGNED, 30 Dec 26.** Astra read steps 1 and 2 and said REDESIGN; a fresh Fable has them (D4340). What follows, to Step 3, is the first design, kept until the new one takes its place. Do not build from it.

**Today:** nothing asks how long a window has stood. `useSwapGuard` and `eatAnswerTwin` cover only one window in ANOTHER's place, and only within 24 px of the press before. A first window coming up over the grid is guarded by nothing.

**The design: one moment a window, asked of the press.**
1. `gridguard.ts` keeps, for each window's own element, when it was drawn and how many presses had gone down by then: `cameNow(el)`. The time is taken in the commit that draws it, and again at the next drawn frame, since he cannot aim at what he cannot see (as `eatAnswerTwin` does).
2. While any window is that new, one listener on the window, on the way down, hears a finger's or a pen's press. It refuses the press whole when what it lands on is inside a window that came less than `CAME_MS` = 500 ago, ANY place in it, not 24 px. The refusal is the app's own (`swallowRest` in `AskCard.tsx`, given out under a name), so its lift, its mouse press and its click reach nothing, no box takes the keys, and a swipe still scrolls.
3. A press ALREADY DOWN when the window came (a busy page) is refused at its click if that click falls inside the window, by the record of presses: `refuse(p, e => !insideNew(e.target))`. If its click falls on the grid beside the window it is his, as today (reading 2).
4. The time is asked of the press's own DOWN (`ageOf`), never of when the page heard it, nor kept by a timer. The half second is fixed from the drawing: an ignored tap does not lengthen it.
5. Never a key's, never a made-up click with no press (`pressOf` null), never a mouse's.

**Which windows (the roll-call; D4790 reading 1, "every Leave War window").**

| Window | Where the moment is noted |
|---|---|
| every `.bidsheet`: the one-day window, drag window, day's list, posted in and out, filed leave, OIL award, closed note, remarks, a man's window, Grades, Settings, Events, event, presets, Manning, counter, OIL tracker and its settings, Open for bidding, Required and its rename, New period | `Sheet.tsx`, once, in the wrapper all are made of; a window whose `testid` changes in place (event to presets) counts as new |
| the number pad and the desktop's figure box | `FlyEdit.tsx` |
| the event box | `Matrix.tsx`, where it is drawn |
| the two move banners | `Matrix.tsx` |
| the under-manned list; the Legend | `Chrome.tsx` |
| the day panel | `DayPanel.tsx` (its host) |
| "Back to Approvals" bar | `ApprovalsPage.tsx` |
| the scheduler's Calendar, opened over the war | `LeaveWarPage.tsx`, only while the Leave War is the page on screen |
| a question card | must not: `AskCard.tsx` has its own rule for the press that raised it (D4347) |
| a name's quals box, a figure's working | must not: nothing in them to press |

A test walks this table: each kind opened, tapped at once (nothing), tapped after the half second (works).

**What must stay:** the second tap on a day BESIDE the window (D262, D1985); Undo pressed twice with a window changing at the first; the guards that stand (`SECOND_MS`, `useSwapGuard`, `useCameUnderFinger`), none taken out here, since each also covers what is not a window.

**Rejected:** eating every tap for half a second after any press on the grid (drops his own next day, D262); `pointer-events: none` on the new window (the tap would reach the day behind it); widening the 24 px of `eatAnswerTwin` (it is the question cards' too).

## Step 2. D4791: the Calendar's ✕ pressed twice never opens Settings
In `LeaveWarPage.tsx`, where the Calendar's going is already heard (`daysUp`): as it goes, with the Leave War on screen and by a press, the app's one second-tap rule is armed with nothing spared (`eatAnswerTwin(() => false)`), so a second tap within 24 px and half a second of the drawing presses nothing. The grid's own guard stays as it is. Nothing changes for the Events list's ✕ (D1984) or the day panel's (open).

## Step 3. D4792: a fold or Manning leaves the days where he put them
*(Put right after Astra's read, 30 Dec 26.)*

**Today:** a landing of the grid's own is made again after every redraw (`landAgain`). A grid that is HIS is held only when its row set or months change (`anchorRef`), never at a fold or at Manning; and what is held is let slip by up to a pixel, which adds up.

**The design: his place is kept as a landing is.**
1. `reanchor.ts`: `HisPlace { date, off, at }`. `date`: the first WHOLE dated day between the edge of the names and balances and the right edge, never a placeholder; where none is whole, the day that stands across the edge. `off`: how far its left side stands from that edge. `at`: where the grid's own last write left the scroll, read back after the write.
2. **What brings it in is the committed change itself, never a flag set by a press:** the set of folded groups, or whether the Manning rows are drawn (`countsOpen`, or arranging as an admin), differs from the last commit's. So every road counts: the heading, the Manning button, "Show ›", a bid that opens the rows by itself, a preference put back. A press that was refused changes nothing and brings nothing.
3. It is read as that redraw BEGINS, from the old grid, beside `beganRef`, only where the grid is his or has no landing, and only where the note does not already stand (he has scrolled since, by the test `leftTheLanding` makes).
4. In the commit, after the days are measured again, the day is put back at `off`, worked out from the note each time, rounded on the screen's own dots. Ten folds err by one dot at most, not ten.
5. **One winner in each redraw, in this order:** a day or a month newly asked for; a landing the page still owns (`landAgain`); his place, at a fold or Manning; else the older anchor, as today. Where his place wins, the older anchor and its column shift are dropped in the same step, also when the write must wait for the finger.
6. **It lives through the redraws its own fold brings** (the figure rows that redraw themselves, the months and rows then read again), and through them alone. A resize, a zoom or pinch, another period or squadron, a jump, a sideways move of his drops it. `again` serves both a resize and the figure rows today: it must be told which.
7. **Under a finger or in a coast nothing is written: it is owed,** and paid where a landing is given back. `landAgain` leaves at once where the grid is his, so it cannot pay this: the giving back pays it by name. A sideways move, a second finger or a takeover by the browser cancels the debt. Before it is paid the grid must still be shown and on the same period.
8. **The two ends, and a period that fits whole:** the day goes as near to `off` as the scroll allows. The note keeps the place he chose, so unfolding gives it back, unless he has scrolled since.
9. After the write, the lit month, the names' copy and the bottom bar are read again (`readPlace`), and the scroll event it raises is known for the grid's own.

**Rejected:** adding `folded` to the anchor's dependencies: it would hold each fold, but let up to a pixel go each time, and skips a touch screen.

## Step 4. D4793: the ring only in a period that holds today
*(Put right after Astra's read, 30 Dec 26.)*

1. `store.ts`: one more fact beside `focusDate`: `focusOwn`, **who chose the day**, written every time the day is written, also where the day itself does not change.
   - The page's own: `warFocus` (a period picked, one that takes the place of a period gone, one put back by Undo), `LeaveWarPage`'s first landing, `initStore` with `keepListeners`, `dayTurned`, and New period's `focusDay(start)` (`WarSheet.tsx`), which else rings 1 January of the period just made.
   - Asked for: every other `focusDay`: the bell and Approvals' dates (`ringCell`), the under-manned list, a clash line, a line of My leave, an Undo or a Redo that names a day.
   - A step refused or taken back puts it back with the other focus fields.
2. `Matrix.tsx`, both drawings of the date row: the ring stands on `focusDate` unless it is the page's own and today lies outside the period on screen, its first and last day counted in (the period itself, not the year: reading 2).
3. `dayTurned`: **only the page's own day moves at midnight.** One asked for stays, though it was today's date; the days are drawn again all the same. It compares who chose the day, no longer the dates: a stretch of open dates changed since would make them differ.
4. The day itself is unchanged: where the grid lands, the year in the corner and what is drawn all still go by it. The six-second ring on a man's cell (D1449) is another thing and is not touched.

## Tests first, each seen to fail
- **Step 1:** Saber's day, then a second day whose tap falls on Auto-approve: it stays on. A leave button under the finger: nothing placed. A box under the finger: no keys. The day behind: not opened. The same on a page busy 0.7 s, the press already down as the window comes. At 0.6 s the tap works. A mouse's click at once works. A tap beside the window works. The table above, window by window.
- **Step 2:** ✕ twice: no Settings; ✕, then ⚙ after 0.6 s: Settings; the Calendar closed on the Inputs page: nothing armed.
- **Step 3:** a browser test (`e2e/grid-jump-leavewar.spec.ts`), PC (at 100% and 125%) and phone: a day standing across the names' edge and a known first whole day; scroll, fold and unfold three groups again and again, Manning in and out by each road: the same day at the same distance from the names after EVERY press, within one screen dot, and the group truly folded. The same at both ends of the year, and in a period that fits whole. A finger down as the fold comes, then still, then sideways. A resize in between: today's behaviour. In jsdom, the decisions alone (`reanchor.test.ts`).
- **Step 4:** each road in the two lists, in a period with and without today; a short period (JAN - MAR); the open dates of a later year; an ordinary midnight and a New Year's, each with the page's own day and with the very same date asked for; a squadron change; an Undo; a refused step.

**From step 3 and 4, to be named to him (D4503):** `landing.test.tsx`, three that say a fold writes nothing once the grid is his (about lines 481, 521 and 586): a fold may now write, to keep his day; that nothing is written under a finger or after a takeover stays. `e2e/grid-jump-leavewar.spec.ts` (about line 387): the same day at the same place, no longer the same scroll figure. `dayclock.test.ts` (about lines 26 and 69): its day is marked as the page's own, with a twin that asks for the same date and stays.

**Tests that will ask something else, to be named to him (D4503):** those that tap a window by a finger the moment it opens (candidates: `doubletap*.test.tsx`, `daylist-double-tap`, `m4list`, `deletewhy`, `holdsheet`, `oiltracker`, `flytype`, and the `.tap()` calls of the phone browser tests). Each is given the half second he would take, never a weaker answer; the builder lists each with what it asked before.

## Risks for the readers to press on
- A window that opens by itself under a finger already scrolling: is a swipe still a swipe?
- Safari's engine, which calls a finger's click a mouse's.
- A window reused by React for another man or another day without a new element: is it new?
- Two windows coming together; a window that goes and comes back within the half second.
- A figure row that redraws itself after a fold (`FlyRows`, `onArchiveChange`), outside the grid's own commit.
- Speed: the note of his place costs about ten box reads at a fold, nothing at a scroll; the press listener stands only while a window is new.

## After the build
Its own tests, a fresh pair of reads with the rest of the branch (two Astras and one Opus, high risk), the walk of part B and the mends in Claude's cloud, GitHub's full check, then his look.
