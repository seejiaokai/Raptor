## X against Y, item by item

I read both folders whole, the brief they were given, the first design and its three reads. I checked the claims that decide a score in the code on the branch.

**1. The reads' findings (Astra 1–10 and its closing notes, Opus 1–11, Fable 1–12 and "Simpler")**
- **X: all accounted for, none left open or handled wrongly.** These drop with D4074, each with a correct reason: Astra 2 and 3, Opus 1 and 3, the hidden-change part of Opus 7, Fable 3, 4 and 11b. Where the reads disagreed, X says which side it took and why (`findings.md`, top). It fixes Fable 11's seat case with its own rule, because Fable's wording would have broken a plain replacement.
- **Y: all accounted for, none left open or handled wrongly.** It drops the same set for the same reason. It declines Fable "Simpler 2" with a correct reason (nothing built ahead of his answer).
- One gap that is not a missed finding. X took Opus 8's suggestion literally: its checker reuses the Undo writer's way of finding a change's days. That carries the blind spots shown in item 3.

**2. D4074 held throughout**
- **X: held.** Its §3.6 is dropped whole, and its proof §7.1 point 5 states it. In the cases, 13, 18, 27, 29 and 31 all keep Hex's change counting. Its own deletion of a row settles nothing (§7.3, T-S6).
- **Y: held.** §3.1 says "A later edit of yours does no filtering", and §3.3 says your own addition or deletion is never a folding root. Its cases 28, 30 and 31 agree. One small slip: case 27 says Saber "replaces him with Viper", where the ruling's example has her adding Viper. Its §1 states the ruling correctly.

**3. Hidden changes (the day differs and its heading reads nothing)**
- **(a) A Logic-page change that empties a day's sign-off boxes: both miss it.**
  - In the code, `publish.ts` ties each signature to the Logic page's OIL values (`orv`, checked by `oilRvBoundOk`), so a Logic change can empty the boxes.
  - Logic-page changes write no history line (comment at `changelines.ts` ~724).
  - X §3.7 says the change that empties the boxes "is what counts", but that change has no line, and X's checker gives it no day.
  - Y §3.7 is the same ("a later edit … adds its own details"), and Y's plan T-W explicitly exempts "non-day settings".
- **(b) A saved plan renamed or deleted: both catch it** (X W13–W14, Y W12–W13).
- **(c) A line written after its command returns, in the same turn: both handle it.**
  - X's checker waits for the held lines to be written (`elogFlush()`, plan 1a.2).
  - Y covers "held or deferred writes" (T-W) and requires lines to be written "inside the successful command or its latched effect".
- **(d) The whole-suite "every change writes a line" check: X misses, Y catches.**
  - X's `daysOfChanges` is lifted from `logReversed`. That loop gives no day to the day's book record (`sched.book`: sign-offs, saved plans, publish state) or to the calendar's day title (`plan` records starting `dm:`). It handles only notes (`pp:`). So X's checker cannot see a book or title change that writes no line.
  - X also writes no line for the day title. I confirmed `setDayRemark` (`plan.ts`) writes none; `changeLinesFor` handles notes only.
  - Y's checker works out its own list of what changed, naming "day records, masks, draft book and signatures … calendar notes and remarks", and says "Do not exempt … an entire book". Y adds W15 for the day title.
- **(e) A man moved between days, read in the week's count: no hidden case in either, but each has a hole.**
  - X names the missing arrival line on the week's cross-day drag (W12; it is [DRAFT-COUNT-PREEXISTING] (5), reproduced by chat 380). X's plan does not say whether the week's pairing stays within one day, so the week may read 1 or 2. Never nothing.
  - Y is explicit that pairing is same-day only and the week keeps both ends, which reads 2. But Y never names the W12 missing line. Only its general checker would find it.
- **Others.**
  - Y found two more silent changes, both real (`noteLines` compares only the set of people; `movePuckPerson` and `movePlanSection` write nothing): reordering the people on a calendar note (W16) and reordering a day's notes (W17). X's checker would probably flag these through the note's day, but X does not name them.
  - Y's W14 (`addLine`) is reachable only from test scripts, not from any button. Harmless.

**4. A count "Mark all as seen" cannot clear: none in either.** X §7.2 and Y §7.2 both prove it without settling. Both use the same day test for the count and the NEW mark, and both mark every listed unseen line, including Undo lines with no change under them.

**5. The build order**
- **X: sound and step by step.** Five steps, each green.
  - I confirmed X's check that the old count reads a keyless `order:` line as no change (`changesmodel.ts` ~726–744). The marks that would disturb the old count wait for step 3, as they should.
  - The saved copy of the sign-off boxes goes with its reader. The input-day helpers stay.
  - I confirmed X's claim that nothing outside `changesmodel.ts` reads the plain count.
  - Every test carries its expected result on today's code: "red" or "check".
  - Weak spot: step 2's "red first" is only "the file fails to import", and X admits it.
- **Y: green, but one huge step.**
  - Step 1 runs only in a throwaway copy, and step 4 is a single changeover "No intermediate commit … between A and D": W1–W17, the Undo writer, the readers, the removals and every test rewrite together.
  - "If a gate requires a production consumer, land 2–4 together" can merge it further.
  - Y's red-first rule is stricter: run on today's code, with deliberate failing controls.

**6. Nothing built ahead of his answers; rulings and readings kept apart; questions fair**
- **X: better on the questions and on keeping readings apart.**
  - Q1 and Q2 are not built (no switch, a "to do" test each).
  - §10 has a rulings table, then 15 numbered readings marked as the agent's. Code claims are marked checked or not checked.
  - Six questions, each with "When it happens", a worked example, and choices A and B, each with its cost.
  - Small fault: its plan builds the new lines with placeholder words in step 1, before his look, which D1625 wants first. It does show them before the pull request's look.
- **Y: stricter on his look, weaker on the rest.**
  - Same off switches. It holds every visible addition until his look ("Never ship a quoted placeholder").
  - It asks more readings as questions: 12, including the OG tag, a new wave and a crowd replacement.
  - Its §10 readings are one loose paragraph.
  - Most questions are one recommendation with little or no cost for the other choice (Q5, Q9, Q11 give no option B).

**7. Buildable by another model from the plan alone**
- **X: clearly.** Exact files, function signatures, the address strings, the memo key, line anchors, a numbered test table with expected numbers, and a file-by-file list of which old tests flip.
- **Y: weak.** Terse instructions the builder must interpret ("Use typed tuples or unambiguous encoded parts", "Extend the in-memory step → unit record … compact intervals"). Address strings are mostly unspecified, and the test families (T-W, T-U, T-M…) are not listed one by one.

**8. Simpler**
- **X: about right.** One union-find, a per-seat counter, and the Undo writer widened by adding each line's other dates.
- **Y: more than the rule needs in places.**
  - It keeps each change's exact dates per squadron in memory for the Undo writer.
  - It adds queues and heaps to pair moves.
  - It spends a long paragraph on how signatures would be traced through saved plans if he picks "1" in Q2, which is not built.
  - Its extra history lines (W15–W17) are needed, though.

## Totals

| Item | X | Y |
|---|---|---|
| 1 Findings left open or wrong | 0 | 0 |
| 2 D4074 held | Yes | Yes |
| 3 Named traps caught (a–e) | b, c, e — misses a and d | b, c, d — misses a; e only through its general checker |
| 3 Other silent changes found | W12, the cross-day drag (real) | W15–W17 (real), W14 (test scripts only) |
| 4 Stuck count | None | None |
| 5 Build order | Sound, step by step, checked | Green, but one giant changeover |
| 6 Answers, readings, questions | Better separated, fairer questions; builds lines before his look | Holds lines for his look; looser readings, thinner questions |
| 7 Buildable from plan alone | Clearly | Weak |
| 8 Simpler | About right | More than needed in places |

## Verdict: X clearly better

X can be built from the plan alone, steps through the build in green, checked pieces, and keeps his rulings, its readings and the questions apart, each question fair to both choices. Y's real edge is the hidden-change net: its checker covers the day's book and title, and it found three more silent writers.

That one item is close, and it matters on high-risk work. Before building, X should take Y's way of finding a change's days (book and title included) and Y's W15–W17. Both designs still miss the Logic-page change that empties the sign-off boxes.