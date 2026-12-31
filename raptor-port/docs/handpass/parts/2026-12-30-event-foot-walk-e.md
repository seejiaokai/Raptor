# Walk e: the Leave War's event window, Save held at its foot; the form, its words and the phone

## 1. What was walked

- Commit `e09a607490cc980810c889e6964c1390ab15cbb8`. Bundle `index-DEk5OSjz.js`, with `index-CA6Ptvli.css`.
- The app's own date: the Leave War rings Wed 15 Jul 2026 as today (`E1-P7-today.png`, `E1-P7-grid1-all-DECIDES.png`), and Inputs rings 15 too. The browser's clock stood at Wed 15 Jul 2026, 10:00, running, at UTC+08:00. Edit Schedule prints "Today" on Mon 13 Jul: that is a fixed date in the demo, not the clock.
- Browsers: phone rows in Playwright 1.62.1's WebKit 26.5 (build 2336). Computer rows and fingers in the installed Chrome for Testing 159.0.8154.112.
- `thinking=high`
- Started 17:13 UTC, first world 17:19, last world 17:49, report 17:55 UTC, 30 Dec 2026.
- No page error and no console error in any world.

**How some things were done**
- In WebKit a swipe of the form was made by setting the scroll position of the part under the finger, because that driver cannot swipe. In E1, E3, E5, E6, E7 and E8 the same steps were also done by a finger's touches in Chrome at the same size. Not so in E2 at S and in my own paths at P7.
- The Leave War's grid was moved sideways to a date by its scroll position, not by a finger.
- The names in the four sign-off boxes were set in the list without opening it.
- Before E1 I had read the order's list of controls, the headings only of `find-your-way.md`, and more of `eventfoot-leavewar.spec.ts` than the lines named (1 to 140). So E1 was not a truly fresh pair of eyes.
- "P7 finger" and the like mean Chrome with touch at that size.

## 2. The scenarios

| Scenario | Phone | Computer | Deciding pictures | What was seen |
|---|---|---|---|---|
| E1 Plain-user round | PASS (P7, P7 finger) | PASS (D) | `E1-P7-before-save-DECIDES`, `E1-P7-grid1-all-DECIDES`, `E1-P7-grid2-DECIDES`, `E1-P7-grid3-DECIDES`, `E1-P7-reload-DECIDES`, and the same for D | The words named Tue 14, Wed 15 and Thu 16 directly above Save before the first save. No green line came when the event was opened again, made shorter, moved or deleted. Each save held exactly the days pressed, in the grid, the Events list and Inputs, and in the grid after the reload. ✕, a press outside and Escape closed an untouched window without a question. |
| E2 Every way in | PASS (P7, P7 finger, S) | PASS (D) | `E2-P7-drag-first-DECIDES`, `E2-P7-bar-first-DECIDES`, and the same for D and S | Save, with Move… and Delete where due, was whole and in sight on every frame from the first, and moved 0 px, for all six ways in. Both drags had their days picked, first to last. The page behind stood still after each close. |
| E3 Dates beside and under the words | PASS (P7, P8, both also by finger) | PASS (D) | `E3-P7-b1-DECIDES`, `E3-P7-b2-DECIDES`, `E3-P7-d1-DECIDES`, `E3-P7f-d2-DECIDES`, and the same for P8 and D | Nothing moved at any press, and every pick was the date pressed, the quick pairs too. At the form's end the calendar stood 10 px clear of the words on the phone and 8 px on the computer. At P8 and D the lowest row is not cut by the words, so (b) there pressed the row's own last pixels. |
| E4 Calendar down | PASS (P7, P8) | PASS (D) | `E4-P7-a1-DECIDES`, `E4-P7-a2-DECIDES`, `E4-P7-c-DECIDES`, and the same for P8 and D | Save did not move at any press. The presets rose as the words came and never fell back while the calendar stayed down. Green came first, the refusal under it, then the buttons. A window opened afresh had no leftover space. |
| E5 More words | PASS (S, S3, P7, all also by finger) | PASS (L) | `E5-S-b-DECIDES`, `E5-S3-b-DECIDES`, `E5-P7-b-DECIDES`, `E5-L-b-DECIDES`, `E5-S3-c-DECIDES` | With nine days named and a refusal, every word was in sight at once, the refusal directly above the buttons, after the first and the second Save. Every control in (d) could be brought out and pressed. The strip of the form left was 103 px at the smallest (S3). |
| E6 Touching the words and the foot | PASS, with lead 1 (P7, S3; swipes by finger) | PASS (L) | `E6-P7-a0-DECIDES`, `E6-P7-a1-DECIDES` to `E6-P7-a4-DECIDES`, `E6-P7f-b1-DECIDES`, `E6-S3f-b1-DECIDES` | The four places the order names picked, saved and closed nothing. A swipe, a flick or a wheel beginning on the words, the bare foot or Save slid the form, pressed nothing, and left the page behind still. A fifth place I added, the words' top edge, did pick a date in the phone engine: lead 1. |
| E7 Month and year lists | PASS (P7, S, both also by finger) | PASS (L) | `E7-P7-open-DECIDES`, `E7-S-open-DECIDES`, `E7-L-open-DECIDES` | The month and year shown were the ones pressed. The picked dates never changed. No press on a list reached the buttons, and none of the three buttons moved. |
| E8 The phone turned | PASS (P7 to S and S3 and back, both also by finger) | not asked | `E8-P7-S-a1-DECIDES`, `E8-P7-S-a2-DECIDES`, `E8-P7-S-b1-DECIDES`, `E8-P7-S-b2-DECIDES`, `E8-P7-S3-b1-DECIDES`, `E8-P7-S3-c2-DECIDES` | After every turn Save was whole at the window's foot, the words directly above it, the refusal in sight, and the last dates could be reached. The last letter landed in the Name box. Green words were there with Public holiday lit and not with Note lit. |

**SIGNED OFF**, with the two leads below for the host to judge. Neither loses or saves anything.

## 3. Records

- **E1, Edit Schedule.** It does not print the holiday's name, neither on the day nor in the phone's day details. A published day that becomes a holiday shows "1 pending" and "AL1 WAITING" (`E1-P7-sched-tue`, `E1-P7-sched-dayinfo`).
- **E1, Move….** On a phone it takes two steps: "Tap a day to move this event", then "Move this event here?" with Confirm and Cancel. On the computer one press on the day moves it.
- **E1 and E5, after a save** that makes a holiday, the OIL question opens, for instance "Polling Day is now a public holiday. 3 TO ANSWER". Closed with Later.
- **E2, one tap on another day's Event cell with the window open** only closes the window. The other day does not open and nothing is asked (P7, D: `E2-P7-second-cell-b`, `E2-D-second-cell-b`). On S no other Event cell stands clear of the window.
- **E2, a drag that starts on an event** (Sports Day, 21 to 24 Jul) opens that event's window with the four days picked. Nothing changes in the grid until Save.
- **E4, how far PH moves.** At the first press of PH it rises 60 px on both phones and 45 px on the computer. With both words up it stands 85 px (phone) and 70 px (computer) above its start.
- **E4, the second quick press.** In a window just opened, a second press at the same point about 0.2 s later no longer meets PH: it lands on the blank part of the form. PH stays lit and nothing goes wrong (`E4-P7-f-DECIDES`). Once the words have come, the second press meets PH.
- **E4 and E5, the refusal** reads: "The short form is one to three letters or digits, with no space." It stays after the `#` is put right, which is known.
- **E5 (e), space left above Save.** From the calendar's end to the words: 23 px on S, S3 and L, 38 px on P7. From the calendar's end to the buttons: 73 px, and 103 px on P7 (`E5-P7-e2`, `E5-S-e2`).
- **The words' own box never had to slide.** Nine days and a refusal fit at every size walked. The most room they took was 95 px on P7 and 65 px on S3.
- **E7, swipes to see the month pressed.** None on P7 and L. On S one, or none, depending on where the form stood when the lists opened: with the form a little higher, July and 2026 begin behind the words (`E7-S-open-DECIDES`).
- **E7, both lists whole.** Two or three swipes on P7, three on L. On S they are taller than the room and never whole at once; the rows wanted can still be brought out and pressed.
- **E7, where to swipe.** The lists fill the calendar's width, so a swipe there turns the month or the year, as such lists do. The form slides from the words, the foot or the bare space beside the calendar.
- **E8, the empty band** above the words at the form's end is 7 to 8 px at every turn. No larger one was seen.
- **E8 (e), the Name box** was in sight right after the turn and after the letter, on S and S3, with Note lit and with Public holiday lit.

## 4. Leads, and my own paths

**Lead 1: a tap on the top edge of the green words picks the date just above it. Phone engine only.**
Why: I tapped a fifth place, the first pixel of the words. Presses: Saber, Leave War, JUL, Event 1 on Mon 20 Jul, PH, A range, Wed 15, Thu 16, then a tap on the words' top edge under the half-covered 23. Seen: 23 Jul was picked in place of 15 to 16 Jul, and the green words went.
Measured in fresh worlds: at P7 it happens 1, 3, 5, 8 and 11 px into the words and no longer at 15. The first 10 px are blank, the letters begin after them. At S3 the taps from 3 to 11 px went to the Name box behind instead. The page is told the finger landed on the words, and the engine then sends the press to the nearest thing that can be pressed. Chrome's touch and the mouse do not do this. Whether a real iPhone does it here I cannot say.
It saves nothing, and the date picked is the one the finger nearly touched. Seen in every WebKit world tried (P7 twice, S3 twice). Pictures: `E6-P7-a5-DECIDES`, `M1-P7-0`, `M1-P7-d1`.

**The same question beside Save: safe.** Taps 9, 13 and 16 px above Save and 8 and 14 px left of it, at P7 and S3, saved nothing (`M2-…`).

**Lead 2: the note after undoing a moved event names the wrong thing.** Presses: Saber, Leave War, open Polling Day, Move…, Tue 21, then Undo. The note says "Undid: the war’s dates or name", and Redo says "Redid: the war’s dates or name". Undoing a new event says "Undid: the event “Sports Day” on 22 Jul", and undoing a delete says "Undid: removing the event “Polling Day” on 21–22 Jul". The undo itself is right. Someone reading the note would think the period had changed. Seen in three worlds (P7, P7 finger, D): `E1-P7-undo`, `E1-D-undo`. It has nothing to do with the foot. I could not look whether it is filed, as this walk is blind.

**Own path: a new event from the Events list, with the longest refusal** (P7, S3, S3 finger, L). Nine days published, both Event rows used on 22 Jul, then ＋ Event, PH, 13 to 26 Jul, Save. It said "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again." The refusal was in sight above Save, which did not move. While it stood, no green line showed; shortened to 16 and 17 Jul, the line came, and Save saved those two days (`M3-P7-refused-DECIDES`, `M3-S3-refused-DECIDES`).

**Own path: "Discard what you typed?" and Keep editing** (P7, S3, S3 finger, L), with the cursor in Name and in On grid, the form slid to its end and to its top. Keep editing brought the box clear of the title and the foot every time, the cursor and the words typed still in it. Discard closed the window (`M4-P7-text-end-DECIDES`, `M4-S3-short-end-DECIDES`).

## 5. Where I had to look for a control

- P7: the dates of the third week stand under the foot when Other… is lit. One swipe.
- S and S3: This day and A range one swipe down, the dates two, On grid one swipe back up. The month's title one swipe from the dates.
- L: the last week and the presets one or two turns of the wheel.
- S3, outside this window: in Edit Schedule's "Jump to a date" the week of 20 Jul is below the window's edge. One swipe inside it.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere. For instance "Edit presets" and "EVENT 1" stand on two lines on an upright phone with a range picked.
- The words sliding inside their own box: never met, since they fitted at every size. Keys up would leave less room, but no scenario of mine names that stand-in.
- "Not saved" and the windows held shorter by it: no scenario of mine names the full-disc stand-in.
- The window dragged by its title: no scenario of mine asks for it.
- On the computer, Edit Schedule's day details for Tue 14: NOT DONE. My script could not bring the button into sight (`E1-D-stopped`). The day itself was looked at (`E1-D-sched`).
- Real phone keys, and how a real iPhone treats lead 1.
- `steps.txt` keeps three earlier tries of E7 whose script misread or turned the lists. They are marked there and count for nothing.

## 7. Count

832 pictures. Branch `claude/cloud-walk-677-foot-e`.

FIND 1 | TODAY | Saber ; Leave War, in the phone engine at 402 × 700 ; Event 1 on Mon 20 Jul, PH, A range, Wed 15, Thu 16, a tap on the top edge of the green words under the half-covered 23 (lead 1)
FIND 2 | TODAY | Saber ; Leave War ; open an event, Move…, another day, Undo: the note says "Undid: the war’s dates or name" (lead 2)

END: 8 of 8
