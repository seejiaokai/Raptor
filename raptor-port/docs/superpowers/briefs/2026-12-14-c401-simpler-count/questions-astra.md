## How “N new” would work

“N new” on a day’s heading tells you what other schedulers have changed since you last looked.

Four rounds of fixes kept turning up cases where the count was wrong. Here’s a simpler way to count.

- Count only changes you haven’t seen that still leave the day different from how you last saw it.
- If someone puts something back before you see the change, it counts nothing, whether they use Undo or put it back by hand.
- Count the same way as “N pending”. A move counts as one, a swap as two.
- Open that day’s changes window and the count clears.

**Every change that counts has a line in the window.** You can no longer have a day showing “1 new” that opening the window won’t clear.

This proposal is closer to today’s count than the first draft. It still compares each place with what you last saw. It works from the changes window’s lines alone, without checking the live schedule or keeping a separate copy of the sign-off boxes. The same rule decides where every change is listed.

It matches 14 of your 16 decisions about the count in full. The questions below cover the differences and the cases you haven’t decided yet.

---

## Q1. Should “N new” count this way?

**When it happens**  
Daily, whenever Saber opens a week another scheduler has worked on.

**Example**  
Hex moves Ranger from MET to SODB on Tuesday. Tuesday’s heading shows “1 new”. If Hex moves Ranger back before Saber looks, the heading shows just the History button.

- **A (recommended)** Yes. Apart from the cases in Q2, Q3 and Q8, it works as you asked. Opening the changes window always clears the count.
- **B** Not yet. Say what should count differently so the design can be revised before anything is built.

## Q2. If a meeting moves, which day should show an earlier remark as new?

**When it happens**  
Rarely, when Saber moves a meeting before checking what Hex changed.

**Example**  
Hex adds a remark to Ranger’s Tuesday meeting. Before opening the changes window, Saber moves the meeting to Thursday.

- **A (recommended)** Tuesday shows “1 new”. The heading, changes window and History bubble all use Tuesday. Tapping the remark takes Saber to Thursday’s meeting.
- **B** Thursday shows “1 new”. This needs a separate rule to decide where the remark belongs, which kept giving the wrong day.

## Q3. If Saber edits a meeting, should Hex’s other changes still count as new?

**When it happens**  
Now and then, when two schedulers change different details of the same meeting.

**Example**  
Hex moves Ranger’s meeting from Wednesday–Thursday to Thursday–Friday. Without opening the changes window, Saber adds a remark.

- **A (recommended)** Wednesday, Thursday and Friday each show “1 new” for Hex’s move. Opening any one clears all three. Saber’s own remark doesn’t count.
- **B** Saving the meeting means Saber has seen everything about it. None of the three days shows anything new for that meeting.

## Q4. Should the changes window lose the “Mark all as seen” button?

**When it happens**  
Every time Saber opens the changes window.

**Example**  
Saber taps Tuesday’s “3 new”. As you decided, opening the window marks those three changes as seen. While she’s reading, Hex makes another change to Tuesday.

- **A (recommended)** Remove the button. It would always be greyed out. Hex’s latest change appears with a NEW tag and counts as seen straight away.
- **B** Keep the button. Hex’s latest change stays new until Saber taps “Mark all as seen”.

## Q5. How long should the NEW tags stay in the changes window?

**When it happens**  
Every time Saber opens a day’s changes.

**Example**  
Saber taps Tuesday’s “3 new”. The count clears. The window lists those three changes alongside earlier ones.

- **A (recommended)** Keep the NEW tags on those lines until Saber closes the window, so she can pick out what was new.
- **B** Remove the NEW tags as soon as the window opens.

## Q6. How long should the “OG” tags stay on the pucks?

**When it happens**  
Every time Saber opens a day’s changes.

**Example**  
Saber taps Tuesday’s “3 new”. She can still see the schedule behind the changes window. Ranger’s puck is one of those Hex moved.

- **A (recommended)** Keep the “OG” tags until Saber closes the window, so she can match the pucks on the schedule to the changes in the list.
- **B** Remove the “OG” tags as soon as the window opens, when the count on the day’s heading clears.

## Q7. Should tapping the clock at the top mark the whole week as seen?

**When it happens**  
On a Monday morning when Saber takes over a week Hex planned.

**Example**  
Saber taps the clock at the top. The changes window lists the whole week. She reads Monday’s changes and closes the window without reading the rest.

- **A (recommended)** Yes. Everything the window listed counts as seen. Tuesday to Friday lose their “N new” counts too.
- **B** No. Opening the week’s list marks nothing as seen. Each day keeps its count until Saber opens that day’s own changes window.

## Q8. Should a signature still count as new after its box has been cleared?

**When it happens**  
Whenever a scheduler changes a signed day before another scheduler has seen the signature.

**Example**  
Hex signs Friday’s CUR CK box, then adds Ranger to a ground row. That clears the CUR CK box. Saber hasn’t seen either change.

- **A (recommended)** Friday shows “2 new” until Saber opens the changes window. It lists both Hex’s signature and Ranger’s addition.
- **B** Friday shows “1 new”, as it would under today’s rule. This needs a saved copy of all four boxes after every change, which caused problems in two rounds of fixes.

---

## Framing concerns for the writer

I’ve kept the choices unchanged.

- **Q1** asks for approval of the whole design while three cases are still open. Also, Q2 covers something he has never decided. Only Q3 and Q8 differ from earlier decisions or how they were understood.
- **Q2 and Q3** depend on each other. Under Q3 B, moving the meeting in Q2 would mean Saber had seen the remark. Neither day would show “1 new”.
- **Q4** combines two decisions. Removing a button and deciding whether a change arriving while the window is open counts as seen are separate choices.
- **Q7 B** says each day clears only when opened individually. Taken literally, that conflicts with Q3 A, where opening one day clears the same move across three days.
- **Q8 A** is an exception to the opening explanation. The signature counts even though the box is back to how Saber last saw it.
- **The round has eight questions.** His usual limit is four per round.

Rulings: none this session.