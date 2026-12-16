Astra 2 (retry under D4220), read an exported copy of 4a3c1370c9 (chat 452's blind copy).

## Past misses — separate follow-up

**One OPEN, seven HOLDS, two NOT CHECKED.**

I ran another **167 existing tests across 15 files**, all passing. I also wrote eight further checks in the permitted scratch folder. Seven passed and one reproduced the additional difference below.

### 1. Plan holder forgotten or wrongly admitted — OPEN

**The sign-in box of a master admin is live for a Plan holder.**

As Hunter, 142’s admin holding Plan of 149, pick 149 and open Kestrel’s row after Kestrel has become a master admin.

- The Role box is correctly locked.
- The sign-in box accepts a replacement.
- Save refuses it with “Only a master admin can do that”.
- The account, pending marks, history, bell and Undo list remain unchanged.

D2205, D2806 and D2998 require the restriction to apply to the Plan holder.

**Cause** — `src/ui/UsersPanel.tsx`, `rowLocks` and `PersonEditor`. The sign-in restriction checks the Admin role specifically, overlooking Master admin. `src/state/accounts.ts`, `updateAccount` and `masterChangeProblem`, correctly refuse the save.

**Fix** — Apply the master-account restriction when drawing the sign-in box, with the appropriate explanation.

**Failing test, run red** — `src/zz-scratch-astra2/past.test.tsx` · `1 and 10 - D2205 D2998 Plan of 149 never offers a live sign-in for a 149 master admin`.

The earlier finding about Give access directing Hunter to change an ordinary 149 admin’s sign-in also remains open.

The other checks held, including giving View, refusing to give or end Plan, refusing to make an admin, and permitting restoration under D2903.

### 2. Master admin acting as an admin in member view — HOLDS

Checked the squadron picker, page choices, schedule editing, account changes, Inputs, Quals, Leave War, Tracker and Undo.

The member view takes away the admin controls and editing rights. The master admin can return to admin view where D3341 permits it. His account still counts for the appropriate bell and sign-off purposes.

The relevant checks are `state/perms.ts`, `adminOfPage`, `pageUnit` and `maySwitchViewHere`, and `state/units-model.ts`, `levelFrom`.

### 3. Master admin becoming a member while retaining the mark — HOLDS

Checked the ordinary role change, the master-admin change, the redesigned Users row and the shared saving rule.

The ordinary change refuses to leave a member holding the mark. A master admin deliberately selecting Member on another master’s redesigned row removes the mark in the same save, as D2303 permits.

My additional test pressed that actual role box and verified the saved result.

Relevant functions are `updateAccount`, `setMaster` and `saveAccess` in `state/accounts.ts`, and `accountShapeAndMasterViolation` in `state/perms.ts`.

### 4. Moved admin retaining rights or requiring destination approval — HOLDS

Checked the day before the move, the move day, later sign-in, the Users role box, a subsequent promotion, a return move, and cancellation before the move takes effect.

An ordinary admin arrives as a member. His previous admin rights and Plan end. The departing squadron authorises the move without requiring the destination’s approval.

The named first admin of a newly created squadron is the deliberate exception under D2191 and D2247.

Relevant functions are `setHome` in `state/units.ts`, `adminRoleHolds`, `levelFrom` and `datedRowsBreach` in `state/units-model.ts`, and `adminNow` in `state/accounts.ts`.

**The move itself is still reached only through code.** No screen currently performs it.

### 5. Balance typed for a man outside the loaded Leave War — HOLDS

Checked the Balances page, person window, shared figure-saving route, store and final saving check. I also ran the existing tests for a balance left open across midnight.

With 149’s war loaded, Hunter could change Osprey’s balance. He could not enter his own 142 balance into that war. The refusal left the recorded figures and accompanying changes untouched.

Relevant functions are `balanceProblem` and `setTypedBalance` in `leavewar/state/store.ts`, the shared saving route in `leavewar/ui/balancefigs.ts`, and `warUnitViolation` in `state/perms.ts`.

### 6. Trusting the page’s own memory — NOT CHECKED

The known K2/K3 issue from fix read 17 remains reserved for the database step. I did not pursue it, as instructed.

### 7. Plan holder moving himself or a master admin — HOLDS

I checked both through the actual move function with Hunter holding Plan of 149.

| Attempt | Result |
|---|---|
| Hunter moves himself | “You can't move yourself to another squadron — ask another admin” |
| Hunter moves Saber | “Only a master admin can do that” |

Neither attempt left a saved change, pending mark, bell line, history line or Undo step.

The checks are in `state/units.ts`, `setHome`, `state/accounts.ts`, `masterChangeProblem`, and `state/perms.ts`, `unitRowViolation`.

These are code-only moves under D2249 and D2205.

### 8. Undo or Redo restoring something the person may no longer give — HOLDS

Checked the following cases.

- A Plan holder making a 149 admin a member and attempting Undo.
- Losing authority to give Plan before Undo or Redo.
- A person moving after a right was removed.
- A person becoming a master admin before an old right is restored.
- Restoring a role where the person pressing Undo cannot restore the associated Plan.
- Switching to member view and returning to admin view.

The tested refusals held. In my additional D2807 test, Osprey remained a member and the bell, history and pending marks were unchanged.

Relevant functions are `planRestoreStuck`, `makeAdminStuck`, `grantLeftOut` and `acctLineLeftOut` in `state/undo-wire.ts`, with `unitRowViolation` and `madeAdminViolation` in `state/perms.ts`.

**The earlier D2593 finding remains OPEN separately.** Someone who still has authority over both squadrons can undo the wrong squadron’s change. That is a distinct failure concerning which squadron’s Undo is available.

### 9. Bell lines surviving a move or loss of Plan — HOLDS

Checked the displayed list, unread count, opening a notification, Plan lowered to View, Plan removed and subsequently granted again, demotion, removal of the master mark, a move, Undo and Redo.

The old squadron’s administrative lines leave the bell when the relevant right ends. Personal lines remain where D2218, D2222 and D2223 require them. A master admin who retains authority across the move keeps the relevant administrative lines.

Relevant functions are `noticeLeftBell`, `rightStart`, `rightHolds` and `noticeLive` in `state/notices.ts`, `isUnread` in `state/noticeseen.ts`, and `stillHis` in `ui/topstate.ts`.

The already reported missing home-squadron number under D3326 is a separate display difference.

### 10. Refusal leaving a history line, pending mark or bell line — NOT CHECKED everywhere

**Every refusal I specifically checked was clean.** I compared the saved records, schedule pending marks, recorded changes, bell entries, change history and Undo-step count before and after the following.

- Plan holder attempting to promote a member, change an admin’s sign-in or give Plan.
- Plan holder attempting to change a master admin’s sign-in.
- Master admin attempting an account change in member view.
- Wrong-war balance entry.
- Self-move and master-admin move.
- The refused D2807 Undo.

The earlier master-account, Quals, archive, restore and posting-window checks also left no recorded changes in the measures tested.

I cannot certify this as closed everywhere. I did not repeat that complete before-and-after comparison for every refusal from every scheduling window, Inputs editor, Leave War window and alternative entry point. I found no failing test establishing a remaining instance.

## Closing

The additional failing test and seven passing checks are in `src/zz-scratch-astra2/past.test.tsx`.

Across both reads, **482 existing tests passed across 40 individual files**. I retained the same scratch-only test configuration described in the open report.

No application source or project document was changed. No browser test, build, installation or git command was run.

**Rulings:** None made in this follow-up.