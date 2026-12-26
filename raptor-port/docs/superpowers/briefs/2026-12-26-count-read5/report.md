**Two ways a change is hidden. The first is new with this design: do not release it uncured.** Tests are in `D:/raptor-work/598/reader5/raptor-port/src/ui/`, run against the design's file.

**1. A meeting moved to another day and given a person (or another kind) in the same Save.** Everyday.
- Hunter moves a meeting Saber knows from Thursday to Friday and adds a man, then takes the man off again. Friday now holds the meeting but reads nothing new. It should read 1.
- After the first Save alone, Friday counts 1, but the line saying he moved it is not marked NEW.
- If the filing has left the 2,000-line history, Thursday, which lost the meeting, reads nothing either. The same happens when the meeting is shortened.
- `r5b.test.tsx`: 3 of 3 fail; all 3 pass on the file before the design. `r5a.test.tsx` part 2 shows the kind change and the shortening.
- Cause: the people and kind lines come before the dates line and record the day as already changed.

**2. A published day with no plans: edits discarded, then the same change made again.** Uncommon.
- Saber removes SPORTS (or sets a start to 09:30) and loads the Original back. Hunter then makes the same change. The day reads "1 pending", but nothing is new to her and there is no gold dot. It should be 1 new.
- The same if she marks his removal and his discard seen, and he removes it again.
- `r5a.test.tsx` part 1: 3 fail; the control with a different time passes. The file before the design fails too, so this is old.
- Cause: only days with plans follow the values back.

**Trial cure:** two one-line changes, in `D:/raptor-work/598/reader5/trial-cure.ts`. Both faults go, and `draft-count-fresh`, `changes-fresh` and `draft-count-fix4` still pass (188, 80, 30).

**3. Too high, old.** Hunter adds a row to a published day and Saber discards the edits. "1 new" stays for a row no longer there. If he discards it himself, it reads 2, not 1. `r5a.test.tsx`: 2 fail, trial cure included.

**Rare, not a proof:** history cleared on Admin → Data between a change and its own Undo. The Undo shows nothing.

**Found sound**
- Random two-person edits checked only for hidden changes, with the trial cure in: 110 runs with inputs, 100 with plans, 100 on a published day. None hidden. "N new" and the NEW lines never disagreed on whether anything was new. Rows, cancels, seats, notes, Undo and Redo were included.
- Row numbers are random and never reused.
- **What one person sees of another (by reading):** no sign-in gives no count and no window. The issued face shows no count. A member's list is the whole window, as already ruled, from his squadron in view only. The design adds only the date a line is new on.
- **The landing:** 4,000 random layouts with up to two windows open (`r5land.test.ts`, passes). A clear box never moved, and none stayed covered where a whole-day pan could clear it. By reading: the ring always ends, let-out cells are put back, column widths hold, and nothing laid out is handled.

**Not checked:** a real browser (the landing on a phone, the Scheduler Board or at 125%); plans, publishing and inputs mixed in one random run (the PC's queue never let it start); late history from another tab (nobody can do it today).

`r5a`'s "shortened" case also fails on my own wrong expectation for Thursday; only its Friday 0 is the fault.

FIND 1 | TODAY | Hunter, then Saber ; Inputs, then Edit Schedule ; Hunter opens a Thursday meeting Saber has marked seen, sets Friday, adds a man, Save; opens it, takes him off, Save; Saber signs in and reads Friday | D3466: breaks it
FIND 2 | TODAY | Saber, then Hunter, then Saber ; Edit Schedule, a published day without plans ; Saber deletes a ground item, looks at the Original, presses Discard and load twice; Hunter deletes the same item; Saber reads the day | D3466: breaks it
FIND 3 | TODAY | Hunter, then Saber ; the same day ; Hunter adds a ground item; Saber looks at the Original, presses Discard and load twice, reads the day
FIND 4 | TODAY | Hunter (an admin), then Saber ; Inputs and Admin → Data ; Hunter files an input, clears the edit history, presses Undo; Saber reads the day
