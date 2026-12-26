<!-- The two redesigns compared by a fresh Opus (high) for chat 566, 24 Dec 26, word for word. X is Opus's design, Y is Fable's. The host re-ran the deciding examples: all as said. -->

# X beside Y: the comparison

**Two things to weigh first**
- **I probably know who wrote which.** `order.md` was not there when I started, so I listed `D:/raptor-work/566` to look for it. Two folder names there (`snap-opus-final` 00:30, `snap-fable-final` 01:08) carry the same times as `X/proto` and `Y/proto`. That seems to say X is Opus's and Y is Fable's. I opened neither folder. `brief.md` also told me which one is built on a tie. So this read is not fully blind; the verdict rests on the pairs below, which anyone can re-run.
- My expected answers (`reader/expected.md`) were written before I opened either design. I opened `host-results.md` only after my own runs.

## 1. Which is better: X, clearly on correctness, though the gap is small in practice
1. Both give all his worked examples as told to him, number and names.
2. They differ on roughly 1 in 500 of my made-up in-time lists and 1 in 1,000 traffic lists. In nearly all of those, X is the one that follows his answers.
3. His first answer was: a line given extra words in its place is still that line, if that makes fewer changes. Y often misses it when something ordinary sits beside it.
4. Example: VL 07:00, RU 07:00 HOLD becomes VL 07:00 HOLD, VL 08:30. That is 2 changes. X says 2, Y says 3.
5. Y also drops that answer for the whole list if another reworded line was dragged.
6. His second answer was: look-alikes that slip by their gap are no new order. Y still says "new order" when one more look-alike is added at the foot.
7. The cause is that Y settles "which became which" before asking whether there is a new order at all. The ruling has it the other way round.
8. I found no wrong number in X against the ruling's words except in very rare lists: its limit of six, and one departure it states.
9. X has fewer lines of code (442 against 531; today 342), and its page is easier to count by hand.
10. X's weak spot is that a shared remark alone can join two different formations. The ruling's words allow that, and Y does it too in some lists.

## 2. The table

| Heading | X | Y | Evidence |
|---|---|---|---|
| **Right** | 23 of my 23 pairs. Beside my own count, 11 differences in 177,638 pairs, none a fault: 4 are "321" being read as a clock, 7 are X's own question A. | 22 of 23. Beside my own count: 92 numbers one too high (3 or 4 of them the same "321" reading), 27 new orders nobody made, 1 missed. | Ran `run1`, `oracle` |
| **Rules that clash** | 7 rules and one limit. Each answer is one more thing allowed in a single walk down the lists. I broke it only at the limit of six and at "rule 3 asked once". | 5 steps plus 3 second looks; Q1 has two extra conditions, Q2 has three, Q3 has five ranks. I broke it at Q1 with a neighbour, Q1 with another reworded line, and Q2 with Q3. | Ran `diff`, `cases2`, `cases3` |
| **Likelier to break at the next rule** | Less likely: which rule goes first is plain. But the code that remembers what was left over is dense, and few could change it safely. | More likely: the layers read easily, but each is all-or-nothing for the whole list, so one unrelated line switches an answer off. | Judgement, from the breaks above |
| **Smallest** | 442 lines. The page can be counted by hand; "as few as needed" takes some trying. | 531 lines. Q2's conditions are hard to do by hand. Its "whichever line is spare" half acts only on lists the rulings leave open, as its page admits. | Counted, read |
| **Safe** | Same number both ways, never nothing beside a change, every line once, coloured lines agree. | The same. | 15,487 longer lists, 11,533 of them against the marks |
| **Odd data** | Stops only where the project's stored comparison itself stops, as today. | The same. | 26,310 pairs |
| **Speed, 100 lines** | 2 to 94 ms. Slowest: all lines at one time, all reworded. | 2 to 48 ms. Slowest: look-alikes slipped by their gap. | Ran on a busy PC |
| **Says so** | Every example I ran from its page came out as written. Two claims are too narrow: "rule 3 asked once" is called "one fewer" but can be one more, and "57 ms at most" was 94 on a shape of mine. | Every example I ran came out as written. But "292,766 pairs, no fault" rests on a count that states Q1 as the design does, so it could not see that Q1 is narrower than the ruling. | Ran `cases3` |
| **Left for the owner** | A is real and worth asking. B, C and D are fairly put as "leave it". | Its points are real. It owns up to the twin case, but not to the neighbour or all-or-none cases as departures. It is silent on X's question A, though it acts the same way. | Read, ran |

## 3. Every fault found
"Likely" is my judgement. The rates are from made-up days, not real ones.

### Y
1. **A neighbour at the same time spoils Q1.** In-times `VL 07:00, RU 07:00 HOLD` → `VL 07:00 HOLD, VL 08:30`: Y 3, ruling 2.
   - Likely: seldom, but quite typeable, as formations often share a time.
2. **Another reworded line that was dragged switches Q1 off.** Traffic `TANKER 0900, HELO 1000, JET 1100 LOW` → `JET 1100 HOLD, TANKER 0900 WX, HELO 1000, TANKER 1300`: Y 4 with a new order, ruling 3.
   - Likely: seldom.
3. **Twins.** Traffic `TANKER 0900, TANKER 0900, HELO` → `TANKER 0900 WX, TANKER 0900, HELO, TANKER 0930`: Y 3 with a new order, ruling 2. Its page admits this one.
   - Likely: rare.
4. **A new order nobody made.** In-times `VL 10:00, VL 08:00, RU 07:00` → `VL 12:00, VL 10:00, RU 07:00, VL 11:30`: Y 3 with a new order, ruling 3 without one. The number is right.
   - Likely: seldom; about 1 in 4,500 in-time lists.
5. **Lets go a line that has no look-alike.** In-times `RU 08:00, RU 10:00, ST 10:00, RU 08:00` → `RU 10:00, RU 08:00, ST 10:10`: Y says ST was removed and added.
   - Likely: hardly ever.
6. **A change of capitals, or a slash, hides the shared word.** `TANKER 0900, HELO 1000` → `tanker 0900 HOLD, HELO 1000, TANKER 1100`: Y 3 with a new order, 2 wanted. `TANKER/HOLD` does the same.
   - Likely: seldom.
7. **A dash or a line's own number counts as "a word kept".** `TANKER - 0900, HELO` → `JET - 0900, HELO, TANKER - 1100`: Y says TANKER became JET.
   - Likely: seldom.

**Can they be mended without a new rule?** 6 and 7 yes, by copying how X reads a word. 4 and 5 probably, by asking Q2 before Q3. 1, 2 and 3 need Q1 to choose which lines it takes, which in effect is X's walk. I tried none of these.

### X
1. **The limit of six.** Eight in-times each given a word, and one VL added: X 10 with a new order, 9 wanted (Y gives 9). Formation-linked lines count towards the six, so one added line is enough once seven or more formations are reworded together. Its page states the limit but calls it "never seen".
   - Likely: rare; it needs seven or more formations reworded in one edit.
   - Mend: raising the limit to 14 made 7 and 8 right, but 12 formations took about 300 ms, so some limit has a reason.
2. **"Rule 3 asked once".** `RU 08:20, RU 06:00 BRIEF, RU STEP` → `RU 08:20, RU, VL 06:00 BRIEF, RU 07:00 BRIEF`: X 4 with a new order; the row read strictly gives 3 (Y 3). On other lists the same choice gives one fewer.
   - Likely: hardly ever.
   - Mend: correct the sentence on the page.
3. **Joins two formations by a shared remark.** `RU 07:00 WX, ST 07:00` → `ST 07:00 WX, RU 06:00 WX`: X 2, "RU 07:00 WX became ST 07:00 WX". A person would say 3 with a new order, as Y does. The row's words ("keep at least one word", "fewer changes") give X's answer, so this is not a breach. Y also joins strangers in `VL 07:00 WX, RU 08:00` → `HK 07:00 WX, RU 08:00, VL 09:00 WX`.
   - Likely: seldom, but it reads oddly. X's page does not raise it, and it deserves one line there.
   - Mend: only by a new rule, so it is his to decide.
4. **Names only, number right.** With two reworded lines where only one is needed, the other is named as retimed. `ST 10:00, RU 07:00` → `ST 10:00 STEP, RU 07:00 WX, RU 08:00, ST 08:30`: X says "RU 07:00 became RU 08:00, RU 07:00 WX added"; Y names it better.
   - Likely: seldom. The row allows it ("where it does not make fewer changes, the two tests decide").

### Both the same: X's question A
- `TANKER 0900, TANKER 1000` → `BUS, TANKER 1000, TANKER 1100` gives 3 with a new order, though 2 tells it.
- X offers "the same number or fewer" as a one-sign change. I tried it on a copy: it works, and the number is the same both ways.
- **It is not free, and X's page does not say so.** It also hides real drags: `ST 07:00, RU 10:00, RU 06:00` → `RU 05:50, RU 10:00` becomes "ST 07:00 became RU 05:50, RU 06:00 removed".
- So leave X as built and put it to him with both examples.

## 4. What X should take from Y
Nothing. The one tempting piece is Y's naming in X's fault 4. It would mean a second way of choosing reworded lines, and the names, both-ways and tie checks would all have to be proved again. The number would not change.

## 5. What I did not check
- The project's tests, build, type check or any screen. Neither page's test results or break-on-purpose tables were re-run.
- Chat 560's reader, and the claims both make about it.
- VIPER 101 / 102: only for safety both ways, not judged against my own count. The host's table shows about 370 differences for each design there; I did not go through them.
- My own count covers starting lists of up to 4 lines (5 after edits) and checks the number and the new order, not every name. Names were judged by eye on the pairs I read.
- Lines with no time, heights and signs were only in the longer random lists, for safety, not counted against the rulings.
- How often any of this is really typed: no real data exists.

Everything is in `D:/raptor-work/566/compare/reader/`: `notes.md`, `expected.md`, `cases1.txt` to `cases3.txt`, `oracle.ts`, `diff.ts`, `robust.ts`, and results in `out/`. `xA/` is my trial copy of X. Nothing in the project was changed.
