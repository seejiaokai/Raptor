# Live walk k1 — HOLIDAY-WARNING-WORDS

## 1. The run

- Commit `fc7812d1ba917d8a28e1ce035f0b742e4ff16d71`; bundle `index-BoQ8gJJq.js` (styles `index-4axW2z7Y.css`).
- The app's own date in every world of the cited run: 15 Jul 2026, the day the Inputs calendar rings as today (`<scenario>-<size>-00-app-date.png`). The first tries did not read it; their pictures show the same clock.
- Desktop: Google Chrome for Testing 159.0.8154.112, 1536 × 864. Phone: WebKit 26.5, 402 × 874, touch, scale 3. Phone, finger: the same Chrome at 402 × 874 with touch.
- `thinking=high`
- Started 28 Dec 2026 00:51 UTC, walked until 01:21 UTC.
- Every scenario was walked twice, each time in a fresh world at each size. The cited pictures are the second try's; the first try's are in `first-try/`. Presses and words: `steps.txt`.
- No page error and no console error was logged in any world.

## 2. The scenarios

| No. | D | P | Deciding picture | What was seen |
|---|---|---|---|---|
| K1 | PASS | PASS | `K1-D-2-window-DECIDES`, `K1-D-3-form-DECIDES`, `K1-P-5-wed-beforeAL-DECIDES`, `K1-P-7-afterAL-wed-cell-DECIDES` | THE LINE word for word in both forms, one day each. After Save and before AL1 neither Trident (Wed) nor Warden (Thu) had OIL, and each day carried its own amber line. After AL1 that line was gone and each had +1 for the day. The cells stood after a reload. |
| K2 | PASS | PASS | `K2-P-2-window-to20-DECIDES`, `K2-P-3-form-to20-DECIDES`, `K2-D-5-window-to20-DECIDES`, `K2-D-6-form-to20-DECIDES` | Exactly Wed; then Wed and Fri; then Wed, Fri and Mon 20, the same in both forms. Never Tue, Thu, Sat or Sun. Mon 20 was still named after the week of 27 Jul had been on screen. |
| K3 | PASS | PASS | `K3-P-02-ph-DECIDES`, `K3-P-13-other-no-name-DECIDES`, `K3-P-26-the-new-preset-DECIDES`, `K3-P-27-opened-again-DECIDES` | THE LINE stood exactly when the window held a public holiday with a name, 28 readings a size. "On grid" alone changed nothing. The last one was saved as a public holiday; opened again, and again after a reload, nothing was said. |
| K4 | FAIL (one line) | FAIL (one line) | `K4-D-a-PH-DECIDES`, `K4-D-b-pencil-PH-DECIDES`, `K4-D-c-PH-DECIDES`, `K4-D-d-PH-DECIDES`, `K4-D-e-dates-DECIDES`, `K4-D-f-logic-DECIDES` | Every door said what was expected and the right page was beneath. **The failed line: "Closing asks before it throws away what was chosen."** With one thing chosen (only PH pressed, or only a date picked) the ✕ closed at once and asked nothing: doors (a) to (d) and (f), twice. With two things chosen it asked. The rulings D3413 and D3613 say it asks at two changed boxes, so the app does what they say; the order's line does not mention that limit. |
| K5 | PASS | PASS | `K5-P-01-refused`, `K5-P-05-after-more-DECIDES`, `K5-P-08-long-DECIDES`, `K5-D-15-leavewar-DECIDES` | Save with no date was refused in words and wrote nothing. Then one day; nothing at Off day; one day; only the "Saved" note after "Save and add another"; two days; and only Thu 23 when the holiday was made longer. One Undo took back one Save, and Redo put it back. The list stood after a reload. See finds 1 and 2 for what else was met here. |
| K6 | recorded | recorded | `K6-P-4-week`, `K6-P-6-oil-tab-DECIDES`, `K6-P-8-ranger-window-DECIDES` | The whole job could be done: both holidays in, both days published again, 17 people with OIL dated Wed and 23 dated Thu. Ranger's own window showed OIL 1. |

K1 on the phone read FAIL on the amber line in a very first run. That was my script's mistake: it had not opened the day's folded issue list. K3 read FAIL in its very first run because my script pressed the wrong Kind button. A first K5 run stopped half-way because the list had joined two lines (see section 3). None of the three is a fault of the app; their pictures are in `scrapped/`.

## 3. Recorded

- **K1, after each Save** a window opens by itself: "OIL — Wed 15 Jul · Public holiday · Wed 15 Jul is now a public holiday. · 1 TO ANSWER", about Nomad's overseas duty; on Thu "Founders Day is now a public holiday. · 2 TO ANSWER", Nomad and Ranger. It does not say that the day must be published again (`K1-D-2-oilwindow1`, `K1-D-3-oilwindow1`).
- **K3, Other…** pressed while PH was lit keeps the kind: Public holiday is lit already. Pressing Public holiday when it is lit turns the event into a Note, and THE LINE goes, rightly (`K3-P-21-other-ph-pressed-twice-DECIDES`).
- **K5, the refusal:** "Pick its day — or its first and last day — on the calendar." The note: "Saved: PH, Tue 21 Jul." Undo: "Undid: a change to the public holiday on 21–23 Jul". Redo: "Redid: a change to the public holiday on 21–23 Jul".
- **K5, the list joins neighbours:** with no names given, Wed 22 shortened to one day was no longer a line of its own. The list read "Tue 21 – Wed 22 Jul PH", joined with the holiday saved before it, so I had to open that line and choose Tue 21 to Thu 23 to lengthen it. With the second holiday named "Fete" the two stayed apart and all else was the same (`K5named-…`).
- **K6, wrong turns:** I had walked K1 to K5 first, so this was not a stranger's round, and the times are a script's: Wednesday 10 s, Thursday 11 s, finding what is left 4 s, publishing both again 27 s, showing the OIL 7 s, Ranger's own OIL 8 s (phone).
  - THE LINE told me enough: which day, what to do, why. I took "publish it again" to mean sign the four boxes and press the day's publish button on Edit Schedule. The button there reads "Publish AL1", not "publish again"; the day's yellow "AL1 WAITING · To sign" made the link.
  - Nothing after Save leads there. THE LINE goes with the form, and the bell speaks only of the open questions: "Public holiday · Wed 15 – Thu 16 Jul · 2 inputs need an OIL answer · Hunter" (`K6-P-3-bell`).
  - With "Later" pressed on the OIL window, the first name chosen on the day opened the same questions again before signing could go on.
  - Ranger's bell read "Nothing new" after the OIL had come (`K6-P-7-ranger-bell`).

## 4. Leads and my own paths

1. **Find 1 — on a phone, THE LINE moves the Holidays form's calendar under the finger.** Why tried: in K2 the dates stood 20 px higher whenever the line was there. Presses: Wed 15 published; Inputs, the gear, Calendar…, Holidays, + Add; tap Wed 15; then tap where Fri 17 had stood, 85% of the way down its 44 px box. The form then held "15 Jul 26 – 24 Jul 26". At the middle of the box it held Fri 17. With a day never published first (Tue 14), nothing moved and both taps gave Fri 17. Seen in the phone engine and again with a finger in Chrome (`OWN-move-P-published-85`, `OWN-move-F-published-85`, control `OWN-move-P-control-unpublished-85`). The event window keeps room for the line under its calendar and did not move. On a desktop the form did not move.
2. **Find 2 — an Off day turned into a public holiday in the Holidays form keeps the name "Off day" and "OFF" on the grid.** Seen in K5 at both sizes, twice, and once more on its own. The Leave War and both calendars then print "OFF" on a public holiday, and the next window reads "Off day is now a public holiday." The event window, for the same change, empties the name and prints "PH" (`OWN-offtoph-D-form-PH`, `OWN-offtoph-D-peek`, `K5-D-15-leavewar-DECIDES`). I did not check whether this was so before this job.
3. **The event window with "This day" is not held still.** The presets stood 40 px higher on a phone, and 25 px on a desktop, once THE LINE came with PH, besides the 20 px they move for PH on any day. A second tap where "Off day" had stood met no button (`OWN-preset-P-published-PH`). One run at each size.
4. **"ph" typed with nothing pressed** lights PH by itself and THE LINE comes; gone on with to "phase 2" it becomes a Note and THE LINE goes; it was saved as a Note. What was said was what was saved (`OWN-grow-D-…`, `OWN-typed-D-…`; "National Day" typed alone is a Note too). One run each.
5. **Unpublished days and holidays taken away:** after Unpublish, no line. After AL1 with the holiday, the holiday deleted and PH chosen again: no line, as the day is still out as a holiday. After AL2 without it: the line is back (`OWN-back-D-…`). Right each time; one run.
6. **149 on screen, 142's Wed out and 149's Thu out:** both forms named only Thu. The holiday saved in 149 did not appear on 142's grid (`OWN-other-D-149-window`, `OWN-other-D-142-grid`). One run.
7. **In passing:** Edit Schedule prints "· Today" beside Mon 13 Jul while the rest of the app shows Wed 15 as today. It is a fixed mark in the demo week's own data.

## 5. Where I had to look for a control

- The day's amber line is the last in its issue list. On a desktop Wednesday's was below the edge of the list and had to be scrolled to. On a phone the list is folded: press "11 issues" first.
- On a phone, Edit Schedule shows one day at a time: I opened the day in sight and used the board's › and ‹.
- On the Leave War the days after about the 14th are off to the right on a phone, and the names further down are below the fold at both sizes.
- Logic has no button named Calendar…: its row "14 days before the week starts", further down the page, opens the settings that hold it.
- The third Event row for K4 (d) had to be added first, in the Leave War's settings.

## 6. Not looked at

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere. One place to look at: on a phone the heading of a new event wraps once a run is picked (`K4-P-e-asks`).
- The phone drag in K4 (d) was made with the mouse in the phone engine, as the order allows; not with a finger.
- K4 (c) and (f) on a phone: not asked for.
- The quick and the settled pictures were both taken for the presses that save, publish, undo or redo, not for every press. I compared Publish AL1 on the phone side by side: no difference. I did not go through every other pair.
- What lead 2's holiday does for OIL once its day is published again was not walked.
- A real iPhone.

## 7. Pictures and branch

- 1063 pictures (374 of them the cited run's; the first try's in `first-try/`, my scrapped runs' in `scrapped/`), cut to 256 colours and never cropped. Branch `claude/cloud-walk-623-ph-k1`.

END: 6 of 6
