**Revise before approval.** The measurements identify useful work, but the plan overstates one diagnosis and leaves gaps in how the faster run would prove that nothing was skipped.

**Review limitation:** my initial handoff read accidentally included the excluded chat 346 block. This therefore does not qualify as fully blind under your instruction. I read no other reader’s report, accessed nothing under the excluded drive folder, changed no files and ran no tests. The conclusions below come from the source, saved logs and saved profiles.

**1. The measurements are mostly right; the timeout claim is too certain.**

The saved logs support approximately **42m46s**:

| Part | Evidence |
|---|---:|
| Unit tests | 20m17s reported by the test runner |
| Build and reference checks | About 20s |
| Browser tests, including their rebuild | About 12m52s; eight workers |
| Tracker check, including another rebuild | 5m57s |
| Rule check | About 1s |
| Document check | 3m18s |

The unit run lists 1,325 files and 21,888 cases, including intentional skips, expected failures and unfinished cases. The browser run lists 1,804 cases: **1,621 passed and 183 skipped**. Those distinctions should accompany future comparisons so fewer executed tests cannot masquerade as a speed improvement.

I independently reproduced the main-branch timing proportions: 92.7% in screen-test files, 49.5% in files mounting the whole app, 34.8% in Leave War screen tests, and approximately 34%/56.5%/73.5% in the largest 20/50/100 files. These are historical sums of individual test times, not measurements of the PC’s elapsed time.

The PC reports a Ryzen 7 5800X3D, sixteen logical processors and approximately 48 GB of memory. Free memory was about 27 GB during my check; the plan’s 14 GB is a momentary reading. Fifteen unit workers is consistent with the runner’s documented default, although the saved unit log does not explicitly record the worker count. [Vitest worker settings](https://vitest.dev/config/maxworkers)

**Finding — the prediction that a healthy private run “would time out” is not established.** The private job really has a 45-minute limit and six browser workers. However, the measured run already includes three builds, while its document check runs separately from the private job. The plan adds rebuild costs already present and overlooks that subtraction. Installation, checkout and fewer browser workers may still push it over, but this needs measurement.

**Fix:** compare the exact private job with the exact measured command, including installation, browser preparation, checkout and waiting for the lock. Describe timeout as a credible risk until that comparison exists.

The two private-path gaps are confirmed: it does not acquire the chats’ lock, and its successful result can satisfy the overall check without the register’s runner check. The separate code check remains required on pull requests.

**2. Running selected parts alongside each other is sensible, but the proposed runner needs a complete contract.**

Keeping unit and browser suites apart is a sound starting point. One production build, one owned preview server, and the Tracker check alongside bounded unit work are reasonable experiments.

These are the concrete gaps to fix:

- **The document check disappears from the numbered execution design.** It contributes 3m18s to the baseline and much of the claimed saving, but no numbered lane contains it. A builder following that list could omit it. **Fix:** give every existing check an explicit place, including the document check, and test the resulting execution record against an independently specified required list.

- **A gate can run successfully while running only part of its work.** The Tracker already accepts an inherited setting that runs only one half. Counting “Tracker ran once” would still pass. Likewise, the proposed two-report check needs protection against leftover reports and missing projects. **Fix:** explicitly clear partial-run settings, forbid focused-only tests, use a fresh report folder for each invocation, and verify both unit projects and all three browser projects. Keep the intentional-skip checks; the register covers named rulings, not the entire suite.

- **Retaining installed packages is not designed through checkout.** The present checkout cleans ignored files by default, including installed packages. Comparing only the dependency lockfile could therefore skip installation after checkout removed them. It also misses a changed Node version or a previously interrupted installation. **Fix:** initially retain clean installation, or specify a validated cache outside checkout with successful-install, platform and tool-version checks. Preserve browser installation for the service account too. [Checkout’s documented behaviour](https://github.com/actions/checkout/tree/v4)

- **The shared lock must reach every participant.** Giving only the service a new lock location leaves existing chats guarding the old location. Also, the current lock runner tracks one child command; a parallel implementation must keep ownership until every child and server has stopped. **Fix:** specify the transition for both accounts and existing sessions, test mutual exclusion both ways, and test cancellation while multiple children are alive. Allow for lock-wait time separately from execution time when setting the job’s limit.

- **The worker choice needs a unit-side ladder too.** Thirteen to fifteen unit workers plus Chromium and document checking can still saturate eight physical cores. A free-memory check alone does not detect processor starvation. **Fix:** measure several lower unit widths as well as browser widths, choosing the fastest stable combination with headroom—not the widest combination. Exercise failures and cancellation, not only three successful runs.

The Leave War time-zone protection is correctly identified: retain separate forked workers and its project-specific Pacific/Midway setting. Add a check that the Leave War receives that zone and the scheduler does not. Keeping the configuration’s words is weaker than proving the child processes received them.

**The 32–36-minute target is plausible, not demonstrated.** Perfectly hiding the Tracker and document checks would remove about nine minutes before contention. The final **24–28-minute** range is more optimistic: the plan’s own savings table gives approximately **24–30 minutes**, even before allowing for overlap between savings or slower concurrent work.

**3. The app-side diagnosis needs correction, and matching classes is insufficient proof.**

**Finding — the proposed highlight optimisation targets the wrong measured cost.** In the saved profile, roughly 27% is attributed directly to the highlight pass’s whole-document searches. All nearest-parent searches beneath that pass account for only about **1.1%**, including those used by the empty-time-box pass. Resolving nearby containers instead of repeatedly finding parents does not address the reported 27% bottleneck.

**Fix:** identify the expensive individual searches before selecting an implementation. The plan’s further profiling step is appropriate and should be a firm stop/go point. One file justifies investigation; it does not justify a suite-wide savings promise or a claim that the real browser will improve.

**Finding — equal classes after one pass can conceal a later visible difference.** The empty-time-box pass changes the remembered set of red boxes as well as their appearance. For example, a broken version could fail to clear remembered red after a time is entered, yet produce identical classes immediately. Emptying the box later would reveal the difference.

**Fix:** run old and proposed versions from independent, identical starting states; compare remembered state and visible results after sequences of actions. Include typing, clearing, refusal, deletion, Undo, reordering, plan changes and squadron changes.

The highlight comparison also needs the distinct places the source treats differently: both schedule pages, the open and closed Board, crew palettes, frozen versions and versions displaying their own warnings. Preserve the timing of the one-use callback that holds the page in place. Matching final classes cannot prove that the first frame, scrolling or caret position stayed unchanged.

The proposed walk is therefore necessary. Specify those transitions and first-frame checks rather than treating the frozen-copy test as the proof that “nothing you see changes.”

**4. The duplicate rule is a good foundation; the pilot is a candidate, not a completed proof.**

The three proofs—matching assertions, deliberate breaks and updated records—are sensible. Strengthen them in two ways:

- Each deliberate break must fail at the intended behavioural assertion. Both tests failing because setup crashes or an import breaks proves nothing.
- Match the scenario’s role, dates, starting state and route as well as its assertions. Three selected breaks are supporting evidence, not exhaustive proof of equivalence.

I read both pilot files and their shared setup. The plan correctly identifies four overlapping cases and the two explicit assertions absent from the newer tests. Neither file appears in the register.

There are important qualifications:

- The older file contains **15 cases**; the newer has **six**. Only the four named cases are candidates. The older file’s remaining coverage must stay.
- Both files now use the shared helper that triggers the app’s real midnight wake. The older file additionally performs an explicit squadron/Leave War entry afterwards. Its historical header no longer fully describes its route.
- The old entry helper also asserts that the expected Leave War is loaded. That assertion and the additional reload route belong in the comparison.

**Fix:** call these “four overlapping candidates,” supply the full assertion-and-route map, and complete the deliberate-break proof before recommending removal. The roughly one-second saving remains an estimate.

The same caution applies to lightening Leave War tests: identical titles and assertion counts do not preserve coverage if a shorter period removes the boundary being tested. Record which date boundaries, roles and transitions each reduced fixture must retain. Direct element lookups must also preserve checks that there is exactly one matching element.

**5. There are cheaper options and costs missing from the decision.**

The smallest first step is measurement, complete-run safeguards and shared locking. App changes and test removals can follow only where a measured saving earns their cost.

The plan should price retaining GitHub checks before presenting a week or more of optimisation work as the recommended investment. The workflow already has that route.

Current GitHub prices are **US$0.006 per minute for standard two-core Linux machines** and **US$0.012 for four-core Linux machines**. Billing adds the rounded minutes of every job, not just elapsed waiting time. As an illustration, 100 billable machine-minutes cost $0.60 or $1.20 respectively, before applicable included usage and other charges. Larger machines require an eligible organisation plan. [GitHub runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing)

Standard private machines have two cores, so merely paying for usage does **not** preserve today’s public-machine performance. Eight minutes requires a measured configuration, not a promise. [GitHub machine specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)

Also count both the pull-request check and the post-merge check, other GitHub checks, setup costs and the PC’s unavailable time. The baseline programme alone requests five full runs—three quiet, one busy and one batch—before the worker ladders and final repetitions. The existing public checks can continue while that decision is prepared, consistent with the current ruling. [GitHub billing](https://docs.github.com/en/actions/concepts/billing-and-usage)

**6. The five owner questions need a small rewrite.**

- **Q1:** recommend staged work after measurement. The 24–28-minute figure depends partly on Q2’s separate app-change approval, which Q1 currently conceals.
- **Q2:** the choice is fair, but replace the incorrect cost explanation and the promise that nothing changes. Say that unchanged behaviour is a requirement to prove.
- **Q3:** recommend selective removal, but call the pilot unproved. “Days for under a minute” is not established by three examples; the filename-based search is not an upper bound on all duplicates.
- **Q4:** overnight is sensible. State the whole measurement commitment, not just the three quiet runs, and fit it around the night’s other work.
- **Q5:** waiting until the multi-squadron work settles is reasonable. Clarify that changing shared app code can still affect those permission tests even when their files are untouched.

Worker counts, report formats and lock implementation are engineering decisions, not questions for him. His choices are how much effort to spend, when to occupy the PC, whether to permit app changes and whether paid checking is worth its cost.

Rulings: none this session. No files changed; no test or browser run performed.

**Verdict to the owner:** approve measurement first. Ask for a corrected plan with a complete check list, stronger unchanged-behaviour proof and a priced GitHub option. Do not yet approve test removal or rely on the 24–28-minute promise.