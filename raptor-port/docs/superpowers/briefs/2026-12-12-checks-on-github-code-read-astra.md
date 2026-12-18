# Astra (GPT-6.3 Astra, high) — blind code read of [CHECKS-ON-GITHUB], pull request 952 — chat 369, 12 Dec 26

Read the exported copy of commit c369246e6 (handoff block taken out), blind to the fresh Opus read; brief `D:/raptor-work/369/read-brief.md` (kept beside this as `2026-12-12-checks-on-github-code-read-brief.md`). Run: `codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s read-only`, about 230,000 tokens. Saved word for word from its `-o` file.

---

# Astra — blind code review

**Exported copy c369246e6, pull request 952, against main.**

**Recommendation — hold the merge for fixes.** The main concern is that the break tests can claim to have proved something they never tested. There are also gaps in source restoration and the secrets scan.

I reviewed independently, without the other code reader’s report or this branch’s handoff. No files changed.

## Findings

The numbers below match the findings reported during the read.

### High priority

| # | Failure and cause | Exact repair and proof |
|---|---|---|
| **1** | **Lost machine results can pass.** I reproduced an empty return from one machine and both results coming from another. The combined count passed. | Compare each machine’s actual results against its own assignment. Validate every row and the clean-run result strictly. Then check the combined count. Test empty, exchanged and malformed returns. |
| **2** | **A timeout can count as CAUGHT.** A completed test report containing a timed-out test received credit. The judge accepts any failed test. | Distinguish assertion failures from timeouts, setup failures and crashes. Require evidence of the relevant assertion failing. Test each failure type separately. |
| **11** | **A failed write can leave broken source.** In my simulation, all twelve replacement attempts failed after writing part of the replacement. Restoration never began. | Save the original bytes before writing. Prepare the replacement separately, protect the entire replacement and test operation with restoration, then compare the restored bytes. Use disposable copies for interruptible runs. Test partial writes and interruption. |
| **12** | **The results can overwrite restored source.** I reproduced a successful DONE report with the source replaced by the results themselves. | Reserve a fresh destination before starting. Refuse existing destinations and collisions with source, tests or the list, including equivalent paths. Test each collision. |
| **13** | **A skipped guard can earn credit.** A test skipped on the clean run and failing on the broken run was counted as CAUGHT. | Record the tests that actually passed unbroken. Require every credited failure to belong to that set. Reject files with no executed tests. Test skipped and newly appearing cases. |
| **16** | **A secret introduced by an intermediate merge can escape the change scan.** Ordinary changes and the final merge are inspected, but an earlier merge-only addition subsequently removed can remain in public history. | In the disposable self-test, introduce a fake solely during an intermediate merge, remove it later and make the final merge clean. Compare every newly introduced merge with its first parent, retain the final merge pass and require the earlier fake to block the change. |
| **18** | **An earlier failure can be credited to a later break.** I simulated a timeout followed by a successful run that read the earlier report. The second break received credit. | Give every invocation a unique report location. Stop and await the entire test process before proceeding. Reject reports inconsistent with the exit result. Test a late report arriving during the next run. |

### Medium priority

| # | Failure and cause | Exact repair and proof |
|---|---|---|
| **3** | Correct results can fail because the planner sorts numbers while the runner preserves list order. Two existing lists have this shape. | Compare sorted copies while retaining duplicate detection. Prove the Tracker list’s 35 and 32 together on one machine. |
| **4** | A deliberate miss outside the selected numbers is silently ignored. I reproduced a request for break 1 with break 2 planted. | Validate the planted number against the selected set before assigning machines. Reject that combination. Confirm that selecting the planted number produces NOT CAUGHT. |
| **5** | Walk trial accepts a program option as the script and an unrelated existing folder as evidence. It can finish without walking. | Restrict the trial to the approved script and size. Derive the port and evidence folder from that selection. Require fresh pictures and the expected log. Reject other inputs before starting. |
| **6** | A change exceeding 300 commits requests the entire history, including old walk pictures, even when the scanner itself has not changed. | Determine the file versions required by both scan passes. Fetch those in batches, retry and count against the same set. Prove an old picture remains absent while a planted fake is detected. |
| **7** | The speed check accepts a missing board as minus one element. Its scroll check also passes when the week never moves. | Require both surfaces and usable seats, positive element counts, and a successful scroll away from Monday before editing. Test a missing board and an immovable week separately. |
| **8** | The default walk discards unsuccessful publication results. It can finish without establishing the published day it claims to inspect. | Require the original and first amendment to be issued and the later draft to remain separate. Save these facts alongside the observations. Make failed setup an unsuccessful trial while retaining diagnostic pictures. |
| **14** | The PC command returns success after complete misses and failed clean runs. I reproduced both in memory. | Save results, print DONE, then return failure for any miss, skip or error. Preserve the GitHub upload and final reporting steps after failure. |
| **17** | A failed change scan prevents the requested history scan from running because GitHub [requires previous steps to succeed by default](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions). | Give the download a named result. Run history whenever requested, the download succeeded and the run was not cancelled. Preserve the original failure. Test both scans on the same failing change. |
| **19** | Test filenames are passed through a command shell. A valid filename containing spaces can be split into separate arguments. | Start the installed test program directly, passing each validated filename as one argument. Test filenames containing spaces on Windows and Linux. |
| **20** | Walk trial can accept another preview already serving its port, even if its own server failed to start. | Refuse an occupied port on either local address, monitor the new server and verify that the served build matches the newly built copy. Test with an older preview already answering. |

### Lower priority

| # | Failure and cause | Exact repair and proof |
|---|---|---|
| **9** | The tally reader accepts a passing line followed by a failure when the process returns success. I reproduced this. | Read the final probe verdict and final speed tally. Reject contradictory results. Test both orders. |
| **10** | The work list still describes the break job and walk trial as outstanding builds. The working instructions omit their GitHub route, and part of the project map describes the former private setup. | Reconcile the work list, project map and checking instructions. Separate what is built, what has been tried, what awaits a real manual start and what remains deferred. |
| **15** | The download self-test can credit the wrong scan. Its supposed merged-file fake is already present on the side branch. | Put a distinct fake solely in the merged version. Require the ordinary pass to miss it and the landed pass to identify that exact merge and file after downloading. |

## GitHub confirmations for the host

These are proposed runs on disposable branches carrying this revision. I have not run GitHub’s machines.

| Run | Inputs or branch state | Evidence required |
|---|---|---|
| Break tests | `draft-count-doc-words`, four machines, all 25 breaks | Exactly 25 results, each from its assigned machine, with clean guards and unchanged checkouts. |
| Break tests | `trk-batch`, only `35,32`, one machine | No failure solely because of number order. |
| Break tests | `draft-count-doc-words`, only `1`, plant `2`, one machine | Refused before starting workers. |
| Break tests | Same list, only `2`, plant `2` | NOT CAUGHT for 2 and an unsuccessful overall run. |
| Walk trial | Default settings, publication made unavailable in the disposable test build | Incomplete setup reported, pictures retained, unsuccessful run. |
| Walk trial | Default settings, an older preview already answering on 4196 | Refused before the walk. |
| Secrets scan | 301 text-only commits, no scanner changes | Required text fetched, old walk picture absent when checked without network fetching. |
| Secrets scan | Scanner change with a harmless planted fake | Change blocked and both scan summaries present. |
| Pull-request checks | Separately plant a missing board and an immovable week | The speed check fails in each case and the required overall check fails. |

## Explicit negatives

I checked the following and found no additional fault in these parts.

- **Break planning:** All 25 example replacements match exactly once. All 29 distinct named test files exist. The timing reader recognises 1,342 entries. With one through eight machines, every selected number was assigned exactly once.
- **Break refusals:** Empty lists, duplicate numbers, missing tests, unsupported browser and walk lists, unknown selections and machine counts outside the allowed range are rejected.
- **Ordinary restoration:** A completed break, including an ordinary test failure, follows the restoration path. An already failing clean run prevents the selected source edits.
- **Missing downloads:** A completely absent machine report, missing combined number, duplicated number, unexpected number or unsuccessful machine result is rejected under the tested conditions. Finding 1 concerns incorrectly distributed or insufficiently validated returns.
- **Pull-request routing:** Public changes go to GitHub. The private owner-only PC route and its complementary GitHub route agree. The adapted probes and speed check have a working call in both.
- **Required verdict:** A missing, skipped, cancelled or failed required split job fails a code change. Tracker failure reaches the required verdict. Notes-only changes retain their existing exemption, while the register of rules held by tests still triggers the full checks.
- **Browser probes:** The Inputs count follows the same squadron selection as the page. Undo and Redo still check the individual entry. The same-seat message matches the app’s current wording. The added reader stays local and unavailable in the Power Apps build.
- **Speed check:** An ordinary failed assertion or an incorrect total now returns failure. Timing variations remain informational as intended.
- **Manual jobs:** Both are hand-started only. Their permissions remain read-only, checkout credentials are not retained, and their concurrency groups are separate from pull-request checks. I found no demonstrated token disclosure.
- **Secrets scan:** The regular change route still includes notes-only changes and checks landed changes. Missing downloads, unreadable reports and short scan counts fail. The scanner remains pinned and redaction remains enabled. Manual history findings fail, while unrelated historical findings on pull requests remain warnings as intended.
- **Records:** The browser and walk break lists are explicitly deferred. The secrets download repair and its unsuccessful measurement are recorded.

## The three readings of D3500

| Reading | Verdict |
|---|---|
| **R1** — Move unit break tests and the two PC checks first, then try one walk. | **Supported in scope.** The reliability findings above prevent accepting the implementation as complete. |
| **R2** — Measure private-project machine-minutes and tell the owner before handover. | **Supported as a recorded obligation.** The supplied records do not establish the complete before-and-after measurement. That evidence remains owed. |
| **R3** — Ordinary walks remain on the PC until the owner rules again. | **Supported.** The trial is separate and manual. Its unnecessarily broad inputs should be restricted. |

## Verification and limitations

**51 of 51 existing targeted tests passed.** I also exercised the planner and verdicts directly, and simulated the break runner’s failure paths entirely in memory.

The export had no installed application dependencies. I did not run the browser suites, real break mutations, the scanner’s temporary repositories or GitHub Actions. Findings based on those environments require the host confirmations above. I have not established which inherited defects predate this branch.

**Walk:** Not performed. Independent read-only review.

**Rulings:** none this session.

## Tidiness note — filed, not fixed

- **Anything unnecessary?** The temporary trial-input routes remain in both manual workflows. Tracker also builds the app before its smoke test and builds it again for the probes.
- **Anything said twice?** The walk trial repeats preview-starting logic already present in the probes gate, with weaker protections.
- **Would a fresh reader understand every comment?** Mostly. The old private-project descriptions, the claim that the walk fixture asserts every step, and the description of the merge-only fake need correcting.