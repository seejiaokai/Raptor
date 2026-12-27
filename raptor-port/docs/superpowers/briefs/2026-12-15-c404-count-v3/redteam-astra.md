**Read-only export of commit `6cb201528` on branch `claude/draft-count-handover-360`.** I changed nothing and ran no build or test suite. The findings below come from reading the code and working through the proposed rules.

## Design findings

**1. Three successive dates lose the original day's change.**

Saber files Ranger's meeting for Monday. Hex moves it to Tuesday, then Wednesday. Saber sees neither move.

Rule 8 gives Monday **0**, Tuesday **1**, Wednesday **1**. The last move carries the dates change, and its line covers Tuesday and Wednesday.

The answer should be **1, 0, 1**. Monday lost the meeting, Tuesday was put back, and Wednesday gained it. D4048 and D3462 require that. The existing A22 test already expects it.

**Confidence — proved from the code and proposed rule.** `state/changelines.ts`, `inputLines`, records the immediately previous and new dates.

**Smallest fix —** For dates changes, compare the first unseen span with the final span and retain a supporting history line for each affected day. Keep remarks on their own recorded dates.

**2. A newly filed meeting can disappear from the count on the day it actually arrives.**

Hex files Ranger's meeting for Thursday, then moves it to next Tuesday before Saber sees anything.

Rule 6 folds the dates change into the new input. Rule 8 places the surviving addition on Thursday alone. Next Tuesday and next week's clock both read **0**, although a new meeting stands there.

E5 works for an already-known meeting. It does not cover this case. D4049 gives no reason to hide the separate move onto Tuesday.

**Confidence — proved from the proposed rules.**

**Smallest fix —** Fold details into an addition only on days where that addition represents them. Preserve the move's arrival on Tuesday, supported by its own line. Add a cross-week test with an unseen initial filing.

**3. Three ordinary swaps can hide a standing change completely.**

Saber knows Friday's programme crowd in this order.

- Ranger, Saber, Tally.
- Hex drags Ranger onto Tally. The order becomes Tally, Saber, Ranger.
- Hex drags Saber onto Tally. The order becomes Saber, Tally, Ranger.
- Hex drags Ranger onto Tally again. The order becomes Saber, Ranger, Tally.

Saber sees none of it. The first two people have exchanged places.

The proposed rule gives **0**. For Ranger and Saber, the first recorded operation puts them on and the last takes them off. Tally finishes at his original position. All three comparisons cancel.

`ui/drag.ts`, `applyDrop`, writes the destination before the source. `engine/slots.ts`, `setSlotVal`, records both replacements in that order. The pending comparison in `engine/canonical.ts`, `canonicalUnits`, recognises the changed order.

**Confidence — proved from the code.** I also checked the three swaps independently against the proposed comparison.

**Smallest fix —** Combine both writes of a swap into each person's actual before and after position before applying the tail rule. Test the sequence above, its reverse and the OG tags.

**4. Changing between a single-person and shared meeting breaks the put-back rule.**

Saber files a Friday meeting for Ranger. Hex changes its people successively to Saber alone, Ranger and Saber together, then Ranger alone.

The meeting is back exactly as Saber left it. Rule 2 nevertheless leaves a changed sole-person detail, Ranger added, and Saber removed. The proposed counting gives **3** instead of **0**.

This is precisely the existing A8 test, which the plan expects to remain green.

**Confidence — proved from the code.** `inputLines` supplies the complete people lists. The current `changesmodel.ts`, `membership`, compares those lists together.

**Smallest fix —** Use one membership comparison throughout. Decide whether the result is a sole-person replacement only after comparing the first and last memberships.

**5. Switching plans can hide a real edit on a surviving row.**

Saber makes two Friday plans containing the same ground row. Hex removes that row from Plan B. Saber marks the removal seen and switches to Plan A. Hex changes the row's title in Plan A.

Rule 6 still considers the row gone. The switch has no recorded restoration of that row, and Hex's unseen title change supplies no known sighting under rule 6a. Friday reads **0**.

`engine/drafts.ts`, `draftDup` and `draftSelect`, deliberately preserve shared row identities between plans. `ui/board.ts`, `switchDraft`, writes a sentence for the switch. The current count checks whether the row actually survives.

**Confidence — proved from the code and proposed rule.**

**Smallest fix —** Record which rows return or disappear on a plan switch, or give the history enough information to distinguish the plans. A later edit to a restored row must survive the earlier removal. Retain A11 as a separate test of switching back.

**6. E4's second signature can erase the first unseen signature.**

Friday. Hex signs CUR CK, puts Ranger on a row, signs CUR CK again, then immediately Undoes that second signature. Saber has marked nothing seen.

The day is back to E1. Ranger is on the row and the first unseen signature was cleared by the day's change. D4049 therefore gives **2 new**.

The proposed signature comparison begins empty and ends empty. It gives **1 new**, losing the original signature.

**Confidence — reasoned from `ui/oilsign.ts`, `writeSign`, and rules 3–5.**

**Smallest fix —** Cancel the second signature and its Undo as a pair before deciding whether the earlier unseen signature still counts. Test E4 with and without the first signature marked seen, followed by Undo and Redo.

**7. A withdrawn and reissued Original can be invisible.**

Saber marks Monday's Original seen. Hex withdraws it, obtains four signatures including a different approver, then publishes the Original again. Nothing else changes.

The proposed version comparison starts and ends with the same words, “the Original”. Each signature starts and ends empty. The result is **0**.

The app has issued another document with a different approval record. D3957 requires **1 new** for that publication.

**Confidence — proved from the code.** `state/changelines.ts`, `boundaryLines`, records the version label. `engine/publish.ts`, `retireIssued` and `setDayApproved`, allow that label to be reused. `state/weekrows-store.test.ts` explicitly checks separate issuances of the same version.

**Smallest fix —** Identify each issuance by its publication line as well as its label. An Undo can restore the previous issuance. A fresh publication creates another one.

**8. Withdrawal clears signatures too.**

Saber knows a published Monday and has seen the four signatures prepared for its next amendment. Hex withdraws the published version.

The plan removes the version but leaves all four signature histories standing. `engine/publish.ts`, `unpublishDay`, calls `retireIssued` with `clearSigns: true` and also clears the parked plans' signatures.

This matters on the next signature. The proposed history can then compare against the wrong earlier signer, especially through Undo and reissue.

**Confidence — proved from the code for the clearing, reasoned for the subsequent count.**

**Smallest fix —** Specify withdrawal's effect on all four signature comparisons and its Undo. Count the withdrawal and the clearing it causes together. Test a withdrawal with signatures already standing.

**9. One acknowledgement for separate Undo lines is described as settled more firmly than the ruling supports.**

Hex moves Ranger from Tuesday to Thursday. Saber sees the move. Hex Undoes it. Saber marks Tuesday alone.

The proposed count clears both days, but Thursday's separate Undo line remains NEW in the window. `state/changes.ts`, `markSeen`, records only the supplied lines.

D338(5) concerns one leave covering several days. D4048 records extending that behaviour to an Undo as the agent's reading. D4047 preserves marking only what the selected window lists.

**Confidence — proved from the code for the disagreement, a doubt about the intended ruling.**

**Smallest fix —** State this as a reading, with the exact Thursday result for both the heading and the window. Test both. If the whole press is intended to be acknowledged, define how both lines become seen.

I found **no separate sequence that strands a positive count after a successful mark of every fresh line in its own window**, provided pass 4 is implemented exactly. The more serious failure is the reverse — a standing change with no count.

## Build-plan findings

**10. The deletion instructions leave a broken type and inaccessible helpers.**

Section 1 deletes `NewPlace` but expressly keeps `membership` untouched. Its declaration in `ui/changesmodel.ts` uses `Pick<NewPlace, ...>`. The build cannot type-check that combination.

Section 2 also relies on `publishVer`, `withdrawVer`, `verPush`, `verPop`, `isPubSwitch` and `signedName`. These are private to `changesmodel.ts`. The new file may import only five other modules.

**Confidence — proved from the code.**

**Smallest fix —** Specify which helpers move, which remain shared with the existing history comparison, and how membership is typed. Resolve the import restriction before step 3.

**11. The bulk-clear line matches two conflicting instructions.**

The first row of pass 1 accepts anything beginning `sign:` with saved values. That includes the newly proposed `sign:*` line. The next row expects that same line to change four separate boxes.

A builder following the first matching rule could create a fifth box called `*`. T15 can still pass if it clears a single box through `writeSign`.

**Confidence — proved from the plan and `ui/interactions.ts`, `routeClick`.**

**Smallest fix —** Handle `sign:*` first. Restrict the individual rule to the four actual roles. Test the real Clear button with two and four occupied boxes, followed by Undo, Redo and reload.

**12. Rule 6a loses day notes, and the proposed note identification fails after deletion.**

Hex adds a Friday note. Saber types its words. Hex removes it.

The deletion should give **1 new** under D3954. The plan excludes `note` from its ownership and sighting list. Worse, it recognises a note only when the line still has a key.

`engine/editlog.ts`, `elogRemap`, deliberately removes the key of a deleted note. Its permanent `note:<rid>` remains. `engine/rowids.ts`, `rowIdsOfKey`, cannot recover that identity from a positional note key.

The existing A3 case where Hex does everything unseen can consequently leave a stray change too.

**Confidence — proved from the code.**

**Smallest fix —** Recognise `note:<rid>` independently of the key. Use that identity for folding and rule 6a. Test both the entirely unseen removal and Saber's intervening edit.

**13. The wave-removal repair creates unmatched removals.**

`ui/board.ts`, `addWave`, creates a wave with a formation and aircraft but logs only the wave. `addWaveFromTpl` likewise logs only its parent.

The plan directs the builder to expand the removal alone. Hex can therefore add a wave and remove it unseen, leaving the formation and aircraft with removal records but no corresponding additions.

The duty-block writers have the same parent-only pattern. The plan also drops the current `owners` handling of a child row's parents.

**Confidence — proved from the writers, reasoned for the resulting count.**

**Smallest fix —** Treat additions and removals symmetrically, including template waves and duty blocks. Preserve parent ownership for structural rows themselves. Test an empty new wave immediately removed, a populated template removed, and a new child followed by removal of its parent.

**14. A move between an input and an ordinary row cannot be paired as instructed.**

Hex takes Ranger out of a shared Friday meeting and puts him onto an ordinary Friday programme row.

The input membership has `date: null`. The programme position has Friday's date. Today's `unitsOf` pairs people using the date and person, so copying it as directed gives **2** instead of **1**.

Conversely, removing Ranger from one input on Tuesday and adding him to another on Friday can pair on the week's clock because both dates are null.

**Confidence — proved from `ui/changesmodel.ts`, `unitsOf`, and the proposed data shape.**

**Smallest fix —** Pair moves using the actual overlapping days of the two changes. Define how the weekly count avoids repeating a multi-day membership. Test both examples and a meeting spanning two days.

**15. A sole-person replacement loses its OG tag.**

Hex replaces Ranger with Tally on an existing single-person meeting. The plan classifies the replacement as a `detail`. Its OG instructions handle only new inputs and individual membership additions.

The count can correctly read **1**, while Tally has no OG tag. The current `freshOf` uses `membership` to find the incoming person even on a sole-person replacement.

**Confidence — proved from the code.**

**Smallest fix —** Carry the incoming person's identity through the replacement and include it in the OG lookup. Add a replacement test beside A26, including Undo and Redo.

**16. Several proposed tests refer to the wrong evidence.**

- **T16** combines two different examples. `zz-proof-opus-1` is Friday and expects **2**, including Hex's additional man. The first Astra example is Thursday and expects **1**. The Opus example also directly reads the field being deleted.
- **T17** points to Fable proof 3, which tests Leave War remarks. The signature and own put-back are in proof **2**.
- **T18** points to Fable proof 1, which tests signatures. The rejected meeting and stranded count are in proof **7**.
- **T19** changes the existing proof's Thursday, Friday and clock expectation from **2, 1, 2** to **2, 2, 2**. The current pending calculation in `engine/publish.ts`, `dayPendingItemsIn`, counts an arrival without an earlier membership list as one item. The proposed Friday number needs an explicit exception to pending parity.

**Confidence — proved from the named proofs and code.**

**Smallest fix —** Correct the references, preserve the separate scenarios and their actual days, and resolve T19 against the pending calculation before fixing the expected number.

**17. The permitted list of existing test changes is incomplete.**

In addition to A3, A8, A11 and A22 above:

- `draft-count-fix3.test.tsx`, C2, contains two further cross-week Undo/Redo cases. The Redo case expects Thursday and this week's clock to read **1**. E5 requires **0** here and the remark on next Tuesday.
- `draft-count-fix4.test.tsx`, D3, contains eight cases, including six generated title, time and people cases. The plan lists two. The same-week variants still expect Tuesday **0** after Saber's different edit, contrary to D4049.
- D5 contains five cases, including the two generated Undo/Redo cases.
- `changes-fresh.test.ts` uses `inp:<id>:p:<person>` in its individual membership tests. The proposed generic detail rule combines two such removals into one input instead of the expected two.

**Confidence — proved from the test files.**

**Smallest fix —** Inventory the generated cases individually. Retain the behavioural assertions that still express the rulings. For the synthetic membership tests, use the real current people-list writer's representation or explicitly provide the existing interpretation.

**18. T2 and the clearing helper can reject correct behaviour.**

T2 requires at least three fresh lines for a move and its Undo. `ui/changesmodel.ts`, `linesOf`, combines the two halves of an ordinary move into one displayed entry. The Undo is another. That makes **two displayed entries containing three stored rows**.

The `clears` helper also requires `markSeen` to return true. `state/changes.ts`, `markSeen`, returns false when there is nothing fresh. T18 asks for this helper on every day, including untouched days.

**Confidence — proved from the code.**

**Smallest fix —** Assert two displayed entries and three underlying rows for T2. Require a successful mark only when fresh rows exist. Otherwise assert zero and the disabled button.

**19. The proposed user switching destroys the Undo being tested.**

T6 and T24 require Saber to mark a change between Hex's action and his Undo. The suggested `signInAs` helper calls `state/store.ts`, `resetSession`, which calls `undo/timeline.ts`, `endUndoSession`. That empties the Undo list.

The random run has the same problem if it signs in as both people after every step. Its alternative of marking everything and carrying on also destroys the very unseen sequences it needs to explore.

**Confidence — proved from the code.**

**Smallest fix —** Keep the acting person's session alive and model the second person's seen set independently, as existing A1 does. Run the actual marking checks on isolated copies or replayed sequences. Fail on unexpected exceptions instead of merely adding them to the random trace.

**20. The history-only guard can pass while the count still reads the schedule.**

T27 checks the new file's imports and words. It does not check what the calling code does. `freshMemo` still calls `memoKey`, which calls `shownBoxes`, which calls `signShown` for the loaded week.

The design can therefore remove the dependence of the answer on live boxes while continuing to perform the expensive live reads. The plan expressly retains that path while saying those reads have gone.

**Confidence — proved from the code.**

**Smallest fix —** Separate the fresh count's cache key from the existing `all` comparison's key. Add a test that changes the displayed boxes without changing history and checks both the answer and whether the fresh-count path consulted them.

**21. The cross-week replacement tests do not establish that the right line was acknowledged.**

T13 checks Tuesday's number and calls `clears`. T18 accepts any fresh line on a counted day. A wrong implementation could list an unrelated move, omit the remark, and still satisfy those checks.

The six D1 tests scheduled for removal include explicit checks of the underlying lines and their Undo/Redo records. T13 and T18 do not replace all of that protection. The proposed History bubble test also needs a positive control. `ui/histbubble.ts` exports `storyOf(element)`, which expects an actual cell with its day context.

**Confidence — proved from the tests and code.**

**Smallest fix —** Assert the exact remark and reversal identities. Mark this week first, verify next Tuesday's remark remains unseen, then mark Tuesday and reload. For the bubble, demonstrate that a Thursday change is present while Tuesday's remark is absent.

Rulings: No new owner ruling. E4 remains an interpretation awaiting confirmation. The proposed extension of D338(5) and T19's departure from pending counting also need to be identified as readings.

**Does the design hold? No.** It can hide standing changes and count changes that were fully put back.

**Is the plan buildable as written? No.** It contains a type-check failure, conflicting instructions, incorrect test references and unresolved counting choices.