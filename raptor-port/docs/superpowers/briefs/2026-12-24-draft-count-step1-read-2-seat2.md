<!-- The mend, seat 2, a fresh Opus (high), 24 Dec 26, word for word. -->

READ REPORT, seat 2: the mend after the blind reads, [DRAFT-COUNT-HANDOVER] step 1

Model: Opus 5.6 (claude-opus-5-6). Copy: D:/raptor-work/566/fixread-seat2, commit 0dd0e87a12 (as the brief gives it; the copy is an export with no git history).
Brief, first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend after the blind reads (chat 566, 24 Dec 26)". Last heading: "Your copy".
Withheld things: I opened none of the files. The commit titles were shown to me at start-up (they say there were readers' finds, a mended design and a build order, no content). No existing file was changed.

F1 TO F6
F1 fixed for the cases it names (3, 3 and 2, in every wording, both ways). The class is not closed: a line of one crew can still be said to become another crew's, see finding 1.
F2 fixed (8 and 8, no new order, in the bare and the full wording), but broke something else: the new limit bites on lists the old one counted right, see finding 2.
F3 fixed (4, both ways).
F4 fixed (0900 became 0930, 3 with a new order, both ways).
F5 fixed. The brief's shape (12 wordings of 5, 61 to 73 lines) took 957 and 703 ms before the patch, and takes 99 ms on the first run and 43 ms after. Its test does not hold it, see finding 3.
F6 fixed. The wordings test fails on the code from before the patch, on both lists.

FINDINGS, worst first

1. Where one line's words hold all of another's, a move plus a slip is still said as rewordings, and a line of one crew "becomes" another crew's. The rule page's limit (a) admits only two lines that change times. It reaches further.
   a) In-times, VL, RU and the whole wave, the whole-wave line moved to the top while the times stay with their places:
      0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0630H: … RU … | 0700H: FIRST WAVE IN TIME + WX/NOTAMS
      becomes 0600H: (whole wave) | 0630H: … VL … | 0700H: … RU …
      Given: 3, no order: "VL 0600 became the whole wave 0600", "RU 0630 became VL 0630", "the whole wave 0700 became RU 0700".
      Asked: 4: three new times and the new order. That is D4470's first example ("Drag ST to the top, change VL and RU": 3, the order and two times), and it is what the code gives with ST in place of the whole wave (4 with a new order). With one more crew in the list (four lines) it gives 5 with a new order.
      The page says "a VL line never 'becomes' an RU line". Here it does, and neither's words hold the other's.
   b) Two lines, each half an hour later and changed over: 0600 whole wave | 0630 RU becomes 0700 RU | 0630 whole wave.
      Given: 2, "RU 0630 became the whole wave 0630" and "the whole wave 0600 became RU 0700". Asked: 3. They did not exchange times; one line only landed on the other's old time.
      Traffic does the same: TANKER 0900H | TANKER TEXACO 1000H to TANKER TEXACO 1100H | TANKER 1000H is 2, "TANKER 0900 became TANKER TEXACO 1100".
   New with this patch: in the bare wording both were right before (VL 0600 | RU 0630 | 0700 to 0600 | VL 0630 | RU 0700 was 4 with a new order, now 3; 0600 | RU 0630 to RU 0700 | 0630 was 3, now 2). In the full wording they were already wrong and still are.
   How wide: I put 2 to 4 of VL, RU, ST, the whole wave and VL/RU in every other order, with the times staying in place, in two wordings. 84 of 350 days say one crew's line became another's; for 36 of them the number is new with this patch.
   Cause: listmatch.ts, sameLines. The Q1 walk takes one line as reworded, which frees that line's own look-alike on the other day. Two lines freed that way, one on each day, then pair as "two lines left over side by side" for the price of one (in `walk`, the loop over `leaving`), and pairLines pairs them again. Without that pairing Q1 would not make fewer changes and the tests would decide.
   Fix, tried in scratch: in `walk`, when `reworded` is given, do not take the side-by-side step where both lines' wordings are in `touched`. With it all 84 cases go, a) is 4 and b) is 3, both ways. His Q1 stays 2, VL 07:00 | RU 07:00 HOLD stays 2, the page's plain exchange (TANKER 0900 | TANKER SHELL 1000) stays 2. It changes what Q1 may do, so count.ts needs the same line: on about 22,900 of my days it differed from today's count.ts on 39, all Q1 days, always one more; none differed backwards. I judged only the 24 of those that were printed, and did not run the named test files on it. The other way is to leave it and widen limit (a) on the page and in what the owner is asked.
   Would a scheduler type it: yes, now and then. The whole-wave in-time is an ordinary line; the edit is moving it to the other end or slipping the wave while reordering.
   Sure of the numbers (run). That it is wrong is my judgement: by the letter Q1 allows it ("if that makes fewer changes"), but it breaks the page's own promise.
   count.ts can never catch this, as it is built on the same rule (past miss 13).

2. The new limit of 20,000 places makes the count jump, on lists that were right before.
   Traffic in the app's wording, all of one height, every line given " WX", and the first k of them typed again at the foot (no line standing between). Asked is lines + k:
      25 lines + 6: asked 31, before 31, now 50
      30 + 5: asked 35, before 35, now 60
      40 + 4: asked 44, before 44, now 80
      60 + 3: asked 63, before 63, now 120
      80 + 2: asked 82, before 82, now 160
      100 + 1: asked 101, before 101, now 200
   All of the added number is untrue "removed" and "added" lines.
   The comment at PLACES and the page both say a hundred lines all given a word, one typed again, is 19,800 and still asked. That holds only where the line typed again is a late one or a line stands in the middle; typed again from the first line it is refused. The page's limit (c) puts the cost at 110 for 106; it can be 200 for 101. In-times lose only 1 (a new order), but from 40 + 6.
   Cause: listmatch.ts, `const PLACES` and `room` in sameLines. The places are the lines of one day times the lines of the other, doubled for each wording still open, so long lists run out with few wordings.
   Fix: PLACES = 60000. Tried: all the rows above are right except 100 + 6, and 40 + 6 also stays wrong (80 for 46). It costs 55 to 75 ms at 25 to 60 lines, 106 to 168 ms at 80 to 100. The four test files I ran on it pass but for one value: "of twelve the retimed ones are said" (said(12)) becomes the right 24 and no order. Better still: drop a way as soon as its price reaches the tests' own number, so the room goes only to ways that could win (not tried). Either way correct the comment and limit (c).
   Would a scheduler type it: hardly, it needs 25 or more lines in one wave. On 10,000 random days of 6 to 13 lines with six edits each, the limit never changed an answer. Sure, run.

3. The test for F5 passes on the code it was written to stop.
   units-match.test.ts, "D4470 a long list with every line given a word is counted in under a second, both ways: 61 and 73 lines". I ran the whole file on the code from before the patch: 16 tests fail, this one passes. The old code took 957 and 703 ms, under the 1,000 ms bound.
   Fix: bound the work, not the clock (for example count the places used), or set the bound near 300 ms (about three times today's first run). Sure, run.

The failing tests for 1 and 2 are in raptor-port/src/engine/zz-seat2.test.ts in my copy: 8 tests, all failing today.

WORTH KNOWING, not counted as findings
- Q1 and Q2 are never used on one list together. VL 0600 | RU 0700 | RU 0730 to VL 0600 + ORM | RU 0730 | RU 0800 | VL 0900 gives 4 with a new order nobody made. The number is right (4 without it too) and the page's rules say this, but the page does not list it. Same before the patch.
- An end time typed on a line that stood, with a look-alike typed below: HELO 0900H | TANKER 1000H to HELO 0900H - 0930H | TANKER 1000H | HELO 1100H is 3 with a new order; a person says 2. D4470's row asks for the same clock times, so it is as ruled. Same before. It is an everyday traffic edit, so it deserves a line among the page's limits. The same with a line retimed and reworded.
- A height or callsign CHANGED where a line stands and the old line copied to another time is 3 with a new order (2 before the patch). Settled by the brief. It was the commonest day made worse on my two-edit days once exchanges are left out, so it is worth its own example in the question to the owner: G550 / FL240 becomes FL200 and a second G550 / FL240 is typed below.
- Two formations that swap callsigns, with their in-times following, count 5 in every wording (2 names, 2 lines, 1 order). It follows from "same words first".
- Slow, and not from this patch: eight lines of 1,000 characters take 167 ms, of 3,000 characters 1.5 seconds. The cost is in comparing how alike long lines are. Nobody types such lines.

CHECKED AND FOUND SOUND
- The five test files named in the patch pass: units 120, units-match 496, units-count 11, units-wordings 2, listmatch 17.
- 66,822 different days of my own (full, short and mixed wordings, blank lines, 1 to 4 edits, look-alikes throughout) against count.ts, both ways: no difference in the number or the new order, none backwards. 29 name a different one of two lines that read exactly the same (settled).
- One, two and three edits (retime, remark, height, drag, delete, type, copy, delete and retype, slip all; renames on the shorter runs) against what was truly done: one edit never counts more than was done. Two or three edits do on a few days in a thousand; the ones I read were a word changed with the old line typed again, a line reworded and retimed at once, or finding 1.
- Before the patch against after it, about 69,000 days: apart from callsign swaps and changed words, the only worse numbers were five days of one shape, an exchange with one line also reworded and a look-alike typed. The page's rules ask for those.
- 6,000 days of two waves changed at once, the waves changing places, and a wave added above: the number is each wave's own plus the one move, and each line's item and jump lead to the right wave and list on the later day, its texts among that wave's own lines. I read `keys` by eye only.
- A formation renamed with its line, deleted and typed again, or replaced by a new one, one day of each: the line is known again as the rows ask.
- 50 traffic and in-time lines as typed, each one's words and times read by eye. Heights in FT, FL and A, ranges, squadron numbers against their letters, frequencies and line numbers are words. Known misreadings, not touched here: SQ 321 with a space gives 03:21, BLK 150-200 gives two times, 500' gives 05:00, and 0900HRS, 0900Z and 09.00H are no time at all.
- 20,000 odd days (nothing, numbers, objects, lists within lists, strange letters, a list that is no list): nothing threw, and no stored change was left without a line.
- Time: up to 20 lines, 60 ms at worst. The slowest shape at 100 lines (four wordings, all given a word, each typed again at the top) is 107 to 188 ms; it was 381 to 526 before.
- Breaking the code on purpose: seven breaks, each caught by at least one test. Q2's "no copy chosen again" and the guard for two lines joined by their formation are each caught only by hand-written cases, never by the random days.
- The patch does not touch reporting.ts, lineup.ts, trafficmarks.ts or canonical.ts.

NOT DONE: the wording of the app's screens (nothing calls this yet); lists over 100 lines beyond the repo's own 500-line test; the mend for finding 1 against the named test files.

TIDINESS, changed lines only
- The comment above PLACES carries measured figures, one of them wrong (finding 2). Keep the reason and let a test hold the figure.
- `walk` now takes four things after its Ask (`first`, `wanted`, `limited`), and `room` sits outside it and is shared by two calls. `limited` could be part of the Ask; the sharing deserves half a line at `let room`, since a Q1 that runs out also stops Q2.
- "READING D4470: words only added or only taken off, not changed." stands alone above the Q1 comment that says the same in the next lines; one of them is enough.
- In pairLines, `changed` now also holds lines that did not change when `whole` is set; `fixed` or `known` would read true.
