# [INTIME-ONE-RULE] second redesign — report (fresh Fable, chat 577, 24 Dec 26)

**Status:** done. The prototype is built and scored. Nothing in the project was changed, nothing committed, no helper started, no browser, no project test suite, the sealed folder not opened. Everything is in `D:/raptor-work/577/fable2/`.
**Thinking level:** extra, as the brief set.
**Time:** well over the 60 minutes asked. The first full design cured finding 1 but left gaps on the generated lines (time before the name, slash lists, the job written first), and closing them took several more rounds.

---

## 1. The cause

Every round so far listed the cases where the red note must speak. Silence was whatever was left over, so each line shape nobody had listed was silent by default. Three things then produced silence where nothing had been proven:

1. **The points table pushed a job-only name onto another formation's time.** `shareOne` charges a name left without a time (`FAULTS.loose`), so in `IN TIME 0900, RU 1000, VL TO DO WX` the cheapest reading is the swapped one. The same pressure acts in four later steps (the "every formation named" test, the `says` re-read, list grouping, and `remark` taking a whole way), which is why curing the cost alone left the fault alive in other orders.
2. **The cut made doubt vanish.** A row was cut wherever the pieces gave the same times. Each piece alone looks plain, so the doubt the whole row carried was gone, and only the text is saved.
3. **Word lists switched the note off.** One listed job word after the time, a "how he comes" word, or a name after WITH/BY/TO was enough to silence a line that also held unlisted words.

The note's own test ("is this time tied to this formation?") was asked only of a time that said it was the wave's.

## 2. The design, and what makes silence safe

**Yes to the brief's question: the reader must prove a line plain before it may stay silent, by the line's shape.**

**(a) A name with only a job wants no time.** Between two stops the stretch holds a formation's name and words, and no time, no IN TIME or REPORT, no brief. No word list. Such a name costs nothing when left without a time, takes the wave's time where the line gives one, and never takes another formation's.

**(b) What "plain" is.** For each time given to a formation, one question: does its name stand plainly beside that time? That means: name and time in one stretch; nothing between them but small words, IN TIME, a brief's own time, or words with no stop; past a stop only where the name has no words of its own (or only WX/NOTAMS to do, or the words that say its time changed, as `RU LATE, 1000`); no other possible in-time between; no other formation's untimed name straight on the time's other side. Three outcomes:

| The line's shape | What happens |
|---|---|
| Plain | Silence allowed |
| Plain, but words that may be what the time is for (any word between name and time, or any word after it other than WX/NOTAMS to do) | Told of the wave's earlier time, as `RU ACM 1000` is today |
| Not plain | That formation is told of every earlier time on its line that could be an in-time. If no formation is held to the time by name, a formation left with none gets "can't tell who the 09:00 is for" |

A formation only spoken of on another's line (after WITH, BY, TO) is never in later than the wave's time.

**(c) The cut and the reload.** A row is cut only where every time in it is proven plain; otherwise it is saved whole as one line. So a cut line is plain alone, and an uncut row is read whole again. The doubt is never stored: it is worked out from the saved text at every asking. Checked on 3,147 lines saved and typed again from the saved text: none cut again, no in-time moved, no note changed.

**Two closed word lists remain on the silent side**, and I could not remove them without breaking pinned everyday lines: the usual job after a time (WX, NOTAMS, with TO DO) and the "his time changed" words (LATE, DELAYED TO; `BACK` taken out). The difference: every word after the time must be on the list. One listed word no longer silences unlisted ones.

**Needless notes on everyday lines:** 5 of the reader's 320 (1.6%), the same count as before but not the same five (section 4). He was told 2 to 5 in 100.

**What makes the next round the last — plainly, I cannot promise it.** What has changed is the direction of failure: an unknown shape now gets a note, where before it got silence. Silent lateness can now come from only two places: the `beside` test wrongly calling a shape plain (one known case, section 7), and early-side silence, which no note covers today (section 10). A next blind read should be told to attack exactly `beside`: find a line it calls plain that is not.

## 3. Work order for the builder

All changes are exact old/new text by letter in `D:/raptor-work/577/fable2/mk.mjs` (`node mk.mjs` rebuilds the prototype). `proto.diff` is the diff against `3b0efdace6` (399 lines, two files). **The letters are proven together, not one by one**: A alone leaves a needless note on the pinned `VL TO DO WX, IN TIME 0900. RU TO DO NOTAMS, IN TIME 1000` until C to E are in. Write each failing line as a test first.

**The branch has moved on** (D4479, the `slip` field). I applied the same edits to a copy of the two files at `1c25967836`: every place still matches (`node mk.mjs ABCDEFGH head headproto`); `proto-on-head.diff` is that diff. On those files all 3,147 lines give the same in-times and saved lines as the prototype; notes differ only by the builder's own new words.

| Letter | Change, and where | Failing line first (old → must be) |
|---|---|---|
| **A** | A name with only a job wants no time. `intimeread.ts`: `Tok.job`; new `jobs()` after `pairs` in `words()`; in `shareOne`'s `part()` a job name left loose costs 0 and gives way past a stop to the name beside the time; `mean` (`busy`) ignores a job's words; the "every formation named" test skips job names; `gather` drops a job name from another formation's time where the line gives the wave one; `waved` lets a job-only name stay without a time | `IN TIME 0900, RU 1000, VL TO DO WX` (`1000 0900` → `0900 1000`); `VL TO DO WX, RU 1000, IN TIME 0900` (`- 0900 n` → `0900 1000`); `1000 RU. VL WX/NOTAMS. IN TIME 0900` (`1000 1000` → `0900 1000`); `0900H: IN TIME / 1000 RU / VL TO DO WX` (`1000 1000` → `0900 1000`); three formations `0900 ALL. 1100 TG. RU TO DO WX` (`0900 1100 1100` → `0900 0900 1100`); night `IN TIME 2230, RU 0010, VL TO DO WX` (VL 00:10 → 22:30) |
| **B** | Finding 2. `endsList`/`partsList`: the last name of a list does not take the next time where another formation's name stands straight after that time | `0900 VL, RU ON WX 1000 TG` (`0900 1000 1000` → `0900 0900 1000`) |
| **C** | Plain or not proven. `COMES` loses `BACK`; `Item.mid/usual/reason`; `aside` asked of whoever the time goes to, and silent only for the usual job; new `beside()`; `Reading.whose/spoke/unheld`; `ReportingLine.whose/spoke` | `IN TIME 0900 ‖ RU 1130 COLLECT NVG` (silent → note); `IN TIME 0900 ‖ RU COMES BACK 1300` (silent → note); `IN TIME 0900 ‖ RU AFTER LUNCH 1300 ACADEMICS` (silent → note) |
| **D** | The note asks for proof. `Doubt.open`, `offered`, `sure` in `doubtsOf`; `reporting.ts` `lineNotes`: the not-plain note, and only the wave's earliest time is compared | Three formations `IN TIME 0900 VL AND RU 1000` (`1000 1000 0900` silent → with the note); `RU AT 1000, IN TIME 0900` (VL none and silent → "can't tell who"); `IN TIME 0930 ‖ IN TIME 0900 ‖ RU ACM 1000` (two notes → one, about the 09:00) |
| **E** | The cut. `pieces`: no cut where any time is not plain, and never a piece with no time and no IN TIME | `VL WX, RU NOTAMS, IN TIME 0900` (saved as `VL` and the rest, `- 0900` with two notes → one line, `0900 0900`, no note) |
| **F** | `resolveReporting`'s `scope`: a formation only spoken of also takes the wave's time | `IN TIME 0900 ‖ LUNCH WITH RU 1130` (RU 11:30 silent → 09:00); `IN TIME 0900 ‖ TOUR BY VL 1100` (VL 11:00 → 09:00) |
| **G** | Finding 9. `markTimes`: after IN TIME, REPORT or ALL, a spaced dash before the next formation's time is no stretch. Only the 24 characters before the time are looked at (my first version scanned the whole line and made a long paste six times slower) | `IN TIME 0900 - 1000 RU` (`- 0900` silent → `0900 1000`) |
| **H** | `remark`: taking a whole other way for one formation may not put a job-only name later | `IN TIME 0900, RU ACM 1000, VL TO DO WX` (`1000 0900` silent → `0900 0900`) |

The decided lines hold: `VL BFM, IN TIME 0900` and `VL SETTING UP, IN TIME 0900` keep VL at 09:00 with RU's "can't tell who" note; `VL TO DO WX, IN TIME 0900` puts everyone in, no note; `RU DELAYED TO 1000` on its own line 10:00, no note; `RU ACM 1000` on its own line 10:00 with the note; `RU SIM 1020` on its own line leaves RU at 09:00.

## 4. Scores, old (`3b0efdace6`) → mine

**Later or left out, unseen (the worst kind)**

| Set | Old | Mine |
|---|---|---|
| Reader's everyday lines (320) | 21 later, 4 left out | 0 later, 1 left out |
| Reader's odd lines (275) | 39 later, 4 left out | 0 later, 4 left out |
| Reader's generated lines (11,004) | 1,776 later, 6 left out | 0, 0 |
| First reader's lines with wanted answers (367) | 0 | 0 |
| Last Fable's lines (91) | 0 | 0 |
| My everyday lines (80, wants written first) | 24 later, 2 left out | 0, 0 |
| My odd lines (42) | 27 later, 3 left out | 1 later, 1 left out |
| Project's pinned lines (2,891 runs, two and three formations) | — | **0 in-times moved** |

**Early, unseen:** reader's everyday 4 → 4, odd 7 → 7; generated 612 → 120; mine 0 → 2 (both were "later unseen" before); the earlier sets unchanged.

**Needless notes on everyday lines:** reader's 5 of 320 → 5 of 320. `IN TIME 0900 ‖ RU 1000 TO PLAN` gains one (words after the time that are not WX/NOTAMS); `1000 RU, VL LINEUP CARDS, IN TIME 0900` loses its. My 80: 0. First reader's 146: 0. Generated: 66 → 54. The project's own tally (READER + MINE): 27 of 1,066, 2.5%, unchanged, limit 4%. STILL's share with a note: 65% → 68% (must stay over 40%).

**Right:** reader's everyday 273 → 301 of 320; odd 160 → 177 of 275; generated 8,046 → 10,650; my everyday 52 → 79 of 80.

**Other checks, old and mine alike:** every clock moved 14½ hours (3,068 lines): 0 later-and-silent at night, same 31 differences in both. A note the row has whole and loses at the cut: 75 lines → 18, and all 18 are lines the project pins as silent (for example `VL T/O 1240 IN TIME 0900 RU T/O 1340 IN TIME 1000`).

## 5. Pinned answers that change

No in-time changes. Sixteen answers gain the "not sure" note:

| Where | Line | Old → new | Why |
|---|---|---|---|
| BLIND | `0900 IN / 1020 BRIEF / 1155 STEP / 1240 T/O - VL` | `0900 -` → `0900 - ?` | D4474: RU is left with none, and VL is not held to the 09:00 by name |
| BLIND | `VL NOT 1000 BUT 0900` | same | same |
| BLIND | `0900, BRIEF 1020, VL` | same | same |
| BLIND | `0900 IN, 1020 BRIEF, 1155 STEP: VL` | same | same |
| TIED | `WX BY VL 0900` | same | same; VL only spoken of (finding 5) |
| TIED | `0900H: IN TIME, 1000H: RU BRING NVG` | `0900 1000` → `0900 1000 ?` | D4474 and finding 4: BRING NVG may be what the 10:00 is for |
| TIED | `ALL IN 0900 VL, RU 1000` (three formations) | `1000 1000 0900` → adds `?` | D4474: an earlier time than the one used |
| STILL | `IN TIME 0900 VL AND RU 1000` (three) | `1000 1000 0900` → adds `?` | same; a known wrong answer, now seen |
| STILL | `IN TIME 1000 VL, ALL ELSE IN 0900` | `0900 1000` → `0900 1000 ?` | same |
| STILL | `IN 0900 BRIEF 1020 STEP 1155 VL` | `0900 -` → `0900 - ?` | left with none |
| STILL | `IN TIME 0900 T/O 1240 VL` | same | same |
| `intimerule.test.ts` | `VL IN TIME 3 HRS PRIOR, 0900` | `0900 -` → `0900 - ?` | left with none |
| `intimerule.test.ts` | `0900H: WX/NOTAMS + MASS BRIEF, VL IN TIME` | same | same |
| `intimeshare.test.ts` line 96 | `IN TIME 0900 VL BRIEF 1020` | `'0900 -'` → `'0900 - ?'` | may also read "wave in 09:00; VL's brief 10:20", which leaves RU out |
| line 74 | `0900 1020 IN RU NOTAMS` | `'- 0900'` → `'- 0900 ?'` | left with none |
| line 55 | `IN 0900 VL IN 1000 RU` (three) | `'0900 1000 -'` → adds `?` | TG left with none |

Same answer, different note words: `VL BRF 1020 IN TIME 0900`, `VL MSN 1021 IN TIME 0900`, `VL SIM 1020 IN TIME 0900`, `VL 9 RU 10` (now one line, both notes say line 1), `IN TIME FOR 1020 BRIEF: VL 0900` (a second note). Saved differently, same answer: `IN TIME 0900, VL TO DO WX, RU IN TIME 1000` is kept whole; `VL 0900 BRIEF 1020 IN RM 2, RU 1000 BRIEF 1120 IN RM 3` is now cut before RU instead of before `IN RM 2`. The "a cut leaves no scraps" table is unchanged.

## 6. The reader's trial cures: cause or patch

- **Finding 1 (job name costs nothing):** the cause, and right in kind. Incomplete in six places, all mended in A and H: time before the name, list regrouping, slash lists, the job written first, the `says` re-read, `remark` taking a whole way. Its extra notes went with E.
- **Finding 2 (`endsList`):** the cause. Taken as B.
- **Finding 3 (no cut where `aside` and an earlier time):** a patch. It keys the cut on one kind of doubt and on the old doubt lists. Replaced by E.
- **Finding 4 (drop the JOB exception):** right direction, but a bare drop notes the everyday `RU 1000 TO DO WX`. Replaced by "only the usual job is plain".
- **Finding 5 (ask it of whoever the time goes to):** the cause. Taken, and with F the spoken-of formation no longer takes the later time at all.
- **Finding 6 (COMES):** a part-cure. Completed: `BACK` out, words between name and time count, IN after a time says where.
- **Finding 7:** the cause. In E.
- **Finding 8:** first point taken (D). The other two not addressed.
- **Finding 9:** first point taken (G). The other two not addressed.

## 7. Still wrong after it

- **Later, unseen (1 odd line of mine):** `IN TIME 0900 RU 1000 VL TO DO WX`, typed with no comma or stop anywhere. The app reads RU 09:00, VL 10:00, cuts it and says nothing. With any stop it is right, or wrong with a note.
- **Wrong in-time, but told:** where a stop is missing before the job name (`IN TIME 0900, RU 1000 VL TO DO WX`, `IN TIME 0900, RU 1000, VL` with no words) VL is still put at 10:00, now with "The app uses 10:00, not 09:00". RU's 09:00 there is not told. On generated lines 180 are of this kind (for example `VL TO DO WX, RU AT 1000, ALL IN 0900`: VL none, with a note).
- **Left out, unseen:** `VL IN TIME 0900RU 1000` (no space: neither gets a time, only VL is told).
- **Early, unseen:** `IN TIME 0900, RU ACM 1000` on one line puts RU in at 09:00 and says nothing; on two lines the same words give 10:00 with the note. Also `RU AT 1000, IN TIME 0900` (RU 09:00), `RU ON SIM TILL 1000` and `RU CREW REST TILL 1000` under the wave's 09:00, `IN TIME 0900 RU 0915 WX`. See section 10.
- **A job-only name where the line gives the wave no time** still takes another's: `VL 0900, RU 1000, TG TO DO WX` puts TG at 10:00. Unchanged from before.
- **Needless notes that stay:** `RU 1000 DUE MEDICAL` (pinned so), `RU 1000 AFTER SIM`, `RU 1000 TO PLAN`, and a formation's time on one row with its job on the next (`RU 1000` then `RU TO SET UP BRIEFING ROOM`).
- Finding 8's `VL IN TIME 0300 CHANGED TO 0200` (two notes, both true) is unchanged.

## 8. Speed

An ordinary week of 20 waves: first asking about 35 to 60 ms in both, each redraw 0.6 to 0.9 ms against 0.6. A pasted line of 2,000 characters: 138 → 140 to 190 ms on first asking. Of 8,000 characters: reading 230 → 240 to 320 ms, notes on first asking about 1.1 → 1.5 seconds, once; after that 1 to 2 ms. Timings moved between runs by about a third.

## 9. His two answers of 12:35

1. `VL BFM, IN TIME 0900` and `VL SETTING UP, IN TIME 0900` as the wave's only line: VL 09:00, RU gets the "can't tell who" note. `VL TO DO WX, IN TIME 0900`: everyone in, no note. Both hold in the prototype.
2. A time tried and not read, against TBC or no time: my design does not touch `malformed`, and none of my edits touch the builder's `slip`. `RU IN TIME 10`, `RU 07:0`, `RU 2590`, `RU TBC` and `RU TO FOLLOW` under the wave's 09:00 answer exactly as before, and on the branch's later files the new words appear as the builder wrote them.

## 10. His to decide — one question

**When it happens:** a scheduler types the wave's time and, on the same line, a formation with a mission word and a later time.

**Example:** `IN TIME 0900, RU ACM 1000`. The app puts RU in at 09:00 and shows nothing. If 10:00 was meant as RU's in-time, RU comes in an hour early and nobody is told. Typed on two lines, the same words put RU in at 10:00 with the red note.

**Question:** when the app passes over a time that is LATER than the one it uses, and that time stands beside the formation's own name, should it show the red note too? Today the note speaks only when the passed-over time is earlier (D4474).

- **Yes (my recommendation):** a note on such lines, in the words the app already has ("In-time line 1 has two times. The app uses 09:00, not 10:00."). The brief itself calls early in silence a fault, and the two-line form already notes it. Cost, estimated from the counts and not built: about 1 or 2 everyday lines in 100 more with a note.
- **No:** it stays silent. Early is the safe side.

## 11. Not checked

- No type-check and no lint: the prototype was bundled without type checking. Both are the builder's.
- The project's test suite was not run. Pinned answers were checked through my own harness.
- The running app, the screen, the bold marking and the note's place on screen: not looked at.
- Only the full set of letters was scored; A was also measured alone, B to H never alone.
- The count for the question in section 10 is an estimate.

**Files, all in `D:/raptor-work/577/fable2/`:** `mk.mjs` (the work order), `proto.diff`, `proto-on-head.diff`, `mine.txt` (my 122 lines), `findings.txt` with `ab.mjs` (every finding's lines, old beside new), `pins.mjs` and `pins-all.txt`, `score.mjs`, `gen.mjs`, `more.mjs` (tally, cut, second save, night), `speed.mjs`, `headcheck.mjs`.