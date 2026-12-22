# [INTIME-BOX-HEIGHTS] — a height typed in an In-time line stays a height: design and build plan (chat 521, 22 Dec 26)

**His words:** `../briefs/2026-12-22-intime-box-heights-his-words.md` (*"For Q2 A is my answer. Fix it"*), D4315. **Risk:** high (crew rest and OIL read these lines).
Its own branch from `main`, so it need not wait for the draft count.

## 1. Today (measured on `main`'s own reader)

| Typed | Read as | The box rewrites it to |
|---|---|---|
| `500 FT` | 05:00 | `05:00 FT` |
| `FL 240` | 02:40 | `FL 02:40` |
| `FL100-250`, `A100-250` | 02:50 | `FL100-02:50` |
| `121.500` | 01:21 | `01:21.05:00` |
| `VL 500 FT IN TIME 0900` | **05:00, not 09:00** | `VL 05:00 FT IN TIME 09:00` |
| `500FT` | nothing, and the red note says "no recognised clock. Check the time." | unchanged |

One reader serves crew rest, the long day, OIL, the wave's header and window, Auto sort, the red note and "+ In-time"'s fill: `reporting.ts intimeTime`, through
`parseReportingLines`. `intimeFold` rewrites the text on leaving the box. A third place folds too, which the filed item missed: `html.ts intimeLineHTML` folds a
leading number **on the drawing**, out of its context. With only the first two mended, `500 FT` would be stored right, drawn `05:00 FT`, and saved as that by a click in and out.

## 2. The promise

1. An altitude typed with FT, FL, or A against the number, ranges included, stays exactly as typed, on the drawing too, and is never read as an in-time by anything. (D4315.)
2. It draws no "no recognised clock" note by itself: it is no attempt at a time. (The host's reading; `FL240` already draws none.)
3. A frequency, three figures, a point, one to three figures (`121.500`), is treated the same. (The host's reading: the same fault, not in the words of his question.)
4. **Every other text reads and folds exactly as before.** Losing a real in-time silently is worse than misreading a height, so a doubtful number stays a time:
   - a number with a colon, or with H or L after it, is always a time;
   - four figures starting with 0 are a time, whatever follows (`0900 FT IN TIME`);
   - after FL only two or three figures are a level, so `FL 0900` is a time;
   - a point counts only after three figures, so `1.0900` and `1.900` (a numbered line) are times;
   - in a range with spaces round the dash, a first number of four figures is a time: `1000 - 1500 FT` reads 10:00, `500 - 1000 FT` is all height;
   - a number with none of these marks is a time, as now (`BLOCK 150-200`, `100 rounds`).

## 3. The shape

One private function in `reporting.ts` blanks every height and frequency in a line with as many neutral characters, so all positions stay. **Every reader finds clocks in the
blanked text and nothing else decides what a clock is:**
- `intimeTime` runs its present pattern on the blanked text;
- `intimeFold` finds its clocks there and writes them back into the line as typed, at the same positions;
- `parseReportingLines`' two "attempted clock" tests run on the blanked text; the callsign and activity words are still sought in the full text;
- `intimeLineHTML` bolds and folds a leading number only if it is still there in the blanked text; otherwise the line is drawn as typed. (Today the bold also falls on an impossible clock, `2590`: kept.)

No lookbehind in the pattern (the app uses none; older iPhones refuse it). Nothing new on screen, no stored shape changed.

## 4. Build, tests first

1. `intimes.test.ts`: every row of §1 and every bullet of §2, for reader, fold, fold twice; the corpus grows by them. A comparison with a word-for-word copy of the old reader over many
   made-up lines holding no FT, FL, A-number or decimal: identical, every one.
2. `rulesfirst`-style engine tests: `VL 500 FT IN TIME 0900` gives crew rest and OIL 09:00; a line of heights only leaves the formation on the whole-wave line; no red note for `500FT`, still one for `25:90`.
3. `intimesadd.test.tsx`: type `500 FT`, leave, click in and out: stored and drawn `500 FT`, no second change, no mark on a published day.
4. Each part broken on purpose once: a test must fail.
5. `engine-rules.md` "The in-time line's grammar", `ui-contracts.md` at the fold.

## 5. When the draft count next takes `main` in

Its own `noClock` and `clocklessWords` (`claude/draft-count-handover-360`) then find heights through this one function, `noClock` goes, and its tests are run again: it differs on the doubtful numbers of §2 (4).

## 6. Open readings for the readers to judge

(a) `1000-1500 FT`, no spaces, is all height, so a bare time joined to a height by a dash would be lost. (b) A formation whose callsign is FT: `1200 FT IN TIME` would be read as a height. (c) §2 (2) and (3).
