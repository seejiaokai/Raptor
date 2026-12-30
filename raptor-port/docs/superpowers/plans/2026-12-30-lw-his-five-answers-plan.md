# The Leave War's Approvals: his five answers of 30 Dec 26, the plan (chat 666)

Part of [LW-GRID-LANDINGS], on `claude/lw-landings-648`. HIGH risk: these guards stand between a stray tap and a leave decided. Written down AFTER the first build, from its orders (`still-build.md`, `approvals-build.md`): D4340's order, a plan written and read before building, was not kept here, and this says so. The readers of the finished work, two Astras and a fresh Opus, read this plan with it. Steps 1, 3 and part of 4 were then designed again by a fresh Fable (D4340, `one-rule-fable.md`), because the readers found that the first guard was armed from a list of occasions and that each round found one it lacked. The first designs: the first designs were a fresh Opus's and a fresh Astra's, blind to each other (D4597), and the still calendar was his own idea, tried on the live build before it was built.

Files it changes: raptor-port/src/leavewar/ui/pickhold.ts, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/apprmotion.ts, raptor-port/src/leavewar/ui/apprnote.ts, raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/leavewar/ui/cellring.ts, raptor-port/src/leavewar/ui/Chrome.tsx, raptor-port/src/leavewar/ui/approvals.css, raptor-port/src/ui/DaysWindow.tsx, raptor-port/src/ui/DocViewer.tsx

## The rulings
D4794, D4795, D4796, D4797, D4798: open each full row first. Beside them D4036 (a line just moved up ignores a tap for a split second), D4062 (a double tap on "Approve all" approves nothing), D4791 (the Calendar's ✕), D1984 (the app's top bar stays pressable), his popup rule of 4 Sep 26 (`docs/guide-full.md`: a click-open popup closes on a click outside it), D4013 (an undone line outlined and in view), D4091 (a month just emptied keeps its dimmed button), D1420 ("Approve all" stops asking when the list changes), D1449 and D4793 (the ring), D4503 (a test that asks something else is named).

Open, not built until he answers: a window's ✕ tapped twice over the GRID page; a mouse's click on a window just opened; the ring on the first open date in a period that does hold today (one without today is ruled and built, D4793); a tap on a line's Approve with the calendar up; the number pad.

## Step 1. The calendar of "Pick dates…" stays still while it is open (D4794)
1. From its opening to its closing only his own scroll moves it, on a phone (the page scrolls) and a PC (the list's box scrolls).
2. What is under it or beside it grows shorter, or the window grows: while it is open, what it stands in can always be scrolled until the calendar is out of sight (`approvals.css`: a screen's length under it; on a PC box that scrolls sideways, a screen's width beside it). So a browser has no cause to bring the page back while the calendar is seen. No sum for each cause.
3. What is above it grows or shrinks (the chips' rows, "+n in …", a band): made up by empty space above it, else by a scroll in the same drawing.
4. Asked once a drawing and at a resize, never on a scroll. A phone turned, or another width, lays it out afresh and it is held from there. Another page of the app in front: nothing is asked.
5. All let go in the drawing that takes the calendar away. A short list gets no scroll bar it did not have.
6. While it is up a chip or an Undo by the keys scrolls nothing; the line an Undo brought back is brought into view once the calendar has closed (D4013).

## Step 2. A press outside it, and its closing (his popup rule of 4 Sep 26, D4036, D4794)
1. It goes at a press's click outside it, never as the press lands; the strip beside it is outside.
2. As it goes, by anything, every line ignores a tap for 0.6 s, "Approve all" already asking with them; at the same spot a second tap presses only what stood there.
3. A press decides only the line it went down on. One begun on a note with Undo ends on that same note or does nothing (`apprnote.ts`).

## Step 3. A line answers only once it has stood where it is (D4036, D4062, D4794, D4796, D4798)
1. One rule and no list of occasions: a line of Approvals, and "Approve all" while it asks for its second tap, answers only once it has stood in its place on the screen for 0.6 s before the press BEGAN, whatever put it there. New, laid elsewhere, or carried by a scroll that was not his: it waits.
2. His own scroll does not count: the wheel, a finger's scroll and its coast, the scroll keys, a mouse on a scroll bar. A road missing from that list costs him one wait, never a leave.
3. Another list shown (a period or squadron, however it came; New, All, a month or other dates; Approvals itself opened, or back from behind the grid): every line waits, one that lies where it lay too.
4. Looked at as the page is drawn, at a resize and as a press lands; never on a scroll. An ignored tap makes no wait longer.
5. A line's button that the note "Approved … Undo" had covered waits the same 0.6 s once the note has gone by its clock; one that stood clear of it does not. The note's own Undo: its second tap, by the app's rule of one spot, presses nothing that came there; the line it brings back waits by rule 1.
6. At once: the chips, "Pick dates…", the bell, the first tap that only makes "Approve all" ask, and a line that did not move.
7. New, All or the month already lit, pressed again: the list, its place and the dimmed months stay as they are (D4091); an "Approve all" that is asking stops asking (D1420).

## Step 4. A window closed over Approvals (D4795)
1. One table in `gridguard.ts`: while Approvals is up, after every window closed there by a press inside it, a second tap at that spot within 0.6 s, or a mouse's double click, presses nothing of the Leave War's page, its top row included, nor of the Calendar window where that stands beneath. The spot is about 32 px round the tap; a small button (64 px or less each way, a ✕) counts whole, a wide one (Cancel) does not, so another date meant elsewhere under it counts at once (D4797). By the Leave War's own table: its windows, Settings, Events, the Calendar and its forms, and the document viewer closed by a tap on its dark surround. By the cards' rule already in the app (`eatAnswerTwin`): the question cards and the document viewer's own buttons. Left out as small lists, the builder's call: the bell's list and the squadron menu.
2. Closed by a tap beside it: the same, at that spot.
3. At once: a tap elsewhere, the app's top bar, a mouse's single click, a tap after a key. With the grid up all is as it was.

## Step 5. The Calendar's own forms (D4797)
The same table, asked by the Calendar window itself too, since other pages open it (`DaysWindow.tsx`): after a form closed by a button of its own, a second tap there presses nothing of the Calendar beneath.

## Step 6. Two small files beside them
1. `Chrome.tsx` ("Decide it in Approvals ›") and `ApprovalsPage.tsx` (the other-period link): each link takes itself away as it is pressed; what comes in its place is asked by the rule of Step 2 (a second tap there presses nothing that came).
2. `cellring.ts`: a request's cell still being looked for on the grid is given up as soon as the grid is asked for another day, so an older look never moves the page (D1231, D1449).

## Proof
Each step red before it was built, in the unit files `pickdates`, `latetap-comes`, `justopened`, `todayring`, `ui/apprstood`, and on a phone in a real browser (`e2e/leavewar.spec.ts`, `e2e/doubletap-more-leavewar.spec.ts`), Step 1 on a PC too, the calendar's place on the screen measured. Then GitHub's full check, two Astras and a fresh Opus on the fix alone, and two walks in Claude's cloud.
