# Astra — Round 15 blind plan review

I read an exported copy of branch `claude/msq-s1-guard-340` at commit `78e89029a`.

**Verdict — Changes needed before the build.**

Keep the waiting-only list. It removes the main cause of the repeated failures. I found three ways the proposed protection could still let the wrong action through, gaps in the Undo note, and mistakes in the tests and pictures proposed for the owner.

This is a read-only review. I loaded the named source and test files in full and traced the relevant behaviour by section. I did not manually inspect every unrelated line of the largest files. I ran no tests. The failures below are predictions from the code and plan, unless identified as existing behaviour.

## 1. Findings, highest severity first

### High 1 — A second Enter can decide the person above

**Steps**

1. Two requests wait. Neither needs scrolling.
2. Approve the last one using Enter.
3. Release Enter and press it again immediately.

The keyboard highlight moves to the preceding person's Approve. That line never moved. The second Enter is a new press, so the repeat check passes. The preceding person can be approved too.

There is another failure when the only request leaves. The proposed destination, Approve all, is disabled. It cannot take keyboard focus.

**Cause.** Plan lines 92–95 and 174–177. The protection excludes unmoved lines. `ApprovalsPage.tsx:459` disables Approve all when no requests remain.

**Fix.** Protect the button receiving automatic keyboard focus for the same interval, even when its line did not move. Keep deliberately chosen unmoved buttons available. Give the last decision an enabled destination, such as All. Test separate Enter presses, held Enter, Space and the last request.

### High 2 — A press begun on one Undo can undo somebody else

**Steps**

1. Approve Blade, the lower of two requests.
2. After the initial protection ends, hold a finger on the note's Undo.
3. With another finger, approve Ranger above.
4. Keep holding until Ranger's protection ends. Release the first finger.

If the same Undo button is reused, its action now belongs to Ranger. Both time checks can pass. The current Undo mark also agrees with Ranger's new note.

The person began pressing Blade's Undo. Ranger can be put back instead.

**Cause.** Plan lines 100–105 check time and the current Undo mark. They do not bind a press to the particular note on which it began.

**Fix.** Remember the decision and note instance at the start of the press. Require both to be unchanged at activation. Swallow the remainder of a cancelled press, including its eventual click. Apply the same rule when the note expires, disappears or is replaced. Test touch, mouse and Space held across replacement.

### High 3 — Approve all can become armed again without another first tap

**Steps**

1. Arm Approve all for Ranger.
2. A second request arrives. The button correctly goes back to its ordinary appearance.
3. That request leaves again, while Ranger remains.
4. Press Approve all once.

The original set of requests is back. The old confirmation can become valid again. One press then approves Ranger.

This can be reproduced through the same live-list changes already exercised by the A4 test. It also matters when other admins can change the list.

**Cause.** `ApprovalsPage.tsx:325–328` compares the remembered selection with the current one. A mismatch hides the confirmation without necessarily clearing it. Plan lines 64, 128 and 138 add dates to that comparison. They do not permanently cancel an old confirmation when its selection changes.

D1420 says Approve all disarms when the list changes.

**Fix.** Cancel the confirmation on the first relevant change. Returning to the same requests must never restore it. Include the dates and parts being decided. Retain the separate cancellation on leaving for the grid. Add the arrival-then-withdrawal test and a press held across a change.

### High 4 — Dismissing the note can move buttons during a press

**Steps**

1. Approve a request near the foot of a long phone list.
2. Scroll to the bottom using the extra room under the note.
3. Begin pressing another request just as the note expires, or press outside the note.
4. Lift after the extra room disappears.

The browser can shorten the scroll position. A different button can finish under the finger. The proposed protection watches requests leaving the list. Here no request has left at that moment.

**Cause.** Plan lines 105–108. The note changes the available scrolling space. The existing Pick dates protection in `ApprovalsPage.tsx:107–156` already deals with a similar change between pressing and lifting.

**Fix.** Keep the bottom space stable throughout the gesture. Compare the actual control at the start and end. Protect movement caused by scroll adjustment, the note, chip changes and a newly displayed red reason. Test expiry during a long press at the bottom on phone and desktop.

### Medium 5 — An ignored tap can dismiss the very Undo meant to protect it

Approve Ranger. Tap the same place again while Blade slides up.

Blade should still wait. Under plan line 105 that second tap is also a tap outside the note. Ranger's Undo can disappear immediately.

The protection in line 89 also covers only Approve and Refuse. A moved date link or document can still open. The dates under “Also since you last looked” are pressable too.

**Fix.** Reject the entire accidental gesture before processing outside dismissal or navigation. Keep Ranger's note and its original timer. Test the dates, paperclip, decision buttons and the last New request disappearing.

Plan line 91's unconditional rejection of a browser-reported double-click also conflicts with the promised successful press after the interval. Test a deliberate later click at the same place. D262 does not itself prescribe a universal timing rule.

### Medium 6 — The note can survive a change of context

Approve Ranger. Use the keyboard to change the period through the Period picker. No outside tap is required. The page can remain mounted and the decision can remain the next Undo step.

The new period can therefore display Ranger's old note.

The same problem needs covering for a squadron change, opening the grid through another route, and opening the OIL tracker over Approvals.

**Cause.** Plan lines 103–105 and 127 rely on an outside tap, a commit or the page going away. `Chrome.tsx:223–247` changes period independently. `LeaveWarPage.tsx:126` keeps Approvals mounted behind the grid. D1506 deliberately keeps it mounted under OIL.

**Fix.** Clear the note explicitly on a change of person, squadron, period, page or grid mode, and when a covering window opens. Cancel its timer and any unfinished press. Preserve the dates, dots and scroll place on a D1506 return.

### Medium 7 — The two Undo controls need stronger protection

Approve Ranger, then Blade. The ordinary outcome proposed in line 102 is correct. Blade's note takes back Blade alone. Ranger is next on the top bar.

Three cases need adding.

- Start pressing the note, then complete the top bar's Undo first. The unfinished note press must do nothing.
- Start both actions for Blade, complete the note first, then release the older top-bar press. It must not accidentally take Ranger as well.
- Have another change prevent Blade's Undo. Show the refusal once. Never let the old note take Ranger.

`timeline.ts:1140–1155,1178–1182,1199–1236,1300–1303` shows why. The mark identifies the newest eligible step. A blocked step can be skipped without a successful commit. `topstate.ts:450–493` can also delay the actual Undo.

**Fix.** Tie the note to its own successful decision. Check its identity again when Undo actually executes. Retire the note before attempting Undo, including a refused attempt. Listen for changes to Undo eligibility as well as commits. Test both orders of overlapping presses and an intentionally separate subsequent top-bar Undo.

Keep the existing protections against another person's changes and a medical filed since the decision.

### Medium 8 — Approve all's note loses information

Approve all with two requests, one blocked by posting out. The blocked request stays. The proposed note only gives a number. It does not identify whose leave actually went through.

Plan lines 112–121, 190 and 306 also leave competing answers when one request has already changed and another succeeds. The success note can clear the explanation of the unsuccessful request.

**Fix.** Use the completed results returned by `decideRequests`, which already checks what was saved after the command. Never count a request merely because it disappeared.

For one success, name the person, kind and dates. For several, put the proposed summary and the partly successful example to the owner. Keep every blocked line with its own reason. One Undo restores only the successful decisions. A complete rollback produces no success note or decision notification.

### Medium 9 — Back can hide a request which still waits

Pick February. Open a waiting February request. Move it to March on the grid. Press Back.

February is still picked. The header counts the request, but the list can say “Nothing here for these dates.” There is no outline.

**Cause.** Plan lines 74–76, 123 and 139 discard every changed-return destination. `store.ts:6419–6425` confirms a moved request keeps its identity and lands pending. This also applies to a moved refusal.

The backlog expressly raises whether Back should outline a changed request that still waits. D4036 settles the position of decided requests. It does not answer this example.

**Fix.** Put this choice to the owner. I recommend revealing the changed waiting request and outlining it, switching to All only when necessary. Keep the old place for a look-only return. Use the actual request identity, including the correct half-day.

If he chooses that behaviour, coordinate the phone and desktop scroll restoration in `LeaveWarPage.tsx:91–105` and `ApprovalsPage.tsx:195–204`.

### Medium 10 — The passing note can still cover the restored request

Approve the last visible request on a phone and press the note's Undo.

The decision note leaves. “Undid: …” appears over the restored line at the foot. The line can be counted as wholly visible even while its buttons are covered.

`ApprovalsPage.tsx:320–323` measures against the bottom of the screen. `toast.ts:360,452` also fades the existing passing note away, so `clearToast()` alone does not guarantee two notes never share that space.

**Fix.** Test the two directions of replacement, including a warning after refused Undo. Keep one readable note at a time. Measure the restored arrival against the usable space. The existing backlog already identifies the foot obstruction as a reading for the owner. Show him this instance too.

## 2. Rulings and proposed removals

The central design follows D4036, including its narrowing of D1421, D1428 and D4013.

- A successful decision leaves immediately.
- A rejected press leaves the request waiting.
- The day's list and request window retain their one-tap changes.
- Undo and Redo outline a request only when the resulting request waits.
- The tab counts every period. Approve all counts the waiting lines shown.

There are four qualifications.

| Plan lines | Ruling | Required amendment |
|---|---|---|
| 89–95 | D4036 | Protect the moved line's press, including its other controls. |
| 103, 306 | D4036 | A successful decision without Undo, or an unidentified single success, needs resolving. |
| 329–333 | D1467 | Confirm the removal of the grey grid-decision line. |
| 119, 351–354 | D1444, D1464 | Confirm how long dimmed month chips remain after their last request leaves. |

**The main deletion is sound under Q5 A.** The remembered decided rows, replay map, grey pieces, decision reconstruction, old approval identity tracking and decided-line styling can go.

Keep these jobs intact.

- The current committed rows needed by “Decide it in Approvals ›”, D1542.
- The store's checks against changed requests and its handling of approved leave in the windows.
- Request-specific Undo landing, period switching and typed-work protection.
- The longer hidden button words, waiting appearance and dimensions.
- New marks, the visit's previous opening time, and both scrolling arrangements.
- The successful decision's identity for the new Undo note.

Plan line 28 is inaccurate about `figuresOf`. Other tests call it directly, including `m4ride.test.ts` and `m5a-readers.test.ts`. Its waiting-request calculation remains necessary. The decided-only branches can go once their remaining tests have replacements.

I found no separate production job for `absencesInStep` or the `lineStale` wrapper after the proposed removal. Keep `staleWhy`.

## 3. The known failures

These conclusions assume Q5 A and the recommended protection in Step 1.

| Round 14 | Verdict |
|---|---|
| 1. Old refusal approved over a waiting request | Step 1 closes the approval route. Keep the existing medical, posting and locked-week reasons first. |
| 2. Approve all stays armed | Grid return fixed under Q7 (1). The additional confirmation failure above remains. |
| 3. Grey approval after switching periods | Closed under Q5 A. |
| 4. Deleting Tuesday disables Wednesday | Closed. The saved Wednesday leave must still be checked. |
| 5a. Delete, Back, reopen, Undo, Back | Closed. Tuesday is approved again on the grid and absent from Approvals. |
| 5b. Move, Back, reopen, Undo, Back | Closed. Wednesday first waits. Undo restores Tuesday refused, leaving neither request waiting. |
| 6. Two halves in the wrong order | Closed by removing reconstruction. Check the three original Placed times and the first outline. |
| 7. One grey day says three days | Closed under Q5 A. |
| 8. Old outline returns after a grid decision | Closed if Step 3 clears the outline on hiding the page. |

The earlier review's extra cases 1, 4, 5 and 7 disappear under Q5 A. Case 2 needs Step 3. Case 3 depends on Q7. Case 6 needs Step 1 through both windows.

The previous blind checks' neighbouring approvals, over-wide Refuse, old refusal outlined, look-only commits, duplicate whole-day line and stale grey figures all lose their cause.

**One older failure remains real.** Refuse LL, place OL on the same hours, approve OL, then try to change that OL through its window. The old refused LL can block the change. `sync.ts:710–715` checks overlapping requests including refusal history. Step 1 protects the opposite direction. Retain the separate outstanding item and a failing example.

Q5 B would require replanning. It reopens the grey-line work, including fault 3 and the earlier month-chip example.

## 4. Build order and tests

**Add Step 0 before removing anything.** Establish the replacement tests, the owner's answers and the real routes through the grid. Keep Step 1 separate because it changes saved leave.

Build the waiting-only list, current figures and disarming together. Build the note, protection, movement and keyboard handling with their shared tests. Step 4 currently expects a note that Step 5 has yet to build, and Step 7 postpones focus and layout work on which the protection depends.

### Existing tests missing from the change list

| Location | What breaks or needs preserving |
|---|---|
| `m4page.test.tsx:466–478` | Listed as unchanged. It approves the only request and then presses its vanished dates. Add another waiting request to open the grid. |
| `msq-guard-discard-warswitch.test.tsx:264–279` | March and New cases expect Redo to show an approved, outlined line. Preserve the hidden-request Undo checks. |
| Same file, 394–419 | The one-physical-pixel test measures a removed line. Install the measurement for the newly restored line before Undo. |
| Same file, 442–454 | Redo expects approved figures. Retain the saved balance and pending figures checks. |
| Same file, 456–476 | Redo expects the displaced OL refusal to remain outlined. Keep the historical LL checks. |
| Same file, 478–504 | The three decisions and two Undos use buttons that will disappear. Preserve the decision history through the windows. |
| `e2e/leavewar.spec.ts:5073–5093` | D672 expects Approved after the decision and Redo. Preserve full visibility beneath the headings on Undo. |
| Same file, 8764–8782 | D1435 measures the old lit buttons. Measure waiting button edges before and after movement instead. |
| Same file, 8862–8899 | D1444 measures August's removed request twice. Measure the surviving line and chip positions. |
| `scripts/drawcheck/specs/appr-scroll.mjs:74–115` | The slim-bar, Back and short-list checks open dates on the removed request and compare its lit appearance. Rebuild those journeys. |

The D1506 return tests are in `ui/balances.test.tsx:903–916`. Include those alongside the OIL tracker tests.

### Tests that must retain part of their present job

- **D2881, D2921 and D1430.** Keep the waiting tick and cross on desktop, their absence on phone, the divider, dimensions and unselected appearance.
- **The middle-day split, `m4page.test.tsx:420–434`.** Start with Monday to Wednesday waiting. Decide Tuesday on the grid. Back must show independent Monday and Wednesday requests. Refusing Wednesday must leave Monday alone.
- **The five M3 journeys.** Preserve the saved decisions, successive Undo and Redo, and the case where Redo returns a request to waiting. Move the change-of-mind presses into the windows.
- **Joined leaves and attachments.** Preserve the three joining orders, differing remarks, both documents, the bridge day and the neighbouring saved dates.
- **`m4ride.test.ts:257–269`.** Preserve the two saved dates, two days freed and balance of 20.
- **Pick dates.** Assertions that no lit button exists become meaningless. Check the requests, counts and notifications directly.

The instruction to repeat the “same steps” cannot hold across all these tests. For faults 4 and 5, use another waiting request to reach the grid after the first decision. Keep both Back trips. Do not shorten the journey by moving Undo before the first Back.

Similarly, plan line 216's general rule needs correcting. A moved refusal undone across New Year becomes refused and disappears. Redo restores a waiting January request which **must** be outlined. The resulting state decides the expectation.

### Additional acceptance checks

- Run the protection with actual touch, mouse and keyboard. Include a long press, cancellation, reduced motion, a bottom-of-list adjustment and a deliberate later press.
- Verify a refused command, a complete rollback and partly successful Approve all. Check the saved records and number of Undo steps.
- Check AM and PM separately, a whole day replacing two halves, a weekend crossing months, and a request split through its middle.
- Under New, check the original Placed time, returning dot and count after Undo. Check the last New line leaving and “Also since you last looked” moving up.
- Verify the member's unread bell line disappears on Undo, a read line says “taken back”, and Redo produces one fresh line. A rejected or ignored press sends none.
- Compare Days, LVE Bal and Lowest Avail on the surviving requests after approval, refusal and Undo. Include OIL and two people on the same day.
- Check the OIL tab, My leave and the person window. Closing the tracker must restore the picked dates, dots and place.
- Use the real page and top bar for the period, squadron, scroll and overlapping Undo cases. The small `Visit` wrapper alone cannot prove them.

## 5. Questions for the owner

| Question | Recommendation |
|---|---|
| Q1. Position | A, at the foot. Show the last request clear of both notes. |
| Q2. Words | A for individual decisions. Add successful and partly successful Approve all examples. “Ranger approved” is ambiguous. |
| Q3. Duration | A, six seconds. A protected accidental tap should leave the note alone. |
| Q4. Slide and ignored tap | A is reasonable. Show what happens during the remaining protection after the slide ends, and with reduced motion. |
| Q5. Grid decisions | A. Explain D1467 fairly. B requires more work to keep grey lines accurate. Incorrect figures are a defect to fix if B wins. |
| Q6. Old refusal | Recommend (1) with a visible reason. A disabled button cannot explain itself when pressed. Option (2) is workable. Remove (3) as an ordinary choice because it allows conflicting leave. |
| Q7. Look-only return | (1). Disarm Approve all. If he chooses (2), any actual change must still cancel it permanently. |
| Q8. Quick double tap | A. Keep the confirmation readable before the approving tap is accepted. |
| Q9. Month chip | A. Limit it to the current date choice and period. Preserve the selected chip. |

**The Q9 picture is impossible as described.** New, All, February and March fit on one row. The phone has seven columns. Use six months holding requests, with the sixth alone on the next row. The existing August browser test supplies that example. D1423, D1444 and D1464 govern it.

**Missing question — Back after changing a request that still waits.** Show the February-to-March example from finding 9. Show both the preserved February list and the alternative with the changed March request revealed.

Also show what the proposed Approve all wording means when only one request succeeds.

The owner should decide the visible timing, appearance and consequences. The clock implementation, press tracking, Undo identity checks and scrolling measurements belong to the builder.

Keep D4006's Redo reading explicit. Redo can switch to the other period even though its newly decided request will be absent.

## Closing assessment

I recommend proceeding with the waiting-only design once the plan addresses the press and Undo failures, corrects the test inventory, and presents the remaining choices with accurate pictures.

The finished build still needs the independent reads and real browser walk required by D4026. The pictures need their independent check before presentation under D4035.

**Walk:** Not run. Read-only plan review.  
**Rulings:** None made during this review.  
**Files changed:** None.