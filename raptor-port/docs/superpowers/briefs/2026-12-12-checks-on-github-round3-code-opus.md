# Fresh, blind Opus — narrow read of fix round 3 of [CHECKS-ON-GITHUB] — chat 375, 12 Dec 26

A fresh Opus helper (wrote none of round 3; saw no other reader's report of it and no walk) read commits 4f335e492, 675917832, e956c14e3 and 5be3ed9e6, read only, by the brief beside this file; its proof scripts in D:\raptor-work\375\round3-read\. Saved word for word from its hand-back by script.

---

Fresh, blind Opus: narrow read of fix round 3 of [CHECKS-ON-GITHUB] (commits 4f335e492, 675917832, e956c14e3, 5be3ed9e6), chat 375, 12 Dec 26

Nothing in the checkout was changed (git status is clean). Every file I made is in D:\raptor-work\375\round3-read\.

Baseline, run first:
- `node --test` on the planner and walk-trial tests: 53 of 53 pass (node-tests-out.txt).
- The planner tests in a copy laid out like the build job (no scripts/handpass): 42 of 42 pass (revert-tests-out.txt, "none").
- The real gitleaks 8.30.1 self-test: PASS in 37 s (selftest-out.txt).
- `--self-check`: every stand-in check PASS (selfcheck-out.txt).

================================================================
FINDINGS
================================================================

1. LOW, but it turns a real find green in a security gate, and round 3 introduced it: settleMerges reads the wrong file when the merge also holds a real file named "b/<path>".
- **Failing case:**
  - x.txt conflicts in a "bring main in" merge. Its hand resolution adds a fake key at line 2, and a later commit takes it out.
  - The merge also holds b/x.txt, unchanged on both sides, whose line 2 is "beta".
  - gitleaks names the conflicted file "b/x.txt". Because b/x.txt exists, the "b/" is not stripped.
  - settleMerges then reads b/x.txt line 2 ("beta"). Both parents hold that line, so the finding is dropped.
  - Result: the change scan exits 0 and the whole-history scan (branch landed and deleted) exits 0. The real key is never reported.
  - The control without b/x.txt (A0) is red, x.txt:2, in both scans.
  - The same A1 case against the secrets-scan.mjs from before e956c14e3 is red ("b/x.txt:2"). So round 3 turned a red into a green.
- **Cause:** secrets-scan.mjs, settleMerges:
  - the strip condition `startsWith('b/') && !has(c, f.File) && has(c, f.File.slice(2))` (about line 214) treats "b/<p> exists" as "not a conflict prefix";
  - `linesOf(c, f.File)` and the parent test (about lines 220-225) then judge a different file's line.
  - The header's "unreadable is never green" does not cover an ambiguous name.
- **Proof:**
  - settle-exp.mjs, case A1: settle-exp-out.txt, lines "WRONG A1 …";
  - the same run against the pre-round-3 runner: settle-exp-before.mjs, settle-exp-before-out.txt ("exit 1; found b/x.txt:2").
- **Precondition today:** the repo holds no file whose path starts with "b/" (0 tracked files). The only "/b/" paths are deep under docs/img/handpass/…, which a "b/<path>" clash would not hit. So it is not reachable on this repo now, but nothing guards it.
- **Fix:** when both `<merge>:b/<p>` and `<merge>:<p>` exist, keep the finding exactly as gitleaks reported it: no path-only ignore, no parent drop ("ambiguous keeps", like "unreadable keeps"). Better still, take the conflicted paths from the remerge diff's own "remerge CONFLICT … in <path>" header lines, and strip only those. Add A1 as a self-test case that must be RED.

2. LOW: an octopus merge's hand edit is read by no pass, in the change scan and the whole-history scan. Round 3's new step name and comments say the history scan reads "every merge's resolution".
- **Failing case:** `git merge --no-commit p q` (three parents), then a fake added by hand and committed, then taken out by a later commit.
  - Change scan: exit 0. Its merges pass reads "0 commits scanned (0 add lines)".
  - Whole-history scan: exit 0.
- **Cause:**
  - `--diff-merges=remerge` shows nothing for a merge with more than two parents (passMergesOpts, secrets-scan.mjs line 59).
  - Pass 1 shows any merge as no change.
  - The landed pass sees only the clean end.
  - The gap is round 2's in the change scan. Round 3 extends the merges pass to history and states in secrets-scan.yml's step name, the runner's header and gates-and-deploy.md that every merge's resolution is read.
- **Proof:** settle-exp.mjs, case D: settle-exp-out.txt, the two "WRONG D …" lines.
- **Precondition today:** this repo has 0 octopus merges (`git rev-list --all --min-parents=3 --count`). git refuses an octopus with conflicts, so this takes a deliberate `--no-commit` edit.
- **Fix, either:**
  - add an octopus pass, `-m --min-parents=3` over the same range, its findings run through settleMerges. settleMerges already drops every line some parent holds, so only the hand-added lines survive; or
  - narrow the wording to "every two-parent merge" in the step name, the runner's header and gates-and-deploy.md, and file the gap.

3. LOW: finding 6's fix still lets `--json` write over a project file through another spelling of the same path on his PC. This is the "equivalent paths" case the finding was about.
- **Failing case,** from raptor-port with the real defaults, a break on src/state/view.ts. Each of these is ACCEPTED, and each file exists:
  - the checkout's 8.3 short name (D: has them: OBJECT~1 for objective-hopper-cf647f): `D:\raptor-work\chats\Raptor\OBJECT~1\raptor-port\src\state\view.ts` (the break's own file, written over after its put-back), `…\OBJECT~1\raptor-port\package.json` and `…\OBJECT~1\raptor-port\PACKAG~2.JSO`;
  - `\\localhost\D$\raptor-work\…\raptor-port\package.json` and the same for src\state\view.ts.
  - Plain "SRC/state/view.ts" and "package.json" are refused, as intended.
  - A GitHub-like fresh temp target still passes.
  - "package.json." (trailing dot) is accepted, but Node treats it as a different file, so nothing is overwritten.
- **Cause:** breaks-plan.mjs checkJsonOut (lines 204-213) compares `resolve()` strings. resolve() follows neither 8.3 names nor UNC or junction routes. The "already exists inside the project" refusal applies only when the string starts with the project root.
- **Proof:** jsonout-equiv.mjs, output in jsonout-equiv-out.txt. It only calls the check and writes nothing.
- **Fix:**
  - refuse ANY existing target, wherever it is. GitHub's target is always a fresh file in RUNNER_TEMP, and a rerun on the PC can name a new file. The test line `assert.doesNotThrow(... 'elsewhere/breaks-1.json' ... exists: () => true)` would change with it;
  - and/or compare `realpathSync.native` of the target's nearest existing folder with the root and src.

4. LOW: finding 7's twin inside one file. A test whose full name repeats in the same file is credited by its namesake.
- **Failing case:**
  - guard file src/a.test.ts holds two tests both named "the row > saves".
  - Unbroken: the first passed, the second was skipped (a runtime `ctx.skip()`, the same mechanism finding 7 needs).
  - Under the break, the second fails.
  - Verdict: CAUGHT "1 failed, 1 passed", although the failing test never passed unbroken.
- **Cause:** breaks-plan.mjs testKey (line 143) is file plus fullName. vitest does not refuse duplicate names in a file, so the set collapses them to one key (passedNames line 150; the check at line 183).
- **Proof:** same-file-twin.mjs, output in same-file-twin-out.txt ("CREDITED").
- **Fix, either:**
  - add the test's ordinal among same-named tests in its file to the key. vitest's report order is stable for a file;
  - or give no credit for a key that is not unique in its file unless every holder of it passed unbroken.

5. LOW (a test that cannot go red): "the unbroken run hands back the tests that passed, each held by its file as well as its name" (breaks-plan.test.mjs, about line 310) passes with finding 7's fix reverted.
- **Failing case:** in a copy, testKey reverted to `testName(a)`. That test still passes. Only "Opus read 7" fails (revert-tests-out.txt, "revert: f7").
- **Cause:** the fixture's fullName is `${name} case ${i}`, which already contains "src/a.test.ts". `includes('src/a.test.ts')` and `endsWith('src/a.test.ts case 0')` hold with or without the file in the key.
- **Fix:** give it a fullName without the path, as the read-7 test does. Assert the key carries the report's absolute file path (for example startsWith('/home/runner/work/Raptor/Raptor/raptor-port/src/a.test.ts')), or that two files with the same test name give two keys. Or drop it: the read-7 test already holds the claim.

================================================================
EXPLICIT NEGATIVES (checked, sound)
================================================================

Finding 1, the build job:
- The test no longer reads scripts/handpass/breaks.mjs.
- 42 of 42 pass in a copy holding only scripts/ci and src/testing/unit-times.ts, the build job's layout.
- One protection is dropped, and nothing replaces it: no test now holds that breaks.mjs uses UNBROKEN_MINUTES as its limit rather than a fixed number. A rename of the export still fails at load, because ESM checks named imports when it links. Acceptable, but weaker than re-including that one file in the build job's sparse list, the reader's first option.

Finding 5, the walk trial:
- `if: always() && env.W_PICTURES != ''` is right.
- walk-trial.mjs writes all four W_ values to GITHUB_ENV in one go, only after every check passed (line 79), so a refused form leaves W_PICTURES unset and the upload is skipped.
- The `env` context does carry GITHUB_ENV values in later steps; the step's own `path:` already relied on that.
- A passed form whose walk made no pictures still fails on `if-no-files-found: error`, never uploading raptor-port//.
- A failed checkout or setup before Inputs also leaves it unset.

Finding 8: the wording now names "a break not caught" first. It is correct for every non-success result.

Finding 9 (5d):
- The new byMerge needs shared.txt line 10 under C.merge. Line 10 holds only the test merge's own password; line 9 is side's token.
- r5d's range, mainTip..side, holds no merge, so only the landed pass can satisfy it.
- The self-check shows the assertion firing for the lax and blind scanners ("5d: … not found by the landed pass"). It can go red.

Finding 6:
- The fold covers both the guarded list and the src/ prefix.
- REPO_ROOT comes from breaks-plan.mjs's own URL (scripts/ci up three levels gives the repo root, which holds raptor-port), so it is the same whether breaks.mjs, the test or the planner imports it.
- GitHub's real target, $RUNNER_TEMP/results/breaks-N.json, is outside /home/runner/work/Raptor/Raptor and fresh, so it passes. A GitHub-like temp target passes on his PC too (jsonout-equiv-out.txt, line 1).
- Ordinary PC use without --json is unaffected. Re-running `--json` onto the same file inside the project is now refused (exit 2); that is deliberate, not a fault.
- Reverting the fix turns "Opus read 6" red (revert-tests-out.txt, "revert: f6").

Finding 7, the unbroken run's and the break run's names:
- Both runs are on the same machine, from the same folder. The key's file part is vitest's own report name, the absolute path vitest found on disk, not the argument typed. So slashes (also put through norm), the drive letter and letter case match between the two runs.
- Every assertion verdictOf credits comes from a file fileOf found, so fileOfTest.get(a) is never undefined.
- No real catch is lost: a test that passed unbroken in its own file and fails under the break is still CAUGHT (the read-7 test's second half; revert-tests "none" 42/42).
- Reverting the fix turns "Opus read 7" red.

settleMerges (findings 2 and 4), with the real gitleaks (settle-exp-out.txt):
- **A key no parent holds is kept**, also:
  - in a CRLF file with two conflicts, fake at line 8 (case B: found "w.txt:8", its own path, the right line);
  - in a file renamed on the branch and conflicting with main's edit (case C: found "c.txt:3").
- **Line numbers:** gitleaks runs `git log -p -U0`, so a hunk's added lines are contiguous and StartLine is the merge file's own line. Both sides are split on /\r?\n/, so CRLF does not upset the comparison.
- **Lines a parent already holds:**
  - A block a parent holds anywhere in the same path (a "keep both" reorder, a repeated line, a key a parent holds elsewhere in the file) is dropped. That value then stands in a parent commit, which is read where it was added. In history, pass 1 reads every commit. In a change scan, the parent is either in the range or reachable from the base, that is on main.
  - A multi-line key is dropped only if the whole block stands together in a parent.
  - A re-indented or partly changed line is kept: red, the safe side.
- **Unreadable keeps the finding,** on every path:
  - the merge's file unreadable, or the line out of range: kept;
  - no parents listed: kept;
  - a parent's file unreadable: that parent cannot drop it;
  - offline with a missing blob: git fails, so kept;
  - a missing Commit: the parents' list is empty, so kept.
  - The one exception is finding 1 above, an ambiguous name.
- **Stripping "b/"** never renames a real file named "b/<p>": it strips only when "b/<p>" does not exist in the merge.
- **The rebuilt fingerprint** has gitleaks' own shape (commit:file:rule:line). The path-only and full .gitleaksignore lines are both applied after the rename (self-test check 8, real gitleaks).
- **No value is printed:** git's error output is discarded, nothing is logged, and only redacted gitleaks objects pass through.

Finding 3, the whole-history scan:
- The merges pass over `--all` runs settled, with the same red and warning rules (a warning on a pull request or push, red on a manual run).
- It is part of 5e, offline in a blobless clone after the download, which passes with the real gitleaks.
- Check 9 finds the intermediate merge's fake in conflict.txt under the merge, and not mainonly.txt.

Whether each new test or self-test check can go red:
- Planner "Opus read 6" and "Opus read 7": yes (shown by revert).
- "the unbroken run hands back … each held by its file": no (finding 5).
- Self-test checks 7, 8 and 9: yes. Each depends on what its fix does:
  - check 7 needs the drop;
  - check 8 needs the strip (a "b/q.txt" fails its `File === 'q.txt'`) and needs the script to apply the path-only ignore line (gitleaks alone misses the "b/" form);
  - check 9 needs the history merges pass. The self-check output lists 7, 8 and 9 failing for the lax and blind stand-ins.
- 5d: yes (above).

================================================================
TIDINESS NOTE (filed, not fixed)
================================================================

1. Anything unnecessary?
   - The test in finding 5 (it adds nothing to "Opus read 7").
   - In "Opus read 6", `checkJsonOut('../out/breaks-1.json', …, opts)` runs with `exists: () => false`, so it cannot show anything about "outside the project". The 'elsewhere' line does that.
   - verdictOf's `fileOfTest` Map could be a flat list of [file, test] pairs. A small point.
2. Anything said twice?
   - The "a parent's line can show as added" explanation sits both above passMergesOpts and in settleMerges' header. Acceptable: the first is a pointer.
   - The history pass's measured figure is in the code comment and the commit message. Fine.
3. Would a fresh reader follow every comment?
   - Mostly. settleMerges' point 1 says what happens when the merge holds "<path>" and no "b/<path>", but not what happens when it holds both (finding 1).
   - "every merge's resolution" in secrets-scan.yml's step name, the runner's header and gates-and-deploy.md is untrue for octopus merges (finding 2).
   - Two edited comment lines in secrets-scan.mjs now run well past the file's usual width: the header's history paragraph (line 26) and the passMergesOpts comment (line 54).

Proof files, all in D:\raptor-work\375\round3-read\:
- settle-exp.mjs and settle-exp-out.txt (findings 1, 2, and the B/C negatives);
- settle-exp-before.mjs and settle-exp-before-out.txt, with before-round3\secrets-scan.mjs (finding 1 was red before round 3);
- jsonout-equiv.mjs and jsonout-equiv-out.txt (finding 3);
- same-file-twin.mjs and same-file-twin-out.txt (finding 4);
- revert-tests.sh and revert-tests-out.txt, with the revert-f6, revert-f7 and revert-none copies (finding 5, and the can-go-red checks);
- node-tests-out.txt, selftest-out.txt and selfcheck-out.txt (the baseline).
