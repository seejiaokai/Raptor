# Step 1 of [CHECKS-EACH-MERGE]: quick checks while a job is fixed (his D4701, 28 Dec 26, chat 635)

The order of the four steps: `2026-12-28-checks-each-merge-order.md`. High risk: it changes what may go live. No app code changes, so no walk; GitHub itself is the thing tried (§7).

## 1. What he gets
A job's pull request gets one full check when it is built, a quick one (about 5 minutes) at each save that fixes something, and one full check at the end. Nothing goes live on a quick one. Until this is live, every save runs the full check, as today.

## 2. Facts read or measured, 28 Dec 26
- GitHub lets a change into `main` on two checks by name, "checks passed" and "docs-guard"; nothing else, and it does not ask for a branch level with `main` (read from the ruleset). **It counts a skipped check as passed.**
- **A gap open today:** a run of `deploy.yml` started by hand on a branch skips "checks passed" and leaves it, skipped, on that commit (seen on `6824df1737`, run 52196744500). On a pull request's newest commit, a red job could then be let in.
- `deploy.yml` does not start when a draft is marked ready.
- The parts of a quick check on recent green runs: code check 0.7 min, starting at 0.2; build with its small tests 4.1 to 4.3, after it. So about 5.5 from start to end. The document check runs beside it, 3.5 to 5.
- 21 unit test files only read the project's files (no app import): 1.3 s in all by the times file.
- **Two of the three unsteady tests are already mended on `main`** since 01:33 that day (pull request 826): the month line (`aprilMonthsDrawn`) and the flash (`__flashes`). All 7 month-line failures read were of older versions. The third is not: §5.
- Seven of the guards' own test files are run by no workflow: `ask-gate-clear`, `ask-gate-list`, `bg-cwd-guard`, `code-check-stop`, `compact-hooks`, `install-guard`, `script-guard`.

## 3. The quick check: a draft
**The sign is GitHub's own draft state.** GitHub refuses to merge a draft, whatever its checks say: the first lock. Forgetting the draft only runs a full check; forgetting to mark it ready stops the merge. Both slips are safe.

`deploy.yml`:
1. `pull_request` gains `types: [opened, synchronize, reopened, ready_for_review]`, so marking a job ready starts its full check by itself.
2. The first job says which it is: output `quick`, `${{ github.event_name == 'pull_request' && github.event.pull_request.draft }}`.
3. `pc`, `unit`, `geometry`, `held-by-runners` and `tracker` also need `quick != 'true'`. `build` and `code-check` run on both.
4. On a quick run `build` also runs the tests that only read files (`scripts/ci/reading-tests.mjs` lists them by rule: a unit test file that reads the disk and imports nothing of the app, plus those that hold a document against the app: `perms`, `rally-workspan`). A full run has them in its unit parts.
5. The record "which files this run tested" is written on a full run only.
6. **The second lock, the name.** The last job always runs (`if: always()`, no event condition: it is never skipped, which closes §2's gap) and its name is `${{ github.event_name == 'pull_request' && needs.changes.outputs.quick != 'true' && 'checks passed' || 'quick check only' }}`. On a quick or a hand run there is then no "checks passed" on that commit at all, and GitHub waits for one. Why not a red one: `early-link.mjs` refuses a commit with any red run, so the early link would be lost each time a job is marked ready without a new save.

`checks-passed.mjs`:
- `verdict` reads `quick`. Only a plain "true" or "false" is an answer, anything else fails. Quick: `build` and `code-check` must have passed, and it says "quick check passed: not enough to go live". Full: as today, so a quick run that somehow bore the full name fails too, its parts being skipped. A push or a hand run: every part but the code check.
- `differs` counts every job whose `name:` holds the words "checks passed", an expression too: exactly one. The held copy pins the whole line.

Nothing in `early-link.mjs` changes: a quick run has no record and no job "checks passed", so it proves nothing. New tests hold that, and that a quick and a full green run of one commit are proved by the full one.

`report.mjs`: a job whose newest run is a quick one reads "NOT CHECKED. Only the quick check has run: not enough to go live."

**Ways round it, each tried or tested:** ready marked with no new save (new run, §7) · ready marked while the quick run goes (same group: it is cancelled, the full one starts) · a quick run run again after ready (it keeps its draft answer: no "checks passed") · a full green commit made a draft and ready again (that commit did pass in full) · notes alone on a draft (quick; then ready, seconds) · an old branch (GitHub runs the workflow of its trial merge, `main`'s new one).

## 4. Two gaps in what counts as a note
- `EXCEPT` becomes a list of patterns: the register, `.claude/hooks/**`, and each document a test reads: `data-model.md`, `engine-rules.md`, `remarks-vocabulary.md`, `walk-scripts.md` (`pc-fixes.test.mjs` reads it), and any more the next point finds. `cannot-happen-today.md` is read by no test (its test reads the app). The same lines go last in the push lists of `deploy.yml` and `pages.yml`; the test that compares them stays.
- **So that the list cannot go stale:** the download lists of `build`, `unit`, `geometry` and `tracker` leave out every file `NOTES_ONLY` calls a note and put back `EXCEPT`. A test that reads a note then fails, file not found, the first time it runs on GitHub. The first run of this pull request is the search for the others. A test compares the four lists with the two constants. Not caught: a test that looks whether the file is there and passes if not.
- `build` runs the seven guards' tests no workflow runs. One that cannot run on Linux is named in the report and filed, never skipped in silence.

## 5. The unsteady test
`e2e/leavewar.spec.ts`, "on a phone the grid shown again after Approvals…": it waits for "no stripes", then counts the drawn days once. A grid with nothing drawn yet has no stripes either, so the wait ends too early (6 failures read, all "drawn days in view: 0"). **The mend:** one wait for both, no stripes AND days drawn, same 4 seconds. Nothing is loosened (D4503): both checks stand, and a grid left striped or empty still fails. **Proof:** the app's own wake on being shown broken on purpose: red. 40 repeats on GitHub's machines before and after; the month line and the flash 40 times each too.

## 6. Every test that fails and then passes, by name
`scripts/ci/unsteady.mjs`, called by the job `held by the runners`, which already holds every report:
- `note`: the app files of this run get one id (git's list of the tested tree, notes left out). A failed test is kept under that id with its leg, file and title. When a later run or a re-run of the same id passes it, or a browser test passes on its one retry, it goes on the record `unsteady-tests` (kept 90 days), on the run's page and as a warning.
- `list [--days 14]`: each such test, how often, when last.
- It never turns a run red. It needs `actions: read` on that one job.
- Not covered: the Tracker's set and the probes, which write no report by test; a failure whose app files then changed.
- The chat whose run logs one looks into it that day: mended, or filed by name.

## 7. The trial, on this job's own pull request
Every answer is GitHub's own, read by a script; nothing is merged by it.
1. Opened ready: a full check, green, "checks passed" there. The list of every test (project, title, result) is the same as `main`'s last run, but for the new ones.
2. Made a draft, a save pushed: the quick parts only; its minutes; no "checks passed" on that commit; GitHub says it cannot merge.
3. A test broken on purpose in a heavy part: green as a draft.
4. Marked ready with no new save: a full check starts by itself. GitHub's merge state is read every 10 seconds from the click to the end: never "clean" before "checks passed" is green; here it ends red on the planted break. Then the break is taken out.
5. A run started by hand on the branch leaves no "checks passed", skipped or not.
6. A change to `data-model.md` alone and one to a hook alone are app changes to the first job (tested by the script, not by two more pull requests).

**The real try to merge** a job just marked ready cannot be made before his word: if the lock failed, it would go live. So it is made on his "merge live" for this very job: closing notes saved as a draft, marked ready, the merge tried at once and expected to be refused, then the full check, then the merge.

## 8. The written rules, in force the moment this is live
- `shipping.md` and `shipping-steps.md` (The loop, "Done" means LIVE, The checks): open ready once built; `gh pr ready <n> --undo` before the first fix is pushed; `gh pr ready <n>` after the last one; before his look, the last full check green; a change he asks for, or another job's app change brought in, goes round again. "Green" always means "checks passed" on the last pushed commit, never a quick run's green. The two habits: `main` brought in just before his look is asked, and again only if another merge leaves it behind; chats suggest who goes first, the order stays his.
- `bug-check-order.md` §5 (the order of steps, which machine), `bug-check-checklist.md` step 7, the overnight guide's pull request line, `how-we-work-when-needed.md` §Secrets and the repo, `gates-and-deploy.md` §Now, `file-map.md`.
- Marks in the full rows of D1086, D1089, D902, D1742 and D4638, as D4701 owes them.
- Reads: a fresh Opus for each rule line; the working guides by Astra, then a fresh, blind Opus.

## 9. Left out, and why
Step 2's rules on a failed `main`, D4702's notes list, any split of tests, the hold-back of the short parts (D4638): each its own step. The seven-file list of `NOTES_ONLY` is not widened. Taking step 1 back is one line: `quick` always false.

## 10. Order of building
Red tests first for §3 and §4, then the workflow and its held copy; §5; §6; the rules; then the pull request. Mid-build review: none, each piece is undone by one commit; the code read at the end is the high-risk one (two Astra, one Opus).

Files it changes: .github/workflows/deploy.yml, .github/workflows/pages.yml, raptor-port/scripts/ci/deploy.held.yml, raptor-port/scripts/ci/checks-passed.mjs, raptor-port/scripts/ci/checks-passed.test.mjs, raptor-port/scripts/ci/early-link.test.mjs, raptor-port/scripts/ci/reading-tests.mjs, raptor-port/scripts/ci/reading-tests.test.mjs, raptor-port/scripts/ci/unsteady.mjs, raptor-port/scripts/ci/unsteady.test.mjs, raptor-port/scripts/report.mjs, raptor-port/scripts/report.test.mjs, raptor-port/e2e/leavewar.spec.ts, raptor-port/docs/file-map.md
