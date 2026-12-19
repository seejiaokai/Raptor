# Chat 389 — Astra R1 · OIL

**Nine findings. I recommend fixing the first six before going live.**

OIL is earned leave — time off banked, never pay or money.

I reviewed the exported copy of `d4cf3f72b` independently. I reproduced the failures below using the rules engine, Leave War records and isolated parts of the screen logic in memory. The export has no installed app dependencies, so I did not run the full app, browser checks or existing test suites. The regression tests below are proposed tests, not claims of completed browser walks.

## 1. Findings

### 1. A newly declared holiday can leave an entire group without OIL

**High harm · Confirmed in the engine**

1. On an ordinary Wednesday, put ALL AVAIL on a Ground Programme duty from 09:00 to 13:00. Leave the OIL switches at their defaults.
2. Publish Wednesday.
3. Declare Wednesday a public holiday.
4. Return to Edit Schedule.

**What happens.** The working calculation gives the available people half a day each, but Wednesday shows zero pending changes. The ordinary amendment route finds nothing to publish. Their earned leave consequently stays at zero.

The reverse also fails. Removing the holiday can leave the previously earned leave standing without an amendment waiting.

I reproduced both directions with two available people.

**Required by D2, D43 and D142.** The issued credit must stand until republication, with the change waiting visibly for that republication.

**Cause and fix.** In `engine/oilev.ts`, `oilEvidenceKey` produces identical values for a working day and an earning day when the same placeholder crowd is present and there are no other OIL answers or switches. `engine/publish.ts` → `oilDelta` consequently sees no change.

Include whether the day earns in that comparison, independently of the crowd. Preserve the existing treatment of issued records and signatures.

**Failing test.** Publish the Wednesday above, add the holiday and expect one pending OIL change, no immediate credit, then two half-day credits after amendment. Remove the holiday and expect the reverse. Repeat with ALL, Undo, Redo and reload.

### 2. Filing work in one squadron can open and answer another squadron’s OIL list

**High harm · Reproduced in isolated list and save logic**

1. Sign in as a 142 admin who also has Plan of 149.
2. Make the same weekday a holiday in both squadrons. Leave an unanswered holiday notice for 142.
3. Switch to 149.
4. On 149’s Leave War, select two people on that holiday and file CSE.
5. Press **Yes to all**, then **Save** on the OIL list that opens.

**What happens.** The list can contain 142’s unanswered input instead of the two just filed for 149. In my reproduction, the save wrote a Yes against 142 and left both 149 answers empty.

The admin genuinely has authority in both squadrons. The fault is that the app changes which squadron the action concerns.

**Required by D2201, D2197, D782 and D804.** The filing and its OIL questions must follow the squadron selected.

**Cause and fix.** `leavewar/sync.ts` → `askFiledOil` opens the list without supplying its squadron. `ui/OilDayList.tsx` → `listUnit` then looks through the admin’s bell notices for a matching date range. `ui/oilday.ts` → `saveOilDay` saves against whichever squadron that search returned.

Pass the filing squadron explicitly when collecting and opening these questions. Keep that squadron attached through Save. A notice must never decide the squadron of a list opened by a filing.

**Failing test.** Set up the two holidays and outstanding 142 notice above. File two 149 courses, answer both and check that only 149 changes. Undo and Redo must also affect only 149. Repeat with the master admin switch and with the bell notices in the opposite order.

### 3. A deleted person can receive new awards on and after his deletion date

**High harm · Confirmed in the Leave War store**

1. Give someone OIL on three consecutive days.
2. Delete him on the middle day through Admin → Users.
3. On the Leave War, drag across those dates on his remaining historical row.
4. Choose **Grant OIL → Give FO**.

**What happens.** Delete correctly removes the awards from the second and third days. The later grant puts new awards back on both.

I reproduced the following award counts.

| Day | Before deletion | After deletion | After another grant |
|---|---:|---:|---:|
| Before deletion | 1 | 1 | 2 |
| Deletion date | 1 | 0 | **1** |
| Following date | 1 | 0 | **1** |

The historical award is allowed. The other two should be refused.

**Required by D299 and D321.** A deleted person keeps his past record and may still receive corrections there. He is out of today and the future.

**Cause and fix.** `leavewar/state/store.ts` → `grantOilDays`, `setDayAward` and `grantTo` check the role, amount and squadron, without checking the deletion date. The historical row remains selectable. `state/person-delete.ts` → `deletedRestoreProblem` also lacks the corresponding award check when restoring changes.

Enforce the deletion date at the shared award-writing and restoration checks. Retain legitimate awards before that date. Apply the same check to moving an award across it.

**Failing test.** Delete a person midway through a period. Attempt a single award, a dragged grant and a moved award on and after deletion. Expect no new entries there. A past award must still succeed. Undo or Redo must never restore a future award for him.

### 4. A cancelled standby row can switch off someone’s real earned leave

**High harm · Confirmed in the engine and isolated board controls**

1. On Saturday, put the same person on a MAIN row and another row of the same SC shift.
2. Cancel the second row with **CX**.
3. Open **OIL Earn**.
4. Tap his puck on the cancelled row.

**What happens.** The cancelled puck can appear as earning and offer a working switch. Tapping it removes the credit belonging to his active MAIN row.

I reproduced a half-day credit falling to zero from that tap.

There is a related failure when the second row is an uncancelled SPARE. The board can show the person switched off while he is earning half a day. Repeated taps alternate the switch without stopping that credit.

**Required by D1, D24, D28, D31 and D1046.** The cancelled row must contribute nothing and offer no switch. The active row must remain independently correct. A person on two different rows is a permitted warning case under D271.

**Cause and fix.** `ui/oilmode.ts` → `oilItemOfKey`, `oilEligible` and `oilPersonOn` identify the person by the whole formation. `engine/oilev.ts` → `spanDefault` requires every matching span to earn by default, while `oilEarnedWork` credits the eligible spans individually.

Keep the whole-formation switch, but establish the exact aircraft row’s eligibility before drawing or handling its puck. A cancelled occurrence must be inert. Derive the person’s displayed switch and the change it makes from the same earning calculation.

**Failing test.** Put one person on MAIN and SPARE in one shift. Test with SPARE active, cancelled and marked Flies. Check the displayed credit and the result of every puck tap against the earned amount. A cancelled puck must never change the active credit.

### 5. Long inputs silently lose their last OIL days

**High harm · Confirmed in the date and balance calculations**

1. File a course from 1 Jan 27 through 7 Feb 28.
2. Answer **All days** on its OIL question.
3. Inspect the weekend of 5–6 Feb 28 and attempt to sign those days.

**What happens.** The input covers that weekend, but the OIL question stops looking after 400 days. Neither weekend date is offered. The same shortened list supplies the outstanding questions and the signing check.

The problem also reaches OIL taken. I tested a continuous OIL input covering the same range. The calculation stopped at 4 Feb 28. Monday 7 Feb counted as one day when entered separately but disappeared from the long input’s balance.

**Required by D804, D923, D1578, D2294 and D1484.** The eligible dates of the input must be answered and counted, including dates belonging to a later period.

**Cause and fix.** `leavewar/sync.ts` → `oilAskPlan` and `leavewar/absences.ts` → `inputDates` both stop after 400 iterations. The schedule’s own coverage calculation continues through the actual end date.

Use the complete validated date range in both calculations. Check the related holiday and notice date walks for the same limit.

**Failing test.** File the 403-day course above. Expect the final weekend in the question and saved answers, and both days available to earn on publication. Repeat with OIL taken and expect the final Monday to reduce the balance by one. Compare against equivalent shorter consecutive inputs.

### 6. A group filing can skip an earlier weekend day for one of its people

**High harm · Reproduced in isolated filing logic**

1. Pick two people on Saturday and Sunday on the Leave War.
2. The first person already has a course on Saturday. The second has neither day.
3. Select all four boxes and press **CSE**.
4. Answer **Yes to all** on the OIL list.

**What happens.** Three new days are filed correctly. The OIL list can open for Sunday alone, leaving the second person’s newly filed Saturday unanswered.

I reproduced the three filings and the Sunday-only list. Which person already had the course matters because the app sorts by the person’s internal identity first.

**Required by D660, D782 and D804.** The filer must be offered every newly filed eligible day.

**Cause and fix.** `leavewar/sync.ts` → `doorFile` sorts the accepted boxes by person and date, then uses the first box’s date as the beginning of `askFiledOil`’s search.

Take the earliest and latest dates across every accepted box. Restrict the resulting questions to the actual new eligible days.

**Failing test.** File the four-box selection above. Expect three new days, with both Saturday and Sunday represented for the second person. Save Yes to all and verify all three new answers. Reverse the two people and repeat.

### 7. Moving a duty to another weekend day can erase its original answer

**Medium harm · Reproduced in isolated answer logic**

1. File Saturday’s Duty and answer Yes.
2. Change its date to Sunday, retaining the same people and times.
3. Answer No for Sunday and save.
4. Move the duty back to Saturday.

**What happens.** Saturday’s earlier Yes has disappeared. The question returns even though that date was already answered.

The existing test covers a move to Tuesday and back. Tuesday needs no new answer, so it misses this failure.

**Required by D731, choice 7.** A day outside the input’s current dates keeps its answer. It earns nothing while away and counts again if the input returns.

**Cause and fix.** `ui/OilConfirm.tsx` → `save` returns only the dates currently offered. `ui/InputWindow.tsx` → `saveNow`, `ui/InputsPage.tsx` → `reviseOil` and `ui/inputedit.tsx` → `commitInput` can replace the entire answer record with that smaller result.

Merge the newly answered dates into the existing answers that remain valid. Preserve the rules that deliberately clear answers when ownership or qualifying work changes.

**Failing test.** Move Saturday Yes to Sunday No and back. Expect both dated answers to remain, no second Saturday question and only the currently covered date to count. Repeat through the input window, calendar move and Undo/Redo.

### 8. Publication can say nobody earns while actually crediting someone

**Medium harm · Confirmed in the engine and publication wording**

1. File a four-hour weekday duty.
2. Declare that day a holiday and leave its OIL question unanswered.
3. On the board, open **OIL Earn** and switch the person on deliberately.
4. Press **Later** at each sign-off and publish.

**What happens.** The calculation awards half a day. The publication message says the duty has no OIL answer, so nobody on it earns OIL.

I reproduced both results for the same duty.

**Required by D28, D81, D2294 and D2800.** The scheduler’s deliberate override must work. The publication message must accurately explain the outstanding question and its effect.

**Cause and fix.** `engine/oilev.ts` → `earnsFrom` honours a personal override before the unanswered default. `leavewar/sync.ts` → `oilUnansweredLine` assumes everyone on every unanswered input earns nothing.

Keep the override. Have `publishFlagsBids` use the actual issued earning result when constructing the message. Retain the existing nobody-earns wording only where it is true.

**Failing test.** Publish an unanswered duty with no override, one person switched on, and everyone switched on. Check the message against the actual issued credits in each case.

### 9. OIL Earn can wrongly say a member answered No

**Lower harm · Already recognised by D2948**

1. Leave a member’s duty awaiting an OIL answer.
2. Have an admin answer No from the outstanding list.
3. On a desktop, hover over that member’s puck in OIL Earn.

**What happens.** The hover can say that the member answered No. On a shared input, it can say whoever filed it answered No.

Neither statement is established by the saved answer.

**Required by D2802 and D2948.** Nobody is to be named as the person who answered.

**Cause and fix.** `ui/oilmode.ts` → `oilOffReason`, `oilSeatHTML` and `oilItemCellHTML` still attribute certain answers to the member or filer. Use the answer itself without attributing it to a person, following the already approved wording process.

**Failing test.** Have an admin answer for a single member, a shared duty and an ALL AVAIL input. Inspect each puck and row hover. None may claim that the member or filer gave the answer.

## 2. Leads I could not settle

- **A transfer across two squadrons.** The OIL question calculates one amount from the input’s starting squadron, even when the dates belong to different squadrons. A save also checks authority over the whole input. D2262 explicitly reserves the day-specific permission change for the Transfer step. I have therefore kept this separate from the nine findings. Set different full-day thresholds in 142 and 149, move a person midway through a four-hour duty, and check each admin’s answers independently when that step is available.
- **One day worked for both squadrons.** D2183 requires one combined credit using the person’s own squadron’s retained full-day setting. Its full ruling identifies this as design work. The current calculation gathers one squadron’s issued work and filters by the person’s home on that date. A complete cross-squadron publication test is still needed when shared scheduling is available.
- **Undo after deletion.** I confirmed that new awards can be added after deletion. The restoration check also appears capable of missing a previously removed award. A complete signed-in Undo and Redo run following deletion would settle whether another check prevents that particular route.

## 3. What I checked and found right

- Repeating the same automatic credit kept one entry. Changing it from half a day to a whole day replaced that entry. Withdrawing it preserved a separate award given by hand.
- Work separated by a break counted from the first start to the last finish. A published eight-hour qualifying threshold remained in force when the current setting changed, and the engine identified the resulting difference.
- An ordinary member was refused a dragged OIL grant in the Leave War store. Repeating a selected person and date within one grant produced only one award.
- The signing code distinguishes an answer that was outstanding when someone signed from an answer they had already signed over. The waiting controls also have routes for cancellation, reopening and checking that the original row still exists.
- The automatic credit calculation reads issued versions, including stored weeks, and keeps manually awarded leave separate.

**Verification limit.** The in-memory checks above establish calculation and control-flow failures. They do not establish a completed phone or desktop walk, full sign-in and reload behaviour, or a passing regression suite.

**No files changed. No commit or push.**

Rulings: None made during this read.