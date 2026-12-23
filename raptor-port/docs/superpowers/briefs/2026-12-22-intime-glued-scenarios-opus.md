**Shared set-up.** Fresh demo world, admin. "MON1" is Monday 13 Jul, Wave 1 (VL take-off 12:40, RU 13:40).
- **Start lines (S):** remove line 2 by its ✕. Retype line 1 as `0700 IN TIME`. Press "+ In-time" and retype the new line as `1130 WX`. The boxes read `07:00 IN TIME` and `11:30 WX`.
- **TWO:** click line 1, Ctrl+A, type `VL IN TIME 0900`, Shift+Enter, `RU IN TIME 1000`. Do not leave the box yet.
- **SPLIT:** three lines, `VL IN TIME 09:00`, `RU IN TIME 10:00`, `11:30 WX`.
- **TWIN:** a second fresh world with the same lines typed as separate In-time lines. It is the expected value wherever I write "as TWIN".
- Use real mouse-down, about 100 ms, then mouse-up (a finger tap on the phone). Playwright's instant click can hide faults 1 and 2.
- "By reading" means I predict it from the code. I ran nothing.

## Scenarios

| # / rank | Page, size | Steps, exact text | EXPECTED, source | Fault it would catch |
|---|---|---|---|---|
| **1** | Edit Schedule and board; desktop and phone | S, then TWO with the caret still in the box. (a) Press the ✕ of `11:30 WX` once. (b) Fresh S, TWO, press line 1's OWN ✕ once. (c) Fresh S, with line 1 as four rows `VL IN TIME` / `0900` / `RU IN TIME` / `1000`, then ✕ on `WX`. Picture at about 100 ms and settled. Read the removal toast each time. | (a) and (c): one press leaves exactly `VL 09:00`, `RU 10:00`; the toast names `11:30 WX` (D4318; one press does its job, as when typed separately). (b) **No ruling says: RECORD** what stays and what the toast names. | By reading: leaving the box renumbers the ✕s mid-press. The app's "button redrawn under the press" rescue (`textedit.ts`, `sameButton`) finds the button by its exact old number and by the point under the lift. So the press is lost, or goes to the new line's ✕ and deletes the wrong line. |
| **2** | Board; desktop mouse, phone finger | S, TWO, caret still in. Press the six-dot grip of `11:30 WX` and drag it above line 1. Once slowly, once as a quick flick. Repeat pressing the grip of the line being typed. | WX is the line lifted and the line that moves: `11:30 WX`, `VL 09:00`, `RU 10:00`; no line lost or doubled (D593, D4318). | By reading: `rowdrag.ts` notes the pressed row's number before leaving the box and corrects it only for an EMPTIED line. After a split that number is the new RU line, so RU is dragged. No test covers it. |
| **3** | Both pages, desktop; every reader against TWIN | MON1: S, TWO, Tab. Tuesday Wave 1 (VL 08:40, RU 09:40): delete line 2; in line 1 type `VL IN TIME 0630`, Shift+Enter, `RU IN TIME 0730`, Enter. Read: the wave header, free-crew strip, warning list, Insights' work hours, the long-day warning. Put a SANS person in a VL seat and read that check too. | Every reading word for word as TWIN. By hand: Mon header 09:00; freak 09:00 to 23:10; pump 10:00 to 22:45; slipway 10:00 to 17:05 (unless other work that day starts earlier). Casper's Tuesday rest runs from 22:45 to 06:30, 7h45 (D500, D505, D4318). | One reader left on the old joined line (VL at 10:00, casper 8h45), or not refreshed until the next edit. |
| **4** | Board, then OIL Earn, then Leave War; desktop | Saturday 18 Jul: add a flying wave by the app's own controls. VL and RU both take-off 1200, landing 1300, one crew each. "+ In-time"; in that line type `VL IN TIME0830`, Shift+Enter, `1000IN TIME RU`; Tab. Read OIL Earn, sign and publish, read the Leave War credit, reload, read again. | Lines `VL IN TIME08:30` and `10:00IN TIME RU`. VL 08:30 to 15:00 = 6h30, a full day; RU 10:00 to 15:00 = 5h, below a full day; the same after publishing and reload; as TWIN (D4317, D4318, D4319). | Earned leave worked out from the wrong in-time. On the old reading VL gets RU's time and loses half a day. Also covers a hand-made wave, not only the demo's. |
| **5** | Edit Schedule, board, View-only Sched (admin and member); desktop, last look on phone | Publish Monday with its demo lines. In line 1 type TWO; press the day's heading. Read "N pending", To go out, the history, and the marks on each line on both pages. Look at View-only as a member. Publish AL1. Look back at Original, then AL1. Then change only the RU line to `RU IN TIME 1015`, Enter; read the marks; publish AL2. | 1 pending. To go out names the old VL line → `VL IN TIME 09:00 / RU IN TIME 10:00`. Only those two lines are marked, never the untouched `1040H…` line (D2977). The member sees the old line until AL1. Original shows 2 lines, AL1 shows 3. After the RU change, VL keeps AL1's colour and only RU is waiting. RU's in-time is the earlier of its two lines (D506). | A split counted as two changes, the whole wave marked, an issued version rewritten, or an earlier amendment's colour lost. Do not put words back by typing: that is the known [INTIME-PUTBACK-MARK]. |
| **6** | Both pages; desktop and phone | (a) S, TWO, caret still in, press the app's Undo once; then Redo; reload. (b) S, TWO, Enter; edit the new line to `RU IN TIME 1015`, Enter; Undo, Undo, Redo, Redo; reload. (c) On a published day: split, reload BEFORE undoing, then read the pending count. | (a) One Undo gives back `07:00 IN TIME`, `11:30 WX`, with nothing of the typed text left; Redo gives SPLIT; the reload agrees. (b) Each Undo takes back exactly one change. (c) Still 1 pending, same marks (D4318). | Undo undoing half a split or acting before the save. Boxes numbered wrongly after a redraw, so the next edit lands on the neighbour. A split that was drawn but never saved. |
| **7** | Edit Schedule and board; desktop | One fresh S and TWO per exit: Enter; Tab; Shift+Tab; "+ In-time"; press into the `WX` box and type `Z`; press a take-off box below; the wave's ⇅; board day tab and next-day arrow; close the board; the top bar to Inputs and back; Escape. After each, read the saved lines, the drawn lines and where the caret is. | SPLIT every time; Escape gives S untouched. "+ In-time" also adds one line filled with 09:00. The `Z` lands in WX only. After Tab the caret is in a visible box that shows its own saved words; **RECORD** whether Tab skips the new RU line. The other day is unchanged. | One exit that saves nothing, saves twice, writes to the day arrived at, or types into the wrong line. A copied fill time is the known [INTIME-ADD-CARET]: record it only. |
| **8** | Phone in WebKit by touch; both pages | On an iPhone a tap on a button may leave the caret in the box. (a) S; put TWO in LINE 2, then tap line 1's ✕; then tap elsewhere. (b) TWO in line 1, tap the board's next-day arrow, come back. (c) TWO on Edit Schedule, caret in, tap to open the board; read; close; read. (d) TWO, tap Undo. | (a) `VL 09:00`, `RU 10:00`, nothing else. (b) and (c) SPLIT on that day, the other day untouched, both pages the same. (d) as 6a. (D4318, both pages.) | By reading: the day-change code leaves only ordinary boxes first, not an In-time line (`board.ts boardTab`). A ✕ above the typed box leaves that box holding an old line number, so typed lines are lost or overwrite a neighbour. |
| **9** | Edit Schedule, board, View-only; desktop Chromium and WebKit | REAL selection and Ctrl+C / Ctrl+V. (a) On View-only Sched drag across the two demo lines of MON1 and copy. (b) The same across two boxes on Edit Schedule and on the board. (c) Ctrl+A, Ctrl+C in Wave 2's VL box; paste over MON1 line 1; Enter. (d) Paste it at the END of `VL IN TIME 0900`, no space; then again after a typed space. (e) TWO, Ctrl+A, Ctrl+C before leaving, Escape, paste into the other line. (f) Copy only the bold time; paste it over the time in `VL IN TIME 0900 WX`. | (a), (b): **RECORD whether anything can be copied at all.** If it can, two lines (D4318). (c) one line, unchanged. (d) RECORD both, with a picture of the box before leaving. (e) SPLIT. (f) one line with the new time. No pasted colour, size or ✕ stays visible. | By reading: the app switches text selection off everywhere except in boxes, and each box is its own. "Two lines copied off the schedule itself" may be impossible by hand; it was tried only on a small stand-in page. In (d) the same row of words becomes one line or two depending on one space. |
| **10** | Edit Schedule; desktop Chromium and WebKit | Text put back on ONE row before leaving. (a) Paste two plain lines `VL IN TIME 0900` / `RU IN TIME 1000`; caret at the start of the second; Backspace; type a space; Enter. (b) TWO, Backspace over the break, type ` + `, Enter. (c) In `0940H: FIRST WAVE VL…` select from inside the bold time into the words, type `1015H: VL `, Enter. (d) Delete the bold time and type a new one in its place. | One visible row is one line, in at its first time (D501, D4318). (c) and (d) stay one line, the time bold, no extra line. | The browser leaves hidden styling when rows are joined or bold text is cut. The app reads such styling as "a new line starts here", so an everyday edit splits a line nobody split. |
| **11** | Board; desktop mouse and phone finger | Tuesday Wave 1, one line: type `RU IN TIME 0700`, Shift+Enter, `VL IN TIME 2330`; with the caret still in, press the wave's ⇅. Undo. Drag the new line above the first, then Sort all. Read the "(prev day)" mark on the board and the week. Publish first and repeat, reading To go out. | ⇅ saves the split, then orders VL 23:30 (evening before) above RU 07:00 (D594, D503). Dragging works on the new line at once. Edit Schedule shows the same order and no grip. "(prev day)" shows. Published: a drag alone reads "order changed", 1 pending. | A new line with no working grip or address, a sort that runs before the split and loses a line, or an evening-before time sorted last. |
| **12** | Both pages; desktop and phone | S. Type `VL IN TIME 2590`, Shift+Enter, `RU IN TIME 1000`; read the note before and after leaving. Tap away; tap the warning in the warning list. Correct the line to `0900`. Then add a line above it by dragging and read the line number in the note. Repeat with `09:00VL IN TIME` over `RU IN TIME 1000`. | The note names VL and the right line number while typing, after leaving, and after a move. The warning takes him to these lines. The note clears once corrected. VL is never given 10:00 (D4318, D4319). The wording is as TWIN's. | A note naming the wrong line after the split, a stale note, or a warning list that disagrees with it. |
| **13** | Both pages; desktop and phone | One at a time in line 1, leaving by a press elsewhere: `VL IN TIME0900`; `VL IN TIME09:00`; `0900IN TIME`; `09:00IN TIME`; `VL 0900HIN-TIME`. After each: press into the box and out with nothing typed. Then "+ In-time" once. | In at 09:00 each time, colon added, no space added, no note; a leading time is drawn bold. Going in and out makes no history line. "+ In-time" fills 09:00 (D4317, D4319). | Reads right but draws or saves wrong; a phantom change just from visiting the box; the fill using another reader. |
| **14** | **Plain-user round**; desktop, then phone by touch | Monday: "+ In-time", type the two crews' times in one box, leave. Read the lines, header and note. Fix RU's time; add a remark; delete a line by ✕, another by clearing it; drag and ⇅ on the board; open and close To go out, the history, the warning list and Insights; close the board; publish; one late change; AL1; look back; sign in as a member and read it. On the phone paste the two lines, as its keyboard may offer no second row. Picture right after each tap and settled. Measure each ✕ and grip before and after leaving. | Each step does what it says. Every page shows the same lines. Boxes side by side share one height and line. Nothing jumps from under the finger. The words read right to scheduler and member (D4318, D500). | A fault only met by using the lines, and tap targets that shift when a line appears. |
| **15** | Board and Edit Schedule; desktop | (a) With two saved plans for Monday: split in plan 1, switch to plan 2 with the caret still in the box, return. (b) After AL1 with the split, "Load onto working copy" Original, then AL1. (c) Save the day as a template, apply it to Friday. | (a) The split is in plan 1 only. (b) Loading AL1, the latest issue, leaves nothing pending (D98). (c) Two separate lines, in at 09:00 and 10:00. | Lines landing in another plan, or a load that leaves the wave pending. |
| **16 RECORD ONLY** | Edit Schedule; desktop | Three formations in MON1: VL, RU and a third with no line of its own. In one box `VL IN TIME 0900`, Shift+Enter, `BRIEF 1020`; leave. Read the third formation's in-time, its crew rest, the header and the note. Then the same as two separate lines. | **Never passes: his answer is open.** Record both, with a picture for his question. | Shows him what the reading does: the third crew gets an in-time of 10:20 from a brief. |

If time is short, drop 15 first, then merge 13 into 14. Do not drop 1, 2, 8 or 10: no test covers them.

## Roll-call places missing from the sheet
- The other ways the same block is reached: the board's look at an issued version, saved plans, day templates, "Load onto working copy".
- The "(prev day)" mark beside the board's wave title, and the week header's equivalent.
- The next day's crew-rest warning, which a change on this day moves. The sheet names crew rest but not the other day.
- The counter's window (who is available) and ALL AVAIL counts, if they read the free-crew hours. I did not trace this.
- Warnings frozen in an issued version, and the jump from a warning to these lines.
- The note while typing, which is a separate writer from the saved note.
- The grip, ⇅ and Sort all, and the ✕, as controls acting on the renumbered lines. The sheet lists Auto sort only as a reader.
- "Must not, because…": the export and printed PDF carry no In-time lines (their columns are Rally and Brief). SC, AVALON and BB waves have no "+ In-time".

## Lessons
- **Covered:**
  - 1: scenarios 3 and 5
  - 2 and 20: scenarios 2 and 11
  - 3: scenarios 1 and 14
  - 12: scenarios 7 and 14, for the changes window
  - 14: scenario 7
  - 16: scenario 12
  - 17: scenarios 1 and 14
  - 19: scenarios 7 and 14, by closing the board and the lists
  - 21: scenario 8, with the iPhone list below
  - 22: scenarios 5 and 12
  - 23b: scenario 14
  - 25: scenario 4
  - 27: scenarios 1 and 14
  - 28 and 30: scenarios 1, 8 and 14
  - 32: scenario 16
  - 33: scenarios 5, 12 and 14
- **Cannot apply:**
  - 4: no new window
  - 5, 15 and 24: nothing placed against a bar
  - 6, 7, 13 and 26: no scrolling or pinch changed
  - 8: no approved drawing
  - 9: no table or list of figures changed
  - 10: nothing built for a hidden page
  - 11 and 31: nothing depends on how much fits
  - 18: export and PDF carry no such line
  - 23: no tap opens a new window
  - 29: nothing reads today's date

## Promised, but no scenario or test can settle it here
1. **"Two lines copied off the schedule itself."** The tests feed in made-up markup, and the app's page appears to forbid the selection. If 9a and 9b confirm it, the claim should be dropped or reworded.
2. **Typing two lines on his iPhone.** Whether its keyboard can send Shift+Enter, or sends it by itself when it auto-capitalises, only his phone can show. A plain Return saves and leaves the box. This needs a look-card line, along with a real iPhone paste from Notes and WhatsApp.
3. **Paste shapes were looked at in Chromium only.** Scenarios 9 and 10 in WebKit are the only cover for Safari.
4. **What a box's own ✕ should do when two unsaved lines are in it.** No ruling. 1b records it for him.
5. **Whether Tab should stop at the new line.** No ruling. 7 records it.

I listed `D:/raptor-work/533` to find the paste probe and saw the other designer's file names. I did not open them.
