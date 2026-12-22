# The walk for [INTIME-BOX-HEIGHTS] — the two blind lists combined, and the walkers' brief (chat 527, 22 Dec 26)

O = the fresh Opus's scenario, A = Astra's (`…-scenarios-opus.md`, `…-scenarios-astra.md` beside this). Every EXPECTED line was checked by the host
against its ruling, or against the app's settings in `src/engine/rules.ts`. RECORD: write down what is seen, with a picture; it is no PASS or FAIL.

## 1. For both walkers

**The promise (D4315, D4316).** In a wave's typed In-time lines, a height (`500 FT`, `FL 240`, `A100-250`) or a radio frequency (`121.500`) stays exactly as typed
and is never read as an in-time by anything. A number that could be a time is read as one, as before. In a wave with a formation called FT or FL, that word
standing by itself is the formation's name.

**You walk; you change nothing.** Write only inside your own folder, `D:/raptor-work/527/walks/<w1 or w2>/`: scripts, logs, pictures, your report. Never touch the
project's files, never build, never push. The host leaves `dist/` alone while you walk. Put no old walk's pictures or reports in front of you.

**How to run.** From `D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port`, in Git Bash:
`unset HP_URL; HP_SHOTS=D:/raptor-work/527/walks/<w>/shots WALK_PORT=auto timeout 280 node --import ./scripts/pc-browser.mjs D:/raptor-work/527/walks/<w>/<script>.mjs > <log> 2>&1`
Your script starts `import * as I from 'file:///D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port/scripts/handpass/ith-lib.mjs'` and ends
`await I.finishWalk(code)`. **The recipe is `scripts/handpass/ith-host.mjs`**, which passes on this build (`index-DwGdhZGh.js`; stop if `I.bundle()` says another): `world`, `show`,
`typeLine`, `addLine`, `dropLine`, `state`, `undo`, `redo`, `reload`, `waveShot`, `check`, `record`, and `I.LIB` for the shared driver (`publish`, `board`, `go`, `login`).
Read `docs/walk-scripts.md` §2, §4, §5 and §7 first. One short script per scenario or two, a version line first, a log per run; run two or three side by side, never more than three browsers
of yours at once. A script is written with the file tool, never typed into the shell. Stop after three failed tries at one gesture and report it.

**Traps the host met.**
- After **Tab** the caret stands in the next box, and the screen waits to redraw until it leaves: a changed line's amendment mark is not drawn yet. Leave by Enter or a press elsewhere before judging a mark, the header or a warning. Not a fault; an ordinary line does it too.
- Undo by the keys after Tab undoes the typing in the next box: press the app's own Undo button (`I.undo`).
- The bridge (`window.DAYS`, `WARN`) is only ever read. Everything is made through the app's controls. After a save, reload and read again: what is SAVED counts.
- Demo week of 13 Jul 26; every demo wave has VL and RU. `ad`/`a` is the admin, `us`/`us` the member. A scheduler is always an admin.

**Settings the numbers rest on** (confirm on Logic once): in-time lead 180 min, brief 140 before take-off, step 60 before, dekit 30 after, debrief 120 after, crew rest 720, long day 720, a full day of OIL from 361.
For a flight 14:00 to 15:00 with nothing else typed:

| Reads the line | `VL 500 FT` alone | `VL 500 FT IN TIME 0900` |
|---|---|---|
| Crew rest starts at | 11:40, the suggested brief | 09:00 |
| SANS flight window | 13:00–15:30 | 09:00–15:30 |
| OIL | 11:00–17:00, 360 min, half | 09:00–17:00, 480 min, full |
| The next "+ In-time" fills | 11:00H | 09:00H |

**The control.** For each reader, first use the same line with no height in it (`VL IN TIME 0900`, or no line) and write down what the screen says; then put the height in. The two must read alike, and match the table.

**Not findings:** `500`, leave the box, then add ` FT` stays 05:00; `500 FEET` is a time; `1000-1500 FT` is a height; `FL 100 / 250`, `FL 240, 250`, `500 FT - 1000`, `500 OR 1000 FT` still hold a time;
in a wave with a formation FT, `VL 500 FT IN TIME 0900` has VL in at 05:00 while the box shows 09:00 (D4316, told to him); [INTIME-WORDS-FOLD]; anything wrong only in data already stored (D56).

**Every scenario at phone (402, by touch: `I.world({ phone: true })`) and desktop (1536)** unless it says one. One picture for each thing that matters, opened and looked at by you before you call it.

**Hand back, whole, in your final message, once, with every browser of yours stopped:** a table, one row a scenario and size: PASS / FAIL / RECORD / NOT WALKED (why), what was seen in the app's own words, the picture; then each FAIL or oddity
with exact steps to repeat it, why you think it happens, and whether the same line without a height does it too; then the roll-call rows you saw, each with its picture; then what you did not check. If something fails, find out why and click further in before you move on.

## 2. Walker 1 (Sonnet) — what a person sees and does

| # | From | Do | EXPECTED |
|---|---|---|---|
| 1 | O8, A15 | Monday, WAVE 1, the week: "+ In-time", replace its words with `500 FT`, Enter; edit to `FL 240`, then `A100-250`; ✕; add another and clear its text; Undo by the button. Publish with `500 FT`. On the board change it to `VL 500 FT IN TIME 0900`, put it back, change it again, publish AL1, then amend back to `500 FT` and publish AL2 | text as typed at every step (D4315); a put-back leaves nothing pending (D99); View-only shows the issued line; after a reload the same |
| 2 | O7 | Published Monday, line 1 → `500 FT`. Then in and out with nothing typed: tap and tap out, Tab in and through, Shift+Tab back, tap and Escape; week, then board | always `500 FT`, no bold, "1 pending" throughout, no new history line; the same after a reload |
| 3 | O25, A25, O19 | One published day with `VL 500 FT LOW LEVEL, FL100-250, IN TIME 0900` and, on another line, `500 FT`; then see it on: View-only as admin and as member, a look back at the Original after an AL (week and board), a saved plan's preview, the next-week peek, OIL Earn on the board, print and the CSV | the same words everywhere the line is drawn, no `05:00` or `02:50` anywhere; the member has no ✕, no "+ In-time", no typing; no In-time line in print or CSV; pictures of each |
| 4 | O1, O3, A3, A23, O21 | One at a time, each with ` IN TIME 0900` after it: `VL 121.500MHZ`, `121.5 MHZ`, `121.500/1000 FT`, `121.500 / 1000 FT`, `FL100/250`, `FL 100-FL 250`, `500 TO 1000 ft`, `1,500 FT`, `500 – 1000 FT` with the long dash, `Vl  500 fT / FL 240 — A100-250 <WX> &`. Then RECORD `FL 240:0900`, `FL. 240`, `VL FL200-220-240`, `VL 500/1000/1500 FT` | the height exactly as typed, spaces and case kept, `<WX>` shown as text; `09:00` given its colon; in at 09:00 |
| 5 | O20 | On VL for a 14:40 take-off: `0900 FT IN TIME`, `FL 0900 IN TIME`, `FL 900 IN TIME`, `1030-1500 FT`, `1000 - 1500 FT`, `1030-500 FT`, `A330 - 1300 IN TIME`, `0900/121.500`, `500 FEET`, `A 200` | each still read and given its colon: 09:00, 09:00, 09:00, 10:30, 10:00, 10:30, 13:00, 09:00, 05:00, 02:00 |
| 6 | O14, O15, A16 | `HELO 500 FT`; `HELO 500FT`; `VL IN TIME 500 FT`; `VL IN TIME 500FT`; `VL IN TIME FL 530`; `VL IN TIME FL530`; `500 FT 25:90`; `500 FT 0800IN`; `8h00`. Then type `VL IN TIME 1200` and ` FT` slowly, watching; Escape; correct one with `VL 500 FT IN TIME 0900`; move a told line by its grip; hide and unhide its warning | the note "… reporting line N has no recognised clock. Check the time." on the 3rd, 5th, 7th, 8th and 9th only; N follows the line; gone when corrected or on Escape |
| 7 | O2, O16, A2 | Rename RU to `FT`: `1200 FT IN TIME`, then `500-1000FT IN TIME 0900`. Rename it `FL`: `FL 530 IN TIME`, then `FL100-250 IN TIME 0900`. Wednesday WAVE 1 with `0900 IN TIME` and `1000 FT IN TIME`: rename RU to `FT` and back, touching no line | FT in at 12:00 (the box keeps `1200`), then 09:00 for all; FL in at 05:30, then 09:00 for all; as FT that line is FT's 10:00 and no note, as RU it is a height, RU 09:00, the note back (D4316, D500, D505) |
| 8 | O18, O19, A20 | Publish `500 FT`, `500 FT`, `A100-250`. Change one twin to `FL 240`, publish AL1; the other to `VL 500 FT IN TIME 0900`, publish AL2. Look back at each. On a fresh day: `500 FT` → `05:00 FT` and back; only a reorder; only a removal | only the changed line's words underlined, AL1's and AL2's each in its own colour (D2977, D2618); each look back shows its own text; put back, nothing pending |
| 9 | O17, A18 | Lines `500 FT` / `VL 500 FT IN TIME 0900` / `FL 240 IN TIME 2230` / `0800 A100-250` / `0800 121.500` / `A100-250`, take-offs 14:00. The wave's Auto sort; Undo; Sort all; sort again; drag `500 FT` to the top | 22:30, the two 08:00 in their order, 09:00, then the two heights in theirs (D594); a second sort changes nothing; the drag changes no words |
| 10 | A1 | Published day, one line down the page changed to `FL 240`; as admin and member open View-only's working copy, the "1 pending" count, and tap the entry; the same from the week and the board | the page goes to that line, in sight (D99, D107). If it does not, try an ordinary line too |
| 11 | O11, A13 | Tuesday WAVE 1 (08:40): `VL 1500 FT, IN TIME 0600`. Then VL's take-off 01:00 and RU's 23:00 with `FL 240 IN TIME 2230` | no "(prev day)" for the first; for the second, 22:30 the day before for VL alone, on the week's header and the board (D503, D949) |
| 12 | A7, O22 | Publish one line `500 FT, FL 240 IN TIME 0900`; split it into two lines; see the pending list and history; join them again. Then RECORD `VL CLOUD 800 FT VIS 2000, IN TIME 0600` | one change while split, none when joined; the history understandable (RECORD its words) |
| 13 | O10, A4 | Both lines removed: "+ In-time", make it `500 FT`, "+ In-time" again. Then `VL 500 FT IN TIME 0900` as the only line, "+ In-time". RECORD: two lines `1030 IN TIME` and `VL 500 FT IN TIME 0830`, "+ In-time" | the second line's time is the earliest take-off less three hours; then 09:00H (D510, D600) |
| 14 | O23, A23 | Desktop. Logic's In-time words → `FL 240 / A100-250 / 121.500`; "+ In-time" on a wave with a take-off and one without; in and out of each; put the words back | the heights as typed, no time invented |

## 3. Walker 2 (Opus) — what is saved and worked out from it, bad data, and the last press after a switch

| # | From | Do | EXPECTED |
|---|---|---|---|
| 15 | O5, A9 | Crew rest. Tuesday VL `VL 500 FT LOW LEVEL, IN TIME 0600` against `VL IN TIME 0600` (Casper and Shrek land Monday 20:45). Then a man with a Sunday duty ending 21:00 on Monday's VL: `VL 500 FT IN TIME 0900`, `… 0859`, `VL 500 FT`; before and after he is seated | word for word the control's warnings; 09:00 clear, 08:59 one minute short, the height alone from 11:40 if the take-off is 14:00; crew list, drop and warning agree |
| 16 | O6, A8 | OIL. Saturday, one flight 14:00–15:00: `500 FT`, `500 FT IN TIME 1101`, `… 1100`, `… 1059`, `FL 240 IN TIME 0900`; publish, then amend through them; read OIL Earn and the man's Leave War cell each time, and after a reload | 360, 359, 360, 361, 480 min: half, half, half, full, full (D592); the Leave War the same; never a 05:00 or 02:40 start |
| 17 | A22 | The same man also 07:00–07:30 on a row that earns, with `500 FT`; take one item out in OIL Earn; publish; Logic's in-time lead 180 → 210; compare the published day, its working copy, and a `500 FT IN TIME 0900` day; publish again; put Logic back | the published credit stands until published again (D2005, D2044); the plain flight's start moves 11:00 → 10:30, a typed 09:00 does not |
| 18 | A11 | The long day and Insights: `500 FT IN TIME 0500`, `… 0459`, `500 FT`, `500 FT IN TIME 0900`, finish 17:00; drafted, published, then a waiting change | 05:00 is exactly 12 h, no long day; 04:59 is one; Insights follows the published day until the change goes out (D478) |
| 19 | O13, A10 | A SANS man filed for Fly 09:00–15:30: `A100-250 IN TIME 0900`, `… 0859`, `A100-250`; by the crew list and by a drag; again with him already seated | fits, too early, fits; the list's reason, the drop and the warning line agree |
| 20 | O12, A14 | The free-crew strip and wave bands: second wave with `500 FT IN TIME 0900`, `… 0800`, `500 FT`; a man on duty 08:00–08:30 | the band begins 09:00, 08:00, 14:00; the names as the control's |
| 21 | O24, A12 | `0600 IN TIME` / `VL FL 240` / `vl RALLY 0700 A100-250` / `VL 500 FT 0800 BRIEF 0500`; reverse them; take off the 07:00 line, then the 08:00 one; add VL's R box 05:45. RECORD `XVL 500 FT IN TIME 0830` | VL 07:00 and RU 06:00; VL 08:00; VL 06:00; VL 05:45 (D505, D506, D1995) |
| 22 | A17, O4 | `VL 500 FT IN TIME 1000` with VL's R 09:00 and B 11:00; then R 12:00; publish with the order wrong. RECORD `1345 FT VL SHOW` and `VL REPORT 1000-1500 FT` | the red warning names the right box; the day still publishes (D509) |
| 23 | O9 | Published day: line → `VL FL 240 IN TIME 0930`; Undo; Redo; reload; sign out; in as the other admin (make one on Admin → Users if needed), change the same line; back as the first, Undo | exact text at each step and after a reload; the first admin cannot undo the other's change (D148) |
| 24 | O25, A19, A24 | Type `VL FL 240 IN TIME 0930` and, without leaving the box, press in turn: the next day, the next week, the board's button, another page's tab, Sort all, "+ In-time", the next line's ✕, the next line's grip. Then a Sort all question left open, the week changed, and answered. Reload after each | the line saved once, on its own day; the press does what it says to the right line; an old question does nothing to the new week |
| 25 | A5 | The board: a manned flying wave with `500 FT IN TIME 0900` made SC, then AVALON or BB, beside a fresh one of its kind; B 12:00; back to a flying wave | the shift's own times and boxes decide (D1041, D1045); the line's words unharmed on return. RECORD whether the line shows |
| 26 | A6 | Desktop. Next week, a flight with take-off and landing both 12:00, Logic's debrief at its lowest: `500 FT IN TIME 1200`, then `500 FT`; the full day against the peek from the week before; put Logic back | peek and full day say the same about its OIL |
| 27 | A21 | A day with `VL 500 FT IN TIME 0900` copied to a second plan, the copy changed to `FL 240`; switch between them; a day template saved and used on another day; publish, amend, "Load onto working copy" | each plan and version keeps its own words; nothing crosses over |
| 28 | O21, bad data | Paste into the box: `500 FT` with a hard space, two lines at once, 300 characters with heights in them, `FL`, `FT`, `A`, `9999 FT`, `0 FT`, `-500 FT`, emoji; empty it. Reload after each | nothing breaks, no page error, one line stays one line; RECORD each reading |

## 4. Set aside, each with its reason

- **O22's other wordings and O3's list forms on screen:** numbers with no mark of their own; the reading is one calculation already walked in 4 and 5, and its answers were read off the app's own reader (`D:/raptor-work/527/probe3.mjs`).
- **A23's table of paired spellings, beyond 4 and 5's:** the same calculation by the same route on screen; `engine/intimeheights.test.ts` calls the reader, the fold and the drawing on every spelling listed there, and sweeps every time beside every height.
- **A14's equal boundaries and cancelled formation, A13's cancel and put back, A16's empty and cancelled waves:** the reader's callers there are unchanged and an ordinary line takes the same path; 20, 11 and 6 walk that path once.
- **A25's print dialogue and WebKit's print:** neither draws the line (3 looks once). **His iPhone's own keyboard and paste (O21):** only his phone shows it; named for his look.

## 5. The lessons (§7.11), checked once

1: 6, 7, 8. 2, 20, 26: 9, 24 (the grip, no new gesture). 3, 28, 30: 1, 2 on the phone. 5, 27: 2, 6 (the note pushes the rows). 10: 24. 12, 19: 10. 14, 16: 2, 6. 17: 6. 21: his look. 22: 8. 23, 33: 6, 10. 25: 3, 16, 25.
29: 16 reads no "today". 32: 4, 5, 7, 22. **Cannot apply:** 4, 6, 7, 8, 9, 11, 13, 15, 18, 23b, 24, 31: no window, layout, table, pinch, scroll, print or drawing is changed; the line's box, size and place are as they were.
