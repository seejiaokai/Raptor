# Walk report — D3225's unwalked MUST cases (gaps-cards)

**Model:** Opus 5.5 (claude-opus-5-5), walker. No app code touched; nothing staged, committed or pushed.

**Build walked:** the frozen folder `D:/wt/u6d-dist-3d994e76d`, served from inside the test browser by the library's own route (`WALK_DIR`). No server was started, so no port was held (4471 was checked free and is only the address the pages are given).

## Commands that re-run the walk (from `raptor-port/`)

```
WALK_DIR=D:/wt/u6d-dist-3d994e76d ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-cards LOOK_URL=http://localhost:4471/ node scripts/handpass/n260/gaps-cards.mjs [F43 A38 F42 A30 F38 F25 F36 A22 A24 A27 A29 F37]
ISR_ENGINE=webkit WALK_DIR=D:/wt/u6d-dist-3d994e76d ISR_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-cards-webkit LOOK_URL=http://localhost:4471/ node scripts/handpass/n260/gaps-cards.mjs F25 F38
```

- Script: `C:/Users/User/projects/Raptor/.claude/worktrees/docs-pictures-234-0d3687/raptor-port/scripts/handpass/n260/gaps-cards.mjs` (v2, new and untracked).
- Logs: `…/raptor-port/docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-cards-log.txt` (Chromium, the cited run) and `…/gaps-cards-webkit-log.txt` (WebKit).
- Pictures: `…/2026-12-05-msq-s2-u6d/gaps-cards/A/` (Chromium, the final full run only) and `…/gaps-cards-webkit/A/`. The library adds the `A/` sub-folder itself. The debugging runs went to the scratchpad and are not cited.

## Totals

| Run | PASS | FAIL | NOT WALKED |
|---|---|---|---|
| Chromium (desktop 1440×900 by mouse; phone 402×874 by finger) | 78 | 2 | 7 |
| WebKit (phone 402×874) | 5 | 0 | 3 |
| **All** | **83** | **2** | **10** |

The two FAILs are the same fault seen on desktop and on phone (F37). It failed the same way in three separate runs: two debugging runs and the cited run.

## Every check

D = desktop, P = phone. Pictures are in `gaps-cards/A/` unless marked (wk), which means `gaps-cards-webkit/A/`. "Premise" lines are set-up checks.

| Case | Where | What was pressed | EXPECTED | What happened | Result | Picture |
|---|---|---|---|---|---|---|
| F43 (a) | D, P | Relay's posting sheet (Overseas, PO from 20 Dec). Delete chip, its card, then the card's **Cancel**; SANS pressed 120 ms (D) / 200 ms (P) later | SANS saved on the first press | Card gone; SANS saved ("On 20 Dec: becomes SANS.") | PASS ×2 | F43-{desktop,phone}-a-cancel-then-sans.png |
| F43 (b) | D, P | Card up, **Escape**, then Overseas pressed at once | Card goes, sheet stays; Overseas saved first time | As expected | PASS ×2 | F43-*-b-escape-then-overseas.png |
| F43 (c) | D, P | Card up, the card's **Delete**, then SANS pressed at once | The Delete is saved and waits for its date; SANS then saved first time | Delete saved (last day 19 Dec); the sheet stayed; SANS saved | PASS ×2 (+2 premise) | F43-*-c-delete-then-sans.png |
| A38 (a) | D, P | Posted-out sheet, Delete card up, press on the PO from date box (D: its middle; P: its uncovered left part, x 75) | Card only; no calendar; nothing saved | Card gone, no calendar opened, posting unchanged | PASS ×2 | A38-*-a-date-box-off.png |
| A38 (a′) | D, P | The date box pressed again | Calendar opens first time | It opened (30 days drawn) | PASS ×2 | A38-*-a-date-box-again.png |
| A38i | D, P | Input window, "Delete this input for all 3 people?" up, press on the Remarks box | Card only; the box is not focused; nothing changed | Card gone; the keyboard went back to the window's Delete button, not to Remarks; text unchanged | PASS ×2 | A38i-*-remarks-off.png |
| A38i′ | D, P | Remarks pressed again, then " x" typed | Focused first time; typing lands | Focused; the text read "as filed x" | PASS ×2 | A38i-*-remarks-again.png |
| F42 | D | Leave War posting sheet, card up, then the View-only Sched tab and the squadron picker | Card only | Not pressable: the sheet's shaded area covers the whole top bar on desktop | NOT WALKED ×2 | F42-desktop-postout-delete-ask-covered-*.png |
| F42 | P | Same sheet, card up, then the ☰ menu and the squadron picker | Card only; nothing opened; page and squadron unchanged | Card gone; side menu not opened; squadron list not opened; still Leave War, still 142 | PASS ×2 | F42-phone-postout-delete-ask--burger.png, …--sqnMenuBtn.png |
| F42 after | D, P | Sheet closed by Escape, squadron changed to 149 by the picker, then a page tab (D) or ☰ (P) | No leftover card; the next press works first time | 142 → 149; no card on the new page; the tab changed the page / the side menu opened | PASS ×2 | F42-*-postout-delete-ask-after-squadron-change.png |
| F42i | D | Input window, Delete card up, then the View-only Sched tab and the squadron picker | Card only | Card gone; page still Inputs; squadron 142; window up | PASS ×2 | F42i-desktop-inped-delall--*.png |
| F42i | P | Same, ☰ and squadron picker | Card only | Not pressable: the phone's input window covers the top bar (its own title bar lies over both controls) | NOT WALKED ×2 | F42i-phone-inped-delall-covered-*.png |
| F42i after | D, P | Window closed by Cancel, squadron changed, then the next press | As F42 after | 142 → 149; no leftover card; next press worked | PASS ×2 | F42i-*-after-squadron-change.png |
| A30-list | D, P | Inputs List, an input open with unsaved Remarks, then "+ Input"; card "…Open a new input and lose them?"; press off it (D: the page behind; P: an empty part of the window — on P the window was first pulled down so "+ Input" showed) | No new input opened or created; typing kept | Card gone; window still "Ranger · 15 Jul"; typing kept; input count unchanged (55) | PASS ×2 (+2 premise) | A30-list-*-off.png |
| A30-list next | D, P | "+ Input" again | Asks again first time | It asked again | PASS ×2 | — |
| A30-day | D, P | The same, from the opened day's "+ Input" (the day brought in front by its title bar first) | As above | As above; press off on the page behind | PASS ×2 (+2 premise), next PASS ×2 | A30-day-*-off.png |
| F38 (a) | P (Chromium and WebKit) | Input window, Delete card and ✕ card in turn; tap on the 12 px strip of page left of the phone window (x 6) | Card only; window up, unmoved; nothing deleted or saved | As expected | PASS ×2 (Chromium) + PASS ×2 (wk) | F38-inped-{delall,escask}-phone-a-outside.png (both runs) |
| F38 (b) | P (Chromium) | The window's grip swiped down 160 px with the card up, then a fresh swipe | Card goes; the window does not move on that swipe; the next swipe moves it | Window stayed at y 12; next swipe moved it to y 172; card gone; nothing lost | PASS ×2 | F38-*-phone-b-handle-swipe.png |
| F38 (b) | P (WebKit) | — | — | WebKit gives no browser-level finger, so a swipe cannot be driven (walk-scripts §4) | NOT WALKED ×2 (wk) | — |
| A44 | P (Chromium) | Relay's Delete card; one finger held on the card's words, a second finger tapped on SANS; lifted second-first, then first-first | No save, no delete | Posting unchanged both ways; card stayed up | PASS ×2 | A44-phone-two-fingers-{second-first,first-first}.png |
| A44 clean | P | Then one clean tap off the card | Card cancels; nothing saved | As expected | PASS | — |
| A44 ✕ card | P | Input ✕ card; finger held on its words, a second finger on Save | Nothing saved; window open | Not saved; window up; card up | PASS | A44-phone-xcard-two-fingers.png |
| A44 | P (WebKit) | — | — | Two fingers cannot be driven in WebKit | NOT WALKED (wk) | — |
| F25 (a) | P (Chromium and WebKit) | "Delete Relay?" covers SANS from x 77; tap in the middle of the visible SANS strip (x 51) | Card only; SANS not saved | Card gone; SANS not lit or saved; line still "On 20 Nov: archived." | PASS (Chromium) + PASS (wk) | F25-phone-a-sliver.png (+ a-sliver-just-tapped.png), both runs |
| F25 (b) | P (both) | Tap on the card's own words where SANS lies under them (93, 660) | Nothing at all | Card stayed; nothing saved | PASS + PASS (wk) | F25-phone-b-words-over-sans.png |
| F25 (c) extra | P (both) | Edge tap on SANS 1 px above the card's top edge | Card may stay or go; SANS never pressed | SANS never pressed in either engine. **Chromium kept the card up; WebKit closed it.** | PASS + PASS (wk) | F25-phone-c-edge-tap.png |
| F36-delete | D | Input window moved aside. Its "Delete … all 3 people?" up; keyboard moved to the second input's line in the opened day; Delete key → day card "Delete this input?"; one click on the day card's **Delete** | Acts on the first click | Second input deleted and gone from the day; day card gone; the window's input untouched. The window's card closed as well (as Keep) | PASS (+2 premise) | F36-delete-desktop-two-cards-up.png, …-day-card-delete-clicked.png |
| F36-keep | D | Same, one click on the day card's **Keep** | Answers first time | Day card gone; second input kept; window card also gone; nothing deleted | PASS (+2 premise) | F36-keep-desktop-*.png |
| A48 | D | Other order: day card by the Delete key, then the window's Delete by Enter (both up), then one click on the window card's **Delete** | Acts first time | The shared input deleted; the other input untouched; both cards gone | PASS (+1 premise) | A48-desktop-two-cards-up.png, …-win-card-delete-clicked.png |
| A22 | D | Edit Schedule: Wednesday's day head pressed, which opens the Scheduler Board; the input's Personal Inputs label pressed; Delete → "…all 3 people?"; press on the shaded area outside the window (60, 38) | Card only; window stays, unmoved; nobody deleted | As expected; board still up; still Edit Schedule | PASS (+1 premise) | A22-desktop-off-behind.png |
| A22 | P | Same, but the board was opened by the app's own opener (no day head to press on the phone — set-up, not under test); press on the strip beside the window | Same | As expected | PASS (+1 premise) | A22-phone-off-behind.png |
| A24 | D, P | Member (us/us) on View-only Sched looking for his shared input | — | The schedule draws no pressable label for his input. The app's rule is that only a scheduler opens inputs from the schedule. There is no door to walk | NOT WALKED ×2 | A24-*-member-viewsched.png |
| A27 | D, P | Member, opened day, his shared input's line focused, Delete key → "Take yourself out of this input?" (Take me out / Stay in); press on the day's empty space | Card goes as Stay in; day open; all 3 kept; no window | As expected | PASS ×2 (+2 premise) | A27-*-off-empty.png |
| A27 next | D, P | Delete key again, then "Take me out" | Works first press | He was taken out; the other two stayed | PASS ×2 | — |
| A29-day | D, P | Input A open with unsaved Remarks; day brought in front; input B's line pressed → "…Open Drifter's input and lose them?" drawn inside the day; press elsewhere in the day | Card goes as Keep editing; day open; A kept with its typing; B not opened | As expected | PASS ×2 (+2 premise) | A29-day-*-off-day.png |
| A29-editor | D | Same, but the press lands on the original editor | Same | As expected | PASS (+1 premise) | A29-editor-desktop-off-editor.png |
| A29-editor | P | — | — | Once the day is in front it covers the input window; no free point on the editor | NOT WALKED (+1 premise PASS) | — |
| F37 premise | D, P | New input on Sat 18 Jul (Meeting, Ranger). Window ✕ pressed → "Close it and lose them?" card. Keyboard to Add, then Enter → OIL question "OIL: Ranger, Weekend brief" | Both up | Both up | PASS ×2 | F37-*-card-and-oil.png |
| **F37** | D, P | With both up, one press on the OIL question's **"Yes: credit HO"** | Works on the first press (Fable 37) | **The press only closed the ✕ card. Yes was not picked and the question's Add stayed greyed.** A second press on the same Yes lit Add | **FAIL ×2** | F37-*-oil-yes-pressed.png; calibration: F37-*-oil-yes-pressed-again.png |
| F37 then | D, P | The question's Add | Files first time | Filed (54 → 55 inputs); question gone; window closed | PASS ×2 | F37-*-oil-save-pressed.png |

## The FAIL, to reproduce by hand (F37)

Chromium, desktop 1440×900 by mouse and phone 402×874 by finger, signed in as admin `ad`:

1. Go to Inputs, Calendar, July 2026. Open Saturday 18 Jul and press "+ Input".
2. Type Meeting, person Ranger, untick all day, 09:00–10:00, title "Weekend brief".
3. Press the window's ✕. The card "This input has unsaved changes. Close it and lose them?" appears.
4. Without using the mouse, put the keyboard on the window's **Add** button (Tab to it) and press Enter. The OIL question opens ("This input falls on Sat 18 Jul… Does it deserve HO, half a day of OIL?"). The ✕ card stays up.
5. Click or tap **"Yes: credit HO"** once.

What happens: the ✕ card closes, but Yes is not picked and the question's Add stays greyed. A second press is needed.

Pictures: `gaps-cards/A/F37-desktop-oil-yes-pressed.png` and `F37-phone-oil-yes-pressed.png`.

This is exactly the case Fable feared in its scenario 37 and its rank 5. The question (a box, not a hanging card) does not stop the ✕ card from treating a press on it as a press off itself.

## EXPECTED lines that look wrong, or rest on reading R1

- **F37:** "its buttons work on the first press" contradicts the builder's reading R1 ("a press off the card … presses nothing else"). The build follows R1 here, so whether this is a fault is the owner's call. Fable's line itself says: if the press only closes the card, record it and show him.
- **A24** rests on a door that does not exist. A member cannot open an input from View-only Sched: no label is drawn for him, and the app's rule is that only a scheduler edits inputs from the schedule. The case cannot happen as written. A23 (Inputs) and A27 (opened day) are its real doors; A27 was walked.
- **A22** says "the schedule's input window opened through its visible schedule entry". On Edit Schedule the meeting is drawn only on the Scheduler Board's Personal Inputs line, not on the week. Its window there covers the screen with a shaded area, and that shaded area is what was pressed.
- **F42 (desktop, Leave War):** a top-bar press cannot happen while the posting sheet is up, because its shaded area covers the bar. On the phone input window, the window covers the bar. Those presses are presses on the page behind, which off-walk's c-behind already walks.
- **F36 / A48:** both rest on R1 in one way. One click on the second card's button answers it, and the other card closes too, as its Cancel (Keep). No delete was lost; the clicked button acted on the first click.
- **F25 (c):** the brief allows "stays or goes". The two engines differ: Chromium keeps the card for a tap 1 px above its edge, WebKit closes it. SANS was never pressed in either.
- **A38i** passes the scenario as written (not focused on the first press), but it confirms Fable's rank-4 point: after closing a card by pressing a text box, a person must press that box a second time to type. That is worth showing him.

## Script faults fixed on the way (none counted as app faults)

1. The Remarks read assumed a `textarea`; the box is an `input`. v1's "not focused" check was hollow, and the "focused again" check was a false FAIL. Fixed, and calibrated by the second press reading focus there.
2. F42's side-menu read matched a drawer that is always present. It now reads the open drawer, and was calibrated by the press after the squadron change opening it.
3. F42's squadron change ran with the window or sheet still open, and the app refuses that ("Blocked: close the open window, then pick 149"). The script now closes them by their own controls first.
4. A44's second part tried to leave the Leave War with its sheet up and timed out. It now runs in a fresh world.
5. F25's "sliver" first picked a 2 px strip 1 px above the card's edge. That edge tap is now kept as check (c); (a) taps the middle of the visible strip left of the card.
6. F36 v1 clicked a day card that lay under the input window (desktop windows open in the same place). The window is now dragged aside by its title first, and a premise check asserts that the day's line is uncovered.
7. A22 v1 looked for the input on the week, where it is not drawn. It now uses the Scheduler Board. The window there fills the screen with a shaded area, so the panel is found as the smallest box around its Delete, marked with a walk-only attribute.
8. The "empty place" finder no longer picks a window's title bar (its drag handle).

## What only a real iPhone could show

- Whether the first tap on a text box with a card up (A38i) truly raises no keyboard, and the second does.
- The window-handle swipe (F38 b) and two-finger cases (A44) in Safari itself. WebKit here cannot make browser-level fingers, so those were walked in Chromium only.
- Safari's near-miss tap adjustment at a card's edge (F25 c differed between engines).
- The hover state a tapped control keeps on iOS.
- Real timing for F43's quick second tap (the 200 ms gap was emulated).
