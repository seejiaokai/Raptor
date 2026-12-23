# Blind read A of the in-time reader (HEAD fa88dfb5e9)

## Verdict on the design: WRONG
**What is right, and should stay**
- One function in one place is the right shape. Every caller I found goes through it: crew rest, the header and bands, OIL, the sort, the notes, the bold, "+ In-time", the box and the fold. I found no second reader.
- On 67,339 random lines I found no failure of any of these:
  - the fold never moved a time, and folding twice changed nothing;
  - the cut gave the same in-times as the uncut row;
  - a re-visit never cut a line again;
  - the bold always matched the clock;
  - no word was lost.

**What is wrong**
- The rule inside picks a winner from whatever case matches, and never asks whether it has explained the rest of the line. When a line falls between two cases it is misread with no note, and the next line will do it again.
- I generated lines from 17 ordinary ways of writing an in-time, with common extras, joins and tails, where the right answer is known:

| | lines | right | noted | silent, earlier than typed | silent, later than typed |
|---|---|---|---|---|---|
| one formation | 544 | 543 | 0 | 0 | 1 |
| two formations | 3,264 | 2,118 | 16 | 902 | 228 |

- The old code got none of the 3,264 fully right, but it always erred early (RU at VL's time). The 228 later ones are **new**, and they are the unsafe direction: they hide short crew rest.

**How I would shape it: account for every time.** Keep the one door, the cut, the join and the fold, and add three things.
1. **A leftover time is told.** A readable time that ends up as neither an in-time nor a brief's, step's or take-off's gets a note. I tried this on a scratch copy: the 1,130 silent misreads of two formations fell to 40, all from the bad cut in finding 1.
2. **BRIEF, STEP and T/O silently take only a time against them** (marks, AT, IS, TIME, and words like MASS or MET). A time taken across other words, or from a line that also holds REPORT, SHOW, IN or ROOM, is told. I did not measure this part.
3. **Fix the cut in finding 1.**

What it costs:
- It is a small code change, but a new kind of note. It needs the owner's word and a drawing, because it touches D4457 and D4458 ("no note") and lines he accepted as silent.
- It adds noise. Of 386 lines in my lists that were read right, 34 more would get a note, such as `VL IN TIME 0900 (WAS 0800)`, `VL IN TIME 0900 FOR SIM 1000` and `VL IN TIME 0900 WALK 1155`.
- Part 1 alone caught 64 of the 195 silent misreads in my own, harsher lists. Most of the rest are findings 3 and 4 or lines already accepted.

## Findings, most serious first
Take-offs are VL 12:40 and RU 13:40 unless stated. "-" means no in-time. Where none is read, the app uses 3 hours before take-off. Lines are in `raptor-port/src/engine/reporting.ts`.

**1. HIGH, new. The cut gives VL RU's time and rewrites the row.**
- Typed: `IN TIME 0900 VL, IN TIME 1000 RU`.
- Gives VL 10:00, RU 10:00, no note. Saved as `IN TIME 09:00` and `VL, IN TIME 10:00 RU`. The old code had both at 09:00.
- Same result:
  - with `/`, `.`, a space, brackets, or `WAVE 1` in front;
  - `IN TIME 0900 FOR VL, IN TIME 1000 FOR RU`;
  - `IN TIME 1000 VL, IN TIME 0900 RU` (both 09:00).
- `IN TIME 0900 VL, IN TIME TBC RU` puts both at 09:00 and wrongly gives VL a note too.
- Required (D4444): VL 09:00, RU 10:00.
- Cause: line 355. `saysNext(g0)` takes the next formation's IN TIME as VL's own, before asking whether the row writes its times first (`leads`).
- Test: that line gives 540 and 600, and is stored as two lines, each with its own formation.

**2. HIGH, new. A brief's or step's time becomes both formations' in-time.**
- Typed: `VL REPORT 0900 BRIEF 1020 RU REPORT 1000 BRIEF 1120`.
- Gives both 10:20, no note. The old code had both at 09:00.
- Same with SHOW, CREW, WX, TO REPORT AT or IN BY, and with `.` or `/` between. With `STEP 1155` added, both are 11:55 (only the out-of-order warning shows). `REPORT 0900 BRIEF 1020 VL BRIEF 1040` gives VL 10:20.
- A comma between the two halves reads right.
- Related: `IN TIME 0900 VL 1020 BRIEF, 1130: MASS BRIEF` and `IN TIME 0900H VL 1020H BRIEF 1155H STEP` give VL 10:20, RU 09:00.
- Required (D4458): BRIEF takes the time after it, so 09:00 and 10:00.
- Cause: line 256, `flip`. 10:20 counts as "beside" RU, so BRIEF is given the 09:00 before it and 10:20 is left over.
- Test: no reading of that line is ever 10:20; it gives 540 and 600.

**3. HIGH. "1020H: MASS BRIEF" followed by any other time puts the whole wave in at 10:20.**
- Typed: `1020H MASS BRIEF. ALL IN BY 0900H`. Gives both 10:20, no note.
- Same for:
  - `1020H: MASS BRIEF (ALL IN BY 0900)`, `… - ALL IN BY 0900`, `… / 0900H SHOW`;
  - `… UNTIL 1100H`, `… (WAS 1000)`, `… 1155H WALK`, `… 1500H: DEBRIEF`;
  - `1020 BRIEF 1155 STEP 1220 TAXI 1240 T/O`.
- With a comma: `1020H: MASS BRIEF, WAS 1000` gives 10:00.
- New and odd: `1240H T/O, 1400H LAND` gives 14:00 the day before, with the 8-hour note.
- Required (D4458, whose own example is `1020H: MASS BRIEF`): 10:20 is nobody's. The 09:00 counts where one is typed.
- The old code also gave 10:20, but this is the very thing the ruling forbids.
- Cause: line 251. In a line without IN TIME, BRIEF takes any later time however far off. Only a comma or semicolon parts it, not a full stop, dash, slash or bracket.
- Test: `1020H: MASS BRIEF (WAS 1000)` gives nobody an in-time; `1020H MASS BRIEF. ALL IN BY 0900H` gives 540 for both.

**4. HIGH, mostly new. A real in-time is dropped with no note because the line also holds BRIEF, STEP or T/O.** Three groups, all giving nobody an in-time:
- **The word is a place or a task.** All read 09:00 before this change:
  - `ALL IN 0900H AT BRIEFING ROOM`, `VL REPORT 0900H AT BRIEFING ROOM 2`, `REPORT TO BRIEFING ROOM AT 0900H`;
  - `0900 SHOW, SETUP MASS BRIEF`, `0900 VL TO SET UP MASS BRIEF`, `REPORT 0900. NO BRIEF.`;
  - `VL REPORT 0900, BRIEF TBC`, `VL IN 0900 DUE LATE T/O`, `IN/BRIEF/STEP 0900/1020/1155`.
- **The brief comes first:** `MASS BRIEF 1020H, REPORT 0900H`; `BRIEF 1020, ALL IN BY 0900`; `VL T/O 1240 REPORT 0900, RU T/O 1340 REPORT 1000`. The old code took the brief's or take-off's time.
- **Not the same as what he accepted.** He was told `0900H: WX/NOTAMS + MASS BRIEF`. These lines say REPORT, SHOW or IN.
- Required (D1995, D4458): these are not lines "only about" a brief, so the time counts, or at least a note shows.
- Consequence: with an in-time of 07:00, VL's crew rest is measured to 09:40.
- Cause: lines 251 to 270 take the time across any words. Then line 310 marks the line `event` whenever it has such a word and no IN TIME, and line 536 silences the note.
- Test: `VL REPORT 0900H AT BRIEFING ROOM 2` gives VL 540 or a note, never neither.

**5. MEDIUM. A row that says IN TIME for each formation is not cut.** RU is silently at VL's 09:00:
- `0900H: IN TIME FOR VL. 1000H: IN TIME FOR RU` (a comma works, a full stop does not);
- `IN TIME FOR VL: 0900, IN TIME FOR RU: 1000`, and with AT or IS.
- Required: D4444's reading, "a row that says IN TIME for each is cut". The old code read these the same.
- Cause: line 362, `both` looks for IN TIME only after the second name. `clear` (line 343) does not allow the word FOR.
- Test: each gives 540 and 600.

**6. MEDIUM. Two formations with their own times, joined by small everyday words, are not cut.** RU is silently at 09:00:
- `VL TO REPORT AT 0900, RU TO REPORT AT 1000`; `VL IN BY 0900, RU IN BY 1000`; `VL IN TIME NLT 0900, RU NLT 1000`; `VL IN TIME BY 0900, RU BY 1000`;
- `VL REPORTING TIME 0900, RU REPORTING TIME 1000`; `VL REPORT AT 0900. RU AT 1000.`; `VL CREW IN AT 0900, RU CREW IN AT 1000`;
- `IN TIME 0900 FOR VL AND 1000 FOR RU`; `IN TIME 0900 FOR VL, RU 0930`; `VL IN TIME 0900 & 1000 RU`; `VL IN TIME 0900 (WX/NOTAMS) RU 1000`.
- The first four families were wrong in every generated two-formation line, so this is not rare.
- Cause: line 340 (`via`) allows exactly one shared word; the word lists `OWN` and `TO_NAME` do the rest.
- Adding words to those lists is the patching to avoid. The leftover-time note catches all of them.

**7. MEDIUM, new. With the words last, the later of two times counts.**
- `VL 0900-0930 IN TIME` gives 09:30; `VL IN TIME 0900-0930` and `0900-0930 VL IN TIME` give 09:00.
- `VL/RU 0900/1000 IN TIME` gives **both 10:00**. He was told only the other order, where both are 09:00.
- `VL 0900 (WAS 0800) IN TIME` gives 08:00. `VL 0900 / BRIEF 1020 IN TIME` gives 10:20.
- D4445 read literally allows "beside IN TIME", but one stretch of time should not mean two things.
- Cause: the "before it" step in `readPiece` takes the last time before IN TIME without treating a range or a pair as one.
- Test: the three spellings of 0900-0930 all give 540.

**8. LOW, for the owner to know. As before this change, and close to what he accepted.**
- `ALL IN TIME 0900 EXCEPT RU 1000` and `… LESS RU` put **RU** at 09:00 and VL at nothing: the opposite of what is typed. He was told only `IN TIME 0900 RU BRING NVG`.
- `VL IN TIME 0900, OTHERS 1000` leaves RU with no in-time and no note.
- `VL1/2 IN TIME 0900` or `VL1 & 2 …` (formations VL1 and VL2) puts only VL1 in, no note.
- `VL IN TIME 0900` over `MEET AT OPS 0915` puts RU in at 09:15.

## The other points of the brief
- **Missing readers (1):** none found. A stored row read as two is handled in the sort (its earliest piece), its ✕, the bold, the notes and the header.
- **Visits, folds, versions (3):** nothing found. The published-day visit test covers a stored two-formation row, by reading; I did not run it.
- **Notes (4):** right across midnight on my lines (23:30 and 00:30; 00:30 and 01:30). None said twice, none blocks publishing. The faults are wrong formation (finding 1) and missing (findings 2 to 7).
- **Weakened tests (5):** none unjustified. I matched each changed expectation to D4444, D4445, D4457, D4458, D4462, D4463 or D4353 as narrowed. Two things to know:
  - The old-against-new comparison in `intimes.test.ts` now skips every line with IN TIME. That is fair under D4445, but only the hand-written list now guards those lines.
  - `intimerule.test.ts` has no line of finding 1's shape. It holds `IN TIME 0900 VL, 1000 RU` but not the one with IN TIME repeated.

## My honest lines
I ran 624: 396 gave what I wanted and 228 did not. The 228 include lines he already accepted, and some where my wish goes beyond a ruling. Every line with its result, old reading and note is in `D:/raptor-work/560/read-a/all.txt`.

**Read right (09:00 / 10:00, or as typed), a sample:**
- *Two formations:* `VL IN TIME 0900, RU IN TIME 1000`; `VL IN TIME 0900 // RU IN TIME 1000`; `VL IN TIME 0900; RU 1000`; `VL - 0900 / RU - 1000`; `VL:0900 RU:1000`; `VL@0900 RU@1000`; `IN TIME: VL 0900, RU 1000`; `IN TIME 0900 (VL), 1000 (RU)`; `VL (0900) RU (1000)`; `IN TIME 0900, RU 1000`; `ALL IN TIME 0900 RU 1000`; `0900H: VL IN TIME, 1000H: RU IN TIME`; `0900H - VL, 1000H - RU`; `0900: VL 1000: RU`; `VL 0900 & RU 1000 IN TIME`; `VL REPORT 0900 RU REPORT 1000`; `VL IN 0900 RU IN 1000`; `VL 2 SHIP IN TIME 0900 RU 4 SHIP IN TIME 1000`.
- *With a brief:* `VL IN TIME 0900 BRIEF 1020 RU IN TIME 1000 BRIEF 1120`; `VL 0900 (BRIEF 1020) RU 1000 (BRIEF 1120)`; `0900 VL BRIEF 1020, 1000 RU BRIEF 1120`; `MASS BRIEF 1120H. VL 0900H. RU 1000H.`; `ALL BRIEF 1020, VL IN 0900, RU IN 0930`; `T/O 1240 BRIEF 1020 IN TIME 0900`; `IN 0900 / BRIEF 1020 / STEP 1155 / T/O 1240`; `VL IN 0900 FOR 1020 BRIEF`; `VL T/O 1240 IN TIME 0900, RU T/O 1340 IN TIME 1000`.
- *One formation or the wave:* `VL IN TIME NLT 0900`; `VL IN TIME BETWEEN 0900 AND 0930`; `VL IN TIME 0900 (WAS 0800)`; `VL SIM 0800 IN TIME 1000` (10:00); `VL CREW REST TILL 0900, IN TIME 0930` (09:30); `IN TIME 24/12 0900`; `VL IN TIME 0900 24/12`.
- *Nobody in, no note, rightly:* `MASS BRIEF 1020H BOTH FMNS`; `WX BRIEF 0930`; `TAKE OFF AT 1240`; `VL BRIEF TIME 1020 STEP TIME 1155`; `STEP 1155 TAXI 1220 T/O 1240`.
- *Noted, rightly:* `VL IN TIME 9AM`; `VL IN TIME 0100Z`; `VL IN TIME 1 HR BEFORE BRIEF 1020`; `VL IN TIME 2H BEFORE T/O 1240`; `VL IN TIME 0900 RU TBC` (RU); `VL IN TIME 0900 RU +30` (RU).
- *Several rows in one box, three formations, callsigns with figures, take-offs after midnight:* 70 of 87 as wanted. The misses are finding 8, `0900/1000` pairs, and odd row orders such as `VL IN TIME`, `RU IN TIME`, `0900`, `1000` on four rows (VL 10:00, RU 09:00, with a note for VL).

**Read wrong:** listed in the findings. Other misses, not raised as findings:
- `BRF 1020` (told to him), `ETD 1240`, `TO 1240` and `WALK 1155` count as in-times under D1995.
- `VL IN TIME 0900 RU TO JOIN AT 1000` has RU at 09:00.

## Not checked
- **No test file was run.** The PC guard refused my three tries because chat 541 held it. My results come from the bundled reader alone.
- The boxes, bold, ✕, Undo and publishing were read in the code, never seen in the running app.
- Crew rest, OIL, the long day and the bands were followed to the shared reader, not run end to end.
- Published days, parked plans and older versions were read in the code only.
- The leftover-time check was tried on a scratch copy only. Its false notes were counted on my lists, not on the generated lines.

Nothing in the project was changed. Scratch files are in `D:/raptor-work/560/read-a/` (`run.ts`, `gen.ts`, `soup.ts`, `l1.txt` to `l6.txt`, `guard.mjs`).
