# The last fix round of the test guard (his D4302; his "A", 20 Dec 26). You build in this working folder. Commit nothing.

Two blind readers read the fix round. The host ran their cases: all reproduced but the import one, which no case showed. He allowed ONE more small round, with a firm end: **if the check after it finds any other way to change an existing test unseen, however rare, the guard is dropped.**
So item 1 matters most: do not patch the one number, close the whole class.

Read: `raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/fix3-read1.md` and `fix3-read2.md` (the findings, causes, smallest fixes), `rethink-amended.md`, the script and its tests whole. Their cases as run: `D:/raptor-work/494/repro8.test.mjs` (5 red), `repro9.test.mjs` (8 red).
Files you may change: the two scripts, `.github/workflows/docs-guard.yml` (the guard's own steps), and the guard's passages in `raptor-port/docs/file-map.md` and `gates-and-deploy.md`. Stop and report before any other. No new exception, no more words in the adding rule, no new matching step.

## Fix
1. **What a statement is written down as must never lose a difference.** An expected `null` made `1e999` (or `1e400`) writes down the same, because the spelling is dropped and JSON turns infinity into null. Look for every way two different pieces of code can write down the same: every kind of literal (numbers, big integers, strings with
   escapes, a lone half of a character pair, regular expressions, templates), every field the parser leaves out or makes `undefined`, every key the script drops. Prefer keeping the spelling where the value cannot be trusted over a list of special numbers; asking about a harmless respelling is allowed, quote marks alone should stay free. Say in your report what you looked at.
2. An import's kind (default, whole module, named) is part of its name, so `import * as view` and `import { ImportNamespaceSpecifier as view }` differ; an empty `import type {}` removed is seen or named in the header.
3. `--worktree`: a file deleted in a commit and made again in the working folder is read and compared; only a file truly absent counts as deleted.
4. The report shows every check that went: when a removed or re-wrapped test is not paired, list the old checks inside it that are gone, in the job summary at least, one flag as now.
5. An added line is placed under the new test title, a lost one under the old.
6. Text made safe for GitHub stays tellable apart: `::` and `: :` must not print the same.
7. The workflow takes only a whole report (the count line and both inventories, or the explicit "could not check") as a report; anything else warns, in the log and the summary, and keeps a failing exit status.
8. The live branch is looked up by its exact name.
9. Free to close: a local function wrapped in brackets or a type (`const f = (() => …) as () => void`).

## Tests (red first; the whole file in about 60 seconds or less on this PC, at most four at once: merge or shorten cases that prove the same thing)
Every case of both readers; and **a probe on this project's own test files for item 1**: in a seeded sample of real test files, change one token at a time (a literal, an operator, a name, a keyword, a bracketed argument dropped), keep the edits that still parse, and the guard must flag each; formatting, comments and quote marks alone pass.
Put many edited files into one comparison so that it stays quick. Report how many edits, of which kinds, and every one that passed, with the reason.

## Prove it
Each fix undone in turn makes a test red. The five past softenings; `91d72572b8`, `ff4d27a9b8`, `cceea2be5b` ask, `2e72f23db9` does not; the last 15 merges (15 files in 6), `origin/claude/msq-b1-screens-135` (80 files, 339 flags), `origin/claude/draft-count-handover-360` (18, 61). Explain every difference.
Keep each run to about a minute, independent ones side by side, at most four at once. Run `npm run docsize` last.
Report: what changed and the line counts; what item 1's search covered and found; the tables; what you did not check.
