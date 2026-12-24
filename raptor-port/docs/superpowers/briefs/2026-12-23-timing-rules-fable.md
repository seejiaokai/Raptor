**Second answer from the fresh Fable: the smallest set of rules, as one whole (chat 538, 23 Dec 26)**

I changed my first answer in three ways:
- I add the split of one row holding two formations (the host's N3, made a little wider).
- I add reading a few more spellings.
- The note now waits for a take-off.

All figures come from a rough model of mine laid over the app's own reader from today's build. It is not a build, and nothing in the project was changed.

## 1. The rules: four, each with one example

**Rule 1. One in-time to a line.**
- Typed on separate rows, two rows never join when that would put two IN TIMEs, or two different formations, in one line. `RU IN TIME TBC` under `VL IN TIME 0900` stays RU's own line, and RU is not given 09:00.
- Typed on one row, two formations each with a time of its own become two lines when the box is left. `VL IN TIME 0900 RU IN TIME 1000` gives VL 09:00 and RU 10:00. So does `VL 0900 / RU 1000`.
- A row that says IN TIME twice for two formations is cut the same way, even if one has no time yet.
- Everything else joins as he ruled: `VL IN TIME` over `0900` is still one line.

**Rule 2. One note, no list of patterns.**
- A line that says IN TIME and has no time the app can read gets the red note, once that formation has a take-off. `10 RU IN TIME` gets the note.
- Waiting for the take-off is my answer to the host's correction. "+ In-time" on a wave with no take-off makes a line with no time, and it would otherwise be red the moment it is pressed.
- A real try at a time (`10:0`, `2590`) is still told at once, as today.
- `RALLY AFTER IN TIME` keeps no note, as he ruled.

**Rule 3. Which time counts when a line holds several.**
- If the line opens with a time, that one: `09:40H: FIRST WAVE VL IN TIME + WX/NOTAMS`.
- If not, the time right after the words IN TIME: `BRIEF 1020 VL IN TIME 0900` gives 09:00, where today it gives 10:20.
- If neither, the first in the line, as today.

**Rule 4. Read a few more spellings, only where the meaning is certain.**
- Anywhere: HRS or LT stuck to the time. `VL IN TIME 0900HRS` gives 09:00; today it is not read.
- Only right after IN TIME, or opening the line with H or a colon behind it: a full stop, a semicolon or a space for the colon. `RU IN TIME 10;00`, `VL IN TIME 9.30`, `10 40H: FIRST WAVE…`.
- Everything else stays a note, never a guess:
  - `1040Z` is Zulu, not local, and must not be read.
  - `10-00` could be a range of hours.
  - `10/00` and `10,00` could be a date or a list.
  - `O900`, `10AM` and a date and time run together are not worth reading.
  - A bare `10` keeps the note he already ruled.

Every time the app reads is rewritten with its colon and shown bold, so a new reading is never silent.

## 2. The counts

A "sign" here means a red note only; bold is not counted.

**121 slips and awkward lines** (my earlier lists, the ready-made line with bad times, the one-row cases):

| | Right | Not right, with a note | Not right, no note |
|---|---|---|---|
| Today | 9 | 25 | 87 |
| Rule 1 alone | 24 | 25 | 72 |
| Rules 1 and 2 | 24 | 78 | 19 |
| Rules 1, 2 and 4 | 41 | 61 | 19 |
| All four | 48 | 61 | 12 |

**87 honest lines** (his rulings' own examples and the ready-made line with good times among them):

| | Right | Not right, with a note | Not right, no note |
|---|---|---|---|
| Today | 86 | 0 | 1 |
| All four | 83 | 1 | 3 |

Five honest lines change:
- **One gets better:** `VL IN TIME 0900 RU IN TIME 1000 BOTH BRIEF 1020` now gives RU 10:00.
- **Four get worse:**
  - `VL IN TIME 0900` over `SAME FOR RU`: RU gets no time, with no note. Today it gets 09:00 by luck.
  - `VL IN TIME 0900` over `WITH RU CREW`: the same.
  - `VL IN TIME` over `RU IN TIME` over `0900`: only RU is in at 09:00, and VL's row gets the note.
  - `VL IN TIME 0900 JOIN RU FOR BRIEF 1020` on one row: it is cut, and RU is in at 10:20.

No honest line gains a note except VL's row in the third of those. His rulings' own examples all came out as today, including `BRIEF 1020` under VL's line, the four-row case, `WAVE 1:0900`, `09:00IN TIME`, `RU IN TIME 10:0` and `RU IN TIME 10`.

## 3. What would still go wrong

The 12 with no note:
- **Three figures read as a time** (5): `RU IN TIME 100` gives 01:00, `103` gives 01:03, `1 000` gives midnight, `104H:` gives 01:04. Each is rewritten and bold, so it can be seen. I would leave these.
- **No words IN TIME** (4): `RU 10`, `RU I/T 10`, `RU IN TIMR 10`. RU gets no time and no note. The plain, un-bold number is the only sign.
- **A correction typed in the line** (2): `VL IN TIME 0800 CHANGED TO 0900` takes 08:00. Bold shows which.
- **A date typed as four figures at the start** (1): `2312 VL IN TIME 0900` takes 23:12.

Two more limits:
- In separate boxes, RU still takes a whole-wave time when its own line cannot be read. It now has the note.
- A typo that is still a real time (1900 for 0900) cannot be caught by anything.

On another sign: the grey time in the R box is the default rally, take-off less 3 hours. I checked the source; it is not what the formation ended up with, so I would not lean on it. Showing each formation's taken in-time is a possible later idea. It needs a drawing first, and he took a similar line off the wave header before.

## 4. Which rulings change

- **D4318** (a row with no time joins its neighbour): narrowed by rule 1. `VL IN TIME` over `RU IN TIME` over `0900` changes.
- **D501**, and D4318's "two times in one row are one line, in at the first": changed for a row naming two formations (the split).
- **D4319's reading** "the first time in the line counts": narrowed by rule 3.
- **D4405 and D4409**: become cases of rule 2. D4409's known limit (`RU IN TIME 10 WX`) goes.
- **Built since 5 Oct**: `9.30` after IN TIME and `0900HRS` now get the note. Under rule 4 they would be read.
- **Unchanged**: D2022 (no note for "rally after in-time"), D4353, D4407, D4317 and D1995, which the split relies on. D4404 and D4406 (the ✕ and the "All changes" line for a row made into two) would need to cover a split row as well.

## 5. If only part is built

- **Build first: rules 1 and 2 together.** They take the cases with no note from 87 to 19, and they stop the worst harm, a wrong time for RU under a bold one.
- **Next: rule 4.** It is small and turns 17 notes into right answers. `0900HRS` and the semicolon are the likeliest.
- **Leave out first: rule 3.** It fixes 7 more, but it changes which time the app picks, deep in the part that decides crew rest. Bold already shows which time was taken.
- **Leave out altogether:** reading `O900`, AM and PM, a bare hour, comma, dash and slash times, Zulu times, and blocking three-figure times. Each is either unsafe or too rare, and the note covers it.

## 6. Not checked

- Nothing on screen: no bold seen, no note seen, no box left. All results are from the reader and my model.
- The model's cut of one row is rough. Where the cut falls when remarks sit between the two formations needs proper design.
- Whether midnight or 01:00 taken by mistake raises some other warning.
- Published days, amendments, Undo, the board against Edit Schedule, three or more formations, standby waves.
- The take-off wait in rule 2: I did not model a wave with no take-off.
- Which existing tests expect today's joins.
- My 87 honest lines are my guess at what schedulers type, not his real schedules.

Scratch files: `D:/raptor-work/538/fable-n1/t3.mjs` (the model), `D:/raptor-work/538/fable-n1/t4.mjs` (the lists and counts), `D:/raptor-work/538/fable-n1/out4.txt` (the full result).