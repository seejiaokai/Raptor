# [AL-LOOK] round 3 — walker A (desktop Chromium 1536x864), 2 Dec 26

Build: `D:/w233new`, served on `http://localhost:4871/`; the page named `index-DfHVi7h0.js` (proved before the first run).
Driver: `scripts/handpass/alw-lib.mjs`; my scripts: `scripts/handpass/alw-r3a-lib.mjs`, `alw-r3a-c1.mjs` ... `alw-r3a-c12.mjs`
(`c6b`, `c11b` extras; `explore1`..`explore11` were look-ups of selectors only). Pictures: `docs/img/handpass/2026-12-01-al-look/r3a/`
(prefix `a-`; `x*` are explore pictures). Everything was changed through the app's own boxes, buttons, the four sign-off boxes and
Publish; nothing was set by script. A mark was read only after clicking a plain part of the page (the left margin).
Clock set and left running. Console / page errors / 4xx: none in any run.

Reading method: computed style AND drawn pixels. "rows" = device-pixel rows of the clip whose pixels are near the line's colour.
A hint-dimmed line (emptied remark boxes) is drawn at about 60% of the amendment colour, e.g. AL1 lemon (248,243,55) -> (149,148,46);
the rows are still counted (see C3 RECORD).

**Totals: PASS 9 (C1, C2, C3, C4, C5, C6, C7, C10, C11) · FAIL 0 · RECORD 3 (C8, C9, C12) · NOT WALKED 0 whole cases (three sub-items
inside C3 and C11, listed).**

## Recording of how long a mark takes after a click away (the brief's RECORD)
Every read followed `A.away()` = a click on the page margin plus 900 ms. The waiting mark and "Publish AL1" were present at that read
every time (host's first run showed none when the cursor stayed in a box: as built). Not timed finer than that 900 ms.

## C1 · cleared area and area time — PASS
Monday published; area of line 0.0.0 cleared (Delete), area time of line 0.0.1 cleared; click away.
- Waiting: both `underline dotted 1.5px` lemon, `data-aln=1`; drawn: 2 device rows (rows 16-17, 4 px dots) — pictures
  `a-c1-area-waiting.png`, `a-c1-atime-waiting.png`. Neighbours (area 0.0.1, time 0.0.0) no mark, no line rows.
- AL1 published: both `underline solid 1.5px` lemon, 2 rows (16-17, 5 px) — `a-c1-area-newest.png`, `a-c1-atime-newest.png`; neighbours unchanged.
- AL2 (unrelated mission change): both `data-alo=1`, `text-decoration none`; the 5x5 lemon dot (::after 5px, rows 11-15), no line —
  `a-c1-area-older.png`, `a-c1-atime-older.png`, wide `a-001-c1-older-wide.png`.
- Both on a fresh line 0.1.0 (AL3 teal): waiting dotted 1.5px teal (2 rows), AL3 newest solid 1.5px teal (2 rows); one mark per box.
- RECORD board (working, AL3 out): area/time cells: emptied AL1 cell `underline none` colour lemon (older); AL3 cells `underline solid 1px` teal
  (`a-002-c1-board.png`). View-only Sched: same: AL3 cells `solid 1px`, AL1 cells no line, `data-alo=1`. (Both 1px — as on main; D3069 is Edit Schedule only.)

## C2 · erased notes — PASS
Four notes (Common Programme `pn:0`, Duties `dtn:0`, Sims `sn:0` made public through its "Make public" button, Ground `gn:0`): words, publish, erase each by Backspace, click away.
- Waiting: all four `underline dotted 1.5px` lemon, 2 rows each (`a-c2-pn0-waiting.png` ...). AL1: all four `solid 1.5px`, 2 rows (full width of the 509px box).
  AL2: all four `data-alo=1`, line none, dot 5px (`a-c2-*-older.png`).
- RECORD View-only Sched after AL1: one note place only (the public Sims one): heading "Notes", an empty `.blknote` box, `underline solid 1px` lemon;
  after AL2 older: `data-alo=1`, no line. The three scheduler-only notes never appear there (1 `.blknote` in the day). Picture `a-c2-viewonly-notes.png`.

## C3 · every other typed box — PASS (15 boxes), one sub-item NOT WALKED
Boxes, each filled before publishing, each erased alone through its box: flight remark `fr:0.0.0.0`, duty remark `dr:0.0.0.rmks`, sim remark `sr:0.amt.0.rmks`,
ground remark `gr:0.7.rmks`, callsign `ff:0.0.0.cs`, mission `ff:0.0.1.msn`, wave label `wl:0.1`, duty block label `dl:0.1`, duty role `dr:0.0.1.role`,
Common Programme name `ap:0.1.prog`, day note `dn:0.0`, sim label `sr:0.oft.0.label`, programme remark `ap:0.2.rmks`, programme subtitle `ap:0.0.sub`, ground name `gr:0.1.prog`.
- Waiting: 15/15 `underline dotted 1.5px`; newest (AL1): 15/15 `underline solid 1.5px`; older (AL2): 15/15 `data-alo=1`, no line, 5px dot (rows x:1/3/5/3/1).
  Drawn: every waiting/newest box shows 2 device rows of line; pictures `a-c3w-*`, `a-c3n-*`, `a-c3o-*` (file names carry the key).
- Neighbours/heights: box heights equal before/after except callsign 16 -> 14 and Common Programme name 30 -> 15 (a wrapped name now one empty line); no row moved.
- No box refused an empty value.
- RECORD: the emptied remark/label boxes draw the line in a dimmed colour (lemon at about 60%: (149,148,46)) because the box's hint text is dimmed; area/note boxes drew full lemon.
- NOT WALKED: "a sim label that never held words, on a row changed some other way (CX)": all 8 sim label boxes on Monday hold words (BRIEF, BOX, DEBRIEF, EP-4, EP-4, SIMS (EXT SQN), EP-6, EP-6N); I found no control that makes a blank-label sim row, and did not add a sim row (no try made — not 3 failed tries).

## C4 · emptied time inside the missing-time outline — PASS
Landing `ff:0.0.0.ld`, duty end `dr:0.0.0.end`, sim end `sr:0.oft.0.end` cleared on the published day.
- Waiting: all three `underline dotted 1.5px` lemon, class `tg-miss`; the grey outline = `box-shadow inset 1px rgb(138,150,163)` appeared and is unchanged; the line drawn in 2 rows inside it (`a-c4-*-waiting.png`).
- Sign-off blocked: the day head says "3 items missing a time · 4 to sign", the sign-off boxes cannot be chosen (the script's Publish attempt timed out at the box; `a-001-c4-publish-try.png`). Same refusal with one time cleared and the other kept (Common Programme row 07:45 start cleared, end kept).
- Row with nobody (Common Programme `ap:0.0`, 07:45/08:15): both times cleared, click away: waiting `dotted 1.5px` (2 rows); AL1 published (allowed, "2 items"): `solid 1.5px` (2 rows); AL2: dot, no line (`a-c4-ap_0_0_*-{waiting,newest,older}.png`).
- RECORD: a blank row with nobody is left out of the guard and goes out; one time typed without the other cannot be signed.

## C5 · erase, refill, erase again; Undo / Redo — PASS
- Remark `fr:0.0.0.0`: Backspace -> `dotted 1.5px` waiting, pending 1; app Undo -> words back, no mark, pending 0; Redo -> mark back; refill "NEW WORDS" -> `dotted 1px`, `::after` none (no dot, no thick line); Undo of refill -> back to 1.5px empty; Redo -> words 1px; Delete again -> 1.5px; the issued words typed back -> no mark, pending 0.
- Delete on `fr:0.0.1.0`: 1.5px. Two-line remark ("LINE ONE" Shift+Enter "LINE TWO"): erased -> innerHTML empty, 1.5px dotted.
- Neighbours (`fr:0.0.0.1`, `fr:0.0.1.0`, mission): same width/height before and after erase and refill (177x13, 67x12).
- Area (Undo/Redo/refill/erase again) and note `pn:0` (same): 1.5px on the emptied box, 1px on refilled words, Undo/Redo bring content and mark back together. Pictures `a-c5-*`.

## C6 · stores and Traffic — PASS (one lead recorded)
Jet 0.0.0.0, stores TPOD and 2 TKS removed by pressing their chips, remark untouched: stores keep their own short mark (`.stgone`, dotted/solid, own ::after 34x10) and the remark stays plain; then remark erased: remark `dotted 1.5px`, stores mark unchanged; AL1: stores solid, remark solid 1.5px; remark refilled: remark `dotted 1px` orange (AL2), stores mark still AL1 lemon. Pictures `a-c6-*`.
Traffic emptied through its window (row deleted with its own "x", Done): waiting lemon `underline dotted 1px` on the word "Traffic", AL1 newest `solid 1px` lemon, never a dash; refilled: orange `dotted 1px`. 3 items in AL1.
- LEAD (RECORD, reproduced twice: `alw-r3a-c6.mjs` first version and `alw-r3a-c6b.mjs`): Traffic emptied by TYPING (select all, Delete in the window's box, Done) leaves a blank line; the word turns lemon-dotted (waiting) and the pending count is 1, but AL1 then listed 2 items without it and the word wears no mark afterwards. Predates this change; not judged.

## C7 · a request's name on Edit Schedule — PASS (keyboard landing recorded)
Requests: OML (seed, changed later through its window by the remark field, Save "Input updated") and OL (filed late on the Inputs page).
Mouse in six places (away, centre, left edge, right edge, the cell to the right, away again), each with computed line AND drawn rows; every picture `a-t*-*-*.png`.
- Unmarked (OML): `none` away; `underline solid auto offset 2px` grey under the mouse on centre and both edges; none on the neighbour cell (rows 21:25).
- OL waiting AL1: `underline dotted 1px` lemon in all six positions, unchanged; newest AL1 `solid 1px` lemon in all six; older (after AL2): `none` in all six, colour lemon kept, no line under the mouse.
- OML waiting AL2 (orange): dotted 1px in all six; newest AL2: solid 1px orange in all six; older AL3: none in all six.
- Keyboard: Shift+Tab then Tab lands back on the name (OL always); cyan focus ring `solid 2px rgb(59,198,232)` distinct from the line (line unchanged while focused). Enter opens the request window (every state). Closed by the x and by Escape: window gone and focus on the same name button each time.
- RECORD: for OML (the one that follows a Personal Inputs time box) Shift+Tab lands in a typing box ("SPAN.ntx txed inpt"), and Tab from there did not come back to the name (the week redraws on leaving a box); the name was then focused directly. Seen at three states.

## C8 · the same requests on the Scheduler Board — RECORD (style PASS, colour open)
Pill = `button.sbi-ty.inpty.inpedit`. States: OML unmarked, OL waiting AL1, OL newest, OML waiting AL2, OML newest, OL older. Mouse away / centre / edge / edge / neighbour / away.
- Line style under the mouse unchanged in every state (dotted while waiting, solid newest, none older); unmarked pill: no underline, pill `filter: brightness(1.3)` on the mouse (as on main). Neighbour cell: no brightening.
- RECORD line colour drawn (pixel row 17 of the pill clip, mouse away -> on): AL1 lemon (248,243,55) -> (255,255,72); AL2 orange (255,149,72) -> (255,194,94); words (251,180,185) -> (255,234,240). So the line is drawn a brighter shade under the mouse (filter over the whole pill); the AL2 orange reads nearer lemon. Open question, not passed or failed. Pictures: `a-t3-OML-waiting-away.png` / `-centre.png`, `a-t4-OML-newest-*`, `a-t2-R1-newest-*`.

## C9 · cancelled and rejected — RECORD
CX on this build is on the Scheduler Board's Ground Programme row for a request (`data-grcx`): "Cancel this item" window, reason "WRONG DAY", button "Cancel line" -> toast "CX DUE WRONG DAY". (The Unavailable requests have no CX control; their window offers only Delete.) Request: Appointment (Personal Inputs name + ground row `gr:0.6.prog`).
- Ground row typing box: waiting `underline dotted 1px` lemon (the red strike NOT drawn); newest `underline solid 1px` lemon (no strike); older (AL2): `line-through solid 1px` in red rgba(240,85,95,.85), no amendment line; unchanged under the mouse in each state. The row carries `cx` and a "CX DUE WRONG DAY" tag.
- Personal Inputs name button: no amendment mark in any state; always the red strike-through (`line-through solid 1px`), and under the mouse it becomes `underline solid` grey, the strike gone.
- Reject (Meeting under Personal Inputs): toast "Zenith's Meeting taken off the programme"; entry becomes class `inp-dorm` with buttons "Meeting", "→ Ground", "→ Unavail"; name unmarked; a click on the name opens the right request (type Meeting, remark "Desk / staff work", person vinci). Pictures `a-c9-*`.

## C10 · unmarked names and the programme row — PASS (emptied-under-mouse recorded)
- Unmarked Edit Schedule names (OML under Unavailable in C7 t0; Personal Inputs names Appointment, Meeting, SYNC TEST, ALLAV TEST): `underline solid auto offset 2px` under the mouse, none away; a click opens the right request (checked on SYNC TEST: title, remark, type match).
- Ground Programme row typing box (SYNC TEST ... via its programme row): under the mouse `background rgba(59,198,232,.09)` and `box-shadow inset 0 -1px 0 rgba(59,198,232,.4)` appear; the amendment line unchanged (dotted 1px waiting, solid 1px newest, none older) — D3016 kept. Pictures `a-t*-prog-{away,on}.png`.
- RECORD emptied typing box under the mouse (programme row remark, AL4 purple waiting): line stays `underline dotted 1.5px` (2 rows); under the mouse the same shading and the thin cyan inset line add at the foot (cyan row 17 beside the amendment rows); not merged into one band. `a-c10-emptied-away.png`, `a-c10-emptied-on.png`.
- Not covered: an unmarked request on an unpublished day — not separately walked (the seed names on Monday only; the unmarked behaviour read on the published Monday).

## C11 · shared request and ALL AVAIL — PASS (ALL AVAIL on Common Programme NOT WALKED)
A titled Meeting "SYNC TEST" for Anvil and Blade filed on the Inputs page after publishing (Several people, two pucks, remark): Personal Inputs name never marked (click underline under the mouse, none away) in all four states; its ground programme row `gr:0.9.prog`: waiting `dotted 1px` lemon, AL1 `solid 1px`; changed through the programme row ("SYNC TEST B"): waiting AL2 orange dotted, AL2 newest solid, AL3 older none; typing-box mouse look kept (D3016). Name opens the same request. The Inputs page day pop shows "SYNC TEST B" (D739, D755).
- ALL AVAIL (one request "ALLAV TEST", button "ALL AVAIL" in Several people): it was drawn on the GROUND Programme (`gr:0.9`), not the Common Programme, as a Meeting; same readings as above (waiting dotted lemon, newest solid, name unmarked with click underline). Common Programme placement not reached in this build with the Meeting type: NOT WALKED for that placement.

## C12 · drawn thickness at 125% — RECORD
Emptied remark vs changed remark on the same day (waiting), device-pixel rows near the line colour:
- 100%: emptied 2 rows (16,17); changed words 1 row (17). Emptied newest 2 rows (17,18).
- Emulated `deviceScaleFactor` 1.25: emptied 2 rows (20,21); changed words 1 row (21) plus a weak partial row (22, about 40% strength). Emptied newest 2 rows (22,23). Computed `1.5px` vs `1px` in all runs. Pictures `a-c12-dsf125-emulated-*`.
- A browser started with `--force-device-scale-factor=1.25` still reported devicePixelRatio 1.0000000149 in this headless run, so a true 125% window was NOT produced; in that run the emptied line drew in 1 row (17) beside a changed-word line of 1 faint row (16), i.e. at a fractional vertical position the 1.5px line can land on a single row. Not judged; his real PC at 125% not reproduced here.

## Leads / things to look at
1. C8: the board pill's brighter line under the mouse (colours above).
2. C9: the red strike vanishes while a cancelled ground row is marked waiting/newest (returns when older).
3. C6: Traffic emptied by typing shows a waiting mark and a pending count but goes out as nothing.
4. C7: Tab from a typing box does not return to the next name button (the week redraws).
5. C12: the 1.5px line can draw as one pixel row at DPR 1 depending on where the box sits.
