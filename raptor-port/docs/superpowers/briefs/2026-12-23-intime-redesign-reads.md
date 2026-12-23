# The two reads of the redesign of [INTIME-GLUED-TIME], whole (chat 538, 23 Dec 26; his D4403)

Each blind to the other. Both: build with named changes. What was taken from them: the design, "The host's changes after the two reads".

## The fresh Fable (high)

~~~text
READ OF THE REDESIGN OF [INTIME-GLUED-TIME] — fresh Fable, blind, read only

What I did: read the design whole, the finds list, the thirteen rulings' full rows and the code named. I changed nothing and ran nothing: no test, build, browser or helper. Every claim below is by reading. Paths are under raptor-port/src unless said.
Another reader's report: a file named design-read-opus.md stands in D:/raptor-work/538/. I saw its name only, did not open it and used none of it.

VERDICT: build with named changes. Steps 1, 3, 4 and 6 can be built as written, with the small notes below. Step 2 (Way C) must not start until finding 1 is settled in the design and shown in a real browser. Step 5's window-switch mend needs finding 2.

=====================================================
FINDINGS, WORST FIRST
=====================================================

1. HIGH. Way C's order is wrong in a real browser: the redraw lands between the box's save and the button's handler.

The design says: "click, box saved, button acts, redraw" (section 3) and "a button acts right after the save and before the redraw". By the code it is: click, box saved, REDRAW, button acts, on a button that is no longer on the page.

Why:
- A text save tells the screens to redraw at once, not later. engine/publish.ts 1347-1353 (markEdit calls renderStatus), state/store.ts 1097 (renderStatus is notify). The week's saves run it inside commitText: ui/textedit.ts 133, 313, 399, 419. The board's save calls it outright: ui/board.ts 1454-1456. Only the tidy-up is deferred (textedit.ts 41-51).
- Both paints run on that signal. With no caret in a box they swap the markup: ui/EditWeek.tsx 123-192 (changed blocks), ui/SchedBoard.tsx 408-467 (line 467 replaces the whole board panel).
- React 19 (main.tsx 110) runs that redraw in the browser's "between two listeners" gap. The design's leave sits in a capture listener on the document. routeClick is a later listener (ui/Shell.tsx 274), and so are the board's (ui/SchedBoard.tsx 307-308). So the redraw runs after the leave and before them.
- The code's own measured notes say the same of a save at the press: ui/interactions.ts 604-640 ("notify() bumps the version, EditWeek's effect runs … all before the pending click's mouseup lands") and textedit.ts 171-173.
- The branch's own ✕ and "+ In-time" are safe today only because they leave the box inside routeClick itself (interactions.ts 1389, 1436). The design moved the leave one listener earlier. That is the whole difference.
- The test page cannot show it. A click fired from test code does not open that gap, so there the order is the design's. Every jsdom press test in step 2 would pass on the wrong order.

What goes wrong, concretely (after any changed box, one press, mouse or finger):
a. A scheduler types a remark or a take-off, then clicks that wave's stores button "C" (ui/html.ts 2297, ui/board.ts 366). The handler hands the pressed button to the menu as its anchor (interactions.ts 2281-2282). The menu reads the button's place on screen (interactions.ts 516-517). The button is off the page, so its place reads as zero. The stores menu opens in the top-left corner of the window. Today the stand-in click presses the redrawn button and the menu hangs where it should.
b. Every other menu or question card hung from its control has the same fault when its block was redrawn: the plans button (html.ts 372), the day templates button (html.ts 2095), the cards his D1628 and D4346 hang from a pressed control. A day's heading is redrawn by any edit on a published day (its "N pending" changes).
c. On the Scheduler Board: a time typed, then one press of "+ In-time". The line is added. The caret is then looked for from the pressed button's own page (interactions.ts 1407-1413). Off the page, the search falls back to the whole document, and the week behind the board comes first there (ui/App.tsx 75). The caret goes to the hidden week's line, or nowhere, not to the board's new line.
d. The pinned browser test would not catch any of this. e2e/schedule-tab.spec.ts 211-233 checks only the saved line count.

Change to the design: nothing may redraw from the moment a click leaves the box until that click has been delivered. Then one redraw. Decide how (both paints and the crew panel hold for that one click, or the redraw signal is held for it), write it into section 2, and prove it in a real browser before step 2. It is a small piece of Way A, but it cannot stick: it begins and ends inside one click. Watch one trap: "+ In-time" puts the caret in the new line on a timer of 0 (interactions.ts 1408). The held redraw must land before that timer, or the caret goes to the old last line.
Add browser tests that can fail, both pages, mouse and tap: the stores menu hangs from its button after a changed box; the board's "+ In-time" leaves the caret in the board's new line; a question card stands at its control.
The other way, making each handler cope with a button that has left the page, is the per-handler cure the design itself rejects in section 12.

2. HIGH. Step 5's cure for W2 (window switch) loses what was typed when he comes back.

The design: if the box still has the focus at the focus-out, the window was left, so save nothing. But coming back fires the box's focus-in. routeFocusIn (textedit.ts 551-559) brings every box "up to date" from the saved line. For an In-time line it rewrites the box wherever it differs (textedit.ts 524-530).
Who: a scheduler types a second line, looks up a time in another window, comes back. The box is put back to the saved line. Everything typed since is gone, silently. Today that cannot happen, because the window switch saved it first.
The host's test W2 (D:/raptor-work/538/tests/opus-a.test.tsx 67-73) sends only the focus-out, never the focus-in. It cannot fail on this.
Change: remember the box whose leave was skipped; its next focus-in refreshes nothing. Test with focus-out then focus-in: the words are still there, nothing is saved, leaving then saves two lines. Check in the probe that the browser fires the focus-in on return (I read it as standard; not run).
Also to say plainly: with this skip an In-time line is the one box a window switch no longer saves. On an iPhone, an app switch after which the page is dropped loses the line. Today it is kept.

3. MEDIUM. Step 2's tests, as listed, cannot fail on what matters.
- All jsdom press tests: blind to finding 1's order.
- "The press leaves the caret in the box": jsdom never moves the caret on a press. It can check only that the press was marked as prevented.
- "Board boxes save on change … the tests must [fire it]": then the test cannot show whether a real browser fires it when the box is left inside a click. Browser test only.
- Step 3: jsdom has no execCommand, so every jsdom paste test runs the fallback, never the path people use. The pasted words are also the test writer's idea of what Excel or Word give. Needs one browser paste test and the walk's real sources.
- Step 4's "for many random lines the fold never changes the time" is nearly true by construction once the fold refuses. Keep section 9's stronger form as the main pin: wherever the old fold kept the times, the new fold equals the old fold.
Change: make the two-minute probe a step 0, and widen it: (a) a prevented press keeps the caret and the click still comes, in a contenteditable and in an <input>, mouse and touch; (b) the order of save, redraw and handler, week and board; (c) a changed <input> fires change when left inside a click; (d) focus-in on return to the window.

4. MEDIUM. His keyboard rulings (D1048, D1081, D1412) are at risk on the phone's most common run.
Typing a line, tapping "+ In-time", typing the next. Way C leaves the box (the keys start down), then the caret is put in the new line a moment later (the keys come back up, or do not). D1081: nothing jerks or bounces as the keys open or close, and a fix that trades smoothness away made the app worse. The design files this under "what only a walk can show" and "it costs one tap". It is a ruling, not a nicety. Name it as a gate of step 2, on his iPhone. If the keys bounce, the controls that hand the caret on ("+ In-time", "+ Line") need the caret moved straight to the new box. That pulls against finding 1's hold, so settle the two together.

5. MEDIUM. The refused fold stretches a settled decision of his. It is his to hear as a reading, not a footnote.
His Time format rule (scheduler page, "Settled before this list"): every time in the app reads as 08:00, with its colon, whatever is typed. D4317's reading: the box writes the time with its colon. Under the design `WAVE 1:0900` stays as typed and is drawn `0900` in bold with no colon. Other lines too: `0900 1:1000` would keep even its opening time unfolded, because the whole line is refused.
The other way keeps his rule: write a space, `WAVE 1: 09:00`. That changes D4317's "puts no space". Either way a reading of his decides it (D90: where the newer ruling does not clearly cover the case, it goes to him). The design says "name it to him". Put it as a short reading with the worked example, recommendation given.
Smaller: refuse the fold token by token, not the whole line, so the time that opens a line always takes its colon.

6. LOW. Step 1, the warning ✕ by its key. Three points.
- Draw the key with hideKey and find it with hideKey. Not with view.warnMuteKey: for a clash whose rows had no ids it mints them and returns a different key (state/view.ts 951-956). The ✕ would then say "no longer raised" of a warning still there.
- The key holds the warning's words (engine/warnhide.ts 31-39). Escape it in the attribute.
- A save that only changes a warning's words (a time in a crew-rest line) will now answer "That warning is no longer raised on this day" while a near-twin stands. That is right by D469. Pin it in a test so nobody "mends" it.

7. LOW. The paste door.
- No plain words on the clipboard: the design pastes nothing, silently. Better: do not stop the browser's paste then. With spans drawn in line, the small reader reads it safely.
- A dropped piece of dragged text is refused silently. A refused action is never silent here ([HUMAN-RETEST] W4-F3). Say why, or let the small reader take it.
- One Excel cell holding a line break arrives in plain words wrapped in quote marks. The lines still split and read right, but the quote marks are saved. The old reader took that cell's breaks from the markup with no quotes. Name it for the walk.

8. LOW. The design's ✕ rule "no block round it and not connected: return". With finding 1 unfixed, every ✕ pressed after a changed box is off the page. It still works only because the old block travels with it. Once the hold is in, the rule is sound. Tie it to that in the build notes.

=====================================================
THE EIGHT QUESTIONS
=====================================================

Q1. Does Way C hold? The idea holds: the press keeps the caret, the click leaves the box. Its stated order does not (finding 1). The hunt:
- A place a text save can move: only the warning ✕ (html.ts 1377, board.ts 566, interactions.ts 2027-2054), as the design says. In-time lines are re-addressed in place (textedit.ts 384-390). Ground rows keep their saved place. Inputs' buttons go by the input's id (interactions.ts 1150, 1353, 1499). No saved row is re-sorted by a typed time. Not every list checked: see the end.
- A handler that trusts the button's look: none found. Publish asks its commands (Q3). The Flies tick asks the saved line again (interactions.ts 2248-2250). "Publish AL" after a save that puts the day back says "No changes to publish" (engine/publish.ts 1528).
- Acts on the press: none that matters. The stores box, Logic, the plans window and the Blue/Red buttons already work Way C's way. Outside-press closers listen to the press itself and still hear it; mousedown, not pointerdown, is the right call. The board's day chips are spans with role "button" (board.ts 714): a mouse press still leaves the box at the press as today, a tap leaves it at the click.
- Must keep the caret: only the Blue/Red buttons (ui/mission-role-offer.ts 145-146) and Undo/Redo, both exempted. I found no third.
- Drawn outside the two pages: the rule tests where the BOX is, not the button, so the top bar, popups, windows and Publish's card are covered. No typing box of this kind exists outside #eWeek and #schedBoard, so nothing loses the old rescue. The Traffic window's boxes are plain inputs with their own leave (ui/Modals.tsx 265-269).
- Left as today, knowingly: controls that are not buttons (a stores chip is a span, html.ts 2295; the fold headings; warning lines; pucks). On an iPhone they still act with the caret in the box. None moves an address, by my read.

Q2. Each walked:
- Escape between press and lift: goes to the box, old words back, box left (textedit.ts 632-638, 620-624 for D1011). The lift then presses the button he is holding. No stand-in click exists. Right.
- Undo, Redo: untouched if the two buttons carry the exemption (ui/topbits.tsx 200-203). offCaret (ui/topstate.ts 180-184) still leaves the box its own way on an iPhone. Not checked: that the board's own bar uses the same pair.
- Keyboard: no mouse press, nothing changes. Enter leaves the box as now.
- Held board panel: a tap on a day arrow leaves the box first, so the panel is never held across the day change.
- Second finger: its own tap, its own click. P4 is mended: only the main button is prevented, and only it sends a click.
- A drag begun with the caret in a box: the grips leave the box themselves at the press (ui/rowdrag.ts 203-211). Pucks are not buttons (ui/drag.ts 925-939), so nothing changes for them.
- A box that opens a question as it saves: the Blue/Red question is drawn by the paint (EditWeek.tsx 163). It will appear in the redraw of finding 1. Its own buttons are exempt. No harm found.

Q3. Publish: true, by the commands. A line being typed is saved inside the click before Publish runs. Both commands ask again whether the day is signed at that moment: engine/publish.ts 502 (first publish) and 1528-1530 (an amendment), reached from interactions.ts 1646-1664. On a published day the save makes a waiting change, the four names fall, and Publish AL is refused with "Sign off …". On a day never published the line goes out with it. Either way it is never left out. The save is whole before the command: the change is recorded at once (textedit.ts 133, 419), checks re-run (textedit.ts 43); only a tidy-up that finds nothing left is later.

Q4. The paste door and the small reader:
- His D4318 readings hold on plain words: a sheet's row is one line with cells a space apart, more rows more lines, hard space to space. At risk: the quoted Excel cell and the silent nothing (finding 7).
- Other boxes: none share the reader (boxLines serves In-time lines only, textedit.ts 88, 120, 380). The CSS line changes only spans inside an In-time line; the app draws none there but the bold. View-only's lines are not that class.

Q5. The refused fold:
- Reading is untouched (CLOCK, LEAD, TAIL stay: engine/reporting.ts 29-31). Crew rest and OIL read as today.
- Saved differently only where today's fold changes a time (`WAVE 1:0900`, `VL IN TIME1:0900`, and whole lines like `0900 1:1000`).
- The no-change compare (textedit.ts 417) still holds if the fold folds to itself, which the design demands. A stored `1200H` still shows `12:00H` and a visit writes nothing.
- itMarks compares drawn lines (html.ts 1509-1540): safe while the drawing depends on the line's own words alone.
- Only two callers use the fold: the save (textedit.ts 380, 417) and the drawing (html.ts 1488). Small and contained. The ruling point is finding 5.

Q6. The bold: I found no way for it to mark an unchanged line, given trap 3. Cutting the raw words first and escaping each piece is right. `.intimes span b` exists (ui/scheduler/04-pucks-sections.css 366). One thing for the walk, not new: letters typed straight after a bold time come out bold until the box is left. With bold in the middle of lines it will be seen more.

Q7. Missing, order, size:
- Not truly mended as written: the press order (1) and W2 (2). Tests that cannot fail: 3.
- Nobody listed: the hung menus and cards (1a, 1b); the return to the window (2); the keys' bounce as a ruling (4).
- Order: put the probe first as step 0. Step 1 before step 2 is right and required. Steps 3 and 4 stand alone. Step 6 after step 4 and his drawing is right.
- Smaller: split R1 out of step 5. It adds words a person reads, which need his drawing (D1625) and the two-Opus wording pass (D4345). W2 should not wait on that. Step 2b needs no step of its own: the click rule already covers the chips; it needs only its test.
- Tests it changes: section 9's list is honest. The second N4 test flips its meaning and `WAVE 1:0900` flips its expected words; both must be said to him under D4303, as the design says.

Q8. Rulings:
- Broken: none outright.
- Stretched: the Time format decision and D4317's "with its colon" (finding 5); D1081 and D1412 (finding 4); D1628 and D4346 if finding 1 is not fixed.
- Kept: D500, D501, D506 (one time a line, first real time, reading untouched); D4318, D4319, D4353 (joining rule untouched; J1 mended inside it); D4400 (bold for the counted time only, `2590 VL` plain, drawing first); D1011; D99 and D168 (the pending button and the changes window go by day and by address, not by place); D2977 (untouched).
- His two questions. Q1 (the box's own ✕ with two lines typed): his, since it is what a person sees happen. But the recommendation leans on "B needs extra bookkeeping". D754 forbids ease of building as a reason. Reword it on what he would expect: a ✕ beside a box holding two rows of words, half of which stay. Q2 (a slip like `09:0`): his. It is the open edge of D4318's reading on times nobody can read, and it moves RU's crew rest silently. Both need the "when does this happen in real life" opening (D2439).
- Also his, or at least told with an example: the colon reading (5); that a window switch no longer saves an In-time line (2); that on an iPhone a tapped button now closes the keys first (the design tells him; show it at his look).

=====================================================
WHERE THE DESIGN IS RIGHT
=====================================================
- The four causes are the real causes. One place to leave the box is the right cure for the kind.
- The press keeping the caret, and the browser's own click being the only click: right. It removes P1, P3 and P4 at the root. About 65 lines of guessing go.
- mousedown, never pointerdown: right, for the reason given.
- The warning ✕ by key, and that it must land first: right.
- Plain words at the paste door, and a reader with no time grammar of its own: right.
- One scan in reporting.ts for reading, folding, the bold and "has words": right, and it makes D4400 nearly free.
- Publish refusing in its commands, not its button: confirmed.
- Grips and Undo left alone: confirmed safe.

=====================================================
NOT CHECKED
=====================================================
- Nothing was run. Finding 1's order rests on the code, its own measured notes and how browsers and React 19 time a redraw. Finding 2 rests on the browser firing focus-in on return. The step 0 probe settles both in minutes.
- iPhone Safari throughout.
- Every clickable thing in routeClick and the board's handlers against the three kinds the rule covers. I sampled the builders (html.ts, board.ts). Ask the builder for a list test: every click address in the week's and board's markup is a button, a role "button", a menu item, or on a short named list.
- Every list with places on its buttons beyond the warning list, the In-time lines, Ground rows and inputs.
- Whether the week behind the board can take the caret (finding 1c says "the week's line, or nowhere" for that reason).
- The Leave War and the Tracker: no typing box of this kind found there by search; not read further.
- The three first reports below the finds list, beyond the list itself.
~~~

## The fresh Opus (high)

~~~text
DESIGN READ: [INTIME-GLUED-TIME], the redesign of 23 Dec 26. Fresh Opus 5.6, blind.
I only read: no file changed, no test, build, browser or helper run. I saw no other reader's report on this design. Everything below is from the code. Anything I infer is marked. Paths are under raptor-port/.

VERDICT: build with named changes. Way C, the paste door, the one scan and the refused fold are the right shapes. But Way C rests on one false statement about order (finding 1), and step 5's window-switch cure can lose typed words (finding 2). Settle both before building.

FINDINGS, WORST FIRST

1. HIGH. "The button acts before the redraw" is not true in a real browser. The redraw comes BETWEEN the save and the button's own handler.

Why (inference from React 19 with the app's own notes; probe it first):
- The design leaves the box in a capture listener on document. The button's work is done by later listeners: boardMbtn on #sbBoard, routeClick on document.
- The save calls notify() at once, not only in the later tidy-up. On the board, boardChange does so itself (board.ts 1454 to 1456). On the week, commitText > markEdit > renderStatus/histPush, and those hooks are notify() (publish.ts 1347 to 1354, store.ts 1097 and 1104).
- React paints such a change in a microtask. On a real click the browser runs microtasks as soon as one listener returns, before the next listener.
- The repo has already met this. textedit.ts, "THE BOX A CLICK IS TAKING THE CARET TO": "the day redraws before the focus has arrived anywhere". interactions.ts 604 to 640 says the same of a rename.
- So the handler runs on a button already off the page. On the board that is every button, because any changed box rewrites the whole #sbBoard panel (SchedBoard.tsx put(), el.innerHTML).

What still works on a detached button: everything addressed by its data. That covers + Line, ✕ Wave, ✕ line, CX, flags, sorts and Publish. The In-time ✕ works too, because its old block keeps its true order.

What breaks. Each case is: type a take-off on the board, then one press.
 a. C (stores). openStoresMenu takes root = anchor.closest('#schedBoard') || document. Detached, that is document, so place() finds the WEEK's C behind the board. The menu opens over the wrong place. The comment there records this very fault, once measured at about 300px off.
 b. + Block, + Wave, the board's Templates. popMenu's place() returns at once if the anchor is not connected (board.ts 1706) and unhooks itself. The menu is never placed. .wavemenu is position:fixed with no left or top, so it falls at the end of the page, probably out of sight. The plans selector, and the week's Templates, do the same whenever the save also redraws their strip (names cleared, or the first pending change).
 c. + In-time on the board. host = ita.closest('.sb-main') || document (interactions.ts, the data-itadd branch). Detached, it finds the week's block first (Shell stands before SchedBoard in App.tsx). That page is visibility:hidden under the board (10-board-history.css 30), so focus fails. The line is added and the caret goes nowhere.
Live today does all of these right, because the stand-in click lands on the new, connected button. So these would be new faults.

The planned tests cannot catch it. In jsdom a scripted .click() runs every listener before any microtask, so the order there is the one the design describes. The pinned browser test (e2e/schedule-tab.spec.ts, "one press of a button after a changed box") only counts lines, and tries "+ In-time" on the week only.

Change to the design:
- Correct sections 3 and 13: click, box saved, REDRAW, button acts on what may be a detached button. The rule for every button becomes: name your thing by something a save cannot move, AND never ask the pressed button where it stands on the page.
- Smallest mend: in the capture listener, before the blur, remember locate(c) (sheetfocus.ts 119; it already keeps to the board and to the day). popMenu's anchor, openStoresMenu's root and anchor, and "+ In-time"'s host use the found-again button when the pressed one is gone. This only places a menu or a caret. It never chooses what acts, so it is not the old guess.
- The other way: leave the box inside the same listener that acts (as leaveInTimeBox does now). Right too, but then it is several places, not one.
- Add to the pre-build probe: does the board redraw between the capture listener and boardMbtn?
- Step 2 needs real-browser tests with a real mouse and a tap: board take-off changed, then C, + Block, + Wave, Templates (menu beside its button) and + In-time (caret in the board's new line); and the plans selector on a signed day.

2. MEDIUM-HIGH. Step 5's window-switch cure ("save and redraw nothing") drops a save the app makes today.
- Who: a scheduler types `VL IN TIME 0900` on a phone and switches to WhatsApp to check. The browser drops the page while away, or the PC is shut down. Today the line was saved as the window lost focus. Under the design it is gone, with no word.
- It also breaks the app's own pattern. The other boxes save when the window goes and only refrain from rewriting the box under the caret (textedit.ts, the data-txt branch; board.ts 1457 to 1463).
- Change: one line in the box, save as today, but do not rewrite its innerHTML while it is still document.activeElement. Hold only a box with more than one line, which is the only case W2 is about.
- Tests: one line, window leaves, the line is saved and the caret kept; two lines, W2 as written.
- Note: the browser probe never got a focusout on the switch ("saved while away" was unchanged). W2 is proved only by a hand-made event in jsdom, so it must be walked on a real alt-tab.

3. MEDIUM. A flipped live test is put to him as news, but his rule says ask.
- The second N4 test in timeguard-screens.test.tsx is live. It would now expect the opposite: after a press slid off, the caret stays in the box and nothing is saved.
- D4303: if no decision of his allows the change, ask him before it goes live. Section 9 says only "say it to him".
- Make it a third question, with the recommendation (the new way is better). The iPhone keys closing on a tap can stay as told.
- The changed fold expectation (`WAVE 1:0900`) sits in a test new on this branch, but it changes what live saves. Put it in the same line to him.

4. MEDIUM-LOW. The paste door loses one D4318 reading: "one row of a pasted table is one line, its cells a space apart".
- An Excel or Google Sheets cell holding a line break comes over in plain words wrapped in quote marks, with a real line end inside (known behaviour, not run here).
- So one row with such a cell becomes two In-time lines, and the published lines carry stray " marks. The present reader turns that break into a space and has no quote marks.
- Change: when the plain words hold a tab or start a cell with a quote, read them as a sheet does: strip the wrapping quotes and undouble inner ones; a line end inside a quoted cell is a space where the row has other cells, and a line end where the cell stands alone (today's "a lone cell keeps its own breaks"). About five lines. Or name it to him as a known limit.
- Add to step 3's tests: one such cell alone, and one in a row.

5. LOW. The refused fold throws away the whole line's colons.
- `WAVE 1:0900 BRIEF 1020` is saved with 1020 as typed, although 10:20 is safe and is what is saved today. The counted time is also shown without its colon.
- No reading is wrong. It only leaves the app's one time form in a rare line.
- Better, same size: fold token by token, and keep each fold only if the line still reads the same times.

6. LOW, for the drawing and the walk. With D4400 the bold time often ends the line (`VL IN TIME 09:00`). A caret put at the end can sit inside the <b>, so words typed after it look bold until the box is left. He ruled "once the box is left", so it is within the ruling, but he will see it. Show it or say it.

THE EIGHT QUESTIONS

1. Way C: holds, with finding 1. I read all of routeClick, and boardMbtn except its last branches (the ground row's delete onward), for places a text save can move.
- The only button addressed by a worked-out place is the warning ✕, as the design says.
- The warning LINES (.wln, .witem, data-adv) also carry a place in the list. But they are plain boxes, not buttons, so the click rule does not reach them and nothing is saved under them. Do not widen CONTROL to them unless they get the key too.
- For step 1: compare hideKey(w) in the fresh list, then use view.warnMuteKey(w) for the write as now, and escape the key in the attribute (it holds the warning's words).
- Popups, sheets and the top bar are covered: the rule asks where the BOX is, not where the button is.
- I found no other button that must keep the caret beyond Blue/Red and Undo/Redo.

2. Escape, Undo and the rest:
- First Escape restores the box and leaves it, nothing saved; the lift then does the press still held. Fair.
- Undo and Redo stay on offCaret; the exemption is right.
- Second finger on a text box: the first press's button may be redrawn and that click is lost. Harmless.
- Grip: rowdrag.ts blurs and redraws itself at the press. Unchanged.
- "A box that opens a question as it saves": the typed boxes ask no OIL question (inputedit.tsx 2083 to 2091). Only Blue/Red opens, on a timer after the click. Sound.
- Held board panel: tapping a chip saves before the week moves. Right.

3. Publish: true.
- The save changes DAYS and the pending marks before the handler runs. daySigned compares the names with the day as it stands (publish.ts signBoundOk), so they fall. publishALDay and setDayApproved then refuse with "Sign off…". The missing-time refusal is asked inside the commands too (state/sched-commit.ts 810 to 827).
- So a typed change is never left out: Publish refuses instead. Word step 2's test that way: "nothing is issued, the line is saved, the names are gone".
- The only words lost are ones the box itself refuses (an unreadable time on a request's row), as today.

4. Pastes: finding 4. Otherwise the readings hold: order typed, one Undo, more than two lines, hard space, mid-line paste. The ✕ and the grip are user-select:none in the CSS, so by reading they should not come over in plain words. No other box shares boxLines; only the In-time line and its live preview use it.

5. The fold: no case found where today reads right and the design reads wrong.
- The no-change compare still works, because both sides pass the same fold. `1200H` still matches `12:00H` in itMarks. A line already stored as `1:09:00` is not rewritten by a visit.
- The amendment comparison uses the list itself (restore.ts 74), so R1's split does read as pending. Only the history line is missing.

6. The bold: cannot mark an unchanged line, if the drawing depends on the line's words alone, as the design keeps it. Cutting the raw text first and escaping each piece after is right, and trap 2's pin is the right test. The amendment colour wins over the yellow through the inherited text fill (04-pucks-sections.css, about 672 to 678), as D4400 says.

7. Missing: findings 1, 2 and 4, and the browser tests in finding 1. Each step's failing tests are real, but step 2's jsdom tests cannot see the redraw order. The build order is right: step 1 must come first. I see nothing worth cutting. R1's " / " is already how the changes window parts In-time lines (pendlist.ts reportingLineWords), so it matches an existing form.

8. Rulings:
- No product ruling is broken. D4303 is stretched (finding 3), and D4318's table reading is lost in one case (finding 4).
- Q1 and Q2 are truly his, and I agree with A on both.
- Also his: the slid-off press, as a third question.

WHERE THE DESIGN IS PLAINLY RIGHT
- No waiting paint, no stand-in click, no geometry. P1, P3 and P4 go because the code goes.
- mousedown only, never pointerdown.
- Undo exempt. Plain words at the door. One scan for reading, folding, bold and "has words" (J1 works out by hand).
- Filing S1, R2 and the grammar oddities nobody would type.

NOT CHECKED: anything in a running browser; iPhone behaviour; execCommand; the last branches of boardMbtn; the other open branches' overlap.
~~~

## The fresh Opus that checked the host's first changes (high), 23 Dec 26

~~~text
CHECK OF "THE HOST'S CHANGES AFTER THE TWO READS", items 1 to 3 and 9. Fresh Opus 5.6. I only read, at commit 515388967a, plus the installed React 19.2.8. Nothing was run. Browser timing below is by reading, so step 0 must show it.

VERDICT: build item 1 with changes. Do not build it as written.
- The aim is right: no redraw between the save and the button.
- The hold in three paints misses one place and opens a new wrong-press gap.
- A simpler way needs no hold, no timer and no change to any paint (finding 1). I recommend it.
- Findings 2 and 3 say what the hold needs if you keep it.
- Findings 4 to 7 apply either way.

=== FINDINGS, WORST FIRST ===

1. SIMPLER AND SAFER: leave the box and deliver the same click in one turn (your question 8)

React redraws in a microtask. The browser runs microtasks between two listeners only when no script is on the stack. So keep script on the stack for the whole press. This replaces the click listener:

  window, 'click', capture:
    const a = RELAY ? null : boxToLeave(e.target, CONTROL); if (!a) return
    e.stopImmediatePropagation(); e.preventDefault()
    RELAY = true
    try { a.blur(); e.target.dispatchEvent(new e.constructor(e.type, e)) } finally { RELAY = false }

What it gives:
- The order is save, button acts, one redraw, then the timers. That is today's order for leaveInTimeBox inside routeClick.
- Every paint and every React window is covered, because nothing redraws in between. Nothing can stick or let go early.
- "+ In-time" is right. Its host is read on a button still on the page, the redraw lands in the microtask, and its caret timer comes after.
- A cleared line's own ✕ is off the page by then (textedit.ts, `row.remove()` / `btn.remove()`). The re-sent click reaches nobody. The "no block and not connected: return" rule becomes a spare guard.
- jsdom and a real browser give the same order, so most press tests can be ordinary tests.
- It is not the old stand-in click: same element, same moment, no search, no geometry.

Traps:
- Use window, not document. Otherwise document capture listeners registered earlier hear the click twice.
- Copy the event. A plain `.click()` has detail 0, and the app reads that as "by the keyboard" (interactions.ts 1729 and 2257, board.ts 2005, DraftsModal 179).
- Re-send to e.target, not to the button.
- Keep the RELAY guard.

Probe before building, week and board, mouse and tap, Chromium and WebKit: no redraw between save and handler; the click arrives once; a file or download button still works.

2. HIGH, if the hold is kept: three paints are not all of them (question 1)

The changes window's "To go out" tab is missed.
- It is a React window that redraws on every notify. Its list is written as raw markup (ChangesWindow.tsx 278, `dangerouslySetInnerHTML={pendListHTML(di)}`).
- Failure: a published day, that window open on "To go out" (it stays open by D167). He types a take-off, then clicks a line in the list. The save adds a waiting change, React rewrites the list, and the pressed line is off the page. React finds no owner for it (getClosestInstanceFromNode returns null), so the click does nothing.
- Same window, Item view: an item's second change turns its single line into a group, and the pressed line is unmounted.
- The Traffic list (Modals.tsx 238, 246) is written the same way. It is rarer, because the caret must be in a schedule box behind it.

Change: hold the signal, not the paints. Put the flag in state/store.ts `notify()` and `notifyBoard()`, remember that one is owed, and send it once at release. That covers everything above and leaves all three paints untouched.

Places I checked that need nothing of their own:
- The day head and sign-off strip are inside EditWeek's and SchedBoard's paints. The board's chips, sign strip, checks and crew panel are all in SchedBoard's one effect.
- The top bar and the ALL AVAIL window's own buttons are React nodes that stay.
- Direct writes in textedit.ts remove only a cleared line's own row and ✕.
- The Blue/Red question only adds its own node, and its buttons are exempt.

3. HIGH, if the hold is kept: a second press can land inside it (question 6)

- The hold ends on a timer. Chromium normally runs waiting input before timers (my inference).
- Failure: a slow PC, where the save and re-check take a few hundred ms. He leaves a box by pressing ✕ on wave 1, then quickly presses ✕ on wave 3. The page is still the old one, so that ✕ still says index 2. The list is already shorter, so wave 4 is deleted. The same goes for ✕ line and the In-time ✕.
- Today the page is redrawn before the second press is aimed.
- Change: end the hold and send the redraw at the next pointerdown or keydown, in capture, as well as on the timer. At worst that second press is lost. It is never wrong.

The rest of question 6 is safe:
- A handler that throws: the timer still comes.
- A `.click()` made inside another: the box is already left, so the rule does not fire twice.

4. MEDIUM, either way: a menu loses its button at the redraw (question 4)

- popMenu's `place()` stops for good once its anchor is off the page (board.ts 1706).
- Failure, iPhone: keys up, a take-off changed, tap "+ Block". The menu is placed while the keys are up. The redraw replaces the button, the first follow frame finds it gone and unhooks. The keys go down and the menu stays where it was. On a desktop it stops following a scroll.
- Smallest right mend: move `const back = locate(anchor)` above `place()`. In `place()` use `const at = back()`, and stop only when the box or `at` is gone.
- `locate()` does it. Each button's first data mark names its day or jet (data-dwadd, data-wvadd, data-daytpladd, data-planmenu, data-stcfg); #sbTpl is a React node and stays. It keeps to the board and to the day. It must be called while the button is still connected, which both ways allow.
- Also add one `setTimeout(place, 0)` in popMenu and in openStoresMenu. The save can move the button a little ("(prev day)", a red note), and the menu was placed on the page before that.
- openStoresMenu needs no `locate()`: it keeps its root and finds the live button itself.
- menuEscape and menuKeys already use `locate()`.

Smaller: after a prevented press nothing has the keys, so a window opened that way (the CX box, Traffic) has nowhere to give them back on close. When the block was redrawn that is already so today. Accept it and note it.

5. MEDIUM-HIGH: item 3 moves the caret when one line is typed (question 7)

- routeFocusIn rewrites the box if it differs from the drawn line (textedit.ts 524 to 530).
- Failure: he types `VL IN TIME 0900 re`, looks at another window, comes back. The line was saved as 09:00. The box still holds plain 0900, so focus-in rewrites it and the caret is lost. His next letters go in the wrong place.
- Change: remember the box in both cases, one line or more. Its next focus-in refreshes nothing.

6. MEDIUM-HIGH: item 3 and the midnight move

- routeFocusIn also stamps which squadron the box was entered on (ENTERED). On return it would stamp the new one.
- Failure: two lines held unsaved, his move takes effect at midnight while the window is away, he comes back and leaves the box. His words are written into the new squadron's line. The app forbids that (the note above `enteredOnAnother`).
- Change: for a remembered box, return from routeFocusIn before ENTERED is set. When he leaves, the existing check then refuses and says so. For one line already saved, if the squadron has changed, refresh and stamp as today.

7. MEDIUM: item 3 does not say what an emptied box does

- Failure: he clears a line to retype it and switches window to look up the time. "Save as today" deletes the line and takes the box off the page under his caret (the `!nv` branch).
- Change: no words in the box is treated like two lines. Save nothing and remember the box.

The rest of question 7:
- Left for good by clicking elsewhere on return: the browser gives the box its focus back first, then takes it away, so it saves in the ordinary way. Test that sequence.
- The page dropped while away loses two half-typed lines, as you already say.
- Clear the memory at the box's next real leave, and whenever any other box takes the focus.
- Existing tests that send a focus-out by hand to a focused two-line box will now save nothing. Blur it instead.

8. LOW: the press rule and the click rule differ

- mousedown is prevented for `button` only; click covers role "button" too.
- Failure: on a published day, a mouse press on the week's date after a changed box still redraws the day head at the press, and the board does not open. Today does the same.
- Change: use CONTROL for both.

=== YOUR QUESTIONS 2, 3 AND 5 ===

Q2, is a skipped paint lost? No, if the check is the first line of each effect, before `pendingPaint` or the string records are touched.
- The closing notify() raises the version, so each effect runs whole and compares against what is really on screen.
- The resume timers are queued during the blur and fire inside the hold. They clear `pendingPaint` for nothing, which is harmless because the closing notify repaints all.
- Week landings, the carried day, `queueHold` and the glide are used only inside a paint, so they wait and happen once.
- txtCommit's own redraw also falls inside the hold and is covered.
- With finding 1, or with the hold in notify(), none of this needs touching.

Q3, the timers.
- The order is: those queued by the blur, the hold's, then the handler's. So "+ In-time"'s caret, jumpToChange, jumpToWarnLine and scrollToWarnFocus all come after the redraw. Right.
- The animation-frame users in handlers (keysAfterBanner, the Flies chip) act only for keyboard clicks, where no box holds the caret. The crew-panel rail's re-measure is run again after each render.
- Menus measure at once, on the page as pressed. Right, with finding 4.

Q5, handlers that read the page after the save.
- I found none that relies on the redraw having come. I searched routeClick, boardMbtn and the menus for page reads; I did not read every handler line by line.
- The "items missing a time" line works from the data, then focuses a real box, and the redraw goes round it.
- "To go out" uses the list as last drawn, which is right only if that window has not redrawn. That is finding 2.

=== ITEM 9 ===

Right as a gate. With either way the box is left before "+ In-time" focuses the new line on a timer, so the keys may dip. Only his iPhone can show it.

=== WHAT TO DO ===

1. Replace the hold with finding 1, and prove it in step 0.
2. If the probe fails, keep the hold, but in notify() (finding 2) and ended by the next press (finding 3).
3. Mend popMenu (finding 4) and rewrite item 3 (findings 5 to 7).
4. Add browser tests:
   - a "To go out" line pressed after a changed take-off;
   - two quick presses on two ✕s with the page slowed;
   - "+ Block" with the keys up, then the keys going down.
~~~
