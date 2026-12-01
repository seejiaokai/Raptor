SCENARIOS-Opus

Designer: Opus (fresh, blind). Read only the copy at D:/rc233 (commit eb9553ce8). No handoff block was pasted into my context, so I read none. I did not look for the other designer's list.

Sources read: the brief; the full rows of D3068, D3069, D3065, D3016, D3013, D3060, D3063, D2981, D1784, D3018, D3020, D2975, D785; ui-contracts.md §Amendment marks on screen; bug-check-order.md §2b, §7.0, §7.0a, §7.11 (lessons 1-33); the code: 14-input-editors.css (the hover rules), 04-pucks-sections.css (the word, emptied-place and new thickness rules), 12-schedule-editing.css (.txed, its hover shading, its dash), 03-week.css (the area box), html.ts (ted, emptiedMark, emptyBoxMark, inpEditLabel, unavMarkAtt, plRow, plRmk, blkNoteHTML, storesGone, the area and area-time boxes), board-html.ts (the request pill), e2e/amendbatch.spec.ts's last two tests.

## What I found while mapping where the signs live (read this first)

1. THE NEW 1.5px RULE ONLY REACHES BOXES THAT CARRY THE COMMON TYPING-BOX CLASS. On Edit Schedule several typed boxes are drawn by other builders and do NOT carry it:
   - the area box and the area time box of a flying line (html.ts, the `areacell` / `timecell` spans: contenteditable, marked by alAttr, but no `txed`);
   - the block notes box ("Public notes" / "Scheduler notes", `blknote ed`, a div with its own marks);
   - the stores' free-text "Config…" box (`bombs`) and an in-time line (`itline`) — these two probably never wear an emptied mark, so they are listed for completeness only.
   D3069's own words name "a cleared area" and "emptied stores" as boxes that must draw 1.5px. A cleared area on Edit Schedule today is an empty marked span whose grey "—" the general word rule underlines at 1px; the new rule cannot reach it. This is the most likely MISSING call site (S1, S2). Emptied stores already draw their own read-only short mark (`stgone`, a 1.5px border), so they should pass — check it anyway (S3).
2. The e2e test for D3068 sets the amendment attributes on the name by script, never through publishing and filing; the test for D3069 checks one erased remark by computed style only, never by pixels, never another kind of box. Nothing carries the real route or the drawn thickness.
3. The Ground Programme row that came from a request has a TYPING BOX for its name (plRow → ted), not a button. So D3068 does not govern it: D3016 does (its shading and thin cyan line under the mouse stay). Only the Unavailable and Personal Inputs names on the week, and the request pill on the working board, are buttons with the click hint. Personal Inputs never carries an amendment mark (the code passes no mark there), so it always keeps the click hint.
4. On the board, D3068 is met by "the pill only brightens". The brightening is a filter over the whole pill, so it also brightens the line's colour (AL2 orange #FF9548 becomes roughly #FFC25E, nearer lemon). D3068 says the line "stays exactly as it is". No source settles whether a brighter shade of the same line counts; RECORD it (S8).
5. A cancelled request (red strike-through) that is also marked: the amendment's underline rule sets the whole line style, so the red strike-through may vanish while it is marked, and on an unmarked one the hover underline replaces the strike under the mouse (as on main today). RECORD (S10).

## Where each sign should be (the roll-call, short)

| Thing | Page | Visible sign | Mouse / tap | Ruling |
|---|---|---|---|---|
| Request name, Unavailable list (button) | Edit Schedule | waiting: words in colour + dotted; newest: colour + solid; older: colour, no line; unmarked: plain | marked: line unchanged; unmarked: click underline | D3063, D3013, D3068 |
| Request name, Personal Inputs (button) | Edit Schedule | never marked | click underline always | D3068 (unmarked) |
| Request pill, Unavailable (button) | Scheduler Board | waiting: dotted under words, pill's own colours; newest: solid; older: words coloured, no line | brightens only, line unchanged | D2981, D3013, D3060, D3068 |
| Request pill, Personal Inputs | Scheduler Board | never marked | brightens | D3068 |
| Request pill, read-only board / OIL Earn | Scheduler Board | span or OIL switch, no hover | none | D3019, as on main |
| Ground Programme row from a request (typing box) | Edit Schedule | marked as any changed words | D3016 shading + cyan line; amendment line unchanged | D3016 |
| Request name | View-only Sched | span, marked | no hover hint | as on main |
| Emptied typed box (txed): remark, callsign, mission, brief, land, times, duty/wave label, day note, sim label, Common Programme name/times, ground name | Edit Schedule | dash or hint, 1.5px line (dotted waiting, solid newest); older: dot, no line | D3016 shading + cyan line | D3069, D3018, D2975 |
| Emptied area, area time (not txed) | Edit Schedule | SHOULD be 1.5px | D3016-like focus shading | D3069 (names "a cleared area") — likely MISSING |
| Emptied public note (not txed) | Edit Schedule | SHOULD be 1.5px | its own hover | D3069 "every emptied box" — likely MISSING |
| Emptied stores | Edit Schedule | short 1.5px mark where the stores were | — | D3015, D3069 |
| Box never emptied, key changed for another reason | Edit Schedule | plain grey dash, no line | — | fix-read case B, as on main |
| Any emptied box | Board / View-only | unchanged (1.5px short mark) | — | as on main |

## The scenarios

Common set-up words: "publish Monday" means sign and issue Monday through Edit Schedule's own publish control; "issue AL1" means issue the day's next amendment the same way; "file a late request" means file it through the Inputs page (or the "+" the Unavailable list offers) as a scheduler (an admin, D785) would, after the day is published. Desktop = 1536×864; phone = 402×874. Every reading is a picture cropped to the box, plus the computed line style and thickness, plus the drawn pixels where the scenario says so.

### S1 — A cleared area and a cleared area time on Edit Schedule draw a 1.5px line   [TOP 5]
- Pages / device: Edit Schedule, desktop; then phone.
- Start: Monday with a flying line that has an area and an area time typed. Publish Monday.
- Steps: click the area box, select all, delete, click away. Do the same to the area time on another line. Read both (waiting). Issue AL1. Read both (newest). Make any other change and issue AL2. Read both (older).
- Expected: waiting — the grey "—" with a dotted line in lemon, 1.5px thick; newest — solid lemon, 1.5px; older — the small dot, no line (D3069 names "a cleared area"; D2975, D3018). Beside them, a remark erased the same way must look the same thickness.
- Why it could fail: the area and area-time boxes are drawn by their own builder without the typing-box class the new rule names, so they keep the general 1px word line. Disproved if the computed thickness reads 1px (or "auto"/"from-font") while the erased remark reads 1.5px.

### S2 — An emptied Public note on Edit Schedule draws a 1.5px line   [TOP 5]
- Pages / device: Edit Schedule, desktop; View-only Sched; Scheduler Board.
- Start: a block (e.g. Sims) with a scheduler note made public (its toggle on the note's heading) with words, then publish Monday.
- Steps: click into the note, delete all words, click away. Read Edit Schedule's note box (waiting). Issue AL1; read it (newest); read the same note on View-only Sched and the board.
- Expected: Edit Schedule — the box's "No notes yet." placeholder with the dotted (then solid) lemon line, 1.5px (D3069 "every emptied box", D3018); View-only Sched — the "Notes" heading with its empty box and the short 1.5px mark (as on main); the board as on main. RECORD exactly what the Edit Schedule box shows (where the line sits, how long, its thickness).
- Why it could fail: the note box is a separate builder (not a typing box of the common class), so the new rule misses it and it stays at 1px; it is also contenteditable, so the read-only short mark is not drawn on it either. Disproved by a computed thickness of 1px, or by no line at all.

### S3 — Every kind of typed box emptied, in every state, on Edit Schedule
- Pages / device: Edit Schedule, desktop.
- Start: Monday published, with every kind present (lesson 25: make each kind through the app's controls, not only what the demo has): a flying line's remark, callsign, mission, brief time (one with a suggested brief showing), land time; a sim's label; a sim with a typed outside crew name; a duty block label; a wave label; the day note; a Common Programme row's name and its start and end; a Ground Programme row's name and remark; a time inside the red/grey missing-time outline; a time on a row with nobody on it; a jet's stores (all taken off with the C box).
- Steps: empty each one with select-all + Delete, click away. Read each (waiting). Issue AL1, read each (newest) — the outlined time on a row with people cannot go out empty, so put a man back or skip it and note why. Make another change, issue AL2, read each (older).
- Expected: every emptied box — waiting: dotted 1.5px; newest: solid 1.5px; older: the small dot, no line (D3069, D3018, D2975, D3065). Changed words elsewhere on the same row stay 1px (D3069). The remark's hint "Remarks" and the brief's suggested time stay in their own colours with the line under them; no box grows or moves (compare each row's height before and after — lesson 27). Stores: the short 1.5px mark where the stores were (D3015).
- Why it could fail: a kind drawn by another builder (see S1, S2), a box whose empty state carries a hidden line break or space so it is not "empty" to the stylesheet, or a box with a hint whose ghost text takes the line at a different thickness. Disproved by any one kind reading 1px or a different style from the rest.

### S4 — The 1.5px line is visibly thicker on his PC and phone, and matches the board and View-only Sched   [TOP 5]
- Pages / device: Edit Schedule, Scheduler Board, View-only Sched; a real Chrome window started at 125% display scale (no emulated size) and one at 100%; phone 402×874 at 3x.
- Start: Monday published; one remark erased (waiting) and one remark's words changed (waiting) on the same day; then issue AL1 for the solid case.
- Steps: crop each line and count the drawn pixels top to bottom (lesson 22: what is drawn, not the computed value); do the same for the same emptied remark on the board and View-only Sched; and for an emptied time inside the missing-time outline (D3065's 1.5px).
- Expected: on Edit Schedule the emptied remark's line is drawn thicker than the changed words' line beside it, and the same as the emptied time's (D3065) and as the board's and View-only's short mark (D3069 "as the Scheduler Board and View-only Sched already draw it"). The dotted pattern reads as dots, not dashes or a solid bar. RECORD the pixel heights at each scale.
- Why it could fail: a browser rounds a line's thickness to whole screen pixels; at 100% a 1.5px line may draw exactly like a 1px one, and at 125% the two may land on the same count, so the change is invisible on his PC (lesson 31); the dotted line at 1.5px may draw differently from the board's drawn background line. Disproved if the emptied line and the word line have the same drawn height at his scale.

### S5 — A box never emptied whose key changed keeps its plain dash
- Pages / device: Edit Schedule, desktop.
- Start: Monday published; a sim row whose label is blank.
- Steps: type an outside crew name on that sim row (its label key changes); flag a Ground item that has no remark; read the blank label and the blank remark. Issue AL1; read again.
- Expected: the blank label's grey "—" stays plain, no line, no dot, waiting or out (fix-read case B, as on main today); the crew name's words take the 1px word line in the colour. The new thickness rule must not bring a line back.
- Why it could fail: the new rule names every empty marked typing box, including ones marked "never emptied"; if any rule turns the line on for them, it would now be drawn at 1.5px. Disproved by any line under the blank label's dash.

### S6 — Typing into an emptied box, emptying it again, and Undo / Redo   [TOP 5]
- Pages / device: Edit Schedule, desktop; top bar Undo / Redo.
- Start: Monday published; a remark erased (waiting, dotted 1.5px).
- Steps: (a) click into the emptied remark and type "ACM"; read while still in the box, then click away. (b) click back in, delete the letters with Backspace, read while still in the box (picture), then Tab to the next box (the app holds back redrawing while focus stays in a typing box) and read; then click on blank page and read. (c) type a single space only, click away, read. (d) press Undo until the remark's original words return; read. Press Redo; read. (e) issue AL1 and repeat (a) on the now solid emptied remark.
- Expected: (a) typed words: the 1px word line, dotted, in AL1's colour (D3069 "changed words keep the 1px word line"); (b) once settled, the emptied mark is back at 1.5px dotted with the grey dash; RECORD exactly what the box shows in the moments while focus is still inside a typing box; (c) RECORD (a space-only remark should count as empty — emptyBoxMark trims — so the expected end state is the emptied mark, 1.5px, with its dash); (d) Undo back to the issued words: no mark at all, as an unchanged remark; Redo: the 1.5px dotted mark again (D3069); (e) after AL1 the typed words become a waiting AL2 change: orange, dotted, 1px.
- Why it could fail: a box emptied by typing can keep an invisible line break or a space, so the stylesheet does not see it as empty — no dash, no 1.5px line — until the page redraws; a space-only value may be saved as words. Disproved by an end state (after clicking away) with no dash or a 1px line.

### S7 — A late request's name on Edit Schedule through its whole life, mouse on and off, keyboard focus
- Pages / device: Edit Schedule, desktop.
- Start: Monday not yet published; file overseas leave (OL) for Ranger on Monday.
- Steps: hover the "OL" name under Unavailable (unmarked). Publish Monday — it now has no mark; hover. Then file a second late request (e.g. Cutter's leave) after publishing: it waits under Unavailable; hover. Issue AL1; hover. Change something else and issue AL2; hover the now-older request. At each state also Tab onto the name (cyan focus ring), press Enter (its window opens), Escape (closes), and read the line again with the mouse away.
- Expected: unmarked — a solid underline appears under the mouse as a click hint, offset a little below (D3068: an unmarked request keeps its hint); waiting — "OL" in lemon with the dotted line, unchanged under the mouse; newest — lemon, solid, unchanged; older — lemon words, NO line, and still no line under the mouse (D3068, D3013, D3063). The focus ring sits round the name without changing the line. Mouse away: the same.
- Why it could fail: the test proved this only with attributes set by script; the real filing and publishing route may carry another attribute or class the hover rule's exceptions do not name (for example a waiting mark that carries only its "pending" attribute), so the click underline comes back on a marked name. Disproved by any change of line style under the mouse on a marked name, or by no hint on an unmarked one.

### S8 — The same request on the Scheduler Board: the pill brightens, the line does not change   [TOP 5]
- Pages / device: Scheduler Board (working), desktop.
- Start: as S7, each state made through the app; then a request changed after AL1 so it waits as AL2 (orange) — see S9.
- Steps: hover the request's pill under Unavailable in each state: unmarked, waiting AL1, newest AL1, waiting AL2, older (after a later amendment). Crop the line under the pill's words mouse-off and mouse-on and read the line's colour from the pixels.
- Expected: the pill brightens; the line keeps its style and presence — dotted while waiting, solid while newest, none once older, the older pill's words in the amendment colour (D3068, D2981, D3013, D3060); an unmarked pill brightens and draws no underline. RECORD the line's colour mouse-on against mouse-off (no source settles a brighter shade; D3068 says "exactly as it is").
- Why it could fail: the brightening applies to the whole pill, line included, so an orange line may read as a different amendment's colour under the mouse; a later rule on the pill could still switch the line off on hover. Disproved by the line vanishing or changing style under the mouse.

### S9 — A request changed after its amendment went out, opened from its name, closed every way
- Pages / device: Edit Schedule and Scheduler Board, desktop (plain-user round, D1557).
- Start: Monday published, Ranger's late OL out in AL1 (solid lemon).
- Steps: click "OL" — its window opens. Change its end time; Save. Read the name (it should now wait as AL2). Open it again and close it with ✕, then with Escape, then with a tap outside, then with Cancel; after each close hover the name. Undo the time change from the top bar; read. Redo; read. Do the same from the board's pill. Then look at the Inputs page and the bell for the request's change.
- Expected: after Save — "OL" in orange with the dotted line (waiting as AL2), unchanged under the mouse (D3013, D3063, D3068); after Undo — back to solid lemon; Redo — orange dotted again. Every close leaves the page as it was (lesson 19), the window behind nothing. The Inputs page and the bell show the change as on main.
- Why it could fail: a changed request's waiting mark is worked out from the pending list, a once-out mark from the frozen versions; between the two the name might wear both or neither, and the hover exception must hold for each. Disproved by a solid line, no line, or a lemon line while it waits as AL2.

### S10 — A request of several people, and a cancelled request
- Pages / device: Edit Schedule and Scheduler Board, desktop.
- Start: Monday published; file one late request holding Ranger and Hex (e.g. a course); separately, take a request that went out in AL1 and cancel it (its CX).
- Steps: hover each man's Unavailable row name in turn; click each and check the window opens his own part. Read the cancelled request's name in each state (waiting cancel, newest, older), mouse off and on.
- Expected: both men's names wear the same mark; hovering one changes neither line (D3068); each opens his own part (as on main). Cancelled: RECORD exactly what shows — whether the red strike-through and the amendment's line both appear, and what the mouse does (on an unmarked cancelled request the click underline replaces the strike under the mouse, as on main today).
- Why it could fail: the amendment's line rule sets the whole line style, which can wipe out the red strike-through on a marked cancelled request, so a cancelled request reads as a live one. Disproved by a marked cancelled request with no strike-through (report it; no ruling settles it).

### S11 — Requests no amendment marks keep their click hint; the Ground Programme row keeps D3016's look
- Pages / device: Edit Schedule and Scheduler Board, desktop.
- Start: Tuesday not published, with a request under Unavailable; Monday published with a request still waiting under Personal Inputs (not yet accepted); Monday also with an activity request filed late that landed on the Ground Programme as a pending change.
- Steps: hover the Tuesday Unavailable name; hover the Personal Inputs name on Monday; hover the same two pills on the board; hover the Ground Programme row's name that came from the request; also check whether that row's name opens the request's window on a click (RECORD).
- Expected: unmarked names — the click underline under the mouse on Edit Schedule; the pill brightens on the board (D3068). Personal Inputs never wears an amendment mark, so it always keeps the hint. The Ground Programme row's name is a typing box: under the mouse the faint shading and thin cyan line (D3016) with its amendment line (dotted lemon) unchanged.
- Why it could fail: the hint's new exceptions could catch a name that wears some other attribute; the Ground row could lose its D3016 look or its line. Disproved by no hint on an unmarked button, or a changed amendment line under the mouse on the Ground row.

### S12 — The phone: taps on marked names and emptied boxes
- Pages / device: Edit Schedule and Scheduler Board, phone 402×874.
- Start: as S7 and S3, the request in each state and a remark erased.
- Steps: flick to the foot of the day (lesson 24) to reach Personal Inputs and Unavailable without a script scrolling first (lesson 28). Tap the marked request name; take a picture within about 100ms of the lift with the finger left where it pressed, and the settled picture (lesson 30); close the window; picture again. Do the same on the board's pill. Read the emptied remark's line on the phone.
- Expected: the marked name's line unchanged after the tap and after the close; RECORD whether an unmarked name keeps an underline and whether the board's pill stays brightened after the tap (a phone has no mouse — D3016's note; the test browser may drop what an iPhone keeps, lesson 6/30, so name it as a look for his iPhone). The emptied remark's line is the 1.5px one (thicker than a changed word's line on the same day).
- Why it could fail: a phone keeps "the mouse is over it" after a tap, so whatever the hover draws stays until the next tap. Disproved by a changed line after a tap on a marked name.

### S13 — View-only Sched and the board unchanged; Export as PDF
- Pages / device: View-only Sched (issued and working copy), Scheduler Board, desktop; Edit Schedule's Export as PDF.
- Start: Monday with an erased remark, a cleared area, a waiting late request, issued then AL1.
- Steps: read the same three on View-only Sched (working copy and issued face) and the board; hover the request name on View-only Sched. Export Monday as PDF from Edit Schedule and from View-only Sched; read the emptied remark's line there (lesson 18).
- Expected: View-only and the board as on main today: the short 1.5px mark, then the dot; the request name a plain span with no hover hint; the issued face carries no waiting mark. PDF: RECORD what the line looks like in print.
- Why it could fail: the new rule is scoped to the Edit Schedule week by its page id, but a page drawing the same week inside another container (a preview, a peek, a print copy) would not get it. Disproved by any difference from main on these pages.

### S14 — The mouse over an emptied typing box (D3016 beside D3069)
- Pages / device: Edit Schedule, desktop.
- Start: a remark erased (waiting), and after AL1 one erased (newest), and after AL2 one older.
- Steps: hover each emptied box; click into each (focus); read.
- Expected: the shading and thin cyan line at the box's foot appear under the mouse (D3016), the amendment line under the dash stays 1.5px, its own style, its own colour; older: the dot stays, no line appears under the mouse. RECORD whether the cyan line and the 1.5px line touch or merge into one thicker band.
- Why it could fail: two lines at the foot of a small box may overlap and read as a single heavier line, or the focus ring may cover the mark. Disproved by the amendment line disappearing, changing thickness or style under the mouse or in focus.

### S15 — An emptied time inside the missing-time outline, waiting and (on a row with nobody) out
- Pages / device: Edit Schedule, desktop; phone.
- Start: Monday published; a duty desk with a man and a start time; a duty row with nobody on it and a start time.
- Steps: empty the manned row's start (the grey outline appears; press publish to turn it red); read. Empty the unmanned row's start; issue AL1; read (newest, solid). Then issue AL2; read (older).
- Expected: waiting inside the outline — dotted 1.5px under the dash, the outline its own size (D3065); the unmanned row's emptied start — solid 1.5px while newest, then the dot (D3069, D3018); the box never grows (compare its size with its neighbour's, lesson 27).
- Why it could fail: the outline's own rule and the new rule both set the thickness; the newest emptied time with no outline relies only on the new rule. Disproved by 1px under either, or a box taller than its START neighbour.

### S16 — The board's OIL Earn mode and the read-only board
- Pages / device: Scheduler Board, desktop.
- Start: Monday published with a late request waiting; OIL Earn mode switched on for Monday; separately a read-only board (a look at an issued version from the board's version selector).
- Steps: hover the request's name in OIL Earn mode and on the read-only board.
- Expected: OIL Earn: the name is the item's OIL switch, no amendment mark (D3019), its hover as on main; read-only board: the pill is a plain label, no hover change, its mark as the version shows (D3060). RECORD both.
- Why it could fail: these two draw the name by other builders; the change should not touch them. Disproved by a difference from main.

## The five most likely to find a fault
S1 (cleared area / area time — the rule cannot reach those boxes), S2 (emptied Public note — the same), S4 (1.5px may not draw thicker at his scale), S6 (a box emptied by typing may not count as empty), S8 (the board's brightening changes the line's colour under the mouse).

## The lessons (§7.11), each against this list
1 states × readings: S3, S7, S8 (waiting / newest / older / unmarked, mouse on and off). 2 gesture speed: no drag or swipe in this change — not applicable. 3 feedback: S11 (the click hint is the feedback). 4 press behind an open window: S9 (the request's window open). 5 box brought into sight under something: not applicable (no lift or jump). 6 only the real phone draws: S12 names the iPhone look. 7 phone model: not applicable. 8 approved drawing: the questions' pictures only; S4 compares with the board and View-only. 9 alignment one row kind at a time: S3 (every kind). 10 way back: S9 (every close). 11 sizes: S4 (100%, 125%, phone 3x). 12 window from one page only: S9 (week and board). 13 pinch: not applicable. 14 keyboard: S7 (Tab, Enter, Escape). 15 pinned bar: not applicable. 16 cleared only by a change of value: S6 (Undo / Redo, retyping). 17 width change: not applicable. 18 print: S13. 19 window over window closed: S9. 20, 21 gestures: not applicable. 22 drawn, not present: S4, S8 (pixels). 23 a tap's window set against rulings elsewhere: S11 (the Ground row's name, D3016). 24 page's foot on a phone: S12. 25 only where the demo had it: S1, S2, S3 (each kind made by hand). 26 gesture by number: not applicable. 27 a control's place across the change: S3, S15 (no box grows). 28 script scrolls first: S12. 29 day turning: not applicable. 30 tint left by a press: S12. 31 real window at 125%: S4. 32 a builder's reading: none open on D3068 or D3069; S8 and S10 are RECORD, not expected results. 33 words for who they speak to: no new words in this change.

Not a finding (D56): nothing here rests on stored data only; every scenario makes its state anew through the app.
