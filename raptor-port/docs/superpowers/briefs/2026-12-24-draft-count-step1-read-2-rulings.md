<!-- The mend: rulings, design and tests, a fresh Opus (high), 24 Dec 26, word for word. -->

I am Opus 5.6 (claude-opus-5-6), run at the session's own thinking level.
- **Copy:** D:/raptor-work/566/fixread-opus, an export of 0dd0e87a12 (its own git shows one commit, 6447167).
- **Brief:** first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the mend after the blind reads (chat 566, 24 Dec 26)", last heading "Your copy".
- **Withheld material:** I opened no job block, design, read, challenge, order or report. I did see D4470's full row and the rule page, as ordered.
- **Changes:** no existing file changed. I added `raptor-port/src/engine/zz-opus.test.ts`, `raptor-port/src/engine/zz-opus-wordings.test.ts` and my scratch folder.

**In one line:** the examples in the brief are mended, but the patch lets in one new wrong number (finding 1) and leaves one part of F1 broken (finding 2). Both are shown by failing tests, and a small fix for both passes every existing test.

## F1 to F6
- **F1: still broken in part.** The three examples and his own Q1 are right in every wording, both ways. It still fails where a line holds the same number twice (finding 2).
- **F2: fixed but broke something else.** Both examples give 8 with no new order. The line that made room for longer lists causes finding 1.
- **F3: fixed.** 4, right lines, both ways.
- **F4: fixed.** 0900 became 0930, 1000 removed, new order.
- **F5: fixed.** The 61-line day takes 35 to 55 ms.
- **F6: fixed, with a gap.** The new test catches the old fault (101 of 1,939 in-time days). It is blind to findings 1 and 2.

## Findings, worst first

**1. NEW with this patch: a number one too high, and a new order nobody made, on in-times. Ran it; certain.**
- Earlier: `VL 0600 WX, VL 0700, VL 0800, BM 0900`. Later: `VL 0600, VL 0700 WX, VL 0800 WX, BM 0900`.
- Given: 4, both ways. "VL 0600 WX became VL 0700 WX, VL 0700 became VL 0600, VL 0800 became VL 0800 WX", and a new order.
- Asked for: 3, each line reworded where it stands (D4470 Q1, rule 4). The code before this patch gave 3. The same lines as traffic give 3. `count.ts` gives 3.
- It fails in the app's own wording too, for example `0600H: FIRST WAVE VL IN TIME + WX/NOTAMS` with the note moved between three VL lines.
- On 70,156 random in-time days dense in such lines, 223 were right before and are wrong now.
- **Cause:** `listmatch.ts`, `sameLines`, the `touched` loop, `if (was !== is)`.
  - Two wordings joined by their formation are skipped. If they are the only ones reworded, `touched.size` is 0 and Q1 is never asked.
  - The comment says there is "nothing to remember". That fails because the tests know a joined pair one way only (VL to VL WX, never back).
- **Fix for the regression:** skip a joined pair only where each day has a single loose line of it: `if (was !== is || kinds.some(day => day.filter(kind => kind === was).length > 1)) for (…)`.
- **Would a scheduler type it?** Rarely. It needs three in-times of one formation in one wave, with a remark moving between them.
- **Why the tests missed it:** the random days seldom hold three lines of one formation with a remark moving. The wordings test compares wordings that are all wrong alike.

**2. F1 is not closed: a number that stands twice in a line is lost. Ran it; certain.**
- Earlier: `1 X VIPER 1 / FL240 / 1300H - 1400H`, `1 X VIPER 2 / FL240 / 1400H - 1500H`. Later: the two exchange times.
- Given: 2, "VIPER 1 became VIPER 2" and "VIPER 2 became VIPER 1", no new order. Asked for: 3, both retimed and a new order. With VIPER 3 and VIPER 2 it is 3.
- The same happens with `0600H: WAVE 1 VIPER 1 IN TIME + WX/NOTAMS` and `0700H: WAVE 1 VIPER 2 …`.
- It also gives 2 where `1 X TANKER 1 / 0900H` is typed over by TANKER 2 and TANKER 1 is typed again later. With TANKER 3 it is 3.
- **Cause:** `spoken` returns a Set, so `1 X VIPER 1` is {1, X, VIPER}, which lies inside {1, X, VIPER, 2}. The rule page says a callsign's number counts, and the scheduler page says "none changed".
- `count.ts` (`worded`) uses a Set as well, so the independent count agrees with the mistake.
- **Fix:** keep the words as a list, and ask that the shorter line's words stand in the longer one in the same order: `let k = 0; for (const word of many) if (word === few[k]) k++; return k === few.length`. Change `count.ts` the same way.
  - Counting copies alone (`!without(few, many).length`) mends the VIPER case. It still gives 2 where `1 X F16 / 2 X G550` and `2 X F16 / 1 X G550`, or `HELO 500 FT / JET 5000 FT` and the reverse, exchange times.
  - In-order is a little narrower than D4470's sentence "every word of the one line is in the other": SHELL TANKER for TANKER SHELL would no longer be a rewording.
- **Would a scheduler type it?** Quite possibly. `1 X …` is the app's own traffic style and callsigns carry numbers.
- **Test to add:** give the wordings test the names TANKER 1, 2 and 3. As it stands it then fails on 9 of 2,028 days, and passes with the fix.

**3. Test gaps. Low.**
- The F5 test allows 1,000 ms, though the old code took "about a second" and the brief asks well under 100 ms. 300 ms would hold it.
- That test also pins 73 without saying it is the limit's answer. By Q1 it would be 72: 60 reworded, 12 added, no new order.
- The page's "a hundred lines all given a word, one typed again: 19,800, still asked" is held by no test. Lowering the limit to 16,500 passes everything, and says 102 with a new order in place of 101 on 100 such lines plus ST.

**There before, not worsened, one line each**
- `VL 0700 WX, VL 0730 WX, VL 0830` to `VL 0700, VL 0730, VL 0630 WX` gives 4 with a new order; the rule gives 3. The "both" mark in `leave` bars a joined pair both ways, while `known` lets it through one way. Fix: set the mark only for `(side ? joint : linked).has(words)`.
- A Q1 rewording beside a Q2 slip on one list still says a new order (`TANKER 0900, 1000, 1100, HELO 0600, BUS` to `TANKER 1000, 1100, 1200, HELO 0600 WX, BUS, HELO 0800`). The number, 4, is right. This meeting of rules 4 and 5 is not on the rule page.
- Limit (b) on the page is commoner than it says and goes both ways. With formations asked again, about 1 day in 2,200 of my in-time days differs, mostly one fewer, sometimes one more. My days are dense in whole-wave and two-formation lines.

**The two code fixes together** (finding 1, the "both" mark, and in-order words): all 646 existing tests in the five files pass, and so do my new ones. The fixes for finding 1 and the "both" mark gave no fault in 80,000 in-time days dense in one formation, against `count.ts`.

## Rulings
- **D4470 and D4471:** every worked example gives its number, in bare wording and, where I tried it, the app's.
- **D4309, D4293, D4210, D4197, D3336, D3283, D4314, D4317:** nothing in the patch goes against them, apart from finding 1's false new order. The tests' "fewest changes" is still not made a rule.
- **Stricter than D4470's row:** a changed word is no rewording. That is marked as an open reading.
- **Looser than the page:** finding 2.
- **`design.md` §2.2a point 7** still says "a line given other words", wider than the page. The page wins.
- **The page's "a VL line never becomes an RU line"** is untrue where one line's words hold the other's (its own limit a) and for finding 2.
- **The design:** sound. Its weak point is one memory serving formations and rewordings together, which is where finding 1 came from.

**Could a person sign for a change he was not shown?** No. Every line that differs is still named, before and after. What can be wrong is the number, which line became which, and a new order nobody made.

## Changed expected values
No test was skipped or removed.

| Test | Was to now | Ruling named | Judgement |
|---|---|---|---|
| FL100-250 typed over by FL100-240 | 2 to 3 | READING D4470 | Not yet allowed by a ruling of his; the test says it waits for his answer |
| Seven lines reworded, each typed again | 15 with a new order to 14 without | D4470 Q1 | Allowed |
| Timed lines tallies | 308 to 310, 95 to 96 | D4470 Q1 | Follow from the narrower reading, so they wait with it |
| Shared callsigns tally | 125 to 126 | D4470 Q1 | Same |
| Heights tally | 1,034 to 1,044 | D4470 Q1 | Same |
| Likeness asked | under 1,000 to under 200 | D4470 Q3 | Tighter |

**The new random test** cannot pass whatever the code does. It fails on "one line only", on "nothing known again" and on "a word kept". It does pass with Q1 off, Q2 off, or the old limit of six. It says the numbers are held elsewhere, and `units-match.test.ts` does catch those three.

## Speed
- 100 lines (all alike, retimed, shuffled, one fewer): 1 to 18 ms.
- 100 lines all reworded and one typed again: 40 to 85 ms warm, up to 136 ms cold, the same as before the patch.
- Twelve formations each reworded, one line added: 1 ms. Each typed again: about 30 ms.
- Worst of 3,658 random long days: 150 ms, at 90 lines in full wording.
- The limit never bit in 4,200 heavily reworded lists of 4 to 12 lines. It bit in 9 of 1,777 lists of 13 to 16 lines. The page's place counts are right.

## Breaks tried: about 80; the tests missed these
- **Moves a number, long hand-made lists only:** limit at 16,500 or 30,000; `touched` for a wording on one day only. By reading only, not seen on a day: the limit's room handed out afresh for Q2; Q2 unlimited (new order wording only).
- **Names another line, rare ties:** `PLACE` as 1 (seen). `PLACE` as size squared and letters A to Z only are possible by reading, not seen.
- **Q1 always asked:** missed, and it cures finding 1. That shows no test holds it.
- **Changes nothing I could find:** room `<= 0`; room counted in every walk; copies' distance not squared; the spare cost as size squared; the spare cost in the second table large or negative; size from the earlier day only; `stood` not sorted; the "different wording" test left out of `reworded`; sizes compared strictly in `within`; Q1's first memory one figure longer.
- All breaks of `units.ts` (9) and of `lineWords` in `reporting.ts` (6) were caught.

## Checked and sound
- About 275,000 random days in four wordings against `count.ts`, both ways: number, new order and names. No fault. Finding 1 needed denser in-time days.
- The number was the same both ways on every day, long lists included.
- The five test files pass as they stand. The patch touches none of the files it must not.

## Not checked
The full test suite, any screen, and the backwards naming of long lists over 6 lines (numbers only).

## Tidiness, changed lines only
- `wordsA[i] !== wordsB[j]` in `reworded` is not needed. `stood.sort(down)` has no effect I could find.
- The comment above the `touched` loop states what finding 1 disproves.
- The test title "a word kept in small letters is a word kept" uses the old rule's words.

Tests to run: D:/raptor-work/566/fixread-opus/raptor-port/src/engine/zz-opus.test.ts (4 of 7 fail, 3 controls pass) and D:/raptor-work/566/fixread-opus/raptor-port/src/engine/zz-opus-wordings.test.ts. The fixes as exact text are in D:/raptor-work/566/fixread-opus/scratch-opus/fixes.mjs, entry X10; it changes `listmatch.ts` only, so `count.ts` still needs its own change.
