# [DOC-ONE-BUTTON] — build plan: the one Document button and the file window

Written 4 Dec 26 by chat 252 (Fable, high), on `claude/docs-pictures-234`. Plan and words only: the code was read,
nothing under `raptor-port/src` was changed or run. **Revised the same day after its red team** — Astra and a fresh
Opus, each blind to the other, on an exported copy of `a1354f459`: 12 and 11 findings (the brief and both reports,
`raptor-port/docs/superpowers/briefs/2026-12-04-doc-one-button-plan-redteam-{brief,astra,opus}.md`). The host checked
each claim in the code before taking it; every finding is fixed below or is a question for him in section 8, and
section 11 says which is which. One round, as D1761 asks; no second round was run.

**Revised again 4 Dec 26 by chat 261 (Fable, high) to his answers U, V, W, X, Y — D3245 to D3249:** section 4
(4.1, 4.2, 4.4, 4.5, 4.6, 4.7 and the new 4.10 to 4.12) and what follows from it in sections 0, 1, 2, 3, 5, 6, 8 and
10. The code behind each answer was read again first (section 3's last bullet); section 12 lists what changed and
what the revision chose on its own.

**Status: red-teamed once, revised to his answers; every question and reading of section 8 is answered (the
readings on 4 Dec 26, "All as recommended": D3250 to D3255). Not an approval to build: that is his "merge live" for
pull request 882 and his word to start.** Section 1 is written for him; sections 2 to 12 are for the builder and the readers.

## 0. What the host must know first

1. **Nothing in section 8 waits on him now.** Every question is answered: T (B, his D3240; the file count's
   letters as drawn, his D3242), U, V, W, X, Y ("all as recommended", his D3245 to D3249 — section 4 is revised to
   them) and the readings R1, R3 to R6 and the stop at 20 files ("All as recommended", his D3250 to D3255).
   Section 8 still lists four things no approved picture shows; each is drawn for his look before the step that
   builds it (D1625). The builder
   stops at any step that needs an answer (`raptor-executor.md`, BLOCKED).
2. **The records are not on `main`.** Every ruling this plan rests on (D3048 … D3220), the backlog item and the
   approved drawings live on `claude/docs-pictures-234` (pull request 882, open, behind `main`, not notes-only). The
   build branch is cut from `main` once 882 is merged on his "merge live", or 882's branch is brought level first.
3. **Other work touches the same windows.** The Leave kinds chats (`claude/lw-leave-types-246-7dcc8b`, drawing only so
   far) and the new day window (D3021–D3030, built after the multi-squadron batch by D3027) both redraw the Leave
   War's bid windows, where this build changes the Document row. Before touching `BidPicker.tsx`, `ReqWords.tsx`,
   `DayList.tsx`, `SelectSheet.tsx` or `ClosedNoteSheet.tsx` the builder messages those chats and agrees who changes
   what (`shipping.md`).
4. **Tier: FULL** (section 7): saved records, who may change what, and more than one place.

## 1. What he will see

**The Document button.** Wherever a person attaches files today (an input's window on the Inputs page; the Leave
War's one-day window, its drag window, the day list's lines, a member's closed-day window, the Remarks window), the row
of file names with an ✕ each goes. One button stands beside Remarks, as wide as "Pick a range": the up-arrow and
"Add" while there is no file; a green paperclip and the number once there are files. A tap with no file opens the
phone's or computer's file picker; a tap with files opens the file window on the first one.

**Places that only show files** (the Inputs list and its phone cards, the Inputs calendar's day, Approvals, a
person's window and My leave, a look at someone else's leave or input, a held line, a replaced bid's line): nothing
with no file, a paperclip and the number with any. A tap opens the file window to look. The Inputs list's quiet "No
document" words on a leave or a medical entry stay (R5).

**The file window**, one window everywhere:
- Top line: the person's puck, the code as its coloured box, the dates and the days ("1–3 Dec · 3 days",
  "15 Dec AM · ½ day"). Under it: the remark, then the file's name, always. Then "Placed by …" where the app knows it.
- The file, in a box that takes all the room left. The window is one height for the whole visit.
- Foot, three rows: **Remove · Edit input · ＋ Add** (only for someone who may change that entry; no "Edit input"
  when he came from the entry's own window); **‹ File 2 of 3 ›**; **‹ Previous · Input 7 of 9 · Next ›** (only when
  he came from a list in which two or more entries have files). Every button one width, the counts centred (D3154).
  No Close button: the ✕, a tap outside, or Escape.
- Remove asks "Remove this file?" on a small card at the button. A file added or removed is kept at once, and the top
  bar's Undo brings it back. The one case that waits: a new entry not saved yet keeps its files with its first Save.
- A sideways swipe on the file, or ← → on a computer, steps that entry's files.
- "Edit input" opens the entry's own window over the file window; its Save or Cancel returns to the file window.
  On the Leave War it opens the window where that leave is changed: the Inputs page's window for a leave filed on
  the Inputs page, the leave's own Leave War window for a bid or a leave placed on the Leave War (D3248).
- The paperclip beside Delete in an input's window goes.

**The Medical page** (D3245, D3246). A card opens the same file window. Previous and Next go through that section's
entries that have files, card by card, and stop at the section's end; the small row steps the files of the one entry
whose dates are in the title. On a Pending Upchit card a wide "Upchit" button sits on a row of its own above
Remove · Edit input · ＋ Add.

**The drag window** (D3249) keeps its one Document button as today: a file added there goes onto every bid and
war-approved leave picked when the window closes; a file is taken off only in that leave's own file window.

**History** (D3247): a file added to or removed from a bid not yet approved writes the same line as a leave's —
who, when, "1 document → 2 documents".

## 2. The rulings, and where each is built

| Ruling | What it asks | Built in (section 5) |
|---|---|---|
| D3048, D3126, D3127, D3135 | one Document button, its two looks, its width and place | step 4 |
| D3136 | look-only places: paperclip and number, nothing with no file | step 6 |
| D1179 | the Inputs list shows who has not attached a file ("No document") | not touched (R5) |
| D3137, D3151, D3152, D3153, D3179 | the top line (puck, box, dates, days); the line under it without the kind's long words | step 2 |
| D3219 | the line under the title always the remark, then the file's name | step 2 |
| D629 | "Placed by" where the record holds it | step 2 (kept as built) |
| D3156 | one window, buttons by who may use them, no Close, one height | steps 2, 3 |
| D3154 | every foot button one width, the counts centred, the row evenly spaced | step 2 |
| D3218 | the foot's three rows; ‹ File 2 of 3 ›, arrows 44 wide; Next goes entry to entry | steps 2, 5 |
| D3240 | one file: "File 1 of 1", no arrows, the row's place kept | step 2 |
| D3242 | the file count in the letters and width of "Input 7 of 9" | step 2 |
| D3220 | larger invisible tap areas in the foot | step 2 |
| D3158 | swipe and ← → step one entry's files, stopping at its last | step 2 |
| D3175 | the words "＋ Add" and "Remove" | step 3 |
| D3157, D3216 | kept at once everywhere; Remove always asks; a new entry's files kept at its first Save | steps 1, 3, 4 |
| D3217, D3160 | a member changes his own leave's files, approved or not, History recording it | steps 1, 3 (the gates unchanged) |
| D148 | Undo brings a removed file back, his own changes only | step 1 (kept) |
| D1645 | the bar stays pressable over the file window — **but covered while an input's own window or a question is up** | step 3 (both cases tested) |
| D2243 (Q7) | nothing is saved under the midnight band of a move day | steps 1, 3 |
| D3138, D3159 | Previous and Next from every list, never from one entry, hidden with one | step 5 |
| D3245 | the Medical page: Previous and Next through the section's entries with files, card by card, inside the section; the file row the one entry's files | step 7 (4.5, 4.11) |
| D3246 | a Pending Upchit card: "Upchit" a full-width row of its own above row 1 | step 7 (4.4, 4.11) |
| D3247 | a bid's file change writes History's documents line (widens D3217) | step 1 (4.10) |
| D3248 | from a Leave War place, Edit input opens the window where that leave is changed (narrows D3160, D3176) | step 3 (4.6) |
| D3249 | the drag window keeps its Document button as today; nothing is taken off there | step 4 (4.12) |
| D3250 | a new bid's files wait for the tap on its leave; a close without it keeps none | step 4 (R1) |
| D3251 | four more look-only places: the paperclip and number | step 6 (R3) |
| D3252 | Approvals: look only for an admin too | steps 3, 5 (4.4, R4) |
| D3253 | the Inputs list keeps "No document" | not touched (R5) |
| D3254 | after the first pick the button shows 1; the file window stays closed | step 4 (R6) |
| D3255 | a bid and a war-approved leave stop at 20 files with a sentence; none dropped without a word | steps 1, 4 (4.2, 4.12) |
| D3176 | Edit input kept; its Save or Cancel returns to the file window | step 3 |
| D3177 | the paperclip beside Delete goes | step 4 |
| D966, D967 | the Medical cards keep their own mark | not touched |
| D3178 | Approve and Refuse in the file window: later | out of scope |

## 3. Today's code (read 4 Dec 26, `c12a4e57f`; the readers' additions checked by the host)

- **Files are stored apart from records** (`src/state/docs.ts`): `docAdd` keeps the file at once and never deletes
  one; a record holds only ids. An input holds `docId` / `docIds`, minted only by `docFields` and read only through
  `rowDocIds` (the pair rule, `feature-impact.md`); it has no limit. A Leave War request holds `docIds`, at most 20
  (`leavewar/engine/warrecs.ts` `MAX_REQ_DOCS`); `setRequestWords` cuts a longer list silently, and a put-back cuts
  an approved leave's list to 20 the same way (`sync.ts:1005`).
- **The shared control** is `DocField` (`ui/InputWindow.tsx:108`): a chip and ✕ per file and a "Document" / "Add"
  button. It writes nothing itself; its caller decides. Drawn at `InputWindow.tsx:1100` (held in the window's draft
  until Save; inside the form, which is inert for a reader who may not change the input) and inside
  `leavewar/ui/ReqWords.tsx` (`WordsRow`), which serves: an approved leave's line (`LeaveWords` → `setLeaveRemarks`
  with the person, at once), a placed bid (`setRequestWords`, at once), a new bid not yet placed (`BidPicker.tsx:507`,
  held until the leave is tapped), the day list's bids (`DayList.tsx:96`, at once), the closed-day window
  (`ClosedNoteSheet.tsx`, at once) and the drag window.
- **The drag window is a kind of its own** (`SelectSheet.tsx:349` `keepWords`): one person, several days. What is typed
  or attached is held, then on the window's press or close written in one command onto every bid of the selection
  (`setRemarksOn`) and every leave approved on the war (`setLeaveRemarks`) — files are only ever added, to all of
  them.
- **The Leave War's windows keep typed words unsaved and write them as the window closes** — and each of those late
  saves carries the file list it held when the typing began: `BidPicker.tsx:560` (`heldSave`, `patchOf` of the held
  edit), `ReqWords.tsx:210` (`LeaveWords`' pending save passes its files), `DayList.tsx` (its lines' commit) and
  `ClosedNoteSheet.tsx` (`closeKeeping`). `patchOf` (`leavewar/ui/reqdraft.ts:24`) writes files whenever they differ.
- **Two write paths, both already guarded, one Undo step each.**
  - An input: `commitInputEdit` / `commitInput` (`ui/inputedit.tsx`) → `writeInputsBatch` → the command
    `inputs.batch`. Guards: `protectedInput` (a read-only week; it also shows the note, so it is not a silent test),
    `mayEditInput` (`state/perms.ts:418`: an admin, the input's only named person, or its filer), the member's commit
    gate (`perms.ts:1053`). No closed-day rule applies to inputs (D1166). A medical entry may not lose its last file
    (`normalizeInputDraft`, `inputedit.tsx:862` — a draft with **no** file list reads as an empty one there, and in
    `docGate`). A files-only change keeps the leave's Leave War mark and its late time. History writes
    "… · documents  2 documents → 1 document" (`state/changelines.ts:195`). `setLeaveRemarks(row, remarks, person,
    files, till)` (`inputedit.tsx:723`) is the existing one-call door; **given a person on a leave shared by several,
    it first gives that man a leave of his own (`ownPartSave`) and writes there** — which is how a member changes his
    part today although `mayEditInput` refuses him the shared record.
  - A request: `setRequestWords(person, date, record id, patch)` (`leavewar/state/store.ts:3669`) → the command
    `lw.reqmeta`. **A leave of several days is one record a day, each with its own id; the run is found by content**
    (`reqRunKey`: kind, state, words, till, files), so two bids alike and side by side are one run. Guards:
    `canEditRow` (an admin or the person himself), and the commit gate, checked day by day, which on a day not open
    lets a member change only the words and files of his own pending or acknowledged request (`perms.ts:902`,
    `:3635`). **History writes no line for a request's files today.** Approval removes the request's records and joins
    their files onto the leave (`sync.ts:753`, `:798`, `:867`); a put-back mints new ones.
  - **The midnight band** (`warBand()`) is checked only in the screens (`BidPicker.tsx:514`, `ReqWords.tsx:214`),
    never inside either door.
- **Saved data is one browser tab's copy**: there is no refresh between two tabs or two people until the database
  (`storage/browser.ts`); the last save wins, app-wide.
- **The file window** (`ui/DocViewer.tsx`, mounted once in `App.tsx`): opened by `setDocView` (`ui/pops.ts`, one
  slot) with `{ row }`, `{ row, rows, idx, up }` (a Medical card's episode) or `{ row, readOnly, docId }` (Leave War
  papers, a chip). It re-reads each input live by its id, keeps the page shown across an Undo, and closes when its
  input is gone. Its one pager walks every file of every row it was handed. It takes every Escape on the page, keeps
  Tab inside itself (`useSheetFocus`) and frees the top bar (`useBarFree`, not over an input's own window). Its foot:
  Upchit (a pending card), Edit input, Close. "Edit input" is offered by `canEditSched() || isMe(pid)`, which is
  **not** the window's own gate. Edit input closes the file window; nothing returns to it.
- **Who opens it:** the Inputs list's paperclip (`InputsPage.tsx:940`, no number; "No document" at `:944`) and phone
  card (`:801`, `InputCard.tsx:83`, `inputcard-model.ts:130`); the Inputs calendar's day (`InputsCal.tsx:1193`); the
  input window's foot paperclip (`InputWindow.tsx:1267`, outside the inert form on purpose, for readers); a chip's
  name; a Medical card (`MedicalView.tsx:207`); and the Leave War through `sync.ts` `openRequestDocs` /
  `openInputDocs` (both hand over a made-up row that drops the entry's identity, and `requestDocRow` forces a whole
  day): Approvals (`ApprovalsPage.tsx:578`, lines from `approvals.ts`, a number only from two), the person window
  and My leave (`PersonWindow.tsx:339`, entries from `personleave.ts:166` / `:213`, no number), the day list's
  read-only chips and notice chips (`DayList.tsx:122`, `:335`), the held line (`BidPicker.tsx:92`, files from
  `Matrix.tsx:179`) and the schedule entry's sheet (`BidPicker.tsx:1321`, from `Matrix.tsx:4448`). The paperclip is
  drawn by two different tests today: "this browser holds a file" on the Inputs page, "the record names a file" on
  the Leave War.
- **Read again 4 Dec 26 by chat 261, for D3245 to D3249** (`27c011d1d`):
  - *The Medical page* (`ui/MedicalView.tsx:197`–`:215`): three sections, each a list of cards — Medically Down and
    Pending Upchit sorted by crew order, Upchit Complete newest first. A card stands for one entry and opens its
    whole episode (`engine/medical.ts:115` `medEpisode`: the person's medical entries that touch or overlap, and
    his upchits inside them, sorted by first day). The card's number counts files **this browser holds** (`docHas`);
    the pager steps every file the record names, on the entries holding at least one held file — and where fewer
    than two entries hold one, the window opens on the card's own entry alone (`:208`–`:213`).
    **A card with no file still opens the window** ("No document on file for this entry") —
    that is how a person reaches Upchit on a card with nothing attached.
  - *Upchit* (`ui/DocViewer.tsx:129`, `:134`, `:182`): drawn only on the page of the card's own entry, never on the
    episode's other entries, and only for `canEditSched() || isMe(person)`; its press closes the file window and
    opens the shared input window as a new Upchit for that person, dated today. Nothing returns to the file window.
  - *History* (`state/changelines.ts`): one writer, fed by every finished command. An input's documents line is
    written at `:196`. The Leave War's own lines come from `warLines` (`:240`), which compares each day's records
    before and after: a record that stays (same id) is looked at only for its kind and its state — **its files are
    not compared, which is why a bid's file change writes nothing**. A member placing his own bid is deliberately
    no line (D263). `warLines` writes **one line a record a day**; only an approved leave's lines join days
    (`warInputLines`, `runsWords`, `:347`). Some lines carry a machine mark (`fld`) that other code reads:
    `leavewar/sync.ts:4644` ("also since you last looked") reads `'withdrawn'`; the person window
    (`leavewar/ui/personleave.ts:104`, `:113`, `:220`) reads `'deleted'`, `'moved'`, `'kind'` and `'back'`;
    History's bubble (`ui/histbubble.ts:340`) reads `'whose'` and the `one` flag.
  - *The input's own window is two kinds of window* (Astra's read of the revision, 3 and 4): off the Inputs page
    it is a pop-up; **on the Inputs page, the Medical tab included, it is a floating window** (`ui/InputWindow.tsx:191`
    `win`, read from the page he is on; `:1344` `FloatWin`, level 410, `ui/scheduler/22-float-windows.css:10`),
    with no focus guard (`:207`) and the bar's Undo left pressable on a desktop. **And only as that floating window
    does a saved input get its date calendar** (`:843` `datesHere`, `:1151`): opened over any other page it is the
    schedule's short form, with no way to change the dates. The covered-bar test (`e2e/keys-windows.spec.ts:105`)
    opens it from Edit Schedule only, through a file chip that step 4 removes.
  - *The input's own window* (`InputEditor`) is mounted once for the whole app (`ui/App.tsx:62`), as the file
    window is; nothing opens it from a Leave War place today (both Leave War openers of the file window pass
    `readOnly`, `leavewar/sync.ts:4675`, `:4696`). **Nothing opens the file window from the schedule**: its
    openers are the Inputs list and cards, the Inputs calendar's day, the input window, a Medical card and those
    two. A page change closes the file window (`ui/pops.ts:243`); nothing closes the input window on a page
    change — it keeps the top bar covered, so no page changes under it.
  - *How windows stack* (the red team's read of the revision, 2): the Leave War's windows stand at level 80, or
    481 when raised (`leavewar/ui/bidpicker.css:54`–`:59`); the file window and the input window are both
    pop-ups at 460 (`ui/scheduler/08-windows-tools.css:420`), the file window mounted later and so drawn on
    top; a standing rule lifts every pop-up to 482 while a raised Leave War window is up (`bidpicker.css:2125`,
    held by `raisedpop-css.test.ts`). **So a window opened from the file window would be drawn under it today**
    — it never happens only because Edit input closes the file window first (`DocViewer.tsx:130`).
  - *Which Leave War window a tap opens* depends on who is signed in, whose row it is and whether the day is
    open for bids (`leavewar/ui/Matrix.tsx:3684`, `:3713`, `:3731`): a member on his own leave on a day not
    open gets the Remarks window, which changes the words and the Document and never says "change it on the
    Inputs page". So that window's routing is **not** the test of "filed on the Inputs page"; the record's own
    Leave War mark is (`row.lw`, as `SelectSheet.tsx:367` and `sync.ts` use it).
  - *Move* in the one-day window closes it and puts the grid in move mode, waiting for a tap on the target day
    (`Matrix.tsx:4870`–`:4878`).
  - *The drag window* (`SelectSheet.tsx:349` `keepWords`, `:466`): its Remarks and Document row is drawn for one
    person's drag only; the files added there are held in the window and can be taken out of it again before it
    closes (a chip's ✕ today); on its press or close they are joined onto every bid picked and every leave
    approved on the war among the days (a leave filed on the Inputs page is skipped), in one command. **They also
    go whole onto every new bid or leave a leave button there places** (`SelectSheet.tsx:294`, `:301`, `:320`,
    `reqdraft.ts:18` `wordsOf`), and a new bid's files are cut to 20 without a word (`store.ts:3635`).
    **The window's endings are not one path** (Astra's read of the revision, 1 and 2): a plain close, Approve,
    Refuse and Move run `keepWords`; a leave button and Delete do not — a leave button writes through `setCells`
    and closes, and that writer **joins the held files with the files of every bid it replaces, cuts the result at
    20 and makes a new record** (`store.ts:3635`–`:3649`), while a **refused** bid on the day is not replaced
    (`warrecs.ts:463` `liveRequestsOn`) and so survives without the held file.

## 4. The design decisions (the planner's, revised after the red team, then to D3245–D3249)

**4.1 One description of "an entry and its files".** The file window is handed a list of entries and the place it was
opened from; each entry is one of:

| Kind | What it is | Read live | May change | A change is written by |
|---|---|---|---|---|
| input | a saved input, whole (the Inputs page's places) | by its id | `mayEditInput(row)`, and not a read-only week | the one-call door, no person → `inputs.batch` |
| one man's part | a leave on the Leave War, with the person whose line was tapped | through `rowInputOf(input, person)`, as `LeaveWords` reads it | the test `setLeaveRemarks` passes today with that person, and not a read-only week | `setLeaveRemarks(row, same remarks, person, files, same till)` → his own leave is split off first, as today |
| request | a placed bid: the person, the day tapped and that day's record id | the record by its id on his row; its dates and days worked out each time by the same run rule `setRequestWords` uses | `canEditRow`, and the commit gate's own test (exported, never a copy) asked of **every day of the run** | `setRequestWords(person, day, id, { docIds })` → `lw.reqmeta` |
| draft | a new input, a new bid, or the files held in the drag window: nothing saved yet | the window's own state | always | the window's callback; nothing is written until its Save, tap or close |
| look | a made-up row: a replaced bid's notice, a held line | as given | never | — |

**A Medical card is not a kind of its own** (D3245): each medical entry and upchit of its episode is an `input`
entry, read live by its id, changed by `mayEditInput` through the one-call door like any other input. Today's
`{ rows, idx, up }` shape goes at step 7; until then the Medical card keeps today's window whole (4.11).

**The drag window is not an entry kind either** (D3249): its button and file window work on the files held in it
(a draft), and its press or close attaches them as today (4.12).

**What an open file window does when its request changes under it:** approved → the entry becomes the leave it joined
(one man's part, found by the leave's Leave War mark, the person and the day); moved → found again by its id; its
kind retyped → the record that replaced it on that day and half; refused → stays, look only where the gate now
refuses him; put back, deleted or taken away by an Undo → gone, by the rule the window already has for an input.

No new writer of `docId` / `docIds`: every change goes through the two doors, so the guards, the one Undo step and
the History line come with it (an input's line as today; a request's line is new — 4.10). `openRequestDocs` / `openInputDocs` are replaced by builders that keep the entry's
person, code, half of the day, dates and identity.

**4.2 The write rules.**
- A write starts from the record as this tab holds it at the press, never from what a window drew earlier: Add = the
  record's whole list plus the new ids; Remove = the whole list minus the one id. After the file picker returns, the
  entry and the right to change it are read again before anything is written. A file this browser cannot show stays
  on the record.
- **Words saves never carry files.** Every late save of typed words on the Leave War (the four of section 3) writes
  the words and the till only; `LeaveWords` passes no file list; `patchOf`'s callers drop files. While words are
  being typed, the Document button reads the record.
- **A files-only change of a saved input leaves the draft's list absent, and absent means "unchanged"** — in the
  medical last-file rule, the "Upload / No document" question, the unsaved-changes comparison and the Save itself;
  the files are read from the saved record wherever a rule needs them.
- **Refusals, each in the app's own sentence, nothing written:** a read-only week; the midnight band (asked at the
  press for anything opened on the Leave War, and inside the tests of both doors); a medical entry's last file; a
  person the gates refuse. A button a person may never use is not drawn (D3156); Remove is greyed, not refused, on a
  medical entry's only file and on an entry with no file.
- **No file is ever cut silently.** A leave the Leave War tracks (a bid, and a leave it approved) refuses a file
  past 20 with a sentence (section 9), counted over a whole multi-file pick; a new bid not yet placed refuses its
  21st held file the same way (its tap would cut the list at 20); approval joining leaves and a put-back refuse
  the same way before they change anything, never by cutting (his D3255; a leave filed on the Inputs page keeps
  no limit).
- **Two tabs or two people:** the last save wins until the database, as everywhere in the app today. This build does
  not change that and does not claim otherwise; section 7 tells the walkers.

**4.3 The input's own window.** For a saved input the Document button reads the saved record and changes are kept at
once (4.2's third rule makes the window's Save and Cancel safe). For a reader who may not change the input the form
stays inert, and the look-only paperclip and number stand where the button would, outside the inert part, pressable
by mouse and keyboard. A **new** input keeps today's behaviour exactly.

**4.4 The foot, by situation.**

| Opened from | Who | Row 1 | Row 2 | Row 3 |
|---|---|---|---|---|
| a list, two or more entries with files | may change this entry | Remove · Edit input · ＋ Add | ‹ File n of m › | ‹ Previous · Input k of n · Next › |
| the same | may not | — | ‹ File n of m › | ‹ Previous · Input k of n · Next › |
| a list with one entry with files (a Medical card alone in its section too) | may change | Remove · Edit input · ＋ Add | ‹ File n of m › | — |
| the same | may not | — | ‹ File n of m › | — |
| the entry's own window (its Document button) | may change | Remove · ＋ Add | ‹ File n of m › | — |
| the same (a look at another person's window) | may not | — | ‹ File n of m › | — |
| Approvals | anyone, an admin too (D3156, D3252: look only) | — | ‹ File n of m › | ‹ Previous · Input k of n · Next › |
| a Medical card | as the first four rows: its section is the list (4.5, 4.11) | | | |
| the drag window's Document button | whoever may use that window | Remove · ＋ Add (the files held there — 4.12) | ‹ File n of m › | — |

**A Pending Upchit card adds one row above row 1** (D3246): "Upchit", the full width of the foot, on every entry
stepped through in that section, drawn only for a person who may file that entry's person's upchit **and only while
that person still stands in Pending Upchit on the page's date, read live** (an Edit input Save that extends his
medical takes him out of it); otherwise the row's place stays, empty, so nothing under it moves (D3156). No other
section and no other place has the row.

**"Edit input" is drawn by the gate of the window it would open** (4.6), asked as the foot is drawn — never today's
`canEditSched() || isMe`. Where that window would refuse him (a member on his own day of a leave an admin filed for
three people on the Inputs page: he may change his part's files, not the shared entry), Edit input is not drawn and
its place in the row stays empty, Remove and ＋ Add keeping theirs (D3156: a button a person may never use is not
drawn; D3154: the row's spacing unchanged).

Rows keep their places for the whole visit (D3156). Row 2 with one file reads "File 1 of 1" with no arrows, its
place kept (D3240); with no file left it is empty (the planner's choice, for his look at the build). After ＋ Add the window
shows the new file (G). After the last file of an entry is removed the window stays on that entry, says there is no
file, greys Remove and keeps ＋ Add; "Input k of n" does not renumber until the window is closed (G,
`fable-solution-242.md` §3). **Undo:** from a list or one entry the top bar stays pressable and Undo brings the file
back with the window open; opened from an entry's own window the bar is covered (D1645), so Undo is reached after
that window closes.

**4.5 Previous and Next.** The list is taken once, at the tap, in the order that list shows its lines, holding only
lines whose record names a file: the Inputs list (its filters applied), the Inputs calendar's day, Approvals, a
person's window and My leave, the Leave War's day list. Each line becomes one entry of 4.1. The file row never crosses
to another entry; Previous and Next always land on the entry's first file.

**The Medical page's list** (D3245) is the tapped card's **section**, never the whole page: its cards in the order
the page shows them at the tap (Medically Down and Pending Upchit by crew order, Upchit Complete newest first), each
card giving its episode's entries that name a file, in the episode's own order (first day, as `medEpisode` sorts).
An entry two cards of one section would both give is kept once, at its first place. The window opens on the tapped
card's own entry where that has a file, otherwise on the card's first entry that has one (as today when two or
more of the card's entries have files; with one, today's window opens on the card's own entry). Previous and
Next stop at the section's first and last entry and never cross into another section.

**4.6 Edit input, and two windows at once.** **Which window it opens** (D3248, narrowing D3176 and D3160):
- from an Inputs-page place (the list, its cards, the calendar's day, a Medical card): the Inputs page's window, as
  today (D3176);
- from any Leave War place (the day list, a person's window, My leave): **the window where that leave is
  changed** — for a bid, or a leave placed on the Leave War, the leave's own Leave War window for that person and
  day (the call a tap on that day's cell makes); for a leave filed on the Inputs page, the Inputs page's window,
  opened **over the Leave War, without leaving the page** (the input window keeps the top bar covered, so no page
  changes under it; a page change closes the file window, as today). So on My
  leave a member's own leave filed on the Inputs page opens the Inputs page's window (D3160 narrowed), and from a
  Leave War list a bid opens its own Leave War window, having no other (D3176 narrowed).
- **Which of the two is decided by one exported test of the entry itself:** a request, or a leave carrying the
  Leave War's own mark (placed or approved there), opens the leave's Leave War window; any other leave opens the
  Inputs page's window. It is **not** the routing of a tap on the grid, which also depends on who taps and whether
  the day is open (section 3): by that routing a member on his own Inputs-page leave on a day not open would be
  sent to the Remarks window, against D3248. The file window holds no second rule.
- Approvals has no Edit input (look only, 4.4).

While the entry's window, the Remove card or any question is up over the file window, the file window stays in place
but gives up Escape, Tab, ← → and the tap outside to the one on top. The entry window's own Document button opens a
second file window over it (the "own window" row of 4.4) and closing that returns to the entry window: the one slot
`setDocView` has today becomes two deep. **The return:** the Inputs page's window returns on its Save or Cancel; the
Leave War's own window has neither, so its close returns — its ✕, Escape, a tap outside, or a press there that
closes it. Either way the file window is on the same entry and file, the focus on Edit input; an entry the visit
deleted drops out by the rule the window already has, and a bid the visit approved, moved, retyped or refused
follows 4.1's "changes under it". On a person's window the layers are three (his window, the file window, the
entry's window): each closes onto the one under it.

**The window Edit input opens stands above the file window** — at both sizes, and on a person's window. Today it
would be drawn under it (section 3, how windows stack), where no tap could reach it. So while that window is up the
file window steps a level down, the rule that lifts every pop-up above a raised Leave War window does not lift the
file window under it, and the second file window opened from that window's Document button stands above that
window. `raisedpop-css.test.ts` is a test whose expected result this changes: rewritten to the new order and named
in the commit, never loosened.

**The Inputs page's window, opened from a file window, is asked for by name, not guessed from the page** (Astra's
read, 3 and 4; D3248 chose "the window where that leave is changed"). Opened over the Leave War — or over a file
window on the Inputs page or the Medical tab — it carries an explicit context that gives it (a) every control the
Inputs page's window has for that input, the saved input's date calendar first, whatever page is underneath, and
its own squadron read from the input, never from the page; and (b) a blocking presentation: it stands above the
file window, its veil covers the top bar (D1645), and only the topmost window takes Escape, Tab and a tap outside.
The page is never switched to get either. The floating window the Inputs page shows today for "+ Input" and a
row's own edit is unchanged.

**A press that hands him to the grid ends the visit.** Move in the Leave War's window — and any press there that
starts a pick on the grid — closes the file window too; nothing returns, because a returning file window would
take the tap on the target day and every Escape (the planner's reading of D3248's "returns": a Save, a Cancel or a
plain close returns; a press that carries on elsewhere does not).

**4.7 One test for the paperclip, the number and the list:** the record names a file. The Inputs page's places move
to it from "this browser holds a file"; a file this browser cannot show has a page that says so (section 9). The
Medical card's number moves to the same test with its window at step 7, so what the card promises and what its
window steps through cannot differ; the card's own mark is not redrawn (D966, D967).

**4.8 Keyboard and screen reader.** Spoken names: "Previous file", "Next file", "Previous input", "Next input" (the
fresh Fable's, 4 Dec). The Remove card opens with the safe answer, Cancel, focused; Escape closes the card first,
then the window. After a removal focus stays on Remove, or moves to ＋ Add when Remove greys. ← → act only when the
focus is not in a text box. A PDF may take the swipe for its own scrolling; the arrows still work (D3158's limit, to
check on his iPhone).

**4.9 The larger tap areas (D3220)** are invisible padding on each foot button: across to its share of the row, up
and down to 38 points, never overlapping the next row, the drawn button unchanged.

**4.10 History's line for a bid's files (D3247).** Written by History's one writer from the finished command's
before and after (`changelines.ts` `warLines`), never by a screen — so the file window, a bid window's Document
button, the day list and the drag window all leave it, and none can forget it or write it twice.
- **When:** a bid that continues through the command — in any state, pending, acknowledged or refused — and whose
  file list differs after it. **"Continues" is not "keeps its record":** a retype makes a new record with a new id
  (`store.ts:3635`–`:3649`), so the before and after are paired by the replacement itself — the person, the day
  and the half of the day — never a morning bid with an afternoon one. A real addition or removal writes the
  documents line beside any kind or state line of the same command; files only carried through unchanged write
  none. By anyone, a member on his own bid included: D3247 names this line, where D263 keeps a member *placing* a
  bid no line.
- **One line a run, never one a day:** a leave of several days is a record a day; the days whose lists changed the
  same way in one command are joined into one line over their dates, as an approved leave's lines join days
  (`warInputLines`). `warLines` writes one a day today, so this joining is new code with its own tests.
- **The words** are the leave's own: the person, the bid's code, its dates, "documents", and the count before and
  after ("1 document → 2 documents", "none" for no file), with who and when beside it as every line has. It is
  filed where the Leave War's other lines for that person and day are, so it shows wherever they show.
- **Its machine mark is its own**, one no reader takes for another's: `leavewar/sync.ts`'s "also since you last
  looked" (`'withdrawn'`), the person window's struck and news lines (`'deleted'`, `'moved'`, `'kind'`, `'back'`)
  and History's bubble (`'whose'`, the `one` flag) must not react to it — tested, each.
- **Its words and its place are shown to him before it is built** (sections 8 and 9): D3247 rules what it says,
  and leaves where it shows to the build.
- **No line** where no person changed a bid's files: a bid first placed with files; an approval (the request goes,
  the leave's own line says it); a put-back (new records, the same files); a move or a retype that keeps the list.
  Undo and Redo write their own line, as everywhere.

**4.11 The Medical page (D3245, D3246)** — built last (step 7); today's window stands whole until then.
- The card's tap opens the file window on the section's list (4.5), each entry an `input` (4.1). Row 3 reads
  "Input k of n" as on every list (drawn: `img-flow/u-a1-*`, `u-a2-*`).
- **A card none of whose entries has a file still opens**, as today: on its own entry alone, the window saying
  there is no file, no row 3, ＋ Add for a person who may change it — and the Upchit row on a Pending Upchit card.
  It is the one line in the app that opens the file window with no file, and it must stay: it is how a person
  files his upchit from a card with nothing attached.
- **The Upchit row** (4.4): drawn for whoever may file that person's upchit — today an admin, or the person
  himself — by the test the Upchit window's own Save obeys, exported, not a copy of `canEditSched() || isMe`. Today
  it shows only on the card's own entry; from step 7 it shows on every entry stepped through in Pending Upchit
  (D3246: every card there has the row, so nothing moves). It always files for the person of the entry shown,
  and it is drawn only while he still stands in Pending Upchit on the page's date, read live (4.4): after an
  Edit input Save that extends his medical past that date the row is empty — an upchit pressed then would be
  dated today and cut the medical just saved.
- **Its press is kept as built** (his rule of 27 Aug 26): the file window closes and the input window opens as a
  new Upchit for that person, dated today; nothing returns to the file window, because a saved upchit takes the
  card out of Pending Upchit and may shorten the entries the list was made from. (The planner's choice; Edit
  input there does return, as everywhere.)
- Edit input opens the Inputs page's window on the medical entry shown and returns (4.6). A Save there that
  shortens, moves or deletes entries of the list: each is read again by its id, and one that is gone drops out.
- A medical entry's only file: Remove greyed (4.2).

**4.12 The drag window (D3249).** One person's drag only, as today (across several people it has no Document row).
- **The button shows the files held in the window, nothing else:** "Add" while none is held; the paperclip and the
  number of files added there once there are — never the files the picked leaves already hold (as drawn,
  `img-flow/y-a-*`; said on the page).
- A tap with files held opens the file window on them, a draft (4.4's last row): ＋ Add holds another; Remove takes
  a held file back out of the window before it is attached, with the same "Remove this file?" card. **Nothing in
  the drag window ever takes a file off a leave or a bid** — that is done in that leave's own file window.
- **However the window ends, the held files reach every bid and war-approved leave picked that is still there
  afterwards** (D3249), in the one command and Undo step of that ending; a leave filed on the Inputs page is
  skipped, as today. Today only a plain close, Approve, Refuse and Move do this (`keepWords`); the build makes
  each ending explicit: **a leave button** also attaches them to a picked bid it does not replace — a refused bid
  beside the new one — and to the war-approved leaves picked, inside its own command; **Delete** attaches nothing
  to what it deletes and brings nothing back. Each bid's run writes 4.10's line; each leave writes its own line.
- **The 20-file rule is asked when a file is picked** (4.2): if any bid or war-approved leave among the days would
  pass 20 with the files held, **or the files held in the window would themselves pass 20** (a leave button there
  places them whole on each new bid, which today cuts at 20 without a word), the pick is refused with the sentence
  and nothing is held. **That check is a courtesy; the rule itself is kept at the write** (D3255): every write
  counts the distinct files of the whole list it is about to leave — a whole-day bid replacing two half-day bids
  with ten files each plus one held, a range drawn over a bid already holding files, an approval's join, a
  put-back — and a list past 20 is refused for that leave **before any of its records is replaced or removed**,
  with section 9's sentence, its existing files untouched. No write ever cuts a list. Where a range is refused on
  some days only, the other days are written and the sentence names the days left as they were (the planner's
  choice — section 12).
- The words typed there keep today's rule (D1339, D1341); "words saves never carry files" (4.2) does not apply to
  this window's one command, which is the only one that writes its held files.

## 5. The build, in order — each step red first

Every step: the failing tests named are written and seen to fail before the code; the step's own tests green before
the next. No step weakens or deletes an existing test; a test whose expected result his rulings change (the chips,
Close, the top pager) is rewritten to the ruling and named in the commit. `e2e/keys-windows.spec.ts`'s covered-bar
check and the Medical episode and Upchit tests (`medicalview.test.tsx`, `e2e/medical.spec.ts`) pass unchanged at
every step until step 7.

1. **The doors, proved from outside the screen.** The whole-input door, the one-man's-part door (today's
   `setLeaveRemarks` with files only), the request door, the gate's "may this person change these files now" test
   exported, the midnight band, the 20-file rule, and "absent means unchanged" (4.2). Tests: an add and a remove are
   one Undo step each and Undo and Redo restore the list; History writes the documents line with who; a files-only
   change keeps the Leave War mark and the late time; a medical entry's remark edited with its file untouched saves,
   and its kind retyped does not ask for a file it has; its last file is refused; a read-only week refuses; a member
   is refused on another person's input and allowed on his own approved leave, on a closed day too; **a member's file
   on his day of a three-person leave lands on a leave of his own, the others' untouched, two changes in a row after
   the split, one Undo each, and Undo after another person changed the same leave refuses (D148)**; a request run of
   three days, with one closed day and with a look-alike bid beside it; approve, move, retype, refuse and put back,
   and their Undo and Redo, each keeping every file; 19 files plus a pick of two; approval joining two leaves past
   20; a file this browser cannot show survives another file's add and remove; nothing is written under the midnight
   band. **History's line for a bid (4.10):** a member's add and an admin's remove on a pending bid each write one
   documents line with who and the counts; a three-day run writes one line, not three; an acknowledged and a refused
   request too; none when a bid is first placed with files, nor for files only carried unchanged through an
   approval, a put-back, a move or a retype; **one** when a file is added in the same command as a change of state,
   as a kind changed in place, and as a retype that makes a new record id — for a member and for an admin; a
   command over several days where only some days' files change groups only those days; Undo and Redo write no
   second documents line; **the 20-file rule at the write:** two ten-file half-day bids plus one held file, then a
   whole-day leave → refused, both bids as they were; a new bid's range drawn over a nineteen-file bid with two
   held → refused; the same ids on both sides counted once, twenty allowed; each with Undo; the line's mark
   leaves "also since you last looked" and the person window's struck lines as they were; a refused command leaves
   no line.
2. **The file window's new body and foot, for one entry, look only.** The top line (person, code, half day, dates
   kept from the entry, never a forced whole day), the line under it, one height, the three rows, D3154's widths,
   "File n of m", the arrows 44 wide, the tap areas, swipe and keys, no Close. The entry kinds of 4.1 replace the
   shapes `setDocView` takes today **except the Medical card's, which keeps today's window whole**. Tests: each
   ruling of section 2 marked "step 2" as a test of what is drawn; the page shown stays the same entry and file
   across an Undo (the existing tests, kept).
3. **Changing files in the file window, with everything that makes it safe.** ＋ Add, Remove and its card, Edit input
   and the return (4.6), the buttons by 4.1's "may change"; **in the same step** 4.3 (the input's own window) and
   "words saves never carry files" in all four Leave War windows, so no window can write an old list back. Tests:
   each row of 4.4 that this step builds — one entry at a time, the Medical rows left to step 7 and "Input k of n"
   to step 5, which adds the return to the same place in a list; in the input's window and in each of the four
   Leave War windows: type, add a file in the file
   window, close → the file is there, and the same with Remove, with no second command written; the last file of an
   entry; a refused press says why; Escape, Tab and the Document button inside an entry window opened by Edit input,
   then Save, then Cancel → the same entry, file and "Input k of n"; the bar pressable from a list and covered from
   an entry's window; a request approved, moved, retyped, refused and put back while its file window is open.
   **Edit input from a Leave War place (4.6, D3248), in a real browser:** from the day list, a person's window and
   My leave — a bid and a war-placed leave open the leave's own Leave War window, a leave filed on the Inputs page
   opens the Inputs page's window over the Leave War with the page unchanged behind it; each returns to the same
   entry and file; Escape, Tab and the tap outside go to the top window at each of the three layers; a member on
   his own Inputs-page leave from My leave saves through the member's gate; a member's part of a shared leave shows
   no Edit input and keeps Remove and ＋ Add in place; the exported test that picks the window, case by case — a
   request, a war-placed leave, a leave filed on the Inputs page, and **a member from My leave on his own
   Inputs-page leave on a day not open for bids → the Inputs page's window**; at each of the three layers, phone
   and desktop, the top window is the one drawn on top and the one that takes the tap (`elementFromPoint`);
   from the day list, Edit input on a bid, then Move → the file window is gone and the move lands on the day
   tapped. **The Inputs page's window opened by name (4.6):** from My leave and the day list, a one-person leave
   filed on the Inputs page — its first and last day changed and saved, the input and the returning file window
   both showing them; Cancel leaves them; the same as an admin on a leave shared by several, on an open day and
   one not open; and from the Inputs list and (in step 7) a Medical card as well as the Leave War, phone and
   desktop: the editor above the file window, the bar covered, the top window alone taking Escape, Tab and the
   tap, a second file window from the editor's own Document button. `e2e/keys-windows.spec.ts`'s covered-bar
   assertion stays; its way in through a file chip is rewritten when step 4 removes the chips, and a second
   case covers the Inputs page's own window.
4. **The one Document button**, replacing the chips in every place of section 6; the input window's foot paperclip
   removed, the reader's look-only mark in its place (4.3), checked in a real browser with mouse and keyboard. Tests:
   each place shows the button's two looks and no chips; a tap with no file opens the picker, with files the window;
   a new input's files wait for its Save and go with its Cancel; a new bid's wait for its tap; **the drag window
   (4.12, D3249):** the button counts only the files held there; its file window removes a held file and never a
   leave's; the close joins the held files onto every bid and war-approved leave picked and skips a leave filed on
   the Inputs page, one Undo; a pick that would take any of them past 20 is refused and nothing is held; files
   held, then a leave button over empty days → each new bid holds them all; 19 held plus a pick of two is
   refused, in the drag window and in the one-day window of a new bid; **every ending of the drag window with
   files held** — a leave button over days holding a pending bid, a refused bid, a war-approved leave, an empty
   day and a leave filed on the Inputs page; Approve, Refuse, Move, a confirmed Delete, a plain close, Escape —
   each asserting the files on every record still there, and one Undo; the refused bid beside a new bid holds
   the file.
5. **Previous and Next from the lists** (4.5). Tests, per list: the order is the list's; lines with no file are
   skipped; hidden with one; a member stepping from his own entry to another's keeps Next in place.
6. **The look-only marks** (D3136, 4.7): the number on the Inputs list, its cards and the person window; Approvals
   from one; the day list's read-only chips, the held line, the notice line and the schedule entry's sheet become
   the paperclip and number (R3); "No document" unchanged (R5). Tests: each place, with none, one and three files.
7. **The Medical page (4.11; D3245, D3246)** — the Medical card moves to the new window only here; the Medical
   episode and Upchit tests named above are rewritten to the two rulings in this step and named in the commit.
   Before it is built, the card with no file is drawn for his look (section 8). Tests: the list is the tapped
   card's section in the page's order, a card's entries in the episode's order, an entry never twice; it opens on
   the tapped card's own entry where that has a file, else on that card's first entry with one, else on its own
   entry alone; an Edit input Save that shortens, moves and deletes entries of the list → the titles read live,
   the surviving entries kept, the deleted one gone; Next stops at the section's end and never enters the next section; the file row steps
   one entry's files; a card with no file opens alone with ＋ Add; the Upchit row on every Pending Upchit entry for
   an admin and for the person himself, its place kept empty for another member, absent in the other two sections;
   its press opens a new Upchit for the entry's person, as today; the card's number and the window's list agree;
   Edit input → the medical extended past the page's date → Save → back in the file window the Upchit row is
   empty.
8. **The drawing check** (D1494, D1495) against the approved pictures `img-flow/f1-*` … `f10-*` at his iPhone's and a
   desktop's size, run as each screen step lands and after every fix; then the FULL check of section 7.

## 6. The roll-call — every place a file shows or is attached

| Place | Today | After | Step |
|---|---|---|---|
| Input window, Inputs page (`InputWindow.tsx:1100`) | chips, "Document" / "Add" | the Document button; saved input at once, new input on Save | 3, 4 |
| the same, a reader who may not change it | the foot's paperclip | a look-only paperclip and number, outside the inert form | 4 |
| Input window's foot paperclip (`:1267`) | opens the file window | gone (D3177) | 4 |
| Leave War one-day window, a placed bid / an approved leave (`BidPicker.tsx:886`) | chips | the Document button, at once | 3, 4 |
| the same, a new bid (`BidPicker.tsx:507`) | chips, held until the tap | the button, held until the tap (R1) | 4 |
| the same, another person's (look) | chips or nothing | paperclip and number, look only | 6 |
| Drag window (`SelectSheet.tsx:466`) | chips, attached to the whole selection on its press | the Document button over the files held there; attached on its press or close as today; nothing taken off a leave there (D3249, 4.12) | 4 |
| Day list's lines (`DayList.tsx:96`, `:241`) | chips | the button, at once | 3, 4 |
| Closed-day window (`ClosedNoteSheet.tsx:85`), Remarks window (`RemarksSheet.tsx:55`) | chips | the button, at once | 3, 4 |
| Inputs list row (`InputsPage.tsx:940`) and phone card (`:801`, `InputCard.tsx:83`) | paperclip, no number | paperclip and number; Previous / Next | 5, 6 |
| the same, "No document" (`InputsPage.tsx:944`, `InputCard.tsx:84`) | quiet words on a leave or medical entry with none | **must not change** (D1179, R5) | — |
| Inputs calendar's day (`InputsCal.tsx:1193`) | paperclip, no number | the same as the list | 5, 6 |
| Approvals (`ApprovalsPage.tsx:578`, `approvals.ts`) | paperclip, number from two | number from one; Previous / Next; look only | 5, 6 |
| Person window, My leave (`PersonWindow.tsx:339`, `personleave.ts:166`, `:213`) | paperclip, no number | number; Previous / Next; his own leaves changeable (D3160) | 5, 6 |
| Day list read-only chip (`DayList.tsx:122`), notice chip (`:335`); held line (`BidPicker.tsx:92`, `Matrix.tsx:179`); schedule entry's sheet (`BidPicker.tsx:1321`, `Matrix.tsx:4448`) | a chip per file | paperclip and number, look only (R3) | 6 |
| Medical cards | page drawing and number from two | the mark **must not change** (D966, D967); its number read by 4.7's test | 7 |
| Medical card's file window; its Upchit button | one pager over the episode; Upchit in the foot | the new window over the section's entries (D3245); Upchit a row of its own on a Pending Upchit card (D3246); the card's number by 4.7's test | 7 |
| History, a bid's file change | no line | the documents line (D3247, 4.10) | 1 |
| "Edit input" from a Leave War place | not offered (the window there is look-only) | the window where that leave is changed (D3248, 4.6) | 3 |
| The schedule's pucks | open no file window (checked: no opener in the code) | **must not gain one** (no ruling asks it; the earlier draft's row was wrong) | — |
| The Leave War grid's cells, the OIL day list (`OilDayList.tsx:156`) | no mark | **must not gain one** (no ruling asks it) | — |
| The Tracker, the schedule's printed rows | no files | not touched | — |

## 7. The check

- **Tier FULL.** Saved data, permissions and more than one place.
- **Scenarios** designed by Astra and a fresh Fable, each blind to the other (D2440, D2443), from this plan and the
  rulings, never from the code. Seeds they must cover: an admin and a member each removing and adding on the same
  leave; a leave shared by three people; Undo and Redo of each change with the window open and closed, and after
  someone else's change; a member on his own approved leave on a closed day; a member looking at another's; typing
  in each Leave War window, then a file change, then closing it; the input's window open behind the file window, then
  Save, then Cancel, then Escape; a new input cancelled with files in it; a medical entry's only file; a leave at 20
  files; a bid approved, moved, retyped, refused and put back with its file window open; the midnight band; a list
  filtered, then stepped; the last file removed mid-list; a phone at 375 wide. **Added with D3245–D3249:** a
  Medical card of two entries stepped into the next card and stopped at the section's end; a Pending Upchit card
  opened by its own person, by an admin and by another member, with and without a file, then Upchit pressed, saved
  and cancelled; a member changing a pending bid's files, then History read by the approver; Edit input from the
  day list, a person's window and My leave on a bid, a war-placed leave and a leave filed on the Inputs page, each
  saved, cancelled and escaped; a drag across a bid, an empty day, a war-approved leave and a leave filed on the
  Inputs page, a file added, then Undo.
- **Walk** on a phone and a desktop, every control pressed, with pictures; the plain-user round of each page the
  roll-call names (D1557).
- **Code reads of the finished code, each blind:** Astra, a fresh Opus, a fresh Fable (high risk — D2255, D2440), and
  a security reader for who may change whose files and what one person sees of another's (D1411).
- **Not findings:** files already stored whose content this browser lacks (D56); two tabs or two people overwriting
  each other until the database (4.2) — a walker who meets it names it in one line and moves on.

## 8. Open with him — before the build

**Answered 4 Dec 26:** T — a leave with one file shows "File 1 of 1" with no arrows (B, his D3240).

**Answered 4 Dec 26 ("3 yes", his D3242): as drawn.** The question was the file count's letters — "File 2 of 3" drawn in the same letters and width as "Input 7 of 9" under
it (as the page shows; the planner's addition), or the app's typewriter letters as the small count has today. His
answer to T did not name it (the open reading in D3240's row).

**To draw on the real app and ask in one small round:** drawn and asked 4 Dec 26 by chat 257, page version 34, with W
(recommended U A, V B, W A, X B, Y A). **Answered 4 Dec 26, "all as recommended": his D3245 (U), D3246 (V),
D3247 (W), D3248 (X), D3249 (Y) — the bullets below are kept as asked; section 4 was revised to them the same day by
chat 261 (4.5, 4.6, 4.10, 4.11, 4.12).** Found by the drawing: on the Leave War, a leave filed on the Inputs
page opens in its own Leave War window, its files shown, with "change it on the Inputs page" — so X's one-rule choice (the
Leave War's own window everywhere) would open a window that cannot change that leave; and the drag window's Document
button shows none of the files the picked leaves already hold (Y).
- **U — the Medical page.** A card today opens one pager over every file of a person's whole episode (several
  entries). With the new rows the file row covers one entry only. Does Previous / Next go through the section's cards
  in its order (as every other list), only through the one card's entries, or not show there? D3159 kept this for a
  question of its own.
- **V — the Upchit button.** A Pending Upchit card's file window has an "Upchit" button today (his 27 Aug rule: a
  person taps his own card and files his upchit). The new foot has no place for a fourth button in row 1. Where does
  it go — in "Edit input"'s place on that card, a row of its own, or elsewhere?
- **W — History for a bid's files.** A leave's file change writes a History line; a pending bid's writes none today.
  D3217's "History recording each change" spoke of an approved leave. Add the same line for a bid, or leave it?
- **X — which window "Edit input" opens from a Leave War place.** D3176 says a file window opened from a list opens
  the Inputs page's window; D3160 says that from My leave it opens the leave's own window on the Leave War. For an
  admin on the Leave War's day list or a person's window the two differ (and a pending bid has no Inputs-page window
  at all). One rule for every Leave War place, or the Inputs page's window wherever the entry has one?
- **Y — the drag window** (several days of one person selected at once). Today a file added there is attached to every
  bid and war-approved leave in the selection when the window closes, and it cannot take one off. D3157's "kept at
  once" and D3216's "a new input" do not settle it. As today (recommended: taking a file off is done from each
  leave's own file window), or something else?

**Readings of his words, to show him:**
- **R1:** D3216's "a new input not yet saved keeps its files … with its first Save" is taken to cover a new bid not yet
  placed on the Leave War — as it works today.
- **R3:** a replaced bid's line, a held line, the day list's look-only lines and the schedule entry's sheet count
  as "places that only show files": the paperclip and number, look only. (A look at another person's leave is
  already ruled, named in D3136's own words; it is shown to him as the example.)
- **R4:** Approvals stays look-only for an admin too, until [DOC-APPROVE-IN-VIEWER] (D3156's "look only (Approvals)").
- **R5:** D3136's "nothing with no file" is taken to be about the paperclip; the Inputs list's "No document" words on
  a leave or medical entry stay (D1179: an admin sees at one view who has not attached).
- **R6:** after the picker returns from a Document button that had no file, the button shows the paperclip and "1" and
  the file window does not open by itself (D3048: the window opens on a tap).

**The planner's safe-side choice he may change:** a leave the Leave War tracks stops at 20 files with a sentence,
where today it cuts silently (a bid) or has no limit (an approved leave, until a put-back cuts it).

**Answered 4 Dec 26, "All as recommended"** (put by chat 261, each with pictures of the real app, on its own page,
https://claude.ai/artifact/FkjfhNYsMPm7RohBaWxofW, source `readings-261.html`): R1 — D3250; R3 — D3251; R4 —
D3252; R5 — D3253; R6 — D3254; the stop at 20 files — D3255. Each stands as written above; none changed the plan.

**Four things no approved picture shows — each drawn on the real app for his look before the step that builds it
(D1625), none a question today:**
- a bid's documents line as it reads in History and in the person's changes, its words drafted and reviewed first
  (section 9) — before step 1;
- the file window opened from the drag window's or a new bid's Document button — its top line before any leave is
  picked (the person, the dates and the days; the code's box only once a kind is set) — before step 4;
- a Medical card with no file, opened: its own entry alone, the window saying there is no file, ＋ Add, and the
  Upchit row on a Pending Upchit card — before step 7;
- row 1 where Edit input is not drawn and its place stays empty (4.4) — before step 3.

## 9. Words still to write (Opus drafts, a fresh Fable reviews — D2441)

- The refusal when a leave already holds 20 files (or a pick would pass 20).
- The file's page when this browser lacks its content (today: "No document on file for this entry").
- History's line for a bid's files (4.10): its exact words and where it shows (D3247 rules what it says).
- Nothing else is new: every other sentence is the app's own or his ruled words.

## 10. Out of scope, models, order

- **Out of scope:** Approve and Refuse in the file window ([DOC-APPROVE-IN-VIEWER]); ATT C's words ([ATT-C-WORDS]);
  the reminder a day before a leave (D1150's later job); where files live, and a check against a stale tab, at the
  database step; the new day window.
- **Models:** Fable builds steps 1, 3 and 4 (saved records, who may change what) and step 2 (a tough screen build);
  in step 7 Fable builds the exported test of who may file a person's upchit and the Remove / ＋ Add wiring on a
  medical entry (a permission, and saved records that change only in the input window today); Opus builds steps
  5 and 6 and the rest of step 7, and walks; each step's code read as section 7 says.
- **Order:** 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8. One branch, one check, one merge on his "merge live".

## 11. The red team's findings, and where each went

| Finding (A = Astra, O = Opus) | Checked by the host | Where it went |
|---|---|---|
| A2, O1 — a Leave War window's late words save writes an old file list back | `BidPicker.tsx:560`, `ReqWords.tsx:210`, `reqdraft.ts:24` | 3, 4.2, step 3 |
| A1 — a medical entry's ordinary edit refused once the draft carries no files | `inputedit.tsx:862`, `:907` | 4.2, step 1 |
| A3, O4 — one man's part of a shared leave | `inputedit.tsx:723`, `ReqWords.tsx:215` | 3, 4.1, step 1 |
| A5, O3 — a request is a record a day, found by content | `store.ts:3645`, `:3667` | 3, 4.1, steps 1, 3 |
| A4 — the drag window is a kind of its own | `SelectSheet.tsx:349` | 3, 4.1, question Y |
| A6, O7 — files past 20 cut silently at a put-back and at an approval's join | `sync.ts:1005` | 4.2, step 1, section 8 |
| A7 — a reader loses his way to an input's files (the form is inert) | `InputWindow.tsx:909`, `:1262` | 4.3, step 4, section 6 |
| A9, O2 — Escape, Tab and the one slot when a window opens over the file window | `DocViewer.tsx:104`, `pops.ts:113` | 4.6, step 3 |
| O5 — the midnight band bypassed | `BidPicker.tsx:514`, `ReqWords.tsx:214` | 3, 4.2, steps 1, 3 |
| A10, O6 — step 2 would break the Medical page before U and V | `MedicalView.tsx:207` | 4.1, steps 2, 7 |
| A8 — two tabs: the last save wins | not re-read (`storage/browser.ts`); taken as stated, Opus's note agrees | 3, 4.2, section 7 — stated as a limit, not fixed here |
| A11, O note — D1645's covered bar | `barfree.ts` (the map) | 2, 4.4, step 3 |
| A12 — R2 was a choice, not a reading | D3176, D3160 | question X |
| O8 — a button shown, then refused | `inputedit.tsx:1102` | 4.1, 4.2 |
| O9 — "No document", the two paperclip tests, the real builders | `InputsPage.tsx:944`, `inputcard-model.ts:130` | 4.7, section 6, R5 |
| O10 — a gap between steps 3 and 4 | — | step 3 |
| O11 — D3154 missing | its row | section 2, step 2 |
| O notes — after the picker; a look at another's window | — | R6, 4.4 |

## 12. The revision to D3245–D3249 (chat 261, 4 Dec 26)

| His answer | What changed here |
|---|---|
| U — D3245 | 4.1 (a Medical card's entries are inputs; the episode shape goes), 4.5 (the section's list), 4.7 (the card's number), 4.11, step 7, section 6 |
| V — D3246 | 4.4 (the Upchit row), 4.11, step 7 |
| W — D3247 | 4.10 (new), step 1, sections 2 and 6 |
| X — D3248 | 4.6 (which window, the one test, the return), 4.4 (Edit input by its window's gate), step 3 |
| Y — D3249 | 4.1, 4.4 (the drag window's row), 4.12 (new), step 4, section 6 |

**Chosen by this revision, not ruled by him — each inside a ruling's words, each for his look at the build:**
- a Medical card with no file still opens, alone (as today; 4.11) — drawn first (section 8);
- Upchit's press closes the file window, as built; it shows on every entry of a Pending Upchit card, where today it
  shows on the card's own entry only (D3246's "every card stepped through there has the row"; 4.11);
- the Medical card's number counts the files its records name, with 4.7 (today: the files this browser holds);
- an entry two cards of one section share appears once in Previous and Next (4.5);
- Edit input is drawn by the gate of the window it opens, its place kept empty where that refuses him (4.4);
- a bid's History line is one a run, written for a request in any state, by anyone (4.10);
- the drag window's file window may take back a file held there before the window closes, as the chip's ✕ does
  today (4.12);
- the 20-file stop is asked in the drag window when the file is picked, and covers the files held there (4.12);
- "its Save or Cancel returns" (D3248) is read, for the Leave War's window that has neither, as its plain close;
  a press that hands him to the grid ends the visit instead (4.6);
- the window Edit input opens is drawn above the file window (4.6);
- the Upchit row's place stays empty for a person who may not file that upchit, and once the entry's person has
  left Pending Upchit (4.4, 4.11);
- the bid's History line carries a machine mark of its own (4.10);
- which window Edit input opens is decided by the entry's own Leave War mark, not by the grid's routing (4.6).

**Read once after the revision, 4 Dec 26:** a fresh, blind Opus, on a narrow brief — does the revision say what
D3245–D3249 say, contradict a ruling or another line of this plan, state a code fact wrongly, or leave a hole. 13
findings; the host checked each in the code and took all 13 (the report, the brief at its foot:
`raptor-port/docs/superpowers/briefs/2026-12-04-doc-one-button-plan-revision-read-opus.md`):

| Finding | Where it went |
|---|---|
| 1 — the "one test" 4.6 named does not exist; the grid's routing would send a member the wrong way, against D3248 | section 3, 4.6, step 3 |
| 2 — the window Edit input opens would be drawn under the file window | section 3, 4.6, step 3 |
| 3 — Move would leave a move half-done under a returning file window | section 3, 4.6, step 3 |
| 4 — files held in the drag window, or on a new bid, cut at 20 without a word when a leave button places them | section 3, 4.2, 4.12, step 4 |
| 5 — which code reads History's marks; the Leave War's lines do not join days today | section 3, 4.10 |
| 6 — no file window opens from a schedule puck (the first draft's error, repeated) | section 3, 4.4, 4.6, section 6 |
| 7 — Upchit still pressable after an Edit input Save took the person out of Pending Upchit | 4.4, 4.11, step 7 |
| 8 — four choices missing from this section's list; "as today" too wide in 4.5 | this section, 4.5 |
| 9 — the bid's History line is new words, neither drawn nor through the wording review | 4.10, sections 8 and 9 |
| 10 — step 7 adds writes and a permission test, so not Opus's alone | section 10 |
| 11 — a held line was both changeable (4.4) and look only (4.1, R3) | 4.4 |
| 12 — "a page change closes both windows" was half true | section 3, 4.6 |
| 13 — how today's Medical window counts files | section 3 |

**Astra's read of the revised plan, on his "Astra yes" (4 Dec 26):** GPT-6 Astra, read-only, on the brief
`raptor-port/docs/superpowers/briefs/2026-12-04-doc-one-button-plan-revision-astra-brief.md`; his report beside it,
`…-revision-read-astra.md`. Not fully blind: the repo's own opening instructions led him to the handoff before the
brief forbade it, as his report says. Six findings; the host checked each in the code and took all six:

| Astra's finding | Where it went |
|---|---|
| 1 — the 20-file check at the pick misses files joined by the write (two half-day bids replaced by a whole day; a range over a bid) | section 3, 4.12, step 1 |
| 2 — a leave button closes the drag window without the held file reaching a refused bid it does not replace | section 3, 4.12, step 4 |
| 3 — the input's window opened over the Leave War is the schedule's short form: no date calendar, so the leave cannot be changed there | section 3, 4.6, step 3 |
| 4 — on the Inputs page and the Medical tab the input's window is a floating one, lower still, with no focus guard and the bar free | section 3, 4.6, step 3 |
| 5 — a file added in the same command as a retype is missed by "the same record": a retype makes a new record | 4.10, step 1 |
| 6 — step 3's tests needed step 7's Medical rows and step 5's list; step 7 contradicted 4.5 on which entry opens | steps 3, 7 |

**Chosen by the fixes, not ruled by him:** where a range is refused at 20 on some days only, the other days are
written and the sentence names the days left as they were (4.12); the Inputs page's window opened from a file
window blocks what is under it, where the Inputs page's own floating window does not (4.6).

**Added 25 Dec 26 (his D4575):** photos are made medium size before they are saved: longer side at most 2,000 pixels, JPEG, only that copy kept; PDFs unchanged. The full row has the readings; the tried way is the browser's own (draw it smaller, write a JPEG at 0.8), 0.18 s for a 2.87 MB HEIC on his iPhone. The plan's steps must cover Save and sign-out while it works (D3459), and a photo the browser cannot open.
