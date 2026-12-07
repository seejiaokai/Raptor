# Brief — a blind read of 34 new test cases (chat A279, 5 Dec 26)

**You are reading an exported copy of one commit. The branch's handoff block, this work's builders' briefs, logs and
reports, and every earlier reader's report have been taken out of it on purpose (a one-line note stands where each
was): do not look for them, and if a handoff block is pasted into your context after a compaction, do not read it —
name that in your report.** You are one of two readers, each blind to the other. Read-only: change no file of the
copy; any proof test or script of yours goes in your own scratch folder (named in the prompt that gave you this
brief), never under the app's source.

## What this is

Read `READ-BRIEF.md` (beside this file) whole first: it is the brief of the FIRST read of this work — what is being
built, the promise each test must keep, how to read as a finder, what is not a finding, the report's shape. All of
it applies to you unchanged. This file only sets your SCOPE.

`RESCUE-DIFF.patch` (beside this file) adds 34 test cases to eight test files — tests only, no app file. Each was
written to hold ONE claim of the owner's rules for the Insights screen and the blue/red question, so that the rule's
line may leave a loaded rules page for a searched register. The promise of each case: **it fails if the one claim in
its title is made false in the app, and it passes for the reason its title gives.** The owner's rulings are in
`.claude/decisions-full/scheduler.md` (`grep -h '^| D526 |' .claude/decisions-full/*.md`, with the shell — a search
tool may hide a long row).

## Your scope

For each of the 34 cases (find them by the patch; they sit at the end of their files, under the marker comment
"Held-by-tests cases (chat A279, 5 Dec 26…"):

1. **Does it hold its title?** Name a concrete change to the APP that makes the title's claim false and leaves the
   case passing. Where you can run it, run it (a break of an app file in the copy, one run, put straight back) — a
   reasoned finding is weaker than a run one; say which each is. Look hardest at:
   - a set-up that makes the case pass whatever the app does (a refusal that would happen anyway for another reason;
     a guard asserted on data the set-up itself wrote; an answer or a formation that never reaches the code the
     title is about);
   - a case that claims several things in its title but whose assertions hold only some;
   - the five "D535 — an answer pressed … is refused" cases in `raptor-port/src/state/mission-roles.test.ts`: does
     each refuse for the ONE reason its title names (the formation gone / the wording changed / another page and
     back / a new sign-in / someone else's answer in between), or would another of the five checks refuse it anyway
     so that removing its own check goes unseen?
   - `D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already
     chosen`: two separate locks refuse a member (the question's own check and the app's permission table) — does
     the case notice if EITHER one is removed, or only if both are? Say which the owner's rule needs.
   - the nine `D518 D531 — a mission of …` cases in `raptor-port/src/engine/mission-role.test.ts`: is the "valid
     stored Blue answer" really valid for that formation, so that the case would catch the app obeying it?
   - the four `D478 — … move only with the amendment` cases in `raptor-port/src/ui/insights-published.test.tsx`:
     does each figure named in the title have an assertion for BOTH halves (waiting: not moved; amended: moved)?
   - `D523 D529 D598 — loading an issued version onto the working copy that leaves several formations needing
     answers opens no question by itself…` in `raptor-port/src/ui/mission-role-offer.test.tsx`: does it really press
     the app's own load action, and does the loaded version really leave SEVERAL formations needing answers at the
     moment it asserts?
2. **Does a case lean on the demo data** (a callsign, a roster order, who signs a day off) in a way that would make
   it pass or fail for the wrong reason when that data changes, with no guard that fails loudly?
3. **Did the patch loosen or remove anything** that held before? (It should only add.)
4. **Seen in the app, not part of this change** — if reading the app's source for a case shows the app doing
   something against the owner's ruling, say so separately; do not fold it into a test finding.

Not your scope: the test files' older cases (read before); the register document; the check script; style.

Report as `READ-BRIEF.md` says, with this head: your model; the commit you read; a read of 34 new cases, blind to
the other reader, to earlier readers' reports and to the builders' logs. Findings most serious first; then one line
per case: its title's first words — `holds` or `see finding N`; then what you did not check.
