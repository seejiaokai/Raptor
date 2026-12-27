# Chat 507 — independent challenge

**Verdict — change the design before building.** The permission in A is too wide in some cases and still leaves people unasked in others. B can take away a member’s right to withdraw. D stops at opening the window. E needs a different design.

I would settle those four before starting the build. C can proceed independently.

| Part | Verdict | Main reason |
|---|---|---|
| A | **Wrong** | A date has one saved answer for everyone. Permission for one squadron can therefore determine another’s answer. |
| B | **Change this** | The proposed calculation misses several ways of changing people and can invalidate a legitimate withdrawal. |
| C | **Sound** | Taking the earliest and latest successful filing dates cures row 7. |
| D | **Change this** | Finding the right unanswered day does not carry that day through to the saved answer. |
| E | **Wrong** | A holiday’s name and its former date range cannot reliably identify it. |
| F | **Change this** | The proposed fixes are largely right, with gaps in history, the holiday wording and the checks. |
| G | **Change this** | Some deferrals are justified. Row 17 survives the database move and affects the proposed fix itself. |

**Evidence labels:** **Read** means the behaviour follows directly from the code I inspected. **Reasoned** means a concrete sequence derived from that code and the proposed change. I ran nothing.

## Ranked findings

### 1. HIGH — A can give another squadron an answer nobody there gave

**Reasoned.** A shared Friday duty names Ranger of 142 and a man of 149.

1. Only 142 declares Friday a public holiday.
2. Hunter, with no Plan of 149, answers Yes under A.
3. Later, 149 declares the same Friday a public holiday.
4. The duty already carries Friday’s Yes. There is no outstanding question for 149, no holiday reminder for that duty and no reason to hold its sign-off.
5. When 149 publishes, that Yes is available as the default for its man too.

Repeat with No. Repeat with 142 subsequently withdrawing its holiday, leaving 149 as the only squadron with a holiday.

The saved answer contains a date and number. It contains no record of which squadron’s question Hunter answered.

**Where:** `leavewar/sync.ts` — `oilAskPlan`, `oilOpenOn`, `holidayTodo`; `engine/oilev.ts` — `projectOilInputs`, `claimDefault`, `oilEarnedWork`.

**Rulings:** D2195, D2206, D2262, D762. D762 establishes one answer for everyone. D2195 protects the independence of the holiday lists. The design needs to settle how those two work together when eligibility changes *after* an answer.

**Smallest cure:** Allow the unambiguous crossing of one man’s move. Hold the extension to mixed-squadron duties whose eligible squadrons can change until the owner settles whether an earlier answer carries over. If it must not carry over, retain enough information to recognise the change and ask again without disturbing issued copies.

**Missing test:** The three Friday sequences above, both Yes and No, including publication in each squadron, Undo and Redo.

### 2. HIGH — D finds the right day, then loses it

**Read.** The bell can identify Saturday as the outstanding day. `oilTap` eventually calls `setOilAsk(iid)`. The date has gone by the time the window asks the question.

The window constructs the whole plan. `OilConfirm.save` constructs answers for every date in that plan. Several save routes replace the entire saved answer map.

Take a Friday/Saturday duty. Friday already has Yes. Saturday needs an answer. Open Saturday through the bell and choose No. The proposed D still allows the question and save to include Friday.

With different rights on the two days, the same oversight can produce a question whose save is refused. A previously answered date outside the current plan can also disappear when the map is replaced.

**Where:** `ui/topstate.ts` — `bellTap`, `oilTap`; `ui/InputWindow.tsx` — opening effect around 405–418 and `saveNow`; `ui/OilConfirm.tsx` — `save`; `ui/inputedit.tsx` — `commitInput` around 2462; `ui/InputsPage.tsx` — `reviseOil`.

**Rulings:** D2262, D762, D2800, D2801, D2869, D2895.

**Smallest cure:** Carry the selected dates through opening, retry, question and save. Merge just those answers into the latest record. Keep changing an existing answer an explicit action. Check the dates and rights again immediately before saving.

**Missing test:** Extend row 8 through the actual question, answer, save and reload. Assert every untouched date, including an earlier signed day. Repeat after a delayed bell retry and with different rights on Friday and Saturday.

### 3. HIGH — A still confuses who must be told with who may answer

**Read.** A plain weekend shared between 142 and 149, with neither scheduler holding Plan of the other, remains an unanswered duty. Under the proposed interim rule both schedulers can still sign without seeing it.

D2800 describes exactly why that is wrong. A scheduler can leave the decision to management by choosing Later. The next sign-off must ask again.

The same issue affects the holiday maker’s list, the outstanding count, the note after restoring a plan and the list’s closing words.

**Where:** `ui/oilsign.ts` — `signAsks`; `ui/OilDayList.tsx` — `Body`, `footSaid`; `leavewar/sync.ts` — `holidayLeft`, `tellHoliday`; `ui/oilputback.ts` — `oilPutBackWatch`.

**Rulings:** D762, D781, D783, D2294 as narrowed by D2800, D2198, D2310.

**Smallest cure:** Use the squadron’s outstanding questions to decide whether to tell, count and hold. Use the reader’s rights to decide which answers they may give. Keep Later available. Exclude unanswered rows they cannot decide from Yes to all, No to all and Save. Draw any new explanation first under D1625.

**Missing test:** Two ordinary schedulers, neither holding the other’s Plan, followed by a qualified management signer. Every sign-off asks until answered. A permitted row saves beside a restricted one. Previously signed names stay.

**Holding “every squadron” is safe as a temporary restriction on writing. It is unsafe as a reason to hide the question.**

### 4. HIGH — A still misses a one-squadron question after a plan is restored

**Reasoned.** Ranger’s duty covers Thursday and Friday. He moves from 142 to 149 on Friday. Friday alone is a 149 holiday. The duty was removed when the holiday was declared. Loading Thursday’s published version in 142 puts the duty back.

`oilPutBackWatch` searches the wider date range but still asks for open days in the currently loaded squadron. Friday is excluded before permission is considered. Even a master admin can miss it.

**Where:** `ui/oilputback.ts` — `oilPutBackWatch`, particularly `openNow` at 46; `leavewar/sync.ts` — `oilOpenOn` at 1526.

**Rulings:** D862 explicitly covers an unanswered *different day* of a restored input. D865 extends that behaviour to switching plans. D2195 governs who receives the holiday information.

**Smallest cure:** Find the restored inputs first, inspect their outstanding dates across their span, then direct each question to the appropriate squadron and authorised audience. Respect the restriction on disclosing another squadron’s information.

**Missing test:** Load and Switch separately, both directions of movement, with an ordinary scheduler and a master admin.

### 5. HIGH — A’s exception needs a much tighter definition of an answer

**Read and reasoned.** `inputWhoProblem` is a reasonable common location for checking squadron rights. Its callers do not provide identical evidence, and a successful return there does not guarantee that another check will validate the answer.

In particular, the normal admin route does not depend on `inputBreach` validating every OIL amount.

| Case to challenge | What the design must require |
|---|---|
| A hand-made answer containing an unexpected value | An actual numeric No or the exact currently permitted Yes amount. |
| An ordinary working weekday inside the span | A real OIL question exists on that date. |
| An Off day | No holiday OIL. D21 settled this. |
| An impossible or unusually formatted date | A real, canonical calendar date within the actual input span. |
| An array, malformed map, missing key or removed answer | Validate the complete set of changed keys, including deletions. Reserve restoration for verified Undo or Redo. |
| A simultaneous change to people, their individual details, the stamp, documents or scheduler marks | Refuse the exception. Compare the complete saved records. |
| A made-up editor or time | Generate the change stamp through the normal trusted route. |

Do not use `saysSame` for this comparison. It deliberately ignores `people`, `hand` and `leftAt`, among other differences. Do not use `ownPart` as an answer-only comparison either.

An additional trap is `mayAnswerOil` simulating No. If the saved answer is already No, the simulated change is identical and passes the existing “nothing changed” return. That is unsuitable for deciding whether someone may revise that answer.

**Where:** `state/perms.ts` — `saysSame`, `ownPart`, `inputBreach`, `inputWhoProblem`, `mayAnswerOil`, `inputUnitViolation`; `state/inputstamp.ts` — `stampChanged`; `engine/oilev.ts` — `projectOilInputs`.

**Rulings:** D21, D2262, D2802, D2955.

**Smallest cure:** Define one explicit per-day permission check and one strict check of the proposed saved differences. Use the former directly for the screen. Require both at the save. Derive the editor and time normally.

**Missing test:** Change each otherwise ignored field independently. Include existing No, a new working-day answer, a malformed numeric value, a deleted foreign answer, an impossible date and an answer on a cancelled, removed or information-only duty.

### 6. HIGH — Missing holiday information can widen the exception

**Read.** The proposed fallback assumes the reader can distinguish a genuinely clear holiday list from an unavailable one. The existing reader cannot reliably do that.

`storedWorld` starts with empty periods, catches reading failures and caches the result. The stored-period reader can skip unreadable material. A false answer from `nonWorkingFor` can therefore mean either an ordinary working day or a fact that was never successfully read.

A 142 holiday shared with 149 can appear to be 142’s alone when the 149 information is incomplete.

The proposed fallback also risks treating an ordinary weekday as eligible merely because a single squadron’s holiday information is unavailable.

**Where:** `leavewar/sync.ts` — `storedWorld`, `nonWorkingFor`, `inputDayOff`; `leavewar/state/store.ts` — `readStoredPeriods`.

**Rulings:** D21, D2195, D2206, D2262.

**Smallest cure:** Distinguish a confirmed holiday, a confirmed ordinary day and an unknown day. Require positive evidence of eligibility. An unknown relevant fact must prevent the exceptional permission until it is resolved. A weekend can be established independently.

**Missing test:** Missing reader, unreadable foreign period, valid empty period, stale result after changing a holiday, and the other squadron loaded instead. Repeat with one and several participating squadrons.

### 7. HIGH — A needs the saved people and rights at every stage, including replay

**Read and reasoned.** `inputOnDay` reads live homes. It does not accept the before-command home reader that `inputWhoProblem` already constructs.

A command that includes a move and an answer must not establish its own authority by changing the facts on which the answer depends.

There are two other differences between callers.

- `inputStuck` skips some own changes, simulates an admin for its check and treats the change as replay. The final save has separate verification of the actual replay.
- Stored records and records on the schedule can differ in the derived programme mark. Strictly comparing those representations without reconciling that one derived difference can refuse a legitimate answer or its Undo.

**Where:** `engine/inputs.ts` — `inputOnDay`, `inputSquadrons`, `inputUnitOf`; `state/perms.ts` — `levelInForce`, `storedRowViolation`, `inputUnitViolation`; `state/undo-wire.ts` — `inputStuck`; `state/sched-commit.ts` — `schedWriteRecords`; `undo/timeline.ts` — `verifiedReplay`.

**Rulings:** D2201, D2243, D2261, D2262, D2310, D2621.

**Smallest cure:** Give the dated squadron calculation an explicit before-command reader. Use the saved actor’s current rights. Reject the exceptional route when the same command changes the facts establishing its authority. Reconcile only the genuinely derived programme mark when comparing saved images.

A placeholder-only meeting follows its filing stamp. An older unstamped one needs the established filer fallback. A mixed input needs the named people’s dated homes and an explicit decision about any surviving stamped placeholder. An unresolved home must never result in permission through an empty list.

**Missing test:** Same-command move and answer, placeholder-only and mixed records, a landed duty after reload, verified Undo and Redo after Plan ends, View only, member view, and a former Plan holder who still controls just one of the dates.

I found no evidence that merely inserting the exception at the proposed location would make all those routes agree.

### 8. HIGH — B can prevent a member taking himself out

**Reasoned.** A shared five-hour duty has a half-day Yes because the first person belongs to 142. The other person belongs to 149, whose threshold makes it a full day.

The first person is a member who did not file the duty. He takes himself out. B automatically changes the answer from half to full.

`ownPart` checks that he changed only his own participation. It compares the OIL record too. The automatic repricing can therefore make his withdrawal fail that check, particularly across squadron rights. Its Undo has the corresponding problem.

**Where:** `ui/InputWindow.tsx` — `takeMeOut`; `ui/inputedit.tsx` — `commitInput`; `state/perms.ts` — `ownPart`, `inputWhoProblem`, `inputBreach`.

**Rulings:** D755, D762, D4239. A member retains the right to withdraw himself.

**Smallest cure:** Keep the saved Yes or No independent of a change in the displayed amount, or recognise only the exact automatic recalculation arising from that withdrawal, in both directions. Do not generally exempt OIL from the withdrawal check.

**Missing test:** A non-filer withdrawing himself with different thresholds, Yes and No, including Undo and Redo. A manually changed answer alongside the withdrawal must still fail.

### 9. HIGH — B misses saves that change people without using `commitInput`

**Read.** Making the people argument compulsory catches forgotten arguments to `oilGate`. It cannot catch a route that never calls it or writes the changed people elsewhere.

The additional routes are:

- `ui/inputedit.tsx` — the shared-input branch of `reassignInput` around 1933–1939. It swaps the person in place and writes OIL only when supplied.
- `ui/inputedit.tsx` — `ownPartSave`, including `setLeaveRemarks` and `saveFromRow`, through `engine/inputown.ts` — `ownInputOf`. A document or remark can split out one member, leaving two records with different people.
- `state/person-delete.ts` — removal and separation of a person’s records.
- `ui/reqdoor.ts` — both ends of `rowMove`, plus `rowTake` and `rowLeaveTo`. The source’s first person can change too.

A shared duty with different thresholds can retain a stale amount on the remainder. A person split out for a document change can also lose a standing Yes through `voidedOil`, despite having changed no hours.

**Rulings:** D755, D757, D762, D660.

**Smallest cure:** Calculate the effect on OIL for every resulting input, including the remainder and any newly separated record. Use that same calculation wherever the people change.

**Missing test:** A shared Unavailable swap in place, a document-only split, a remark-only split, deletion of the first person and a move between two answered duties. Check both resulting records and one-step Undo.

### 10. HIGH — B can lose a Yes before its proposed repricing runs

**Reasoned.** Start with five hours, a six-hour threshold and a half-day Yes. In the same window remove the first person and increase the duty to seven hours. The remaining person’s threshold is eight hours.

The intended final amount is still half a day, so the proposed question can decide nothing is stale. But `commitInput` first calls `commitInputEdit` while the old first person is still present. `saveInputEdit` can discard the half-day answer because seven hours now means a full day under the old threshold.

The subsequent repricing has no Yes left to carry forward.

**Where:** `ui/inputedit.tsx` — `oilGate`, `commitInput` around 2431–2444, `saveInputEdit` around 1580; `engine/oil.ts` — `voidedOil`, `repricedOil`.

**Rulings:** D660, D739, D740, D762. D739 and D740 address typing hours on the schedule. They do not settle every combined edit in the input window.

**Smallest cure:** Calculate once from the untouched original and the complete final record, including ordered people, dates and hours. Apply the result once. Preserve the distinction between schedule edits and a filer changing hours in the window.

**Missing test:** The sequence above and its reverse, with Yes and No, through Save, Answer and Change.

### 11. MEDIUM–HIGH — B’s replacement rule needs narrower boundaries

**Read and reasoned.** A surviving ALL AVAIL placeholder counts as somebody remaining under D755 and D757. If Ranger leaves while ALL AVAIL stays, the answer stays with the input.

A swap in place can preserve other people. A complete replacement of two people by two different people is a further case beyond host decision 9’s new sole person. Two moved men can also leave the same names on the record while changing which squadron owns the relevant day.

`noneRemain` cannot settle all of these from a set intersection alone.

The first person for pricing must also follow the actual saved order and `inputUnitOf`’s first **named** person. A leading placeholder and a removed draft person are both important controls.

**Where:** `ui/inputedit.tsx` — `oilGate`, `commitInput`, `reassignInput`; `engine/inputs.ts` — `inputUnitOf`, `placeholderOf`; `engine/inputown.ts` — `swapPerson`.

**Rulings:** D755, D757, D762, D783, D2243, D2262.

**Smallest cure:** Keep the agreed sole-replacement case. Preserve a surviving placeholder and surviving named people. State the proposed complete many-to-many replacement rule as a reading. Handle changes to the eligible squadron separately from changes to the names.

**Missing test:** Replace a sole person, replace one of several in place, retain only ALL AVAIL, replace everyone together, and hand the same duty between two men whose moves take effect on different dates.

### 12. MEDIUM–HIGH — The question can still precede a refused save

**Reasoned.** Repeat row 6 using an ordinary 142 admin instead of the master admin. Drag a man onto a duty whose resulting people require rights in 149. The new holiday can now cause the question to appear.

The trial save used before asking stops before the final command permission check. It can establish that the proposed edit can be constructed without establishing that it may be committed.

The window’s Answer and Change buttons have a related problem. Their permission to open is weaker than the save’s permission.

**Where:** `ui/reqdoor.ts` — `gated`, `rowMove`; `ui/inputedit.tsx` — `dryRun`, `whoDoorRefusal`; `state/store.ts` — `tryInputsBatch` around 688–709; `ui/InputWindow.tsx` — 1331 and 1347.

**Rulings:** D783, D2261, D2262.

**Smallest cure:** Check the actual proposed edit, including both source and target, before asking. A change to people must satisfy the ordinary edit permission. The answer-only exception must not make that edit appear permissible.

**Missing test:** Every newly corrected entry point with a permitted editor, an editor lacking the other squadron’s rights, and a person whose Plan ends while the question is open.

### 13. MEDIUM–HIGH — E gets three real holiday sequences wrong

**Reasoned from the stored holiday and notice code.** Give each affected weekday its own unanswered duty.

| Sequence | Result under E |
|---|---|
| Import Thursday’s holiday **A** and Friday’s different holiday **B** together. | `newHolidayRuns` joins the adjacent dates. `holidayTodo` creates one line named A. Filtering that line to A’s dates loses B’s reminder. |
| Create **A** Monday–Wednesday. Shorten it to Monday. Add another **A** on Wednesday, leaving Tuesday working. | The old line matches both Mondays’ and Wednesday’s name and stretches across Tuesday. The newer Wednesday line does not contain the old range, so both can count Wednesday. The same happens with unnamed holidays. |
| Create **A** Monday–Tuesday. Shorten and rename it to **B** on Tuesday. Add **C** on Monday. | Tuesday was already a holiday, so the rename need not create a new line. The old A line falls back to the first current holiday, C. The newer Monday line hides it. Tuesday’s B loses its reminder. |

There is also a mechanical omission. The current holiday-span callback receives the dates and squadron, without the notice’s stored name.

**Where:** `leavewar/state/store.ts` — `holidaysImport`, `newHolidayRuns`, `holidayRunsOfChanges`; `leavewar/sync.ts` — `holidayTodo`, `holidaySpan`, `holidayLinesOwed`; `state/notices.ts` — `noticeSpan`, `noticeLive`, `holidayLineOn`.

**Ruling:** D783 requires one line per holiday, counting what remains.

**Smallest cure:** Establish which actual current holiday each newly affected date belongs to. Split adjacent different holidays when creating notices. Retain the holiday’s identity where available and its actual dates. Resolve shortening, renaming and replacement against those dates. Use the same grouping for creation, validation, counting and opening.

An enclosing date range and a name cannot do that job reliably. The newer-line test also needs reconsideration.

**Missing test:** All three sequences, the original row 19 and 19+, unnamed holidays, and two separate holidays of the same name. Assert displayed lines, counts, opened duties and what remains after answering one.

### 14. MEDIUM — A day-list choice can silently acquire another date

**Read and reasoned.** The list stores the pick against the input identifier. Saving fetches the currently answerable dates again.

Suppose Thursday is the only answerable date when Yes is picked. Friday subsequently becomes answerable through a rights or holiday change. The same pick can now answer Friday too.

The displayed card also uses the input’s full end date even when only part of its span is being answered.

**Where:** `ui/OilDayList.tsx` — `Body`, `cardWhen`; `ui/oilday.ts` — `saveOilDay`; `ui/oilsign.ts` — `holdSave`.

**Rulings:** D2262, D783, D2800.

**Smallest cure:** Remember the dates and amount the person actually chose. Recheck at Save. Never expand a choice to a newly eligible date without asking.

**Missing test:** Change the holiday, eligible people, threshold or Plan between choosing and saving. Include a list with an unaffected second row.

## The owner’s question

**Read.** D2262 explicitly leaves the same-day, two-squadron reading open. D762 settles that there is one answer and permits an admin to give it. It does not settle which squadron’s admin takes precedence here.

I would put this to him together, with the two pictures.

> **Ranger of 142 and a man of 149 share Saturday Training. There is one OIL answer for both.**
>
> May either squadron’s scheduler give or change that answer, or must it be someone who can plan both squadrons?
>
> **Now take Friday.** Only 142 has made it a holiday, and Hunter has answered Yes. Later 149 makes Friday a holiday too. Does Hunter’s earlier Yes stand for 149’s man, or must someone confirm it again?

Show the No case too. Explain that the scheduler can change an individual man’s treatment in OIL Earn.

The second question determines whether the saved record needs additional information. The first cannot safely be treated as a one-word change until that is known.

## Remaining parts

### C — Sound

**Read.** `leavewar/sync.ts` — `doorFile`, `askFiledOil`.

Taking the minimum and maximum of the successful picks is the right correction. Keep the existing distinction between one open input and several.

Check an unsorted selection, a skipped first cell and several successful dates for different people. Row 7’s proposed test should do this.

### F — Change these details

| Row | Finding and smallest correction |
|---|---|
| 21 | **Read.** `ui/peek.ts` — `peekKey`. Use the same dated SANS decisions as the preview for every displayed day. Preserve issued faces. Compare a cached preview with a genuinely fresh drawing after the other squadron changes a posting. Do not rely on disturbing an unrelated field to force that comparison. D2328 and host decision 10. |
| 22 | **Read.** `leavewar/ui/FlyEdit.tsx` — `place`, `bringIntoView`, layout and resize callbacks. Guarding `place` is worthwhile. The opening layout also measures the cell, and a delayed callback can close the box if the cell is absent. Guard those paths and reposition on return. Check the keyboard departure and return under item G. |
| 26 | **Read.** `ui/OilDayList.tsx` — `Body`, `leadSaid`. The heading still says Public holiday independently of the fresh sentence. Recompute both from the current dates and squadron. Test a shortened, renamed and removed holiday while the list remains open. D2195, D783. |
| 5 | **Read and reasoned.** `state/changelines.ts` — `inputLines`; `engine/editlog.ts` — `push`. Explicitly supplying the unit cures the placeholder-only case. Also check a leading placeholder with a named person, adding or removing the placeholder, and a later-day answer across a move. Those history entries can still derive their squadron from the wrong person or start date. D2243, D2262. |
| 3, 12, 20, 25 | **Sound in principle.** Use real demonstration people throughout, exercise the actual readers and saves, and calculate the saved people order once. Update comments after settling A. |

**Publication check for B:** `engine/oilev.ts` does support the observation that a positive answer selects a claim and the eventual amount is worked out separately. I would not report an actual loss of earned OIL from the stale number alone. The test must issue the day and inspect the earned record in each squadron. The present `r18pay` evidence does not establish that end-to-end result.

### G — Which deferrals stand?

| Rows | Verdict |
|---|---|
| 13, 14 | **Accept the browser-only cause under D4182.** `engine/quarantine.ts` and `state/store.ts` also reveal a more general disagreement between protecting a whole input and offering individual dates. Protection can cover unsupported saved material as well as broken copies. If partial or unsupported records remain possible on the database, file one targeted check there. I cannot establish that database behaviour from this checkout. |
| 2 | **Accept the hand-made-only case under D2955, conditionally.** `ui/oilsign.ts` — `signPick`, `writeSign`. A held choice is checked again. The immediate route deserves a stale-choice check when the database permits another person to change eligibility while the box is open. I did not establish an ordinary current route that reproduces it. |
| 10 | **Sound.** D4281 requires the person to be with their own squadron on that day. A master admin with no home squadron does not qualify. |
| 17 | **Fix with A and D.** The calendar, input window and existing OIL revision routes survive the database move. Leaving them weaker than the save undermines the central objective of this design. |
| 11 | **Keep the question open.** D4281 preserves a name already signed. It does not expressly settle whether Redo restores an earlier signature or constitutes a new signing after a posting change. Ask separately from the OIL authority question. |

## The simpler design I recommend

Use one calculation for each proposed input and date. It should establish:

1. The people and stamp that will actually be saved.
2. Whether the date is eligible, which squadrons are involved, and whether the facts are complete.
3. Whether a standing answer survives and what amount applies.
4. Who must be told and who may answer.
5. Exactly which saved dates the proposed action changes.

Use that calculation for the window, calendar, row drag, bell, holiday list, sign-off, restoration and final permission check. Keep the actual save responsible for checking the latest facts.

That removes the family of failures caused by separately reconstructing the people, dates and permissions at each entrance. It also avoids solving B with another list of callers that can grow stale.

### Test expectations that will reverse

Some existing cases in `ui/msq-bell-oil-own-sqn.test.ts` expect a mixed duty to be hidden, require additional Plan rights, or become available only later.

Under the proposed reading of D2262, a genuinely single-squadron holiday should become answerable by that squadron’s admin. Preserve the existing refusal coverage by giving the other squadron a real claim to the same date. Add the newly permitted case separately. Record the changed expectation under D4303.

I would also require the actual missing row 19 sequence, the full publication check for row 18, and a reliable fresh-preview comparison for row 21 before treating this design as covered.

---

**Rulings:** No new owner ruling made or recorded. The shared-day authority, the effect of a later holiday on an existing answer and sign-off Redo remain open. The proposed treatment of a complete replacement by several different people is a reading.

**Not checked:** No browser, tests, installation, build, database behaviour or live deployment. I read the requested design, findings, host decisions, named rulings and relevant implementation and caller paths. I did not read the other independent design challenge, the entire repository, every unrelated archived decision or the future database implementation. I made no file or Git changes.

**Test guard:** No test changes or flags from this review. The handoff’s recorded trial count was 0 of 10. I did not independently refresh that count.