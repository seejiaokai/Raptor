# Walk k2: the green line that names days published as working days

FIND 1 | TODAY | Hunter ; Leave War, the event window, phone 402 × 874 ; publish Mon 13 to Fri 17 Jul, press Mon 13's Event cell, PH, A range, press the lower part of Fri 17: every date and every button above THE LINE jumps up 15 px ; press the same place again: it is now Fri 24, and the range is gone

FIND 2 | TODAY | Saber ; Inputs, the gear, Calendar…, Holidays, + Add, phone 402 × 874 ; publish Wed 15 Jul, open the form, press Wed 15: every date slides up 20 px ; at once press the lower part of where Fri 17 stood: the form takes 15 to 24 Jul instead of 15 to 17

FIND 3 | TODAY | Saber ; Leave War, the event window, desktop ; press an empty Event cell, Other…, Off day, type "PH" (the Kind turns to Public holiday by itself), press Off day once: the row of Kinds folds away, the press does nothing, PH stays lit, and Save makes a public holiday

FIND 4 | TODAY | Saber ; Leave War, the event window, desktop and phone ; with a merged bar on Thu 16 to Fri 17, press Wed 15's Event cell, PH, A range, Fri 17, One merged bar, Save: the refusal comes in under THE LINE and pushes THE LINE, the calendar and the buttons up 23 px

**In short:** THE LINE never named a day it should not, and never missed one, wherever Save went through. What fails is the hand: on the phone the calendar moves under the finger as THE LINE comes or grows, and the wrong date is taken (FIND 1 and 2). When Save is refused (J1), THE LINE goes on naming days although nothing was saved.

## 1. The run

- Commit `fc7812d1ba917d8a28e1ce035f0b742e4ff16d71`. Bundle `assets/index-BoQ8gJJq.js`. `thinking=high`.
- The app's date in every world: the Leave War's own today was Wed 15 Jul 2026, page clock 10:00, UTC+08:00, running.
- Browsers: Chrome for Testing 159.0.8154.112 (desktop 1536 × 864, and the finger scroll), WebKit 26.5 (phone).
- 28 Dec 2026, 00:52 to 01:14 UTC. Page errors and console errors in the walk: none.
- Pictures named `try1-…` are earlier attempts, kept apart. Several of those stopped on the script's own mistakes. The table cites the final runs only.

## 2. The scenarios

| No. | D | P | Deciding pictures | What was seen |
|---|---|---|---|---|
| J1 | FAIL | FAIL | `J1-D-07-repeat`, `J1-D-10-repeat-saved`, `J1-D-18-merged-refused`, `J1-D-24-replace-saved`; the phone's `J1-P-…` | **The failed line: "THE LINE's place unmoved".** After the refusal it stood 23 px higher (desktop 770 to 747, phone 780 to 757), twice at each size. All else holds: the repeat named Wed 15 alone and only Wed became a holiday; the merged bar was refused in the exact words and nothing changed; the bar replaced named Thu and Fri, and both became holidays, still so after a reload. |
| J2 | PASS | PASS | `J2-D-08-del-day15`, `J2-D-10` to `13`, `J2-D-15-back-day15`, `J2-D-23-reload-oil`; the phone's `J2-P-…` | Anvil's half day for Wed 15 stood at every reading, as did the squadron's 17 credits (12.5 days). Wed alone: no line in either form. Wed to Thu: Thu alone. The amber line came with the Delete and the Undo, and went when Wed was put back or redone. |
| J3 | RECORDED, the state itself NOT DONE | not asked | `J3-D-06-PH-pressed`, `J3b-D-03-off-day-named-PH`, `J3c-D-04-saved-offday-renamed-PH` | An Off day named "PH" could not be made on the four roads tried. THE LINE and what was saved agreed every time. See section 3 and FIND 3. |
| J4 | PASS | FAIL | `J4-P-08-range-up`, `J4-P-09-pressed-17`, `J4b-P-07-press1`, `J4b-P-08-press2`; `J4-D-08` to `12`; `J4short-P-22-days-5`, `J4finger-F-07-scrolled` | **The failed line: "no date and no button moves between two presses".** On the phone THE LINE takes a third row at four and five days, and everything above it jumps 15 px. Twice, in two worlds. Desktop: nothing moved. Short phone (402 × 700): no date moved, and Save moved 15 px below the window's edge, out of sight. |
| J5 | PASS | PASS | `J5-P-02-PHspot-before`, `J5-P-03-PHspot-0.1s`, `J5-P-04-PHspot-second`, `J5-P-16-typed-h`, `J5b-P-05-after-day15` | A second tap on the old spot of PH or of Off day met blank window and did nothing, at 0.6 s and at once. With the height cut to 450, THE LINE and Save were both in sight. |
| J6 | PASS | PASS (Kestrel only, as asked) | `J6-D-03-kestrel-window`, `J6-D-04-kestrel-form`, `J6-D-09-hunter-window`, `J6-D-14` to `16`, `J6-D-17` to `23`, `J6b-D-03` to `08`, `J6-P-03`, `J6-P-04` | Kestrel read Thu 16 alone, Hunter Wed 15 alone, with no squadron number in the words. 142's days were unchanged and Hunter's bell read "Nothing new". Osprey and Ranger got no editing window, no Edit and no gear. |
| J7 | PASS | not asked | `J7-D-06-question`, `J7-D-09-from-bell`, `J7-D-11-answered`, `J7-D-12-bell-after`, `J7b-D-02-empty-day`, `J7b-D-04-empty-after` | The question was put off by Later, found again in the bell and answered once; it was not asked again. One Undo took back the answers, one more the holiday. |
| J8 | not asked | FAIL | `J8form1-P-04-press-15`, `J8form1-P-05-press-17`, the same of `J8form2-P`; `J8a-P-05`, `J8b-P-07`, `J8b-P-15`, `J8b-P-17` | THE LINE's words held on every road tried (section 4). The Holidays form's dates slide under the finger (FIND 2), twice. |

## 3. Every RECORD

**J3.**
- Other…, Off day, then "PH" typed: the Kind turned to Public holiday by itself, "Work on it earns OIL". THE LINE: "Tue 21 Jul was published as a working day. Publish it again so the crew earn OIL." (`J3-D-02`)
- The press on Off day after that folded the Kinds away and lit PH. The same after pressing Other… again (`J3b-D-02`, `J3b-D-03`).
- The Off day button first and then the name "PH", or a saved Off day renamed "PH": the PH button lit as well (`J3c-D-02`, `J3c-D-04`).
- Saved each time: a public holiday. Opened again, with PH pressed: PH lit, "Public holiday · work on it earns OIL", no line, as the day was already a holiday. The day then said "Publish this day again so OIL is earned. The PH was set after the day was published." (`J3-D-10`)
- The older fault (the event stays an Off day) was not met.

**J4.**
- Rows THE LINE takes in the window. Phone: 2, 2, 2, 3, 3 at one to five days. Desktop, calendar up: its place is always two rows high; at one day its words fill one.
- Nothing to name, PH lit: 46 px between the calendar and Save at every size. With Off day lit that space closes by 40 px, so on the desktop and the tall phone the dates drop 40 px at that press (`J4-D-24`, `J4-P-24`, `J4short-P-24`).
- Short phone: with a range up, THE LINE and Save start below the window's edge. One finger scroll inside the window brings both into full view, and Save then works (`J4finger-F-06`, `07`). Until that scroll, nothing on screen says the line is there.

**J5.** How far each thing moved up when PH was pressed (Save never moved):

| | PH and Off day | Name box |
|---|---|---|
| Phone | 60 px | 40 px |
| Desktop | 45 px | 25 px |

- The second tap, on either old spot: nothing pressed, nothing saved.
- Typing "p" lit Other… and Note, with no line; "ph" lit PH and brought THE LINE. Enter only left the box: the window stayed open and nothing was saved. A second Enter did the same.

**J7.**
- The empty Tue 28 Jul: "Tue 28 Jul was published as a working day. Publish it again so the crew earn OIL.", though nobody is on it. After Save the day says "1 pending", "AL1 WAITING" and "No conflicts flagged for Tuesday", with no amber line. What THE LINE asks can be done: four names, then Publish AL1, gave "Published AL1 · 1 item on Tue only · approved by Anvil", and THE LINE was gone after that (`J7b-D-04` to `08`).
- The Undos read "Undid: 2 inputs", then "Undid: the event “PH” on 15 Jul". One Redo read "Redid: the event “PH” on 15 Jul". The two answers stayed undone, and the bell asked for them again after a reload.
- Undo behind the open window: the arrow is in sight but the window's cover lies over it. The press closed the window, undid nothing and said nothing (`J7b-D-09`).

**J1, not asked for.** On the merged bar over another bar, THE LINE named Wed 15, Thu 16 and Fri 17, both before Save and beside the refusal.

## 4. Leads, and my own paths

**Leads**
- After a repeat that made only Wed 15 a holiday, Undo said "Undid: the event “PH” on 15–17 Jul". Three days are named, one was changed. Twice at each size (`J1-D-14-undo`, `J1-P-14-undo`).
- The Holidays form has "Off days stay each squadron's own" beside Public holiday. It can be read as saying a public holiday goes to every squadron; Kestrel's stayed in 149. To check: is the sentence meant for that place?
- On Edit Schedule the phone's heading reads "Monday Jul 13 · Today" with the clock on Wed 15, while the Leave War marks the 15th. It may be the demo's own mark. To check.
- The controls list names a note after a holiday is saved. I saw none after any save in the form, 0.5 s after the press.

**My own paths.** Each was walked once unless it says otherwise.
- **The Holidays form's dates under the finger** (J4's measures made me ask). Phone, + Add, nothing picked: the row of 15 stands at 493. Press Wed 15: it moves to 473 as THE LINE comes. With five days named it stands at 466; Off day puts it back to 493. Pressing at once where the lower part of 17 stood took 24. Twice, in fresh worlds. The desktop's row did not move, twice.
- **Trying to make THE LINE untrue, in the window:** Thu 16 unpublished and Sat 18 published, range Wed to Sun: Wed alone. "ph" rubbed out to "p", or emptied: gone. Off day, No Leave, SC and back to PH: gone and back. A holiday on the second Event row, then PH on the first: no line. All right.
- **The same in the form:** a day already a holiday: no line. Save and add another: the line gone, the dates cleared. Wed to Thu once Wed was saved: Thu alone. A saved holiday opened: no line; lengthened to Fri: Thu and Fri, and those days then asked to be published again. All right.
- **Closing the window** with PH picked on one day, by ✕ or by a press beside it, asks nothing. With a range picked, ✕ asks "Discard what you typed?".
- **Both squadrons at once:** Saber published 142's Wed and 149's Thu, then switched 149, 142, 149. Window and form named the right squadron's day each time (`J6b-D-03` to `08`).

## 5. Where I had to look for a control

- **Publish day on a holiday:** after the fourth name the app's own OIL question opens over the button. Answer it first; the first three names then have to be given again.
- **The amber line on a day:** the last line of the issues list. On the phone that list is folded shut; on the desktop it is below the list's edge until scrolled.
- **Wed 15's Event cell on the phone:** half under the right edge after pressing JUL. The grid has to be moved sideways.
- **A day in the week view:** on a desktop Wed is partly off to the right. On the phone I opened the day in sight and used ‹ ›.

## 6. What I did not look at, and why

- J3's state, an Off day named "PH": the app turns it into a holiday on every road I tried.
- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- The phone's real keys: played by cutting the page to 450 high, which is not how a real phone does it.
- J2: OIL was not read between the Undo and the Redo, only the day.
- J6: 142's OIL list was not opened after 149's holiday; I looked at 142's days, its grid and the bell.
- FIND 3 was walked on the desktop only.
- NEXT DAY and MIDNIGHT: no scenario of this part asks for them.

## 7. Count

496 pictures, 89 of them `try1-…`. Branch `claude/cloud-walk-623-ph-k2`.

END: 8 of 8
