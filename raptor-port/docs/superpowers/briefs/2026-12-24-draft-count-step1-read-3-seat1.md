<!-- The narrow rule, seat 1, a fresh Fable (high), 24 Dec 26, word for word. -->

SEAT 1 REPORT — [DRAFT-COUNT-HANDOVER] step 1, the narrow "words added" rule

Model: Fable 5.2 (claude-fable-5-2), thinking level high.
Copy: D:/raptor-work/573/read-seat1, the export of 11bf4f1373; step1.patch reverses cleanly onto it.
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the narrow "words added" rule (chat 573, 24 Dec 26)", last "Your copy".
Withheld: nothing opened. HANDOFF.md not opened. The rule page's headings run 1 then 4.

F1 done. Its cost is bigger than the rule page says (finding 1).
F2 done.
F3 done. The 100-line day: 101, 13 ms and 4 ms. Eleven other shapes: under 50 ms at 100 lines, under 350 ms at 300.
F4 done, but one way of typing escapes it (finding 2).
F5 done.
F6 done, with one gap (finding 3).

FINDINGS, worst first

1. The "typed over" limit (rule page, limit 2) has no ceiling. A matter of the ruling, not a code fault.
- Days, traffic, app wording `1 X … / D15HOH / FL240 / …H - …H`:
  before: TANKER 0900-1000 | HELO 1000-1100 | JET 1100-1200 | VAN 1130-1230 | C130 1140-1240
  after: TANKER 0900-1000 WX | G550 | BUS | CAR | A400 at the same times | TANKER 1200-1300
- Given: 10, no new order (TANKER "retimed" to 1200, four removed, five added). Asked: 6. Before the patch: 6.
- It grows by one for every line between: 4 for 3, 6 for 4, 8 for 5, 10 for 6.
- A changed remark or height does it too. `TANKER 0900 | HELO 500 FT 1000H | JET FL240 1100H` to `TANKER 0900 WX | HELO 600 FT 1000H | JET FL250 1100H | TANKER 1200` gives 6; a person says 4.
- In-times: lines whose crew changed double the same way (6 for 4). Lines that keep their crew are known by formation, so it is one too high, with a new order nobody made.
- Cause: with the narrow rule out, the tests know TANKER again at the foot (listmatch.ts, sameLines, the tests' walk). Lines above it on one day cannot pair with lines below it on the other. The page says "5 where a person says 3" and at most 2 higher in its random days; he was told "one too high".
- Fix: none inside D4530. Put the real size to him before step 2 publishes the number.
- Ran it: zz-seat1-findings.test.ts, two failing tests. Sure. A scheduler would type it on a traffic replan: a remark on one tanker, heights on two other lines, one more tanker slot.

2. A lone H or L after the callsign defeats F4.
- Days, traffic, the wave owns VIPER 101 and 102: `VIPER 101 L 0900 | VIPER 102 L 1000` to `VIPER 102 L 0900 | VIPER 101 L 1000`.
- Given: 2, each line "retimed". Asked: 3 (D4530's row: a figure inside the wave's own callsign is no clock time).
- Cause: reporting.ts, lineWords. The clock reader takes the lone L (or the H of `H/O`) as the clock's own letter, so the clock runs past the callsign and `inside(named,at,end)` is false.
- Fix: `inside(named,at,end-suf.length)`.
- Ran it by script. Sure. Rarely typed.
- Not findings: `VIPER  101` with two spaces and `VIPER 101/102` are no whole callsign, and the in-time reader does not find them either.

3. A gap in the tests (F6).
- Nothing holds that the clock times handed to the matching are read with the callsigns. Broken on purpose (units.ts: `line => lineWords(line).times`), units-match (524) and units-count (11) still pass.
- The day that sees it, in-times: `06:00 | RU 07:00` to `VIPER 101 06:00 | RU 07:00 | 06:30`, and the same as the box saves it (`VIPER 01:01 06:00`). Asked: 2, no new order. The broken copy says 3 with a new order.
- Fix: add those two rows to the D4530 table. Ran both: the real code passes, the broken copy fails.

NOT FINDINGS, one line each
- Open reading 1 is reached by the app's own button: a remark on the wave's in-time, then "+ In-time", which fills the old line again exactly. `06:00H: IN TIME + WX/NOTAMS` to `… HOLD FOR TANKER | 06:00H: IN TIME + WX/NOTAMS` says 1; with RU's line between, 2 with a new order. For his answer.
- The build plan's Step 1 does not name D4530; design §2.2a point 7 does and agrees. No difference found between the rulings, the rule page and the design.
- All 16 rule-page examples I ran give the page's numbers.

CHECKED AND FOUND SOUND
- My own count, brute force, from D4530's and D4471's rows and the rule page, taking nothing from the engine. 44,008 different lists of 1 to 8 lines, both ways: bare, IN TIME, the full wording, `1 X … / D15HOH`, numbered lines, frequency, heights, formations FL and FT, VIPER 1 and 2, VIPER 101 and 102 typed and box-saved, lines with no time, equal copies, look-alikes, slips, drags, exchanges, one to four edits.
  - Each line's words and times were known from how it was made and matched lineWords.
  - The number agreed on every list, and both ways round.
  - New order agreed except on 3 slip lists, where my own Q2 is rough and the old code says the same.
- The narrow rule, 18,880 lists: the lines named are always one of its ways, the most alike where there is a choice (219), the same lines the other way round, never more than the tests would say.
- Before against after, files rebuilt: 1,967 of the 44,008 differ, none unexplained.
  - The narrow rule holds: 1,286. Of these 1,233 have the same number with other lines named, or the same lines in another order; 47 where the wide rule had also acted; 6 fewer (a line with no time, open reading 2).
  - The wide rule out, more: 423.
  - The callsign reading: 288.
  - With the narrow rule and the callsign reading switched off, the new code gave the old code's answer without its wide rule, whole, on all 44,008.
- Whole days: 12,435 random days from units-count's own source, both ways. 122,566 lines of crew, notes, Ground, desks and sims are the same whole lines as before. No stored entry said before is unsaid now. Something is said exactly when something is stored.
- 12,000 more pairs with waves added, removed, moved, with and without hidden ids: neither code stops, other lines the same.
- Traffic marks: 13,792 lists with no new order. The coloured lines are the lines said; never more dots than lines said removed.
- 14 copies broken on purpose. units-match catches 12. The other two are finding 3 and the look-ahead in the callsign pattern, which cannot change an answer.
- All pass, one file to a command: units 120, units-match 524, units-count 11, units-wordings 2 (also with every crew row always in the wave), listmatch 17, pendunits 22, trafficmarks 45, intimes 206, intimes-order 11, canonical 6, canonical.wire 4, inputcount 66.
- The patch touches none of lineClocks, intimeFold, intimeTime, parseReportingLines, heights, lineup.ts, trafficmarks.ts, canonical.ts. No trace of the wide rule or its limit is left.
- Past misses 1 to 14 asked; nothing beyond the three findings.

TIDINESS, changed lines only
- listmatch.ts, wordsAdded: the comment above `on.sort` argues for the cells taken backwards; the code sorts by i + j, which is what is needed. Reword it.
- `here` and `stands` are worked out up to four times a cell. Harmless at these sizes.
- reporting.ts: the `named` loop is one 250-character line and builds a pattern for every callsign on every line. Its `(?![A-Za-z0-9])` changes no answer and no test holds it.
- units-match.test.ts: the new table repeats the first table's `at` and `told`. The 300 ms bars would pass the old code (87 ms); only the number catches it.
- units-count.test.ts: the tally "a wording that names two formations" can now only be 0.

Left in the copy: zz-* files in raptor-port/src/engine and everything under scratch-seat1. Nothing else changed, nothing committed or pushed.
