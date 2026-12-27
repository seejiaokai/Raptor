<!-- The narrow rule, seat 2, a fresh Opus (high), 24 Dec 26, word for word. -->

I am Claude Opus 5.6 (claude-opus-5-6), thinking level high. Copy: D:/raptor-work/573/read-seat2, commit 11bf4f1373. The brief's first heading is "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the narrow "words added" rule"; its last is "Your copy". I opened nothing withheld.

**The parts**
- F1: done. 2, 3 and 4, both ways.
- F2: done for typed wordings, **not done as the In-time box saves a three-figure callsign** (finding 1).
- F3: done. 100 lines given a word and one typed again at another time is 101, in 2 to 11 ms.
- F4: done for a plain exchange. **Not done once words change too** (1), or with a lone H or L after the callsign (3).
- F5: done. It agreed with `unitsOf` on every random traffic list compared (up to 4 lines against 5).
- F6: done, except that no box-saved line with words changed is tested, which hides finding 1. The four test files pass: 17, 11, 524 and 2.

**Findings, worst first. All run, both ways.**

**1. One crew's in-time "becomes" another's, one too few, in the wording the app always saves.**
- Callsigns VIPER 101 and VIPER 102, in-times:
  - Day 1: `06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS`, `07:00H: … VIPER 01:02 …`
  - Day 2: `06:10H: … VIPER 01:02 … + KIT`, `07:10H: … VIPER 01:01 … + KIT`
- **Given:** 2, no new order: "VIPER 01:01 06:00 became VIPER 01:02 06:10 + KIT" and the reverse.
- **Asked:** 3. Each VIPER is its own line, plus the new order. VL and RU give 3 on the same edits.
- With times exactly exchanged, a word on each and a third line standing, it is again 2 where 3 is asked.
- When one VIPER line is dragged and reworded, the number is right (2), but it says removed and added, with no order.
- **Cause:** `callsigns()` in `units.ts` knows the saved form, so the words are right. `formationsNamed` asks `parseReportingLines` with the typed callsign only, so no saved line names a formation and the formation test never runs.
- Limit 7 lists this as "counted differently" and outside this build. It costs more than that: it breaks F2, and it can be mended here without touching the reader.
- **Fix, in `formationsNamed`:** hand the reader each row twice, once with `cs: intimeFold(cs)`, and map the saved name back to the typed one. In 13,392 random three-edit days, 64 came nearer a person's count and 3 further. The 3 came from the harness's bias, not read one by one.
- **Would it be typed?** Yes, wherever callsigns have three figures. Both the box and "+ In-time" save this form. It needs words and places to change together.
- Not new: the numbers were already so. This build claims to settle them.
- Certain of the fault; fairly sure of the fix.

**2. The first open reading in D4530's row is not "2 either way" once several lines are given words.** Its cost has not been told to him.
- Traffic:
  - Day 1: `TANKER TEXACO 0900`, `HELO 500 FT 0900H`, `1 X G550 / D15HOH / FL240 / 1300H - 1715H`
  - Day 2: the same three, each with ` / TBC`, then `TANKER TEXACO 0900` again
- **Given:** 5: HELO and G550 removed, all three TBC lines added.
- **Asked:** 4: three lines given words, one added. His own words cover it: "Words added to several lines at once are covered too".
- It grows: four lines give 7 (asked 5), 30 lines give 56 (asked 31), and 100 give 196 (asked 101).
- It hangs on which line is typed again: the last of the four gives 4, the first gives 7.
- In-times: VL, RU, VL, RU all given `+ KIT` and the first typed again gives 7, where 5 is asked.
- **Cause:** `wordsAdded` in `listmatch.ts` gives up at `most[0][0] !== shared`, so one exact copy puts the whole list out of the narrow rule.
- **Fix:** give back the best way with its exact count. Take it where the longer day's lines less that count is **fewer** than the tests, or the new order, would say. A tie stays as now, so the row's two-line reading is untouched.
- I ran it: 5 became 4, 7 became 5, and both in-time and traffic cases came right. On 26,926 random days no count moved further from a person's.
- It changes a reading, so put it to him with the real cost.
- **Would it be typed?** Uncommon: a remark on every line, plus an identical second line. Not new; the old code gave the same numbers.
- Certain.

**3. A callsign followed by a lone H or L is still read as a time.** Small.
- `VIPER 101 H/O 0900`, `VIPER 102 H/O 1000` → `VIPER 102 H/O 0900`, `VIPER 101 H/O 1000`.
- **Given:** 2, "VIPER 101 became VIPER 102". **Asked:** 3, as VL and RU give. The same happens with `L SEAT`.
- **Cause:** in `lineWords` (`reporting.ts`) the clock found is `101 H`, which reaches past the callsign, so `inside(named, at, end)` fails.
- **Fix:** `inside(named, at, end - suf.length)`. I ran it: 3.
- **Would it be typed?** Rarely.

**Costs seen, not findings**
- Two edits on two lines can cost one: `HELO 500 FT 1110H, 1 X VIPER 1 0600H` → `1 X VIPER 1 0810H, 1 X VIPER 1 0600H PAX 4` says 3, a person 2; the wide rule said 2. This is limit 2's class at its smallest.
- `VL … RM 210` typed on, with a VL look-alike below, says 3 with a new order, a person 2. The room number is taken for 02:10 (limits 4 and 6 meeting). A height typed on is right (2).
- Aircraft types with a dash are read as times: `C-130` is 01:30, `KC-135` is 01:35. That is limit 6, on more usual lines than `SQ 321`. Swapping KC-135 with C-130, or C-130 with C-17, is still right (3), since the letters differ. I did not run KC-130 against KC-135 exchanged; the reading suggests 2.
- An unfolded line beside a folded one no longer shares its words (`VIPER 101` against `VIPER 01:01`). In the app only seed or old data holds unfolded in-times (D56).

**Checked and sound**
- **The narrow rule itself.** Where it holds, every line of the shorter day stands in order, so no new order can be said and its number is the least possible. I found no list it takes wrongly.
- **Edits.** About 200,000 different random days, with one to three edits: retime, reword, drag, delete, type, copy, type again, exchange times. A further set added overtyping, a second time and a changed word.
  - Forwards and backwards always agreed on number and order.
  - The lines named always rebuilt one day from the other.
  - Without overtyping, no one- or two-edit day came out further from a person's count than before this change.
- **Which line became which.** It was right wherever the number was, on the days I read by hand: two copies with one reworded, blank lines filled, H or a colon typed on, FL240 typed on, a bare 0600 made VL 0600.
- **Whole lines** (item, boxes, jump, keys), read for these: waves changing places with one exchanging times (4), two waves edited at once (4), a formation's row deleted and typed again (5), a rename with a drag (3). Jumps and keys led to the right wave and list.
- **Readings.** 62 lines as typed, bare and as the box saves them.
- **Throwing.** 60,000 odd pairs of days: missing or non-text lists, lines and callsigns, regular-expression signs in callsigns, missing or doubled ids. None threw.
- **Speed.** The slowest shape was 40 callsigns on 40 lines, 62 ms (10 before), from the callsign search. At 100 lines, 25 ms at most.
- The patch does not touch the functions and files the brief protects.

**Tidiness, changed lines only**
- `lineWords`: the callsign search is three loops on one long line; a small named helper would read better.
- `grown(few)` in `sameLines` swaps its indices twice and is hard to follow.
- `units-wordings.test.ts` has no "as the box saves it" wording. Adding it would have shown finding 1.

I changed no existing file. My throwaway files are now in `D:/raptor-work/573/read-seat2/scratch-seat2/src`; none are left in `src/engine`.
