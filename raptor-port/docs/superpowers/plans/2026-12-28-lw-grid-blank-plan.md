# The Leave War's grid: never blank after its own jump, and a double tap that opens nothing behind — the plan (chat 642, 28 Dec 26)

Backlog item [LW-APPROVALS-PHONE-FLAKE], both parts. Written after the build: the code was past 40 lines before a plan was asked for (D4643). The causes are proved in the sheet, `raptor-port/docs/handpass/2026-12-28-lw-grid-blank.md` §2.

Files it changes: raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/madeat.ts, raptor-port/src/ui/presses.ts, raptor-port/src/ui/sheetfocus.ts, raptor-port/src/leavewar/ui/FlyEdit.tsx, raptor-port/src/leavewar/ui/select.ts, raptor-port/scripts/docsize.mjs

## His order and the rulings it stands on
- His order, 28 Dec 26: a fresh Fable finds the cause, Opus builds, a failing test first, then the full bug check. Nothing goes live without his "merge live".
- A failed mend goes to a fresh Fable for the cause (D4340). A test is never weakened, and one that asks something else is named (D4503).
- The grid's speed rules stay: no scroll written under a moving finger, a month keeps its measured width, a phone draws a rolling window and a desktop the whole year (the Leave War page, "Leave War grid performance"; `raptor-port/docs/performance.md` Part 1).
- The month he pressed stays lit (D1477). A period picked lands on its own first open date from today, else today, else its first day (D1177).
- What the double-tap guard lets through today stays let through: a mouse's single click, a quick tap elsewhere, a key, the month buttons, a tap after the moment (D262's reading, in the guard's own comments).
- Nothing new is drawn or worded, so no mock-up is due (D1625).

## Step 1. The grid after its own jump (`Matrix.tsx`)
1. In the layout effect that lands a jump whose month had to be drawn first, read the view again (`measureStrip()`) right after the jump's own scroll. It writes no scroll and searches nothing.
2. Put right the comment in `jumpTo` that said the drawing's first beat was already covered there.
3. In `onWrapScroll`, do not read a scroll event that finds the grid hidden: its place is then 0, the year's start. Asked only where the place is 0, by the box's width, as `jumpTo` asks it. Shown again, the view is read afresh as today.
4. Tests, failing first: `src/leavewar/ui/jump-view.test.tsx` and `e2e/grid-jump-leavewar.spec.ts`. The wake on being shown again gets a test of its own there. The browser test that looked once after fixed waits is replaced by the return test on the same road, which looks at every frame.

## Step 2. The double tap (`Matrix.tsx` `guardGrid`, `madeat.ts`, `AskCard.tsx`)
1. The guard's 0.6 s (0.45 s for "Show ›") is asked of the press, by the time the browser stamps on its lift. No timer keeps it. The first click made after it ends the guard and goes through.
2. A press counts as fresh while one of its own events is still being heard, as well as within 1 s of its lift as today.
3. `madeAt` moves out of `AskCard.tsx` into `src/ui/madeat.ts`, unchanged, so the question cards and the grid ask one clock.
4. Tests, failing first: `src/leavewar/ui/doubletap-busy.test.tsx`, and three in `e2e/doubletap-more-leavewar.spec.ts`. The browser tests' double tap becomes a finger's, by its own stamps, in both guard files. `doubletap.test.tsx`'s fake clock also moves the page's clock: the same two times, the same two answers.

## Step 3. Which press a click belongs to (29 Dec 26, chat 648)
The two blind reads of steps 1 and 2 found the double tap still there in two orders of events, each shown in a failing test. Step 2's mend was already a Fable's design, so the fault was still there after a Fable's redesign. **Who redesigned it:** a fresh Opus and a fresh Astra, both on extra thinking and blind to each other (D4597). The host picked Astra's, the better one, and Opus builds it. A second Fable had been asked first, by the host's mistake, and its design built (`bd05b0f0c7`); the plan's check caught it. That build stays only where it is what Astra's design asks for.
1. **The cause, as both found it:** the guard kept one press, the newest to go down, and put every close and every click down to it. On a busy page the second press is heard before the first one's click.
2. **One record of presses for the whole app** (`src/ui/presses.ts`). Every press has its own number, from its down to its click, its cancel or its age. A click takes one press and no other: by the browser's name for it, else by its place, what it was on and what was let go. A press the app itself ate, or one dragged, makes no click, so it is never given a later one (both code readers' first find).
3. **What closed a window** is the click made inside that very window, looked for when that window goes, never the press heard last. A key, a scroll, a tap beside it or the app closing it by itself leaves nothing to guard.
4. **The guard** (`gridguard.ts`, out of `Matrix.tsx`) holds the second press for 0.6 s and 32 px, by when it was made. It is asked before any other listener, so Move's own no longer sees a press it refuses. A late click no longer ends it for an earlier one still to come.
5. **The question cards ask the same record** (`AskCard.tsx`, `sheetfocus.ts`), their own copy gone. A second press already down when a card comes, goes or is replaced is refused by its number, whatever is pressed meanwhile. Their times, places and exceptions stay as they are (D3225, D3286, D3292, D4272's half second).
6. **What still goes through is unchanged:** a mouse's single click, a quick tap elsewhere, a key's click, the month buttons, a tap beside an event window tapped again (D1985), a deliberate tap once the moment is over, Undo pressed twice. **The top bar:** the grid's own guard never touches it. The question cards' eater does, for a second tap within 24 px and half a second of a shaded window's ✕, and it stays as it is. So on a phone the Events list's ✕ tapped twice does not open the bell on a quick page: so since 23 Dec 26, measured 29 Dec 26, held by `e2e/doubletap-leavewar.spec.ts`. On a page kept busy the second tap did open it; by reading, 5 stops that too. D1984 says the bell "may" open and to leave it, its reading that the top bar stays pressable. No exemption is built, no "eaten" test changes, the walk presses it on a quick page and a busy one, before and after, and what is seen is put to him against D1984.
7. **Move pressed twice** (D262: Move picks the leave up, and he lands it) is mended by 4 for a window that closes at Move. Move's own shorter rule stays.
8. **Tests, failing first:** the three of the first reads, the four the two readers' finds gave, the designers' own, and a full test of Move in the grid. The browser tests also prove that the second press was heard before the first click and that the guard refused its click. No test's expected answer changes (D4503), but one count: the roll-call of key listeners has one fewer in the grid.
9. **The browser tests of steps 1 and 2 hold what they claim:** the double tap's helper proves the first tap closed the window and the second met the guard; the return from Approvals goes by OIL again and watches the day cells and the stripes (D4503, D1506).

## Left out, on purpose
- "Approve all", the drag window's Delete and a request's dates pressed twice on a busy page, each on a clock of its own: the next job, on the same record ([LW-DOUBLETAP-LEFTOVERS] 8).
- [LW-GUARD-FROM-THE-DRAW]: on a device about ten times slower than his PC, a second try at a ✕ that still shows opens the day behind. Filed: its tests need a clock of their own first.
- The posting windows in the same file: pull request 1099's.
- `docsize.mjs`: the backlog's size figure alone, for notes. Nothing of the app.

## How it is checked
The full bug check, by the order: the roll-call of every road that jumps the grid and every window that arms the guard; scenarios by Astra and a fresh Opus; the walk on phone and desktop by a fresh Opus, and a second one; one Astra and one fresh Opus read the code (medium risk: a path many controls share, nothing saved); step 3 read alone by a fresh pair, then its double taps walked again; GitHub's full check; the return test 40 of 40 on GitHub, slowed too; his look.
