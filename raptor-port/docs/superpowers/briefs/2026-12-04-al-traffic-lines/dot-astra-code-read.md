No must-fix or should-fix code defect confirmed in the final result. One **his-to-decide** behaviour remains: restoring a line can consume an earlier deletion dot.

I reviewed the exported read-only copy using both supplied diffs, not its git history. The original branch commit was not supplied. I did not open this round’s withheld reports, pictures or scenario lists. No files were changed.

**Confirmed observation — his to decide**

A restored line behaves differently depending on its position:

| Sequence | Result from the code |
|---|---|
| Publish `A, B`; remove A and issue AL1; load the Original | A returns marked for AL2; A’s AL1 dot disappears |
| Publish `A, B, C`; remove B and issue AL1; load the Original | B returns marked for AL2; B’s AL1 dot disappears |
| Publish `A, B`; remove B and issue AL1; load the Original | B returns marked for AL2 **after** its surviving AL1 dot |

The comparison results were reproduced directly in memory. The corresponding app route is Edit Schedule → Traffic → remove the line → publish the amendment → select and load the Original → reopen Traffic.

The cause is [trafficmarks.ts](/C:/x281b/raptor-port/src/engine/trafficmarks.ts:84), in `trStep`: an extra new line consumes a carried deletion when a kept line follows it. At the foot, it does not.

There is also a wording mismatch: the comments say “between two kept lines”, but the condition requires only a kept line **after** the gap, so a leading deletion can be consumed too.

As instructed by the brief, this is **not a required fix**. The exact next steps are:

1. Put the three cases above into the existing open choice.
2. If the current behaviour is retained, describe the leading case explicitly and pin all three cases with tests.
3. If dots must survive restoration everywhere, retain carried deletion entries instead of consuming them in that branch; preserve the new lines’ order and test leading, middle and trailing restorations.
4. Recheck both typing and read-only lists after that decision.

A deliberately failing expectation would prematurely choose the answer. No failing test is claimed for this open choice.

**Coverage and explicit negatives**

| Surface or route | Required behaviour | Code-read result |
|---|---|---|
| Edit Schedule, working copy | Editable lines; waiting rings and issued dots | Shared rendering path present |
| Working Scheduler Board | Same marks and editing controls | Same window reached through the shared click handler |
| View-only, issued day, admin or member | Issued traffic and marks only; no editing | Frozen version passed into the window |
| View-only, working draft | Working traffic and waiting rings; read-only | Correct shared read-list path |
| Edit Schedule, older amendment | That version’s traffic; its changes treated as newest | Version-specific comparison present |
| Scheduler Board, look back | Marked Traffic word; no window button | Deliberate exclusion retained |
| Original, unpublished day, saved plan | No amendment marks | Explicit exclusions present |
| Face changes or wave disappears while open | Close rather than show another version or wave | Existing guards retained |

I checked the following and found no further defect:

- The ring fix: waiting dots cannot match the issued-dot fill selector.
- Amendment colours, including older issued dots.
- Suppression of the former bullet, short deleted mark and underline.
- Consecutive dots’ positions, and restarting their numbering after a surviving line.
- The read list’s shared thin row for each run of dots.
- In-place repainting: changed deletion layouts replace deletion elements without replacing the typing boxes.
- Removal of stale line-mark attributes during repaint.
- Deleted rows remaining separate from editable-line numbering.
- Emptying a box retaining the emptied-box mark rather than becoming a deletion dot.
- Wave identity, historical-version selection and the absence of new saved data.

**Highest-priority failure scenarios checked**

These were code checks, not browser passes:

1. **Historical version after live wave reordering:** open its Traffic window. Another wave’s words or live pending marks would disprove correctness. The window’s own version and wave identity are used.
2. **Mixed waiting and issued deletions in one gap:** both dots must remain separate, with only the waiting one hollow. The final selectors and run numbering support this.
3. **Two deletion runs merging or separating through Undo/Redo:** positions must restart correctly. The layout signature includes every surviving-line boundary; changed layouts rebuild the deletion elements.
4. **Commit while another box holds the caret:** deletion positions may change, but that box must survive. The in-place path changes attributes and deletion siblings only.
5. **First, last and every line removed:** dots must remain visible without retaining typing rows. The offsets fit within the existing body padding by inspection; actual clipping remains a browser check.

**Checks performed**

- All **27 existing pure comparison tests** passed in a lightweight, in-memory Node harness.
- All **six stylesheet checks** passed in that harness.
- Removing the ring fix in memory made its regression checks fail.
- **14,641 list pairs** passed an independent exhaustive comparison of visible order, longest kept sequence and minimum unmatched additions/removals.
- **1,024 row patterns** passed deletion-run numbering and restart checks.

These were **not Vitest or React-suite runs**. This export has no installed app dependencies. I did not run the application, measure rendered geometry, inspect screenshots or verify real iPhone caret behaviour. No scratch files were written under the read-only restriction.

The older Traffic-window issues already recorded in the backlog were not presented as new findings.

**Walk:** NOT DONE — blind code read only.  
**Rulings:** none this session.

**Tidiness, filed here and not fixed**

- **Duplicated?** The typing and read-list dot rules repeat common appearance properties; one shared rule could hold them while placement remains separate.
- **Misleading names or comments?** Some comments still describe the superseded retained-row design. The leading-gap wording discrepancy is recorded above.
- **More complicated than necessary?** Adding the deletion signature by replacing part of the generated opening tag is indirect; the markup helper could emit it directly.

