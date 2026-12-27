<!-- Fable's view of the three questions, 24 Dec 26 [DRAFT-COUNT-HANDOVER], 24 Dec 26, word for word. -->

I am Fable 5.2 (claude-fable-5-2), a fresh helper on high thinking. Advice only: nothing in the project was changed, committed or pushed. All my files are in D:/raptor-work/573/fable-ask/.

## For the owner, in everyday words

**Q1: B. It should say 4.** Today the list would read: "TANKER 0900 became TANKER 1200", "HELO 500 FT 1000 removed", "JET FL240 1100 removed", then three lines "added". Nothing is hidden, but a reader is told the 0900 tanker moved to 1200 when it is still there, and that two lines were removed when only their heights changed. The Traffic window shows four coloured lines and no removed-line dot for the same edit, so the list and the window disagree. With the rule below it reads: TANKER 0900 given WX, HELO 500 FT to 600 FT, JET FL240 to FL250, TANKER 1200 added.
- There is a small, safe rule. A line typed over where it stands, with nothing like it anywhere else in the list, is set aside as one changed line, and your "words added" rule is asked of the rest. If any such line has nothing in its own place to pair with, the older tests decide, as built.
- Cost of leaving it at 6: the number grows with the list (11 or 12 for 6 or 7) and the list names the wrong line.
- Cost of B: one more rule to design and read. How sure: about 85% that 4 is right; fairly sure the rule is safe, but it is a trial, not a design.

**Q2: A. It should say 4.** Your own words already cover it: words added to three lines, one line typed. The 5 comes from a reading of the agent's that was never put to you.
- Today's list says "HELO 1000 removed", "JET 1100 removed" and three lines added. With A it says three lines given TBC and TANKER 0900 added.
- Cost 1: the Traffic window, as built, would still show the retyped line unmarked and two removed-line dots, so list and window differ there.
- Cost 2: when two lines are typed again it says 5 where today says 4. Five is what a person would say.
- How sure: about 70%.

**Q3: A. Leave it at 2.** "VIP given WX, VIP 11:00 added" is what was done. B would say VIP was given a time, a new VIP WX was typed and the list is in a new order: three changes for two edits. How sure: about 90%.

Q1 and Q2 are one fault seen twice: an exact copy or a look-alike elsewhere is believed before the line still standing in its place. I would give both to the coming design as one item.

## For the host

**The Q1 rule, as trialled.** In `sameLines`, after both `wordsAdded` attempts fail and before the tests:
- A line is set aside if the other day has no exact copy of it, no line of its wording and no line that is it with words added or taken off. In the trial an in-time line naming a formation is never set aside.
- `wordsAdded` is asked of the remaining lines, with `shared` unchanged.
- It holds only if, between every two standing lines, the shorter day's loose lines are no more than the longer day's.
- The count is then max(lines) minus shared, the least any count can say, so it can never exceed the built count. It is all-or-nothing, meets no other rule and needs no size limit.

**Results**
- The five Q1 cases: 6→4, 4→3, 12→7, 9→8, and the BUS case stays 4.
- The host's files: "R-5 six lines" 11→6, "everyday size" 5→3, "S1-1 five lines" 10→6.
- Ten D4530 examples and two D4314 ones are unchanged, including the told cost (RU also retimed, still 4).
- Two runs of 12,000 random traffic lists (seeds 11 and 23; 1–6 lines, 1–5 edits): it decided about 2,450 lists in each and gave fewer than built in 49 and 57. It never gave more, was the same both ways every time, and was always the least.
- The stricter form (as many set-aside lines must come as leave in each place) fixes Q1 as asked but not R-5.

**What could break it**
- A set-aside line pairs with whatever came in its place, so it can read "JET 1100 > TANKER 1200". That is the built in-place pairing.
- It rests on how clock and callsign figures are read. It fired on "S2-1 saved callsigns" (number unchanged at 2), so build it after those mends and re-run.
- Formation-named in-time lines are left to the tests in the trial; the design must decide. I ran only two such cases.
- It does not fix a retime in place (the RU cost), nor a line whose own look-alike is typed elsewhere ("R-1 typed 1500 FT" stays 3).

**Q2 as trialled.** `wordsAdded` accepts any in-order alignment instead of requiring `most[0][0] === shared`.
- Q2 5→4, six lines 11→7, whole-wave "+ In-time" shape 5→4; the VL/RU shape stays 4 but loses its "NEW ORDER".
- Random runs: it decided 66 and 79 lists, almost always the same number with a different list. It gave more than built once in the second run, and in my "two copies typed again" case (4→5).
- `trStep` on Q2 gives three coloured lines, the copy unmarked and two gone dots, which matches the built 5, not A.

**Q3.** Requiring a clock time in `grown` gives 3: "VIP > VIP 11:00 | - > VIP WX | NEW ORDER".

**What I ran** (plain .mjs, bundled with the project's rolldown; no installs, no test runs)
- `r1.mjs`: the host's script, pointed at my folder.
- `t.mjs`: built against my copy, each switch alone and all together, on `q.json`, `ruled.json`, the host's `rulings.json`, `seat1.json`, `seat2.json`, and `--random`.
- `q3.mjs` and `marks.mjs`.
- The copy is `trial/engine/listmatch.ts`, switches off by default. With them off it matched built on all 63 file cases.
- Outputs are the `out-*.txt` files.

**Not checked:** no screen, no in-time random lists, nobody has read the trial code, and the combined switches were only run, not reasoned through (never more than built in the first random run, once in the second).

**Disclosure:** I opened none of the barred files. The host's case files carry tags such as "a person 6" and "asked 3", which are other readers' expected numbers. I used them as cases only.
