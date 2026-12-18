## Blind code read of commit 89a309917 ([CI-SPEED] option A): the browser parts split by time

Reader: a fresh Opus that did not write the code. I read no other reader's report, not HANDOFF.md's chat 346 block, and nothing under D:\raptor-work. I changed no repo file. All throwaway files are under C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\opus-code-read\.

Note: the working tree is being edited while I read. Uncommitted changes to `.github/workflows/deploy.yml` (the Leave War unit legs now 1/3..3/3) and `held-by-runners.test.mjs`. Every check below is against the commit itself, using `git show 89a309917:.github/workflows/deploy.yml` where it mattered. The guard script is unchanged since the commit.

### Verdict: no correctness finding (D489)
I found no path where a browser spec file or test that ran before stops running without anyone noticing. I also found none where a leg's failure or absence is read as a pass. Each claim below was proved by a run.

1. **The real GitHub run of this commit is green and complete.** Run 48670865890, merge commit 5c59271fe, 10m45s end to end.
   - The four raptor parts ran 279 + 161 + 254 + 226 = 920 tests across 46 files, each file exactly once.
   - Each leg's log ends "its N files ran, and no other".
   - `playwright test --project=raptor --list` gives 920 tests and 46 files, and no e2e file or config line changed since the merge base except the new `metadata` line. So the old `--shard` legs ran the same 920 tests.
   - lw-phone: 369 tests listed, and the two shards ran 185 + 184. lw-desktop is unchanged at 369.

2. **Playwright's handling of the file filters (1.62.1 source read).**
   - `forceRegExp` builds each argument as `new RegExp(arg, 'gi')`.
   - `createFileMatcher` resets `lastIndex = 0` before every `.test`, so the `g` flag carries no state between files. On Windows it also tests the forward-slash form of the path.
   - `parseLocationArg` only splits on `:<line>`, and the filters contain no colon.
   - Each filter is `[/\\]<name>$` with dots escaped. It cannot match `old-geometry.spec.ts`, `geometry.spec.ts.bak` or a different file.
   - The `i` flag only matters for two names that differ only by case. That would make two legs run the same file, and verify turns that red.
   - A name with a subfolder or an odd character makes `args` throw, so the leg goes red. None of the 40 most recent remote branches has such a spec file.
   - Proved locally: the per-part `--list` runs with the real filters give 9/12/12/13 files, no overlap, 46 in total. Each passes `verify`; feeding part 2's report to part 1's `verify` exits 1.

3. **Every machine computes the same plan.**
   - `filesOfReport` sorts the list. `planParts` orders by cost, then by name. The mean for unknown files is summed over the sorted list.
   - The times file and the commit are fixed for a run, and re-runs keep the same commit.
   - The 11 timed files that are not on this branch (cslong-users-fit, users-fit, the msq-* files) are ignored. A listed file with no time gets the mean.

4. **The `--list` inside `verify` does not overwrite the real report.**
   - Playwright's `resolveOutputFile`: an empty `PLAYWRIGHT_JSON_OUTPUT_FILE` is falsy, and an empty `_OUTPUT_NAME` gives the `!reportName` early return, so the report goes to stdout.
   - Proved: with both variables exported to a report path, `verify` left that file byte-identical (md5 unchanged).

5. **Bash under `-eo pipefail`** (the CI log confirms `bash --noprofile --norc -e -o pipefail`). A simulation (`step-sim.sh` in the scratch folder) shows the step ends in exit 1 when:
   - `args` fails after printing a line;
   - `args` prints nothing (the `[ ${#FILES[@]} -gt 0 ]` line catches it);
   - the tests fail (verify is then skipped);
   - verify fails after a passing run.

   `mapfile` hides nothing, and the filters reach Playwright whole.

6. **The runner guard on the real artifacts.** I downloaded all 18 reports of run 48670865890 and ran `verdict()` with the commit's deploy.yml:
   - The real reports give 0 fails.
   - Each mutation was red: part 3's report missing ("no report"); part 2's report renamed as part 3 ("does not say it is part 3 of 4"); `e2ePart` removed; a `shard` added to a part's report.
   - The real part reports carry `metadata.e2ePart: "k/4"` and `shard: null`. Old-style legs keep their `shard` check, which the new `part…` names do not trip.

7. **Artifact names, the "checks passed" job, pages.yml and required checks.**
   - Artifact names `geometry-raptor-part1of4` etc. match the guard's file names.
   - `checks-passed.mjs` reads job results only, so a red leg fails the geometry job and therefore "checks passed".
   - pages.yml keys on the workflow's conclusion.
   - The only required checks are "secrets scan" and "checks passed" (the ruleset, read through the GitHub API), so the renamed "geometry (lw-phone 1/2)" checks break nothing.

### One limit, by design (not a finding)
The guard does not itself notice a whole file missing from a part. Dropping datecal.spec.ts's suite from part 4's report still gave 0 fails. Only each leg's own `verify` stands against that, and it is sound only because all legs compute the same plan, which holds today. See tidiness question 3 for the one way a future edit could break that.

### Speed note, measured (not correctness)
After "what changed", 22 jobs now ask for a machine (before: 21), plus this pull request's Docs guard (6 minutes) against the free plan's 20. In run 48670865890:
- `unit (raptor 4/6)` waited 3m17s for a machine and set the run's end (finished 23:27:36; every other leg was done by 23:24:26).
- `build` waited 3m47s.

Queueing existed before this change (4 late starts in run 48660466438), and other chats' runs share the same 20 machines. Still, the header's 20 Oct note says "a further split should merge two legs first", and this change adds the lw-phone leg without merging two. Possible fix: fold `code check` into `build` (both about 1 minute), or drop a unit share where its times allow.

### Doc staleness (filed, not fixed)
- `raptor-port/docs/gates-and-deploy.md` line 20 still says "the seven `geometry`" jobs; there are now eight.
- The new trap paragraph there says a file moved into a subfolder shows "the report does not hold exactly its files". In fact `args` refuses it first with "is not a plain file name directly in the test folder".
- `scripts/e2e-times.mjs` quietly drops a run id that is not all digits, and quietly skips a leg with no report. This only affects the balance of the parts, never what runs.

### Three tidiness questions (filed, not fixed)
1. Playwright 1.62.1 has `--test-list <file>`, which matches exact paths relative to the test folder, subfolders included. I proved it with `--list`: lines `geometry.spec.ts` and `kbscroll.spec.ts` selected exactly those two files. Should the part legs use it instead of hand-built regexes, dropping `fileFilter`, its subfolder refusal and the regex reasoning?
2. In the deploy.yml step, the `export PLAYWRIGHT_JSON_OUTPUT_FILE/NAME` line is written in both branches of the `if`. And `[ "${#FILES[@]}" -gt 0 ]` repeats the script's own "has no file" refusal. Hoist the first, and drop or keep the second on purpose?
3. `e2e-parts.test.mjs` hard-codes `part: k/4` for k = 1..4. The unit side's `shard-plan.test.ts` instead reads n from the matrix and checks that 1/n..n/n are all there. Should the parts test do the same? Otherwise a later change of part count that leaves one part out would leave every remaining leg green, its `verify` passing and the guard blind to the missing files.

Key paths:
- C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b\raptor-port\scripts\ci\e2e-parts.mjs
- C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b\.github\workflows\deploy.yml
- C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b\raptor-port\scripts\held-by-runners.mjs
- C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b\raptor-port\docs\gates-and-deploy.md
