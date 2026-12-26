# Narrow read of a fix round (the bug-check order §5, "A fix is new code") — D3360 + D3363, round 1 (chat 344's night, 11 Dec 26)

**For:** a fresh, blind Opus reader who did not write the fix. You are handed only the fix commit and the findings it
answers. Is each fix right and complete, and what did it break beside it? Read the code around it as far as you need, in
the checkout `D:/raptor-work/chats/guard-323` (read only; change no file; do not switch branches). Do not read anything
under `D:/raptor-work/344/` but this file, nor the uncommitted evidence sheet, nor the branch's `HANDOFF.md` block.

**The fix commit:** `git -C D:/raptor-work/chats/guard-323 show 74a13bc99` (on top of the build `11834c722`).

**The findings it answers (the readers' words, condensed):**
1. Under "Not saved", a bell line of the squadron in view that went through (marked read, no note) left Display's slide
   open, while an Undo in the same state dropped it. Cause: `lineDropsSlide` asked `refusalAt('line', '', o)`, which
   answers "refused" whenever any save has failed, though D2594 refuses only a line to another squadron and such a line
   returns before it is read. Fix asked: drop the slide wherever the line is read; remove the extra check; correct the
   test that claimed a refusal it did not prove, and the records.
2. His D3368 (later than D3363): "a bell line that opens nothing (its input since deleted) takes him nowhere — he stays
   where he was with his open work kept, the line read, 'That input is gone' said." The build dropped the slide there.
   Fix asked: follow the later ruling until he answers — lines that open nothing are read without dropping the slide;
   a test; the clash written into the full row.
3. (Not fixed, filed:) after a door drops the slide while a slider held the keys, the keys may fall to the page.

**What to check:** every branch of `ui/topstate.ts` `openNotice` — which ones now drop the slide and which keep it, and
whether that split matches "a line that went through" versus "a line that opens nothing"; whether any refused, stopped or
waiting line can still drop it; whether the tests now prove what their titles say; and whether the comments and
`docs/ui-contracts.md` are true. A claim is a finding only with a concrete failure, its cause and its exact fix. Not a
finding: harm only to data already stored (D56); a scheduler who is not an admin (D785); a screen reader; a route only
typed code reaches. Explicit negatives for what you cleared. Your report is your final message.
