# Cloud walk 530, order W5: things left behind, signing out, the bell's questions

- **Commit:** `651f19028de417c91671445f148b460ea6892118`. **Bundle:** `assets/index-Bi-A2qxN.js`.
- **The app's date:** Tue 14 Jul 2026, 09:00, UTC+08:00, set before each world and left running.
- **Browsers:** desktop Chrome 159.0.8154.112 at 1440 × 900 (D); phone WebKit 26.5 at 402 × 874, touch, scale 3 (P).
- **Start** 23:21 UTC, **end** 23:59 UTC, 22 Dec 2026. **Branch:** `claude/cloud-walk-530-landing-w5-1`.
- **Pictures:** 829. A name ending `-0` was taken straight after the press; the same name without it is the settled one. They are saved with fewer colours to keep the push small, so do not judge an exact colour from them. The log is `steps.txt`.
- **Different from the order:** the rows were walked E-09, G5-01, G5-02, G5-04, G5-10, E-25, E-08, not in the order given. The report was pushed once at the end, not after every four or five rows. The walk drove the browsers with its own scripts, not the ready helpers. Pictures starting `x`, `xt`, `xe` and `peek` are from finding the controls, not from a row.

## In short

| Row | Desktop | Phone |
|---|---|---|
| E-08 | PASS | PASS |
| E-09 | PASS, one part NOT DONE | PASS, parts NOT DONE |
| E-25 | PASS | PASS |
| G5-01 | PASS | PASS |
| G5-02 | PASS, parts NOT DONE | **FAIL** (double tap) |
| G5-04 | PASS | PASS, with lead 1 |
| G5-10 | PASS, parts NOT REACHABLE | PASS, parts NOT REACHABLE |

**The fault (G5-02, phone).** With an unsaved chart, a bell line to 149 asks "Save them before switching to 149?". A double tap on an answer also presses whatever arrives under the finger:
- "Discard them" twice: 149 opened, then the second tap opened Osprey's Duty of 23 Jul for editing, on the Inputs page. Seen 3 times in 3, in two worlds.
- "Save them" twice: the second tap picked "Yes · FO" for Osprey in the OIL list. It is picked, not saved; Save on that list would have saved it. Seen once.
- "Stay" twice: the second tap landed on the chart. Nothing changed. Seen once in the test that logged the taps.

The taps were sent 60, 120 and 180 ms apart. The page was busy changing squadron, so the browser delivered the second click 0.6 to 0.8 s after the first for Discard and Save, and 0.25 s after for Stay. A real finger on a real phone was not tried.

**Lead 1 (G5-04, phone).** With the squadron list open under the top bar, a tap on the dimmed page does not close it. Nine spots on three pages (Help, View-only Sched, Inputs), each tapped twice: it stayed open every time. The taps did arrive, on the dimmed layer. The number button closes it, and so does the bell. On the desktop a press on the page closes it. A person on a phone cannot use the page until he finds the number button. Pictures `G504-P-43` to `-46`, `G504b-P-01` to `-18`.

## The rows

### E-08: PASS (D), PASS (P)
- Bell read and closed by a press outside (`E08-D-04`, `E08-P-04`). The man closed by his ✕. Ranger's LL of 20–21 Jul approved; its window closed itself (`E08-D-12-approved`, `E08-P-44-approved`).
- A holiday on 30 Jul saved: only the form closed. The Calendar then closed by Escape (D) or ✕ (P).
- An input filed, edited, and an edit cancelled: "Second words" was saved and "Never saved" was not. Cancel does not ask (`E08-D-54-in-cancel`, `E08-P-66-in-cancel`).
- Fri 17 Jul signed and published (`E08-D-58-publish`, `E08-P-68-publish`). Changes opened, "All changes" pressed. Its lines there had no place to go to, so only the group's heading could be pressed; that folds it (`E08-D-106-c-line`). Changes closed, a Users row opened and closed, a chart event of a student opened and closed.
- **Saved:** approval and holiday went with one Undo and came back with one Redo. The input's own Undo and the publishing's Undo were not pressed. All records were the same after a reload.
- **They agree at the end:** the grid shows LL on 20 Jul, Ranger's window "Mon 20 – Tue 21 Jul, 2, Approved", Inputs shows it on both days, and a bell line was saved for Ranger (`E08-D-74-end-man`, `E08-D-75-end-inputs`, `E08-P-82`, `E08-P-83`). Ranger's own bell was not opened to read it.

### E-09: PASS (D), PASS (P) for what each size can do
1. **D:** "Family" typed, Edit Schedule, the board, keys on Done: one Escape closed the board (`E09-D-27-1-esc`). **P:** the first tap outside closed Ranger's window and saved "Family"; the menu opened on the next tap (`E09-P-25`). So on the phone the window cannot be left behind. One tap on Done closed the board.
2. **D:** Escape held two seconds took the "+ Block" menu alone; the next Escape closed the board (`E09-D-30` to `-33`). **P:** a tap off the menu closed it, the board stayed.
3. **D:** the window was still there with "Family"; Escape closed it and saved the remark on both days in one step (`E09-D-35`, `-37`). In a second world: Undo took it off, Redo put it back, and it was there after a reload.
4. **D and P:** the new holiday on the duty's day put its OIL list over the Events list, and the OIL list came along to Help and Inputs and back. **NOT DONE as written:** both could not be left together. On D the first press on a page tab closes the Events list only, and the keys cannot reach the tabs. On P the Events list covers the menu button. With both up and never left, Escape closed the OIL list first, then the Events list (`E09-D-63` to `-66`). On P the input could not be filed with the OIL list up, since the list lay over the day wanted; on D it was.
5. **D:** a press on a tab closes the Legend first, so it was left by the keys. After Help and the squadron list, the Legend was in front again; Escape took it, then the Calendar (`E09-D-111` to `-125`). The Legend's own box lay beside the Calendar; what lay over the Calendar was the Legend's clear cover of the whole page. **P: NOT DONE** for the pair, since the Calendar covers the Legend button. The Calendar alone came back as it was (`E09-P-87`).
6. **D and P:** Logic's filter menu open, and the Inputs dates pop-up open: the board closed on the first Escape or tap on Done (`E09-D-100`, `-108`, `E09-P-101`, `-107`). Both were shut on coming back (looked at on D).
7. First frames after three seconds away: the windows were in place at once. See lead 2.
- **Saved:** "Family" once; no block and no schedule change.

### E-25: PASS (D), PASS (P)
- Logout with an input edit begun asked "Discard what you typed?" with "Saber, 7 Jul" under it (`E25-D-14-logout1`). Keep editing kept the words and put the cursor back. The second Logout, Discard, signed out.
- **P:** the edit fills the screen, so Logout cannot be reached; closing it asked its own question. "Add a person" was typed instead, and the menu's Logout asked the same way (`E25-P-18-logout1`).
- Half a name typed, then Escape: "u" stayed (`E25-D-22-half`). Ranger, Saber again and Kestrel each saw nothing of the one before; no shade was left. Each one's first window closed on the first press.
- **Saved:** nothing changed, and no record holds the unsaved words.
- The two minutes on another page were made by moving the clock on, not by waiting. The edit was begun after coming back to the page, not before leaving it (see lead 3).

### G5-01: PASS (D), PASS (P)
- The card hangs from the line inside the bell's list: "Discard what you typed?", "Report a problem" (`G501-D-02-a-line`, `G501-P-02-b-line`).
- **RECORD, the first Escape:** card and list close together. The line stays unread, both boxes are whole, the cursor is back. The second and third Escape change nothing (`G501-D-03` to `-08`). It never went the other way, with or without `?timing`.
- Keep editing does the same. Discard went to the input once, the list gone, that one line read. A press on another line, on an empty part of the list, or on a control outside closed the card and pressed nothing.
- A fast double tap on each answer counted once. The undo keys changed nothing. Tab stayed on the two answers. A held Escape did no more than one press. With a line near the foot of a long list the card was whole and could be pressed (`G501-D-*-l-foot`, `G501-P-*-l-foot`).
- `?timing` was run on the desktop only. The keyboard steps are desktop only.

### G5-02: PASS (D), **FAIL** (P, double tap, above)
- Moving a chart box saves at once in this build, so by itself it leaves nothing unsaved. An event was added instead. On P the box could not be dragged by the test browser: NOT DONE.
- **D:** Escape answered Stay once, the edits kept, the line unread, the list still open; the next Escape closed it (`G502-D-05`, `-07`).
- **RECORD:** Stay pressed by mouse closes the bell's list as well (`G502-D-10-c-stay`, and on P). A press on the shade answers Stay and the list is closed too (`G502-D-12-d-shade`). Pressing Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while the question stood left the chart and the question alone but closed the bell's list behind it (`G502-D-08-b-undokeys`).
- From Quals the question came up there and Stay stayed there. The member view's switch asks "Save them before switching to the member view?" (`G502-D-66-h-role`).
- **Both charts (D):** Discard put 142's chart back to its last save. Save kept the event on 142's chart, then switched. After a reload 142 has it and 149 does not (`G502-D-72`, `-73`). **P:** the charts after a reload: NOT DONE, the fault above stopped that run.
- Into a squadron he may only view (Hunter, D only): the same question; Escape stayed; Discard went to 149's View-only Sched (`G502v-D-08`, `-12`).
- **The bell opened after the question: NOT REACHABLE.** The question's shade covers the bell, so a press there answers Stay, and 12 Tabs never reached the bell.

### G5-04: PASS (D), PASS (P) on the expected line; lead 1 is from this row
- Bell then number, and the reverse, by mouse, by touch and by keys: one closes as the other opens.
- **RECORD, by Tab:** no frame had both up. With the bell's list open, Tab back to the number leaves the bell's list alone up, and Enter there swaps them. Tab from the squadron list closes it before the bell is reached. Escape takes the one that is up.
- "Add a person" typed, 149 picked: the card hangs from the pick. Escape and a press off it kept the words and closed the menu as well. Discard went to 149, nothing saved (`G504-D-*-f-pick`, `G504-D-*-h-discard`).
- **P:** bell, then the menu button, 149 picked in the menu: the card hangs from the menu's last choice and can be pressed (`G504-P-57-g-dpick`). A double tap on Discard counted once; the menu stayed open on 149.
- A long list scrolls inside itself (D, by wheel). On P its scrolling needs a finger: NOT DONE. List open and typed on the page: D typed at once; P, see lead 1.

### G5-10: PASS (D), PASS (P), with parts NOT REACHABLE
- Logout with the bell up: no bell on the sign-in page, its old place and its keys do nothing (`G510-D-04`, `-06`, `G510b-P-06`, `-08`).
- **The held sign-in: NOT REACHABLE.** Tried on D by real presses, by presses with no pause, and on a browser slowed 6, 12 and 20 times. Neither "Waiting for the last change…" nor "Saved. Press Sign in again." appeared. The late input was saved each time, under Saber. On P it was tried once, faster than a hand, and Logout did not go through; not tried further.
- The question over the chart: Ctrl+Z, Delete, Ctrl+A and Ctrl+Y left the chart and the question alone; Escape was Stay (D). Discard, the member view and the way back worked at both sizes.
- **A Tracker with no course: NOT REACHABLE.** The app says "Keep at least one course."
- The `?timing` readout stays after Logout and for Ranger; half a name typed under it was kept through Escape (D, `G510t-D-*`).

## Leads

1. The phone's squadron list cannot be closed by tapping the dimmed page (above).
2. Coming back to the Leave War, the first frame on the desktop has the left days hatched and empty; they are filled in the settled picture (`E09-D-34-3-back-0` against `-35-3-back`). Ranger's window was right in both.
3. An input edit left open on Inputs becomes a dialog over the whole page once another page is shown. The top bar, Logout included, cannot be pressed until the edit is answered (steps.txt, the first E-25 run; its pictures were written over).
4. In the Input window the calendar marks 13 July as today, while the Leave War and the month behind it mark 14 July (`G502b-P-05-Alt60-settled`). The schedule's own "today" is also 13 July in this demo, so it may be meant.

No page errors were seen in any row. Exact fit and wrapping were not judged. A real iPhone was not used.

END: 7 of 7
