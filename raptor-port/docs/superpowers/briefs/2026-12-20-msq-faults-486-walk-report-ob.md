<!-- Chat 488: a Sonnet walker's report, part O10 to O18, J1, 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/ob/ -->

WALKER ob — O10 to O18 and J1, chat 488, 20 Dec 26. Build `index-CgVoaMxr.js` at port 4600, desktop Chromium 1536 at 125%, Sonnet 5.5 at high. All my work is in D:/raptor-work/488/w/ob/. The driver itself also writes a log under RP/.tmp/l441-host, outside my folder. I could not avoid that. Every browser and script I started has ended; each script ended with closeAll, closeFinger and finishWalk. `s.errs` was `[]` in every lane. No page error, failed request or console error.

Nothing was walked on a phone or by touch. That is part P's.

## Summary
- **One real FAIL: J1(b).** With the bell's list open and a "Discard what you typed?" card raised over it, one Escape closes both the card and the list. D4258 says the card takes that Escape first and the list stays. I got it twice in a fresh browser.
- **O14 is NOT WALKED.** It needs a man moved between squadrons and no control moves one (D2659).
- **Four open readings for the host:** O15 on an answered duty, O12 F54 "Only some days", O11 F53(c), and O18's OIL page.
- **A few notes below.**
- Everything else I could build passed.

## Set-up differences from the combined list
Each of these changed how a step was built.
- **150's first admin is Kestrel.** The "New squadron" box offers only Hunter and Kestrel; there is no Mako. In u1 I added Mako to 150 as a person (callsign Mako, id `pmrldi8hi446uqd`, sign-in `mako`) so 150 has a man to file for.
- **A holiday on a weekend makes no line and no list.** I tried Sat 18 with unanswered 149 work on it (`x10.mjs`, run `x10b`). The bell gained no line and the OIL list did not open. So F5, F53 and A4 were built on weekdays.
  - A 142 holiday declared first, with nothing waiting, makes no 142 line.
  - Saber then files his own OD on Tue 21. The question appears and he closes it with ✕, so it stays unanswered.
  - 149's work goes in first. Then the 149 holiday is declared and Later is pressed, which makes 149's line.
  - Thu 23 and Fri 17 have demo inputs in 142. A 142 holiday there makes its own line. My first A4 try used Thu 23 and failed for that reason. I moved A4 to Tue 21.
- **Filing for several people on the Inputs page pre-picks the filer as well** (Hunter, Kestrel). A shared duty on a non-working day cannot be left unanswered there. "Add" stays disabled until Yes or No. The Leave War drag is the only door that leaves it unanswered.
- **"Show 149/150" is off by default for Saber.** I switched it on before his own question existed. With the question waiting, the tap opens the question and the Show row cannot be reached.

## Roll-call rows of my part
Row numbers are the evidence sheet's. Pictures are under D:/raptor-work/488/w/ob/ (folder/file).

| Row | Shows | Works | What was painted |
|---|---|---|---|
| 24, holiday's bell line | YES. "H149 · Tue 21 Jul · 2 inputs need an OIL answer · Kestrel" | YES. The line opens 149's list, with 149 brought into view (O11, O12) | o11b/o11-line.png, o12c/f52-line149.png |
| 27, the list and its Save | YES. Title, count, foot "What is left goes to the schedulers' bells" | YES. Yes to all and Save answered 2 inputs (O17, O18) | o15u/ cards, o18b/w4-list.png, w6-saved.png |
| 28, bell lit and its press, page bar and Board | YES | YES. Own question first, in every case below | o11b/o11-tap1.png, o13e/p-*.png, o11f/a4-*.png, o10c/c-*.png |
| 29, count on a line | YES. "1 input" and "2 inputs", the same on both bells | YES. Extended, shortened and answered lines recounted; removed lines left | o17a/a-top-bell.png, a-board-bell.png, o17b d-* |
| 30, question on save, join, swap | YES. The card names the people left, as "Condor +N" | YES | o15u/o15u-removed.png, o15u-added.png, o15u-swapped.png |
| 31, calendar drag of an input; a row taken on or off the programme | NOT WALKED | — | — |
| 32, other doors | YES. Control: the duty is on the day window, list and search for Kestrel and for Hunter with Plan | YES. After Plan is withdrawn: none of calendar, day, list, search, Edit Schedule shows it, and 149 is not offered | o16b/hunter-none-*.png |

Row 31 was not walked because there was no time. Row 30 shows only the first callsign and a count in the card title, so which man is counted is not visible. Counts only.

## Steps and verdicts
**O10, made a member, master taken off, member view**
- **(a) PASS.**
  - Before: Hunter (Plan of 149) has the bell lit, and a tap shows 149's "Ob Day · 1 input needs an OIL answer · Kestrel".
  - Saber made Hunter a Member. His list now holds only "Plan of 149 ended", "Made a member", "Given View of 150" and "Given Plan of 149".
  - His 149 duty line is gone, no question opens, and Mark all read unlights the bell. Kestrel's control still shows the duty line.
  - Pictures: o10b/a-tap-after.png, a-after-markall.png, a-kestrel.png.
- **(b) PASS.**
  - Saber (master) filed the 149 duty. Hunter was made master, then took Saber's master off.
  - Saber's list: only "Master admin taken off: full access to every squadron ended". No 149 line. No question. After Mark all read the bell is unlit.
  - Pictures: o10b/b-tap-before.png, b-tap-after.png, b-after-markall.png.
- **F56 PASS ×4** (o10c).
  - Admin view: the tap opens his own question.
  - Member view on, with 149's line present: his own question.
  - Closed with ✕ and pressed again: the question again.
  - Member view off: his own question again.
  - Ranger (member, no lines): straight to his own question.
  - Pictures: o10c/c-member-tap.png, c-member-tap2.png, c-ranger-tap.png.
- A19's Plan → View, Undo and Redo of an access change, and regrant are not mine (O9/R2).

**O11**
- **F5 PASS.**
  - First tap: his own question (142 in view), with the toast "Weekend/PH work — confirm your OIL".
  - After he answers: second tap opens the list with 149's line.
  - The line's tap brings 149 into view and opens 149's list.
  - Pictures: o11b/o11-tap1.png, o11-tap2.png, o11-line.png.
- **F51 PASS.** Ranger made admin with Plan of 149, with a 142 line and a 149 line live. The tap opens his own question. Picture: o11g/f51-tap.png.
- **F53(a) PASS.** 149's and 150's lines are both on the date of his own question, and the tap opens the question. Picture: o11d/f53a-tap.png.
- **F53(b) PASS.** Kestrel (Plan of 142), own 149 question, only a 142 line on the date. Straight to his question. Picture: o11g/f53b-tap.png.
- **F53(c) RECORD.**
  - Not built as Fable wrote it (shared duty, no 149 line); see the Inputs forcing rule above.
  - What I did: Hunter filed two separate ODs for Kestrel and Osprey in 149, with a 142 line on the date.
  - The tap opened the bell's list holding the 142 line, because 142 is his own squadron's line (D782).
  - Host to decide whether this is a case at all. Picture: o11b/f53c-tap.png.
- **A4 PASS ×4.** Hunter's own 142 question is waiting and 149's line is live.
  - 142 in view: the question opens.
  - 150 picked: 142 comes into view first and the question opens.
  - 149 picked: the question opens.
  - On the Board, the Board's own bell opens the same question. The Board closes as the page moves to Inputs.
  - Pictures: o11f/a4-142-in-view.png, a4-150-picked.png, a4-149-picked.png, a4-board-tap.png.

**O12**
- **F52 PASS ×3.** Hunter has 142's and 149's lines live, plus a shared 142 duty he filed.
  - The bell list opens with both lines.
  - 142's line opens 142's list with his shared input. The row reads "Hex, Hunter, Ranger" because Hunter was pre-picked. My own judge said FAIL on that and was wrong.
  - 149's line opens 149's list.
  - Pictures: o12c/f52-tap.png, f52-line142.png, f52-line149.png.
- **F54 PASS for the first tap.**
  - A two-day own OD, Tue 28 to Wed 29, with 149's line on Wed 29 only. The first tap opens his own question.
  - The card covers both days: "This input covers 2 non-working days… All days / Only some days… / No OIL".
  - Picture: o12c/f54-tap1.png.
- **F54 RECORD.**
  - There is no per-day question to answer one day and then be asked the other.
  - I answered "Only some days…" with Tue 28 only. The next tap opened the bell list with 149's line, and no second question.
  - Pictures: o12c/f54-somedays.png, f54-answered.png, f54-tap2.png.

**O13**
- **F57 PASS ×7.** From Edit Schedule, the Board, Inputs, Leave War, Tracker, Quals and Admin, with 149 picked, the tap brings 142 into view and opens his own question.
  - Pictures: o13e/p-editsched.png … p-admin.png.
- **Unsaved typing PASS** (new-input window with a remark typed, 149 picked).
  - The bell shows "Discard what you typed? New input, Jul 30 [Discard] [Keep editing]" and nothing opens behind it.
  - Keep editing keeps the typing and the squadron.
  - Discard, double-pressed fast, opens his own question once and nothing else is pressed.
  - Pictures: o13f/type-tap1.png, type-keep.png, type-discard.png.
- **F58 PASS.** Closed unanswered and pressed again: the question again. Picture: o13f/close-again.png.
- **F58 RECORD.** 149's line is reachable only after his own question is answered. Picture: o13f/after-answer.png.
- **Lesson 56 PASS.** Bell by the keys with the typed window up: the question about the typing stands in front. Picture: k56/k56-bell-keys.png.
- **Lesson 56 RECORD.** Squadron chosen by the keys: the Discard / Keep editing card appears and the typing stays (k56/k56-squadron-keys.png).
- **Lesson 57 PASS (same-row part).** A holiday row pressed again with the name and short name typed keeps the typing and asks Discard / Keep editing (k56/k57-same-row.png). The other-row part was blocked by that card and not tested.

**O14 NOT WALKED.** It needs a man moved between squadrons and no control moves one (D2659). The red-first tests are `ui/msq-bell-oil-own-sqn.test.ts` lines 155 and 176 ("Yes to all… one duty shared with a man now in 149", "a moved participant leaves only the master able…"). I did not run them.

**O15**
- **Unanswered shared duty on a 149 holiday, PASS ×4.** The card is priced for who stays (title shows the first name and a count):
  - Saved unchanged: "Condor +3".
  - Gannet removed: "Condor +2".
  - Merlin added: "Condor +4".
  - Falcon swapped for Harrier: "Condor +3".
  - Pictures: o15u/o15u-control.png, o15u-removed.png, o15u-added.png, o15u-swapped.png.
- **RECORD for the host.** On an already answered shared duty (Yes to all, Save), removing, adding and swapping a man asked nothing (o15b/o15-added-saved.png, o15-swapped-saved.png). That fits one answer per shared duty. Plan decision 9's test says "someone added: asks", so please read it against that test.
- Dragging on the schedule was not walked.

**O16 PASS ×3.**
- Controls: Kestrel, and Hunter with Plan viewing 149, see the duty on the day window, list and search.
- Hunter after Plan of 149 is set to None: 0 matches on the calendar (judged by picture), day window, list, both searches and Edit Schedule. 149 is not in his squadron picker.
- Pictures: o16b/hunter-none-calendar.png, hunter-none-day.png, hunter-none-list.png, hunter-none-search.png.
- The document viewer was not tried.

**O17**
- **PASS.** Saber's page bell is lit and lists one line each for 142, 149, 150, "1 input needs an OIL answer · <name>". The Board bell is lit with the same lines and the same Show chips. Pictures: o17a/a-top-bell.png, a-board-bell.png.
- **PASS.** Show 149 pressed on the Board's list takes 149's line off both bells. Pressed again, it returns. Pictures: o17a/b-board-149-off.png, b-top-149-off.png.
- **RECORD.** After Mark all read the three lines stay and the bell is unlit. Picture: o17a/c-markall.png.
- **PASS.** A holiday extended to a second day, with a second duty: the line counts "2 inputs".
- **PASS.** Shortened: the count falls to 1. My click on the second day made the range 29 Jul only, so the line now reads Wed 29.
- **PASS.** Removed: the line leaves and the other two stay.
- **PASS.** The last question answered through 150's own line: that line leaves and the others stay.
- Pictures: o17b/d-lines-extended.png, d-lines-shortened.png, d-lines-removed.png, d-lines-answered.png. They show the page, not an open list, so the text is in o17b.txt.
- Words read as their reader: nothing in the bell lines or the list's lead and foot asks the wrong reader to act.

**J1**
- **(a) PASS.** The bell list open over the day window: one Escape closes only the list and the window stays. Pictures: j1b/j1-a-list-over-window.png, j1-a-after-escape.png.
- **(b) FAIL, see below.**
- **(b) second Escape PASS.** There is nothing left to close.
- **Lesson 55 RECORD.** With the typed input window behind and the list up, Ctrl+Z emptied the Remarks box and closed the list. Ctrl+Y brought the text back.

**O18 PASS**
- **Holiday made by a scheduler.** It is in the holidays list (o18b/h6-saved.png). The app says nothing; the list is the answer.
- **Weekend work filed.**
  - Hunter filed an OD for Kestrel and Osprey on Sat 25.
  - He pressed Yes to all and Save. The note read "OIL answered for 2 inputs".
  - The Inputs list then showed both with no "OIL?" (o18b/w9-inputs-list.png).
  - Undo brought "OIL?" back on both rows. Redo cleared it again.
  - After a reload the answered state stands.
  - Pictures: o18b/w10-undo.png, w11-redo.png, w12-reload.png.
- **O18 RECORD.** 149's OIL page shows every balance 0 and "Nothing in this window" straight after the answers, and also for a past Saturday (Sat 11). The same happened in x18 with Sat 11. Fable expected the award to show there. My reading is that the credit arrives through the published day (roll-call row 13), so I did not call it a FAIL. Picture: o18b/w8-oil-page.png.

## FAIL
**J1(b): Escape closes the question card and the bell list together.**
- **What a person did.** Saber, 149's squadron in view. He opened Inputs, pressed a day, then "+ Input", and typed "abc typed" in Remarks. He opened the bell (list over the typed window) and pressed 149's line. A "Discard what you typed? New input, Jul 30 [Discard] [Keep editing]" card hangs from the bell with the list still open behind it. He pressed Escape once.
- **What he saw.** The card and the list both went at that one press. The typed window stayed with its typing.
- **What he should have seen.** The card takes Escape first and the list stays open for a second Escape (D4258; design.md "A question or sheet the app raises over the list takes Escape first").
- **Picture.** j1b/j1-b-card-over-list.png is the state before the key. j1b/j1-b-escape1.png is after it.
- **Which it is.** The app. I got the same result in two separate runs with fresh browsers, `j1.mjs` runs `j1` and `j1b`. The first Escape shows `up` without `bell-list`, with no card buttons left.
- **Run.** `bash D:/raptor-work/488/w/ob/run.sh j1 j1c 590`, with world `u1` from `u1.mjs`.

## Notes and what I did not walk
- **Input window over the toolbar.** The input window opened by a bell tap stands over the lower half of the Inputs toolbar boxes ("Everyone / All types / Search inputs"), cutting them through at the window's top edge. The same window opened from a day sits beside a narrower page. Pictures: o11b/o11-tap1.png, o11g/f51-tap.png, o11f/a4-board-tap.png. This is a lesson 23b note. I do not know if it is ruled.
- **Holiday notices after Extend.** An extended holiday leaves its older "Tue 28 · 1 input" line beside the new "Tue 28 – Wed 29 · 2 inputs" line. Two lines for one holiday for a while (o17b.txt, "lines after extending").
- **Delete holiday.** "Delete" on a holiday removes it at once with no question and no note.
- **Bell and Help report.** A Help report typed and left by the bell, or by the menu, is dropped without a question. The two behave alike, so I took it as not a finding.
- **Users editor and squadron pick.** Picking another squadron on Users while a row-editor box is typed drops it silently. Not a finding; D3315 clears it.
- **A "Sync · slow" chip** showed on Hunter's pictures while another chat held the PC. I take it as load.
- **Lessons not walked.**
  - 42 (plan given back): O9's.
  - 61, 62 and the two-admins half of 58: carried by `ui/msq-bell-oil-own-sqn.test.ts`.
- **Lessons covered here.**
  - 3: what told him it happened is in each row's picture.
  - 4: J1(a) and the Keep editing / Discard presses behind the open list.
  - 12: the bell from seven pages.
  - 19: the question card's ✕ was used, not its other ways.
  - 22 and 33: read as drawn.
  - 23: expected from the rulings.
  - 23b: noted above.
  - 55: Discard double-pressed, and Ctrl+Z / Ctrl+Y recorded.
  - 56: the bell and the squadron pick by the keys.
  - 57: the holiday row pressed again.
  - 58: the part walkable in one tab.
- **Scripts.** `ol.mjs` holds my helpers. The step scripts are `o10.mjs`, `o10c.mjs`, `o11.mjs`, `o11b.mjs`, `o11c.mjs`, `o12.mjs`, `o13.mjs`, `o15.mjs`, `o15u.mjs`, `o16.mjs`, `o17.mjs`, `o17b.mjs`, `j1.mjs`, `k56.mjs`, `o18.mjs`, `u1.mjs`. The worlds are `w1`, `q1`, `o10a`, `u1`, `o15w` under D:/raptor-work/488/w/ob/worlds.
- **Run command.** `bash D:/raptor-work/488/w/ob/run.sh <script> <run-name> [timeout]`. Use a new run name each time. Two of my runs reused a name and the driver wiped pictures, so I re-ran F51 and F53(b) (`o11g`).
