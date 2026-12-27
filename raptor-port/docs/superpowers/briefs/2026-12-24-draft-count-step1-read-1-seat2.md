<!-- Seat 2, a fresh Opus (high), 24 Dec 26, word for word. -->

READER SEAT 2: [DRAFT-COUNT-HANDOVER] step 1, the matching redesigned

Model: Claude Opus 5.6 (claude-opus-5-6).
Copy: D:/raptor-work/566/read-seat2, commit a40f39e "copy" (export of b84a113bfb).
Brief headings: first "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the matching redesigned (chat 566, 24 Dec 26)", last "Your copy".

Withheld material:
- I opened none of it. The start-up context carried a git log whose commit titles say an "Opus redesign" was chosen. Nothing more.
- D4470's row cites the questions file. I left it unopened.

THE SIX AIMS
- F1: fixed on the days given. It broke something else: finding 1.
- F2: fixed. The day gives 2. A slip of two gaps still says a new order (3).
- F3: fixed. The TANKER day gives 4, each ten minutes later. SQ 322 1000 became SQ 322 1010. One tie-break is not as worded: finding 2.
- F4: fixed. `1.0900 TANKER` reads "1. TANKER" at 0900. `HELO 5.540 MHZ` and `HELO ALT 1.500` hold no time.
- F5: fixed (3).
- F6: fixed. Empty, null, number, text and own-toString notes, and the same as lines, never throw, both ways.

FINDINGS

1. Q1 turns one formation's in-time into another's, because the app's own in-time words count as "a word kept". Two real things happened to VL and RU, and the list says VL's line became RU's.
   Ran it: yes, as failing tests, both ways. Sure of the behaviour: certain. Sure it is wrong: high for in-times; for traffic it is the owner's to say.
   Would a scheduler type it: yes, an everyday edit. "+ In-time" fills in "IN TIME + WX/NOTAMS" (reportText, engine/rules.ts), and every in-time I saw in the sample weeks reads "0600H: FIRST WAVE VL IN TIME + WX/NOTAMS". So any two such in-times share several words.

   In-times (VL, RU, ST, BM are formations). "Before" is step1.patch reversed in my scratch folder:
   a) `VL IN TIME 06:00, RU IN TIME 07:00` to `RU IN TIME 06:00, VL IN TIME 07:00`
      Now 2: "VL IN TIME 06:00 became RU IN TIME 06:00", "RU IN TIME 07:00 became VL IN TIME 07:00".
      Before, 3: VL to 07:00, RU to 06:00, new order. The bare `VL 06:00, RU 07:00` to `RU 06:00, VL 07:00` is still 3 today. The full app wording also gives 2.
   b) `VL.. 06:00, RU.. 07:00, ST.. 08:00` (all IN TIME) to `RU.. 06:00, ST.. 07:00, BM.. 08:00`: VL cancelled, two moved up, BM new.
      Now 3: VL became RU, RU became ST, ST became BM. Nothing says VL was removed or BM added. Before, 4.
   c) `06:00H: FIRST WAVE VL IN TIME, 07:00H: ..RU..` to `06:00H: ..BM.., 07:00H: ..RU.., 08:00H: ..VL..`
      Now 2: "VL became BM", "VL 08:00 added". Before, 3. The bare form is 3 today.
      This is the very day the test "Q1 a line with none of its words left is another line, though at the same time: 3" guards for TANKER and BUS. The app's own wording defeats it.
   d) Only one time need stay: RU to 05:45 and VL to 07:00, with ST at 08:00 unmoved. Now 2, asked 3.
   e) `VIPER 1 06:00, VIPER 2 07:00` exchanged: 2, was 3.

   Asked for: D4470, "in-times by formation if exactly one line per day remains for it", and its reading that Q1 is for the line that "is still that line".
   Where two rules meet: rule 3 (formation) and rule 4 (Q1). The rule page's row "3, 4" has Q1 win if fewer, and tries it only on a VL line that stays VL's.
   The brief settles that a remark alone counts as the word kept. This is the same mechanism, but not a rare remark: it is on nearly every in-time. The host should judge whether that settlement was meant to reach it.

   Cause: listmatch.ts, sameLines, `reworded`. It asks only for the same times and any shared word, never which formation the line names.
   Fix, in-times: `reworded` also refuses two lines that each name formations and have none in common, using `formed[0](a[i])` and `formed[1](b[j])`. "None in common", not "different": adding RU to a VL line must stay a rewording, and a test holds that.
   Tried on a throwaway copy: a) and e) go back to 3. All 476 of units-match pass unchanged. units-count then fails 1 of 11, because count.ts builds the same Q1 rule (its `may`), so count.ts needs the same condition. I did not make that second change.
   Why no test saw it: count.ts shares the page's words (past misses 6 and 13), and "IN TIME" is in only one of the random in-time shapes.

   Traffic has the same class with no formation to ask: `TANKER TEXACO 0900, TANKER SHELL 1000` to `TANKER SHELL 0900, TANKER TEXACO 1000` is now 2 (TEXACO became SHELL and the reverse), was 3. The same for `TANKER 1 / TANKER 2`, `2 X F16 / 2 X F15`, `HELO FL200 / JET FL200`.
   Possible fix there: no rewording where both wordings are left over on both days. Tried: it mends these and fails one odd existing test ("no more lines are said to be reworded than it needs: 4"). I would put this to the owner: exchanged tankers, 2 or 3?

2. In a new order, "first with first" is not what breaks a tie in minutes. Naming only; the number is right. Minor. Ran it: yes, failing test. Certain of the behaviour.
   Traffic `TANKER 0900, TANKER 1000, TANKER 0800, HELO` to `HELO, TANKER 0800, TANKER 0930`
   Says 3: TANKER 1000 became 0930, TANKER 0900 removed, new order.
   Asked (D4470 Q3, rule 6), also 3: 0900 and 1000 are both 30 minutes away, so the first, 0900, became 0930 and 1000 is removed.
   Cause: listmatch.ts, sameLines, the Q3 cost `(p - q) ** 2`. The places p and q are counted among all the look-alikes, those that stood included, so a line that stood shifts the rest. count.ts (`nearest`, `rank`) counts the same way, so no test can see it.
   It can also name different pairs backwards: `TANKER 0900, TANKER 1000, HELO 1100` to `TANKER 1100, HELO 1100, TANKER 0900, TANKER 0900`.
   Fix: count p and q among the lines of that wording that did not stand, in both files. I did not try it. Which copy of a doubled reading stood is still open there, so test it.
   Would a scheduler type it: rarely; it needs an exact tie beside a line that stood.

FOR THE OWNER, NOT A FAULT AGAINST THE RULES
3. `VL 06:00, RU 07:00, ST 08:00` to `VL 06:00, RU 07:00, ST 08:00 WX, ST 09:00` is 2, but reads "ST 08:00 became ST 09:00" and "ST 08:00 WX added". His Q1 day, the same edit with a line between, reads "became WX" and "added". The code follows the row ("if that makes fewer"), and a test holds it. Giving the last line a remark and typing another under it is common, so he may ask why the two read differently. The number is right.

THE RULES AGAINST EACH OTHER
- The rule page and D4470 agree, except that rule 3 is asked once (the page says so) and finding 2.
- design.md §2.2a point 7 matches.

WHAT I CHECKED AND FOUND SOUND
- Hand edits. Every single, double and triple edit (retime three ways, reword, delete, drag, copy, copy retimed, type new) on 6 in-time and 5 traffic lists:
  - One edit: 272 days, every number as the hand made it.
  - Two edits: 4,187 days, 1 higher than the hand, a line that is only a time given a word (Q1 needs a word kept).
  - Three edits: 58,290 days, 241 higher. Of the ones I read, all were settled classes: reworded and also retimed, or reworded lines with another dragged past them.
  - The number was the same backwards on every day.
- Naming backwards differed on 4 of those days: 3 by which equal copy stood (settled), 1 by finding 2.
- Before and after the change, about 2,100 days of up to three edits for each list. The only number changes were one fewer. Those I read were Q1 as intended, or finding 1.
- 288,700 different random days of my own words (app in-time wording, ranges, SQ numbers, numbered lines, heights) against count.ts, both ways, number, order and names: no difference. 1,587 were Q1 and 2,305 were Q2. The code builds what the rule page says; finding 1 is in the rule.
- Words and times. About 95 lines read as schedulers type them: points, colons, brackets, @, ranges, heights, FL, frequencies, squawks, wave labels. All sensible or a limit already told. `#1.0900 TANKER` and `- 1.0900 TANKER` are read as decimals, as D4471's reading has it.
- Two waves: both changed; swapped and both changed; one deleted above a changed one; a line moved between waves (1 on each). Item, jump and keys were right each time, by the wave's own id, jumping to its place on the later day.
- Formation renamed with its line; row deleted and typed again; two formations exchanging callsigns: all as D4470 says.
- Odd data: null, numbers, true/false, nested lists, a list that is text or nothing, blank kinds, words like "same 0" and "__proto__", callsigns with regex signs. No throw, and never 0 units beside a stored change. A callsign that is an object without text throws in the stored comparison first, so not this change.
- Speed:
  - Random lists up to 40 lines: 41 ms at worst.
  - Over a tenth of a second: 36 lines all reworded with 36 more typed below (150 ms), 60 with 60 (540 ms).
  - Single lines of 15,000 to 20,000 characters: 0.7 to 9 seconds. Hand-made only; I did not trace which part is slow.
- The patch does not touch lineup.ts, trafficmarks.ts, canonical.ts, lineClocks, intimeFold, intimeTime or parseReportingLines.
- Test files, one to a command: units 120, units-match 476, units-count 11, listmatch 16, all pass.
- Changed expectations: the removed tests held the older "in their own order" rule for a new order, which D4470 Q3 replaces.

NOT CHECKED: my own comparison of the coloured traffic lines with the count (units-count.test.ts has one, and it passes); the crew and Ground Programme parts beyond their tests.

TIDINESS, CHANGED LINES ONLY
- `walk` with its three askings, and `state` as a coded string in two different forms (one figure per wording; a number and a wording), is the hardest part to follow. A small worked example of one state in each comment would help.
- `clocklessWords` is a one-line wrapper. units.ts no longer uses it, so it looks kept for the tests; I did not search the whole app.
- Nothing else unneeded.

My throwaway files, all new: src/engine/zz-seat2.test.ts (findings 1 and 2 as failing tests, F6 passing), zz-lib.ts, zz-libfix.ts, zz-listmatch.ts and zz-units.ts (the tried in-time fix), three zz copies of the test files; scripts and logs in scratch-seat2. No existing file changed.
