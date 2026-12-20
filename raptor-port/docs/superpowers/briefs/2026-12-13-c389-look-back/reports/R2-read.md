# Chat 389 — R2 published record

**I found 11 faults. I recommend holding the release until the first two are fixed.** Both allow a day to be published with approvals that should no longer stand.

I reproduced the failures using the supplied code in memory. I changed no files. This was an independent code review, with targeted checks of the running logic. I did not run a browser walk.

## Findings

### 1. A changed overseas duty can go out under the previous four signatures

**Critical — D103, D178, D736**

1. Publish a Wednesday with one overseas duty shared by four people.
2. On the Scheduler Board, change one person's remark under Unavailable. He now has his own entry.
3. Complete all four sign-offs for AL1.
4. Change that person's remark again.
5. Publish AL1.

**What happens:** All four names remain. AL1 includes the second remark, which nobody signed for. I reproduced this through the app's input, signing and publishing commands, including after leaving and reopening the week.

The pending list also says only that he has his own entry. It leaves out what changed in his remark.

**Cause and fix:** In the engine, `inputs.ts` → `frozenInputMatch` removes the separated entry from the comparison to avoid counting it twice. `publish.ts` → `inputAxes` then loses its actual contents when checking the signatures. Keep the single pending item, but include the separated entry's times, remarks and other published details in its comparison and signature binding. Show those differences in `pendlist.ts` → `inputWords`.

**Regression test:** Repeat the steps above. Expect one pending item, the revised remark visible, all four names cleared and publishing refused. Restore the signed remark and expect the names back. Repeat with a changed time and after reopening the week.

### 2. An approver can lose Plan and still approve the other squadron's publication

**High — D2243, D2245**

1. Give a 142 admin with the Scheduler tick Plan of 149.
2. On 149's schedule, select him for APPROVED BY and complete the other three boxes.
3. In Admin → Users, reduce his access to View.
4. Return to 149 and publish the day.

**What happens:** He disappears from the list of eligible schedulers, but his selected approval remains valid. The published record carries his name and 142.

I reproduced this after reopening the week and after signing out and signing in as 149's own admin. The former Plan holder himself was refused publication under View. The fault is the approval he left behind.

**Cause and fix:** In the engine, `publish.ts` → `signPeople` adds the previously selected person back even when he no longer qualifies. `signRoleOk` checks his Scheduler tick alone for those three boxes. Use one eligibility check for offering a name, accepting it and publishing with it. Check the squadron, date, Plan or master admin rights and applicable Scheduler tick. Preserve signatures already issued on historical versions.

**Regression test:** Sign as above, reduce Plan to View and attempt publication. Expect APPROVED BY to require a replacement. Repeat for SKED CK, PLANNED BY, a saved plan, an amendment and a reload. Confirm that CUR CK still accepts only the day's own people.

### 3. A scheduler can switch off an item's checks without leaving a history line

**High — D169, D99, D100**

On a published day, open the Scheduler Board and press **Info only** on a Common Programme item.

The item stops being checked and earning OIL. It appears in the pending list, but the history contains no record of who changed it. The pending list can say “earlier” instead of naming the scheduler.

I reproduced this. The history still ended with the original publication.

The same omission affects the red-box buttons on ordinary schedule rows. Dragging programme items into a different order also left no history line in my check.

**Cause and fix:** `ui/board.ts` → `boardMbtn` and `engine/reorder.ts` → `done` record the pending mark without supplying the old and new values. `engine/editlog.ts` → `logEdit` consequently records nothing. Record one dated, attributed change for each successful action. Keep the existing input-specific history recording so that input rows do not get duplicate lines.

**Regression test:** Toggle Info only and the red box separately, then move a programme item. Expect three corresponding history entries, each with the correct person, time and change. Check Undo, Redo and the member's history after signing in again.

### 4. Moving someone out of a shared meeting loses where he went

**High — D109, D736, D99**

1. Publish a meeting for two people and an empty SODB row.
2. Drag the second person from the meeting onto SODB.
3. Open **N pending → To go out**.

The person is on SODB, but the pending line says only that he was taken out of the meeting. Pressing it points back to the meeting.

I reproduced the same omission after Undo and Redo.

**Cause and fix:** In the engine, `publish.ts` → `dayPendingItemsIn` absorbs the move into the shared input's change, then replaces it with a simple removal. Preserve both ends of a move involving a shared input and an ordinary schedule position. Keep it as one change, with the destination as the place to open.

**Regression test:** Expect one line saying the person moved from Meeting to SODB. Press it and expect SODB to be selected. Repeat in reverse, with a duty desk and with a sim seat.

### 5. The pending list can blame the wrong scheduler for another person's addition

**High — D99, D100, D736**

Publish a shared meeting. Have one admin add a third person, then another admin add a fourth.

The saved history correctly records the two admins. **To go out** credits both additions to the second admin.

**Cause and fix:** `ui/pendlist.ts` → `editRowOf` takes the most recent history entry for the entire input. For an individual addition or removal, match the input, the affected person, the action and the date. Use the whole input's history only for a change to the whole input.

**Regression test:** Make two additions under different sign-ins, then remove one person under a third. Check every remaining pending line against its own history entry and timestamp.

### 6. Editing next week's note can change who appears responsible for this week's note

**High — D99, D100**

1. One admin edits the first day note on a published Wednesday.
2. Another admin edits the first day note the following Wednesday.
3. Return to the first Wednesday and open its pending list.

The first Wednesday's note is credited to the second admin. I reproduced this with two separate sign-ins. The history itself retained the correct dates and authors.

**Cause and fix:** `ui/pendlist.ts` → `lastEdit` matches the note's position without its calendar date. Use the date-aware history lookup already provided by `engine/editlog.ts`, or require the matching date explicitly. Apply the same date restriction to the hidden-warning lookup.

**Regression test:** Edit identically positioned notes on two Wednesdays under different accounts. Expect each pending list to show its own editor and time. Repeat after reopening the weeks.

### 7. Putting a selection back to its published state can still require an amendment

**Medium — D98, D103**

Publish a line with an empty Stores field. Select an option and then deselect it.

The field looks exactly as it did when published. The day can still show a pending change with no visible difference. If another amendment was already signed, those signatures can remain invalid after the option is put back.

**Cause and fix:** In the engine, `restore.ts` → `dayKeys` compares the entire stored options object. `ui/interactions.ts` → `openStoresMenu` and `routeClick` retain an explicit false value after deselection. Compare the effective selections in a consistent order, treating absent and switched-off options alike. Use the same comparison for signatures and marks.

**Regression test:** Start with no selection, switch one on and off, and expect zero pending changes. Repeat over an already signed amendment and expect all four names restored.

### 8. Deleting one day note creates two amendment changes

**Medium — D98, D99, D103**

Publish two notes, “Alpha” followed by “Beta”. Delete Alpha.

The pending list reports:

- Alpha changed to Beta.
- A day note was removed.

Beta was never edited. I also confirmed that the published amendment records two changes. Loading the Original back onto the working copy produces the corresponding two false changes in reverse.

**Cause and fix:** In the engine, `canonical.ts` → `canonicalDiff`, `restore.ts` → `dayKeys` and `drafts.ts` → `rebaseDayPending` compare notes by position and list length. Existing notes already have individual identities. Match them by those identities and compare order separately, as the app does for other rows.

**Regression test:** Delete the first of two notes. Expect one removal naming Alpha, no change attributed to Beta and an amendment count of one. Repeat with three notes, reordering, Undo and loading an older version.

### 9. Changing the brief setting invents a change on a completely blank line

**Medium — D98, D186, D2005**

Add an ordinary flying wave and leave its first line completely empty, including the take-off time and both seats. Publish the day, then change the brief lead in Logic.

The day reads pending because its suggested brief supposedly changed. There was no suggested time to display in either version.

I confirmed that the empty line passes the missing-time check and that changing the lead alone creates the pending entry.

**Cause and fix:** In the engine, `publish.ts` → `faceRuleValsCompared` treats every empty brief box on an ordinary wave as printing a suggestion. Require a usable take-off time and an actual displayed suggestion before comparing the lead. Keep the full published Logic settings for the day's checks.

**Regression test:** Change the lead on a published day containing only an empty line. Expect no pending amendment. Add a valid take-off and landing with an empty brief and repeat. This time expect the changed suggestion to read pending.

### 10. Two separate actions can appear as a move to the same place

**Medium — D169, D109, D338**

Put someone onto an empty programme position, then take him off again within approximately a second.

The saved history contains two separate actions. The changes window combines them into a move from SODB to SODB. I reproduced this with two distinct saved actions.

This is the wider form of the existing small history issue concerning a desk's extra person.

**Cause and fix:** `ui/changesmodel.ts` → `linesOf` joins nearby additions and removals by person and time. Require the same recorded action and different places before describing a move. Keep separate actions visible in History even when their combined effect is nothing pending.

**Regression test:** Make two separate presses less than 1.5 seconds apart. Expect an addition and a removal in History, zero net pending changes, and no invented move. A genuine drag between two places must still produce one move.

### 11. A Traffic amendment can say “1 traffic → 1 traffic”

**Medium — D99, D100, D3014**

Publish a wave containing one Traffic line. Change its wording without adding or removing a line. Open **To go out**.

The list reports the same count on both sides, leaving the scheduler unable to see what changed from that list.

**Cause and fix:** `ui/pendlist.ts` → `valueWords` converts the Traffic list to its length. Use the existing Traffic comparison in `engine/trafficmarks.ts` to show the previous and replacement words, including additions and removals.

**Regression test:** Replace one Traffic line with different words. Expect the actual old and new words in the pending list. Repeat with identical neighbouring lines and a deletion.

## Leads I could not settle

- **Names in older history after a callsign change.** The history stores the author's name and identity, but `engine/editlog.ts` → `elogWho` prefers the current callsign. D1589 requires the historical name. The backlog places the history-name work at the database step, so I have kept this separate from the release findings. A rename followed by reopening old history would establish the precise remaining scope.
- **Changes made through a saved-plan switch or version load.** These actions record a sentence about replacing the day. I could not establish that every individual difference subsequently gets the right editor in the pending list. A two-admin test with different plans, overlapping edits and a restored version would settle it.
- **Physical phone and keyboard behaviour.** I traced the shared commands and controls, but did not establish the actual touch and keyboard behaviour in a rendered browser.

## What I checked and found right

- A member's attempt to publish was refused. An admin reduced to View was also refused publication in the other squadron.
- A missing end time prevented both signing and publishing in my checks.
- Undo of an amendment returned the day to the Original and cleared the working signatures. Redo restored the issued amendment.
- A published Saturday retained its original OIL settings. Changing the full-day threshold raised a pending change when the earned leave would change, while preserving the issued amount.
- The current history-clearing control is permitted until the database step under D1752. The saved history is separated by squadron.
- The published version and the working copy remain separate through the ordinary amendment and version-loading paths I checked.

**Verification limits:** The exported copy had no installed browser-test dependencies. I used isolated, in-memory checks of the supplied engine and application commands, with unavailable screen-rendering dependencies substituted for the command checks. I did not run the full automated suites, a real browser reload, or a phone walk. The regression tests above are specifications for the fixing chat. No test or source file was written.

**Rulings:** None added or changed.