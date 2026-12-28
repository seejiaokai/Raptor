# The two reads of step 1's plan, version 1 (V-e3a1cd54), and what was taken (chat 635, 28 Dec 26)

The plan: `../plans/2026-12-28-checks-step1-plan.md`. Both readers blind to each other, high thinking: Astra (GPT-6.3), and a fresh Opus, who is also the plan check's checker.

## What was taken
- **Taken whole:** every merge state must be BLOCKED (Opus 1); no save after his "merge live" (Opus 2, Astra 2); the name read from GitHub's event, apart from the first job's answer, and the two compared (Astra 3, Opus 4); the private project's quick check builds on GitHub (Opus 5, Astra 5); whole test names, project, attempts, and the parts with no report by test (Opus 7, Astra 8); the loop written step by step, clashes and open drafts with it (Opus 8 and 12, Astra 4); `settings.json` (Opus 9); the guards' tests timed first (Opus 10); the script's rule, not a count (Opus 11); a second look in the unsteady test (Astra 9); the merge names its commit (Astra 1).
- **Settled at the source:** the readers differed on a run started by hand. GitHub's page on required checks says it never counts for a merge: Astra was right, the plan's "gap open today" was wrong, and it is gone from the plan.
- **Taken in part:** leaving the notes out of the test machines (Astra 6: one test lists the workflows and would pass on fewer): now only `.md` files, only on the three test legs.
- **Not taken:** a real merge tried on an isolated target (Astra 2): it needs a new project or a changed merge rule on his account; he is told it was not tried. The printed report hidden by a later hand run, and the live check asked about an old notes merge (Astra 7): older or harmless, both err to "not checked"; the plan's §9 says so. The branch level with `main` (Astra 1) is the four merge steps' own guard already (D1746): kept, and named.

## Astra's read, as it came

NOT READY

I found one way the final app files could go live unchecked, and several gaps in the proposed safeguards. I found no proved escape through a normal draft save followed by marking it ready.

Line numbers below refer to `2026-12-28-checks-step1-plan.md` unless another file is named.

### Findings

**1. Blocks · 26–36, 66 · The final combination can escape.** Proved from the live GitHub rules and `shipping-steps.md:47–53`. A passes, B changes the app and merges, then GitHub can accept A without testing A+B. The existing merge lock and branch comparison protect chats following them. Keep both explicit. Under the lock, verify the actual latest full result, both required checks, the tested files and the exact commit being merged. Restart if either branch moves. [GitHub’s rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#require-status-checks-to-pass-before-merging).

**2. Blocks · 59–63 · The final trial risks the very escape it tests.** Proved from the instructions. Saving closing notes after approval and attempting an immediate real merge breaks the promised final check before his look. Ten-second observations can miss a short opening. Another outstanding check could explain a refusal. Try the actual merge against an isolated target with matching protections, the document check already green and a fresh commit. Prove which check refused it. Keep the real release on the normal sequence.

**3. Should fix · 10, 26–30, 36 · The two safeguards share one answer.** Proved. A quick verdict accepts skipped heavy parts even if its displayed name wrongly becomes “checks passed”. Counting literal words misses another expression assembling that name. Derive the name independently from the original event and draft state, reject disagreement and test deliberately wrong names. GitHub [permits expressions](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#context-availability). Its [required-check rules](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) exclude hand-started workflows altogether. The claimed existing hand-run escape is false. Renaming every main repeat and hand run “quick check only” is unnecessary and misleading.

**4. Should fix · 21–23, 36, 66–69 · Other chats lack recovery instructions.** Proved three ready requests and four drafts are open, including conflicting requests #1092 and #1022. Installation starts nothing. Existing drafts can miss their first full run. Turning draft starts nothing. Ready starts neither document checks nor previews. [Conflicts prevent pull-request runs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request). Tell existing chats when to refresh, resolve clashes early, recover missing checks and repeat the correct ready run. The push guard cannot police ready clicks or repeats. Write these cases into the named guides.

**5. Should fix · 23, 29 · Private and notes-only drafts.** Proved from `deploy.yml:224–232,308–315`. His private PC is excluded from quick runs while the hosted build excludes jobs assigned to his PC. Neither builds. Notes-only drafts also skip both required quick parts. Specify each combination, including the PC replacing the full hosted set.

**6. Blocks · 39–41 · Removing notes silently weakens a test.** Proved. `unitswitch.test.ts:79–84` examines workflows present. Removing `docs-guard.yml` leaves a passing test examining fewer files. Guard tests also need settings and existing planning documents (`install-guard.test.mjs:164`, `ask-gate-list.test.mjs:33,65,77`). Keep current downloads, add known exceptions and prove missing inputs cannot quietly reduce coverage. Wholesale trimming exceeds step 1.

**7. Should fix · 34, 66 · Reports can select the wrong run.** Proved from `report.mjs:47–56,106–119`. A later hand run or second request can hide the full result. Repeats retain their run number. Match request, event, commit and attempt. Show failures first. `early-link.mjs:105–112` still refuses an earlier red quick run despite full success. Document the ordinary wait. `live-check.mjs:124–126` can reinterpret historical notes merges and await checks never started. Preserve their original classification.

**8. Should fix · 47–52, 77 · The failure record is incomplete.** Proved duplicate titles in `reorder.test.ts:63,107`. The reader drops their enclosing groups. Retries can replace reports, and quick runs never reach the collector. Save each attempt before replacement, include project and complete test name, require an actual subsequent pass and count once. Cover build, guards, Tracker, probes and changed-file cases. Wire the new tests into regular checks.

**9. Small · 44 · Keep the second observation.** Reasoned from `leavewar.spec.ts:9081–82`. The combined wait fixes the empty-grid race but could accept a briefly drawn grid that immediately disappears. Recheck both conditions afterwards. Keep the broken-wake trial and four seconds.

### Checked and sound

- Draft refusal, ordinary ready events, full-only evidence, cancelled runs providing no proof, and unchanged files previously passing in full.
- Both other browser repairs already present.

**Not checked:** No runs or merges started. Trial two requests sharing one commit, overlapping ready and repeated draft runs, cancellation and an older full repeat after main moves. GitHub’s exact ordering remains unproved.

Rulings: None made.

FIND 1-9 | NOT THE APP | 2026-12-28-checks-step1-plan.md

END OF READ

## The Opus read, as it came

U1 AGREES D4701 "then a quick check, about 5 minutes, at each save that fixes something": the heading and the step it names
U4 AGREES D4701 "a quick check is the build, the original's 728 answers, the code check, the document check and the tests that only read the project's files": §3 points 3 and 4, while the repo is public
U6 AGREES D4503 "Never weaken a test to pass; no reason excuses it.": §5, one wait for both; a grid left striped or empty for 4 seconds still fails
U7 BREAKS D4701 "every test that fails and then passes is logged by name and looked into": §6 leaves out the Tracker's set and the probes. It does not say that it also misses the tests `build` runs, or a part that ends with no report. It should read: where a part writes no report by test, the job and step that failed and then passed on the same app files are logged by name
U8 AGREES D4701 "No app change goes live until that last one has passed on its final app files": steps 1, 2, 3 and 5
U8 PRESS D4701 "No app change goes live until that last one has passed on its final app files": step 4, read GitHub's merge state every 10 seconds and see that it is BLOCKED each time until "checks passed" is green. "Never clean" does not show it, because UNSTABLE and HAS_HOOKS can be merged too
U8 BREAKS D1742 "pushes nothing between his word and the merge": the last paragraph of §7 saves closing notes after his "merge live". It should read: his leave for that one extra save is asked in the message that asks for his "merge live"; or no such save, with step 4's BLOCKED answers as the proof
U9 AGREES D1086 "the agent opens the pull request as soon as the job is built": "open ready once built"
U9 AGREES D1089 "every area still checked on every run": it holds for every full check, and the mark D4701 owes is listed
U9 AGREES D902 "GitHub's run of the pull request is its full check, and nothing merges until that run is green": the last full check, with its mark listed
U9 AGREES D1742 "merges at once if the run on its last pushed commit is green": "checks passed" on the last pushed commit, never a quick run's green
U9 AGREES D4638 "every test still runs on every run (D1089)": it holds for every full check, with its mark listed
U9 AGREES D4701 "and again only if another job goes live first; chats suggest who goes first, the order stays his": the two habits
U9 AGREES D1746 "checks its branch is level with main — if not, brings main in": "again only if another merge leaves it behind"
U9 APART D4681: it refuses merges after a failed `main`. That is step 2, and no line of §8 rests on it
U10 APART D4702: the shorter notes list is step 4, left out by name, and no answer here rests on it
U10 AGREES D4638 "On GitHub the long test parts start first, the short jobs held back a couple of minutes": left as it is
U10 APART D4681: step 2, left out by name

HOLDS V-e3a1cd54: (1) §7's last paragraph saves notes after his "merge live", against D1742: ask his leave for that one save beforehand, or drop it; (2) §7 step 4 must expect BLOCKED at every reading, not "never clean"; (3) §6 must also log by job and step what writes no report by test (the Tracker's set, the probes, `build`'s own tests, a part cut off with no report)

## SECOND READ

**NOT READY.** The design holds. No road found lets a quick run alone reach `main` through a pull request. Two points block; each needs only a few changed lines in the plan.

**Blocks**
1. **The trial could pass with a broken lock** (plan §7.4). GitHub's own list says UNSTABLE means "mergeable, but some commit statuses aren't passing". With the required check wrongly counted as passed and other parts still running or red, the state would be UNSTABLE, never "clean". Change: every reading must be BLOCKED; CLEAN, UNSTABLE or HAS_HOOKS fails the trial. *Proved from GitHub's documentation.*
2. **Notes saved after his "merge live"** (§7, last paragraph) break D1742. Change: as the HOLDS line says.

**Should fix**
3. **The hand-run gap stays open on older branches** (§2, §3 "an old branch"). A pull request run uses the trial merge's workflow, but a hand run uses the branch's own file. A branch without the new `main` still leaves a skipped "checks passed". Change: say so, and add the rule: no hand run of this workflow on a branch until it holds the new `main`. *The skip is proved (run 52196744500); which file is used is reasoned from GitHub's rules.*
4. **A quick run cancelled early takes the required name** (§3.6). If the first job is cancelled, its answer is empty, so `!= 'true'` gives "checks passed", red. The last job does still run after such a cancel (run 52222818487). This is safe, but "no 'checks passed' on that commit at all" is then untrue. Change: give the name only where `quick == 'false'`. Add to the trial: ready clicked while the quick run is going, then a full green on that same commit, and GitHub allows the merge. §7 never shows a commit with a quick and a full run becoming mergeable.
5. **Private repo:** a quick run there would test almost nothing and end red. `pc` is skipped as quick, and `build` is skipped by its own condition (`deploy.yml` 310-315). Change: `quick` is false unless GitHub's machines run the parts. *Reasoned from the conditions.*
6. **The name "quick check only" also lands on full runs:** `main`'s repeat and hand runs. `report.mjs` takes the newest run of the workflow, so a hand run on a fully passed commit would print "Only the quick check has run". Change: a third name for push and hand runs, and a report test for it.
7. **The failed-then-passed record** (§6):
   - It misses `build`'s own tests. "PC bookings and push guard" is 3 of that job's 4 minutes and depends on timing.
   - It can name the wrong test: `fromVitest` keeps only the short title. Two tests of one title in one file, one failing and one passing, look like a test that recovered. Use the full name with its groups, and the browser project.
8. **§8 is not enough for a chat that knows none of this.** Add:
   - The order: last fix, `main` in, closing records saved, all while a draft, then ready. As written, records saved after ready cost another full check.
   - A clashing branch starts no run when marked ready: bring `main` in first.
   - After marking ready, see that a full run has started. If a late quick run cancelled it, run the full one again.
   - How the job's own tests are sent at each quick save (D4701's reading).
   - `shipping-steps.md` §"Push" and "merge live" still tells chats to run the document-reading tests by hand before a notes merge. §4 changes that, and §8 does not list the section.

**Small**
9. `.claude/settings.json` belongs in `EXCEPT`: `copy-place-guard.test.mjs` 232 and `install-guard.test.mjs` 164 read it. The first GitHub run would find it.
10. `build` stops at 10 minutes and gains seven guards' tests plus the reading tests, with no time given. Two of those files hold about 180 tests. Measure them before promising "about 5".
11. By my rough search, 22 unit files read the disk and import nothing of the app, not 21. Let the script's rule decide, not the count.
12. Four drafts are open: 884, 1021, 1022 and 1076. Their next save gets only the quick check, so tell those chats when this goes live (D4401).

**Checked and sound**
- `needs` is allowed in a job's name (GitHub's documentation).
- The ruleset asks for the two checks by name, not for a level branch, and nobody may bypass it.
- Cancelled runs end "cancelled", which the early link ignores. A quick run has no record and no "checks passed", so it proves nothing there.
- A re-run keeps its old draft answer.
- Retargeting a pull request starts no run, so it stays blocked.
- A stale trial merge is harmless: once the branch holds `main`'s newest commit, the tested files are the branch's own.
- The live check reads only how runs ended, so the new last job does not mislead it.
- The unsteady test's mend: both checks stand, read in one look, in the same 4 seconds. A grid blank for part of that time now passes; the striped grid already had that allowance.
- Leaving out notes: I found no test that would pass for the wrong reason. The folder-listing tests I opened read `src`, `scripts` or git's own list.
- The seven guards' tests are indeed run by no workflow.
- Nothing is more than step 1 needs.

**Not checked**
- Nothing was run on GitHub, so whether a later full green replaces an earlier red of the same name on one commit is reasoned; point 4's trial would show it.
- The seven guards' tests on Linux, and their times.
- The measured minutes in §2, and the 6 and 7 failures the plan says it read.
- Force-cancelled runs.
- The overnight guide and `gates-and-deploy.md`, beyond a search.

END OF READ

FINDS: none
