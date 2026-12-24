SCENARIOS, DESIGNER ONE: [INTIME-ONE-RULE], what changed since the last walk (commit 2ffc1afefc). I read the rulings, the plan's §17, the diff, the tests and lessons. I ran nothing and changed nothing. Anything marked "from the code" is read, not reproduced.

**Thinking level:** the brief asks for high. My run's own setting reads lower than that, so check what I was started at before counting this as a high-level design.

## Fixture
Tuesday 14 Jul of the demo week: VL and RU fly in BOTH waves.
- Wave 1: VL off 08:40, RU off 09:40.
- Wave 2: both off 14:40. In-times are 12:00 (VL) and 11:40 (RU).
- Type every line through the app's own boxes. Then compare each note's words on screen.

The three notes on wave 2:
- NONE: `RU IN TIME TBC` on line 2.
- EARLY: `VL IN TIME 0600`.
- UNSURE: `VL IN TIME 1000 CHANGED TO 0900`.
- ORDER, the ordinary comparison: `VL IN TIME 1300`, later than the brief.

"Both" means desktop 1536 and phone 390. ★ marks the ones that matter most.

## A. An ordinary day
**1 ★ Plain-user round, scheduler.** Edit Schedule, both. Start: Tuesday a draft.
- Type a plain in-time for VL and one for RU, and leave the box. Open the day's issues, tap the RU line, close the list. Open and close the ⓘ by its ✕, by Escape and by a tap outside. Open the board and press ✓ Done. Undo, Redo.
- See: no note for good lines; the bold right; every window closes and leaves the page as it was. (§7.0a, D4460)

**2 ★ Plain-user round, member (`us`).** View-only Sched, both. Start: Tuesday a draft with NONE, EARLY and ORDER on it, then the same day published.
- Open the issues, tap each line, open the ⓘ, open Insights, swipe to the next day and back.
- See: NONE and EARLY nowhere, not even struck; ORDER there in red; the lines themselves shown as typed, with no red text under them; no ✕ or arrow. (D4476)

**3 ★ Hide one, start to finish.** Edit Schedule, both. Start: NONE on Tuesday, a draft.
- Leave the box and read the red text. Open the issues, press the ✕, look under the wave, press the arrow.
- See: the line struck where it stood; the count down by one; the red text gone, leaving no empty red strip or gap; the arrow brings all of it back. Picture list and lines together, and compare with the drawings `hide-lines-new-*` and `hide-list-phone`. (D4477, D469, D472)
- On the phone the list and the lines are far apart. Picture what tells him the red text went (lesson 3).

**4 The same on the Scheduler Board.** Desktop, phone, and the phone's desktop layout.
- Hide there, press ✓ Done, look at the week. Hide on the week, open the board.
- See: both pages agree at once, and the red text is gone on both. Compare with `board-new-cut-desk`. (D4477)

**5 ★ Published with a note, then hidden.** Edit Schedule, then the board, both. Start: sign and publish Tuesday with NONE showing.
- Press the ✕, then the arrow.
- See: ORIG stays; no "1 pending"; no "Not yet signed"; no Publish AL1; sign-off boxes unchanged; the ⓘ shows no unpublished edits. Compare with `ask-new-*`. (D4478)

**6 ★ All three on one published day, with ORDER and a crew-rest line beside them.**
- Hide the three: nothing pending. Hide ORDER: 1 pending. Hide the crew-rest line: 2 pending. Flag both of those again: 0.
- See: the "To go out" list names only ORDER and crew rest, and a tap on each lands on its own line. (D4478, D471, D98)

**7 ★ Signed for a real change, then hide a note.** Start: published; change one remark; sign all four.
- Hide NONE, then flag it again. Then publish AL1.
- See: the four names stand throughout; AL1 lists the remark only; 0 pending after. Then hide ORDER on a day signed again: the names fall. (D4478, D103)

## B. Who sees what
**8 ★ An admin on View-only Sched.** Both. Start: the three notes and ORDER on published Tuesday, plus a draft Wednesday with one note.
- Go Edit Schedule → View-only → Working draft → back to the published face → Edit Schedule.
- See: the notes absent on View-only in every state, count and bar colour included; back on Edit Schedule all are there. (D4476, `view-new-*`)

**9 ★ The three notes as the day's only issues.** View-only, both, member and admin. Start: a day cleared of every other warning.
- (a) As a draft. (b) Published. (c) With all three hidden.
- See: no issues bar at all on View-only, no odd gap where it stood, and the ⓘ reads "Nothing flagged — this day is clean ✓". On Edit Schedule: "3 issues" in amber, then with all hidden a grey "✓ No issues" that still opens. On the board: "No conflicts flagged". (D4476 and his page, D475)

**10 ★ A tap on a list line that sits after a note left out.** View-only, both; also the look back (12) and the ⓘ. Start: EARLY above a SANS or long-day line in the list.
- Tap every line in turn.
- See: each tap lights and scrolls to its own people, never the neighbour's. In the ⓘ, the tap closes the window and lands on the right line. (D4476; a test holds the numbering, the landing needs the walk)

**11 A note focused, then the page changed.** Desktop. Tap NONE on Edit Schedule so the wave is lit, then press View-only Sched and open the list.
- See: nothing left lit, and no "Clear focus" for a line that is not there. (D4476)

**12 ★ A look back at an issued version.** Edit Schedule week and board, both. Start: ORIG issued with NONE and ORDER; AL1 out since with EARLY.
- Look at ORIG, look at AL1, press the ⓘ in each, come back to live.
- See: no note in the list, count or ⓘ of a look; ORDER there; back on live the notes return with their ✕. (D187, D4476)

**13 A saved plan.** Edit Schedule and View-only, desktop. Start: a day with NONE hidden.
- "+ Alt Plan", type a line in the plan that raises EARLY, switch plans both ways, look at each.
- See: the hide stays with the day (a plan carries none); no note on View-only's look at a plan. (D469, D4476; see reading R3)

**14 The two counts side by side.** Desktop, each figure pictured. Start: published Tuesday with two notes and ORDER, plus a draft Wednesday with one.
- Read: Edit Schedule's bar, the board's heading, the ⓘ on Edit Schedule, View-only's bar and ⓘ, Insights (by day, by type, the week's total) opened from each page.
- See: Insights equals View-only for every published day and every untouched draft, the type list has none of the three, and Edit Schedule is higher by exactly the shown notes. (D4476, D472, D478; R4)

**15 The change history, read as a member.** View-only → the day's count or its History, phone. Start: a scheduler hid NONE on a draft day and on a published day.
- See and picture what the member reads. From the code, one line "Warning · RU: no in-time found … flagged → hidden" is written on "The day" for everyone, and a draft day's heading may say "1 new". That gives him the words D4476 took off his page. Record it, do not pass it. (D4476 against D169, D469; R5)

## C. When the note comes back, and when it should not
**16 ★★ Hidden for "TBC", then a real slip in the same line.** Edit Schedule and board, both. Start: `RU IN TIME TBC`, its note hidden.
- Type `RU IN TIME 10:0` and pause; leave. Then `2590`. Then `RU IN TIME 10`.
- See what he is told. From the code, the words are the same as the hidden ones, so nothing shows: RU has no in-time and the app is silent, both while typing and after. D4477 allows it; D4462 and D4405 say a half-typed time is told at once. (R1)

**17 ★★ VL or RU in both waves, the same words.** Both. Start: `RU IN TIME TBC` as line 2 of wave 1 AND of wave 2.
- Open the list and count; tap the line; hide it; look under both waves. Fix wave 1 only.
- Separately: hide it in wave 1 first, and only then type it in wave 2.
- From the code: the list shows one line for the two, the tap goes to wave 1 only, one ✕ clears the red text under both, and a note typed later in wave 2 arrives already hidden, so nobody ever sees it. Every weekday of the demo that flies two waves has this shape. Repeat with UNSURE. (D4477, D469; R2)

**18 ★ Its place in the list changes.** Board, desktop and phone. Start: NONE on line 2, hidden.
- Drag that line to line 1; then Auto sort; then delete the line above it; then "+ In-time".
- See: the words now say "line 1", so the note is back unhidden, in the red text and the list together; moved back to line 2 it is hidden again. (D4477 "what the note says changes"; R6)

**19 The take-off changes.** Edit Schedule, desktop. Start: EARLY hidden.
- Change 14:40 to 15:40, then to 13:00, then clear it.
- See: back, saying 15:40; gone at 13:00 because it is no longer early; none with no take-off. Put 14:40 back: hidden still. (D4477, D4462)

**20 The callsign or the wave's title changes.** Board, desktop. Start: NONE for RU, and an `IN TIME TBC` whole-wave note, both hidden.
- Rename RU to RX in its callsign box; rename WAVE 2.
- See: each returns under its new name, or turns to the right other note; red text and list agree. (D4477)

**21 ★ Words of the line changed, the note's words the same.** Phone. Start: NONE hidden.
- `RU IN TIME TBC` → `RU IN TIME TBC, WX`.
- See: still hidden. Then `RU IN TIME 1140`: no note, and the time bold. (D4477)

**22 ★ One line, two warnings.** Both. Start: line 1 `VL IN TIME 1300 CHANGED TO 0600`, so UNSURE and ORDER speak of the same line.
- Hide UNSURE only; undo; hide ORDER only; hide both; flag one.
- See: the red text keeps exactly the one not hidden, whole and once; the bar's colour goes red to amber when ORDER goes. (D4477, D475)

**23 Hidden while the box is being typed in.** Desktop, and phone with the keys up. Start: NONE on line 2, the caret in line 1.
- Press the ✕ of line 2's note straight from the box.
- See: line 1's words saved; the note pressed is the one hidden, never its neighbour; the red text right at once. (D469, D4477)

## D. Undo, reload, other people, versions
**24 ★ Undo, Redo.** Week and board, draft and published.
- Hide → Undo → Redo → edit another line → Undo twice.
- See: the red text follows each step; nothing pending at any step on the published day; the screen stays put when the change is in view. (D469, D4478, D672)

**25 ★ Reload, sign out, another admin, a member.** Desktop. Start: NONE hidden on a published day.
- Wait for the save, reload, sign in as the other admin, flag it again, sign in as the first. Then as a member.
- See: hidden for everyone, red text included, until flagged; the day still 0 pending after each load; the member sees nothing throughout. (D469, D4478)

**26 The week changed and back.** Phone, by swipe, and desktop, by the calendar. Start: NONE hidden on Tuesday; the same line typed on the next week's Tuesday.
- See: next week's note shows, this week's is still hidden on return. The next-week peek shows no note. (D469)

**27 ★ An amendment published while a note is hidden.** Edit Schedule, then View-only.
- Hide NONE, change a remark, publish AL1. Flag NONE again. Look at ORIG and AL1.
- See: 0 pending after the flag; no Publish AL2; View-only the same before and after. (D4478)

**28 ★ Unpublish.** Start: published, NONE hidden since, ORDER hidden since (1 pending).
- Unpublish, publish again.
- See: both still hidden on the draft; after publishing, 0 pending; View-only without NONE and with ORDER struck. (D4478, D471)

**29 ★ Load an older version back.** Desktop and phone. Start: ORIG with NONE and ORDER; since then both hidden, and a remark changed.
- Look at ORIG and press the load.
- See: the button's number counts the remark and ORDER, never NONE; after the load ORDER is flagged, NONE stays hidden, 0 pending. Then load over a version whose line 2 has other words: its own note shows. (D98, D4478; "a load leaves the hide" is the agent's reading)

**30 ★ A Logic setting changed while the day is out.** Desktop. Start: published Tuesday, NONE on it, nothing waiting.
- Raise crew rest on the Logic page. Read Tuesday's list. Hide NONE. Read the list again.
- See: no new warning appears because of that hide; the day is still judged by the settings it went out with and still reads nothing pending. Then hide ORDER: now it may move to today's settings. (D4478, D2005, D2013) No test holds this.

**31 "Nominal report before T/O" changed.** Desktop. Start: published with `VL IN TIME 0900 UR 1000`-type UNSURE.
- Change the setting to 1 h, then 6 h.
- See: the published day never goes pending over a note nobody on View-only sees; a draft day's note may come or go. (D4478, D4474, D2005)

## E. The whole wave's time and a formation's job (D4473)
**32 ★ Both orders, and who it moves.** Edit Schedule, then board, View-only and the ⓘ, both. Start: wave 2 with one line only.
- `IN TIME 1000, VL TO DO WX`; read crew rest for an RU man who flew late on Monday. Then `VL TO DO WX, IN TIME 1000`.
- See: only 10:00 bold, VL plain; RU's man warned from 10:00 in both orders, on every page alike. Then `VL IN TIME 1000`: VL bold, RU no longer in from this line. (D4473, D4460)

**33 Its edges.** Desktop; words may be typed fast in one box.
- `VL TO DO WX IN TIME 1000` (no comma: VL's) · `1000 VL TO DO WX` (VL's) · `IN TIME 1000, VL TO DO WX` over `RU IN TIME 1100` (RU 11:00, VL 10:00) · `VL IN TIME 1000 JOIN RU FOR LUNCH` (RU in too, D504).
- See the bold on each, and whether a scheduler would see that the comma changed who is in. (D4473; the "no comma" gap was left on purpose)

**34 Published, then the line made a job line.** Start: ORIG with `VL IN TIME 1000`, on a weekend or holiday if one can be flown.
- Change it to the whole wave's.
- See: one pending change; View-only and Insights stay until AL1; RU's OIL and work hours move only then. (D4473, D498, D478, D45)

## F. The third note's words (D4474)
**35 ★ Four wordings, read as a scheduler.** Edit Schedule and board, both.
- `VL IN TIME 1000 CHANGED TO 0900` · `VL IN TIME 0900 UR 1000` · `0900 VL BRIEF CANX` · `VL IN TIME 1000 CHANGED TO 0945 CHANGED TO 0930`.
- See: the words in the approved table; the heading "In-time — not sure of a time on a line"; "line N" is the line on screen; quiet until the box is left and the take-off typed; publishing not stopped; no "no in-time found" beside it for the same formation. On the phone the two longest wrap inside the wave and cover nothing. Compare with `whether-new-*` and `many-new-*`. (D4474, D4462)

**36 The Logic page's two new lines.** Both. Find "not sure" in the filter; read the order check's long line naming D4473's examples. A member and an admin can both follow it; nothing runs off the phone. (D4474, D4473)

## G. The label (D4475)
**37 ★ BB, AVALON, SC, flying and not.** Edit Schedule, View-only and the next-week peek, at 360, 390, 620, 621, 844×390 (phone on its side), 1100 and 1536.
- See: at 620 and under, just "STANDALONE" on the title's row; flying keeps "· FLIES"; above that the full label, and at 621, 844 and 1100 check it wraps or fits without running off or pushing the row. A test covers 402 and 1536, a BB wave, Edit Schedule only.

**38 In-time notes with a turned wave.** Both. Start: NONE hidden on wave 2, published.
- Type BB over the title; then WAVE 2.
- See: as BB no lines, no note, no list line on any page; back again, the lines return and NONE is still hidden. The day's pending is about the title only. (D4425, D4461, D4477)

## H. Never walked before
**39 ★ The free-crew strip.** Edit Schedule week, both. Start: Tuesday, wave 2 in at 11:40; the two men on the OFT 09:30–11:00 read free for wave 2.
- Change RU's line to `RU IN TIME 1000`, leave the box, read the strip.
- See: wave 2 now starts at 10:00, so those two drop out of it and wave 1's band ends at 10:00. Undo puts it back. Then `IN TIME 1000, VL TO DO WX`: the same answer. (D4473, D504)

**40 ★ A SANS man's hours.** Edit Schedule, crew list, board and View-only, both. Start: an RU SANS man in wave 2 whose filed hours just cover him.
- Move RU's in-time two hours earlier; then to `RU IN TIME TBC`; then hide that note.
- See: the first gives "SANS: available … only. Planned on RU ACM (T/O 14:40)" and an amber "A" on his puck; with TBC his hours fall back to the step; hiding the NONE note changes neither his flag nor his hours; members do see the SANS line. (D2583, D4476)

**41 The ⓘ in every state.** Both. Draft, published, Working draft, a look, a saved plan; as scheduler and member.
- See: its count, its "advisory" figures and its list agree with the day's own bar on that page each time; a hidden note struck on Edit Schedule; press Undo with it open and it follows. (D4476, D472, D1645) A test holds the list, not the figures.

**42 The spreadsheet and the PDF.** Desktop; print pictures in Chromium and WebKit. Start: published Tuesday with changed in-times, all three notes, one hidden; plus a draft day and a BB wave.
- Export to Excel and open the file; Export as PDF.
- See: no note's words in either; the file is the published version; Brief, Rally, take-off and landing unchanged by an in-time; no time damaged. The sheet has no in-time column at all: record it as today's behaviour. (D469, D4476, lesson 18)

**43 ★ A wave with cut lines dragged to a new place.** Board and week, both; by its grip, slowly and as a quick pull; draft and published. Start: wave 1's box typed as `VL IN TIME 0600 RU IN TIME 0700`, cut in two; wave 2 with NONE hidden and EARLY showing.
- Drag wave 2 above wave 1; then Undo.
- See: both cut lines travel with their wave in order; the bold right; EARLY under its own wave; the hidden note still hidden; a tap on EARLY lands on the moved wave; the published day pending for the move only. (D4444, D594, D4477)

## I. Only his iPhone can settle
**44 His keyboard and paste menu.** One recording asked for: on Edit Schedule and on the board, tap an In-time line low on the screen, type, and paste two lines from Notes with the phone's own menu. Then, keys still up, tap the ✕ of a note.
- To see: the box above the keys; the paste cut into lines; the red text not hidden behind the keys; the first tap hides the right note. (Lessons 5, 6, 21)

**45 His letters and the two looks.** On the preview: "STANDALONE" on the title's row with Apple's letters; the longest "not sure" note under a wave; the struck line and its arrow under his thumb. (D4475, D4474)

## Already held by a test, no walk of its own
All are in `src/ui/intimehide.test.tsx` unless said. They work the page in a test, without a layout, so the starred walks above still stand.
- Each note absent on View-only: draft, published, Working draft, ⓘ and look back.
- ORDER still shown there.
- Hide and flag again on both pages; only the one hidden goes; typing in another line keeps it hidden; new words bring it back.
- Published: each of the three quiet both ways; ORDER still waits; a flag-again leaves the four names.
- Load leaves the note; an amendment sent with it hidden stays quiet; "new once signed" never said of a note; Insights leaves them out.
- D4473's many lines and D4474's words and timing: `src/engine/intimeshare.test.ts`. When notes show while typing: `src/ui/intimequiet.test.tsx`. The ✕ pressed from inside a box: `src/ui/intimepress.test.tsx`. The label at 402 and 1536: `e2e/sched-phone.spec.ts`. The ordinary hide in a real browser, with reload and a member: `e2e/warnhide.spec.ts`.

## Gaps no test names
16, 17, 18, 24, 25, 28, 30, 31, 37 (every page but one), 39, 40 and 43, for these notes. I searched the listed test files by title, so check before relying on it.

## Open readings, to show him and never pass
- **R1 (16):** a hidden "no in-time found" stays hidden when the line turns from a deliberate TBC into a typing slip, because the words are the same. D4477 against D4462 and D4405.
- **R2 (17):** the note does not name its wave, so one hide covers RU in both waves. D4477 speaks of "the wave's" red text.
- **R3 (13):** a hide belongs to the day, so the same note in another plan is hidden too.
- **R4 (14):** a scheduler's Insights shows fewer issues than his own Edit Schedule on a draft day. The agent's reading of D478 and D4476, not asked.
- **R5 (15):** members can read a hide's words in the change history. D4476 "only schedulers see them" against D169 "full transparency".
- **R6 (18):** moving a line counts as "what it says changes", because the note carries the line's number.
- **R7:** the agent's readings already built and still his to confirm: flag again makes nothing pending (D4478); a load leaves the hide; ORDER's red text goes with its hide (D4477, told to him on his page).

## If time is short
Walk 16, 17, 30, 5, 8, 9, 10, 29, 32, 40 and 43 first. 16 and 17 are the likeliest to turn up something real: both can leave a formation with no in-time and nobody told.
