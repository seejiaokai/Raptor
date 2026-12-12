# Fresh, blind Opus — narrow code read of both fix rounds of [CHECKS-ON-GITHUB] — chat 370, 12 Dec 26

A fresh Opus helper (did not write either round; saw no other reader's report of these rounds and no walk) read round 1 (bfb1e79f2) and round 2 (c60c50561..187592100) in the checkout, read only; its proof scripts in D:\raptor-work\370\opus-read\. Saved word for word from its hand-back by script.

---

BLIND CODE READ: [CHECKS-ON-GITHUB], fix rounds 1 (bfb1e79f2) and 2 (c60c50561..187592100), by a fresh Opus reader

I did not see any other reader's report or any walk for these two rounds. The only earlier reports I read were the two the brief named (the Astra and Opus code reads of 12 Dec 26). I changed nothing in the checkout and pushed nothing. Every file I made is in D:\raptor-work\370\opus-read\.

What I read:
- Both diffs.
- These files in full: breaks.yml, walk-trial.yml, secrets-scan.yml, deploy.yml (the build job), breaks-plan.mjs and its tests, walk-trial.mjs and its tests, probes-gate.mjs and its tests, breaks.mjs, perf-port.cjs (the checks part), perf-verdicts.cjs, secrets-scan.mjs, secrets-scan-selftest.mjs, .gitleaksignore.

What I ran:
- `node --test` on the three test files: probes-gate 14/14, walk-trial 11/11, breaks-plan 40/40 in the full checkout.
- The breaks-plan tests again in a copy laid out like the build job's checkout: 39/40.
- `secrets-scan-selftest.mjs --self-check`: PASS.
- The real self-test with gitleaks 8.30.1 and git 2.55: PASS.
- My own scripts against the real scanner and the real planner functions. All are listed below.

================================================================
FINDINGS
================================================================

1. HIGH: the build job goes red on every code pull request. This branch included: its runs were in progress when I looked.
- **Failing case:** the new test "the set-up room holds the unbroken run's own limit plus checkout and install, and breaks.mjs uses that limit" (breaks-plan.test.mjs line 123) reads `../handpass/breaks.mjs`. deploy.yml's `build` job checks out without `!/raptor-port/scripts/handpass/`. The test file's own line 3 says so ("the build job's checkout leaves scripts/handpass/ … out"). So "Break tests planner" throws ENOENT, `build` fails, and `checks passed` fails.
- **Proof:** D:\raptor-work\370\opus-read\sparse-sim\ is a copy of raptor-port/scripts/ci plus src/testing/unit-times.ts, with no scripts/handpass. Running `node --test scripts/ci/breaks-plan.test.mjs` there exits 1, 39 pass and 1 fail, with ENOENT on scripts\handpass\breaks.mjs. Output: D:\raptor-work\370\opus-read\sparse-sim-out.txt. The full checkout gives 40/40 (full-out.txt).
- **Fix:** either
  - re-include that one file in the build job's sparse list, after the exclusion line: `/raptor-port/scripts/handpass/breaks.mjs`; or
  - move the assertion to a test that runs where the file exists.
  
  Do not "skip when missing": the test could then never go red on GitHub.

2. MEDIUM: the new merges pass (`--diff-merges=remerge`) can turn a clean pull request red with main's own old line. That contradicts the comment above passMergesOpts ("never what a parent brought in").
- **Failing case:** main holds a line gitleaks flags (already on main before the pull request's base). A "bring main in" merge has a conflict in that file. The hand resolution keeps both sides, but puts main's line above the branch's lines.
  - The remerge diff is git's text diff of the conflict-marked tree against the resolution, and the shortest diff moves main's single line rather than the branch's three. So main's line shows as `+` under the merge.
  - The change scan exits 1: "generic-api-key in b/list.md line 2, commit e2eb189c1ca9 (in a merge)".
  - No line of the resolution is new.
  - The fingerprint is new, so no `.gitleaksignore` entry covers it.
  - Clearing it means a `.gitleaksignore` edit, which itself triggers the whole-history scan.
- **Cause:** secrets-scan.mjs line 58 and line 227. The remerge diff is a text diff against the conflict-marked tree, and reordering a hunk shows a parent's lines as added.
- **Proof:** D:\raptor-work\370\opus-read\remerge-exp.mjs (case E1), output in e-out.txt.
- **Fix:** filter the merges pass's findings before they count. For each finding, read the merge's file at StartLine in memory. Drop the finding if that exact line already occurs in either parent's version of the file (`git show <merge>^1:<path>` and `^2`). Never print it. Add the E1 shape as a self-test case that must stay green.

3. MEDIUM: the whole-history scan still never reads a branch's intermediate merge resolutions. This is Astra 16's near neighbour; round 2 closed it for the change scan only.
- **Failing case:** a branch's hand-resolved "bring main in" merge adds a key, a later commit takes it out, and the branch lands on main and is deleted. A manual history scan exits 0: "nothing found in the whole history".
  - Pass 1 (`--all`) shows the merge as no change.
  - Pass 2 (`--first-parent` on main) sees only main's merges.
- So every past pull request's intermediate resolutions stay unread, although D1408 asks for "the whole history".
- **Cause:** secrets-scan.mjs lines 229-232. History mode has no merges pass.
- **Proof:** D:\raptor-work\370\opus-read\history-miss.mjs, output in history-miss-out.txt ("MISSED").
- **Fix:** add `passMergesOpts(['--all'])` to history mode, with the same red/warning rules as the other passes and the finding 2 filter, plus a self-test case. Its time on the real history should be measured, because it re-merges every merge.

4. LOW: in the merges pass, a file that had a conflict comes back as "b/<path>". So the six "<path>:rule:line" entries in `.gitleaksignore` (judged not a secret "wherever it stands") do not apply to it.
- **Failing case:** an evil merge adds a judged line to q.txt.
  - With no conflict, the finding reads "q.txt", and a `.gitleaksignore` line `q.txt:generic-api-key:2` suppresses it (exit 0).
  - With a conflict on q.txt, the same line comes back as "b/q.txt". The same ignore line does not match, and the scan exits 1.
- **Cause:** remerge diff puts a "remerge CONFLICT …" line in the file header, and gitleaks' diff reader then keeps the "b/" prefix.
- **Proof:** D:\raptor-work\370\opus-read\remerge-exp2.mjs (F1, F2), output in e2-out.txt. Case E1 of finding 2 shows "b/list.md" too.
- **Fix:** in secrets-scan.mjs, for merges-pass findings:
  - strip a leading "b/" when `<merge>:<path without b/>` exists;
  - apply the commit-less `.gitleaksignore` entries in the script, or rebuild the fingerprint;
  - add a self-test case with a conflicted file.

5. LOW: the walk trial's form refusal still uploads the whole raptor-port folder. That is the exact case walk-trial.mjs's header says is closed ("an empty name uploaded the whole project").
- **Failing case:** any refused input, the empty pictures folder included.
  - `inputs` returns 1 before writing anything to GITHUB_ENV, so W_PICTURES is unset.
  - "Keep the pictures and the log" runs `if: always()` with `path: raptor-port/${{ env.W_PICTURES }}/`, that is `raptor-port//`. That is every checked-out file under raptor-port (scripts/handpass included), uploaded as a 14-day artifact.
  - The run is red anyway.
- **Proof:** with GITHUB_ENV pointed at D:\raptor-work\370\opus-read\github_env.txt, `FORM_PICTURES=` and `FORM_PORT=80` each print REFUSED, exit 1, and leave the file empty.
- **Fix:** `if: always() && env.W_PICTURES != ''` on the upload step, or write W_PICTURES before any other check can refuse.

6. LOW: Astra 12's fix still lets `--json` overwrite project files on his Windows PC through an equivalent path. Astra's repair named "including equivalent paths".
- **Failing case, from raptor-port/:** each of these is accepted:
  - `--json SRC/state/view.ts`, where view.ts is the file the break rewrites (the same file on Windows): the results are written over it after the put-back;
  - `--json Src/ui/drag.test.tsx`;
  - `--json package.json` and `--json scripts/handpass/breaks.mjs`.
- **Cause:** breaks-plan.mjs checkJsonOut (around lines 191-197) compares resolved paths with case-sensitive string equality and a `startsWith` on "src/". It guards nothing else.
- **Proof:** D:\raptor-work\370\opus-read\jsonout-case.mjs, output in jsonout-case-out.txt.
- **Fix:**
  - On win32, compare lower-cased paths.
  - Refuse an existing file inside the project (or any file git tracks). GitHub's target is a fresh file in RUNNER_TEMP, so it is unaffected.

7. LOW: Astra 13's fix judges "passed unbroken" by the test's name alone, and vitest's fullName does not include the file.
- **Failing case:** guard file A's "the row > saves" passes in the machine's unbroken run. Break N names only file B, whose own "the row > saves" was skipped unbroken. Under the break, B's test fails, and the verdict is CAUGHT.
- **Cause:** breaks-plan.mjs passedNames and verdictOf `passedUnbroken.has(testName(a))`.
- **Proof:** D:\raptor-work\370\opus-read\passed-by-name.mjs, output in passed-by-name-out.txt ("CAUGHT … PROVED").
- **Fix:** key the set by the normalised file plus fullName, both in passedNames and at the check.

8. LOW: since Astra 14, the report's explanation for the commonest red run is wrong.
- **Failing case:** a run where a break is NOT CAUGHT, every planted-miss proof included.
  - breaks.mjs now exits 1, so the break job ends "failure".
  - The report then adds: 'a break machine ended "failure" (see its own log: a crash, a time limit, or a file left changed)'.
  - A crashed machine can no longer be told from an ordinary miss by that line.
- **Cause:** breaks-plan.mjs `report`, the BREAK_JOB_RESULT line, together with the new exit code in breaks.mjs line 145.
- **Fix:** reword it to include "or a break not caught". Or only add the line when some planned result is missing or the "Nothing left changed" step failed.

9. LOW: a new self-test assertion cannot fail.
- In 5d, `r5d0` scans `mainTip..side`, which holds no merge, so no pass can ever report `C.merge`. The "commits pass alone found the test merge's own fake" check is always satisfied. Check 3's r3c already proves that point properly.
- Also, `byMerge` accepts side's token line under the merge in the landed pass, so the new merge-only password (Astra 15's "distinct fake") is never singled out. The check still proves the merge's file was read, because any finding under C.merge in shared.txt requires that file.
- **Fix:** drop r5d0, or give it a range that contains the merge. Assert the password's own line, line 10 of shared.txt, under C.merge.

================================================================
EXPLICIT NEGATIVES (checked, sound)
================================================================

The secrets scan:
- The history step's new `if:` runs after a red change scan.
- It still skips when the self-test, the install, the "what" step or the download fails, or when history was not asked for (history=yes always implies download=yes).
- The change scan's red still fails the job, and the self-check's new workflow assertions match the file.
- The merges pass in a blobless clone with lazy fetching on (an ordinary small pull request): it reads, fetches what it needs, and finds an intermediate-merge fake (E2 in e-out.txt).
- The merges pass on modify/delete, add/add, binary, rename/rename, rename/delete and file/directory conflicts: it reads with no "could not be read" and no count mismatch (E3 in e-out.txt; remerge-exp3.mjs, output in e3-out.txt).
- The merges pass on a range with no merges reads "0 commits scanned", with no false error.
- Self-test check 6 discriminates as intended: a first-parent diff of the intermediate merge would re-read mainonly.txt. Stand-in scanners fail it.
- `gitleaks --redact` stays on every pass, and the merges pass prints no value.
- Check 3, rebuilt (commits pass alone, landed pass alone, then both), still discriminates.

The probes gate:
- A failing run cannot read as passed. Each output needs exit 0 and exactly one verdict line, and that line must be the pass.
- The per-check lines (" ok"/"FAIL") never match the tally pattern.
- perf-port exits 0 only when 4 checks ran with 0 failed.
- The output is read as text (setEncoding).
- ceilingHolds and scrollHeld refuse -1, 0 and NaN.
- A missing surface or seat makes the check count short or throw, and both give exit 1.
- GitHub's logged 400 → 400 and 1082 nodes pass.

The walk trial's form:
- A script must match `scripts/handpass/<name>.mjs` and exist. No option, path or `..` gets through.
- The arguments allow no glob, shell or space-run characters.
- The port must be 1024-65535.
- The pictures folder must be named and sit under docs/img/handpass/.
- A non-walk script under scripts/handpass/ (there are 4,254, libraries and breaks.mjs among them) can run, but it cannot end green: the upload demands files in the freshly named folder, and a slash-free argument cannot hand breaks.mjs a list.

The walk trial's server:
- port-free probes all three loopback addresses.
- `served` needs the body to equal this build's dist/index.html, with the run's own process alive. `$!` is the vite node process, since nohup replaces itself with it, and bash reaps it if it exits, so a dead server is never taken for alive.
- vite's `base: './'` serves `/`.
- It works as user 1001 in the container.

The break job:
- The time limit now holds: 14 + 4 minutes a break covers about 3 for set-up, 10 for the unbroken run and 4 a break.
- breaks.mjs uses UNBROKEN_MINUTES.
- The report job's checkout now holds the lists, and a missing list yields empty names, never a crash.
- The dead trial-file branches and plan's `/.github/` checkout are gone.

Round 1:
- Machines are now held to their own numbers, and the comparison ignores order.
- A plant outside the chosen numbers is refused.
- A timeout is never CAUGHT.
- A report that contradicts its exit code is ERROR.
- A file that ran no test is ERROR.
- A missing file is SKIPPED, with no crash.
- The broken line is written inside the try/finally.
- Every run has its own report file.
- vitest is started directly by node (node_modules/vitest/vitest.mjs exists), with SIGKILL on timeout, so file names with spaces stay whole.
- The PC run exits 1 on any miss.

Can each new test go red?
- Yes for the probes-gate verdict tests, the walk-trial tests (each refusal and the two server cases), self-test check 6, and the round 1 planner tests. Each would fail if the code it holds were reverted.
- The exceptions are r5d0 (finding 9) and the breaks.mjs source-read test, which goes red for the wrong reason on GitHub (finding 1).

================================================================
TIDINESS NOTE (filed, not fixed)
================================================================
1. Anything unnecessary?
   - The walk trial's "pictures folder already there" refusal can never fire on GitHub, because the checkout leaves docs/img/ out. It only matters on a PC.
   - r5d0 (finding 9).
   - Two tests only grep source text (setEncoding; the require and call lines in perf-port). They hold structure, not behaviour.
2. Anything said twice?
   - The list of loopback addresses and the waiting loop appear three times: probes-gate's portAnswers, its waitFor, and walk-trial's waitServed. waitServed is a stricter copy of waitFor.
   - The set-up arithmetic is explained both in breaks.yml's comment and in breaks-plan.mjs.
3. Would a fresh reader follow every comment?
   - passMergesOpts' "never what a parent brought in" is untrue (finding 2).
   - secrets-scan-selftest.mjs's header still lists checks 1-5; check 6 is described only inline.
   - breaks-plan.test.mjs line 3 ("every fixture is written here … scripts/handpass/ … out") is contradicted by its own line 123.
   - perf-port.cjs `const REF ='file://'` lost a space when it was edited (cosmetic).

Proof files, all in D:\raptor-work\370\opus-read\:
- sparse-sim\ and sparse-sim-out.txt, with full-out.txt for comparison (finding 1);
- remerge-exp.mjs and e-out.txt (findings 2 and the E2/E3 negatives);
- remerge-exp2.mjs and e2-out.txt (finding 4);
- remerge-exp3.mjs and e3-out.txt (negatives);
- history-miss.mjs and history-miss-out.txt (finding 3);
- jsonout-case.mjs and jsonout-case-out.txt (finding 6);
- passed-by-name.mjs and passed-by-name-out.txt (finding 7);
- github_env.txt (finding 5);
- probes-gate-test-out.txt, walk-trial-test-out.txt and breaks-plan-test-out.txt (test runs in the full checkout).
