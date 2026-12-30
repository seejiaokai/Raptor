# The Leave War's Approvals: his five answers of 30 Dec 26, the plan (chat 666)

Part of [LW-GRID-LANDINGS], on `claude/lw-landings-648`. HIGH risk: these guards stand between a stray tap and a leave decided.

**How it was made.** Steps 1 to 6 are built, and were written down AFTER their builds, the redesign's too: D4340's order, a plan written and read before building, was not kept, and this says so. The chain: "Pick dates…" was redesigned by a fresh Fable (D4340); a gap came back, so a fresh Opus and a fresh Astra each redesigned it, blind to each other, and the Opus's was built (D4597); the calendar that stays still was his own idea. The readers then found that the lines' guard was armed from a list of occasions, each round finding one it lacked, and the chat gave that to another fresh Fable (`one-rule-fable.md`): against D4597, which says stop and tell him. He was told on 30 Dec 26, about 18:00. Three blind readers found the one rule right and watching too little. He was asked, with a fresh Astra's view and drawings (question 12), and answered "A": **Step 7, the last fix. It is written here first, read by two, and built only once this plan is cleared.** One build and one full round of checks; if a wrong leave can still be decided, what works is kept, only the unsafe part is held back, he is told, and nobody tries again without his word.

Files it changes: raptor-port/src/leavewar/ui/pickhold.ts, raptor-port/src/leavewar/ui/ApprovalsPage.tsx, raptor-port/src/leavewar/ui/apprmotion.ts, raptor-port/src/leavewar/ui/apprnote.ts, raptor-port/src/leavewar/ui/gridguard.ts, raptor-port/src/leavewar/ui/cellring.ts, raptor-port/src/leavewar/ui/Chrome.tsx, raptor-port/src/leavewar/ui/approvals.css, raptor-port/src/ui/DaysWindow.tsx, raptor-port/src/ui/DocViewer.tsx, raptor-port/src/ui/OilDayList.tsx

## The rulings
D4794, D4795, D4796, D4797, D4798, D4799: open each full row first. Beside them D4036 (a line just moved up ignores a tap for a split second), D4062 (a double tap on "Approve all" approves nothing), D4791 (the Calendar's ✕), D1984 (the app's top bar stays pressable), his popup rule of 4 Sep 26 (`docs/guide-full.md`: a click-open popup closes on a click outside it), D4013 (an undone line outlined and in view), D4091 (a month just emptied keeps its dimmed button), D1420 ("Approve all" stops asking when the list changes), D4416 (a button that asks twice stops asking when anything else is pressed; scrolling does not count), D1449 and D4793 (the ring), D4503 (a test that asks something else is named).

Open, not built until he answers: a window's ✕ tapped twice over the GRID page; a mouse's click on a window just opened; the ring on the first open date in a period that does hold today (one without today is ruled and built, D4793); a tap on a line's Approve with the calendar up; the number pad.

## Step 1. The calendar of "Pick dates…" stays still while it is open (D4794)
1. From its opening to its closing only his own scroll moves it, on a phone (the page scrolls) and a PC (the list's box scrolls).
2. What is under it or beside it grows shorter, or the window grows: while it is open, what it stands in can always be scrolled until the calendar is out of sight (`approvals.css`: a screen's length under it; on a PC box that scrolls sideways, a screen's width beside it). So a browser has no cause to bring the page back while the calendar is seen. No sum for each cause.
3. What is above it grows or shrinks (the chips' rows, "+n in …", a band): made up by empty space above it, else by a scroll in the same drawing.
4. Asked once a drawing and at a resize, never on a scroll. A phone turned, or another width, lays it out afresh and it is held from there. Another page of the app in front: nothing is asked.
5. All let go in the drawing that takes the calendar away. A short list gets no scroll bar it did not have.
6. While it is up a chip or an Undo by the keys scrolls nothing; the line an Undo brought back is brought into view, outlined afresh, once the calendar has closed, however long that takes, if it still waits (D4013; built so far only within the outline's 6 s: Step 7.6).

## Step 2. A press outside it, and its closing (his popup rule of 4 Sep 26, D4036, D4794)
1. It goes at a press's click outside it, never as the press lands; the strip beside it is outside.
2. As it goes, by anything, every line ignores a tap for 0.6 s, whether it moved or not (as built, only one that moved: Step 7.3); "Approve all" is not asking then (Step 7.4); at the same spot a second tap presses only what stood there.
3. A press decides only the line it went down on. One begun on a note with Undo ends on that same note or does nothing (`apprnote.ts`).

## Step 3. A line answers only once it has stood where it is (D4036, D4062, D4794, D4796, D4798)
1. One rule and no list of occasions: a line of Approvals, and "Approve all" while it asks for its second tap, answers only once it has stood in its place on the screen for 0.6 s before the press BEGAN, whatever put it there. New, laid elsewhere, or carried by a scroll that was not his: it waits.
2. His own scroll does not count: the wheel, a finger's scroll and its coast, the scroll keys, a mouse on a scroll bar. A road missing from that list costs him one wait, never a leave.
3. Another list shown (a period or squadron, however it came; New, All, a month or other dates; Approvals itself opened, or back from behind the grid): every line waits, one that lies where it lay too.
4. Looked at as the page is drawn, at a resize and as a press lands; never on a scroll. An ignored tap makes no wait longer.
5. A line's button that the note "Approved … Undo" had covered waits the same 0.6 s once the note has gone by its clock; one that stood clear of it does not. The note's own Undo: its second tap, by the app's rule of one spot, presses nothing that came there; the line it brings back waits by rule 1.
6. At once: the chips, "Pick dates…", the bell, the first tap that only makes "Approve all" ask, and a line that did not move.
7. New, All or the month already lit, pressed again: the list, its place and the dimmed months stay as they are (D4091); an "Approve all" that is asking stops asking, as at any press elsewhere (D4416).

## Step 4. A window closed over Approvals (D4795)
1. One table in `gridguard.ts`: while Approvals is up, after every window closed there by a press inside it, a second tap at that spot within 0.6 s, or a mouse's double click, presses nothing of the Leave War's page, its top row included, nor of the Calendar window where that stands beneath. The spot is about 32 px round the tap; a small button (64 px or less each way, a ✕) counts whole, a wide one (Cancel) does not, so another date meant elsewhere under it counts at once (D4797). By the Leave War's own table: its windows, Settings, Events, the Calendar and its forms, and the document viewer closed by a tap on its dark surround. By the cards' rule already in the app (`eatAnswerTwin`): the question cards and the document viewer's own buttons. Left out as small lists, the builder's call: the bell's list and the squadron menu.
2. Closed by a tap beside it: the same, at that spot.
3. At once: a tap elsewhere, the app's top bar, a mouse's single click, a tap after a key. Known and left: after the ✕ of Settings or of the document viewer, pressed by a mouse, one single click at that spot is ignored by the cards' own rule. With the grid up all is as it was.

## Step 5. The Calendar's own forms (D4797)
The same table, asked by the Calendar window itself too, since other pages open it (`DaysWindow.tsx`): after a form closed by a button of its own, a second tap there presses nothing of the Calendar beneath.

## Step 6. Two small files beside them
1. `Chrome.tsx` ("Decide it in Approvals ›") and `ApprovalsPage.tsx` (the other-period link): each link takes itself away as it is pressed; what comes in its place is asked by the rule of Step 2 (a second tap there presses nothing that came).
2. `cellring.ts`: a request's cell still being looked for on the grid is given up as soon as the grid is asked for another day, so an older look never moves the page (D1231, D1449).

## Step 7. The last fix: a line waits when what it would decide changes (D4799, D4794, D4416). NOT BUILT
What the readers found, each pressed on the running app but 5: an Undo makes Ranger's 18 Mar 18–19 Mar where it stands, and a quick Approve approves both; a PC window is widened till Approve stands where Refuse was; "Approve all" asking, the calendar opened and closed, and one more tap approves everything. One cause: a line's corner is remembered, not its buttons' places nor what they would decide.
1. **What it would decide.** Each line wears a mark of it (`coverage` of that one line: whose, the period and squadron, every request in it with its dates, kind, half and papers), and `look()` keeps the mark beside the place. Another mark than when last looked at: the line has not stood, wherever it lies. The line's React key stays, for the slide and the keyboard's place. A redraw that changes none of it changes nothing.
2. **Where each button stands.** Approve and Refuse are looked at as the line is, each by its own place on the screen and in what scrolls: one that moved inside a still line waits by itself; a line that moved waits whole.
3. **The calendar gone counts as another list:** the remembered places are let go, so every line waits, as D4794's reading 2 says, however it closed.
4. **"Approve all" forgets its first tap at a press anywhere else (D4416):** any tap, click or key press that presses something other than itself, on the page or off it, a refused one too. A scroll, a drag that scrolls and Tab do not count. So opening "Pick dates…" ends it. Its look and words stay as they are ([ASK-TWICE-AMBER]).
5. **A press ends on the button it went down on, for the same decision:** begun on one decision button and delivered to another, or held (a finger, a mouse, Space) while its line's mark changes, it does nothing. (No presses known for the first; the second is a mouse held through an Undo by the keys.)
6. **Small, deciding nothing.** Space and Shift+Space count as his scroll keys when no button, link or box has the keys. The line an Undo brought back while the calendar was up is remembered until the calendar closes, not only while its outline lasts. `pickhold.ts` measures the calendar after it has taken the old room away, never across it.
7. **Two more windows closed over Approvals (D4795):** the earned-leave questions (opened from the bell; `OilDayList.tsx`) and the document viewer's own small Close: a small button counts whole, as Step 4.1 has it. Seen first on the running app; if a second tap cannot reach a line there, say so and build nothing for it.
8. **Speed:** no measure on a scroll; a press on a list of 60 lines costs no more than a frame on a slowed phone, measured before and after.
9. **Commits apart,** so an unsafe part can be held back alone: 1, 2 and 5; 3 and 4; 6; 7.
10. **Tests that will ask something else, each named to him (D4503):** the `pickdates` cases with "Approve all" asking while the calendar is up, or keeping its first tap past another press (D4416). Beside them: `apprmotion.ts` hangs its key listener by name again (`ui/escape-rollcall.test.ts`); why `approvals-bar-pick.test.tsx` failed on GitHub's slower machine is found, not guessed.
Not done, no presses known, filed: the device's clock put FORWARD in the first moment ends a wait early.

## Proof
Each step red before it was built, in the unit files `pickdates`, `latetap-comes`, `justopened`, `todayring`, `ui/apprstood`, and on a phone in a real browser (`e2e/leavewar.spec.ts`, `e2e/doubletap-more-leavewar.spec.ts`), Step 1 on a PC too, the calendar's place on the screen measured. Then GitHub's full check, two Astras and a fresh Opus on the fix alone, and two walks in Claude's cloud. Step 7: the three presses above and each of 1 to 7 red first, 1 to 4 in a real browser too, on a phone and a PC; each part broken on purpose and seen red.
