# The Leave War: his four answers of 29 Dec 26, the plan (chat 666, 30 Dec 26)

Part of [LW-GRID-LANDINGS], on `claude/lw-landings-648`. HIGH risk: D4790 is a guard over windows that save leave. Read by Astra (steps 1 and 2 REDESIGN, 3 and 4 changed), then, redesigned, by a fresh Opus (BUILD WITH THESE CHANGES, all four; every change is in the text below). Ready to build. Line numbers are approximate.

Files it changes: raptor-port/src/ui/opened.ts, raptor-port/src/ui/presses.ts, raptor-port/src/ui/sheetfocus.ts, raptor-port/src/leavewar/ui/Sheet.tsx, raptor-port/src/leavewar/ui/FlyEdit.tsx, raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/LeaveWarPage.tsx, raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/leavewar/ui/reanchor.ts, raptor-port/src/leavewar/state/store.ts, raptor-port/src/leavewar/ui/WarSheet.tsx

Not touched: `ui/EventSheet.tsx` and `ui/keepbelow.ts` (chat 660's, pull request 1092); `ui/AskCard.tsx`; the files of "Pick dates…" (`ApprovalsPage.tsx`, `apprmotion.ts`, `apprnote.ts`, `useCameUnderFinger`), built beside this.

**How it came to be:** the first design of steps 1 and 2 was read by Astra, who said REDESIGN; a fresh Fable designed them again (D4340) and tried it in a copy (`TRIAL.patch` beside this plan in a reader's copy; `D:/raptor-work/666/opened-trial.patch`). Steps 3 and 4 were put right after the same read.

## The rulings
D4790, D4791, D4792, D4793: open each full row first. Beside them: D4790's own reading (2) (a tap on the grid still showing beside the window does what it does today), D1985 (the same day tapped again after a press beside a window), D1984 (the bell under the Events list's ✕ is left alone), D4272 and D4062 (Delete, Approve all), D1177, D1266, D1449, D2158 (the ring), D1477 (a pressed month stays), D4503 (a test that turns round is named to him). **D3287 and D3292** (the first press on a question in front does what it landed on), narrowed by D4790 over the Leave War for a question's first half second.

Open, not built either way until he answers: a mouse's click on a window just opened (D4790's open reading; built for a finger or a pen alone, the choice in one named line); the ring on the first open date in a year that does hold today (stays as it is); the day panel's ✕ over ⚙ (stays as it is); the number pad and the desktop's figure box (step 1, below: left exactly as they are today, one line to change when he answers).

## Step 1. D4790: a window just opened ignores a finger's tap
**The cause:** every guard against a tap he did not mean is armed by the press that CHANGED something, knows only a small place round that press, and must be remembered at every new cause. Nothing keeps the one fact that decides it, on the side of what gets pressed: since when could he see it?

**The rule: a finger's or a pen's press may press a thing only if the press BEGAN half a second or more after he could first see every window that thing stands in.**
1. **"Began"** is the press's own down by the browser's stamp, or its number where it was already down as the window came. When the page hears its lift or its click changes nothing.
2. **"Could first see"** is two frames after the commit that draws the window; until then every press is too soon. Nothing a press does moves it, so an ignored tap never makes it longer.
3. **The refusal is the press record's own** (`presses.ts refuse`, by number). A press begun in a too-new window is refused whole, and its down is kept from the page (a new small `unheard`, which says nothing about whether a click will come). One begun elsewhere, or already under way, is refused only where its lift, its mouse press or its click falls in a too-new window; beside the window it does what it does today. No other press is touched, no touch event is stopped: a swipe scrolls, and whoever heard a press go down hears its end.
4. **Who knows what is up:** `ui/sheetfocus.ts`, the one Escape list everything that opens must join, which `testing/escape-checker.ts` already fails a window for leaving out. The moment is noted there, once, so a window written tomorrow is covered with nothing said.
5. **`src/ui/opened.ts` (new)** holds the whole rule: `CAME_MS = 500`; `REACHES`, the one line that leaves a mouse out (his open question); `HOLDS`, only while the Leave War is the page on screen; `NOT_A_WINDOW`, what the app's table of standing things (`ui/layers.ts STANDS`) holds that is no window, each with its reason, so a thing added to the table is a window until somebody says why not; `joined`, `openedAgain`, `sightChanged`, `useCame`; one listener for a press's down, after the press record's own.

**What counts as opened:** joining the list; a sheet whose `testid` or `label` changes where it stands (`Sheet.tsx`, one effect: an event and its presets, the OIL tracker and its settings, the one-day window turned posting form); a kept window shown again (the page coming on screen; Grid, Approvals and Balances changing places). Never an ordinary redraw.

**The roll-call:**

| What | D4790 reaches it? | Where it is said |
|---|---|---|
| every sheet; the day panel; the event box; the under-manned list; the Legend; the Calendar and its two forms ("Every …", a holiday); the document viewer (each opening, not its arrows); the OIL, upchit, medical and document questions, the dark round them included; the OIL list after a save | yes | by joining the list, nothing said |
| the number pad, the desktop's figure box | **not built: left exactly as today until he answers** (no refusal of any kind) | `FlyEdit.tsx`: one name for them all, `same: 'figure'`; `opened.ts` leaves that name out, on one line with its reason |
| the two move banners | yes | `Matrix.tsx`, `useCame` |
| the "Back to Approvals" bar | yes | `LeaveWarPage.tsx`, `useCame` |
| question cards | no: their own rule (D3225, D3286) | `opened.ts`, with its reason |
| menus, date and other pickers | no: not windows (D641's reading 2) | the same |
| the bell's list | no: the top bar stays pressable (D1984) | the same |
| a note (the Manning note with its "Show ›" too), a name's quals box, a figure's working | no: not windows, and each its own rule | the same |
| the Input window and what it raises (its OIL question), the Changes and ALL AVAIL windows, where they stand over the Leave War | yes, there alone (`HOLDS`) | by joining the list |

**Why the pad is not built:** that D4790 holds for every Leave War window is the agent's reading (1), and a pad is not like the others: it takes a run of presses, and its first digit starts the figure afresh (`FlyEdit.tsx`, `fresh`), so with half a second an ignored 1 and a 2 that counts save 2 where he typed 12. Without it, the second of two quick taps on the grid can type a digit on a pad just come, as today. Which of the two is his to decide: READING, OPEN on D4790's row, put to him in the morning.

**The guards that stand** keep their times and places; none is taken out. `useSwapGuard` is still needed for a mouse's double click. Two refusals of one press add up.

**Weighed and left:** a note in each window with a listener while it is new (a tap made early and heard late gets through; another finger's lift can be eaten); an identity supplied by each feature (a window nobody listed is silently unguarded); the new window untouchable by a stylesheet rule (the tap falls through to the day behind; the pad goes dead at every ›).

**What it cannot cover:** a click heard over 8 s after its press, or with 16 presses waiting; a browser that names no click, where a refused tap made none and another follows at the same place within 0.6 s (that one is refused too); a drag of a new window's title begun in its first half second (ignored, by 3); a question card already up behind a window just come: the ignored tap still counts as a press off the card and closes it (`AskCard.tsx useOffCard` listens on the window; no presses known today). Never `stopImmediatePropagation` for it: the pinch counts its fingers on the window too (`select.ts`).

## Step 2. D4791: the Calendar's ✕ pressed twice never opens Settings
The grid's guard (`gridguard.ts`) already knows "a window was closed by a press inside it", with every right exception: not by a key, not by a tap outside, not a window that went by itself. Only where it stops the second tap was the grid alone. One table line is added, `UNDER = [['.dayswin', '#page-leavewar']]`: under the Calendar window, anything of the Leave War's own page, the month buttons too, for his words are that the second tap "does nothing" (on a phone the Calendar stands still while the page's top scrolls away behind it, so what lies under its ✕ is ⚙, My leave, the Legend or a month). The app's top bar stays pressable (D1984). There the second press is stopped by the same moment, within the same 32 px, and anywhere inside where the pressed ✕ lay (the ✕ is 44 px on a phone); the ✕'s box is read once, at the click inside the Calendar. The day panel's ✕ is one more line when he answers.

## Step 3. D4792: a fold or Manning leaves the days where he put them
*(Put right after Astra's read, 30 Dec 26.)*

**Today:** a landing of the grid's own is made again after every redraw (`landAgain`). A grid that is HIS is held only when its row set or months change (`anchorRef`), never at a fold or at Manning; and what is held is let slip by up to a pixel, which adds up.

**The design: his place is kept as a landing is.**
1. `reanchor.ts`: `HisPlace { date, off, at }`. `date`: the first WHOLE dated day between the edge of the names and balances and the right edge (whole to within 1 px, as `anchorNow` has it: at 125% a day landed at the names can stand a fraction under them), never a placeholder; where none is whole, the day that stands across the edge. `off`: how far its left side stands from that edge. `at`: where the scroll stood at the end of the last commit that kept the note, **written or owed**.
2. **What brings it in is the committed change itself, never a flag set by a press:** the set of folded groups, or whether the Manning rows are drawn (`countsOpen`, or arranging as an admin), differs from the last commit's. So every road counts: the heading, the Manning button, "Show ›", a bid that opens the rows by itself, a preference put back. A press that was refused changes nothing and brings nothing.
3. It is read as that redraw BEGINS, from the old grid, beside `beganRef`, wherever **no landing stands for the place the grid is at now** (`!standsAt(scrollLeft)`, none kept or coming) and the grid is shown, and only where the note does not already stand (`leftTheLanding`). Not "only where the grid is his": that is set by a scroll's event, which may still be on its way (the arrow keys, Tab).
4. In the commit, after the days are measured again, the day is put back at `off`, worked out from the note each time, rounded on the screen's own dots. Ten folds err by one dot at most, not ten.
5. **One winner in each redraw, in this order:** a day or a month newly asked for; a landing the page still owns (`landAgain`); his place, at a fold or Manning; else the older anchor, as today. Where his place wins, the older anchor and its column shift are dropped in the same step, also when the write must wait for the finger.
6. **The note stands until** the grid leaves the place its last commit left it (`leftTheLanding`), or a zoom, a pinch, another period or squadron, a jump, or the grid hidden ends it. It is dropped at his own scroll, wheel or finger, never by `landAgain`. **While it stands, every redraw that measures the days puts the day back, whatever brought that redraw** (a bid that widens a day, a figure row, the months read again), as a landing that stands is made again. It never asks what a redraw was for, so `again` needs to be told nothing. **A resize drops nothing:** the day goes back at `off`, or as near as the scroll allows.
7. **Under a finger or in a coast nothing is written: it is owed,** and paid where a landing is given back. An owed note stands, and is never read again, while the grid is where the last commit left it. `landAgain` leaves at once where the grid is his, so it cannot pay this: the giving back pays it by name. After a takeover by the browser (`taken()`, which gives back at once though the scroll is only starting) the coast's wait runs before anything of his place is written. A sideways move or a second finger cancels the debt. Before it is paid the grid must still be shown and on the same period.
8. **The two ends, and a period that fits whole:** the day goes as near to `off` as the scroll allows. The note keeps the place he chose, so unfolding gives it back, unless he has scrolled since.
9. After the write, the lit month, the names' copy and the bottom bar are read again (`readPlace`), and the scroll event it raises is known for the grid's own.

**Rejected:** adding `folded` to the anchor's dependencies: it would hold each fold, but let up to a pixel go each time, and skips a touch screen. **Left as it is:** Rearrange, which widens the names' column: with Manning folded it counts as Manning drawn, with Manning open it does not.

## Step 4. D4793: the ring only in a period that holds today
*(Put right after Astra's read, 30 Dec 26.)*

1. `store.ts`: one more fact beside `focusDate`: `focusOwn`, **who chose the day**, written every time the day is written, also where the day itself does not change.
   - The page's own: `warFocus` (a period picked, one that takes the place of a period gone, one put back by Undo), `LeaveWarPage`'s first landing, `initStore` with `keepListeners`, `dayTurned`, and New period's `focusDay(start)` (`WarSheet.tsx`), which else rings 1 January of the period just made.
   - Asked for: every other `focusDay`: the bell and Approvals' dates (`ringCell`), the under-manned list, a clash line, a line of My leave, an Undo or a Redo that names a day.
   - A step refused or taken back puts it back with the other focus fields.
2. `Matrix.tsx`, both drawings of the date row: the ring stands on `focusDate` unless it is the page's own and today lies outside the period on screen, its first and last day counted in (the period itself, not the year: reading 2).
3. `dayTurned` keeps D1266 as it is (D4793: "the ring's move at midnight stays as D1266 says"): the mark moves where it is the page's own, **or** stands where the page would have landed for the old day, whoever asked for it, as now. What it writes is always the page's own. So a stretch of open dates changed since no longer leaves the page's own mark behind, and 31 December asked for loses its ring at New Year in place of ringing 1 January.
4. The day itself is unchanged: where the grid lands, the year in the corner and what is drawn all still go by it. The six-second ring on a man's cell (D1449) is another thing and is not touched.
5. **Left as it is:** a new period made to hold today is ringed on its first day until midnight; it needs that no period holds today, which nobody can meet now.

## Tests first, each seen to fail
- **Steps 1 and 2:** `src/leavewar/justopened.test.tsx` from the trial, 61 tests on a clock of their own: on today's code 46 fail and 15, the ones that hold what he means, pass; and `src/ui/opened.test.ts`, which holds the list of what is no window to the app's own table. Pressed as a finger with Chromium's click, with his iPhone's, with a click that names nobody, and as a pen. **Added after the read:** a Required cell, then 1 at 0.3 s and 2 at 0.5 s: the figure reads 12 (as today, held so until he answers); the second tap on the Calendar's ✕ over My leave, the Legend and a month button does nothing, and over the top bar's bell does what it does today.
- **Step 3, in jsdom** (`landing.test.tsx` states a layout, a finger, a coast, the browser's own clamp and a man whose row widens the days): his scroll, then three groups folded and unfolded, each off by under a pixel: no drift; a bid that widens a day between two folds: the day stays; a finger down, a fold, a figure row redrawn, the lift: the day comes back; two folds before the lift; a takeover, then a fold in its coast; arrow keys, then a fold before the scroll is heard; a resize between a fold and an unfold at the year's end: his place comes back. The decisions alone in `reanchor.test.ts`.
- **Step 3, in a browser** (`e2e/grid-jump-leavewar.spec.ts`): PC at 100%, PC STARTED at 125% (as `leavewar.spec.ts` does, never an emulated scale) and phone: scroll, fold and unfold three groups again and again, Manning in and out by each road: the same day at the same distance from the names after EVERY press, within one screen dot on a PC and 1.1 px on the emulated phone, which keeps its scroll in whole pixels. Both ends of the year, and a period that fits whole.
- **Step 4:** each road in the two lists, in a period with and without today; a short period (JAN - MAR); the open dates of a later year; an ordinary midnight and a New Year's, each with the page's own day and with the very same date asked for (both move at an ordinary midnight, as today); a squadron change; an Undo; a refused step.

**From step 3 and 4, to be named to him (D4503):** `landing.test.tsx`, three that say a fold writes nothing once the grid is his (about lines 481, 521 and 586): a fold may now write, to keep his day. What stays: nothing is written while a finger is down or a coast runs, and a takeover never brings the OLD landing back (1 March does not return to the names); the narrower window still leaves his first day. `e2e/grid-jump-leavewar.spec.ts` (about line 387): the same day at the same place, no longer the same scroll figure. `dayclock.test.ts` asks for no other answer.

**From steps 1 and 2, to be named to him (D4503), two:** `doubletap-windows.test.tsx`, Settings → ＋ Counter and the event box's Edit: the new window's button pressed at once used to answer; it now answers after half a second. (`doubletap-more.test.tsx`'s digit tapped as the pad opens keeps its answer.) **Set-ups given the half second, their questions unchanged:** about 80 places in `doubletap`, `doubletap-windows`, `doubletap-more` and `daylist-double-tap`, each after an opening and never between the two taps under test; more in the files that press a window by a finger (the builder lists them), and in the phone browser tests. There an ignored tap is gone for good, so waiting for what it should bring never ends, and tapping again flips a switch back: each opening is followed by one helper in `e2e/app.ts`, beside `afterTheMoment`, that waits on the page's own clock from the window's first frame.

## The breaks that must turn them red
`CAME_MS` 0; judged by when it is heard; the press's number dropped; no wait for the frame; `same`, `openedAgain`, `sightChanged` and `useCame` taken out, one each; the pad given `CAME_MS`; the UNDER line emptied, and back to ⚙ alone; the ✕'s box not kept. The note read afresh at each fold; the 1 px let go kept; the older anchor run as well; `at` left empty when owed; the debt not paid by name; dropped at a resize; paid at folds only. One of the page's own roads left unmarked; the year used for the period; the last day left out; midnight's write marked as asked for.

## Risks for the readers to press on
- A swipe, a pinch, a hold or a drag that begins on, or passes into, a window just come.
- Two windows coming together; one that goes and comes back within the half second; the frame of a window already gone.
- Everything else that joins the Escape list and is no Leave War window, on this page and on others (`HOLDS`).
- Safari's engine: a finger's click that calls itself a mouse's; a stamp that cannot be used.
- A figure row that redraws itself after a fold (`FlyRows`, `onArchiveChange`), outside the grid's own commit.
- Speed: a few comparisons at a press while a window is up, two frames at each opening; the note of his place at a fold; nothing on a scroll, a drag or a redraw.

## After the build
Its own tests, a fresh pair of reads with the rest of the branch (two Astras and one Opus, high risk), the walk of part B and the mends in Claude's cloud, GitHub's full check, then his look.
