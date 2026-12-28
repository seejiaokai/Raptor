# The checks at every merge: his words and the measured facts (chat 631, 28 Dec 26)

**A plan from a fresh Fable planner, high thinking, read only.** Nothing in the project was changed, no check was started and nothing was pushed. My measuring scripts and the data they read from GitHub are in `D:\raptor-work\631\fable\` (plain `.mjs` files). The owner's addition about GitHub Pro is worked in.

Every figure is marked **measured** (read from GitHub's records today), **model** (my queue model, which gives 16.8 minutes for today's check alone against 16.8 measured) or **estimate**.

---

## 1. His three questions

**1. Do we need two full checks, one before a merge and one after? Did anything change?**
No. In 191 of 193 merges since 1 Nov the second check tested exactly the files the first had just passed (measured, the brief's figure). In those two months the second check went red 13 times, every time on identical files. Eight passed when run again. I read the three red ones of the last five days, and all three were browser tests already known to be unsteady. So the repeat has caught nothing that I can confirm was real. It should be replaced by a proof that the files are the same, which the project built yesterday for the link, with one full check of `main` each night as the backstop.

**2. Can the number of checks be cut, and so the time? What do we lose?**
Yes, but by cutting the number of runs, not the number of tests.
- In the last five days there were 320 full checks on pull requests for 26 merges of app changes: about 12 full checks for every change that went live (measured).
- Cutting tests has been tried: nine true repeats were found and removed, saving under a second. It is not worth more work.
- What can go at no real loss is every run that tests files which have already passed: the repeat on `main`, and the full run that every push of notes starts. Together that is about a fifth of all runs.
- The larger cut is to stop running the full check at every push while a job is still being built. It costs something: a fault is found later, never let through.

**3. What are the checks for?**
Several AI chats change one shared app at once, and the checks stop one chat's change from quietly breaking another's screen or rule.
- **Unit tests:** 1,628 files, about 121 of a check's 200 machine minutes. Every rule, save, permission, Undo and screen behaviour, in a pretend browser.
- **Browser tests:** 74 files, about 63 minutes. Sizes, positions and taps on a phone and a desktop, which the pretend browser cannot measure.
- **The Tracker's own set, six probes and the speed check:** about 9 minutes.
- **Build, and the original app's 728 answers:** about 4 minutes.
- **Small guards:** no new bad code pattern, no ruling or backlog item lost, no secret in the project, and every rule that a test holds really ran and passed.

They do catch things. 72 of the 320 pull request checks were red (measured). About 20 of those were three unsteady browser tests. Most of the rest look like real faults caught before he saw them.

---

## 2. What I measured today, beyond the brief

| | |
|---|---|
| Full checks, 23 Dec to 28 Dec 07:00 UTC | 351: 320 on pull requests, 26 on `main`, 5 by hand |
| Machine minutes | 57,500 in five days: pull requests 90%, `main`'s repeats 7% |
| Full checks per branch | median 4, mean 9.7, most 87 |
| A green pull request check, start to end | median 17 min, one in ten over 34; in the last 39 hours median 25, one in ten over 57, worst 88 |
| The same, by how many other checks were going | none 13 · one 14 · two 17 · three or more 26 (last 39 hours: 47.5) |
| Time with two or more checks at once | 44% of the time any check was going |
| Red on the first try | 96 of 351; 11 passed when the same commit was run again |
| Three unsteady browser tests | red in 20 of the 351 runs, on 7, 7 and 3 different branches and on `main` |
| Start-up of one part | 19 seconds for a unit part, 43 to 61 for a browser part |
| Longest single test file | 11.7 minutes (`histjump`); 8 files over 5 minutes hold 67 of the 350 minutes of unit test time |

I checked the brief's totals for the last 120 runs and they hold. I did not re-derive its split of pull request runs by cause (notes only 16%, and so on) or its 191 of 193.

---

## 3. The options

**A "job"** below is the median one: four full checks on its pull request, then the merge. **A busy day** is about 70 full checks (measured average of the five days).

### A. Never test the same files twice (the repeat on `main`, and pushes of notes)

- **What changes.** A check that passes in full leaves a small record: "this exact set of app files passed, at this time, in this run". Every check first asks whether its files already have a record less than a day old. If so it tests nothing and says which run passed them. This covers three cases with one mechanism: the repeat on `main`, a push of notes to a pull request that holds app changes, and bringing `main` in when `main`'s news was only notes. One full check of `main` runs each night, never re-using.
- **Time saved.**
  - One job: about 0.6 of its 4 checks goes (the brief's 16% for notes pushes), 11 to 16 minutes (estimate). "Done" comes about 3 minutes after the merge, not 17 to 57 (measured range of the repeat).
  - A busy day: about 15 of 70 checks go, about 2,900 of 11,500 machine minutes (estimate from measured shares), so fewer checks queue behind each other.
  - `main` no longer goes red on an unsteady test: 3 times in these five days, each of which would stop every chat's merges once D4681 is built.
- **What could get through.**
  - A fault that shows only sometimes gets one chance to show, not two.
  - A fault that comes from the day, not the files: a test that depends on the date, or a change in GitHub's machines.
  - A change to a file wrongly counted as a note (see section 7).
- **How it is still caught, and how late.** The nightly check, within a day. The next pull request of any chat, usually within the hour, because it tests `main` plus its own change.
- **Effort.** 1 to 1.5 days of building, since the six proofs already exist in `early-link.mjs`. High-risk reads, because it is a guard on `main`. Then a week of "say only".
- **Rulings.**
  - D4638: "the repeat check still runs behind it" becomes "is replaced by the proof where the files are proven the same".
  - D1089 and D1086: a check that re-uses a pass counts as green. This is a reading to put to him.
  - D4680: now covers only a full check on `main` itself, after an unproven merge or at night.
  - D4681: stands unchanged, and bites far less often.
  - D151: stands.

### B. GitHub Pro, nothing built

- **What changes.** 40 machines at once, not 20, for $4 a month. Checked on GitHub's limits page today. Standard machines stay free while the project is public.
- **Time (model).** One check alone 14.4 minutes, against 16.8. Two at once 14 and 17, against 23 and 26. Three at once 18 to 21, against 29 to 37.
- **Lost.** Nothing.
- **Rulings.** D4631, which he has reopened himself.

### C. The best split across 40 machines (only worth it with Pro)

- **What changes.**
  - The nine unit test files over 4 minutes are each cut into pieces of 4 minutes or less. Same tests, same checks, more files.
  - The parts become about 42: the scheduler's unit tests 20, the Leave War's 5, the scheduler's browser tests 7, the Leave War's phone 3 and desktop 3, the Tracker's set in its two halves, the probes on their own, build, code check.
  - The short jobs no longer wait for the code check.
- **Time.** See the table in section 4: about 8 minutes alone.
- **What could get through.** A test lost in a cut or in the new parts. Section 4 says how that is proved not to happen.
- **Effort.** About a day, and 4 to 6 trial runs.
- **Rulings.** D4631's second half (long files not split). D4638's "long parts start first, the short jobs held back".

### D. A quick check while a job is being built, the full check once it is ready

- **What changes.** A pull request starts as a draft. A push to a draft runs only the quick part (build, the 728, code check, document check, preview: about 5 minutes on three machines). The chat sends whichever tests it wants with the "chosen tests" tool the project already has. Marking the pull request ready starts the full check, and a draft cannot be merged. This is GitHub's own rule.
- **Time saved (estimate).** A job needs one full check when built, one more after each red one, and the last before the merge: 2 to 3, not 4 to 12. That is perhaps 40 to 50% of today's pull request checks.
- **What could get through.** Nothing reaches `main` unchecked. The loss is that a fault in an in-between push is found at the ready check, later than today. A chat may also walk a build whose tests are red.
- **Effort.** About a day, plus high-risk reads.
- **Rulings.** D1086 and D1089: "every area on every run" becomes "on every full run". D3392's check of the register runs on full runs only.
- **My view.** With Pro and option C the public days do not need it. The private day cannot work without it (section 5). So it should be built and proved before the handover, while machines are free. It should come sooner if he does not buy Pro.

### E. Mend the unsteady tests

- **What changes.** Three browser tests made 20 of 351 checks red in five days (measured). They are named in the FIND lines at the end. One is already mended on a branch that is not live. A few unit tests that wait a fraction of a second for a double tap look the same, but I saw each only two or three times, so that is not confirmed.
- **Time saved.** Each false red costs a re-run of 7 to 17 minutes and a chat's attention. On his PC it will cost 30 to 40.
- **Lost.** Nothing. The tests are mended to wait for what they need, never loosened (D4503).
- **Effort.** Half a day to a day.

### Considered and not recommended

- **Choosing tests by what changed.** The 11 Dec plan measured that a change to shared code "relates" to 93 to 97% of the unit tests, and 47 of 57 merges touched shared code. It also fails silently wherever a link is not an import: a style sheet, the 63 tests that read files from disk, every browser test. I agree with that plan and do not propose it again. Option D is different: it chooses nothing by itself, and the full check stays the gate.
- **Fewer or lighter tests.** Removing repeats gave 0.7 seconds. Making the tests' own tools faster gave 13 to 26% on 28 Dec. What is left is the eight heaviest files. Halving them would take about 5% off a check (estimate). That is slow work for little gain. It is worth doing only as [TEST-DIET] already plans it, for his PC's sake.
- **More than about 42 parts.** The model gets slower past that (section 4).
- **A second try for a failed unit test.** It would hide the reds. But a fault that shows one time in twenty would then almost never show. It touches D4503, so I do not propose it.
- **The order of merges.** No build is needed, only two habits. Bring `main` in only with the last push before the merge. When two jobs have his word at once, the second brings `main` in the moment the first is merged, and nobody merges app changes in between, or they go as one (D822). With option A, a merge of notes in between costs nothing. How often chats overtake each other today was not measured. The brief's "only `main` brought in" runs, 7% of pull request minutes, are the upper bound.

---

## 4. The split across 40 machines

**The floors (measured parts, then arithmetic).**
- One check is about 207 machine minutes. Divided by 40 machines that is 5.2 minutes; by 20 it is 10.4.
- No part can be shorter than its longest file: 11.7 minutes today. That is why more parts alone gain almost nothing. With files cut to 4 minutes the longest part is about 6.
- About 0.8 minutes pass before the first part starts and 0.5 after the last ends.
- So about 7.5 to 8 minutes is the least for one check alone.

**The model.** Minutes from start to end for the first, second and third check when all are asked for at the same moment (the worst case).

| Layout | One alone | Two at once | Three at once |
|---|---|---|---|
| Today: 20 machines, 27 parts | 16.8 (measured 16.8) | 23 / 26 | 29 / 33 / 37 |
| Pro, today's 27 parts | 14.4 | 14 / 17 | 18 / 20 / 21 |
| Pro, more parts, no file cut (35) | 13.3 | 15 / 17 | 17 / 21 / 22 |
| Pro, files cut, 34 parts | 10.0 | 10 / 15 | 10 / 15 / 20 |
| **Pro, files cut, 42 parts** | **8.1** | **8 / 14** | **8 / 14 / 19** |
| Pro, files cut, 56 parts | 9.2 | 9 / 14 | 9 / 14 / 20 |
| 20 machines, files cut, 42 parts | 13.3 | 13 / 24 | 13 / 24 / 35 |

- With checks started four minutes apart, the 42-part layout on Pro gives 8 / 10 / 11.
- The model is good to about a minute and a half. GitHub's machines also vary: the same part took 12 minutes in one run and 20 in another.

**Where more parts stop helping.** At about as many parts as machines. 56 parts is slower alone than 42, because the extra parts wait. For two or three at once no layout beats 207 × the number of checks ÷ 40: about 10 and 16 minutes.

**Does one check taking all 40 make other chats wait longer?** By the model, no. Short parts give their machines back sooner, so the second and third checks finish earlier with 42 parts than with today's 27 (14 against 17, 19 against 21). But a check that is second in line is about 6 minutes slower than one alone, whatever the layout.

**How it is proved that no test is lost.**
- The guards that already exist stay and are updated in the same change:
  - a test that every unit file is in exactly one part;
  - the same for every browser file;
  - a fixed list of every part's name;
  - the job that turns red when a part hands in no report.
- Once, for the cut: the list of every test (project, title, result) from the last green check before is compared with the first after. Nothing may be missing, doubled or newly skipped, and the only file names that change are the cut ones.
- For each cut file, the line it guards is broken on purpose once, to see its piece go red.
- A trial run started by hand on a branch gives the real minutes before anything merges.

---

## 5. The private day

**What it will be.** GitHub's machines halve in size and are paid for. Pro's $18 a month is about 3,000 small-machine minutes. A full check there would be about 400 minutes, about $2.40 (estimate: today's 200 doubled), so seven a month. The 40 machines no longer help. The full check moves to his PC, free, one at a time. That was already decided (D89) and the job exists.

**His PC's time (estimate).** About 40 minutes as the job is written (range 38 to 47). About 30 with the parts side by side (range 27 to 34).
- Worked from the night of 12 Dec (measured then: 34.8 minutes, and 23.6 side by side on one run).
- Scaled for 1,628 unit files against 1,137 then.
- Less the 13 to 26% the test tools gained on 28 Dec.
- The job's own limit is 60 minutes, which is close on a busy evening.

**How to measure it.** One night of his PC, about four hours, chats paused. The scripts of 12 Dec are in `D:/raptor-work/348-test-diet/measure/`. Run them on a fresh copy of `main`: the job's own sequence once, the side-by-side form twice. The PC's door allows it under the reason "measures speed" (D4430). It needs his word.

**The design.**
1. **The full check runs on his PC, 30 to 40 minutes, one at a time, so it must be rare.** At today's 12 checks per merged change it would be six to eight hours of PC per change. Options A, D and E are what make it workable: no repeat, no check for notes, one full check when a job is ready, and no false reds.
2. **The nightly check of `main` runs on the PC at night.**
3. **GitHub's paid minutes go only to the light jobs:** the quick check, the document check and the code check. Even these, at today's 30 to 80 pushes a day, would pass Pro's allowance about three times over (estimate: 8 to 12 small-machine minutes a push). After the handover the work is "mostly fixing faults" (D3904), so there are far fewer pushes. If it still does not fit, the light jobs move to the PC too.
4. **The merge is gated by the record of option A.** The merge step refuses unless the branch's files, level with `main`, have a pass less than a day old. That works whatever GitHub's plan allows.
5. **The rest is the contract in the corrected [TEST-DIET] plan, §4:** parts side by side, one shared lock, the register's check on the PC path, every check whole. I agree with it and do not repeat it. It waits for the handover date, as he ruled.

**Worth doing now because it helps on both days:** A (re-use and the nightly), E (unsteady tests), D (built and proved before the handover), and the one-night measurement.
**Only with Pro, and of no use once private:** B and C.

---

## 6. The recommended set, in order

Each step is useful by itself and can be undone.

| # | Step | Whatever he buys? | Proved safe by | Undone by |
|---|---|---|---|---|
| 0 | He buys Pro (his own click) | — | the next day's run times, by the same script | cancelling the plan |
| 1 | Mend the three unsteady browser tests. Put the record and its question into every check in "say only" mode: it tests everything as now and only writes "these files already passed in run R" or "not seen before" | yes | each test run 20 times on GitHub before and after; the say-only week below | reverting; say-only changes nothing |
| 2 | The 42-part split with the nine long files cut | only with Pro | section 4's four proofs and a trial run | putting the part counts back; the cut files can stay |
| 3 | Switch re-use on, with the nightly check of `main` | yes | see below | one repository setting, no merge needed |
| 4 | Quick check on a draft, full check when ready | yes; needed for the private day | on a trial pull request: a draft cannot merge; marking ready starts a full check; a test broken on purpose is green on the draft and red when ready | one line of the workflow |
| 5 | One night measuring his PC. At the handover, the private-day build | yes | the night's figures against the estimates | nothing to undo |

**Proving step 3 before it is relied on.** For a week in say-only mode:
- Every run that said "already passed" must itself have ended green, or red only on a test already named as unsteady. Its list of tests and results must equal the recorded run's.
- On a trial pull request, a one-character change is planted in turn in an app file, a test file, a style sheet, the packages list, the workflow file, the register of rules held by tests, a hook, a file the build copies, and a file's name. Each must say "not seen before". A change to the handoff file or a picture must say "already passed".
- About a fifth of runs should say "already passed". Far more or far fewer means the list of notes is wrong.

**Time for one job, first push to live (estimates from the measured and modelled figures).**

| | In checks before the merge | "Done" after the merge |
|---|---|---|
| Today | 68 to 100 min (4 checks of 17 to 25) | 17 to 57 min |
| Step 3 alone | 57 to 84 | about 3 |
| Pro alone | 58 to 68 | 14 to 17 |
| Pro, the split and step 3 | 27 to 40 | about 3 |
| All, with step 4 | 16 to 24, plus quick checks of about 5 | about 3 |

**Across a busy day.** Today the green checks' own running time adds up to 10 to 22 hours across all chats (measured: 600 to 1,340 minutes a day). With steps 0 to 3 it is about 55 checks of about 10 minutes, about 9 hours (estimate). With step 4 it is about half that again.

---

## 7. The riskiest step, and how it could fail with every check green

**Step 3, the re-use.** It rests on one list: which files count as "notes" and are left out when the record is made. If that list leaves out a file that the tests or the build do read, a change to that file re-uses an old pass. Every check is green and nothing tested the change. No test fails, because none runs.

This risk exists today for pull requests of notes alone (FIND 4 is a live case). Step 3 extends it to pull requests that hold app changes.

**The guards.**
- **The test machines download only the files the record covers.** A test that reads a left-out file then fails loudly, file not found, at once. One trial run with the notes left out of the download shows exactly which notes the tests read today. I could not measure this without starting a run. Those files join the record. If the handoff or backlog files turn out to be among them, the saving on notes pushes shrinks, and he should hear that before the build.
- **Hooks that have tests, and anything in the app's own folders, never count as notes.**
- **A pass is good for one day only.**
- **The nightly check never re-uses.**
- **Any answer from GitHub that cannot be read means "test everything".**
- **A record is written only by a run in which every part ran and passed, never by a run that itself re-used.**

**Second risk:** a test lost in the split (step 2), guarded as in section 4.
**Third:** in step 4, a quick check mistaken for the full one. Guarded by GitHub's own refusal to merge a draft, and by the name of the required check appearing only on a full run. Those are the two locks of the 11 Dec plan, which were read by two readers then.

---

## 8. Where I agree and differ with the earlier plans

- **28 Dec, faster checks.** I use its six proofs unchanged. I differ in one thing: it kept the repeat running behind the link, and I let `main`'s own check accept the same proof. It found cutting the long files worth 0.2 minutes, and I agree on 20 machines. On 40 the limit moves from the queue (10.4 minutes down to 5.2) to the longest file (11.7), so the cut is now the gain: 13.3 down to 8.1 alone. That is why it is proposed again.
- **11 Dec, targeted runs.** I agree that choosing tests by area is not worth building. Its Part 2 (no repeat, a nightly backstop) is my step 3. Its draft and ready locks are my step 4, used to hold back the full check and not to choose areas. What is new since: 12 full checks per merged change, measured, and the "chosen tests" tool.
- **11 Dec, test diet (corrected).** I agree with its private-day contract and its warning that the PC cannot reach GitHub's time. Removing repeats (0.7 seconds), heaviest-first (measured 0) and speeding the app's own code (Chrome got slower) are not proposed again.

## 9. What is his to decide

1. Buy Pro: his own click.
2. Drop the repeat where the files are proven the same, and let a push of notes re-use a pass. This changes D4638's wording and the reading of D1089.
3. Cut the nine long test files. This changes D4631.
4. Later: the quick check on a draft. This changes D1086 and D1089.
5. A night of his PC for the measurement.

## 10. What I could not check, and what I skipped

- **Which notes the tests really read.** It needs one trial run. It decides how much of the notes saving survives.
- **How many of the 72 red pull request checks were real faults.** I named the failing tests in 26 red browser runs and a sample of 26 unit runs, and stopped the longer read for time.
- **The brief's split of runs by cause and its 191 of 193.** Taken as given. The two merges whose files differed were not looked at.
- **The model's parts after a cut are arithmetic, not a run.** The trial run in step 2 replaces them.
- **His PC's time is an estimate from a 12 Dec measurement.**
- **Whether Pro keeps required checks on a private project.** From memory, not read today.
- **What his IT side's own set-up will give at the handover.** Unknown; the plan assumes his personal account.
- **Two browser tests, "Undo landing from January to 2027-12-30" and "-31", were red on one branch.** Whether they depend on today's date was not looked into.
- **GitHub's billing page** shows no charge for a self-hosted machine today. A charge was talked about in 2026 and I could not confirm where it stands.
- **Read in part only:** `gates-and-deploy.md` (headings and two sections), `shipping-steps.md` (three sections), the corrected diet plan (§4, §7), `docs-guard.yml` (its first 80 lines).
- **Not read:** `pages-publish.mjs`, `live-check.mjs`, the check scripts' own tests, the other workflows (secrets scan, break tests, walk trial). D4632 and D3900 have no full row in this copy and I did not search the archive.

---

FIND 1 | NOT THE APP | `raptor-port/e2e/monthline-leavewar.spec.ts`, "the line adds nothing to a day box and never shows on a pinned column" (phone): red with its retry in 9 full checks on 7 branches, 2 of them on `main`, 23 to 28 Dec, with nothing of it changed
FIND 2 | NOT THE APP | `raptor-port/e2e/leavewar.spec.ts`, "on a phone the grid shown again after Approvals draws the month in view by itself": red in 7 full checks on 7 branches, once on `main` (already filed, [LW-APPROVALS-PHONE-FLAKE])
FIND 3 | NOT THE APP | `raptor-port/e2e/leavewar.spec.ts`, "the box whose number changed flashes, once": red in 4 full checks on 3 branches; its mend is on `claude/msq-older-599`, not live
FIND 4 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs`, `NOTES_ONLY`: `.claude/**` counts as notes, yet `.github/workflows/deploy.yml`'s job `build` is the only place GitHub runs `.claude/hooks/push-guard.test.mjs` and `copy-place-guard.test.mjs`, so a pull request changing only those hooks skips their tests there
FIND 5 | NOT THE APP | `raptor-port/src/ui/undo-grey-tap.test.tsx`, `src/ui/titleturn-press.test.tsx`, `src/leavewar/ui/daylist-double-tap.test.tsx`: each red on two unrelated branches in a sample of 26 red runs; likely timing, not confirmed unsteady (the last already filed in [CHECKS-TIDY])
HIS TO DECIDE: when the nightly check of `main` finds a real fault that no single merge can be blamed for, whether anything is put back or merges only stop until it is mended (D4680 speaks of one merge's repeat)

END OF PLAN
