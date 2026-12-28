# Walk h: the holiday warning in its two windows, the second walker

This walk does not sign anything off. Everything in it is demo data.

FIND 1 | TODAY | Saber, on a phone with the keyboard up ; Leave War, the event window ; tap an empty Event cell on Wed 15 Jul (the cursor is in Name), type the first letter of a name: Save drops 115 px (281 to 396) as the Kind row opens above it. Type "PH" or "SC", or rub letters out, and Save jumps again at nearly every letter
FIND 2 | TODAY | Saber, on a desktop 1536 × 864 ; Holidays form ; + Add, 3 to 4 Jan 2028 (both published as working days), Save: the words that it is kept only while the window stays open, and the button that makes the 2028 leave period, lie behind the form's own foot. On a phone the words are in sight, the button is not
FIND 3 | TODAY | Hunter (Saber the same) ; Holidays form ; + Add, "First", Tue 14 Jul, Save and add another, then the app's Undo: the row still says "Saved: First, Tue 14 Jul." though that holiday is gone. The same when it is deleted on the Leave War's grid behind the form

## 1. The run

- Commit `d7ba69f261713f5e99aa6710848f64e4eb92c9f1`, checked. Bundle `index-BCtNzS6N.js`.
- The app's own date: the Leave War marked **Wed 15 Jul** 2026 as today (looked at in the first world; every world was set the same way).
- Browsers: Chrome for Testing 159.0.8154.112 (D, and "phone, finger"); Playwright's WebKit 26.5, build 2336 (P, 402 × 874, scale 3).
- `thinking=high`
- Start 09:55 UTC, end 10:17 UTC, 28 Dec 2026.
- Page errors and console errors: none in any run.

## 2. The scenarios

| No. | Size | Result | Deciding pictures | What was seen |
|---|---|---|---|---|
| E4 | D | PASS | `E4a-D-a1-DECIDES`, `E4a-D-a5-DECIDES`, `E4a-D-c2-DECIDES`, `E4a-D-c5-142-reload-DECIDES`, `E4a-D-c6-149-reload-DECIDES`, `E4d-D-d4-DECIDES`, `E4d-D-d5-DECIDES` | 142 named only Wed 15, 149 only Thu 16. Spaces: "Type a name for it.", nothing saved. "#" refused in words with THE LINE standing. After the reload 142 held Wed 15 (NH) and Fri 17, 149 held Thu 16 only. (d): silent with no date and for Tue 14, which Save refused in words; Wed 15 named, then saved. |
| E4 | P | PASS | the same names with `-P-` | The same, word for word. |
| H4 | D | **FAIL**, one line | `H4a2-D-1-kept`, `K2-D-2-DECIDES`, `H4a2-D-2-DECIDES`, `H4a2-D-3-DECIDES`, `H4a2-D-7-reload-DECIDES`, `H4b2-D-2-DECIDES`, `H4b2-D-5-reload-DECIDES` | The line that fails: "while it waits, THE LINE names Mon 3 and Tue 4 Jan **beside the words that it is kept**". Those words are on the page but behind the form's foot, only the box's top edge showing (FIND 2). Seen in three fresh worlds. All the rest is as expected: the sentence of 5 Jan word for word, no promise after Undo or 10 s later, nothing saved by itself by the later period in (a) or (b), Save saved 3 to 7 Jan once, the last Undo took back the holiday only. |
| H5 | D | PASS | `H5a-D-4-DECIDES`, `H5a-D-5-DECIDES`, `H5b-D-4-DECIDES`, `H5b-D-8-DECIDES`, `H5c-D-4-grid-DECIDES`, `H5d-D-2-DECIDES`, `H5d-D-5-DECIDES`, `H5d-D-7-DECIDES`, `H5d-D-8-grid-DECIDES` | (a) to (c): Save and Delete say "That holiday is no longer there — it was changed on the Leave War.", before any word of "#"; it goes at Undo; the work event stays. (d): silent and refused with no row free; with one SC deleted, or a third row added, the refusal goes by itself and THE LINE names Wed 15; Undo takes it away again. Saved on the third row, and there after a reload. |
| H6 | D | PASS | `H6a-D-a1-DECIDES`, `H6a-D-a4-after-switch-DECIDES`, `H6a-D-a7-DECIDES`, `H6a-D-a10-142-reload-DECIDES`, `H6a-D-a11-149-reload-DECIDES`, `H6b-D-b2-DECIDES`, `H6c-D-c5-2028-DECIDES`, `H6c-D-c5-2029-DECIDES` | 142 named Mon 3 Jan alone, 149 Tue 4 Jan alone. At the switch the form closed with no note. 149 held only its own 3 to 4 Jan, 142 nothing, after the reload. (b) each wrong box refused in words, then saved once. (c) nothing saved in 2028 or 2029. |
| H6 | P | PASS | the same names with `-P-`, (a) and (b) | The same. (a) was walked twice on both sizes (`H6a2`), the passing notes listened to throughout: none at the switch. |
| H11 | P | PASS | `H11-P-1-DECIDES` to `H11-P-14-DECIDES` | One answer at a time at all 14 measured steps, each as expected, none taken down by a press that changed nothing. The row that holds 22 Jul stood at 509.6 px before, 0.1 s and 0.6 s after every step. What the row says after Undo is recorded below (FIND 3). |
| H11 | D | PASS | `H11-D-1-DECIDES` to `H11-D-14-DECIDES` | The same; the row of 22 Jul stood at 530 px throughout. |
| E5 | P | **FAIL** against this walk's own rule | `E5-P-01`, `E5-P-02`, `K1-P-01-DECIDES`, `K1-P-02-DECIDES` | "With a phone's keyboard up, a letter typed must move nothing": the first letter moved Save by 115 px (FIND 1). In four fresh worlds: two in the phone engine, two in Chrome at phone size. |
| E5 | D | PASS | `E5-D-02`, `E5-D-18`, `E5-D-23` | Save stood at 806 px at every press and letter, and at 660 px after the window was dragged up. |

### E5, the paths, one line each

1. **Name before kind** (P, D, finger): letters, PH, more letters, Off day, PH. P: Save 281 to 396 at the first letter, still for the next three. D: Save still, but the window grows upward, so the Name box he is typing in jumps 77 px up at the first letter.
2. **Kind before name** (P, D, finger): PH, then letters, then "#", then Save. Nothing moved at a letter; "#" was refused in words with THE LINE standing.
3. **A refusal, then the dates** (P, D, finger): A range, Wed 15, Thu 16, Save, Fri 17, Off day, PH. Save never moved, and no date moved at a date press. Wed 15 then Thu 16: THE LINE named both. Wed 15 to Fri 17 was not reached: the third tap starts a new pick, so Fri 17 stood alone and THE LINE rightly went.
4. **His own swipe, then a press** (finger): the contents were not taller than the window, so there was nothing to swipe. NOT DONE as a test of the swipe.
5. **The window dragged by its title, then presses** (D, finger): dragged up 146 px; Save then stood still at PH, Off day, PH and a letter. NOT DONE in the phone engine, which has no finger drag here.
6. **Undo and Redo with the window open:** D: the first press only closes the window, the second undoes; Redo the same. Phone: one press undoes at once, the window and its THE LINE staying (`E5-P-undo-1`). Redo on the phone NOT DONE: my script's second Undo took back a publishing, which was right.

## 3. Records

- **E4, the switch with the window open:** the app asks nothing. On both sizes the first press outside (the squadron's number, or ☰ on the phone) only closes the event window, and the PH just picked is dropped without a word; the second press opens the list. `E4a-D-a2-after-first-press`, `E4a-P-a2-after-first-press`
- **E4, 60 letters:** kept whole, all 60, in the small box; the grid prints "ABC". `E4a-D-b3-peek`
- **E4, ＋ Event:** Wed 15 landed on the first Event row. After Tue 14 was refused, one tap on Wed 15 picked 14 to 15 Jul (THE LINE silent, as Tue 14 has no row free); a second tap on Wed 15 made it that day alone. `E4d-D-d5a`, `E4d-D-d8-reload`
- **H4 (b), the exact words:** `Those dates run past 31 Jan 28, the end of the leave period "January" — add each part to its own period.` `H4b2-D-2-DECIDES`
- **H6, at the switch:** nothing is asked and no note is shown. `H6a2-D-a4-after-switch-DECIDES`, `H6a2-P-a4-after-switch-DECIDES`. For the member view (c) the app does ask: "Discard what you typed?" `H6c-D-c2`
- **H6, 60 letters:** the form's Name box takes 40 and stops; the 40 are saved. `H6b-D-b5-reload-DECIDES`
- **H11, the row after Undo:** "Saved: First, Tue 14 Jul." still stands, while the list no longer holds First and the passing note says "Undid: a public holiday on 14 Jul". `H11-P-3-DECIDES`, `H11-D-3-DECIDES`

## 4. Leads, and my own paths

**The three faults, in more words**

- **FIND 1.** The keyboard was a stand-in (336 px, told to the app the way a phone tells it), as the test browser cannot raise a real one. With nothing picked, the first letter lights "Other…" and opens the Kind row between the name and Save. Then: "PH" typed moved Save 281, 396, 341, and the Name box itself 20 px down; "SC" typed moved it 281, 396, 301; rubbing out moves it back the same way. With PH picked first, an ordinary letter moves nothing, but "SC" takes THE LINE away and Save goes 341 to 301, and one more letter brings it back. `K1-P-01-DECIDES` to `K1-P-08-DECIDES`, `K1-P-10-DECIDES` to `K1-P-13-DECIDES`
- **FIND 2.** A finger's point on the "kept" words met Cancel or the foot, not the words, both at once and 3 s later. The form's contents can be scrolled 110 px on the desktop and 58 px on the phone; after a turn of the wheel everything showed (`K2-D-4-wheel`). Only the box's top edge hints at more. Without THE LINE (`H4b2-D-1-kept`) the words show on the desktop, the second line touching the foot, but the button does not.
- **FIND 3.** Also after a delete on the grid behind the form: it still stood 8 s later and went only when a date was picked. `M1-D-2-DECIDES`, `M1-D-3`

**Leads**

- **The words after an Off day.** A day published as an **Off day** and then made a public holiday is told "Wed 15 Jul was published as a working day." It went out as an Off day, so the sentence is not true as it reads, though what it asks for (publish again) looks right. Saber, D, twice. `M4-D-1-DECIDES`, `M4b-D-1-DECIDES`
- **THE LINE is said once only.** After Save on Thu 16, opening that holiday again before the day is published again shows no line, though the crew still earn nothing. The board does offer Publish AL1. Saber, D, twice. `M2-D-3-DECIDES`
- **The note over Save.** On a phone the passing note after an Undo lies over the event window's Save while it stands. `E5-P-undo-1`
- **With the keyboard up, a press on PH or Save** closes the keyboard and the window drops to the foot of the screen, Save with it (396 to 816). That is the keyboard going, not the window's own contents; a real phone may keep its keyboard up.
- **Two sentences of one kind differ:** the start of a period uses “curly” marks and "add each part as its own holiday"; the end of one uses "straight" marks and "add each part to its own period".
- **A form dragged lower is cut shorter:** 60 px down, the second line of the 5 Jan refusal went behind the foot. `H4a-D-2-DECIDES` (that run's form was dragged by me; `H4a2` was not)
- **A 60-letter name with no space** runs past the right edge of the OIL question's list. Fit, judged elsewhere. `E4a-P-c2-DECIDES`

**My own paths that showed nothing wrong**

- Holiday first, then the day published: THE LINE silent when it is opened, renamed, made an Off day and back. `M2-D-1-DECIDES`
- The whole road: Thu 16 published, made a holiday, the OIL list answered, Publish AL pressed: the board read AL1, and THE LINE stayed away. Whether each man's OIL figure rose was not read. `M2-D-6-DECIDES`
- The form left open while Edit Schedule is opened and Thu 16 published behind it: THE LINE went from one day to two by itself. `M3-D-3-DECIDES`
- The publishing undone, then redone, while the form stood: THE LINE went, then came back. `K4-D-2-DECIDES`, `K4-D-3-DECIDES`
- Sat 18 published, then PH: silent. `M4-D-2-DECIDES`
- The Holidays form on a phone with the stand-in keyboard: no letter, refusal or correction moved a date, the Name box or Save. `K3-P-k3-1` to `K3-P-k3-10`

## 5. Where I had to look for a control

- Phone, Edit Schedule: only one day's date is in sight; I opened that day's board and used its ‹ and › to reach the others.
- Phone: after picking a squadron the menu stays open; the next page was picked from it.
- Desktop, Leave War: JUL opens at today, so Tue 14 lies under the names until the grid is moved right.
- Desktop, Leave War with the form open: the Calendar lies over the Event rows; both windows were dragged by their titles.
- The kept box's button on both sizes, and its words on the desktop: below the form's foot, by scrolling inside the form.

## 6. What I did not look at, and why

- A real phone's keyboard: the test browser has none; a stand-in was used and is named wherever it matters.
- E5: the swipe of taller contents, the drag in the phone engine, and Redo on the phone (reasons in the paths above).
- H4 and H5 on a phone, H6 (c) on a phone: the order gives them to D.
- Each man's OIL figure after the second publishing.
- Fit, wrapping and exact looks: judged elsewhere.
- THE LINE for three days in a row: not met in these scenarios.
- In E4 and H6 some presses have only the settled picture, not the one within 100 ms.
- Rulings: none this session.

## 7. Count

701 pictures. `H4a` and `H4b` are the first tries, the form dragged; `H4a2` and `H4b2` the second. `K`, `M`: my own paths. Branch `claude/cloud-walk-636-ph-h`.

END: 6 of 6
