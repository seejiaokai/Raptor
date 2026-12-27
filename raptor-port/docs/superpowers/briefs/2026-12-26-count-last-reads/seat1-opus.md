**1. ORDINARY. An In-time change by someone else reads nothing once Auto sort has moved the lines.**
- Saber presses "+ In-time" on a wave, then its Auto sort, which puts her line first. Hunter takes her line off with ✕. She sees no number and no NEW line. She should see "1 new" (D3954).
- It is the same with Sort all, on a draft or a published day, and where Hunter added and sorted the line and she had marked it (D3466).
- She changes a time and sorts. Hunter puts it back: "1 new". She presses Auto sort: the number goes, though she never touched the time. If Hunter sorts instead, only "Auto sorted" is NEW.
- It is ordinary because "+ In-time" adds the line last, and Auto sort puts it in order.
- **Cause:** the sort reorders the lines without recording their new value. `changesTo` then drops her change, and `from` falls back to `p.first`, which equals what stands now.
- **New in this change:** the count at 5512390498 reads 1.
- **Tests (fail):** `zz-seat1-c` S1h, by buttons alone, reads 0; `zz-seat1-a` S1a–S1d; `zz-seat1-b` S1e, S1f. The no-sort control passes.

**2. RARE, same cause.**
- Saber types Programme notes, then applies a day template with its own notes. Hunter clears them: 0, should be 1 (`zz-seat1-b` S7).
- The stores list is reordered between her tick and his untick: 0 (`zz-seat1-a` S2; list reordered by hand in the test).

**3. ORDINARY, too high by more than two; already in the older count.**
- Hunter adds four Ground items on a published day, then loads the Original back: "5 new", should be 1. Four are "Ground item added" for rows no longer there (`zz-seat1-a` S3).
- A day template on a draft day does the same: 6 for 1 after five items (`zz-seat1-b` S6). If Saber applies the template herself: 3 for 0 (S8).
- **Cause:** with one plan, `onDay` answers from the history for a row the day no longer has.

**One line, rare:** a row added and deleted on Plan B reads one too many on Plan A (random test, `planday` seed 700033).

**Read and found sound**
- The arithmetic for rows, inputs on a day, input details, roles and crowds.
- 240 fresh random runs, 239 agreed. Extra seats and passengers passed. A cancel changed, then restored, passed.
- **Security:** in the app's code only `changesmodel.ts` changed; no guard or refusal did. The count needs someone signed in as a person, is skipped on issued and looked-back versions, and reads only the squadron in view. Members see the full history by D169.

**Not checked:** browser, full suite, build, a trial cure, Leave War and Quals doors by test, history past 2,000 lines, several squadrons. Test files remain in my copy; nothing is running.

FIND 1 | TODAY | Saber, then Hunter, then Saber ; Scheduler Board, a wave with an In-time line ; Saber "+ In-time", the wave's Auto sort ; Hunter ✕ on her line ; Saber reads the day | D3954: breaks it | D3466: breaks it
FIND 2 | TODAY | Saber, then Hunter, then Saber ; Scheduler Board, draft day ; Saber types Programme notes, Templates, a template with notes ; Hunter clears them | D3954: breaks it
FIND 3 | TODAY | Hunter, then Saber ; Scheduler Board, published day ; Hunter "+ Item" on Ground four times, loads the Original back, confirms ; Saber reads "5 new"
