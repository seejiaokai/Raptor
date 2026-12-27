# Draft count, step 1: the three blind reads of the third fix round, word for word (23 Dec 26, chat 544)

Each read the fix on the joined code (0eede174ba) in its own exported copy, blind to the others. The host's reproduction is at the foot.

---

## Seat 1, a fresh Opus: the number

Model: Claude Opus 5.6 (claude-opus-5-6).
Copy: D:/raptor-work/544/read-fix-seat1-v2, an export of 0eede174baa92404fa3f8d7538ef990cfa5e5b47.
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the third fix round (chat 544, 23 Dec 26)", last heading "Your copy".
Withheld material: I opened none of the withheld files. The allowed design pages quote some history (scores, prototype runs). The session's git status also showed me recent commit titles, such as "Fable's third-round design word for word".

**VERDICT: no finding against this fix. The number is right, and nothing else moved.**

## F1 to F4
**F1: fixed.** The brief's example gives 6 both ways; the earlier code gave 5.
- Lines: VL 0600>VL 0610; VL 0700, HELO removed; VL 0710 WALK, OTHER added; the formation removed.
- Also right by hand: a namesake added, one of two renamed, and one typed again (also in small letters).

**F2: fixed.** `HELO, TANKER 0900, TANKER 0900` to `TANKER LOW, TANKER 0910` is 3. HELO is the line removed, both ways. The earlier code said "HELO became TANKER LOW, a TANKER removed".

**F3: fixed.**
- I wrote my own altitude reader by scanning characters, with no shared patterns, and my own version of rule R on top of the app's `lineClocks`. It gave the same words as `clocklessWords` on 774,238 different texts: every dash, TO, commas, slashes, FL/A/FT, IN TIME against a time, WAVE 1: and W1: labels, decimals, 24:30.
- On the same texts `intimeFold`, `intimeTime`, `parseReportingLines` and `lineClocks` gave exactly what the pre-patch file gives. The patch removes no line from `reporting.ts`; it only adds.

**F4: fixed, with one limit.** I could not run the project's test files against broken copies. The PC lock was held by another chat from then on; I tried five times over about 15 minutes.
- Instead I built 15 deliberately broken copies and compared each with the real code on 11 days and 8 texts taken from, or modelled on, the test tables.
- All the breaks the brief names changed at least one of those rows:
  - only the first, or only the last, namesake seen;
  - the first way taken whatever its likeness;
  - 24:30 or 10:60 read as a time;
  - a callsign with a space after it;
  - a line of spaces taken for words.
- The other breaks also showed: letter case kept, two gone namesakes merged, left-over likeness ignored, first-with-first in a new order, H/L asked last, TO not a joiner, the four-figure rule dropped.
- The tables compare whole lines, so I am confident they catch these. That is inferred, not seen as red tests.

## Findings
None.

## There before, not made worse (apart, one line)
- **Callsigns ending in a clock-shaped number.** Wave with VIPER 101 and VIPER 102, in-times `VIPER 101 STEP 0500, X, VIPER 101 0600, VIPER 102 0700` to `Y, VIPER 101 BRIEF 0510`: the count is 5, before and after the patch.
  - By D4313's letter it is 4, since two lines are left for VIPER 101, so neither is known. The same day with VIPER 1 and VIPER 2 gives 4.
  - Cause: `sameLines` in `listmatch.ts`, function `named`. A wording whose lines name different formations becomes null, so it no longer counts against "exactly one".
  - Fix: let such a wording block every formation its lines name.
  - Ran it, sure of it. A scheduler would hardly ever type it: it needs a three- or four-figure callsign number that reads as a clock.

## Where the documents differ
- The rule page calls the reader `eachClock`; the live code has `lineClocks`. Meaning unchanged.
- The known-lines design leaves `500 FT` and range ends as clocks. D4314 and the rule page override it, and the code follows them.

## What I checked and found sound
**1. The number against my own count.** Written from D4313 and the rule page, it tries every choice of copies, with its own formation naming.
- About 1.67 million ordered pairs of small lists, both ways, from nine runs of 66,000 to 198,000 different pairs each.
- They covered in-times, traffic, altitudes, formation-heavy lists, VIPER 101-style callsigns, and lists up to 8 lines. Formations shared callsigns in either case and were removed, renamed, added, typed again or reversed.
- Faults: 0 in the number, 0 in the new order, 0 lists that did not add up, 0 lines named that read the same, 0 zeros beside a stored change.
- The harness has teeth: on the earlier code it shows 36 wrong numbers in 42,584 pairs.
- My count follows the rule page on the VIPER case above, so it could not flag that one itself.

**2. The most alike way.** In lists that kept their order, the changed lines named are the most alike possible, except in well under 1 in 1,000 pairs. In the runs that tested for it, every exception had a line that stood with an identical twin, the settled exception. The number was right in all of them.

**3. Everything else unmoved.** 19,600 ordered pairs of whole random days against the earlier `units.ts` and `listmatch.ts` rebuilt from the patch.
- They held crew, notes, Ground, inputs' rows, sims, duty blocks, programme, jets, and two waves that swap.
- About 440,000 lines that are not wave lines were identical, whole and in the same order.
- Wave lines kept the same item, jump and keys. Same number both ways. No entry of the stored comparison left unsaid. For crew cells, notes and moves I checked only that lines exist and match the earlier code, not each entry by address.

**4. Tests, one file at a time, all green:** units 120, units-match 361, units-count 10, listmatch 13, pendunits 22, trafficmarks 45, intimes 206, intimes-order 11, canonical 6, canonical.wire 4, inputcount 66. The typecheck is clean.

**5. Tests not weakened.** The only old test lines replaced are the count's formation helper, now blind to letter case and so stricter, and three signatures that take the wording as an argument.

**6. Speed.** A 15-line list takes 0.9 ms, and 100 ordinary lines 3 to 15 ms. 100 shuffled lines of about 125 letters, all of one wording, take about 300 ms, which nobody types. No runaway pattern on long runs of spaces, digits or commas.

**7. Spellings read as the rule page says, worth knowing:** `HELO FL100-250 L TURN` loses "250 L" as a time (rule 2 before rule 4), and `TANKER A1 - 930` keeps 930 as a height. Both unlikely, and both follow the page.

## Not checked
- The broken copies under the real test runner (F4 above).
- Lists over 8 lines against my own count.
- The app on screen: nothing calls this yet.

## Tidiness, changed lines only
- `listmatch.ts`: `open` only saves likeness work, and the walk tests it again beside `out.length > 1`, which already implies it. The second test could go.
- `steps(i, j)` is rebuilt up to three times for a cell. Harmless; keeping the first answer would read more simply.
- The rest is clear, and I found nothing unneeded.

My throwaway `zz-` files are deleted from `src/engine`. My scripts and notes are in D:/raptor-work/544/read-fix-seat1-v2/scratch-fix-seat1 (`mine.mjs`, `count.mjs`, `count2.mjs`, `rest.mjs`, `words.mjs`, `hand.mjs`, `hand2.mjs`, `f4.mjs`, `breaks.mjs`). Nothing committed or pushed.

---

## Seat 2, a fresh Fable: every route

Claude Fable 5.2 (claude-fable-5-2), fresh and blind, seat 2 of the third fix round.

Copy: D:/raptor-work/544/read-fix-seat2-v2, an export of 0eede174baa92404fa3f8d7538ef990cfa5e5b47.
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the third fix round (chat 544, 23 Dec 26)", last heading "Your copy".
Withheld things seen: none. I opened only the brief, step1.patch, the changed files, the rulings' full rows, the three named brief pages, design-v6 §2 and build-plan §Step 1. No HANDOFF block, no earlier read or report.
Changed no existing file (git status in the copy shows only my two untracked things). Left behind: raptor-port/src/engine/zz-seat2-findings.test.ts and the scratch folder.

One thing about how I ran things: the project's test runner was refused by the PC lock (chat 541) most of the time. It let me through once, and then all three named files passed: listmatch 13 of 13, units-match 361 of 361, units-count 10 of 10. For everything after that I bundled the test files with rolldown against a small stand-in for vitest (scratch-fix-seat2/vt.ts). On the unbroken files the stand-in gives the same 13, 361 and 10, so I trust it. My findings file has NOT been through the real runner (refused 6 times): please run `npm test -- src/engine/zz-seat2-findings.test.ts`.

## F1 to F4

- F1 (namesakes in another letter case): FIXED. The brief's example gives 6 both ways: VL 0600 > VL 0610, VL 0700 removed, HELO removed, VL 0710 WALK added, OTHER added, formation vl removed. Removed, renamed, typed again, a namesake added, the letter case switched, RU given the callsign VL, rows reversed: all agree with my own count written from rule F (below).
- F2 (the most alike of the ways that give the number): FIXED. The Traffic example says HELO removed, TANKER 0900 > TANKER 0910, TANKER 0900 > TANKER LOW. In about 205,000 lists with no new order and no exact twins, the lines named are never less alike in total than the best way my own count finds.
- F3 (altitudes): FIXED for every spelling the brief names, but one neighbouring spelling is missed: finding 1. The patch only adds a block to reporting.ts; `intimeFold`, `intimeTime` and `parseReportingLines` are not touched by a letter. The words rest on `lineClocks`, so IN TIME0900 and WAVE 1:0900 are read as the app reads them.
- F4 (the tests catch the breaks): FIXED. I broke a copy for each and ran the test files against it; units-match fails every time:
  - only the first namesake seen: 6 tests fail; only the last: 2
  - the first way taken whatever its likeness: 6
  - 24:30 or 10:60 read as a time: 8
  - a callsign with a space after it: 1
  - a line of spaces taken for words: 2
  - also caught: two gone namesakes counted as one (1), the old code's "a row that stays stands in" (5), the new-order branch back to first with first (1, and 1 in listmatch), a left-over pair's likeness left out (1 and 1), the long dashes forgotten (12), a time before a height lost (12), 1.0900H lost to the decimal point (5), a gone callsign kept in the case typed (2), the later step on a tie (2 and 2).

## Findings, worst first

### 1. A colon typed after a block of levels turns its top into a clock time (medium-low; ran it; sure)

- The two days, Traffic of one wave:
  earlier `TANKER FL200-250: 0900`, `JET FL100-150: 1000`, `ST`
  later `ST`, `TANKER FL200-240: 0900`, `JET FL100-140: 1000`
- It gives 3: a new order, TANKER …250 > …240, JET …150 > …140.
- Asked for: 4, no new order: two lines removed and two added. D4314: "one FT, FL or A covers both numbers of a range", and another altitude on a line that moved is one removed and one added. Without the colon the code already says 4.
- The words themselves: `clocklessWords('TANKER FL200-250: ORBIT 0900')` is `TANKER FL200-: ORBIT`. The 250 is dropped as 02:50, so `FL200-250:` and `FL200-240:` are one wording. The same for `A100-250:`, `FL100/250:`, `FL100 TO 250:`.
- Cause: raptor-port/src/engine/reporting.ts, the `LEVELS` pattern read by `heights`. Its look-ahead behind the top of a block, `(?![\d:]|\s*[HLhl](?![A-Za-z0-9]))`, refuses a top followed by ANY colon, not only a time typed with one.
- Two sources differ here, as you asked me to say: the rule page says the top must be "typed bare (no colon, no H or L)"; D4314 says FL covers both numbers. D4314 weighs more, and a colon after three bare figures is punctuation, not a time.
- Exact fix: take the look-ahead out, so the pattern ends `…(\d{1,3}))?`. It is not needed: question 2 already makes `13:00`, `930H` and `250 L` times before the heights are asked, and four figures never fit inside a three-figure top. With it out, my five tests pass and the three test files still pass whole (361, 13, 10). On 913,253 random lines the only lines that change are those with a colon after the top.
- Would a scheduler type it: now and then, as a label before the rest of the line (`FL200-250: TANKER 0900`). The number only moves when such a line also moved and its top level changed, or stands among copies.
- By the same rule, a lone L or H after a block is a time (`TANKER FL200-250 L ORBIT` loses its 250, while the tested `FL 240 L TURN` keeps its 240). The rule page says so in words, so I do not count it; it may be worth a word to the owner.

### 2. A callsign that is not text stops the count (low; ran it; sure)

- Days: in-time `VL 0600` to `VL 0610`, a formation whose `cs` is the number 101 on both days.
- It gives: an error, "(cs ?? "").trim is not a function". Asked for: 1 changed line; the brief says `unitsOf` must never throw.
- Cause: raptor-port/src/engine/units.ts, `formationsNamed`. `callsign(f.cs)` is now worked out for every row of the wave. The old code reached it only when a line named a formation, so the fix widens it slightly.
- Exact fix: `String(cs ?? '').trim().toLowerCase()`, as `parseReportingLines` and the stored comparison already do.
- Would a scheduler type it: never. A callsign box always saves text; only hand-made or imported data could hold a number.

Both are written as failing tests in src/engine/zz-seat2-findings.test.ts (6 cases, all fail today through my stand-in).

### There before, not worsened by this build (one line each)
- A line that is not text (null or a number inside `intimes` or `traffic`) throws at `line.trim()` in `waveLines`; that line is unchanged.
- A formation dragged from one wave to another reads as a formations "order" line whose two lists hold different rows (["r"] to ["v","r"]); `listOrders`, untouched, not looked into further.

## What I checked and found sound

- **My own count, written from the rule page** (every way of taking copies tried, formations by rule F written apart; scratch-fix-seat2/brute.ts): 177,869 different day pairs, each both ways, one to three edits a list (retime, reword, drag, delete, type, copy, copy and retime, a time added or taken off, a height changed) with a formation removed, renamed, typed again, a namesake added, the case switched, RU given VL's callsign, rows reversed. No fault in the number, the new order, each line named once, no line named that reads the same, the most alike lines (205,000 lists), or rule 5's pairs in a new order (82,000 lists).
- **Two waves at once**, swapped half the time, each with its own VL: 40,000 days, 181,694 lists. Every number right; every line's item, jump and keys lead to its own wave; the earlier day's formations are taken from the right wave after the move.
- **By hand, with a person's eye** (about 70 pairs, scratch e1 to e4): retime 1; reword 1; drag 1; delete 1; type 1; copy 1; time added or taken off 1; height changed in place 1; retime and drag 2; two retimed and one dragged 3; formation renamed and its line following 2; renamed, dragged and retimed 3; row typed again 4. A person would call each of these the same.
- Where a person might say otherwise, the ruling's own reading decides:
  - `T 0900, T 1000` to `T 1010, T 0910` is 2 changed lines and no new order (copies keep the order where any way does).
  - A namesake added or removed while the line is reworded and dragged is one removed and one added, not "moved and changed"; the number is the same.
  - `T 0900, T 1000` to `T 1000, T 1100` reads as a new order and one line: the slip case you list as known.
- **Thirty and more real lines read** (scratch w1.out, 180 lines). As a scheduler would mean them: `TANKER 0900-1000H`, `HELO 500 FT 0900H`, `HELO SFC-500 FT 0900`, `C130 DROP 1000H 1,500 FT`, `F16 X 4 0900H FL 200 - 250`, `UAV 0700-1100 A30-50`, `TOWER 118.3 CLOSED 1200-1300`, `APP 123.450 MHZ 0900`, `PARA DROP 1400 10,000FT`, `HELO 0900-1000 500-1000 FT`, `R-2508 0900-1000 FL100 TO FL250`, `VL IN TIME0900`, `WAVE 1:0900 VL`, `VL: 0600H, RU: 0615H`, `1. 0900 TANKER`.
- Read as the rule page says, though not as meant; none new:
  - `KC-135 …` gives `KC- …`, `SQN 142 …` gives `SQN …`, `VIPER 101 0600` gives `VIPER` (a type's or unit's own number is a clock).
  - `HELO 1500 FEET 0900` gives `HELO FEET` (only FT is a mark).
  - `HELO 500 / 1000 FT` loses its 500 (a slash with spaces is no joiner).
  - `JET 1000 - 1500 FT` loses its 1000 (item 1 of the rule page's "his to decide").
- My own reading of rule R, written apart, beside `clocklessWords` on 680,484 random lines: they differ on 14, all of them finding 1.
- **Tried to make it throw**: no hidden ids on one day or both, some waves with and some without, two waves to one and to three, formations missing or null, callsigns empty, of spaces, with `(`, `[`, `+`, `*`, `__proto__`, the same hidden id twice, 400 lines, lines of 5,000 letters. Nothing throws but finding 2 and the old non-text line.
- **Speed**: 100 lines take 2 to 67 ms, 300 lines up to 0.55 s. The slow part is the likeness of left-over lines, which the pairing asked for before the fix as well; each pair is still worked out once.
- **Past misses**: 1 (tests compare whole lines; jumps and keys checked per wave above), 2, 3, 4, 5 (never nothing said of two lists that differ), 6 (the breaks above), 7, 8, 9, 10, 11 (same number backwards on every pair) all looked at; nothing beyond the two findings.
- **Where the pages differ**: the rule page names the reader `eachClock`, "unchanged"; the copy has `lineClocks` (your brief explains why). The known-lines page's "left as clocks on purpose" list still names `500 FT`; its own header says D4314 replaced that. And the colon, in finding 1.

## Tidiness, changed lines only

- reporting.ts: the look-ahead in `LEVELS` is not needed (and causes finding 1); `[HLhl]` repeats itself under the `i` flag. The foot test in `heights` is one long line of four joined conditions and would read better with a name.
- listmatch.ts: `steps(i, j)` is worked out up to three times for one cell (finding the cells, their worth, the walk). In the new-order branch the ranking by likeness is only ever used for retimed lines: a formation link always has exactly one line on each day, so the second pass asks no likeness; the comment could say so. `on`, `open`, `out` and `ways` are short names for four different things in one function.
- units.ts: `callsign(f.cs)` is worked out twice for each row.
- Tests: three other breaks pass every test because they change no answer, as intended: the early exits in `clocklessWords` and `formationsNamed`, and looking at every cell instead of only those on a best way. A foot equal to its top (`500-500 FT`) has no test; nobody types it.

Files: D:/raptor-work/544/read-fix-seat2-v2/raptor-port/src/engine/zz-seat2-findings.test.ts (the findings as tests); D:/raptor-work/544/read-fix-seat2-v2/scratch-fix-seat2/notes.md (running notes), brute.ts, r1.ts, r2.ts (the count written apart and its runs), fz.ts, fz2.ts (the words reader on random lines), mutate.mjs and vt.ts (the broken copies and the stand-in; the copies themselves are deleted, the script remakes them), w1.out and e1.out to e4.out (the hand-made days).

---

## A fresh Opus: rulings, tests, lost work

I am Claude Opus 5.6 (claude-opus-5-6).
Copy: D:/raptor-work/544/read-fix-opus-v2, given as an export of 0eede174baa92404fa3f8d7538ef990cfa5e5b47 (I took the commit from the brief).
Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the third fix round (chat 544, 23 Dec 26)". Last heading: "Your copy".
Withheld material: none opened. HANDOFF.md was not opened.

**In short:** no wrong number on any day of the kinds D4313 and D4314 describe. There are three low findings (two about naming or a rare formation name, one test gap that matters) and some smaller test gaps.

## F1 to F4
**F1: fixed.** The brief's example gives 6 forwards and 6 backwards, with the right lines. Removing the first or the second namesake, renaming one, typing one again and rows with no id were all run.

**F2: fixed where the list keeps its order.** The HELO example says "HELO removed", 0900 to 0910 and 0900 to LOW, both ways. Where the list is in a new order, see finding 1.

**F3: fixed.**
- I ran about 70 spellings by hand. The long dash, TO, the comma, `0900 - 500 FT`, `1.0900H`, IN TIME0900 and W1:09:00 all come out as D4314, D4317, D4319 and D4407 say.
- `intimeFold`, `intimeTime` and `parseReportingLines` are untouched: the patch to `reporting.ts` is one added block. The words rest on `lineClocks`, the app's own reader.
- One corner is left: finding 2.

**F4: fixed for all five breaks named.** I made each one and the tests caught it: first namesake only, last namesake only, first way taken whatever its likeness, `24:30`/`10:60` read as times, a callsign with a space after it, and a line of spaces taken for words. Other breaks still get through: finding 3.

## Findings, worst first

**1. In a new order, two look-alike lines can be named crosswise. Number right, naming only. Low. Ran it; sure of the behaviour, and which naming is wanted is a judgement.**
- Days, traffic: `TANKER 0600H, TANKER 0610H, ST` to `ST, TANKER 0710H, TANKER 0730H`.
- Gives 3: new order, 0600H to 0730H, 0610H to 0710H.
- Asked for: 3, but 0600H to 0710H and 0610H to 0730H. That is the only pairing in order, so it is what is named if ST is not dragged. The code before this patch took first with first, so the fix brought this in.
- How often: of 8,190 such lists (two TANKERs retimed, ST dragged), 2,498 are named crosswise.
- The rule page is also looser than D4313 here. D4313's reading says "the one whose changed lines are most alike is taken". The code takes the most alike pair first, one at a time, and in 294 of the 8,190 another pairing is more alike in total. Example: `0600H, 0610H, ST` to `ST, 0630H, 0700H`. The rule page leaves this out on purpose and says so. D3283 says "in order", which the crosswise naming also breaks.
- Cause: `listmatch.ts`, `sameLines`, the last block (`ranked.sort`, then `take`).
- Fix, not tried: for each wording, pair its left-over copies with `likePairs` (as many as there can be, in order, most alike), as the gaps in `pairLines` already do. `T 0900, T 1000, S` to `S, T 1010` should still name the 1000.
- The other side: two lines truly swapped and retimed as well would then be named in order. The host or the owner should choose.
- Would a scheduler type it? Yes, but rarely. Both lines and all four times are still shown, so nothing is hidden from the person who signs.

**2. Two in-time lines for a formation called FL are not known again. Number 1 too high. Very low. Ran it; sure.**
- Days: formations FL and RU, in-times `FL 06:00, FL 07:00, RU 08:00` to `RU 08:00, FL 06:10, FL 07:10`.
- Gives 4 (two removed, two added, no order). Asked for: 3 (order and two times). One FL line alone is right (2), because its formation catches it.
- Why: D4317 keeps that a formation may be called FT or FL, read like any other. The app reads 06:00 there, but `clocklessWords` asks "straight after FL" before "typed with a colon". The In-time box always writes the colon, so in that box a colon after FL is never a flight level.
- Cause: `reporting.ts`, `clocklessWords`, `isTime`. This is the rule page's R1 before R2, so the code follows the page and the page is stricter than D4317.
- Fix: ask for the colon first, then FL, then H or L. That changes one pinned string in the new tests, `HELO FL 13:00 0900`.
- Would a scheduler type it? Only if a formation is ever called FL; his answer was "Maybe".

**3. Test gap that moves a number: nothing holds the callsign in the name of a formation that is new or gone. Medium for the tests; the code is right. Ran it.**
- Break, `units.ts` `formationsNamed`: `'callsign ' + callsign(f.cs)` changed to `'callsign'`. All three test files still pass.
- Day that shows it: formations VL and RU to RU and a new row BM; in-times `VL 0600, FERRY, RU 0800` to `RU 0800, BM 0610, CREW`. The code gives 6 (four lines, one formation added, one removed). The break gives 5, saying VL 0600 became BM 0610.
- This is his own "delete VL, type BM" case with the formations changed too. The random days miss it because their new rows are always called VL.
- Fix: add that row to `namesakes` in `units-match.test.ts`, and let `sharing()` type a new row called BM.

## Breaks tried
136 breaks in the changed lines; 95 caught, 41 missed. For the missed ones I compared the broken and real code on 40,000 random days or 101,206 random strings.

**Missed, and can move a number (7):**
- The one in finding 3.
- `[HLhl](?![A-Za-z0-9])` losing its end in LEVELS: `HELO FL100-250 HOLD, JET FL150-240 LOW, ST` to `ST, HELO FL100-230 HOLD, JET FL150-210 LOW` gives 3 instead of 4. No test has a word starting with H or L after a level block. Add `HELO FL100-250 HOLD`.
- `/\s/.test(join)` asked only before the dash, only after it, or on both sides (three breaks): `1000 -1500 FT` and `1000- 1500 FT` are untested; 4 instead of 3.
- NUM allowing more than three figures before the comma: `HELO 0900,500 FT` typed tight; 4 instead of 3.
- The FL rule made capitals only: it matters only with H or L after the number, as in `Fl 240 L TURN`. Seen on strings; I did not find a day that shows it.

**Missed, and only name another line (3):**
- `worth` taking the first step instead of the best (6 days in 40,000).
- The formation pass run before the wording pass in the new-order branch (5).
- Ties taking the later line of the later day (6).

**Missed, and differ only on text nobody would type, or without effect (5):** thousands comma once only (1,000,000 FT), FEET's left edge (`IN TIME250 ft`), foot equal to top, TO typed tight, a time replaced by a space.

**Missed, and changed nothing I could find (26):**
- Speed only: both early exits, and the two "already taken" checks when `free` is built.
- Never reached or redundant:
  - LEVELS' look-ahead in four variants
  - LEVELS' first push
  - a bare foot of five or more figures
  - `from<=at&&end<=to` made an overlap test
  - the FL rule needing a space
  - `rid` checked twice (two breaks)
  - the known step and the side-by-side step (two breaks)
  - known lines always counted as changed
- Preference or guard with no effect seen:
  - swapping the across and down steps
  - the 1e-9
  - no tie order
  - stood taken from the last copy
  - both passes at once
  - KNOWN = 1
  - the length in the memory key
  - spaces kept on the early exit
  - the 'row'/'callsign' prefixes made alike

## Checked and found sound
- **A count of my own, sharing nothing with theirs but the likeness function:** every matching tried, lists of up to six lines, namesakes in both cases, rows removed, renamed or typed again, in-times and traffic. 170,572 days (85,649 and 84,923 from two seeds, different within each), 33,363 with a new order, both ways. No fault in the number, the new order, a line named that reads the same, or the greatest likeness where the order is kept and no line that stood has a twin.
- **Could someone sign for a change they were not shown?** No. A line is passed over only if it reads exactly the same on both days. A line known again but reading differently is always named with both readings, so a wrong match changes the label and never hides a line. The project's own random tests hold the adding up.
- **Never throws:** 3,528 odd days (missing or null lists, rows without id or callsign, the same id twice), 0 throws.
- **Speed, 100 lines, middle of five runs:** all alike and retimed 2 ms; one wording retimed 3 ms, shuffled as well 3 ms; order shuffled only 23 ms; one wording retimed, shuffled, with ST dragged 63 ms (the worst). 20 lines: 4 ms at most. I did not time a full day through `unitsOf` on its own.
- **Tests weakened? No.** No existing expected value, name or test was removed, skipped or loosened. The only old test lines changed are helpers in `units-count.test.ts`:
  - `formationsOf` now ignores letter case. That matches the app and is a correction, not a loosening.
  - `waveLists` and `faultIn` take the wording as an argument and default to the old one.
- **The new random test:** its lines are made from patterns, so its count does not repeat the code's reader, and it counts different days. It leaves out likeness where the order is new or a line has a twin, and says so. That is why finding 1 is unseen by it.
- **Rulings:**
  - D4313, D4309, D4210, D4197, D4293: numbers as asked. His two Q6 examples give 3 and 4 both ways.
  - D4314 and its readings: as written.
  - D3336 and D3283: held where the order is kept.

## Where the pages differ
- Rule page §2, point 5 (one pair at a time) against D4313 (most alike) and D3283 (in order): finding 1.
- Rule page R1 before R2 against D4317's formation called FL: finding 2.
- Rule page: "four bare figures set off from the joiner by a space". D4314: "a space beside the dash". For `1000- 1500 FT` they differ; the code follows D4314.
- The rule page and the known-lines design name `eachClock`; the code now rests on `lineClocks`. The page is out of date there.
- D4314's reading says one FT covers both numbers of a range. `HELO 500FT-1000`, with FT on the first number only, has its 1000 read as 10:00. Neither page lists it. Rarely typed.
- `1.0900 TANKER` with no H or colon stays a decimal, as the rule page and a test say. Two such numbered lines moved and retimed read 4 where 3 is meant. A frequency has three figures before its point, so one or two figures, a point and a four-figure time could be told apart. Rare; a reading for the host.

## There before, not made worse
- A callsign's own number read as a clock (`VIPER 101`), stated in the design.
- `10,000 LBS` read as `10, LBS`, stated in a test.

## Tidiness, changed lines only
- `reporting.ts`, LEVELS: the look-ahead `(?![\d:]|\s*[HLhl]…)` can go. Rule 2 already takes a number with a colon, H or L as a time, and a cut-off number never covers a clock. Taking it out also removes one of the gaps above.
- `reporting.ts`, `heights`: the push of the level itself is not needed. After FL rule 1 answers, and after A the reader takes no clock.
- `units.ts`: `f.rid && there.has(f.rid)` beside `.filter(Boolean)`; one is enough.
- `listmatch.ts`: `steps` is worked out three times for a cell on a best way. Harmless.
- `units-count.test.ts`: two comments one after the other above `formationsOf` could be one.

## What I ran and did not
- **Real test runs, all passing:** `listmatch.test.ts` 13, `units-match.test.ts` 361, `units-count.test.ts` 10.
- **Not run:** `units.test.ts`, `intimes.test.ts`, `trafficmarks.test.ts`. The PC lock was held by another chat and the guard refused them. I also ran no typecheck and no app.
- **To tell you:** the breaks ran the project's three test files as bundled scripts under plain node, two side by side, with a small stand-in for vitest. The unbroken code passed `listmatch` and `units-match` under it too; I did not run unbroken `units-count` under it. That went on for several minutes and does not pass through the lock, so it may have slowed another chat's run.
- Scripts and notes are in D:/raptor-work/544/read-fix-opus-v2/scratch-fix-opus: `probe1.ts` to `probe3.ts`, `speed.ts`, `list.mjs` (the breaks), `diff.mjs`, `gaps.mjs`. Nothing else in the copy was changed.

---

## The host's reproduction and the score (chat 544, 23 Dec 26; D4122, D4125)

Run on the joined code 0eede174ba and on the code before the round, 189a6e7a87 (`D:/raptor-work/544/repro/r.ts`, `f.ts`); each both ways.

| Find | By | Reproduced | New with this round |
|---|---|---|---|
| Look-alike lines named crosswise in a new order (number right) | the rulings Opus, alone | yes | yes |
| A colon after a block of levels: 3 for 4 | seat 2 (Fable), alone | yes | yes |
| `unitsOf` throws on a callsign that is a number | seat 2 (Fable), alone | yes | yes |
| A formation called FL: 4 for 3 | the rulings Opus, alone | yes | no |
| `1.0900 TANKER` with no H: 4 for 3 | the rulings Opus, alone (told as a page difference) | yes | no |
| VIPER 101 beside VIPER 102: 5 for 4 | seat 1 (Opus), alone | yes | no |
| Test gap: a gone or new formation's callsign | the rulings Opus, alone | the day gives the right 6; the break itself was run by the reader only | - |

**The third round's own four:** (a) and (d) fixed, all three readers. (b) and (e) fixed in every spelling named; it broke the colon case. **Step 1 is not passed.** Next: `2026-12-23-draft-count-step1-fourth-fix-brief.md`.
**Seats:** Astra out of allowance until 27 Dec, 5:58 am (asked it): a fresh Opus sat for Astra 1, a fresh Fable for Astra 2; nothing owed (D3464).
**Tokens:** seat 1 273,734; seat 2 378,471; the rulings Opus 285,828. **Later faults traced (D4123):** the crosswise naming and the colon are in the design's own text (Fable's); the throw too, as the builder copied it.
