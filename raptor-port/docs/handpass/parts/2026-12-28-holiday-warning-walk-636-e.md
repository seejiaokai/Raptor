# Cloud walk 636, part e: the holiday warning in its two windows, the first walker

## 1. The run

- Commit `d7ba69f261713f5e99aa6710848f64e4eb92c9f1`; bundle `index-BCtNzS6N.js`, served from a local preview.
- The app's own date: Wed 15 Jul 2026, 10:00 (UTC+08:00) at each opening. The Leave War's grid ringed Wed 15; the page's clock was logged in every world.
- Phone (P): WebKit 26.5, touch, scale 3. Desktop (D): Chromium 159.0.8154.112, 1536 × 864. Phone, finger (F): the same Chromium, 402 wide, touch.
- `thinking=high`
- Start 09:57 UTC, end 10:19 UTC, 28 Dec 2026.
- **The keys were a stand-in**: `window.visualViewport` was replaced before the app loaded. No real phone keyboard was used.
- Scenarios were cut into parts, each in a fresh world, run side by side. Page errors and console errors: none in any world.

## 2. The scenarios

| # | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| E1 | P | PASS | `E1-a4-two-days-DECIDES-P.png`, `E1-c4-parade-DECIDES-P.png` | Sports Day was made on Fri 17, stretched to Sat 18, taken off, brought back by Undo and taken off again. The grid, Events…, the holidays list, the Inputs calendar and a reload all agreed. With Parade on Wed 15, THE LINE stood directly above Save, and again after Edit presets and back. |
| E1 | D | PASS | `E1-a4-two-days-DECIDES-D.png`, `E1-c4-parade-DECIDES-D.png` | The same. |
| H1 | P | PASS | `H1-a3-note-after-lit-kind-DECIDES-P.png` | "Saved: Sports Day, Fri 17 Jul." stood, and stayed at the press on the kind already lit. List, grid, Inputs calendar and reload agreed after the edit, Delete, Undo and Redo. |
| H1 | D | PASS | `H1-d1-wed15-before-DECIDES-D.png`, `H1-d2-wed15-after-DECIDES-D.png` | The same. Wed 15's issues list said "Publish this day again so OIL is earned. The PH was set after the day was published." After Publish AL1 it was gone, and Wed 15 was no longer named in a new holiday. |
| E2 | P | PASS | `E2-a-letter-F-DECIDES-P.png`, `E2-a-Kind-Public-holiday-DECIDES-P.png`, `E2-c-2-PH-DECIDES-P.png`, `E2-d-paste-Exercise-DECIDES-P.png` | In (a), (b), (d) and (e) the box typed in did not move at any letter, nor at the paste, read frame by frame in (d) and (e). At the Kind, THE LINE came above the calendar and the dates and Save stood still. In (c) it stood at "PH" only. Enter saved nothing. (e) was walked in Chromium with touch. |
| E2 | D | PASS | `E2-a-letter-F-DECIDES-D.png`, `E2-c-2-PH-DECIDES-D.png` | Save never moved at a letter and the Name box stayed in sight. THE LINE came and went as on the phone. |
| E3 | P | PASS | `E3-07-quick-13-16-DECIDES-P.png`, `E3-11-back-from-presets-DECIDES-P.png` | Wherever Save was in sight before a press it was in sight after it, at the same place. No date moved between two presses on dates, and both quick pairs took the dates aimed at. The swipe kept in sight of Save is only possible on a taller phone: see 6. |
| E3 | D | PASS | `E3-05-Thu-16-as-end-DECIDES-D.png` | Save and the dates stood still at every press but the refusal, which is known. |
| H2 | P 874 | PASS | `H2-H2-12-to-Fri-17-DECIDES-P874.png` | The row of 22 Jul did not move at any press. THE LINE named the right days and was whole. |
| H2 | P 700 | **FAIL** | `H2-H2-03-Wed-15-DECIDES-P700.png` | Failed line: "Whatever is said is whole". The dates never moved, but **THE LINE is wholly out of sight**, below the form's foot, at every press. Nothing on screen says it is there. Seen in three fresh worlds at 700, and also at 760. |
| H2 | D | PASS | `H2-H2-12-to-Fri-17-DECIDES-D.png` | The dates never moved; THE LINE was whole and right. |
| H3 | P 874 | PASS | `H3-H3-a2-Save-DECIDES-P874.png`, `H3-H3-a9-list-after-reload-DECIDES-P874.png` | Both sentences stood and stayed at the two presses that change nothing. The box went at 12 Jan, the dates did not move, 13 Jan was taken. (a) saved once by itself. (b) saved nothing until Save, then once, but the form had to be hunted for: FIND 3. |
| H3 | P 700 | **FAIL** | `H3-H3-a2-Save-DECIDES-P700.png` | Failed line: "the form says…". After Save both sentences and the button are out of sight below the foot, so **Save looks as if it did nothing**. Seen in two fresh worlds. The saving itself was right, once. |
| H3 | D | PASS | `H3-H3-a2-Save-DECIDES-D.png`, `H3-H3-b8-list-after-reload-DECIDES-D.png` | As on the tall phone. The button is hidden until a scroll: see RECORD. |

**NOT SIGNED OFF.** On a phone 700 or 760 high the Holidays form's warning, and its refusals, are out of sight, with nothing to say so (H2 and H3). The event window, E1 to E3, held on every line.

## 3. The RECORD lines

**E1**
- Hard to find: on the phone the dates after Wed 15 lie off the right edge of the grid, so Fri 17 needs a sideways swipe. A holiday made on a day that needs an OIL answer opens the OIL list over the Event rows.
- Closing with one thing typed ("Abc" in Name): ✕, Escape and a press outside all close at once and drop it, with no question (`E1-b-close-x-typed-P.png`, `-esc-typed-`, `-outside-typed-`). Untouched, the same three close quietly.
- With several things changed, Escape in Edit presets asked "Discard what you typed?", "Event presets", Discard / Keep editing (`E1-b-presets-Escape-P.png`). Nothing had been typed at that point, only pressed.

**H1**
- Hard to find: the form is four presses deep (gear, Calendar…, Holidays tab, + Add).
- Cancel never asks. ✕ and Escape drop one typed name without asking. With a name and a date they ask "Discard what you typed?", "Add a holiday" (`H1-b-x-name-and-date-P.png`).

**E2**, before any swipe, keys down again:
- Save's lower edge lies 95.9 px under the window's foot in (a) and in (d) (`E2-a-keys-down-P.png`, `E2-d-keys-down-P.png`). In (b) 58.9 px, in (e) 56.9 px.
- How far the Name box moves in (c) on P: P 0; PH 20 down; PHX 20 up; X rubbed out 20 down; first rub-out 20 up; every other letter 0.
- On D: the first letter 77 up in (a), (b), (c) and for the paste in (d); then 0 for ordinary letters; PH 52 down; PHX 52 up; X rubbed out 52 down; rubbing out 52 up, then 77 down. **On grid** did not move in (e).

**E3**, how far the pressed button itself moves:
- Off day and SC 40 down on P, and PH 40 up. On D: Off day 25 down, PH 25 up, SC 40 down, PH after it 40 up.
- PH pressed once the calendar is up: 60 up on P, which takes it out of sight above the window's heading; 45 up on D.
- Other…: 55 up on P, 32 up on D. **Repeat each day** and **One merged bar**: 0 on both.
- On P, from Other… back to PH with the contents at their top, the dates and Save rose 8 px. Save was already out of sight.

**H2**
- The empty room under the calendar: 55 px on P at both heights, on Off day and on Public holiday; 40 px on D, on both, and 55 px on D once a three-row line has stood there.
- Mon 13 to Mon 20, six days named: the row moved 0 px at all three sizes. The line took three rows.
- On D a line that grows to three rows moves Save 15 px down. The dates stay.

**H3**, "Create the 2028 leave period" just after Save, before any swipe:
- P 874: in sight, 2 px above the foot. P 700: not in sight, 172 px below where the foot begins, with every word above it hidden too. D: not in sight, 50 px below where the foot begins; the box's words are seen.
- The empty room left where the box stood: 134 px at all three sizes.
- On P 874, Save itself moves the dates 31 px up and Save 31 px down. On D, Save moves 24 px down and the dates stay.

## 4. Finds, leads and my own paths

**FIND 1. The green line out of sight on a shorter phone.** THE LINE runs from 657 to 702; the form's foot begins at 599 on a 700 screen and at 659 on a 760 one. Wed 15 was then saved as a public holiday without the line ever being seen (`OWN-1-Wed-15-picked-DECIDES-P700.png`, `-P760.png`, `OWN-1-saved-P700.png`). A finger must swipe about 150 px before its first row shows and about 210 px for all of it (`OWN-1-after-the-swipes-F700.png`).

**FIND 2. A Save that seems to do nothing.** Same cause. "Pick its day — or its first and last day — on the calendar." and "No leave period covers 4 Jan 28 yet." come up out of sight (`OWN-1-Save-no-date-DECIDES-P760.png`, `H3-H3-a2-Save-DECIDES-P700.png`). The second matters more: the form holds a holiday that is not saved, and says so only where it cannot be seen.

**FIND 3. The form lost behind the Calendar window, on a phone.** To reach the list, the form was dragged down by its title. One press in the list (the year's ›) then brings the Calendar window in front and covers the whole form: 0 of 570 points of it showed (`OWN-2-after-one-press-in-the-list-DECIDES-P874.png`). **+ Add** brings a form with no date picked; the date chosen before is gone, with no question (`OWN-2b-Add-brings-DECIDES-P874.png`; at 874 and at 700). The only way back found was to drag the Calendar window down too (`OWN-6-Calendar-dragged-down-DECIDES-P874.png`); then Save saved it once, and it was there after a reload. If the wait still stands when the period is made from the list, the hidden form saves by itself, once, as promised.

**FIND 4. A quick second tap on Save makes the 2028 leave period.** On P 874 the box pushes Save down and puts "Create the 2028 leave period" where Save's upper part stood. Two taps 0.15 s apart, 12 px below Save's top edge, made the leave period and saved the holiday, with no note seen (`OWN-3-double-tap-on-Save-DECIDES-P874-1.png`, `-P874-2.png`). Twice of two. A second tap on the middle of Save was not tried; by the measured boxes it would fall between the two buttons.

**Leads**
- Back from **Edit presets** with the calendar up, the Name box is in use (blue edge), though nobody pressed it (`E3-11-back-from-presets-DECIDES-P.png`; also `E1-c5-back-again-P.png`). On a real phone that may bring the keys up over the calendar. The stand-in cannot show it.
- After Undo, the ring on the grid's dates stands on Fri 17, the day brought back, and Wed 15 has none (`E1-a8-undone-DECIDES-P.png`, and on D). It stays there after the next Delete. The same ring had marked today until then.
- **Reset to standard** in Edit presets is drawn as a pale grey button, unlike every other button there (`E1-c1-new-preset-P.png`, and on D).
- Undo names the event in the Leave War ("Undid: removing the event “Sports Day” on 17–18 Jul") but not when the holiday was deleted in the form ("Undid: removing the public holiday on 17–18 Jul").

**My own paths**
- **Other…, Public holiday, no name yet** (P and D): THE LINE is not there, and Save says "Type a name for it." One letter in Name brings THE LINE. So it is always there before a Save can go through (`OWN-4-no-name-DECIDES-P.png`, `OWN-4-named-P.png`). Why: E3 showed it missing there. One world a size, and seen in E3 as well.
- **A small swipe with Save still in sight** (F, 760 high): Off day, PH, Fri 17: Save and the dates stood still each time and the swipe was not taken back (`OWN-5-Off-day-DECIDES-F.png`). Once.
- FINDs 1 to 4 above, each in at least two fresh worlds.

## 5. Where I had to look for a control

- The board's date for a day later in the week, and the Event cells after Wed 15 on a phone: off the right edge, reached by a sideways swipe.
- The presets on a phone 700 high with the calendar up: above the window's heading, reached by a swipe down, which puts Save below the foot.
- The sentence on the schedule's Wed 15: inside the folded issues list, as its last line, below the fold.
- "Create the 2028 leave period" on D and on P 700: under the form's foot.
- The holidays list with the form open, on a phone: wholly behind the form.

## 6. What I did not look at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- A real phone's keyboard: not to be had here.
- E3's swipe "to about halfway, Save still in sight" at 700 high: no press can make it. Save leaves the window's foot after about 13 px of swipe, and the presets need more. It was walked at 700 with Save out of sight and at 760 with Save in sight.
- E2 (e) on D was done without a swipe, as the window does not scroll there.
- In the scripts, a control out of sight was brought in by scrolling the page or window directly, not by a finger, and each time is written in the steps. Real finger swipes were used in E2 (e), E3's swipe and FIND 1. Windows were dragged by the mouse in the phone engine.
- E1 and H1 were walked without the finding guide for their own pages, but the order's list of controls was known, and I read the two windows' own code for the names of their controls. So "hard to find" is a softer reading than a stranger's.
- The steps hold three first tries spoilt by my own script (E3 on P, where Off day was pressed under the window's heading; E2 (e), where NTD was typed from the middle of the box; H1's issues list, misread). Each was done again; the results above are from the second run.
- Of the pictures, I opened the deciding ones named here and samples of the rest, not every one.

## 7. Count

- Pictures: 770. Branch: `claude/cloud-walk-636-ph-e`.

END: 6 of 6
