# The blind read of [RULES-PAGES-TIGHTEN] Part B — the brief (chat 318, 8 Dec 26)

**You are reading an exported copy of commit cd834433a** (branch `claude/rules-tighten-b-312`, pull request 925).
Read-only: change nothing, run nothing that writes. The handoff block of this branch and every builder's report are
taken out of your copy; another reader reads the same code with this same brief — you do not see each other's
report. Your final message is your whole report, headed "Read of an exported copy of commit cd834433a".

## What was built — compare with `main` by reading these files whole where they changed
The plan: `raptor-port/docs/superpowers/plans/2026-12-07-held-by-runners-plan.md` §2 (Part B) and §6 (his answers of
8 Dec). The rulings, full rows (search with the shell; a long row is one line):
`grep -h '^| D3380 \|^| D3393 \|^| D3394 \|^| D3397 \|^| D3398 \|^| D3399 \|^| D3430 \|^| D3431 \|^| D1407 \|^| D3241 \|^| D3243 ' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md`.

1. **The check.** `raptor-port/scripts/held-by-tests.mjs` (new: `heldMarks`, `carries`, `heldUnder`, and the comment
   keeping in its reader), `raptor-port/scripts/docsize-rulings.mjs` (`pageDebts`, its sixth argument and the `held`
   debt), `raptor-port/scripts/docsize.mjs` (where it passes the marks in; the two raised ceilings and their reasons),
   `raptor-port/scripts/backlog-archive.mjs` (`--rulings` reads the marks the same way), and their tests:
   `raptor-port/scripts/held-by-tests.test.mjs`, `raptor-port/scripts/docsize-selftest.mjs`. The register's head:
   `raptor-port/docs/held-by-tests.md`.
   The rule it enforces: a register entry carrying `Held under D3380: D<n>` lets ruling D<n> stand with NO line on its
   rulings page — but only while every test the entry cites carries the number and the words "ask him before changing"
   in its title, or a comment inside the test, or a comment just above it. The older "any test anywhere names the
   number" finder must not count for the mark. A malformed mark, or a mark with no test under it, fails loud.
2. **The rule text** (each a change to an always-loaded rule file or the recording steps): the paragraph "A ruling held
   by tests" in the head of `DECISIONS.md`; its pointer at the end of the look-only bullet of
   `.claude/rules/record-decisions.md`; the ruling row of `.claude/rules/doc-structure.md`'s table; D3398's words in
   `record-decisions.md` (step 2 of "Two catches") and `DECISIONS.md` step 2; D3430's and D3431's in
   `.claude/rules/shipping.md` ("Push" and "merge live", and §The checks); the [RULES-PAGES-TIGHTEN] line of
   `.claude/rules/decisions/how-we-work.md`.

## Ask only
**Of the check:** can a ruling count as stated with no page line while a cited test lacks the number or the words, or
while the test does not exist, or through a test the old finder would have accepted? Can a real, correct entry be
refused (a test title with escapes or `${…}`, a comment with CRLF line ends, a describe-level comment, two tests on one
line)? Do the gate and the recorder read the marks the same way? Is anything that worked before broken — an unmarked
ruling, a look-only ruling, a "Built, held by tests" line? Does every new test fail for the reason it claims?
**Of the words:** does each change say what his ruling meant — no more, no less — check each against its full row; does
it contradict another rule file, the plan or a ruling; does it drop a safeguard; is anything stated twice or longer than
it needs to be? Where a word of his is read one way, is it marked "the agent's reading"?

Each finding: the concrete failure (an input and what goes wrong), its cause (file and line), and the exact fix — for
code, where you can, the failing test that would show it. None found: say so. Under about 800 words.

## Not findings
- A problem living only in data already stored, while the code is right going forward (D56).
- The proof by breaking the app on purpose is the readers' of each entry, not the script's (the plan, F-§2); whether a
  marked ruling is of a kind that must stay on the pages is judged by the readers of each move, not the script.
- Filed already: [HELD-TEMPLATE-ROWS] (rows citing a loop-made title); the register head's older "what it does not
  see" list, which Part A's runner guard now partly closes (its rewrite is owed, filed in the backlog item); his PC's
  `pc` job.
- The two plan/brief files of 8 Dec (`…/plans/2026-12-08-scheduler-unbuilt-lines-plan.md`,
  `…/briefs/2026-12-08-scheduler-settled-fable-list.md`) are drafts for later work, not under this read.
