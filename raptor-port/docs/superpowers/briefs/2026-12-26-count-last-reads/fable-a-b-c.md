**For him**

I'd keep the gold dot and the "New to you" list (B), after one mend. A is the safe fallback. C should go: it still hides changes.

Why B: it alone still shows the next scheduler which days someone else touched, by a plain rule: every change by someone else since you last pressed "Mark all as seen".

The mend: B misses this. Hunter opens Ranger's Thursday meeting, changes its time from 09:00–10:00 to 13:00–14:00, and saves. He then moves it to Friday and saves. Saber opens Friday's History: only the move is marked new. She presses "Mark all as seen", and the time change is never shown to her as new.

I am about 65% sure.

**For the host** (Fable, high thinking)

1. **B, mended.** A day's dot and "New to you" must be every unmarked line by someone else that the day's window lists, so the press never marks a line it did not show as new. B compares nothing, so the number's kind of miss cannot recur. About 65%. Otherwise A. Not C.

2. **Against:** B is a sixth try at "new", and one blind hour found a miss of the family that sank the last one (an input moved between days). A cannot mislead and costs least.

3. **Yes.** Proof in `D:/raptor-work/600/work/`: `fable-b-hide.test.tsx.txt`, results `fable-b-run3.out`. Real sign-outs, the window's own press: 4 passed, 2 failed.
   - **Case 4, failed:** the example. Before: dots on Thursday, Friday and the top clock; Friday lists the times line, not NEW. After her Friday press: no dot anywhere.
   - **Case 5, failed:** retimed on 21 Jul, then moved to 17 Jul. NEW nowhere this week; the week press marks it.
   - **Passed:** C's 14:20, 14:10, first-time case shows the dot and both his lines; his Undo shows nothing, Redo the dot; one day's press leaves another day's dot.
   - **Cause:** the dot goes by a line's own date, the press by what the window lists.

4. **Yes, most days of a busy week**, unless each sitting ends with the press. Case 6 passed and shows what decides it:
   - Members' own filings count: Ranger's appointment lit Saber's Tuesday.
   - A Monday-to-Friday course lit five days; one press cleared all.
   - Only the press clears it, and put-backs count.
   The list is the value; the dot is a pointer.

**Not checked:** no browser or walk; C's case on the live app; published days; Leave War moves; the host's page and notes, unopened. The copy's `src` is put back, clean.

FIND 1 | NOT THE APP | draw/way-B.patch, on B's build: Hunter ; Inputs ; Ranger's Thursday meeting, time 13:00–14:00, Save, date Friday, Save ; then Saber ; Friday's History ; Mark all as seen
