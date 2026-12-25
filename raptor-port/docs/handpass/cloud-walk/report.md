# Cloud walk 598, In-time words and the change of week: Walker A

Commit 0f2cab9ce, bundle index-BRSeS77D.js. App's date Mon 13 Jul 2026, 09:00. Chrome 159.0.8154.112, WebKit 26.5. thinking=high. 26 Dec 26, 03:52 to 04:19 (UTC+8).

**The job's rule holds: every crossing saved the words where typed, in both weeks, after a reload.** Step 1 on the build before (commit bea9fd216) wrote 05:30 onto Mon 13 (`before-s1-again`), so the walk catches the old fault. The live app could not be reached; "before" means that build.

| Step | Result | Pictures |
|---|---|---|
| 1, 2, 3 | PASS | s1, s2, s3 |
| 4, 5, 6 | PASS | s4a, s4b, s5, s6 |
| 7 | PASS, also signed but unpublished | s7a, s7b, s7c |
| 8 | PASS, 18 boxes | s8a to s8f |
| 9, 10 | PASS | s9, s10, s10b |
| 11 | **FAIL 1** | s11 |
| 12 | PASS; sideways in a wave NOT DONE (none scrolls at 402, 360 or 320 wide) | s12 |
| 13 | PASS; Today is always 13 Jul, so 8 Jul stood for the unopened week | s13 |
| 14 | PASS; no view-only look at the other plan exists, so it was made live | s14 |
| 15 | PASS, frames alike with and without a box | s15 |
| 16 | PASS, except **FAIL 2** | s16 |
| 17 | Words PASS; **FAIL 3** | s17 |
| 18 | PASS | s18 |

**FAIL 1. The board says Thursday over Monday's lines.** RARE. Same before.
Desktop, Edit Schedule, press Monday's date, click VL's In-time line (typing or not), press **Mon 13**, slide to **Thu 16**, lift. Heading, warnings and crew are Thursday's; the lines stay Monday's (`s11a-02-thu16`) until the caret leaves. The words are saved on Monday, but the next act goes astray: take-off typed `1330` under "Thursday" changed Monday (`s11c-next-box-03-after`), and **+ In-time** added a line to Monday. The area and stores boxes do it too; take-off and remark do not, nor does a plain press on Thu 16. Likely cause: the board's day change leaves only its form boxes, not these.

**FAIL 2. Next week's pale day, pressed then slid off, takes the caret out and saves.** RARE. Same before.
Desktop, HOLD, scroll to the pale Mon 27, press, slide down, lift. Saved on Mon 20, rightly. It is no button, so D4408 may not cover it.

**FAIL 3. The bell's press takes the caret out and saves.** ORDINARY. Same before.
HOLD, press the bell: saved on Mon 20, rightly (`s17-bell-*`, both browsers, both sizes). The step expected the caret to stay. With the bell refused the focus by script, as an iPhone does, the swipe beside the list saved rightly (`s17-swipe-kept`).

**Seen in passing, same before**
- Scrolled to the foot of Monday, a swipe back lands on a blank screen: Sunday is shorter (`blank-landing-02`). ORDINARY.
- A second swipe during the slide is ignored, box or none; the next one works.

**Script slips, not findings,** in `steps.txt`: s15-forward-at-once, s18-member's menu line and s17's count of two (the second is Ranger's meeting).

**Only his iPhone:** a swipe Safari hides, the keys folding, autocorrect at the crossing. Fit and exact looks: NOT DONE.

465 pictures. Branch claude/cloud-walk-598-intime-a.

END: 18 of 18
