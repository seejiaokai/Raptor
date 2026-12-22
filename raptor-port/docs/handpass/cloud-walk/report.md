# Walk W15: the bell over every window (job LW-UNDO-LANDING)

- Commit: `651f19028de417c91671445f148b460ea6892118` (checked with `git rev-parse HEAD`)
- Bundle: `index-Bi-A2qxN.js`, with `index-BkSOWee0.css`
- App's date: Mon 5 Jan 2026 for G5-05, the drag and person windows of G5-06 and the Leave War parts of G5-09; Tue 14 Jul 2026 for the rest. The clock was put at Fri 24 Jul 2026 for the lines of a posting that has run, and for Saber's part of G5-11, because the app writes those lines only on the posting's own day.
- Browsers: desktop, installed Chrome for Testing 159.0.8154.112 at 1440 × 900; phone, WebKit 26.5 at 402 × 874, touch, scale 3. Time zone Etc/GMT-8.
- Start 2026-12-22 23:21 UTC, end of walking 2026-12-22 23:58 UTC.
- Pictures: 1142, in this folder. They are stored at one picture pixel per screen point and cut to 256 colours to keep the push small. `NAME-0.png` is the picture straight after the press, `NAME.png` the settled one.
- Steps as they ran: `steps.txt`. Runs named `e1` to `e9` and `world…` are look-rounds and world-building. Some early runs hold my own script mistakes; those are named under "Void steps".

## Results

| Row | Result | In one line |
|---|---|---|
| G5-05 | **PASS** for everything the bell can be opened over; seven windows and the phone's drag window **NOT DONE** | The first Escape closes only the list; (a) to (f) as expected on the desktop |
| G5-06 | **PASS**; the phone's input window, drag window and "words with no key" **NOT DONE** | Editing or pressing elsewhere closes the list and does its own work once |
| G5-07 | **PASS** | Every kind of line takes the list away and reads only itself |
| G5-09 | **FAIL**, one part | A press in Timing closes the bell's list, as a tap outside does. The rest passes |
| G5-11 | **PASS** | Each Escape closed one thing, and nothing typed was lost in the round's steps. One lead beside it (lead 1) |

---

### G5-05 · the bell over each Leave War window

**Which windows the list can stand over**

| Window | Desktop | Phone |
|---|---|---|
| Drag window | List opens over it. Escape 1 closes the list, Escape 2 the window | NOT DONE: on the phone "Pick a range" stays in the one-day window; two finger-drag tries in touch Chrome opened no drag window |
| Person window | The same. `g05a-d-person-bell`, `-esc1`, `-esc2` | The same. `g05a-p-person-bell`, `-esc1`, `-esc2` |
| One-day, day's list, posting sheet, Events, Open for bidding, ⚙ Settings, OIL award editor | **The bell cannot be opened over them.** The press lands on the shade, closes the window and opens no list; a second press opens the list. 45 Tabs from inside never reached the bell | The same: the first tap closes the window, the second opens the list. Over Events and Open for bidding the window's own ✕ stands where the bell is |

So "the first Escape closes only the list" could not be seen for those seven: NOT DONE, with what a person meets instead recorded. Pictures: `g05d-d-<window>-press`, `-press2`, `g05d-p-<window>-press`, `-press2`. In those runs the "award" step opened an empty day by mistake; the real editor, on a day with an FO award, is `g12-d-award-award`, `-award-bell`, `-award-bell2` and `g12-p-award-…`, with the same answer.

**The cases, in the drag window, desktop.** The window was dragged under the list first. At a point inside the overlap a press met the list each time.

- (a) **PASS.** Escape 1: the list goes, his words stay. Escape 2: the window closes and "Family trip", the tick off and the second file are saved on both days in one step. One Undo took back exactly that and left the unrelated change; Redo put it back; the same after a reload. `g05b-d-abc-a-bell`, `-a-esc1`, `-a-esc2`
- (b) **PASS.** Escape 1: the list. Escape 2: "Discard what you typed? / Selected days / Discard / Keep editing". Escape 3: Keep editing, with AM and "Night duty" still there. Nothing saved. `g05b-d-bf-b-bell`, `-b-esc1` to `-b-esc3`
- (c) **PASS.** Escape 1: the list. Escape 2: "Blocked: the entries for 10–11 Feb changed. Your changes here weren't saved. Press Escape again to close without saving them." Escape 3: closes, records as they were. `g05b-d-abc-c-esc1` to `-c-esc3`
- (d) **PASS.** One press on Delete closes the list and arms Delete once ("Delete — sure?"). Nothing deleted. `g05b-d-defr-d-delete`
- (e) **PASS.** With the keys in Remarks (reached by Shift+Tab, list still up), one letter closes the list and is in the box: "Trip" became "Tripx". `g05b-d-er-e-letter`
- (f) **PASS.** One Tab, then a second: the list stays. `g05b-d-bf-f-tab`, `-f-tab2`
- **RECORD, Escape from inside Remarks:** Escape 1 closes the list and the keys stay in Remarks. Escape 2 closes the window and saves once; the old words did not come back. `g05b-d-er-r-esc1`, `-r-esc2`

**The phone, one-day window over 10–11 Feb (RECORD).** This window saves words and files as he goes, so they were saved before the bell was tapped.

- With the words typed: the first tap on the bell closes the window, the words saved; the second opens the list. `g05p-ab-a-bell1`, `-a-bell2`
- With AM and "Night duty": the tap brings the "Discard what you typed?" card; Keep editing keeps both. `g05p-ab-b-bell1`, `-b-keep`
- (c) NOT DONE on the phone: the words had saved before the refusal was set, so no refusal was seen. (d) NOT DONE: Delete there takes the waiting bid off at one tap, before the bell.

### G5-06 · working elsewhere closes the bell list

**Desktop: PASS.** Each act was made once with the list up and the keys in the place named.

| Act | Input's remark | Drag window's Remarks | Tracker's Find | Person window |
|---|---|---|---|---|
| Type a letter | List gone, letter in once | same | same | no box tried |
| Press a button | Gone; AM picked | Gone; AM picked | Gone; chart zoomed | Gone |
| Arrow with room | Gone; caret moved one | same | same | nothing to scroll |
| Arrow with none | Gone; caret still at the start | same | same | Gone |
| Copy by keys | Gone; words on the clipboard | same | same | not tried |
| Tab alone | List stays | stays | stays | stays |
| Wheel | List stays | stays | stays | stays |
| Show 149 in the list | List stays, 149 lit, nothing else changed | same | same | same |
| Words put in with no key and no press | Gone; words in once | same | same | no box tried |

- READING: "arrow with none" is read as "the arrow is still a use of the page, so the list closes".
- Pictures: `g06-d-input-…`, `g06-d-drag-…`, `g06-d-tracker-…`, `g06b-pd-…`

**Phone: PASS for what can stand there. RECORD of what the closing tap also pressed:**

- Person window, a tap on a leave line: the list closes and the same tap goes to that leave on the grid. `g06b-pp-row-0`, `-row`
- Person window, a tap on the LVE tile: only the list closes. `g06b-pp-tile`
- A tap on the grid below the person window: the list closes and the same tap opens the one-day window for the cell under the finger. `g06b-pp-behind`
- A tap where the window's ✕ stands: the list covers the ✕, so the tap meets the list and nothing closes. After a tap on plain window, the ✕ closes the window. `g06x-p-x1` to `-x3`
- Tracker, a tap on +: the list closes and the chart zooms once, 42% to 52%. `g06b-tp-zoom`
- Tracker's Find: tapping the bell puts the Find strip away, "IAT" kept, so the list never stands over an open Find. "Words with no key" there: NOT DONE.
- The input window fills the phone's screen and its ✕ stands on the bell, so the list cannot be opened over it: NOT DONE. `e5p-cover-1`
- The drag window on a phone: NOT DONE, as in G5-05.

### G5-07 · every kind of bell line takes the list away

**PASS, both sizes.** The landing was read frame by frame: in the first frame of the new page, or of the window opened, the list was already gone. After each tap only that line had turned read. (Desktop pictures `g07-d-…`, phone `g07-p-…`.)

| Line | Lands on | Picture |
|---|---|---|
| Leave decision | Leave War, his day ringed | `us-leave` |
| Leave decision, already on the Leave War | the same page, moved to the day | `us-leave-same-page` |
| Bidding open | Leave War, first open day | `us-bidding` |
| Input, "You were added" | Inputs, that input's window | `us-input` |
| Input, already on Inputs | that input's window | `us-input-same-page` |
| Input since deleted (its "You were added" and its "Deleted") | nowhere; "That input is gone"; the list stays; the line is read | `us-gone-added`, `us-gone-deleted` |
| OIL question, as a scheduler's line | that day's OIL list | `oil-oil` |
| OIL question, a member's lit bell | straight to the question; no list drawn | `oil-lit-oil` |
| Access request, two waiting (the lit bell, not a line) | Admin → Users, both shown, "2 waiting for access to 142"; no list drawn | `plan-access` |
| Posting | Admin → Users, his row ringed | `ad24-posting` |
| Posting, already on that page | the same page, his row ringed | `ad24-posting-same-page` |
| Plan given | Admin → Users of 149, Hunter ringed | `plan-plan` |
| SANS reminder | Inputs, that day's SANS window | `sans-sans` |
| The board's own bell | one list only; a second press closes it; a posting line lands on Admin | `board-bbell`, `board-board-posting` |

- **RECORD, a deleted man's posting (Hex):** the line turns read, nothing opens, the list stays, and no words say why. `ad24-posting-deleted`
- The Plan line stood alone in Kestrel's bell, so "a second unread beside it" was not there for that one.
- **Left and came back within the ring's life:** Admin's ring had gone on return. On the Leave War the same ring was still there on return, and on the phone it was seen to end about a second and a half later. The list never came back and no window opened by itself. `…-back`

### G5-09 · `?timing` beside each

**FAIL, one part: a press in Timing closes the bell's list.**

- Pressing Timing's own rows, pressing "Copy all" and, on the phone, pressing the folded "Timing" button each closed the open list.
- Seen in two fresh worlds on the board and two on the Leave War, at both sizes, every time (`g09b-d-bell-board1-body`, `-board1-Copy`, `-leavewar1-body`, `-leavewar2-Copy`; `g09b-p-bell-board1-pill`, `-leavewar1-pill`). The copy itself worked.
- The row says a press in Timing is never "a tap outside", and names "Copy all with the bell open". **READING:** G5-06 says presses elsewhere close the list, and one could count Timing as elsewhere. I followed G5-09, whose own line names Timing.

**The rest: PASS.**

- Drag window with Words, a press in Timing: the window, his words and the records stay as they were. Escape with the keys in Timing folds Timing only; the next Escape closes the window and saves once. `g09-d-words-press-body`, `-esc-in-timing`, `-esc-2`
- A refused ✕, then a press in Timing and Copy all: the note and his words stay, and one more ✕ closes. The second press was not spent. `g09-d-words-ref-x1`, `-ref-timing`, `-ref-copy`, `-ref-x2`
- A refused way out, by Logout: "Press Logout again to leave without saving them." stood through a press in Timing; the next Logout left. `g09b-d-logout-lo1`, `-lo-t`, `-lo2`
- **NOT DONE: a refused page change by the page links.** With the saving set to refuse, the Quals link still changed the page. The drag window went out of sight and was back, words and all, on return. `g09-d-page-nav1`, `-after-page`
- A page change with Timing folded: Timing stays folded. `g09-d-page-after-page`
- Folded, with the keys on the folded button: Escape still closed the app's window (desktop), and on the phone the one-day, day's list and posting windows. `g09-d-fold-fold-esc`, `g09-p-modal-…-esc2`
- One-day, day's list and posting windows, both sizes: Timing can be reached and pressed, the window stays, Escape folds Timing, and the next Escape closes the window. `g09-d-modal-…`, `g09-p-modal-…`
- Add a person, Timing, Timing's own ✕: both typed boxes stay. Escape then asks "Discard what you typed?". `g12-d-add-timing-x`, `-esc`, `g12-p-add-…`. The form on Admin → Users has Cancel, not a ✕ of its own. The "+ Add person" on Quals: NOT DONE.
- Board, bell and Timing: Escape 1 closes the list, Escape 2 the board, Escape 3 does nothing. Timing is not counted. `g09-d-board-esc1` to `-esc3`, `g09-p-board-…`
- Nothing personal in the readout or in the copied text: times, page names, processor, screen size, browser. The copy says "Nothing about any person, nothing saved."
- **RECORD, the document viewer over a bid:** Timing lies behind the viewer's shade, greyed. A press where it shows lands on the shade and closes the viewer; the bid's window stays. On the phone the folded button is behind the shade too; not pressed there. `g09-d-viewer-viewer`, `-viewer-timing`, `g09-p-viewer-viewer`

### G5-11 · plain-user round

**PASS, both sizes; both rounds once more with Timing on the desktop.**

- **S:** read a bell line, Escape closed the input it opened (`g11-d-S-1-read`, `-1-esc`).
- Desktop: with the bell over the drag window, a press in Remarks closed the list and "Wedding" went into the box. The bell again and Escape left the word there, and LL saved it on 30–31 Jul (`g11c-d-type-bell`, `-tap`, `-typed`, `-LL`). On the phone "Wedding" was typed in the one-day window, where the bell cannot be opened; what was saved there was not read.
- Person window, bell, Escape, Escape: list, then window (`g11-d-S-3-…`, `g11-p-S-3-…`).
- Chart box: a new event "NOTE" put on the chart, then a 149 posting line. "You have unsaved chart edits on “2026”. Save them before switching to 149?" stood in front of the list. Stay: still on 142, still on the chart, the list gone, the box there. Again, Save them: Admin → Users of 149, Falcon ringed. Back on 142 the box was still on the chart (`g11c-d-chart-a-line`, `-a-answer`, `-b-line`, `-b-answer`, `-to142`, `-chart142`; `g11c-p-chart-…`). Logout left at once.
- **R:** a bid with a document; the document opened, Escape closed the viewer, Escape closed the window. A bell decision landed on its day. My leave listed the same leave as the grid. Bell, Escape, Escape: list, then window (`g11-d-R-…`, `g11-p-R-…`). The document's page drew blank in the phone's test browser, so its content was not judged there.
- **Question boxes.** Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while a question stood changed nothing saved and left the question up. Fast double presses: Keep editing and Discard (desktop), Stay and Save them (both sizes) each acted once. "Discard them" was not pressed. `g12-d-card-…`, `g12-d-chart-…`, `g12-p-chart-…`

## Leads (seen in passing, not judged)

1. **Tracker, an event's "Edit details": Escape loses what was typed, without asking.** One box changed (" Two" added to the name), Escape: the box closed, no question; opened again, the old name. Both sizes. `e9d-typed`, `e9d-esc`, `e9p-typed`, `e9p-esc`. It may be meant for a single changed box; "nothing typed lost unasked" would say otherwise.
2. **The phone's test browser stands still for about 5 to 7 seconds when the Leave War jumps from March to July.** With the bell's bidding line the list stays in sight for that time. The plain month button takes as long, so it is not the bell; from another page the list went at once. The desktop takes under half a second. It may be only this machine's browser: worth one look on a real phone. `g07s-p-…`, runs `g07s-p` and `g07t-p` in the steps.
3. **An input's window left open on Inputs follows him to Quals** as a card over that page, which then covers the bell and the page links. Seen once, on the desktop. The first run's picture was replaced by the re-run of the same name; `g07-d-us-cover-1` shows it.
4. **A leave decision after SANS was ticked for Ranger:** the line opened his own leave window over the Leave War, not the ringed day. `g07-d-sans-leave2`, `g07-p-sans-leave2`
5. On the phone the folded "Timing" button covers part of the CSE button in the one-day window. Only with `?timing`. `g09-p-modal-oneday-open`

## Void steps, and how the worlds were made

- Worlds were made by the app's own controls, then copied into a new browser context for each run. The copy does not carry the stored PDF itself, so in the copied worlds a bid's first file reads "No document on file". Files were opened for real only in G5-11's R part, where the bid was made in the same context.
- World W was made with Auto-approve on by default; it was switched off in the drag window before each case. The unrelated change first made was Piston's LL AM on 24 Feb.
- Void, and done again: the first (b), where the window had grown over the bell; the first (e), Tabs forward never reaching Remarks in 80; the first ✕ tap on the phone in G5-06 (`g06b-pp-x`), where no list was up; the first `us` and `ad24` runs of G5-07, where the script read a hidden sample list on Admin; and the first typing step of G5-11 (`g11-d-S-2-…`), where the list covered the Remarks box.
- Where a list or box was reached by Shift+Tab, the caret was then set by the script before the arrow and typing steps.
- Not judged, by the order: fit, wrapping and exact looks.

END: 5 of 5
