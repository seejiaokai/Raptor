Model: Fable 5.2 (claude-fable-5-2) — fresh, blind scenario designer. Read: the brief, commit 67db5e7e4's change under raptor-port/src, and the call sites of the card. No file changed.

# Walk scenarios — his D3224 (jumps let go of ticks) and D3225 (a press off a question card is its Cancel)

Devices: **D** = desktop at 1536 wide (Chromium, mouse); **P** = his iPhone's size in WebKit (finger). Sign in as the admin unless a line says the member. "Nothing pressed" always means: look at the thing under the press AND at every other place that would show it (the sheet's line, the grid cell, the list, Undo's state) — and reload once per group to prove nothing was saved.

Every scenario that closes a card by a press off it also checks three things, called **the three** below:
(a) the card is gone and the window or sheet it stood in is still up, just as Cancel leaves it;
(b) the thing under the press did nothing — not pressed, not focused, not opened, not dragged, nothing saved, Undo not newly lit;
(c) the very next press, on the same spot, is an ordinary press and works first time.

---

## Part 1 — D3225, the card on the Leave War posting sheets

**1. MUST · D and P · posting sheet, "Delete <name>?" from the Delete chip — tap on SANS (the case the reading is about)**
State: Leave War, a man posted out (outcome Archived) on a date; open his cell so the posting sheet shows.
Presses: Delete chip → card "Delete <name>?". Press the SANS chip (not under the card).
Expected: the card goes; SANS is not picked; the line still reads "On <date>: archived."; the three. Then press SANS again: now it is picked and saved. Reload between: the first press saved nothing.

**2. MUST · D and P · same sheet — each other control in turn**
With the card up, one at a time (card raised afresh each time): the Archived chip (the lit one), another unlit chip, the Delete chip itself (the control the card hangs from), the "PO from" date box, the sheet's own close control, the sheet's empty space, the card's own words.
Expected: every press off the card closes the card only (the Delete chip pressed again does NOT ask again and does not delete; the date box does not open its calendar; the sheet does not close). A press on the card's words keeps it up. The three each time.

**3. MUST · P · same sheet — tap on the dimmed area outside the sheet**
Presses: card up → tap the dimmed page behind the sheet.
Expected: card goes, the sheet STAYS (before the change this tap would close the sheet). A second tap there closes the sheet as usual. Nothing deleted.

**4. MUST · D · same — click the dimmed area / the grid behind**
As 3 with the mouse; also click a grid cell of another person behind the sheet if one is reachable.
Expected: card only; the sheet stays on the same man; no other cell opens or is selected.

**5. MUST · D and P · "Delete <name> now?" raised by the DATE (the second card on the same sheet)**
State: a man whose outcome is Delete with a future date. Presses: in "PO from" pick a date that deletes him at once → card "Delete <name> now?" hanging from the date box.
(a) press off it on the sheet's empty space; (b) raise again, press a chip; (c) raise again, press the date box itself; (d) raise again, press the dimmed area.
Expected each time: card goes, the date box shows the date that stood BEFORE the pick (not the new one), he is not deleted, the chip pressed is not saved, the sheet stays. Reload: the old date stands.

**6. MUST · D and P · the date card raised FROM the open calendar**
The press that picks the date is itself a press on the date box's calendar. Check the picking press does not at once close the card it raises (card must be up and steady after the pick, on a finger and on a mouse), and that the calendar has closed. Then a press off closes it as 5.

**7. MUST · D and P · the member-picker's "Post out" card ("Delete <name>?" from the Post out button)**
State: Leave War, open a person's sheet with the post-out part showing; outcome Delete chosen, a date set. Presses: Post out → card. Then press off it on: (a) another outcome chip, (b) the date, (c) the notes/words box, (d) the Post out button itself, (e) another tab or part of the sheet, (f) the dimmed area.
Expected: card only each time; Delete is still the chosen outcome ("the choice that raised it still picked"), the date unchanged, nothing typed lost from the words box, the box NOT focused by the press (on the phone no keyboard rises), no posting saved; the three.

**8. MUST · D and P · the several-people sheet's card ("Delete <names>?")**
State: Leave War, select two or more people (long-press/drag select on P, the desktop way on D) so the selection sheet shows; post-out outcome Delete; press its Post out → card.
Presses off: (a) the sheet's body, (b) another outcome chip, (c) a grid cell behind the sheet, (d) another person's name in the grid, (e) the dimmed area if there is one.
Expected: card only; the SELECTION is unchanged (same people still selected, the sheet's count the same), Delete still chosen, nobody deleted.

**9. MUST · P · several-people sheet — a long press or a drag-select begun off the card on the grid**
With the card of 8 up: long-press a grid cell behind and drag across cells as if selecting; lift.
Expected: card goes; selection unchanged; no selection drag started. THEN (the important half): an ordinary tap on a cell, an ordinary long-press select and an ordinary scroll of the grid all behave normally — nothing is stuck "mid-drag", no cell stays highlighted, the first tap after is not ignored.

**10. MUST · P · a posting sheet — drag the sheet's handle down with the card up**
Presses: card up → put a finger on the sheet's grab handle and swipe down.
Expected: card goes; the sheet does not slide or close on that swipe and is not left half-way; a second swipe closes it as usual.

**11. MUST · P · scroll begun off the card**
On a sheet tall enough to scroll (or the grid behind): card up → finger down off the card and swipe to scroll.
Expected (the build's intent — record what happens): the card goes and the page/sheet scrolls with the finger; nothing under the finger's start is pressed; afterwards the first tap works. Also: a scroll with the finger starting ON the card — card stays, record whether it scrolls.

**12. SHOULD · D · mouse wheel and scrollbar**
(a) wheel over the sheet with the card up: the card stays up and stays hanging from its control as the content moves (no press happened). (b) drag the scrollbar: card goes, the scroll works, and the first click afterwards — made at once, within half a second — is ordinary.

**13. MUST · P · a second finger**
(a) one finger resting ON the card, second finger taps a chip off it: record — the brief's build ignores it (card stays, chip not… check the chip is NOT pressed and saved). (b) one finger down off the card (card goes), second finger taps a chip while the first is still down: the chip must not be pressed. (c) two-finger pinch starting off the card: card goes, nothing pressed, page not left zoomed oddly.

**14. MUST · D and P · Escape, and Escape after a press off**
(a) card up → Escape: card goes as Cancel, sheet stays; Escape again closes the sheet. (b) card up → press off it → Escape: the sheet closes on this ONE Escape (the card must not still be "there" to the sheet). (c) card up → press off → press Delete chip → card asks again, normally.

**15. MUST · D · the keyboard is not a press off the card**
Card up (its Cancel holds the keyboard). Tab to another control of the sheet (say SANS) and press Enter / Space.
Expected: as before the change — record exactly: the chip is pressed by the keyboard (and per the sheet's rule the armed Delete goes and SANS is saved). Then check the card's own keys: Enter on Cancel cancels, Enter on Delete deletes.

**16. MUST · D · where the keyboard is after a press off**
Card up → click empty space → without touching the mouse press Enter (and separately Space).
Expected: record it. Likely the keyboard is back on the Delete chip and Enter asks "Delete <name>?" again — it must never DELETE, and never press the thing that was clicked.

**17. MUST · D and P · Delete really still deletes, Cancel really still cancels**
After several press-off closes on one sheet: raise the card, press its Delete — he is deleted (the outcome line and the grid say so); Undo brings him back; raise again, Cancel — nothing. Proves the swallowing never eats a press ON the card, including the first press on it straight after a press off.

**18. MUST · D and P · Undo after**
(a) card up → press off → the top bar's Undo is exactly as it was before the card (no new step). (b) card up, press directly on the top bar's Undo button (if it can be reached with the sheet up): card only, nothing undone. (c) after a real Delete from the card, Undo restores; then raise the card again and press off — still fine.

**19. MUST · D · double-click off the card**
Card up → double-click a chip (SANS).
Expected: record it — the first click closes the card; the build treats the second as a new press, so SANS may be pressed and SAVED by one double-click. Put the picture to him: is that "presses nothing"? Same on P with a quick double tap.

**20. MUST · D and P · double-click / double tap ON the Delete chip (the control that raises it)**
Expected: record it — the first raises the card, the second is a press off it and closes it at once (the card flashes). Never a delete. On P check a slow, heavy thumb tap does not do this by itself.

**21. SHOULD · D · press that starts on the card and ends off it, and the reverse**
(a) mouse down on the card's Cancel, drag off, release over SANS: nothing pressed, card as it was (or cancelled — record), SANS not saved. (b) mouse down on SANS, drag onto the place the card's Delete stood, release: card went at the press; NOT deleted.

**22. SHOULD · D · right-click and middle-click off the card**
Expected: card goes; no browser menu on that right-click; nothing pressed; the next right-click is ordinary.

**23. SHOULD · P · long press off the card on words or a chip**
Hold a finger a full second on a chip, then lift. Expected: card goes at touch; no chip pressed on lift; no text-selection bubble left; next tap ordinary.

**24. SHOULD · P · a tap just outside the card's edge (2–4 px), each side**
WebKit moves a near-miss tap to the nearest thing that answers. Expected: it either counts as on the card (stays) or off it (goes) — never presses the card's Delete, never presses the chip under/near it.

**25. MUST · P · the card over a chip (it hangs over SANS on a phone)**
Tap the visible sliver of a chip the card partly covers; tap the card's own words where the chip lies beneath.
Expected: sliver = off the card → card only, chip not saved; words = on the card → nothing at all (the earlier WebKit fault must not have come back).

**26. SHOULD · D and P · the page turned or resized with the card up**
Rotate the phone / resize the desktop window with the card up, then press off. Expected: card follows its control, press off still closes it, nothing stuck.

---

## Part 2 — D3225, the cards in the input window (a card in a window over the page)

**27. MUST · D and P · "Delete this input for all N people?" — presses inside the window**
State: Inputs, an input shared by 3 people, opened; Delete pressed → card. Press off it on: the window's Save, its ✕, a date box, the type picker, a person chip's remove ✕, the notes box, the Delete button itself.
Expected each: card only; nothing saved, nobody removed, the window stays open, no "unsaved changes" question raised by the ✕ press, notes box not focused. The three. Then Keep / Delete from the card still work.

**28. MUST · D · same card — presses on the page BEHIND the window**
Press off on: another input's card in the list behind, a calendar day, the top bar's tabs (Sched / Inputs / Admin), the bell, the gear.
Expected: card only; the page does not change, no other input opens, no "Open the other input and lose them?" card appears, the window does not jump behind or in front.

**29. MUST · D · same card — the window's title bar (a drag begun off the card)**
Press on the title bar and drag. Expected: card goes; the window does NOT move on that drag and is not left "stuck to the mouse" afterwards (move the mouse without a button: the window must stay put); the next drag moves it normally.

**30. MUST · D and P · "Take yourself out of this input?" (the member's card)**
State: sign in as the member; an input he shares with others; open it → "Take me out" control → card. Press off on Save, ✕, the page behind, the dimmed area on P.
Expected: card only; he is still in the input ("stays for the other N people" untouched); window open. Then "Take me out" from the card still works and Undo puts him back.

**31. MUST · D and P · the ✕ card "This input has unsaved changes. Close it and lose them?"**
State: open an input, change a field, press the window's ✕ → card under the ✕. Press off on: (a) a field of the form, (b) Save, (c) the ✕ itself, (d) the page behind, (e) the dimmed area (P).
Expected: card goes as "Keep editing"; the window stays with the unsaved change still in it; (a) the field is NOT focused by that press (record: he must press twice to type — show him); (b) NOT saved; (c) the card does not come straight back; (d) nothing behind pressed. The three.

**32. MUST · D · the ✕ card raised by Escape, then a press off**
Same state; Escape raises the card (focus is in a text field). Press off into that same text field.
Expected: card goes, the typed text intact, caret/keyboard — record where it is; typing right after must not be lost into nowhere. Then Escape again raises the card again; Escape with the card up answers "Keep editing".

**33. MUST · D and P · "Open the other input and lose them?" (a card drawn into another window / the page)**
State: an input open with an unsaved change; on the page behind (D) or the opened day in front (P) press ANOTHER input's card → the question hangs from that card, over everything.
Press off on: (a) the input window's form, (b) its Save, (c) the same other card again, (d) a third input's card, (e) empty page, (f) on P the opened day's own close / the dimmed area.
Expected: card goes as "Keep editing"; the first input still open with its unsaved change; (c) and (d) do NOT open or re-ask on that press; (f) the opened day stays open (it would normally close on a press outside). The three — and on the next press of the other card the question asks again, and "Discard and open" then opens the right input.

**34. MUST · D · the same question from "+ new input"**
Unsaved change in the window → press the page's new-input control → "Open a new input and lose them?". Press off on the page. Expected: as 33; no blank input opened.

**35. MUST · D and P · the opened day's Delete-key question (D), and its phone twin if there is one**
State: Inputs calendar, open a day with several inputs; put the keyboard on one line and press Delete → card "Delete this input?" (also the shared forms: "Delete this input for all N people?", and as the member "Take yourself out of this input?").
Press off on: another line of the same day, the same line, the day's close control, a calendar day behind, the dimmed area.
Expected: card only; no input opened by the press on a line; the day stays open; nothing deleted. Then Delete key again asks again; Escape with the card up answers Keep and the day stays.

**36. MUST · D · TWO cards up at once (reachable by keyboard) — the case I rank first**
(a) Input window open with "Delete this input for all N people?" up; without the mouse, move the keyboard to a line of the opened day and press Delete → the day's "Delete this input?" is up too. Now click the day card's own **Delete** (and, afresh, its **Keep**).
(b) Input window with "Take yourself out?" (or the ✕ card) up; with the keyboard open another input from the day behind so "Open the other input and lose them?" is up too; click **Discard and open**.
Expected: the button clicked answers ITS card on the first click. Feared: each card treats a press on the other as a press off itself — both close and the button's press is swallowed, so Delete / Discard does nothing. Record what happens to each card.

**37. MUST · D · a card up, and one of the window's other questions on screen**
The input window has other questions that are not hanging cards (the document, medical, OIL and up-chit confirmations). Bring one up by keyboard where possible while a hanging card is up (or the reverse: the confirmation up, then a card), and press that confirmation's buttons.
Expected: its buttons work on the first press; if the press only closes the card, record it and show him.

**38. MUST · P · the input window on a phone — card up, tap the dimmed area / swipe the sheet**
For the Delete card and the ✕ card: tap outside the sheet; swipe its handle.
Expected: card only; the sheet stays with its contents; not half-dragged.

**39. SHOULD · D · two windows — the card's window and another floating window**
Input window with a card up, a second floating window open (a document viewer or the opened day). Click the second window's body, then its title bar.
Expected: card only; record whether the second window comes forward on that click (it should not move or act); the next click behaves normally and nothing is left in front of the wrong window.

**40. SHOULD · D · a menu or popup open at the same time as a card**
Try to have a click-open popup up with a card (keyboard: open the type picker or a date box's calendar, then raise the ✕ card with Escape or the reverse). Click off both.
Expected: record — the card goes; if the popup stays open on that click (its own "press outside closes me" never heard the press), the next click must close it; no popup may be left that can never be closed.

**41. SHOULD · D · the card's control scrolls away or disappears**
(a) Scroll the window's form with the wheel so the Delete button leaves view: the card follows or stays sensible; a press off still closes it. (b) "Open the other input?" up, then (keyboard) change the calendar month so the card it hangs from is gone: the question goes by itself; the next press anywhere is an ordinary press, not swallowed.

**42. MUST · D and P · squadron picked / page changed under a card**
With a card up, a press on the squadron picker or a top-bar tab: card only, the squadron and page unchanged. Then change squadron properly and check no stale card or dead first-press is left on the new page.

**43. MUST · D and P · after a card is answered by its BUTTON, the next press anywhere is ordinary**
Cancel by button → immediately (within half a second) press SANS: it is pressed and saved first time. Same after Delete by button, after Escape. Proves nothing swallows a press when the card closed any other way.

**44. MUST · P · quick tap-tap: off the card, then at once on a control (under 0.4 s apart)**
Card up → tap empty space → immediately tap SANS.
Expected: first closes the card, second presses SANS — never both swallowed, never the first one "arriving late" on SANS. Repeat 5 times at different speeds.

**45. SHOULD · D · press off, release outside the browser window**
Card up → mouse down on empty space, drag out of the browser, release there. Come back and (a) press Enter on a focused control, (b) click a chip.
Expected: both work first time — a keyboard Enter must not be swallowed because the first press never "finished".

**46. SHOULD · P · text field off the card**
Card up in a sheet with a text box (the picker's words box, the input window's notes): tap the box. Expected: card only, no keyboard rises, no zoom; the second tap focuses it and the keyboard rises normally.

**47. MUST · D and P · roll-call pin — every card looks and acts alike**
One row per card, on each device, with a picture of the card up and of the screen after a press off: posting sheet "Delete <name>?", posting sheet "Delete <name> now?", picker "Delete <name>?", several-people "Delete <names>?", input window "Delete this input for all N people?", "Take yourself out of this input?", "Open the other input and lose them?", ✕ "Close it and lose them?", opened day's Delete-key question (its three wordings). No blank cell. Also look for any OTHER question in the app that hangs from a control but was not given this behaviour (Admin → Users' deletes and restores, Quals, the Tracker, the schedule's own asks) — list each as "has it / not a hanging card, because… / MISSING".

---

## Part 3 — D3224, the jumps under Users and the Filter's ticks (desktop; the phone pinned)

World to set up through the app: one squadron with several People (both Pilots and WSOs), exactly one man Outgoing (say a Pilot), exactly one Incoming (say a WSO), and under "From other squadrons" one named man plus one "View only" man of different seats. A second world later with two men in Outgoing of different seats.

**48. MUST · D · the ticks hide the whole group → they go**
On Users tick Filter → Seat: WSOs (hides the one Outgoing Pilot; Outgoing reads "Nobody matches."). Open Admin → Squadrons. Press the jump **Outgoing**.
Expected: Users opens at Outgoing, the man is listed, Filter is no longer lit, the search box empty, Outgoing's jump is the lit one. Open Filter: no tick anywhere. Repeat for **Incoming** (tick Pilots) and for each other Admin page as the starting page (Display, Logic, Data, … every page in the left column) — at least one press from each.

**49. MUST · D · the ticks hide nobody there → they stay**
Tick Seat: Pilots (the Outgoing man's own). From Squadrons press Outgoing.
Expected: Users at Outgoing, the man listed, Filter still lit with Pilots ticked; People still filtered by it.

**50. MUST · D · the ticks hide only SOME of the group → they stay (the reading to show him)**
(a) Tick WSOs; from Squadrons press **People**: Users at People, Filter still lit, only WSOs listed. (b) second world, two Outgoing men of different seats, tick one seat; press Outgoing: the tick stays, one man listed. Picture both for him.

**51. MUST · D · "From other squadrons" counts its "View only" with it**
(a) a tick that hides the named man but keeps the View-only man → press the jump: ticks STAY, the block shows the View-only man. (b) a tick that hides both → ticks GO, both listed. (c) a tick that hides only the View-only man → stay. Check where the page lands in (a): it must not land on an empty "Nobody matches." heading with the kept man out of sight.

**52. MUST · D · every kind of tick, and ticks together — all go, not only the guilty one**
The Filter has three families (seat, category, role). (a) hide Outgoing by a category tick alone; by a role tick alone → go. (b) tick Seat: Pilots (harmless to Outgoing) AND a category that hides him → press Outgoing: record — the build lets go of EVERY tick, the harmless one too (as the bell does). Show him.

**53. MUST · D · the search and the ticks together**
(a) search typed that hides everyone + a tick that hides nobody in Outgoing → from Squadrons press Outgoing: search cleared, tick stays, man listed. (b) search typed that matches the Outgoing man + a tick that hides him → search cleared AND ticks go. (c) search that hides him, tick that hides only some of People → press People: search cleared, tick stays.

**54. MUST · D · on Users itself a jump never touches the ticks**
On Users with the hiding tick: press Outgoing, People, each jump. Expected: Filter stays lit; Outgoing reads "Nobody matches." (its jump — record whether it is grey or live, and that pressing it changes no tick and clears no search).

**55. MUST · D · the order matters: leave Users, come back by the Users heading, not a jump**
Hiding tick on → Squadrons → press "Users" itself in the left column (not a jump). Expected: ticks untouched (only a jump lets go). Then → Squadrons → jump Outgoing: go.

**56. MUST · D · a group with nobody in it at all keeps the ticks**
World with no Incoming at all: is there an Incoming jump on another page? (It should have none.) With "From other squadrons" empty (count 0) and any tick on → press its jump from Squadrons: ticks stay; Users opens at the block's place. People with every person hidden by ticks (tick a seat nobody holds, if possible) → press People: ticks go.

**57. MUST · D · after the ticks went — what he sees and what is left behind**
After 48: (a) is anything said about the ticks going (the "Showing…" line, a note)? Record the words or their absence for him. (b) go to Squadrons and back by the Users heading: ticks stay gone (not restored). (c) reload: record whether the Filter is as left. (d) press Undo in the top bar: it must not "undo" anything unrelated, nor put the ticks back unasked.

**58. MUST · D · jump by keyboard, and jump twice**
(a) from Squadrons, Tab to the Outgoing jump and press Enter with the hiding tick: same as 48, and the keyboard lands where a keyboard jump normally lands. (b) press Outgoing from Squadrons (ticks go), tick again on Users, back to Squadrons, press Incoming: judged afresh against Incoming.

**59. MUST · D · another squadron's page, a folded group, a long list**
(a) an admin of two squadrons: ticks set while looking at squadron A; pick squadron B on another Admin page, press a jump: the ticks are judged against the squadron now shown (B's group), and the page that opens is B's. (b) the group's fold shut before leaving Users, ticks hiding it → jump: ticks go AND the group opens showing its people. (c) People long enough to run to a second page of the list, a tick that hides everyone on page 1 only (if the list can do that): press People — ticks stay (some of the group still match), and the page lands on people, not on an empty first page.

**60. MUST · P, and D narrowed · the phone is untouched**
P: the row of four jumps shows only on Users; with a hiding tick press each jump: ticks never go, search not cleared by it. Other Admin pages on the phone show no jumps. D: narrow the window until the left column's jumps go, set a hiding tick, widen on another Admin page, press a jump: behaves as 48 (no stale view from the narrow state).

---

## The cases I think the builder most likely got wrong — ranked

1. **Two question cards up at once (scenario 36).** Each card listens for "a press off ME". A press on card B's button is a press off card A, so A closes and swallows the press — B's "Delete" / "Discard and open" does nothing on the first click (and B may close too). The tests only ever have one card. Reachable by keyboard today (Delete key on the opened day while the input window's card is up; another input opened by Enter).

2. **A double-click or double tap off the card presses the control after all (19, 20, 44).** Only the first press is swallowed; the second click of a double-click is "a new press", so a double-click on SANS closes the card AND saves SANS — the very thing the reading says cannot happen. The same rule makes a double-click on the Delete chip flash the card open and shut.

3. **Leave War's own finger tracking half-hears the press (9, 8, 10).** The grid's selection code listens on the window too, and was listening first, so it hears the finger go DOWN on a cell but the card swallows what follows for everything on the page — a long-press select or sheet-handle drag begun off the card may be left half-started: a cell stuck highlighted, the first tap afterwards ignored, the sheet half-dragged.

4. **The press that focuses nothing (31, 32, 46, 16).** Swallowing the mouse-down means a tap on a text field closes the card but puts no caret there; after the ✕ card ("Keep editing") he must tap the field twice, and the keyboard may be left on the ✕ or Delete control, where Enter asks again. Worth a picture for him because it is the everyday path: ✕ by mistake → tap back into the form.

5. **Other "press outside closes me" things no longer hear the press (3, 33f, 40).** Sheets, the opened day and click-open popups never see a swallowed press. Intended for the sheet the card stands in — but a popup open beside a card stays open, and on the phone the opened day in front of the input window now takes two taps to leave. Also the app's note of "the last thing pressed" (which the "Open the other input?" card hangs from) is not updated by a swallowed press, so a question raised by keyboard right after may hang from the wrong place (41b, 33c).

6. **The swallow outliving its press (45, 12b, 11, 44).** The rest of the press is eaten until a click arrives, 0.4 s after the finger lifts, or the next press. A press released outside the browser, a scrollbar drag, or a scroll leaves it armed: a keyboard Enter (which arrives as a click with no press) in that gap is eaten; on the phone a very quick second tap rides the edge of the 0.4 s.

7. **The date card's Cancel on the posting sheet (5, 6).** A press off must put the DATE back, not only close the card — and the picking press itself (made in the calendar) must not count as a press off the card it raises. The date path has no test in this change.

8. **D3224: all ticks go, and what "everyone" is measured on (52b, 51, 59, 53).** One hiding tick lets go of every tick, harmless ones too; "From other squadrons" is judged with "View only" inside it, so the block can open on an empty named list with the ticks kept; the judgement is made on the squadron and view held at the moment of the press (a squadron just changed on another page, a paged People list) — the places a stale or partial read would show.

9. **D3224: only a jump lets go, silently (55, 57).** Coming back by the Users heading keeps the hiding ticks, a jump drops them, and nothing on screen says ticks were dropped — he may read a full list as "the Filter is broken". A wording question for him rather than a fault.

10. **Right-click, pen, second finger (13, 22).** A second finger is ignored on purpose; with one finger resting on the card a second finger can still press a chip off it and save.

Counts: 60 scenarios — 49 MUST, 11 SHOULD.
