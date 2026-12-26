<!-- The rulings, design and tests reader, a fresh Opus (high), 24 Dec 26, word for word. -->

Reader: Opus 5.6 (claude-opus-5-6), fresh and blind. Copy: D:/raptor-work/566/read-opus, export commit 6732f1d "copy" (you named it as b84a113bfb). Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching redesigned (chat 566, 24 Dec 26)"; last heading: "Your copy".
Withheld things: I opened no HANDOFF block, design, read, challenge, builder's order or report. The rule page itself points at withheld papers ("find 1", "find 3", "6c", "part 7, C"). I did not follow them.
Baseline, run by me: listmatch 16, units-match 476, units-count 11, units 120, all pass.

## F1 to F6
- F1 (Q1): **fixed but broke something else.** The example is right both ways, but the rule now also fires on the app's own in-time wording (finding 1).
- F2 (Q2): **fixed.** 0900/1000/1100 to 1000/1100/1200 is 2, and a slip of two gaps is 3 with the order. One rare wrong number beside it (finding 3).
- F3 (Q3): **fixed.** 4, each ten minutes later; SQ 322 1000 became 1010.
- F4 (D4471): **fixed.** I tried 30 spellings; all follow the row and its readings.
- F5: **fixed.** 3, both ways.
- F6: **fixed.** A null note, a null line, a line with its own toString and a list that is no list all count. A callsign that is such an object still throws, but in the stored comparison (`canonicalDiff`) before this code. That is old and hand-made only.

## Findings, worst first

**1. Q1 takes the fixed words of a line for "a word kept", so on the app's own in-time lines one formation's line "becomes" another's.** Ran it; failing test 1 in `zz-opus.test.ts`. Sure of the behaviour. Whether 2 or 3 is right is the owner's to say.
- Days: `0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS` to the same two with RU at 0600H and VL at 0700H.
- Given: 2, no order: "0600H VL… became 0600H RU…", "0700H RU… became 0700H VL…".
- Asked: 3: VL 0600 became 0700, RU 0700 became 0600, new order (D4470 "in-times by formation"; his own ST-dragged example counts this way).
- The code itself gives 3 for `VL 0600 | RU 0700` to `RU 0600 | VL 0700`. Before the patch both wordings gave 3.
- Three formations with ST dragged to the top, slots kept: 3 with no order in the app's wording, 4 in the short one.
- Nothing is lost from the list, but no line says "RU 0700 became 0600". RU's earlier in-time, which crew rest reads, shows only as two rewordings. This is the nearest I found to signing for a change not properly shown.
- Traffic has the same fault through `X`, `FT`, `FL`:
  - `HELO 500 FT 0900H | TANKER 5000 FT 1000H` with the two swapped in their slots is 2; typed `500FT`/`5000FT` it is 3.
  - `TANKER FL 240 0900 | HELO 1000` to `JET FL 300 0900 | HELO 1000 | TANKER FL 240 1100` is 2; with `FL240`/`FL300` it is 3.
  - In the reference file's own style (`1 X G550 / D15HOH / FL240 / 1300H - 1715H`) every line shares "X". So the tested case "a line with none of its words left is another line: 3" can never happen there.
- Size: I simulated one to three real edits a day, with the names on two lines swapped as one of six edit kinds. The patch changed the number or the names on 14% of days in the app's wording, against 0.8% in the short wording.
- Your settled list covers a bare remark (`WX`). This costs more than that: "FIRST WAVE … IN TIME + WX/NOTAMS" is how the in-times in the app's sample and reference data are worded.
- Would he type it: yes. Swapping two formations and keeping the slots is ordinary work.
- Cause: `listmatch.ts` `sameLines`, `reworded` (any shared word with a letter).
- Fix for in-times: add `(!formed || formed[0](a[i]) === formed[1](b[j]))` to `reworded`. I ran it: the days above give 3, 4 and 3, and his Q1 example has one formation, so it still qualifies.
  - It turns one hand test (`VL 06:00` to `VL RU 06:00`) and the random reference in `count.ts` red, as both hold today's reading. They would change with it.
- For traffic: do not count X, FT, FL and altitudes as a word kept.
- Because D4470's own sentence can be read either way, put one worked example to him. Fair counter-view: someone who types over the two names really made two edits, and 2 fits that.

**2. The six-wording limit counts formations that need no counting, so it bites far earlier for in-times than the page says.** Ran it; failing test 2. Sure.
- Days: seven formations, each in-time given " WX", then `VL 09:00` typed at the foot.
- Given: 9 with a false new order (12 formations: 14). Asked: 8 (13), by D4470 Q1. The same days as traffic lines give 8 and 13.
- The page says a wording counts "only where … lines of it are left on both days", and only VL is. The test "every line reworded and one look-alike typed is one wording" runs on traffic only.
- The code comment does own up to this; the page says "never seen".
- Would he type it: only in a wave of seven or more formations. Rare.
- Cause: `sameLines`, the `touched` loop. A formation joined by rule 3 counts though its only rewording is into its own partner.
- Fix: skip the pair when `kindOf(wordsA[i]) === kindOf(wordsB[j])` and that kind has exactly one line on each day in `kinds`. I ran it: 8 and 13, and all four test files pass unchanged.

**3. After Q2, a line typed twice can still make the number one too few.** Ran it; failing test 3. Sure.
- Days: `TANKER 0900 | HELO 1000 | TANKER 0900 | TANKER 1100 | BUS 1200` to `JET 0900 | HELO 1000 | TANKER 0900 | HELO 1000 | TANKER 1100 | TANKER 1000`.
- Given: 3 both ways: "TANKER 0900 became JET 0900", "BUS 1200 became TANKER 1000", "HELO 1000 added".
- Asked: 4, no order, by rule 5 and by `count.ts`: TANKER 0900 removed, BUS 1200 became TANKER 1000, JET 0900 added, HELO 1000 added.
- Cause: `sameLines` settles Q2 with one choice of twins, then `pairLines` lets the lineup choose the twins again. Its comment "the number is the same whichever it is" is untrue after Q2, and so is the brief's "the number is right".
- How rare: one day in 417,000 different days, and one in about 4,100 Q2 days. None in 1,295 Q1 days with twins. Would he type it: hardly ever.
- Fix: when the answer came from Q2, make every pair it chose an anchor in `pairLines`, not only the changed ones. I ran it: 4. The only test that failed did so on the marker I hung on the returned array.
- Doing it for every list would break D3336's tests. Do not.

**4. Test gap: no test holds "the most alike" in lists Q1 or Q2 decided, nor for what is left over in a new order.**
- `count.ts` works out how alike each story is, and nothing reads it. The comment "every name is now held whole" (`units-count.test.ts`) is too strong: in a new order only look-alike pairs are compared.
- Break shown: `HELO LOW | TANKER | VIP | ST` to `ST | VIP | TANKER WX`. Right: TANKER became TANKER WX, HELO LOW removed. Broken: "HELO LOW became TANKER WX". All four files stay green.
- The code is right today. Fix: compare the story named with the best `alike` where no line is typed twice, and add that hand case.

## Rulings against the rule page and the code
- D4470, stricter than the row:
  - the six-wording limit (not in the row; finding 2);
  - rule 3 asked once, before Q1 (owned up to);
  - rule 5 lets go as few as possible, then compares (owned up to).
- D4470, looser than his words: "a word kept" (finding 1).
- D4470, extra: a time only one line has counts 12 hours. That is in neither the row nor the readings; it deserves a marked reading.
- "Whole numbers as typed" read as the same clock time does no harm.
- D4309, D4210, D4197, D4293: hold. One order a list, one for each line.
- D3283, D3336: hold, apart from finding 3.
- D4314, D4317, D4471: hold.
- The six questions do not clash with the rows.
- design.md §2.2a says the same as the rows and is silent on the limit.

## Changed expected values (D4303)
All allowed:
- `listmatch.test.ts`: slip a1,a2 to a2,a3 (Q2); likeness asked, more than 0 to 0 (Q3); T 0600/0900 by the nearest time (Q3).
- `units-match.test.ts`: two "swapped and retimed" cases, traffic and in-times (Q3); likeness counts 0, 0 and 9,702–9,801 to "fewer than 1,000" (Q3).
- `units-count.test.ts` tallies: 334 to 308, 118 to 95, 452 to 429, 126 to 125, 1,100 to 1,034 (Q1, Q2); 283 to 292 ("exactly one", D4470).
Looser than needed:
- "Fewer than 1,000": I measured 20, 20 and 126. Use about 200.
- The check "not one changed line for each" was taken out of `faultIn` with no CHANGED note. A formation pair left out in a new order is still caught by the random days.
- The crosswise check and its two tallies went, with a note; Q3 allows that.
Nothing is skipped or switched off.

**Could the random test pass whatever the code does? No.** Run alone, it caught 14 of 19 breaks. The five it missed: a reworded line not called changed; no short way round midnight; letting go costs nothing more; a reworded line no dearer; and the first of my three fixes' cousin, below, is not one of them — the count there is 4 missed plus none else, so read it as **15 caught, 4 missed**. Hand tests hold three of those four. `count.ts` really is written another way (it tries every choice), but it shares the rule page's readings, so it cannot see finding 1.

## Breaks
134 breaks of the lines the patch touches, against all four files: 108 caught, 26 missed.

Missed, moves a number:
- Q1's times compared in any order (`T 0600 … 0700` against `T 0700 … 0600`; odd typing).
- Words read as plain A to Z (accented letters only).

Missed, names another line:
- A missing time costing 60 minutes instead of 720: `TANKER 0900 | ST` to `ST | TANKER | TANKER 1200` then says 0900 became the line with no time. Plausible typing; worth one test.
- A missing time costing 1,440 (contrived).
- Likeness off in Q1 lists; off in Q2 lists; off for leftovers in a new order (finding 4).

Missed, no change found on 20,000 to 120,000 random days each:
- assign, ties to a later column (two breaks)
- `over` counted with lines that stood; `most` by words, not kinds
- a line that stood called changed; a reworded line not called changed
- old line passed over first; likeness worked out off the way too
- Q1: earlier line need not be free; later line need not be free (both together is caught); look-alikes too; asked with no wording touched
- Q2: cost on both days; cost on the earlier day only
- Q3: lines that stood not sorted; PLACE too small (could matter only for times a minute or so apart)
- textOf giving a blank for an object (shows only on hand-made data; not exercised by my days)
- only the first, or only the last, reading of an in-time (two breaks)

## Speed, all quick
- 100 lines: all alike with one gone 27 ms; all retimed 14 ms; one fewer 25 ms; all reworded 61 ms, plus one line 130 ms; shuffled 24 ms; shuffled, retimed and one fewer 34 ms.
- Twelve formations each reworded plus one line: 18 ms (its number is finding 2).
- Worst I could build: six wordings over 100 lines, all reworded, with six look-alikes typed below: 0.9 s. Hand-made only.
- 77,000 random lists of 30 or 100 lines: worst 73 ms.
- Not timed: a whole fullest day with crews. I timed one wave's list at a time.

## Checked and sound
- 417,000 different days (in-times and traffic, my own words) against `count.ts`: number, order and story all agree, except the one day in finding 3.
- 47,000 days: the same number backwards, with both lists upside down, with an unchanged line added at the top or the foot, and with every time shifted. Only adding "IN TIME" to every line moved it (finding 1).
- 69,000 days: applying the lines named to the first day always gives the second; never a 0 where the days differ.
- The patch does not touch `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `lineup.ts`, `trafficmarks.ts` or `canonical.ts`.

## Is the design wrong?
No. Counting first and naming after holds up. The weak joint is Q1's "word kept", and `pairLines` deciding twins a second time.

## Tidiness, changed lines only
- `units.ts` `formationsNamed`: "The reader may give a line more than one reading" is not true of `parseReportingLines`, which gives exactly one each. The merging in `said` is not needed, unless another branch is about to change the reader; then say so.
- `count.ts`: `Story.alike` and its sums are read by nobody. Use them (finding 4) or drop them.
- `reworded`: the two `free` tests and `wordsA !== wordsB` partly repeat each other.
- `walk` serves three askings through strings used as state ("-1 words T", dots and figures). It is right but hard to follow; two worked examples of a state would help.
- The rule page cites "find 1", "find 3", "6c" and "part 7, C", none of which it contains.

Left in the copy: `raptor-port/src/engine/zz-opus.test.ts` (tests 1 to 3 fail as findings 1 to 3; the fourth fails on purpose to show the likeness counts), `zz-api.ts`, and `scratch-opus/` (scripts and results). No existing file changed; nothing committed or sent.

Correction for clarity on the random test run alone: 19 breaks, 15 caught, 4 missed (reworded line not called changed; short way round midnight; letting go costs nothing more; reworded line no dearer). Ignore the "14 of 19 / five" wording above.
