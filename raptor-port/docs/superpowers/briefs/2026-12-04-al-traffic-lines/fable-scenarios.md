Model: Fable 5.2 (claude-fable-5-2) — I am Fable, as expected.

# Walk scenarios — the Traffic window's line marks (D3278), PART 2 only

Blind read: I opened the brief, jobs.md, the five pictures, the plan, D3278's full row, the checklist's lessons list,
the scheduler page's Traffic lines, and the window's code (Modals.tsx AirPop/airGo/airEdit/airEditable, pops.ts, html.ts
airFaceVer and the button, board.ts line 197). I did not open HANDOFF.md, any handpass file or any other reader's
report. No handoff block was pasted into me. I changed no file in the repository and ran no build or test.

## What I found while reading that the walk must settle (said first, so a stopped run keeps it)

**F1 — a reading the promise needs, not named among the five: when does a later line "fill" a removed place?**
The window has only three gestures: type in an existing box, the ✕, and Add row — and Add row always puts the new line
at the END of the list (`traffic.push`). A removed place has no box. So through the app's own controls nobody can ever
put a line "in" a removed place in the middle of a list. The only candidate is a place at the END followed by Add row in
a later amendment — and the approved drawing shows exactly that case (AL1 removed the last line, AL2 added the trainer
line) with the yellow dot KEPT and the new line drawn below it. So as drawn, "until a later amendment fills it" may
never happen in the real app: every removed place stays for good. The plan's rule also gives two different answers for
the same hand movements: ✕ on the last line then Add row inside ONE amendment pairs up as a "changed" line (no place
left), while the same two presses split across two amendments leave a place plus an added line. Status: **the owner's
to decide** (does a line added at the end after a removed last line take that place, or sit below it as drawn?).
Scenarios S3 and S4 walk both sides and must be shown to him, never passed (lesson 32).

**F2 — typing can move a removed place under the caret.** Each keystroke is written into the list at once (the
window's onInput), before the blur commits. The plan matches lines by equal words, so a line typed to read the same as a
line removed above it flips the match: the removed place jumps from above the box to below it mid-word. That changes the
rows, which the plan says is never done while typing (attributes only). Either the caret is lost or the rows go stale.
Scenario S2.

**F3 — the box numbering after a removed place.** A removed place is a row without a box; the boxes keep their own
numbering. Every write (typing, ✕) uses the box's number as the line's position. If any removed-place row is counted,
typing in the box below a removed place overwrites the wrong line, or ✕ deletes the wrong one. Scenario S1.

**F4 — the existing "leave the boxes alone" shortcut.** Today the window skips redrawing when the boxes hold exactly
the list. After the build there are repaints where the words are the same but the marks or the removed places must
change (Undo of a ✕ redone, a line typed back to its issued words, a line's blur). Scenarios S5, S6, S9.

**F5 — a line emptied to nothing.** Clearing a box's words and tapping away leaves a line with no words. A colour and
underline on no words paints nothing, so a changed line would look unchanged, with an empty box. Not covered by the
rulings I read. Scenario S14 — RECORD.

**Explicit negatives.** I checked the window's code for a second place that draws the list (print, export, the day's
ⓘ panel, the board's side panel): the list itself is drawn only in AirPop; the changes window, the waiting-changes list
and the history bubble name the wave's traffic as one changed item, not line by line (ChangesWindow.tsx, pendlist.ts,
histbubble.ts — I read their names in the search only, not their bodies; S22 has the walker look). I found no route on
View-only Sched or a look back that can write a line (airEditable asks for Edit Schedule, an admin and the live copy). I
found no way to reorder lines within a list. A wave drawn without a Traffic button today (a standalone wave) has no
window, so nothing to mark — the walker confirms it still has none (S25).

## The fixture (made through the app's own controls, on a day that is NOT the first of the week and a wave that is NOT the first of the day)

Day X, wave W (second wave of the day), admin signed in. Original published with four lines:
L1 `1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H` · L2 `2 X FIGHTER / EAST LOW / 5000-FL150 / 0930H - 1100H` ·
L3 `1 X TANKER / AR NORTH / FL220 / 0930H - 1100H` · L4 `1 X HELO / SOUTH / 500-2000 / 1000H - 1130H`.
AL1: L2's time edited to 0945H, L4 removed with ✕. AL2: Add row → `2 X TRAINER / WEST LOW / 3000-8000 / 1400H - 1530H`.
Waiting (AL3, not published): L1's FL240 → FL260. This is the drawing's state B. State A is the same day stopped
after AL1. The day's first wave also has traffic, never changed. Keep a second day as a draft (never published) with
traffic, and one saved plan of each day.

"Painted" below means: the walker reads the computed colour and text line on each line's own element (span or box) and
opens a close-up picture — a mark asserted only from an attribute does not count (the order's §10, anti-pattern 21;
lesson 22).

## The scenarios, ranked

### S1 — rank 1 — typing and ✕ in the boxes below a removed place hit the right line
- Surface: Edit Schedule, live day, phone 402 WebKit and desktop 1536.
- Setup: state A plus one more AL1 removal so a removed place sits in the MIDDLE: Original L1–L4, AL1 removes L2 (not
  L4). Open wave W's window.
- Action: (a) tap the box directly below the removed place (L3), add "X" at its end, tap away; close, reopen. (b) press
  ✕ on the last line (L4); close, reopen. (c) open View-only Sched "Working draft" and read the list.
- EXPECTED: (a) L3 alone reads with the X, dotted in the waiting colour; L1 and L4 untouched (the mutation funnel — a
  write lands on the line typed; "as on main today" for which line is written). (b) L4 alone becomes a waiting removed
  place; L3 keeps its words. (c) the same list and marks (two surfaces must agree, D3278 reading 3).
- Disproves: any other line's words changed or removed; the removed place itself counted as a line; the lists on the
  two pages differing.

### S2 — rank 1 — typing a line into the words of a removed one (the place moves under the caret)
- Surface: Edit Schedule live, desktop then phone.
- Setup: state B is not needed; Original L1–L4 published. Open the window, ✕ L2 (a waiting place appears between L1 and L3).
- Action: click into L3's box, select all, type L2's exact words slowly, one picture mid-word and one when the words
  are complete, BEFORE tapping away; then tap away.
- EXPECTED: the caret never leaves the box and no typed letter is lost ([INNERHTML-REPAINT-SWEEP], the plan's "caret
  kept"). What the marks show when the words are complete: RECORD exactly what it shows (F2 — by the plan's matching the
  list now reads as "L3 removed", the place moving below the box).
- Disproves: the caret jumping to another box or out of the window; a keystroke dropped; a removed place drawn both
  above and below; the list on reopen differing from the list left on screen.

### S3 — rank 1 — a removed LAST line, then Add row in a LATER amendment (the drawing's own case) — show him
- Surface: Edit Schedule live, View-only issued; phone and desktop; beside `phone-B-edit-proposed`, `desk-B-edit-proposed`, `phone-B-view-proposed`.
- Setup/action: build state B exactly by the fixture.
- EXPECTED: as the approved drawing (D3278 "approved as drawn"; lesson 8): row 4 a bullet and AL1's older dot, no box,
  no ✕; row 5 the trainer line in AL2's colour with a solid line; L2 AL1's colour, no line; L1 AL3's colour, dotted
  (Edit Schedule only); on View-only issued L1 plain FL240.
- Disproves: the trainer line drawn in row 4 with the dot gone (the other side of F1's reading); any departure from
  the three pictures in place, colour or line style — each named, not passed.

### S4 — rank 1 — the same two presses inside ONE amendment — show him beside S3
- Surface: Edit Schedule live, desktop and phone.
- Setup: Original L1–L4 published, nothing waiting.
- Action: ✕ L4, picture; Add row, type the trainer line, tap away, picture. Publish as AL1, picture on View-only.
- EXPECTED: RECORD exactly what it shows (F1): either a place plus an added line (as S3), or one "changed" line in row
  4 with no place. Source for neither. Put S3 and S4 side by side to him with the question in F1.
- Disproves (as a fault whichever way): the lists on Edit Schedule, the board and View-only disagreeing; the picture
  changing between "before tap-away" and "after reopen".

### S5 — rank 1 — Undo and Redo from the top bar with the window open
- Surface: Edit Schedule live, window open, desktop and phone ([TRAFFIC-WIN-COVERS-UNDO]).
- Setup: state B.
- Action: edit L3 (tap away) → Undo → Redo; ✕ L3 → Undo → Redo; Add row → Undo → Redo; each with the window left open,
  a picture after each press. Then type half a word in L1 and press Undo without tapping away.
- EXPECTED: after each press the list AND its marks are as they would be on a fresh open of the same state (compare
  with a close-and-reopen picture each time — two states that must agree); Undo of a ✕ brings the box and ✕ back in the
  same row; Redo makes it a place again (D3278 look-only: no box, no ✕).
- Disproves: marks left from the state before the press; a removed place staying after Undo; a box in a removed row; the
  half-typed word lost or logged twice; the window closing.

### S6 — rank 2 — a line typed back to its issued words
- Surface: Edit Schedule live, phone and desktop.
- Setup: state B (L1 waiting FL260).
- Action: in L1's box change FL260 back to FL240 by typing, tap away, picture without closing; close; look at the wave's
  Traffic button; reopen.
- EXPECTED: L1 plain, no colour, no line (D3278 reading 5 — worked out from the versions; nothing differs). The
  button: RECORD exactly what it shows, and whether the waiting-changes list still names the wave's traffic (the plan
  says the button may stay marked while no line is — put to him if so).
- Disproves: L1 still dotted after tap-away with the window left open (F4 — the shortcut skipping the repaint).

### S7 — rank 2 — which line style on each face, after each publish (the state table, lesson 1)
- Surface: every face, phone and desktop. One row per state, one column per face; every cell a picture:
  states = Original only · AL1 just out (state A) · AL1 out + waiting · AL1+AL2 out · state B · AL3 published;
  faces = Edit Schedule live (boxes) · board's window · View-only issued · View-only "Working draft" · look back on Edit
  Schedule at Original / AL1 / AL2.
- EXPECTED: only the day's newest published amendment's lines solid; waiting dotted, on working faces only; older
  colour only; a removed place solid short mark while newest, dotted while waiting, then the older dot (D2618, D2970,
  D2971, D3018, D2975, D3061). Look back at AL1: AL1's own changes solid, nothing of AL2 or AL3 in the list at all
  (D2970, D3141). Look back at Original: the four lines plain, L4 present. View-only issued: never a dotted mark, never
  the waiting words (D3141).
- Disproves: any cell with a solid line under an older amendment's line; a dotted mark on the issued face or a look
  back; a look back showing the working copy's list.

### S8 — rank 2 — the newest amendment changed nothing in this wave
- Surface: Edit Schedule live and View-only issued, desktop and phone.
- Setup: state A (AL1 newest, L2 solid, L4's place solid). Publish AL2 that changes only a crew name on another wave.
- Action: open wave W's window on both pages.
- EXPECTED: L2 AL1's colour with NO line; L4's place the older dot ("newest is the day's version, never the marks
  shown" — D2971). The Traffic button's word: AL1's colour, no line, agreeing with the lines (D3014).
- Disproves: AL1's lines still solid; the button and the lines in different styles.

### S9 — rank 2 — the mark at the moment of typing and of tapping away
- Surface: Edit Schedule live, phone WebKit (real keyboard up) and desktop.
- Setup: Original published only.
- Action: tap L3's box, type one letter — picture within 100 ms and settled; type three more; tap away — picture.
  Then tap a different box straight from the first (no tap outside).
- EXPECTED: after tap-away the line is dotted in the waiting colour without closing the window (the plan: "after a
  line's blur commits, its mark turns waiting"). While typing: RECORD exactly what it shows (mark from the first
  keystroke, or only on tap-away). Caret and keyboard stay throughout; the box does not change height or width.
- Disproves: no mark until the window is reopened; the keyboard dropping; the box or the ✕ beside it moving (lesson 27).

### S10 — rank 2 — the marks are painted in the boxes and wrapped lines, WebKit and Chromium
- Surface: Edit Schedule boxes and the read list; phone WebKit 402 and desktop Chromium 1536.
- Setup: state B.
- Action: close-up of each kind of row; computed colour and text line read on each box and each span; for the read
  list on the phone, a line that wraps to two rows; for a box, a line longer than the box, scrolled sideways.
- EXPECTED: as the drawing — the line under every wrapped row of the words, never under the bullet; in a box the line
  under the words and moving with them; dotted where waiting, solid where newest (D3016; D2977 "under the words only";
  lesson 22: pixels, not attributes).
- Disproves: a box whose attribute is set but whose words paint plain (a known risk for a line under a typing box in
  WebKit); the line running the full width of the box; the bullet coloured or underlined.

### S11 — rank 2 — every page the window opens from, opened and closed each way
- Surface: Edit Schedule; the Scheduler Board (window over the board); View-only Sched issued; View-only "Working
  draft"; look back on Edit Schedule; look back on the board; phone and desktop.
- Setup: state B.
- Action: open from each; close by ✕, Done (where shown), a press outside, Escape (desktop), and a bar control.
- EXPECTED: board's window = Edit Schedule's, boxes and marks identical (D3278 reading 3 "the same window"); View-only
  both faces a read-only list for an admin too (D1647), Working draft showing the waiting dotted marks, issued not;
  look back on Edit Schedule read only (D3163); look back on the board: the word "Traffic", marked, and a tap opens
  nothing (D3014; lesson 23). The page under the window as it was left (lessons 12, 19).
- Disproves: a typing box anywhere but the two live editing pages; marks missing on the board's window; a window
  opening from the board's look back.

### S12 — rank 2 — switching the face under an open window, and reopening
- Surface: View-only Sched, phone and desktop.
- Setup: state B, window open on the issued face.
- Action: behind/after it choose "Working draft", reopen; switch back to issued, reopen; then on Edit Schedule start a
  look back at AL1, open, end the look, open.
- EXPECTED: the window closes whenever the face changes (as on main today — airFaceVer); each reopen shows that
  face's list and marks per S7, never the previous face's marks remembered.
- Disproves: issued face showing a dotted line or FL260 after a visit to Working draft; a look back's "newest" style
  staying after the look ends.

### S13 — rank 2 — an amendment edits a line an earlier one already changed; and edits one back
- Surface: Edit Schedule live, View-only issued, look back at AL1.
- Setup: state A. AL2: edit L2 again (0945H → 1000H). AL3: edit L2 back to its Original words (0930H).
- Action: read the window after AL2 and after AL3 on each surface.
- EXPECTED: after AL2, L2 in AL2's colour, solid; after AL3, L2 in AL3's colour, solid — an amendment that changed
  the line owns it, even back to old words (D3278 "each line an amendment changed … wears that amendment's colour").
  Look back at AL1 still shows 0945H in AL1's colour, solid.
- Disproves: L2 plain after AL3; L2 still in AL1's colour after AL2.

### S14 — rank 3 — a line emptied, spaces, and near-same words
- Surface: Edit Schedule live, then View-only Working draft.
- Setup: Original published.
- Action: (a) clear L3's box to nothing, tap away; (b) add one trailing space to L1, tap away; (c) change L2's
  capitals only.
- EXPECTED: RECORD exactly what each shows — in the box, on the read list (does an empty line draw a bare bullet?),
  on the button, in the waiting-changes list. The lines and the button must agree with each other in each case.
- Disproves (as a fault): the button marked with no line marked, or a line marked with the button plain, unreported.

### S15 — rank 3 — two lines with the same words
- Surface: Edit Schedule live and View-only issued.
- Setup: Original with L3 entered twice (rows 3 and 4), then L4 as row 5; published.
- Action: ✕ the FIRST of the pair, publish AL1; then in AL2 edit the remaining one.
- EXPECTED: one removed place, one plain line after AL1; where the place sits (row 3 or row 4): RECORD. After AL2 the
  edited line in AL2's colour, the place still AL1's older dot.
- Disproves: both lines marked; no place at all; the place changing rows between Edit Schedule and View-only.

### S16 — rank 3 — every line removed, and several places in a row
- Surface: Edit Schedule live, View-only issued, phone and desktop.
- Setup: a wave with three lines, published.
- Action: ✕ all three; picture; publish AL1; picture both pages; publish an unrelated AL2; picture.
- EXPECTED: three bullets each with its short mark (dotted waiting, solid at AL1, older dot after AL2) — every emptied
  place keeps its mark (D3061); the "No traffic booked" words are NOT shown in place of them: RECORD if they are. The
  button marked in each state (D3014). Add row and Done still shown and reachable on the phone.
- Disproves: an empty window with a marked button; rows overlapping or the foot buttons pushed off the phone screen.

### S17 — rank 3 — a waiting-added line removed again, and Add row's ready-made words
- Surface: Edit Schedule live.
- Setup: state B.
- Action: Add row (the ready-made "1 X … / … / … / …" line appears) — picture; ✕ it — picture; Add row again, type
  real words, tap away.
- EXPECTED: the added line dotted in the waiting colour at once; after ✕ it is simply gone, NO removed place (it was
  never issued — net nothing, reading 5); retyped line dotted waiting.
- Disproves: a dotted removed place left for a line no issued version ever had.

### S18 — rank 3 — waves moved, added and copied
- Surface: Edit Schedule live and View-only issued, desktop (drag) and phone.
- Setup: state B.
- Action: (a) drag wave W above the first wave, open both windows; publish; open both on View-only. (b) add a new
  wave on the published day, give it two lines, look, publish. (c) copy wave W (or bring a wave in from a wave template
  that carries traffic), open the copy's window.
- EXPECTED: (a) each window keeps its own wave's marks after the move — the first wave's list stays plain (the plan:
  matched by the wave's hidden id). (b) a wave new in an amendment: its lines marked as that amendment's, in the same
  style the new wave's other words wear on the page (two surfaces must agree; RECORD the style). (c) the copy's lines
  marked as new (waiting), not carrying W's AL1/AL2 colours.
- Disproves: marks swapping between the two waves after the drag; the first wave's untouched lines turning coloured.

### S19 — rank 3 — two waves' windows one after the other
- Surface: Edit Schedule live, the board; desktop and phone.
- Setup: state B, and give the day's first wave the SAME four line words as W had at Original (never changed).
- Action: open W's window, close, open the first wave's at once; then the reverse.
- EXPECTED: the first wave's list entirely plain; W's as state B. No mark carried from one to the other.
- Disproves: a coloured or underlined line, or a removed-place row, in the unchanged wave's window.

### S20 — rank 3 — a draft day and a saved plan carry no marks
- Surface: Edit Schedule (draft day; a look at a saved plan), View-only (a draft day previewing a plan), phone and desktop.
- Setup: the draft day with traffic; state B's day with a saved plan whose traffic differs.
- Action: on the draft day edit a line, ✕ one, Add row. Look at the saved plan on both pages and open the window.
- EXPECTED: no colour, no line, no removed place anywhere — a ✕ just removes the row (D3278 reading 4); the plan's
  window read only, the plan's own lines (D3172); the button's "new to you" tag on the draft day as on main today.
- Disproves: a removed-place row on a draft day; marks inside a plan's window.

### S21 — rank 3 — a saved plan brought out onto a published day
- Surface: Edit Schedule live, then View-only Working draft.
- Setup: state A; a saved plan of that day whose wave W has one line different and one line fewer.
- Action: bring the plan out (make it the working copy); open W's window.
- EXPECTED: the differing line dotted waiting, the missing line a dotted removed place — bringing out a plan is plain
  editing, marked as any change (his ruling that plan activation is a plain edit; D3278). If the plan's wave is not
  recognised as the same wave: RECORD what the window shows (all lines new?) and what the page's other words show —
  they must agree.
- Disproves: W's lines unmarked while the Traffic button is marked.

### S22 — rank 3 — the button, the lines and the lists of changes agree
- Surface: Edit Schedule, board, View-only (both faces), the waiting-changes list, the changes window; state B and each
  state of S7.
- Action: for every wave of the day note: button's colour and line style; the newest-marked line in its window; whether
  the waiting list / changes window names that wave's traffic.
- EXPECTED: the button is marked whenever a line or place inside is, in the same amendment's colour as the newest
  marked line and the same line style (D3014 with D3278; the plan's consistency rule). A wave whose only mark is an
  older removed place: button in that older colour, no line.
- Disproves: a marked line behind a plain button; the button in AL2's colour while the window's newest line is AL3's.

### S23 — rank 3 — the rows measured, each kind, beside the drawing
- Surface: boxes and read list, phone 402 and desktop 1536.
- Setup: state B, and the same wave on `main`'s build for the before-figures.
- Action: measure every row: bullet's left edge and centre line against its words; box height and width; ✕ position;
  the removed row's height; the gap between rows; press ✕ on a line and measure the neighbours before and after.
- EXPECTED: boxes, ✕ and bullets exactly where they are on main today (the plan: "row heights unchanged"; D487 button
  sizes do not change); the removed row as the drawing: bullet in the bullets' column, its mark where a box's words
  would start (phone) — a departure named with its picture (D1424; lessons 8, 9, 27).
- Disproves: a box 1–2 px taller or the list shifting when a line becomes a place; the removed row's bullet out of
  column; Add row / Done moving.

### S24 — rank 4 — keyboard through the boxes
- Surface: Edit Schedule live, desktop keys and phone taps.
- Setup: state B (a removed row between boxes).
- Action: Tab from the first box to the end and back with Shift+Tab; on the phone tap each box in turn.
- EXPECTED: focus goes box → its ✕ → next box, skipping the removed row (it has no box and no ✕ — D3278 look only);
  every box takes the keyboard on the phone (lesson 14); Escape saves the line being typed and closes (as on main).
- Disproves: focus landing on a removed row or vanishing; a box on the phone that will not take the keyboard.

### S25 — rank 4 — who sees it: a member, and a wave with no button
- Surface: View-only Sched signed in as the member, phone; a standalone wave on any page.
- Setup: state B.
- Action: open W's window as the member on the issued face; look at a standalone wave.
- EXPECTED: the member's list and marks identical to the admin's issued-face picture (D1647 "the plain read-only
  list for everyone"); never the waiting line or FL260 (D3141). A standalone wave has no Traffic button, as on main.
- Disproves: the member seeing fewer marks, or any waiting mark.

### S26 — rank 4 — a line with special characters
- Surface: Edit Schedule live and View-only issued.
- Setup: published Original.
- Action: edit one line to contain `<090 INBOUND` and another to contain ` · ` in its middle; tap away; publish.
- EXPECTED: both lines shown whole, each marked as ONE changed line; every line after them still listed (as on main
  today for `<`); the ` · ` line not split into two or read as one changed plus one added (the plan's unit list).
- Disproves: the list cut short after `<`; an extra line or place appearing.

### S27 — rank 4 — a long list inside the window, his PC's 125%
- Surface: desktop Chromium started at 125% scaling (no emulated size), and phone.
- Setup: a wave with 12 lines, 5 of them removed over two amendments.
- Action: open the window; scroll its list to the foot and back; wheel past each end.
- EXPECTED: the list scrolls inside the window, the page behind does not move, Add row and Done stay in sight (as on
  main today; lesson 31). Removed rows do not make the window taller than the screen.
- Disproves: foot buttons off screen; the page behind scrolling.

### S28 — rank 4 — the plain-user round (D1557)
- Surface: phone and desktop, admin then member.
- Action: the everyday job end to end — open the published day on Edit Schedule, change one booking's time, remove one,
  add one, Done, check the button and the waiting list, publish, open View-only as the member, open the window, then
  look back at the previous version on Edit Schedule; a picture right after every tap on the phone (lesson 30).
- EXPECTED: at each step the person can tell which line changed and by which amendment (D3278's purpose, his words),
  and every other place that shows the change agrees.
- Disproves: any step where the window says one thing and the page behind it another.

## The lessons of §7.11 — which scenario covers each that applies

| Lesson | Covered by |
|---|---|
| 1 state × reading table | S7 (the table), S8, S13 |
| 3 what tells the person it happened | S9, S5, S28 |
| 4 the page behind a window still works | S5 (Undo/Redo behind it), S12, S22 |
| 8 approved drawing compared | S3, S10, S23 |
| 9 every list measured, each kind of row | S23, S10 |
| 12 every page the window opens from | S11, S12 |
| 14 keyboard boxes, tapped on the phone | S24, S9 |
| 17 a control that shows/hides part of a page | S12 ("Working draft"), S11 |
| 19 window closed each way, WebKit and desktop | S11 |
| 22 checked by what is drawn | S10 (and "painted" throughout) |
| 23 what a tap opens per the rulings | S11 (board look back: the word, no window) |
| 25 made through the app's controls in every place | the fixture (second wave, not the first day), S18, S19, S21 |
| 27 a press that changes what stands beside a control | S23, S9, S1 |
| 28 phone: what a press opens proved before pressing in it | S11, S28 |
| 30 phone taps pictured within 100 ms | S9, S28 |
| 31 a list scrolling inside a fitted window, 125% | S27 |
| 32 a ruled word the build had to read — both sides, shown to him | S3 + S4 (F1), S6, S14 |
| 33 words read as their reader | does not apply — the build adds no words; S16 checks the "No traffic booked" words are not shown over removed places |

Not applicable, with the reason: 2, 7, 13, 20, 21, 26 (no drag, swipe or pinch in the window — S18's wave drag is an
existing gesture, only its result is read); 5, 15, 24 (nothing moved into sight or placed against a bar beyond what S11
checks); 6 (the phone's keyboard is handed nothing new — S9 pictures it anyway; what only his iPhone can show: the line
under words inside a typing box in Apple's own font, to go on his look card); 10 (the window closes on any page change,
as on main — S12 covers the face switch); 11 (no mark depends on how much fits); 16 (no refusal at a box); 18 (the
window is not printed — the host should confirm nothing prints the traffic list; I did not check the print code);
29 (nothing reads today's date).

## What the host should run, since I could not run the app
- S1, S2, S5 first on desktop Chromium, then phone WebKit — they are the three most likely to show a real fault.
- S3 and S4 pictured side by side for him with F1's question, whichever way the build goes.
