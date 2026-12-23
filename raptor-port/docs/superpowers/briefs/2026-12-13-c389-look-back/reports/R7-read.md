# Chat 389 · R7 — Accounts and permissions

Independent read of the exported copy of `d4cf3f72b`.

**Five findings and one unresolved lead.** The first affects who can delete other people's commitments. I recommend resolving that before going live.

This was a read-only code review. The tests below describe how to reproduce each finding. I did not run them or walk the app in a browser.

## 1. Findings

### 1. A member can delete a shared input after a scheduler has added him to it

**High priority — D755, D763**

1. Turn on the setting allowing members to file for others.
2. A member files a Meeting through **Inputs → + Input → Several people**, picking two other members and leaving himself out.
3. A scheduler opens that Meeting, adds the original filer to those two people and saves.
4. The original filer signs in, opens the Meeting, presses **Delete** and confirms deletion for everyone.

The app allows him to delete the whole Meeting. He can also change it for everyone.

Once a scheduler has added someone alongside the existing people, changing the shared input for everyone belongs to the scheduler. The member retains the right to take himself out.

**Cause.** `state/perms.ts`, `allPutBy` (line 539), disregards who added the filer's own name. That exception was intended to protect a member who expands his own one-person input into a group. It also covers a scheduler adding the filer to an existing group. `filedForOther`, `mayChangeInput` and `inputBreach` all accept the same mistaken answer.

**Fix.** Distinguish a member taking over his own one-person input when he expands it from a scheduler subsequently adding him to an existing group. Preserve that distinction through saving and Undo. Apply the same ownership check to the window, deletion, changes of people and the shared OIL answer.

**Failing test.** File the two-person Meeting, have the scheduler add its filer, then sign in as that filer. Expect the window to be read-only for changes affecting everyone, direct deletion to be refused, and taking himself out to leave the original two people intact. Separately verify that a member expanding his own one-person input still keeps his permitted editing rights.

### 2. Removing someone from a shared input can leave a scheduler's old LATE exemption in force

**D1620, D1586, D763**

1. A member files a late Meeting for himself and two others.
2. A scheduler drops its LATE mark on the Scheduler Board.
3. The member opens the Meeting in Inputs, removes one of the other people and presses **Save**, changing nothing else.

The membership changes, but the scheduler's earlier decision to hide LATE remains. The schedule continues to hide the mark.

D1620 requires a member's subsequent change to remove that exemption. If the change is late, everyone should see LATE again.

**Cause.** `ui/inputedit.tsx`, `commitInput` (lines 2367–2379 and 2422–2450), clears the exemption for changed fields or added people. A removal alone takes neither path, even though `stampChanged` records the change. `state/view.ts`, `lateShown`, continues to honour the exemption.

**Fix.** Clear the exemption when a member filer removes another person, recording the change date consistently with other member edits. Preserve the separate treatment of a participant simply withdrawing himself and of a scheduler making the change.

**Failing test.** Start with a late shared Meeting whose mark has been dropped. Remove another person as the member filer, keeping every other field unchanged. Expect LATE to return on the schedule. Undo should restore both the person and the earlier exemption. Repeat as a scheduler and expect the exemption to remain.

### 3. The next person's sign-in name disappears when only a document is still saving

**D2205, D2322, D3469, D3953**

1. Someone attaches a document and signs out while the document is still saving, after the other changes have saved.
2. On the same computer, another person enters a valid username and password and presses **Sign in** before the document finishes saving.
3. Let the document save successfully.

The app correctly waits and reloads. The next person arrives at an empty sign-in form, losing the name he just typed and the message **“Saved. Press Sign in again.”**

D2322 requires that name and message to survive the reload. The password must never be kept.

**Cause.** `ui/Login.tsx`, `changeSettling` and `submit` (lines 29 and 90–106), exclude a document-only wait from the path that keeps the name. `ui/logout.ts`, `signInWaitsForReload` (lines 357–360), still defers entry and arranges the reload. `goReload` consequently has no name to carry forward.

**Fix.** Keep the validated username whenever an outstanding document save defers the next person's sign-in until reload. Clear it on successful immediate entry. Preserve the existing document-warning dismissal rules and never retain the password.

**Failing test.** Extend the shared-computer sign-out tests with a successful delayed document save. Submit a different valid sign-in before it completes, finish saving and recreate the sign-in screen after reload. Expect the new person's username, the saved message, an empty password and no access to the previous person's session.

### 4. Three additional demo accounts check passwords contrary to the agreed sign-in rule

**D166, D223**

1. Start with a fresh demonstration world.
2. Choose the additional 142 admin's sign-in.
3. Enter a non-empty password different from its demonstration password and press **Sign in**.

The app refuses the sign-in. The additional 149 admin and member accounts behave the same way.

D223 specifies that only the original two demonstration sign-ins check their passwords before the database move.

**Cause.** `state/accounts.ts`, `SEED_PASS` (line 227) and `signIn` (line 736), now check five demonstration accounts. This behaviour is present on a fresh start, so D56 does not exclude it.

**Fix.** Restore the agreed distinction between the original two demonstration accounts and the additional demonstration accounts. Keep the password box and the requirement to fill it in. This concerns the temporary demonstration sign-in only.

**Failing test.** Start with fresh demonstration accounts. Verify that the original two reject an incorrect password, that the additional three follow the ordinary demonstration-account rule, and that every account rejects an empty password. Keep the existing incorrect-password sign-in tests against an account intended to check it.

### 5. Quals incorrectly tells admins that SXO automatically appoints a scheduler

**D149, D1651, D166**

1. As an admin, open **Quals → Edit → Edit quals**.
2. Hover over the SXO heading on desktop, or press its removal cross once without confirming removal.

The explanation says SXO determines who is automatically appointed a scheduler. It also refers to the former “VIEW AS” filter.

Changing SXO does not appoint a scheduler. The Scheduler tick is separate and belongs to admins alone.

**Cause.** `ui/QualsPage.tsx`, `WIRED.sxo` (line 94), supplies both the heading explanation in `qualsHead` and the removal warning in `delQual`. `state/quals-write.ts`, `updatePersonField`, treats SXO and Scheduler separately.

**Fix.** Remove the obsolete automatic-appointment and former-filter claims from the SXO explanation. Retain any genuine uses of SXO that the warning needs to describe.

**Failing test.** Open column editing, inspect the SXO heading and press its removal cross once. Neither explanation should claim automatic Scheduler appointment. Tick SXO on a person without a Scheduler tick and verify that Scheduler remains unchanged.

The actual restriction on members ticking Scheduler is working.

## 2. Lead I could not settle

### A future overseas posting may suspend someone who has since become a master admin

**D2205, D306**

A squadron admin arranges a future **Overseas Sqn** posting for another ordinary admin. Before the posting date, a master admin gives that person the master admin switch. Other squadron admins remain available.

The original posting was permitted when arranged. On its date, the automatic posting appears able to archive and suspend the newly appointed master admin without another master admin approving that change.

`leavewar/sync.ts`, `postOutProblem`, checks the master admin restriction when the posting is arranged. `poHeldReason` checks the last-admin restriction when it runs. `state/accounts.ts`, `saveAccess`, permits the intervening appointment. The automatic posting check in `state/perms.ts`, `postingPassViolation`, permits suspension while retaining the master admin switch.

**What would settle it.** Reproduce that sequence with a date advance and a reload, covering both a posting arranged by an ordinary admin and one arranged by a master admin. Establish whether granting the master admin switch is intended to approve an existing posting that will suspend that account.

I have kept this as a lead because the original instruction was authorised when given. D2205 does not expressly settle that intervening change of status.

## 3. What I checked and found right

| Area | Result of the code read |
|---|---|
| Sign-in and waiting for access | D2239 removes guest access altogether. A person waiting for approval stays on the access screen. A failed request save changes the pass and its first step to “Not sent yet”, with Retry available. |
| Master admin and squadron admin | The ordinary account controls protect master admin changes, prevent users changing their own accounts and distinguish an admin's rights from the Scheduler tick. |
| Last admin | The checks consider active accounts, future changes of squadron and Plan rights. A Plan holder cannot replace the last admin of an established squadron. A posting that would leave it without an admin waits. |
| Quals | Members can change their own permitted qualifications. Another person's row, callsign, Management and Scheduler are protected in the editing controls and when saving. |
| Inputs | The restrictions on filing leave, medical and SANS availability for others are present. Shared commitments and withdrawal have separate checks. Findings 1 and 2 concern exceptions within those paths. |
| Leave War | Members' own-row bidding, open dates, past dates, bid decisions, admin-only settings and imports are checked. Balances checks ownership, permitted figures and the admin's lock when saving. |
| Undo, Redo and member view | The shared checks reapply ownership and permissions. Signing out clears the previous person's Undo history. Switching to member view removes the ordinary admin editing powers. |

**Coverage limits.** I traced the screen controls, shared saving paths, role changes, Undo and Redo handling, and reload logic. The export has no installed application dependencies. Automated tests and actual phone, desktop and keyboard walks were **not run**. I cannot certify every interaction from this read alone.

No files changed. No commits or pushes.

**Rulings:** None made in this session.