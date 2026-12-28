# The first reads of the finished build of step 1 (chat 635, 28 Dec 26)

Five fresh readers, blind to each other, on the build as first pushed (commit 01c180f964). Their words as they gave them.

**What was done with them.** Every finding was held against the code first. All were taken, but these:
- *Astra's "blocked on the rule-line review"*: that part is the fresh Opus's (D4349, D4502), which did it.
- *Astra 2's 5, two runs that read one failure in the same moment*: both may name it on their pages; the list counts it once. Said in the head of `unsteady.mjs`, not mended.
- *Astra 1's "unstable" readings of the merge state*: held for the trial, which reads both of GitHub's answers.
Sixteen of the rules now held were each taken out in turn: a test went red each time.

## Astra 1, the gate

NOT READY

**1. Blocks — A full check leaves out a document its browser tests need.**  
`deploy.yml:683–688`, `checks-passed.mjs:36–44`, `find-your-way.spec.ts:33–35`.

Every full run removes `find-your-way.md`. A browser test checks that exact document against the routes. Its checker treats a missing document as empty and fails.

I calculated the split from the actual test list and timings. This test lands in part 3 of 5. [GitHub reports that part failed](https://github.com/seejiaokai/Raptor/actions/runs/52267548946/job/161636726171). The generated document is 27,030 characters long. The first job also wrongly calls a change to it alone notes.

Add it to the exceptions, both push lists, all three download lists and the tests. Keep the browser assertion intact.

**2. Blocks — The newly added guard tests cannot all pass on Linux.**  
`deploy.yml:436–437`, `.claude/hooks/script-guard.test.mjs:143–151`, `script-guard.mjs:408`.

The test starts from a Windows drive path, changes folder and expects the resulting Windows path. Linux treats that starting path as relative. Its answer starts with the runner's working folder instead. The test's pretend list of tracked files then gives the wrong answer.

Proof on any machine:

```js
require('node:path').posix.resolve(
  '/home/runner/work/Raptor/Raptor',
  'C:/Users/User/projects/Raptor', 'raptor-port')
```

[GitHub confirms the newly added guard step failed](https://github.com/seejiaokai/Raptor/actions/runs/52267548946/job/161636725905). Use platform-appropriate test folders and preserve the Windows cases. Check all five files separately on Linux.

**3. Blocks — A file shipped with the app can pass as notes.**  
`checks-passed.mjs:22–44,75`, `deploy.yml:100–115`, `pages.yml:43–60`.

Add `raptor-port/public/help.md` alone. I ran the actual classification and verdict. They returned notes only and passed with no app checks. The Vercel decision returned build. [Vite copies public files into the deployed app](https://vite.dev/config/shared-options.html#publicdir).

This older gap remains under the proposed gate. Exclude the whole public folder from notes and test it through both publishing paths.

**4. Should fix — The job-name guard accepts expressions the plan forbids.**  
`checks-passed.mjs:113–121`.

I substituted each of these names for the PC job in memory. Both passed the comparison against the unchanged held copy.

```yaml
    name:
      ${{ github.event_name }}
```
```yaml
    name: unit (${{ github.event_name }})
```

The first escapes the single-line check. The second borrows another job's permitted prefix. Check the complete name against the actual job it belongs to. I proved the guard accepts these edits, not that GitHub accepted a duplicate required result.

**5. Should fix — Marking ready cannot recover a cancelled document check.**  
`docs-guard.yml:15–16`, `deploy.yml:122–124`.

Push notes as a draft. Cancel the document check. Mark ready, then repeat draft and ready as instructed. Only the app workflow restarts. The required document result remains cancelled indefinitely until separately rerun or another qualifying event occurs. [GitHub's default events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request) exclude marking ready.

Include ready in the document workflow or explicitly recover the missing or cancelled run.

**6. Should fix — Some failures disappear from the promised record.**  
`unsteady.mjs:36,158–163`, `deploy.yml:388–391,973–979`.

I reproduced both cases in memory.

- Attempt six fails. A new run of identical files passes on attempt one. It searches only attempts one through five and records nothing.
- A draft's file-reading test fails. The same test passes in the full unit run. The draft recorded only a build step, which the full run never repeats.

Find every retained attempt and collect the draft's individual test results too.

**7. Small — Two guard suites run twice.**  
`docs-guard.yml:125`, `.claude/hooks/ask-gate.test.mjs:11–12`.

The original test already imports both newly named files on `main`. Keep one route to each. The plan's claim that neither ran before is incorrect.

**The trial — §7, lines 60–65**

GitHub's active rules require both named checks, without requiring an up-to-date branch. Yet the read-only pull request answer was `unstable` while the required summary was absent and again after two parts failed. Treat that as a failed trial under its stated rule. Establish what the merging account sees before drawing conclusions. Sampling cannot prove there was never a gap. Compare test identities including file and occurrence count, and exercise cancelled document checks and notes-only drafts.

**Checked and sound**

- Draft naming comes directly from GitHub. Missing or contradictory quick answers fail the verdict.
- Full checks reject skipped required parts. Quick runs cannot supply the early-link proof.
- Three actual cancelled runs returned cancelled or failed summaries. [GitHub's required-check rules](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) confirm skipped and neutral results count, while manual starts do not.
- No weakened assertion found in the changed tests.

Rulings: none this session.

**Not checked:** No live trial, merge, browser or full suite. GitHub denied detailed job logs. Six test files encountered read-only temporary-folder restrictions. The reading-list tests passed. No files changed.

FIND 1–3 | NOT THE APP | deploy.yml and checks-passed.mjs  
FIND 4 | NOT THE APP | checks-passed.mjs  
FIND 5 | NOT THE APP | docs-guard.yml  
FIND 6 | NOT THE APP | unsteady.mjs  
FIND 7 | NOT THE APP | docs-guard.yml

## Astra 2, the lists

NOT READY

Chat 635 · Blind review · High thinking

##### Findings

**1. Blocks — The new guard tests fail on GitHub.**  
`deploy.yml:436–437`, `script-guard.test.mjs:12–19,143–151`, `script-guard.mjs:408`

GitHub run 52267548946 failed at “The guards’ own tests”. One definite Linux incompatibility is the test expecting `C:/Users/User/projects/Raptor/raptor-port`. Linux treats that as a relative path and puts its working folder before it. The tracked-file check then misses the match.

Proof — `node -e "console.log(require('node:path').posix.resolve('/work','C:/Users/User/projects/Raptor','raptor-port'))"`

Use a platform-appropriate test folder. Keep both assertions and check the remaining failures on Linux.

**2. Should fix — A draft failure disappears when marked ready.**  
`deploy.yml:388–391`, `reading-tests.mjs:38`, `unsteady.mjs:141–155`

A permissions test fails on a draft. The unchanged full run passes it. The draft kept only the build step’s failure, and the full run skips that step. Neither the test nor the step matches. Keep the quick run’s individual results under the same names as the full run.

**3. Should fix — The reading list misses genuine file tests.**  
`reading-tests.mjs:21–31`

`rulewho-scan.test.ts:139,141` contains sample imports inside strings. Removing those two sample lines changes the selector’s answer from false to true. `lift-css.test.ts:2,9` also loses out because its file reader lives in a helper.

Conversely, `private-files.test.ts:13–42` requires Git and its index. Even `onlyReads("import.meta.glob('../ui/*.tsx',{eager:true})")` returns true.

Recognise actual imports, file-reading helpers and text-only imports. Name the Git-dependent exception explicitly.

**4. Should fix — A skipped retry counts as a pass.**  
`unsteady.mjs:75–76,147–162`

Playwright can report a failure followed by a skip as `flaky`. A setup failure before the phone skip in `monthline-leavewar.spec.ts:164` gives that road.

Give the browser fixture `expectedStatus:'skipped'` and results `failed, skipped`. It records a recovery. Require an expected pass and an actual final pass, as `held-by-runners.mjs:110` does. A genuine retry pass should also settle an earlier attempt’s failure.

**5. Should fix — Overlapping runs invent, miss or duplicate recoveries.**  
`unsteady.mjs:139–174`

A starts at 10:00 and fails at 10:09. B starts at 10:01 and passes at 10:02 but finishes last. The list incorrectly reports recovery because it compares job starts. Reverse the finishing order and a genuine later pass can disappear.

I also reproduced two simultaneous passing runs both announcing one stored failure. Use actual result times, retain both observations and reconcile once per failure.

**6. Should fix — Earlier records can disappear.**  
`unsteady.mjs:36,158–174,207–231`, `deploy.yml:997–1004`

Using the existing test helpers:

```js
const w = world()
await w.go(1, 6, [failed('build', 0)])
assert.equal((await w.go(2, 1, [job('build', 20)])).fresh.length, 1)
```

This returns zero. A new run searches only five attempts. An earlier record answering `{entries:{}}` is also treated as empty and can be overwritten without warning. Discover all attempts, validate answers and keep separate, immutable records.

**7. Should fix — Independent failures are hidden.**  
`unsteady.mjs:149–160`

Fail a unit test and the separate browser-report download in “held by the runners”. Pass both next time. Only the test appears. The code suppresses every guard failure whenever any test part failed. Suppress only a confirmed repeat.

**8. Should fix — Recording can delay the early link.**  
`unsteady.mjs:168,197–219`, `deploy.yml:956–1004`, `early-link.mjs:110,125`

One recovery downloads every retained record concurrently. Four successive stages allowing three 60-second attempts plus waits can exceed the job’s ten minutes. The early link requires a completed green run and checks every job. An injected failed recording job refused the link and made `report.mjs:52` say FAILED. Bound the total work and keep recording outside those verdicts.

**9. Should fix — An existing refusal test lost coverage.**  
`checks-passed.test.mjs:150–155`

Every missing-change-answer example now fails first because `quick` is missing. Supply a valid `quick` and assert the original refusal reason. Preserve the existing examples too. D4503 applies.

**10. Small — Test names change.**  
`unsteady.mjs:192,241–255`

`dayview.test.ts:39` contains “leave > sick”. The displayed list says “leave ) sick”. Escape each output appropriately while preserving the name.

##### Trial limits

`V-0aafbf76.md:60–65` accepts unknown merge states and cannot exclude a mergeable interval between readings. Require positive blocked readings with the document check already green on both commits. Compare test files and occurrence counts too. Removing the planted break changes the app files, so it proves no recovery logging.

##### Checked and sound

- The quick run supplies neither the required check name nor the tested-files record.
- The current branch rules require both full approval checks.
- The three supplied runs support the distinction between carried jobs, whole-run cancellation and a timed-out part.
- The reading-list tests passed locally.

Rulings: none made.

**Not checked:** GitHub refused detailed logs and retained-file downloads. Local temporary-folder restrictions prevented complete test runs. No trial, browser run, build or merge performed. No files changed.

FIND 1 | NOT THE APP | script-guard.test.mjs  
FIND 2-8 | NOT THE APP | unsteady.mjs and reading-tests.mjs  
FIND 9 | NOT THE APP | checks-passed.test.mjs  
FIND 10 | NOT THE APP | unsteady.mjs

## A fresh Opus: security and the tests

### Code read, fresh Opus: security and the tests

**NOT READY.** One blocker, already red on GitHub. No security hole found.

#### Findings

**1. BLOCKS. Two of the five guards' test files fail on GitHub, so `build` is red on every run, quick or full.**
- **Where:** `deploy.yml`, step "The guards' own tests".
- **Road:** this commit's own run, 52267548946. 337 tests, 5 failed:
  - `install-guard.test.mjs`: "PowerShell allows cd $env:TEMP\\real; npm ci" and the `$env:USERPROFILE` one.
  - `script-guard.test.mjs`: "refuses sed -i (and perl -i) on a file git tracks…", "the tracked check is asked in the folder the command has moved to", "reads: sed -i asks git about each file in its own folder…".
- **Cause:** as I read it, they need Windows. They use backslash paths and the fixed folder `C:/Users/User/projects/Raptor`.
- **Knock-on:** the later step "PC bookings and push guard" was skipped, so its result is hidden.
- **Change wanted:** build the paths for the machine the test runs on, or take out only what cannot run on Linux, named and filed as plan §4 says. Do not loosen what they expect (D4503). Give the step `if: ${{ !cancelled() }}`, or put it last.

**2. SHOULD FIX. The note job can cost the early link and make the printed report say FAILED.**
- **Where:** `deploy.yml`, job `failed-then-passed`. Its comment says "nothing else reads it", but `early-link.mjs` `passed()` refuses a run with any job not green or skipped, and `report.mjs` line 52 counts any failed part of that workflow.
- **Road:** its checkout or an upload fails, or it reaches its 10 minutes. `continue-on-error` on the job keeps the run green but, as far as I know, GitHub still lists the job as failed. Then the early link is refused for a sound merge.
- **Proof:** I called `prove` with every named job green plus "failed then passed":
  - success: PROVED
  - failure: `3 its jobs: its job "failed then passed" is failure`
  - cancelled: refused the same way
- **Not certain:** what GitHub lists for such a job. I found no official statement, so try it once.
- **Change wanted:** `continue-on-error: true` on every step too, and a shorter `timeout-minutes` on the script's step. Add a test that holds both.

**3. SHOULD FIX. Every newly found entry makes the job open all 90 days of records at once.**
- **Where:** `unsteady.mjs`, `note()`: `store.named(RECORD)` has no start date, then `Promise.all` starts one `gh run download` per record.
- **Road:** the known grid fault goes red in about 1 try in 8 to 10 (plan §5). The checks workflow ran about 100 times in under two days. At a few records a day there are hundreds within weeks. One finding then starts hundreds of `gh` processes and some two requests each. From memory, GitHub allows a workflow's token about 1,000 requests an hour for the whole project. Used up, the early link's questions go unanswered too. This is an estimate, not a measurement.
- **Change wanted:** ask only for records from the last 15 days (failures are kept 14, so none older can match) and open a few at a time.

**4. SHOULD FIX. Rules that no test holds.** In a scratch copy I took all of these out together. The tests of `unsteady`, `checks-passed`, `reading-tests` and `held-by-runners` all stayed green.
- **Security:**
  - `unsteady.mjs` `named()`: the line that ignores files kept by a stranger's copy
  - the job's rights: `contents: write` plus `pull-requests: write` passed
  - `calm()` where names are printed to the log and the page (only the function itself is tested)
- **Quick check:**
  - `reading-tests.mjs run` ending as vitest does (`process.exit(0)` passed, so a quick check would stay green on a red test)
  - its refusal when a file named in `ALSO` is gone
  - the verdict's command reading `DRAFT` from GitHub (giving it the first job's own answer passed, which undoes "both must say the same")
- **Record keeping:**
  - `failed=` and `log=` in the output
  - both upload conditions
  - the name `unsteady-tests` on the upload
  - the 14 days
  - the look back over five tries
- **Guards:** `if: false` on "The guards' own tests"
- **Change wanted:** one test each. `gh-stand-in.mjs` already gives answers (`GH_STAND_IN_SAYS`), enough for the stranger rule and the outputs.

**5. SHOULD FIX, in the trial (§7). Nothing in it proves §6.** The planted break is taken out by changing a file, so it never counts as "failed, then passed".
- **Change wanted:** plant a test that fails only when `GITHUB_RUN_ATTEMPT` is 1. After step 4's red reading, run the failed parts again. Expect green, the test named once, and `unsteady.mjs list` showing it. Make one step of the note job fail once as well, and read what GitHub lists (finding 2).
- Step 1's same-list check does not catch a test that passes with its document missing. The plan admits this.

**6. SMALL. The name guard says more than it does.**
- **Where:** `checks-passed.mjs`, `MADE` and `NAMED`. The comment covers a name "written on the lines below it".
- **Proof:** on the `pc` job, `differs` accepted each of these, all of which YAML reads as "checks passed":
  - `name:` with `checks passed` on the next line
  - `name: checks` with `passed` on the next line
  - `name: "checks\x20passed"`
- Only somebody who can already edit the workflow could use it.
- **Change wanted:** allow a job's name only as plain words on one line.

**7. QUESTION. The wait after a cancelled run.** The note job runs even when a newer push cancels its run (`always()`), so the new run may wait for it to get a machine and finish. Measure it in trial step 5.

#### Checked and found sound
- **A stranger's pull request:** gets a read-only token. `head_repository_id` really is on GitHub's kept files, so a planted record or failure is left aside. A planted "tested files" record is refused by the early link.
- **Names and the token:** no test name reaches a shell or `GITHUB_OUTPUT`. Line breaks are removed, so a name cannot start a GitHub command. The token goes to one step only and is not printed.
- **The locks:** GitHub requires exactly "checks passed" and "docs-guard", and does not ask for a level branch. By the code, a draft's run bears the other name, a mismatch fails, and a skipped part fails a full run.
- **Held copies:** both match their workflows. The push lists of `deploy.yml` and `pages.yml` match `EXCEPT`.
- **Older tests:** none asks for less. The changed lines follow D4701 or ask for more.
- **Documents:** my search found no app, browser or Tracker test reading one outside the list.
- **The report:** it takes each workflow's newest run, so an old full pass does not hide a newer quick one.

#### Not checked
- The rest of that run: unit, browser and Tracker parts, the document check and the note job were still going at my last look (09:42 UTC).
- A real draft, the ready mark, and GitHub's merge state in between.
- The private-project path on his PC, and the guides' words.
- `early-link`, `pages-publish` and `report` tests: read, not run.
- The guards' tests on Windows.

FIND 1 | NOT THE APP | `.github/workflows/deploy.yml` step "The guards' own tests"; `.claude/hooks/install-guard.test.mjs`, `script-guard.test.mjs`
FIND 2 | NOT THE APP | `.github/workflows/deploy.yml` job `failed-then-passed`; `raptor-port/scripts/ci/early-link.mjs`; `raptor-port/scripts/report.mjs`
FIND 3 | NOT THE APP | `raptor-port/scripts/ci/unsteady.mjs`
FIND 4 | NOT THE APP | `unsteady.test.mjs`, `reading-tests.test.mjs`, `checks-passed.test.mjs` in `raptor-port/scripts/ci/`
FIND 5 | NOT THE APP | the plan's trial, `.claude/plan-clearances/V-0aafbf76.md` §7
FIND 6 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs`

## Astra, the working guides

NOT READY

**BLOCKED on the separate rule-line review.** D4349 and D4502 reserve that review for a fresh Opus, including the changed rulings and the when-needed guide. The order asks Astra to do it too. That needs an explicit exception. I completed the working-guide review, using those rules as the standard.

##### Findings

1. **Blocks — `shipping-steps.md:85–93`.** A job with no fixes never becomes a draft. The instructions nevertheless assume it is one. The same happens when another job goes live while the owner is looking. Following step 3 from a ready pull request starts an unintended full check, then step 4 asks to mark an already-ready request ready.

   Replace step 3 with “Before the closing push, make the pull request a draft if it is still ready (`gh pr ready <n> --undo`). Bring `main` in if behind, commit the closing records and push. If nothing needs pushing and the first full check passed on the unchanged final commit, go to step 5.”

2. **Blocks — `shipping-steps.md:52–55,86–89,104–108`; `overnight/SKILL.md:34–35,242`.** The command supplied shows whether runs have ended, but neither whether they passed nor which check ran. The quick and full runs can share a commit. A failed document check could still leave a chat asking for his look.

   Add “Read `gh run list --branch <branch> --commit <sha> --event pull_request --json databaseId,workflowName,status,conclusion`. Open the newest checks run with `gh run view <id> --json jobs,status,conclusion`. Require a finished successful run with ‘checks passed’ successful, and the document check successful on that commit. A quick result never qualifies.”

3. **Should fix — `bug-check-order.md:642–643`; `bug-check-checklist.md:113–114`; `overnight/SKILL.md:242–246`.** The sheet and morning handoff are finished after the final check. Pushing them changes the commit whose checks must pass and can leave the morning report describing yesterday’s result.

   Replace with “Finish and push the closing records before marking ready. Read the full result on the final pushed commit. If another record must be pushed, repeat the closing steps and check that new commit before reporting it ready.”

4. **Should fix — `shipping-steps.md:31–34`.** The rewritten notes rule explicitly tells a chat to run the project’s secrets scan. He switched it off under D3988. A notes chat could wait for a check that will never start.

   Replace with “Run `npm run rulecheck` before merging notes. GitHub now runs the document-reading tests when their documents change. The project’s secrets scan stays off until he says otherwise (D3988).”

5. **Should fix — `overnight/SKILL.md:236–248,291`.** The absolute ban on a second notification can silence the immediate warning when the live link already shows a merge whose repeat check fails. This was expressly left for this job in the backlog.

   Replace every absolute limit with “One notification at the end, except that a failed repeat of a merge already showing on the link is reported at once, with its own notification (D4638).”

6. **Should fix — `raptor-port/CLAUDE.md:48`; `guide-full.md:337–339`.** Both still prescribe one full check per job. A fresh chat following either can omit the final check.

   Replace with “Run the full check when built and on the final files, with quick checks for fixes between them (D4701).”

7. **Should fix — `shipping-steps.md:83–84`.** “Send the job’s own tests” makes the send compulsory for every fix. It accepts only selected unit-test files. A browser or guard fix cannot follow that instruction.

   Replace with “Run the affected tests. Send several eligible unit-test files together when needed. For other tests follow §The checks (D4430, D4701).”

8. **Should fix — `gates-and-deploy.md:32`.** The proposed way back fails its own checks. Setting `quick` false leaves GitHub reporting a draft, which the verdict rejects. The tests also require the current job name.

   Replace with “To restore full checks on drafts, change the workflow, held copy, verdict and their tests together. Prove both draft and ready runs before release.”

9. **Should fix — `shipping-steps.md:431–444`; `gates-and-deploy.md:324–340,392–400,810–819,915`; `file-map.md:2092–2096`.** These still promise every gate on mixed pushes, the required summary on drafts, or exclusions that omit newly tested documents. A filing push on a draft cannot establish that a failed browser test passed.

   Replace with “Judge the whole pull request using `NOTES_ONLY` and `EXCEPT`. App changes get quick checks on drafts and full checks when ready. Notes alone skip the app tests. Only ready requests report ‘checks passed’. Confirm a failed test actually ran again before counting its recovery.”

##### Checked and sound

- The first check overlaps the correct walk or read. The fix and owner-requested change routes preserve fresh checks.
- The merge lock, exact checked commit, fresh look after a clash changes the job’s code, and approval surviving an ordinary update from `main`.
- Quick results cannot supply early-link proof. Failure logging and same-day investigation are described.

Rulings: none this session.  
Not checked: live GitHub runs or merges. Read-only review, no files changed.

FIND 1-9 | NOT THE APP | Shipping, checking, overnight and handoff guides

## A fresh Opus: the rule lines and the guides

### Guides read, fresh Opus

**NOT READY.** One finding blocks, six should be fixed, the rest are small.

#### Blocks

**1. The list of documents a test reads lacks `find-your-way.md`.**
- **Where:** `raptor-port/docs/shipping-steps.md` §The checks ("Not on that list…"), `EXCEPT` in `checks-passed.mjs`, the push lists of `deploy.yml` and `pages.yml`, and the three download lists.
- **What goes wrong:** `raptor-port/e2e/find-your-way.spec.ts` line 33 checks that page. The browser machines no longer download it, so the scheduler's browser part 3/5 goes red on every chat's full check.
- **Proof:** I ran the page's check in a scratch copy without the document. It ended 1, "is not what the routes say". It never says "no such file", so the hint in `gates-and-deploy.md` misses it.
- **Words:** add `` `find-your-way.md` `` to every one of those lists. In `gates-and-deploy.md`: "A test part fails on "no such file" for a `.md`, **or says a document is not what it should be**: …"

Pull request 1098's run is also already red in `build`, step "The guards' own tests". I could not read its log while the run was going.

#### Should fix

**2. `shipping-steps.md`, loop step 6: "from step 3" costs a wasted full check.**
- The pull request is ready at that point, not a draft. Bringing `main` in starts the full check. Step 4 then waits for it to end and marks ready a job that already is. Nothing starts, so the chat drafts and readies it again: a second 18 minutes.
- "Another job's change" is also narrower than D4701's reading, which is any merge that leaves the branch behind, notes too.
- **Words:** "Another merge, notes too, has left the branch behind, before his "merge live" or after it: bring `main` in with the pull request still ready and nothing else saved. That push starts its one full check; go to step 5. After his "merge live", then the four merge steps: his word stands."

**3. No step says what to do when a full check is red, first or last.**
- A quick check runs no browser test and no Tracker part, so a chat mending a red browser test sees green without that test having run. The chosen-tests send takes unit files only.
- **Words, new step after 5:** "A full check is red, first or last: read which parts failed. A known timeout: `gh run rerun <run> --failed`, once. A fault: from step 2, and run the very tests that failed before marking it ready: unit files by the send, one browser file on the PC (`npm run test:e2e -- e2e/<file>`). A quick check runs neither browser tests nor the Tracker's."

**4. `bug-check-order.md` §5 (FULL order) and checklist steps 19–20: the sheet is finished after the green.**
- The sheet is a file in the project. Saving it after the full check starts another one, and "green on the last pushed commit" is lost. It also contradicts loop step 3 and D1742. The order is older, but these are the lines rewritten.
- **Words, order:** "…re-walk only what the fixes touched → **finish the sheet and the closing records, still a draft** → the pull request marked ready, GitHub's full check green on the last pushed commit (never the quick one, D4701) → the owner's look…"
- **Words, checklist 19, add:** "The sheet and the closing records are saved before the ready mark; the check's result goes in the report."

**5. The PC door still sends a chat to "the pull request's own run".**
- **Where:** `raptor-port/scripts/pc-door.mjs` line 371 and `shipping-steps.md` "The PC's one door".
- A draft's run holds no full unit suite, browser tests, Tracker smoke, speed check or probes. A chat reads a green quick run as that check passed.
- **Words, both places, add:** "A draft's quick check does not run it: read the full check, once the pull request is marked ready."

**6. `gates-and-deploy.md`, about line 393: "but never the register of rules held by tests…".**
- It still names one exception, where there are now several. A chat changing a guard or `data-model.md` expects no tests.
- **Words:** "but never what a test reads (`EXCEPT` in `checks-passed.mjs`: the register, the other documents listed in `shipping-steps.md` §The checks, the guards and `.claude/settings.json`), whose change alone runs every test".

**7. `shipping-steps.md` §"Done", putting the old version back.**
- It says the docs-only list "all stay, but a hook or setting that calls a file you put back goes back". Hooks, `settings.json` and the read documents are no longer on that list, so the two sentences disagree, in an emergency.
- **Words:** "Leave out the docs-only list: those stay. What a test reads (`EXCEPT`) is not on it and goes back with the app."

#### Small

- **Loop step 5 gives no command.** Add: "`gh pr checks <n>` shows "checks passed … pass"; the run list in "Never push while…" shows none going."
- **Loop step 4: "within two minutes".** The overnight guide says GitHub has listed runs five minutes late. Say "within five minutes", and add "a clash with `main` starts none: bring `main` in".
- **Loop step 2:** add "Notes alone: never a draft, there is nothing to save." No line says it.
- **Loop step 3:** add "No fix was needed: bring `main` in and save the records while it is ready; that push is the last full check."
- **`shipping.md` §The checks,** "is a job's full check, its last one on the final files", reads two ways. Use: "is a full check; a job's last one is on its final files".
- **`shipping.md`:** the habit "bring `main` in just before asking for his look" is missing from the short form. Add it to the new bullet.
- **`shipping-steps.md`, end of §The checks:** "even a notes-only push re-runs every gate". Add "(on a draft, the quick check)".
- **Overnight guide, Part 3:** the morning block is pushed after the checks are read, which restarts a ready job's full check. Add: "Push the block before marking ready the job whose branch carries it."
- **`file-map.md`, `report.mjs` row:** the "Only the quick check has run" note hangs on the words-in-a-test clause. Move it after "the two workflows GitHub requires".

#### Checked and sound

- D4701's three parts, its two habits and "no app change goes live until the last one has passed" are all stated.
- The six marks (D1086, D1089, D902, D1742, D4638, D84) say what D4701 changes and drop nothing.
- What a quick check runs matches `deploy.yml`, and the draft's name matches in every guide.
- The merge command names the commit. A notes-only job passes under "checks passed" once ready.
- The old hand run of document-reading unit tests is rightly dropped, and `rulecheck` kept.
- The early link's red-run warning matches `early-link.mjs`.
- `AGENTS.md`, the push guard's messages and the other skills hold nothing that misleads.

FIND 1 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs`, `.github/workflows/deploy.yml`, `raptor-port/e2e/find-your-way.spec.ts`
FIND 2-3 | NOT THE APP | `raptor-port/docs/shipping-steps.md`
FIND 4 | NOT THE APP | `raptor-port/docs/bug-check-order.md`, `raptor-port/docs/bug-check-checklist.md`
FIND 5 | NOT THE APP | `raptor-port/scripts/pc-door.mjs`, `raptor-port/docs/shipping-steps.md`
FIND 6 | NOT THE APP | `raptor-port/docs/gates-and-deploy.md`
FIND 7 | NOT THE APP | `raptor-port/docs/shipping-steps.md`
FIND 8-16 | NOT THE APP | the small ones, each in the file named
