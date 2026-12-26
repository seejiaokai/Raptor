<!-- The mend for D4531, blind reader 2 (Opus 5.6, high), 24 Dec 26, word for word. -->

Model: Claude Opus 5.6, thinking high. Copy: D:/raptor-work/573/fix-seat2 (export of ca4b12d5db). Brief's first heading: "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend for D4531 (chat 573, 24 Dec 26)". Last heading: "Your copy". Withheld things seen: my start-up text listed five commit titles of this branch. I opened no handoff block, order, design of the mend, or report.

**THE DECIDING QUESTION: 1B STAYS.**
I found no day where 1B gives a wrong number and the code before gave the right one, apart from the shape he was already told.
- **1B on against 1B off, all else the same:** 87,730 different days of realistic edits (traffic and in-times, bare and full wording). 1B never raised a number. On 98 days it brought the number to exactly what had been done.
- **Where it said fewer than was done:** 6 of those days. The ones I read in the larger runs are the shape he accepted (`TANKER 0900, JET 1100` to `TANKER 0900 WX, TANKER 1200` is 2): the last line deleted and another typed at the foot, or a line deleted and typed again. That counts as he ruled.
- **1B's one fault is in naming, not the number:** finding 2.
- **The number that does go wrong comes from F4, not 1B:** finding 1.

**F1 TO F6**
- F1 (1B): done. His example is 4 both ways. It broke the naming of a typed-over line where another line was typed again exactly (finding 2).
- F2 (2A): done. The rule page describes its reach too narrowly (note A).
- F3 (callsign figures): done. `VIPER 101 L`, `VIPER 101 H/O` and `VIPER 01:01` all read right. `lineClocks`, `intimeFold` and `parseReportingLines` are unchanged.
- F4 (numbers with a comma, a point or a range): done but broke something else (finding 1).
- F5 (independent count): written from the ruling, but it makes the same mistake as finding 1, so it cannot catch it.
- F6 (tests): done for the three gaps named. The changed expected values I read name their ruling and say what they were. No test has a number typed after a line's times.

**FINDINGS**

**1. HIGH. A number typed after a line's times is joined to the number before them, so a word added is not seen as one. The old code counted these right.**

Ran it: yes, failing tests, both ways round. Certain. Would a scheduler type it? Yes: passengers, fuel or aircraft after a start and end time.

| Earlier day | Later day | Now | Asked for (D4531 Q1; same as before the change) |
|---|---|---|---|
| `1 X C130 0900H - 1000H`, `TANKER 1000H` | `1 X C130 0900H - 1000H 20 PAX`, `TANKER 1000H`, `1 X C130 1400H - 1500H` | 3: 0900H-1000H became 1400H-1500H, the 20 PAX line added, a new order nobody made | 2: the C130 line given 20 PAX, one line added |
| `TANKER FL240 0900-1100`, `HELO 1000` | `TANKER FL240 0900-1100 20 KLBS`, `HELO 1000`, `TANKER FL240 1300-1500` | 3 | 2 |
| `2 X F16 0900H`, `TANKER 1000H` | `2 X F16 0900H - 2 CHICKS`, `TANKER 1000H`, `2 X F16 1100H` | 3 | 2 |
| `1 X G550 1300H - 1715H`, `1 X C130 1500H - 1600H`, `HELO 500 FT 0900H` | the first two given `2 PAX` and `30 PAX`, HELO given `2 PAX`, `1 X G550 1800H - 1900H` typed | 6 | 4 |

- **Cause:** `sameLines` in listmatch.ts hands `spoken` the words after `lineWords` has taken the clocks out. `C130 0900H - 1000H 20 PAX` has become `C130 - 20 PAX`, and `RANGED` joins it into the one word `C130-20`. The same happens with `TO` between the times. The figures joined never stood beside each other on the line.
- **Not covered by the page's limit 10,** which is about a dash typed between two figures.
- **When it shows:** the edited line must also have a look-alike typed or retimed elsewhere. The app's slash wording (`/ FL240 / 1300H - 1715H`) escapes, because the slash stands between.
- **`count.ts` shares it:** `worded` is also given the words with the clocks gone. It said 3 where 2 is right, so the random days agree with the mistake (past miss 13).
- **Fix, tried:** `lineWords` also returns the line with a mark, such as `|`, where each clock stood. `sameLines` reads Q1's words from that text and leaves the wording test on `words`. The first three days above then gave 2, and `500 FT` to `1,500 FT` and `FL240` to `FL240 - 260` stayed 3. No number moved on 64,383 random days of lines without heights. Mend `count.ts` separately and add these days to the tests.

**2. LOW TO MEDIUM. With 1B, a typed-over line is said to have become the wrong line when another line was typed again exactly. The number is right.**

Ran it: yes, both ways. Certain. Would a scheduler type it? Now and then: a second identical TANKER, or an untouched `1 X … / … / … / …` row, which "Add row" writes. "+ In-time" can also write an exact copy of a whole-wave line.
- **Day:** `HELO / D15HOH / 1200H`, `1 X G550 / D15HOH / 1200H` to `1 X G550 / D15HOH / FL240 / 0900H`, `1 X G550 / D15HOH / 1200H`, `1 X G550 / D15HOH / 1200H`.
- **Now:** "HELO became 1 X G550 / D15HOH / 1200H" and "the FL240 line added".
- **Asked for, and given before:** "HELO became the FL240 line", which stands in its place, and "1 X G550 / D15HOH / 1200H added". The short form is `HELO 0900H, TANKER 1000H` to `BUS 0930H, TANKER 1000H, TANKER 1000H`.
- **Why it is a fault:** D3336 puts "fewest lines added above an old line" before "most alike". The brief leaves the choice between equal copies to the lineup, and 1B now takes it away.
- **Where the papers differ:** rule page §1.2 says most alike first, which is what the code does. D3336 and the old result say otherwise.
- **How often:** 36 of the 87,730 days were named right with 1B off and wrong with it on; 51 went the other way. In the runs I read, every wrong one had an exact copy.
- **Cause:** in `wordsAdded`, a choice between equally good ways goes to likeness alone, and the typed-over line may be put on the copy.
- **Fix, tried:** at the end of `wordsAdded`, return null unless at least one placed line was given words (`grown > 0`).
  - The two tests then decide, and their number is the same: no difference on 63,484 random days.
  - The names go back to the old ones, and the 36 fell to 2. It also makes 1B smaller.
- **Costs of that fix:**
  - As before the change, the names can differ read backwards on about 1 day in 2,000.
  - The case stays where another line was also given words: `JET 1100H, HELO 1200H, 1 X G550 1200H` to `JET 1100H WX, 1 X G550 FL240 0900H, 1 X G550 1200H, 1 X G550 1200H`.
  - Two expected values in listmatch.test.ts go back to what they were.
- **Three wider fixes I tried are worse; do not take them:**
  - D3336's order inside `wordsAdded` renamed thousands of ordinary lines.
  - A penalty for standing on a copy named some lines worse the other way round.
  - Handing back no place for typed-over lines broke a 2A naming.

**Notes, no code change needed**
- **A. Rule page limit 7 and §1.3** say 2A exceeds the two tests only where two or more lines are typed again. One line typed again plus one new line does it too. `SQ321 1200H, HELO 0930H` to both given WX, `SQ321 1200H`, `2 X F16 1300H` is 4, where the tests say 3. The 4 is right: four things were done. Correct the words.
- **B. A range written with FL on both sides is not one word.** `JET FL240` made `JET FL240-FL260`, with `JET FL240 1100H` typed below, is 2; made `FL240-260` it is 3. This follows the ruling's own example and is as before, but a scheduler would not expect the difference.
- **C. Counts as he ruled, though I would have ruled otherwise:** `500 FT` made `1,500 FT` or `500-1000 FT`, with a look-alike typed below, is 3 with a new order. A person would say 2.
- **D. Follows from F3 and matches how VL already counts:** `12:00, VIPER 01:01 11:00`, both typed over, one of them by a line naming VIPER 101, is now 3 (2 before).

**There before, not made worse**
- `KC-135`, `C-130`, `SQ 321` and `VIPER 101/102` read part of the name as a time.
- A line deleted, the next given words and another typed can come out one too low: `TANKER 0900, HELO 1000, JET 1100` to `TANKER 0900, JET 1100 WX, BUS 1200`. I read this from the code and did not run it.
- VL renamed to BM with its line retyped, RU's line given words, then a new VL line typed, is 4 with a new order.
- A callsign saved as an object that cannot be turned into text throws, before and after. No scheduler can make one.

**CHECKED AND FOUND SOUND**
- **Edits by every route:** 633,654 different days against the old code, each with one to four edits. The edits were: retime, end time on or off, words on or off, height, rename, type over, delete, add, copy, copy and retime, delete and type again, and (in-times) drag.
  - The number was the same read backwards on every one.
  - With plain heights and lettered callsigns, on no day was the old number what was done and the new one higher. All such days came from the number words of F4 or the saved callsigns of F3.
- **Waves and formations, by hand, with each line's item, jump and keys read both ways:** two waves edited at once; waves changing places with edits in both; a line taken off one wave and typed on another; a formation deleted and typed again; a formation renamed to VIPER 101; the "Add row" placeholder filled in. Every jump and key led to the right wave and list.
- **What a number is taken for:** I read the words of about 60 traffic and in-time lines. Finding 1 is the only new misreading.
- **Throwing and silence:** 192,000 odd counts (nothing, numbers, objects, broken characters, callsigns with signs in them) gave no new throw and no stored change left unsaid.
- **Speed:** 12 lines take about 4 ms. 60 lines typed over with 60 more typed take about 50 ms. Over a tenth of a second only at 100 typed over with 100 more (about 0.14 s, where the old code took about 0.3 s). Very long lines and long runs of figures were fine.
- **Test files named in the patch, one to a command, all pass:** units-match 565, units-count 12, units-wordings 2, listmatch 17.

**TIDINESS, changed lines only**
- The note above `wordsAdded` is about 45 lines and retells the rule page, examples included. The three checks and a pointer would do.
- Inside it, `bound`, `tied` and `given` each carry their reasoning twice, above the function and beside the code.
- In `formationsNamed`, `saved(f.cs)` is worked out three times per row.

**Left in the copy:** the failing tests for both findings, `raptor-port/src/engine/zz-seat2.test.ts` (5 tests, all failing as expected), and my scripts in `scratch-seat2/`. No existing file was changed.
