Astra blind review — exported, picture-free copy of Raptor at commit 915e5be79, branch claude/walk-pics-to-d-303.

**Verdict: revise before running.** The filter removes approved drawings, the deletion checks can miss local work, and the proposed publishing setup lacks a supported trigger for subsequent website updates.

The top three risks, worst first, are findings **1, 2 and 3** below.

I read the plan, its named rulings and supporting material. I did not open the handoff, the excluded briefs or another reader’s report. No files changed and no migration, build or tests ran. This export contains only its synthetic local branch: I could examine written references and the filter’s consequences, but could not verify the real `main` picture inventory, historical branches, backup contents or live settings.

**1. Blocker — steps 0.1, 2.3 and 3.3: the filter removes approved drawings.**

The protected folders do not contain every drawing of record. Concrete examples outside them are:

- The till-date switch’s approved B frames, including `2026-10-17-till-switch/phone-2-B-oneday-off.png`. D953 names these as the drawing of record; the retained HTML references them.
- The approved consistency drawings under `2026-11-05-consistency-round4/`. The drawing-check specification explicitly identifies the approved `-new` and `-b` pictures there.
- The approved pictures under `2026-11-07-pictures-round/`. The contracts and drawing-check specifications use these originals separately from the protected measurement records.

All three sit below the folder being filtered, outside either exemption. Keeping their HTML, measurement records and scripts does not preserve the pictures. Step 3.3 would approve their removal because it compares against the same overbroad rule.

**Exact plan change:** replace step 2.3’s rule with:

> “Before filtering, make and review a preservation list of approved drawings and deciding evidence pictures, using the rulings, contracts, drawing-check specifications and evidence sheets. Preserve those original paths throughout history, as well as both drawing-check folders. Remove only the remaining walk media. Step 3 independently verifies every preservation-list path and its original blob identity; it must not derive the expected survivors solely from the deletion rule.”

Extend step 0.1’s comparison beyond the three currently named folder patterns. Move genuinely obsolete walk links to archive references; do not classify approved drawings as accepted broken links.

**2. Blocker — steps 1.3, 7.1 and 7.7: the clean-copy check can miss work before deletion.**

`git log --branches --not --remotes` checks named branches. A clean working copy on a detached commit can hold new work while that command and ordinary status both report nothing. The backup refreshed from GitHub would not contain it.

Ignored local files are another gap: only the main folder receives the ignored-file inventory. Other copies can contain ignored reports, settings or evidence. Removing their folders can destroy those files even though the listed checks pass. Renaming the main archive back would not restore them.

**Exact plan change:** add to step 1.3 and repeat before every deletion:

> “Record every copy’s absolute path, HEAD, branch or detached state, and complete untracked and ignored-file inventory. Check each HEAD explicitly for commits absent from the freshly checked OLD remote, including detached HEADs. Put wanted commits and stash contents onto named, pushed branches before refreshing the backups. Copy wanted local-only files to the private keep folder and verify their contents. No copy is removed until its inventory is fully accounted for.”

Replace “each old copy deleted” in step 7.7 with the same checked procedure. Correct the introduction’s promise that nothing is deleted for two weeks: steps 7.1 and 7.7 currently do delete copies earlier.

**3. Blocker — steps 5.6, 6.3 and 6.5: a successful publishing job does not establish automatic website updates.**

The workflow pushes the built files using `github.token`. It contains no explicit Pages deployment or build request. The plan configures Pages to publish from that branch. GitHub documents that pushes made using `GITHUB_TOKEN` do not trigger a Pages build. Enabling Pages after the first preview can publish that initial snapshot; it does not establish that the later merge or subsequent previews will publish. [GitHub’s publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

**Exact plan change:** add to step 6.2:

> “Provide an explicit supported Pages deployment: deploy the complete current published tree through GitHub Actions, with the required Pages permissions and serialized deployments. Configure Pages to use that deployment route. Preserve the existing main-and-preview folder handling.”

Replace the single opening check in step 6.3 with:

> “Prove two successive publications after Pages is configured. Check the served entry file against each intended build, then prove that the merge updates the main address and another preview update preserves both the main site and other previews.”

This requires a workflow change and its review, not merely six address replacements.

**4. Should-fix — steps 3.5 and 6.3: green does not prove the rewritten secrets exceptions worked.**

The scan deliberately reports whole-history findings as warnings on pull requests and pushes. Only a manually requested history scan makes those findings fail the job. Therefore step 6.3’s claim that a green pull-request run proves the re-keying worked is false.

Also, the final post-batch history differs from the rehearsal’s history, but step 3 does not repeat its secrets check before uploading.

**Exact plan change:** add after step 3.5:

> “Using the final candidate’s complete branch history and its re-keyed exception list, run the repository’s two-pass history scanner in strict manual-run mode (`--event workflow_dispatch`). Require a successful scan with no unresolved findings, including main’s merge changes, before step 4.”

Replace the parenthesis in step 6.3 with:

> “A green pull-request check alone is insufficient: inspect the history summary and require no unresolved findings. After the exception list reaches main, run the manual whole-history workflow and require it to pass.”

**5. Should-fix — step 1.4: the backup checks do not prove both backups can restore the project.**

The connectivity-only check deliberately avoids reading file contents. Bundle verification checks its format and prerequisites; it is not a full restore test. A copied file having the same length does not establish identical contents. These checks can therefore accept damaged backup contents. [Git’s integrity-check documentation](https://git-scm.com/docs/git-fsck), [bundle documentation](https://git-scm.com/docs/git-bundle)

**Exact plan change:** replace the verification portion of step 1.4 with:

> “Run full object-integrity verification on backup 1. Restore backup 2 into a fresh, isolated repository without borrowing objects from another copy; verify all objects and compare its advertised references with the saved backup inventory. Verify the off-PC copy’s SHA-256 against the original. If its storage cannot calculate a checksum, retrieve it to a separate location and calculate one there. File length alone does not complete this gate.”

The old GitHub project remains an additional recovery source, but does not replace the two checked backups required by D3376.

**6. Should-fix — step 7.6: the late-work rescue procedure loses more than walk pictures.**

The exclusion removes the **entire** walk folder, including written evidence and the drawings the plan must preserve. The export contains thousands of non-picture files there, including measurements, HTML and written results.

In addition, `format-patch` omits merge commits. A correction made while resolving a merge can disappear from the rescued result. [Git’s patch-export documentation](https://git-scm.com/docs/git-format-patch)

**Exact plan change:** replace step 7.6 with:

> “Rescue late work in an isolated copy. Identify its mapped base and inventory its complete final difference, including merge resolutions. Exclude only the approved walk-media deletion set, using the same preservation list as step 2.3. For linear history, patch export is allowed; for history containing merges, preserve the final difference including merge resolutions. After applying it, compare every retained path, file mode and blob with the old branch’s intended result. Do not discard the source until that comparison and the relevant checks pass.”

Use the same protection before any rollback that deletes talon after it has acquired new records or work.

**7. Should-fix — steps 0.1 and 2.3: the recorded rehearsal does not specify the command the runbook requires.**

The rehearsal describes a callback rather than giving its executable text. Its extension list omits `.webp`, and its recorded command does not show the two required “never prune” options. It also does not record the required deletion of the published-build branch. Consequently the reported size and commit count cannot establish the result of step 2 as written.

This does not prove that the rehearsal was run incorrectly; it means the record does not prove the required rehearsal.

**Exact plan change:** replace the rehearsal’s command paragraph with:

> “Record the exact executable command, callback, tool version, shell, input references, removed references and pruning options. Rehearse that exact recipe after the preservation-list correction. Record each step-0.1 check separately as passed, failed or not run, with its evidence. No incomplete check is treated as passed.”

Use null-separated Git filename output for the inventory. Do not classify the reported `png"` endings as literal filenames until Git’s display quoting has been ruled out. Apply the recorded line-ending correction explicitly to each checkout command.

**8. Should-fix — steps 6.2 and 7.4: the instructions for retrieving old pictures become false.**

The lean-copy guidance still tells readers that old pictures remain in the main folder and can be fetched locally in seconds. After this migration, neither the new main folder nor its object store contains the removed pictures. The retrieval command reads the current talon history; it cannot retrieve the archive’s removed files.

That leaves future readers following a procedure that cannot supply the evidence they need.

**Exact plan change:** add to step 6.2:

> “Update the lean-copy guidance and its emitted note to distinguish pictures retained in talon from old walk pictures kept only in the Raptor archive. Document and test retrieval of one old walk from the archive, at its original commit, into a scratch folder on D. Never fetch the old project’s history into a talon working copy.”

Reinstall the updated hook copy at step 7.4, as already planned.

**9. Should-fix — steps 6.5 and 8.1: the Vercel-limit instructions contradict the current ruling and each other.**

Step 6.5 says a daily-limit refusal is left under D2906. D3356 explicitly narrows that ruling: the chat must bring Vercel up to date once the limit permits. Meanwhile step 8.1 requires a ready deployment without describing the deferred state.

**Exact plan change:** replace the daily-limit parenthesis with:

> “If Vercel explicitly refuses the build because of its daily limit, report that GitHub is current and Vercel is behind. Keep the catch-up obligation open under D3356 and [VERCEL-CATCH-UP]; bring Vercel up to date once permitted, without another push to main or asking him to promote a deployment.”

In step 8.1, record Vercel separately as **confirmed current** or **catch-up still owed**.

The brief’s irreversible-step question has these answers:

| Step | What cannot simply be undone | What is established beforehand |
|---|---|---|
| 0.1 | Deleting the rehearsal project removes its hosted runs and records. | His deletion approval is required; retain the rehearsal evidence first. |
| 2.2–2.3 | References and objects are removed from the scratch history. | Original project remains; two checked backups are required. Finding 5 strengthens their verification. |
| 4.3–4.4 | The rewritten history is published publicly. | Local comparisons and build checks; the final strict history scan is missing until finding 4 is applied. |
| Step 4/6 rollback | Deleting talon removes anything created only there. | No explicit export of later work or records. Finding 6 adds that requirement. |
| 7.1, 7.5, 7.7 | Deleting local copies destroys their local-only contents. | Current checks miss detached work and ignored files; finding 2 applies. |
| 8.2 | Deleting retained local archives removes those recovery copies. | Two weeks, his approval and the success checklist. Repeat the complete inventory before deletion. |

Archiving the old GitHub project, unpublishing its website, reconnecting Vercel and renaming folders are reversible settings or location changes. They do not reverse deleted local files.

For **question 4**, the filter does **not** drop exactly the expendable pictures: finding 1 establishes that from explicit drawing references. Its extension-based form does preserve written files, unlike step 7.6. A complete comparison against real `main` remains owed because this export has no original picture objects or `main` reference.

For **question 5**, the owner’s responsibilities are reasonably separated from the agent’s. Before asking for his go, supply the promised action card with the actual backup filename, a terminal command containing no placeholders, the phone bookmark steps, and the expected result after each action. No separate owner-action finding.

**Checks:** read-only examination; external documentation checked for the Git and GitHub behaviours cited above.  
**Walk:** not run; this was a plan review, not a running-app check.  
**Rulings:** none this session.

Question 5: **No findings.**