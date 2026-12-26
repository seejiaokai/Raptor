<!-- The last fix, blind reader 2 (Opus 5.6, high), 24 Dec 26, word for word. -->

Model: Claude Opus 5.6 (claude-opus-5-6), thinking high.
Copy: D:/raptor-work/573/last-seat2, export of c145b53ce8.
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the last small fix", last heading "Your copy".
Withheld material: none opened. My session's start-up context did show recent commit titles naming this step, with no findings in them.

**Verdict: nothing SERIOUS. One RARE find.**

**F1 to F4**
- **F1 done.** Your example gives 2 (3 before).
  - I put about 28 loads after `1 X C130 0900H - 1000H`: PAX, ships, fuel, heights, frequencies, `/20 PAX`, `2 TO 4 PAX`.
  - I put loads between and before the times too, and tried 14 ways of typing the window (H, L, HRS, Z, colon, slash, TO, long dash).
  - Each load that is a plain number gives 2 and names the right lines. Loads the app reads as a clock time, and an added end time, stay at 3 as before.
  - FL240 made `FL240/260` still reads as one changed word.
- **F2 done.** HELO became BUS, a TANKER added, both ways round. It moves no number and no order: 60,000 different days compared with a copy that has F2 switched off, 0 numbers or orders differ, 272 namings differ.
- **F3 done.** `count.ts` takes the stretches from how each line was made, and F2 from the ruling's words by trying every way. It shares no code with the matcher.
- **F4 done.** No expected value, floor or tally changed. Two test names lost a doubled "D4531".

**Findings**
1. **RARE (wrong line named, number right).** A line typed over can still be sent past the line in its place. It no longer goes to the copy, but to another new line typed above that copy.
   - `HELO 500 FT 0900H`, `TANKER 1000H` to `BUS 0930H`, `TANKER 1000H`, `CHINOOK 500 FT 0900H`, `TANKER 1000H`.
   - Given: 3, "HELO became CHINOOK, BUS added, TANKER added". A person would say HELO became BUS, with CHINOOK and a TANKER added.
   - **Before the patch:** this example read the same. With a number typed after another line's times, the patch turns a right naming wrong:
     - `VIPER 1 0900H-1000H`, `GND CREW 0530H`, `0500H: IN TIME + WX/NOTAMS`
     - to `VIPER 1 0900H-1000H 10K FUEL`, `CHINOOK 200 FT 1000H`, `0500H: IN TIME + WX/NOTAMS`, `UAV BLOCK A150 1500H`, `0500H: IN TIME + WX/NOTAMS`.
     - It says GND CREW became UAV; before the patch it said CHINOOK. The number is right in both.
   - **Cause:** `wordsAdded` in `listmatch.ts` penalises only landing on a copy (`past`), and likeness settles the rest. F1 now lets Q1 decide such lists. D4531's reading, as worded, allows this.
   - **Would a scheduler type it?** Seldom. It needs a line typed over, a more alike new line at the foot, and then an exact copy of a standing line below that. It turned a right naming wrong in 2 of about 63,000 days built around typed-over lines and copies.
   - Sure; run by script, not written as a vitest test.

**There before the patch, not worsened**
- Fuel with a comma and no FT (`15,000 LBS`, `1,500 LBS`) after the times: its last three figures are read as a clock time, so with another C130 typed below it is still 3 with a new order. `1,500 FT` and `5.5 KLBS` are right.

**Checked and found sound**
- **Random edits against the old code:** about 187,000 different days of real-looking traffic and in-times, with words, loads, lines typed over, copies, new lines and in-times dragged.
  - The number was never higher than before the patch. It was lower in 222 days, and none fell below the edits made.
  - Names came right in about 1,100 days. They went from matching the edit to not matching in 4; I read those 4 and each fits the two days equally well or better.
- **Nothing hidden:** on the 60,000 days above, applying the lines said to the earlier day always gave the later day's lines, and the number was the same both ways round.
- **By hand, all as a person would say:** two lines typed over beside copies; twins already there; a copy typed before or after a new line; a line typed over by a copy; 2A with loads; passengers moved across the times; an in-time given words and dragged.
- **Throwing:** null, 0, an object, empty, blank and symbol-only lines, in-times and traffic, both ways: no throw, no zero.
- **Speed:** 40 lines against 80 all typed over, 15 ms; 80 against 160, 45 ms. No slower than the old code.
- **Test files:** `units-match` 587, `units-count` 13, `units` 120 and `listmatch` 18 all pass. `units` first had one timeout (20 s limit, "D4309 both wave lists…") while another chat's check had the PC. It passed on the rerun, and old and new code take the same time on such lists.
- **Do the tests hold it?** I broke copies four ways, and each was caught:
  - F2 off: 5 rows and 3 random sets fail.
  - F1 off: 9 rows and 1 random set fail.
  - Penalty without a new line above: 1 row and 2 random sets fail.
  - Penalty on any line, not only one typed over: 1 row fails, no random set. That row is the only guard, so keep it.

**Tidiness (changed lines only)**
- The F2 reason is told three times in `listmatch.ts` (head of `wordsAdded`, the block above `worth`, the head's order of ways); once would do.
- `gain` is one long line doing three things, hard to follow.
- `key`'s default `past = 0` is never used.

My throwaway `zz-` files are removed; my scripts are in `scratch-seat2`. No existing file was changed.
