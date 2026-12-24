# Scenario list, [INTIME-ONE-RULE], FULL check. Main job: the record and its consequences

Designed blind from his rulings, the drawing and the notes' words. I read some code to learn which places exist, ran nothing, and changed nothing. "Must show" lines come from a ruling. **RECORD** means no ruling settles it: write down exactly what the app says and never pass it.

## How to read it
- **D / P** = desktop / phone. **Walk** = a person must do it in the running app. **Test** = repeated cases of a route already walked.
- **The usual wave:** VL take-off 12:40, RU 13:40. Lines are typed by hand in a box and the box is left, unless said otherwise.
- **"Everywhere"** = Edit Schedule, the Scheduler Board, View-only Sched (admin and member), the warning list and the note under the lines. The next-week peek draws no In-time lines.

**Three set-ups where the in-time alone decides the answer.** The last job's walk found no such case for crew rest. Use these, or a misread will look fine.
- **REST:** Monday Jul 13. Stiff's night flight (VL) lands 21:10; plus 2h debrief and 12h rest, he is clear at 11:10 Tuesday.
  - Seat Stiff in Tuesday WAVE 2 VL, take-off 14:40.
  - In at 10:00: red crew rest. In at 11:30: clean.
  - **No in-time read: rest is measured to the suggested brief, 12:20, so it is clean. A lost in-time hides the breach silently.**
  - First read the "clear" time the app itself prints, and shift the figures if another Monday item moves it.
- **OIL-VL:** Saturday Jul 18, new wave, VL 12:40 to 13:30, debrief ends 15:30. A full day needs 6h01.
  - In at 09:00: full (6h30). In at 10:00: half. No in-time read (default 09:40): half.
- **OIL-RU:** the same Saturday, RU 13:40 to 14:00, ends 16:00. In at VL's 09:00: full (7h). In at 10:00: half (exactly 6h).

---

## A. A wrong in-time, hidden crew rest, wrong OIL

**1. Two formations on one row, and the rest warning that hangs on it.** D and P, walk. D4444, D4445, D4460.
- REST set-up; also seat a man in RU who is clear at about 11:10. In Tuesday WAVE 2, clear both lines, press "+ In-time" and type, each in turn (Undo between):
  - `VL IN TIME 1000 RU IN TIME 1130`
  - `1000 VL in time 1130 ru in time`
  - `VL 1000 RU 1130 IN TIME`
  - `IN TIME 1000 VL, IN TIME 1130 RU` (the shape the first build read wrong)
- Must show: two lines, each with its own name and time bold. Stiff has red crew rest, RU's man has none. The warning's sentence gives 10:00. Then swap the two times: the warning moves to RU's man.
- Look also at Monday (dotted "breaks tomorrow's crew rest" mark), Stiff's puck in every row, and the crew list with a VL seat picked.

**2. The in-time that quietly disappears.** D walk, P one case. D4458, D4457, D1995.
- REST set-up, VL's line, each in turn:
  - `VL IN TIME 1000 BRIEF 1220`: red crew rest.
  - `BRIEF 1220 VL IN TIME 1000`: red crew rest.
  - `VL REPORT 1000H AT BRIEFING ROOM 2`: 10:00 counts, since the line is not only about a brief. RECORD if the app gives none, and whether anything tells him.
  - `VL BRIEF 1000`: no in-time, nothing bold, no note, rest clean.
  - `VL IN TIME TBC`: no in-time, note 1, rest clean.
- Picture the crew-rest warning, or its absence, beside the line each time. Any line that means 10:00 and shows clean with no note is the worst fault in this job.

**3. A brief, step or take-off time never becomes anyone's in-time.** D walk of four, the rest test. D4458, D4353 as narrowed.
- Under `VL IN TIME 0900`, add in a box of its own: `BRIEF 1020`; `1020H: MASS BRIEF`; `STEP 1155`; `T/O 1240`.
- Must show: RU has no in-time from it, nothing bold, no note. VL stays at 09:00.
- Then `VL IN TIME 0900 BRIEF RU 1020`: one line, both in at 09:00, never RU at 10:20.
- Test: `VL REPORT 0900 BRIEF 1020 RU REPORT 1000 BRIEF 1120` is never 10:20 for anyone; `1020H MASS BRIEF. ALL IN BY 0900H`; `BRIEFS`, `BRIEFING`, `TAKE-OFF`, `TAKEOFF`; `IN TIME/BRIEF 0900` is 09:00.

**4. Saturday's OIL follows the line actually typed, before and after publishing.** D walk, P for the member's look. D592, D4444, D4458.
- OIL-VL and OIL-RU in one wave. One row: `VL IN TIME 0900 RU IN TIME 1000`. Look at OIL Earn, sign and publish.
- Must show: VL's men a full day, RU's half, the same on OIL Earn, the publish note, the Leave War cell, the OIL tracker with its worked times, and the man's own page.
- Then change VL's line to `VL BRIEF 0900`: the day reads pending and OIL does not move. Sign and publish AL1: VL's men fall to half. Check each place again.
- Unpublish, then "Publish AL1" again: the same figures come back.

**5. Every reader of the time gives the same answer.** D walk once with a hard line, the rest test. D500, D505, D592.
- Take `0900H: VL IN TIME + WX/NOTAMS, 1000H: RU IN TIME`. Read the bold; the note; crew rest; the long-day line; Insights' hours; OIL; the free-crew strip; the crew list's busy reason; a SANS man's hours; "(prev day)" on the week and the board; Auto sort's order; and the time "+ In-time" fills next.
- Must show: 09:00 for VL and 10:00 for RU in every one. Any disagreement is a fault even if each looks sensible alone.

**6. A slip that reads as last evening.** D and P walk. D503, D4456, D4462.
- VL 12:40. Type `VL IN TIME 1900` and leave the box.
- Must show: note 2 as worded, "19:00 (previous day) … more than 8h before take-off 12:40"; "(prev day)" on the board; the note in the warning list. RECORD any crew-rest and long-day warnings that come with it, and whether he can tell which one to fix.
- Correct it to `0900`: the note, "(prev day)" and every knock-on warning go at once, on both pages.
- Also `RU IN TIME 100`, read as 01:00, gets the note.

**7. Eight hours exactly, whole waves, and round midnight.** D walk of three, the rest test. D4456.
- RU off 13:40: `RU IN TIME 0540` no note; `RU IN TIME 0530` note.
- `IN TIME 0600`, VL 12:40 and RU 14:30: no note. `IN TIME 0400`: one note, headed by the wave.
- `VL/RU IN TIME 0400`: each note prints its own take-off.
- Test: VL 23:30 and RU 00:30 with `IN TIME 1600`: no note, because 23:30 is the first. Then cancel VL (CX): RECORD what it is measured from.

**8. The whole wave's line beside one formation's line.** D walk. D500, D505, D2017, D4457.
- `IN TIME 0900` in one box, `RU IN TIME TBC` in another: RU stays at 09:00, and its own line gets note 1.
- Change RU's to `RU BRING NVG`: no note. Delete the whole-wave line: RU now has nothing, so `RU BRING NVG` gets the note although nobody touched it.
- Type a rally in RU's R box: the note goes. Clear the box: it returns. Look on the page where the R box was typed and on the other.

**9. The mistyped name.** P and D walk. D4460, D500.
- `UR IN TIME 1000` meant for RU. Must show: only 10:00 bold, UR plain, and everyone in the wave without a line of his own in at 10:00.
- With `VL IN TIME 0900 RU 1000` typed as `VL IN TIME 0900 UR 1000`: RECORD whether it becomes two lines, where RU ends up, and what tells him.

---

## B. The published day

**10. A row that cuts in two, on a published day, start to finish.** D walk, P for the pending list and publish. D4444, D4406, D45, D2618.
- Publish Monday with `0940H: FIRST WAVE VL …` and `1040H: … RU …`.
- On Edit Schedule replace VL's line with `VL IN TIME 0900 RU IN TIME 1000` and leave the box.
- Must show: "1 pending", the four sign-offs fallen, and one line in "To go out" and in "All changes", the two lines with " / " between. Only the changed lines are coloured with a dotted line under them, and the bold keeps the amendment's colour (the drawing).
- View-only Sched, for a member, still shows the old lines and old times until AL1. OIL and crew rest there are the published ones too.
- RECORD RU's in-time: the old 10:40 line still stands beside the new 10:00, and the earliest counts.
- Undo: 0 pending and the sign-offs restored. Redo, sign, publish AL1, look back at ORIG: its own words, its own bold, no waiting marks.

**11. Passing through changes nothing.** D walk with Tab, P by taps. D45, D4444 reading, D4459.
- On a published day, Tab through the wave twice: title, both lines, times. Tap into each and out.
- Must show: 0 pending, sign-offs standing, no history line, no line cut, no wave turned.
- Then hold a one-row line for two formations that was never cut (typed before the callsigns, scenario 23) and publish. Tab through it: still one row, 0 pending. RECORD what its ✕ takes.

**12. Changing only the look of a line.** Test, with one walked. D45.
- Published `VL IN TIME 09:00`: type `VL IN TIME 0900`: nothing pending.
- Type 10:00, leave, type 09:00 back: nothing pending, sign-offs back, no mark left.

**13. A published wave turned SC by its title.** D and P walk. D4459, D4425, D4461.
- Published Monday: type `SC` over WAVE 1's title and press Tab.
- Must show at once: title SC, the In-time lines gone, "+ In-time" and Traffic gone, headings START and END, 1 pending, sign-offs fallen, the pending line naming the title only.
- View-only Sched unchanged until AL1; after AL1 the member sees SC and no lines. Look back at ORIG: a flying wave with its lines, bold.
- Type `WAVE 1`: the lines come back and count, crew rest and OIL are as they were, and against ORIG nothing waits. Publish AL2 and picture what marks the returning lines (told to him: only the title).

**14. Turning a Saturday wave: OIL and the flying count.** D walk. D4459, D4461, D1997, D2063.
- Publish a Saturday wave whose crews earn. Type `BB` over the title and publish AL1.
- Must show: the published OIL stays until AL1, then the crew earn nothing by default. Follow it through OIL Earn, the Leave War cell, the tracker, the man's balance and his bell.
- Turn it back and publish AL2: the OIL returns once, not twice. Repeat with SC: RECORD the OIL from START to END.

**15. SC typed over a wave that has briefs typed.** D walk. D4459 (told to him), D1044, D2064.
- WAVE 1 with 10:20 typed in VL's B box, RU's B blank. Type `SC`.
- Must show: VL's line reads "✓ FLIES" and stays in the flying count; RU's leaves it. VL's rest is measured to 10:20, RU's to START. The day's heading, Insights and the preview agree.
- Turn it back: 10:20 is a brief again.

**16. Unpublish, then a version loaded back.** D walk. D101, D363, D98.
- ORIG with two lines; AL1 with a cut row; AL2 with the wave turned AVALON.
- Look at ORIG, "Load onto working copy": lines, title, night and OIL as in ORIG, pending listed plainly. Undo that load.
- Unpublish AL2, reload, publish it again. Load AL1.
- Must show: no line doubled, lost or left hidden on a flying wave, and In-time line numbers in the notes matching what is drawn.

**17. A night wave turned and turned back.** D walk of one path, the rest test. D4459 reading, D45.
- Published WAVE 2 (night). Type `SC`, then `WAVE 2`: a night wave again, 0 pending, marks and count as before.
- Then `SC`, reload, sign out and in, `WAVE 2`: still night.
- Type `SC`, then pick a title on the board's list: RECORD the night mark.
- A day wave to `AVALON` and back is never left as a night wave.

---

## C. Undo, Redo, reload, plans, weeks, pages

**18. One change, one Undo, for each new act.** D and P walk. D4318, D4404, D4459, D148.
- One at a time: a cut row; the ✕ on a box where two lines were just typed; a box left by "+ In-time"; a wave turned by its title.
- After each: one Undo puts everything back (words, bold, note, count, warnings, caret), one Redo repeats it, and the Undo button's words name it sensibly. The screen does not jump (D672).
- Undo a turn after typing in another wave: only the last change comes back each time.

**19. Reload, sign out, another week.** D and P walk. D2017 family, D4461.
- Leave a cut row, a line with note 1, a line with note 2 and a wave turned BB. Reload. Sign out and in. Go to the next week and back.
- Must show: same lines, bold, notes and hidden lines. Then turn the BB wave back: its lines are all there.
- Reload with a line half typed: RECORD what is kept.

**20. Sunday into Monday across the week's edge.** D walk. D503, week-edge checks.
- Sunday Jul 19: add an evening flight for a man seated in Monday Jul 20's first wave. On Monday (its own week) type `VL IN TIME 0600 RU IN TIME 0900`.
- Must show: the breach only for VL's man, on Monday, with Sunday's mark, whichever week is loaded. Publish Monday, then go back a week: the same answer.
- The next-week preview: title, count and SC's headings follow a turned wave. It draws no In-time lines, and on View-only Sched it shows only the published version (D1010).

**21. A saved plan.** D walk. D4425, D3173.
- "+ Alt Plan" on Tuesday. In Plan B, cut a row in two and turn WAVE 1 to SC. Look at Plan A from Plan B, and at Plan B from View-only Sched.
- Must show: each plan with its own lines, bold, title and notes; no box in a look; crew rest and OIL from the plan in use only. Switch plans, reload, switch back, rename.
- On a published day, switch to a plan with a turned wave: the pending list names it.

**22. Whole-day templates.** D walk. D4425, D4459.
- Save a day whose waves hold a cut pair, an uncut two-formation row, a hidden set under SC and a night wave turned SC. Apply it to another day.
- Must show: the lines there, bold for the right names, in-times counting once crews are added. RECORD whether the SC wave's hidden lines travelled. Turn it back and look.

**23. The line first, the callsigns after.** D and P walk. D4318, D4444, D500.
- New wave from "+ Wave", no callsign. "+ In-time", type `VL IN TIME 0900 RU IN TIME 1000`, leave.
- Then type callsign VL, take-off, RU, take-off, one box at a time, looking after each: the bold, the note, both men's in-times.
- Must show at the end: VL 09:00 and RU 10:00, both pairs bold, though the row may still be one row.
- Then rename RU to MK: RECORD what 10:00 now is and who gets a note.

**24. Printing and exporting.** D walk with a print picture in both browser kinds, P his iPhone. D4425, D4461.
- Export as PDF on a published day with a wave turned SC, and again with changes waiting.
- Must show: the published title only, no hidden line, START and END sensible. RECORD: the report's columns have Rally and Brief but no in-time at all, so a reader never learns when to be in.

---

## D. The box: leaving it, losing words, the notes' timing

**25. Every way out of a box, with one row for two formations in it.** D walk (P in 26). D4444, D4408, D4462.
- With `VL IN TIME 0900 RU IN TIME 1000` typed, leave by: Tab; Shift+Tab; Enter; Escape; a click on empty page, the other line, a time box, a puck, an empty seat; Undo; the bell; the day arrow; the week button; ✓ Done; the plans button; a sign-off name; Publish.
- Must show: Escape puts the old words back; every other way saves once, as two lines, and the thing pressed acts once.
- Known and older, not this job's: the first press on an empty seat or name after typing is lost ([SCHED-PRESS-ODDITIES] 3). Note it, do not fail it.
- Then look at another window half way: nothing is cut and the caret is still there on return. Finish and leave.

**26. The phone's own way.** P walk in the iPhone's kind of browser, plus his iPhone. D4318, D4462.
- Type each of: `VL IN TIME 0900 RU IN TIME 1000`; `10:0`; `TBC`. Leave by the keyboard's Done, by a tap on empty page, on "+ In-time", on a ✕, on another wave's title.
- Must show: the box above the keys, not under any bar; the note visible once the box is left; the two new lines both in sight with their ✕ reachable by finger; no jump.
- RECORD how a phone user starts a second row in one box, since Enter leaves it.

**27. Paste.** D walk, P paste from Notes and WhatsApp on his iPhone. D4318, D4444, D4445.
- Paste over a line: two rows for VL and RU; one row holding both; the whole pair copied out of Edit Schedule's own boxes; two spreadsheet rows; `VL IN TIME 0900` + a blank row + `RU IN TIME 1000`; `[23/12/26, 09:15] OPS: VL IN TIME 0940`.
- Must show: 09:00 and 10:00 on two lines, no colours or stray marks, one Undo. RECORD the message stamp (the time wanted is 09:40).

**28. When each note shows and stays quiet.** D and P walk. D4462, D4457, D4463.

| Step | Must show |
|---|---|
| New wave, "+ In-time", no take-off typed | not red, during or after |
| Type `RU IN TIME TBC`, caret still in | quiet |
| Leave, RU has no take-off | quiet |
| Type RU's take-off and press Tab | note 1, naming RU and the right line number |
| Type `10:0` in the box | red while typing |
| Overtype TBC with `1000`, leave | note goes, on both pages and the warning list |
| Retype the very words that got the note, leave | note still right, never stuck or gone |
| Another line has a note while this one is typed | that other note stays put |

- Read each note as the scheduler: does it say which line and what to type? Compare with the approved words exactly.

**29. The note's line number is true.** D walk. D4463, D594.
- Three lines, the third with note 1 ("In-time line 3"). Press ✕ on the first; Undo; drag it to the top on the board; Auto sort; Sort all.
- Must show: after each, the number matches the line's place as drawn on that page. Tap the warning in the list: it goes to that wave's lines.
- A brief-only line sorts last. A row never cut goes by its earlier time.

**30. Hiding a note.** D walk. D469, D471, D472.
- Hide note 1 and note 2 in the warning list. Reload. On a published day the hide waits for the next amendment.
- Then ✕ an earlier line, so "line 3" becomes "line 2": RECORD whether the hidden note comes back. Change the time: it should warn again.

**31. The notes never stop a day going out, and freeze with it.** D walk. D509, D4456, D4457, D45.
- Friday with note 1 on one wave and note 2 on another: sign all four and publish.
- Must show: it publishes. The published face carries both warnings and keeps them while the working copy is mended. After AL1 they are gone from the face, and still there in the look back.

**32. ✕ on lines typed in one box.** D and P walk, quick and slow press. D4404.
- Type VL's and RU's on one row, and press that box's ✕ with the caret still in. Must show: VL's goes, RU's stays as a line, one Undo brings VL's back.
- Repeat with three formations: only the first goes. Repeat after the box was left: only the ✕ you pressed. Press ✕ and slide off: nothing (D4408).

**33. "+ In-time" in every state.** D and P walk. D510, D600, D4458, D4462.
- First line on a wave with take-offs (12:40 gives 09:40H, bold, no note). On a wave with a cut pair at 09:00 and 10:00 (fills 09:00). On a wave with only `BRIEF 1020` (fills from the take-off, never 10:20). Pressed twice quickly. Pressed with a two-formation row still in another box.
- On the Logic page set the words to `MASS BRIEF + WX/NOTAMS`, then "+ In-time". By D4458 the line made counts for nobody and shows no note. RECORD and picture it (question 4).

---

## E. The typed title

**34. Turning by typing, and the caret afterwards.** D and P walk. D4459, D4425.
- On Edit Schedule with two In-time lines, type `sc`, then in separate runs: Tab; Shift+Tab; Enter; Escape; click a line that is about to vanish; click its ✕; "+ In-time"; Traffic; "+ Line"; the title again.
- Must show: `SC` in capitals. Escape turns nothing. The lines hidden are never changed or deleted, the caret is somewhere he can see, and the next typing goes there. Turn it back and compare every word of the lines.

**35. What turns and what only renames.** D walk of six, the rest test. D4459, D4448.

| Typed | Over a flying wave | Over SC |
|---|---|---|
| `SC`, `sc`, `AVALON`, `bb` | turns | turns to that kind |
| `SC 1`, `BFM 4-SHIP`, nothing | name only | name only, stays SC |
| `WAVE 1`, `night wave`, `FIRST WAVE` | name only | turns back |

- RECORD: `W1`, `SC WAVE`, `SC AM`, `S/C`, `WAVE 1 SC`.
- For `SC 1` over a flying wave, ask how he can tell it is still flying: look for the "standalone" tag, the count and the lines.
- A wave already named `SC` but flying, retyped `sc`: RECORD the history line.

**36. The turned wave everywhere.** D and P walk. D4461, D1083.
- After typing `BB`: Edit Schedule, the board (does its title list show BB?), View-only Sched as admin and member, the plan, a look back, the preview, the day's heading, the day-details window, Insights, the crew list's fading, the free-crew strip, the crew's pucks and seat warnings, "All changes".
- Must show: BB with lines hidden on every one, and the crew counted free as standby.
- Then use the board's list to make it "1st wave", and "SC" to make that SC, checking Edit Schedule each time.

**37. Turned with other things in hand.** D walk. D4459, D4425.
- Turn a wave while: OIL Earn is on; History is on with a gold dot on an In-time line; a man is picked for one of its seats; its Traffic window is open and Undo turns it; a warning on it is open.
- In the changes window tap an old In-time change on the now-SC wave. Must show: "That detail is not shown on this page", never a wrong jump.

---

## F. The same line in two places, other people, other days

**38. The same line on Edit Schedule and the board.** D and P walk. D4318, D594.
- Type and leave a two-formation row on Edit Schedule, open the board: same lines, bold, notes and order. Change RU's time on the board, drag it above VL's, ✓ Done: Edit Schedule agrees at once.
- On the board also type `VL IN TIME 0900 RU IN TIME 1000` and grab that line's six-dot grip with the caret still in: the right line moves.
- Repeat in the desktop layout on a phone.

**39. Two windows of the app at once.** D walk. D148, D4425.
- Window 1 has the caret in WAVE 1's line. Window 2 types SC over WAVE 1's title, or ✕s that line, or loads a plan. Then window 1 leaves the box.
- Must show: no line lands on the wrong wave and no hidden line is overwritten. RECORD whose words stand and what he is told. This was left unwalked last time.

**40. A member's page.** P and D walk as Ranger, seated in VL. D45, D4463, lesson 33.
- On View-only Sched before and after AL1: his line and time bold, no box, no ✕, no "+ In-time", title not editable by tap or keyboard.
- RECORD whether the red notes reach him in the day's warning list. "Type a time like 09:00" and "Check the in-time" tell him to do the scheduler's job (question 3).
- His changes window lists the cut line read only.

---

## G. Everyday round and the sweep

**41. The plain-user round: a scheduler's morning.** D and P walk, no hints given to the walker. D1557, D4463.
- Thursday, from nothing: "+ Wave"; two formations with callsigns, take-offs and landings; crews; "+ In-time" and make it VL's; a second line for RU; one row for both on the second wave; `BRIEF 1020` as its own line; `0900 WX NOTAMS` on a wave with no line of its own (everyone 09:00, bold, D4464).
- Mistype one time and mend it from the note. Correct a line twice. Delete one, Undo. Turn the last wave to SC, change your mind, turn it back.
- Open and close everything on the way: warning list, Traffic, Insights, the board, the plans list, the changes window (its ✕, Escape, outside).
- Sign, publish, then a late change and AL1. Look at View-only Sched, the bell, the Leave War, next week and back.
- Time it, and write down every moment he would hesitate.

**42. The look beside the drawing.** D at his PC's 125%, P at his iPhone's width. D4460, D4463, D4423.
- Set up each approved drawing (everyday, group, lunch, slip, none, early, both waits, typing, published, board, BB before and after) and compare by the drawing check and by eye.
- Every name of the line bold wherever it stands (`VL IN TIME 0900 JOIN RU FOR LUNCH`: VL, RU, 09:00). Nothing bold in a line with no in-time.
- Long lines wrap; ✕ and grips stay level; the block does not grow or shift when the bold arrives; letters typed after a bold time settle on leaving.
- Colours: bold inside dotted, solid and older amendment marks, with the colour key in the picture.

**43. Odd callsigns and odd formations.** Test, two walked. D500, D4316 as kept.
- Walk: VL1 and VL2 with `VL1 IN TIME 0900 VL2 IN TIME 1000`; two formations both called VL.
- Test: callsigns `IN`, `BRIEF`, `STEP`, `WX`, `SC`, `FT`, `W1`; three and four formations on one row; a cancelled formation named in a line (no note); its CX lifted (note returns); every formation cancelled; lower case.

**44. The spelling table.** Test on both pages' box and the reader; six walked. D4317 to D4319, D4405, D4407, D4409, D4445, D4464.
- Every example in his rulings as its own case, checking time, bold, note, saved words, and that a second visit changes nothing.
- Walk these six on D and P: `VL IN TIME 0900HRS` (counts); `RU IN TIME 10.00`; `RU IN TIME 1040Z`; `10 RU IN TIME`; `W1:0900`; `SAME FOR RU` under VL's line (note).
- Property to hold over many made-up lines: **no line silently gives a later time than typed, or none.**

**45. The words that describe the rule.** D and P walk. D4463, D932, D3471.
- Logic page: the two notes' lines and the order check's fourth entry match the approved words; the next two entries still say "clock" (RECORD). The filter finds both notes.
- Test: the notes' short names in every list that names warnings, the IT flow guide's list among them.

---

## Past misses (section 7.11) and where each is covered
- **1** state by reading: 28, 33. **2, 20, 26** speed and place of a gesture: 32, 38. **3** feedback seen: 28, 34. **4** page behind a window: 37, 41. **5** covered by keys or bars: 26. **6, 7, 21, 24** only his phone shows it: 26, 27, his look. **8** the drawing: 42. **9** alignment measured: 42 (✕, grips). **10** back to a hidden page: 19, 38.
- **12** every opener: 36, 37. **14** every box: 25, 26, 34. **15** pinned bars: 26. **16** same words retyped after a warning: 28. **17, 27** controls that move: 32, 42. **18** the printed result: 24. **19** window over window: 41. **22** seen, not merely present: 42. **23** what a tap opens: 29, 37.
- **23b** faults beside the thing tested: every picture. **25** put there by hand, not demo data: 1, 23, 33, 41. **28** in view before pressing: 26. **30** tint after a tap: 26, 42. **31** real window at 125%: 42. **32** readings shown to him: every RECORD. **33** who the words speak to: 40.
- **29** the day turning: only the squadron or plan changing under a half-typed box applies; the last job walked it for lines, so test it for the title box.
- **Cannot apply:** 11 (nothing depends on how much fits), 13 (no pinch changed).
- **From the last job, not in the list:** a control pressed with the wrong device's finger: 26, 32.

## Missing from the roll-call
**Shows the bold, the notes or the title**
- The warning list itself, by page, and its struck-out hidden lines.
- The changes window ("New to you", "All changes", "To go out") and the day's pending list.
- The History bubble and gold dots on an In-time line; the Undo and Redo button's words.
- The day-details window, the crew list's reasons, and the pucks' crew-rest marks on the day before.
- The Logic page.

**Reads the time**
- The day before's dotted mark, and next Monday from this Sunday.
- The crew list with a seat picked, and "Busy before".
- A SANS man's bell reminder and hours.
- The publish note about OIL and the Unpublish warning.

**Writes or records it**
- Paste; a whole-day template saved and applied; a plan switched; ✕ Wave.
- A wave dragged to a new place (the note's address must follow); a callsign or take-off changed after the line.
- CX on a formation; the R box; Logic's "+ In-time" words; hiding a warning; another window of the app.

**The wave's kind is read by**
- OIL Earn's defaults, the crew list's standby fading, ALL AVAIL's crowd, "✓ FLIES", days in a row.
- The SANS reminder, the wave-kind order used when a wave is added, templates, and START and END in place of TO and LD.

## Actions with no control
1. **Turn a wave into BB on the board:** its title list has no BB (he was told). A scheduler working only on the board cannot do it. RECORD what the list shows for a wave already BB.
2. **See or delete the hidden In-time lines of an SC, AVALON or BB wave:** no page shows they exist. The only way is to turn the wave back.
3. **Start a second row in one box on a phone:** Enter leaves the box; only a paste, or typing both on one row, does it.
4. **Reorder lines on Edit Schedule:** ruled so (D594), not a gap.
5. **Get one row back once it is cut in two:** only Undo, or typing one line again and deleting the other.

## Questions his rulings leave open (for him, none settled here)
1. **A time on a line that ends up as nobody's:** red note or silence? The host already has this one. Scenarios 2, 3 and 9 show what silence costs.
2. **`W1` typed over an SC wave.** He wrote that they also type W1 for a wave. Does `W1` turn it back, or only a title holding the word WAVE?
3. **A member reading the day's warnings.** Should he see "Type a time like 09:00", which is the scheduler's job? He changed the SANS wording for the same reason (D2587).
4. **Logic's "+ In-time" words set to something about a brief.** Every line the button makes would then count for nobody, silently. Should the Logic page say so, or should such a line still count?
5. **`SC AM`, `SC DAY` or `SC 1` typed over a flying wave.** By his ruling only the name changes, so the wave reads SC but still flies. Is the missing "standalone" tag enough to tell him?
6. **A hidden note whose line number changes** because another line was deleted. Does it stay hidden, or come back?
7. **Hidden In-time lines when a wave turned SC is saved in a template or copied to a plan.** Should they travel, and return on another day when the wave is turned back?
8. **Two lines for one formation, the second a correction** (`VL IN TIME 0900`, then `VL IN TIME 1000`). The earliest counts and both times go bold. Does he expect something to say the later one is not used?
9. **The PDF shows no in-time.** Is that intended for the people who read it? Older than this job, but a turned or cut line makes it more visible.

## If the walk must be cut
Never drop 1, 2, 4, 6, 10, 13, 14, 25, 28, 34 and 41. They hold the hidden crew rest, the wrong OIL, the published day and the lost words.
