# [INTIME-BOX-HEIGHTS] — a height typed in an In-time line stays a height: design and build plan (chat 521, 22 Dec 26)

**His words:** `../briefs/2026-12-22-intime-box-heights-his-words.md` (*"For Q2 A is my answer. Fix it"*), D4315. **Risk:** high (crew rest and OIL read these lines).
Its own branch from `main`, so it need not wait for the draft count. **Rewritten after its two blind reads** (`../briefs/2026-12-22-intime-box-heights-plan-reads.md`; §7).

## 1. Today (measured on `main`'s own reader)

| Typed | Read as | The box rewrites it to |
|---|---|---|
| `500 FT` | 05:00 | `05:00 FT` |
| `FL 240` | 02:40 | `FL 02:40` |
| `FL100-250`, `A100-250` | 02:50 | `FL100-02:50` |
| `121.500` | 01:21 | `01:21.05:00` |
| `VL 500 FT IN TIME 0900` | **05:00, not 09:00** | `VL 05:00 FT IN TIME 09:00` |
| `500FT` | nothing, and the red note says "no recognised clock. Check the time." | unchanged |

One reader serves crew rest, the long day, OIL, the wave's header and window, the crew-free strip, the SANS seat check, Auto sort, the red note and "+ In-time"'s fill:
`reporting.ts intimeTime`, through `parseReportingLines`. `intimeFold` rewrites the text on leaving the box. `html.ts intimeLineHTML` folds a leading number a third time, **on the
drawing**, out of its context: with only the first two mended, `500 FT` would be stored right, drawn `05:00 FT`, and saved as that by a click in and out.

## 2. The promise

1. An altitude typed with FT, FL, or A against the number, ranges included, stays exactly as typed, on the drawing too, and is never read as an in-time by anything. (D4315.)
2. **A number that could honestly be a time is read and folded exactly as before.** Losing a real in-time silently is worse than misreading a height. (The host's reading, both readers for it.)
3. A radio frequency, 100 to 399 with a point and one to three figures (`121.500`), with or without MHZ against it (`121.500MHZ`, the walk designer's find, chat 526), is treated as an altitude is. (The host's reading; his to strike.)
4. A height alone draws no "no recognised clock" note, `500FT` included; but a line that says IN TIME, has no clock, and holds a height of three or four figures gets the existing note, its FT against it or not (`1200 FT IN TIME`, `1200FT IN TIME`), so a time lost to §3, or mistyped, is said. (The code reads, chat 531: `1200FT IN TIME` drew the note on `main` and had lost it.)

## 3. The exact grammar

A **height** is one of these, with nothing but a space or a mark on each side. Two figures right after `digit:` are a clock's minutes, never a height (`10:30 FT`); three or more are (`0900:500 FT`). Figures may carry a thousands comma in feet.
- **Feet:** a number, then FT. Not four bare figures starting with 0 (`0900 FT IN TIME` stays 09:00).
- **Level:** FL, or A against the number, then two or three figures, at most 600, with no H or L after (`FL 0900`, `FL 900`, `FL 240H` stay times).
- **Range:** joined by a dash (hyphen, typographic or hard hyphen, minus, en or em, spaces allowed), a slash without spaces, or TO. It must climb; if not, only the number with the mark is a height (`1030-500 FT` is in at 10:30).
  - Before a feet number, the other must end in 00 or 50, not start with 0, and, when four bare figures, have no spaces at the joiner: `500-1000 FT`, `500 TO 1000 FT`, `1000-1500 FT` are heights; `1030-1500 FT`, `930-1500 FT`, `1000 - 1500 FT` begin with a time, as today.
  - After a level, the other must be a level too, ending in 0 or 5: `FL100-250`, `A22/250`; `A330 - 1745`, `FL240-930` hold a time.
- **A callsign wins (his D4316, 22 Dec 26: "FT or FL Maybe a formation callsign"):** in a wave with a formation called FT or FL, that word standing by itself names it and marks no height, for the reader; joined to its figures (`FL100-250`, `1000FT`) it is a mark in any wave, as a callsign is a whole word (D500; Astra's scenario 2, chat 527). The box and its drawing are told the wave's names (`waveNames`), so such a line gets its colon and the time outlives a rename of the formation; until the code reads they were not, and showed 09:00 where `VL 500 FT IN TIME 0900` was read 05:00. **A longer callsign that holds a mark is a name too** (`FT 1`, `BLUE FL`, `FT/VL`, `A22`, `FL20`; D504's whole-word rule, both code readers): `1200 FT 1 SHOW` is in at 12:00, and in `A22 - 530` the number after the name is no part of a range.
- **A frequency is not one where its decimals are a clock's figures:** `199.0900`, `199.09:00`, `199.530 H` hold a time, as today.

Everything else is as today: `BLOCK 150-200`, `100 rounds`, `A 200`, `500 FEET`, `BETWEEN 500 AND 1000 FT`. **Known and kept:** `500`, leave the box, then add ` FT` is `05:00 FT`, a time, in plain sight; a bare time glued by a dash to a higher height, on the hour or at 50 past (`1000-1500 FT`), is read as a height; in a wave with a formation FT, `500 FT` reads as today.

## 4. The shape

One function in `reporting.ts`, `withoutHeights(text, callsigns)`, writes the letter x over every height, so all positions stay, a frequency first, so that the feet after its slash cannot take its decimals (`121.500/1000 FT`; Astra's scenario 3, chat 527) (a letter, not a space: the clock's pattern takes the spaces after it, and a space would let a fold wipe out the height). **Every reader finds clocks in that text and nothing else decides what a clock is:**
- `intimeTime` runs its present pattern on it;
- `intimeFold` finds its clocks there and changes only their own figures in the line as typed;
- `parseReportingLines`' two "attempted clock" tests run on it, with the wave's callsigns; callsigns and activity words are still sought in the full text;
- `intimeLineHTML` bolds and folds a leading number only if it is still there.

No lookbehind (the app uses none; older iPhones refuse it). No stored shape changed, nothing new on screen.

## 5. Build, tests first

1. `intimes.test.ts`: every row of §1, every example of §3, for reader, fold, fold twice, drawing. **The sweep:** many clocks of the day in each accepted spelling, beside each height form, both orders, every joiner, against a word-for-word copy of the old reader: nothing read right before is read otherwise, except the losses §3 names, counted. Lines with no mark: identical.
2. Through the engine, with a take-off whose default report differs from the answer (14:00): crew rest, OIL start and hours, a second formation on a whole-wave line; a formation called FT; the evening before; `500 FT 25:90` and `500 FT 0800IN` still told; the note of §2 (4).
3. `intimesadd.test.tsx`: type `500 FT`, leave, click in and out, on a day already published: stored and drawn `500 FT`, one change, none for the visit after; put back, none left.
4. Each part broken on purpose once: a test must fail.
5. `engine-rules.md` "The in-time line's grammar", `ui-contracts.md` at the fold.

## 6. When the draft count next takes `main` in

`claude/draft-count-handover-360` has rewritten `intimeFold` round a shared `eachClock`, and has its own `noClock`: expect a clash there. Its `clocklessWords` then finds heights through `withoutHeights` and `noClock` goes; its tests are run again (it keeps a decimal of any size, and reads the doubtful numbers of §3 as heights). D4314's line, its full row and that branch's backlog item are brought level with D4315.

## 7. What each read changed

Both: a formation called FT or FL; the open pattern; joiners and commas; tests on lines that hold a height. Opus: ranges climb; a level's limit; the second number after A; the letter x; the note of §2 (4). Astra: `900.2 SHIPS` (the frequency narrowed to 100–399); the test's take-off; the two visits.
**The code reads (chat 531), blind, on ca1aac2481:** what they changed is in §2 (4) and §3 above and in the box's words (a pasted list, table cell or heading is a line of its own). Not taken: a break typed inside a clock (`09`, a break, `00`) stays two words; a level range with spaces round its joiner (`A22 - 530`, with no formation A22) stays a height, as `FL100 - 250` is one.
Not taken from the plan's reads: Astra's wish for a table of the doubtful forms agreed with him before building. They stay as today, so nothing is lost by building, and the few that matter are put to him with the result. **Filed, not this job:** Logic's own In-time words holding a bare time make a line that reads as changed after an edit is put back ([INTIME-WORDS-FOLD]).
