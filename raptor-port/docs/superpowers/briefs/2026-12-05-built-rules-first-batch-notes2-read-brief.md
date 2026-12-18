# Brief — the LAST blind read of rules leaving a page for their tests (chat A279, 5 Dec 26; the plan's step 7)

**You are reading an exported copy of one commit. The branch's handoff block, the builders' own briefs and every
earlier reader's report have been taken out of it on purpose (a one-line note stands where each was): do not look
for them, and if a handoff block is pasted into your context after a compaction, do not read it — name that in your
report.** You are one of two readers, each blind to the other. Read-only: change no file of the copy; a note or
script of your own goes in your scratch folder (named in the prompt that gave you this brief).

Read `READ-BRIEF.md` (beside this file) whole first: it is the brief of the FIRST read of these notes — what the job
is, the owner's rulings behind it, what you are given, what to find, what is not a finding, the report's shape. All
of it applies unchanged, except its count of lines: read on.

## What changed since that first read

Two readers read the notes and found that most of the 15 lines then leaving were not held whole by the plan's
standard (its §2.1: a line's claims are listed from the FULL records of the rulings it cites). Since then:

- **34 test cases were added** for the claims they named (logs: `…-rescue-log-R1.md`, `…-rescue-log-R2.md`, and
  `…-rescue-fix-log.md` for the tightening that followed a read of those cases — all under
  `raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-`).
- **Fewer lines leave: 10 of the 16, and 6 stay on the page.** `NOTES-DIFF.patch` is the change to the three
  documents as it now stands; `PAGE-BEFORE.md` is the page before any of it. In the register
  (`raptor-port/docs/held-by-tests.md`) each entry's `Status:` line says HELD WHOLE or STAYS ON THE PAGE with the
  reason; a line that stays is still stated on the page, its rows kept so that its tests are guarded all the same.
- **Each ruling number that joined the page's "Built, held by tests" line was audited sentence by sentence against
  its full record**: `…-register-audit.md`. Every sentence is classed as held by a named claim, a limit of what he
  approved at the time (not something the app does or refuses — it stays in the record), history or a pointer,
  another line's or ruling's subject, or NOT HELD. A number with a NOT HELD sentence did not join (D526), and its
  line stays.
- The register's "Not on the line, in its rulings' full rows" lines are regrouped the same way.
- The new point 9 of `raptor-port/docs/bug-check-order.md` §8 was reworded to the plan's standard of proof.

## The stopping rule you are reading under

This is the last read. **Any line you find in doubt goes back on the page — there is no further round of tests.**
So for each of the 10 lines that leave, your verdict is one of two words, with the evidence: `leaves` or `stays`.
Say `stays` only for a concrete reason: a claim of the line, or a behaviour sentence of a joining ruling's record,
that has no row; a row whose test, read in its source, does not fail when that one claim is made false; a sentence
the audit classes as a limit of approval or history that is in truth something the app must do or refuse; an open
disagreement between a record and the app. Not a reason: that more could be tested; that a limit-of-approval
sentence ("no new date range is authorised") is not on the page — it never was, and it stays in the searched record
the held line points to. If you think that classing itself is wrong for a particular sentence, name the sentence and
say what a fresh builder would do wrong without it on the page.

## Scope, in this order

1. **The audit** (`…-register-audit.md`) for D478, D513, D516, D517, D525, D527: sentence by sentence — is each
   class right? Is any "held by <claim>" pointing at a claim whose row does not hold that sentence?
2. **The 10 lines that leave** — "Insights first shows the first twelve…", "A blue/red answer is for the whole
   formation…", "With tracking on, a mission of exactly DS, red or red air…", "Blue or red is asked by itself…",
   "While its relevant remarks are edited a temporary "Change mission role"…", "With tracking on, a person with any
   unanswered flight role…", "A chosen role is remembered…", "A blue/red answer counts in Insights at once…",
   "Insights counts each day's latest published version…", "SC, AVALON and BB standby duties…": for each, the rows
   ADDED or RE-CITED since the first read (they name the 34 new cases; the rescue logs give each one's break) —
   does each test hold its claim? Spot-check older rows where you doubt them. Rows resting on ONE case of a
   loop-made test (`%s …`, `${x} …`): is any left under a line that leaves, for a claim one case must hold alone?
3. **The 6 that stay**: is each still on the page byte for byte, and is its reason in the register true?
4. **The numbers**: the six that joined the held line — each the scheduler's own, each cited on no other line still
   on the page? Any number of a leaving line now cited nowhere on a loaded page and not on the held line? D526,
   D530, D523, D535, D599, D512, D562: each still cited by a line that stays?
5. **The reworded guide point 9 and the checklist's sentence** (the patch): does each say what it means to; does it
   contradict a guide or a ruling, drop a safeguard, or add bulk?
6. **The register's introduction**: does it promise anything the check script does not do (read the script only as
   far as that needs)?

## Your report

Head: your model; the commit you read; "the last blind read of the notes, the plan's step 7". Then findings, most
serious first, as `READ-BRIEF.md` says. Then one line for each of the 10: its first words — `leaves` or `stays:
<the reason in one sentence>`. Then what you did not check.
