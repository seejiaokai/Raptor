<!-- Seat 1, a fresh Fable (high), 24 Dec 26, word for word. -->

READ REPORT, SEAT 1 — [DRAFT-COUNT-HANDOVER] step 1, the matching redesigned

Who and what
- Model: Fable 5.2 (claude-fable-5-2), a fresh reader; thinking level as the host set it.
- Copy: D:/raptor-work/566/read-seat1, commit b84a113bfb. Scratch: D:/raptor-work/566/read-seat1/scratch-seat1 (notes.md there holds my running record).
- Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching redesigned (chat 566, 24 Dec 26)", last heading "Your copy".
- Withheld material: I opened none. I met only file NAMES of this step's designs (in the D4314 and D4470 rows, and in design.md §2.2b, which points to `2026-12-22-draft-count-step1-matching-design-chosen.md`). No HANDOFF block, design, read, builder's report or other reader's report was opened.
- No existing file was changed (git status in the copy shows only my `zz-*` files and the scratch folder).

F1 to F6
- F1 FIXED. `VL 06:00, RU 07:00` to `VL 06:00 WX, RU 07:00, VL 07:30` is 2: "VL 06:00 became VL 06:00 WX", "VL 07:30 added"; both ways, in-times and traffic. One limit of it is reached far more easily than the rule page says: finding 1.
- F2 FIXED. `TANKER 0900, 1000, 1100` to `1000, 1100, 1200` is 2, "0900 removed", "1200 added", no new order. Two gaps is 3 with a new order.
- F3 FIXED. The TANKER case is 4, each ten minutes later, and the new order. The SQ case says SQ 322 1000 became SQ 322 1010.
- F4 FIXED. `1.0900 TANKER` is line 1 at 0900; `HELO 5.540 MHZ` and `HELO ALT 1.500` hold no time. On 400,000 made-up lines the old and new readers differ only on a clock standing right after figures and a point.
- F5 FIXED. The VIPER case is 3 (before the patch 2). Seen only where a callsign's number reads as a clock (VIPER 101 / 102).
- F6 FIXED. An empty note (null or undefined) and a line that is an object with its own `toString` threw before and are counted now, both ways.
- Not touched, as required: `reporting.ts` differs only in the `lineWords` block; `lineClocks`, `intimeFold`, `intimeTime` and `parseReportingLines` gave identical answers before and after on 400,000 lines; `lineup.ts`, `trafficmarks.ts`, `canonical.ts` are not in the patch.

FINDINGS, worst first

1. The "six wordings" limit of Q1 is used up by lines nobody reworded, so F1's own fault comes back on a busy list. Low to medium. Ran it: yes. Sure: yes.
- The two days (in-times, formations VL RU ST BM HK ZZ XX YY). Earlier: `VL IN TIME 0600, RU IN TIME 0630, ST IN TIME 0700, BM IN TIME 0730, HK IN TIME 0800, ZZ IN TIME 0830, XX IN TIME 1000, YY IN TIME 1100`. Later: each of the first six half an hour later (0630 … 0900), then `XX IN TIME 1000 WX, YY IN TIME 1100, XX IN TIME 1200`.
- It gives 9 with a new order: six retimed, "XX IN TIME 1000 became XX IN TIME 1200", "XX IN TIME 1000 WX added", new order.
- Asked: 8, no new order: six retimed, "XX IN TIME 1000 became XX IN TIME 1000 WX", "XX IN TIME 1200 added" (D4470, his Q1: fewer changes, "no longer … a new order nobody made").
- With five lines slipping it is right (7); with six or seven it is wrong. The same with seven traffic lines `SQA TANKER 0600 …`, and with three pairs of lines that changed times with each other and share a word (`VL STEP 0600 / RU STEP 0630` swapped, twice more).
- Cause: `listmatch.ts`, `sameLines`. `touched` takes the wording of ANY two loose lines with equal clock times and one common word. "IN", "TIME", "STEP", "TANKER" are such words, so a line that slipped onto its neighbour's old time counts as "reworded in place". Then `touched.size <= MOST` (6) switches the whole Q1 walk off.
- The rule page lists "Q1 above six wordings" as left out, "never seen". The cost is as it says (the number before the patch, one too many, a false new order). The likelihood is not: it needs no reworded lines at all, only six lines that slip by their spacing or swap times.
- Would a scheduler type it: seldom, but yes. A list of eight or more lines with a shared word, a wave moved one slot, and one line given a word with its look-alike typed lower down. No worse than before the patch.
- Failing test: `raptor-port/src/engine/zz-s1-find.test.ts` (3 of 4 fail; the 5-line case passes).
- A mend I tried in a copy (`zz-fix-listmatch.ts`, written by `scratch-seat1/fix.mjs`): above the limit, ask Q1 of each group of wordings joined by a reworded pair, never more than six at once, instead of not at all. A wording not remembered is left as the tests leave it, so any way found is one the rules allow. With it my test passes 4 of 4, their `units-match` (476), `listmatch` (16) and `units-count` (11) still pass, and my own count finds nothing new. It does not help where one group itself is over six.

2. The count is slow on long lists, in a shape the rule page's cost table does not name. Low. Measured, not written as a test.
- Lists where every line got a word and a look-alike of each is typed below a line that stood: 21 and 25 lines 30 ms; 31 and 37 lines 0.1 s; 61 and 73 lines 0.7 s; 101 and 121 lines 2.5 to 4 s. Before the patch 3 to 25 ms.
- Cause: `listmatch.ts`, `walk`. Up to six wordings, the Q1 asking remembers 3 to the power of its figures at each step (25,516 places at 31 lines). Above six, the Q2 asking (`slip`) remembers one place for each count owed of each wording (1,040,505 places at 101 lines).
- Random lists of 12 to 40 lines: mean 1 to 2 ms, worst 20 ms. So a real wave is safe today; the page names only "1,500 identical lines".
- Fix: Q2 never moves the number, so it can be capped as Q1 is (above a set number of places, say the new order).
- Would a scheduler type it: not at these lengths.

Not findings: where two rules meet, as the row or a test has it (for the host to weigh against his caution)
- a. Q2 does not look at the times. `TANKER 0600, 0700, 0800` to `TANKER 0750, 0600, 0700` (last line dragged up and retimed) now says "0800 removed, 0750 added"; before, "0800 became 0750, new order". Both 2. The bold rule says "slip by exactly the gap"; the code follows the row's reading "only look-alikes passed each other and the number is the same".
- b. Rule 5 meets rule 7. `TANKER 0900, TANKER 1000, HELO 0900, HELO 1000` to `TANKER 1000, TANKER 1100, HELO 1000, HELO 1100` says "TANKER 0900 removed, HELO 0900 became TANKER 1100, HELO 1100 added", no new order, 3. Rule 5's own words ("each one removed and one added") would give 4, so a new order with both lines retimed, also 3. Their test "Q2 two wordings slip" pins the first, and the Traffic window colours the same lines. About 1 to 2 in 100 lists that Q2 decides.
- c. Next to F1: `VL 06:00` to `VL 06:00 WX, VL 07:30` (nothing between) says "VL 06:00 became VL 07:30, VL 06:00 WX added". 2 either way; by the row ("where it does not make fewer, the tests decide"), and pinned by a test.
- d. "A word kept" includes IN and TIME, so `VL IN TIME 0600, ST 0800` to `RU IN TIME 0600, ST 0800, VL IN TIME 0700` is 2, "VL … became RU …". By the reading.
- e. In a new order the lines come out look-alikes first, then lines known by formation, not in list order (196 of 432,830 lists differ from before only in this).

Where the sources differ
- The rule page against D4470's row: the three departures the page lists itself (rule 3 asked once before Q1; rule 5 lets go as few as must and then compares; "whole numbers as typed" read as the same clock time).
- Mine to add: remark b (the page's rule 5 against its rule 7) and remark a (the bold Q2 rule against its reading).
- design.md §2.2a item 7 agrees with both.

There before, not worsened or newly reached
- Which of two identical lines stood is the lineup's, so once in about 270,000 lists the lines named cross a standing line with no new order; number right; the same before the patch.
- About 2 in 10,000 lists name lines that are not the most alike way; the lineup's own D3336 order; the same before.
- A callsign that is an object with its own `toString` stops the stored comparison itself (`canonicalDiff`), before the count.
- Two different objects that both read "[object Object]" count as one line that stood.

What I checked and found sound
- My own count (`zz-s1-oracle.ts`), written from the rows and the rule page, tries every way. Lines come from parts with a reader of my own (`zz-s1-gen.ts`).
- Against `unitsOf`, both ways, on 599,220 different lists in six styles (FL and FT formations, VIPER 101 / 102, numbered lines, frequencies, heights, copies, slips, drags, dense look-alikes): the number and the new-order word agree on every one; no number differs the other way round. About 1 list in 4 held two or more rules at once; Q1 decided about 4,800, Q2 about 5,600.
- Lines named: in order they are a story my count allows, bar the lineup case above; in a new order the look-alikes named are always among the nearest by times kept, then minutes. Every line has one box at its list's address; no line is said twice, none unchanged.
- Two waves that change places, and two waves alike: 60,864 lists, no fault.
- Files rebuilt as before the patch (`scratch-seat1/old`) and compared whole on 432,830 changed lists: 423,158 the same; F1 3,006; F2 3,464; F3 2,116; F4 738; F5 136 (116 the same number, 8 one more as F5 intends, 12 in my other styles); 16 F5 with F1 or F2; 196 the same lines in another order; unexplained 0. F6: 6 hand cases.
- Crew, notes, Ground, sims, duty, plain-word lines (their own day source, about 78,000 different pairs of days): every other line identical to before, in order; item, jump, keys and the order box unchanged; no stored entry without a line; never "nothing" beside a stored change.
- The traffic count against the Traffic window's marks on lists holding Q1 and Q2 (their own marks test cannot make either): coloured lines always the same, never fewer removed lines than dots.
- Tests run, one file a command, all pass: units 120, units-match 476, units-count 11, listmatch 16, pendunits 22, trafficmarks 45, intimes 206, canonical 6, canonical.wire 4, state/inputcount 66.
- Do the tests bite: I broke a copy of `listmatch.ts` 16 ways (Q1 off, Q2 off, Q1 at an equal number, each of Q3's three ranks, the six limit, F5 the old way, and so on). Every one failed at least one of their tests. Five were caught only by a hand case in `units-match`, not by the random run.
- The 11 changed expectations each say what they expected before and name D4470.

Tidiness, changed lines only
- `units-match.test.ts`: two bounds were loosened from an exact 0 to "fewer than 1,000"; the real figures are 20 and 126.
- `units.ts` `formationsNamed`: the new note says the reader "may give a line more than one reading". `parseReportingLines` gives exactly one per line, so the per-index sets do what the old map did; the note describes something that cannot happen today.
- `reporting.ts`: `clocklessWords` is now read only by tests.
- `listmatch.ts` `walk`: three quantities packed into one price (pairs let go × LINE², lines × LINE, Q1 pairs × 1) and states kept as strings parsed back with `parseInt`; correct, but the hardest part to follow. In Q3, `NEVER` is declared inside the loop, and the three ranks packed into one number lose exactness beyond about 500 look-alikes (hand-made only).
- `count.ts` sits among the engine files without a test name; its `memo` map never empties (tests only).

Files are in D:/raptor-work/566/read-seat1
- scratch-seat1/notes.md
- raptor-port/src/engine/zz-s1-find.test.ts
- raptor-port/src/engine/zz-s1-oracle.ts
- raptor-port/src/engine/zz-s1-gen.ts
- raptor-port/src/engine/zz-s1-fuzz.ts
- raptor-port/src/engine/zz-s1-cmp.ts
- raptor-port/src/engine/zz-fix-listmatch.ts
- scratch-seat1/fix.mjs
- scratch-seat1/mutate.mjs
