# Cloud walk, order w1d: OIL given by hand to someone deleted (C14 to C19)

All demo data. No code was changed.

FIND 1 | TODAY | Saber (an admin) ; on the Leave War's grid ; press Rune's 14 Jul, Pick a range, 14 Jul, 16 Jul, Grant OIL, a reason, HO, Give HO
FIND 2 | TODAY | Saber (an admin) ; on the Leave War's grid, with rows of the grid lying under the note ; delete Cinder, give OIL to Cinder and Rune for 14 to 16 Jul, press the note's Undo twice fast

FIND 1: only 14 Jul gets OIL. The window still shows "14 Jul 26 – 16 Jul 26" and "till 16 Jul", closes, and says nothing. A person owed three days gets one.
FIND 2: the first press undoes the grant, rightly. The second lands on the grid behind and opens another person's day (Cotter, 23 Jul). Nothing is saved by it.

## 1. The build and the browsers

- Commit `3ab3ff5ed7bf0854066cdbf9337d2527607c3d6c`; bundle `assets/index-CFp7oKBn.js`.
- The app's date: Wed 15 Jul 2026 (a delete reads "deleted from 15 Jul", history lines read 15/7 10:00). C18 after the next day: Thu 16 Jul ("from 16 Jul").
- D: Chrome 159.0.8154.112, 1536 × 864. P: WebKit 26.5, 402 × 874, touch, scale 3. F: the same Chrome, 402 × 874, touch, for a finger's drag and scroll.
- `thinking=high`
- Start 27 Dec 2026 19:54 UTC, end 20:24 UTC.
- Page errors and console errors: none in any run.
- Awards were counted on the grid and by reading (never writing) the records the page keeps.

## 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| C14 | D | PASS | `C14b-D-3-note-DECIDES`, `C14b-D-3-cells-DECIDES` | Seven people hold one FO on each of 14, 15 and 16 Jul, Cinder one on 14 Jul: 22. The second press gave nothing and opened nothing. Undo took all 22, Redo gave the same 22, twice. The same after a reload, on the grid and in the tracker for the seven. |
| C14 | P | PASS | `C14b-P-3-note-DECIDES`, `C14b-P-3-cells-DECIDES` | The same, with the mouse drag. |
| C14 | F | PASS | `C14b-F-3-cells-DECIDES`, `C14b-F-6-mid-slow`, `C14b-F-6-flick` | The same by finger. The lit rectangle follows the finger; a flick scrolls and picks nothing; one cell held opens that one day. |
| C15 | D | PASS | `C15-D-1-refused-DECIDES` | The window stays, the grey "Blocked:" note stands above Days with the ordered words, the typed words stay, Give FO has not moved. No award, no Undo step, no history line. Step 6: "OIL granted for 14 Jul only. Cinder was deleted from 15 Jul.", one FO. |
| C15 | P | PASS | `C15-P-1-refused-DECIDES` | The same. Enter in the reason box keeps the words and gives nothing. Page no wider than the window. |
| C16 | D | PASS | `C16a-D-a-5s-DECIDES`, `C16a-D-a-7s-DECIDES`, `C16a-D-d-DECIDES-back-first`, `C16f-D-f-back-first-DECIDES` | (a) to (j) as expected. The note is there at 5 s, gone at 7 s, stays through a scroll, goes at a day, a tab, a page or a period and never came back. Hunter saw no note. Every Undo took that grant and no other. See FIND 2 for (j)'s second press. |
| C16 | P, and F for the scroll | PASS | `C16a-P-a-5s-DECIDES`, `C16a-P-a-7s-DECIDES`, `C16a-F-b-cell-down`, `C16e-F-e-back-first` | (a), (c) and (e) as on D. By finger the note stayed for a scroll begun on a cell, on the note, on its Undo and on a name; none of them pressed anything. |
| C17 | D | PASS | `C17-D-2-second-at-7s-DECIDES`, `C17-D-2-after-undo-DECIDES` | At 7.0 s from the first note the second still stood; its Undo took the HOs alone. No note for the grant to two who stay, and the earlier note gone. Two Undos took the last grant, then the one before. |
| C17 | F | PASS | `C17-F-2-second-at-7s-DECIDES`, `C17-F-2-after-undo-DECIDES` | The same. |
| C18 | D | PASS | `C18adj-D-1-DECIDES`, `C18gap-D-1-DECIDES`, `C18adj-D-2-DECIDES`, `C18adj-D-3-DECIDES`, `C18adj-D-4a-DECIDES`, `C18adj-D-4b-DECIDES`, `C18adj-D-1-cells`, `C18gap-D-1-cells` | Two worlds. Side by side: Cinder, Rune, Cutter. With a person between: Cinder, Cutter, Fable. Every name, date and count right, and the same after a reload. |
| C18 | P, step 2 | PASS | `C18adj-P-2-DECIDES`, `C18gap-P-2-DECIDES` | "3 deleted people", all three named, counts right. |
| C19 | D | PASS, one point to judge | `C19-D-1-row-DECIDES`, `C19-D-4-list-DECIDES` | An HO on each day from 8 to 14 Jul, none after, no note. Cinder is not in the tracker. Credit and minus both save. Ranger is offered no Grant OIL. To judge: the words after abc are **amber**, not the red the order names. |
| C19 | P, steps 1 to 4 | PASS, the same point | `C19-P-1-row-DECIDES`, `C19-P-4-list-DECIDES` | The same. |

## 3. What was to be recorded

- **C15, 2, after abc:** "Type how many days", in amber, under the Give button. The "Blocked:" note goes, so one message stands. Giving again with the box cleared brings the "Blocked:" note back. Both typed boxes kept throughout. When the amber line comes, the window's boxes and the Give button move up about 23 px (`C15-D-2-abc`, `C15-P-2-abc`).
- **C15, 3:** while the form is open there is no Grant OIL button to press again (`C15-D-3-grant-again`).
- **C15, 4:** pressing another person's day asks "Discard what you typed?" with "Selected days", Discard and Keep editing. Keep editing leaves all as it was; Discard opens the day pressed (`C15-D-4-behind`, `C15-P-4-behind`, `C15-D-4-discarded`).
- **C15, 5:** the ✕, Escape (D) and a press on another day all ask the same question, and both answers do as they say. With only one box typed, the ✕ closes at once without asking. A press on the top bar neither asks nor closes, on both sizes; on D, neither does a press on a name (`C15-P-5-outside`, `own-order-D-outside-top-bar`).
- **C16 (h):** Ctrl+Z does nothing; the note and the awards stay (`C16f-D-h-ctrlz`).
- **C16 (k):** at the grid's foot the note stands on the empty page below the last row, over nothing (`C162e-D-k-foot`, `C162e-P-k-foot`, `C162e-F-k-foot`). Higher up on D it covers part of the last rows for its six seconds.
- **C18, the exact words:**
  - Step 1: "OIL granted, except to 2 deleted people: Cinder from 15 Jul, Rune from 16 Jul"; in the other world "… Cinder from 15 Jul, Cutter from 16 Jul".
  - Step 2: "OIL granted, except to 3 deleted people: Cinder from 15 Jul, Rune from 16 Jul, Cutter from 16 Jul"; and "… Cinder from 15 Jul, Cutter from 16 Jul, Fable from 16 Jul".
  - Step 3: "OIL granted, except to 2 deleted people: Rune and Cutter from 16 Jul"; and "… Cutter and Fable from 16 Jul".
  - Step 4: "Blocked: Cinder was deleted from 15 Jul and Rune from 16 Jul. Nothing was saved. Pick only earlier days."; and "Blocked: Rune and Cutter were deleted from 16 Jul. Nothing was saved. Pick only earlier days."
  - No rectangle was left out: the side-by-side world allowed step 4.
- **C19, 1:** the button read "All 7 days" and the title "8–14 Jul" (`C19-D-1-window`). When the course was filed, the app first asked which weekend days earn OIL; "No OIL" was answered.
- **C19, 2:** "Type how many days", amber (`C19-D-2-abc`).
- **C19, 3:** Edit… on the same award with two boxes typed asks "Discard what you typed?" with "Piston, Wed 22 Jul"; Edit… on the other award asks the same. Keep editing keeps both boxes; Discard opens the other award with its own words. Both awards stayed separate, 0.5 and 1 (`C19-D-3-same`, `C19-D-3-other`, `C19-D-3-discarded`).
- **C19, 5:** Ranger sees Cinder's whole row: the HOs, the course and PO. Pressing 14 Jul opens a window to read only: "HO OIL award, AM (Course work)", the course 06:00–18:00, who gave it ("Not given") and who entered it ("Hunter · 15 Jul 26"). Dragging over Cinder's row opens nothing. Ranger had no award of their own on the grid (`C19-D-5-cinder-row`, `C19-D-5-cinder-14`, `C19-D-5-own-drag`).

## 4. Leads, and my own paths

**My own paths**

1. **Pick a range, then Grant OIL (FIND 1).** Why: the drag was mended, so I tried the other way to give several days. Presses: a person's day, Pick a range, 14 Jul, 16 Jul, Grant OIL, a reason, HO, Give HO. For Cinder, deleted from 15 Jul, one HO on 14 Jul and nothing said. For Rune, who stays, also only 14 Jul and nothing said, so it is not about deleted people. The same days by a drag give all three. Seen on D and on P, in fresh worlds. Pictures: `own-range2-D-Rune-2-form`, `own-range2-D-Rune-4-settled`, `own-range2-P-Rune-2-form`, `own-range2-P-Rune-4-settled`, `own-range2-D-Cinder-4-settled`, `own-range-D-range-given`.
2. **The note's Undo twice, fast (FIND 2).** On D three times in three worlds (Cotter, 23 Jul); by finger at 402 once, the one time grid rows lay under the note (Ghost, 22 Jul). Nothing was under the Approvals page's own note when tried, so its second press did nothing. Pictures: `C162e-D-j-settled`, `C16f-D-j-settled`, `own-appr-D-twice-after`, `own-appr-F-twice-after`.
3. **Undo that would put OIL back on a deleted person's day.** Give Cinder FO on 14 to 16 Jul, remove 16 Jul's, delete Cinder, press Undo. Refused: "A later change touches the same thing and can’t be undone." No OIL came back. The arrow stays live with the same words, so it can be pressed for nothing. Tried once, D (`own-gone-D-gone-undo`).
4. **Grant, Undo, then delete.** Redo is grey, "Nothing to redo."; no OIL came. Tried once, D (`own-undo-D-undo-after-delete`).
5. **The later-deleted person first in the rows.** "…2 deleted people: Static from 16 Jul, Cinder from 15 Jul", counts right; the refusal follows the same order. Tried once, D (`own-order-D-order`, `own-order-D-order-blocked`).
6. **Pressing Cinder's deleted day once** opens nothing. Tried on D (`own-range-D-barred-day`).

**Leads**

- **Changing an award reads like giving one.** Admin, Leave War, a day holding one HO. The window has no Grant OIL; in its place stands "HO · half a day". Pressing it opens the award to change, and its save button reads "Give HO". Picking FO there and pressing "Give FO" turned the HO into an FO instead of adding one: 0.5 became 1, not 1.5. I made that mistake myself on D and on P. A second award needs a drag inside the day (`C19-P-2-editing`, `own2-D-award-form`).
- **The frame on today's date.** In both C15 worlds the cyan frame on 15 Jul was missing until the reload; every other world had it. After an Undo the frame moves to 14 Jul. I did not find what brings it about (`C15-D-1-refused-DECIDES` beside `C15-D-8-reload`).

## 5. Where I had to look for a control

- The history clock is not on the Leave War page; it is on Edit Schedule.
- After scrolling to Cinder's row, the months, OIL, Approvals, Balances and VIEW are out of sight above; the page must be scrolled back up.
- A second award on a day that has one: only by a drag inside the day (see the leads).
- In the New input window on D, 20 Jul lay under the window's foot until scrolled.

## 6. What was not looked at, and why

- Fit, wrapping and exact looks: NOT DONE, as ordered. For whoever judges them: the "other: 1.5, 2…" box shows its hint cut off, and on P Give FO stands on a line of its own.
- C16 (e): VIEW is the browser's own drop-down, so the period was chosen by the browser driver, not by a press on the list. On P the two changes of period came more than six seconds after the grant, so (e) on a phone rests on F.
- C16 (b) on D used the mouse wheel. (d), (f), (g), (h) and (i) were walked on D only, as ordered.
- The keyboard over the window on a phone: the test browser shows none.
- C19, 5, "one of his own awards": Ranger has none on the grid.
- First and settled pictures were taken at the main presses, not at every press. I opened the deciding pictures and those behind the finds and leads; the rest were checked by the page's own readings only.
- The first C14 run stopped at the history clock, and three C16 steps stopped at the drop-down or a window left open. Those were the script's faults; each was done again in a fresh world and the stopped runs' pictures are kept.

## 7. Count

- Pictures: 371. Branch: `claude/cloud-walk-623-oil-w1d`.

END: 6 of 6
