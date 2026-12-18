**I agree with postponing Part 1. Part 2 is worth a separate plan, but this document is not enough to approve its build.** The draft/ready approach is sound in principle. The savings assessment needs correction, and the quick-run design misses two existing safeguards.

I changed no files and read no other reader’s report. I checked imports and history without running the test suites, and checked GitHub’s documentation and the repository’s live merge requirements.

**1. Measurements**

The central finding is right: the three apps are heavily connected through imports. I traced those connections and independently counted reachable test files. Using the older timing list behind the plan:

| Changed part | Reach found |
|---|---|
| Shared scheduler store | 503 of 774 scheduler test files and 272 of 342 Leave War files; about 93% of combined recorded time |
| Scheduler validation | 628 scheduler files and 290 Leave War files; about 96% of combined recorded time |
| Leave War’s main page | 129 scheduler files, accounting for 66% of scheduler time—matching the plan’s example |

I also reproduced the scan’s 63 file-reading test files. These are import-based estimates, not actual Vitest selection results. The measurement script includes imports that a compiler might remove, so its figures should not be presented as exact runner output.

The percentages also use the old timing list that option A replaces. With the refreshed list, the same 129 scheduler files account for about 72%, rather than 66%. That strengthens the conclusion that little can be skipped, but the plan should identify its measurement snapshot.

Re-running the plan’s merge-counting script reproduced **200 merges, 57 carrying code, 47 classified as shared, five Leave War, four scheduler screens and one Tracker**. Its classification is broader than actual quick-run eligibility.

**Finding 1 — the claimed frequency and net savings are not supported by that sample.**

Applying the proposed exclusions to those six Leave War/Tracker merges leaves **none eligible as complete pull requests**:

- Four Leave War changes include styles or synchronisation code.
- The fifth changes Leave War engine code.
- The Tracker change includes saved pictures, which are outside today’s notes-only list and therefore force a full run under the proposed “unknown means full” rule.

Earlier pushes of those jobs might qualify, but the measurement counts completed merges, not intermediate pushes.

There is also an extra full run when the draft becomes ready. For the question’s example of two or three pushes, assuming every draft run finishes, the plan’s own estimates give:

| Pushes before marking ready | Existing full runs | Proposed quick runs plus ready run |
|---|---:|---:|
| Two | 14 minutes | 17 minutes |
| Three | 21 minutes | 22 minutes |

These are total checking times, not necessarily time the owner spends waiting. Work can overlap them.

**Fix:** measure intermediate pushes against the exact proposed rules, include the additional ready run, and separate elapsed waiting from machine time. Until then, remove “one job in 6–10” as a measured benefit.

I checked one cited GitHub run directly: it took ten minutes, with the slow scheduler browser part taking about 8 minutes 48 seconds. That supports the original diagnosis. Seven minutes after A and five minutes for a quick run remain estimates; I did not independently reproduce the entire timing sample.

**2. Drafts, ready requests and the required check**

The naming mechanism is real. GitHub explicitly allows a job’s displayed name to use outputs from preceding jobs. A one-entry matrix is unnecessary for that purpose. The trial must still prove the exact required name, failure handling and merge behaviour. [GitHub’s context reference](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts)

The repository currently requires **“checks passed”** from GitHub Actions, alongside the secrets scan. A differently named successful quick check does not satisfy that requirement. The plan is also right that simply skipping the required job is unsafe: GitHub accepts a conditionally skipped job as successful. [GitHub’s required-check rules](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)

The important cases are:

| Situation | Expected result |
|---|---|
| Chat forgets to open a draft | Full runs; lost saving, no new safety hole. |
| Chat forgets to mark ready | GitHub refuses to merge the draft. Marking ready must start the full run. |
| Ready request becomes draft again | Merging is blocked immediately. Without a conversion trigger, an existing full run may continue; that wastes work but is safe. |
| Draft becomes ready again | Another full run starts. Preserve the existing opening, update and reopening triggers when adding this trigger. |
| Main is brought into a ready branch | The new push gets a full run. |
| Main is brought into a draft branch | It may remain quick; the later ready run must still be full. |
| Notes-only request is accidentally drafted | Its notes check can pass, but the draft still cannot merge. Mark it ready; it should remain notes-only. |

GitHub itself prevents merging a draft. [GitHub’s draft rules](https://docs.github.com/en/pull-requests/reference/pull-requests)

The plan should say **the required name is absent on a quick run**, not on every draft: a draft touching shared code runs fully, and a notes-only draft deliberately gets that name.

I found no route in the intended design by which an ordinary quick pass alone authorises a merge. However, the live repository does **not** require branches to be up to date through GitHub’s settings. Safety against another merge changing the combined result still depends on the existing merge lock and bringing main in first. Keep that requirement explicit.

**Finding 2 — the proposed quick selections omit the guard’s two deliberate skipped-test checks.**

The current report guard requires both a unit-test example and a browser-test example that are deliberately skipped. They prove that the report reader still recognises skipped tests correctly.

The unit example imports no app code and reads no files, so neither proposed selection includes it. The browser example belongs to the scheduler browser project, which both quick selections omit.

**Failure:** otherwise successful quick runs are rejected by the existing guard.

**Fix:** explicitly include both examples in every quick run and retain their validation. Do not solve this by removing the safeguard. Also calculate nonempty test groups before launching them: allowing an empty Vitest run does not resolve the current guard’s rejection of empty reports.

**Finding 3 — “a manual run is full” does not cover re-running an old draft run.**

A re-run retains the original event’s commit and reference; it is not a fresh ready event. Partial re-runs can also reuse outputs from jobs that were not repeated. [GitHub’s re-run behaviour](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

Concrete sequence: a quick draft run finishes; marking ready starts a full run; somebody re-runs the old quick run. Under the current shared concurrency group, that re-run can cancel the full run while still carrying the old draft information. This blocks progress rather than permitting an unsafe merge, but contradicts the promised recovery behaviour.

**Fix:** define re-runs separately from newly requested runs. Keep each re-run’s original plan, never promote reused quick results into a full pass, prevent historical quick retries from cancelling the current full run, and provide a fresh ready-event recovery path. Test whole-run and failed-job-only retries.

**3. Reusing the pull request’s result after merging**

This can be safe, but “the files are identical” needs a precise proof.

GitHub’s pull-request checks normally test a **trial merge into main**, not just the branch’s latest commit. Consequently, the branch identity returned with a workflow run is not sufficient evidence of what its tests actually checked. [GitHub’s pull-request event documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)

The separate plan should require all of the following:

- The full run records the complete repository-content fingerprint of the checkout it actually tested.
- That evidence belongs to the expected workflow, pull request and successful full run, with every required group and register check accounted for.
- Main’s new commit has exactly that complete content fingerprint. Comparing only the files changed by the pull request is insufficient.
- Missing evidence, an expired report, an unreadable answer or any mismatch runs the full set.

Different commit identities do not necessarily mean different contents: the final merge can have different dates or wording from the trial merge while containing identical files.

Conversely, if main advances after the checked trial merge, the final contents may differ—even when Git reports no conflict. Another merge landing while the first main run is checking must be assessed against its own resulting contents. Never reuse a result merely because it is the most recent green one.

**Publishing must remain part of this design.** Today the live GitHub link waits for a successful main push run. Suppressing that workflow altogether would leave the link unchanged. The safe approach is a short main run that either proves the earlier full result applies or runs the tests, then completes successfully through an explicit final decision. The existing publisher can then rebuild the checked version.

Keep its protection against an older run publishing over a newer change. Test two close merges, a cancelled earlier run, a later notes-only merge and a manual retry.

A nightly run may discover environmental changes or intermittent failures. It cannot repair an incorrect identity decision before unchecked code is published. It is an additional check, not the proof that makes reuse safe.

**4. Other costs and missing proof cases**

The cheaper next step is to finish A and measure ordinary runs again. Keep local checks focused and batch related pushes under the existing rules.

For Part 1, the trial list should additionally cover readiness changes in both directions, historical retries, missing reports, empty selections, notes-only drafts and main advancing between check and merge.

The proposed “broken scheduler test on a Leave War-only draft” needs careful construction. Editing a scheduler test directly forces a full run, so that would not prove the quick/full boundary. Introduce a fault through an allowed Leave War change that an existing skipped scheduler browser test detects.

For Part 2, measure how often complete contents really match before promising seven minutes saved on every merge. Its 4–6 hour estimate is not yet supported by a design covering evidence, retries, publishing and failure recovery.

The plan correctly identifies that area skipping needs a new ruling. Approval to prepare this plan has not changed the existing full-check requirement.

**5. The owner’s questions and my verdict**

Q1 is understandable, and **“do not build it now” is the right recommendation**. Replace its frequency claim and explain that marking ready adds a full run, so two or three short runs may save no overall checking time.

Q2 is a reasonable direction to explore, but “every merge repeats exactly the same files” is too absolute. Ask permission for the separate design and measurement, rather than presenting the build as already small and safe.

What I would put to the owner:

1. **Keep full checks for now and measure the improvement from evening out the machines.** Shorter draft checks would help fewer jobs than the plan suggests and can add checking overall.
2. **Plan the removal of genuinely duplicate checks as a separate job.** Keep a short verification after every merge, run everything whenever identity cannot be proved, and prove that the live link still updates correctly before approving the build.

Rulings: none this session.