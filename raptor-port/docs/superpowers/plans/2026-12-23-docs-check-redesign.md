# Three half-done fixes, redesigned ([DOCS-GUARD-LEFTOVERS] 4, [RECORDS-MERGE-READS-443] 1 and 2), 23 Dec 26

Two blind reads of chat 537's first build found three fixes that covered only the reported example. A fresh Fable redesigned them (D4340) and Opus built them. Two more blind reads found parts 2 and 3 short again, and a second fresh Fable settled those two. This is the design as it now stands. The code is `raptor-port/scripts/records-merge.mjs`, `raptor-port/scripts/ci/checks-passed.mjs`, the two `.held.yml` copies beside it, and their tests.

## 1. Line ends in the skill log
**Cause.** The settle step spelled "where a line ends" six ways. They agreed on a line feed and on a carriage return with a line feed, but split on a last line ended by a carriage return alone. The first fix moved the heading reader and left the comparison behind, so a shared note was still kept twice.

**Rule.** Lines are cut at the line feed only (`linesOf`). What a line says is the line less its end (`bare`). Whatever reads or compares lines goes through `bare`; whatever is written is whole lines copied from git's copies.

**Must not change.**
- No byte of a kept line. A shared note is kept as main's copy, whole.
- A last record set before another only gains a line feed and a blank line.
- The code block reader in `docsize-rulings.mjs`, which the document check and four other tools share. A code block closed by such a line reads as never closed, and the log is left whole: safe, and held by a test.

**A new effect.** A copy that differs from main's only in its line ends is now the same note.

## 2. The "look by hand" lines
**The versions before, and why they went.** The first build followed this branch's lines forward and looked them up by their words; every wrong line came from the following. The first redesign followed nothing, and that stands, but it left the comparison to git's defaults for line ends, renames and failure, and read code blocks from a file still holding git's marks.

**Design: follow nothing.** A line is this branch's when the merged file adds it to main's copy. One comparison, main's copy against the merged file, says which lines and where. A file the step writes is read as it will stand, so a dry run, the run and a second run list the same lines.

**How git is asked** (`RANGES`, and one helper for every file):
- the fewest lines read as added;
- a renamed file is followed, however many there are;
- the person's own git settings known to change the list are set aside: how changes are joined, compared, coloured and labelled, how many renames are looked for, and a filter or another program that compares in git's place. A setting not met yet could still change it;
- a line that differs only in how it ends, or in spaces at its end, is the same line;
- when git cannot compare, the step says "look by hand: git could not compare…"; its exit code does not change;
- while any part of the log is left to the chat, no line of it is passed over as an example.

**Not listed**, accepted by the host (the script's head comment says so):
- a citing line taken out of the merged file by hand;
- one inside main's copy of a shared note;
- one both sides added in the same words at the same place.

**Doubts left.**
- Where a line of main's says the same and only blank lines part the two, either may be the one named. A test holds that exactly one is.
- In a log settled in part, a citing line inside a code block is listed too.
- A file renamed and more than half rewritten reads as new, so its old citing lines are listed.
- A line main wrote inside a block this branch moved is listed as this branch's, since git reads a move as an addition. Main's own citation is right, so look before changing it. Both third reads found it; the test and a tried cure are under [RECORDS-MERGE-READS-443].

**Must not change.** No citation is ever rewritten, and main's own lines are not listed, but for the doubts above.

## 3. The switches of the two required checks
**The versions before, and why they went.** First a test inside docs-guard held docs-guard's own switch: skipped, it ran nothing. Then `requiredCheck` listed what may stand in `docs-guard.yml`, and a test listed the same for "checks passed". A list judges a line by its name, never by what it does: checking out `main`, an early `exit 0`, or `code: 'false'` all passed.

**Cause.** GitHub counts a skipped check as passed (from the project's own notes, not yet tried), and one small edit can empty a check that still runs.

**Design: plain copies.**
- `docs-guard.held.yml` and `deploy.held.yml` hold every line that does something. Of `deploy.yml`: all above the jobs, the first job ("what changed") and the job "checks passed". The gate jobs change with the tests and are not held.
- Any difference is refused. The message names the first line that differs in both files, and says what to do. Comments, blank lines and line ends do not count; white space at a line's start or end does, and both lines are printed whole, so that a space or an indent shows (a no-break space or a byte-order mark still does not: point (e) of the item).
- The first job of "checks passed" compares `docs-guard.yml` on every pull request. For that its download list in `deploy.yml` names the file, the one line changed under `.github/`; it waits for his "merge live".
- `checks-passed.test.mjs`, which docs-guard runs, compares both workflows. So emptying either check is red in the other.
- One rule stays, since the copy cannot see a gate job: exactly one job of `deploy.yml` is named "checks passed".
- No command rewrites a copy.

**Added while building:** a line ends wherever YAML ends one, a lone carriage return among them, so nothing stands unseen behind a comment; the name "checks passed" is found with a comment after it or its key in quotes.

**What a meant change costs:** the same lines in the copy, in the same pull request, and the full gate run, since the copy counts as code. A test that names the changed line changes too: for the time limit, the one in `docsize-history.test.mjs` that holds the 8 minutes; the altered copies in `checks-passed.test.mjs` say so when a line they alter is gone. Since 1 Nov 26, 16 merges changed `docs-guard.yml` and 3 the held part of `deploy.yml` (Fable's count).

**Must not change.** `notesOnly`, `verdict`, the notes list, and the two tests in `docsize-history.test.mjs` that hold the 8 minutes, the four parts and the document check's exact lines.

## The readers' other finds
- **Built:** the four set-up runs that file ruling D9, in two cases (the read named one), must show they did their work; the message says a late part "was asked to end"; the replay does not count a heading inside a code block; a limit above 2,147,483 seconds is refused.
- **Not built, agreed by both:** comparing the self-test's count with a typed number. It would need editing with every new case; the printed count against the handoff's recorded one is the comparison.

## What is left open
Filed under [DOCS-GUARD-LEFTOVERS] in `OUTSTANDING.md`: the first proof on GitHub (done 23 Dec 26, pull requests 1044 and 1045), and what stays open: one pull request that switches off both workflows, a copy changed by rote, and another job reporting as "docs-guard" or "checks passed". Under [RECORDS-MERGE-READS-443]: main's line in a moved block, and the replay's reading of code blocks across git's marks.
