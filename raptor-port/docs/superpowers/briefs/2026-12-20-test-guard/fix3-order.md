# The one fix round: the test guard's amended design (his D4302). You build in this working folder. Commit nothing.

Two blind readers read your build; the host reproduced every case. The design's author, a fresh Fable, amended the design: two rules REMOVED (a reason's identity and its replay; the free title), the small faults settled.
**This is the only fix round the owner allowed. Build exactly the amendment, small and plain: no third exception, no more words in the adding rule. If a rule here proves wrong, stop and report.**

Read, whole: `raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/rethink-design.md`, then `rethink-amended.md` beside it (it wins where they differ), `new-read1.md`, `new-read2.md`; your `raptor-port/scripts/test-guard.mjs` and its tests.
Fable's patched copy, for reference, its changed lines marked AMENDED: `D:/raptor-work/494/rethink/b2/test-guard.mjs`, with `amend.test.mjs`, `wf-step.sh`, `wf-selftest.sh` beside it. Take what is sound; write it to the project's standard; leave no unused code and no AMENDED marks.
Files you may change: the two scripts, `.github/workflows/docs-guard.yml` (the guard's own steps), and the guard's passages in `raptor-port/docs/file-map.md` and `gates-and-deploy.md`. Stop and report before any other.

## Build
1. Reasons: section 1 of the amendment, both halves (the file AND its live copy unchanged since the commit carrying the line). The message says in plain words why an earlier reason no longer counts, and that a reason is best written last, once the work is ready.
2. Titles: section 2, the report step included. 3. Section 3, every line. 4. The header, as the amendment says.
5. The two readers disagree on a shallow copy: the comparison runs, the trial count says unknown. Never print a number that was not counted.
6. `gates-and-deploy.md`: the reason rule as it now stands, in a line or two: when to write it, and that a later change to the file or to its live copy asks again.

## Tests (red first; the whole file under about 60 seconds, at most four at once)
All the readers' new cases (`D:/raptor-work/494/repro6.test.mjs`, 8, and `repro7.test.mjs`, 9), reader one's truncated-history case rewritten to 5 above and the reason said; Fable's `amend.test.mjs` cases; the workflow steps run under bash with a guard that cannot start, one that fails its own tests, one that flags, one that is clean;
a reason after a merge of live that leaves the file alone (still covers), changes it (asks), or changes only its live copy (asks). Two tests of the same title, and same-shaped untitled blocks: a loss is never unlisted.
Where a reader showed that a test proves less than its title (reader two's table), make it prove it or rename it.

## Prove it
Every rule of the amendment broken in turn makes a test red. The five past softenings; `91d72572b8`, `ff4d27a9b8`, `cceea2be5b` ask, `2e72f23db9` does not; the last 15 merges (15 files in 6), msq (80 files, 339 flags), draft-count (18 files, 61 flags), the 98 ordinary commits (205 files in 65). Explain every difference from Fable's numbers.
Keep each run to about a minute, independent ones side by side, at most four at once. Run `npm run docsize` last.
Report: what changed and the line counts; the tables; each rule broken and the test that went red; anything unclear or wrong in the amendment; what you did not check.
