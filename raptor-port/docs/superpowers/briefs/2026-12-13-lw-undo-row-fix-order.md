# Work order — Astra, fix round X1–X7 of the Leave War's Undo row landing (chat 376, 13 Dec 26)

You are GPT-6.3 Astra, building a FIX ROUND under the Model B trial (his D3941; his D3991: "Astra fixes too" — a fix
round of a job Opus already built included). This order is his word for this build (the agent's reading in
`raptor-port/docs/codex-guide.md` §When you build). Read that section and `AGENTS.md` first.

## Where and how

- Work in this folder, on the branch it has checked out (`claude/msq-s1-guard-340`). **Commit nothing, push nothing,
  write no `HANDOFF.md` block, touch no record file** (`HANDOFF.md`, `OUTSTANDING*.md`, `DECISIONS*`, the rulings
  pages, the skill log, the evidence sheet). The chat reads your diff, commits and pushes.
- Run commands from `raptor-port/`. Never `npx tsc --noEmit` (it reports 0 on broken code here) — type-check with
  `npx tsc -b`. Run only the test files you touch and the ones named below; **no full unit suite, no browser suite of
  more than the one file named** — the PC's checks lock is the chat's.
- Coding conventions: `raptor-port/CLAUDE.md` §Coding conventions (`src/ui/`, `src/state/`, `src/leavewar/` are
  ordinary TS — 2-space indent, no semicolons, single quotes; comments say WHY, in prose, above the code; match the
  house density). No new dependency. No refactor beyond what a fix needs.
- Your last message says: what you changed (file by file), what you ran and its result (red before, green after, for
  every finding), anything you could not do, and any reading of his rules you had to make.

## The job

The job is [LW-RETURN-KEEPS-SEARCH]'s D672 row: an Undo or Redo of a Leave War change brings the changed man's ROW into
view when it is out of view (built by Opus, chat 371, `state/undo-wire.ts lwPersonOf` → `leavewar/state/store.ts
focusDay(date, { ifHidden, row })` → `leavewar/ui/cellring.ts bringRowIntoView`, `leavewar/ui/Matrix.tsx`'s focus
effect). Its WALK and two blind code reads (Astra, a fresh Opus) found the faults below. The evidence sheet's table:
`raptor-port/docs/handpass/2026-12-12-lw-undo-row.md` §the X table — read it whole first; its rows X1–X12 are the
source, this order only summarises.

**The rule (his words, D672, 8 Oct 26 — the full row in `.claude/decisions-full/how-we-work.md`):** everywhere in the
app, undo and redo leave the screen where it is when what they change is already in view; the screen moves to the
change only when it is out of view. Its readings told to him: (6) "in view" for a row means WHOLLY on screen, clear of
the app's top bar; (7) the changed row or day is still outlined. **D670 (the Leave War, `.claude/decisions-full/leave-war.md`):**
reading (2) — it holds for everything Undo and Redo land on the war: a bid, an OIL award, an event or a holiday, a
Required figure, a day's class. Nothing here changes what is saved, earned or published: this is where the screen
rests after an Undo, nothing more.

## Fix each, red first

For every finding: a test that FAILS on the code as it is now, run and seen failing, then the fix, then the same test
green. Say in your last message which test holds each finding and that you saw it fail. Three tests are already
written (below); write the rest yourself.

1. **X1 — the row lands under the passing note.** A row brought up from below rests under the "Undid: …" / "Redid: …"
   note at the screen's foot (desktop 12 of 22 px covered, phone 7 of 17; ~3 s). Reproduced by
   `raptor-port/scripts/handpass/r375/rr-host-note.mjs` (both sizes FAIL). Fix: the Scheduler Board already solved this
   (`ui/boardland.ts noteTop`, 11 Nov 26) — move that measure into `ui/toast.ts` (or beside it), share it, and use it
   in the war's landing: a landing that MOVES the page rests above the note. A row already in view stays where it is
   (D672) even if the note sits over part of it. The board must behave exactly as before (its own tests stay green).
   Test: a browser test in `raptor-port/e2e/leavewar.spec.ts`, beside "Undo and Redo bring the changed man’s row into
   view…", desktop and phone projects.
2. **X2 — phone: the day panel hides the landed row.** With the war's day panel open (`win-lwday`, resting on the
   screen's foot) an Undo lands his row wholly behind it. Fix with X1: a window standing on the screen's foot counts as
   the foot while the room above it can hold the row (the board's own test, `.chgwin, .availwin` in `boardland.ts`).
   Test: the same e2e file, phone project.
3. **X3 — a row wholly in view is still nudged.** A row wholly on screen but within 8 px of the pinned date row, or
   16 px of the foot, is moved — against D672 reading (6). Fix: decide "in view" against the TRUE band (the pinned date
   row's foot; the window's foot less the desktop's 15 px scroll strip `.mx-hbar` and the slim Approvals bar, as
   drawn); the 8 / 16 px margins only for where a MOVED row comes to rest. Test: a unit test of the band
   (`leavewar/ui/cellring.ts rowBand` / `bringRowIntoView`) or the e2e file.
4. **X4 — one man's row on another man's day.** One step over two men's approved leave (a block deleted, a drag
   moved) pairs the earliest day over ALL inputs with the FIRST input's man. Fix: one pass returning the day and the
   man together (`lwLandingOf(entry, offWar)` replacing `lwDateOf` + `lwPersonOf`, exported for tests as
   `_lwLandingOf`; `snapView` uses it). Test: written — `state/undo-wire.test.ts` (below).
5. **X5 — the wrong period in front.** An OIL award, or leave placed and approved, Undone or Redone after another
   period was picked: the other period stays in front and is asked for a day it does not hold. Fix: in `snapView`,
   before the ask, bring forward the period holding the date (`warHolding` from the war's engine, then `selectWar`,
   as `leavewar/sync.ts openWarAt` does). Test: written — `leavewar/undoland.test.ts` (below); REPRODUCED red on
   5edc2a912.
6. **X6 — a day's class Undone on the war moves nothing.** A day's class (and an absence filed on Inputs that the war
   shows), Undone or Redone while on the Leave War: the step stays on the war through `also`, but no day is asked.
   Fix: when the step stays on the war through `also`, ask its day softly (`flyDateOf` for a class; an input's changed
   day and man for an absence). D670 (2) names "a day's class". Test: written for the class — `undoland.test.ts`
   (below); write one for the absence.
7. **X7 — an older Undo's row search jumps the page later.** The row search (up to 4 s, waiting for the row to be
   drawn) jumps the page when a folded group is unfolded inside those seconds. Fix: drop the search at once when his
   row is not in the roster as drawn (group folded, SANS off); end it on a fold, a page change, or a later quiet ask.
   Also look at **X12** (phone: his group folded, the Undo moved the page 17 px with no row to land on; a Redo of
   Ranger's own bid with his row in view moved it 2 px): find whether the row search does it — if so fix it with X7/X3
   and say so; if it is the war's own scroll put-back, say so and leave it. Test: a unit or e2e test.

**Not in this round — leave them:** X8 (a Required figure or Event row: the column moves, the row stays above —
a reading of D672 for his call), X9 (older landing gaps), X10, X11 (re-walk items).

## The three tests already written — applied and committed, seen failing

Chat 376 applied them (commit at HEAD, "red-first tests … applied") and ran them on this branch: all three FAIL, the
other 65 tests of the two files pass —
- `state/undo-wire.test.ts` "one step over two men's approved leave…" (X4): `_lwLandingOf is not a function`;
- `leavewar/undoland.test.ts` "a day's class changed, Undo and Redo pressed on the Leave War…" (X6): the ask stays on
  2026-02-02, not 2026-11-05;
- `leavewar/undoland.test.ts` "an award and approved leave made in one period, another period picked since…" (X5): the
  2031 period stays in front, not `y2026`.
Do not change these three tests' expectations. Write the tests for X1, X2, X3, X6's absence case and X7 yourself, see
each fail first.

## Checks to run (from `raptor-port/`)

- `npx vitest run src/state/undo-wire.test.ts src/leavewar/undoland.test.ts` and every unit test file of the files you
  change (find them by name beside each file, e.g. `boardland`, `toast`, `cellring`, `Matrix`).
- `npx tsc -b`.
- **Browser tests share his PC with other chats.** Run ONE e2e file per command, always with `E2E_PORT=4376` (this
  job's own port — never 4173). Before each browser run check that the folder `C:\Users\User\.raptor-gates-lock` does
  not exist; if it does, another chat holds the PC's checks lock — wait, checking every three minutes, and never start
  alongside. You have no hook to stop you: this is kept by hand.
- The browser tests you add or touch, by name only: `npx playwright test e2e/leavewar.spec.ts -g "<the test's title>"`
  on both projects, and the board's landing tests if you move `noteTop`: `-g "lands"` on `e2e/board*.spec.ts` that hold
  them (find them). Build first if the config asks (`npm run build`).
- `npm run lint:changed` if it finishes within ten minutes; if not, say so.
