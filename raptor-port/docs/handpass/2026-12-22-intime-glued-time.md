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
| Edit Schedule's week, desktop | | | | |
| Edit Schedule's week, phone | | | | |
| Scheduler Board, desktop | | | | |
| Scheduler Board, phone | | | | |
| View-only Sched, member and admin | | | | |
| A look back at an issued version | | | | |

| Reads the clock | The same as `VL IN TIME 0900` | Scenario |
|---|---|---|
| Crew rest and its warning | | |
| The long day, Insights' work hours | | |
| OIL Earn and the Leave War | | |
| The wave header, the free-crew strip, the SANS check | | |
| Auto sort, Sort all | | |
| The red note and the warning list | | |
| "+ In-time"'s fill | | |

| Records it | Right on screen | Scenario |
|---|---|---|
| "N pending", the changes window, the history | | |
| Undo, Redo, a reload | | |

## The tests and the breaks

Failing first: 12 of the engine's new tests and the box's one on the live app's code (`D:/raptor-work/532/red-engine.txt`, `red-box.txt`); 22 of the split's on the code before it (`D:/raptor-work/533/red-split.txt`). Green after. The breaks: `scripts/handpass/breaks/intime-glued-532.json`, 41.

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

## The code reads

## What was not walked, and why

Known limits, not faults (for the closing report):
- With no callsigns typed on the wave yet, `VL IN TIME 0900`, `RU`, `IN TIME 1000` on three lines keeps `RU` with VL: nothing says it is a formation.
- A single figure copied off the schedule and pasted into the middle of a time (`0|00`) may break that time in two; it shows broken on screen at once.

## The gates
