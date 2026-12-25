# Walk S1b (second walker): the second "Refuse" over days, its lines, and the roads that replace

- Commit: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`
- Bundle: `index-CXLurc9K.js`
- The app's date: Wed 15 Jul 2026 09:00, UTC+08:00
- Browsers: installed Chrome 159.0.8154.112 (D at 1536 × 864, and touch Chrome at 402 × 874); WebKit 26.5 (P at 402 × 874, scale 3)
- thinking=high
- Start 04:03 UTC, end 04:30 UTC, 25 Dec 2026
- Pictures: 784. A picture's name starts with its world (`W2a1-D1-010-…`). `steps.txt` holds every press and every reading, world by world.
- No page error and no console error in any world whose pictures are here.

## Result

| Row | Result |
|---|---|
| W2a-1 | PASS |
| W2a-3 | PASS |
| W3-2 | **FAIL** on one part of step 3 (the clock's number); every other part PASS |
| W3-1 | PASS |
| W2b-4 | PASS; (b) and (c) RECORD |
| S1b-X | PASS |

"THE LISTS DIFFER": no row of this order carries one.

## W3-2, the FAIL: the clock's number is not what "New to you" lists

EXPECTED: "the clock's number equals what 'New to you' lists".

- Saber refused over Wed 22 – Fri 24, then Undo, then Redo. Hunter signed in. His clock read **9** and, resting on it, "Changes — 9 new to you this week". The window it opens read **"New to you 11"** and held 11 lines. Seen twice, in two fresh worlds: `W32-1-037-hunter-new.png`, `W32-3-037-hunter-new.png`.
- The two extra lines are "Undo — a decision on a bid" and "Redo — a decision on a bid". The number beside Wednesday read "2 new" while the week's list held four lines that touch Wednesday.
- A third world without the Undo and Redo: the clock read 9, the list 9. Equal (`W32-2`, the `hunter` pictures).
- Its sharpest form, in the world of W3-1: a change of kind and a withdrawn bid, each undone. Hunter's clock showed **no number at all**, and the window behind it read "New to you **4**" (`W31-D2-036-6-hunter-new.png`).
- So the clock leaves out a change that was taken back, together with its Undo, and the list does not. A comment in the app's code calls the number a net count, so it may be meant. It is still not what this row expects: for the host to judge.
- "Mark all as seen" emptied both each time (`W32-1-039-hunter-seen-b.png`).

## W2a-1 · PASS · D, and touch Chrome by finger

Worlds: `W2a1-D1` (Dentist entered first), `W2a1-D2` (Bank first), `W2a1-P1` and `W2a1-P2` (the same two by finger), `W2a1-X` (bad data).

- The window stayed open and read exactly: "1 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." (`W2a1-D1-010-refuse-b.png`, `W2a1-P1-011-refuse-b.png`).
- Whichever was entered first, Dentist was refused and Bank stayed approved.
- One Undo gave both leaves back with hours, remarks and files; Redo was as after the press; Undo and a reload held both whole (`W2a1-D1-016-undone-day24.png` and the `reloaded` pictures).
- +LVE read 12 before the refusal, after it, after Undo and after Redo: Bank still holds that morning. Balances read the same 12, and Pending 2.5, each time.
- The finger's drag used touch in the installed Chrome (hold 340 ms, slide, rest 120 ms). The box lit and "Selected days" read "24 Jul · 1 day".
- **Second press**, 0.6 s later: "1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Nothing changed.
- **After a switch of person:** Hunter dragged and refused the restored pair. Same words; saved after a reload as "Refused Hunter", Bank approved. Hunter has no squadron picker, so the switch of squadron was done by Saber (W2a-3, W3-2 step 5, S1b-X).
- **Bad data.** Hours that overlap (both 08:00–09:00) are refused on Inputs: "Ranger already has LL on 24 Jul (08:00–09:00) — LL can't overlap it", and nothing is saved (`W2a1-X-005-save-still-up.png`). Hours that touch and run past noon (08:00–09:00 and 09:00–12:30) behaved as the pair does, the line naming "LL 09:00–12:30" (`W2a1-X-010-refuse-b.png`).

## W2a-3 · PASS · D

World: `W2a3`.

- 1: "2 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The window stayed (`W2a3-013-refuse-b.png`). Bank approved on Wed and Fri, refused on Thu; its remark and one file on all three days.
- The same window also shows: "Placing leave replaces Ranger's refused LL (AM) on Thu 23 Jul only. Its remarks and Document won't carry over."
- 2, Wed: no line about a refusal; the one line there is my own stretch of the dates. Thu: "LL (10:00–11:00) approval taken back — refused · 23 Jul". Fri: "LL (08:00–09:00) approval taken back — refused · 24 Jul"; nothing says Bank's Friday went.
- 3: "Undo — a decision on a bid" and "Redo — a decision on a bid" stand once each on Thu and on Fri, none on Wed; the same after a reload (`W2a3-025` to `W2a3-027`).
- +LVE went 11, 11.5, 11, 11.5 (approved, refused, Undo, Redo). The Approvals count stayed 13. The grid agrees.
- **After a switch to 149 and back** (Saber), the same drag and Refuse: "1 not changed: … 1 skipped (no bid, or filed on the Inputs page)." Then Hunter pressed it as well. After a reload nothing had moved.

## W3-2 · D · every part but the clock's number PASS

Worlds: `W32-1`, `W32-3` (with Undo and Redo), `W32-2` (without), `W32-5` (Bank at 14:00–15:00).

- 1: "3 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." PASS (`W32-1-013-refuse-b.png`).
- 2: PASS. Fri: "LL (08:00–09:00) approval taken back — refused · 24 Jul". Wed and Thu: "LL (10:00–11:00) approval taken back — refused · 22 Jul–23 Jul". On "Week" each stands once. Nothing says that Bank's Friday was refused. Undo and Redo: one line each, on all three days.
- 3: **FAIL** for the number, above. "Mark all as seen" PASS.
- 4: PASS. Saber's clock has no number and "New to you" is 0.
- 5: PASS. All four were refused, the window closed, +LVE went back to 12.5, and a reload held it. RECORD: **no "4 decided" is drawn at any moment**. The page was read every 15 ms through the press; the window simply closes and the grid shows the four struck through (`W32-5-012-refuse-a.png`, `W32-5-013-refuse-b.png`).
- Pressed again over days all refused, after a switch of squadron and by Hunter: the untrue reason already on the known list. Nothing changed.

## W3-1 · PASS · P for step 1, D for all

Worlds: `W31-P`, `W31-D`, `W31-D2` (steps 3 to 6), `W31-D3` (steps 2 and 3 walked again).

- 1: the grid went LL, OL, LL (Undo), OL (Redo). "Changes" had no line for any of them, no count stood beside the day, and Saber read "No changes on Tuesday yet" after the reload. The same on P and D.
- 2: one line, "LL 22 Jul · remarks Old words → New words"; nothing about the kind. **The remark and the kind are two steps of Undo:** the first Undo takes back the kind only (no line), the second the remark. The remark's Undo and Redo each have their line, "Undo — a leave request's remarks or documents" and "Redo — …" (`W31-D3-022-2-redone1-list-Wed.png`).
- 3: whole day to AM (AM, then LL): no line for it, its Undo or its Redo (`W31-D3-034-3-after.png`). In `W31-D2` only AM was pressed and the window closed: nothing changes until the leave is pressed, and nothing did.
- 4: "OL 21 Jul: bid withdrawn", and "Undo — removing Ranger's bid", which Saber and Hunter read.
- 5: "OL 22 Jul: kind changed LL → OL" by Saber, and "Undo — Ranger's leave".
- 6: nothing of step 1 in Hunter's "New to you".
- **Bad data:** Ranger changed a waiting LL to OIL, of which he has none: "That takes Ranger to −1 OIL. Tap the same leave again to go ahead." The second tap placed it, it was saved after a reload, and "Changes" has no line for it.

## W2b-4 · PASS · D

Worlds: `W2b4-a` to `W2b4-e`; `W2b4-b2` (a switch with the move in hand); `W2b4-aU`, `-bU`, `-dU` (ending on the Undo, then a reload).

- (a): saved without a word; "LL (AM) 24 Jul: refused bid replaced by new leave" (`W2b4-a-013-a-chg-Item-Fri.png`).
- (b): the same line for 20 Jul, and the move's own line "LL (AM) moved on the Leave War · 21 Jul → 20 Jul".
- (c): the same line, and "LL (AM) 20 Jul: moved from 21 Jul". The moved one landed **waiting**; the Approvals count went from 13 to 14.
- (d): the amber note stood first: "A new bid replaces Ranger's refused LL (AM). Its remarks and Document won't carry over.", and with AM lit "An AM bid replaces …" (`W2b4-d-002-ranger-window.png`, `W2b4-d-004-ranger-AM-b.png`). Above it: "Refused bid's remarks: "Wedding"" with its file. Then the same line for the day.
- No line of (a) to (d) says "deleted".
- One Undo brought the refused bid back with its remark and its file in (a) to (d). In (a), (b) and (d) this was also read after a reload, and the file opened (`W2b4-bU-008-file-opened-b.png`). For (c) the reload was taken after the Redo only.
- (e): Dentist's refused bid stood through both saves, with its remark and file: the new remark, and the stretch to 24 – 27 Jul.
- **RECORD, (b) and (c): nothing on screen says that the older refused bid, its remark and its file will go.** With the move in hand the bar reads "Tap a day to move 1 entry · Cancel" and the pointer over the 20th carries "Move 1 entry". At the drop no note comes. The older bid is simply gone from the day (`W2b4-b-005`, `-006`, `-007`, `-008`; the same numbers in `W2b4-c`). The window of the 20th, opened before the move, does carry the amber line about placing leave.
- RECORD, (a): the Inputs window says nothing of it before Save, and no passing note was up when I read the page 0.9 s after Save.
- **A switch of squadron with the move in hand:** the move is dropped, the bar is gone, and a tap on the 20th opens that day's window. Nothing moved, also after a reload.

## S1b-X · PASS · D

Every number equals what was saved after a reload.

| World | Picked | The words | Saved |
|---|---|---|---|
| `S1bX-1a` | 30 Jul – 3 Aug, the pair on 31 Jul, a leave each on 30 Jul and 3 Aug | "3 decided. 1 not changed: Open his 31 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. 2 skipped (no bid, or filed on the Inputs page)." | three refused, Bank approved, 1 and 2 Aug empty; +LVE 10 to 12 |
| `S1bX-1b` | Piston, Ranger, Saber over 23 – 24 Jul; Piston holds nothing | "2 decided. 1 not changed: Ranger: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. 4 skipped (no bid, or filed on the Inputs page)." | Dentist and Saber's LL refused, Bank approved |
| `S1bX-1c` | the pair, Dentist's remark empty | "1 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." | the one that starts first refused, its remark still empty, both files there |
| `S1bX-2a` | "Selected days" open, 149 picked, back to 142 | the window went with the switch, nothing to press; picked again: the line of `1c` | as the line says |
| `S1bX-2c` | "Selected days" open on Ranger's 24 Jul, then Saber's 6 – 7 Jul dragged | the window changed to "Saber · 6–7 Jul · 2 days"; "1 decided. 1 skipped (no bid, or filed on the Inputs page)." | Saber's 6 Jul refused; Ranger's pair untouched |

In `S1bX-2b` the other man's days lay under the open window, so that drag never reached them and the Refuse fell on Ranger's days, which the window still named. It is walked properly in `S1bX-2c`.

## Leads, seen in passing

1. When a member's day comes back to nothing (a change and its Undo), the count beside the day goes, and that count is his only way to the list. So he cannot open the lines the change and its Undo did leave, which an admin can read (`W31-D3-017-2-undone2-counts.png`; `W31-D2`, step 4).
2. On Inputs, stretching a leave by its calendar at 1536 × 864, the last week of the month stands under the window's foot: the date must be scrolled to first (`W2b4-e`).

## Not done

- Fit, wrapping and exact looks: not judged here.
- P in the phone engine for W2a-1: the swipe was made with touch in the installed Chrome, as the order says. The phone engine was used for W3-1 step 1, which has no file.
- W2b-4: the last press again after a switch was walked for (b) only (`W2b4-b2`).

END: 6 of 6
