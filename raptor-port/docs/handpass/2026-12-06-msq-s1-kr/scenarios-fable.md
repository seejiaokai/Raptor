SCENARIO LIST — KR-3 / KR-4 of the guard rail (D2825), FULL check — designer: fresh Fable, blind

THREE THINGS THE HOST MUST KNOW FIRST

A. The copy I was given (D:/rr/a300-scen) holds KR-3 only. Its list of converted doors names the pick and the two view switches and no other; its bell, page-door, Undo and OIL-card tests still read "refused" for an open window. So scenarios 3, 4, 5, 6, 12-16, 19-21, 27-29 are written from the brief and the plan (§5), not from code I could read. Before the walk, confirm the build walked really has KR-4 in it; on a KR-3-only build those scenarios would all "fail" for the wrong reason.

B. Words I could not confirm. The Retry note's endings exist for: a pick ("…then pick 149."), the switch ("…then switch to the member view." / "…then switch back to the admin view."), a bell line ("…then press this line again."), the lit bell ("…then press the bell again."), Undo ("…then press Undo again."). No ending is in the copy for the page door, the OIL list's card or Redo. The walker records the exact words shown at those three; the host sets them against his rulings (D2627 A13, A18) — a wording nobody ruled is a question for him, not a pass.

C. Set-up facts every walker needs. Three squadrons 142, 149, 150 (D2630). Give Hunter Plan of 149 through Admin → Users (by a master admin or 149's admin) and assert the row's line shows it before going on. Bell lines of another squadron are made by a second person acting in the same tab in turn (sign out, sign in, file, sign out) — never by code (D2955). "?savefail" is added to the address of that one tab only (D1666); in that tab the first real save raises "Not saved". Each "nothing stored" check is done by reopening the record AND by picking the other squadron and looking there too (the fault this build guards is words landing in the next squadron).

Field order in each scenario: WHO / SIZE — SET-UP — DOOR — EXPECTED — RULINGS — REAL iPHONE — UNIT COVER.

================ GROUP 1 — the data-in-the-wrong-squadron risks (walk these first) ================

1. Duty templates time, box still focused, pick by the bar
WHO/SIZE: Saber (ad / a), desktop; repeat in a WebKit browser.
SET-UP: 142, Edit Schedule → Duty templates. Note one template's start time on 142; pick 149, note the same template's time there; back to 142. Open Duty templates, click into the time box, type a new time, do NOT click away, do not press Tab.
DOOR: top bar "Schedules" → 149.
EXPECTED: one press goes through; 149 in view, number flashes twice; Duty templates gone; no note. Open Duty templates on 149: its time unchanged. Pick 142, open Duty templates: the new time is there.
RULINGS: D2838, D2825; plan §5 6a.
REAL iPHONE: yes — Safari's buttons take no focus, so the pick does not blur the box by itself; only his phone proves the time is saved on 142 and not lost or put on 149.
UNIT COVER: the closing's blur is unit-tested, but in a test browser with no real focus (lesson 36) — the walk is needed.

2. The same, on the phone, through the ☰ menu, keyboard up
WHO/SIZE: Saber, 402 × 874.
SET-UP: as 1; the keyboard is up on the time box.
DOOR: ☰ → the squadron list → 149.
EXPECTED: as 1; the ☰ menu stays open after the pick (D2382–D2384) and the number's flash comes after it closes; keyboard gone; nothing of Duty templates left behind the menu.
RULINGS: D2838, D2825, D2620.
REAL iPHONE: yes (keyboard, focus, the flash's timing).
UNIT COVER: little.

3. A plan's name half typed, a bell line of 149 pressed
WHO/SIZE: Hunter (Plan of 149), desktop.
SET-UP: a 149 person files an input (in turn, same tab) so a 149 line stands unread in Hunter's bell. Hunter on 142, Edit Schedule → Plans, renames a saved plan: types "Night wave B", box still focused.
DOOR: the bell → the 149 line.
EXPECTED: through in one press: 149 in view, the line's input open on 149, the line read; Plans closed; no note. Back on 142, Plans: the plan is named "Night wave B". 149's Plans: no plan of that name.
RULINGS: D2838, D2825, D2627 A19.
REAL iPHONE: the focus order of the name box (plan §8.3).
UNIT COVER: the name's keeping is unit-tested at the closing step; not through the bell door on screen.

4. A plan's name the box refuses (empty, or a name already used), then a pick
WHO/SIZE: Saber, desktop and phone.
SET-UP: Plans on 142, clear a plan's name (or type another plan's exact name), box focused.
DOOR: pick 150.
EXPECTED: through; no warning toast about the name, no sheet held open; 150 in view. Back on 142 the plan keeps its old name.
RULINGS: D2825, plan §3 (a refused value dropped silently).
REAL iPHONE: no.
UNIT COVER: well covered (the event-presets and plan-name cases) — one desktop pass is enough.

5. An Inputs calendar note typed, the view switch pressed
WHO/SIZE: Saber, desktop; phone.
SET-UP: 142, Inputs → calendar → open a day → "+ Note", type "Runway works", pass to the people picker (do not finish), or leave the note box focused.
DOOR: the name badge (to the member view).
EXPECTED: member view of 142, the day window gone, no note. Back to the admin view, open that day: the note "Runway works" is there, with no people; nothing ticked from the picker. Pick 149, same date: no such note.
RULINGS: D2838, D2825, plan §3 `inputsday` row (Q4's reading — record what is seen; the keeping is the planner's reading, D2838 names "a calendar note").
REAL iPHONE: the box focused under the keyboard.
UNIT COVER: partial.

6. A Leave War window that keeps its words, then a pick (words must land in 142's war only)
WHO/SIZE: Hunter (Plan of 149), desktop and phone.
SET-UP: 142's Leave War, open a person's window / a bid's day list, type leave remarks "Wedding 14th" (a box that keeps its words when the window is closed), leave it open.
DOOR: pick 149 (bar; phone: ☰).
EXPECTED: through, the sheet gone with no held band drawn, 149's Leave War (or the page offered) in view, no note. Open the same kind of window on 149: no "Wedding 14th". Back on 142, reopen: the remarks are there.
RULINGS: D2825, D2838, D1339 (keep the words), plan §5 6c, §14 risk 2.
REAL iPHONE: the sheet's closing with the keyboard up.
UNIT COVER: the loop is unit-tested; the screen (no band, no flash of the sheet over 149) is the walk's.

7. A Leave War window that drops (a Save-button form), same door
WHO/SIZE: Saber, desktop.
SET-UP: 142's Leave War → Rename (or Required figures, or "New leave war"): change ONE box, do not Save.
DOOR: pick 149; then again with the name badge.
EXPECTED: through, sheet gone, no note; back on 142 the name / figure is as before.
RULINGS: D2825. (With two or more boxes changed it is also dropped silently for now — D3349 not built; note it, not a fault.)
UNIT COVER: good; walk once.

8. A save the closing starts, made to fail
WHO/SIZE: Saber, desktop and phone, tab opened with ?savefail.
SET-UP: in that tab make no change yet (no "Not saved" band showing — assert that). 142, Duty templates, type a new time, box focused.
DOOR: pick 149.
EXPECTED: refused: 142 still in view, no flash of the number; the grey note "Blocked: press Retry to save your changes, then pick 149." by the picker (at the foot from ☰ on the phone, never over Retry or the band); the "Not saved" band with Retry showing; Duty templates is closed (what closed stays closed). Press Retry: refused again while the switch is on, the note's words still true. The pick pressed again: refused again.
RULINGS: D2838, D2594, D2627 A13–A15; plan §5 step 7.
REAL iPHONE: where the note stands against the band and the keyboard's leaving.
UNIT COVER: the logic is covered; the note's place and the closed window beside the band are the walk's. That the time is "in the Retry" cannot be shown in a savefail tab — the unit test carries it.

================ GROUP 2 — every door × an Input window with words typed ================

9. Pick by the bar, Input window with words
WHO/SIZE: Saber, desktop.
SET-UP: 142, Inputs → "+ Input", pick a person, type remarks "Dentist" (one box only beyond the person? — fill person and remarks; note D3349: dropped silently for now), attach nothing.
DOOR: "Schedules" → 150.
EXPECTED: through at once, window gone, no "Close it and lose them?" question, no note, no held band, no role chip; 150's Inputs list has no "Dentist"; back on 142 none either; "+ Input" opens empty.
RULINGS: D2825, D2836.
UNIT COVER: very well covered — the walk adds the look only; one pass, with picture.

10. Pick by ☰ on the phone, Input window open
WHO/SIZE: Saber, 402 × 874.
SET-UP: as 9, the keyboard up in remarks.
DOOR: ☰ → 149.
EXPECTED: as 9; the menu stays open; the window is gone behind it, not fading over 149's page; number flashes after the menu closes; the page is not left scrolled or raised for a keyboard that has gone.
RULINGS: D2825, D2382, D2620; plan §8.3.
REAL iPHONE: yes — keyboard, the page's height after it, the fades.
UNIT COVER: logic only.

11. "Edit on 142 →" with an Input window left open on Inputs
WHO/SIZE: Hunter (Plan of 149), desktop; phone.
SET-UP: Hunter on 149, Inputs → "+ Input", words typed; go to Admin → Users by the page tab (if the tab itself closes the window, record that and instead type into a Users row: a 142 man's short row under "From other squadrons" opened, its access line changed). Then the row's "Edit on 142 →".
DOOR: "Edit on 142 →".
EXPECTED: 142 in view on Admin → Users, that man's row open and ringed, his name in sight under the search; the 149 window / row gone; nothing of the access change stored (reopen on 149); no note.
RULINGS: D2825, D2652 N5, D3222.
UNIT COVER: partial (the pick door); the landing with open work is thin — walk it.

12. Name badge both ways, Input window open
WHO/SIZE: Saber, desktop.
SET-UP: 142 admin view, Input window with words. Press the badge. Then in the member view open "+ Input" for himself, type words, press the badge again.
DOOR: the name badge, each way.
EXPECTED: each press goes through, the window gone, no note, no chip, no band; nothing filed (member's own Inputs list, and the admin list).
RULINGS: D2825, D2403.
UNIT COVER: well covered — walk once.

13. ☰ "Switch to the member view" / "Back to the admin view"
WHO/SIZE: Saber, phone.
SET-UP: as 12, on the phone.
DOOR: ☰ → the switch line, each way.
EXPECTED: as 12; the ☰ menu closes at the switch; the keyboard gone.
RULINGS: D2825.
REAL iPHONE: the keyboard and menu closing together.
UNIT COVER: well covered.

14. The Input window's own "Back to the admin view" chip
WHO/SIZE: Saber, desktop and phone.
SET-UP: member view, open his own input from the Inputs list (the window shows the chip), type a change in remarks. Also have ALL AVAIL open beside it (desktop).
DOOR: the chip.
EXPECTED: admin view; the Input window is STILL open (the chip leaves its own window), now with the admin's controls; ALL AVAIL closed; what was typed — record whether the words stand or reset, and put it to the host (the ruling says only that the window stays). No note.
RULINGS: D2825, plan §5 table (the chip's skip).
UNIT COVER: partly; what the window shows after is the walk's.

15. A bell line of another squadron, Input window open
WHO/SIZE: Hunter (Plan of 149), desktop; phone.
SET-UP: a 149 line unread in his bell (as scenario 3). Hunter on 142, Input window with words.
DOOR: the 149 line.
EXPECTED: one press: 149 in view, the line's own input open on 149, the line read, the bell's list closed, the 142 window gone, no note. The window now open shows the 149 record, none of the 142 words. Close it; back on 142: nothing filed.
RULINGS: D2825, D2627 A11 (reversed for open work), A19.
REAL iPHONE: no.
UNIT COVER: the copy's tests still say refused — this is KR-4's; walk it.

16. The lit bell's tap that brings another squadron
WHO/SIZE: Hunter (Plan of 149), desktop and phone.
SET-UP: a person requests access to 149 (the sign-in card's "Request access", in turn) so Hunter's bell lights for it. Hunter on 142, Admin → Users, a man's row open with the role changed (one box), not saved.
DOOR: the lit bell.
EXPECTED: 149's Admin → Users, the request under "Waiting for access" in sight; the 142 row closed, the role unchanged (reopen on 142); no "row changed while it was open" note; no Blocked note.
RULINGS: D2825, D2627 A8 (reversed), D2325.
UNIT COVER: KR-4's — walk.

17. The bell's OIL tap and a holiday's line (they bring the squadron, then the OIL list)
WHO/SIZE: Hunter (Plan of 149) or the master admin, desktop.
SET-UP: 149 has a holiday whose OIL list is waiting (a holiday added on 149's Calendar over a planned day, so its bell line stands). Hunter on 142 with the Calendar open and "Every Monday" half filled.
DOOR: the holiday's bell line; second run: the bell's OIL tap.
EXPECTED: 149 in view first, then 149's OIL list for that day open; 142's Calendar and its form gone, nothing of the form stored on 142 or 149; no note.
RULINGS: D2825, D2621, D2627 A19, D2837.
UNIT COVER: KR-4's — walk.

18. The SANS reminder's line
WHO/SIZE: Saber with 149 picked (master admin) or Hunter on 149, desktop and phone.
SET-UP: the SANS reminder line of his own 142 stands in the bell. On 149, SANS calendar settings open with one box changed.
DOOR: the SANS reminder line.
EXPECTED: 142 in view, Inputs on its SANS tab at the reminder; the settings window gone, 149's SANS settings unchanged (reopen); no note.
RULINGS: D2825, D2654.
UNIT COVER: KR-4's.

19. The page door: Inputs pressed while 150 (view only) is picked
WHO/SIZE: Hunter (View of 150), desktop; phone via ☰.
SET-UP: Hunter picks 150 — only View-only Sched and Help are offered. Open ALL AVAIL and Insights on 150's schedule. (If any page tab of his own squadron is offered while 150 is picked, use it; otherwise the door is a bell line of his own input — scenario 20 — or "Check my quals" where shown.)
DOOR: the page tab / menu page he can only use on his own squadron.
EXPECTED: 142 comes into view on that page, the number flashes; ALL AVAIL and Insights closed; no note.
RULINGS: D2825, D2627 A18, D2381, D2596, D2597.
UNIT COVER: the landing is unit-tested; which control on screen is this door needs the walk — a control "MISSING" only after every door is tried.

20. The page door by a bell line of his own input, with open work on a squadron he plans
WHO/SIZE: Hunter (Plan of 149, View of 150), desktop.
SET-UP: Ranger… no — Hunter files his own input on 142; an admin of 142 changes it so a line of his own input stands in Hunter's bell. Hunter picks 149, opens 149's Leave War "Open for bidding" and changes one box.
DOOR: the line of his own 142 input.
EXPECTED: 142 in view, his input's window open; 149's sheet gone, nothing stored in 149's war (reopen); no note.
RULINGS: D2825, D2621, D2740 (refusal set aside).
UNIT COVER: KR-4's.

21. Undo of a change made on another squadron (it brings that squadron)
WHO/SIZE: Hunter (Plan of 149), desktop; phone.
SET-UP: on 142 Hunter files a leave for himself (or any change Undo can take back). Picks 149. On 149 opens "+ Input" and types words. (If Undo is greyed on 149 with its reason — D2593 — record the words and report: the brief says the Undo brings the squadron; the host settles which stands. Then walk it from the place the build offers.)
DOOR: Undo (top bar); then Redo.
EXPECTED: the 149 window closes, 142 comes into view on the page of the change, the leave gone, "Undid: …" said once; Redo from 149 the same way back. Nothing typed on 149 is stored anywhere.
RULINGS: D2825, D2593, D148.
UNIT COVER: row 13 is unit-tested; the on-screen order (close, enter, step, toast) is the walk's.

22. Undo of "+ New squadron" with the new squadron picked
WHO/SIZE: the master admin, desktop.
SET-UP: Admin → Squadrons → "+ New squadron", make 151, pick 151. There: Logic → edit mode, type a new value in one rule's box, do not leave it. Second run: 151's Calendar with a holiday half typed.
DOOR: Undo.
EXPECTED: through: 151 gone from the Schedules list, the bar back on 142, Logic not in edit mode, no window; no note. 142's Logic value for that rule is unchanged (the typed value must never land on 142).
RULINGS: D2825, D2654 E7 (refusal set aside), plan §14 risk 7.
UNIT COVER: unit-tested (row 21 with Logic's value) — walk once for the screen.

23. The OIL list's card that belongs to another squadron
WHO/SIZE: Hunter (Plan of 149), desktop and phone.
SET-UP: an OIL list holding a card of another squadron's man — a 142 man planned by Hunter onto a 149 weekend day (borrowed), that day issued, its OIL list opened on 149. Tick one or two picks in the list; open ALL AVAIL beside it.
DOOR: that man's card.
EXPECTED: 142 comes into view, his input opens on 142; the OIL list is STILL open, now showing 142's list for that day, its picks reset; ALL AVAIL closed; no note. Nothing signed off on either squadron.
RULINGS: D2825, D2403 (the OIL list a window), plan §5 table, R10.
UNIT COVER: KR-4's. If no such card can be made by presses, report NOT WALKED with the roads tried.

================ GROUP 3 — the other kinds of open work ================

24. Admin → Users: a row, Give access, "Add a person" — each at the pick and at the badge
WHO/SIZE: Saber (master admin), desktop and phone.
SET-UP, one at a time on 142: (a) a man's row opened, untouched; (b) the row with Role changed; (c) "Give access" on a waiting request with a squadron line set; (d) "+ Add a person" with callsign only; (e) an archived row with the callsign box changed.
DOOR: pick 149 for each; then the name badge for (b) and (d).
EXPECTED: through each time, the row or form closed, no note of any kind (no "…changed while it was open…"); 149's Users opens at its top, People lit, search and ticks cleared; back on 142 nothing changed, nobody added, the request still waiting, "+ Add a person" opens empty. After the badge: off Admin, on View-only Sched, member view.
RULINGS: D2825, D2821, D2595/D2598 (refusals set aside), D3226, D3293.
UNIT COVER: well covered row by row; walk (b), (d) on both sizes, the rest once.

25. Admin's work out of sight: a Users row left open, Squadrons showing
WHO/SIZE: the master admin, desktop.
SET-UP: 142 Users, a row changed; press Squadrons in Admin's left column; there open a place's row and type.
DOOR: pick 150.
EXPECTED: through, no note naming a section; back on 142 both rows closed and unchanged.
RULINGS: D2825, D2627 A6, D2814 (words set aside).
UNIT COVER: covered — low value.

26. Logic's and Quals' edit modes end
WHO/SIZE: Saber, desktop; Quals on the phone.
SET-UP: (a) Logic → Edit, type a value in a rule's box and press the door within a second (before it settles); (b) Quals → Edit quals, tick one qual for a man, type "NVG2" in "Add qualification" and do not add it.
DOOR: (a) pick 149; (b) name badge, then back.
EXPECTED: (a) 149's Logic opens normally, not in edit mode; 149's value untouched; 142's holds the typed value. (b) member view; back in the admin view Quals shows no Done, the tick is kept, "NVG2" is not a qual and the box is empty; no note.
RULINGS: D2627 A4, D2825, D2729 Q2 (set aside).
UNIT COVER: covered; (a)'s timing on screen is worth one walk.

27. The Calendar family
WHO/SIZE: Saber, desktop and phone.
SET-UP on 142: the Calendar open; press one day's class (stored at the press); open "Add a holiday", fill it for a date no leave period covers so the form says it is kept only while the window stays open; second run: a holiday sheet read in and not added; third: Inputs calendar settings with one box changed, the Calendar over it.
DOOR: pick 149; second run a 149 bell line; third the badge.
EXPECTED: through; all closed, no note. Back on 142: the day class pressed is kept; no holiday added, none appears later when a leave period is made; the sheet's holidays not added; settings unchanged.
RULINGS: D2837, D2900, D2825, D2654 E1 (set aside).
UNIT COVER: closers covered; the "never saved by itself later" check is the walk's.

28. Question sheets and waiting changes
WHO/SIZE: Saber, desktop.
SET-UP, one each on 142: the cancel-reason box with a reason typed; Sort all open; the medical question up over a move; the OIL question up (from the board, and from a row of the Inputs list); the OIL list with a sign-off waiting.
DOOR: pick 149 by the keys where the sheet's shade covers the bar (Tab to "Schedules", Enter), otherwise by the mouse.
EXPECTED: through; the sheet gone; the cancel not made, the order not changed, the move not made, the OIL answers not stored, nothing signed, no "Not swapped" bar; no note.
RULINGS: D2825, plan R3.
UNIT COVER: well covered — walk two of the five (the medical question, the OIL list).

29. Tracker windows with no chart edit
WHO/SIZE: Hunter (Plan of 149), desktop and phone.
SET-UP: 149's Tracker: "Edit details" with a field typed; second: Show All with inline typing; third: Flex settings; fourth: "Edit chart layout" open, nothing moved, on his own 142.
DOOR: pick 142 / the badge.
EXPECTED: through with no question (nothing unsaved in the chart), the window gone, the Tracker on the squadron entered, the field unchanged on reopening; fourth: the editor closed at the switch on his own squadron too.
RULINGS: D2825, D2827 B, D2654 E3.
REAL iPHONE: the Flex settings window with the keyboard (lesson 14).
UNIT COVER: covered; walk the first and fourth.

30. Show-only windows and the top-bar four
WHO/SIZE: Hunter, desktop and phone.
SET-UP: ALL AVAIL, Changes (folded to its bar on the phone), Insights, a SANS day, the Leave War's day panel, a Tracker event's ⓘ; then Traffic, Jump to a date, a day's ⓘ, a document over an Input window.
DOOR: pick; badge.
EXPECTED: all close, the press goes through, no note; the document and the Input window under it both gone.
RULINGS: D2596, D2597, D2627 A1.
UNIT COVER: well covered and unchanged by this build — a short regression pass only.

================ GROUP 4 — "Not saved" at each door ================

31. "Not saved" at every door, with a window open beside it
WHO/SIZE: Hunter (Plan of 149, View of 150), desktop and phone, a ?savefail tab.
SET-UP: on 149 make one saved-at-once change (a qual tick) → "Not saved" band with Retry. Open an Input window and type words. Unread lines of 142 stand in the bell.
DOORS, one after another: the bar's pick of 142; ☰ pick; "Edit on 142 →"; the badge; ☰ switch; a 142 bell line; the lit bell; the page door; Undo of a 142 change; the OIL list's card (if scenario 23's set-up is at hand).
EXPECTED at each: refused; the squadron, page and view unchanged, no flash; the Input window STILL open with its words (nothing closes before the refusal); the grey note "Blocked: press Retry to save your changes, then <the door's ending>" — never the words "Not saved" in it — under the control pressed where the bar shows the picker, at the foot for a press inside ☰ and on a phone, under the band, never over Retry or a window's ✕, two lines on a phone; the ☰ menu closes after a refused pick; a refused bell line stays unread with its list open; the bell stays lit. Record the ending shown at the page door, the card and Redo (note B above).
RULINGS: D2594, D2627 A11–A16, D2996.
REAL iPHONE: the note's place at the foot against Safari's bar.
UNIT COVER: the logic is fully covered at every door; places and words on screen are the walk's — phone and desktop both.

32. "Not saved", then the way out
WHO/SIZE: Saber, desktop. (No savefail: a tab cannot leave the switch without a reload.)
SET-UP: in a ?savefail tab get refused once at a pick (as 31). Then press Logout.
DOOR: Logout; sign in again.
EXPECTED: Logout asks "This change isn't saved. Log out and lose it?" and is never refused; after it the note is gone; the next sign-in picks any squadron freely, nothing "open" left behind.
RULINGS: D2594, D2592.
UNIT COVER: covered — low value, once.

33. In the member view with "Not saved": the chip and the badge back
WHO/SIZE: Saber, phone, ?savefail tab.
SET-UP: member view, file his own input (fails → "Not saved"), open another input's window with the chip.
DOOR: the chip; the badge.
EXPECTED: both refused, "…then switch back to the admin view.", still the member view, the window open.
RULINGS: D2594.
UNIT COVER: covered.

================ GROUP 5 — the Tracker's question ================

34. The question with a window open under it — Stay, then Discard
WHO/SIZE: Hunter (Plan of 149), desktop and phone.
SET-UP: 149's Tracker, move one event (unsaved chart edit). Go to Inputs, open "+ Input", type words. (Second run: the open thing is ALL AVAIL.)
DOOR: pick 142.
EXPECTED: the Tracker's question about unsaved chart edits on the chart's name, with Stay / Discard / Save. STAY: still 149, the Input window still open with every word, the chart edit still unsaved. Press the pick again → the question again. DISCARD: 142 in view, the window gone, words stored nowhere, 149's chart as last saved (pick 149 and look).
RULINGS: D2825, D2627 A20, D2395.
UNIT COVER: covered in logic; the question drawn over a window, and focus after Stay, are the walk's.

35. The question at the view switch both ways, and Save
WHO/SIZE: Saber on 142, desktop and phone.
SET-UP: a chart edit unsaved on 142's Tracker; a Leave War sheet with remarks typed left open behind.
DOOR: the badge → Save them. Then in the member view (where he may edit) make a test event, press the badge back.
EXPECTED: first: saved, member view, the sheet gone, its remarks kept in 142's war. On the way back the question reads "You have unsaved chart edits on “2026”. Save them before switching back to the admin view?" with Stay, Discard them, Save them; Discard → admin view, chart as stored.
RULINGS: D2827 A, D2627 A20.
UNIT COVER: covered; the words on screen once.

36. A Tracker prompt of its own standing (an import's "Skip this one"), then a door by the keys
WHO/SIZE: Hunter on 149, desktop.
SET-UP: Tracker → import several charts so its own prompt stands; also one unsaved chart edit.
DOOR: Tab to "Schedules", Enter, pick 142 by the keys.
EXPECTED: the import's prompt goes and the import stops (no further chart read in afterwards); then the unsaved-edits question; Stay → 149, the import NOT resumed (the planner's reading R4 — record and report it as a reading); Discard → 142.
RULINGS: D2825; plan §5 3b.
UNIT COVER: covered — walk only if a file set is at hand; otherwise the unit test stands.

37. The question, then the save fails
WHO/SIZE: Hunter on 149, desktop, ?savefail.
SET-UP: an unsaved chart edit; pick 142; at the question press Save them. Second run: with "Not saved" already showing before the pick.
EXPECTED: first: refused with the Retry note, 149 still in view. Second: the Retry note at once and NO question (the refusal comes before the question).
RULINGS: D2594, D2627 A10.
UNIT COVER: covered — once on desktop.

================ GROUP 6 — presses in quick succession ================

38. Two picks at speed, and a pick then the badge
WHO/SIZE: Saber, desktop and phone.
SET-UP: Duty templates with a time typed (box focused) on 142.
DOOR: pick 149 and at once pick 150 (two fast presses); second run: pick 149 and at once the badge; third: double-tap the same squadron on the phone.
EXPECTED: he ends on exactly one squadron — the last pressed — in one view, one flash, no window, no note; the time is on 142 only (check 149 and 150 too). Never two squadrons' pages mixed, never the view switched twice.
RULINGS: D2627 A9; plan §5 step 7.
REAL iPHONE: a quick double tap (lesson 2, 20).
UNIT COVER: the waiting door's second press is well unit-tested (a save that hangs cannot be made by presses); the walk shows only the fast-fingers case.

39. A door pressed while the Tracker's question stands
WHO/SIZE: Hunter on 149, desktop.
SET-UP: unsaved chart edit; pick 142 → question up. By the keys reach the badge (or the bell) and press it.
EXPECTED: the first question is answered as Stay and one new question stands for the new door; never two questions, never a dead screen; Stay leaves 149 and the admin view.
RULINGS: plan §5 step 4, R5 (a reading — report what is seen).
UNIT COVER: covered; walk once.

================ GROUP 7 — plain-user round, three squadrons, rights in several ================

40. An everyday morning across three squadrons (plain-user round, D1557)
WHO/SIZE: Hunter (home 142, Plan of 149, View of 150), desktop then the whole of it again on the phone.
STEPS: sign in on 142. File an input for a 142 man; Save. Open it again, change remarks, leave it open → pick 149 (window gone; reopen on 142 later: the first save kept, the change not). On 149: Edit Schedule, drag a man onto a line, open Duty templates, change a time and press Close properly; open Plans, Escape; open the Calendar, ✕; tap outside ALL AVAIL. Open 149's Leave War, a person's window, type remarks → press a 142 bell line (through; remarks in 149's war). On 142 answer the line; Undo it; Redo it. Pick 150: only View-only Sched and Help offered, badge reads "View only" in plain words with no switch; open Insights and a day's ⓘ → press the page that brings 142 back. Badge to the member view with "+ Input" open → through; file his own leave; badge back. End: Logout with an Input window open (its own question, D2592).
EXPECTED, looked at in every other place: each squadron's Inputs list, schedule, bell and Leave War show only their own records; the number flashes at each change of squadron and never at a refused or same-squadron press; no "Blocked:" note appears anywhere in the round; no held band, no role chip left over; every Close / ✕ / Escape / tap outside closes only its own window.
RULINGS: D1557, D2630, D2825, D2622, D2381, D2620.
REAL iPHONE: the whole round on his phone is the one look that proves the keyboard, the ☰ menu and the fades together.

41. Ranger, a member with View only (no door may strand him)
WHO/SIZE: Ranger (us / us; given View of 149 and 150 first), phone.
STEPS: "+ Input" for himself with words typed → ☰ pick 149 (through, window gone, View-only Sched); pick 150; a bell line of his own 142 input from 150 (142 back, its window open); with ?savefail and his input failing to save: every one of those refused with the Retry note at the foot.
RULINGS: D2825, D2594, D2621, D2381.
UNIT COVER: covered in parts; the member's phone path is cheap and worth walking.

42. A change he did not make closes nothing (control)
WHO/SIZE: Saber, desktop.
SET-UP: on 142 with ALL AVAIL and an Input window with words open, another admin (second tab, signed in as another admin) changes something that reaches Saber's tab.
EXPECTED: nothing of Saber's closes, no note; an ordinary Undo on 142 (squadron unchanged) with Insights open leaves Insights open.
RULINGS: D2403's reading, kept by D2825 ("a change he did not make asks nothing and closes nothing").
UNIT COVER: well covered — walk only if time allows. (His own midnight move is not walkable by presses in one sitting; the unit tests carry it — say so on the sheet.)

================ SIZING — what a walk adds little to ================

Covered well enough by unit tests that one desktop pass (or none) will do: 4, 9, 12, 13, 25, 28 (three of five), 30, 32, 33, 36, 37, 42; the "save in flight is waited for", "a save that never answers" and "a pointer-down during the wait" cases cannot be made by presses at all on a local store and stay with their unit tests.

Where only a walk can find the fault (do these on both sizes): 1, 2, 3, 5, 6, 8, 10, 11, 14, 15–23 (the KR-4 doors, new on screen), 24 (b, d), 27's "never saved later", 31 (the note's place and words at ten doors), 34, 38, 40, 41.

Lessons of §7.11 these were checked against, and where each bites: lesson 1 (one state only — every door is walked with open work AND with "Not saved" AND with nothing open as its control); lesson 4 and 19 (a window over a window — 27, 30, 34, 40's Close / ✕ / Escape / tap outside); lesson 10 and 12 (a way back, a window opened from one page only — the Input window is opened from Inputs, from the schedule's dialog, from a bell line and from the OIL list's card across 9, 15, 20, 23); lesson 25 (only where the demo already had it — a third squadron and a person with View of one and Plan of another in 3, 20, 31, 40); lesson 36 (focus in a browser that gives none — 1, 2, 3, 5 in WebKit and on his phone); lesson 46 (a landing taken twice — 15 and 16 pressed, then the same line pressed again after going back: it must open once, not re-run on the next redraw); lesson 54 (every "nothing happened" step waits for the slowest road to something happening before it is judged).

Not built, noted, not a fault of this build: at every door above a form with two or more boxes filled is dropped silently; "Discard what you typed?" (D3349, D3364) is G1's.

Questions for the host (not for him unless the host finds no ruling): (1) the Retry note's ending at the page door, the OIL card and Redo; (2) scenario 14 — whether the chip's window keeps what was typed; (3) scenario 21 — Undo greyed on another squadron (D2593) against "Undo brings that squadron"; (4) scenario 36 — an import stopped for good after Stay (the planner's reading R4); (5) scenario 5 — a new calendar note kept with no people (the planner's reading under Q4).