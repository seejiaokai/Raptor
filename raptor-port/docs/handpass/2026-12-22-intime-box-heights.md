# Evidence sheet — a height typed in a wave's In-time line stays a height ([INTIME-BOX-HEIGHTS], D4315, 22 Dec 26)

Branch `claude/intime-heights-521`, pull request 1027. Design `../superpowers/specs/2026-12-22-intime-box-heights-design.md`. Laid down by
chat 526 before the walk (the order's §9): a blank cell is a thing nobody has walked yet.

## The eight answers and the tier — FULL, high risk

1. Money — YES: OIL runs from the in-time. 2. The published record — YES: a line typed on a published day goes out in its amendment.
3. Saved data — NO: the lines are stored as the same text; no shape changed. 4. A shared drawer — YES: one drawing on the week, the board, View-only and the looks.
5. A new gesture or mode — NO: no control added. 6. A new surface — NO. 7. Roles — NO: who may type a line is unchanged.
8. The warning list — YES: when the "no recognised clock" note shows has changed.

## The roll-call

Every reader goes through `reporting.ts parseReportingLines` or `intimeTime`, every drawing through `html.ts intimeLineHTML`, every typed write through
`intimeFold` (found by searching every caller, 22 Dec 26; the fresh Opus designer's own search found no other). **H** = seen in the host's short run. A number is the walk's scenario (**w1** 1 to 14, **w2** 15 to 28); the pictures are in `D:/raptor-work/527/walks/<w1 or w2>/shots/`. Filled by chat 531 from the two reports; it opened the pictures named with a star.

| Place | Shows the height as typed | Usable there | What else is painted there | Scenario, picture |
|---|---|---|---|---|
| Edit Schedule's week, desktop | H yes | H yes: Tab, Enter, Escape, a press elsewhere | H red note under the lines; amendment line: only under the changed line | 1, 2, 4, 5: `s4-d-week-10`*, `s8-d-week-lookback-AL2`* |
| Edit Schedule's week, phone | H yes | H yes | H red note; amendment line | 1, 2, 5, 23: `s23-ph-week-undo`* |
| Scheduler Board, desktop | H yes | H yes | H red note; grip; amendment line: only under the changed line's words | 9, 21, 23: `s23-dk-board-redo`* |
| Scheduler Board, phone | H yes | H yes | H red note; grip | 6, 9, 21: `s21-ph-1-four`, `s9-p-4-dragged` |
| The line redrawn when Tab lands in it | yes | yes: in and out by Tab changes nothing | nothing waits | 2: `s2-d-reload` |
| View-only Sched, member | yes | NO, read only: no ✕, no "+ In-time", typing does nothing | amendment line, no red note | 3: `s3-d-view-member`* |
| View-only Sched, admin | yes, issued and working copy | NO, read only; the jump from its changes list does not arrive (find 12, older) | the same | 3, 10: `s3-d-view-admin` |
| A look back at an issued version, week and board | yes, each its own words | NO, read only | that version's marks | 3, 8, 27: `s8-d-week-lookback-AL2`* |
| A saved plan's preview | yes | NO, a preview | nothing | 3, 27: `s3-d-viewplanpreview` |
| The next-week peek | NO, because it draws no In-time line, a height or not | NO, a preview | – | 3, 26: `s3-d-peek-whole`; not found on the phone |
| OIL Earn on the board | yes | NO, the lines are not typed there | the OIL marks on the names | 3, 17: `s17-ph-1-taken-out` |
| A wave turned SC or AVALON | yes, words unharmed on return | ✕ and grip, no "+ In-time" | nothing | 25: `s25-dk-SC` (find 10, older) |
| Print and export | NO, because neither carries these lines | – | – | the Opus designer's search |
| The Traffic window ("FL240 / 1300H") | NO, because its text is never read as an in-time | – | – | – |

| Reads the clock | Right on screen | Scenario |
|---|---|---|
| Crew rest and its warning | yes: word for word the control's; 09:00 clear, 08:59 one minute short | 15: `s15a-dk-height`* beside `s15a-dk-control`*, `s15b-dk-h0859`* |
| The long day, Insights' work hours | yes: 05:00 none, 04:59 a long day of 12h01 | 18: `s18-dk-h0459-warn`* |
| OIL, on the Leave War | yes: 360, 359, 360, 361, 480 min, so half, half, half, full, full, in OIL Earn and the Leave War | 16, 17: `s16-dk-3-oilearn`*, `s16-dk-3-lw`*, `s16-dk-5-oilearn`*, `s16-dk-5-lw`* |
| The week's wave header, the board's "(prev day)" | yes | 11: `s11-d-week-second`* |
| The free-crew strip and crew list | yes: the band from 09:00, 08:00, 14:00, the names as the control's | 20: `s20-dk-h0900`, `s20-dk-h0800`, `s20-dk-alone` |
| The SANS seat check, by the list and by a drag | yes: list, drag, note and warning agree | 19: `s19-dk-h0859-warn`* |
| Auto sort and Sort all | yes, heights last in their own order | 9: `s9-d-1-autosort` |
| The red note and the warning list | H the note, week and board | 6, 7, 22: `s6-d-07` |
| "+ In-time"'s fill | H 09:00 after `VL 500 FT IN TIME 0900` and `FL 240` | 13, 14: `s14-week-withTO` |

| Records it | Right on screen | Scenario |
|---|---|---|
| "N pending", the changes window, the change history | yes: one change for one line | 2, 10, 12: `s12-d-list-split` |
| Undo, Redo | H Redo kept `VL 500 FT IN TIME 09:00`; Undo by its button gives the exact words back | 1, 23: `s23-dk-board-redo`*, `s23-dk-9-first-undo` |
| A reload | H the line kept | every scenario of w2, and 1, 2 |
| The amendment's marks on the changed line alone (D2977) | yes when changed; NOT when typed back (find 11, older) | 1, 8: `s8-d-week-lookback-AL2`* |

## The breaks — GitHub run 51007847625, on 60144a6949

41 breaks, one for each part of the reading (`scripts/handpass/breaks/intime-heights-526.json`), on eight machines. **35 CAUGHT, 6 NOT CAUGHT.** The six had
no test; each now has one in `engine/intimeheights.test.ts`. Run again on 6096491032 with the new tests, the six and a new one for MHZ:
**7 of 7 CAUGHT** (run 51009913016). **The seven new or rewritten by chat 527: 7 of 7 CAUGHT (run 51015682537). The whole list, now 47 (two more for find 9), on ca1aac2481, the last code commit then: 47 of 47 CAUGHT (run 51045901324, read by chat 531).**

| Break | Reading of it | The test written |
|---|---|---|
| 11, a letter and not a space | no test: `500 FT 0900` would lend the height the time's bold | the drawing, every height before `09:00` |
| 21, a level range ends in 0 or 5 | no test | `FL240-532`, `A100-532` are 05:32 |
| 27, H or L after a level | the test had `FL 240H` only; the space is what this part adds | `FL 240 H`, `FL240/930 L` |
| 28, a colon after a level | no test | `FL 10:30 IN TIME`, `FL 10:30-11:30` |
| 40 and 41, a decimal inside a longer one | no test | `230.5.1`, `1.230.5` |

## The scenarios

Designed blind by a fresh Opus (high): `../superpowers/briefs/2026-12-22-intime-box-heights-scenarios-opus.md`, 25 scenarios. By Astra (high, blind): `…-scenarios-astra.md` beside it,
25 scenarios and a table of common settings. One brief for both: `../superpowers/briefs/2026-12-22-intime-box-heights-scenario-brief.md`. **Combined by chat 527 into 28**, each EXPECTED line checked against its ruling or the settings, with what is set aside and why, and the lessons: `../superpowers/briefs/2026-12-22-intime-box-heights-walk.md`, the walkers' brief.

## Finds before the walk

| # | Find | By | The host's reading | Disposition |
|---|---|---|---|---|
| 1 | `VL 121.500MHZ IN TIME 0900` is read 01:21 and rewritten `01:21.500MHZ` | the Opus designer | right by the code: the frequency allows no letter after it | a failing test written first (`121.500MHZ`, `121.5mhz`), then the fix |
| 2 | In a wave with a formation called FT, `VL 500 FT IN TIME 0900` has VL in at 05:00 while the box shows 09:00 | the Opus designer | the design's §3 keeps this, for the FT formation's sake (D500); it did not say another formation loses by it | **ANSWERED, D4316 (22 Dec 26):** FT or FL may be a formation's callsign, and altitudes are hardly ever typed there: the exception stays. VL's 05:00 in such a wave stays with it: told to him as its cost, his answer does not mention it |
| 3 | `FL 100 / 250`, `FL 240, 250`, `500 FT - 1000`, `500 OR 1000 FT`: the second number is still a time | the Opus designer | as the design has it (§3: a doubtful number is read as before) | walked as RECORD; shown to him |
| 4 | `VL REPORT 1000-1500 FT`, `1345 FT VL SHOW`: a number that was a time is now a height, with no note, as the line does not say IN TIME | the Opus designer | as the design has it (§2, 4) | shown to him |
| 5 | In a wave with a formation called FL, `FL100-250 IN TIME 0900` is read 02:50 for the whole wave (FT: `500-1000FT` is read 05:00) | Astra, scenario 2 | reproduced on the reader (`D:/raptor-work/526/probe2.mjs`), not on screen: a mark joined to its figures cannot be the formation's name (D500's whole-name rule) | **FIXED by chat 527, its test failing first** (`FL100-250`, `FL240`, `500-1000FT`, `1200ft`, each 09:00 for the whole wave): a formation's name spares only a mark standing apart from its figures. The exception itself stays (D4316) |
| 6 | `121.500/1000 FT IN TIME 0900` is read 01:21 and the box writes `01:21.500/1000 FT` | Astra, scenario 3 | reproduced on the reader: the feet are found first and take the frequency's decimals | **FIXED by chat 527, its test failing first** (five spellings of a frequency beside a height, in every place the heights are tried and in the sweep): frequencies are found before feet and levels. The sweep's three-figure losses went from 1740 to 1830: all 90 are `100-1000 FT` to `950-1000 FT`, the loss §3 already names, from the new example that begins with `1000 FT` |
| 7 | `FL 240:0900` is read 02:40, `FL 240.500 IN TIME 0900` 05:00 | Astra, scenario 3 | reproduced; the first is as on `main`, a colon run into the figures; the second is no real height, and reads 09:00 since find 6's fix | the first walked as RECORD |
| 8 | A tap on a changed In-time line in the changes window may find no place to go on View-only Sched's working draft (the block there carries no address) | Astra, scenario 1 | not reproduced; older than this job if real | walked; if real, filed |

## The walk's finds

**Walker 2 (Opus, high; 15 to 28; 110 min, 566,092 tokens):** desktop 14 of 14, phone 13 of 13; 13 PASS, 25 failing on one line, one more fault under 28; no page or console error. Its report whole: `D:/raptor-work/527/walks/w2/report.md`.

| # | Find | By | The host's reading | Disposition |
|---|---|---|---|---|
| 9 | Two lines put into one box (Shift+Enter, or a paste) are glued: `500 FT` and `FL 240 IN TIME 0900` are saved `05:00 FTFL 02:40 IN TIME 09:00`, in at 05:00; `FL 240` and `0900 IN TIME` lose the 09:00 | walker 2, 28 | right by the code: `textedit.ts` reads the box by `textContent`, which drops the break; an ordinary pair is glued too, so it is older, but it breaks D4315 | **FIXED by chat 527, its test failing first:** a break is read as a space (`textedit.ts itText`), saved and in the note while typing. Re-walked by the host on `index-D5n2k6b6.js`, week and board, Shift+Enter and paste: `500 FT FL 240 IN TIME 09:00`; the short run again 63 PASS, no console error (`D:/raptor-work/527/walks/host3/`). An ordinary pair is now one line naming both, `VL IN TIME 09:00 RU IN TIME 10:00`, so both are in at its first time, 09:00 |
| 10 | A flying wave made SC, its R and B empty: crew rest still reads its old in-time line, OIL does not | walker 2, 25 | right by the code (`events.ts seatIntime` falls through to the typed lines); against D2064 and `engine-rules.md` ("a standalone wave reads no reporting line"); the same with an ordinary line, so not this job's | filed [SC-OLD-INTIME-LINE] |
| 11 | A changed line typed back on a published day: nothing pending, yet every line of the wave stays underlined, dotted | walker 1, 1 and 8 | the same with an ordinary line; `html.ts itMarks`, which this change does not touch: the wave's key keeps its mark, and where no line differs every line is given it | filed [INTIME-PUTBACK-MARK]; the host's own repeat owed |
| 12 | View-only Sched's working copy: a tap on a changed In-time line in "1 pending" says "That detail is not shown on this page", the line being drawn there (find 8) | walker 1, 10 | the same with an ordinary line and an MSN box; the read-only drawing carries no address for the jump | filed [VIEWONLY-CHANGE-JUMP]; the host's own repeat owed |

**Walker 1 (Sonnet, high; 1 to 14; 121 min, 455,575 tokens):** desktop 14, phone 13; every height and frequency line passed; finds 11 and 12, both met with ordinary lines too. Not walked: the next-week peek on the phone. Its report whole, recovered by chat 531: `D:/raptor-work/531/rep-a8237ee4e3b372891.md`; logs and pictures `D:/raptor-work/527/walks/w1/`.
**The peek draws no In-time line at all** (both walkers), so its roll-call row is NO, because it is a condensed view. **Find 9, the host's own repeat:** seen on the week and the board, by Shift+Enter and by a paste, a height and an ordinary pair alike.
**RECORDs to show him:** `VL CLOUD 800 FT VIS 2000, IN TIME 0600` is in at 20:00 the evening before (2000 has no mark); `FL. 240`, `FL 240:0900`, `VL FL200-220-240`, `VL 500/1000/1500 FT` still hold a time.

## The code reads (chat 531, on ca1aac2481, high, blind to each other and to the walk)

Three, D4341: Astra 1 (the saved record), Astra 2 (every route from the button to the record), a fresh Opus (his rulings, who may act, safety, lost work). Reports whole: `D:/raptor-work/531/report-astra1.md`,
`report-astra2.md`, `report-opus.md`; the briefs beside them. The design's §7 and code comments named earlier finds, which each reader disclosed. Every "fixed" below was a test that failed before its fix (19, then the second round's).

| # | Find | By | The host's reading | Disposition |
|---|---|---|---|---|
| 13 | `1200FT IN TIME` drew the red note on `main` and draws none; `2400 FT IN TIME` too | Opus | new with this change, the worst: an in-time gone and nobody told | FIXED: a line that says IN TIME is looked at as typed |
| 14 | The same note missing where IN and TIME have a hard or narrow space or a curly dash between them | both Astras | new | FIXED |
| 15 | A formation whose callsign holds a mark (`A22 - 530`, `1200 FT 1`, `BLUE FL 530`) loses its own in-time | all three (BLUE FL: Astra 2) | new; against D504's whole-word rule | FIXED |
| 16 | In a wave with a formation FT the box saves `600 FT` with no colon; rename the formation and 06:00 is gone | Astra 2 | new; the box and the engine read one line two ways | FIXED: the box and the drawing are told the wave's names, as on `main` they needed none |
| 17 | `199.0900` is read 09:00, saved `199.09:00`, then read as nothing | Astra 1 | new | FIXED |
| 18 | `500 FT:1000 FT`, `0900:500 FT`: the height after a colon is still a time | all three | `main` no better | FIXED |
| 19 | A typographic hyphen or a minus joins no range | Opus, Astra 2 | `main` no better | FIXED |
| 20 | A pasted list, table cell or heading is still glued | all three | `main` the same | FIXED |
| 21 | A long run of spaces slows the box (24,000: 0.4 s a key) | all three | new, in find 9's fix | FIXED |
| 22 | A break typed inside a clock (`09`, a break, `00`) loses it | both Astras | the person put the break there and the box shows two words before and after; joining them would be a guess, and find 9 is why a break is a space | not a fault |
| 23 | `A22 - 530` with no such formation, `900 - 1500 FT`, `230.2 SHIPS`: possible times now heights, unsaid without IN TIME | Opus, Astra 1 | the design's §3, as its two plan readers had it | as designed; told to him |
| 24 | `WAVE 1:0900` is read 09:00, saved `WAVE 1:09:00`, then read 01:09 | Astra 1 | the same on `main` with no height in the line | filed [INTIME-LABEL-COLON] |
| 25 | "+ In-time" pressed with the caret still in the line above copies that line's old time | Astra 2 | the same on `main`; not reproduced on screen | filed [INTIME-ADD-CARET] |
| 26 | A week change with the caret in the box writes the line into the next Monday | Astra 2, in a test page | NOT SO in the app: the walk's 24 pressed it with a real pointer, week and board, and the line was saved once, on its own day | not a fault |
| 27 | Three-step blocks (`FL100-200-300`), `100,000 FT` | Opus, Astra 1 | known since the walk; a six-figure height would take the time out of `930,500 FT` | told to him |

**Scores (D4122, D4341), finds the host reproduced:** Astra 1 eight, one found by it alone (17); Astra 2 eight, two alone (16 and BLUE FL); Opus seven, one alone (13, the worst). **Tests that take their answer from the code:** the
published-day test's last line, and the plain-line sweep that named the drawing and never checked it (both Astras): both mended. **Open readings:** D4316's joined mark: supported by all three. D4315's: supported, or his to decide, each kept as built and in the closing report's list.

## The sizing (the order's §7.0)

1. **Type:** A (a rule inside one shared calculation), D (drawn in several places), G (published days, Undo, a reload).
2. **What only a walk could find:** a drawing or a reader not wired to the one reading; the box after each way out of it; the marks on a published day; the phone.
3. **The ledger:** type A walks found 2 faults in the change in nine walks; type D found some in every one of ten; type G 20 in seven.
4. **The walk chosen (chat 527):** 28 scenarios, phone 402 and desktop 1536, on one frozen build (`index-DwGdhZGh.js`, the code of the commit that names D4316). A Sonnet walker (high) takes 1 to 14, what a person sees and does; a fresh Opus (high) takes 15 to 28, what is saved and worked out from it, bad data and the last press after a switch (D4342). Side by side, about 1 to 1¼ hours, by the walkers of 19 and 20 Dec (49 scenarios, four walkers, 49 to 76 min each). More than the first half hour: the two lists named fifteen places and readers the first estimate had not. Tests carry only repeated spellings of a route walked (the brief's §4).
5. **After the walk:** its row in `docs/walk-ledger.md`.

## The host's short run (the walkers' recipe)

`scripts/handpass/ith-lib.mjs` and `ith-host.mjs`, on the build of 60144a6949 (`index-sPgdjMc1.js`): desktop 30 PASS, phone 30 PASS, the fill 1 PASS, no console
error; the published-day group 2 PASS (Redo, and the line kept after a reload). Pictures: `D:/raptor-work/526/walks/host/`. **Its own fault, mended in the script:**
Undo by the keys after Tab undoes the typing in the next box, so Undo is pressed by its button; that run was still waiting for the PC. **To look at in it:**
whether the changed line on a published day wears its dotted amendment line on the board — not seen in the first picture, taken small.

**Chat 527, on `index-DwGdhZGh.js`:** desktop 30 PASS, phone 30, the fill 1, the published day 2, no console error (`D:/raptor-work/527/walks/host/`). **The amendment line, answered (`ith-mark.mjs`, `D:/raptor-work/527/walks/mark/`):** it is drawn as soon as the caret has left, by Enter or a press elsewhere, on the board and the week; after Tab the caret stands in the next box and the screen waits to redraw. An ordinary line with no height does the same, so it is neither this job's nor a fault.

## What was not walked, and why

The next-week peek on the phone (walker 1 found no way to it there); his iPhone's own keyboard and paste, and Safari (only his phone shows them); BB from a flying wave (the wave's title list offers SC and AVALON only);
the week's day arrow and the board's next-week button with a line half typed, on the phone; a rear seat for the SANS check.

## The gates

GitHub, pull request 1027: green on a3a81ac781, 60144a6949 and 6096491032.
