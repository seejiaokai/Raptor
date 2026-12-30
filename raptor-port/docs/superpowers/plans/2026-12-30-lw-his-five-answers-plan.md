# The Leave War's Approvals: his five answers of 30 Dec 26, the plan (chat 666)

Part of [LW-GRID-LANDINGS], on `claude/lw-landings-648`. HIGH risk: these guards stand between a stray tap and a leave decided. Written down after the build, from the build orders (`still-build.md`, `approvals-build.md`), for the check of the finished work: the first designs were a fresh Opus's and a fresh Astra's, blind to each other (D4597), and the still calendar was his own idea, tried on the live build before it was built.

Files it changes: raptor-port/src/leavewar/ui/pickhold.ts, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/apprmotion.ts, raptor-port/src/leavewar/ui/apprnote.ts, raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/leavewar/ui/cellring.ts, raptor-port/src/leavewar/ui/Chrome.tsx, raptor-port/src/ui/DaysWindow.tsx

## The rulings
D4794, D4795, D4796, D4797, D4798: open each full row first. Beside them D4036 (a line just moved up ignores a tap for a split second), D4062 (a double tap on "Approve all" approves nothing), D4791 (the Calendar's ✕), D1984 (the app's top bar stays pressable), D1421 (the calendar closes on a click outside it), D1449 and D4793 (the ring), D4503 (a test that asks something else is named).

Open, not built until he answers: a window's ✕ tapped twice over the GRID page; a mouse's click on a window just opened; the ring on the first open date; a tap on a line's Approve with the calendar up; the number pad.

## Step 1. The calendar of "Pick dates…" stays still while it is open (D4794)
1. From its opening to its closing only his own scroll moves it, on a phone (the page scrolls) and a PC (the list's box scrolls).
2. What is under it grows shorter: the length from its top down is kept at the greatest since it opened, as empty space.
3. What is above it grows or shrinks (the chips' rows, "+n in …", a band): made up by empty space above it, else by a scroll in the same drawing.
4. Asked once a drawing and at a resize, never on a scroll. A phone turned, or another width, lays it out afresh and it is held from there. Another page of the app in front: nothing is asked.
5. All let go in the drawing that takes the calendar away.
6. While it is up a chip or an Undo by the keys scrolls nothing.

## Step 2. A press outside it, and its closing (D1421, D4036, D4794)
1. It goes at a press's click outside it, never as the press lands; the strip beside it is outside.
2. As it goes, by anything, every line ignores a tap for 0.6 s, "Approve all" already asking with them; at the same spot a second tap presses only what stood there.
3. A press decides only the line it went down on. One begun on a note with Undo ends on that same note or does nothing (`apprnote.ts`).

## Step 3. A new list (D4796, D4798)
Another period's or squadron's, however it came; New, All or a month, by a press or a key; All where the app goes to it for an Undo. Every line ignores a tap for 0.6 s. The chips, "Pick dates…" and the bell work at once. The lit chip tapped again changes no list and starts nothing.

## Step 4. A window closed over Approvals (D4795)
1. One table in `gridguard.ts`: while Approvals is up, after any Leave War window closed by a press inside it, a second finger's tap at that spot within 0.6 s presses nothing of the Leave War's page, its top row included.
2. Closed by a tap beside it: the same, at that spot.
3. At once: a tap elsewhere, the app's top bar, a mouse's single click, a tap after a key. With the grid up all is as it was.

## Step 5. The Calendar's own forms (D4797)
The same table, asked by the Calendar window itself too, since other pages open it (`DaysWindow.tsx`): after a form closed by a button of its own, a second tap there presses nothing of the Calendar beneath.

## Step 6. Two small files beside them
1. `Chrome.tsx`: the "Decide it in Approvals ›" and other-period links take themselves away as they are pressed; what comes in their place is asked by the rule of Step 2 (a second tap there presses nothing that came).
2. `cellring.ts`: a request's cell still being looked for on the grid is given up as soon as the grid is asked for another day, so an older look never moves the page (D1231, D1449).

## Proof
Each step red before it was built, in the unit files `pickdates`, `latetap-comes`, `justopened`, `todayring`, and on a phone in a real browser (`e2e/leavewar.spec.ts`, `e2e/doubletap-more-leavewar.spec.ts`), Step 1 on a PC too, the calendar's place on the screen measured. Then GitHub's full check, two Astras and a fresh Opus on the fix alone, and two walks in Claude's cloud.
