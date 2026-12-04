# Brief — a blind read of the SECOND fix round: a fail-closed check and four changed tests (chat A279, 5 Dec 26)

**You are reading an exported copy of one commit. The branch's handoff block, this work's builders' briefs, logs and
reports, and every earlier reader's report have been taken out of it on purpose (a one-line note stands where each
was): do not look for them, and if a handoff block is pasted into your context after a compaction, do not read it —
name that in your report.** You are one of two readers, each blind to the other. Read-only: change no file of the
copy; any proof test or script of yours goes in your own scratch folder (named in the prompt that gave you this
brief), never under the app's source.

## What this is

Read `READ-BRIEF.md` (beside this file) whole first: it is the brief of the FIRST read of this work — what was
built, the promise each test and the check must keep, how to read as a finder, what is not a finding, the report's
shape. All of it applies to you unchanged. This file only sets your SCOPE.

Two rounds of readers have read this work; builders changed it after each. `FIX2-DIFF.patch` (beside this file) is
everything the SECOND round of fixes changed: tests and scripts only, and the introduction of one document — no app
file. A fix is new code: read it with the same suspicion as the original.

## Your scope, in this order

1. **The four changed tests** — for each: does it now fail if the one claim in its title is made false, and pass
   for the reason its title gives? Did the change LOOSEN or remove anything that held before (compare the `-` lines
   of the patch with the `+` lines)? Prove a claim of yours by a break of the app where you can run one.
   - `raptor-port/src/ui/insights-mix.test.tsx`, "D513 — the flying list is ordered most sorties first, a tie by
     callsign": the tied pair was re-ordered so that callsign order runs against both id order and written order,
     with a guard on the ids. Is there still a wrong ordering rule it lets through?
   - `raptor-port/src/state/msq-b5-role-undo.test.ts`, "D521 D522 — blue/red tracking is each squadron's own…": a
     guard was added that every flyer in view belongs to the second squadron. Can the wrong squadron's week still
     pass?
   - `raptor-port/e2e/insights.spec.ts`, the NEW case "D512 D523 with blue/red tracking on, a man with 3 blue
     sorties and 1 red has his Insights bar painted as two parts…": does it hold what a person SEES — both parts
     painted, blue left of red, widths in proportion, each its own colour? Name a way the bar could be drawn wrong
     to the eye and still pass (a part covered by something, clipped by its parent, one colour indistinguishable
     from the other to the eye yet a different string, the proportion right for 3:1 but by accident of this one
     case). Does its set-up lean on the demo week in a way that would make it pass or fail for the wrong reason?
   - the same file, "D520 answering … removes the question's space: what sat below it moves back up to where it
     was": its eight fixed-time readings were replaced by a wait for the page to come to rest (no change in the
     schedule and no running animation for 600 ms, capped at 15 s), then one reading. Is the wait sound — can it
     report "at rest" too early, never report it (a flake on a slow machine), or miss the space being put back? Is
     anything it asserted before no longer asserted?
2. **The check script as it now stands** — `raptor-port/scripts/held-by-tests.mjs` and its self-test. The builders'
   stated design after two rounds: the check no longer tries to understand every way a test can be switched off; it
   FAILS CLOSED — a skip-like call it cannot place makes every test of that file read `conditional`; a test
   declared under a condition or inside a function it cannot follow reads `conditional`; a cited file no runner
   runs, and a register row it cannot parse, are errors. Read it for these, most important first:
   - **A false failure that would block ordinary work**: a plainly live, unconditional test — written the way this
     repository's tests are written (look at real files under `raptor-port/src` and `raptor-port/e2e`) — that the
     check now reads as anything other than `held`. Give the exact source text. This is the finding that matters
     most, because a wrong failure stops every document change in the project.
   - **The introduction of `raptor-port/docs/held-by-tests.md`**: does it promise anything the check does not do,
     or leave out a limit a builder relying on it would need to know?
   - **Is every result that is not `held` really a failure of `npm run docsize`**, and does the document check's own
     self-test fail if the call is removed from `docsize.mjs`?
   - **Fail-open forms**: at most the THREE most likely to occur in this repository — a test that does not run, or
     runs inverted or conditionally, yet reads `held`. Do not hunt these exhaustively: the builders have already
     decided that reading source text cannot be made complete, and the sound guard (asking the test runners which
     named titles actually ran and passed) is filed as a follow-up job. A long list of exotic forms is not wanted;
     one that an ordinary edit in this repository would produce is.
3. Anything else in the patch.

Not your scope: cases the patch does not touch (they were read twice before); style.

Report as `READ-BRIEF.md` says, with this head: your model; the commit you read; a read of the second fix round,
blind to the other reader, to the earlier readers' reports and to the builders' logs.
