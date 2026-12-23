# Astra R4 — Chat 389, 13 Dec 26

Independent read of the exported copy of `d4cf3f72b`.

**Six findings. I would hold the release for findings 1–4.** They can change access in the wrong squadron, undo a suspension, leave a squadron without its own admins or create a second person from one request.

I reproduced the underlying failures using the app's own commands in memory. For simultaneous changes, I used separate copies of the starting records and the app's browser storage code. I could not run two actual browser tabs or walk the screens because the exported copy lacks the installed dependencies.

## 1. Undo and Redo change another squadron's access

**D2593, D148**

A master admin picks 149, opens Admin → Users, finds a 150 admin and gives him Plan of 149. He then picks 142 and presses Undo.

The app removes Plan of 149 while 142 stays in view. Redo puts it back. I reproduced the same failure with View and with suspending a 149 member.

The change must wait on 149's Undo list until the admin returns there.

**Cause.** `undo/timeline.ts`, `recordEntry`, `unitsOf` and `inUnitView`. The app works out which squadron owns a change from the records it changed. Account and access records carry no squadron in their record names, so these changes are treated as available everywhere.

**Fix.** Record the squadron in view when the account change is made. Keep that information through Undo and Redo. Use it both when deciding whether the buttons are available and when carrying out the change.

**Test.** Give Plan on 149, switch to 142 and check that Undo cannot remove it. Return to 149 and undo it. Switch back to 142 and check that Redo cannot restore it. Repeat for View and Suspend, including the button's explanation when greyed.

## 2. Two admins can suspend each other, leaving no home admin

**D2247**

Give 149 exactly two enabled admins of its own, with a 142 admin holding Plan of 149. Both 149 admins open Users in separate tabs before either changes anything.

Each suspends the other. Both changes succeed. After reloading, both accounts are suspended.

The outside Plan holder must never allow 149 to lose its last own admin.

**Cause.** `state/accounts.ts`, `updateAccount` and `lockProblemFor`, and `state/perms.ts`, `lastAdminViolation`, check the accounts loaded in each tab. `storage/browser.ts`, `BrowserBackend.putMany`, accepts the two changes without checking their combined result.

**Fix.** Check the acting admin's current authority and the remaining admins of every affected squadron against the latest saved records, with no other writer able to intervene before the save finishes. Refuse the entire second change.

**Test.** Start both tabs with the same two enabled admins. Save the first suspension, then attempt the second without reloading. Require one enabled home admin after reload and no bell line for the refused change.

## 3. Saving an open row can silently reverse someone else's suspension

**D3101, D3167**

A master admin opens a 149 member's row and edits his defence mail. Before he presses Save, 149's own admin suspends that member in another tab and lets the save finish.

The master admin presses Save. After reload, the new mail is there **and the member is enabled again**. The warning that the row changed never appeared.

I also reproduced a related first-use failure. With two tabs opened before the first account save, adding an unrelated person in one tab can reverse a suspension saved in the other.

**Cause.** `ui/UsersPanel.tsx`, `judgeRow`, and `ui/useraccess-model.ts`, `accessChangedSince`, detect changes known to their own tab. `state/accounts.ts`, `writeAccounts`, can then write the old account over the newer one. On the first save it can write every starting account.

**Fix.** Compare the saved version of the person's account and access against the version recorded when the row opened. Make that comparison and the write indivisible across tabs. Initialise the starting accounts once and thereafter write only changed records.

**Test.** Repeat the mail-and-suspension sequence. Require the changed-row warning, the original mail and the suspension after reload. Repeat from a fresh installation with an unrelated addition, requiring both the new person and the original suspension to survive.

## 4. One waiting request can create two people

**D204, D214, D2324**

A 149 admin and a master admin both open the same waiting request. Both choose Give access → New person.

The first approves it. Without reloading, the second corrects the callsign to another free name and approves it too.

Both approvals succeed. Two people are saved. Only one usable account remains for the requested sign-in after reload.

**Cause.** `state/accounts.ts`, `approveRequestNew`, checks the request held in its own tab. Each approval creates a different person and account. `readAccounts` resolves the competing sign-ins on reload, but both people remain.

**Fix.** At the final save, require the original request still to be waiting and the sign-in and callsign still to be available. Save the person, home squadron, posting-in record, account and removal of the request together. Refuse the losing approval in full.

**Test.** Approve one request twice from separate starting copies, using different free callsigns. After reload require exactly one person, one account, one home squadron, one posting-in record and no waiting request.

## 5. Another squadron's archived callsign is accepted without asking

**D2632, D2633, D2655, D286**

Archive a person on 142. A 149 admin with no authority over 142 enters the same callsign under + Add a person.

The new person is added immediately. Nobody asks whether this is the same person. The 142 admins receive no bell line. I reproduced this through approval of a waiting request too.

A callsign still held by a live person is refused, but the refusal does not identify his squadron.

**Cause.** `ui/UsersPanel.tsx`, `PersonFields`, `pressAdd` and `GiveForm`, and `state/roster-add.ts`, `callsignProblem`, do not carry the required cross-squadron check through to the two account-creation commands in `state/accounts.ts`.

**Fix.** Check the callsign currently typed. Show each matching archived person's squadron, seat, CAT and archive date. Require “Someone new” before allowing Add person. Send the other squadron's bell line only when the addition succeeds. Keep the transfer option for its agreed later build. Name the squadron in a live-callsign refusal.

**Test.** Use matching archived people on 142 and 150. Check cancellation, changing the typed callsign and confirming a new person. Require no save or bell before confirmation, then one addition and the appropriate bell lines. Repeat through request approval.

This is already covered by the outstanding work on archived callsigns.

## 6. A brand-new admin is never told he was made an admin

**D3328, D2952, D2251**

On 149, add a brand-new person with defence mail and choose Admin. Alternatively, approve a request as a new person with Admin selected.

The account is created correctly, but the new admin gets no “Made an admin” bell line. Giving an admin sign-in to someone already on the roster does produce the line.

**Cause.** `state/accounts.ts`, `addPersonAndAccount` and `approveRequestNew`, omit the account-change notification used by `commitIntent`. `state/acctlines.ts`, `newSignInWas`, and the corresponding check in `state/perms.ts` also treat the new admin as though he was already one.

**Fix.** Treat creating a person with an admin sign-in as making him an admin. Include the bell line in the same command and have the save check require it. Keep the initial demonstration accounts separate.

**Test.** Exercise both creation routes, sign in as the new admin and require exactly one line naming who made him an admin. A new member gets none. A refused creation leaves neither an account nor a bell line.

## Leads I could not settle

- **A person whose home squadron cannot be read.** With the home information deliberately unavailable, I reproduced a Plan holder appearing among another squadron's own people and that squadron's admin being allowed to suspend him. `usersView`, `rowLocks`, `otherSquadronProblem` and `homeUnitViolation` need positive proof of his home before exposing those controls. D2625 and D2622 apply. I could not establish a normal route that creates this condition in today's browser store. Check it against the shared-store loading path before the database move.
- **A command carrying the wrong record.** A command meant to mark an access request seen accepted a changed account row when called directly. The check in `registerPeopleSettingsCore` and `isWritingOwnChanges` needs to distinguish which records each command may write.
- **A posting's suspension reason can be removed independently.** A directly constructed account change removed the overseas posting's suspension reason while leaving the account suspended. Undo post out then brought the person back still suspended. `postingMarkViolation` needs to check removal as well as addition of that reason.

I found no ordinary screen control that produced the last two failures. Under D2955, I would retain them for the database access review, with tests refusing both commands.

## What checked out

- A deliberately refused new-person approval left the request waiting and created no person or account. Retrying succeeded.
- An overseas posting's own suspension was reversed correctly by Undo post out. A suspension imposed separately by an admin survived that Undo.
- A Plan holder could give View but could not grant Plan, make a home admin, change a home admin's sign-in or undo a demotion to regain that authority.
- A member's account changes and an approval for the wrong squadron were refused.
- Changes made through Undo and Redo in the same tab correctly invalidated an already-open access row. Adding a person stayed outside ordinary Undo.
- Searching another squadron's people found their callsigns without exposing their sign-in mail through search.

**Verification limits.** This was a code read with focused in-memory reproductions. The full test suite, actual concurrent browser tabs, desktop and phone interaction, and physical sign-in and reload walks remain unverified. No files were changed, committed or pushed.

Rulings: none.