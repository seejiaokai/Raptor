# The Leave War's grid: never blank after its own jump, and a double tap that opens nothing behind — the plan (chat 642, 28 Dec 26)

Backlog item [LW-APPROVALS-PHONE-FLAKE], both parts. Written after the build: the code was past 40 lines before a plan was asked for (D4643). The causes are proved in the sheet, `raptor-port/docs/handpass/2026-12-28-lw-grid-blank.md` §2.

Files it changes: raptor-port/src/leavewar/ui/Matrix.tsx, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/madeat.ts, raptor-port/scripts/docsize.mjs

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

## Left out, on purpose
- [LW-GUARD-FROM-THE-DRAW]: on a device about ten times slower than his PC, a second try at a ✕ that still shows opens the day behind. Filed: its tests need a clock of their own first.
- The posting windows in the same file: pull request 1099's.
- `docsize.mjs`: one figure, chat 635's, for its notes. Nothing of this job.

## How it is checked
The full bug check, by the order: the roll-call of every road that jumps the grid and every window that arms the guard; scenarios by Astra and a fresh Opus; the walk on phone and desktop by a fresh Opus, and a second one; one Astra and one fresh Opus read the code (medium risk: a path many controls share, nothing saved); GitHub's full check; the return test 40 of 40 on GitHub, slowed too; his look.
