# Astra (GPT-6.3 Astra) blind read of the [CHECKS-ON-GITHUB] plan (chat 364, 12 Dec 26) — its report, saved word for word

Read an exported copy of commit d20f3cf27.

# Chat 364 — Independent plan review

**Verdict: Revise before building.** I found five high, five medium and three low findings. The overall approach is sound, but two checks could report success incorrectly, and the proposed proof runs cannot all be started as written.

## High

### H1. The speed check can fail and still let a change through

**Stage 2, lines 68–77.** The speed check counts failed assertions and prints them, but finishes successfully unless an exception occurs. The proposed wrapper checks whether the command succeeded.

I reproduced this in memory using the actual assertion and finishing code. A failed assertion left the exit status at its default success.

**Fix:** Make the speed check return failure whenever any of its four assertions fails. Also require exactly four completed assertions. Prove this by deliberately breaking a node ceiling and a behavioural check separately. Keep the timing comparisons informational.

### H2. The two new manual workflows cannot be proven before merging as written

**Stages 1 and 3, lines 33–36, 93–98 and 134–138.** GitHub requires a manually started workflow to exist on the default branch first. Selecting another branch chooses which version to run once that requirement is met.

Consequently, neither new workflow can receive its proposed first manual run while it exists only on this branch. The existing secrets workflow does not have this problem. [GitHub’s manual workflow rules](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

**Fix:** Give each new workflow a temporary, tightly restricted trial trigger on a dedicated test branch. Exercise the real jobs there, remove that trigger before the final review, and verify manual starting after the authorised merge. Keep the permanent workflows manual-only.

### H3. A failing test unrelated to the deliberate break can earn a CAUGHT

**Stage 1, lines 44–55.** The existing runner accepts any unsuccessful test run containing a failed-test count. It does not first establish that the selected tests pass unbroken. It can even count an interrupted run containing a failure tally as CAUGHT, which I reproduced with a simulated timeout.

This contradicts the break-test instructions in section 9 of the walk guide.

**Fix:** On each machine, first establish that every assigned guard file exists, runs and passes unbroken. Use Vitest’s structured report to identify genuine failed assertions and their names. Treat timeouts, startup failures, missing files, collection failures and incomplete reports as ERROR regardless of any printed tally. Check the assertion that failed before accepting the break as proof. [Vitest’s JSON reporter](https://vitest.dev/guide/reporters#json-reporter)

### H4. The full download and the completeness check cover different histories

**Stage S, lines 111–119.** The existing bulk fetch requests branch heads only, explicitly excluding tags. The checkout also obtains tags and the pull request’s generated merge commit. The proposed missing-object count examines all references.

A file version belonging only to a tag, a fork’s change or the generated merge can therefore remain missing after both identical downloads. Moving the download ahead of the change scan makes this particularly relevant because the change scan previously fetched some of those files itself.

**Fix:** Download the objects reachable from the complete set of references being checked, including the exact pull request head and tested merge, or explicitly fetch the remaining required objects in batches. Verify completeness against that same set. Test a tag-only file and a merge-only file in a partial clone. [The pinned checkout action’s reference selection](https://github.com/actions/checkout/blob/11d5960a326750d5838078e36cf38b85af677262/src/ref-helper.ts#L65-L73) · [Git’s fetch rules](https://git-scm.com/docs/git-fetch)

### H5. An incomplete secrets scan can still pass

**Stage S, lines 111–128.** The existing scanner independently counts commits containing added lines, but rejects a discrepancy only when the scanner reports **zero** commits. I exercised the actual decision code with a stand-in reporting one commit scanned where two were expected. It accepted the result.

Proving the files arrived does not prove the scanner finished reading them.

**Fix:** Establish which counts must agree for each scan pass, including merges and excluded binaries. Reject an unexplained shortfall. Add a stand-in that reads only part of the range and returns an otherwise successful report. Prove that this makes both change and history scans fail.

## Medium

### M1. Empty machine assignments can run the entire list

**Stage 1, lines 38–48.** Selecting one break with four machines creates three potentially empty assignments. The existing runner interprets an empty number selection as **run everything**. I verified that an empty selection chooses all 25 entries of the proposed proof list.

**Fix:** Create only non-empty assignments. Reject duplicate entry numbers, duplicate selections, malformed selections and empty guard lists. Parse the new output option separately from the optional number selection. Test one break on eight requested machines.

### M2. The planted miss cannot reach the machine

**Stage 1, lines 60–64.** The manual input supplies a path to a checked-out list. A throwaway list held only on the PC, never committed or otherwise supplied, cannot be opened on GitHub.

**Fix:** Generate the throwaway list inside the trial job from the committed list, changing one guard selection there. Keep the deliberately broken application confined to that machine. Require the intended number to return NOT CAUGHT.

### M3. The report needs an explicit contract with both preceding jobs

**Stage 1, lines 37–59.** The report needs the original assignments as well as the machines’ results. A dependency on the machine jobs alone does not give it the planner’s outputs. Reusing an upload name across machines also fails with the current artifact action.

**Fix:** Publish the planner’s matrix and expected assignments as job outputs. Make the report depend directly on both preceding jobs. Give each machine a unique upload name, require the file to exist, and check each machine against its own assigned numbers, including multiplicity. Reject missing, cancelled, malformed and unexpected results. Test those cases, including reruns. [GitHub’s matrix example](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations#using-an-output-to-define-two-matrices) · [Artifact naming rules](https://github.com/actions/upload-artifact#not-uploading-to-the-same-artifact)

### M4. The proposed missing-file count can exhaust its output buffer

**Stage S, lines 113–116.** The proposed Git command prints present objects as well as missing ones. Even this picture-free export produced over 1.85 million characters. I reproduced a buffer failure using Node’s default command settings.

An implementation that counts incomplete output could incorrectly report zero missing files.

**Fix:** Read the output progressively, count missing-object lines, and require Git to finish successfully. Never interpret a failed or truncated count as complete. Keep object listings out of the public log. [Git’s missing-object options](https://git-scm.com/docs/git-rev-list) · [Node’s command output limits](https://nodejs.org/api/child_process.html)

### M5. The diagnosis is plausible but remains unproven

**Stage S, lines 102–128.** A sub-second download and a killed network process support the proposed explanation. They do not establish that nothing downloaded, that every old file was fetched separately, or why the bulk operation behaved differently.

The proposed 30-minute limit also relies on a new change-scan duration that has yet to be measured. Twice the longest quoted successful run is 46 minutes.

**Fix:** Record missing-object counts before and after each download, elapsed times and successful completion of each scan. Bound each network operation and retry. Keep the existing overall limit until representative successful runs establish a defensible replacement. Test the small-change path separately, with on-demand fetching still enabled.

## Low

### L1. The trial’s comparison figure is missing

The cited evidence sheet confirms 25 of 25 caught and gives individual timings. I found no elapsed time for that entire list. It also records a subsequent change to break 25.

**Fix:** Measure the current complete list on the same revision on both machines, including setup, and report elapsed time separately from machine-minutes.

### L2. The operating instructions would disagree

Stage 2’s document list misses the full project guide’s **Future development and DevOps** section, which still calls these two checks local-only. The browser-image error message also tells the next maintainer to update only two jobs.

**Fix:** Update both, the workflow’s matching comments, and the browser-image instructions in the deployment guide. Include the new planner test and walk-trial workflow in the file map. Obtain the required independent reads of the changed working guides.

### L3. The plan’s scope and records need correcting

The secrets timeout repair is separate from D3500. The plan says it is filed under `[SECRETS-HISTORY-DOWNLOAD]`, but that item is absent from this export’s backlog. The deferred browser and walk break jobs are likewise described as filed without a corresponding entry.

**Fix:** Record those items explicitly. Treat the secrets repair as a separately justified change under D1408, with its own proof and review. Decide the application-check tier before building. A screen-free tooling change does not qualify as a cosmetic LOOK.

## Where I found nothing wrong

- **Verdict logic.** I simulated the proposed addition to both gate lists. A split run rejected failed, cancelled, skipped and missing probes. Notes-only changes passed with skipped gates. A successful PC run passed with the separate probe job skipped, as intended. Add the cancelled and missing cases to the permanent tests, and check that the PC’s probe step remains mandatory.
- **Browser environment.** The proposed image, browser fallback, fonts, checkout exclusions and reference file are compatible with the six probes and speed check. Use the first responding loopback address, overwrite the PC’s inherited preview address, and refuse a pre-existing server.
- **Broken files.** An isolated GitHub machine with read-only repository permission and no retained checkout credentials has no normal push route. The existing runner restores files after ordinary test failures. A forced termination can leave its disposable copy broken, but that copy disappears with the machine. Run the cleanliness check even after failure and upload only the intended reports.
- **Proof list.** All 25 entries have unique numbers, every target occurs exactly once, and every named test file exists in this export.
- **Secrets policy.** Keeping the existing triggers, redaction, change-scan failures and history-warning distinction preserves D1408. Disabling on-demand fetching only after a verified bulk download preserves the small-change route. I found no reason to expose additional file contents or scanner output publicly.
- **Walks and publishing.** One measured walk trial followed by the owner’s decision respects D3500 and D1797. The plan correctly leaves the repeat run after merging untouched.

**Checks performed:** Read-only inspection, in-memory failure simulations, reference and test-file checks, and verification against official documentation. No GitHub jobs, browser runs or full suites were started. The quoted historical run timings were assessed as supplied, without independently reopening those runs.

**Walk:** None — plan review only.  
**Rulings:** None this session.  
**Files changed:** None.