<!-- Chat 486: the same Fable on three admins posted out at different dates, 20 Dec 26, as handed back -->

**Yes, one forecast can cover every combination, and it solves his example.**

**The idea**
Stop asking "who is the last admin?". Ask instead: "after this save, is there any date ahead on which the squadron has no admin of its own who can sign in?" The app already checks date by date for squadron moves saved ahead. It does not yet read postings saved ahead. Add them, and one check covers every mix of dates and entry order.

**Recommendation: option 3.** The save that creates the gap is the one asked, and the other admins are told on their bells and can change the pick.

**His example, day by day**
- **28 Nov:** A saves (out 3 Dec). B and C still cover. No ask.
- **29 Nov:** B saves (out 2 Dec). C still covers. No ask.
- **30 Nov:** C saves (out 1 Dec). The forecast finds no admin from 3 Dec. The sheet asks C: "From 3 Dec 149 has no admin. Who takes over?" C picks D, who becomes admin at once. A and B get a bell line.
- **1 Dec:** C leaves. A, B and D remain.
- **2 Dec:** B leaves. A and D remain.
- **3 Dec:** A leaves. D remains.
- If A wants E instead, A makes E an admin and D a member any time before 3 Dec. That is an ordinary change on Admin → Users.

**Why not ask A (option 2)**
The gap would be saved first and A chased afterwards. If A never opens the app, the squadron is stuck. Asking at the save is the only moment the app knows someone is looking.

**Trying to break option 3**
- **A and C disagree:** whoever is still an admin has the last word.
- **Dates moved, brought forward or cancelled:** each change is checked again. A cancelled posting leaves one extra admin, which is harmless.
- **A fourth admin removed:** that removal becomes the save that is asked or refused.
- **Someone else enters C's posting:** whoever presses is asked, if he may make an admin there.
- **The pick is himself leaving:** the list offers only people who cover every date ahead.
- **A man comes back:** that only adds an admin.
- **Two posted together:** today the sheet posts one person at a time.

**What else must ask the forecast**
Changing a posting's date or outcome, make a member, suspend, archive, delete, a squadron move, a sign-in moved to another person, and Undo or Redo of any of these.

**Still weak**
- The first to leave picks, and may know least. The bell line is the cover for this.
- If nobody else has a sign-in, one must be given first.
- Two devices saving at the same moment need the database to check again, so the hidden wait stays as the net.
- The app only knows postings that were typed in.

**Checked (read in the code, nothing pressed)**
- The check walks dates but reads no postings.
- Post out takes one person at a time.
- Role changes can be undone.

**Not checked**
- Whether making an admin rings a bell today.
- Two-device saves.
- Whether an admin can enter his own posting.
- What role a restored man returns with.
