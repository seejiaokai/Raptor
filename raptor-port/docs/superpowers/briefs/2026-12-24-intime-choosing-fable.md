<!-- [INTIME-ONE-RULE]: how the reader chooses, by a fresh Fable (extra), 24 Dec 26, 03:45 to 04:25; its prototype and figures on his PC, D:/raptor-work/567/choice/. The host's scores and decisions: the plan, section 16 -->
# Report: how the in-time reader chooses ([INTIME-ONE-RULE]), fresh Fable, 24 Dec 26, 03:45 to 04:25

**Outcome.** The prototype mends about a third of the lines that are silently late today and moves no line the project already holds, but it does not meet the mark on the reader's lists. On my own everyday lines it reads 112 of 113 right with none later or lost unseen. On the reader's everyday list it stays at 141 of 152, and 1 later and 7 lost stay unseen unless the "not sure" switch is on. Nothing in the project was changed or committed. Everything is in `D:/raptor-work/567/choice/`; `design.md` there (197 lines) is the full account.

VL takes off 12:40 and RU 13:40 in every example.

## 1. The cause

1. **The table is asked a question it cannot answer.** It weighs each way of sharing a line's words by how untidy it is. That says how a line reads, not when a man must be in, nor which mistake is the dangerous one. Two ways one point apart can put VL in at 09:00 or 10:20. The lightest wins, and the app speaks as if sure.
2. **So every mend moved another line.** The points are shared by every line, so mending one family by a point or a list word shifts another.
3. **The obvious cure fails, measured.** "Of the close ways, the earliest always wins" turns 29 of the 1,175 held lines wrong and makes 59 of 604 test lines early (`0900 VL, RU 1000, TG 1030` gives RU 09:00). Closeness in points is good for doubting a reading, not for choosing one.
4. **Some lines truly cannot be known:**
   - `IN TIME 0900 VL SIM 1020`: is RU in at 09:00, or not on the line?
   - `0900 VL BRIEF CANX` beside `1020 VL BRIEF`, and `VL 0900 STEP LATER` beside `VL 1155 STEP`: the in-time, or the brief's own time?
   - `VL IN TIME 0900 UR 1000` beside `VL IN TIME 0900 SIM 1020`: a slip for RU, or VL's sim?
   - `VL 0900/1000 RU`: which name goes with which time?
   - `VL 0830, ALL 0900`: VL again, or everyone else?

So it is mostly the table, partly the lists, and for a small rest the line itself. In all three the app has no idea of the safe side and no way to say "not sure".

## 2. The rule: the safe way

The in-time is the first thing of a crew's day, so of two times that could be a formation's, the earlier is both the safe side and the likelier.

**The table still says how the line reads. But where a formation's time rests on something weak, the formation is never in later than a time on the same row that says IN TIME plainly and could be theirs. Whatever earlier time is then still passed over is told by the one note.**

"Weak" is three things. None adds a list word and none changes the table.

1. **A remark never puts a man in later.** A time with only a remark's words (`SIM 1020`, `WX BY 0930`) does not keep a formation from an earlier time that says IN TIME or REPORT, if no stop stands between that time and the formation's name. If that IN TIME named nobody, it keeps the name beside it. `IN TIME 0900 VL SIM 1020` gives VL 09:00 and RU nothing (today VL 10:20, RU 09:00).
2. **The whole wave's in-time stays the wave's (D500).** An IN TIME that names nobody, after a formation with its own plain time, is everyone else's: after a stop, or where no formation is named between the two times, and only where nobody ends later. `VL IN TIME 0830, ALL IN TIME 0900` gives VL 08:30, RU 09:00 (today RU is left out).
3. **Nearness alone never makes a man later than the wave.** A formation that has an unnamed IN TIME only because the line spoke of it last is never in later than the wave's in-time on the same row. One formation takes the wave's time; several are told. That row is no longer cut in two.

- **"Close"** is within 3 points of the lightest. At 2, 17 more lines stay later with no note.
- **Not fewer rules.** I could not take a rule out of the table in the hour; this adds three small rules and one note and removes nothing.

## 3. What the app does when it is not sure: one note, one switch

- **`off`:** today.
- **`early`** (his coming question): a typed time the line does not use, earlier by the clock than the one it gives a formation.
- **`unsure`** (the switch, off until he answers), with the same words, also tells:
  - another close way that has a formation in earlier;
  - a brief, step or take-off that may be only talked of (`0900 VL BRIEF CANX`);
  - a line that names a formation and leaves it out, with a time earlier than the brief's own (`VL 0900 - 1240 T/O`);
  - rule 3, where several formations are involved.

For a formation left out the words are mine and unreviewed: "VL: In-time line 1 has a time, 09:00, that the app does not use for VL. Check the in-time."

**Your message at 04:18 (the walk's silent family).** I built the signal and measured it, and left it switched off (`OPTIONS.lone`).
- **What it is:** a time nobody uses while a formation has no in-time at all, where the line gives another formation its time, the unused time is no brief's own, and it is earlier than the left-out formation's default (take-off less 3 hours).
- **What it catches:** all five walk lines (`VL 0900 EVERYONE ELSE 1000`, `VL 0900 EVERYBODY 1000`, `VL IN TIME 0900 UR 1000`, `VL 0900, R 1000`, `VL 0900 WX 1000 ALL`), and "lost with no note" falls from 13 to 9 of 604.
- **What it costs:** it falls on about 1 good line in 20 (57 of 1,175 held lines against 23; 6 of my 113 everyday against 1). `VL IN TIME 0900 + WX/NOTAMS BY 0930` and `VL IN TIME 0900-0930` tell RU. The app cannot tell `UR 1000` from `SIM 1020`. It is his to weigh.
- **Not covered:** the three harmless things (`VL IN TIME 9 RU IN TIME 10` cut oddly; `EXCEPT` left hanging; a `)` left). They are the cut's tidying, not the choosing.

## 4. The figures: today's build beside the prototype

| Lines | Build | right | right, noted | early | extra man in | later, noted | **LATER, NONE** | lost, noted | **LOST, NONE** |
|---|---|---|---|---|---|---|---|---|---|
| The 241 rows | prototype | **none differs** | | | | | | | |
| Held lists, 1,175 | today | 1,175 | 0 | 0 | 0 | 0 | **0** | 0 | **0** |
| | prototype, off | 1,175 | 0 | 0 | 0 | 0 | **0** | 0 | **0** |
| | note `early` | 1,167 | 8 | 0 | 0 | 0 | **0** | 0 | **0** |
| | note `unsure` | 1,152 | 23 | 0 | 0 | 0 | **0** | 0 | **0** |
| My everyday, 113 | today | 110 | 0 | 0 | 1 | 0 | **1** | 0 | **1** |
| | prototype, off | 112 | 0 | 0 | 1 | 0 | **0** | 0 | **0** |
| | note `unsure` | 111 | 1 | 0 | 1 | 0 | **0** | 0 | **0** |
| My awkward, 58 | today | 46 | 0 | 1 | 0 | 0 | **7** | 0 | **4** |
| | prototype, off | 52 | 0 | 1 | 0 | 0 | **3** | 0 | **2** |
| | note `early` | 49 | 3 | 1 | 0 | 1 | **2** | 0 | **2** |
| | note `unsure` | 49 | 3 | 1 | 0 | 3 | **0** | 1 | **1** |
| Reader's everyday, 152 | today | 141 | 0 | 2 | 0 | 0 | **1** | 1 | **7** |
| | prototype, off | 141 | 0 | 2 | 0 | 0 | **1** | 1 | **7** |
| | note `unsure` | 140 | 1 | 2 | 0 | 1 | **0** | 8 | **0** |
| Reader's odd, 91 | today | 66 | 0 | 5 | 3 | 0 | **7** | 1 | **8** |
| | prototype, off | 66 | 0 | 5 | 3 | 0 | **7** | 1 | **8** |
| | note `early` | 65 | 1 | 5 | 3 | 7 | **0** | 1 | **8** |
| | note `unsure` | 64 | 2 | 5 | 3 | 7 | **0** | 7 | **2** |
| Reader's probes 1 to 3, 190 | today | 69 | 0 | 7 | 19 | 0 | **52** | 4 | **38** |
| | prototype, off | 102 | 0 | 7 | 19 | 0 | **30** | 4 | **28** |
| | note `early` | 99 | 3 | 7 | 18 | 9 | **21** | 5 | **27** |
| | note `unsure` | 94 | 8 | 7 | 18 | 25 | **5** | 22 | **10** |
| All 604 (reader's 433, my 171) | today | 432 | 0 | 15 | 23 | 0 | **68** | 6 | **58** |
| | prototype, off | 473 | 0 | 15 | 23 | 0 | **41** | 6 | **45** |
| | note `early` | 464 | 9 | 15 | 22 | 17 | **24** | 7 | **44** |
| | note `unsure` | 458 | 15 | 15 | 22 | 36 | **5** | 38 | **13** |

One or two "wrong and noted" lines in some rows are left out; they are in `figs.txt`.

- **Generators:** one formation 544 of 544 right, two formations 3,264 of 3,264, as today.
- **First reader's lists (624 lines):** the same totals as today.
- **The promises** (fold, cut, cut twice, one door, the bold): 6,000 made-up lines, no failure.
- **My lines:** 171, answers written before any was run (`mine.txt`), 113 of them everyday. I wrote them after reading the code and seeing the reader's results, so they are kinder than a hidden set.

**Against the mark.**
- **Everyday:** met on my lines (99% right, none later or lost unseen). Not met on the reader's list: 93% right, as today, and clean of unseen misses only with the switch on.
- **Awkward, switch on:** none later unseen on my lines or the reader's odd lines; 5 of the reader's 190 probe lines are still later unseen.

**Each part taken out (all 604 lines):**

| Taken out | What breaks |
|---|---|
| Rule 1, the remark | 27 fewer right; 26 more later with no note |
| Rule 1 never keeping the name beside IN TIME | 24 more lines with an extra man in |
| Rule 2, the wave's in-time | 14 fewer right; 13 more lost with no note |
| Rule 3, nearness | switch on: 17 more later with no note |
| The talked-of brief (note only) | switch on: 7 more lost with no note |
| The order-of-a-day net (note only) | switch on: 3 more lost with no note |
| Tried and not taken: an unsure row is never cut | 2 fewer later unseen, but needless notes go from 23 to 52 in 1,175 |

## 5. What is still wrong (a list he can be told)

1. **A step or brief that takes the only time:** `VL 0900 STEP LATER`, `VL 0900 STEP TOGETHER WITH RU`. Nobody in, no note even with the switch on; `VL 1155 STEP` must stay a step line (D4458).
2. **Everyone, or a slip, in words the app does not know:** the walk's five lines, `VL 0830, EVERYONE ELSE 0900`, `VL IN TIME 0830 (WX), WAVE 0900`. RU is left out unseen unless the walk's signal is on. `ALL IN TIME`, `EVERYBODY IN TIME` and a bare `IN TIME` after a formation's own now work.
3. **The remark first, then the name:** `IN TIME 0900 SIM 1000 VL`, `IN TIME 0900, WX 0930 VL`, `IN TIME 0900 WALK 1155 VL`. VL late, unseen.
4. **Name last, written twice:** with a stop it is told (switch on) but not read right; with no stop it is still later unseen.
5. **A line that names nobody, all dashes:** `0900 - 1020 BRIEF - 1155 STEP - 1240 T/O`. Nobody in, no note.
6. **The reader's findings 4 and 8 are untouched:** `VL IN TIME 1 HR BEFORE 1020 BRIEF`, `VL (4) 0900 RU (2) 1000`. Both have ready cures.
7. **`0900 BRIEF 1020 VL`** still gives 10:20, told only by the `early` note.
8. **Early and extra-man lines are as today** (15 and 23 of 604).
9. **`VL TO DO WX, IN TIME 0900`** leaves RU out (D504 as built).
10. **The note falls on some good lines.**
    - `early`: 8 of 1,175, such as `VL SIM 0800 IN TIME 1000`, `VL 500 FT IN TIME 0900`, `DOORS OPEN 0800, VL IN TIME 0900`. He should see these before saying yes.
    - `unsure`: 23 of 1,175, 1 of my 113 everyday, 1 of the reader's 152.
11. **Across midnight** the choice compares clocks as typed, not by the evening-before rule (D503).

## 6. What the builder must know

- **Files:** `proto_read.ts` is the reader with the change (717 lines against 650), `proto.ts` is `reporting.ts` with the note, `proto_net.ts` holds two small nets. `mk.mjs` makes all three from the project's files by named swaps, so it is the exact list of changes. `patch1.mjs` to `patch12.mjs` are only how it grew.
- **Switches:** `OPTIONS.choice` (`soft` the rule, `light` today's build exactly, `safe` the rejected one), `margin` 3, `note`, and one per part (`remark`, `whole`, `wave`, `near`, `net`, `talked`; `lone` and `hold` off).
- **Speed:** the prototype finds close ways by reading every way in turn, up to 1,500 a line. That is too slow to ship and not timed; the close ways should be kept inside the existing search.
- **Tests:** no held line and none of the 241 rows moves, so every new answer needs its own test. Rule 3 also changes how one kind of row is stored (not cut).
- **A trap I fell into:** a count read as a try at a time (`VL 3 & 4`) counts as the formation's "last time" unless only readable times are asked. It gave RU 09:00 on `VL 1 & 2 IN TIME 0800, VL 3 & 4 IN TIME 0900`.
- **His to rule before it ships:**
  - the switch itself;
  - that the `unsure` note may fall on a line the app reads as only about a brief (it narrows D4458's "no red note");
  - the second note's words;
  - rule 2's reading of D500;
  - the walk's signal and its cost.

## 7. Not checked

- The app, any screen, the project's tests, and the type check (the prototype was bundled, never type-checked).
- Speed.
- The 241 rows with the note on.
- The mixed generator.
- Lines across midnight, and the rally box with these lines.
- Waves of three or more formations beyond the reader's few lines.
- The bold on a reading that rule 1 or 3 moved.
- Which of the 23 good held lines the `unsure` note falls on, one by one.
- The reading list: I skimmed the plan's sections 15 and 12 and only the headings of the built design; I did not read them whole.
- Not opened: `567-sealed`, `567/scn`, the evidence sheet, `HANDOFF.md`.

Files are in `D:/raptor-work/567/choice/`:
- design.md
- proto.ts
- proto_read.ts
- proto_net.ts
- mk.mjs
- mine.txt
- coord.txt
- figs.txt
- abl.txt

---

# Its design.md, whole

# How the in-time reader chooses: the cause, and one rule that knows the safe side

Fresh Fable, 24 Dec 26, 03:45 to 04:40, for [INTIME-ONE-RULE]. Nothing in the project was changed. Everything is in
`D:/raptor-work/567/choice/`. VL takes off 12:40 and RU 13:40 in every example.

## 1. The cause

1. **The table is asked a question it cannot answer.** It weighs every way of sharing a line's words among its times by
   how untidy the way is. That says how a line READS. It does not say when a man must be in, nor which mistake is the
   dangerous one. Two ways one point apart can put VL in at 09:00 or at 10:20, and the table has no column for that.
   The lightest wins, and the app then speaks as if it were sure.
2. **So every mend moved another line.** Each round mended a family by moving points or adding a word to a list. The
   points are shared by every line, so another family moved (finding 1 became worse than before the job; the reader's
   cure for finding 2 broke 10 held lines).
3. **The obvious cure does not work either, and I measured it.** "Of the close ways, the earliest always wins" turns
   29 of the 1,175 held lines wrong (20 early, 9 with an extra man in) and makes 59 of 604 test lines early:
   `0900 VL, RU 1000, TG 1030` gives RU 09:00. Closeness in points is good for DOUBTING a reading, not for choosing one.
4. **Some lines truly cannot be known.** No table and no list will read these for certain:
   - `IN TIME 0900 VL SIM 1020`: VL is in at 09:00 either way, but is RU in at 09:00 too, or not on this line at all?
   - `0900 VL BRIEF CANX` beside `1020 VL BRIEF`, and `VL 0900 STEP LATER` beside `VL 1155 STEP`: the in-time, or the
     brief's and the step's own time (which his D4458 says puts nobody in, with no note)?
   - `VL IN TIME 0900 UR 1000` beside `VL IN TIME 0900 SIM 1020`: a slip for RU's in-time, or only VL's sim?
   - `VL 0900/1000 RU`, `0900 VL RU 1000`: which name goes with which time?
   - `VL 0830, ALL 0900`: a second time for VL, or everyone else's?

So: mostly the table (it chooses where it can only doubt), partly the lists (ALL, EVERYONE, a brief only talked of),
and for a small rest the line itself. The missing piece is the same in all three: the app has no idea of the safe side
and no way to say "not sure".

## 2. The rule: the safe way

What the table lacks is the order of a crew's day. **The in-time is the first thing of the day.** Any other time said
of a formation (a sim, a brief, WX by, a take-off) is later. So of two times that could be a formation's in-time, the
earlier is both the safe side and the likelier. One sentence:

> The table still says how the line reads. But where a formation's time rests on something weak, the formation is
> never in later than a time on the same row that says IN TIME plainly and could be theirs. Whatever earlier time is
> then still passed over is told by the one note.

"Weak" is three things, each one small rule. None adds a word to a list, and none changes the table.

| | The rule | Example | What it gives |
|---|---|---|---|
| 1 | **A remark never puts a man in later.** A time with only a remark's words (`SIM 1020`, `WX BY 0930`) does not keep a formation from an earlier time that says IN TIME or REPORT, if no stop stands between that time and the formation's name. If that IN TIME named nobody, it keeps the name beside it. | `IN TIME 0900 VL SIM 1020` | VL 09:00, RU not on the line (today VL 10:20, RU 09:00) |
| 2 | **The whole wave's in-time stays the wave's** (his D500). An IN TIME that names nobody, after a formation that has its own plain time, is everyone else's: after a stop, or where no formation is named between the two times. Only where that leaves nobody later. | `VL IN TIME 0830, ALL IN TIME 0900` | VL 08:30, RU 09:00 (today RU is left out) |
| 3 | **Nearness alone never makes a man later than the wave.** A formation that has an unnamed IN TIME only because the line spoke of it last is never in later than the whole wave's in-time on the same row. One formation takes the wave's; several are told. Such a row is not cut in two. | `IN TIME 0900 BRIEF 1020 VL; IN TIME 1000 BRIEF 1120 RU` | told (today both 10:00, unseen, the row cut in a wrong place) |
| 4 | **The one note** (section 3) tells what is left. | | |

**What "close" means.** A way within 3 points of the lightest. I tried 1, 2 and 3: at 2 the remark rule mends far
fewer lines (17 more stay later with no note, switch off or on).

**Kept as it is:** one door; a word belongs to one time; a row is cut only where each part reads the same; the table of
11 faults and every word list, unchanged. `OPTIONS.choice='light'` is today's build exactly (checked on 243 lines).

**Fewer rules? No.** I could not take a rule out of the table in the hour. This adds three small rules and one note
beside it and removes nothing. What it buys: the table no longer has to be right on close calls.

## 3. What the app does when it is not sure: one note, one switch

The note he is about to be asked about: *"VL: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the
in-time."* The same note can cover "not sure". `OPTIONS.note`:

- **`off`**: today.
- **`early`** (his question, recommended yes): a typed time the line does not use, EARLIER by the clock than the one it
  gives a formation. Old times (`WAS 0800`) do not count.
- **`unsure`** (the switch, OFF until he answers): also where the app could have put a formation in earlier, or in at all:
  - another close way has the formation in earlier;
  - a brief, a step or a take-off that may be only talked of (`0900 VL BRIEF CANX`: its word has another word beside
    it, no time straight beside it, a time before it);
  - the order of a day: a line that names a formation and leaves it out, with a time earlier than the brief's, the
    step's or the take-off's own (`VL 0900 - 1240 T/O`, `VL (T/O 1240) 0900`);
  - rule 3, for several formations.
  For a formation left out the words are: *"VL: In-time line 1 has a time, 09:00, that the app does not use for VL.
  Check the in-time."* (mine, not reviewed, D4345).
- **The coordinator's signal, measured and NOT switched on** (`OPTIONS.lone`): a time nobody uses while a formation of
  the wave has no in-time at all. Built as: the line gives another formation its time, the unused time is no brief's,
  step's or take-off's own, and it is earlier than the left-out formation's default in-time (take-off less 3 hours),
  so the app may be putting that formation in later than typed. It tells all five of the walk's lines
  (`VL 0900 EVERYONE ELSE 1000`, `VL 0900 EVERYBODY 1000`, `VL IN TIME 0900 UR 1000`, `VL 0900, R 1000`,
  `VL 0900 WX 1000 ALL`) and takes "lost with no note" from 13 to 9 of 604. But it also falls on about 1 good line in
  20 (57 of 1,175 against 23; 6 of my 113 everyday against 1): `VL IN TIME 0900 + WX/NOTAMS BY 0930` and
  `VL IN TIME 0900-0930` tell RU. The app cannot tell `UR 1000` from `SIM 1020`. His to weigh.

## 4. The figures (today's build beside the prototype)

Counted per line: right · right but noted · early · extra man in (a formation given a time the line did not mean for
it; the safe side) · later with a note · **LATER WITH NONE** · lost with a note · **LOST WITH NONE**.
Full output: `figs.txt`, `abl.txt`.

| Lines | Build | right | right, noted | early | extra | later, noted | **LATER, NONE** | lost, noted | **LOST, NONE** |
|---|---|---|---|---|---|---|---|---|---|
| The 241 rows | prototype | **241, none differs** | | | | | | | |
| Held lists, 1,175 | today | 1,175 | 0 | 0 | 0 | 0 | **0** | 0 | **0** |
| | prototype, off | 1,175 | 0 | 0 | 0 | 0 | **0** | 0 | **0** |
| | note `early` | 1,167 | 8 | 0 | 0 | 0 | **0** | 0 | **0** |
| | note `unsure` | 1,152 | 23 | 0 | 0 | 0 | **0** | 0 | **0** |
| My everyday, 113 | today | 110 | 0 | 0 | 1 | 0 | **1** | 0 | **1** |
| | prototype, off | 112 | 0 | 0 | 1 | 0 | **0** | 0 | **0** |
| | note `unsure` | 111 | 1 | 0 | 1 | 0 | **0** | 0 | **0** |
| My awkward, 58 | today | 46 | 0 | 1 | 0 | 0 | **7** | 0 | **4** |
| | prototype, off | 52 | 0 | 1 | 0 | 0 | **3** | 0 | **2** |
| | note `early` | 49 | 3 | 1 | 0 | 1 | **2** | 0 | **2** |
| | note `unsure` | 49 | 3 | 1 | 0 | 3 | **0** | 1 | **1** |
| Reader's everyday, 152 | today | 141 | 0 | 2 | 0 | 0 | **1** | 1 | **7** |
| | prototype, off | 141 | 0 | 2 | 0 | 0 | **1** | 1 | **7** |
| | note `unsure` | 140 | 1 | 2 | 0 | 1 | **0** | 8 | **0** |
| Reader's odd, 91 | today | 66 | 0 | 5 | 3 | 0 | **7** | 1 | **8** |
| | prototype, off | 66 | 0 | 5 | 3 | 0 | **7** | 1 | **8** |
| | note `early` | 65 | 1 | 5 | 3 | 7 | **0** | 1 | **8** |
| | note `unsure` | 64 | 2 | 5 | 3 | 7 | **0** | 7 | **2** |
| Reader's probes, 190 | today | 69 | 0 | 7 | 19 | 0 | **52** | 4 | **38** |
| | prototype, off | 102 | 0 | 7 | 19 | 0 | **30** | 4 | **28** |
| | note `early` | 99 | 3 | 7 | 18 | 9 | **21** | 5 | **27** |
| | note `unsure` | 94 | 8 | 7 | 18 | 25 | **5** | 22 | **10** |
| All 604 (reader's and mine) | today | 432 | 0 | 15 | 23 | 0 | **68** | 6 | **58** |
| | prototype, off | 473 | 0 | 15 | 23 | 0 | **41** | 6 | **45** |
| | note `early` | 464 | 9 | 15 | 22 | 17 | **24** | 7 | **44** |
| | note `unsure` | 458 | 15 | 15 | 22 | 36 | **5** | 38 | **13** |

(One or two "wrong and noted" lines in some rows are left out of the table; they are in `figs.txt`.)

- **The generators:** one formation 544 of 544 right, two formations 3,264 of 3,264: the same as today. The first
  reader's lists (624 lines): the same totals as today.
- **The promises** (fold, cut, cut twice, one door, the bold): 6,000 made-up lines, 833 cuts, 1,277 joins, no failure.
- **My own lines:** 171, answers written before any was run (`mine.txt`), 113 of them everyday. Written after I had
  read the code and seen the reader's results, so they are kinder than a hidden set.

**Against the mark.** Everyday: on my lines 112 of 113 right (99%), none later or lost unseen. On the reader's harsher
everyday list 141 of 152 (93%, as today): with the switch off 1 later and 7 lost unseen remain, with it on none.
Awkward, switch on: none later unseen on my lines and on the reader's odd lines; 5 of the reader's 190 probe lines are
still later unseen. **So the mark is met on my lines and not on the reader's.**

## 5. What each rule is for: take it out (all 604 lines)

| Taken out | What breaks |
|---|---|
| Rule 1, the remark | 27 fewer right; 26 more later with no note (67 against 41) |
| Rule 1 never keeping the name beside IN TIME | 24 more lines with an extra man in (RU in at VL's 09:00) |
| Rule 2, the wave's in-time | 14 fewer right; 13 more lost with no note (58 against 45) |
| Rule 3, nearness | switch on: 17 more later with no note (22 against 5) |
| The talked-of brief (note only) | switch on: 7 more lost with no note |
| The order-of-a-day net (note only) | switch on: 3 more lost with no note |
| "Close" at 2 points, not 3 | 17 more later with no note, switch off or on |
| Tried and NOT taken: an unsure row is never cut | 2 fewer later unseen, but needless notes go from 23 to 52 in 1,175 |

## 6. What it still gets wrong (for him)

1. **A step or brief that takes the only time:** `VL 0900 STEP LATER`, `VL 0900 STEP TOGETHER WITH RU`. Nobody in, no
   note even with the switch on. `VL 1155 STEP` must stay a step line (D4458); the two cannot be told apart.
2. **Everyone, or a slip, in words the app does not know:** `VL 0830, EVERYONE ELSE 0900`, `VL 0900 EVERYBODY 1000`,
   `VL IN TIME 0900 UR 1000`, `VL 0900, R 1000`, `VL 0900 WX 1000 ALL`, `VL IN TIME 0830 (WX), WAVE 0900`. RU is left
   out, unseen, unless the coordinator's signal is switched on (section 3, with its cost). `ALL IN TIME`,
   `EVERYBODY IN TIME` and a bare `IN TIME` after a formation's own now work.
3. **The remark first, then the name:** `IN TIME 0900 SIM 1000 VL`, `IN TIME 0900, WX 0930 VL`,
   `IN TIME 0900 WALK 1155 VL`. VL late, unseen. No close way has him earlier.
4. **Name last, written twice:** with a stop it is told (switch on) but not read right; with no stop at all
   (`IN TIME 0900 BRIEF 1020 VL IN TIME 1000 BRIEF 1120 RU`) it is still later unseen.
5. **A line that names nobody, all dashes:** `0900 - 1020 BRIEF - 1155 STEP - 1240 T/O`. Nobody in, no note.
6. **A count or a take-off in brackets:** `VL (4) 0900 RU (2) 1000`, `VL (T/O 1240): 0900, RU (T/O 1340): 1000`.
   Untouched (the reader's finding 8 has a ready cure). **`VL IN TIME 1 HR BEFORE 1020 BRIEF`** still 10:20 (finding 4).
7. **`0900 BRIEF 1020 VL`** still gives 10:20; it is told only by the `early` note.
8. **Early and extra-man lines are as today** (15 and 23 of 604): `0900 VL 1000 RU T/O NO CHANGE`, `VL 0900/1000 RU`.
9. **`VL TO DO WX, IN TIME 0900`** leaves RU out (his D504 as built; the open question to him stands).
10. **The note falls on some good lines.** `early`: 8 of 1,175, such as `VL SIM 0800 IN TIME 1000`,
    `VL 500 FT IN TIME 0900`, `DOORS OPEN 0800, VL IN TIME 0900`: the note doing what it says, so he should see these
    before saying yes. `unsure`: 23 of 1,175 (2%), 1 of my 113 everyday, 1 of the reader's 152.
11. **Across midnight** the choice compares the clocks as typed, not by the evening-before rule (D503). Not tested.
12. **Not covered, seen on the walk, harmless:** `VL IN TIME 9 RU IN TIME 10` cut as `VL IN TIME` and `9 RU IN TIME 10`;
    `IN TIME 0900 EXCEPT RU 1000` leaving `EXCEPT` hanging; `VL IN TIME 0900 (RU 1000)` leaving a `)`. The cut's own
    tidying, not the choosing; not looked at.

## 7. For the builder

- `proto_read.ts` is the reader with the change (about 720 lines against 650), `proto.ts` is `reporting.ts` with the
  note, `proto_net.ts` the two small nets. **`mk.mjs` makes all three from the project's own files by named swaps:
  read it as the exact list of changes.** `patch1.mjs` to `patch12.mjs` are only how `mk.mjs` grew.
- `OPTIONS`: `choice` (`soft` the rule, `light` today, `safe` the rejected one), `margin` 3, `note`, and one switch a
  part (`remark`, `whole`, `wave`, `near`, `net`, `talked`, `lone` off, `hold` off). The cache key holds them.
- **The prototype finds the close ways by reading every way in turn** (`FORCE.at`, up to 1,500 a line). Too slow to
  ship and not timed. Keep the close ways inside the search that is already there instead.
- A reading carries `alt` (the earlier time another way gives a formation), `spare` (typed times unused), `loose`
  (those that are no brief's own), `soft`, `firm`, `named`, `held`. The note is `REPORT_LEFTOVER` in `lineNotes`.
- Rule 3 changes how one kind of row is stored: it is no longer cut. Rules 1 and 2 change which time a line gives.
  No held line and none of the 241 rows moves, so every new answer needs its own test.
- **A trap I fell into:** a count read as a try at a time (`VL 3 & 4`) is "the last time" of its formation unless
  only readable times are asked. It gave RU 09:00 on `VL 1 & 2 IN TIME 0800, VL 3 & 4 IN TIME 0900`.
- **His to rule before it ships:** the switch itself; that the `unsure` note may fall on a line the app reads as only
  about a brief (it narrows D4458's "no red note"); the words of the second note; rule 2's reading of D500; the
  coordinator's signal and its cost.

## 8. Not checked

The app, any screen, the project's tests, the type check (the prototype was bundled, never type-checked), speed, the
241 rows with the note on, the mixed generator, lines across midnight, the rally box with these lines, a wave of three
or more formations beyond the reader's few lines, the bold on a reading that rule 1 or 3 moved. Which of the 23 good
held lines the `unsure` note falls on was not gone through one by one. I skimmed the plan's sections 15 and 12 and the
headings of the built design, and did not read them whole.
