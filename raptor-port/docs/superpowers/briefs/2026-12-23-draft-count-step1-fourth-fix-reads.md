# Draft count, step 1: the three blind reads of the fourth fix round, word for word (23 Dec 26, chat 554)

Each read the built fix (119f1171ef) in its own exported copy, blind to the others. The host's reproduction is at the foot.

---

## Seat 1, a fresh Opus: the number

**Model:** Opus 5.6 (claude-opus-5-6).
**Copy:** `D:/raptor-work/554/read-fix-seat1`, export of 119f1171ef as the brief states (the copy has no git record of its own, so I could not check the commit).
**Brief:** first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the fourth fix round", last heading "Your copy".
**Withheld material:** none opened. My session's opening text did show the live branch's last five commit titles (one describes this fix, one says a third round of three reads happened). Nothing beyond the titles.

## F1 to F6
- **F1: fixed.** 3; 0600H→0710H and 0610H→0730H, both ways.
- **F2: fixed.** 4 (it was 3 with a false new order).
- **F3: fixed for a callsign, a line or a list that is not text.** "It must never throw, whatever a saved day can hold" is still not true: see finding 3.
- **F4: fixed.** 3 (it was 4). FT is also right: `FT 06:00` and `06:00 FT`.
- **F5: fixed but broke something else.** 3, and `123.450` stays words. A frequency or distance with one or two figures before its point lost its figures: finding 2.
- **F6: fixed but broke something else.** 4, as asked. The case next to it was right before and is wrong now: finding 1.

The patch leaves `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `lineup.ts`, `trafficmarks.ts` and `canonical.ts` alone.

## Findings, worst first
All three are low: a scheduler would hardly ever type them.

**1. A line that stood still counts against "exactly one line left" (let in by F6's fix).**
- **Days.** Formations VIPER 101 and VIPER 102, in-times:
  - earlier: `VIPER 101 STEP 0500, VIPER 101 0600, VIPER 102 0700`
  - later: `VIPER 101 0600, VIPER 101 BRIEF 0510`
- **Now:** 2. "VIPER 101 STEP 0500 removed" and "VIPER 102 0700 became VIPER 101 BRIEF 0510", which names another formation's line.
- **Asked for:** 3. New order; STEP 0500 became BRIEF 0510; VIPER 102 0700 removed. Before the patch it gave exactly this.
- **Also wrong with nothing dragged:** `VIPER 101 0600, VIPER 101 STEP 0500, VIPER 102 0700` → `VIPER 101 0600, BUS, VIPER 101 BRIEF 0510` is 2 now, was 3, should be 3.
- **Place.** D4313's full row: "lines that read exactly the same are matched before either test", and "exactly one" is asked of the lines left after that. VIPER 101 0600 reads the same on both days, so it is matched. The only `VIPER` line left is VIPER 102's, and VIPER 101 has one line left each day.
- **Two sources differ here.** The rule page (part A, "Exactly one line left for a formation") says a left-over line stands for every formation "any line of its wording names on that day". The code follows the page. The page's reason, "nothing says which line of a wording is the one left over", is untrue once some of them stood. The ruling should win.
- **Cause.** `listmatch.ts`, `sameLines`, the inner `named`: it takes the names from all lines of the wording, those that stood included.
- **Fix, tried in a throwaway copy.** Take the names only from lines that did not stand:
  - give `named` one more argument, `loose`: `without(a, b)` for the earlier day, `without(b, a)` for the later;
  - replace its filter with `loose.filter(l => wording[lines.indexOf(l)] === words).map(name)`.
- **Proof of the fix.** On 35,748 different VIPER pairs it agrees with my literal D4313 count both ways, 0 differences, and by that count F6's own example stays 4. The patched code disagrees on 229 of them. Of those, 24 were right before the patch; the other 205 were wrong before it too, and the same fix mends them.
- **Why the tests miss it.** In `units-count.test.ts` the fourth random test's `stands` also takes the names from every line of the wording. It copies the code's reading.
- **Would it be typed?** Hardly. It needs two callsigns whose numbers read as clocks, and the In-time box rewrites `VIPER 101 0600` as `VIPER 01:01 06:00`, which then names nobody. F6 itself is just as rare.
- **Sure:** yes, run as a failing test.

**2. An HF frequency or a distance is now read as a numbered line (let in by F5's fix).**
- **Days.** Traffic `HELO 5.540 MHZ, JET 6.630 MHZ, ST` → `ST, HELO 5.550 MHZ, JET 6.640 MHZ`.
- **Now:** 3, with a new order and both lines "changed". **Before:** 4 (two removed, two added). `1.500 NM` / `2.500 NM` does the same.
- **Place.** The brief's F5 says a frequency stays part of the words, and D4313 ignores clock times only. The rule page's question 4 allows today's answer: "One or two figures and a point before it number the line", wherever they stand.
- **Cause.** `reporting.ts`, `clocklessWords`, the test `/\d{3}\.$/`: it does not ask whether the figures open the line.
- **Suggested fix (not run).** A line's number stands at its start. Treat it as a decimal when `/\d\.$/.test(before) && !/^\s*\d{1,2}\.$/.test(before)`. `1.0900 TANKER` and `12.0900 TANKER` stay times; `HELO 5.550 MHZ` stays words.
- **Would it be typed?** Hardly: only an HF frequency or a three-decimal distance, on two lines moved together. With one such line the number is 2 either way.
- **Sure:** yes for the fault, run as a failing test. The owner has yet to be asked about numbered lines (the changed test says so), so this can go with that question.

**3. `unitsOf` still throws on a day note that is nothing.**
- **Days.** `notes: [null]` → `notes: [{ t: 'A' }]`. The stored comparison copes and holds a change; `unitsOf` throws "Cannot read properties of null (reading 'rid')". Asked for: 1.
- **Cause.** `units.ts`, `writtenNotes`: `id: n.rid`. **Fix:** `n?.rid`.
- **Also throws:** a callsign or line that is an object with its own `toString` field, at `String(...)`. That is absurd data; I would leave it.
- **Not new:** both threw before the patch too. I list them because the brief says it must never throw. Hand-made data only, never typed.
- **How far I looked.** I put odd values in random places on 22,654 pairs of days. Where the stored comparison itself did not throw, the null note was the only throw. On 33,099 pairs with odd callsigns, lines and lists only: no throw, the same number both ways, never 0 beside a change, no entry lost.

## Main job: the number, and nothing else moved
**My own count.** It is written from D4313 and the rule page, with my own reader of a line's words, and tries every choice of copies.
- 246,617 different pairs in six runs (different within each run), lists of up to 5, 6 or 7 lines, each both ways.
- They hold look-alikes, drags, FL, FT, VIPER 101 to 103, numbered lines with and without H, and signs behind heights.
- 0 differences in number or new order from the rule page's rule. 62,180 had a new order.
- 11,178 times one wording had two or more retimed lines on both days in a new order: never crosswise, always the most alike that order allows.
- Lines always added up, and none was named that reads the same on both days.
- Only finding 1's class differs from D4313's letter: 73 of the 246,617 in number or new order. Of those, 70 were already wrong before the patch and 3 were right before it.

**Against the files rebuilt as they were before the patch.** Pairs whose lines differ:

| Kind | Pairs | Number changed |
|---|---|---|
| F1 alone (naming only) | 6,578 | 0 |
| F2 alone | 32 | not tallied apart |
| F4 alone | 4,119 | 423 |
| F5 alone | 9,509 | 879 |
| F6 alone | 47 | 11 |
| F2, F4 and F5 mixed | 6,434 | 1,034 |
| F3 (threw before) | 13,742 | – |

- With only the reader swapped in, the remaining difference was F1 in 2,852 pairs and F6 in 25. My sorter could not place one more. Looked at by hand it is F1: another copy is left over, so its partner changes.
- None is unexplained.

**The reader alone.** 3 million random strings, old against new: 2,737 differ, every one F2, F4 or F5. My reader and theirs differed on 121. The 34 printed were two gaps in my reader: the front of a comma number such as `451,500 FT`, and a height typed against IN TIME.

**Everything else.** 38,953 different whole days (crew, notes, Ground with and without ids, programme, duties, sims, plain and timed wave lines), both ways:
- Every line that is not a wave's in-time or traffic line is identical, in the same order.
- Four results differ from before, all timed lines in a new order with the same words (F1).
- 367,389 pairs of note lists put straight through `pairLines`, with look-alikes and hidden ids: identical.
- 144,158 time, word and wave-line entries of the stored comparison checked: none lost, and never 0 beside a change. My crew check flagged 6 results; the one I looked at is design rule F (an input's order left unsaid when its time also changed), and all are identical to before the patch.

**Project tests, one file to a command, all pass:** units 120, units-match 416, units-count 11, listmatch 16, pendunits 22, trafficmarks 45, intimes 206, canonical 6, canonical.wire 4, inputcount 66.

## There before, neither worsened nor newly reached
- One wording naming two formations, both left over and both reworded, stays unknown by formation (`VIPER 101 0600, VIPER 102 0700, ST` → `ST, VIPER 101 STEP 0610, VIPER 102 STEP 0710` is 4). The rule page's 6c names the kind.

## Where the documents differ
- D4313 against the rule page on "exactly one": finding 1.
- `design-v6/design.md` §2.2a step 2 and the chosen design's §2 B still say what is left pairs "the most alike first". The rule page and the code now say in order, with likeness only where one day has more lines. The page wins, but those two sentences are out of date.

## Checked and sound
- One shared `inOrder` for both uses: ties are settled the same whichever day is first, and no likeness is worked out where both days have as many.
- Colon asked before FL: `FL 06:10H`, `HELO FL 13:00`. `FL 240 L TURN` and `FL 0600H` stay levels.
- Signs `: ; ) . ,` behind blocks joined by a dash, slash or TO, and behind feet.
- Two lists that read the same but are stored differently give one line, not none.

## Tidiness (changed lines only)
- `units-match.test.ts`: the new last test ("100 lines of one wording in a new order") builds the same two lists as the changed 100-line test above it and repeats its first two checks. Only the "one fewer" half is new.
- `units-count.test.ts`: `stands` should follow the ruling's order (lines that stood come out first), or it cannot catch finding 1.
- `listmatch.ts`: the comment above `linked` gives the reason finding 1 shows to be untrue; it changes with the fix.
- Otherwise the change is smaller and clearer than what it replaces.

## Left in the copy
- Throwaway files `raptor-port/src/engine/zz-*`. `zz-find.test.ts` holds the three findings as failing tests, and `zz-fix-listmatch.ts` holds finding 1's fix.
- Outputs in `scratch-fix-seat1/`. No existing file was changed.

---

## Seat 2, a fresh Fable: what a scheduler does

READ REPORT — seat 2, [DRAFT-COUNT-HANDOVER] step 1, fourth fix round

Who and what
- Model: Claude Fable 5.2 (claude-fable-5-2), a fresh reader; I wrote none of this code.
- Copy: D:/raptor-work/554/read-fix-seat2, the export of 119f1171ef (the copy's own repository holds one commit, 287962b "copy"). No existing file changed: git status shows only my zz-* files and my scratch folder.
- Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the fourth fix round (chat 554, 23 Dec 26)"; last heading "Your copy".
- Withheld things met: HANDOFF.md is in the copy, not opened. A listing of the briefs folder showed the file names of earlier designs and reads; none opened. The three files the brief told me to read mention earlier designs, a prototype and readers' scores in passing (the chosen design's parts 3, 4 and 8; the rule file's C.1 "the other 359"); I read those files as named and nothing behind them.

F1 to F6
- F1: FIXED BUT BROKE THE CASE NEXT TO IT. The given day is right (3; 0600H to 0710H, 0610H to 0730H), and so is every day without a twin. With a line that reads exactly the same further down, look-alike lines are still named crosswise, and three shapes that were right before the patch are now wrong. Finding 1.
- F2: fixed. 4 both ways. A colon, semicolon, comma, bracket, slash or dash behind the block, tight or spaced, FL or A, any dash, TO: the top stays a height and the time behind it goes out.
- F3: fixed for what was given (a callsign that is a number, nothing, true, an object, a list; a line or a list that is no text). One corner still throws. Finding 2.
- F4: fixed. FL and FT both give 3, both ways, with the lines as stated; also "06:00 FL", "06:00 FT", "FL IN TIME0600".
- F5: fixed. 3 both ways; "TOWER 123.450 0900" keeps its frequency. The test file itself says no ruling allows the numbered-line reading yet.
- F6: fixed as the rule states. 4 both ways, with VIPER 101/102 and VIPER 1/2.
- Not touched, confirmed: in reporting.ts the patch changes only the LEVELS pattern, its comment and clocklessWords. lineClocks, intimeFold, intimeTime and parseReportingLines are the same; lineup.ts, trafficmarks.ts and canonical.ts are not in the patch. heights/LEVELS are read only by clocklessWords; sameLines and pairLines only by units.ts.

FINDINGS, worst first

1. In a new order, a twin that stood is taken "first with first", and the retimed look-alike lines beside it are then named crosswise. Naming only; the number is right.
- Day a (traffic): TANKER 0600H, TANKER 0610H, TANKER 0600H, ST to ST, TANKER 0710H, TANKER 0730H, TANKER 0600H. This is F1's own day with an untouched copy of the first TANKER under the two.
  - Gives 3: "TANKER 0610H became 0710H", "TANKER 0600H became 0730H", new order. It was the same before the patch.
  - Asked 3: "0600H became 0710H", "0610H became 0730H", new order, as F1 says; the third TANKER stood where it was.
- Day b (in-times): VL 06:00, VL 07:00, VL 06:00, RU 08:00 to RU 08:00, VL 06:10, VL 07:10, VL 06:00.
  - Gives "VL 07:00 became 06:10", "VL 06:00 became 07:10", new order.
  - Asked, and given before this patch: "06:00 became 06:10", "07:00 became 07:10".
- Day c (traffic), no twin to start with: T 0600, T 0700, T 0800, S to S, T 0800, T 0710, T 0800 (the first retimed to the very time of the third).
  - Gives "T 0600 became T 0710", "T 0700 became T 0800".
  - Asked, and given before this patch: "T 0600 became T 0800", "T 0700 became T 0710".
- Backwards each is the same turned round.
- Place of what is asked: the brief's F1; the rule file A, "no pair crossing another" and "the list's new order never crosses two lines that look alike"; D3283 "in order".
- Cause: listmatch.ts, sameLines, the new-order part. The loop that takes lines reading the same (a.forEach, b.findIndex with stood) runs before the wording-by-wording inOrder. Where a reading has more copies on one day than the other, position alone decides which copy stood, and the free lines of that wording are then paired one off. The rule file's own step 1 says "as today" for this, so the gap is in the rule too.
- Why the new tests miss it: the random test's crosswise check builds its old and live lists with minus, which also drops the first copy. It repeats the code's own tie rule as the expected value (past misses 3 and 6).
- Exact fix: before first-with-first, for each wording that has a reading with copies on both days in unequal numbers, ask that wording's own lines for a way that keeps their order (the search sameLines already has, run on those lines alone); take it if none of its pairs cross, otherwise go on as now.
- I tried that fix as a throwaway copy, src/engine/zz-fix-listmatch.ts (made by scratch-fix-seat2/mkfix.mjs):
  - my three tests pass;
  - the number is unchanged on 59,973 different random twin-heavy days, both ways;
  - 432 of the project's 443 tests in the three patched files pass, the two 100-line tests among them (still no likeness asked);
  - the one failure is the new random test's crosswise check, for the reason above: its minus would have to allow either copy.
- Failing test: src/engine/zz-seat2.test.ts, "seat 2, F1: in a new order a twin that stood…" (three cases, both ways). Ran; fails on the code, passes on the tried fix.
- How sure: certain it happens. Whether it is a fault or falls under the settled "which of two identical lines stood" is your call. I think it is not that item: here both retimed lines are crossed, which is F1's own fault, and two of the three shapes were right before the patch.
- Would a scheduler type it: seldom. It needs two look-alike lines reading exactly the same on one day, a retimed look-alike above the one that stood, and a new order. In 79,654 simulated edit sets the tried fix and the patch named different lines 5 times.

2. unitsOf still throws on one thing a saved day can hold.
- Days (traffic): [ {"toString":1}, "TANKER 0900" ] to [ "TANKER 0910", {"toString":1} ]. The same in in-times.
- Gives: TypeError "Cannot convert object to primitive value". The stored comparison takes the day and holds an entry.
- Asked: never throws (F3; the rule file, "Never stops").
- Cause: units.ts, waveLines, texts: String(x ?? '') on an object whose own toString is no function.
- Fix: read a line that is no text through a helper that tries String and, where that throws, falls back to JSON.stringify. Use the same helper for the callsign.
- A callsign of that kind stops the stored comparison itself first (canonical.ts, untouched), so that part is not the count's.
- Failing test: zz-seat2.test.ts, "seat 2, F3: a line that is an object…". Ran.
- Would a scheduler type it: never. Hand-made or damaged data only.

APART — there before, or by the rule as written (one each)
3. A question for the owner, by D4313 as written: a line changed where it stands and a look-alike of its old words typed at the foot counts 3 with a new order nobody made; a person says 2.
   - VL 06:00, RU 07:00 to VL 06:00 WX, RU 07:00, VL 07:30 gives "VL 06:00 became VL 07:30", "VL 06:00 WX added", new order.
   - The same in traffic with TANKER 0900H gaining HOLD and a TANKER 1100H typed at the foot.
   - With this patch it now also happens to a line with a sign behind its block: JET FL100-250: 0600, HELO 500FT 0730 to JET FL100-240: 0600, HELO 500FT 0730, JET FL100-250: 0800H was 2 before (by the fault F2 mends) and is 3 now. Likewise FL and FT in-times and numbered lines.
   - A scheduler would meet this: Add row only appends, and traffic lists hold several TANKER lines. In my simulation roughly 0.4% of edit sets counted above what was done, every one of them with a reworded or re-heighted line among its edits.
   - Tests: zz-seat2.test.ts, "seat 2, apart (D4313)…" (three cases, fail with 3).
4. The settled "truly swapped and retimed" price is wider than two lines: a wave slips ten minutes and one look-alike is dragged above the others. T 0600, T 0700, T 0800, S to S, T 0810, T 0610, T 0710 now names all three off by one (0600 to 0810, 0700 to 0610, 0800 to 0710); before the patch each read plus ten. Number 4 both times.
5. The numbered-line reading also takes the tail of any one- or two-figure decimal that reads as a clock: HF 6.730, 20.000 LBS, MACH 0.850, N01.2345, the year of 22.12.2026. No number moved in what I ran. It needs his word, as the test says.
6. "TANKER FL200-250.0900" (a point tight on both sides): the 0900 is a decimal by question 4, so moved and retimed it is one removed and one added. Same as before the patch.
7. Texts that differ: design.md 2.2a step 2 and the chosen design's rule B say "the most alike first"; the rule for this fix and the code say in order, likeness only where one side has more. The rule wins; the two older texts are stale.
8. F6's rule is stricter than it need be where the other line of the wording read the same on both days. VIPER 101 STEP 0910, RU STEP 0610, VIPER 102 0900 to VIPER 102 0900 WX, VIPER 101 STEP 0910, RU STEP 0610, VIPER 102 STEP 0900 is 2 (3 before). Hand-made days only, since the In-time box writes VIPER 01:01. As the rule is written.
9. A gap in the tests, not the code: nothing holds that a line that is nothing reads as a blank line. Broken on purpose to String(x), all 416 tests of units-match.test.ts still pass. The last test in zz-seat2.test.ts tells them apart.

MY MAIN JOB — what a scheduler does, route by route (all run both ways; backwards is always the same number)
- Retime, or reword, where it stands: 1. Right.
- Drag alone: 1, the order. Drag and retime: 2. Right.
- Delete: 1. Type at the foot: 1. Delete and type the same words with another time at the foot: 2, read as "moved and retimed" where a person says removed and added; same number.
- Copy a line: 1. Copy and retime the copy: 1. Right.
- Take a time off or put one on: 1; with a drag 2. A time moved from one line to another with a third dragged: 3. Right.
- A height changed where the line stands: 1. Height changed and that line dragged: 2, read as removed and added with no new order (D4314 says so). Height changed on one line and another dragged: 3. Right.
- Formation renamed and its in-time retyped and dragged: 3 (the rename, the line, the order). Right.
- Row deleted and typed again, its line reworded and dragged: 4. Row deleted and another typed with its own line: 4. Right.
- Two waves swapped, each with a line dragged and retimed in both lists: 12. Each line's jump leads to its list at its place on the later day, its keys to the list by the wave's id. Right.
- Wave deleted and typed again: 2. A formation moved to another wave with its in-time: 3. Right.
- Where a person would not call it that: finding 1 and items 3 and 4 above; and one of several look-alikes deleted or added beside a drag, where likeness picks which goes without (left out on purpose, C.1).
- Jump and keys: every line of one list carries the same jump and keys (a list has no address per line), so two lines cannot swap them.
- What a number is taken for: I read about 140 lines as schedulers type them. Nothing new beyond items 5 and 6. "R-123", "SQUAWK 1200", "20,000 LBS" and "0900.1000" read as before the patch.

CHECKED AND FOUND SOUND
- The four test files pass as they stand: listmatch 16, units-match 416, units-count 11, units 120.
- Simulated edits with the truth kept (retime, reword, drag, delete, add, copy, slip, time off), 117,671 different pairs: no throw; the same number both ways; every line of each day either stood or is said once; no line said that reads the same; no look-alike lines crossed where nobody swapped, apart from finding 1's twins.
- The code before the patch against the code after, 118,752 different pairs: the number changed only where the reader's answer changed, or by F6's rule on clock-number callsigns. F1 moved no number.
- Odd saved values, 5,335 pairs: no throw but finding 2; never nothing beside a stored change. The number differed backwards only where one day's rows have no hidden ids and the stored comparison is itself one-sided (settled).
- Twelve deliberate breaks of the changed lines: eleven caught by the patch's tests (item 9 is the twelfth).
- The stored-but-reads-the-same case (nothing beside a blank line) says one line both ways.

Not checked: the running app or any screen; the whole suite; trafficmarks' own tests; speed beyond the patch's 100-line tests; days whose rows lack hidden ids.

TIDINESS, changed lines only
- listmatch.ts, sameLines: the "stood" loop and the "by formation" loop are the same five lines with another test; one small helper would say it once.
- sameLines' head comment still describes only the order-keeping choice, and "each day has exactly one such line left" predates "stands for every formation"; the body carries the new rule, the head understates it.
- `old.forEach(([name, ...others], i)` reads a set's only member by destructuring; "names.length !== 1" would read plainer.
- units-count.test.ts: crosswise takes its lists by minus (see finding 1).
- reporting.ts and units.ts: nothing unneeded; the comments match the code.

Files left for you: src/engine/zz-seat2.test.ts (my failing tests); zz-fix-* and zz-seat2-fix.test.ts (the tried fix and its test copies); zz-old-* (the code before the patch, for my probes); everything else in scratch-fix-seat2 (findings.txt is the short list; p1 to p11 are the probes).

---

## The rulings Opus

READER: Opus 5.6 (claude-opus-5-6), fresh and blind. My job: his rulings, the design, the tests, lost work.
Copy: D:/raptor-work/554/read-fix-opus, the export of 119f1171ef (its own git log shows one commit, d5a508f "copy").
Brief: first heading "Read brief — [DRAFT-COUNT-HANDOVER] step 1, the fourth fix round (chat 554, 23 Dec 26)", last heading "Your copy".
Withheld material: I opened no job block, earlier read, builder's order or other reader's report. The design pages I was told to read name such files; I did not follow them.
No existing file changed. My throwaway test is raptor-port/src/engine/zz-fix-opus.test.ts (3 tests: 2 fail on purpose, for findings 1 and 3). My scripts are in scratch-fix-opus.

IN SHORT: all six faults are mended as given, both ways. F6 brings in one new wrong number (finding 1). F5 reaches further than a line's number (finding 2). F1's rule contradicts a reading written in D4313's row (finding 3). A scheduler would hardly ever type any of the days behind these.

THE SIX
F1 fixed. 3 both ways; 0600H to 0710H, 0610H to 0730H. See finding 3.
F2 fixed. 4 both ways. I compared the old and new reader of words on 1.5 million made-up strings (19,860 different ones changed). Every change is a colon time after FL, a figure-point-number, or the top of a block with a sign behind it.
F3 fixed for callsigns, lines and lists. About 175,000 pairs of waves with odd values anywhere: no throw where the stored comparison does not throw, and never 0 beside a stored change. An empty (null) note still throws, as before the patch (see "There before").
F4 fixed. FL and FT, before or after the time, and "FL IN TIME06:00": 3 both ways.
F5 fixed, but it also changed something else (finding 2). 123.450 stays words.
F6 fixed for the example (4 both ways), but it broke a neighbouring case (finding 1).

FINDINGS

1. NEW WRONG NUMBER: a line that stood is counted as "left over". Ran it; sure. Failing test written.
Formations VIPER 101 and VIPER 102, in-times:
 earlier: VIPER 101 STEP 0500 | X | VIPER 101 0600 | VIPER 102 0700
 later: Y | VIPER 101 BRIEF 0510 | VIPER 101 0600
Gives 3: STEP 0500 => Y; X => BRIEF 0510; VIPER 102 0700 removed. Same number backwards.
Asked for 4: STEP 0500 => BRIEF 0510; X removed; VIPER 102 0700 removed; Y added. Before this patch it gave exactly that.
Why: D4313's row says lines that read exactly the same are matched before either test, and "exactly one" is asked of the lines left. VIPER 101 0600 stood, so one line is left for VIPER 101 each day.
Where the texts differ: rule page part A ("every formation that any line of its wording names on that day") gives 3, as the code does. So the rule page is wrong here too, against his ruling.
Cause: listmatch.ts, sameLines, `named`. It looks through all the day's lines, including those that stood.
Fix, tried: hand it only the lines left:
 const restA = without(a, b), restB = without(b, a)
 old = named(over[0], wordings(restA, worded[0]), restA, formed[0]); live the same with restB, worded[1], formed[1].
With it, 562 of the 563 tests pass. The one that fails is the new random test ("4 lines, the count is 3"), because its own counter makes the same mistake: `stands` in units-count.test.ts filters all the lines too. Mend both.
Would he type it? Almost never. It needs a three-figure callsign that reads as a clock, and the In-time box saves "VIPER 101 0600" as "VIPER 01:01 06:00".

2. ANY one or two figures and a point now make the next number a time, not only at the start of a line. Ran it; sure. Low.
Traffic: HELO ALT 1.500 | JET ALT 2.000 | ST to ST | HELO ALT 1.200 | JET ALT 2.500. Gives 3 (order and two "retimed"); before the patch 4 (two removed, two added). The same with HF 5.700 to 5.500 and HF 8.900 to 8.300.
Asked for: D4313 leaves out clock times only, and a decimal in mid-line is none. Rule page A.R4 says it numbers the line wherever it stands, so the code follows the page and the page is looser than his words.
Cause: reporting.ts, clocklessWords, the test /\d{3}\.$/ on what stands before the number.
Fix, tried: a decimal wherever a digit and a point stand straight before, unless those one or two figures open the line:
 (/\d\.$/.test(before) && !/^\s*\d{1,2}\.$/.test(before))
All 563 tests pass with it, F5's included.
Would he type it? Rarely: it needs a decimal whose last three figures read as a time, with the figure before the point unchanged, on a line that also moved.

3. F1's "first with first" contradicts D4313's row, and in a new order it now names some lines worse than before. Naming only; the number is right. Ran it; sure of the behaviour. Failing test written.
Traffic: SQ 321 0900 | SQ 322 1000 | ST to ST | SQ 322 1010 | SQ 355 1100. Gives 3, saying 321 became 322 and 322 became 355. Before the patch: SQ 322 1000 => SQ 322 1010, and SQ 321 0900 => SQ 355 1100.
The same with TANKER 0900 | TANKER 1000 | ST to ST | TANKER 1010 | TANKER 1400: it now says 0900 became 1010, where before 1000 became 1010.
D4313's reading: "where several ways of matching copies give the same number, the one whose changed lines are most alike is taken". Rule page A sets that aside in a new order, on D3283's "in order", and it wins by your brief. With no new order the lines were already named this way.
I would not change the code. Two things to do:
 - Record it: D4313's row and design v6 §2.2a (steps 2 and 5, "the most alike first") still state the old rule.
 - Add this shape to the question already waiting for the owner on swapped look-alike lines. It is not a swap: one line deleted, one retimed, one added.
Would he type it? Yes, for traffic with flight numbers, but only with a drag in the same amendment.

WHERE THE RULE PAGE OR CODE DIFFERS FROM HIS WORDS
- D4313: looser in finding 1; narrowed without a record in finding 3.
- D4314 says FL numbers are never clock times. The colon exception rests on D4317 (a formation may be called FL or FT); sound. §2.2a step 7 does not mention it.
- F5 has no ruling. The test says so itself and that he is asked before it goes live; agreed (D4303).
- A wording of which one line names a formation and another names none: the rule page's words would join it, the code does not. The code is the safer; I found no day where the number moved.
- D4309, D4210, D4197, D4293, D3336, D3283: nothing found against them in what the patch touches.

LOST WORK AND SIGNING
Every line that changed, came or left is said with its typed words, also where the match is wrong, so nobody signs for a change that is hidden. In findings 1 and 3 he would be told the wrong earlier line. The record's own entry is said only where the two lists read the same but are stored differently (hand-made data), and never beside other lines of that list.

TESTS
- Only the three announced expected values changed. No test was skipped or loosened. The changed counter in units-count.test.ts gives the old test days the same answers, and their pinned tallies did not move.
- The new random test can fail: some breaks were caught by it alone. But it repeats the code's reading of "left over" (finding 1), so it would never have shown that fault.
- Unbroken code: all 563 tests of units, units-match, units-count and listmatch pass in my plain-node runner. Through the project's own runner I saw one run through (120 of 120); another waited for a place and I did not read its result. No type-check, no app, no other test files.

BREAKS: 64 single breaks in the patched lines, 50 caught, 14 missed.
Missed, moves a number:
 - H or L no longer asked before the point: "123.0900H TANKER" and "124.1000H HELO", moved and retimed, 4 instead of 3. No test holds that order of questions.
Missed, words change, so a number could (I did not run a day for these):
 - exactly three figures before a point instead of three or more ("2026.0900");
 - FL followed by two spaces;
 - a mid-line point after a word or space kept as a decimal (much like my fix for finding 2, so no test holds the looser reading either).
Missed, names or shows another line, hand-made data only:
 - a list that is no list read as empty; an empty line shown as the word "null"; a line 0 shown as blank; an object shown as JSON; callsign 0 or false read as none.
Missed, changes nothing I could find:
 - the "no longer figure" guard on a block's top; "top not before H or L"; the tie guard in inOrder, and its margin; the last instead of the first line in the formation step; lines naming nobody left out of a wording's names.

SPEED (100 lines a list, 12 formations, both ways)
All alike, all retimed, shuffled: 4 to 13 ms. One fewer and shuffled: 22 to 28 ms (29 to 32 before). 100 lines of about 150 letters each, shuffled, one fewer: about 1.1 s, the same as before the patch and not a real day. A day of 10 waves with 12 in-times and 12 traffic lines each, all changed: 11 ms.

CHECKED AND SOUND
- About 242,000 different pairs of traffic lists, old code against new: the number never moved, nor differed backwards, and no line was named differently where there was no new order.
- One day longer than the other in a new order: likeness still picks which line goes without, in order.
- Read from the patch's file list and diff: lineClocks, intimeFold, intimeTime, parseReportingLines, lineup.ts, trafficmarks.ts and canonical.ts are untouched.

THERE BEFORE, NOT MADE WORSE
- An empty (null) entry in the day's notes throws in unitsOf where the stored comparison does not. Empty formation, jet, duty, ground or wave rows make the comparison itself throw first.
- X | VIPER 102 0700 | VIPER 101 0600 to VIPER 102 BRIEF 0710 | Y | VIPER 101 0600 gives 2 where D4313 gives 3. Same cause as finding 1; I expect its fix to mend it, but did not run this day with the fix.

TIDINESS (changed lines only)
- inOrder's last line can be `return best.pairs`: on a tie likePairs already takes first with first.
- (?!\d) after a block's top does nothing: clocklessWords already asks that the whole clock lie inside the height.
- The new comments in listmatch.ts and reporting.ts tell the story of the old fault; that belongs in the commit message.

---

## The host's reproduction and the score (chat 554, 23 Dec 26; D4122, D4125)

Run on the built code 119f1171ef and on the code before the round, 96c6734372 (`D:/raptor-work/554/repro/s1.ts`, `s2.ts`, `s3.ts`); each both ways. Every find below was reproduced.

| Find | By | New with this round | Kind |
|---|---|---|---|
| A line that stood still counts against "exactly one" (VIPER 101 / 102): 2 for 3, 3 for 4 | seat 1 and the rulings Opus, apart; seat 2 as a note (its 8) | yes | number, very rare |
| Any one or two figures and a point make a time, not only at a line's start (`HELO 5.540 MHZ`, `ALT 1.500`): 3 for 4 | seat 1 and the rulings Opus, apart; seat 2 as a note (its 5) | yes | number, very rare |
| A twin that stood lets its look-alikes be named crosswise in a new order | seat 2, alone | two of its three days, yes | naming, rare |
| In a new order "first with first" names worse where one line went and one came (SQ 321 / 322), or where a wave slipped and one line was dragged (T 0600, 0700, 0800) | the rulings Opus; seat 2 as a note (its 4) | yes | naming, can happen |
| A line reworded where it stands, and a look-alike of its old words typed at the foot: 3 with a new order nobody made, a person says 2 | seat 2, alone | no | number, can happen |
| An empty day note stops the count | seat 1 and the rulings Opus, apart | no | hand-made data |
| An object with its own `toString` stops the count | seat 2; seat 1 in passing | no (today stops on it too) | hand-made data |
| Test gaps: the H asked before the point; a line that is nothing read as blank; the new random test takes "left over" and "which twin stood" from the code's own reading | the rulings Opus; seat 2; seats 1 and 2 | - | the code is right in the first two |

**The round's own six:** F2 and F4 fixed; F3 fixed for all it named; F1 fixed as given, with the twin and "one went, one came" days beside it; F5 and F6 fixed and each broke the case next to it. **Step 1 is not passed.**

**The host's judgement.** Four rounds have each mended their faults and let small new ones in. Of what is left, the two that can really happen are not slips of the code. The rule fixes which lines are "the same line" first and only then counts, so it can tell a longer story than the lists need (3 with a new order, where 2 without one says it all); and it has no word for which look-alike became which but letters or places, never the clock. Both are choices for the owner. So no fifth patch: his answers first (`2026-12-23-draft-count-step1-questions.md`), then a fresh Fable redesigns the matching from them (D4340), with F5 and F6 judged again. **Put right the same day by the questions' check:** a general rule of "the shortest explanation", the host's first idea, breaks both of D4313's examples and D4314's sentence; the narrow forms that hold are at the foot of the questions page.

**Why the host's own count missed them.** The VIPER and the point finds: it was taught both from the design page's words, so it shared their mistake; the page was looser than D4313's row. The twins: its naming check left out lines that read the same twice. A check must be written from his ruling, not from the page under test.

**Seats:** Astra out of allowance until 27 Dec, 5:58 am: a fresh Opus sat for Astra 1, a fresh Fable for Astra 2; nothing owed (D3464).
**Tokens:** the design (Fable) 259,292; the build (Opus) 466,783; seat 1 317,094; seat 2 450,063; the rulings Opus 322,814. **Faults traced (D4123):** the VIPER, the point and the twin finds are all in the design's own text (Fable's), which the host passed.
