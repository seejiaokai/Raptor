# Live walk, chat 538, walker 2 of 2 (extra; does not sign off)

| | |
|---|---|
| Commit walked | `cb01ce7af6794c3a625c3933313f6ce495d9b289` |
| Bundle | `index-BhuU2ALz.js` (styles `index-DjBC8jQC.css`), port 4610 |
| Live app, for "older or new" | `908f10ae474c383a35bffbae86dacc1f2458b283`, `index-DO1u51SM.js`, port 4611 |
| The app's date | the week of 13 Jul 26, "Monday Jul 13 · Today"; browser clock Wed 23 Dec 26, UTC+08:00. X1 and X2 ran on a set clock: 15 Jul 26, 23:57 to past midnight |
| Browsers | installed Chrome 159.0.8154.112 (desktop 1440x900; phone 402x874 by real touch); Playwright WebKit 26.5 (phone, taps) |
| Start and end | 23 Dec 26, 12:40 to 13:17 (UTC+08:00) |
| Branch | `claude/cloud-walk-538-batch-2` |
| Pictures | 530, in `pics/`; every run's words in `steps.txt` |

**In short: all nine scenarios done, no fault found in the commit walked.** Two scenarios have something to RECORD (X4, X9), and there is one old oddity, which the live app has too.

## Results

Pictures are named by the start of their file name in `pics/`; `live-` in front means the live app.

| # | Page and size | Result | What was seen | Pictures |
|---|---|---|---|---|
| X1 | Board, desktop, a flying line: `WX` typed; a quick reason half renamed; Add half typed; nothing typed | PASS (4 runs) | At midnight, nothing pressed, the box and the board shut and the week was 149's. A press where "Cancel line" had been, then Enter, did nothing. "This change could not be saved." once where something was typed, no note where nothing was. Nothing cancelled; WX / OPS / LOGS unchanged in both squadrons, each read by its own admin | `x1-line-*` |
| X1 | The same, on a Ground row that came from an input | PASS (4 runs) | The same; the input untouched | `x1-ground-*` |
| X2 | "Sort all" open on the board, by mouse and by Enter; desktop and phone | PASS (4 runs) | 149's day kept its out-of-order waves, no history line, no Undo step, no note. The first press after midnight (+ In-time) worked and Undo took it back. Control: 149's own admin's Sort all does change that order | `x2-desk-sort-*`, `x2-phone-sort-*` |
| X2 | Stores list from C, on the week and the board: half renamed, a new one half typed, nothing typed; desktop and phone | PASS (12 runs) | The list shut; neither squadron's list changed; told once where something was typed, not where nothing was | `x2-desk-stores-*`, `x2-phone-stores-*` |
| X3 | Board, desktop (the week looked at too) | PASS | "Report 10:00: 11h15 rest, needs 12h" and red as a flying wave; gone under SC; back with B 10:00 ("in-time"); gone; back with R 10:00 ("rally"); gone; back with the flying title. Under AVALON none, even with the row ticked to fly, and back with B. The line always showed and nothing in it was bold under SC or AVALON. Reload, Undo and Redo right | `x3-*`, `bold-*` |
| X4 | Board, week and Insights, desktop | PASS, RECORD | Figures below. Page, warning list and crew list agreed at each step | `x4-*`, `x4b-*`, `x4c-*`, `x4d-*` |
| X5 | Admin's board and member's page, desktop | PASS | The member kept the issued wave and the red puck until AL1 went out, then SC and no red, the same after a reload. The flying title back waited as AL2; once out the member saw the red again. No In-time line was marked by the title alone. The member's page has no warning list: the red puck is the only sign there | `x5-*` |
| X6 | Week and board; desktop and phone | PASS (4 runs) | Marks only on what differs from what last went out; nothing pending and the four names standing when all was back; AL1's yellow returned; 09:00 waited for AL2. "To go out" showed only VL IN TIME 08:30 → 09:00, and AL2 "1 item". The bold kept the amendment's colour. Right through reload, Undo and Redo | `x6-*` |
| X7 | Week and board; mouse 100 ms, finger 80 ms, finger 400 ms | PASS (6 runs) | One press took one store off, once. Both off: a short dotted mark where they stood. On again by C's list, by Undo and from the other page: no colour on stores or C, nothing pending, after a reload too. The same again after AL1 | `x7-*` |
| X8 | Week desktop and board phone; the member on a phone in Chrome and in WebKit | PASS (2 runs) | Entries under Hunter's and Saber's own names. Hunter's Undo took back only Hunter's two changes, then went off; Saber's Undo was empty after signing in again. The member saw only what went out, and a tap on a store did nothing | `x8-*` |
| X9 | Week and board; mouse, finger 80 ms, finger 400 ms, WebKit tap | PASS, RECORD (8 runs) | **Nothing went out.** The words were saved first, as `WAVE 1: 09:30`; the names fell; "Sign off CUR CK, SKED CK, PLANNED BY, APPROVED BY before publishing AL1". One press heard. The member still saw the Original. Signed again and published, AL1 held the new words, and the look back at the Original and AL1 was right | `x9-*` |

### X4 in figures

| | Flying title, line 10:00 | SC, B and R empty | SC with B 10:00 | Flying again |
|---|---|---|---|---|
| Long day | 15h30, from 10:00 | 12h30, from the man's 11:00 meeting | 13h30, from 10:00 | 15h30 |
| Insights, his hours for the week | 27h35 | 24h35 | 25h35 | 27h35 |
| "Busy before" | none | none | shown | none |
| Bands and free crew change at | 10:00 | 14:40 | 14:40 | 10:00 |

- Question before a drop: Relay "not clear until 10:45", while held and on dropping, as a flying wave; nothing under SC.
- SANS man free from 13:00: Jester struck in the seat's crew list as a flying wave, free under SC.
- Monday's mark on Piston's Monday puck went under SC and came back.
- OIL for a Sunday: a full day became a half day (14:40 to 18:00).
- Sort all still ordered the lines under SC: 09:00, 11:00, WX/NOTAMS.
- Sunday's "Monday is broken by this day" mark and next Monday's red went under SC and came back.

## Records and the one oddity

1. **X9, what Publish does with the caret still in the line:** as in the table, no old words go out in silence; it asks for the names again. Not tried on the live app.
2. **X4, a SANS man under SC:** standby lines ask for no SANS availability, so a SANS man who is not SC current is left out for that reason, not for his window. Not a fault.
3. **X4, a name:** the "Available crew" strip calls the SC wave's band "2nd wave". The live app does too.
4. **X4, the strip and a typed B:** with B 10:00 on the SC wave the strip's band stays at 14:40, although the 10:00 counts for his rest, long day and "Busy before". Noted for the host; the order asks only that nothing start from the old 10:00 line.
5. **X6, a count:** two changed In-time lines of one wave show as "1 pending", not 2. Not tried on the live app.
6. **Oddity, X3: the red ring comes late when B is left with Tab.**
   - Steps: board, desktop; Tuesday's wave 2 on SC, no In-time line, Piston in VL's front seat; type `1000` in B; press Tab.
   - Seen: the warning list at once says "VL SAT in-time 10:00: 11h15 rest, needs 12h", but Piston's puck in the seat has no red ring, and the other VL jet's B still shows empty. A press outside the wave puts both right.
   - Why, as I think (not traced in the code): the wave is not redrawn while the caret stands in one of its boxes.
   - **The live app does the same**, so it is old. Pictures: `ring-after-tab-4610`, `ring-after-press-4610`; `-4611` is the live app.

## What the live app does with the same presses

The same scripts, run on the live app, fail where this commit mends something, so these checks can fail.

| # | On the live app |
|---|---|
| X1 (line, `WX` typed) | The box stayed open past midnight, and the press on "Cancel line" was saved into 149's week, with the history line "CX DUE WX — this line" |
| X2 (Sort all, mouse, desktop) | The question stayed open past midnight, and the press sorted 149's Monday |
| X3 | Red stayed under SC because of the old line |
| X4 | Bands stayed at 10:00 and the red stayed under SC; Insights 25h35 |
| X7 (week, desktop) | A store taken off and put back stayed coloured, after a reload too |

X5, X6, X8, X9 and the other cases of X1, X2 and X7 were not run on the live app.

## Scripts of mine that were wrong and were mended

None of these was the app's doing; each was run again after the mend.

- X1: the prepared move had an id the app does not take, and the note was read from the wrong place, then counted twice.
- X2: I had guessed the squadron's stores list wrongly.
- X3: the seat had to be emptied first. Picking the title by script left the caret in a line, so a time still looked bold under SC; with the caret in the title list, as a person leaves it, it is not.
- X4 and X5: a wrong button for closing the board, a missing "Custom" press on the SANS form, a ground-crew man picked as aircrew, and a title misread.
- X6: the bold's colour was read from the wrong property.
- X7: the mouse left resting on a store gave it a border.
- X8: two browsers in one script. X9: a select-all key WebKit did not take here.
- One extra try at the bold check, on the week, stopped because the script could not find the line, and was not mended. The week was looked at in X3 instead (`x3-12-week`).
- The walk scripts' port booking refused 4610, so the address was given to them directly.

## Not checked

- Fit, wrapping and exact looks: NOT DONE, left for the PC.
- A real iPhone, and two windows open at once: NOT DONE. This machine has no iPhone; WebKit stood in for it. X8's two admins signed in one after the other, as its steps say, never at the same moment.
- WebKit was used for X8's member and X9 only; the other phone runs were touch in Chrome.
- X1, X3, X4 and X5 were not run on a phone (the order names none for them). BB was not tried as a title, only SC and AVALON.
- Most pictures were looked at small, side by side; the scripts read the words, colours and saved data.

END: 9 of 9
