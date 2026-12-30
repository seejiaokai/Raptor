# Step 1's fixes read, and the redesign that followed (chat 635, 28 Dec 26)

Five fresh readers on the fixes (commit 8d14dd2740), blind to each other; then, since the same faults were still found in three pieces, a fresh Fable's
cause and redesign (D4340). The first reads: `2026-12-28-checks-step1-build-reads.md`. **Where the plan's §3.4 and §6 differ from the last part here, this holds.**

**What was done with them.**
- The redesign is built as written: the list of what failed and then passed, the guard on job names, the plain list of file-reading tests, the download lists,
  the guards' own tests as the last step. Built beside it: `always()` on every step of the list's job (a cancelled run would skip them otherwise), and the
  condition on a test "meant to pass" left out, for the last try's own result says it.
- *The document check's start at the ready mark* (three readers): taken back, not kept. Its own test forbids it, and a check cancelled by hand is run again by hand.
- *The guides' findings*: all taken.
- *The step that asked "was the whole run cancelled?"*: gone again. The trial (run 52278074835) and the next read both showed it says no inside that job, so a
  cancelled run's parts were kept as failed. The job does not run in a cancelled run at all.
- Three expectations of this branch's own new tests are turned round, none ever live: a pass in a run begun beside the failing one is no
  "then passed" any more; the guard that failed with a leg is named too, under the parts; a cancelled part is read as one cut off at its limit, whatever it had run, for a cancelled run is
  not read at all.
- **The redesign was read again** by two fresh Astras and a fresh Opus (commit be77a24f4d; at the end here). All taken, but: *the early link and the printed
  report should leave the list's job out of what they judge* (both Astras): not taken. Each step of the job has its own limit now, all together under the job's, so
  it cannot be cut off; should it still fail, the link waits for `main`'s own check: slower, never wrong, and the strict proof stays whole. *GitHub's totals
  held against what it gave*, and the ten rules no test holds that the Opus lists: accepted, for they cost a line on a list that only informs.
- **The last fixes were read once more** (commit cf719922a4; at the end here): a fresh Opus and one Astra READY, the other Astra asking again for the early link to
  leave the list's job out. Still not taken, and the reason stated whole: GitHub may stall before a job's first step, which no limit of a step covers; past
  15 minutes of that the link waits for `main`'s own check. Slower, never wrong. The rest is taken: the first job's own failures, the step order held by the
  one step that may follow, the test of a part cut off put back at the script.
- **The final lines were read a last time** (commit c674290269; at the end here): both Astras READY. One accept, the same from both: the first job failing on a
  change to notes alone, and passing on the next push rather than on a second try, is not named.
- **The last full check** (run 52283344710): green, the same 33,482 test cases as `main`'s last run, none missing. One browser test failed once and passed on its
  retry, and the list named it: filed under [LW-APPROVALS-PHONE-FLAKE]. **Merged on his "merge live", 28 Dec 26, 19:38;** the main link showed it early, proven.
- 31 rules were taken out in turn: a test went red for 29; the other two showed the condition that was then left out.
- Tried on real runs: 51961627092 (its recovery named), 52242896841 (cancelled whole: nothing), 48833907609 (cut off at its limit: named).

## The trial (the plan's §7), on pull request 1098, 28 Dec 26, 10:00 to 11:13 UTC

GitHub's answers on whether it could be merged were read both ways it gives them, every 2 seconds for 3 minutes after a mark, then every 15. Nothing was merged.
1. **A quick run** (52271105543): 6 minutes 15 seconds, the quick parts only, no "checks passed" on its commit.
2. **A test broken on purpose in a slow part** (52272437363): green as a draft. A step of the list's job failing on purpose: GitHub lists the job as passed.
3. **Marked ready with that test in and the document check green** (52273778023): the full check began by itself 3 seconds on. 142 readings, all BLOCKED, to its
   red end. (An earlier read had seen "unstable" before "checks passed" answered: not met once.)
4. **Marked ready while the quick run went** (52278074835, then 52278340723): BLOCKED at every reading, the quick run cancelled, the full one begun by itself; it went red on
   the planted test alone.
5. **Its failed part run again, no file changed:** BLOCKED until "checks passed" was green, CLEAN at that very reading. The planted test and its part were named on
   the run's page and by `unsteady.mjs list`, once each.
6. A change to a document a test reads, or to a guard, counts as an app change: the script's tests.
Not tried: a real merge; a part cut off at its own limit inside a whole run.

## Astra 1, the gate

NOT READY

Chat 635 · Blind review · High thinking · Commit `8d14dd2740`

**1. BLOCKS — Every good pull request fails the document check.**  
`.github/workflows/docs-guard.yml:18`, `raptor-port/scripts/plan-gate-count.test.mjs:166`.

Marking ready now starts the document check, but an existing test expressly forbids `ready_for_review` anywhere in that workflow. Every run fails, including notes alone. GitHub requires this check.

I reproduced the assertion failure against the exact revision. [GitHub’s run](https://github.com/seejiaokai/Raptor/actions/runs/52271105560/job/161648075032) failed at that very test step.

Keep the ready event. Test that the plan-counting step itself remains independent of draft status. Separately require all four events. Report the changed expectation under D4503, with D4701.

**2. SHOULD FIX — STILL THERE, Astra 1 #3. The browser tests omit files shipped with the app.**  
`deploy.yml:543–549,697–703,854–860`, `checks-passed.test.mjs:106–111`.

Add `raptor-port/public/help.md`. It correctly starts a full check now. But all three test downloads still remove every Markdown file except six named documents. The browser and Tracker jobs rebuild without the new public file. The ordinary build includes it.

I checked all three lists. Restore `/raptor-port/public/**` after the Markdown exclusion and extend the comparison test to require it.

**3. SHOULD FIX — STILL THERE, Astra 1 #4 and Opus #6. The name check depends on indentation.**  
`checks-passed.mjs:119–135`.

Indent the code-check job’s contents six spaces instead of four and give it an expression for its name. The comparison accepts it. It also accepts the unit job’s exact expression copied onto another job. I reproduced both in memory.

Conversely, `name: code check # quick and full` is refused despite leaving the name unchanged.

Read each job’s actual name and associate the permitted expressions with their own jobs. Test all three cases.

**4. SHOULD FIX — STILL THERE, Astra 1 #6 and Astra 2 #6. Later failures disappear.**  
`unsteady.mjs:44,177`.

The limit moved from five attempts to ten. A new run passing after attempt eleven’s failure records nothing. I reproduced it. [GitHub permits 50 reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

Repeat the existing sixth-attempt test with `11`. It returns zero recoveries instead of one. Discover all retained attempts.

**5. SHOULD FIX — Earlier records can be overwritten.**  
`unsteady.mjs:187–193`, `deploy.yml:1023–1026`.

Rerun a 16-day-old workflow with a new recovery. Its existing 90-day record falls outside the new 15-day search. The replacement contains only the new recovery. I reproduced this with a dated record. GitHub permits reruns for 30 days.

Read the current run’s own record independently of the cutoff, or keep separate records per attempt.

**6. SHOULD FIX — STILL THERE, Astra 2 #5. A pass before a failure can count as recovery.**  
`unsteady.mjs:124–132`.

One installation passes at minute 3, its job finishes at minute 20. Another installation fails at minute 10. Reading the second job first produces one recovery despite no later successful installation. I reproduced it.

Use each step’s completion time. Reserve the job’s time for whole-job results.

**7. SHOULD FIX — STILL THERE, Opus #1. A failed guard still hides the following tests.**  
`deploy.yml:448–457`, `checks-passed.test.mjs:307–309`.

The new condition makes the guards run after earlier failures. When a guard itself fails, the following two steps still skip under [GitHub’s default success condition](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions). The new test checks only the guards’ own condition.

Put the guards last or protect both following steps. Test that ordering or those conditions.

**Checked and sound**

- Both held copies match. Both required GitHub checks remain configured.
- The route document is restored. The duplicate guard runs are removed.
- Windows script guard passed 27 tests. Reading-list tests passed five. GitHub’s Linux guard step passed.
- Missing change answers are tested independently again. The two Windows backslash cases retain their original expectations on Windows.
- I found no demonstrated route from a quick pass alone to a live merge.

Rulings: none this session.

**Not checked:** A real merge, the complete trial, browser runs, full suite or Windows tests requiring temporary folders. GitHub denied detailed logs. No files changed.

FIND 1 | NOT THE APP | docs-guard.yml and plan-gate-count.test.mjs  
FIND 2-3 | NOT THE APP | deploy.yml and checks-passed.mjs  
FIND 4-6 | NOT THE APP | unsteady.mjs  
FIND 7 | NOT THE APP | deploy.yml and checks-passed.test.mjs

## Astra 2, the lists

NOT READY

Chat 635 · Blind review · High thinking · Commit `8d14dd2740`

##### Findings

**1. BLOCKS — The document check now fails on every run.**  
`docs-guard.yml:18`, `plan-gate-count.test.mjs:166`

The new ready event contradicts an existing test that forbids `ready_for_review` anywhere in the workflow. [GitHub confirms this exact step failed](https://github.com/seejiaokai/Raptor/actions/runs/52271105560/job/161648075032).

Keep all four required events. Test their exact list and separately verify that the counting step runs on every pull request regardless of draft state. Disclose the changed expectation under D4503.

**2. SHOULD FIX — STILL THERE, Astra 1 #6 and Astra 2 #6. Later attempts disappear.**  
`unsteady.mjs:44,177`

The search limit rose from five to ten. GitHub permits 50 reruns. I reproduced an eleventh attempt failing and a new run passing, with nothing recorded.

Using the existing helpers:

```js
const w = world()
await w.go(1, 11, [failed('build', 0)])
assert.equal((await w.go(2, 1, [job('build', 20)])).fresh.length, 1)
```

It returns zero. Discover all retained attempts.

**3. SHOULD FIX — STILL THERE, Astra 2 #5. Results can be recorded backwards.**  
`unsteady.mjs:79–84,124–131`

I reproduced an installation passing at 10:02, another failing at 10:03, and the first job finishing at 10:06. It reports a recovery.

Vitest 4.1.10 likewise gives the file’s latest finish to every assertion here. A passing test followed by a slow sibling can therefore appear to recover a later failure.

Use each step’s own completion time. Capture individual unit-test completion times or decline to infer order where reports cannot establish it.

**4. SHOULD FIX — STILL THERE, Astra 2 #5. A genuine recovery disappears.**  
`unsteady.mjs:176–184`

A fails at 10:02. B passes at 10:03 but writes its report first. A writes afterwards. I reproduced zero entries because B retained no pass for A to match.

This is separate from the accepted duplicate-page limitation. Keep both observations and reconcile them regardless of arrival order.

**5. SHOULD FIX — STILL THERE, Astra 2 #6. Older records can be erased.**  
`unsteady.mjs:187–193`, `deploy.yml:1023–1026`

I simulated a browser recovery, then another recovery on the same run 16 days later. The replacement record contained only the second. GitHub permits reruns for 30 days. The job promises 90 days of records but reads only 15 before overwriting.

Keep separate records per attempt or always retrieve this run’s complete earlier record.

**6. SHOULD FIX — An old report hides a new failure.**  
`unsteady.mjs:156–173`, `unsteady.test.mjs:131–135`

Attempt one fails a browser test. Attempt two fails during Geometry before producing a report. Its predecessor’s report remains. I reproduced the old test being recorded against attempt two and the independent Geometry failure being suppressed.

Restore the report-age check. The rewritten test checks only immediate announcements, allowing this regression through. Assert the retained failures too.

**7. SHOULD FIX — Saving the quick report can stop the early link.**  
`deploy.yml:395–403`, `early-link.mjs:108`

All draft tests pass, but uploading `unit-quick` fails. That step can fail the build. A subsequent successful full run on the same commit still loses early publication because the earlier failed run counts.

Make this reporting upload non-blocking and warn when it fails. Test that route.

**8. SHOULD FIX — STILL THERE, Astra 2 #3. The reading list remains incomplete.**  
`reading-tests.mjs:23–30`

`scaffold.test.ts:10–11` checks two files using `existsSync` and is absent from the 35 selected files. I also reproduced a same-line app import being accepted and a sample dynamic import inside a string being rejected.

Recognise filesystem existence checks and use the project’s parser to distinguish actual imports from examples.

**9. SMALL — STILL THERE, Opus #1. A failed guard still hides later checks.**  
`deploy.yml:448–457`, `checks-passed.test.mjs:307`

The new condition protects the guards themselves. Their failure still skips the subsequent PC checks. Move the guards last or protect both subsequent steps.

##### Checked and sound

- Quick results cannot establish full approval or early publication.
- GitHub retained `unit-quick`. Draft and full project names match.
- Skipped browser retries no longer count as passes.
- Reading-list tests passed 5/5 and script-guard tests 27/27. Windows-specific assertions remain on Windows.

Rulings: none this session.

**Not checked:** Artifact contents and detailed GitHub logs were denied. Temporary-folder restrictions prevented three of 24 recovery tests and one of 24 early-link tests. No trial, build, browser, merge or file changes.

FIND 1 | NOT THE APP | docs-guard.yml, plan-gate-count.test.mjs
FIND 2-6 | NOT THE APP | unsteady.mjs, unsteady.test.mjs
FIND 7 | NOT THE APP | deploy.yml
FIND 8 | NOT THE APP | reading-tests.mjs
FIND 9 | NOT THE APP | deploy.yml, checks-passed.test.mjs

## A fresh Opus: security and the tests

### Code, the fixes: fresh Opus, security and tests

**NOT READY.** One blocker, already red on GitHub. No security hole found. I read commit 8d14dd2740 and tried the changes in a scratch copy outside the repo.

#### Findings

**1. BLOCKS. The document check now fails on every pull request.**
- **Where:** `docs-guard.yml:18`, against `raptor-port/scripts/plan-gate-count.test.mjs:166`.
- **Road:** the cure for Astra 1's 5 added `ready_for_review`. An older test, "asks nobody whether it is a draft", refuses that word anywhere in the file.
- **Proof:** run 52271105560 on this commit failed at "The plan check's count's tests". That step stops the job, so the size and history checks after it did not run either.
- **Change:** keep the event. Narrow the test to what it protects: no step reads the draft state (refuse `DRAFT` and `pull_request.draft`). Say so under D4503.

**2. SHOULD FIX. A crash or a time-out is hidden by an older try's report.**
- **Where:** `unsteady.mjs`, `note()`. The "report older than its part" rule was taken out, and its test was rewritten to ask less: "is not read as this try's" became "no second time".
- **Road:** try 1, test `t` fails in unit 3/10. Try 2, the runner crashes or is cut off and leaves no report, so try 1's is read again. `t` then counts as try 2's reason and step "Test" is marked `besides`. Try 3 is green.
- **Proof:** I ran it. Only `t` is named. Without the old report, the part and step "Test" are named. Plan §6 promises parts cut off at their limit.
- **Change:** let a report explain a failed step only if its failure ended after that job's `started_at`. Restore the old assertion.

**3. SMALL. STILL THERE: Astra 1's 4 and the Opus's 6, in other spellings.**
- **Where:** `checks-passed.mjs`, `NAME_LINE` and `NAMED`.
- **Proof:** `differs` accepted each of these:
  - job `pc` indented five spaces, with `name: ${{ github.event_name }}`
  - `  other: { name: checks passed, runs-on: … }` on one line
  - `"na\x6de": checks passed`
- Only somebody who can edit the workflow could use it. I did not prove GitHub would take the duplicate.
- **Change:** in deploy.yml, a job opens as `  key:` alone, and its own keys stand at exactly four spaces as plain words.
- **Question:** `name: Checks passed` is accepted too. Does GitHub tell capitals apart here?

**4. SMALL. Running an old run again can wipe its record.**
- **Where:** `unsteady.mjs`, `store.named(RECORD, Date.now() - KEPT_MS)`.
- **Road:** a run is run again more than 15 days after its record was kept. Its own record is no longer listed, so `mine` is empty and the upload overwrites it.
- **Proof:** I ran it at 20 days. The "build" entry was gone and only the new one was left.
- **Change:** always look for this run's own record, whatever its age.

**5. SMALL. The new 5-minute limit can lose what was read.**
- **Where:** `deploy.yml`, step "What failed and then passed". Files are written only at the end of `noteRun`.
- **Road (worked out, not run):** GitHub hangs. Each question takes up to 190 seconds. Earlier failures and then records make 380, over the 300 allowed. Nothing is kept, not even this try's own failures. The old 10 minutes covered it.
- **Change:** write `failed.json` and its output before asking about earlier tries.

**6. SMALL. One fault named twice.**
- **Road:** a unit part fails at "Install", so "held by the runners" fails for want of its report. Next try is green.
- **Proof:** I ran it. Both are listed. Before the fix only the part was.
- **Change:** treat the guard's own step as a repeat when any unit or geometry part failed.

**7. SMALL. The reading list takes in app tests in new forms.**
- **Where:** `reading-tests.mjs`, `NAMED` and `APP_BY_GLOB`.
- **Proof:** `onlyReads` says true for an import with an apostrophe in a comment inside its braces, for a second import on one line, and for `import.meta.glob<any>(…)`. The old pattern caught the first two. The harm is only a slower quick check. I saw no wrong file in today's list of 35.

**8. SHOULD FIX. Rules no test holds.** With these out, the tests of `unsteady`, `checks-passed` and `reading-tests` stayed green:
- the whole step "Keep their report", and the quick run writing its report. Together they are the cure for Astra 2's 2
- the name of step "The tests that only read files", which `unsteady.mjs` relies on
- `APP_BY_GLOB`: its sample is caught by the import pattern anyway. Use `const all = import.meta.glob(…)`
- another failed step of a part with a named test being named by itself
- `expectedStatus === 'passed'`
- the warning when an earlier try's file has the wrong shape
- six files at a time
- the age and expiry filter inside `named()`
- the `\u0085`, `\u2028` and `\u2029` breaks in `calm`
- `onPage` escaping `& * _ \ # ~ @ !`

#### Checked and sound
- **Rights:** the note job has `contents: read` and `actions: read` only, and a test now holds that.
- **A stranger's kept file** is never opened. A test holds it.
- **Test names:** none reaches a shell or the step output. In the log they stand only inside a `::warning` line, on one line. On the page, tags and link brackets are escaped. A bare web address may still show as a link.
- **Taken out, and a test went red:** the stranger rule, the job's rights, `calm` in the log, `onPage`, `continue-on-error` on a step, `DRAFT` from the event, the red exit, the public folder, `find-your-way.md` in the download lists, the guards' step, the look back over tries, the 15 days, both retry rules, the draft's project by folder, the guard's repeat, the name running on, and the document check's new event.
- **The real draft run (52271105543):** green under "quick check only", with no "checks passed" on the commit. GitHub said BLOCKED, though the red document check blocks it too. All five guard files pass on Linux. The real quick report reads correctly: 35 files, both projects.
- **Older tests:** apart from finding 2, none asks for less. The two `ask-gate` files still run through their sister.

#### Not checked
- A full run on this commit, so `find-your-way` in the browser part is unproved there.
- The ready mark, and the merge state while it changes.
- What GitHub lists for a failed step of the note job.
- The `early-link`, `pages-publish`, `report`, `pc-door` and guards' tests on this PC.
- The guides' words.

FIND 1 | NOT THE APP | `.github/workflows/docs-guard.yml`, `raptor-port/scripts/plan-gate-count.test.mjs`
FIND 2 | NOT THE APP | `raptor-port/scripts/ci/unsteady.mjs`, `unsteady.test.mjs`
FIND 3 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs`
FIND 4-6 | NOT THE APP | `raptor-port/scripts/ci/unsteady.mjs`, `.github/workflows/deploy.yml`
FIND 7 | NOT THE APP | `raptor-port/scripts/ci/reading-tests.mjs`
FIND 8 | NOT THE APP | `unsteady.test.mjs`, `reading-tests.test.mjs`, `checks-passed.test.mjs` in `raptor-port/scripts/ci/`

## Astra, the working guides

NOT READY

1. **Blocks — `shipping-steps.md:93–95,285–288`.** A failed Tracker check leaves the chat stuck. It must run the failed test before marking ready, but the PC refuses it and GitHub runs it only once ready.

   Replace with “Run the failed tests before marking ready wherever §The checks allows. For Tracker smoke, the speed check and adapted probes, mark ready and confirm that the failed part passes in the full check.”

2. **Blocks — `overnight/SKILL.md:223–225,242–243`.** The new instruction puts the closing records before the final check. Part 3 still pushes them afterwards and reads only whether runs have ended. The morning report can claim success for an earlier version.

   Replace Part 3’s first two instructions with “Finish and push the morning block before the last full check. For every pull request follow shipping step 5 on its last pushed commit. If another push is needed, read its results again before reporting.”

3. **Should fix — `shipping-steps.md:93–99`, `gates-and-deploy.md:334–342`.** If bringing in `main` after “merge live” produces an intermittent failure, the prescribed filing push breaks D1742. Only bringing in `main` was authorised.

   Add “After his ‘merge live’, keep the evidence locally and rerun the failed part once without pushing. File the evidence separately. A real fault stops the merge and goes back through step 2 and his look.”

4. **Should fix — `overnight/SKILL.md:236–238`.** The absolute ban on a second notification remains, contradicting the corrected lines 248 and 292. It can silence the immediate warning.

   Replace “nor a second notification” with “nor a second notification, except the immediate warning when a repeat check fails on a merge the link already shows (D4638).”

5. **Should fix — `shipping-steps.md:437–445`, `gates-and-deploy.md:394–403`.** Both exception lists omit `raptor-port/public/**`. A chat putting the old version back could leave a changed public document live.

   Add “Everything under `raptor-port/public/`, including Markdown documents, goes out with the app and is never notes-only.”

6. **Should fix — `gates-and-deploy.md:325–326,402–403,820–821,918`, `shipping-steps.md:439–440`, `file-map.md:2092–2093`.** Earlier findings remain partly unanswered. These passages still promise every gate or “checks passed” on drafts.

   Use “A ready request carrying app changes runs every gate. A draft gets the quick check. Notes alone skip the app tests. The final job reports ‘checks passed’ only when ready.”

7. **Small — `bug-check-order.md:643`, `bug-check-checklist.md:114`.** A job needing no fix is already ready.

   Use “Finish and push the sheet and closing records. If a draft, mark ready. Otherwise that push starts the final full check.”

**Checked and sound**

- The first check’s timing, ordinary no-fix and one-fix routes, and both required passing results.
- Bringing in `main` before and after approval, retaining approval unless settling a clash changes the job’s own app code.
- The route guide’s download lists, restored full-check instructions, disabled secrets scan, and failure logging.

Rulings: none this session.  
Not checked: live runs or merges. Read only, no files changed.

FIND 1-7 | NOT THE APP | Shipping, overnight, checking and file-map guides

## A fresh Opus: the rule lines and the guides

### Guides, the fixes: fresh Opus

**NOT READY.** Nothing blocks. Five findings should be fixed; four are small. Read at commit 8d14dd2740.

**Should fix**

1. **`shipping-steps.md` 94–95: a red Tracker part has no way forward.**
   - A chat is told to run the very tests that failed before marking ready. For the Tracker smoke, speed check or probes the PC door refuses and says "mark it ready", so the two instructions conflict.
   - "Runs no browser test and nothing of the Tracker's" also suggests a quick check runs the unit tests. It runs only the few that read files.
   - **Words:** "…run the very tests that failed, for a quick check runs none of the app's unit tests but those that only read files, no browser test and nothing of the Tracker's: unit files by the send (one alone on the PC), one browser file on the PC (`npm run test:e2e -- e2e/<file>`). The Tracker's smoke, probes and speed check run only in the full check: mark it ready for those."

2. **`shipping-steps.md` 93–94 with 97–99: a chance failure after his "merge live".**
   - Step 5 points to "An intermittent gate stop", where the push that files the evidence is the re-run.
   - After his word, D1742 and D1746 allow no push except bringing `main` in, and step 6 says "nothing else saved". The chat must break one of them.
   - **Words, end of step 6:** "If that check falls over by chance, push nothing: `gh run rerun <run> --failed`, once, and file the evidence after the merge."

3. **`shipping-steps.md` 185–187: putting the old version back. First Opus finding 7 is only half mended.**
   - The old sentence stays: a hook or setting goes back only if it calls a file put back. The new one sends every guard and `.claude/settings.json` back. A guard that calls nothing put back has two answers, in an emergency.
   - **Words:** "Leave out the docs-only list (…): those all stay, but a file under `.claude/` on it that calls a file you put back goes back too, and joins the list. What `EXCEPT` names (§The checks), every guard and `.claude/settings.json` among them, is not on it and always goes back with the app."

4. **`overnight/SKILL.md` 242–243: the morning block is still pushed after the checks are read.**
   - Line 224 says to push the block before marking ready, but Part 3 keeps the old order. The push restarts a ready job's full check, and the report calls green a commit that is no longer the last.
   - **Words, line 242:** "**The block in `HANDOFF.md`** is rewritten by the session-handoff guide and pushed before the pull request whose branch carries it is marked ready. **Then read every pull request's checks** (step 1's command); push nothing after." Keep the guard and branch-release sentences after it.
   - **Words, line 224:** "…the full check); push the night's block first if that branch carries it".

5. **`overnight/SKILL.md` 236–238: one absolute ban on a second notification is left.** Astra's finding 5 asked for every one.
   - It can silence the warning that a fault is live (D4638).
   - **Words:** "nor a second notification, but for a failed repeat of a merge the link already shows (D4638)".

**Small**

6. **`shipping-steps.md` 83:** "there is nothing to save" reads as "no records to save", beside "save the closing records". **Words:** "notes alone: never a draft, their check is short already".
7. **`shipping-steps.md` 97–99:** step 6 sends the chat to step 5, which ends "Only then ask for his look". He could be asked twice for the same work (D1097, D1640). **Words, add:** "A look already asked for or given is not asked for again."
8. **`bug-check-order.md` 1595:** the sheet still "holds the gate counts", but it now closes before the last full check. **Words:** "the gate counts so far (the last full check's go in the report)".
9. **`shipping-steps.md` 442–444, `gates-and-deploy.md` 395–400:** `EXCEPT` also holds `raptor-port/public/**`, which neither names. Line 400 still says only "the register put back last". **Words:** add "and everything in `raptor-port/public/`", and "what `EXCEPT` names put back last". No document is in that folder today.

**The loop, walked**
- No fix: works.
- One fix: works.
- Red first or last check: works, except 1.
- `main` moving before his word: works, except 7.
- `main` moving after his word: works, except 2.

**Checked and sound**
- D4701's three parts, both habits and its readings survive in every changed line. D902, D1086, D151, D1742 and D1746 are cited rightly, except as in 2.
- The secrets-scan line matches D3988.
- `find-your-way.md` is in `EXCEPT`, both push lists and all three download lists.
- The way back to full checks matches the verdict and its tests.
- "checks passed", "quick check only" and "docs-guard" match the workflows. Both required checks start again on the ready mark.
- The PC door's message, `raptor-port/CLAUDE.md`, `guide-full.md`, `file-map.md` and `shipping.md` are right. The document check passes.
- First guide reads: every finding is mended except Opus 7 and Astra 5 (half each), Opus 3 (the Tracker) and the overnight block. The rule-line review Astra called blocked is answered in the reads file.

**Not checked:** live GitHub runs, a real ready or draft switch, and the code beyond what the guides claim.

FIND 1-3 | NOT THE APP | `raptor-port/docs/shipping-steps.md`
FIND 4-5 | NOT THE APP | `.claude/skills/overnight/SKILL.md`
FIND 6-7 | NOT THE APP | `raptor-port/docs/shipping-steps.md`
FIND 8 | NOT THE APP | `raptor-port/docs/bug-check-order.md`
FIND 9 | NOT THE APP | `raptor-port/docs/shipping-steps.md`, `raptor-port/docs/gates-and-deploy.md`

## The cause and the redesign: a fresh Fable

### The cause and the redesign: a fresh Fable

Read only: nothing in the project changed, pushed or started.

#### 1. Causes
- **Piece 1.** The script works out what GitHub already knows, each by a guess: which try a result belongs to (a report's name), when it happened (times from reports and whole jobs), which tries exist (names 1 to 10). One record a run is read, merged and overwritten. It also judges which failure "only repeats" another: findings came both ways.
- **Pieces 2 and 3.** Each forbids spellings, by patterns, in a language with endless spellings.

#### 2. Design
##### Piece 1
One rule: a failure is "then passed" when a try that **began after the failure was over** holds a pass of the same thing. Only GitHub's times: the try's `run_started_at` (`began`), a job's `started_at` and `completed_at`, a kept file's `created_at`.

Job `failed-then-passed` (rights and `continue-on-error` as now; checkout without deploy.yml):
1. `id: app`: `unsteady.mjs id` gives output `id` and `kept/app.txt`.
2. Upload `app-<id>`, `overwrite: true`, 14 days: a marker, its name is all it says.
3. `if: cancelled()`: `echo RUN_CANCELLED=true >> "$GITHUB_ENV"`.
4. Download `{unit,geometry}-*`, as now.
5. `unsteady.mjs note reports kept`.
6. `if: always()`: upload `unsteady-try-${{ github.run_attempt }}` from `kept/try.json`, no `overwrite`, `if-no-files-found: ignore`, 90 days.
7. The same for the marker `failed-then-passed` from `kept/found.txt`, with `overwrite: true`.

`note`, in order:
- a. `runs/RUN/attempts/ATTEMPT` (`began`) and its `/jobs`. Either unanswered: warn, write nothing.
- b. `runs/RUN/artifacts` (`mine`). Unanswered: warn, parts only.
- c. This try's own. A job counts when completed, no summary job, `started_at >= began` (a carried-over job keeps its first times: measured). A report counts when `mine` holds it with `created_at >= began`. Failed: a job `failure` or `timed_out`, or `cancelled` with `RUN_CANCELLED` unset (cut off at its limit), by step, `over` = its `completed_at`; a failed test, `over` = its report's `created_at`. Passes: successful jobs and steps; tests passed or retried. Retried: found at once.
- d. Write `kept/try.json` now, if not empty: `{id, run, attempt, began, failed:[{key,say,over}], found:[]}`.
- e. Earlier tries: `unsteady-try-*` in `mine`; `artifacts?name=app-<id>` (own repository, not expired), each such run's artifacts, its `unsteady-try-*`. Six at a time, shape checked; unread: warn.
- f. Found: an earlier failure F with a pass of `F.key` here, `began > F.over`, F (key, run, try) in no `found` read. Rewrite `try.json` (temp file, rename), write `found.txt`, page and warnings as now, in two lists: tests; parts and steps. Nothing is left out as a repeat.
- No new question after 4 minutes; a `gh` call 30 seconds, twice.

`list`: `artifacts?name=failed-then-passed`, those runs' `unsteady-try-*`, each `found` in the days asked, once per (key, failed run, failed try).

Runs at once: a try begun before the failure was over says nothing; two may name one failure, the list counts it once. `build`'s "Keep their report" gets `continue-on-error: true`.

**Deleted:** `limitsOf` and all reading of deploy.yml; `TRIES`, `KEPT_MS`; `failed-<id>-<n>`, the record `unsteady-tests` and its merge; outputs `name`, `failed`, `log`; `besides`, `TEST_STEPS`, `HELD_STEP`, `QUICK_STEP`, `jobOfLeg`; every time from a report.

##### Piece 2
`oddName` and `NAME_LINE` go. `differs` keeps its count (`NAMED`, now `checks\s+passed` in any capitals) and gains `oddShape`, over deploy.yml with comment and blank lines dropped:
1. One line begins `jobs`, quoted or not: `jobs:`.
2. After it, every line indented under 4 is `^  [a-z][a-z0-9-]*:$`, and the next line is indented exactly 4.
3. Every line at exactly 4 is `^    [a-z][a-z-]*:( |$)`.
4. A `    name:` line: one a job; the next line no deeper; and it is that job's known line (`unit`, `geometry`, `checks-passed`, letter for letter) or, on any job but the last, `^    name: [A-Za-z0-9][A-Za-z0-9 (),'-]*$` without `checks passed`. The refusal keeps "not plain words on one line".

##### Piece 3: a plain list
`reading-tests.mjs` exports `LIST`: today's 35 and `src/scaffold.test.ts`; `run` refuses a listed file that is gone; `onlyReads` and its patterns go. A new one joins by one line; until then only the full check runs it.

##### The two misses
- Each download list ends `!*.md`, then every `EXCEPT` line behind a `/`, so `/raptor-port/public/**` (measured: `/raptor-port/public/` brings no `.md` back).
- "The guards' own tests" becomes `build`'s last step that runs anything, keeping its `if`.

#### 3. Findings
- **Astra 1.** 1 settled. 2: the lists. 3 gone: the shape. 4 gone: tries read, not guessed. 5 gone: nothing with content is overwritten. 6 gone: no borrowed time. 7: last step.
- **Astra 2.** 1 settled. 2, 3, 5 gone. 4 accepted: it needs two runs of the same app files at once, which a pull request's newer run cancels, and no clock orders two machines. 6 gone: `created_at >= began`. 7: `continue-on-error`. 8 gone: the list. 9: last step.
- **Opus.** 1 settled. 2 gone, the old assertion back. 3 gone; capitals refused, its question falls. 4 gone. 5: failures written first, uploads on `always()`. 6 accepted: both are true and stand under parts; judging repeats failed twice. 7 gone. 8: tests below, or gone with its rule.
- **Accepted besides:** a part cut off, its run then cancelled, is not named. `name: x # note` is refused. No further spelling is taken: whoever edits deploy.yml can edit the guard, its copy and test; it catches slips.

#### 4. Tests
1. A failure of the 11th and 50th try is found by a new run.
2. A find 20 days on leaves earlier files untouched; the try's upload has no `overwrite`.
3. A pass in a try begun before the failure was over is none (both readers' cases).
4. A report made before the try began, or a carried-over job: the part's own step is named, the old pass answers nothing.
5. A cancelled part is named only where the run was not; `fail-fast: false` is held.
6. Failures are on disk before the first question about earlier tries.
7. A failed test, its step, the guard's step, a guard's separate step: each named.
8. Each half answer: what is written, which warning; a wrong-shaped file skipped; an expired or stranger's never opened; six at most open.
9. `list` counts a failure once. `expectedStatus` not `passed` is no pass. `calm`'s line ends, `onPage`'s signs.
10. The 19 spellings in `D:/raptor-work/635-checks/fable/shape.test.mjs` refused; file, copy, a plain rename, a new gate job accepted.
11. No other workflow file has a `name:` line with `checks passed` (slips only).
12. `LIST`: each there, once. Download lists hold all of `EXCEPT`. No `run:` step follows the guards'. "Keep their report" has `continue-on-error`.

**Changed** (all new on this branch, never live):
- "two runs at once": its last line expected one find, now none; the old answer rested on a file's end time given to every test.
- "the guard that only repeats a failed leg is not named": now named, under parts. Both reverse an expectation: say so in the closing report (D4503).
- "a leg's report belongs to the job of that name" goes with `jobOfLeg`; test 4 is stricter. "A record not read is never written over" becomes test 2. Piece 3's pattern tests go with the patterns.

#### 5. Tried, not checked
- **Ran:** today's guard accepts seven of the readers' spellings; prototype `D:/raptor-work/635-checks/fable/shape.mjs` refuses 19, accepts today's file and copy. The folder pattern, in a scratch repository.
- **Read on GitHub:** run 51961627092, both tries: carried-over jobs keep first times; each try has its `run_started_at`; a report's `created_at` falls in its try.
- **Not checked:** `cancelled()` in that step; failing it, GitHub's own note on the job ("has exceeded the maximum execution time", job 150155368355) tells it, needing `checks: read`. Whether a report is listed the moment it is uploaded. Whether another workflow's "checks passed" would count. The Opus's 8. No `unsteady` test run.
- The plan's §3.4 and §6, the script's head and the guides need the new words.

FIND 1 | NOT THE APP | raptor-port/scripts/ci/unsteady.mjs and its job in deploy.yml
FIND 2 | NOT THE APP | raptor-port/scripts/ci/checks-passed.mjs, the name guard
FIND 3-4 | NOT THE APP | .github/workflows/deploy.yml: download lists; steps "The guards' own tests", "Keep their report"
FIND 5 | NOT THE APP | raptor-port/scripts/ci/reading-tests.mjs
FIND 6 | NOT THE APP | no test reads the other workflow files for a job named "checks passed"

## The redesign read: Astra 1, the gate

**NOT READY**

Chat 635 · Blind review · High thinking · `be77a24f4d`

I found no demonstrated route from a quick check alone to a live app change. Three issues remain.

##### 1. Should fix — STILL THERE. The reporting job can hold up the early link.

`deploy.yml:990–1059`, `early-link.mjs:125`, `report.mjs:52`

Every required check passes. The reporting job stalls while downloading the project or gathering reports. Its ten minutes expire. The early link refuses the cancelled job, and the printed report says FAILED.

The five-minute limit covers only the recording script. The downloads and uploads have no separate limits. [GitHub expressly warns that downloading sources with `always()` can hang until timeout](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#always).

I reproduced both refusals in memory, keeping the overall run successful. Using the existing early-link test helpers:

```js
const extra = job('failed then passed',
  { conclusion: 'cancelled' })
assert.equal((await tried({
  jobs: { 11: [...jobs(), extra] }
})).ok, true)
```

This fails.

Give the network steps individual limits that fit comfortably within the job limit. Keep this informational job outside both verdicts, while retaining every required check.

##### 2. Small — A failure of the first job disappears.

`deploy.yml:207–233,984`

The first job fails downloading the project. It never answers whether code changed. The reporting job therefore skips. The same commit passes on its second attempt, but the earlier failure was never recorded.

I simulated both attempts. The existing condition produced an empty list. Allowing recording after the first job failed correctly named its download step.

Use:

```yaml
if: always() && (needs.changes.outputs.code == 'true' || needs.changes.result == 'failure')
```

Add the two-attempt case to the tests.

##### 3. Small — The new ordering test misses an ordinary spelling.

`checks-passed.test.mjs:343–347`

The guards are correctly last today. But move the earlier recording test below them as:

```yaml
      - run: node --test raptor-port/scripts/ci/unsteady.test.mjs
```

A failed guard now hides that test. I reproduced the change in memory. Both the ordering assertion and the held-copy comparison accepted it.

Check both `run:` beneath a named step and `- run:` opening a step.

##### Checked and sound

- GitHub still requires both named checks. Both held copies match.
- All 78,125 combinations of seven gate results gave no improper full approval.
- Draft naming, contradictory answers, missing answers, skipped gates and the absence of early-link proof on quick runs.
- Both push lists, all three download lists, public documents and the 36 reading tests.
- Earlier name-guard cases, carried-over reports, later attempts, separate records and the exclusion of earlier passes.
- **180 tests passed across seven files.** Another 31 could not create temporary folders.

Rulings: none this session.

**Not checked:** A real merge, the live trial, an actual reporting-job timeout, browser tests or the full suite. GitHub listed no check runs for the requested revision and later refused further questions at its request limit. No files changed.

FIND 1 | NOT THE APP | deploy.yml, early-link.mjs, report.mjs  
FIND 2 | NOT THE APP | deploy.yml  
FIND 3 | NOT THE APP | checks-passed.test.mjs

## The redesign read: Astra 2, the lists

**NOT READY** — Chat 635 · Blind review · High thinking · `be77a24f4d`

I found no demonstrated way for a quick check alone to let an app change merge. The reporting job still has four faults.

##### 1. Should fix — A cancelled run records failures that never happened

`deploy.yml:1018–1021`, `unsteady.mjs:99–107`

**Road.** Mark the draft ready while its quick check is running. GitHub cancels the quick check. The reporting job starts afterwards and skips “The whole run was cancelled”. It therefore treats the cancelled parts as timeouts.

**Proof.** This happened in [run 52278074835](https://github.com/seejiaokai/Raptor/actions/runs/52278074835/job/161672239386). GitHub explicitly says a newer request cancelled the build. The cancellation step was skipped and a failure record was uploaded.

Replaying its job answers produced two false failures, `build / Reference suite` and `deploy`. The full run starting at 10:43:36 correctly recovered neither, because the cancellation finished at 10:43:52. A subsequent pass at 11:00 falsely recovered Reference suite.

**Change.** Check GitHub’s reason for each cancelled job. Count a timeout only when positively identified. Test this exact run alongside 48833907609.

##### 2. Should fix — STILL THERE. The reporting job can cost the early link

`deploy.yml:990–1059`, `early-link.mjs:125`, `report.mjs:52`

**Road.** The tests pass. Gathering the reports stalls until the reporting job reaches its ten-minute limit. Its five-minute limit covers only the later script.

**Proof.** I supplied an otherwise successful run with that job alone marked `cancelled` or `timed_out`. Both answers refused early publication and printed FAILED. Changing it to success passed both. GitHub’s actual ten-minute outcome for this particular job remains unverified.

**Change.** Bound the download and upload steps as well. Keep this informational job outside both assessments of individual job failures, retaining every required check.

##### 3. Small — A second unanswered question loses a known recovery

`unsteady.mjs:145–164,247`

**Road.** Try one fails. Try two passes. GitHub’s first list of this run’s files includes `unsteady-try-1`. The script requests that same list again. GitHub now gives no answer.

**Proof.** With the existing test helpers, supply `mine: [{name:tryName(1)}]`, an earlier failure through `store.open`, and `store.kept: async()=>null`. I reproduced zero recoveries instead of one. Returning `[]` instead loses even the warning.

**Change.** Use `mine` for this run’s earlier tries, as the redesign specifies.

##### 4. Small — Incomplete answers can silently lose test names

`unsteady.mjs:122–131,201–208,245–252`

**Road.** A draft test fails. Its report is listed but the download fails, or the report arrives but GitHub’s list omits it. The full run passes that test but never runs the draft’s corresponding step.

**Proof.** Both combinations retained only the failed step and returned `unread: []`. A reply promising two files but containing one was also accepted as complete.

**Change.** Compare the downloaded reports against the current try’s listed reports, check returned totals and warn on discrepancies. Preserve everything that can be read.

##### Checked and sound

- Run 51961627092’s second try recovered Geometry and excluded carried-over passes. The timing comparison correctly rejects overlapping passes.
- All 36 reading files are present and distinct, including scaffold. The required names, held copies and restored download lists passed their available checks.
- No confirmed stranger’s record entered the list. The job has read-only rights.
- Five individual test files yielded 112 passes and nine temporary-folder refusals.

Rulings: none this session.

**Not checked:** Downloaded GitHub record contents required authentication. Further GitHub questions reached the shared limit. No real merge, completed trial, browser, build or full suite. No files changed.

FIND 1 | NOT THE APP | deploy.yml and unsteady.mjs  
FIND 2 | NOT THE APP | deploy.yml, early-link.mjs and report.mjs  
FIND 3-4 | NOT THE APP | unsteady.mjs

## The redesign read: a fresh Opus, security, the tests and the words

### The redesign: fresh Opus

**NOT READY.** One finding should be fixed. It is confirmed on a real run of this code and has a one-line cure. I found no security fault and no road to `main` on a quick check.

#### Findings

**1. SHOULD FIX. A cancelled run fills the list with false names; the redesign brought this back.**
- **Where:** `deploy.yml`, job `failed-then-passed`, step "The whole run was cancelled"; `unsteady.mjs`, `partsOf`.
- **Cause:** the job starts after the run was cancelled, so inside it `cancelled()` is false. The flag is never set.
- **Proof on GitHub:** run 52278074835 was cancelled by the ready mark.
  - That step reads "skipped".
  - Its kept `unsteady-try-1` holds two failures: `build`, step "Reference suite", and `deploy`.
- **Road:** a run is cancelled. Any run of the same app files that begins later passes, such as `main`'s after the merge or a re-run. Its page then says "Failed and then passed. Look into each today". I fed the real kept file to `note()` with a green run, and it named `the part "build", step "Reference suite"`.
- **Size:** I read run 52231361249, a full check cancelled midway, through `partsOf`. It gives 25 failures. 7 of the last 100 pull request runs were cancelled.
- **A working flag would not be enough.** With it set, "held by the runners" is still named: it runs on `always()` and fails for want of reports. It ended "failure" in 6 of the 12 cancelled runs I looked at.
- **The tests miss it:** the new one sets `RUN_CANCELLED: 'true'` by hand. The old one expected a part cancelled after 12 of its 30 minutes to be left out with no flag. That is a third turned expectation, not named in the brief's head (D4503).
- **Change:** on the job, `if: ${{ !cancelled() && needs.changes.outputs.code == 'true' }}`.
  - In run 52242896841 the jobs with `!cancelled()` did not run.
  - It also removes a wait: here the next run began only when this job ended, 31 seconds after the summary job.
  - Lost: real failures inside a cancelled run. That costs less than the false names.
  - Not measured: whether the job still runs after a part is cut off at its own limit. If not, that part goes unnamed, which is harmless.
- **Failing test:** `assert.ok(its.some(l => /^ {4}if: \$\{\{ !cancelled\(\) && /.test(l)))`, in place of the `if: always()` line.

**2. SMALL. A hanging upload or download can cost the early link.**
- **Where:** the same job. Only the `note` step has its own limit.
- **Road (worked out, not run):** "Gather the test reports" hangs, and the job is cut off at 10 minutes. GitHub lists it as cancelled, so `early-link.mjs` proof 3 refuses the run. The link then waits for `main`'s own check, which is safe but slow.
- **Change:** `timeout-minutes: 1` on each upload and download step. A step's failure is already forgiven.

**3. SMALL. The loop reads two ways.**
- **Where:** `shipping-steps.md`, step 5: a look "already asked for or given is not asked for again".
- **Road:** he asks for a change. Step 6 says "from step 2 again, and his look again", which leads back to step 5, which says not to ask. D1742 wants the look asked again.
- **Change:** "…is not asked for again where only another merge was brought in (step 6)".

**4. ACCEPT. Rules no test holds.** I took these ten out together and all 29 tests stayed green:
- the 4-minute stop on new questions (both places)
- the second asking
- the 30-second limit on a call
- pages past 100
- the exact file name
- `runs`' date filter
- the write through a temporary file
- `calm` in the printed list
- exit 3

Their loss costs a line on the list, no verdict. In `oddShape`, two rules can each go alone unseen (one single `jobs:`, a job opening alone on its line), because the others catch the same samples.

#### Checked and sound
- **Rights:** `contents: read` and `actions: read` only. Changed to write, a test fails.
- **A stranger's kept files:** filtered in both lists before anything is opened. Without the filter, a test fails.
- **Test names:** none reaches a shell, a step's output or a GitHub command. On the page every active sign is escaped.
- **Taken out, and a test failed:**
  - the list: began-after rule, report and part times, counted once, own pass needed, failures on disk first, expired files, the same app files, always ending well
  - the name guard: next line, two names, plain key, four spaces, plain words, borrowed name
  - the reading list: a file that is gone
- **Tests asking for less:** only finding 1, beyond the two named and what the redesign drops by name.
- **Draft and ready:** names, verdict and event agree. The real cancelled quick run left no "checks passed", and the ready mark started a full check by itself.
- **Guides:** every finding of the two guide reads is mended, apart from the new wording in 3. D1097, D1640, D1742, D1746, D4638 and D4701 are otherwise cited rightly.

#### Not checked
- The trial's full run (52278340723), still going when I stopped, and its second try.
- A real merge, or a real part cut off at its limit.
- The `early-link`, `pages-publish`, `report` and guards' tests.

My breaks were made in a scratch copy; nothing in the project was changed.

FIND 1 | NOT THE APP | `.github/workflows/deploy.yml` (job `failed-then-passed`), `raptor-port/scripts/ci/unsteady.mjs`, `unsteady.test.mjs`
FIND 2 | NOT THE APP | `.github/workflows/deploy.yml`
FIND 3 | NOT THE APP | `raptor-port/docs/shipping-steps.md`
FIND 4 | NOT THE APP | `raptor-port/scripts/ci/unsteady.test.mjs`, `checks-passed.test.mjs`

## The last fixes read: Astra 1

NOT READY

Chat 635 · Blind review · High thinking

**1. Should fix — The reporting job can still delay the early link.**  
`deploy.yml:992–1011`, `unsteady.test.mjs:310–311`, `early-link.mjs:125`, `report.mjs:52`

The reason given for accepting this risk is incomplete. GitHub [downloads the actions before running the steps](https://github.com/actions/runner/blob/main/src/Runner.Worker/JobExtension.cs#L272-L277). Its [download retries](https://github.com/actions/runner/blob/main/src/Runner.Worker/ActionManager.cs#L1530-L1644) can exceed the job’s 15 minutes. The step limits do not cover that wait. The file identification step also has no limit, which the new test expressly allows.

I reproduced both refusals with every required check successful and only the reporting job cancelled. The early link waits and the printed report says FAILED.

Give the identification step a limit. Exclude this reporting job alone from both assessments of individual failures, retaining every required check.

**2. Small — The first job’s failure is only partly covered.**  
`deploy.yml:986`

A first job cut off before answering can be recorded as cancelled. The condition admits failure alone when no answer exists. Also, a successful retry finding only notes skips reporting. I reproduced both missing recoveries in memory.

Include a first job cut off individually and successful retries of that job, while excluding cancelled runs.

**3. Small — The ordering test still misses ordinary spacing.**  
`checks-passed.test.mjs:346`

I inserted a later command beginning `-  run:` with two spaces. Both the revised assertion and the held-copy comparison accepted it. A failed guard could hide that command.

Check the remaining steps as a whole, allowing only the existing publication step.

**Checked and sound**

- All 78,125 combinations of gate results matched the intended verdict.
- Draft naming, required checks, read-only permissions, reuse of earlier reports, missing-report warnings and the revised shipping instructions.
- D4503 — the ordering assertion is stronger. The cancelled-run test now checks exclusion at the job instead of filtering inside the script. No unexplained reversal found.

Rulings: none this session.

**Not checked:** A real merge, live cancellation or timeout, browser or full suite. Eleven tests could not create temporary folders. No files changed.

FIND 1-2 | NOT THE APP | deploy.yml and unsteady.test.mjs  
FIND 3 | NOT THE APP | checks-passed.test.mjs

## The last fixes read: Astra 2

**READY** — Chat 635, blind review, high thinking.

I found no new way to merge without the full check, block a good pull request permanently, or give a stranger more access.

##### Findings

**1. Small — The first job’s recovery can still disappear.**  
`.github/workflows/deploy.yml:986`

The first job fails downloading a notes-only change. Its failure is now recorded. On retry, it succeeds and identifies notes only, so the recording job skips. I reproduced the missing recovery in memory. A first job cut off at its time limit can also escape recording because GitHub calls it cancelled.

Include unsuccessful first jobs and subsequent attempts, retaining the exclusion for cancelled runs.

**2. Small — The ordering test still misses valid spellings.**  
`raptor-port/scripts/ci/checks-passed.test.mjs:346`

I inserted a test after the guards using `-  run:` and, separately, `run :`. Both passed the ordering check and the held-copy comparison. A failed guard could hide that later test. Allow variable spacing around the key and dash.

**3. Small — One test asks less (D4503).**  
`raptor-port/scripts/ci/unsteady.test.mjs:70–83,289`

Removing the obsolete cancellation flag makes sense. But the deleted command-level test also proved that a timed-out part reached the saved record. Only the lower-level check remains. Restore that half using the existing simulated GitHub answers.

##### Checked and sound

- The new cancellation condition, separate step limits and read-only permissions.
- Reuse of the first file list and warnings for missing reports in either direction.
- All 78,125 combinations of full-check results, including contradictory draft answers.
- The corrected instructions for requesting another look.
- 139 tests passed across four files.

Rulings: none this session.

**Not checked:** Ten tests could not create temporary folders. No live cancellation or timeout trial, actual merge, build, browser or full suite. No files changed.

FIND 1 | NOT THE APP | deploy.yml  
FIND 2 | NOT THE APP | checks-passed.test.mjs  
FIND 3 | NOT THE APP | unsteady.test.mjs

## The last fixes read: a fresh Opus

### The last fixes: fresh Opus

**READY.** Commit cf719922a4 against be77a24f4d. Nothing blocks and nothing should be fixed first. Two "accept", both on the list that only informs.

**1. ACCEPT. No test holds one half of the new "missing report" warning.**
- Where: `raptor-port/scripts/ci/unsteady.mjs`, `note()`, `.filter(a => REPORT.test(a.name))`.
- Proof: I removed it in a scratch copy; all 30 tests stayed green.
- Road: if it is lost, other kept files (`app-…`, `tested-tree-…`) count as missing reports. Runs would then log a false "could not be read" warning. No verdict or list line changes.
- Change, if the file is open anyway: add `{ name: 'app-x', created_at: at(24) }` to the matching pair in that test and still expect `[]`.

**2. ACCEPT. "Here it means the first" is stated as fact but is not measured.**
- Where: the comment above `partsOf`, and the test titled "a cancelled part means its own limit cut it off".
- Unknown: whether GitHub starts a `!cancelled()` job after a needed part was cut off at its own limit. Run 48833907609 cannot show it: it has one part and nothing depends on it. GitHub calls that whole run "cancelled".
- Cost if it does not start: that run's failures go unlisted, and the run is not green anyway.
- Change: none needed; at most, add "not measured" to the comment.

**Checked and sound**
- **Earlier findings:** every one taken is mended.
- **Rules tested:** 14 other breaks each turned a test red:
  - `!cancelled()` and the first job's failure
  - the job limit and two step limits (one test holds all the limits)
  - cut-off parts and `fail-fast`
  - the list already had (two ways)
  - missing reports: both directions, the time test and the no-list case
  - an unnamed `- run:` after the guards
- **Security:** the job has read rights only. The reused list is already filtered of strangers' files. The new warning is fixed text. The step that wrote to the job's environment is gone.
- **Time:** the step limits total 10 of 15 minutes. In the trial (run 52278340723, first try) the job took 16 seconds, gathering reports 1.
- **Verdict and early link:** nothing waits for the job and "checks passed" does not read it. I found no new road to `main`.
- **D4503:** the dropped cancelled-run expectations are named in the brief's head. The shortened "GitHub does not answer" expectation is covered by a new case beside it.
- **`shipping-steps.md`, step 5 with step 6:** reads one way. Only another merge: no new ask. A change he asks for, a clash settled in app code, or a real fault: ask again. This agrees with D1742, D1746, D1097 and D1640.
- **Tests run:** `unsteady` 30, `checks-passed` 32, `early-link` 24, all green.

**Not checked**
- This commit on GitHub: no run of it was listed when I looked.
- A real step cut off at its limit, a real failure of the first job, a real merge.
- The trial's second try, still going.
- The `report`, `pages-publish` and guards' own tests.

FIND 1 | NOT THE APP | raptor-port/scripts/ci/unsteady.test.mjs
FIND 2 | NOT THE APP | raptor-port/scripts/ci/unsteady.mjs

## The final lines read: Astra 1

READY — Chat 635, blind review, high thinking.

**1. ACCEPT — A recovery can still go unlisted.**  
`deploy.yml:986`

The first job fails downloading a notes-only change. A further notes-only push succeeds. That starts a new run at attempt one, so the reporting job skips.

I reproduced this in memory. The same run’s second attempt records the recovery correctly. A new run would find it too if the reporting job started.

Running the reporting job on every notes-only change would cover this case. I would leave it alone. The list only informs, and the extra work would affect every notes-only change.

**Checked and sound**

- All 78,125 combinations of full-check results matched the intended verdict.
- The revised ordering test rejected six forms of later steps, including both spacing cases previously missed.
- All seven step limits total 11 minutes against the job’s 15. The accepted risk before the first step remains.
- The timeout record is tested again. No changed test asks less under D4503.
- Read-only permissions and both required checks remain intact.
- 139 local tests passed. GitHub passed all four relevant test steps on this revision.

Rulings: none this session.

**Not checked:** Eleven local tests needed temporary folders the sandbox refused. No live cancellation, timeout, actual merge, browser or full suite. No files changed.

FIND 1 | NOT THE APP | deploy.yml

## The final lines read: Astra 2

READY

**1. Accept — A recovery can still go unlisted.**  
`.github/workflows/deploy.yml:986`

The first job fails downloading a notes-only change. Another note is pushed and the download succeeds. This starts a new run, so its attempt number is one and reporting skips.

I reproduced one recovery on a retry of the original run and none on a new run with identical app files. The script recognised both when called.

Leave this limitation in place. Running the reporting job on every successful notes-only change costs more than recording this occasional download recovery. It affects no merge decision.

**Checked and sound**

- The original run’s retry now records first-job failures and individual timeouts when reporting starts.
- All seven reporting steps have limits, totalling 11 of 15 minutes.
- The ordering test rejected all five extra-step spellings I tried.
- The saved-timeout test is restored. Unrelated saved files cause no false warning. No test was weakened under D4503.
- All 78,125 full-check combinations gave the expected answer. No new merge bypass, permanent refusal or wider access found.
- GitHub passed the reporting and early-link tests on this revision.

Rulings: none.

**Not checked:** Eleven local tests could not create temporary folders. No real timeout, cancellation or merge tried. GitHub’s full run was still underway.

FIND 1 | NOT THE APP | .github/workflows/deploy.yml:986
