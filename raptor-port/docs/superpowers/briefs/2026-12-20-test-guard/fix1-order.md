# Fix round 1: the test guard (D4300). You build in this working folder. Commit nothing.

Read `raptor-port/scripts/test-guard.mjs`, its tests, and `D:/raptor-work/494/order.md` first. The build is committed.
Files you may change: those two scripts, the guard's own steps at the end of `.github/workflows/docs-guard.yml`, and the test
guard passages in `raptor-port/docs/file-map.md` and `raptor-port/docs/gates-and-deploy.md`. Stop and report before any other.

1. **A reason must not outlive what it explained.** Today one `Test-change:` line clears a file for the rest of the branch's
   life, so a check softened a week later is cleared unseen. A reason written in commit T covers only the flags that stood at T:
   what the guard reports for that path comparing T with the merge-base of the base and T. A flag at the head that was not there
   at T still needs a reason. Compare flags by kind, test and normalised code, never by printed text, so a comment, a
   reformat or a new neighbouring test does not bring a cleared flag back. Several reasons add up. When a file has a reason but
   a newer flag, say so plainly: which flags are covered, which are not. Consider and decide, with tests: a reason in a merge
   commit; a reason written before the change it names (covers nothing); main merged in after the reason, unrelated and
   touching the same check; a file renamed after its reason; duplicates of one flag (two at the head, one at T). Work out each
   distinct T once; a branch with ten such commits should still finish in well under a minute.
2. **The guard's own tests are slow:** 158 seconds in one process on this PC, inside a job with an 8-minute limit. Run
   them side by side (about four at once) from the one plain command the workflow uses, aiming under 60 seconds, every case still run
   and counted. A case that never ran must fail the command. No case dropped, none made to share a repo where that could hide a fault.

Red first for 1. Then break it on purpose, see a test go red, put it back byte for byte. Rerun the five past cases and
`--base $(git merge-base origin/main origin/claude/msq-b1-screens-135) --head origin/claude/msq-b1-screens-135` (52 files need a reason
today) and confirm the results are unchanged. Keep each run to about a minute, independent ones side by side, at most four.
Report: what changed, the choices you made, results, timings, what you did not check.
