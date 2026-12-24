# Walk scenarios, designer two: what changed since the last walk of [INTIME-ONE-RULE]

I worked at high thinking, as briefed; I cannot read my own setting. I read the rulings, the diff, the code and the tests. I ran no browser and no tests. Lines marked "by reading" come from the code and have not been seen on screen. ★ marks the ones that matter most.

## The start most scenarios share: "day F"
Make it with the app's own controls on Edit Schedule, on Monday of the demo week. Wave 1 has VL off 12:40 and RU off 13:40. Wave 2 has VL off 19:45 and RU off 19:20.

| Wave, line | Type | What it raises |
|---|---|---|
| 1, line 1 | `VL IN TIME 0400` | EARLY: "VL: in-time 04:00 is more than 8h before take-off 12:40. Check the in-time." |
| 1, line 2 | `RU IN TIME TBC` | NONE: "RU: no in-time found on In-time line 2. Type a time like 09:00." |
| 2, line 1 | `VL IN TIME 1700 CHANGED TO 1600` | UNSURE: "VL: In-time line 1 has two times. The app uses 17:00, not 16:00. Check the in-time." |
| 2, line 2 | `RU IN TIME 1710` | ORDER, an ordinary warning: "RU: in-time 17:10 is later than suggested brief 17:00." |

Write down Edit Schedule's count, N. View-only Sched should read N − 3. The 04:00 also raises ordinary warnings (long day, crew rest); those must stay everywhere.

"Both sizes" means a phone 402 wide and a desktop 1536 wide.

## A. The states of the day, and every place a warning is shown or counted

**1 ★ Draft day, every count side by side.**
- Start: day F, unpublished, as admin.
- Press: read the count and colour on each of these:
  - Edit Schedule's day bar;
  - the board's list heading (on a phone, folded and open);
  - Edit Schedule's ⓘ;
  - View-only Sched's day bar and its ⓘ;
  - Insights, opened from both pages: the day, the week and by type.
- See: N on Edit Schedule, the board and Edit's ⓘ. N − 3 on View-only Sched, its ⓘ and Insights. ORDER, crew rest and long day are on all of them. No red text under the lines on View-only Sched.
- Both sizes. D4476, D478, D472.

**2 ★ The same as a member.** Sign out, sign in as the member and open View-only Sched, then ⓘ.
- See: exactly the admin's View-only figures. None of the three notes in the list, in any hover, or under the lines.
- Both sizes. D4476.

**3 ★ Published day.** Sign and publish day F with all three notes showing.
- See: publishing is not stopped. View-only Sched reads N − 3 on "Original — as issued". Edit Schedule still shows all three notes and the red text, with nothing pending.
- Both sizes. D4476, D4474.

**4 Published day, View-only's "Working draft".** After 3, make a small ordinary change, such as a remark. On View-only Sched pick the Working draft, as admin and as member.
- See: the three notes are still absent, and no "new once signed" or "goes away once signed" row is about one of them. The pending chip counts only the remark.
- Both sizes. D4476, D4478.

**5 ★ A look back.** Publish day F, change a remark, publish AL1. On Edit Schedule, then the board, look at ORIG and then at AL1; open ⓘ during each look.
- See: ORDER and the other warnings, without the three notes, no ✕ on any line, and no red text. The count matches View-only's for that version. "← Back to live copy" brings all three notes and the red text back.
- Both sizes. D187, D4476.

**6 ★ The three notes are the day's only issues.** Use a quiet day. Clear or fix everything else, and leave one line such as `RU IN TIME TBC`. Compare Edit, the board, View-only and both ⓘ windows, then repeat on a look back.
- See: Edit and the board say 1 issue. View-only has no issues bar at all, and its ⓘ says "Nothing flagged — this day is clean ✓". On a look back the board's panel says "No conflicts flagged".
- Then hide the note. Edit shows a quiet "✓ No issues" bar that opens to the struck line. View-only still has no bar.
- Then add a real warning and hide it too. View-only now shows "✓ No issues" with only that line struck.
- Both sizes. D4476, D475, and the approved page's words "the issues bar goes as well".

**7 ★ Published: hide each note, then flag it again.** On published day F press ✕ on NONE, EARLY and UNSURE in turn, once from the week and once from the board. Then press each arrow.
- See after every press:
  - the line struck, and the count one lower;
  - no "1 pending", "Not yet signed" or Publish AL1;
  - the sign-off line and the version tag unchanged;
  - nothing in "To go out";
  - View-only unchanged throughout.
- Both sizes. D4478.

**8 ★ Published: a hidden note beside an ordinary hide.** Hide NONE, then ORDER.
- See: exactly "1 pending", and the one line under "To go out" is ORDER. Publish AL1 is locked until four sign.
- Sign all four, then hide EARLY and flag NONE again. All four names stay.
- Publish AL1. Nothing is pending, and ORDER is struck on View-only.
- Desktop; the count and sign-offs also on a phone. D4478, D471.

**9 An amendment published while a note is hidden.** Hide UNSURE, change a remark, sign, publish AL1.
- See: AL1 counts one item. UNSURE stays hidden on Edit, with no red text. Flag it again: still nothing pending.
- Look at ORIG and at AL1: neither shows UNSURE.
- Desktop. D4478, D4476.

**10 ★ Loading a version back.** Publish with NONE showing, hide NONE and ORDER, then look at ORIG and press Load onto working copy.
- See: the button says "Discard 1 edit", not 2. After the load NONE is still hidden with no red text, ORDER is flagged again, and nothing is pending.
- Second half: fix RU's line, publish AL1, then load ORIG. RU's old line returns and its note comes back struck.
- Desktop; the button also on a phone. D98, D4478. Leaving the hide is the agent's reading.

**11 Unpublish.** On published day F with NONE hidden, press Unpublish, then sign and publish again. Do it once from ORIG and once from AL1.
- See: NONE stays struck throughout, and no pending is left after publishing. View-only never shows it, neither while the day is a draft nor after.
- Desktop. D469, D101, D4478.

**12 A saved plan.** On a draft day hide NONE. Press + Alt Plan, change RU's line in the new plan to `RU IN TIME 0400`, and switch between the plans. Also look at the plan not in use.
- See: a look at a plan has no warning list and no red text. In the new plan the new EARLY note shows. Back on the first plan NONE is still hidden.
- Desktop. D469 (a hide belongs to the day), D475.

**13 Every way into the issues list opens the same thing.** On day F: tap the day bar; press ⓘ and tap a row; tap a puck that has a warning; go to View-only Sched with a note selected on Edit.
- See: the puck's narrowed list never holds one of the three. On View-only nothing is lit for a note that is not there, and no "Clear focus" stands alone.
- Both sizes. D4476.

**14 ★ A tap on a line below a left-out note.** On View-only, on a look back and in the ⓘ window, tap each remaining line in turn. ORDER sorts above the notes; long day and crew-check lines sort below them.
- See: the page goes to that very man or box and lights that crew, never the line three places off. The lit row in the list is the one tapped.
- Repeat with a note hidden, and on the Working draft.
- Both sizes. D4476. The unit test compares positions only; it does not press.

## B. Hide, and what brings the note back

**15 ★ One tap clears both.** On draft day F hide each note from the week, then flag it; do the same from the board.
- See: the struck line and the missing red text at the same moment, on the page pressed. Open the other page: the same. The other notes' red text under the same wave stays. The arrow brings the text back.
- Compare with the approved pictures `hide-lines-new-phone`, `hide-lines-new-desk` and `board-new-cut-desk`.
- On a phone, picture it right after the lift and again once settled. The lines below move up when the red text goes: is the next ✕ now under the finger?
- Both sizes. D4477, D469.

**16 ★ The same words in two waves.** Type `RU IN TIME TBC` as line 2 of wave 1 and of wave 2. The demo has VL and RU in both waves every day, so this is ordinary.
- See (by reading): both waves show the red text, but the list has one line, and its ✕ clears both. A tap goes to wave 1 only.
- Then fix wave 1 only: wave 2's note stays hidden. Also hide first with wave 1 alone, then type the same in wave 2: it arrives already hidden, with nothing red.
- Do not pass this. Picture it as an open reading (O1).
- Both sizes. D4477.

**17 ★ Hide, then mistype the same line another way.** Hide NONE on `RU IN TIME TBC`. Retype the line as `RU IN TIME 10:0`, then `RU IN TIME 2590`.
- See (by reading): the note's words are the same, so nothing red shows, while typing or after leaving. RU has no in-time.
- Picture it as an open reading (O2): D4477 against D4462.
- Both sizes.

**18 ★ Hide, then change what the note depends on.** Hide the note, make each change, and look at the list and the red text:

| Hidden | Change | Expected |
|---|---|---|
| EARLY | VL's take-off 12:40 to 12:50 | back (its words hold the take-off) |
| EARLY | line to 0410 | back |
| NONE | RU's take-off moved | stays hidden |
| NONE | RU's take-off cleared, then typed again | gone, then struck again |
| UNSURE | 1600 to 1530 | back |
| any | RU renamed RX in its callsign box | the note says something new and shows |
| a whole-wave note ("WAVE 1: …") | the wave's title changed | back |
| any | fix the line, then type the first words again | comes back struck |

- Desktop. D4477, D469.

**19 Hide, then move the line's place in the list.** Hide NONE on line 2. Then, each from fresh:
- delete line 1;
- drag line 2 above line 1 on the board;
- press Auto sort;
- press "+ In-time";
- cut line 1 into two.
- See (by reading): the note comes back whenever its line number changes, though the line did not change. It is already filed in [INTIME-WALK-SMALL-FINDS] as a note only. Check that the returned red text and the list agree. Picture it for O3.
- Board, desktop; one case on a phone. D4477.

**20 Two notes and a warning on one wave.** In wave 1 type `VL IN TIME 1200` (later than its 10:20 brief) and `RU IN TIME TBC`.
- See: both sentences in red, and both lines in the list. Hide NONE: only its sentence goes. Hide ORDER: the text is empty and no gap is left.
- Then give VL a wrong R box time: a hidden order warning's words must not linger. By reading, the R box's hover still holds them.
- Both sizes. D4477 with its reading, D469.

**21 ★ Undo and Redo of a hide.** Do it on a draft day and on a published day, with the top bar's pair and the board's pair. Hide, Undo, Redo; then hide, change a remark, Undo twice.
- See: list, count and red text move together each time. On the published day nothing goes pending at any step, and signed names stay.
- Both sizes. D469, D4478.

**22 ★ The hide is saved, though it is the only change.** On a published day in a week never otherwise touched since it was published, hide NONE and wait for "Saving…" to go. Reload. Then go to another week and back.
- See: still struck, no red text, nothing pending.
- Also as the only change in an untouched draft week.
- Both sizes. D469, D4478.

**23 ★ Another person's session.** Admin 1 hides NONE and signs out. The member signs in, then admin 2.
- See: the member sees no note and no struck line. Admin 2 sees it struck and flags it again. Admin 1 signs back in and sees it flagged with its red text.
- Desktop. D469, D4476.

**24 Hide with the caret still in a line's box.** Put the caret in RU's line and press the ✕ of its note in the list. Then again with a half-typed change in the box, then with the caret in VL's line.
- See: the note pressed is the one hidden, or he is told it is no longer raised. The red text goes even though the caret was in that wave. Type on in VL's line: RU's hidden text does not come back.
- Phone by touch, desktop by mouse, board and week. D4477, D4462.

**25 The change history of a hide.** Draft day: admin hides NONE. A member opens that day's changes on View-only. Repeat on a published day.
- See (by reading): the history writes "Warning · RU: no in-time found…, flagged → hidden", and on a draft day the member's heading counts it as "1 new". Picture it for O4.
- Both sizes. D4476 against D169, D211.

## C. The notes themselves and D4473

**26 ★ The third note, all its wordings.** Start on a wave with take-offs. Type each, leave the box, read the red text and the list:
- `VL IN TIME 1000 CHANGED TO 0900`: "two times… uses 10:00, not 09:00".
- `VL IN TIME 0600 CHANGED TO 0530 CHANGED TO 0545`, for the "more than one time" wording: it must name the time the bold shows as used.
- `VL IN TIME 0900 UR 1000`, with no line for RU: "RU: no in-time. The app can't tell who the 10:00… is for."
- `0900 VL BRIEF CANX`: "can't tell if the 09:00… is an in-time".
- `BRIEF 1020`: nothing.
- See: heading "In-time — not sure of a time on a line" on the week. Never both NONE and UNSURE for one formation on one line. The bold agrees with "The app uses". Compare with `whether-new-*` and `many-new-*`.
- Both sizes; does the longest wrap cleanly? D4474.

**27 When the third note may show.** Make a new wave with "+ Wave" and "+ In-time". Type an UNSURE line before any take-off, leave the box, then type the take-off. Then go back into the line and type.
- See: nothing red before the take-off, the note once it is typed, quiet while typing in that line, and back on leaving. Escape restores the line and its note.
- Board and week. D4462, D4474.

**28 ★ A formation's job on the wave's line.** In wave 1, as the only line, type `IN TIME 0900, VL TO DO WX`, then `VL TO DO WX, IN TIME 0900`, then `VL IN TIME 0900`, then `VL TO DO WX IN TIME 0900`.
- See: in the first two only 09:00 is bold, RU has no note, and RU's crew reads as in at 09:00. In the last two VL is bold and VL's alone. RU gets UNSURE or NONE only where the rules say so.
- Check RU's man by a rest or long-day line that quotes his report. Do the same on View-only and after publishing.
- Both sizes for the bold; desktop for the hours. D4473.

**29 A job line beside a formation's own line.** Line 1 `IN TIME 0900, VL TO DO WX`, line 2 `RU IN TIME 1000`.
- See: VL 09:00 and RU 10:00, with no note. Then delete line 2: RU goes to 09:00. Undo.
- Desktop. D4473.

**30 The Logic page.** Read the "not sure" line and the order check's fold with its new sentence, as admin and as member. Then set the filter to "Fired this week (n)" on day F, and again with all three notes hidden.
- See: the words match the approved ones, and no jargon.
- By reading, a member's "Fired this week" still lists all three checks, and hidden ones still count. Picture it for O5.
- Both sizes. D4474, D4476.

**31 A Logic setting changed under a published day.** Publish day F. On Logic change "Nominal report before T/O", then hide a note on that day.
- See: the day does not turn pending because of the hide, and its other warnings do not flip between the old and new settings from one press to the next.
- Desktop. D4478, D2005.

## D. The phone's STANDALONE label

**32 ★ The label everywhere, phone and desktop.** Turn a wave to BB, then AVALON, then SC, by a typed title on the week and by the board's list. Look at Edit Schedule, View-only (draft and published), a look back, and the next-week preview.
- See: on a phone BB and AVALON say just "STANDALONE", on one row with the title, inside the screen. On a desktop, the full label. SC as before. Type a B on the BB line: "STANDALONE · FLIES" at both sizes.
- D4475.

**33 The label at in-between widths.** Try 375, 402, 620 and 621 wide, and the phone turned sideways (874 wide).
- See: no overflow at any width. By reading, a sideways phone gets the full desktop label. Picture it for O6.
- D4475.

## E. The ordinary day, and what was never walked

**34 ★ The plain-user round.** A scheduler builds a wave from nothing: title, "+ In-time", callsigns, take-offs, landings and crew. He types one line wrongly, reads the note, fixes it, hides another he means, opens and closes ⓘ, Traffic, Insights and the changes window by ✕, Escape and a tap outside. He signs, publishes, changes one thing and publishes AL1. Then a member reads the day.
- See: nothing about in-time typing reaches the member. Every window closes with the page as it was.
- Both sizes, without the "find your way" guide. D1557.

**35 ★ The free-crew strip after an in-time changes.** On Monday open Available crew. Bands should read up to 16:20 and from 16:20, wave 2's earliest in-time. Change wave 2's `1620H… RU` line to 1500, then to `RU IN TIME TBC`, then back.
- See: the band edge moves to 15:00, then to VL's 16:45, then back. The names follow: a man busy only from 15:00 joins the first group. "Available all day" does not change.
- View-only keeps the published edge on a published day until the AL.
- Both sizes. D4473, D45.

**36 ★ A SANS man's hours after an in-time changes.** File a SANS man Fly 10:00–18:00 and seat him on VL in wave 1. Set VL's in-time to 09:40, then 10:00, then `TBC`.
- See: at 09:40 the amber "SANS: available 10:00–18:00 only" shows, and with the seat picked the crew list strikes him. At 10:00 both go. With TBC the app says what it now judges him by, and the list and strike agree.
- Repeat with a whole-wave line, `IN TIME 0940, VL TO DO WX`. The SANS line shows on View-only; the in-time note does not.
- Both sizes. D4473, D4476, D2570.

**37 The day-details window (ⓘ).** Open it from Edit, View-only, the board and a look back, and with day F's notes both shown and hidden.
- See: the severity counts (warning, advisory, note) match its own list and that page's bar. Struck lines are uncounted. Undo with the window open updates it at once. Each way out closes it.
- Both sizes. D472, D4476, D1645.

**38 The spreadsheet and the PDF.** On day F, published with a change waiting, press the export and Export as PDF.
- See: the file holds the published version and has no in-time line, note or red text. Its Brief column is unchanged by the notes. A BB wave's label is the wave's name alone.
- Open the CSV itself, and picture the print in Chromium and WebKit.
- Desktop. The export's "published version" rule, D4476.

**39 ★ Cut lines, then dragged.** On the board type `VL IN TIME 0900 RU IN TIME 1000` in one box and leave it: two lines. Then:
- drag the second above the first;
- drag the whole wave below wave 2 by its grip;
- press Undo twice.
- See: each line keeps its words and bold. Each formation keeps its in-time, and the red text belongs to the right wave after the move. On a published day the move is one pending change with the line marked. A hidden note under the moved wave stays hidden if its line number did not change.
- Desktop by mouse, phone by touch, slowly and quickly. D4444, D594, D4477.

**40 ★ Turn a wave with a hidden note to BB and back.** Hide NONE, then type BB over the title, then WAVE 1.
- See: as BB no lines, no note, and one issue fewer to count. Turned back, the lines return and the note is still struck, with no red text. On a published day only the turn is pending.
- Both sizes. D4425, D4477, D4478.

**41 ✕ Wave and Undo with a hidden note.** Hide a note, remove the wave, Undo.
- See: the wave returns with the note still struck and nothing red.
- Desktop. D469.

**42 Long lists and narrow windows.** With all three notes, one hidden, look at the week's list and the board's side column at 1536, about 1000 and 402 wide.
- See: the long UNSURE sentence never runs under its ✕, the arrow is at full strength, and the struck words are readable. The red text under the lines never pushes sideways.
- D475, D4474.

## F. Looks only his iPhone can settle

**43 The phone's own keyboard.** Type `VL IN TIME 0900`, press Return, type `RU IN TIME TBC`, tap away. Tap a note's ✕ with the keys up.
- Look for: does the keyboard change the capitals or swap in long dashes or its own word corrections; is the box above the keys; does Return make the second row; is the right note hidden; does the page jump when the red text goes.
- D4462, D4477.

**44 The phone's paste menu.** Copy two lines from Notes or WhatsApp, hold in an In-time box and paste.
- Look for: plain words, two lines after leaving, the red text right at once.
- D4318.

**45 STANDALONE in the iPhone's own letters.** BB and AVALON on his phone, upright and sideways.
- Look for: one row, nothing cut.
- D4475.

## Tests that already hold it, so no walk is needed for the repeated cases
All in `raptor-port/src/` unless named.
- **`ui/intimehide.test.tsx`**
  - D4476: each note absent on View-only for a draft day, a published day, the Working draft, its ⓘ and a look back; list positions kept; Insights; not "new once signed".
  - D4477: ✕ and arrow on both pages; only that note goes; typing in another line; back when it says something else.
  - D4478: each note hidden and flagged; beside another hide; sign-offs; Load; an amendment out with it hidden.
  - It works from built strings and real clicks in a pretend browser. It has no reload, Undo, member sign-in, second wave, or tap that goes somewhere.
- **`engine/intimeshare.test.ts`:** D4473's lines in both orders and their neighbours; when "not sure" is told, that it waits, and how often it falls on ordinary lines. The many wordings need no walk beyond 26 and 28.
- **`engine/intimerule.test.ts`:** the notes' words, the 8-hour edge and midnight, cancelled formations, one take-off being enough.
- **`ui/intimequiet.test.tsx`:** quiet while typing, "+ In-time", window left and returned to.
- **`ui/intimepress.test.tsx`:** the ✕ pressed as a box is left hides the warning pressed.
- **`ui/intimesplit.test.tsx`, `ui/intimelook.test.tsx`:** splits, pastes, bold, marks, Undo and Redo of lines.
- **`ui/reportnote.test.tsx`:** the same sentence said once.
- **`ui/titleturn*.test.tsx`, `ui/intimes-hidden-standby.test.tsx`:** the turn to standby and back. None has a hidden note, so 40 stays.
- **`e2e/sched-phone.spec.ts`, `ui/standbyflies.test.tsx`:** the BB label on Edit Schedule at 402 and 1536. AVALON, View-only, the preview and sideways are not held.
- **`engine/warnhide.test.ts`, `ui/warnhide-readers.test.tsx`:** ordinary hides on pucks and lists.
- **`ui/export-published.test.ts`:** which version is exported.

**Lesson 29 (the page open past midnight):** cannot apply, because no part of this change reads today's date.

## Open readings: show him both sides, never mark as a pass
- **O1 (16). Two waves, same callsign, same words.** One line in the list, and one ✕ silences both, including one typed later. No ruling covers it. D2001's idea for clashes (a hide belongs to its own items) points the other way. I think this is the likeliest real complaint.
- **O2 (17). A hidden "no in-time found" stays silent for a new mistake on the same line.** D4477 says it returns only if what it says changes. D4462 says a half-typed time is told at once. The cost is a man left with no in-time and nothing on screen.
- **O3 (19). A hidden note returns when only its line number moved.** By the letter that is "what it says changed"; in his sense probably not. Filed as a small find, not put to him.
- **O4 (25). Members read the note's words in the change history**, and may see "1 new" for a hide. D4476 says only schedulers see them; D169 and D211 say members see every change.
- **O5 (30). Logic's "Fired this week"** counts the three notes for members, and counts hidden ones.
- **O6 (33). "On a phone" is built as 620 wide or less**, so a phone held sideways gets the desktop label.
- **Agent's readings already taken, worth a line to him:**
  - Insights leaves the notes out for schedulers too, so it can disagree with Edit Schedule's own bar.
  - A look back leaves them out.
  - Load keeps the hide.
  - Flagging one again on a published day makes nothing pending.
  - The out-of-order red text goes with its hide.

## Where two rulings pull apart
1. **D4477 and D4462:** O2.
2. **D4476 and D169/D211:** O4.
3. **D475 and D4476.** D475 has everyone see a hidden line struck, and a quiet "✓ No issues" bar when all are hidden. D4476 has View-only show neither for these three. The later wins and the approved page says so; walkers must not report the missing bar as a fault (6).
4. **D187 and D4476.** A look back shows "the warnings that version went out with", now less three. The later wins.
5. **D471 and D4478.** One ✕ looks the same on every line, but on a published day some wait and three do not. The passing note after the ✕ is the same for both kinds. In 7 and 8, ask whether a scheduler could tell which happened.
6. **D4473 and D504.** A name in a job no longer takes the line, but `VL TO DO WX IN TIME 0900`, with no comma, is still VL's alone. RU then depends on a note to be noticed (28).

## If only ten can be walked
1, 3, 7, 10, 14, 16, 17, 22, 28, 34. Then 35, 36 and 39, as they were never walked.
