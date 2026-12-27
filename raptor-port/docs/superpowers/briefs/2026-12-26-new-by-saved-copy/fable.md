## For him

**Don't remove "new" for good, and don't ship any of the three drawings. Take "new" out of this release only, let the rest of the day count go live, and bring "new" back once, as the number you chose on 16 Dec: what differs from what you last saw.**

You are right about B on all three points. A bare dot says less than "3 new". The Board's History button should not be blank when the top clock is marked. A tab with no number beside "All changes 7" reads as empty.

Your logical outcome can be built. I tested it tonight: the app keeps a copy of each day as you last saw it and compares the two, the way "pending" does. Someone creates a line and deletes it: nothing. Tuesday's example reads "3 new", and the heading, the Board and the tab would all show that 3. In about 21,000 random checks on the schedule itself, it hid one rare change.

It is not ready. It still gets three things wrong: a meeting moved to another day, a day with several plans, and a row you typed on that someone then deleted. Saving the copy also waits on the database test, as you ruled.

The earlier tries failed because they kept no copy and guessed from the history's words.

I am about 70% sure. Until "new" returns, a scheduler taking over reads "All changes", with who and when.

## For the host

**Recommendation:** option 2 now. Then the saved copy as its own job, tests first; nothing built now. Trial files and results are in `D:/raptor-work/600/work/fable-display/`; `src` is back clean. All on high thinking, no browser.

**Two trials, both at model level through the app's own doors**
- **Counting the list's lines:** a line counts if someone else wrote it, it is unmarked and not a quiet kind. A change and its Undo cancel only with nothing of hers between. One is one block of the list, a row's "added" line filed with its row. 18 cases pass; in 169 random runs (5,235 readings, 3,367 with something new) none was hidden and her Mark always cleared.
- **Saved copy (question 6):** `dayPendingItemsIn` run against her own copy of the day. Her copy is refreshed at Mark and, box by box, by her own saves, Undo and Redo; item by item would settle his other boxes. 22 cases pass.
  - Schedule's own boxes: about 21,900 day readings, 1 hidden (typed on, then deleted), 0 falsely new.
  - Meetings and plans: 12,453 readings, 88 hidden, 21 falsely new. I opened about 12; each was one of the three gaps.

| Case | Lines (items) | Copy |
|---|---|---|
| Tuesday, five edits | 4 (5 lines, 4 details) | 3 |
| New Ground item, filled in | 1 | 1 |
| Man replaced | 1 | 1 |
| Meeting retimed, then moved | Fri 1, Thu 1 | Fri 1, Thu 1 |
| Her later change, same box | 1 | 0 |
| Undone | 0 | 0 |
| Put back by hand; created then deleted | 1 | 0 |
| In-time line sorted, taken off | 1 | 1 |
| 14:20, 14:10, 14:40 | 1 | 1 |
| Take-off, man and remark on one line | 1 | 3 |
| Man moved between two items | 2 | 1 |

**The five options**
1. **Remove for good:** ends what D3465 asked for; small; nothing can be wrong.
2. **Out of this release (way A):** no sign on a draft day meanwhile; a removal plus the release's check; risk is a change missed at handover.
3. **Copy now:** the logical answer, but unproven on the three gaps. Each needs a rule: the copy follows the meeting, one copy per plan, a "known of" mark. I cannot size it honestly.
4. **Lines number:** proven not to hide, but reads 1 for created-then-deleted, which he calls illogical.
5. **Older number:** can read nothing; against D4580.

**Storage:** one copy per person per day, 0.5 to 7.5 KB in the demo week. It could sit beside the seen marks today. Only the database test answers save and open speed at real size.

**Would it go the same way as the earlier designs?** On the schedule's boxes, no: about 60 lines, clean on its first run. On inputs it could.

**Rulings:** the copy follows D4163, D4569, D4571, D109 and D3462. It needs his word on D4161 (no personal copies), D4162 and D4580, and misses D3954. Lines follow D4073 and D4074.

**Strongest reason against:** months with no handover sign on draft days, while the lines list is proven never to hide; and the copy may stall on inputs.

**Not checked:** saving or reloading the copy, speed, withdrawals (D4292), OIL and warning lines, members, the week's number, the other 76 hidden readings.

FIND 1 | NOT THE APP | `D:/raptor-work/600/draw/way-B-final.patch` drops every Undo line: a change she marked seen, then undone by him, lists nothing
FIND 2 | NO PRESSES KNOWN | a test on `elogRowsForDates`: a meeting's filing line stays on the day it was filed for after the meeting moves | D4079: ruled, not built
HIS TO DECIDE: may "new" return on a copy saved for each person before the database step, where D4161 says a shared record and no personal copies?
