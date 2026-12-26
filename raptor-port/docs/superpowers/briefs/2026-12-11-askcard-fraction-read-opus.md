Fresh, blind Opus read of commit 88de0e171 (REVIEW-DIFF.patch: raptor-port/src/ui/AskCard.tsx and raptor-port/e2e/msq-guard-discard.spec.ts). I read AskCard.tsx whole, 27-ask-card.css, DiscardCard's use of the card, and every e2e and unit test that measures the card's place. I wrote no probe scripts.

**Verdict: no finding.** I found no concrete failing case in the changed lines.

What I checked, and why each holds:

1. **Placing it below or above.**
   - Below: top = control's lower edge + 9. Nothing in that sum depends on the card's size, so it is now exact for any control edge that falls on part of a pixel.
   - Above: top = control's top − 9 − H. H is now the card's real height as laid out, so the card's lower edge lands 9 above the control. The browser stores a place to 1/64 px, so the error is at most about 0.016 px.
   - The "flip to above" test and the screen-edge clamp (`min(max(left, lo), max(lo, hi − W))`) now use the real W and H. The card's right edge lands exactly at the frame's or screen's limit. The other spec's "right edges" and "8 in from its right" checks only tighten.

2. **The first placement.** While it is being measured (`.ac-measure`), the card has CSS left:0 / top:0 and its inline style is empty. `parseFloat('')` gives NaN, which falls back to 0. So ox and oy equal the frame's own offset, the same as before the change.
   - The width (`min(300px, 100vw − 16px)`) and the content are the same while measuring and after placing, so W and H do not change between the two states.
   - The previous position starts empty (null), so the first placement is never skipped.

3. **The 0.05 px skip.**
   - No loop is possible: the placing step runs only on mount, scroll, resize and a new control. Setting the position does not run it again.
   - Small moves cannot add up. Each new position is compared with the last one stored, not with the last one worked out, so the card can never drift more than 0.05 px from its exact place.
   - Two calls before React draws: the offset is worked out from the inline style actually on the page, and the comparison is with the pending position. Both stay consistent, so no stale position is kept.

4. **Size read by getBoundingClientRect instead of offsetWidth/Height.** These two differ only when something above the card is scaled or zoomed. I searched every stylesheet:
   - The only `scale()` rules are on a button while it is held down (`:active`), on a hovered set dot, on the drag ghost, and on the empty `.lift-frame` box. None of these contains a card.
   - CSS `zoom` is only on the Leave War, OIL and balances tables and on `.dl-box`. No card is drawn inside any of them.
   - No unit test fakes offsetWidth/Height or the card's rect, so no unit test shifts because of the swap.

5. **Blurry text.** I could not build a failing case.
   - On a screen with one dot per pixel, the browser still paints the box edges on whole pixels. The painted gap comes out at 9 both before and after the change.
   - On his iPhone, part of a pixel is a real screen dot, which is exactly what the fix is for.
   - React writes the numbers as "56.5px". The only odd case would be a value tiny enough to print like 1e-7; the browser accepts that form, and in any case it cannot happen in practice.

6. **Tests passing for the wrong reason.**
   - The new tab test checks its own premise first: the tab's lower edge must fall on part of a pixel, so a lost style makes it fail, not pass. Before the fix, any part-pixel edge rounded the card off by 0.25 to 0.5 px, so the test fails then.
   - The Undo and `nineUnder` checks went from "9 up to 10" to "within 0.1 of 9". The old card at 9.5 now fails them.
   - `placeOf` rounds to a tenth: a card 9.04 away reads as 9, one 9.06 away reads as 9.1 and fails. That is acceptable.

Already there before this change, not counted as findings (I did not reproduce either):
- The card is placed only on mount, scroll and resize. If its own content later changed height, a card hung above its control would no longer sit 9 from it. Today's Discard card has no content that changes size after it is drawn.
- A control pressed and still held (its `:active` 0.97 shrink) would be measured slightly smaller.

Tidiness note on the changed lines (filed, not fixed):
1. **Duplicated:** the raw gap measure — get both rects, take card top minus control bottom, check it is on screen — is now written out three times in msq-guard-discard.spec.ts: the G1-4 Undo test, `nineUnder`, and the new tab test. It could be one helper. The 0.05 and 0.1 tolerances also differ from one test to the next.
2. **Dead:** nothing. Moving `o` up removed the second getBoundingClientRect call, which is an improvement.
3. **Harder to read than needed:** the `same` comparison is defined again on every call of the placing step and could live at the top of the file beside GAP and EDGE. The new comment block in AskCard (five lines, with chat and font history) is longer than the rule it guards: "positions kept unrounded; re-applying skipped within 0.05 px, under the browser's 1/64 px precision."