# Red-team report — simpler “N new”

**I would hold the design before putting its six questions to the owner.** I found standing changes it can hide, including changes made entirely with fresh data.

This was a read-only examination of the supplied design, current branch, rulings and existing test cases. I ran no tests and changed no files. The numbers below are deductions from the proposed rules.

## Hidden standing changes

### 1. A deleted note can give another note its identity

**Sequence**

1. Tuesday has two notes, A and B. Saber knows both.
2. Hex changes B.
3. Saber deletes A, then immediately presses Undo.
4. Without opening the changes window, Saber edits A.

**Design — 0. Should be 1.** Hex's edit to B still stands. Saber has only changed A.

Deleting A renumbers B's history address to A's address. Undo restores the day's notes without reversing that history renumbering. Rule 3 consequently treats Saber's edit as the last known change to Hex's place.

**Confidence — proved from the code paths.**

`ui/board.ts` → `boardMbtn`, `engine/keys.ts` → `shiftKeys`, `engine/editlog.ts` → `elogRemap`, `engine/rowids.ts` → `ridKey`, `state/sched-commit.ts` → `schedWriteRecords`.

**Smallest fix:** Keep the permanent note identity already recorded by `logEdit`. Do not remove it with the rest of `pl`.

### 2. A wave gets its old name back but remains a night wave

**Sequence**

1. Tuesday has an ordinary wave named LATE GO.
2. Hex selects Night wave on the Board.
3. Hex types LATE GO back into its label in the week.
4. Saber sees neither edit.

**Design — 0. Should be 1.** The wave is still marked as a night wave.

The Board control changes the wave's kind and name. The week editor changes its name alone. Both write to the same history address. Rule 3 sees LATE GO at both ends and cancels everything.

**Confidence — proved from code.**

`ui/board.ts` → `boardChange`, `ui/board-html.ts` → `labelToTitle`, `engine/slots.ts` → `txtRef` and `txtSet`, `engine/editlog.ts` → `logEdit`.

**Smallest fix:** Retain the complete before-and-after wave value already supplied by `engine/restore.ts` → `waveValue`.

### 3. Three separate aircraft controls share one address

**Sequence**

1. Tuesday's standalone aircraft is MAIN, with Flies unticked.
2. Hex changes it to SPARE.
3. Hex ticks Flies.
4. Hex changes it back to MAIN.

**Design — 0 under the stated same-address rule. Should be 1.** The Flies tick remains.

MAIN/SPARE, Flies and the aircraft remarks all use the same address. The proposed deletion of `pl` removes the existing distinction between them.

There is a second collision. A scheduler-only note containing the word “public” is changed by Hex to “briefing”, then made public. Comparing the first and last words alone can cancel both changes.

**Confidence — the collisions are proved. The result follows from applying rule 3 literally.** If switches are supposed to fall under rule 4, the design needs to specify how they are distinguished.

`ui/interactions.ts` → `routeClick`, `engine/slots.ts` → `txtRef`, `state/changelines.ts` → `changeLinesFor`, `ui/changesmodel.ts` → `isPubSwitch`. The existing A5 case in `ui/draft-count-fresh.test.tsx` covers the aircraft sequence.

**Smallest fix:** Keep separate field identities for these controls.

### 4. A man returns to the crowd in a different position

**Sequence**

1. Tuesday's SODB programme row reads Ranger, Saber.
2. Hex drags Ranger to the add position at the end of that same row.
3. It now reads Saber, Ranger.

**Design — 0. Should be 1.**

Ranger was present before and is present afterwards. Rule 3's crowd-and-man comparison loses the changed order.

This is a recorded drag with two history lines. It goes beyond the design's disclosed limitation about reorder buttons that write no line.

The published-day comparison expressly counts a changed order. D118 asks for that behaviour on the draft.

**Confidence — proved from code.**

`ui/drag.ts` → `applyDrop`, `engine/slots.ts` → `setSlotVal` and `fillSlot`, `engine/canonical.ts` → `placeOf` and `canonicalUnits`, `ui/changesmodel.ts` → `unitsOf`. Existing case C3 in `ui/draft-count-fix3.test.tsx` establishes the resulting order.

**Smallest fix:** Only cancel a same-crowd return when the occupied order is restored too. Ignore empty gaps.

### 5. Discounting an Undo can erase what Saber last knew

**Sequence**

1. Tuesday's programme starts at 0800.
2. Hex changes it to 0900.
3. Without opening history, Saber changes it to 1000.
4. Saber presses Undo, leaving it at 0900.
5. Hex subsequently changes it to 0800.

**Design — 0. Should be 1.**

Rule 2 removes Saber's edit and its Undo. Rule 3 then joins Hex's two edits, sees 0800 at both ends and cancels them.

Saber deliberately left the time at 0900. Hex has since changed it. D3954 and D3466 require that difference to show.

**Confidence — reasoned from the exact rules and the recorded line shapes.**

`state/changelines.ts` → `logReversed` writes no cell address or before-and-after value. `ui/changesmodel.ts` → `undoneSteps` records which steps are currently undone.

**Smallest fix:** A known Undo or Redo must still establish what the reader last knew about the affected cells, even when it contributes nothing to the count.

### 6. Undoing publication leaves a real change behind

**Sequence**

1. Saber has seen Tuesday's completed four sign-offs.
2. Hex publishes Tuesday.
3. Hex immediately presses Undo before Saber looks.

**Design — 0. Should be at least 1.**

Tuesday is a draft again, but its four sign-offs are empty. Everyone must sign again.

This is worse than the disclosed limitation about sign-offs emptied by a content change. Here the design cancels the publication itself, leaving nothing to tell Saber that the signatures have gone.

D3466 expressly covers a previously seen signature being cleared.

**Confidence — the clearing is proved from code. The minimum count is reasoned from D3466.**

`state/sched-commit.ts` → `schedPostRestore`, `state/changelines.ts` → `boundaryLines` and `logReversed`. Existing case F4 in `ui/draft-count-after-undo.test.tsx` documents the clearing.

**Smallest fix:** Record the surviving clearance as a separate effect when publication is undone.

## Undo, Redo and clearing the count

### 7. One move has two separate Undo lines

**Sequence**

1. Hex moves Ranger's meeting from Tuesday to Thursday.
2. Saber sees the move.
3. Hex presses Undo.
4. Saber opens Tuesday's changes only.

**Design — ambiguous.** It promises Tuesday and Thursday each read 1 initially, with the newest Undo line representing the action everywhere.

The actual writer creates a Tuesday Undo line and a separate Thursday Undo line. The newest is Thursday's. The Tuesday list, using stored dates alone, contains Tuesday's line.

Today's existing A1 test requires the two counts to go from **1,1 → 0,1 → 0,0** as the two days are seen separately. The same applies to Redo.

There is a second sequence that exposes the problem with the proposed guarantee.

- Hex moves the meeting and undoes it before Saber sees either.
- Both days initially read zero.
- Saber opens Tuesday. The original move belongs to both days and becomes known. Only Tuesday's Undo becomes known.
- If the separate Undo receipts are preserved, Thursday can now rise from zero to one without anyone editing anything.

**Confidence — separate lines and today's expected behaviour are proved. The new result depends on an unresolved choice in rule 1.**

`state/changelines.ts` → `logReversed`, `engine/editlog.ts` → `rowTouches` and `elogRowsForDates`, `ui/changesmodel.ts` → `linesFor`, `linesOf` and `undoneSteps`, `state/changes.ts` → `markSeen`.

**Smallest fix:** Specify whether the separate lines share one acknowledgement. Apply that choice to listing, counting and marking seen together. Name the change to existing A1 behaviour if they share it.

I could not prove a stranded count on an ordinary draft day when exactly the same underlying lines are listed, counted and successfully marked seen. The stronger claim that no other day's count can ever rise remains unproved.

### 8. An Undo whose original has left history can disappear altogether

**Sequence**

1. On Monday, Hex signs Friday's CUR CK. Saber sees that signature.
2. The original signing line leaves the retained history while the Undo remains available. This can happen through the history limit, with later edits on other days subsequently undone.
3. Hex undoes Friday's signature.

**Design promises 1. The available lines can give 0.** Friday's signature has disappeared.

The sign-off is stored in the day's book record. The Undo writer does not derive a date from that record. It finds Friday by looking up the original history line. Once that line has gone, it can write no Undo line at all.

Rule 9 cannot rescue a line that was never written.

There is a related incorrect claim in §7. Clearing edit history writes a new line dated today, so clearing it does not necessarily leave everyone else with nothing new.

**Confidence — proved from the recording logic. The long retention sequence was not run.**

`ui/oilsign.ts` → `writeSign`, `state/sched-commit.ts` → `decompose`, `state/changelines.ts` → `logReversed`, `engine/editlog.ts` → `elogSweep`, `ui/inputedit.tsx` → `clearEditHistory`.

**Smallest fix:** Derive the sign-off's date from its book record when its original line is unavailable. Correct §7's history-clearing claim.

### 9. A Redo can restore a puck without restoring its OG tag

**Sequence**

1. Hex puts Ranger into an empty Tuesday seat, then presses Undo.
2. Saber opens Tuesday and sees both entries.
3. Hex presses Redo.

**Design — 1 new, but no identified live cell for OG. Should be 1 new with OG on Ranger.**

The original placement is known. The only newly live line is the Redo, which carries no seat address. Rule 7 cannot identify the puck from it.

D172 is consequently unsafe to mark SAME.

**Confidence — proved line shape, reasoned consequence.**

`state/changelines.ts` → `logReversed`, `engine/editlog.ts` → `logEdit`, `ui/changesmodel.ts` → `undoneSteps`.

**Smallest fix:** Let a live reversal inherit the affected places of the action it reverses.

## Inputs, actions and worked examples

### 10. A puck can be moved back by hand and still count

**Sequence**

1. Tuesday has two existing shared meetings, A and B.
2. Hex drags Ranger from A to B.
3. Before Saber looks, Hex drags Ranger back.

**Design — potentially 2 new. Should be 0.** Even the first drag can count twice instead of once.

The drag is one command. It changes two inputs with different identities. Each membership change has its own input line. Those lines lack the ordinary puck's address and before-and-after values.

Rule 5 therefore supplies two input units, while rule 3 cannot recognise the return.

This contradicts the unqualified promises about puck moves in D118, D3461 and D3462. It also affects OG.

**Confidence — proved from the recording paths.**

`ui/reqdoor.ts` → `rowMove` and `leave`, `ui/inputedit.tsx` → `saveBatchX`, `state/changelines.ts` → `inputLines`, `ui/changesmodel.ts` → `membership` and `freshOf`.

**Smallest fix:** Give a schedule drag involving input membership the same move identity and person-specific comparison as an ordinary puck drag.

### 11. A typed box can be an input without the scheduler knowing it

**Sequence**

1. Ranger's Tuesday dentist appointment reads 0900 on the schedule.
2. Hex types 1000 into that box.
3. Saber types 1100 into the same box without opening history.

**Design — 1. Should be 0 under D3955's general wording.**

The scheduler has personally set the box. The edit goes through the input writer, so rule 3 never receives an ordinary typed-box history line.

This is a further consequence beyond the admitted example of an input being moved. The design's distinction between a typed box and an input is invisible to the person typing.

**Confidence — proved recording path. The application of D3955 beyond its original example is a ruling interpretation.**

`ui/reqrow.ts` → `reqRowText`, `engine/slots.ts` → `txtSet`, `state/changelines.ts` → `inputLines`.

**Smallest fix:** Identify schedule-edited input fields as typed places. Otherwise mark D3955 as partly different and show this exact example.

### 12. Identical words with different spacing can survive cancellation

**Sequence**

1. A fresh Tuesday template supplies the remark `Dental review.  Back by 1400`, with two spaces.
2. Hex changes it to `Away`.
3. Hex types the original words back.

**Design — 1 if the recorded strings are compared literally. Should be 0.**

The typing editor folds the new text to one space. The history writer preserves the original stored wording. The editor already treats spacing alone as no change.

**Confidence — proved from code.**

`engine/slots.ts` → `txtSet`, `engine/editlog.ts` → `say` and `logEdit`. Existing case W11 in `ui/schedule-tab.test.tsx` establishes the spacing behaviour.

**Smallest fix:** Apply the editor's existing spacing comparison to both ends of a typed-box comparison.

### 13. The template example invents a present-day count

**Sequence**

Hex applies a Wednesday template containing a new programme row with several filled boxes.

**E2, P7 and Q3 claim that today's ruling gives one count per box. That is unsupported.**

Applying a template writes one named history line. It does not write forty individual box lines. The published-day comparison also groups newly added rows and their contents structurally. Moreover, applying a whole-day template to a published day is expressly refused.

There is no basis for telling the owner he is choosing between forty and one in this example.

**Confidence — proved from code.**

`ui/board.ts` → `pickDayTpl` and `dayTplMenu`, `engine/daytpl.ts` → `applyDayTpl`, `engine/canonical.ts` → `canonicalDiff` and `canonicalUnits`.

**Smallest fix:** Remove the claimed forty-count baseline. Show the actual template history entry and identify the proposed counting choice separately.

### 14. The picture instructions will contaminate the examples

**Sequence**

Saber opens the week's changes as §6 instructs, signs out, Hex makes the P1 move, then Saber signs back in.

**Design expects 1. Today's checkout can show additional unread changes.**

Opening the window alone does not yet mark anything seen. D4028 is decided but unbuilt.

**Confidence — proved from code.**

`ui/ChangesWindow.tsx` → `ChangesWindow` calls `markSeen` from the button. `state/changes.ts` → `markSeen` performs the acknowledgement.

**Smallest fix:** For the current-app pictures, press Mark all as seen during setup and verify zero before each example. Label the proposed automatic clearing on the pictures.

## Other code assumptions checked

| Assumption | Finding |
|---|---|
| Ordinary occupied-seat swap | One command in `ui/drag.ts` → `applyDrop`. E1's proposed one-count treatment follows from rule 5. |
| Day template | One application step and one named history entry. `state/changelines.ts` → `noteTurnStep` and `elogStepNow` attach the entry written just afterwards. |
| Input save and its schedule row | `ui/inputedit.tsx` → `commitInputEdit` saves the input. `engine/overlay.ts` → `viewOfWeek` derives the row. P9's two saves remain two actions grouped by input. |
| Approved Leave War move | `leavewar/state/store.ts` → `moveRecords`, `leavewar/sync.ts` → `doorMoveApproved` and `sliceInput` can create a fresh input identity. `state/changelines.ts` → `warInputLines` retains the related identities but leads with the new one. Under rule 5's primary identity, 4.10(c) reads **Tuesday 2, Thursday 1** for the ordinary isolated move. |
| Single Quals edit | `state/quals-write.ts` → `updatePersonField` makes one people command. `state/changelines.ts` → `personLines` dates its lines today, consistent with D338(7). |
| One Undo action equals one recorded step | Too broad. `engine/editlog.ts` → `push` records the current command's identity. `undo/timeline.ts` → `stepSeqs` collects multiple command identities folded into one Undo action. |
| `isNewToMe` | The design describes its ordinary behaviour correctly. It excludes one's own and unowned lines and honours the account's starting position. |
| `undoneSteps` | Correct for the final undone state. It supplies neither the reader's last known state nor the affected places. |
| Opening always clears | Conditional on a successful acknowledgement. `markSeen` can return false after a refused save. The current button ignores that result. The automatic version must handle it. |

## Questions and rulings

### 15. The claim that thirteen rulings remain unchanged is unsound

The comparison table actually includes **sixteen distinct ruling numbers**, including D3465.

More importantly, these SAME labels need correction.

| Ruling | Problem |
|---|---|
| D118 | The shared-meeting puck move can count twice. A changed crowd order can disappear. |
| D172 | A restored puck can lack OG. Input membership has the same identification problem. |
| D3461 and D3462 | A puck moved between input rows and returned can continue counting. |
| D3466 | A seen signature can disappear through publication and Undo without a count. |
| D3954 | Saber's own Undo can lose the point he last established. |
| D3955 | A typed schedule box belonging to an input remains new after Saber sets it himself. |
| D3956 | The ruling establishes that an input edit and its resulting schedule row count once. Extending that to every sequence of edits and membership changes is an additional interpretation. |

P10's old Thursday count should also be labelled as the previous design's reading. The owner did not expressly settle where that older remark belongs after a subsequent move.

**Confidence — full ruling rows checked.**

**Smallest fix:** Replace the headline tally with a corrected clause-by-clause comparison before asking for agreement.

### 16. The six questions bundle choices the owner can reasonably answer differently

| Question | Problem | Smallest correction |
|---|---|---|
| Q1 | Rejection automatically commissions the fifth fix round that D4029 stopped. It also promises an absolute clearing guarantee that has not been established. | Offer acceptance or revision of the simpler design. |
| Q2 | Hex reversing his own change and Saber personally putting it back are separate decisions. E4 is missing. Inputs can also count once where the question promises two. | Ask the two authorship cases separately and show the input exception. |
| Q3 | A seat swap and a whole-day template are different choices. The forty-count comparison is unsupported. | Ask about swaps separately. Give the template its real example. |
| Q4 | Removing the button is a legitimate open choice under D4028. The claim that it would always be grey assumes later arrivals are automatically acknowledged. | State what happens to an edit arriving while the window remains open. |
| Q5 | Keeping NEW visible inside the window and keeping OG visible on the schedule are two independent choices. | Separate them. Preserve the opening list itself if NEW remains visible, since recalculating the New to you tab would otherwise empty it. |
| Q6 | The week's scope was recorded as an agent interpretation under D4028. It is fair to confirm. Answer B contradicts mandatory test (c). | Make test (c) conditional on his answer. |

**Confidence — proved from the full D4028 and D4029 rows, the proposed questions and `ui/ChangesWindow.tsx` → `ChangesWindow`.**

Rulings: none made in this review.

**Core verdict — Counting from listed unseen lines is viable, but the proposed version cannot reliably identify what still stands after discarding the existing place and value distinctions.**