# Live walk, [INTIME-GLUED-TIME] — walker 1 of 2: V1 to V9

- **Commit walked:** `cb01ce7af6794c3a625c3933313f6ce495d9b289`, bundle `index-BhuU2ALz.js`
- **Live app beside it:** `main` at `908f10ae474c383a35bffbae86dacc1f2458b283`, bundle `index-DO1u51SM.js`, built once in a second folder
- **The app's date:** Wed 23 Dec 2026, UTC+08:00; demo week of 13 Jul 26, Monday marked today
- **Browsers:** desktop — Google Chrome for Testing 159.0.8154.112, 1440 × 900. Phones, 390 × 844 — WebKit 26.5 with a real tap, and the same Chrome with a real touch
- **Start:** 04:40 UTC, 23 Dec 26. **End:** 05:46 UTC
- **Branch:** `claude/cloud-walk-538-batch-1`. **Pictures:** 468 (62 of them, `live-…`, are of the live app)

In the tables: *desk* = desktop mouse, *WK* = WebKit phone, *CR* = Chrome phone with a finger. "Both pages" = Edit Schedule and the Scheduler Board. Picture names have `<kind>` for desk / wk / cr and `<page>` for week / board. Every run's lines are in `steps.txt`.

## In short

**Nothing this branch promises failed in V1 to V8 as they were ordered.** The round of everyday tasks (V9) met one fault, and V2 one near-miss. Both are older: the live app does the same.

1. **FAIL, older — the first press on an empty seat, or on a name, is lost when the box just typed in has not been left yet** (V9; both pages, desktop and phones). Details in "Fails and oddities", 1. The promise says an empty "+" seat of the board is armed by a tap on it, so the host should judge whether it belongs to this job.
2. **ODDITY, older — on a phone, a tap 8 px beside a name in a programme row lights the name** (V2). Details in 2.

## Results

### V1 — a tap on a lit store

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, WK | PASS | TPOD's middle, its left edge, 2 TKS by its right edge beside C: that store alone goes, once; no caret anywhere. With the caret in the remark after `X`, in the free-text box with `MK82`, in an In-time line with two rows typed: the words are saved first, then the store goes; Undo 1 gives the store back, Undo 2 the words; Redo, reload and the other page agree; put on again by C | `v1-wk-<page>-…` |
| Both pages, CR | PASS | as WK, and also a 400 ms hold, and a touch begun on a store and scrolled (the page moved 125 px, nothing was taken off) | `v1-cr-<page>-…`, `…-hold-400`, `…-scroll` |
| Both pages, desk | PASS | as WK, and the 400 ms hold | `v1-desk-<page>-…` |
| Both pages, WK: 400 ms hold, scroll | NOT DONE | WebKit's driver gives only a short tap, no hold and no swipe; done on CR instead | — |
| Two quick taps on TPOD, all three | RECORD | the first takes TPOD off, 2 TKS slides under the finger and the second takes that off too. The live app by mouse does the same | `v1-<kind>-<page>-two-quick`, `live-v1-desk-week-two-quick` |
| Live app beside it | RECORD | WK: a tap on TPOD leaves it lit and puts the caret in the remark (the fault this job mends). Mouse, with a caret in a changed box: the words save and the store stays on | `live-v1-…` |

### V2 — an empty seat beside a filled one

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Board: flying line's + RCP, sim's RCP, sim's extra seat, sim list seat; desk, WK, CR | PASS | the seat's middle, its edge by the name and its foot all arm the seat; the name beside it is not lit. A name pressed next goes in; Undo, Redo, reload agree | `v2-<kind>-board-…` |
| Edit Schedule: empty seat; desk, WK, CR | PASS | armed, middle and edge by the name | `v2-<kind>-week-…` |
| Board: programme row, desk | PASS | the free part of the people box arms the row | `v2-desk-board-programme` |
| Board: an empty programme row (SODB), WK, CR | PASS | arms | `v2-<kind>-empty-programme-row-100ms` |
| Board: a programme row that holds a name (MET + NOTAM BRIEF, Warden), WK, CR | **ODDITY** | arms from 8 px (WK) or 14 px (CR) beside the name; nearer than that the name lights instead. See 2 below | `v2-cr-programme-8px-beside-the-name` |
| Live app beside it | RECORD | WK: taps by the name on the sim's extra seat and the sim list seat light the name (mended here); flying and sim RCP seats arm. The programme row is the same as here | `live-v2-…` |

### V3 — the twelve texts

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, desk, each text left by Enter, Tab, a click elsewhere and a button | PASS | the first six saved with a space and 09:00, in at 09:00; the three `09:00:00` in at 09:00; `WAVE 1:900` and `W1:900` nothing bold, and the red note once for each of VL and RU ("VL: reporting line 1 has no recognised clock. Check the time."); `WAVE 1:900 BRIEF 10:20` in at 10:20, no note. A second visit changes nothing; a reload shows the same | `v3-desk-<page>-0`, `-5`, `-9`, `-10`, `-11` |
| Both pages, WK and CR, the four ways out taken in turn over the texts | PASS | the same | `v3-wk-…`, `v3-cr-…` |
| P: the first typed over its saved form, all three | PASS | nothing pending, no colour; as a control a real change (09:30) gives "1 pending" | `v3-<kind>-<page>-published` |

### V4 — a bare hour

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, desk, WK, CR | PASS | `RU IN TIME 10` under VL, above it and alone, `10H`, `9`: a line of its own, plain, one red note naming RU; VL in at 09:00, RU at no time. `RU IN TIME` over `10` becomes `RU IN TIME 10` with the note. `VL IN TIME 2 SHIPS`: no note. The warning list has the same words. Corrected to `1000` the note goes while typing; RU in at 10:00, bold | `v4-<kind>-<page>-…` |
| `VL IN TIME 2 SHIPS` as a second row under `RU IN TIME 10:00` | RECORD | the two join: `RU IN TIME 10:00 VL IN TIME 2 SHIPS`, so VL also reads in at 10:00. See 3 below | `v4-<kind>-<page>-2-SHIPS-alone` (the text alone; the joining is in `steps.txt`) |

### V5 — one bold time, the one used

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Edit Schedule (draft and published), board, View-only Sched, a saved plan, look backs at the Original and AL1 from both pages, a member; desk, WK, CR | PASS | bold: 09:00 / none / none / 10:40H / 09:00. `10:20`, `25:90`, `2590` plain. The bold keeps the amendment's colour — orange while waiting, yellow for AL1 — and the line under it is unbroken | `v5-<kind>-…` |
| Next-week peek, desk | RECORD | the peek draws no In-time lines at all, from View-only or Edit Schedule; the live app the same | `v5-desk-peek-viewsched`, `v5-desk-peek-editsched`, `live-v5-…` |
| Next-week peek, phones | NOT DONE | phones have no peek | — |

### V6 — bold after each way out

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, desk, WK, CR | PASS | only the time is bold after Enter, Tab, blank, another line and a button, and after a reload; Escape gives back the old words and look with nothing to undo; a click in and out saves nothing; two rows typed and straight into the remark; the wave's sort; Sort all; Undo and Redo of each. Letters after a bold time look bold until the box is left; the time deleted and typed at the end is bold there | `v6-<kind>-<page>-…`, `v6-<kind>-sort-all-question` |
| The phone's keys closed | PASS, stood in for | no real on-screen keys here: the box was made to lose the caret as closing them does | `v6-<kind>-<page>-keys-closed` |
| Drag by the grip, board; desk, CR | PASS | the line under the finger keeps its bold, and after the drop | `v6-<kind>-board-dragging` |
| Drag by the grip, WK | NOT DONE | the driver cannot drag | — |
| A bold line copied and pasted, desk, CR | PASS, stood in for | View-only's words cannot be selected, so there is nothing to copy there. Copied from an Edit box instead, and the same bold words put straight on the clipboard: pasted plain, bold rightly on leaving | `steps.txt` |
| Paste, WK | NOT DONE | the driver gives no clipboard | — |

### V7 — one line split in two

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, desk, WK, CR | PASS | one entry with who and when, the old line → `VL IN TIME 09:00 / RU IN TIME 10:00`, the same words in "To go out"; one Undo takes the split back and leaves the remark; Redo, reload, AL1. "+ In-time", ✕, a drag and the history bubble in the same style; the same on a day not published | `v7-<kind>-<page>-split`, `-all`, `-out`, `-bubble`, `-draft-all`, `v7-<kind>-board-every-kind` |
| The board's Auto sort of In-time lines | RECORD | leaves no line in "All changes"; and an undone change keeps its line beside "Undo — an In-time line". The live app the same | `v7-desk-board-after-sort-and-undo`, `live-v7-…` |

### V8 — the Logic words

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| Both pages, desk, WK, CR | PASS | "+ In-time" saves `09:40H: IN TIME, DOORS 08:00` and `09:40H: WAVE 1: 09:00`; changed and changed back: "0 pending", no colour, the four names stand; the same after a reload | `v8-<kind>-…` |
| A remark and a store put back, desk | PASS | the same; the live app keeps its coloured mark on the line and on the store | `v8-desk-names-after-put-back`, `live-v8-…` |

### V9 — the plain-user round

| Page and size | Result | What was seen | Picture |
|---|---|---|---|
| The whole round, desk | **FAIL at one step**, the rest PASS | two crews: the first press on "+ FCP" straight after typing a landing time did nothing; the second worked. See 1 below | `v9-desk-04-first-press-lost`, then `v9-desk-01` to `-36` |
| The whole round, WK and CR | PASS as pressed; **the same FAIL when tried on purpose** | in the round Enter was pressed after each time, and on a phone that saves the time, so the tap worked. Without Enter it is lost as on the desktop | `v9-wk-01` to `-34`, `v9-cr-01` to `-35`, `v9-<kind>-seat-lost-callsign-typed` |
| — its steps, all three | PASS | a new wave, a second line, names and take-offs, stores by C, a free-text store; two crews' lines in one box with `25:90` in red, corrected; sorted; one removed and undone; the stores list's pencil (add, rename, move, remove); "Cancel line" shut by ✕, Escape and a press outside, "Sort all" by those and Cancel, nothing changed by any; a line cancelled for WX and un-cancelled; signed, published; one line and one store changed: "2 pending", both tabs of Changes; AL1; a look back showing 07:30, not 07:45; a line changed and put back: nothing pending, four names | as above |
| — made SC and back, all three | PASS | as SC the lines still show, no time bold, and they start nobody's day; back as a flying wave 07:45 and 07:00 count and are bold again, nothing pending | `…-SC-lines` |
| — the rest, all three | PASS | the crew list, the day's details (Published — APPROVED · at AL1, 3 waves), the bell ("Nothing new"), Insights, Edit Schedule the same as the board, a reload, the member's view | `…-the-crew-list`, `…-details`, `…-bell`, `…-Insights`, `…-member-s-view` |
| — dragged, desk and CR | PASS | the lines change places, one Undo | `…-dragged-into-order` |
| — dragged, WK | NOT DONE | the driver cannot drag | — |

## Fails and oddities

**1. FAIL, older — the first press on an empty seat or a name is lost after typing (V9).**
- *Steps:* Scheduler Board, Monday, "+ Wave", Flying wave. Type a callsign (or a mission, take-off, landing or remark) and, with the caret still in the box, press that line's "+ FCP". The words are saved; the seat is not armed. A second press arms it.
- *What it costs:* pressing "+ FCP" and then a name puts nobody in. The name press only picks him, because no seat was waiting. A person has to notice the empty seat and press again.
- *Tried wider:* a press on a name already on the page is lost the same way, from a changed remark or In-time line, on both pages, desktop and WK. A box only visited, not changed, loses nothing. "+ Line", "+ In-time", C, CX and "+ Wave" pressed the same way all work first time. Enter first saves the press for a callsign; for a time it does so on a phone but not on the desktop.
- *Why, I think:* leaving the changed box saves it and draws the page afresh between the press going down and coming up. The seat that was pressed is gone by then, so the browser sends no click at all (seen in the list of events). Buttons are protected from this, and the stores are now; the seats and the names are not.
- *Live app:* the same, tried on the desktop for every case and on WK for the callsign.
- *Pictures:* `v9-<kind>-seat-lost-callsign-typed`, `v9-desk-seat-lost-take-off-typed-with-its-colon`, `live-v9-…`.

**2. ODDITY, older — a tap close beside a name in a programme row lights the name (V2).**
- *Steps:* the board on a phone, MET + NOTAM BRIEF, which holds Warden. No "+" is drawn there, only the free part of the box. Tap 8 px to the right of the name: on CR Warden lights and the row is not armed; from 14 px it arms. On WK it lights at 3 px and arms from 8 px.
- *Why, I think:* a phone's browser gives a fat finger's touch to the nearest thing that takes a press.
- *Live app:* the same.

**3. RECORD — a line with no time of its own typed as a second row joins the line above (V4).** `RU IN TIME 10:00` with `VL IN TIME 2 SHIPS` under it, in one box, is saved as one line, so VL too reads in at 10:00, with no note. It looks like the listed `RU IN TIME 10 WX` case, which is not a finding. The live app joins rows typed that way too.

**4. ODDITY, older — "To go out" names stores by short codes (seen in V9).** Take 2 TKS off a published jet: "All changes" says `TPOD, 2 TKS → TPOD`, "To go out" says `tk2, tpod → tpod`. The live app the same. Pictures `v9-desk-store-name-To-go-out`, `live-v9-desk-store-name-To-go-out`.

**5. RECORD — looks, left for the PC.** On a phone the stores pencil's small note runs into the foot of the "Add" row (`v9-wk-12-stores-pencil`). Not compared with the live app.

## My scripts' own mistakes, mended and run again

Some FAIL lines in `steps.txt` are the script's, not the app's:
- V1: Escape on the board with no caret shut the board.
- V2: the crew drawer stood over the seat on phones.
- V3: an Undo was expected where two texts save the same words, so nothing had changed.
- V6: a drop aimed below the last row; "Sort all" is behind ⋯ on a phone.
- V7: the Changes button was looked for by a wrong name.
- V8: re-signing half way hid the names coming back.
- V9: an expected space in a label, and the way to Insights.

The last run of each scenario has no FAIL but the V2 near-miss. V9's lost press shows there as a RECORD line, "FIRST PRESS LOST", because the script presses again to go on.

## What I did not check

- Fit, wrapping and exact looks: left for the PC.
- A real iPhone and its on-screen keys: this machine has none. Closing the keys was stood in for.
- On WK: a 400 ms hold, a swipe, a drag by the grip, and paste. The first three were done on CR.
- The peek on phones: there is none.
- Copying from View-only: its words cannot be selected.
- The lost press (1): sims, duties and programme seats were not tried, nor a name on CR.
- Two windows at once, and midnight: not in this walker's scenarios.

Every browser was closed by its own script. Nothing in the app or its records was changed.

END: 9 of 9
