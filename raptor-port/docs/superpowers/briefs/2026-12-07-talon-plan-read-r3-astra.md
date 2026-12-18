**Astra, first seat — I read Revision 3 in the exported copy. Not ready for rehearsal 2.**

The keep-list run reproduced the plan’s figures exactly: **8,194 pictures kept, 92,992 dropped, 348 matched by the extra list**. Two confirmed omissions still remove pictures shown for design decisions.

All my files and script output are under `.astra-out/`. I changed no project file, wrote nothing to either backup or rehearsal copy, and made no GitHub changes.

**Question 1 — the eleven round-2 rows**

| Row | Assessment |
|---|---|
| 1 | **Partly answered.** Relative names now work, but pictures loaded by a page’s controls are missed. Finding 1. |
| 2 | **Partly answered.** The added folder names work, but drawing scripts without the selected words in their filenames remain excluded. Finding 2. |
| 3 | Answered. Appendix D is consumed; its 348 pictures appear with `e:extra`. |
| 4 | Mostly answered. Separate output folders and overwrite refusal are present. The promised stray-file diagnosis still crashes. Finding 4. |
| 5 | Answered: set and confirm `main` as default before deleting load branches. |
| 6 | Answered: branch comparisons now use matching columns. |
| 7 | Answered: the strict local scan precedes every public push. |
| 8 | Answered. A small local test recovered both merged and unmerged work from the recorded boundary while retaining the old pictures. |
| 9 | Answered: update and inspect the replacement folder after the handover merges. |
| 10 | Answered in the steps: repair old working-copy links first, then verify each. The full swap remains rehearsal work. |
| 11 | The listed changes are incorporated. The explicitly accepted retention of ordinary pictures through plan-folder references remains accurately disclosed. |

**Question 2 — testing and sampling the keep list**

1. **Blocker — interactive questions pages lose pictures; the proposed page check can miss this.**  
   **Places:** Appendix A; steps 1.5 and 3.5.

   Under `raptor-port/docs/img/handpass/2026-10-17-allavail-common/`, the list drops:

   - `desk-1-today.png`
   - `desk-2-proposed.png`

   Its questions page initially names the phone pictures directly. Pressing **Desktop** constructs the desktop filenames in JavaScript. Appendix A sees complete quoted filenames, not that construction. D955 records approval of this proposal.

   I opened copies containing the original files and only the selected files in Chrome. Both initially loaded their phone pictures. After pressing Desktop, the original loaded both pictures; the selected copy loaded neither. Pictures: [before filtering](D:/raptor-work/303/copy3/.astra-out/page-proof/old-desktop.png), [after selecting only kept files](D:/raptor-work/303/copy3/.astra-out/page-proof/filtered-desktop.png). The backup itself was untouched.

   Step 3.5 merely opens each page. Opening this page in its default state passes despite the loss.

   **Exact plan change:** add before step 1.5’s list generation:

   > “For every interactive questions or mock-up page, inventory all picture-selection states, including size buttons, tabs and options. Add every resolved local picture to the keep manifest. Add the two desktop pictures of `2026-10-17-allavail-common` to the extra-keep list.”

   Replace step 3.5’s opening-only check with:

   > “Exercise every inventoried picture-selection state in both copies, including Desktop and iPhone. Compare successful image loads in each state. Any untested state prevents a pass.”

2. **Blocker — documented question pictures are still classified as ordinary walk pictures.**  
   **Places:** Appendix A’s drawing-script classification; Appendix D; step 1.5.

   The list drops all eight pictures directly inside:

   `raptor-port/docs/img/handpass/2026-10-19-rally-changes/`

   These include `03-proposed-ring.png`, `04-proposed-flash.png`, `05b-sc-proposed.png` and `07b-bb-proposed.png`.

   The evidence sheet explicitly calls this root folder **“Question pictures”**, separately naming `walk/{A,B,C}/` as the walk pictures. The generating script, `look-rally-changes.mjs`, explicitly describes drawing candidates for the owner’s questions. D1038–D1041 record his answers.

   Appendix A excludes the script because its filename contains none of `draw`, `mock`, `question` or `propos`. The sheet’s folder citation is treated as a story and therefore preserves none of those pictures.

   A second example is D345’s approved `…/histphone/` folder: the list drops `2-proposed-panel.png`, `3-proposed-bar-dots.png` and `4-proposed-bubble.png`. The abbreviated sibling-folder reference is not resolved, and `dp-histphone.mjs` is also excluded by its filename. The composite `histphone-mockup.png` survives; these constituent drawings do not.

   **Exact plan change:**

   > “A documented questions or drawing folder is retained even when its generator’s filename lacks a drawing keyword. Maintain explicit generator-to-output mappings for such exceptions. Resolve abbreviated sibling-folder references in rulings, or enter their resolved paths explicitly in the extra-keep list.”

   Add the eight direct rally-question files and the three named History drawings to Appendix D, with their ruling/sheet reasons. **Do not retain the entire rally walk recursively** to fix these eight omissions.

I also sampled the requested broad retention rules:

| Rule | Sample and assessment |
|---|---|
| `look` | `2026-09-28-draft-pending/look/desktop-01-hex-edited.png` survives solely through rule (d). Its generator records an ordinary first-look scenario. This demonstrates conservative retention beyond explicitly named deciding pictures. |
| `sbs` | `2026-10-27-lw-m4/sbs-after/bars/desk-1-approvals-slim.png` belongs to pictures expressly requested for a question. Keeping it is justified. |
| `compare` | `2026-10-27-lw-m4/a/compare/cmp-2-also-since.png` is a confirmed finding’s evidence. Keeping it is justified. |
| `his-` | `2026-10-19-sched-fixes/rewalk/E/his-find-rows-D.png` was generated by the walker, rather than supplied by the owner. Its reason label is inaccurate, but it is fault-check evidence worth retaining. |
| Plan folders | `2026-09-21-oil/A1-issued-face.png` and ordinary change-recording rewalk pictures survive through whole-folder references. I reproduced the disclosed **1,791 pictures / 227.2 MB** kept only by plans. |

I would retain doubtful examples until classified. These samples do not justify removing the broad rules wholesale.

**Question 3 — new faults and execution checks**

3. **Should-fix — picture protection must not expire when a branch becomes 31 days old.**  
   **Places:** step 1.2; the stated limits of rules (b) and (e).

   I reproduced the failure in an isolated fixture: an unmerged branch dated 1 October contains a drawing at `2026-10-01-feature/choice.png`, explicitly referenced by its own source record. With only the selected recent branches read, it is absent from the keep list and matches none of the name protections. Including the older branch preserves it.

   This is a fixture result, **not a claim that I found such an approved drawing unique to one of the backup’s older branches**. The older oil branch I separately ran added no paths beyond the main keep list.

   **Exact plan change:** replace the 30-day selection in step 1.2 with:

   > “Read the picture references on every unmerged branch, regardless of its last-commit date, plus every carried-over or inventoried branch. Age may determine working priority; it never determines whether an approved drawing is preserved.”

   Add the aged-branch fixture to rehearsal 2.

4. **Note — the stray-output negative test does not behave as promised.**  
   **Places:** Appendix C, V5; step 0.2.

   On a small fixture, the unchanged verifier first passed. Adding only `keep-zzz.tsv`, exactly as the rehearsal instruction describes, caused an uncaught missing-file error when V5 tried to read `ref-zzz.txt`. It never produced the promised leftover-file diagnosis or final check summary.

   This fails safely; it does not approve bad history.

   **Exact plan change:** before reading each companion reference file:

   > “If the companion reference file is missing or empty, record a V5 failure naming the stray keep file and continue checking the remaining files. Finish with a nonzero exit and the complete failure summary.”

   Test both a missing companion and a companion naming an unknown branch.

The revised boundary-based recovery passed my small merged/unmerged-work test. I found no additional recovery fault. I did not run the history rewrite, full verification, trial push, secrets scan or PC swap; those remain rehearsal checks.

**Question 4 — readiness**

**Revise before rehearsal 2.** Resolve the confirmed picture omissions and exercise interactive page states; remove age as a picture-preservation cutoff; correct the verifier’s stray-file handling. Then run the amended scripts through the planned rehearsal and negative tests.

**Rulings:** none this session.  
**Walk:** archival questions page checked in Chrome; four states captured and inspected. No app walkthrough or migration rehearsal performed.

