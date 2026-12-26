# Chat 376 — Leave War Undo walk

**FAIL. I found six reproducible problems.** The most serious is a phone landing that shows the correct person and year, but an entirely different month. It also happens with a single Undo.

No repository files changed. Nothing was rebuilt, committed or pushed. I stopped my preview and left the host’s checks lock untouched.

[Open the complete walk table — 255 observations and 784 picture links](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Walk-376.html>)

The complete table includes each press, expected result, actual result, scroll positions, period, form state, verdict and full picture paths. The results below group repeated observations of the same behaviour.

## 1. Open forms across periods

I used the existing January–December 2027 period, placed bids there and returned to 2026.

| Step | Size | Press and expectation | What happened | Result |
|---|---|---|---|---|
| Required, two changes | Both | Undo / Redo with 4 and “From 8 Jul on” selected | 2026 stayed. Y 0 → 0. Both changes retained. Both history steps ran. | PASS |
| Required, one change | Both | Undo / Redo with 4 typed | 2026 stayed. Y 0 → 0. Panel and number retained. | PASS |
| Bid, AM and remarks | Both | Press Undo and Redo positions | 2026 stayed. Y 0 → 0. Discard question appeared. Both changes retained. Neither history step ran. | AS-RULED |
| Bid, remarks only | Both | Same | Closed quietly. Y 0 → 0. History unchanged. | AS-RULED |
| Bid, LL awaiting confirmation and remarks | Both | Same | Closed quietly, losing remarks. History unchanged. Y 1,226.4 desktop, 629 phone. | UNSURE |
| Award edit, reason and given by | Both | Same | Asked before closing. Both words retained. 2026, Y 0 → 0. | AS-RULED |
| Award edit, one box | Both | Same | Closed quietly. 2026, Y 0 → 0. | AS-RULED |
| Counter, name and amber figure | Both | Same | Asked. Both retained. 2026, Y 0 → 0. | AS-RULED |
| Counter, name only | Both | Same | Closed quietly. 2026, Y 0 → 0. | AS-RULED |
| Event, name and short name | Both | Same | Asked. Both retained. 2026, Y 0 → 0. | AS-RULED |
| Event, name only | Both | Same | Closed quietly. 2026, Y 0 → 0. | AS-RULED |
| Rename | Both | One name changed | Closed quietly. Only one box offered. | AS-RULED |
| Open for bidding | Desktop | Date selection changed | Closed quietly. One date control. | AS-RULED |
| Open for bidding | Phone | Reach Undo / Redo | The window covered both arrows. | UNSURE |
| New period, name and date | Both | Press both arrow positions | Asked. Both retained. 2026, Y 0 → 0. | AS-RULED |
| New period, name only | Both | Same | Closed quietly. 2026, Y 0 → 0. | AS-RULED |
| Balances and Approvals | Both | Undo / Redo a 2027 bid | Both stayed on their own tab in 2026. Y 0 → 0. Both history steps ran. | PASS |

**Important distinction.** Most windows intercept the press intended for Undo or Redo. On desktop their backdrop receives it. On the phone the open window handles it as an outside tap. The discard safeguards worked in those cases, but they prevented a real Undo or Redo from running underneath the window.

The Required panel allowed the genuine test. Both of its changed values survived.

## 2. Mixed changes, races and edges

Y is the page’s vertical scroll position, in pixels.

| Step | Size | Press and expectation | What happened | Result |
|---|---|---|---|---|
| A2 | Desktop | Five rapid Undos, then five Redos | 2026 Y 0 → 1,187.2, then 2027 Y 1,184.8. September bid visible. Required row above screen. | UNSURE |
| A2 | Phone | Same | 2026 Y 0 → 564, then 2027 Y 563. September bid landed in April. | **FAIL** |
| A2 | Both | Change period between presses | Correct people on bid and award where dates landed. Phone missed September and March on separate presses. | **FAIL** |
| A2 | Desktop | Repeat from Inputs and Edit Schedule | Returned to the war. Final September bid visible at Y 1,186.4. | PASS |
| A2 | Phone | Repeat from Inputs and Edit Schedule | Both ended at Y 564 in April instead of September. | **FAIL** |
| A3 | Desktop | Undo then fold and reopen OPS W | Y 0 → 996 → 987.2. Whole row visible. | PASS |
| A3 | Phone | Same | Y 0 → 411. Whole row visible after reopening. | PASS |
| A3 | Both | Add and remove the SANS group | After scrolling back to Settings, Y stayed 0. No delayed return to the person. | PASS |
| A3 | Phone | Pinch smaller after Undo | Y 411 → 147. Row visible. | PASS |
| A3 | Phone | Enlarge around the changed row | Y 411 → 1,103. Row remained vertically visible. | PASS |
| A3 | Phone | Enlarge around screen centre | Y 411 → 868. Changed row ended below the screen. | UNSURE |
| A3 | Phone | Turn sideways and upright | Y 411 → 499 → 352. Row disappeared sideways. On returning, part of the changed day was behind the names. | **FAIL** |
| A3 | Both | Inputs and back immediately | Desktop Y 996, phone Y 411. Correct row, no late movement. | PASS |
| A4 | Desktop | Whole row directly below pinned dates | Y 764.8 → 764.8. | PASS |
| A4 | Desktop | Whole row visually flush with bottom strip | Y 404.8 → 471.2. Repeated. | **FAIL** |
| A4 | Desktop | One screen pixel clearer of strip | Y 405.6 → 405.6. | PASS |
| A4 | Desktop | Partly hidden at top or foot | Y 1,136 → 1,120.8 and 78.4 → 151.2. Both cleared. | PASS |
| A4 | Phone | Whole row at both edges | Normal Y 294 → 294 and 243 → 243. Enlarged 881 → 881 and 24 → 24. Smallest 387 → 387 and 167 → 167. | PASS |
| A4 | Phone | Partly hidden at both edges | Cleared both edges at all three tested sizes. | PASS |
| A4 | Both | Half under slim Approvals bar | Desktop Y 971.2 → 998.4. Phone 378 → 411. Both cleared. | PASS |
| A4 | Desktop | Day window over changed cell | Y 1,134.4 → 1,195.2. Row cleared window. | PASS |
| A4 | Desktop | Day window over name, changed cell farther right | Y 1,134.4 → 1,134.4. Name remained hidden. | **FAIL** |
| A4 | Phone | Day panel open | Y 0 → 1,093. Row ended at 268.53, above panel starting at 285.17. | PASS |

The rapid runs included five-second observations after each final press. I saw no late correction of the wrong-month landings.

## 3. Several people or dates, and additional checks

| Step | Size | Press and expectation | What happened | Result |
|---|---|---|---|---|
| A5 | Both | One shared LL for three people, Undo / Redo | First named person and 8 July together. Desktop Y 996, phone 411. Inputs showed July. | PASS |
| A5 | Both | Place leave across three rows | First row and 8 July together. Desktop Y 974.4, phone 394. | PASS |
| A5 | Both | Approve two people across three days | First row and 8 July together. Desktop Y 975.2, phone 394. All six days restored. | PASS |
| A5 | Both | Undo / Redo April-only Thursday rule | War stayed late in 2026. Inputs stayed in December. Y 0 → 0. | **FAIL** |
| A5 | Both | Set Thursday nights from 17–31 December, return to April | Both presses left April visible. Y 0 → 0. | **FAIL** |
| A5 | Both | Change 11–13 March together | War landed on 11 March. Inputs showed March. | PASS |
| A6 | Desktop | Single September 2027 bid from each starting page | Correct September date and person. Y approximately 1,185. | PASS |
| A6 | Phone | Same | February on Undo, April on Redo. Y 563 and 564. | **FAIL** |
| A6 | Both | Single Required figure with Manning folded | Returned to 2026 in January instead of March. Y 0 → 0. | **FAIL** |
| A6 | Both | Repeat with Manning open | Both showed 11 March correctly. Y 0 → 0. | PASS |

I chose the additional checks to separate faults caused by rapid presses from faults caused by changing periods, and to distinguish an incorrect row search from an incorrect date landing.

## 4. Findings for reproduction

Start each reproduction with a fresh sign-in using `ad` / `a`.

### F1 — Wrong month for a bid in another period

**Phone. D670 and D672.**

1. Open Leave War and select JAN–DEC 27.
2. Select September. Find Widget in Personnel.
3. On 13 September, turn off Auto-approve and place LL.
4. Return to JAN–DEC 26 and select December.
5. Press Undo. Wait five seconds.
6. Return to JAN–DEC 26, select July and press Redo.

Undo brought forward 2027 and Widget’s row, but showed **15 February onwards**. Redo showed **17 April onwards**. The changed September day was absent on both occasions.

I reproduced this from the grid, Inputs and Edit Schedule. Desktop passed the corresponding checks.

**Suspected cause:** `Matrix.tsx`, `jumpTo`, the period-change effect resetting `colWin`, and the subsequent `pendingJumpRef` landing. The row arrives independently while the phone’s drawn month range changes.

[Original September bid](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/X/P/sept-placed.png>) · [Undo in February](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/X/P/sept-Us.png>) · [Redo in April](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/X/P/sept-Rs.png>)

### F2 — Folding Manning changes the month Undo reaches

**Both sizes. D670 and D672.**

1. Open March 2026 with Manning expanded.
2. Enter 12 for Required pilots on 11 March and finish entering it.
3. Fold Manning.
4. Select JAN–DEC 27.
5. Press Undo. Select JAN–DEC 27 again and press Redo.

Both presses returned to 2026, showing January. The March date stood at X 2,008 on desktop and X 1,187.2 on the phone, outside their respective screens.

I repeated the same sequence with Manning expanded. Both devices then reached March correctly.

**Suspected cause:** `Matrix.tsx`, `jumpTo` and the period-change and column-measurement effects. The different result with Manning expanded points to the grid’s layout during the period change.

[Desktop failure](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/N/D/realreq-Us.png>) · [Phone failure](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/N/P/realreq-Us.png>) · [Desktop control](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Full/D/realreq-Us.png>) · [Phone control](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Full/P/realreq-Us.png>)

### F3 — A visually flush desktop row jumps 66.4 pixels

**Desktop at 125%. D672.**

1. Select July 2026.
2. Place an LL bid for Outlaw on 8 July, with Auto-approve off.
3. Scroll until his row rests directly against the top of the bottom scroll strip.
4. Press Undo.

The row moved from Y 826.2–849 to 759.8–782.6. The page moved 66.4 pixels.

The browser measured the row’s bottom at **849.0000133514404** and the strip’s top at **849**. That difference is far smaller than a screen pixel. One physical pixel clearer, the row remained stationary.

I reproduced the jump with a bid placed through the actual controls as well as with prepared data.

**Suspected cause:** `cellring.ts`, `bringRowIntoView`, where the whole-row comparison uses the unrounded bottom coordinate.

[Before](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/T/D/realfoot-Ub.png>) · [After](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/T/D/realfoot-Us.png>) · [One pixel clearer](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/X/D/tight-cleans.png>)

### F4 — The desktop day window hides the changed person

**Desktop. D672 and the work order’s whole-row requirement.**

1. Place a bid for Wisp on 9 August 2026.
2. Show July with 9 August still visible towards the right.
3. Open the 9 July day window and drag it to the bottom left.
4. Scroll until Wisp’s name is behind the window.
5. Press Undo, then Redo.

Neither press moved the page. The changed day was visible at X 1,185, but the name remained underneath the window. The browser confirmed that a press where the name stood would reach the window.

With the window covering the changed cell itself, Undo correctly moved the row above it.

**Suspected cause:** `cellring.ts`, `bringRowIntoView`, which considers the window’s horizontal overlap with the changed day. It does not separately consider the person’s name.

[Name hidden before](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/E/D/left-Ub.png>) · [Name still hidden](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/E/D/left-Us.png>) · [Changed cell covered instead](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/E/D/cover-Us.png>)

### F5 — Turning the phone loses the landing

**Phone. D670 and the work order’s rotation check.**

1. Place a bid for Wisp on 8 July 2026.
2. Scroll away from his row and date.
3. Press Undo and immediately turn the phone sideways.
4. Turn it upright again.

The initial landing was correct. Sideways, his row stood at Y 966–984 on a screen only 402 pixels tall. Upright again, his row returned, but part of 8 July remained beneath the pinned names. It stayed there after five seconds.

**Suspected cause:** `Matrix.tsx`, the resize `remeasure` handling and the one-time `revealRow` call. The original landing appears to have finished before the new screen dimensions settled.

[Initial landing](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Q/P/rotate-Ui.png>) · [Sideways](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Q/P/rotate-sides.png>) · [Upright after five seconds](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/Q/P/rotate-Ul.png>)

### F6 — A weekday rule entirely outside the visible dates stays hidden

**Both sizes. D672. Already recorded as an outstanding gap.**

1. Open Settings → Calendar.
2. Set Thursdays to night flying from 17 December 2026 until 31 December 2026.
3. Save, close Calendar and select April.
4. Press Undo, then Redo.

The notes confirmed the Thursday change. Both presses left April on screen.

I also tested an April-only rule from December on the war and Inputs. Neither brought the affected dates forward.

**Suspected cause:** `undo-wire.ts`, `snapView` and `flyDateOf` on the war, and `landingOf` on Inputs. The war excludes weekday rules from its day request. Inputs checks the start month without checking the rule’s end.

[Desktop](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/V/D/early-Us.png>) · [Phone](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/V/P/early-Us.png>) · [Inputs](<C:/Users/User/AppData/Local/Temp/raptor376-astrawalk/G/P/wd-IUs.png>)

## 5. Limits of this walk

- **I viewed the pictures**, including immediate, settled and five-second captures. I inspected the deciding failures individually or alongside their comparison pictures.
- The phone was Chromium touch emulation. Physical iPhone Safari remains unverified.
- The smallest attainable grid zoom was **0.427**. The app limited the pinch there. I reached 1.4 at the other end.
- Rename offers one box. Open for bidding counts its dates as one control. I could not create two independent changed boxes in either.
- Picking an ordinary leave code commits it immediately. A below-zero LL awaiting confirmation and typed remarks closed quietly. I cannot establish that the unconfirmed code counts as a second changed box.
- Enlarging around the centre of the screen moved the changed row out of sight. Enlarging around the changed row retained it. I have left the first result UNSURE because the gesture itself deliberately changes the view.
- Required and holiday changes can bring their date forward while their own rows remain above the screen. This matches the existing outstanding question about changes without a named person.
- During rapid sequences I captured each press immediately and the final screen after settling and after five seconds. Waiting a second between every press would have defeated the rapid sequence.

All scripts, measurements and pictures are retained under `C:\Users\User\AppData\Local\Temp\raptor376-astrawalk\`.

**Time taken:** approximately 24 minutes.  
**Rulings:** None.  
**Status:** Walk complete. Findings await the host’s reproduction. This is not independent approval of my earlier build.