# Red-team read of the leave-kinds plan — Astra (gpt-6-astra, high), 4 Dec 26

Read blind to the fresh Opus's read, on the branch head (commit a2350d460), read only; brief: below the report. Saved by chat 254.

**The plan needs revision before building. I found six gaps, ranked below.** This session cannot write files, so this is the complete report in the requested fallback form.

These are findings against the proposed changes, based on the current code and the full relevant ruling rows. They concern records created after the build; none depends solely on old demo data.

1. **P1 — Different named Other leaves can join and lose one name.**  
   **Plan:** §3, §4.7, §5 step 5, §7.

   **Failure:** Place “Study leave” on Monday and “Exam leave” on Tuesday for the same person, with otherwise matching details. Approving both together can turn them into one two-day Input carrying the first name. Approving Monday first and Tuesday later can extend Monday’s Input and discard Tuesday’s name instead.

   **Cause:** There are three separate comparisons to update:
   - [`store.ts`, `reqRunKey`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/state/store.ts:3667) groups neighbouring requests by code, state, remarks, till and documents.
   - [`sync.ts`, `doorApprove`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/sync.ts:705) builds approval runs using another comparison without a title.
   - The same function’s `same` predicate joins new approvals to neighbouring approved Inputs without comparing titles. The merged record copies the kept neighbour.

   Adding `title` to `requestWords` does not change these comparisons. Under D3227, the typed name identifies the otherwise unnamed leave.

   **Exact plan fix:** Add all three comparisons to §3 and step 5. Require matching normalised OTL names before requests act as one run or approvals join. Preserve existing same-name joining. Add tests for different names approved together, approved separately, and a new approval bridging two neighbours; verify saved records, displayed names and Undo. Include one adjacent-different-names walk.

2. **P1 — The saved-request reader drops the proposed title.**  
   **Plan:** §4.7, §5 step 5, §7.

   **Failure:** Create a named OTL bid, save it and reload. With the additions named in the plan but no reader change, the request returns without its name. Approval then either refuses the previously valid bid or creates nameless leave, depending on the new approval guard.

   **Cause:** [`warrecs.ts`, `readRecBody`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/engine/warrecs.ts:348) reconstructs request records field by field. It copies remarks, till, documents and stamps, but not `title`. [`store.ts`, `readWorldRows`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/state/store.ts:948) uses this reader for stored request rows. Extending the TypeScript record and `requestWords` is insufficient.

   A read-only probe confirmed that the current reader drops an added title from an otherwise valid request. OTL itself is not registered yet; this establishes the missing field-reading path.

   **Exact plan fix:** Explicitly add request-title decoding and normalisation to step 5, in the same change that enables OTL. Add a real stored-row round trip: create named bid → save → reload → inspect name → approve → inspect Input. Also test put-back followed by reload and the relevant Undo/Redo restoration paths. This is future-data preservation, not a D56 migration request.

3. **P2 — The counting decision introduces an exception to “every day” that needs the owner’s answer.**  
   **Plan:** §4.4, §8.

   **Failure:** On Saturday, file CCL from 08:00–11:00 and EL from 11:00–12:00. They do not overlap. EL alone costs half a day under the proposed rule. With the CCL beside it, the proposed calculation charges neither: the longer CCL wins the morning, then the weekend filter removes its charge. Adding free CCL therefore removes EL’s charge from Days taken and a tracked balance.

   **Cause:** [`dayview.ts`, `payerFor` and `dayView`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/engine/dayview.ts:315) choose one payer for each half before `chargedDays` applies the weekend rule. The losing EL contribution is no longer among the charges to retain.

   The plan acknowledges this outcome and proposes pinning it in a test. That makes it a deliberate product exception, not an unnoticed implementation detail. D3207 says EL counts every day it is on; it does not settle this mixed-kind exception. D3031 also leaves shared-hours counting partly open.

   **Exact plan fix:** Add this concrete example to §8 before step 3: should the morning cost zero, or should EL still cost 0.5? Recommend considering eligible every-day kinds before selecting the weekend payer, while retaining the one-charge-per-half limit. Fable should revise §4.4 around the answer. Test both Days taken and a tracked balance, including reversed record order and tied durations.

4. **P2 — A second kind-colour map is missed; extending the person-window list can crash that window.**  
   **Plan:** §3, §4.1, §5 steps 2 and 6.

   **Failure:** Step 2 extends or derives `PersonWindow.OTHER` to include MRL and the other new kinds. Opening a person’s window then reaches the first new tile and throws instead of displaying the window.

   **Cause:** [`PersonWindow.tsx`, local `KIND` and `Kb`](/C:/Users/User/projects/Raptor/raptor-port/src/leavewar/ui/PersonWindow.tsx:45) contains a separate colour map holding only the existing kinds. `Kb` destructures `KIND[k]` without a fallback. Every item in `OTHER` renders through `Kb`. Updating the catalogue’s `KIND` does not update this local map.

   **Exact plan fix:** Name this second map separately in §3 and §4.1. Derive or extend it in the same step that extends `OTHER`, rather than leaving it until the later screen work. Add a render check for the complete person window with every new kind, including a person with no typed balances, and a browser walk confirming the window opens.

5. **P2 — Editing-form validation does not reach the member’s commit gate automatically.**  
   **Plan:** §2, §4.7, §5 step 5.

   **Failure:** After OTL is registered, a direct member command can create an otherwise permitted own Input or request with a blank OTL name unless the command validators explicitly enforce the new requirement. Guarding the editing form alone leaves that route open.

   **Cause:** §4.7 says the shared save, `commitInputEdit`, covers “and so the member’s commit gate.” These are separate paths:
   - [`inputedit.tsx`, `commitNewInput`](/C:/Users/User/projects/Raptor/raptor-port/src/ui/inputedit.tsx:1180) is also separate from `commitInputEdit`.
   - [`perms.ts`, `inputBreach`](/C:/Users/User/projects/Raptor/raptor-port/src/state/perms.ts:1053) validates member Input commands without calling the editing form.
   - The `lw.cell` command branch validates request changes separately.

   The plan already intends a forged-member test; that intention is correct, but the implementation dependency it describes is false.

   **Exact plan fix:** Replace “and so” with explicit work for create, edit, Input-command validation and request-command validation, using the shared required-name predicate. Keep approval validation too. Specify direct command tests for missing, whitespace-only, “OTL” and “Other leave” names, plus a valid name. Preserve the existing rules for vouched Undo/Redo.

6. **P2 — Changing away from OTL does not always clear its name.**  
   **Plan:** §2, §4.7, §5 step 5, §8 Q6.

   **Failure:** Change OTL “Study leave” to Course or Duty. Following the stated reliance on `titleOf`, the saved commitment retains “Study leave”, contrary to the plan’s promise that changing away from OTL drops its name.

   **Cause:** [`inputs.ts`, `titleOf`](/C:/Users/User/projects/Raptor/raptor-port/src/engine/inputs.ts:963) checks only the destination kind. Course, Duty and other commitments already take titles. [`InputWindow.tsx`, type-change handler](/C:/Users/User/projects/Raptor/raptor-port/src/ui/InputWindow.tsx:963) likewise keeps the draft title whenever the destination accepts one, and `commitInputEdit` preserves it. Neither detects the transition out of OTL.

   **Exact plan fix:** Correct §2’s claim and explicitly handle the source-to-destination transition in step 5. If the intended rule remains “drop the OTL name whenever leaving OTL,” implement and test that rule for both OTL → LL and OTL → Course/Duty, including Undo. Keep ordinary commitment-to-commitment title behaviour unchanged. Q6 should not justify the rule by saying only OTL has a title; it is only the *leave* kind that has one.

Coverage of the six requested categories:

| Category | Result |
|---|---|
| Code contradicts §2 or §4 | Findings 5 and 6 |
| Missing roll-call entries | Findings 1, 2 and 4 |
| Unsafe build order | Finding 4; reader and validation changes in 2 and 5 must accompany OTL registration |
| Unnamed record, balance or permission effects | Findings 1, 2, 3, 5 and 6. No additional independent OIL or published-schedule finding |
| Owner choice missing from §8 | Finding 3 |
| Missing risky tests or walks | Specific additions above, especially distinct-name joins and saved-request reloads |

Verification was first-hand code inspection plus two small in-memory probes: request-field reading and shared-half payer selection. I did not run the full suite or browser walks. I did not inspect the other independent reader’s report.

Summary: Six findings; revise the plan before building, especially the two paths that can lose an Other leave’s name.  
Rulings: none this session. Read-only review; no files changed, no commits made, and the report is printed here because file writing is unavailable.
## The brief

RED-TEAM READ OF A BUILD PLAN — read only, change no file, commit nothing.

Repo: C:\Users\User\projects\Raptor (the TALON app, in raptor-port/). The plan: raptor-port/docs/superpowers/plans/2026-12-04-leave-kinds-plan.md — new kinds of leave (MRL, MAT, NPM, SPL, ADL, Other leave/OTL) across the whole app, per-kind day counting, balances "on trust" with clear-to-stop-tracking, Other leave's required typed name, standby rules. Drafted by Opus, revised by a fresh Fable (its §10a). You are one of two independent red-team readers; you have not seen the other's read and will not.

The owner's rulings it builds are listed in its §1; read each full row before judging a point: in a shell, grep -h -E '^\| D(3200|3201|3202|3203|3204|3205|3206|3207|3208|3209|3210|3211|3212|3213|3214|3227|3229|3230|3231|716|717|2746|1489|3037) \|' .claude/decisions-full/*.md . Also read .claude/rules/decisions/leave-war.md and .claude/rules/seams/leave-war.md (the Leave War's architecture: one absence record = the Input; the war stores only its own records).

Check the plan against the CODE, first-hand (raptor-port/src: engine/inputs.ts, engine/validate.ts, leavewar/engine/charge.ts, leaveyear.ts, codes.ts, counters.ts, dayview.ts, warrecs.ts, leavewar/state/store.ts, state/perms.ts, state/changelines.ts, leavewar/absences.ts, leavewar/sync.ts, leavewar/ui/*). Look for:
1. A fact in §2 or a decision in §4 that the code contradicts.
2. A place a leave kind is listed, drawn or decided that the roll-call (§3) misses (search the code for 'FCL', 'CCL', "'EL'").
3. A step whose order is unsafe (something used before it exists; a state where data could be saved wrongly between steps).
4. Anything that could change a saved record, a balance, OIL, what a published schedule shows, or a permission in a way the plan does not name or test.
5. A choice that is the owner's (what he sees, a product meaning, a reading of his words) that the plan decides instead of asking him in §8.
6. Missing tests or walk scenarios for a risky behaviour.

NOT a finding: a problem that lives only in data already stored (the store is demo data, cleared before the database step — D56) while the code is right going forward. Style or wording preferences are not findings.

Each finding: its place in the plan (section), the concrete failure (inputs → wrong result), its cause (file and function), and the exact fix to the plan. Rank most serious first. If you find nothing in a category, say so. Write your whole report to the file named at the end of this brief, and end with a two-line summary.
