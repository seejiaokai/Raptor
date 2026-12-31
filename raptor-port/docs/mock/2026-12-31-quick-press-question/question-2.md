**Question 2: should the same half-second wait cover the Input window's own two questions?**

You've just chosen the wait for "Discard what you typed?". The Input window asks the same thing in other words: "This input has unsaved changes. Close it and lose them?" and, for example, "Open Static's input and lose them?".

**When it happens:** Ranger (142's member) is changing a meeting for three people, has typed in Remarks, then scrolled back up to the names. Ranger presses ✕, the question comes up, and Ranger presses quickly two or three times beside it. The window jumps back to Remarks, so Bolt (a SANS pilot) is now under Ranger's finger, and a press a little to the side would add Bolt to the meeting. Nothing is saved until Ranger presses **Save**, but Bolt is easy to miss. I haven't tried that press here; in Admin → Users the same press suspended Ranger.

- **A. Yes, the same wait (I recommend this).** After a press beside either question, nothing else can be pressed until Ranger has stopped pressing for half a second. Whatever Ranger pressed beside the question still works at once, if it's still under the finger.
  - **What you'd notice:** any other name, box or button pressed sooner than that has to be pressed again.
  - **Why:** all three questions then behave alike, and the more complicated guard I built earlier is taken out before it goes live.
- **B. No, leave these two as already built, not yet live.** Quick presses at almost the same spot are already stopped, but not one a little to the side, as in the picture. The complicated guard stays for these two alone.

**Please reply "2A" or "2B".**

---
HIS ANSWER, 31 Dec 26, in chat 697, word for word: "Nvm no need to fix that not so dangerous"
It came after question 2 and, below it in the same message, the note that three quick presses on Keep editing itself could still suspend someone. Which of the two "that" means is being asked; no ruling is written on it until he says.

HIS NEXT ANSWER, 31 Dec 26, in chat 697, word for word: "Leave both alone" (the Input window's two questions, and quick presses on Keep editing itself; choice B, recommended).
