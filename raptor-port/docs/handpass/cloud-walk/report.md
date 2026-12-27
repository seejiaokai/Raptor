# Walk report — W1 (C603-FULL-W1)

## 1. What was walked

- Commit: `4bb4f209137d5fe0e114ac14823e135ddd973611` (checked out and confirmed).
- Bundle: `assets/index-6G1nOxk6.js` (styles `assets/index-4axW2z7Y.css`).
- The app's date: Tue Jul 14 2026 09:00:01 GMT+0800 (GMT+08:00), clock left running.
- Browser: Google Chrome for Testing 159.0.8154.112, desktop 1536 × 864. No phone engine was installed: all four scenarios are desktop ones.
- `thinking=high`
- Start 09:08 UTC, end about 09:30 UTC, 27 Dec 2026.
- Browser console: no errors in any world.

## 2. The scenarios

| No. | Result | Deciding picture | What was seen |
|---|---|---|---|
| 12 | **FAIL** (words of step 3 only) | `12-4-DECIDES-edit-fri-grey-redo.png` with `12-4a-view.png`; after the Undo `12-4b-view.png`; step 6 `12s6-4-DECIDES-redo-rest.png` | Step 3: both Redo arrows are grey as wanted, but the words are "Pick 149 to redo what you undid there.", not "Nothing to redo." Twice. Everything else held: Fri went out as ORIG with note "a" and no Blade; 149's own Redo brought its note back whole; step 6 read "Nothing to redo."; after the Undo and a reload Fri is plainly a DRAFT, on both pages. |
| 11 | **FAIL** (words of steps 2 to 6 only) | `11-4-DECIDES-rest.png`, `11-8-DECIDES-keep-back.png` | After every new change Redo went grey and the undone thing never came back, on all four kinds of page. The words were again "Pick 149 to redo what you undid there." at all five rests (five times in one world; the same words twice in scenario 12). Step 7: looking around ended nothing, Redo brought the Wed note back. Step 8: "keep" came back whole on 149, in two presses. After a reload only the later change of each pair stands. |
| 15 | **FAIL** (step 2's second press; step 3's question; the order of step 4) | `15-2-DECIDES-after-first-press.png`, `15-2-question.png`, `15s4-4-undo.png` | First press: right, only the note, window and words stay. Second press: **no question**. The day note was taken at once, the page changed to Edit Schedule, and the half-typed window came along, words kept. Twice, and also in two other worlds. Step 4: the refusal has the exact words, but it comes at the Undo itself: the row closes by itself, so no Save is left to press. Twice. |
| 47 | **PASS** | `47-2-DECIDES-142-before-visit.png`, `47-2-DECIDES-142-after-visit.png`, `47-4-DECIDES-142-names-stand.png` | 142 read 3 in every place, 149 read 1, neither moved the other. After 149's Undo 149 showed the clock alone; 142 read 3, 2, 3. 142's four names still stood after 149's AL1 went out. AL1 said 1 item on 149 and 3 items on 142. All the same after a reload. |

Notes to the table:

- **Why 12 and 11 read as they do.** Both scenarios first undo a note on 149 and leave it undone. With 149's undone note waiting, 142's grey Redo names 149. In a world with nothing undone on 149 (12, step 6; 11, step 8's end) it reads "Nothing to redo." The words on screen were true each time: picking 149 and pressing Redo worked.
- **15, step 3.** The question "Discard what you typed?" never came from an Undo, so this step could not be walked as written. Its keys and fast presses were pressed on the two questions that do come (see 4, "My own paths").
- **Undo steps of a note on 149:** two, "a day note" and then "a change to the schedule".
- **The other squadron,** looked at in each scenario: 12, 149's Fri kept its own note and stayed a DRAFT while 142's went out and back; 11, 149's Fri held only "keep"; 15, Osprey is not found on 142's Users once View was undone; 47, see the table. Nothing of one squadron showed or was saved on the other.
- **12, the extra reading after step 4's Undo:** the heading is DRAFT with the clock and no number, no "To go out" count is offered, and the Amendments panel says "Changes are on unpublished days — publish the day first". They agree.
- **47, "To go out" left open while picking 149:** the window closed by itself. No line of 142's was seen on 149.

**Who signed:** 142 Fri: CUR CK Ace; SKED CK, PLANNED BY, APPROVED BY Anvil. 149 Fri: CUR CK Condor; the other three Kestrel.

## 3. Every RECORD

- **12, step 4: what that Undo takes.** It takes the publishing alone. Words: "Undid: publishing a day". Fri goes from ORIG to DRAFT, note "a" stays, no Blade. **The four sign-off boxes are empty afterwards** ("— name —" in all four, "4 to sign"). `12-4-undo-pressed.png`, `12-4-boxes-after.png`.
- **15, step 2: the ended note, whole:** "Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note." `15-2-DECIDES-after-first-press.png`.
- **15, step 3: the page he lands on.** Edit Schedule, at Fri 17, with the New input window standing over it. `15-2-question.png`.
- **15, step 4: whether the Undo asks with one box changed.** It does not ask. Osprey's row closes, the unsaved Role is dropped, and View of 142 is taken back. The only words are "Osprey’s row changed while it was open, so nothing was saved. Open it again." `15s4-4-undo.png`. Opened again, he is Member with 142 at None; Role Admin then saved ("Saved") and after a reload he holds only that. `15s4-5-reload-osprey.png`.
- **47: 142 after the Undo of its AL1.** Words: "Undid: publishing an amendment". Version ORIG, "3 pending" in every place, **all four sign-off boxes empty**, Publish AL1 locked. The same after a reload. `47-4-142-after-undo-board.png`, `47-5-142-reload-board.png`.

## 4. Leads

1. **An Undo with an input half typed asks nothing and moves him to another page.** Saber, Inputs → List → "+ Input", person Cinder, a remark, then the top bar's Undo. The older change is taken back at once, the page changes, and the window now stands in the middle over the other page, with the top bar dark and out of reach until the window is closed. The words are not lost. Seen in four worlds: twice as written, once with a day note and no refusal before it (`15ctl-1-settled.png`), once with leave on the Leave War (`15own-1-settled.png`). The same window **does** ask "Discard what you typed?" when another squadron is picked (`own2-3-after-pick.png`).
2. **After an Undo of a publish, the next four Undo presses do nothing he can see.** The boxes are already empty, yet the arrow offers "Undo — a sign-off" four times and each press says "Undid: a sign-off". A man pressing on until something moves then loses his last real change with the next press. Redo is alike: four "Redid: a sign-off" with the boxes staying empty. Twice: 142, a first publish (`own1-undo3.png`, where the sixth press took the day note), and 149, an amendment (`own3-undo3.png`, where the sixth press took the end time).
3. **The note on Osprey's row does not say what the Undo took.** It says "nothing was saved", while View of 142 was in fact taken back by that same press. He is not told so; only the arrow's words, "Redo — View of 142 given · Osprey", show it. Twice.

### My own paths

- **Undo pressed on and on after a publish** — tried because the boxes were empty while the arrow still offered sign-offs. Found lead 2. Pressing Redo all the way brought the day back as ORIG.
- **A half-typed input, then the other squadron picked** — tried for words of 142 landing on 149. It asks "Discard what you typed?" and stays on 142. Two fast presses of Keep editing kept the window and words; Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z with the question up changed nothing; two fast presses of Discard closed the window, moved to 149, and nothing else was pressed. The words were on neither squadron. The second press fell on a plain cell, so this does not prove it would be harmless over a button. `own2b-6-keys.png`, `own2b-7-discard-twice.png`.
- **The same keys and fast presses on the window's own question** ("This input has unsaved changes. Close it and lose them?", raised by Escape after Undo had carried it over the schedule): nothing taken, nothing undone, and Discard and close left the page as it was. `15again-3-keys-on-question.png`, `15again-3-discard-twice.png`.
- **Add pressed in the window that Undo had carried over the schedule** — filed once, on 142, not on 149, and there after a reload. Nothing found.
- **Undo of 142's publish pressed from the week of 20 Jul, then Redo** — it moved to Fri 17 and said so, 149's Fri was untouched, and the state held after a reload. Nothing found.

## 5. Where a control had to be looked for

- Friday's date on Edit Schedule: the week had to be scrolled sideways (wheel) to reach it, on every fresh opening; Wednesday's the same.
- Merlin's duty line on 149's board: below the flying wave, a scroll down.
- Cinder's row on the Leave War: well down the grid, under OPS W.
- The Undo and Redo arrows are not on View-only Sched, as the order says.
- The way to 149's waiting Redo from 142 is told only by resting the mouse on the grey arrow.

## 6. What was not looked at, and why

- 15, step 3 as written: the question never came from an Undo, so **NOT DONE** for its exact presses. The nearest reachable ones are in 4.
- 15, step 4: "Press Save" on the changed row, because the row had closed by itself.
- 11's "nothing in Changes" was read for the week of 13 Jul only; it lists the undone notes with an "Undo —" line each. The weeks of the course and the leave were not opened in Changes; their own pages were.
- The words' look, wrapping and fit: not judged.
- The phone: no phone scenario in this order.
- The save after every second scenario was missed: everything was pushed once, at the end.
- 47 was walked whole once; nothing in it failed, so it was not repeated.
- The project's own rule files loaded by themselves beside the order. No report, evidence sheet, plan, scenario list, handoff or other order was opened.

## 7. Count

Pictures: 206. Branch: `claude/cloud-walk-614-w1`.

END: 4 of 4
