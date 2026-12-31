Cleared: V-d9deb1aa by helper a3547ce3f7a68e9a0, lines of its files written before: not counted
Build: claude/lw-landings-648
# The Leave War's grid stays where it lands, and a late second tap decides nothing: the plan (chat 648, 29 Dec 26)

Job 2 of the night of 29 Dec 26, on `claude/lw-landings-648`, cut from job 1's branch: [LW-GRID-LANDINGS] and [LW-DOUBLETAP-LEFTOVERS] 8. Older faults, on the live app too. An Opus planned the grid's part and called it a redesign; a fresh Fable then found the cause blind, kept that design and put six things in it right (D4340), five red first, the sixth read in the code: its own red test is the builder's. Written before the build in the job's branch. The proved change: `D:/raptor-work/648/land2-work/land2.patch`; the two reports: `D:/raptor-work/648/reports/landings.md`, `landings2.md`. The faults keep their numbers there, L1 to L11.

Files it changes: raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/ui/reanchor.ts, raptor-port/src/state/undo-wire.ts, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/apprmotion.ts, raptor-port/src/leavewar/ui/SelectSheet.tsx, raptor-port/src/leavewar/ui/SheetActions.tsx, raptor-port/src/leavewar/ui/secondtap.ts, raptor-port/src/ui/presses.ts

## The causes
- **The grid (L1, L2, L5 to L11), one fault:** it keeps its place as "where the scroll came out", never as the day it was asked for. The day is spent in one scroll. Every later redraw works it out again from the screen, too late; the lit month, the rows and the names are read by listeners that come late or not at all.
- **L3:** an Undo asks for the first day written, not the leave's earliest.
- **The late second tap:** "Approve all", the drag window's Delete and a request's dates each ask when the page HEARD the second tap, not when he made it.

## His order and the rulings it stands on
- His word for the night: the older Leave War faults that break a ruling, and Move pressed twice. Nothing goes live without his "merge live".
- The month he pressed stays lit and in view (D1477). A period opens on its first open date from today, else today, else its first day (D1177).
- An Undo or a Redo leaves the screen still when its change is in view, and otherwise brings it in (D670, D672); `ui/inview.ts` is not touched.
- A request's dates take the grid there (D1231, D1254). A tap on a name opens his window (D1468). A row stands while its man is there: his rule of 19 Aug 26.
- A double tap on "Approve all" approves nothing (D4062). A decided line leaves the list at once, and the lines that move up under the finger ignore a tap for a split second (D4036). The drag window's second Delete counts only after about half a second (D4272).
- No scroll is written under a moving finger and a phone's fling is never stopped; opening is no slower (`docs/performance.md` Part 1). A test that now asks something else is named (D4503).

## Step 1. One note of the landing, one place that lands (ends L1, L2, L5, L6, L10)
1. Tests first: `landing.test.tsx`, and "JAN then DEC" and the year's end through a fold and a narrower window in `e2e/grid-jump-leavewar.spec.ts`.
2. `reanchor.ts` `Landing`: the day asked for, the month to keep lit, how far it has got (kept while hidden, coming while its month is drawn, here), where the grid's own write left the scroll, and whether the grid is his again. It replaces seven notes. The newest ask is the only one.
3. `land()` alone puts the grid on a day. A landing that stands is made again at every re-measure, at a change of the window's size, and when a row redraws by itself.
4. Only his own move ends it: a finger, a wheel, a scroll bar, a pinch, any scroll the grid did not write. The browser bringing the scroll in to a shorter year is nobody's. After it no redraw puts the day back, and nothing is written under his finger.

## Step 2. Read where it lands (ends L7, L8, L9, L11)
1. `readPlace()` reads the lit month, the year, the months in view and the names together: after every landing, scroll event and pinch, and when the grid is shown again. The rows are read with the landing, before anything is painted.
2. While a landing's month is still being drawn, nothing reads the view. A hidden grid draws round the day he will come back to.
3. A month button whose month is already drawn still reads its rows at the scroll's rest, on purpose.

## Step 3. Opening is no slower
1. A grid made before its first visit keeps the month the period opens on. The rows of a period are said before its first redraw (`landingWindow`). The landing's own scroll is not counted as motion.
2. Measured in pairs before the build is accepted, old against new, phone and desktop: opening, a month press, a month press then a flick, the return from Approvals.

## Step 4. An Undo's day (ends L3)
`undo-wire.ts` `lwLandingOf` takes the earliest day of the leave, days that hold it after the step before days it empties.

## Step 5. A late second tap (after job 1's record of presses is in this branch)
1. Tests first: the two of `D:/raptor-work/648/read/red-job2.patch` (Approve all, Delete), a line that moved up under the finger, the note's Undo, and a request's dates pressed twice.
2. "Approve all" and the lines beside it (`apprmotion.ts`), and Delete (`SelectSheet.tsx`, `SheetActions.tsx`), ask the record when the second press was made. A press already down when the question came is the first one's twin. The times stay: 600 ms on Approvals, half a second for Delete. The keyboard's rules and the browser's own double-click stay.
3. A request's dates pressed twice open the grid at that day once; the second press opens no window behind.

## Tests that ask something else (D4503)
- `e2e/grid-jump-leavewar.spec.ts`, the return from Approvals: it waited until the hidden grid had drawn away from the landing month. It now expects that month to stay drawn. It no longer holds a landing on a month not yet drawn at the return; the same file's "a month pressed that is not drawn yet" holds that on the grid itself. **That road is kept held by a new browser test:** a request's dates pressed on Approvals for a month not yet drawn, every frame watched, the scroll events held back as today.
- The same file, the phone's wake: it now expects May to September held, not January to June, and still that October is drawn with no touch.
- **His decision:** none allowed or set what these two expected. Both changes are put to him, in plain words, before anything goes live.
- `reanchorPlan`'s "edge" answer is no longer reached: taken out with its tests, each named.

## What a person would see beyond "it stays where it landed"
- A pressed month that must be drawn first lights at once.
- After a landing, until he scrolls sideways, a fold, Manning, a bid or a new window size leaves the landed day exactly at the names, where it moved a few pixels before.
- A desktop window made narrower at the year's end shows the last days again.
- On a phone, a finger put down in the first second after a month press: the days may sit up to a day's width off when a row leaves, since nothing is written under his finger.

## Left out, on purpose
- **L4, a My leave line of the other period:** it would change the period on screen, so he sees a picture first (D1625). The patch's lines for it (`PersonWindow.tsx`, `LeaveLine.tsx`, `onGo`, the two roll-calls) are not built.
- The days shifting at a change of squadron, and on a phone's turn after he has touched the grid: no ruling, his to decide.
- Move pressed twice: mended in job 1.

## How it is checked
The full bug check by the order: the roll-call of every road that writes or reads the grid's place, scenarios by Astra and a fresh Opus, the walk on phone and desktop in Chromium and WebKit by two fresh Opus walkers, on the code one Astra and one fresh Opus for steps 1 to 4 (medium risk: a path many controls share, nothing saved, no guard), two separate Astras and one fresh Opus for step 5 (high risk: it guards saved decisions, D4341). Step 5 is read as a plan by Astra and a fresh, blind Opus before it is built, GitHub's full check once it has a pull request of its own, his look. A real iPhone's fling can only be felt on his phone.
