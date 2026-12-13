# Chat 389 — R5 guard rail review

**I found eight failures in the current code.** The most serious let an admin undo another squadron’s change or lose unsaved work without a warning.

Three findings concern work already deferred under D2636. I have distinguished those from faults in the guard rail already built.

This was an independent, read-only code review. I changed no files. The tests below are the regression tests I recommend. I did not run them.

## 1. Findings

### 1. Undo can change someone’s access in another squadron

**High harm · D148, D2593 · Deferred under D2636**

1. Sign in as a master admin on 142.
2. Open Admin → Users, change a 142 member’s role to Admin and save.
3. Pick 149.
4. Press Undo on Admin.

The change to the 142 account remains eligible for Undo while 149 is showing. Redo has the same weakness.

The rule says that change must wait until 142 is picked again.

**Cause** — `undo/timeline.ts`, `unitsOf`, `inUnitView` and `ownStepInView`. The app works out which squadron owns an Undo step from the records changed. Account and access records can carry no squadron in their record names. Such steps pass the check everywhere. `state/accounts.ts`, `saveAccess`, makes such a step.

**Fix** — Record the squadron in which an access change was made alongside its Undo step. Keep that information through Undo and Redo. Check it before offering either button, and explain when the person's changes belong to another squadron.

**Failing test** — Make that role change on 142, pick 149 and press Undo. Expect the account unchanged and the step unavailable. Return to 142 and undo it. Pick 149 again and verify Redo waits for 142 too.

Include a second admin changing the same account in the meantime. Returning to 142 must still refuse an Undo that would overwrite that newer change.

### 2. Undo of a new squadron can throw away unsaved Tracker edits

**High harm · D2825, D2594 · Deferred under D2636**

1. As a master admin, create 151 with **+ New squadron** and pick it.
2. Open Tracker → Edit chart layout.
3. Press **+ Acad**, give the event a name and finish editing without pressing Save changes.
4. Open Admin and press the top bar’s Undo while the creation of 151 is the next change it would undo.

The app can remove 151 and return to 142 without asking what to do with the unsaved chart. The Tracker then drops the edit when it leaves 151.

An ordinary squadron pick would ask first.

**Cause** — `state/undo-wire.ts`, `squadronRefusal`, lines 752–769, closes the windows and proceeds immediately. It never calls the Tracker’s question or waits for a save. `tracker/app/core.js`, `leaveSquadron`, lines 425–443, clears unsaved chart work during that move.

**Fix** — Give an Undo or Redo that moves squadrons the same waiting and Tracker checks as a pick. After the answer, check that the same step can still run and that any necessary save succeeded before removing the squadron.

**Failing test** — Set up the sequence above and check all three answers. Stay must leave 151 and its chart untouched. Discard must allow the move. Save must finish successfully before the move can proceed. A failed save must leave 151 in view.

### 3. An OIL list card silently drops an unfinished Admin form

**High harm · D3349, D3613, D3413 · Already filed**

1. Open Admin → Users → Add a person.
2. Type the person’s sign-in name and callsign.
3. Open a day’s OIL list from the bell, for the same squadron.
4. Press an input’s card in that list.

Inputs opens and the unfinished person disappears. There is no discard question.

The rule requires a question because the page change loses a form containing two changed boxes.

**Cause** — `ui/OilDayList.tsx`, `openInput`, line 166, explicitly skips the question on the page change. `state/guard.ts`, `askDiscardAt`, line 182, honours that instruction. An existing test in `ui/msq-guard-pagedoor.test.tsx`, lines 532–545, even expects this silent loss.

**Fix** — Remove that exception after the required drawing is approved. Keep the OIL list open and retain the checks that the input still exists. Pass the answer through to the normal page change.

**Failing test** — Press the actual input card over the unfinished Admin form. Expect one question naming Add a person. Keep editing must retain both fields. Discard must open the input, leave the OIL list open and record no OIL answer.

### 4. Undo changes the count of boxes edited in a place’s row

**High harm · D3349, D3613**

1. As a master admin, open Admin → Squadrons and save a place named **North**.
2. Rename it **South** and save again.
3. Reopen South. Type **North** and choose a different time zone. Leave both changes unsaved.
4. Press Undo to take back the previous saved rename.
5. Pick another squadron.

The open form started with South and the original time zone. Both controls were changed. After Undo puts North back in the saved record, the app counts only the time zone as changed. The next pick can silently throw it away.

The reverse is possible too. Undo a saved change to both fields while an untouched place editor is open and the app can count two changes the person never made in that editor.

**Cause** — `ui/SquadronsPanel.tsx`, `PlaceEditor`, lines 162–169, compares the draft with the place’s **current saved values** on every redraw. D3613 says to compare with the values the form opened with. The neighbouring squadron move editor already retains those opening values.

**Fix** — Keep an unchanged copy of the opening name and time zone for the lifetime of that editor. Use it for both the changed-box count and the discard decision. Continue to check the current saved record when Save is pressed.

**Failing test** — Run both sequences above, including Redo. The first must still ask after Undo. The second must leave quietly because the person changed neither box. Repeat with another admin’s update supplying the changed saved record.

### 5. A withdrawn bell line can still complete its earlier tap

**High harm · D1693, D1699, D2437, D3349**

This concerns a change arriving while a question is still on screen.

1. An admin who can plan 142 and 149 opens Help on 149 and changes both fields of Report a problem.
2. Press an unread bell line about an existing 142 input which another admin changed.
3. While the discard question stands, the other admin undoes the change. The input still exists but its unread notification is withdrawn.
4. Answer Discard.

The waiting tap can still act on the old notification, close the report and open 142’s input.

The withdrawn notification should no longer take the person anywhere.

**Cause** — `ui/topstate.ts`, `stillHis`, line 167, and `tapStands`, line 240, ask whether the old notification would still qualify for display. `state/notices.ts`, `noticeLive`, can return true for an ordinary input notification which has already been removed from the list. The pending tap retains its old copy.

The existing test for a notification disappearing changes its recipient. Removing the notification while leaving its recipient and input unchanged exercises a different case.

**Fix** — Find the notification again by its identity among that person’s current stored and calculated notifications. Check its current eligibility and destination before continuing. If it has disappeared, cancel the pending tap and preserve the work.

**Failing test** — While the card stands, apply the second admin’s Undo so the notification is removed and the input remains. Then answer Discard. Expect 149, Help and both report fields to remain. Repeat with the Tracker’s question standing and verify the old tap cannot save or discard the chart either.

The code permits this sequence. I could not establish live delivery between two running sessions in this export.

### 6. Changing the Calendar to Month loses an imported holiday sheet

**Medium harm · D3613, D3413 · Already filed**

1. On a phone, open Calendar → Holidays.
2. Press Import sheet and choose a valid holiday sheet.
3. Wait for the preview showing the holidays to add.
4. Press Month, then return to Holidays.

The preview is gone. The person was never asked whether to discard it and has to import the file again.

There is a second way to reach the same loss. Open the preview on a wide desktop, then narrow the window until the Calendar changes to tabs with Month selected.

**Cause** — `ui/DaysWindow.tsx`, `DaysBody`, lines 245 and 328–330, removes the Holidays section when Month is shown. `ui/HolidaysPanel.tsx`, `HolidaysPanel`, lines 142–147, keeps the preview inside that section. Removing the section destroys the preview and removes it from the guard’s count.

**Fix** — Retain the holiday preview when the Calendar changes tabs or layout. If pressing Month is meant to discard it, ask before changing tabs. A resize must preserve it automatically.

**Failing test** — Import a sheet, change tabs and resize across the two-column boundary in both directions. Verify that the preview survives or an explicit Discard was given. Closing the Calendar and picking another squadron must still ask while the preview waits.

### 7. Logout does not ask about a failed save

**Medium harm · D2594 · Deferred under D2636**

1. Sign in and make a change whose save fails.
2. Confirm the **Not saved** band and Retry are showing.
3. Leave no other unfinished form or chart open.
4. Press Logout, on the desktop and through the phone menu.

The session ends without asking about that failed save.

There is some protection already. The app holds back its reload while a save is outstanding. I found no basis for claiming that Logout immediately erases the failed change. The missing confirmation itself breaks D2594.

**Cause** — `ui/logout.ts`, `signOut`, lines 91–147, checks unfinished forms and the Tracker, then resets the session. It never asks about the failed save before doing so.

**Fix** — Add the failed-save confirmation before ending the session. Keep Logout available, retain the existing reload protection and leave the **Not kept** case alone.

**Failing test** — Force a save failure after sign-in. Logout must ask. Staying must preserve the session, change and Retry button. Confirming Logout must end the session. Repeat with Not kept and verify it raises no failed-save question.

### 8. Keep editing can leave the saved draft out of sight

**Medium harm · D3413, D3442, D3446 · Already filed**

There are two routes.

- **Admin → Data.** In Clear old clutter or Clear edit history, change Period to A specific date and choose a date. Move to Users, try to leave Admin and press Keep editing.
- **Inputs → List.** Open Default window, change Weeks ahead and the Sunday tick. Move to SANS or Medical, try to leave Inputs and press Keep editing.

The work remains in memory but the person is left looking at the other section or tab. The question promised to return them to their work.

**Cause** — `ui/DiscardCard.tsx`, `keepEditing`, lines 105–130, knows how to reopen Users and Squadrons, but not Data. `ui/InputsPage.tsx`, lines 413–440, reopens Default window only if the list is already showing.

**Fix** — Restore the correct Admin section or Inputs tab first. Open its editor, bring the changed control into view and return the keyboard to it. Apply the same behaviour to Escape.

**Failing test** — Exercise both Data forms and Default window on a desktop and phone, including returning to the phone’s list of Admin sections. After Keep editing or Escape, expect the correct editor visible, the original draft intact and the keyboard in its box. Nothing should be cleared or saved.

## 2. Leads I could not settle

**Automatic changes of squadron or access.** D2405 and D2591 call for the app to stop under a refresh card. The current code still contains the earlier arrangement which moves the schedule and holds individual windows or the Tracker. This is part of the deferred work under D2636. I would settle the remaining cases with a midnight posting, a Plan withdrawal and a failed Tracker switch, each with an unfinished form open. Check what remains actionable before and after signing in again.

**Keyboard access behind a pop-up.** The discard card and several pop-ups use different drawing layers. The backlog records a keyboard route where the question stands behind the open window. A real browser check with Tab, Enter and Escape would establish which windows still hide it in this version. I have not counted this as a confirmed additional finding.

**A save failing during the closing of a bell destination.** The bell checks for a failed save before closing work and waits for an outstanding save afterwards. I would force a failure at the exact moment a focused box saves on leaving it. D3368 requires the original page and squadron to remain, with the windows already closed and the notification unread. I could not prove that the failure can arrive in the gap between those checks.

## 3. What I checked and found right

- An ordinary squadron pick checks access again after waiting, asks about unfinished forms before the Tracker, and closes work while the original squadron is still selected.
- The member-view switch follows the same basic order in both directions.
- The ordinary form threshold is two changed controls. The Input window uses one. Search boxes and controls that save themselves are excluded.
- Keep editing is the safe initial keyboard choice. A replacement discard question cancels the earlier question, and the card guards against a second tap passing through to the screen underneath.
- The bell checks for a deleted input before entering its squadron. The normal pick and bell paths stop at a failed save and retain the Retry route.
- Undo and Redo carry the discard answer for the particular step and direction. Leave War changes that move to another period receive a further check before the move.
- Logout already asks about unfinished forms before asking about the Tracker. Its session reset clears the previous person’s Undo history.

**Coverage limit** — I read the supplied guard code, its callers, relevant tests, rulings and backlog. I did not run the app, automated tests or a phone and desktop walk. The exported copy lacks the installed project dependencies. The findings above are code findings awaiting reproduction.

**Rulings:** None made during this review. No files changed, committed or pushed.