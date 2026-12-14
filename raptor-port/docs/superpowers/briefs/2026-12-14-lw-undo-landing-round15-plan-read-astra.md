# Round 15 blind review — changes needed

**I would keep choice C, but I would send the plan back before building it.** Step 2 removes code that still protects decisions made entirely on Approvals. It can also give a button control over more days than the admin opened. Fault 5 remains open.

This is a read-only review of the proposed design against the supplied code. I have not run the tests or seen a round 15 build.

## 1. Is the shared cause right?

**Mostly.** Keeping an old copy of the list and trying to follow changing record IDs explains faults 3, 4, 5 and much of 7.

I traced both details the plan left unconfirmed.

- **Fault 4.** `sync.ts` → `cutDates` gives the first surviving piece the original leave ID. Wednesday gets a new one. `store.ts` → `staleWhy` therefore says “No longer there”.
- **Fault 5.** Moving a refused bid makes it pending on Wednesday, keeping its request ID. `approvals.ts` → `visitRows` takes Wednesday's fresh pending line. Undo restores Tuesday's refusal. `staleWhy` finds that ID on Tuesday and explains the move against Wednesday's remembered line.

The diagnosis goes too far in three places.

- `followDecision` also protects neighbouring days when the admin uses Approvals' own buttons.
- Approve all and the outline have separate lifetimes. Throwing away the remembered lines alone fixes neither.
- `decisionRows` needs the earlier records to tell which requests the step actually decided. Fault 6 is a selection error within that work.

The fresh-list approach is sound. The proposed boundary for deleting the old code is wrong.

## 2. Findings, highest severity first

### High 1 — Refusing Tuesday can disable Wednesday without leaving Approvals

**Steps**

1. Place LL on Monday, Tuesday and Wednesday. Attach a Document to Tuesday alone.
2. Press Approve all.
3. Press Refuse on Tuesday.
4. Try to refuse Wednesday.

**After the proposed removal**, Wednesday can say “No longer there”. Its buttons are disabled. The leave is still approved.

The same failure follows Undo and Redo on Approvals before step 3.

**Cause.** `ApprovalsPage.tsx:233–245`, inside `ApprovalsPage`, calls `followDecision` for ordinary decisions while the page is visible. `sync.ts` → `doorApprove` can join the three requests into one leave. Cutting Tuesday gives Wednesday a new ID. `apply` updates only the lines pressed.

**Plan fix.** Amend lines 121–126. Remove the hidden replay machinery. Retain the part that follows surviving approved days through a decision made on Approvals itself. Preserve the boundaries of each line.

This breaks two existing tests that must stay green. See section 5.

### High 2 — Refuse can take three days when he opened one

**Steps**

1. Monday and Wednesday already hold approved LL.
2. Tuesday has a pending LL.
3. Open Tuesday's dates from Approvals.
4. Approve Tuesday on the grid and press Back.
5. Press Refuse on the returned line.

The approval joins all three days. Under line 127's instruction to show the leave's “own run of days in the period”, Back can show **Monday to Wednesday**. Refuse then takes all three days.

**Cause.** `sync.ts` → `doorApprove` joins compatible neighbouring leave. `store.ts` → `decideRequests` decides every part supplied by the line. The proposed `standingRows` has no explicit limit preventing this expansion.

**Plan fix.** Intersect the standing leave with the dates and hours actually opened. Split at gaps, different leave records and different durations. Each button must own exactly the displayed parts. Apply the same restriction when grouping refused bids.

Keep the grid's separate **All 3 days** choice under D1467.

The existing bridge test in `m4page.test.tsx:392` already protects this principle for Undo and Redo. Add its Back equivalent.

### High 3 — An old refusal can become the highlighted request, and the new approval cannot be changed

**Steps**

1. Refuse Ranger's LL.
2. Place a pending OL on the same day.
3. Open OL's dates. Approve OL on the grid.
4. Press Back.
5. Press Refuse on OL.

The proposed `standingRows` finds both the older refused LL and approved OL. The older LL can be outlined first. OL's Refuse then reports “LL request on 10 Feb 26 — decide or clear it before changing the OL”.

Pressing Approved again fails for the same reason.

**Cause.** `sync.ts` → `doorApprove` deliberately keeps the old refusal. `decideApprovedWhy:710–715` blocks changing an approval beside **any** overlapping request, including refusal history. `approvals.ts` → `visitRows` sorts the older request first.

Step 1 prevents approving LL over pending OL. It leaves this reverse case intact.

**Plan fix.** Identify the result belonging to the opened request. An overlapping refusal is insufficient evidence. Preserve request identity where available and use the actual change where approval replaces that identity.

Ask the owner what should happen when changing an approval would collide with retained refusal history. Do not silently remove that history or relax the existing protection.

Also test Approve all and Auto-approve in this arrangement.

### High 4 — Fault 5's proposed test removes the failing journey

**Steps**

1. Refuse Tuesday.
2. Open its dates and move it to Wednesday.
3. Press Back. Wednesday is pending.
4. Open Wednesday's dates.
5. Undo and press Back again.

Tuesday is refused again on the grid. The proposed list has **no Refused Tuesday line**. It looks for a standing decision on Wednesday.

The deletion version has a further problem. After the first Back the deleted line disappears. He cannot reopen it as the old test does. If he opens another request and undoes the deletion, the restored approval is outside that request's dates.

**Cause.** `store.ts` → `moveRecords`, `approvals.ts` → `linesOfWar`, and plan lines 122–127. Pending requests come from the fresh list. Restored decisions come only from the opened address.

Line 135 tests Delete → Undo → Back. The reported failure is Delete → **Back → reopen** → Undo → Back.

**Plan fix.** Keep both original journeys. Define where Back lands after a move, a deletion and an Undo that restores leave elsewhere. Follow the moved request where its ID survives. Use the actual restored change when its address changes.

A moved pending bid also needs to escape a date filter that now hides it.

### Medium 5 — Merely reading something can clear the list

**Steps**

1. Approve Ranger.
2. Open Hex's dates.
3. Open My leave and close it. Alternatively, open the bell and press Mark all read.
4. Press Back.

Ranger can disappear even though no leave was changed.

**Cause.** Plan line 121 counts every commit. `Matrix.tsx` → `openWho` can call `lwseen.ts` → `openOwnWindow`. `noticeseen.ts` → `markAllNoticesRead` also saves a change. `timeline.ts` already distinguishes these from Undo steps.

**Plan fix.** Define which successful changes end the visit.

| Action | Recommended treatment |
|---|---|
| Reading My leave, opening the bell, Mark all read | Keep the visit |
| Opening and closing OIL over Approvals | Keep the visit, D1506 |
| Refused press or an operation that writes nothing | Keep the visit |
| Successful leave change on the grid | Start afresh |
| Successful relevant Undo followed by Redo, or the reverse | Start afresh, even if the records end up identical |
| Change by another feature or an OIL award | Obtain an explicit ruling on scope |
| Period or squadron switch | End the old visit immediately |

Opening an actual bell link that leaves Approvals already ends the visit. It is different from reading the bell.

### Medium 6 — The outline can point to the wrong leave

**Steps**

1. Ranger has an earlier AM request and a later PM request on Tuesday.
2. Open PM.
3. Approve PM on the grid and press Back.

The AM request remains pending. Looking for the first line covering Tuesday can outline AM.

There is a similar problem if a whole day becomes two halves, or the original request is deleted and an unrelated leave is placed on the same hours.

**Cause.** Plan lines 122–127 store an address and select the first covering line. `ApprovalsPage.tsx:303–316` currently has a more precise set of targets for Undo. `store.ts` → `leaveRunAt` also cannot serve as a general lookup for this purpose. It excludes several arrangements with multiple records.

**Plan fix.** Carry the opened parts and identify their resulting records. Read every contribution on the day. Choose the outline from those results only.

Include these specific checks in `standingRows` tests.

- AM and PM held by different leaves.
- Two separate leaves on the same day.
- A whole day replacing two halves, and the reverse.
- A 10:00–14:00 leave. Its charged half and its actual hours differ. `absences.ts` and `dayview.ts` distinguish `win` from `wins`. Use the actual hours for overlap.
- A leave crossing 31 December. Clip the displayed and actionable dates to the current period. Preserve the correct squadron.

I found no separate period-edge failure if the plan's period restriction is implemented correctly.

### Medium 7 — Back can restore the old scroll over the new destination

**Steps**

1. On a phone, scroll well down a long list.
2. Open a request and make a change that removes earlier decided lines.
3. Press Back.

The outlined request can be above the visible screen. The old distance down the page can be restored after the request has been brought into view.

On a narrow desktop, scroll sideways to Approve and Refuse first. Back can leave the name and dates off the left edge even when the row is vertically visible.

**Cause.** `LeaveWarPage.tsx` → `Body:91–106` restores the window's old position. `ApprovalsPage.tsx:195–204` restores the desktop list. The current landing check at lines 311–324 checks vertical visibility only.

There is also an ordering hazard. The existing layout effect at lines 288–292 writes the displayed rows back whenever the page is shown. It can overwrite a newly assigned `back` value before the next render consumes it.

**Plan fix.** Give one operation responsibility for the fresh return. Finish rebuilding the rows, filter and layout before positioning the list. Suppress both old scroll restorations on that return. Keep them for a look-only return. Reset the desktop's horizontal position where needed.

Specify the position when no target survives. Test the final painted screen, including phone chips changing height.

### Medium 8 — The grey-line figures can still be wrong

Restore an old refused LL beside pending OL by clearing both and pressing Undo. Refuse OL on Approvals.

The old LL can turn grey while retaining its earlier LVE Bal and Lowest Avail. With a longer old refusal, removing the middle day's refusal can also disable the surviving days together.

**Cause.** `store.ts` → `decideRequest` removes overlapping refusal history. `approvals.ts` → `visitRows` retains the stale line. `ApprovalsPage.tsx:280` explicitly skips recalculating its figures. The plan deletes `visitPieces` while keeping this visible-page path.

**Plan fix.** Keep precise splitting for partially displaced lines. Recalculate meaningful current figures for each piece, or omit figures that no longer have a valid meaning. Add a visible-page test.

Section 3's extra case 7 remains open.

### Medium 9 — Step 1 can give the wrong reason for refusing approval

Take a refused whole-day LL, a pending AM bid and a medical holding PM. Try to approve the LL.

Putting the new check immediately after `postingOutWhy` makes the answer about deciding another bid first. The medical still prevents approval afterwards. The day's window can already name the medical.

**Cause.** `sync.ts` → `approveWhy:588–608` currently ends with `heldWhy`. `bidHeldWhy` separately uses that same holder check.

**Plan fix.** Preserve the existing locked-week, posting and named-holder answers. Check the other live bid after those protections, or give both reasons. Exclude the bid itself and allow the opposite half.

This matters for D1544.

## 3. Coverage of the eight faults and seven extra cases

These answers assume C, lit decisions on Back, the new approval guard and disarming on departure.

| Round 14 fault | Verdict |
|---|---|
| 1. Old refusal approved over pending bid | **Yes** for the reported direction. Finding 3 remains. |
| 2. Approve all stays armed | **Yes.** Clear it on departure independently of the change flag. |
| 3. Cross-period Undo then Redo | **Yes**, provided the new return survives the layout effects. |
| 4. Deleting Tuesday disables Wednesday | **Yes** for this journey. Finding 1 creates the equivalent failure on the page itself. |
| 5. Undo after an earlier Back | **No.** Both original journeys need work. |
| 6. Wrong Placed time and outline | **Yes.** Select the earliest replaced bid and its matching placer for each day. |
| 7. One day says three days | **Yes** for a rebuilt, lit Tuesday. The grey alternative needs separate work. |
| 8. Old Undo outline survives | **Yes** for clearing the old outline. Test that the new outline has its own six seconds. |

| Section 3 extra case | Verdict |
|---|---|
| 1. Month chip wipes the remembered step | **Yes.** |
| 2. Armed, then moved | **Partial.** Disarming works. Finding the moved bid outside the filter remains open. |
| 3. Armed, look only | **Yes**, subject to Q-D. |
| 4. Tuesday moved to Friday | **Partial.** Wednesday survives. Friday is outside the opened dates. |
| 5. Approved LL retyped OL | **Needs a valid journey.** `BidPicker.tsx` → `write` and `store.ts` → `cellProblem` can refuse a direct overwrite with “That time is already taken by LL — clear it first.” Test putting it back to pending, then Auto-approving OL. |
| 6. Old refusal approved from the day's list | **Yes**, through the shared approval check. |
| 7. Grey lines retain old figures | **No.** See finding 8. |

## 4. Rulings and the owner's questions

| Question | Assessment |
|---|---|
| **Q-A** | Fair direction. Explain exactly what counts as a change, what happens after Undo cancels Redo and what he sees if the opened request is gone. C narrows D1421. |
| **Q-B** | Needs correcting. D1467 explicitly confirms the grey “Already approved by Saber” line after a window decision. Lines 99–101 propose changing a settled ruling. D4013 covers Undo and Redo pressed **on Approvals**. It does not already authorise this change. |
| **Q-C** | Fair question. The new protection is sensible. D1428 gives him the other button in one tap. It does not settle which overlapping records may be changed. Explain the reverse collision in finding 3 too. |
| **Q-D** | Fair. Disarming even after a look is a sensible additional protection. It changes what “as he left it” means and deserves his answer. |

**Missing question — which leave does Back give him control over?**

If Tuesday joins Monday and Wednesday, should Back show just Tuesday or the whole joined leave? If Tuesday moves to Friday, should Back follow Friday? If Tuesday is deleted and restored on a later trip, should the restored Tuesday appear?

I recommend the opened request's resulting days alone, following a genuine move or restoration. Show no invented replacement when nothing survives.

The owner also needs to settle the retained-refusal collision before promising that every returned lit button works.

Keep D4006's period switch and typed-work protection. Keep D1506's OIL return. D1444, narrowed by D1464, still governs which phone month chips remain while a decided line stands.

## 5. Build order and tests

**Step 0 is right in principle. Step 2 is too large.** Record the owner's answers before implementing their consequences.

I would use this order.

1. Preserve the original failing journeys. Add the missing failures above.
2. Build and independently check the approval refusal.
3. Fix Placed time separately. It has no dependency on Back.
4. Disarm Approve all and clear the outgoing outline.
5. Build and test the standing-line reader, including exactly which days its buttons decide.
6. Introduce the changed-return behaviour and scroll handling. Remove only the obsolete hidden replay.
7. Check the complete page in real browsers and obtain the required independent reads.

### Existing tests the plan overlooks or misclassifies

In `leavewar/m4page.test.tsx`:

| Line | Test | Treatment |
|---|---|---|
| 148 | Grid approval replayed, refusing Tuesday keeps Wednesday working | **Keep unchanged.** It uses Undo and Redo on the page. |
| 158 | Approve all with a middle attachment, split after replay | **Missing from the plan.** Keep both variants unchanged. |
| 348, 360 | Retyped approval and two halves replayed at the bar | Their existing results should still be achievable under C. |
| 392 | Replay of a bridge decides only its date | Keep. Add the Back equivalent. |
| 420 | A grid decision inside one run greys only its day | **Missing from the rewrite list.** Both variants depend on Q-B. |
| 466 | Round trip between periods ends the old visit | Keep. Add a change before switching away and back. |
| 480 | Back before undoing grid refusal or pending | **Missing from the rewrite list.** The refusal's first Back depends on Q-B. |

`m4ride.test.ts` imports `decisionRows`. I found no import there of the helpers scheduled for deletion.

The round 14 tests also include **Approve all then Undo, Redo at bar, Undo on grid**. Its expectation of two returned approvals needs an explicit decision under C. Preserve the original two-trip move and deletion tests alongside any shorter new tests.

### Additional checks before accepting the build

- **Approve all.** A lit Refused line is excluded by `toApprove`. Test a genuinely blocked pending line beside a good pending line. Only the good one should change. Check one Undo, one Redo, correct counts and no bell entry for the blocked press.
- **Approval paths.** Test Auto-approve, the day's list, the bid window, All days, same half, opposite half and retained refusal history. A newly created pending request must never block itself.
- **Navigation.** Test My leave → a date, the “Also since you last looked” dates, and “Decide it in Approvals”. These can enter or return without the ordinary request's `openAt` details. Clear the old destination on every squadron or period change.
- **Real screens.** Walk 360 and 402 phones, a narrow desktop and a desktop at increased zoom. Start far down the list. Check the final outline, visible name and dates, pinned headings, month chips and scroll after the screen settles. The proposed `Visit` wrapper leaves out `Body` and cannot prove this.

**Recommendation — return the plan for amendment.** Choice C can remove much of the fragile replay work. Preserve the protection for neighbouring days, settle what the returned buttons own, and keep fault 5's original two trips.

Walk: Not run — read-only plan review.  
Rulings: None made in this review.  
Files changed: None.