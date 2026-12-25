# Walk W10 (job 593, MSQ-GUARD): the questions before typed work goes, and the ☰ menu

- Commit walked: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`
- Bundle: `assets/index-CXLurc9K.js`
- The app's date: Wed 15 Jul 2026, 09:00 as each world opened (UTC+08:00). The Leave War, the Inputs calendar and the holiday form ring 15 Jul; the Input window's own small calendar marks Mon 13 Jul, the demo's own "Today".
- Browsers: installed Chrome 159.0.8154.112 (D at 1536 × 864; D at 760 wide; touch Chrome at 402 × 874); WebKit 26.5 (P, 402 × 874, touch, scale 3, pictures saved at 402 wide)
- `thinking=high`
- Start 25 Dec 2026 04:01 UTC, end 25 Dec 2026 04:28 UTC
- The steps, with every measurement: `steps.txt`. Pictures: `<row and part>-<size>-<number>-<what>`; `-ask-` is the question, `-kept-` after "Keep editing", `-a` within about 100 ms, `-b` settled. `probe…` are looks at the controls before a row; `try1-…` are left from a first run of a script that was then put right.
- No page error, console error or failed request was seen in any world.

## Result in short

| Row | Verdict |
|---|---|
| W10-1 | PASS, D and P |
| W10-2 | PASS, D and touch Chrome |
| W10-3 | FAIL on one part of step 4 (the keys are on nothing after a page is chosen); steps 1, 2 and 3 PASS |
| W10-4 | PASS for every question card, D and P; the OIL question does not match the row's line (below) |

## W10-1 · the Input window's own two questions · PASS (D and P)

**Step 1 · PASS.** The words: "This input has unsaved changes. Close it and lose them?", with "Discard and close" and "Keep editing". Twelve rounds at each size: Remarks below the foot, half behind Cancel / Add, and in sight; each by ✕ then "Keep editing", by Escape then "Keep editing", by ✕ answered with a press beside the question, and by ✕ answered with Escape.
- After every one the card was gone, the words were as typed, the caret was at their end in Remarks, and Remarks stood clear above the row of buttons (25 px on D, 24 px on P). A press at its middle and just above its foot both met it. Neither the page nor the window moved.
- In sight before: the window's list moved 0.
- Pictures: `W10-1a-D-012-below-x-kept-b.png`, `W10-1a-D-042-half-esc-kept-b.png`, `W10-1a-D-060-sight-x-kept-b.png`, `W10-1a-P-012-below-x-kept-b.png`.

**Step 2 · PASS.** The words: "This input has unsaved changes. Open Hunter +1's input and lose them?" at the row pressed, and "… Open a new input and lose them?" under "+ Input"; the buttons "Discard and open" and "Keep editing". "Keep editing" as in step 1, in places (a) and (c).
- On D the window stood over "+ Input", so it was first moved aside by its title strip.
- On P the window covers almost the whole list. The row and "+ Input" were pressed on the few pixels still in sight at the left edge.
- Pictures: `W10-1b-D-009-row-below-ask-b.png`, `W10-1b-D-019-plus-below-ask-b.png`, `W10-1b-D-021-plus-below-kept-b.png`, `W10-1b-P-010-row-below-ask-b.png`, `W10-1b-P-024-plus-below-kept-b.png`.

**Step 3 · PASS.** The letter landed at the caret every time, without a click. After ✕ and "Discard and close", then a reload, the half-typed input was not in the list and the first meeting was. Pictures: `W10-1a-D-084-after-reload.png`, `W10-1a-P-084-after-reload.png`.

**Step 4 · PASS.** After "Keep editing" the input's own window came in front of the day, with the keys in Remarks.
- On D the new window opens exactly over the day, so it was moved aside first.
- On P the day was brought forward by the sliver of its title strip still in sight.
- Pictures: `W10-1c-D-015-below-ask-b.png`, `W10-1c-D-017-below-kept-b.png`, `W10-1c-P-015-below-ask-b.png`, `W10-1c-P-017-below-kept-b.png`.

**Step 5 · PASS.** The card was under Tue 21 Jul's folded "Personal Inputs". ✕, Escape and a press on the grey each asked "This input has unsaved changes. Close it and lose them?" and "Keep editing" brought Remarks back into sight with the caret in it. After "Discard and close" and a reload, both saved inputs held their first remark only.
- The known list says the input's pop-up on the schedule closes without asking. **Here it asked, each of the three ways, on D and P.**
- The ✕ with Remarks already in sight was walked on a one-man input. On the long, several-people pop-up the title and its ✕ scroll away with the list, so the two are never in sight together (`W10-1d-D-024-sight-x-before.png`).
- Pictures: `W10-1d-D-016-below-x-kept-b.png`, `W10-1d-P-021-below-esc-kept-b.png`, `W10-1e-D-011-firs-below-grey-ask-b.png`, `W10-1e-D-013-firs-below-grey-kept-b.png`, `W10-1e-P-029-solo-sight-x-kept-b.png`, `W10-1e-D-039-after-reload.png`.

Not walked in this row:
- On P the window's list was moved by the script, not by a finger: the phone engine's driver cannot swipe.
- Reaching the other input's row by Tab and Enter (lesson 56).

## W10-2 · the long one-day window · PASS (D and touch Chrome)

With 45 files the window grew but still did not scroll (`W10-2-D-…`, `W10-2-T-…`), so the row was walked again with 150 small files (`W10-2b-…`), Remarks typed in last.

**Step 1 · PASS.** The question: "Discard what you typed?", under it "Ranger, Wed 22 Jul", with "Discard" and "Keep editing".
- With the list at its middle and at its foot, by ✕, a press outside and Escape: the list moved 0 px as the question appeared, and the whole question could be seen each time.
- After "Keep editing" the list went to Remarks, in sight, the caret in it, and the letter landed there. The tick and all 150 files were kept.
- With Remarks in sight already (the list at its top), nothing moved.
- Enter pressed at the question, after Escape had raised it, answered "Keep editing" at both places.
- Pictures: `W10-2b-D-011-mid-x-ask-a.png`, `W10-2b-D-014-mid-x-kept-b.png`, `W10-2b-D-035-foot-outside-ask-a.png`, `W10-2b-D-044-foot-esc-enter-b.png`, `W10-2b-T-011-mid-x-ask-a.png`, `W10-2b-T-014-mid-x-kept-b.png`.

**Step 2 · PASS.** ⋯ → "Post out" → "Delete" → the "Post out" button asked "Delete Ranger?" ("On 22 Jul the app deletes him automatically, with his account. Days he flew keep his puck."), with "Delete" and "Cancel", the keys on "Cancel". "Cancel" and Enter each closed the question only. Ranger still stood after a reload.
- At the row's own sizes the posting's window is short and does not scroll. To have its list scrolled it was asked once more on D in a browser window made 230 px high: the list stayed where it was (117 of 117) as the question appeared and after "Cancel". The low window was not tried in touch Chrome.
- Pictures: `W10-2b-D-060-po-ask-b.png`, `W10-2b-T-060-po-ask-b.png`, `W10-1f-D-013-low-ask-b.png`.

RECORD: the ✕ of the posting then asks "Discard what you typed?" naming only "Post out: Ranger", though the remark and the 150 files typed in the same window go with it.

## W10-3 · the ☰ menu closed by a press beside it · FAIL on part of step 4

**Step 1 · PASS** (D at 760, touch Chrome). After the press beside it the menu was closed, the page had not moved and the keys were on ☰. Enter opened it again; Escape closed it; Space opened it; Tab went to the squadron button beside ☰. Pictures: `W10-3-D760-007-beside-b.png`, `W10-3-D760-008-enter.png`, `W10-3-D760-013-tab.png`, `W10-3-T-007-beside-b.png`.

**Step 2 · PASS.** A word typed in a day's note on Edit Schedule, then ☰, then beside: the keys were on ☰, and the word stood once. One Undo took it away, Redo brought it back, and it stood once after a reload.
- The scheduler board covers ☰, so a caret in the board's own note cannot be followed straight by ☰. Walked instead: a word typed in the board's note, the board closed by its tick, ☰, beside. The same result.
- RECORD: with the caret in the note on Edit Schedule, the keys were on nothing while the menu stood open. They were on ☰ once it closed.
- Pictures: `W10-3-D760-033-note-beside-b.png`, `W10-3-T-029-note-beside-b.png`, `W10-3d-D760-010-beside-b.png`, `W10-3d-T-011-reloaded.png`.

**Step 3 · PASS.** Pressed under the grey: at 760 wide Undo, the change clock, the bell, a "C" button of a flying line and the day's issues bar; at 402 the bell and a "C" button. None was pressed. Pictures: `W10-3-D760-023-under-notifyBell-b.png`, `W10-3c-D760-004-under-theissuesbar.png`, `W10-3-T-019-under-notifyBell-b.png`.

**Step 4 · FAIL on "the keys are never on nothing".**
- ☰ → "Inputs": the page opened and the menu closed, but **the keys were on nothing**, still so 1.5 s later. The first Tab reached nothing either; the second reached ☰.
- The same with the keyboard alone (☰, Enter, Tab to "Quals", Enter), and when the page already shown was chosen.
- Seen in two fresh worlds at each of the two sizes. This walk cannot say whether it was so before this build.
- ☰ → another squadron: 149 opened and the menu stayed open, the keys on the squadron button. A press beside it then put them on ☰. PASS.
- Pictures: `W10-3-D760-038-to-inputs-b.png`, `W10-3b-D760-005-inputs-b.png`, `W10-3b-D760-006-inputs-tab.png`, `W10-3b-D760-007-by-keys.png`, `W10-3b-T-005-inputs-b.png`, `W10-3-D760-042-to-149-b.png`, `W10-3-T-038-to-149-b.png`.

RECORD, by a finger in touch Chrome: a rest and lift beside the menu closed it, the keys on ☰. A slide on the grey left the menu open and the page still (`W10-3b-T-010-finger-a.png`, `W10-3b-T-011-finger-slide.png`).

## W10-4 · every other question card answers the safe way · PASS for the cards (D and P)

**Delete on an input of several people · PASS**, from the list and from the day's card. "Delete this input for all 3 people?", with "Delete" and a blue "Keep" holding the keys. Enter, Escape and a press beside it each kept the input and left its window open. A fast double tap on "Keep" pressed nothing more. Ctrl+Z while it stood changed nothing. "Delete" tapped twice fast deleted it once: one Undo brought it back, Redo took it away, and it was gone after a reload. Pictures: `W10-4a-D-008-list-Enter-ask-b.png`, `W10-4a-D-031-day-Enter-ask-b.png`, `W10-4a-D-054-yes-b.png`, `W10-4a-P-008-list-Enter-ask-b.png`, `W10-4a-P-057-reloaded.png`.

**Take yourself out · PASS, walked as Ranger.** Saber is not offered "Take me out" on this input: as an admin he has Delete and Save. Ranger, who is in it, is offered it. "Take yourself out of this input? It stays for the other 2 people.", with "Take me out" and a blue "Stay in" holding the keys. Enter, Escape and a press beside it kept him in, from the list and from the day's card. The yes, tapped twice fast, took out Ranger alone; after a reload Hunter and Saber still stood. RECORD: the window closes with the yes and the keys are then on nothing. Pictures: `W10-4c-D-042-takeout-day-Enter-ask-b.png`, `W10-4c-D-056-takeout-day-yes-b.png`, `W10-4c-D-057-reloaded.png`, `W10-4c-P-042-takeout-day-Enter-ask-b.png`.

**"Discard what you typed?" · PASS**, on "Add a holiday" (by its ✕) and on Ranger's Users row with two boxes changed (by another page on D, by another squadron on P). The blue "Keep editing" held the keys. Enter, Escape, a press beside it and a fast double tap on "Keep editing" kept the words, with the caret in the box typed in last. Ctrl+Z while it stood changed nothing. "Discard" tapped twice fast closed that form only and carried on: the Calendar window stayed open; the other page or squadron opened. No holiday was added and the row was unchanged after a reload. Pictures: `W10-4b-D-011-holiday-Enter-ask.png`, `W10-4b-D-032-users-Enter-ask.png`, `W10-4b-D-049-users-double-Discard-b.png`, `W10-4b-P-011-holiday-Enter-ask.png`, `W10-4b-P-034-users-Enter-b.png`.

**The OIL question · FAIL against the row's line as written, for the host to judge.** A Duty for two men on Sat 25 Jul asked "This input falls on Sat 25 Jul, a non-working day (weekend/PH). Does it deserve FO, a full day of OIL?"
- Escape, a press beside it and "Back" went back to the input with nothing filed: as expected.
- **The keys were on "Yes: credit FO", not on the blue button.** The blue "Add" is grey until an answer is picked.
- **Enter lit "Yes: credit FO" and left the question open.** Nothing was filed. It takes a separate press on "Add" to file it.
- It is a sheet with answers to pick, not one of the small question cards, so this may be as meant. "No OIL" then "Add" filed it once.
- Pictures: `W10-4c-D-008-oil-Escape-ask-b.png`, `W10-4c-D-022-oil-Enter-b.png`, `W10-4c-D-026-oil-save-b.png`, `W10-4c-P-022-oil-Enter-b.png`.

Not walked in this row: a medical question (the row asks for one OIL or one medical).

## Lead, outside the rows

- **Edit Schedule, D: the page behind a pop-up scrolls.** With an input's long pop-up open over the schedule, the wheel first moves the pop-up's own list. Once that is at its end, more wheel moves the page behind (1377 to 1889 in five turns), and the page is left there. Seen in two worlds: `W10-1f-D-009-wheel-0.png`, `W10-1f-D-010-wheel-9.png`.

## NOT DONE, judged elsewhere

- Fit, wrapping and exact looks. Pictures only; for example "Take me out" stands on two or three lines in its button (`W10-4c-P-042-takeout-day-Enter-ask-b.png`).

THE LISTS DIFFER: no row of this order carries that mark.

Pictures: 1281. Branch: `claude/cloud-walk-593-msqguard-w10`

END: 4 of 4
