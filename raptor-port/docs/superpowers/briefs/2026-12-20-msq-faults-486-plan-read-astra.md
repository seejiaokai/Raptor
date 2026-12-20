<!-- Chat 486: Astra's blind challenge of the plan, 20 Dec 26, as handed back -->

# Chat 486 — independent plan review

**Verdict — change the plan before building.**

The proposed fix for filing on the wrong squadron is sound. The three places chosen for the crew-list change are also right. I found five gaps that can leave a published day looking changed, hide a question someone can answer, or offer one he cannot answer.

These are findings from reading the code. I have not run the tests or reproduced them in a browser.

## Must change before building

### 1. Task 4 can change who earns OIL, or carry an existing OIL fault into three more places

**Example**

1. Rocky is posted out as SANS from Monday 13 July.
2. On Wednesday 15 July, an admin takes his SANS tick off by hand. He is an ordinary pilot again.
3. On Saturday 18 July, he is free and earns OIL behind ALL AVAIL. Publish that day.
4. Archive him on Monday 20 July.
5. Restore him with a new joining date of Wednesday 22 July.

Saturday belongs to his first stint. He was neither away nor SANS that Saturday.

Today, archiving him can make Saturday read pending. Publishing an unrelated amendment can then take away his OIL. After restoration, the proposed crew rule can also leave him out of Saturday's crew lists, free crew and CUR CK.

**Cause.** `leavewar/sync.ts` — `archivePerson` saves the whole period from the SANS posting to the archive in `sanPo`. `leavewar/state/store.ts` — `stintClosed` and `stintOpened` leave his old stint ending on 12 July. In `availableFor`, `flewAsSans` counts that saved period only when `sansWithUs` is true. His manual untick makes it false on Saturday.

There is already an expected-failure test for the archive half in `leavewar/allavail-sans-posted.test.ts`, under `[FABLE-READ-FAULTS] (m)`. The plan does not account for it.

That leaves the builder two different instructions:

- Moving the existing condition exactly preserves the OIL fault and spreads the wrong answer to the new readers.
- Treating the saved period as membership independently of the SANS tick changes the existing OIL answer, against Task 4's promise of equivalence.

The proposed agreement test could pass while both readers give the wrong answer.

**Change the plan.** Add this sequence to Task 4 before extraction. Check the actual people behind ALL AVAIL, pending changes, earned OIL and the restored man's earlier crew choices. Separate the existing behaviour from the correction. The correction needs an explicit decision about how to count ordinary days inside that saved period, alongside the outstanding Leave War decision. Do not quietly change the archive or restore machinery belonging to chat 485.

D327 protects Saturday's crowd. D2328 requires the crew readers to judge Saturday by Saturday.

### 2. Task 7 can leave the same published day with two answers about OIL

This goes further than the plan's warning that the SANS reader still uses the loaded war.

**Example A — a published day wrongly reads pending**

1. On Wednesday 15 July, Kestrel saves Osprey's 149 SANS posting from Friday 17 July.
2. Osprey is named on a Saturday 18 July briefing. Publish Saturday before Friday arrives.
3. Hunter views 149's schedule while his 142 war remains loaded.

The proposed membership check can correctly retain Osprey. The separate check of his SANS status can still say he is an ordinary pilot. The published record says SANS. Comparing the two can raise a pending change despite nobody changing Saturday.

**Example B — the wrong man is left out of ALL AVAIL**

1. On 15 July, save Ranger's 142 SANS posting for 17 July.
2. Then move him to 149 from 16 July. He has no SANS posting there.
3. On 18 July, leave him free and unnamed behind 149's ALL AVAIL.
4. Compare 149's own reading with the reading made while 142's war is loaded.

The old 142 posting can still make him SANS in the second reading. Because he is unnamed, that reading drops him from the crowd.

**Cause.** `leavewar/sync.ts` — `sansAheadOf` reads the loaded war. `engine/people.ts` — `sansOnP` consults that hook. `availableFor` combines its answer with the separately calculated posting ahead. A correct answer from 149 cannot cancel an incorrect positive answer from 142.

Separately, `engine/publish.ts` — `attrsOf`, `peopleAttrsNow` and `warnDelta` compare the man's SANS status with the published one. Changing the membership reader alone does not correct that comparison.

**Change the plan.** Resolve a posting ahead against the man's squadron on the day being judged. Use that same posting for the membership and dated SANS answers. Preserve the existing behaviour of questions genuinely asking about today.

Move Task 7's failing test **before** the change to Task 4. Include both examples, with and without a named commitment. Compare the crowd, SANS status, published record and pending count. A test comparing crew-list membership alone will miss both failures.

I have not established that merely viewing the other squadron permanently removes a signature or changes saved OIL. The disagreement in the calculation itself is enough to reject the proposed assurance.

### 3. Task 2 matches the right duty on the wrong day

**Example**

1. Ranger files his own duty for Wednesday 15 and Thursday 16 July.
2. Wednesday becomes a 142 holiday while he is a member. He has no scheduler's holiday notice for it.
3. He becomes an admin with Plan of 149. His move to 149 is saved for Thursday.
4. A 149 holiday covering both Wednesday and Thursday is saved. He receives its notice.
5. He taps the bell on Wednesday.

His first unanswered question is Wednesday's. The 149 list contains his duty **for Thursday only**.

The proposed test finds the duty's identifier on that list and diverts the tap. Wednesday's question remains hidden behind a list that cannot answer Wednesday.

**Cause.** `leavewar/sync.ts` — `oilOpenOn` already returns the precise unanswered days belonging to each squadron. `oilPendingFor` returns the first unanswered day. Task 2's proposed `bellTap` check throws away the list's day information.

**Change the plan.** Match both the duty and the unanswered day.

```ts
.some(o => o.iid === h.iid && o.days.includes(h.iso))
```

Keep searching other notices after a mismatch.

Also change `ui/topstate.ts` — `oilTap` and its `oilStill` check. They currently remember only the duty. If Wednesday is answered while the tap waits for a Discard decision, Thursday can take its place without the holiday diversion being reconsidered.

Bind the waiting tap to the original duty and day. Recheck both its unanswered state and its holiday coverage before opening.

Test both orders of the notices, and each day answered first.

### 4. The bell can find a genuine question that the window then cannot ask

**Example**

1. Hunter has Plan of 149. He files a Friday 17 July duty for two 142 men, with the man staying in 142 first and Ranger second.
2. Ranger moves to 149 from Thursday 16 July.
3. Friday becomes a holiday in 149 alone. Hunter has no live 149 holiday line, for example because he has switched off that squadron's lines.
4. Hunter taps his bell.

The shared duty qualifies for an OIL question. Hunter still has permission to answer it. The proposed bell opens the correct input, but the question can disappear when the window opens.

Reverse the two men's order and the question can appear.

**Cause.** `leavewar/sync.ts` — `oilPendingFor` and `oilAskPlan` judge the complete input. `ui/InputWindow.tsx` consumes the bell's request through `draftOf` and `oilGate` in `ui/inputedit.tsx`. `draftOf` takes the leading person. `oilGate` constructs its holiday calculation from that person alone, losing the other people and the saved squadron of a placeholder input.

The existing bell tests stop at the request to open the window. They do not prove the question appeared.

**Change the plan.** Extend roll-call B through the actual question and its Save. Calculate the question using the saved input's complete people and squadron information, with the proposed dates and hours where those are being edited.

Check the related calls in `ui/InputsPage.tsx` — `reviseOil`, and `ui/inputedit.tsx` — `askOilIfPending`. Include a two-day duty with one existing answer and prove that answering the other day preserves it.

A mounted-window test should press the bell, see the correct date, answer it and inspect the saved answer. Test both orders of the men and an ALL AVAIL filing.

### 5. Task 3 can silence the direct question while the holiday list still offers the same forbidden answer

**Example**

1. Hunter files a Friday duty for two 142 pilots while he also has Plan of 149.
2. One pilot moves to 149 before Friday.
3. Hunter loses Plan of 149.
4. Friday becomes a 142 holiday. There is also a separate duty belonging entirely to 142.
5. Hunter opens his legitimate 142 holiday notice and presses **Yes to all**.

Task 3 correctly removes the shared duty from his direct questions. The 142 holiday list still offers it, because one pilot belongs to 142. Saving the batch can then be refused, including the answer Hunter was entitled to give for the entirely 142 duty.

**Cause.**

- `leavewar/sync.ts` — `oilOpenOn` asks whether the duty belongs on the squadron's list that day.
- `ui/oilday.ts` — `adminOfList` and `saveOilDay` check authority over the list's squadron.
- `state/perms.ts` — `inputUnitViolation` checks authority across the whole changed input.
- `ui/inputedit.tsx` — `oilSignDay` and `state/inputsqn.ts` — `foreignInput` also use weaker tests than that final check.

Roll-call B marks these roads as covered. They are not.

**Change the plan.** Give all the places offering an answer the same permission check. Apply it when drawing the holiday list, deciding whether a notice can lead to an answer, offering the individual button and saving.

Keep the underlying count of unanswered work available to the scheduler who can actually answer it. Preserve the moved man's own-input exception. Do not grant wider editing rights to make the batch save pass.

Test loss of Plan before and after the holiday, Plan reduced to View, Plan restored, a move, loss of master admin, and the member view. Include an allowed and a disallowed duty in the same list.

## Worth changing

### 6. A sign-off waiting behind the OIL list can admit someone who has since left

Select Ranger for Saturday's CUR CK while a question is outstanding. Leave the OIL list open. Change his departure to Friday while the list stands, then press Later or Save.

Saturday's fresh choices should now exclude him. The held choice can still be written, even though it was never a completed signature.

**Cause.** `ui/oilsign.ts` — `signPick`, `holdStands`, `holdLater`, `holdSave` and `writeSign`. The held choice checks the day, squadron and plan. It does not recheck the person's eligibility. `engine/publish.ts` — `setSign` writes the name, and the existing-signature exception can subsequently keep it offered.

**Change the plan.** Add this writer to roll-call C. Recheck a held new choice against the current eligible choices before writing it, without passing it as an existing signature. Test both Save and Later. Preserve a genuinely completed signature.

I confirmed the missing check in the code. I did not establish which screen changes are reachable while that particular list is open.

### 7. The published-day promise needs narrower wording

The plan should distinguish three cases.

| Change | Expected result |
|---|---|
| Correcting the live crew-choice list alone | The published list stays frozen. No pending change from that list alone. |
| Archiving someone who was only behind ALL AVAIL on an earlier day | His earlier crowd stays intact. No pending change for that archive. |
| A genuine change to who is behind a placeholder, or archiving somebody named on the published programme | The applicable pending change remains. |

D44 explicitly requires pending when the live crowd legitimately changes. D327 explicitly preserves D321's distinction for someone named on the programme. D45's original signature rule was superseded by D103.

**Change the plan.** Separate those examples in the acceptance tests. Test a previously given signature on a day with no independent reason to go pending.

The plan's reading that an archived man disappears from every historical **crew-choice** list also needs to be identified as an exception to the brief's instruction to judge people by their stints. D327 settles the crowd. It does not settle that separate choice list.

### 8. The moved-man test does not exercise the old-squadron exception

The existing R3-1 test files Ranger's duty for 18 July, then moves him to 149 effective 16 July. On the duty date he already belongs to 149.

That test can pass even if a moved man loses the ability to answer an old 142 duty.

**Change the plan.** Give him an unanswered 142 duty on 15 July, move him from 16 July, then answer the earlier duty from 149 with no remaining right in 142. Verify the saved answer and the extinguished question. Keep the existing future-duty case too.

## Notes on the first tests

| Test | Would it fail today for the intended reason? | What it can miss |
|---|---|---|
| **R1-2** | Yes, by inspection. The first live notice can choose 142. | Removing the guessing alone can make it pass because the page is already 149. Assert the filing's squadron immediately, change the page before opening, and check the precise answers through Undo and Redo. |
| **R3-1** | Yes, for withdrawn Plan and View. | Suppressing every shared question would also pass its negative cases. Add positive shared, restored-right and genuine old-squadron cases. |
| **R3-5** | Yes, for the unrelated notice. | It checks which window was requested. It does not check the duty's individual days or the question actually displayed. |
| **R6-4** | Yes, for the three men before joining. | Both supposed screens call the same list builder with different options. Add the selected-seat case, Personnel, a later week and checks after the relevant screen redraw. |
| **R6-3** | The existing failure is the old expectation overturned by D4247. The new crew assertions should fail today. | Keep the checks that the posting is still waiting, including after signing in again. Repeat the crew and CUR CK checks after release, as well as proving the posting runs once. |
| **Task 4** | Its first test is deliberately green. | Comparing the old answer with the new one cannot establish that either is right. Add the independently expected examples above. |
| **Task 5** | A missing import initially proves only that the new function does not exist. | Establish the unchanged fallback first, then make installation of the membership check fail behaviourally. |
| **Task 7** | Too late in the proposed order. | Task 4 already changes the foreign-squadron answer. Establish its failing examples first. |

Two smaller corrections:

- In Task 1c, `openNotice` reads `span.u`. The fallback must supply `u`, or the final list must explicitly take `hol.u ?? n.u`. Adding a property named `unit` to the fallback alone achieves nothing.
- Task 1d's source check must distinguish production openers from `test-support/msq-guard-testkit.ts`, which deliberately constructs a list without a squadron.

D4082 also asks for a short reason for each task's review decision. Task 5 is a dependency of Task 6. Give it a review decision explicitly.

## What I checked and found sound

**Roll-call A.** I found the same five production openers of the consolidated OIL list. Capturing the filing's squadron before the deferred opening and removing the notice guess is the right repair. The existing Save, Undo and Redo paths follow the records actually changed.

**Roll-call B.** The four direct readers of `oilPendingFor` are accounted for. Continuing past a holiday notice that fails the coverage check is right. The proposed additional permission check is sound for the direct shared-input question, provided the existing member filing restrictions and the sole named person's exception remain.

In particular, I found no reason to withdraw a moved person's own one-man question, or to give a merely named participant the right to answer a shared duty. A master admin with authority throughout retains the question. The member view must continue to respect the members' filing switch and who added the people.

**Roll-call C.** The proposed three entry points for fresh crew choices are right. Keeping the general roster unchanged protects sign-in, Quals and the separate filing questions. Keeping placeholders, the unwired-engine fallback, ground crew's separate treatment and existing signatures is sensible.

The normal date checks cover joining, ordinary departures set ahead, held departures and genuine gaps between stints. A SANS posting alone must leave membership open. Being planned remains a separate condition for that man's inclusion behind ALL AVAIL.

I also checked the published roster and Insights paths. The frozen roster itself is not compared for pending. Correcting the working roster alone should therefore leave the issued roster unchanged.

The host's decisions to defer drops, typed names, the SANS filing display and the unresolved additional signers can stand independently of these findings.

## What I did not check

- No tests run, browser opened, server started or live screen inspected.
- No proof of repaint behaviour, touch or drag behaviour, or timing across midnight in the running app.
- No performance measurement or full-suite result.
- No check against chat 485's eventual combined changes.
- No scenario reports or other reader's output consulted.

I have excluded failures depending solely on old practice data. The examples above can be created through new postings, moves, filings and changes of access.

**Recommendation:** return Tasks 2, 3, 4 and 7 for revision before authorising the build. Task 1 can retain its proposed design with the test and fallback corrections above.

No files changed. Nothing committed or pushed.

Rulings: none made.