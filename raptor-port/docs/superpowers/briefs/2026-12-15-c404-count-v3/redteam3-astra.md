# Blind red-team review — design v4 and build plan v2

**Read-only export of commit `6cb201528` on branch `claude/draft-count-handover-360`. The design and plan under `.read/` are newer documents.**

Static review only. I changed nothing and ran no tests. The predicted results below follow from applying the proposed rules to the exported code.

Rulings: none this session.

## Design findings

### 1. Undoing a withdrawal can hide a signature that still stands

**Confidence — proved from the code for the restoration, reasoned for the count.**

Saber knows Monday is published. Hex signs CUR CK for an amendment, withdraws the undisclosed publication, then Undoes the withdrawal. Saber has marked nothing.

Rule 4 and plan §2.1, row 6, make the withdrawal's emptying of the box irreversible. The publication returns to its starting state. The signature goes empty → Hex → empty. The proposed answer is **0**.

The actual answer should be **1**. `state/sched-commit.ts`, `applyBookDay`, restores both the signatures and their bindings. `schedPostRestore` clears them again for an undone **publish**, or a later publish already pulled back. Neither applies here. See also `undo/timeline.ts`, `pulledBackDays`.

The reverse case fails too. If Saber saw the signature before the withdrawal, Undo restores what she knew and the answer should be 0.

**Smallest fix.** Give withdrawal and publication different Undo behaviour. Reverse the withdrawal's emptying when its Undo restores the boxes. Add both cases beside T8a.

### 2. The wall between saved plans still allows a known edit to erase unseen work

**Confidence — reasoned.**

Friday has two established plans, A and B, with the same row initially starting at 09:00. Both are known to Saber.

1. Hex changes the time on B to 10:00.
2. Saber switches to A without marking anything.
3. Saber changes that same row on A to 11:00.
4. Saber switches back to B.

B shows Hex's 10:00. His change is unseen. All the switches were Saber's.

Plan §2.3 takes the last known change before testing for a wall. Saber's 11:00 leaves an empty tail. Friday reads **0**.

`engine/drafts.ts`, `draftDup` and `draftSelect`, deliberately preserve the shared row identities. `ui/board.ts`, `switchDraft`, changes which copy is live.

This contradicts rule 11's promise that unseen work on either plan survives. It is a hidden change, beyond the acknowledged over-count.

**Smallest fix.** Apply the last-known test independently on each side of a wall, including crowd changes and row ownership. Combine surviving changes afterwards. Add this exact case to T31, with Saber making both switches.

### 3. Moving a known meeting and then deleting it hides its departure

**Confidence — reasoned.**

Saber filed Ranger's Monday meeting. Hex moves it to Tuesday, then deletes it there. Saber sees neither action.

Monday has lost a meeting she knew about. The Monday window lists the unseen move.

`state/changelines.ts`, `inputLines`, stores both days on the move and only Tuesday on the deletion. Rule 6 folds the dates change under the removed input. Only an arrival inherits the days of its folded changes.

The proposed result is **Monday 0, Tuesday 1**. Monday should still show the departure under D4048 and D3955. Design §4 claims this is preserved through any number of moves.

**Smallest fix.** Give a removal the original departure days of an outstanding dates change. Exclude intervening days. Test deletion after one and two moves, including a mark between them.

### 4. Removing a wave does not reliably remove its Blue/Red answers from the count

**Confidence — proved from the code and the plan's ownership rules.**

The existing `ui/draft-count-fix2.test.tsx`, B3, supplies the first case. Saber creates a formation in a wave. Hex answers Red, then removes its whole wave.

The existing expectation is **1** for the wave removal. The plan produces **2** if followed literally.

- `ui/board.ts`, `boardMbtn`, logs the removed wave alone.
- `state/changelines.ts`, `changeLinesFor`, identifies the answer's formation.
- Plan §2.1 gives the answer that formation alone as owner.
- The formation's own last change still says it exists. Its parent has gone.

There is also a hidden-change case. Hex adds a wave and formation. Saber answers Blue without marking the additions. Hex removes the wave. Rule 6a records that Saber knew the formation existed, but does not carry that knowledge up to the wave. The wave can cancel to **0**, although Saber worked on it and D3954 requires **1**.

**Smallest fix.** Carry removal, arrival and knowledge through the complete chain of owners. Make the wave identifiable for formation answers even when the formation has no retained addition line. Keep B3 and add the second sequence.

### 5. The signature runs fail when the first signature is eventually Undone too

**Confidence — reasoned.**

Extend T9a on Friday.

1. Hex signs CUR CK.
2. Hex puts Ranger on the programme, invalidating the signature.
3. Hex signs CUR CK again.
4. Hex Undoes the second signature.
5. Hex Undoes Ranger's placement.
6. Hex Undoes the first signature.

Saber has seen nothing. Friday is exactly as she knew it. D3462 and D4048 require **0**.

Rule 4a produces three runs. The first goes empty → Hex. The second goes empty → Hex → empty. The third goes Hex → empty, because the intervening restoration had no signature line.

The first and third runs each remain new. The box contributes **1**.

`ui/oilsign.ts`, `writeSign`, records the visible value. `engine/publish.ts`, `signShown`, can restore a signature's validity when the signed content returns.

**Smallest fix.** Associate an Undo of a signature with the original signature's run using its recorded step. Preserve the distinction between invalidating a signature and explicitly undoing it. Extend T9a through all six actions and their Redos.

### 6. A publication and the boxes it emptied can split into two units

**Confidence — reasoned.**

Saber marks Monday's four signatures. Hex publishes the Original, withdraws it, then Undoes the withdrawal. Saber has seen none of those three actions.

Monday ends with the Original published and its four signatures spent. That is the one publication change in D3957.

The four boxes retain the publication's unit. Under §§2.2–2.3 the version's representative is now the Undo of the withdrawal. It either carries the withdrawal's unit or has no unit, depending on how the builder implements reversal. Neither identifies the original publication.

The result can be **2 instead of 1**.

**Smallest fix.** Retain the identity of the publication that survives after reversals. Use that identity when joining its spent boxes to it. Add publish → withdraw → Undo withdrawal to T7/T8.

### 7. A fresh withdrawal disappears once its publication falls out of the history

**Confidence — reasoned from the code.**

Saber saw Monday's Original. Subsequently, 2,000 changes elsewhere push that publication and its earlier signatures out of the retained history. Hex now withdraws Monday's Original.

`engine/editlog.ts`, `push`, removes the oldest rows at the cap. All these records can have been created after the proposed build.

Plan §2.1, row 6, starts with an empty version list. Removing an absent Original leaves it empty. With no retained signatures, the withdrawal contributes **0**.

Monday has just gone back to draft. The withdrawal is new and listed.

**Smallest fix.** An unmatched withdrawal establishes that the issue existed immediately beforehand. Give it an inferred starting identity that its Undo can restore. Test at the real cap and after reload.

### 8. Rule 8 counts a passed-through day when both endpoints are outside the loaded week

**Confidence — reasoned.**

Saber knows a meeting on Monday 13 July. Hex moves it to Tuesday 21 July, then to Wednesday 15 July.

Open the week starting 20 July.

Neither endpoint falls in that week. The intersection in plan §2.3 is empty. The instructed fallback to all touched days gives Tuesday **1**.

Rule 8 explicitly says a dates change never counts on a day it only passed through. Tuesday should be **0**.

T13 misses this because its two endpoints are identical, so the change cancels earlier.

**Smallest fix.** Distinguish a successfully read pair of spans with an empty intersection from unreadable spans. Use the fallback only for unreadable data. Add the unequal-endpoint example.

### 9. The proposed test for marking a moved filing contradicts the actual listing rule

**Confidence — proved from the code.**

T13a says Hex files Thursday and moves the meeting to next Tuesday. Marking either day should leave the other counting.

The two directions are different.

| First day marked | Lines it marks | Result afterwards |
|---|---|---|
| Thursday | Filing and move | Thursday 0, Tuesday 0 |
| Next Tuesday | Move | Thursday 1, Tuesday 0 |

`state/changelines.ts`, `inputLines`, gives the move both spans. `engine/editlog.ts`, `rowTouches`, matches both. `ui/ChangesWindow.tsx` passes every fresh listed row to `state/changes.ts`, `markSeen`.

There is no unseen line left on Tuesday after Thursday is marked.

**Smallest fix.** Correct T13a and test the two orders in separate worlds, asserting the exact identities of the marked lines. Correct steps 5 and 6 too. T13a contains no remark line.

### 10. A two-step hand-over can count two although pending counts one

**Confidence — reasoned from the code.**

A meeting initially holds Ranger alone. Hex adds Tally, then removes Ranger. Saber sees neither save.

The lists are `[Ranger] → [Ranger, Tally] → [Tally]`.

`engine/publish.ts`, `dayPendingItemsIn`, compares the original and final whole lists. This is a sole-person replacement, worth **1**.

Plan §2.3 keeps the lengths separately on each man's changes. Ranger's change has lengths 2 → 1. Tally's has 1 → 2. Neither man's change has both sole-person flags. The obvious reading of §2.4(3) produces **2**.

The opposite sequence, starting shared and ending shared through a temporary sole holder, must remain two.

**Smallest fix.** Determine the hand-over from the input's first and last relevant whole lists, preserving their ordering through Undo. Test both sequences.

### 11. The clock can change solely because two meetings have different internal identities

**Confidence — reasoned.**

Two known shared meetings exist. A runs Thursday–Friday. B runs Thursday only. Hex takes Ranger out of A and puts him into B.

Thursday has one paired move. Friday has the departure from A.

Under §2.4(6), Thursday uses whichever member identity sorts first. Friday uses A's member identity.

- If A sorts first, the clock reads **1**.
- If B sorts first, the clock reads **2**.

The visible sequence is identical. T32 already expects the corresponding transfer onto a Thursday programme row to give clock 1.

**Smallest fix.** Define how the same move is recognised across days independently of alphabetical identity order. Repeat this test with the meeting identities exchanged.

### 12. Crowd sets lose repeated placeholders

**Confidence — proved from the code for the permitted placements, reasoned for the count.**

Hex puts ALL AVAIL into two places on an empty programme crowd. Saber sees neither placement.

`engine/avail.ts`, `rowTwice`, and `engine/slots.ts`, `fillSlot`, exempt special placeholders from the ordinary duplicate-person restriction. `engine/canonical.ts`, `canonicalUnits`, counts occurrences separately.

The proposed crowd cell has one identity for ALL AVAIL and a set containing two places. Section 2.4(4) emits only one arrival.

Pending counts **2**. The proposed count gives **1**.

The same problem affects the tag when a known occurrence already exists and another is added. Section 2.5 can tag both.

**Smallest fix.** Compare the number of occurrences before and after, preserving their distinct places for tags. Test one existing placeholder becoming two, two becoming one, and both being added unseen.

### 13. A changed crowd place is not always a change of order

**Confidence — reasoned from the code.**

A known programme crowd contains Ranger followed by Saber. Hex swaps them, then takes Saber off. Ranger remains in the second place.

Section 2.4(4) counts Ranger's changed place as an order change and Saber's departure separately. That gives **2**.

`engine/canonical.ts`, `canonicalUnits`, compares the relative order of the people who survive on both sides. Only Ranger survives. There is no additional order change. Pending gives **1**.

**Smallest fix.** Where membership changes, compare the relative order of the remaining occurrences before adding an order unit. Keep a separate test where two surviving people genuinely exchange order.

### 14. An unseen filing can put an OG tag on Saber's own addition

**Confidence — reasoned.**

Hex files a Friday meeting for Ranger. Before marking anything, Saber adds herself to the meeting.

Under rule 6a, the filing correctly remains **1 new**. Saber's own placement is known.

Section 2.5 nevertheless tags every person on a newly arrived input. Saber can therefore wear OG for a placement she made herself. D3955 specifically excludes that tag.

`ui/changesmodel.ts`, `HOOKS.newToMe`, checks that the person still occupies the tagged place. It cannot tell that Saber made the placement once that information has been discarded.

**Smallest fix.** Preserve the last known membership changes as exclusions when placing tags from an unseen filing. Test a self-addition and a self-made replacement while the filing remains unseen.

### 15. E5 has a navigation cost beyond the one described

**Confidence — proved from the code.**

Hex moves Thursday's meeting to next Tuesday, adds the remark there, then moves it back. Saber opens next week and finds Tuesday's new remark.

`ui/changesjump.ts`, `jumpOf`, returns `null` when the input stands on no day of the loaded week. The listed remark cannot take Saber to the meeting on Thursday.

Q4 describes the absence of a notice in the original week. It does not tell the owner that the notice in the other week also has no route to the meeting. D4049's worked example specifically includes tapping through to the moved meeting.

**Smallest fix.** State the additional cost in Q4. Test the actual destination for T10 and the absence of a destination for T13. If cross-week navigation is required, remove `changesjump.ts` from the untouched list and specify that work separately.

## Build-plan findings

### 16. The second A22 test cannot stay green under the stated input rules

**Confidence — proved from the code, with the proposed result reasoned.**

`ui/draft-count-fresh.test.tsx`, A22, files a meeting and removes its programme row unseen. It expects **0**.

`ui/board.ts`, `boardMbtn`, routes a source-backed row through `engine/slots.ts`, `unacceptInput`. The request becomes rejected and returns to Personal Inputs. Its record survives.

`state/changelines.ts`, `inputLines`, writes the changed filing status. It does not write an input deletion.

Under §2.1, the input's addition still ends present. The filing-status change folds under that arrival. Result **1**.

Section 4.5 explicitly says both A22 tests stay green and forbids changing them.

**Smallest fix.** Specify how an unseen programme arrival followed by rejection cancels, including subsequent acceptance. If retaining the personal request is intended to count instead, put that change of meaning to the host before altering A22.

### 17. Q2 and picture P15 omit the real plan-creation line

**Confidence — proved from the code.**

Saber puts Ranger on Friday's MET. Hex copies the day using the menu, replaces Ranger with Saber, then switches back.

The proposed picture says **3 new**.

`ui/board.ts`, `planMenu`, records a separate “Plan … created” line after `draftDup`. The two crowd memberships count separately under D113, and `switchDraft` records the return.

That is **4** under the proposed rules.

The existing A11 calls `draftDup` directly and skips the menu's creation line. Its expected 3 cannot establish the real example.

**Smallest fix.** Use the actual menu for a separate test and revise Q2/P15 to 4, or establish that the copy had already been created and marked before the example begins.

### 18. The proposed working-copy search misses the writer that actually exists

**Confidence — proved from the code.**

Section 3 asks the builder to search for “working copy” and pipe the matching lines through a search for `logAction`.

`ui/interactions.ts`, `routeClick`, handles `[data-restore]`. It calls `loadVersionToWorkingCopy`, constructs the message separately, then calls `logAction(di, saidAll)` around line 1880.

The prescribed search misses that call. The builder could report that no line exists and omit a required wall.

**Smallest fix.** Name the existing call explicitly, require `pl: 'day:load'`, and add a working-copy restoration test alongside the plan-switch and template tests.

### 19. The sign-off clearing instructions omit two required names

**Confidence — proved from the code.**

Section 3(b) proposes `signShown(di)` and `SIGN_ROLES.map(...)` inside the clearing command.

In `ui/interactions.ts`, `routeClick`, that branch currently reads the day directly from `+sc.dataset.signclear!`. It has no local `di` there. The file also lacks the required `SIGN_ROLES` import. The plan names only the `signShown` import.

**Smallest fix.** Specify both imports and declare the day once from the clearing button before entering the command. Read the visible signatures before calling `signClear`.

### 20. The random test's comparison can reject a correct count

**Confidence — reasoned.**

Section 4.4(f) takes a whole-day snapshot after each of the viewer's own actions.

1. Hex adds Ranger to Friday's programme.
2. Saber changes an unrelated title without marking Hex's addition.
3. Hex manually removes Ranger.

The day now agrees with everything Saber last knew about each individual detail. The count should be **0** under D4048 and D4049.

The snapshot taken after Saber's title edit includes Ranger. Removing him makes the snapshot differ, so the proposed test demands a positive count.

Step 9 instructs the builder to treat that failure as a fault in the count.

**Smallest fix.** Update the comparison baseline only for details the viewer actually changed. Alternatively, restrict the whole-day comparison to a fully marked baseline with no intervening viewer edits. Compare meaningful displayed values, excluding incidental stored differences.

### 21. T31 can pass while the wall hides the very change it is meant to protect

**Confidence — reasoned.**

T31(b) and (c) ask only for a number above zero. An unseen switch contributes a unit of its own. Code that loses every changed field on the parked plan can still pass.

The plan also identifies T30 and T31 by earlier readers' finding numbers without giving their complete actions and expected individual counts. Those sequences cannot be reconstructed from the three documents supplied here alone.

**Smallest fix.** Include the exact sequences and expected units. Assert the changed field or person independently of the switch. Include the case in finding 2, where every switch is Saber's own.

### 22. Removing all six D1 tests loses the cross-week Undo and Redo check

**Confidence — proved from the code and test list.**

The last D1 test in `ui/draft-count-fix4.test.tsx` moves a meeting away, adds a remark, Undoes it, Redoes it, then moves the meeting home. It checks the actual reversal rows and what happened to their seen state.

T13 has no Undo or Redo. T18 does not reproduce that sequence. The revised C2 Redo expectation checks only that this week's number stays zero.

Code that loses the remark's reversal history entirely can pass those replacements.

**Smallest fix.** Retain that D1 sequence with the new listing expectation. Assert that this week's mark leaves the next week's remark, Undo and Redo unseen. Check their exact identities next week, mark them there, then reload.

### 23. T27 and T29 do not establish that the count reads only history

**Confidence — proved from the permitted imports and test definitions.**

T27 allows imports from `engine/publish.ts` and checks a list of forbidden names. That module also exports `signAt` and `dayApproved`. Reading either can affect the count without matching the forbidden names.

T29 spies only on `signShown`. It will miss both reads.

The permitted `engine/editlog.ts` module also exports the live history, allowing the supposedly pure calculation to ignore its supplied rows.

**Smallest fix.** Check the exact imported bindings, including aliases and namespace imports. Run `newCells` against fixed supplied lines while independently changing the live publication state, signatures and live history. Require identical output.

### 24. T35 does not identify a cell that can return the expected history

**Confidence — proved from the code.**

T35 requests `storyOf` for “the meeting's cell on Thursday”.

`ui/histbubble.ts`, `keyOf` and `storyOf`, distinguish an input's own `data-inprow` cell from a programme seat. `seatInputLines` deliberately includes only one-person membership and hand-over lines. A meeting's dates and remarks do not belong to that puck's history.

A builder choosing the visible Ground puck gets a failing test even with the correct listing rule.

**Smallest fix.** Specify the rendered input row carrying the `iu:` identity, its day container and the viewing mode that renders it. Assert the move and Thursday remark there. Separately confirm that an ordinary Ground puck retains its existing person-only history.

### 25. T2's “two entries” depends on which grouping the builder checks

**Confidence — proved from the code.**

A move between two programme rows followed by Undo gives three raw history rows. `ui/changesmodel.ts`, `linesOf`, pairs the two move rows. The person grouping therefore has two lines.

`entriesOf` expands that paired move into separate departure and arrival entries when the rows are different items. The item grouping has three entries including Undo.

**Smallest fix.** Name the exact assertions in T2. Check two paired lines, three underlying rows and three item entries. Require the heading to remain zero throughout.

---

**Does the design hold? No.** I found standing changes it hides and counts that disagree with pending. I found no demonstrated positive count that survives a successful mark of all its listed lines.

**Is the plan buildable as written? No.** It contains contradictory test expectations, incomplete ownership and reversal rules, a missed writer and a random-test condition that can reject correct behaviour.