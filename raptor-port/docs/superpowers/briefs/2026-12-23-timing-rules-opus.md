**Recommendation: five short rules and one red note. Don't teach the app many new ways of writing a time.** I tested this as a rough model laid over the app's own time reader. Nothing in the project was changed, and I met none of the other reader's work.

Bold alone is not enough of a sign. In the worst cases there is a bold time, but it is VL's, and RU has silently taken it.

## 1. The rules

1. **A row that says IN TIME again, or names another formation, is its own line.** Only a row that completes the one beside it joins: `VL IN TIME` over `0900`, or `WX/NOTAMS` underneath.
   - Example: `RU IN TIME TBC` under `VL IN TIME 0900` no longer puts RU in at 09:00.
2. **Two formations in one row, each with its own time, become two lines when the box is left.** TBC counts as a time not known yet.
   - Example: `VL IN TIME 0900 RU IN TIME 1000` puts VL in at 09:00 and RU at 10:00. `VL AND RU IN TIME 0900` stays one line.
3. **The time that opens the line counts. If none does, the one right beside IN TIME counts. If neither, the first one, as today.** If what stands in the first two places is a bad time, the app takes no other time from the line.
   - Example: `QNH 1013 VL IN TIME 0900` is 09:00, not 10:13. `RU IN TIME 10.00 BRIEF 1120` gets the note, not 11:20.
   - The ready-made line still works, because its time comes first.
4. **A time is written as today (`0900`, `09:00`, `900`, with H or L), plus HR or HRS.** Everything else is not read, and rule 5 tells him.
   - Example: `0900HRS` is 09:00. Today it gets the red note.
5. **One red note, for two cases:**
   - **A formation he wrote a line for has no time of its own.** Example: `10 RU IN TIME` gives "RU: no in-time read". A formation that already has its own time gets no note for an extra remark line.
   - **The in-time is more than 8 hours before take-off.** Example: `VL IN TIME 1900` for a 12:40 take-off is taken today as 19:00 the evening before. This also catches `0100` and `104`. The 8 hours is my figure, and his to set.

**Why not read `10.00`, `10 00`, `10-00`, `O900` or `10AM`?** They look too much like dates, ranges, counts and hours ("2.30 HRS PRIOR"). `1040Z` is another time zone. Once rule 5 speaks every time, not reading them costs him one retype, never a wrong time.

**The grey time in the R box cannot be the sign.** From the source, it is always take-off less 3 hours (the Logic page's figure), whether or not the app read the in-time line.

## 2. The counts

**96 lines: the ready-made line with good and bad times, the brief's lines, and slips**

| | Today | With the rules |
|---|---|---|
| Right | 10 | 26 |
| Not taken, or doubtful, and he is told | 24 | 67 |
| **Wrong time, no sign** | **54** | **3** |
| No time, no sign | 8 | 0 |

- **20 examples from his rulings:** all came out the same as today.
- **56 honest lines:** 53 unchanged. Three get a new red note, and one formation in each loses its time:
  - `WITH RU` on its own row under VL's line
  - `RU SAME` on its own row under VL's line
  - `VL IN TIME + RU IN TIME 0900`
- **The app's own joining tests:** 18 of 257 examples differ. Most of those are lists of test words, not real boxes. The real ones are the harm itself, such as `VL IN TIME 0900` over `RU IN TIME`. Those tests would have to expect the new way, and he should be told.

## 3. What would still go wrong

- **These still go wrong with no note:**
  - `VL IN TIME 0800 CHANGED TO 0900` stays 08:00.
  - `VL IN TIME NOT 0800, 0900` stays 08:00.
  - `VL IN TIME 0900 RU BRIEFS 1000` on one row still puts RU in at 09:00.
- **A believable wrong time**, such as 0800 typed for 0900. No rule can catch that.
- **The 8-hour check needs a take-off time.** It also misses a slip that lands within 8 hours.
- **"+ In-time" on a wave with no take-off** would show the red note at once, until a time is typed. That is true, but he will notice it.
- **`RU IN TIME TBC` stays red** until it has a time. I think that is right.

## 4. Which rulings change

- **D4318, narrowed:** "a line with no time joins the one beside it" no longer holds for a row that says IN TIME again or names another formation. "Two times in one row stay one line" no longer holds when each time belongs to a different formation.
- **D4317, one part changed:** `VL 500 FT IN TIME 0900` becomes 09:00, where he was told 05:00. `1000 VL IN TIME0900` stays 10:00.
- **D4405, one reading changed:** `RU IN TIME 09:000 BRIEF 1020` gets the note, no longer 10:20.
- **D4409, widened:** its known gap (`RU IN TIME 10 WX`) closes.
- **Kept:** D4319, D4353, D4407, D500 and D501. D501 still holds because each line ends up with one time. D2022 is not touched: a "rally after in-time" line gets a note only if it leaves a formation with no time.
- **His own lean was against more red lines.** This is one general rule in place of a growing list of special ones, but it does show red more often, so it needs his yes. The new note words need his look first.

## 5. What to build first

1. **Rules 1 and 5 together.** They cut "wrong with no sign" from 54 to 19, with nothing left untold. Rule 1 alone is not enough: 28 stay wrong with no sign, and 34 lose their time with nothing said.
2. **Rule 2.** This is the case he asked about himself, and he expects it to work. Without it, 12 of the 96 stay silently wrong, against 3 with all the rules.
3. **Rule 3.** Without it, 10 stay silently wrong.
4. **The HRS part of rule 4.** It is small. It only saves him retyping.

**Leave out:** reading dots, spaces, dashes, the letter O, AM/PM and Z; understanding "CHANGED TO"; a note on every line without a time, since `WX/NOTAMS` and `BRING NVG` are honest.

**Against choices A to D:** A and D stop only rows with a number in them, so `RU IN TIME TBC` would still take VL's time. B marks deliberate numbers red (`VL IN TIME + 2 SHIPS`) and misses TBC. C leaves the harm.

## 6. What I did not check

- **The running app:** no browser, phone, build or test run. How the split looks on screen, Undo and published days are all untested.
- **My test lines:** I wrote most of them, with two formations (VL, RU) and one pair of take-offs. After the first run I added the TBC part and put the app's existing "in-time later than brief" check into the model, so the counts flatter the rules somewhat. Real lines from his squadron would be a fairer test.
- **The 8 hours:** the ready-made demo lines I saw are about 3 hours before take-off. I did not check real programmes for longer honest gaps.
- **Lines already saved as one row with two formations:** I did not work out whether they should split. In my model only a box being left splits.
- **Formation names** that look like ordinary words or numbers.

Scratch files: `D:/raptor-work/538/opus-n1/model.mjs` (the rules), `D:/raptor-work/538/opus-n1/run.mjs` (all the lines and counts), `D:/raptor-work/538/opus-n1/out.txt` (results), `D:/raptor-work/538/opus-n1/built.mjs` (comparison with the app's own joining tests).