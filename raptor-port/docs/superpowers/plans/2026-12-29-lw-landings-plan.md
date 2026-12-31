# The Leave War's grid stays where it lands, and a late second tap decides nothing: the plan (chat 648, 29 Dec 26)

Job 2 of the night of 29 Dec 26, on `claude/lw-landings-648`, cut from job 1's branch: [LW-GRID-LANDINGS] and [LW-DOUBLETAP-LEFTOVERS] 8. Older faults, on the live app too. An Opus planned the grid's part and called it a redesign; a fresh Fable then found the cause blind, kept that design and put six things in it right (D4340), five red first, the sixth read in the code: its own red test is the builder's. Written before the build in the job's branch. The proved change: `D:/raptor-work/648/land2-work/land2.patch`; the two reports: `D:/raptor-work/648/reports/landings.md`, `landings2.md`. The faults keep their numbers there, L1 to L11.

Files it changes: raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/ui/reanchor.ts, raptor-port/src/state/undo-wire.ts, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/apprmotion.ts, raptor-port/src/leavewar/ui/SelectSheet.tsx, raptor-port/src/leavewar/ui/SheetActions.tsx, raptor-port/src/leavewar/ui/secondtap.ts, raptor-port/src/leavewar/ui/cellring.ts, raptor-port/src/leavewar/ui/Chrome.tsx, raptor-port/src/ui/presses.ts

## The causes
- **The grid (L1, L2, L5 to L11), one fault:** it keeps its place as "where the scroll came out", never as the day it was asked for. The day is spent in one scroll. Every later redraw works it out again from the screen, too late; the lit month, the rows and the names are read by listeners that come late or not at all.
- **L3:** an Undo asks for the first day written, not the leave's earliest.
- **The late second tap:** "Approve all", the lines that move up under the finger, the note's Undo and the drag window's Delete each ask when the page HEARD the second tap, not when he made it. A request's dates, the last day of "Pick dates…" and "Decide it in Approvals ›" ask nothing at all.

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
Written again after its two blind reads, Astra's and a fresh Opus's (29 Dec 26; `D:/raptor-work/648/reports/plan5-astra.md`, `plan5-opus.md`): both say build it, with these changes.
1. **Tests first,** each seen to fail: the two of `D:/raptor-work/648/read/red-job2.patch` (Approve all, Delete; its third, Move's, is not used), and the tables of tests in the two reports. One test clock moves `Date.now` and `performance.now` together; the events carry stamps of their own.
2. **A press is as old as its DOWN, never its lift.** `presses.ts` gets one question, `ageOf(event, before)`: how long ago he began the press this event is of; for ever, for a press whose number was already counted (`before`) when the question came; a key's from its own stamp. The guards take that age off the clock they already keep, so no page time is ever held against the time of day. `clickMadeAt` answers with the lift: it stays the grid's, and is not used here.
3. **Each guarded thing keeps its own pair:** until when, and how many presses had gone down as it was DRAWN, moved or armed. A press counted then, or begun before the time was over, is refused on that thing, however late it is heard, and on nothing else. A refused press changes nothing and starts no new time. The times stay: 600 ms on Approvals, half a second for Delete.
4. **The time starts when he can see it:** after the drawing in which "Approve all" arms, Delete asks, a line moves (up or down, a refusal's longer reason too), the note comes, or the list comes back by Undo or Back; not in the press's own handler.
5. **Approvals (`apprmotion.ts`):** its own map of presses and its "last pointer" go; what a press went down on is found by the record. An old note's Undo, held, never takes the Undo of the note that replaced it. After Undo or Back every line is guarded; otherwise only the lines that moved. The browser's own double-click rule stays (1 second, 32 px), both its times asked of the presses; the keyboard's rules stay, a key's time asked the same way. An ignored tap leaves the note and its six seconds alone.
6. **Delete (`SelectSheet.tsx`, `SheetActions.tsx`):** the press is handed to it. The clock is read once as the question is drawn and once at a press while it stands.
7. **The drag window's ✕ after a refused save** ("tap again to leave without saving", `closeKeeping`): a quick second ✕ heard late threw his words away. It asks the same way; same words, same way out and the note still showing, as today.
8. **What comes under the finger:** a request's dates and the dates under "Also since you last looked" (`openAt`), the last day of "Pick dates…" that closes the calendar, and "Decide it in Approvals ›" in the clash note (`Chrome.tsx`): each asks the question cards' eater (`eatAnswerTwin`, as `OilLeftNote.tsx` does), so the second tap of the pair, at that place, presses nothing on what came, a person's window too. A tap elsewhere counts at once. Not `guardShow`, which would drop his own quick tap on another day. The grid's `touchMove` (`Matrix.tsx`) is ignored unless its own `touchstart` was heard.
9. **No answer of an existing test changes.** Only how four sets of tests make their presses does, each named in the report: `m4list.test.tsx` (a press and its click at one place; steps of exactly 600), `e2e/leavewar.spec.ts` (one wait of 650), `e2e/step4-leavewar.spec.ts` (the page's clock moved without the press's).
10. **What it cannot cover, to be said:** a browser that stamps a touch when it is heard, on a page that goes busy only after the question is drawn.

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
- The calendar's outside press on Approvals, which another finger could make it forget (Astra's 6): no presses known; filed.
- Every button that asks by a second press in amber (D4416), and the one-day window's Delete: jobs of their own.

## How it is checked
The full bug check by the order: the roll-call of every road that writes or reads the grid's place, scenarios by Astra and a fresh Opus, the walk on phone and desktop in Chromium and WebKit by two fresh Opus walkers, on the code one Astra and one fresh Opus for steps 1 to 4 (medium risk: a path many controls share, nothing saved, no guard), two separate Astras and one fresh Opus for step 5 (high risk: it guards saved decisions, D4341). Step 5 was read as a plan by Astra and a fresh, blind Opus before it is built. GitHub's full check once it has a pull request of its own, his look. A real iPhone's fling can only be felt on his phone.
