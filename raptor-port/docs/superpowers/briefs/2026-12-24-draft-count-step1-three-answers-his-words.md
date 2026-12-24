# [DRAFT-COUNT-HANDOVER] step 1: his answers to the three questions after the third reads (24 Dec 26, to chat 573; recorded as D4531)

**Put to him, each with its worked example:**
1. A scheduler replans the traffic lines: `TANKER 0900`, `HELO 500 FT 1000`, `JET FL240 1100` made `TANKER 0900 WX`, `HELO 600 FT 1000`, `JET FL250 1100`, `TANKER 1200`. **A: 6**, as the narrow rule gives. **B: 4**, as a person would say.
2. A scheduler adds TBC to three traffic lines, then types the first one again exactly as it was. **A: 4**, three lines given a word and one line added. **B: 5**, as it counts now; the gap grows with longer lists.
3. A line has no time: `VIP` and `HELO 10:00`; WX added to `VIP` and a new line `VIP 11:00` typed. **A: 2**, one line given a word and one added, as built. **B: 3**.

The agent first recommended 1A 2A 3A.

**He asked:** *"Why a would count 6"*. Told: the narrow rule switches off for the whole list because HELO and JET also changed; the older test then takes `TANKER 0900` to have moved to 1200, and HELO and JET each count as one removed and one added. It needs all three at once: a line given a word, a new line with that line's old words at another time, and other lines with their words changed.

**He asked:** *"Fable what do u think for the recommendations"*. A fresh Fable, not told the agent's recommendations, answered 1B 2A 3A (`2026-12-24-draft-count-step1-fable-view.md`). The agent reproduced its numbers and changed its own recommendation on question 1.

**Then put to him, as it stood: 1B 2A 3A, both recommending.** The rule for 1B, in the words shown to him: "If a line is typed over where it stands, and nothing like it is anywhere else in the list, count it as one changed line. Then apply your narrow rule to the rest."
**Told to him with it:**
- The replan goes from 6 to 4; a five-line replan that counted 10 counts 6; every example in his earlier decision keeps its number.
- Its cost: delete `JET 1100`, type `TANKER 1200` in its place and add WX to the 0900 tanker, and it says 2: WX added, and "JET 1100 became TANKER 1200"; 3 before. The app already treats any line typed in another's place this way.
- The risk: one more rule, so far only a trial. If the readers find it counts wrongly, the agent goes back to 6 and does not try a second time.
- With 2A the count says 4 while the Traffic window marks that edit its own way: the retyped line uncoloured, and two dots for removed lines.

**His answer:** *"All as recommended"* (1B 2A 3A).
