# [DOC-ONE-BUTTON] — build plan: the one Document button and the file window

Written 4 Dec 26 by chat 252 (Fable, high), on `claude/docs-pictures-234`. Plan and words only: the code was read,
nothing under `raptor-port/src` was changed or run. **Revised the same day after its red team** — Astra and a fresh
Opus, each blind to the other, on an exported copy of `a1354f459`: 12 and 11 findings (the brief and both reports,
`raptor-port/docs/superpowers/briefs/2026-12-04-doc-one-button-plan-redteam-{brief,astra,opus}.md`). The host checked
each claim in the code before taking it; every finding is fixed below or is a question for him in section 8, and
section 11 says which is which. One round, as D1761 asks; no second round was run.

**Status: a DRAFT, red-teamed once, waiting on his answers (section 8). Not an approval to build.** Section 1 is
written for him; sections 2 to 11 are for the builder and the readers.

## 0. What the host must know first

1. **The build does not start until he has answered section 8**: U, V, W, X, Y (found by this plan and its readers,
   not yet drawn), and the readings to show him (R1, R3 to R6). T is answered:
   B, his D3240; the file count's letters as drawn, his D3242. U and V gate
   step 2's Medical part; the builder stops at any step that needs an answer (`raptor-executor.md`, BLOCKED).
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
- The paperclip beside Delete in an input's window goes.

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

## 4. The design decisions (the planner's, revised after the red team)

**4.1 One description of "an entry and its files".** The file window is handed a list of entries and the place it was
opened from; each entry is one of:

| Kind | What it is | Read live | May change | A change is written by |
|---|---|---|---|---|
| input | a saved input, whole (the Inputs page's places) | by its id | `mayEditInput(row)`, and not a read-only week | the one-call door, no person → `inputs.batch` |
| one man's part | a leave on the Leave War, with the person whose line was tapped | through `rowInputOf(input, person)`, as `LeaveWords` reads it | the test `setLeaveRemarks` passes today with that person, and not a read-only week | `setLeaveRemarks(row, same remarks, person, files, same till)` → his own leave is split off first, as today |
| request | a placed bid: the person, the day tapped and that day's record id | the record by its id on his row; its dates and days worked out each time by the same run rule `setRequestWords` uses | `canEditRow`, and the commit gate's own test (exported, never a copy) asked of **every day of the run** | `setRequestWords(person, day, id, { docIds })` → `lw.reqmeta` |
| draft | a new input or a new bid: nothing saved yet | the window's own state | always | the window's callback; nothing is written until its Save or tap |
| look | a made-up row: a replaced bid's notice, a held line | as given | never | — |
| episode, as today | a Medical card (rows, idx, up) | as today | as today | as today — **unchanged until U and V are answered** |

The drag window is not an entry kind: its button and file window work on the files staged in it (a draft), and its
press or close attaches them as today — unless his answer to Y changes that.

**What an open file window does when its request changes under it:** approved → the entry becomes the leave it joined
(one man's part, found by the leave's Leave War mark, the person and the day); moved → found again by its id; its
kind retyped → the record that replaced it on that day and half; refused → stays, look only where the gate now
refuses him; put back, deleted or taken away by an Undo → gone, by the rule the window already has for an input.

No new writer of `docId` / `docIds`: every change goes through the two doors, so the guards, the one Undo step and
the History line come with it. `openRequestDocs` / `openInputDocs` are replaced by builders that keep the entry's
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
  past 20 with a sentence (section 9), counted over a whole multi-file pick; approval joining leaves and a put-back
  refuse the same way before they change anything, never by cutting. (The planner's choice of the safe side; if he
  wants another limit that is his — section 8 names it.)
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
| one entry (a schedule puck, a held line), or a list with one | may change | Remove · Edit input · ＋ Add | ‹ File n of m › | — |
| the same | may not | — | ‹ File n of m › | — |
| the entry's own window (its Document button) | may change | Remove · ＋ Add | ‹ File n of m › | — |
| the same (a look at another person's window) | may not | — | ‹ File n of m › | — |
| Approvals | anyone, an admin too (D3156: look only — R4 below) | — | ‹ File n of m › | ‹ Previous · Input k of n · Next › |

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

**4.6 Edit input, and two windows at once.** Which window it opens is his answer to X (D3176 names the Inputs
page's window for a list; D3160 names the Leave War's for My leave). While the entry's window, the Remove card or any
question is up over the file window, the file window stays in place but gives up Escape, Tab, ← → and the tap
outside to the one on top. The entry window's own Document button opens a second file window over it (the "own
window" row of 4.4) and closing that returns to the entry window: the one slot `setDocView` has today becomes two
deep. Save or Cancel returns to the file window on the same entry and file, the focus on Edit input; an entry the
Save deleted drops out by the rule the window already has.

**4.7 One test for the paperclip, the number and the list:** the record names a file. The Inputs page's places move
to it from "this browser holds a file"; a file this browser cannot show has a page that says so (section 9).

**4.8 Keyboard and screen reader.** Spoken names: "Previous file", "Next file", "Previous input", "Next input" (the
fresh Fable's, 4 Dec). The Remove card opens with the safe answer, Cancel, focused; Escape closes the card first,
then the window. After a removal focus stays on Remove, or moves to ＋ Add when Remove greys. ← → act only when the
focus is not in a text box. A PDF may take the swipe for its own scrolling; the arrows still work (D3158's limit, to
check on his iPhone).

**4.9 The larger tap areas (D3220)** are invisible padding on each foot button: across to its share of the row, up
and down to 38 points, never overlapping the next row, the drawn button unchanged.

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
   band.
2. **The file window's new body and foot, for one entry, look only.** The top line (person, code, half day, dates
   kept from the entry, never a forced whole day), the line under it, one height, the three rows, D3154's widths,
   "File n of m", the arrows 44 wide, the tap areas, swipe and keys, no Close. The entry kinds of 4.1 replace the
   shapes `setDocView` takes today **except the Medical card's, which keeps today's window whole**. Tests: each
   ruling of section 2 marked "step 2" as a test of what is drawn; the page shown stays the same entry and file
   across an Undo (the existing tests, kept).
3. **Changing files in the file window, with everything that makes it safe.** ＋ Add, Remove and its card, Edit input
   and the return (4.6), the buttons by 4.1's "may change"; **in the same step** 4.3 (the input's own window) and
   "words saves never carry files" in all four Leave War windows, so no window can write an old list back. Tests:
   each row of 4.4; in the input's window and in each of the four Leave War windows: type, add a file in the file
   window, close → the file is there, and the same with Remove, with no second command written; the last file of an
   entry; a refused press says why; Escape, Tab and the Document button inside an entry window opened by Edit input,
   then Save, then Cancel → the same entry, file and "Input k of n"; the bar pressable from a list and covered from
   an entry's window; a request approved, moved, retyped, refused and put back while its file window is open.
4. **The one Document button**, replacing the chips in every place of section 6; the input window's foot paperclip
   removed, the reader's look-only mark in its place (4.3), checked in a real browser with mouse and keyboard. Tests:
   each place shows the button's two looks and no chips; a tap with no file opens the picker, with files the window;
   a new input's files wait for its Save and go with its Cancel; a new bid's wait for its tap; the drag window as his
   answer to Y.
5. **Previous and Next from the lists** (4.5). Tests, per list: the order is the list's; lines with no file are
   skipped; hidden with one; a member stepping from his own entry to another's keeps Next in place.
6. **The look-only marks** (D3136, 4.7): the number on the Inputs list, its cards and the person window; Approvals
   from one; the day list's read-only chips, the held line, the notice line and the schedule entry's sheet become
   the paperclip and number (R3); "No document" unchanged (R5). Tests: each place, with none, one and three files.
7. **His answers to U and V** (the Medical page's stepping; the Upchit button) — the Medical card moves to the new
   window only here.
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
| Drag window (`SelectSheet.tsx:466`) | chips, attached to the whole selection on its press | his answer to Y | 4 |
| Day list's lines (`DayList.tsx:96`, `:241`) | chips | the button, at once | 3, 4 |
| Closed-day window (`ClosedNoteSheet.tsx:85`), Remarks window (`RemarksSheet.tsx:55`) | chips | the button, at once | 3, 4 |
| Inputs list row (`InputsPage.tsx:940`) and phone card (`:801`, `InputCard.tsx:83`) | paperclip, no number | paperclip and number; Previous / Next | 5, 6 |
| the same, "No document" (`InputsPage.tsx:944`, `InputCard.tsx:84`) | quiet words on a leave or medical entry with none | **must not change** (D1179, R5) | — |
| Inputs calendar's day (`InputsCal.tsx:1193`) | paperclip, no number | the same as the list | 5, 6 |
| Approvals (`ApprovalsPage.tsx:578`, `approvals.ts`) | paperclip, number from two | number from one; Previous / Next; look only | 5, 6 |
| Person window, My leave (`PersonWindow.tsx:339`, `personleave.ts:166`, `:213`) | paperclip, no number | number; Previous / Next; his own leaves changeable (D3160) | 5, 6 |
| Day list read-only chip (`DayList.tsx:122`), notice chip (`:335`); held line (`BidPicker.tsx:92`, `Matrix.tsx:179`); schedule entry's sheet (`BidPicker.tsx:1321`, `Matrix.tsx:4448`) | a chip per file | paperclip and number, look only (R3) | 6 |
| Medical cards | page drawing and number from two | **must not change** (D966, D967) | — |
| Medical card's file window; its Upchit button | one pager over the episode; Upchit in the foot | as today until his answers to U, V | 7 |
| Schedule puck's file window | Edit input · Close | 4.4's "one entry" rows | 3 |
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
  filtered, then stepped; the last file removed mid-list; a phone at 375 wide.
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
D3247 (W), D3248 (X), D3249 (Y) — the bullets below are kept as asked; this plan's section 4 is still to be revised to
them.** Found by the drawing: on the Leave War, a leave filed on the Inputs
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
- **R3:** a replaced bid's line, a held line, the schedule entry's sheet and a look at another person's window count
  as "places that only show files": the paperclip and number, look only.
- **R4:** Approvals stays look-only for an admin too, until [DOC-APPROVE-IN-VIEWER] (D3156's "look only (Approvals)").
- **R5:** D3136's "nothing with no file" is taken to be about the paperclip; the Inputs list's "No document" words on
  a leave or medical entry stay (D1179: an admin sees at one view who has not attached).
- **R6:** after the picker returns from a Document button that had no file, the button shows the paperclip and "1" and
  the file window does not open by itself (D3048: the window opens on a tap).

**The planner's safe-side choice he may change:** a leave the Leave War tracks stops at 20 files with a sentence,
where today it cuts silently (a bid) or has no limit (an approved leave, until a put-back cuts it).

## 9. Words still to write (Opus drafts, a fresh Fable reviews — D2441)

- The refusal when a leave already holds 20 files (or a pick would pass 20).
- The file's page when this browser lacks its content (today: "No document on file for this entry").
- Nothing else is new: every other sentence is the app's own or his ruled words.

## 10. Out of scope, models, order

- **Out of scope:** Approve and Refuse in the file window ([DOC-APPROVE-IN-VIEWER]); ATT C's words ([ATT-C-WORDS]);
  the reminder a day before a leave (D1150's later job); where files live, and a check against a stale tab, at the
  database step; the new day window.
- **Models:** Fable builds steps 1, 3 and 4 (saved records, who may change what) and step 2 (a tough screen build);
  Opus builds steps 5 and 6 and walks; each step's code read as section 7 says.
- **Order:** 1 → 2 → 3 → 4 → 5 → 6 → (7 on his answers) → 8. One branch, one check, one merge on his "merge live".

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
