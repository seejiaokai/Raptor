# Chat 403 — Blind review of round 15

**Exported copy of `9cf7f611b` · 15 Dec 2026**

**Verdict — revise before building.** The two places chosen to clear refused bids are sensible. Step 1 still has holes in what gets saved, what a member may change and what Undo can restore. Q8 and Q9 also need corrections.

I found seven high-severity issues and five medium-severity issues. None depends solely on old stored data.

## High severity

### 1. A new bid can inherit the refused bid’s remarks and Document

**Steps.** Ranger has a refused whole-day LL with “Wedding” and a Document. Open its one-day window. Pick AM and place OL. Repeat with Auto-approve on.

**Result under the plan.** The refused PM keeps its papers, correctly. The new AM can also receive “Wedding” and the Document. Auto-approve can carry them through to approved leave.

There is a second problem. Change the words in the box before pressing OL. The window can save those words onto the refusal first, across its whole run. Undo of the OL then restores the already-edited refusal. A refused placement can leave the words changed too.

**Cause.** `ui/BidPicker.tsx:496–532, 566–575, 619, 686, 722–734`. `heldRequest` includes a sole refusal. `newWords` expressly carries its draft into a replacement. `flushWords` can make a separate `lw.reqmeta` step through `setRequestWords`.

**Fix.** Separate editing the refusal from drafting the new bid. Preserve the refusal’s original details in the replacement step. Keep deliberately typed new words. Do not silently inherit existing words or papers.

Add tests for untouched and edited words, a Document, an AM replacement, All days, Auto-approve, a refused write and one Undo. `ui/round3.test.tsx:579` protects “Wedding, again” deliberately typed for the new bid. Preserve that case.

This needs a product answer covering readings 4 and 9 together.

### 2. Step 1d would allow a member to remove the wrong refusal

**Steps.** On a closed Tuesday, Ranger has a refused PM. Submit a command filing his own AM leave and deleting that PM. Alternatively, start with a refused whole day and delete it whole alongside an AM filing.

**Result.** Both commands meet the proposed condition that the same command leaves leave of his on Tuesday. Neither cut is lawful.

An edit to existing leave on Tuesday could provide the same excuse without adding any leave on the refused hours.

**Cause.** Step 1d checks the person and date. `state/perms.ts:1251–1286, 5397–5416` currently verifies the particular changes to the request. The existing stamp check alone cannot establish that a deletion was justified.

**Fix.** Calculate the exact permitted cut independently at the permissions check. Use the leave actually added by this command, the person, owning squadron, period, date and real hours. Compare the resulting refusal with the proposed one. Require every other field to survive unchanged, including its place, remarks, documents and stamps.

Keep the existing rules for pending bids, notices, direct edits and verified restores separate.

The existing person check still rejects another man’s row. The proposed wording does not adequately protect another squadron’s day, covered next.

### 3. Clearing a refusal in the wrong squadron can make Undo impossible

**Steps.** Ranger has a refused Tuesday in 142. His move to 149 is then saved, effective by Tuesday. With 142’s war loaded, an authorised person files ordinary leave for him covering Tuesday.

**Result.** A whole-day filing can remove 142’s refusal. A half-day filing can leave it untouched because changing its code is refused. The whole-day removal cannot subsequently be undone into 142’s war.

The new filing and its automatic clearing have different answers depending on the size of the cut.

**Cause.** `inputgate.ts:320–361, 395–407` looks in the loaded war. `state/store.ts:3399–3446` permits removals on another squadron’s day. The lenient write quietly skips a forbidden narrowing. `sync.ts:4000–4015` and `state/perms.ts:2167–2174` forbid adding the record back.

The plan identifies the difference but calls it harmless. It breaks the promised Undo.

**Fix.** Establish which war owns each claimed day before calculating the cut. Do not clear the old squadron’s record merely because it is loaded. Keep the existing permissions on the other squadron’s store. Establish explicitly what happens when its war is unavailable to the filing command.

Test both sizes, both loaded squadrons and a filing spanning the move date.

### 4. A member’s Undo can fail when bidding closes after the replacement

**Steps.** Ranger bids again over his refusal while Tuesday is open. Tuesday closes with the clock. He presses Undo.

**Result.** His new bid remains. Undo can answer “Bidding is closed on that day, so your bid can’t go back on it.”

Ordinarily he can take his pending bid off after closing. With D4061, the same Undo must also restore the refusal.

**Cause.** `onlyTakesPending` rejects the restored refusal. `undo/timeline.ts:768–783` vouches for this exception only on Undo of a step made when the day was already closed.

Step 1d changes the forward filing. It does not settle this reverse journey.

**Fix.** Distinguish restoration of refused history from putting a live bid back. Allow only the exact refusal removed or narrowed by the member’s own verified step. Preserve D1263’s prohibition on restoring a live bid onto a day closed since.

Test a bid and an Inputs filing, whole and half, closed before and closed after the original step. Test Redo separately.

### 5. Redo of a lawful Move can be refused as a new approval

**Steps.** Ranger has approved LL on Monday and a refused OL on Tuesday. Move LL to Tuesday. Undo. Set a Delete posting from Tuesday. Redo the Move.

**Result.** Redo can refuse the move because Ranger posts out on Tuesday. D1555 expressly allows moving already-approved leave onto that day.

**Cause.** `state/person-delete.ts:327–395`, `replaysApproval`. Its `takenDays` counts every disappearing request. The newly cleared OL makes Tuesday look like a day whose bid was approved. The moved LL supplies the newly covered hours.

The same test is used for an already-deleted person.

**Fix.** Distinguish an actual approval from a refusal removed incidentally by a verified Move. Do not simply ignore all refused requests. Reconsidering and approving a refused bid must still obey the Delete posting.

Extend `deleteposting-restore.test.ts:213–280` with a refusal at the destination. Retain the mixed AM approval and PM put-back cases.

### 6. A change to an Input can clear refusals on unchanged days

**Steps.**

1. Hex deletes Ranger’s refused Tuesday.
2. Another person files Tuesday leave for Ranger.
3. Hex undoes the deletion. The plan expressly permits the refusal to return under the leave.
4. Extend that leave through Wednesday.

**Result.** The proposed Inputs pass can clear Tuesday’s refusal again, even though Wednesday is the only newly occupied day. A change to the people on a group filing can similarly revisit an unchanged man’s days.

**Cause.** `inputgate.ts:67, 389–407` detects a changed Input by its whole contents. The proposed pass then claims every resulting day and person. A changed row does not establish that every one of its hours is newly occupied.

**Fix.** Compare actual coverage before and after across the affected rows. Account for splitting, joining, group membership and moved leave. Cut only where the new leave comes to rest.

Use the real hours from `contribsOfInput` and `winsOf`. LL from 10:00 to 14:00 is drawn as AM but touches both halves. An overnight filing must also check its next-day hours.

### 7. Sending approved AM back to refused can lose the older refused PM

**Steps.** Hex deletes a refused whole day. Another admin places approved AM on the emptied day. Hex undoes his deletion. Now send the approved AM back to refused.

**Result.** The older whole refusal and newer AM refusal must become two separate halves. Dropping the older refusal wholesale loses PM. Keeping both records unchanged breaks the load check.

**Cause.** The plan says to drop older refusals on the newer refusal’s halves. Today’s `decideRequest` at `state/store.ts:4552–4558` drops the whole older record. `sync.ts:1005–1041` creates a fresh request when approved leave is sent back.

**Fix.** Require the same part-by-part subtraction for a newly refused request as for a newly live request. Preserve the older PM’s identity and contents. Check the final list before accepting the write.

Step 1f’s proposed example no longer exercises this collision. After Step 1b, placing OL has already removed the LL. Use the two-admin journey above.

## Medium severity

### 8. Undo can choose the period containing the refusal instead of the waiting bid

Move a waiting January AM back onto a refused whole day in December. Undo from Approvals, with December’s war first in the stored order.

The December refusal becomes whole again. January’s waiting bid returns. Approvals can open December and outline nothing.

`state/undo-wire.ts:153–170` chooses the first changed restored request before checking whether it waits. `warDestination` then chooses that period. Filtering refused IDs on the page comes too late.

**Fix.** Choose the destination from restored waiting requests first. Keep the existing fallback for a step leaving no waiting request. Test both directions across New Year, including a surviving refused half.

### 9. Q9 can outline somebody else’s bid after a look-only trip

Pick February. Open Ranger’s dates. While looking at the grid, another person bids for March. Press Back.

The proposed comparison finds a new waiting request. It can select All, outline the March bid and lose February’s place, although the reader changed nothing.

The reverse problem also exists. Editing remarks or a Document can join two waiting runs without changing their IDs, dates or codes. The proposed note misses that change.

`approvals.ts:68–101` groups by `reqRunKey`, which includes the words, till setting and documents. `ApprovalsPage.tsx:303–324, 378–405` currently holds one outline.

**Fix.** Follow the requests affected by the grid trip. Distinguish unrelated arrivals. Resolve surviving requests into their current lines, including joins, splits and another period. Outline the affected lines and bring the first into view after restoring the page.

Test the phone’s page scroll and the PC’s list scroll. The old saved position must not subsequently move the outlined request off screen.

### 10. Q8 gives two contradictory answers for Back

Decide August’s last request on a phone. Open another request’s dates. Press Back without changing anything.

Section 4 keeps August dimmed. Section 6.8 clears it. The latter loses a row of chips in the six-month example and moves the list again.

Opening Pick dates and cancelling can cause the same problem.

**Fix.** Keep the dimmed month throughout the same visit and choice of dates, including a grid decision and look-only Back. Opening a picker without choosing dates should not remove it. Restore its ordinary appearance if a request returns.

Keep the existing explicit All refresh unless the owner changes that behaviour. Ask separately whether withdrawal, Delete and Undo should retain a dimmed chip.

### 11. A blocked request can carry its old red reason to a valid date

Try to approve a request after a Delete posting. It stays with its red reason. Move it to before the posting. Press Back.

The request can still say that he posts out, despite being approvable on its new day.

The earlier plan keeps reasons by line key. `approvals.ts:87` uses the man and first request ID. `moveRecords` preserves that ID.

**Fix.** Clear or recalculate a reason when the request’s dates, contents or relevant restriction change. Keep the reason for a genuinely blocked line after partial success.

### 12. The proposed bell exception also silences a deliberate Delete

An admin opens Ranger’s refusal and deliberately presses Delete.

Today that can send “LL bid deleted”. The proposed blanket exception for a disappearing refusal outside `lw.decide` suppresses it too.

`state/store.ts:3245–3275` handles explicit Delete and automatic removal together. The notifications register expressly names pending-bid deletion. It does not settle this additional change to refusal deletion.

**Fix.** Suppress only the refusal actually cleared by the replacement. Preserve deliberate Delete’s existing behaviour unless the owner chooses otherwise.

## Bell and change history

The original refusal’s bell line should remain. The automatic clearing itself should send nobody a new line.

Where an admin acts for Ranger, the expected results are as follows.

| Action | Ranger’s bell | Change history |
|---|---|---|
| New ordinary bid over a refusal | No clearing or deletion line | Record the clearing |
| Change a pending bid’s kind | Existing “LL bid changed to OL” | Kind changed and any separate refusal cleared |
| Move a bid | Existing “bid moved to…” | Move and clearing |
| Move approved leave | Existing “moved to…” | Move and clearing |
| Auto-approve a fresh placement | “LL added and approved” | Approval and clearing |
| Approve an existing request, including reconsidering a refusal | “LL approved” | Approval |
| Return approved leave to waiting | “LL put back to a bid” | Approval taken back |
| Refuse it | “LL refused” | Refusal |
| Inputs filing over a refusal alone | Ordinary Inputs line | Filing and clearing |
| Inputs filing over a pending AM and refused PM | Ordinary Inputs line with “replaces your LL bid” for the pending bid alone | Filing, pending replacement and refusal clearing |

His own actions do not tell him.

Two further requirements for Step 1e:

- Identify the actual clearing before matching approvals, moves and changes of kind. `state/changelines.ts:241–287, 298–323` otherwise risks recording a deletion, losing a move, describing a surviving half as a change of kind, or saying nothing about that half.
- D2957 remains unbuilt here. `inputgate.ts:340–353` still creates the pending bid’s notice and carries its papers. A mixed AM/PM filing can therefore still produce the amber “!” and “OK, seen”. The refusal must add neither. Preserve the pending bid’s bell wording and passing note. Keep the separate D2957 work explicit.

## Remaining checks

**Saved data.** The two proposed places cover the ordinary existing placement doors. I found no need for a third general write pass. They must replace a surviving record at its existing position without mutating the saved original. `lwEditLists` currently drops and appends. Reusing that operation unchanged does not guarantee the promised order.

Check `listProblem` after every completed write and restore. Save and reload the result. A fresh new bid beside a refused bid on the other half is lawful.

**Medical.** A medical alone must leave a refusal. A medical AM followed by a PM bid must leave refused AM beneath the medical, with Approve greyed. Preserve D1544 in the whole-run window too.

**Pick a range.** Skip an occupied leave day under D3038. Clear a refusal only on a day actually written. Keep the below-zero confirmation and any independent amber questions about changing real leave. D4061 settles only the refusal being cleared.

**Auto-approve.** A Delete posting can leave the replacement pending. Its refusal is then cleared, the new bid counts once, and the screen must explain why it stayed pending. An unsuccessful placement clears nothing.

**Two admins.** The same-record conflict check in `undo/timeline.ts:880–928` protects a newer bid on that day. The different-record case in findings 6 and 7 needs its own tests. It is reachable without old practice data.

**Q5, Q7 and Q10.** The proposed answers are sound. Remove the grid decision from the list. Require both taps again after every grid trip. Show “Nothing pending in JAN - DEC 26.” only when that period is empty and another period has requests. Keep the separate filtered-empty and globally-empty messages.

Count waiting runs, including a run split by deciding its middle day. For Approve all, use the outcomes and the numeric wording even when only one of several requests succeeds.

The existing phone problem where Back to Approvals covers Move’s Confirm remains open as `[LW-SLIMBAR-HIDES-MOVE]`. A successful phone walk of Q9 depends on resolving it.

## Build order and tests

Keep the host’s appointment of Opus under D4026, the two independent reads and the security read.

I would change the order as follows.

1. Write the failing permission, closed-day Undo, posting, wrong-squadron, document and two-admin cases first.
2. Build the pure subtraction and exact permission check together. Prove that the before-image survives.
3. Connect both write paths. Then remove the old put-back block. Check rollback, reload, Undo and Redo at each door.
4. Complete the bell and history work before treating Step 1 as finished.
5. Continue with the waiting-only list, the note’s protected Undo, the guard and the real browser walks.

The rewrite list also needs these corrections.

- Add `ui/round3.test.tsx` R2. Preserve deliberately typed new words.
- Adapt `m4page.test.tsx:84–86, 840–853`. Its immediate double clicks conflict with the new 0.6-second guard. Step the clock for a deliberate second tap. Add a separate double-tap rejection.
- Keep the saved-data and attachment assertions behind the old decided-line tests.
- Keep FR3’s protection against moving a refusal beneath approved leave. Construct that state through the two-admin restore. A medical-only replacement does not cover it.
- Expand `opendates-store`, `deleteposting-restore`, `deletednorow`, `hours-by-length`, the A7 cases and the cross-period landing tests.

## Questions for the owner

| §6 | Recommendation |
|---|---|
| 1. Every door | Yes. Show an admin placing for him, Inputs, Move and the real-hours example. |
| 2. Medical | Yes. Keep the refusal. |
| 3. Remarks and Document | Ask. Recommend one tap for clearing the refusal, with the new request starting clean. Explain what happens to words typed in the existing box. |
| 4. Several days | Yes. Show the three resulting pieces and what each retains. |
| 5. Approval refused but bid kept | Yes. Explain that the new waiting bid has replaced the refusal. |
| 6. History | Recommend a plain line naming the day and half cleared, without a struck deletion line. |
| 7. Passing note | Recommend none for the refusal alone. Preserve the existing pending-bid message. |
| 8. Dimmed month | Split the question. Recommend keeping it after withdrawal, Delete or Undo. Do not clear it on look-only Back. |

Add three choices before building.

- When bidding closes after he bids again, may Undo restore the old grey refusal while taking his new bid off? I recommend yes.
- Should a deliberate Delete of a refused bid keep its existing bell behaviour? I recommend preserving it.
- If another person files leave after someone deletes a refusal, should Undo of that deletion restore the refusal beneath the leave? I recommend preserving the earlier decision as history, with D1544’s protection and the partial-cut rules above.

The exact permission comparison, record order, command boundaries and recovery from a failed write are the builder’s responsibility.

**Walk:** Not run. This was a read-only plan and code review. No tests were executed. No files changed.

**Rulings:** None made during this review.