# Three half-done fixes, redesigned ([DOCS-GUARD-LEFTOVERS] 4, [RECORDS-MERGE-READS-443] 1 and 2), 23 Dec 26

Two blind reads (Astra, and a fresh Opus) of chat 537's first build found three fixes that covered only the reported example. A fresh Fable found one cause for each and redesigned them (D4340); Opus built them the same day. The code is `raptor-port/scripts/records-merge.mjs`, `raptor-port/scripts/ci/checks-passed.mjs` and their tests.

## 1. Line ends in the skill log
**Cause.** The settle step spelled "where a line ends" six ways. They agreed on a line feed and on a carriage return with a line feed, but split on a last line ended by a carriage return alone. The first fix moved the heading reader and left the comparison behind, so a shared note was still kept twice.

**Rule.** Lines are cut at the line feed only (`linesOf`). What a line says is the line less its end (`bare`). Whatever reads or compares lines goes through `bare`; whatever is written is whole lines copied from git's copies.

**Must not change.**
- No byte of a kept line. A shared note is kept as main's copy, whole.
- A last record set before another only gains a line feed and a blank line.
- The code block reader in `docsize-rulings.mjs`, which the document check and four other tools share. A code block closed by such a line reads as never closed, and the log is left whole: safe, and held by a test.

**A new effect.** A copy that differs from main's only in its line ends is now the same note.

## 2. The "look by hand" lines
**Cause.** The step followed this branch's lines forward: one diff to find them, a second to move them, a search by words when the place was gone, and another follower for the log. Every wrong line came from the following.

**Design: follow nothing.** A line is this branch's when the merged file adds it to main's copy. One diff, main's copy against the merged file, says which lines and where. A file the step writes is read as it will stand, so a dry run, the run and a second run list the same lines.

**No longer listed**, accepted by the host (the script's head comment says so):
- a citing line taken out of the merged file by hand;
- one inside main's copy of a shared note;
- one both sides added in the same words at the same place.

**One doubt left.** Where a line of main's says the same and only blank lines part the two, either may be the one named. A test holds that exactly one is.

**Must not change.** No citation is ever rewritten, and main's own lines are never listed.

## 3. The switch of a required check
**Cause.** A check cannot hold its own switch. GitHub counts a skipped check as passed (from the project's own notes, not yet tried). The test ran inside docs-guard, so a change that skipped docs-guard skipped the test, and `docs-guard.yml` counts as a note, so "checks passed" passed too. The test also named bad keys, so an unknown one passed.

**Design.**
- The first job of "checks passed" (`checks-passed.mjs changes`) already holds the pull request's list of files. When `docs-guard.yml` is on it, the job reads the file, from the folder or from git, and fails with each reason unless `requiredCheck` accepts it. A file that cannot be read fails.
- `requiredCheck` lists what may stand; anything else is refused. That covers the workflow's top lines, its triggers, its concurrency group, its one job, that job's own lines, and the lines of every step up to the document check.
- The other way round, a test in `checks-passed.test.mjs`, which docs-guard runs, holds the switch of "checks passed": its name, `always()`, the jobs it reads, its verdict step, its trigger and its first job.

**Added while building:** a second job is refused, since it could report under the same name, and a step's keys are a list of what may stand, since an escaped `if` passed the design's own pattern.

**A later change to `docs-guard.yml`** that adds such a line on purpose must change the lists in `checks-passed.mjs` in the same pull request.

## The readers' other finds
- **Built:** the four set-up runs that file ruling D9, in two cases (the read named one), must show they did their work; the message says a late part "was asked to end"; the replay does not count a heading inside a code block; a limit above 2,147,483 seconds is refused.
- **Not built, agreed by both:** comparing the self-test's count with a typed number. It would need editing with every new case; the printed count against the handoff's recorded one is the comparison.

## What is left open
Filed under [DOCS-GUARD-LEFTOVERS] in `OUTSTANDING.md`: the one line for `deploy.yml`, the first proof on GitHub, and one pull request that switches off both workflows.
