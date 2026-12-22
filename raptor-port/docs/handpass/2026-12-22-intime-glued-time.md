# Evidence sheet — a time typed against IN TIME counts, and two lines in one box are two ([INTIME-GLUED-TIME], D4317, D4318, D4319, 22 Dec 26)

Branch `claude/intime-glued-time-532`, built by chat 532 (the time after the words) and chat 533 (the time before them, two lines in one box); the faults at a press fixed by chat 534. A blank cell is a thing nobody has walked yet.

## The eight answers and the tier — FULL, high risk

1. Money — YES: OIL runs from the in-time. 2. The published record — YES: a line typed on a published day goes out in its amendment. 3. Saved data — NO: the lines are the same text; no shape changed.
4. A shared drawer — NO: nothing drawn differently. 5. A new gesture or mode — NO. 6. A new surface — NO. 7. Roles — NO. 8. The warning list — YES: `IN TIME2590` now gets the "no recognised clock" note.

## What changed

1. `VL IN TIME0900`, `VL IN TIME09:00` are VL in at 09:00; the box writes `VL IN TIME09:00`. On the live app both give no in-time and no note.
2. `0900IN TIME`, `09:00IN TIME` are in at 09:00 (D4319). On the live app the first gets the red note, the second is lost with none. `09:00VL IN TIME` (a clock against another word) now gets the note `0900VL IN TIME` always had.
3. Two lines typed or pasted in one box, each with a time, become two In-time lines on leaving it (D4318): one change, one Undo, both pages, a published day too. A line with no time joins its neighbour; `reportingLinesTyped` says which. On the live app `VL IN TIME 0900` over `RU IN TIME 1000` is saved `0900RU`, VL in at 10:00.
4. What a real browser leaves in the box was looked at first for eleven ways of typing and pasting (`D:/raptor-work/533/probe-paste.mjs`): two lines copied off the schedule itself arrive with no line break at all, so the app looks for the bold time standing against the words before it.

## The roll-call

Every reader goes through `reporting.ts parseReportingLines`; every typed write through `textedit.ts` and `intimeFold` (searched 22 Dec 26). The drawing is unchanged.

| Place | Shows the line as saved | Usable there | What else is painted there | Scenario, picture |
|---|---|---|---|---|
| Edit Schedule's week, desktop | YES | YES | the amendment's marks, the note: right | W1, W3–W6, W8–W10; desk-W3-3-week |
| Edit Schedule's week, phone | YES | YES | the same | the same, phone-W3-8-week |
| Scheduler Board, desktop | YES | YES, once W7 was fixed | the grip, the landing line: right | W1–W10; desk-W2-slow-typed1-WX-settled |
| Scheduler Board, phone | YES | YES | the same | W1–W10, X4; phone-W2-slow-typed1-NOTAMS-settled |
| View-only Sched, member and admin | YES | NO, because read only | marks: right | W3, W10, X8; desk-W10-18-member |
| A look back at an issued version | YES, its own lines | NO, because read only | nothing waiting shown | W3, X5; desk-W3-5-original |

| Reads the clock | The same as `VL IN TIME 0900` | Scenario |
|---|---|---|
| Crew rest and its warning | YES | X1 (no case found where the in-time itself decides the next day's rest; the tests hold it) |
| The long day, Insights' work hours | YES | X1, X6 |
| OIL Earn and the Leave War | YES, before and after publishing, AL1, Undo, a reload | X2 |
| The wave header, the free-crew strip, the SANS check | YES | X1 |
| Auto sort, Sort all | YES | W7 |
| The red note and the warning list | YES | W8 |
| "+ In-time"'s fill | YES | W4, W9 |

| Records it | Right on screen | Scenario |
|---|---|---|
| "N pending", the changes window, the history | YES, 1 pending naming the old line and both new | W3, X3 |
| Undo, Redo, a reload | YES, one step | X3 |

## The tests and the breaks

Failing first: 12 of the engine's new tests and the box's one on the live app's code (`D:/raptor-work/532/red-engine.txt`, `red-box.txt`); 22 of the split's on the code before it (`D:/raptor-work/533/red-split.txt`). Green after. The breaks: `scripts/handpass/breaks/intime-glued-532.json`, 43; on f41f22643c every one caught but "a line's own box copied opens a line", which has a test since.

**Tests that now expect the opposite (D4303):** `0800IN TIME + WX/NOTAMS` expected the "no recognised clock" note (`rally-workspan.test.ts`, W19 and RF5) and now expects none: it is 08:00, by his D4319. Two lines in one box, each with a time, expected one joined line (`intimesadd.test.tsx`, this branch's own) and now expect two, by his D4318.

## The host's own look, before the walk (chat 533, 22 Dec 26)

`scripts/handpass/its-host.mjs` on index-CunQmbyX.js, desktop only: typed with Shift+Enter and left by Enter, two lines saved and drawn, one Undo, Redo, a reload; two lines copied off Edit Schedule's own boxes and pasted in one box, two lines; the board, `0900IN TIME VL` over `RU IN TIME1000`, two lines at 09:00 and 10:00; no errors. View-only Sched lets nobody select its words, so nothing can be copied from there. The phone half has NOT run: the script stopped on its own mistake, since mended. Not the walk. Output and pictures: `D:/raptor-work/533/host/`.

## The faults both designers predicted, reproduced and fixed before the walk (chat 534, 22 Dec 26)

`scripts/handpass/its-press.mjs`, each control pressed 100 ms with two lines typed and the caret still in the box, both pages, desktop and phone. Before: `D:/raptor-work/534/before/`, `before2/`; after: `after/`, all as wanted.

| Pressed | Before | Now |
|---|---|---|
| A neighbour's ✕ below | the press was lost, nothing deleted | that line goes |
| A neighbour's grip below, slow and quick | the new RU line was carried | the line pressed |
| A CLEARED line's own ✕ (the live app does it too) | the line below was deleted as well | only the cleared line |
| A cleared line, then the ✕ below (the live app too) | lost | that line goes |
| ✕ and "+ In-time" by an iPhone's tap, the caret staying in (seen in a test only; no iPhone here) | the typed lines lost, or written over a neighbour | saved first |
| Two pasted rows joined with Backspace | could still split (what both engines leave was looked at) | one line |

The board's day arrow with the caret left in: the box is held and saved on its own day once the caret leaves, as before. Found beside it, older, filed: [INTIME-WEEK-STEP-CARET]. Right before and after: a ✕ above, the desktop's day chips, a bold time cut or retyped. The box's OWN ✕ with two lines typed takes the first and leaves the second: no ruling, put to him.

Failing first: 14 of `ui/intimepress.test.tsx`'s 17 (`D:/raptor-work/534/red-press.txt`); the cleared line's own ✕ was failing in the browser only, its test given the browser's layout since.

## The sizing (the order's §7.0)

1. **Type:** A (a rule inside one shared calculation), C (a box that splits, controls pressed with the caret in it) and G (publish, Undo, a reload).
2. **Only a walk finds:** real presses with the caret still in the box, real paste, WebKit's taps, and readers left on the old joined line. The tests cover each way of pasting, the readers' arithmetic and the published day's count.
3. **The ledger:** the heights walk beside this one (28 scenarios) found faults no test had; presses held like a hand's found the five faults above in two minutes.
4. **Chosen:** 18 scenarios, `docs/superpowers/briefs/2026-12-22-intime-glued-walk.md`, from both lists: walker 1 on his PC, ten, phone and desktop, signs off; walker 2 in Claude's cloud, eight, desktop and WebKit's phone. About 45 to 75 minutes each, side by side.
5. **After:** its row in the ledger.

**The lessons (D4057), checked once:** 1, 25, 32: X1, X2, X6, W3. 2, 20, 26: W2. 3, 27, 28, 30: W1, W4, W10. 4, 12, 17, 19, 23: W3, W10. 5, 15, 22, 23b, 24, 31: W10 (no bar or page height is touched). 6, 10, 14, 21: X4, W4, and the look on his iPhone. 8, 9: no approved drawing and no table changed; the pictures of W10. 16, 33: W8. Cannot apply: 7 and 13 (no scrolling or pinch), 11 (nothing depends on what fits), 18 (no print or download changed), 29 (nothing reads today's date).

## The walk's finds

Both walkers walked 399724f101 (index-BwtqKuoX.js), Opus 5.6. **Walker 1** (his PC, high, signs off; 23:14–23:51, about 9 min of it waiting; 449,000 tokens): 19 of 20 rows PASS, 1 FAIL. **Walker 2** (Claude's cloud, its level not shown; 26 min): X1–X8 PASS, 205 pictures. Reports and pictures: `D:/raptor-work/534/walks/`.

1. **W7, FAIL, older, fixed (chat 534):** a time of the evening before puts "(prev day)" in the wave's heading as the box is left; its buttons slide along under the mouse and the press (Auto sort, "+ In-time", "+ Line") was lost, one line retyped the same. Failing test first (`intimepress.test.tsx`, "moves along"); `textedit.ts movedAlong`. Re-walked by the host with real presses, both pages and sizes, and every ✕ again: 54 checks, all right (`D:/raptor-work/534/after2/`, index-RQzonjGF.js).
2. **For him:** the box's own ✕ with two lines typed takes the first and leaves the second; Tab goes from the box past the new line to the next old one.
3. **Left, each the same for lines typed separately:** `09:00VL IN TIME` over `RU IN TIME 1000` names VL and also says "RU: reporting line 1 has no recognised clock"; two rows joined with no space (`VL IN TIME 0900RU IN TIME 1000`) keep 0900 unread, with no note; Publish pressed with a line still being typed saves it, which clears the four names, and only "4 to sign" says so; 5,000 pasted spaces are kept.
4. A mouse cannot select across two boxes, so "two lines copied off the schedule" can be done only by the browser's own selection handles, if at all.

## The code reads

**Round 1, 23 Dec 26 (chat 535), on 475e44a98d:** Astra 1 (the saved record), Astra 2 (every press), a fresh Opus (the security read), each 6.3 or 5.6 on high, blind. All three: changes needed. About 20 finds, every one reproduced by the host (32 of its tests fail on this code; the SC one read in the code); the list, what the live app does today and the reports whole: `docs/superpowers/briefs/2026-12-23-intime-glued-reads.md`. No find lets anyone act who may not. Found by one reader alone: Opus the warning's ✕, the switched window, the pasted ✕; Astra 1 the tab, TIME2, the joining of `8h00`, the missing marks; Astra 2 the closed board, the double delete, the hard space. By all three: the lost history line, the read-only copy. **The walk missed them** because no scenario closed the board in mid press, pasted words with a figure in colour, or typed a number and a colon before the time.
Astra 2 calls the press rescue's design wrong, so a fresh Fable redesigns (D4340): the order, `docs/superpowers/briefs/2026-12-23-intime-glued-redesign-order.md`.

## What was not walked, and why

A real iPhone: its keyboard's second row, a paste from Notes or WhatsApp, a tap that leaves the caret in the box (his look). ✕ Wave and Traffic with the caret in a line; Publish AL1 with the caret in.

Known limits, not faults (for the closing report):
- With no callsigns typed on the wave yet, `VL IN TIME 0900`, `RU`, `IN TIME 1000` on three lines keeps `RU` with VL: nothing says it is a formation.
- A single figure copied off the schedule and pasted into the middle of a time (`0|00`) may break that time in two; it shows broken on screen at once.

## The gates
