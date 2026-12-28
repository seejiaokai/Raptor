Cleared: V-0aafbf76 by helper ab302f6ba80843ada, 471 lines of its files written before
Build: claude/checks-each-merge-631
# Step 1 of [CHECKS-EACH-MERGE], version 4: quick checks while a job is fixed (his D4701, 28 Dec 26, chat 635)

The order of the four steps: `2026-12-28-checks-each-merge-order.md`. High risk: it changes what may go live. No app code changes, so no walk; GitHub itself is the thing tried (§7). Version 1's two reads, and what was taken: `../briefs/2026-12-28-checks-step1-plan-reads.md`.

## 1. What he gets
A job's pull request gets one full check when it is built, a quick one (about 5 minutes) at each save that fixes something, and one full check at the end. Nothing goes live on a quick one. Until this is live, every save runs the full check, as today.

## 2. Facts read or measured, 28 Dec 26
- GitHub lets a change into `main` on two checks by name, "checks passed" and "docs-guard", and does not ask for a branch level with `main`: the level check in the four merge steps is the only guard of that, and stays.
- GitHub's own page on required checks: a skipped one counts as passed; only the newest run of a workflow on the commit counts; a run started by hand never counts. (Version 1 called a hand run a gap: it is none.)
- `deploy.yml` does not start when a draft is marked ready.
- On recent green runs: code check 0.7 min, starting at 0.2; build with its small tests 4.1 to 4.3, after it: about 5.5 from start to end. The document check, beside it, 3.5 to 5.
- About 21 unit test files only read the project's files: 1.3 s in all by the times file.
- Two of the three unsteady tests are already mended on `main` (pull request 826, 01:33 that day): the month line and the flash. All 7 month-line failures read were of older versions. The third is no unsteady test: §5.
- Seven of the guards' test files are run by no workflow: `ask-gate-clear`, `ask-gate-list`, `bg-cwd-guard`, `code-check-stop`, `compact-hooks`, `install-guard`, `script-guard`.

## 3. The quick check: a draft
**The sign is GitHub's own draft state.** GitHub refuses to merge a draft whatever its checks say: the first lock. Forgetting the draft only runs a full check; forgetting to mark it ready stops the merge. Both slips are safe.

`deploy.yml`:
1. `pull_request` gains `types: [opened, synchronize, reopened, ready_for_review]`: marking a job ready starts its full check by itself.
2. The first job's new output `quick` is `${{ github.event_name == 'pull_request' && github.event.pull_request.draft }}`.
3. `pc`, `unit`, `geometry`, `held-by-runners` and `tracker` also need `quick != 'true'`. `code-check` runs on both, and `build` too: its condition gains "or quick", so that a quick check builds on GitHub once the project is private as well (there `pc` alone does the full one).
4. On a quick run `build` also runs the tests that only read files. `scripts/ci/reading-tests.mjs` lists them by rule: a unit test file that reads the disk and imports nothing of the app, and by name the two that hold a document against the app, `perms` and `rally-workspan`.
5. The record "which files this run tested" is written on a full run only.
6. **The second lock, the name.** The last job keeps its condition; its name is read from GitHub's event itself, not from the first job's answer: `${{ github.event.pull_request.draft && 'quick check only' || 'checks passed' }}`. On a draft's commit there is then no "checks passed", and GitHub waits for one. A cancelled first job cannot change the name. Why not a red one: `early-link.mjs` refuses a commit with any red run, so the early link would be lost.

`checks-passed.mjs`:
- `verdict` gets both, the first job's `quick` and, apart from it, the event's draft state. Each must be a plain "true" or "false", and the two the same, or it fails. Quick: `build` and `code-check` must have passed; it says "quick check passed: not enough to go live". Notes alone: passes as today, under the draft's name. Full: as today, so a skipped part fails it.
- `differs` counts every job whose `name:` line holds "checks passed", in an expression too: exactly one. A job name made by an expression is allowed to the last job, `unit` and `geometry` alone, the two beginning with their own word: any other is refused.

`early-link.mjs` does not change: a quick run has no record and no job "checks passed", so it proves nothing. New tests hold that, and that a quick and a full green run of one commit are proved by the full one. An earlier red quick run of that commit still means the ordinary wait: written in the steps.

`report.mjs`: a job whose newest run is a quick one reads "NOT CHECKED. Only the quick check has run: not enough to go live."

## 4. What counts as a note
- `EXCEPT` becomes a list of patterns: the register, `.claude/hooks/**`, `.claude/settings.json` (two guards' tests read it) and the documents a test reads: `data-model.md`, `engine-rules.md`, `remarks-vocabulary.md`, `walk-scripts.md`, and any more the next point finds. `cannot-happen-today.md` is read by no test. The same lines go last in the push lists of `deploy.yml` and `pages.yml`; the test that compares them stays.
- **So that the list cannot go stale:** `unit`, `geometry` and `tracker` download no `.md` file but those in `EXCEPT`. A test that reads one more then fails there, file not found. Only `.md`: everything else stays, for one test lists the workflows and would quietly read fewer. A test holds the three download lists to `EXCEPT`. Before this is relied on, the list of every test and its result is compared with `main`'s. Not caught: a test that passes when its file is missing (none found by either reader), and `build`'s own tests, which keep every file; those were searched by hand.
- The guards' tests: the two `ask-gate` ones join their sister in the document check, which always runs; the other five join `build`. Timed first; `build`'s limit goes from 10 to 15 minutes. One that cannot run on Linux is named in the report and filed, never skipped in silence.

## 5. The unsteady tests: two steady, the third no test's fault (version 4)
Measured on GitHub's machines, 28 Dec 26:
- The month line and the flash: 80 passes of 80 each. Mended on `main` already, and steady.
- "on a phone the grid shown again after Approvals…": **version 3 had its cause wrong.** Its mend was built and tried and failed as often as the test on `main` (5 and 4 of 40; slowed three times, 10 and 6), so it is taken back. A recording of every frame shows why: the app itself draws the days, then blanks the grid (29 stripes, no day) and draws them again. The test goes red when its look falls into that moment.

So the test stays as it is on `main`: waiting past the blank would hide a fault a person can see (D4503). The fault goes into the backlog as an app fault with its recordings, a job of its own, for this one changes no app code. Until it is mended the test can still go red now and then; §6 names it each time.

## 6. Everything that fails and then passes, by name
A last small job, `failed then passed`, on every run, quick, full and `main`'s, after the test parts and whatever they did, never after "checks passed". It has `actions: read` and is no part of any verdict. It can never turn a run red: `continue-on-error: true` stands on the job itself (a test holds that line), and the script ends well whatever GitHub answers. It runs `scripts/ci/unsteady.mjs note`:
- **What it takes down:** from the runners' reports each failed test by project, file and whole name with its groups; a browser test that passed on its one retry; and from GitHub's own list of the run's parts each failed part and its step, and each part cut off at its own time limit. Parts cancelled because a newer run cancelled their whole run are left out: they say nothing (both cases tested). So the Tracker's set, the probes, `build`'s tests, the guards and a part with no report are named by part and step.
- **When it is "failed then passed":** the run's app files get one id (git's list of the tested tree, notes left out). Failures are kept under that id, each attempt apart. When a later attempt or run of the same id really passes that very test, or that part and step, it goes once on the record `unsteady-tests` (kept 90 days), on the run's page and as a warning. A part passing says nothing of a test: a test needs its own pass.
- `unsteady.mjs list [--days 14]`: each, how often, when last.
- Not covered: a failure whose app files then changed. The chat judges that one itself.
- The chat whose run logs one looks into it that day: mended, or filed by name.

## 7. The trial, on this job's own pull request
Every answer is GitHub's own, read by a script; nothing is merged by it.
1. Opened ready: a full check, green, under "checks passed". The list of every test (project, whole name, result) is the same as `main`'s last run, but for the new ones.
2. Made a draft, a save pushed: the quick parts only; its minutes; no "checks passed" on that commit.
3. A test broken on purpose in a heavy part: green as a draft.
4. The document check green on that commit first, so that only "checks passed" is missing. Then marked ready with no new save: a full check starts by itself. GitHub's merge state is read every 2 seconds for the first 3 minutes, then every 15. **Every reading must be BLOCKED**, or not known yet; CLEAN, UNSTABLE or HAS_HOOKS before "checks passed" is green fails the trial, for GitHub can merge in each. It ends red on the planted break, still BLOCKED.
5. The break taken out as a draft, and marked ready while that quick run still goes: the quick one is cancelled, the full one green, and only then does GitHub call the job mergeable.
6. A change to `data-model.md` alone and one to a guard alone count as app changes (the script's tests).

**Not tried: a real merge of a job just marked ready.** On `main` a broken lock would put it live without his word, and a place apart to try it needs a new project or a changed merge rule on his account. He is told. No save is made after his "merge live" (D1742).

## 8. The written rules, in force the moment this is live
**The loop, for a chat that knows none of this** (`shipping.md` short, `shipping-steps.md` whole):
1. Built: open the pull request, ready, not a draft: the first full check, during the first of the walk and the read. A clash with `main` starts no run at all: bring `main` in first.
2. Before the first fix is pushed: `gh pr ready <n> --undo`. Each push is then a quick check. The job's own tests go beside it with the chosen-tests send.
3. The last fix in: still a draft, bring `main` in and save the closing records.
4. `gh pr ready <n>` once no run of that commit is going. See within two minutes that a full check has started; if none has, or it was cancelled, draft and ready again.
5. "Green" means "checks passed" on the last pushed commit, never "quick check only", and the run has ended (the early link asks for a finished run). Only then his look.
6. A change he asks for, or a clash whose settling changed this job's own app code: from 2 again (D1742, D1746). Another job's change brought in before his "merge live": from 3. After it: bring `main` in with the job still ready, nothing else saved, one full check, then the four steps; his word stands.
7. At the merge the four steps stand, the level check above all, and the merge names the commit whose checks were read: `gh pr merge <PR> --merge --match-head-commit <commit>`.
- The two habits: `main` brought in just before his look is asked, and again only if another merge leaves it behind; chats suggest who goes first, the order stays his.
- The day it is live every running chat gets one line (D4401), the open drafts named (884, 1021, 1022, 1076): their next save is a quick check, and they need the ready mark for a full one.

**The other pages:** `shipping-steps.md` §"Push" and "merge live" (the tests a chat runs by hand before a notes merge: those §4 now runs by itself leave that list), `bug-check-order.md` §5, `bug-check-checklist.md` step 7, the overnight guide's pull request line, `how-we-work-when-needed.md` §Secrets and the repo, `gates-and-deploy.md` §Now, `file-map.md`. Marks in the full rows of D1086, D1089, D902, D1742 and D4638, as D4701 owes them.
**Reads:** a fresh Opus for each rule line; the working guides by Astra, then a fresh, blind Opus.

## 9. Left out, and why
Step 2's rules on a failed `main`, D4702's notes list, any split of tests, the hold-back of the short parts (D4638): each its own step. `NOTES_ONLY` is not widened. A hand run of the checks can hide a full result from the printed report, which then says "not checked": older than this, and safe. Asked today about an old merge of `data-model.md` alone, the live check waits for a run that never was: accepted. Taking step 1 back is one line: `quick` always false, the name plain.

## 10. Order of building
Red tests first for §3 and §4, then the workflow and its held copy; §6; the rules; then the pull request. Mid-build review: none, each piece is undone by one commit; the code read at the end is the high-risk one (two Astra, one Opus).

Files it changes: .github/workflows/deploy.yml, .github/workflows/pages.yml, .github/workflows/docs-guard.yml, raptor-port/scripts/ci/deploy.held.yml, raptor-port/scripts/ci/docs-guard.held.yml, raptor-port/scripts/ci/checks-passed.mjs, raptor-port/scripts/ci/checks-passed.test.mjs, raptor-port/scripts/ci/early-link.test.mjs, raptor-port/scripts/ci/reading-tests.mjs, raptor-port/scripts/ci/reading-tests.test.mjs, raptor-port/scripts/ci/unsteady.mjs, raptor-port/scripts/ci/unsteady.test.mjs, raptor-port/scripts/report.mjs, raptor-port/scripts/report.test.mjs, raptor-port/scripts/held-by-runners.test.mjs, raptor-port/scripts/pages-publish.test.mjs, raptor-port/docs/file-map.md
