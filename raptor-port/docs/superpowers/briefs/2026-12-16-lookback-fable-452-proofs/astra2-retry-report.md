Astra 2 (retry under D4220), read an exported copy of 4a3c1370c9 (chat 452's blind copy).

**Seat** — Astra 2, GPT-6 Codex. I cannot independently confirm the requested GPT-6.3 model designation.

**Verdict — the app does not yet conform throughout.** The most consequential finding is that Undo and Redo can change another squadron’s records while the person is looking at the wrong squadron.

I ran **315 existing tests across 25 files. All passed.** I also ran failing tests for the differences below. Some of those differences are already on the backlog.

All new tests are in `raptor-port/src/zz-scratch-astra2/`. The app’s source is unchanged.

## Findings

### 1. Undo and Redo change the wrong squadron’s records

**Who** — A master admin and a 142 admin holding Plan of 149.

**How to reproduce**

- On 142, give Ranger View of 149. Pick 149 and press Undo.
- On 142, change Ranger’s initials in Quals and save. Pick 149 and press Undo.
- Alternatively, undo that Quals change on 142, pick 149 and press Redo.
- As Hunter, file a meeting for Ranger on 142. Pick 149 and press Undo.

**What happens**

| Action pressed on 149 | Result |
|---|---|
| Undo the access change | Ranger loses View of 149. His bell line disappears. |
| Undo the Quals edit | Ranger’s 142 initials revert. |
| Redo the Quals edit | Ranger’s 142 initials change again. |
| Undo the meeting | The 142 meeting disappears, along with its bell and history lines. |

The buttons are live. Each press commits a change. I reproduced the meeting and Quals cases with a Plan holder as well as checking the master admin’s buttons.

**Ruling** — D2593. A change waits on the squadron where it was made. An access change belongs to the page on which it was saved.

**Cause** — `src/undo/timeline.ts`, `unitsOf`, `inUnitView`, `newestUndoable` and `mostRecentlyUndone`. The app works out the squadron from the changed records’ identifiers. Where those identifiers give it no squadron, it accepts the step on any squadron. The separate checks for Leave War and Tracker do not resolve this for these records. `src/state/undo-wire.ts`, `unitInView`, supplies the current page’s squadron.

**Fix** — Record the originating squadron when the step is made. Use it when selecting both Undo and Redo, including access changes. Preserve the existing checks on whether the person still has the right to reverse the change.

**Failing tests**

`buttons.test.tsx`

- `D2593 a View change saved on 142 waits for 142 Undo`
- `D2593 Quals Undo waits for the squadron edited`
- `D2593 Quals Redo by button waits for the squadron edited`
- `D2593 a 142 duty waits for 142 after pressing Undo on 149`

`follow.test.tsx`

- `D2593 Plan holder cannot undo a 142 meeting on 149`
- `D2593 Plan holder cannot redo a 142 Quals edit on 149`

### 2. A correctly greyed Undo does not explain where the change went

**Who** — A master admin working across squadrons.

**Steps** — Make a schedule change on 142. Pick 149 with no change of its own waiting.

**What happens** — Undo is correctly unavailable. Its description says only “Undo”.

**Ruling** — D2593 also requires an explanation that the change is waiting on 142.

**Cause** — `src/undo/timeline.ts`, `newestUndoable` skips the other squadron’s step without retaining why. `nothingToUndoWhy` consequently has no explanation. `src/ui/topstate.ts`, `globalUndoEngine`, falls back to “Undo”.

**Fix** — Remember the squadron of an otherwise available step that was passed over. When there is nothing to undo here, explain where that step is waiting.

**Failing test** — `buttons.test.tsx` · `D2593 grey Undo gives the squadron for a waiting schedule edit`.

### 3. Users offers changes to a master admin that it will refuse

**Who** — A squadron admin looking at a master admin from his own squadron.

**Steps** — As Hunter, open Saber’s row in Admin → Users. Try changing the sign-in, suspending him, archiving him or confirming Delete. Separately, open an archived master admin’s row and press Restore.

**What happens** — The role is locked, but the sign-in box and the other actions are live. Each subsequently refuses the change. Restore does the same.

The refusals are effective. I checked the account, saved changes, bell, change history and Undo list. None changed.

**Rulings** — D2205 and D200, together with §11 of the data model. Only a master admin changes a master admin’s account. A master admin cannot be deleted while holding that status.

**Cause** — `src/ui/UsersPanel.tsx`, `rowLocks`, `PersonEditor` and `ArchivedEditor`. The master restriction is applied to the role box without consistently applying it to the rest of the row. The saving side already checks `masterChangeProblem` and `masterDeleteProblem` in `src/state/accounts.ts`, `archiveProblem` and `restoreProblem` in `src/leavewar/sync.ts`, and `deleteProblem` in `src/state/person-delete.ts`.

**Fix** — Use those same answers when drawing the row. Make the unavailable controls inactive and explain why before someone starts editing. Keep the refusal when saving.

**Failing tests** — `master.test.tsx`

- `D2205 Users offers no live changes to a master account for a home admin`
- `D2205 Users Archived offers no live Restore of a master admin by a home admin`

### 4. Quals offers the same forbidden change through the callsign box

**Who** — A squadron admin editing a master admin’s Quals row.

**Steps** — Open Quals, select All, press Edit and change the master admin’s callsign.

**What happens** — The box accepts the new name. The app then puts the previous name back and says “Only a master admin can do that”.

No record, bell line, history line or Undo step was created.

**Rulings** — D2205 and D200.

**Cause** — `src/ui/QualsPage.tsx`, `qualsTable`, uses the general admin permission `mayRenameCallsign` from `src/state/perms.ts`. `src/state/quals-write.ts`, `updatePersonField`, additionally checks the particular person through `masterChangeProblem`.

**Fix** — Decide whether the callsign is editable for that particular person before drawing its box. Leave the other permitted Quals fields available.

**Failing test** — `master.test.tsx` · `D2205 Quals offers no live master callsign to a home admin`.

### 5. Leave War gives the wrong explanation for a refused restoration

**Who** — A squadron admin taking back a master admin’s overseas posting.

**Steps** — A master admin posts another master admin overseas. A squadron admin opens that man’s Leave War posting window and presses Undo post out.

**What happens** — The window stays open and says “That did not save”. The same restoration attempted through Users explains that it requires a master admin.

The man remains archived and his sign-in stays suspended. No saved change, bell line, history line or Undo step followed the refusal.

**Rulings** — D2205 and D200. The same restriction applies through either window.

**Cause** — `src/leavewar/ui/Matrix.tsx`, `Matrix`’s posting-window `onUndo`. It asks `undoPostOutProblem` in `src/leavewar/sync.ts`, which omits the master-admin explanation. The subsequent restoration fails and the window uses its general failure message.

**Fix** — Have `undoPostOutProblem` return the applicable master-admin refusal before attempting the restoration.

**Failing test** — `master.test.tsx` · `D2205 Leave War Undo post out explains the master admin restriction`.

The existing `ui/msq-s2-u2fix2-postsheet.test.tsx` passes because it expressly expects the general failure message.

### 6. Give access directs a Plan holder to a change he cannot make

**Who** — A 142 admin holding Plan of 149.

**Steps** — Someone requests access to 149 using the callsign of Kestrel, an existing 149 admin. As Hunter, open the request and press Give access.

**What happens** — The note tells Hunter to change the sign-in on Kestrel’s row. Opening that row reveals the correctly locked sign-in box and the explanation that only 149’s own admins or a master admin can change it.

The request is still waiting. The incorrect advice itself saves nothing.

**Rulings** — D2998, D2806 and D200.

**Cause** — `src/ui/UsersPanel.tsx`, `rosterMatch` and `GiveForm`. The matching note distinguishes the person’s own account from other accounts. It does not ask whether this particular admin may change the matched sign-in. `rowLocks` already makes that distinction.

**Fix** — Use the matched account’s actual sign-in permission when composing the advice. Tell Hunter to ask 149’s own admin or a master admin.

**Failing test** — `accounts.test.tsx` · `D2998 Give access directs a Plan holder to someone who can change the matched admin sign-in`.

### 7. Quals carries another squadron’s returning-person prompt across a switch

**Who** — A 142 admin holding Plan of 149.

**Steps** — Pick 149. Suspend Osprey and enable him again. Open Quals, then pick 142.

**What happens** — Osprey’s row disappears correctly. The prompt saying he is back, with “Check his quals” and “Later”, remains on 142. Pressing the check action clears the reminder and tries to find a person absent from that roster.

**Rulings** — D2622 requires separate squadron views. D284 and D307 require the returning-person reminder.

**Cause** — `src/ui/UsersPanel.tsx`, `PersonEditor.onOff`, calls `markBack` in `src/state/view.ts`. The reminders last for the session. `src/ui/QualsPage.tsx`, `QualsPage`, filters them for archived and deleted people without checking their squadron. `qualsIds` does check the squadron. `checkBack` clears the reminder before trying to show the row.

**Fix** — Show reminders only for people on the current squadron’s roster. Keep the other reminders waiting for their own squadron.

**Failing test** — `screens.test.tsx` · `D2622 Enable in 149 keeps Check his quals on 149`.

## Further confirmed differences already covered by later rulings or the backlog

These are present in the exported app. I would keep them with their existing work rather than file duplicate jobs.

### 8. A new person made an admin in one step receives no bell line

**Who** — A squadron admin adding someone, and the new admin.

**Steps** — On 149, use + Add a person, supply a sign-in and choose Admin. Repeat through Give access → New person on a waiting request.

**What happens** — Both routes create the right account in the right squadron. Both record a change-history line and an Undo step. The waiting request is answered. Neither route creates the new admin’s bell line.

**Rulings** — D3328 extends D2952 to a brand-new person.

**Cause** — `src/state/acctlines.ts`, `newSignInWas`, `tellAccess` and `accessParts`, and `src/state/perms.ts`, `madeHere`. The comparison requires the person to have existed before the change. For someone created in that same change, it consequently finds no promotion to announce.

**Fix** — Recognise the new admin in the same saved action and require exactly one personal “Made an admin” line signed by the person who gave access. Apply the same answer through both forms.

**Failing tests** — `follow.test.tsx`

- `D3328 new admin gets his own bell through Add a person`
- `D3328 new admin gets his own bell through Give access`

The existing `state/msq-signin-admin-told.test.ts` expressly expects no line for these two cases under the earlier ruling.

### 9. An archived namesake in another squadron is mishandled

**Who** — A 149 admin without authority over 142.

**Steps** — Archive Ranger on 142. On 149, enter Ranger in + Add a person and complete the form. Separately, open a waiting request using that same callsign.

**What happens**

- Add a person immediately creates a new Ranger on 149. It records a history line and an Undo step. No bell line goes to 142’s admins.
- Give access says to restore the archived man locally. It does not identify 142 or direct the reader to its admin.

**Rulings** — D2632, D2633 and D2655. Reusing the callsign is allowed. The admin must first recognise the existing archived person and confirm “Someone new”. The actual add then tells the old squadron’s admins. The transfer request waits for the later Transfer work.

**Cause** — `src/ui/UsersPanel.tsx`, `PersonFields`, `pressAdd`, `archivedNote` and `GiveForm`. The add form lacks the confirmation. The request note does not distinguish the archived man’s squadron. `src/state/roster-add.ts`, `newPersonProblem` and `addRosterPerson`, together with `src/state/accounts.ts`, `addPersonAndAccount` and `approveRequestNew`, permit the new person without that confirmation.

**Fix** — Share the namesake check between both forms. Show the squadron, seat, CAT and archive date. Require the confirmation before enabling Add person, and send the old squadron’s notification when the addition succeeds.

**Failing tests** — `accounts.test.tsx`

- `D2632 D2633 D2655 Add asks about a 142 archived namesake before adding him on 149`
- `D2633 Give access names the archived man’s squadron instead of advising a local restore`

### 10. A one-squadron bell drops the other man’s home number

**Who** — A 149 admin who sees only 149’s bell.

**Steps** — A master admin gives Hunter of 142 Plan of 149. Kestrel opens his bell.

**What happens** — The Plan notification is present. Hunter’s name lacks the required 142 alongside it.

**Ruling** — D3326 resolves the earlier choice in D2731. The home number stays beside the other squadron’s man even when the reader sees only one squadron.

**Cause** — `src/state/belltap.ts`, `lineHome`, requires more than one squadron to be showing. `src/ui/topbits.tsx`, `bellMarks` and `AfterName`, consequently receive no home number.

**Fix** — Decide whether to show the other person’s home number independently of whether the bell needs a leading squadron column.

**Failing test** — `accounts.test.tsx` · `D3326 the 149 admin sees 142 beside the new Plan holder on a one-squadron bell`.

### 11. New squadron accepts a number longer than five characters

**Who** — A master admin.

**Steps** — Open Admin → Squadrons → + New squadron. Enter `ABC123`, choose an existing admin and save.

**What happens** — The squadron is created. The save produces a first-admin grant, a bell line and an Undo step. The change-history count did not increase in this test.

**Ruling** — D3330 allows letters and digits, at most five. The field should refuse the entry before anything is saved.

**Cause** — `src/ui/SquadronsPanel.tsx`, `NewSquadron`, permits twelve characters. `src/state/units-model.ts`, `validUnitNum`, and `src/state/units.ts`, `addUnit`, also accept twelve.

**Fix** — Enforce five characters in the form and when creating the squadron. Explain the limit beside the field. Preserve the ability to read previously saved squadron records.

**Failing test** — `accounts.test.tsx` · `D3330 a six-character squadron number does not create a squadron or first Plan`.

### 12. The master admin cannot choose a squadron’s starting colour

**Who** — A master admin.

**Steps** — Open + New squadron, then open an existing squadron for editing.

**What happens** — Neither form offers a colour choice. Creation selects the next colour automatically.

**Ruling** — D3331 requires the next unused colour to be preselected, with a choice at creation and the ability to change it later.

**Cause** — `src/ui/SquadronsPanel.tsx`, `NewSquadron` and `MoveEditor`, have no colour field. `src/state/units.ts`, `addUnit`, selects the value through `nextSlot` without accepting a choice.

**Fix** — Offer the eight starting colours with the next unused one selected. Save the master admin’s choice and allow a later change while retaining individual Display preferences.

**Failing test** — `accounts.test.tsx` · `D3331 the master admin can choose a starting colour when creating and editing`.

## What held in the checks I ran

These are the paths for which I found supporting evidence. They are not a blanket pass for every combination.

| Person | Result |
|---|---|
| Master admin | The picker gives access across squadrons. The publishing tests preserve the signer’s home number, including amendments. The Undo and squadron-creation exceptions are above. |
| Squadron admin | The ordinary Users and access routes passed the existing checks. Changes to master accounts were refused without leaving saved effects in my tests. |
| 142 admin with Plan of 149 | The existing role, sign-in and Plan restrictions passed. A permitted restoration of a 149 admin through the posting window worked in the existing test. The waiting-request advice, Quals reminder and Undo exceptions remain. |
| 142 admin with View of 149 | The tested desktop and phone menus offered View-only Sched and Help. The badge was plain and the admin switch unavailable there. |
| Member | The shared rules distinguish his own Quals row, his own inputs and the limited filing-for-others permission. Existing tests passed for the selected input and squadron cases. |
| Member holding View | The tested picker, landing page and menus limited the other squadron to its viewing pages. |
| Admin in member view | The tested return to admin view remained available where his underlying account held Plan. It was absent where the account held only View. |
| Waiting for access | The waiting card and request records were separate from the working pages. The selected request tests passed. |
| Suspended, archived or deleted | The selected sign-in and deletion tests passed. Restoration and deletion of a master account were refused in my tests. |
| Moved squadron | The selected move-related tests passed for the midnight change, previous access and previously published names. The move itself is reachable through code only. |

For Edit Schedule, the existing tests also confirmed that the relevant sign-off boxes offer the eligible outside planner with his home number. CUR CK retains the local list. A published day retains its original signer’s home number after a subsequent move.

## Not proved

- **Keyboard Undo and Redo changing the other squadron.** In `undo.test.tsx` the buttons were wrongly available, but the simulated Ctrl+Z and Ctrl+Y presses did not themselves save a reversal. The separate button tests establish the actual changes in finding 1.
- **A forbidden master-account change getting through.** The live controls are a real mismatch. The tested refusals left the records, bell, history and Undo list unchanged.
- **Every possible sign-in Undo after its recipient has read the bell.** I found an earlier expected behaviour in the existing tests. I did not establish a normal two-person sequence reproducing a further D3328 difference, so I have not counted it as a finding.
- **Every route to the returning-person reminder.** I reproduced Enable after manual suspension. The restoration code also creates reminders, but I did not separately reproduce every restoration route.
- **A further publication, Leave War or moved-person difference.** I have no additional failing test supporting one.

As requested, I left the web-only sign-in card, password box, same-browser propagation of rights and two-press Logout with a Leave War window open under D4182 and D4183.

## What I did not read or complete

I read the named permissions, account, roster, picker, schedule, Inputs, Quals, Leave War, bell and Undo paths selectively. I did not complete a line-by-line examination of every Leave War window, every Inputs editor, every command, or every combination of person, action and entry point. In particular, I did not independently exercise every phone-menu, bell-opening and keyboard route or establish all four saved effects for every permitted action.

The exported copy did not provide an independently verifiable D4220 ruling row. I followed the question and exclusions in the supplied brief.

The standard test runner stopped before collecting tests. I used a scratch-only configuration retaining the app’s test setup and omitting the workstation bookkeeping and file-ordering setup. All 25 existing files were run separately. I ran no browser test, build, installation or full suite.

I did not consult previous reviews, evidence sheets, git history or the other working copy. No application or project document was changed. I will answer the host’s past-misses list separately.

**Rulings:** None made in this review.