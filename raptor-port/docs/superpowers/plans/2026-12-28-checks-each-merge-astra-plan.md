# The checks at every merge: his words and the measured facts (chat 631, 28 Dec 26)

**My recommendation is to take GitHub Pro for US$4 a month while development is busy, divide the complete check into 36 parts, and reduce how often we need a complete check.**

Keep every area covered before a finished job goes live. Make the checks during development much smaller. Stop repeating the heavy tests after a merge when we can prove the same work has already passed.

These are three separate savings. I would pursue all three.

| How long a complete check takes | Today | My proposed Pro arrangement |
|---|---:|---:|
| One chat checking | 17–18 min | **10–12 min** |
| Two starting together, until both finish | 26–29 min | **15–18 min** |
| Three starting together, until all finish | 36–40 min | **20–24 min** |
| A busy period with other work already waiting | 57 min measured once | Depends on what is ahead in the queue |

The first figure and the 57-minute example are measured. The comparisons are estimates from GitHub's actual timings. Nothing has been changed or run as a trial.

## 1. Do we need two full checks? Did anything change?

Usually no.

I checked all 193 runs after a merge since 1 November against the project's history.

- **191 merged exactly the files the branch already held.**
- The other two added only records, plans or drawings.
- Thirteen failed on their first attempt, all on identical files. Eight subsequently passed, three had their reruns cancelled and two were never tried again.

The second check does buy something. An intermittent fault, a date-dependent fault or a problem on another machine gets a second opportunity to show itself. There is insufficient evidence to say all thirteen failures were harmless.

Since the change on 28 December, the main link can already update before the second check finishes. Removing that repeat would mainly free machines for the next job and let the chat finish sooner.

## 2. Can we cut the number of checks?

Yes. **A job should be able to make several changes while being built without paying for several complete checks.** It should also be able to add its closing notes without testing the entire app again.

I would keep one complete check of the finished work before his look and merge. I would also require another complete check whenever someone else's app changes are brought in and have never been tested together with this job.

Skipping whole areas at that final check saves less than it appears. It introduces a particularly bad risk. Every check can pass because the test that would have caught the fault was never chosen.

## 3. What are the checks for?

| Check | What it protects |
|---|---|
| Building the app | The app can actually be made and opened. |
| Original scheduler rules | Changes still agree with the original scheduler's 728 checks. |
| Individual behaviour | Calculations, warnings, permissions, saving, Undo, publishing, earned leave and thousands of other decisions still work. |
| Real browsers | Buttons can be pressed, screens fit and behave correctly, including on phone-sized screens. |
| Tracker and additional browser checks | The Tracker works through Raptor, important journeys still work and the app has not grown beyond agreed limits. |
| Code and records | A change introduces no new flagged coding problem, and decisions, plans and records have not been lost. |
| Checking the tests themselves | The tests protecting his rulings actually ran and passed. A whole group cannot quietly disappear. |

These are particularly valuable with several AI chats developing independently. One chat can break something another finished weeks ago.

The independent readers and walks of the running app must stay. Automated checks repeat what we already know to ask. A person using the app can discover something nobody thought to test.

## 4. Where the time is really going

I checked GitHub's records for the period in his brief.

| Measurement | Result |
|---|---:|
| Recent complete check with little competition | 16 min 46 sec |
| Total machine time for it | 197.4 min |
| Individual behaviour tests | 121.5 machine-min |
| Browser tests | 62.8 machine-min |
| Tracker and additional checks | 8.6 machine-min |
| Build and smaller checks | 4.3 machine-min |
| Busy complete check | 57 min 15 sec |
| Longest wait for a machine in that check | 42 min 16 sec |
| Longest actual piece of testing in it | 13 min 26 sec |

**The 57-minute check did almost exactly the same amount of work as the 17-minute check. Most of the difference was waiting.**

A machine-minute means one machine working for one minute. Twenty machines working together for ten minutes use 200 machine-minutes.

### A busy day

I used the 24 hours ending at 14:58 Singapore time on 28 December for the comparisons below.

- 68 pull-request runs, six repeats after merges and five runs started by hand.
- Six jobs that merged accounted for 33 of those pull-request runs. Of those, 24 succeeded, six failed and three were cancelled.
- Among the 40 successful pull-request runs lasting more than six minutes, the middle time was **38.5 minutes**.
- The six repeats used **1,249 machine-minutes on their first attempts alone**.

The wider sample in his brief shows where the effort goes.

| Where the check started | Runs | Share of machine time |
|---|---:|---:|
| During development and before merge | 92 full runs | 84% |
| After merge | 10 | 10% |
| Started by hand | 5 | 6% |
| Notes-only runs | 13 | Almost nothing |

I confirmed 24 failures in the 105 pull-request runs.

**Removing every repeat after merging would address only about a tenth of the work in that sample.** The larger saving is before the merge.

## 5. GitHub Pro and the best split across 40 machines

### Is it really unlimited?

Yes, for the standard machines while Raptor remains public.

GitHub's [published machine limits](https://docs.github.com/en/actions/reference/limits) confirm 20 simultaneous jobs on Free and 40 on Pro. Its [machine specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) confirm that the standard machines are free and unlimited for public projects.

The US$4 monthly price is the price he saw. The 40 machines are shared by his chats. They do not provide 40 to each chat.

Pro does not make an individual machine faster. It lets more pieces of work run at once.

### What is stopping us from going faster?

There are three limits.

**First, the total amount of work.** At 197 machine-minutes, even perfect division would take nearly ten minutes on 20 machines and nearly five minutes on 40. Real work cannot be divided perfectly.

**Second, the longest individual files.** I read the actual timing records used to divide the work.

| Five longest recorded individual behaviour test files | Recorded test time |
|---|---:|
| Moving from the change history to the affected place | 11 min 40 sec |
| Unfinished work when changing what is open | 10 min 32 sec |
| Discarding work and changing between views | 9 min 52 sec |
| Opening the changes window from different places | 9 min 24 sec |
| Opening member windows and pressing Escape | 7 min 25 sec |

These are recorded times from the earlier measurement used by today's division. They need refreshing before deciding exactly where to cut.

The longest browser file contains 11 min 21 sec of individual test work, but its cases can already run three at a time. Its whole recorded time is therefore not the same hard limit.

**Third, starting each machine costs time.** From 56 individual-test parts and 36 browser parts across four actual GitHub runs, I measured approximately:

| Work each machine must do | Typical time |
|---|---:|
| Start an individual-test part | 18 sec |
| Start a browser-test part | 45 sec |
| Total additional time around the actual tests, including finishing and returning the result | 22 sec and 50 sec respectively |
| Tracker and its additional checks, currently together | 8½ min |

The final check that gathers the test reports also has to wait for the last machine.

Consequently, buying Pro without changing the division will help several chats substantially, but one chat working alone will still wait for the longest files.

### The proposed division

I would try this first.

| Work | Today | Proposed Pro |
|---|---:|---:|
| Individual tests across the app, excluding the Leave War group | 10 | **17** |
| Leave War individual tests | 4 | **4** |
| Main browser tests | 5 | **6** |
| Leave War phone | 2 | **2** |
| Leave War desktop | 2 | **3** |
| Tracker and additional checks | 1 | **1** |
| Build, deciding what changed and gathering the results | 3 | **3** |
| **Total after a merge** | **27** | **36** |

A pull request has two more parts. The document check and preview run alongside it. Several parts must finish before others can start, so the proposed arrangement does not normally occupy all 40 simultaneously.

Start the longer browser groups and the Tracker sooner alongside the long individual tests. Keep the smaller build work behind them. A failure in an earlier check must not prevent the other required results from being collected.

**Divide the five longest individual test files into roughly equal independent groups**, subject to two fresh timing measurements. Keep every individual test intact. Divide at existing boundaries between groups of cases, with the preparation and clean-up each needs.

The longest remaining whole file would be about 6 min 13 sec on the saved measurements. The heavier half of the longest divided file would be about six minutes if the division is even.

This is why another five to seven machines become useful.

### Comparison of the alternatives

I modelled 500 different allocations for each arrangement, drawing machine speeds from four actual runs. The model includes preparation, testing, the ordering of the work, the additional pull-request checks, document work and preview competition.

For two or three simultaneous checks, the table gives the time until the **last** one finishes.

| Arrangement | One complete check | Two together | Three together |
|---|---:|---:|---:|
| Free, today's 27 parts | 16–18 min | 26–29 min | 36–40 min |
| Pro, today's 27 parts | 14–17 min | 16–19 min | 21–24 min |
| Pro, more machines but leaving the longest files whole | 13–17 min | 16–19 min | 22–24 min |
| Pro, 33 parts and four long files divided | 11–13 min | 16–19 min | 21–24 min |
| **Pro, 36 parts and five long files divided** | **10–12 min** | **15–18 min** | **20–24 min** |
| Pro, 40 parts, six long files divided and Tracker divided again | 9–11 min | 15–18 min | 20–23 min |
| Pro, around 46 parts | 10–12 min | 15–18 min | 20–23 min |

These are estimates, not results from a Pro account. GitHub controls the actual allocation and other customers can affect it. The model's estimate for today's single check was 16½ minutes against the measured 16 min 46 sec.

### Why stop at 36?

A larger division offers very little extra.

At 36 parts the Tracker, the browser groups and the slowest remaining individual tests finish at roughly similar times. To get much below ten minutes we would need to divide the Tracker again, divide more files, or reduce the testing work itself.

The model's middle estimate for 36 parts was 10.2 minutes alone. For 40 parts it was 9.7 minutes. **Half a minute is insufficient reward for another division of the Tracker and more tests to reorganise.**

A check taking nearly all 40 machines also delays smaller checks from other chats. In my model, a small additional check arriving 2½ minutes after two complete checks started could wait about five to six minutes for a machine. With three complete checks, about eleven minutes.

There is another important finding. Once two or three chats start together, most of Pro's gain already comes from the extra capacity. Dividing the work further mainly benefits a chat checking alone.

### What it saves across a busy day

For six complete runs, assuming they are directly holding up the jobs:

| How those six arrive | Free today | Pro today’s division | Pro proposed division |
|---|---:|---:|---:|
| Six separate runs | About 100–108 min | About 92 min | **About 61–72 min** |
| Three pairs | About 81 min | About 51 min | **About 48 min** |
| Two groups of three | About 75 min | About 44 min | **About 43 min** |

That is approximately **30–45 minutes saved across six runs**, depending on how the chats overlap. More importantly, a backlog of checks clears much faster.

The day I measured had considerably more than six complete runs. I would not multiply all those minutes and claim them as personal time saved, because many ran while the chats were doing other work.

**Effort.** Buying Pro requires no development. Changing the division, cutting the long files and proving coverage is roughly two to four days of agent work.

**Rulings.** Reopen both halves of D4631. Update D4638's ordering where the measurements support it. Keep D1089's full coverage, D3950 and D4503.

### How we prove no test disappears

Before dividing any file, take a complete inventory from a successful run. It must identify each test by its full title, the group it belongs to, device, outcome and how many times it occurs.

Then:

1. Compare the old and new arrangements on the same app version. Every original case must still be present exactly once in each intended setting. Account explicitly for cases whose location changed.
2. Compare the actual reports from every machine with an independently obtained list of all tests. Counting machines alone is insufficient.
3. Fail the check on a missing group, missing report, repeated test, newly skipped case or a test running on only one of its intended devices.
4. Check every ruling still has its test and that the test actually passed.
5. Deliberately omit a group, duplicate a group, remove a file from the list and leave a single test selected. The protection must fail each time.
6. For each divided file, deliberately break the behaviour it protects and prove the intended tests still catch it. Pay particular attention to cases that previously relied on earlier cases preparing the app.
7. Compare at least three ordinary successful runs, then two and three competing runs. Keep the faster division only if coverage is identical and cancellations, retries and ordinary working-day performance are satisfactory.

Avoid the route of changing the expected number of machines and merely accepting the new number. The existing checks of the division and the actual reports must both be updated and independently challenged.

## 6. Reducing the checks themselves, whatever he buys

### A. Check less during development, everything before his look

**Recommended. The largest saving on repeated development work.**

The project already has a facility to send just the relevant individual tests to GitHub.

Use it while the chat is still developing. Save work on the branch without immediately opening the pull request for the complete check. Open that pull request when the job is substantially finished, early enough to overlap the final walk and independent reading.

Include the closing notes wherever possible. Once the pull request is open, keep today's protection for changed app work. A correction after his look also gets a complete check.

I found 17 successful sends of chosen tests in the measurement period. Their middle time was 7.3 minutes, including whatever waiting they encountered.

| One job that currently needs three complete runs | Today's arrangement | Two smaller runs and one complete run |
|---|---:|---:|
| Free machines available | 52½ min | About 32 min |
| Busy public day | 115½ min | About 53 min |
| Proposed Pro arrangement, checks running alone | About 31 min | About 25 min, conservatively using the old smaller-run timing |

Better still, avoid sending a smaller run simply because a chat saved its work. Run the necessary tests when there is something to learn. Two avoided complete runs on Pro would save about 20–24 minutes if no replacement run is needed.

**Busy day.** Replacing six to twelve unnecessary intermediate complete runs with measured smaller ones offers about 60–125 minutes of combined chat waiting saved on today's free machines, or 18–42 minutes using the proposed Pro timing. The larger benefit on a busy account is freeing machines for other jobs. The number of replacements is a trial target.

**What could get through.** A schedule change could break earned leave without the builder noticing. The complete check would discover it later, possibly adding another run before his look. A smaller pass must never permit merging.

**Effort.** Half a day to change the working instructions and measure a trial. One to two days if the trial shows a guard is needed.

**Rulings.** Narrow D1086's instruction on when the pull request opens. Clarify D1089 and D4638 so every area remains compulsory on the complete check. Keep the approval, reader and walk requirements.

This differs from the earlier proposal to work out automatically which whole areas could be omitted. The smaller run helps the builder and carries no authority to release anything.

### B. Avoid a complete check for closing notes

A pull request containing only notes already avoids the heavy tests.

The waste occurs when a pull request containing app changes has already passed and the chat subsequently adds its closing records. GitHub considers the whole pull request again.

I found five examples on the busy day where the preceding run had passed, the main branch had not moved between the pushes, and only written records changed.

| What the chat added | Complete check triggered |
|---|---:|
| An evidence sheet alone | 70.6 min |
| Evidence, handoff and backlog | 39.6 min |
| Handoff and a design record | 15.0 min |
| Evidence and closing records for the large combined build | 21.1 min |
| Handoff and the readers' tally | 87.6 min |

Together these used **234 minutes of elapsed checking time and about 1,000 machine-minutes in the heavy tests alone**.

Start with evidence sheets that the heavy tests do not even download. Extend to handoff and backlog records only after proving which checks read them.

Keep the document check, code check, build and applicable smaller checks running afresh.

Do not exempt every written document. Tests read the permissions table, rules descriptions and vocabulary. Some walk scripts are also used by checks now.

- **One job:** estimated 10–13 minutes saved on Free with available machines, or around five to seven minutes under the proposed Pro arrangement, per qualifying push. On the measured 70.6-minute example, keeping the existing build and smaller checks would have saved about 25 minutes even with their actual queues.
- **Busy day:** the five examples suggest roughly 1,000 machine-minutes available if all qualify. The two simplest examples account for about 427 machine-minutes.
- **Risk:** a document later starts controlling a test or the app, but the exemption is never updated. Discovery could wait until the next genuinely complete check, potentially overnight.
- **Effort:** two to four days, including challenging the decision against past changes.
- **Rulings:** narrow D1086, D1089 and D4638 to recognise a proven earlier pass. Preserve D4270 and D4230.

D3903 already approves a separate improvement for walk pictures and scripts. Build that narrow exemption with its own evidence, accounting for the scripts now used by tests.

Saving a test run gives no new permission to merge without his word.

### C. Reuse a pass when bringing the main branch in

**Include this with B.**

Sometimes another chat merges while a job waits. The later chat must bring the first chat's work in. This can start another complete check.

| What happened | What should run |
|---|---|
| The combined files are exactly what GitHub already tested | Reuse the complete pass and run the checks specific to the new change record. |
| Only proven harmless records differ | Use B. |
| Another chat's app changes arrived or settling a clash changed the app | Run everything. |

A pass for each of two separate changes does not establish that they work together.

**Saving.** About 10–13 minutes on Free or five to seven minutes on Pro for a qualifying catch-up. The wider sample listed six catch-ups without other app work. Even if all qualified, the opportunity would be around four a day. I would budget for zero guaranteed savings because several catch-ups I inspected brought in genuine changes to the app or checks.

**Risk.** Comparing only the chat's own changes can overlook someone else's new code. A combined fault could reach the owner with every check showing passed.

**Effort.** Around one additional day beyond B.

**Rulings.** Preserve D1746's level check, D151 and D1742. Change only the required testing after bringing the main branch in.

### D. Replace the second complete check with a short confirmation

**Recommended once the protections in section 7 are built.**

Keep a check after every app merge. Its first job is to prove that the exact merged files passed a complete check less than a day ago.

When proved, confirm the build, smaller checks, document check and actual published version. Skip the heavy repeat. Any uncertainty restores the complete check.

I verified the actual records of the files tested against the merged files in two recent jobs, including the 57-minute example. Both matched.

| | Estimated saving |
|---|---:|
| Time until the owner sees a merge already eligible for early publication | Normally zero |
| Time until the chat finishes on Free | About 10–13 min |
| Time until the chat finishes on proposed Pro | About 5–7 min |
| Machine time freed per eligible merge | About 190–210 min |
| Six eligible merges | Roughly 1,200 machine-min |

The six-merge figure is an upper estimate. Initially require a complete repeat whenever the checks, publishing arrangements or test tools themselves change.

Five of the six merges on this unusually checks-heavy day touched those arrangements. Only one was a straightforward candidate under that restriction.

Looking back over all 193 merges, 124 passed both my initial file-equality comparison and this conservative exclusion. That indicates potential. It does not establish that all 124 would have met every final condition.

**What we lose.** Another opportunity to discover a timing problem or intermittent failure. Some of the thirteen historical failures could have been genuine.

Run one complete check of the newest live app during a quiet period on each day it has changed through a shortened repeat. This costs about 200 machine-minutes. A fault might remain undiscovered for up to a day plus checking time. An intermittent fault might take longer.

If only one job merged that day, the net saving could be zero, although the work moves out of the busy period.

**Effort.** Three to five days, including publication and reporting changes. High risk.

**Rulings.** Replace D4638's routine repeat explicitly. Keep its one-day freshness requirement and early publication. Extend D4680 and D4681 to the new arrangements. Keep D1086's complete pre-merge check.

### E. Choose final tests by the area changed

**I would decline this.**

The earlier plan found that shared code reaches nearly all of the individual tests. Its independent readers found eligibility even narrower than originally expected. One found only one qualifying Tracker change among 76 complete-check merges. The other found none of the six proposed examples eligible.

A Leave War change can affect the schedule. A shared saving change can affect all three parts of the app. A browser test can exercise code without an automatic selector recognising the connection.

- **One job:** zero saving for most jobs. The earlier plan estimated one or two minutes for qualifying intermediate changes under its smaller test set.
- **Busy day:** probably zero to a few minutes under that conservative design. More aggressive selection accepts wider gaps.
- **Risk:** a connection is missed. All selected tests pass and the relevant test never runs. If used for the final check, discovery waits until the daily complete check or a person encounters the fault.
- **Effort:** several days to build, ongoing maintenance as the app expands.
- **Rulings:** changes D1089, D1086, D4638 and the protection for rulings held by tests.

The December decision to drop this proposal was sound. Option A gives much of the useful freedom without trusting an automatic guess at the merge.

### F. Fewer tests, lighter tests and more reliable tests

**Lighten expensive tests and fix unreliable ones. I would not launch another large search for duplicates.**

The earlier work removed nine proven duplicates. Their combined saving was about **0.7 seconds**.

The much better result came from speeding up the testing tools. The latest work reported 19% less scheduler testing time and 10–26% less Leave War testing time.

Continue that approach. Measure the slowest remaining tests of the recently completed multi-squadron work, particularly repeated preparation of the same large schedule.

Record which individual tests fail and subsequently pass on identical files. Fix those costing the most waiting. Three separate failed repeats I inspected involved the same Leave War phone group. This merits investigation, although it does not prove the same test failed each time.

- **One job:** seconds from further isolated duplicate removal. A further 10% reduction in individual test work would free about twelve machine-minutes per complete run. Its effect on the finish time could be zero to roughly 1½ minutes.
- **Busy day:** at 40 complete runs, that improvement would free about 480 machine-minutes. Preventing two unnecessary full reruns would free about another 400. These are illustrations.
- **Risk:** a supposedly repeated test checks a different starting position, or a faster test stops waiting for the behaviour it should observe. The lost protection might never be noticed.
- **Effort:** one or two days per measured group of improvements, continued only if worthwhile.
- **Rulings:** keep D87, D3905, D3950 and D4503 unchanged.

A test goes only after every assertion is matched, both tests catch deliberate faults at the intended point, every ruling transfers and the list has gone to him first.

No weakening tests, increasing ordinary time limits or adding automatic extra attempts to obtain a pass.

### G. Change the order in which chats finish

**Recommended immediately, with or without Pro.**

Let chats continue building independently. When several approach completion, agree which approved change goes first. The next chat brings in that change once, then runs its final check.

Use the existing permission to combine two to four related jobs. Keep urgent fixes separate. Never hold everything for one end-of-day merge.

Pro makes it practical to allow two complete checks together. Where a third is about to start and would shortly have to bring in another chat's work anyway, let that chat finish its local work first.

Do not hold the merge lock while waiting for tests.

- **One job:** avoiding one unnecessary catch-up saves 17–18 minutes on Free, 10–12 minutes with the proposed Pro division, potentially more while busy.
- **Busy day:** preventing two unnecessary catch-ups frees about 400 machine-minutes, saving approximately 20–24 minutes of combined waiting on Pro or 35–77 minutes on Free.
- **Risk:** a job waits unnecessarily for another, or a combined failure takes longer to locate. Release a place when a job slips. Keep each job's evidence and test shared changes together.
- **Effort:** a few hours for the instructions and trial.
- **Rulings:** already permitted by D822, D1087 and D1746. Keep the owner's merge order and approval.

GitHub's [own merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue) remains unavailable on his personal project.

### H. Publish fewer unfinished previews

Include this with A.

Today a push of an open app change can rebuild its preview. Those publications compete with the main link's publication. A wait of 34 minutes has already been recorded.

Keep a separate preview for every finished job. Build it when the full check starts, refresh it if the app changes, and avoid rebuilding identical previews for closing records.

**Saving.** Usually zero on the checking time itself. Potentially several minutes on a busy day. The recorded 34 minutes is an incident, not a promised saving.

**Risk.** He receives a preview of an earlier version. Compare what is actually served with the intended version before sending it.

**Effort.** One to two days if additional publishing changes prove necessary.

**Rulings.** Preserve D3356's separate previews and saved data. Change only how often they are rebuilt.

## 7. How to make reuse trustworthy

**The riskiest step in this plan is letting an earlier successful check stand for a later push.** A mistake can produce a completely green report for an app nobody tested.

The existing early publication work is a good starting point. It records exactly which collection of files GitHub tested.

For any reused pass, require all of the following.

1. **A genuine complete run.** It belongs to this project and the intended pull request. Every expected part ran and passed, including the check that each protected ruling's test ran. A smaller run, a notes-only run or another reused pass can never be the original proof.
2. **An exact comparison.** Compare the combined files GitHub actually tested with the proposed result. Include additions, deletions and renames. Never rely on the last push's description.
3. **Only proven exclusions.** Begin with a tiny list of harmless records. Keep testing instructions, dependencies, permissions tables, rules read by tests, test lists, checks and publishing arrangements outside it.
4. **Fresh evidence.** Less than 24 hours from the oldest part of the original complete run. Reuse or partial reruns cannot renew its age. Missing, incomplete, expired or contradictory evidence means a complete run.
5. **A fresh decision on the current version.** The required final decision must actually run and say why it passed. The document check passes independently. GitHub [counts a skipped job as successful](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions), so merely switching off the heavy parts would be unsafe.
6. **A second comparison at publication.** Confirm that the version has not moved, the proof is still valid, no failure has superseded it and an older publication cannot overwrite a newer one.

Keep the original complete run's identity in the record of the new pass. The early publication decision must be able to follow that proof back to the original full run.

### A separate trap worth fixing

The main check and publication currently rely on GitHub's changed-file list to determine whether to start.

GitHub's [current published limit is 3,000 files](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#git-diff-comparisons), rather than the 300 in the older concern. A sufficiently large change can nevertheless hide the relevant file beyond that limit.

Start a small decision on every merge, inspecting the complete comparison inside the project. An unreadable or incomplete answer must never mean notes only.

The publisher and live-status report should use the same decision. A notes-only merge must not cancel an app check still in progress.

### What happens when the live version fails

Build the already agreed protections before shortening any repeat.

**D4681 — refusing further merges.** A failed, timed-out or cancelled check with no replacement stops further merges, including notes. Repeating a failed check does not lift the stop until it passes. A newer ordinary merge's first check still running remains allowed. Only the identified repair or restoration may pass the stop.

A repair that changes only notes or working instructions must still get a fresh complete result. Count a check started by hand on the main branch. A missing answer from GitHub refuses the merge.

**D4680 — restoring the previous version.** Notify the owner immediately. Repeat the failed part once. If the fault is real, start checking the previous version.

At any hour, if he has not answered by the agreed point, restore it only when its own checks pass, no later app merge has intervened and it can read everything saved since. Otherwise wait for him. Preserve the records.

**D4638 — the early link.** Keep it. A shortened confirmation replaces the heavy repeat only when proven.

A failed daily check gets the same warning and refusal protections. Where several changes have accumulated, investigate which caused it. Never automatically undo several jobs on the strength of one failure.

That last extension needs his agreement. His existing restoration permission must not silently become permission to reverse several changes.

Keep the four merge steps throughout. Take the merge lock, check the main result and that the branch is level, merge the approved version, release the lock immediately.

## 8. The private day

**The 57 minutes is a busy public-project measurement. It is not a forecast for his private project.**

His own PC was measured on 12 December.

| Arrangement | Measured time |
|---|---:|
| A chat's complete check, one part after another | 31½ min |
| The sequence used by the automatic PC check | 34.8 min |
| Tracker and smaller checks beside the browser tests | 25.3 min |
| Combined trial with twelve browser workers | 23.6 min |

The last trial was on a quiet PC. A subsequent working-day trial at twelve browser workers had a failure. Ten remains the approved choice. The December measurements also encountered a known document-check failure.

The tests have grown substantially. I counted 1,137 individual test files and 57 browser files in the December measurement's version, against 1,629 and 74 respectively in the recent merged version. Some testing tools have since become faster.

**My planning estimate for today's tests is 30–40 minutes on his PC with the parts arranged sensibly, or roughly 40–50 minutes with the older one-after-another arrangement.** Allow more if the project grows further.

This starts with December's roughly fourteen-minute individual testing step, allows for the growth in test files and subsequent improvements, then adds the larger browser workload with the Tracker beside it, plus installation, building and the additional checks.

### What to do when he sets a handover date

1. **Measure again.** Use the then-current completed app. Measure the existing sequence and proposed arrangement on identical files, at least three times each, including an ordinary working day. Record total time, waiting, memory, retries, failures and tests completed.
2. **Use the whole PC for one complete job at a time.** Start with twelve individual test workers, then ten browser workers beside the Tracker and smaller checks. Keep the full individual and browser suites separate. Use the faster arrangement only if it remains stable and saves at least five minutes.
3. **Make the PC check genuinely equivalent.** The present private route misses the public check that protected tests actually ran, the completeness check for browser groups and several smaller checks in the public build. Give each a place and prove an omitted group causes failure. Preserve the Leave War's deliberately different time zone.
4. **Prevent interference.** The automatic check and chats must share the same booking system. Test both directions, cancellation, stopped processes, occupied browser addresses and old results left behind. Use fresh reports and a clean installation. Check the existing 60-minute ceiling against the measured working-day result.
5. **Switch only at handover.** Keep his automatic PC runner stopped while public. Once private, have IT confirm which accounts can submit work and isolate the machine running the checks. A private project alone does not make using a personal machine safe. [GitHub's guidance](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners)
6. **Watch the first real private job.** Prove it works under the automatic runner's actual Windows account. Keep a tested route back to GitHub's machines if his PC is unavailable.

The PC route should run the same tests without repeating the installation and preparation of 36 separate GitHub machines.

**Effort.** Allow three to five days of agent work at the handover, plus the owner's and IT's setup. D89, D3904 and D3905 already establish the direction. D4430 needs an explicit private-project route that prevents unapproved heavy checks competing with the automatic one.

At an estimated 35 minutes, one genuine complete check per repair is manageable. Three development pushes followed by another complete check after merging could otherwise occupy that one PC for over two hours.

### What private GitHub would cost

Pro's 40 simultaneous places do not come with unlimited free testing once the project is private.

GitHub confirms that standard private Linux machines have [two processors and 8 GB of memory, against four and 16 GB publicly](https://docs.github.com/en/actions/reference/runners/github-hosted-runners).

The [monthly compute allowance](https://docs.github.com/en/billing/concepts/product-billing/github-actions) is US$12 on Free and US$18 on Pro. Standard private Linux use costs US$0.006 a minute.

At today's roughly 200–220 public machine-minutes per check, allow an estimated 300–440 private machine-minutes.

| Private arrangement | Estimated cost or allowance |
|---|---:|
| One complete check on GitHub | US$1.80–2.64 |
| Free allowance | Roughly 4–6 complete checks a month |
| Pro allowance | Roughly 6–10 complete checks a month |
| His own PC | No GitHub machine charge for the work it performs |

Other GitHub checks consume part of the same allowance. Reprice and measure at handover, when development should have slowed to occasional repairs.

There is a reason to consider retaining Pro even when the heavy checks move to his PC. The personal free plan does not provide [protected private branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) or [GitHub Pages from a private project](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

Retaining Pro can preserve the compulsory checks. The IT side must separately approve where the private app and previews are served. A private project does not by itself guarantee a private website.

D4270 and D3356 must be carried across or explicitly replaced.

## 9. Recommended build order

I would keep this to four public jobs and one handover job.

| Order | What to do | How to prove it | How to undo it |
|---|---|---|---|
| **1 — either plan** | Smaller checks during development, sensible merge order and fewer unfinished previews | Trial on ten jobs. Record first push to live, complete runs, waiting and late failures. Every finished app still gets today's full check. | Return to opening the pull request immediately. |
| **2 — Pro only** | Measure the current division on 40 machines first, then divide the long files and try 36 parts | Compare every test, deliberately remove parts, and measure single and competing runs. Keep the division only if it produces a worthwhile improvement. | Restore today's division. The separated files can be kept if independently sound. |
| **3 — either plan** | Build D4680 and D4681, make the main check start reliably, then shorten proven identical repeats | First record which repeats would be shortened while still running them all. Compare at least twenty actual merges. Deliberately try expired evidence, missing tests, moved branches, failed repeats and failed restorations. | One switch restores every complete repeat. Keep the failure protections. |
| **4 — either plan** | Reuse complete passes for narrowly proven notes and unchanged catch-ups | Make decisions without skipping anything for at least twenty candidates. Plant changes to permissions, rules, tests and dependencies that must force complete testing. Prove a smaller pass cannot be reused or renew an old pass. | Turn reuse off. Every mixed pull request runs in full again. |
| **At handover** | Complete PC check and private release arrangements | Compare every test, deliberately remove a group, try cancellation and competing work, measure the actual automatic service, and prove that a failed release is refused. | Restore GitHub's route while IT resolves the problem. |

Throughout, repair the unsteady tests that measurably cost the most time. Lighten expensive tests where the saving benefits both GitHub and his PC.

Treat changes to what counts as a pass or permits publishing as high risk. The plan and finished changes need their independent readers. Deliberate failing examples must precede reliance on the protections. The working instructions, overnight arrangements, live reporting and automatic checks must agree.

Each job is useful by itself and goes live separately on his word.

### What I would expect him to notice

Consider a job that currently triggers three complete checks before merging, followed by the repeat afterwards. Assume machines are available and the three development runs are genuinely holding things up.

| Arrangement | Checking time before merge | Additional checking after merge |
|---|---:|---:|
| Today | 51–54 min | 17–18 min |
| Pro alone, today's division | 42–51 min | 14–17 min |
| Pro with the proposed division | 30–36 min | 10–12 min |
| Pro, proposed division, one complete check and two smaller checks | **About 25–27 min** | **About 4–6 min when proven** |
| Same, where intermediate complete checks were unnecessary altogether | **10–12 min** | **About 4–6 min when proven** |

These are checking times. Writing the app, independent reading, walking it, his own look and publication still take time. Today's early link can already show the change before the repeat finishes.

On a busy day the largest improvement should come from having fewer complete runs competing with one another.

Do not add all the estimates together. An early run avoided by the first improvement may be the very run the notes improvement would have shortened.

After two weeks compare faults found after release, changes reversed, jobs completed, time from first push to live and the owner's wait after approval against the previous two weeks. Keep each improvement only if the first two measures hold.

## 10. Where this differs from the earlier plans

**28 December's faster checks.** Keep the faster testing tools, measured balancing and proof of the actual files tested. The earlier estimate for dividing the longest files was under fifteen seconds of benefit on 20 machines. With 40 machines, those long files become a much larger obstacle. That is why I would now divide them.

**11 December's targeted runs.** Agree with dropping automatic selection by area. The smaller development check proposed here uses the existing chosen-tests facility and never qualifies a job for merging. The proof needed to reconsider the second complete run now exists, unlike on 11 December.

**11 December's corrected test-reduction plan.** Keep its proof for duplicates, its protections for the PC and its instruction to measure first. Use the later actual measurements. Do not repeat the discarded change that made the real browser slower or search through every test for seconds of potential savings.

## 11. What I could not check

I read his original and additional words, relevant rulings, current workflows, the decisions controlling a pass and early publication, shipping steps, relevant failure and deployment traps, earlier plans, their key findings and the PC measurements.

I checked GitHub's actual run histories, individual job and preparation times, required checks, the project's merge history and GitHub's published limits and prices. I modelled the different divisions in memory without starting any project check.

I did not read every historical deployment trap, every supporting script and test, every earlier review or every raw PC measurement. I did not independently total every individual pull-request machine-minute or reproduce the earlier dependency study.

**Not checked:** The Pro account has not been bought or exercised. The proposed division has not run. Its estimate assumes reasonably even divisions of the five longest files and a similar spread of machine speeds. The saved file timings cover 1,628 of the current 1,629 individual test files and need refreshing. Today's PC timings, actual private costs and IT's release arrangements remain unmeasured. The cause of every failed test and the exact number of eligible reuses remain unknown.

No file was changed, no check was started and nothing was pushed.

**Rulings:** None recorded. This is a proposal for chat 631. His further messages reopen both parts of D4631 without yet deciding them. D4680 and D4681 are already decided and await their build.

**My recommended choice is Pro during active development, the 36-part trial, smaller checks while building, and one complete check of the finished work. Build the protections before removing repeated heavy testing. Keep the improvements that work on his own PC for the private day.**

FIND 1 | NOT THE APP | The merge instructions currently allow a merge while a failed main check is being repeated. | D4681: ruled, not built

FIND 2 | NOT THE APP | The instructions for restoring the previous version still require his fresh permission in the circumstances he has already settled. | D4680: ruled, not built

FIND 3 | NOT THE APP | The private PC check lacks several protections present in the public check, including proof that the tests protecting his rulings actually ran.

FIND 4 | NOT THE APP | The live-status check and the main check can disagree about very large changes. The publishing service's own final failure is not read directly.

HIS TO DECIDE: Whether to take Pro, divide the longest tests, and allow smaller development checks and proven earlier complete passes to replace repeated heavy testing, accepting later discovery of some intermittent faults.

END OF PLAN