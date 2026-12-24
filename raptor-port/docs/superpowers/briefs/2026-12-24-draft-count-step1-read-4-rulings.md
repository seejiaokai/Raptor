<!-- The mend for D4531, the blind reader of his rulings and the tests (Opus 5.6, high), 24 Dec 26, word for word. -->

OPENING
Model: Claude Opus 5.6 (claude-opus-5-6), thinking high. Copy: D:/raptor-work/573/fix-opus, said to be an export of ca4b12d5db (it holds no .git, so I could not confirm the commit). Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend for D4531 (chat 573, 24 Dec 26)", last heading "Your copy".
Withheld: I opened no job block, design, order or other reader's report. My session's own start text showed five commit titles on this branch (the mend built, its three reads started). Nothing more.

DOES 1B STAY OR GO? IT STAYS.
I found no day where 1B counts wrongly by his ruling and the code before counted right.
Evidence:
- A simulated scheduler made edits whose true number I knew: words added, typed over, added, typed again, retimed, deleted, in-times dragged. I ran this on seven sets, about 360,000 different pairs of days: bare lines, the app's in-time wording, slashed traffic, traffic with a start and end time, lists of up to 7. Each was compared with the code as it was before the patch.
- Three of the sets were broken down by cause (about 153,000 pairs). In 301 of them nothing was deleted and 1B made the number fall to the true one.
- In 49 pairs a line was deleted and another line then stood in its place. 1B says one fewer there. That is the case told to him: TANKER 0900, JET 1100 made TANKER 0900 WX, TANKER 1200 is 2. It counts as he ruled.
- In 4 pairs, all in-times, a line was dragged, reworded and retimed. That is limit 5 of the rule page. A traffic line cannot be dragged. A dragged in-time still naming its formation is never "like nothing", so this limit is all but out of reach in real use.
- 1B raised no number.
What 1B does break is a name, not a number (finding 2). It has a small fix and is no reason to take 1B out.

F1 TO F6
- F1 (1B): done, but broke something else: which line is said to have become which (finding 2).
- F2 (2A): done. TBC on three with the first typed again is 4, and with the first two typed again is 5. On 39,391 further days the count said more than the two tests alone on only 3, and all 3 were 2A.
- F3 (callsigns): done. In reporting.ts only lineWords changes. The box, crew rest and the reader are untouched.
- F4 (numbers): done, but broke something else (finding 1).
- F5 (independent count): done. On 30,349 days of mine it agrees with the app's count on number and new order. It shares two blind spots with the code (findings 1 and 2).
- F6 (tests): mostly done. Every changed expected value names its ruling, no bar was lowered and the three gaps are closed. New gaps are in finding 3.
None of the functions or files listed as not to be touched is in the patch.

FINDINGS

1. A word added after a time window is no longer a word added when the text before the window ends in a figure. This is new with F4.
- Days: 1 X KC135 0900H - 1000H | HELO 500 FT 1100H, made 1 X KC135 0900H - 1000H 4 PAX | HELO 500 FT 1100H | 1 X KC135 1200H - 1300H.
- Gives 3: "KC135 0900H - 1000H became 1200H - 1300H", "0900H - 1000H 4 PAX added", and a new order nobody made.
- Asked for: 2, as before the patch: KC135 given 4 PAX, and the 1200H line added (D4531 Q1, words added).
- The same happens with:
  - JET FL240 0900H - 1000H plus 2 SHIPS
  - TANKER TEXACO 1 0900-1000 plus 2 SHIPS
  - VIPER 1 0900H-1000H plus 500 FT
  - 0900 TO 1000 as the window
  - 1 X KC135 0900H - 4 PAX, a dash typed by hand
- Cause: listmatch.ts, RANGED and spoken. lineWords takes the two times out and leaves their dash, so "KC135 - 4 PAX" is read as the range KC135-4. The dash belonged to the times.
- Not covered by limit 10 of the rule page, which speaks only of a dash typed after a name.
- Fix: do not let a range join across a place where a clock time stood. I tried it. lineWords also gives back the line with each clock replaced by " | ", and Q1's words are read from that. The TEXACO, FL240, G550, VIPER 1 and "- 2 SHIPS" cases then give 2, and the listmatch, units-match and units-wordings tests pass. The one failure is a test that compares lineWords' whole answer, which gained a field, so give it back separately. A dash with no time beside it (0900H - TANKER TEXACO 1 - 2 SHIPS) still joins, which is limit 10.
- Failing test, a row for the last table of units-match.test.ts: 'traffic', the two days above, '1 X KC135 0900H - 1000H > 1 X KC135 0900H - 1000H 4 PAX | ∅ > 1 X KC135 1200H - 1300H'.
- Certain; run. A scheduler would type it: many aircraft types end in a figure (KC135, G550, F16, AH64). It needs a line without slashes round the time and a look-alike typed on the same day. Lines written with " / " all through are safe. In 58,158 simulated traffic pairs with a start and end time, 9 went from right to wrong, and the 6 printed were all this.

2. With 1B, a line typed over can be paired with a copy of another line, and what was really typed over it is called new. The number is right.
- Days: 1 X G550 / D15HOH / FL240 / 1300H - 1715H | 1 X KC135 / D15HOH / FL240 / 0900H - 1000H, made HELO 500 FT 0900H | the KC135 line | the KC135 line again at the foot.
- Gives 2: "G550 became KC135" and "HELO added".
- Asked for, and given before the patch: 2, "G550 became HELO" and "KC135 added".
- An in-time version: VL in at 06:00 typed over as BM STEP 05:30, and "+ In-time" adding the whole-wave line a second time. It says VL's line became the whole-wave line.
- Rulings: D3336 first takes the lineup with the fewest new lines above an old line, since lines are added at the foot. The brief also says which equal copy stood is left to the lineup. Here Q1 takes a copy away from it.
- Cause: listmatch.ts, wordsAdded. It hands back a place for the typed-over line, chosen by likeness alone.
- Fix, tried: in the last loop push the place only where `!over?.[i] || tied.some(Boolean)`, so the lineup pairs the line in its gap as the traffic marks do. On 47,694 days no number or new order moved. The names changed on 32, each to exactly what they were before the patch. All 565 units-match tests pass, and the wordings tests pass.
  - The three expectations this patch changed in listmatch.test.ts fail under the fix. In my first try, which left out every typed-over place, each came out at its old value, so those three changes should not be needed.
  - Leaving out every typed-over place is wrong with 2A. A list holding both 2A and this case keeps the built naming.
- Failing test: a row with the two days above and '1 X G550 / D15HOH / FL240 / 1300H - 1715H > HELO 500 FT 0900H | ∅ > 1 X KC135 / D15HOH / FL240 / 0900H - 1000H'.
- Certain; run. A scheduler would type it now and then: it needs an exact second copy of a line. count.ts does not catch it, since it too picks by likeness.

3. Tests: breaks that move a number and that no test catches.
Method: 71 breaks in the patch's lines. The four files listmatch, units-match, units-wordings and units-count were run on each under plain node. Of units-count I left out the three random sets named people, ground and everything. 21 breaks passed.
- Move a number, and a scheduler could type it:
  - a range joined by a tight slash (JET FL240/260)
  - a range joined by TO
  - a range joined by a dash other than the plain one
  - Rows to add: JET FL240 0900H | TANKER 1000H made JET FL240/260 0900H | TANKER 1000H | JET FL240 1100H is 3 with a new order. The same with TO and with a long dash.
- Move a number only on lists full of near-copies nobody types:
  - "bound" with < for <=
  - every copy bound to the last one
  - "given" counting any copy as the last
  - "tied" asking for words added only, not a mark
- Name another line only: "bound" not asked in the choice (1 day in 56,766); "given" counting copies above too (37 days).
- Change nothing on 56,766 days:
  - a slash joined with spaces
  - a range from a digit to anything
  - words joined at a dash before letters
  - only one join in a number
  - copies below counted from the line itself
  - "bound" not asked of a placed line
  - stood lines weighed by likeness
  - the choice worked out in plain reverse order
  - the same reading not asked in 1B's "like"
  - backwards likeness not turned round
  - the saved callsign not trimmed
  - every formation handed to the reader twice
  - one place more off a callsign's letter
- Caught: 1B out, 2A out, 3A out, formations not asked, times not asked, callsigns not handed on, the letter after a callsign, comma, point and dash.

EXPECTED VALUES CHANGED (D4503)
None was weakened, skipped or removed.
- listmatch.test.ts, three, D4531 1B: [] to [[0,0]]; [[0,0]] to [[0,0],[1,1]]; [[1,2]] to [[0,0],[1,2]]. Allowed, but not needed if finding 2 is fixed.
- units-match.test.ts:
  - three lines changed in their places, 5 to 3, 1B
  - words of the in-time below typed on the one above, 3 to 2, 1B
  - one reworded and dragged past, 4 with a new order to 3 without, 1B. True to the row, which names this very list.
  - the line typed again exactly below, 2 with a new order to 2 without, 2A
- units-count.test.ts: the "adds up" check is looser, and only where Q1 decided. It says so, names 2A, and has its own test that a line that stood cannot be said as removed and added. Fair, since the lines named are also checked whole. The tallies did not change.
Could the random tests pass whatever the code does?
- units-count: no. With 1B out, three of its random sets fail. With "bound" out three fail, and with "tied" out one fails.
- units-wordings (the new wording as the box saves it): in part, by design. It only asks that every wording gives the same number, so it passes with 1B out. It does catch a saved callsign that names no formation.
- No random set reaches a number with a comma; only the table rows hold that.

HIS WORDS AGAINST THE PAGE AND THE CODE
- I found no clash between the row of D4531 and the rule page on which line is which.
- Stricter than his bare words, by readings in the row: an in-time naming the same formation counts as "like", and a line that may itself have been given words is never what a typed-over line became.
- The rule page should also state the left-over dash of finding 1, unless it is fixed.
- 500 FT made 1,500 FT with a 500 FT line typed below now says 3 with a new order, where a person would say 2. That is as ruled: the look-alike keeps 1B out.
- An in-time naming VIPER 101 now counts as one naming VL does, so some days say one more than before. That is right by D4531.

SIGNING FOR A CHANGE NOT SHOWN
No. I found no changed list with no line said, and no number that differs the other way round. Finding 2 shows every changed text but ties two of them wrongly. Nothing is saved by this code, so no work can be lost.

SPEED
For the new and the old code together, both ways round:
- 100 lines all alike, all retimed, all given a word, shuffled, or typed again: 14 to 142 ms.
- 100 reworded with one fewer on the other day: 545 ms.
- 100 typed over with 100 more added: 456 ms.
- Twelve formations each reworded with one line added: 7 to 15 ms.
The new code is no slower than the old over 116,281 pairs. I did not time one whole full day.

CHECKED AND SOUND
His 1B, 2A and 3A examples, blank rows filled, H/O and L after a callsign, saved callsigns, and VIPER 101 in traffic. Under the real test runner, listmatch 17, units-match 565, units-wordings 2, units-count 12 and units 120 all pass.

THERE BEFORE, NOT THIS CHANGE'S
- units.test.ts, "D4309 both wave lists agree with a direct count": timed out once at 25.7 s against its 20 s limit while the PC was busy, then passed on a second run. It could fail a gate on a loaded machine.

TIDINESS, CHANGED LINES ONLY
- wordsAdded: "!bound(i, j)" in `here` is not needed; its own comment says so.
- wordsAdded: the sort of `on`, and most of the two-line comment on it, are not needed. Every step goes one line down the longer day, so the reverse order is enough.
- kin: "a[i] === b[j]" is already covered by the same words.
- formationsNamed: the saved callsign is worked out three times over. Handing the reader every row under both names, with no filter, gives the same answer.
- The comment above wordsAdded runs to over 40 lines and says the rule of `tied` twice, there and beside the code.

I removed my throwaway zz- files. My scripts and outputs are in D:/raptor-work/573/fix-opus/scratch-opus. No existing file was changed.
