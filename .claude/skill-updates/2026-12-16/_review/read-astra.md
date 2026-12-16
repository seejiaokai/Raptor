# Blind review — 16 December 2026

**REVISE before installation.** The drafts capture most of the lessons well. I found two high-risk gaps, several instructions that would still allow the original mistakes, and some unnecessary repetition.

I reviewed the specified revision independently. I changed no files, ran only read-only checks and used no other reader’s report.

## 1. High findings

### H1. The installer can lose work during a failed or concurrent write

**Where:** `_install/install.mjs`, write and recovery steps. Notes 982 and 1058.

The installer correctly checks for changes before writing. However, it records a file for recovery **after** writing it.

I reproduced two failures using an in-memory copy of the installer’s actual write loop.

- A write failed after replacing part of the log. The earlier guides were restored, but the log remained truncated.
- Another writer changed the log between its final comparison and the installer’s write. The installer silently replaced that change.

The backup helps recover the original log. It cannot recover an intervening addition that was never in the backup.

**Replace**

> `fs.writeFileSync(file(p),bytes)`  
> `written.push(p)`

**With the following installation requirement, implemented in the script**

> Prepare and verify every replacement in a separate file before touching the originals. Exclude other writers for installation and rehearsal. Preserve each original before replacing it, register recovery before attempting replacement, and refuse any changed original. On failure restore every affected original, including the interrupted replacement. Preserve conflicting versions separately. Verify all final files before reporting success.

The same protection must cover rehearsal restoration. Add failure cases for an interrupted write, a concurrent addition and a failed restoration.

### H2. A supposedly blind reader can still receive earlier findings

**Where:** Codex guide, exported-copy steps 1–2 and 5. Bug-check order §4. Notes 988, 1108, 1185, 1301 and 1304.

Separate copies solve readers seeing each other’s newly written proof tests. They do not fully solve exposure to earlier conclusions.

The existing instructions remove reports **of this round**. Note 988 specifically describes removing earlier reports and the reviser’s summary of them. A second-round reader can therefore receive a perfectly prepared copy containing the first round’s conclusions.

The draft also removes the explicit requirement that the report’s opening say which copy was read.

**Replace**

> “any builder brief, report or evidence sheet of this round”

**With**

> “every current or earlier report, evidence sheet, builder brief or summary that reveals conclusions the reader must not see. Preserve required source material separately. Verify the exclusions before starting the reader. Give medium-risk Opus the two completed Astra reports required by D4128.”

**Replace**

> “Record the exported revision, preparation time, exclusions and any exposure.”

**With**

> “The saved report’s opening names the exported revision, preparation time, exclusions and anything the reader saw that it should not have seen. The host verifies those statements before accepting the read.”

Keep the separate copies and the instruction to inspect the exported revision’s own handoff blocks.

## 2. Medium findings

| Finding | Failure and cause | Exact replacement |
|---|---|---|
| **M1. The current installation cannot start.** Review base and summary. | The read-only installation check refused **two** changed files. The summary mentions only the new note. The other change is the review ruling’s renumbering. Both changes are already represented in the drafts or tables. I verified all 16 live inputs against the immediately preceding commit. | Base **old** `b64f98d2e92a71e600c7d11b7f029df9a0e5ba10` → **new** `5b8beebdb4f582b82dbcc069c84d87c21acc83c5`. Replace “The installation check stopped on the new note as intended” with “The installation check stopped on note 1383 and the renumbering to D4170. Both have been reconciled. Repeat the check against the updated base.” |
| **M2. Walkers receive conflicting instructions about returning reports.** Walk scripts §2, notes 1067, 1077, 1085, 1091 and 1177. | The new instruction requires the whole reply. A few lines later the same section requires a short summary. A resumed walker refused permission to write a file can still return only a summary, losing its findings. | **Old** “The report goes to a named file, and the hand-back message is a short summary.” → **New** “Return the whole report in the final reply. Also write it to the named file where permitted. The host saves the reply if necessary and verifies the saved report before counting it.” |
| **M3. Two planning checks arrive after the build.** Checklist steps 7–8, bug-check order §6, notes 1291 and 1303. | The checklist builds at step 7 and first directs the reader to these checks at step 8. The delayed-save note is also placed under replaced or split records. A new field added to unchanged records can miss the check entirely. | **Old** “For a replaced or split record … Include records adopted before the command, writes during delivery and later flushes.” → **New** “For any change to what is saved, before building, list and test writes inside the command, records adopted from before it, writes during delivery and later flushes. Await the final write. For a replaced or split record, also save twice through every holder of its old address.” In checklist step 6 add “Before building, open §6’s saved-write and wait/reload checks where applicable. Put the required tables in the builder’s brief.” |
| **M4. The guide drops the stopping point for repeated fix reviews.** Bug-check order §5, notes 1204 and 1279. | The removed wording set an approximate three-round limit. D4128 changes who reads fixes and when a recurring fault requires a redesign. It does not abolish the need for a stopping decision. Four rounds finding progressively smaller issues can again continue without a decision. | **Old** “Record the last round and any residue.” → **New** “Plan a stopping point, normally about three fix rounds. At that point record what remains, what must be fixed, what can be filed and what must stay unchanged until proved. Keep every required final read under D4128. A recurring fault or Fable’s design objection triggers a fresh rethink immediately.” |
| **M5. Note 1066 is only partly covered.** Walk scripts §1, disposition 1066. | The existing guide makes the build **folder** configurable. The note describes a fixed build **name**. A walker can follow the draft and still need to edit its script after every rebuild. | **Old** “takes its build folder and its picture folder from settings from its first line” → **New** “takes its build folder, expected bundle name and picture folder from the round’s settings. Never hard-code a bundle name. On mismatch print both names and stop.” Change 1066 from “already reflected” to “draft”. |
| **M6. Note 1335 is only partly covered.** Codex guide, launch step 4. | The build instructions correctly pass a long order through a file. The reader recipe still passes its prompt as a command argument. A generated reader brief can exceed the same Windows limit. Note 1345’s local read-back proves the file was saved, not that the reader received its end. | **Old** `"<prompt>" < /dev/null` → **New** `- < "<brief-file>"`. Add “For a new generated-brief route, verify once that the reader received identifying text from both the beginning and the end.” Change 1335 to “draft”. |
| **M7. The overnight allowance rule omits the scheduled account change.** Overnight Part 2. | D3451 narrowed D3191. A run crossing Thursday 19:00 with 80% used would keep working under this wording despite the required handoff. | **Old** “There, or with no room, stop saved and pushed for the account handoff (D1415, D3191).” → **New** “At about 98%, with no room for the next step, or at the scheduled account change, stop at the last finished step, save, push and hand over. Never postpone the scheduled change to use the remaining allowance (D1415, D3191, D3451).” |
| **M8. The proposed waiting check mixes two different events.** Backlog addition for note 1253, CHECK-TOOLS-HARDEN (y). | The existing item waits for production deployment after a merge. The note concerns a branch push before a merge. A branch following the existing requirement would wait for a production deployment that cannot happen under D3355. | **Old** “Wait for the expected runs on the actual pushed revision.” → **New** “Give the wait two modes. After a branch push, wait for that revision’s expected checks, diagnose missing runs and merge conflicts, and require no production deployment. After a live merge, also apply the shipping rules for the live links, deployment and permitted skips.” |

## 3. Low findings

### L1. The status checker silently excludes an unsupported status

The weekly review says every status other than ACTIONED or DECLINED remains open. The checker additionally accepts CLOSED.

I supplied a synthetic additional note marked CLOSED in memory. The checker accepted 281 headings while continuing to report only 213 open notes, without requiring a disposition for the additional note.

**Old**

`/^(ACTIONED|DECLINED|CLOSED)\b/`

**New**

`/^(ACTIONED|DECLINED)\b/`

Report unexpected status words so the host can settle them. None of the present 280 entries needs correction for this.

### L2. The file-coverage lesson loses its most important qualification

Gates and deploy, note 1283.

The note’s second occurrence established that even a complete filename can falsely match another folder or a historical note.

**Old**

> “Test overlapping names.”

**New**

> “For a coverage list match the exact path within the entry meant to record it. Test overlapping names, identical names in different folders and names appearing only in historical notes.”

### L3. The drawing guide does not explicitly prohibit the failed publishing technique

Mock-ups, note 1081.

A switch can work locally while the published page refuses a stylesheet added by script. The draft’s instruction tests the switch but leaves the original construction possible.

**Old**

> “links open separately and switches work with styles defined in the page.”

**New**

> “Picture links open separately. Keep styles in the page and switch classes or variables only. Check that no script adds a stylesheet and test every switch on the served page.”

### L4. The rule for deliberately breaking tests repeats existing instructions

Walk scripts §9, notes 1271 and 1331.

Immediately below the addition, the guide already requires an unbroken starting run, the correct assertion to fail, exact restoration and separate checks for layered guards. The two following paragraphs explain those requirements more precisely.

**Old**

> “Use the actual project runner and options. Start green, break each layer alone and require the right assertion to fail. A hidden backstop needs a direct test. Restore in a finally step and compare bytes.”

**New**

> “Use the project’s actual runner and options. Give a hidden backstop a direct test. Restore in a finally step and verify the original bytes.”

Keep the existing detailed paragraphs. The repeated rules do not need a second abbreviated version.

## 4. Removed safeguards

I read **all 99 removed lines**.

| Guide | Removed lines | Conclusion |
|---|---:|---|
| Superpowers register | 2 | Refresh instructions correctly extend to change 10. |
| Mock-ups | 1 | Reusing the app’s actual appearance remains required. |
| Overnight | 17 | Mandatory designers, walkers, readers, picture retention and saved progress survive. Correct M7. |
| Session handoff | 9 | The new preview provider, notes-only rules and working-copy location follow the newer rulings. The distinction between unfinished work and work awaiting approval remains supported by shipping rules. |
| Bug-check checklist | 4 | Reader independence survives with the required medium-risk exception. |
| Bug-check order | 37 | Most changes correctly replace obsolete staffing rules. Restore the stopping decision in M4. |
| Codex guide | 22 | The newer model assignments are justified. Restore the explicit report-opening requirement in H2. The rules-loader requirement survives elsewhere in the guide and D3942. |
| Design practices | 6 | Removing new spoken-output work follows D3071. Existing words and keyboard operation remain protected. |
| Gates and deploy | 1 | Correct under D2752. The walk scripts are excluded from the code checker. |

The other five drafts remove no lines.

The remaining old staffing examples are lengthy, but the new precedence instruction makes them historical where they differ. Their wider cleanup is already filed. I would leave that separate.

## 5. Dispositions outside the drafts

I checked every closing and already-covered row, plus eleven backlog rows.

| Disposition | Notes | Result |
|---|---|---|
| Already reflected | 120, 122 | Correct. Both remain open under D73. |
| Already reflected | 984, 1053, 1068, 1070, 1089, 1202, 1258, 1285 | Supported by the cited rules, guides or working checks. |
| Already reflected | 1066, 1335 | Reclassify as drafts under M5 and M6. |
| Close | 986, 1075, 1099, 1146, 1168, 1272, 1279 | The proposed closures are reasonable. Keep M4’s stopping safeguard without adopting note 1279’s automatic demotion of smaller findings. |
| Backlog | 1022, 1095, 1117, 1142, 1163, 1241, 1276, 1304, 1323, 1383 | Appropriate existing jobs or clearly identified extensions. |
| Backlog | 1253 | Correct subject, but separate branch and live waits as in M8. |

The backlog really is at **3,820 of 3,820 lines**. The linked-brief fallback is appropriate.

After moving 1066 and 1335, the proposed totals would be **164 draft, 10 already reflected, 30 backlog, seven close and two awaiting decisions**. Regenerate the statuses and summary together.

## 6. Installation check

| Check | Result |
|---|---|
| All 280 headings accounted for | Pass |
| All 213 unresolved notes have exactly one disposition and proposed status | Pass |
| Sixteen missing statuses included | Pass |
| All 14 draft files reproduced by the supplied changes | Pass |
| Simulated status update changes only status fields | Pass |
| Notes left open are exactly 120, 122, 1184 and 1351 | Pass |
| Changed live files refused | Pass — two detected |
| Named destinations only | Pass on inspection — 14 guides, log, review date and the named backup |
| Interrupted or concurrent writes protected | **Fail — H1** |

I did not run installation or rehearsal. Both would change files. The failure cases were exercised in memory, without writing to the checkout.

## 7. The two questions

**Q1 is genuinely yours.** An additional independent check changes the established review arrangement. I agree with recommendation A. The example is relevant and the additional wait is disclosed.

I would make the scope clearer.

> **1. Sometimes your answers change an important plan after both readers have finished. Should one fresh reader check just those changes before building?**
>
> A. Yes. Check the changes against my answers and the rest of the plan. Recommended.  
> B. Keep the existing single review round and let the planner check the changes.

**Q2 is also yours.** It changes when a decision becomes a complete standing rule. The mechanics of making it faster remain the agents’ responsibility.

I agree with recommendation B. The current alternative A should explain what happens if the discussion stops halfway.

> **2. When you answer several questions together, should we finish recording each decision before moving on?**
>
> A. Save my exact answers immediately and finish writing the rules together afterwards. If we stop halfway, unfinished rules must be completed before work uses them.  
> B. Finish recording each decision immediately, even if that takes several minutes. Recommended.

Keep the technical notes addressed to the host separate from the questions shown to the owner.

## Review coverage

**Draft notes opened and compared:** 982–983, 985, 987–989, 991–992, 995–1003, 1005–1008, 1012, 1018–1019, 1024, 1027, 1029, 1040–1042, 1051–1052, 1054, 1058–1063, 1065, 1067, 1069, 1076–1077, 1079, 1081, 1083, 1085, 1090–1093, 1096, 1100–1102, 1105–1106, 1108, 1113–1116, 1118–1120, 1122, 1124–1125, 1128, 1130–1132, 1134, 1138, 1140–1141, 1147, 1149–1150, 1152, 1154–1155, 1158, 1161–1162, 1165, 1167, 1169–1171, 1174, 1177, 1179, 1182–1183, 1185, 1189–1190, 1192–1193, 1200–1201, 1203–1204, 1210, 1215–1216, 1219, 1231, 1235–1236, 1239, 1243–1246, 1251–1252, 1254–1256, 1262, 1265, 1268–1269, 1271, 1277, 1281, 1283–1284, 1291–1292, 1299–1303, 1311, 1313, 1321–1322, 1324–1326, 1328–1332, 1334, 1336–1337, 1342–1346, 1349–1350, 1366 and 1382. I read the proposed improvements across the draft set, with detailed incident reads on the sampled and disputed cases.

**Non-draft notes:** All entries listed in section 5, plus questions 1184 and 1351.

**Files opened or searched:**

- The observation log and all five review documents, the recorded base, backlog additions and both installation scripts.
- All fourteen drafted guides and their live counterparts — both vendoring registers, mock-ups, executing plans, overnight, session handoff, weekly review, bug-check checklist and order, Codex guide, design practices, document budget, gates and deploy, and walk scripts.
- The handoff, project guide, relevant full-guide sections, standing rule files, executor and interface rules, all nine rulings areas and their full-row sources, decisions archive, current and archived backlog, shipping steps and the supplementary working rules.
- The task-observer skill and short form, Impeccable setup, and the eleven Superpowers guides named by the new register.
- The document and code-check scripts, held-test register, code-check configuration, relevant workflow definitions and the installed guard configuration.

**Walk:** None — read-only document review.  
**Rulings:** None this session.  
**Files changed:** None.

**VERDICT — REVISE. Fix H1 and H2 before installation, reconcile the base, and correct the listed guide and disposition gaps before approval.**