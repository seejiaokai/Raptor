# Round 15 — independent plan review

**The plan needs revision before building.** I found nine gaps. The most serious could leave two answers on the same hours, lose a member’s original remarks and documents, or approve leave for a date the admin never agreed to.

## Findings

### 1. Undo can still bring approved leave back over a newer refusal

Saber removes Ranger’s approved Tuesday OL from Inputs. Ranger then bids LL for Tuesday and Hex refuses it. Saber presses Undo. The approved OL can come back beside the newer refused LL.

**Cause.** §5 checks only whether Undo would restore a refusal beneath leave. The reverse is missing. §1 also deliberately bypasses both replacement checks during Undo and Redo.

**Fix.** Check the complete result of both Undo and Redo, in both directions. Refuse the whole step where it would restore an overlap with somebody else’s subsequent change. Test the example above, its Redo equivalent, a move, separate halves, and an ordinary replacement whose Undo correctly restores the refusal.

### 2. The new bid can overwrite the original refusal’s remarks and documents

Ranger has refused LL from Monday to Wednesday, with “Wedding” and a document. He opens Tuesday, types a different remark, adds another document and bids OL for Tuesday only. Monday and Wednesday can acquire the new details. Undo can restore Tuesday with the wrong details too.

**Cause.** Step 1f stops the save when the leave button is pressed. The existing window also saves when he leaves the remarks box, presses Enter or adds a document. Those saves can already have changed the whole refused leave.

**Fix.** Keep the original details separate from changes made during this opening until his action is known. A new bid receives only his new entries. Closing without bidding keeps the existing editing behaviour. Test with a real change of focus and a new document, checking all three days before and after Undo. Include 1f in the saved-data review.

### 3. Approve all can approve a different date

Saber arms Approve all for Ranger’s Tuesday bid. Hex moves that bid to Wednesday while Saber remains on Approvals. Saber’s second tap can approve Wednesday.

**Cause.** §7 tells the builder to cancel when the existing comparison changes. That comparison identifies the request, but a move keeps its identity. The proposed tests cover a trip to the grid and a request arriving and leaving. Neither catches this case.

**Fix.** Include the person, period, dates, leave kind and every half covered in the comparison. Cancel permanently on the first change, even if it is subsequently reversed. Test another admin moving the bid while Approvals stays open, allowing more than 0.6 seconds before the second tap.

### 4. A permitted whole-day filing can be refused after bidding closes

Ranger has a pending Tuesday morning and a refused Tuesday afternoon. Bidding closes. He files whole-day OL on Inputs. Both bids should leave, with the existing treatment for the pending bid. The proposed permission check can reject the entire filing.

**Cause.** Step 1b requires everything except the overlapping refusal to remain unchanged. The existing permission separately allows the pending bid to be removed. Neither check alone permits both changes together.

**Fix.** Work out the permitted result of both changes together from the leave actually filed. Check that nothing else changed. Test whole-day, morning-only and afternoon-only filings on an already closed day, with Undo and Redo. Include these in the independent permission review.

### 5. Approving a refused bid is missing from the list of routes

Saber opens Ranger’s refused LL and taps Approve. Ranger should receive the ordinary approval message, with his original remark and document preserved. The proposed change can record a replacement and suppress the approval message.

**Cause.** §1 lists approval of a pending bid only. When an admin approves an existing refusal, the approved leave is written before the original request is removed. The proposed Inputs check can therefore count that very request as a replacement.

**Fix.** Exclude the exact request being directly approved from replacement handling. Cover the single-day, whole-leave and selection windows. Test direct approval beside placing a fresh LL with Auto-approve on. Check the bell, Changes, documents and Undo separately for each.

### 6. The Undo refusal can name the wrong person

Hex deletes Ranger’s refused Tuesday LL. Saber moves Ranger’s existing Monday bid to Tuesday. Hex presses Undo. The proposed message can say Ranger filed leave there after Hex’s action, although Saber moved it.

**Cause.** §5 uses the original placer’s name. A moved request keeps that name. Approved leave can keep its earlier approver’s name too.

**Fix.** Identify who made the change that brought leave onto those hours. Test pending and approved moves, direct filing and a later unrelated remark edit. Where the person cannot be established, use truthful wording without guessing. Check that Changes and the bell retain the refusal.

### 7. The warning can promise a replacement that never happens

Ranger picks a whole-day range. Tuesday already has approved morning leave and a refused afternoon bid. The range skips Tuesday, but the proposed warning can still say the refusal will be cleared.

**Cause.** §4 and step 5 look for overlapping hours across the selected dates. They do not first establish which dates the proposed leave can actually reach.

**Fix.** Apply the same eligibility checks used when placing the leave before deciding whether to show the warning. Test a range whose only refusal is on a skipped day, a medical blocking placement, and a Delete posting where the new bid genuinely lands pending.

### 8. The posting protection needs a review during the build

An admin approves a refused morning and sends an approved afternoon back to pending in one action. A Delete posting subsequently takes effect. Redo must still refuse to grant that morning.

**Cause.** Step 1g says a refusal removed by a Move should not count as an approval. The existing check also protects genuine approvals of refused bids. Simply ignoring removed refusals would let this example through. The plan marks the change as too small to review.

**Fix.** Exempt only a proven Move. Keep the existing tests for genuine approvals where the total number of approved days stays unchanged. Review 1g alongside 1h and step 3. Also include step 1e’s saved bell and Changes records in the saved-data review. A mistaken entry there survives leaving the screen.

### 9. The test replacement list is incomplete

The builder can deliver the correct pending-only list and still fail existing checks that the plan never names for replacement.

Examples include Undo restoring a pending February bid and a refused March bid, Redo showing an approved line with a working second tap, and Redo showing a document on an approved line in Approvals.

**Fix.** Add these journeys to step 0. Keep their checks on the saved leave and documents. Check decided leave through its own window and require only pending requests on Approvals.

Also strengthen three proposed checks:

- Separate reopening the app to verify saved leave from testing Undo and Redo in the original session.
- Test an **unselected** phone month emptying while All is picked. The existing page already keeps a selected empty month visible, so that example alone can pass before the fix.
- Put pending requests in **two different other periods** for the empty-period card. Check both links and their counts.

## What stands

The plan correctly carries forward whole-day replacement, separate halves, medical leave, the pending outcome under a Delete posting, and the agreed Back behaviour.

The arrangements for the warning mock-up and the review of new screen wording are also correct. I found no additional published-record change required by these rulings.

**Walk:** Not run. This was a read-only plan review. No files changed and no tests run.

**Lessons added:** None.

**Rulings:** None this session.

**Verdict: revise first.**