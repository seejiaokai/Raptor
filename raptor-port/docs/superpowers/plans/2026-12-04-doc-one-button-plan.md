# [DOC-ONE-BUTTON] — build plan: the one Document button and the file window

Written 4 Dec 26 by chat 252 (Fable, high), on `claude/docs-pictures-234` at `801d6b2cb`. Plan and words only: the code
was read, nothing under `raptor-port/src` was changed or run. The code map behind section 3 was taken by a read-only
helper and its load-bearing lines re-read by the planner.

**Status: a DRAFT, to be red-teamed by Astra and a fresh, blind Opus (D1760, D1761) before any build. Not an approval to
build.** Section 1 is written for him; sections 2 to 10 are for the builder and the readers.

## 0. What the host must know first

1. **Three things are still his to answer before the build starts** (section 8): T (asked 4 Dec, page version 31), and
   U and V (found by this plan, not yet drawn). Four readings of his words are to be shown to him (R1 to R4). The
   builder stops at any step that needs one of them (`raptor-executor.md`, BLOCKED).
2. **The records are not on `main`.** Every ruling this plan rests on (D3048 … D3220), the backlog item and the
   approved drawings live on `claude/docs-pictures-234` (pull request 882, open, behind `main`, not notes-only). The
   build branch is cut from `main` once 882 is merged on his "merge live", or 882's branch is brought level first.
3. **Other work touches the same windows.** The Leave kinds chats (`claude/lw-leave-types-246-7dcc8b`, drawing only so
   far) and the new day window (D3021–D3030, built after the multi-squadron batch by D3027) both redraw the Leave
   War's bid windows, where this build changes the Document row. Before touching `BidPicker.tsx`, `ReqWords.tsx`,
   `DayList.tsx` or `SelectSheet.tsx` the builder messages those chats and agrees who changes what (`shipping.md`).
4. **Tier: FULL** (section 7): saved records, who may change what, and more than one place.

## 1. What he will see

**The Document button.** Wherever a person attaches files today (an input's window on the Inputs page; the Leave
War's one-day window, its drag window, the day list's lines, a member's closed-day window, the Remarks window), the row
of file names with an ✕ each goes. One button stands beside Remarks, as wide as "Pick a range": the up-arrow and
"Add" while there is no file; a green paperclip and the number once there are files. A tap with no file opens the
phone's or computer's file picker; a tap with files opens the file window on the first one.

**Places that only show files** (the Inputs list and its phone cards, the Inputs calendar's day, Approvals, a
person's window and My leave, a look at someone else's leave, a held line, a replaced bid's line): nothing with no
file, a paperclip and the number with any. A tap opens the file window to look.

**The file window**, one window everywhere:
- Top line: the person's puck, the code as its coloured box, the dates and the days ("1–3 Dec · 3 days",
  "15 Dec AM · ½ day"). Under it: the remark, then the file's name, always. Then "Placed by …" where the app knows it.
- The file, in a box that takes all the room left. The window is one height for the whole visit.
- Foot, three rows: **Remove · Edit input · ＋ Add** (only for someone who may change that entry; no "Edit input"
  when he came from the input's own window); **‹ File 2 of 3 ›**; **‹ Previous · Input 7 of 9 · Next ›** (only when
  he came from a list in which two or more entries have files). No Close button: the ✕, a tap outside, or Escape.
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
| D3137, D3151, D3152, D3153, D3179 | the top line (puck, box, dates, days); the line under it without the kind's long words | step 2 |
| D3219 | the line under the title always the remark, then the file's name | step 2 |
| D629 | "Placed by" where the record holds it | step 2 (kept as built) |
| D3156 | one window, buttons by who may use them, no Close, one height | steps 2, 3 |
| D3218 | the foot's three rows; ‹ File 2 of 3 ›, arrows 44 wide; Next goes entry to entry | step 2, step 5 |
| D3220 | larger invisible tap areas in the foot | step 2 |
| D3158 | swipe and ← → step one entry's files, stopping at its last | step 2 |
| D3175 | the words "＋ Add" and "Remove" | step 3 |
| D3157, D3216 | kept at once everywhere; Remove always asks; a new entry's files kept at its first Save | steps 1, 3, 4 |
| D3217, D3160 | a member changes his own leave's files, approved or not, History recording it | steps 1, 3 (the gates unchanged) |
| D148, D1645 | Undo brings a removed file back; the bar stays pressable over the file window | step 1 (kept), step 3 |
| D3138, D3159 | Previous and Next from every list, never from one entry, hidden with one | step 5 |
| D3176 | Edit input kept; its Save or Cancel returns to the file window | step 3 |
| D3177 | the paperclip beside Delete goes | step 4 |
| D966, D967 | the Medical cards keep their own mark | not touched |
| D3178 | Approve and Refuse in the file window: later | out of scope |

## 3. Today's code (read 4 Dec 26, `c12a4e57f`)

- **Files are stored apart from records** (`src/state/docs.ts`): `docAdd` keeps the file at once and never deletes
  one; a record holds only ids. An input holds `docId` / `docIds`, minted only by `docFields` and read only through
  `rowDocIds` (the pair rule, `feature-impact.md`). A Leave War request holds `docIds`, at most 20
  (`leavewar/engine/warrecs.ts` `MAX_REQ_DOCS`); `setRequestWords` cuts a longer list silently.
- **The shared control** is `DocField` (`ui/InputWindow.tsx:108`): a chip and ✕ per file and a "Document" / "Add"
  button. It writes nothing itself; its caller decides. Drawn at `InputWindow.tsx:1100` (held in the window's draft
  until Save) and inside `leavewar/ui/ReqWords.tsx` (`WordsRow`), which serves: an approved leave's line
  (`LeaveWords` → `setLeaveRemarks`, written at once), a placed bid (`setRequestWords`, at once), a new bid not yet
  placed (`BidPicker.tsx:507`, held until the leave is tapped), the drag window (`SelectSheet.tsx`, held until its
  press, files only ever added), the day list's bids (`DayList.tsx:96`, at once) and the closed-day window
  (`ClosedNoteSheet.tsx`, at once).
- **Two write paths, both already guarded, one Undo step each.**
  - An input: `commitInputEdit` / `commitInput` (`ui/inputedit.tsx`) → `writeInputsBatch` → the command
    `inputs.batch`. Guards: `protectedInput` (a read-only week), `mayEditInput` (`state/perms.ts:418`: an admin, the
    input's only named person, or its filer), the member's commit gate (`perms.ts:1053`). No closed-day rule applies
    to inputs (D1166), so a member changes his approved leave's files today. A medical entry may not lose its last
    file (`inputedit.tsx:862`, "Keep at least one document on this entry. …"). A files-only change keeps the leave's
    Leave War mark and does not move its late time. History writes "… · documents  2 documents → 1 document"
    (`state/changelines.ts:195`). `setLeaveRemarks` (`inputedit.tsx:723`) is the existing one-call door for a
    files change on a saved input, own-part save included.
  - A request: `setRequestWords` (`leavewar/state/store.ts:3669`) → the command `lw.reqmeta`, applied to the whole run
    of days that make one leave (`reqRunKey`). Guards: `canEditRow` (an admin or the person himself), and the commit
    gate, which on a day not open lets a member change only the words and files of his own pending or acknowledged
    request (`perms.ts:902`, `:3635`). **History writes no line for a request's files today.**
- **The file window** (`ui/DocViewer.tsx`, mounted once in `App.tsx`): opened by `setDocView` (`ui/pops.ts`) with
  `{ row }`, `{ row, rows, idx, up }` (a Medical card's episode) or `{ row, readOnly, docId }` (Leave War papers, a
  chip). It re-reads each input live by its id, keeps the page shown across an Undo, and closes when its input is
  gone. Its one pager walks every file of every row it was handed. Its foot: Upchit (a pending card), Edit input,
  Close. "Edit input" is offered by `canEditSched() || isMe(pid)`, which is **not** the window's own gate
  (`mayEditInput`). Edit input closes the file window; nothing returns to it.
- **Who opens it:** the Inputs list's paperclip (`InputsPage.tsx:940`, no number) and phone card (`InputCard.tsx:83`);
  the Inputs calendar's day (`InputsCal.tsx:1193`); the input window's foot paperclip (`InputWindow.tsx:1267`); a
  chip's name; a Medical card (`MedicalView.tsx:207`); and the Leave War through `sync.ts` `openRequestDocs` /
  `openInputDocs`: Approvals (`ApprovalsPage.tsx:578`, a number only from two), the person window and My leave
  (`PersonWindow.tsx:339`, no number), the day list's read-only chips and notice chips (`DayList.tsx:122`, `:335`),
  the held line (`BidPicker.tsx:92`) and the schedule entry's sheet (`BidPicker.tsx:1321`).

## 4. The design decisions (the planner's — for the red team to attack)

**4.1 One description of "an entry and its files", four kinds.** The file window is handed a list of entries and the
place it was opened from; each entry is one of:

| Kind | What it is | Read | May change | A change is written by |
|---|---|---|---|---|
| input | a saved input (a leave filed or approved, a medical entry, a course) | live, by its id (as today) | `mayEditInput(row)` | a new one-call door beside `setLeaveRemarks`, same path → `inputs.batch` |
| request | a placed Leave War bid (the run of days that is one leave) | live, from the war's store by the record's id | `canEditRow`, and on a day not open only what the gate allows — asked of the gate's own test, exported, never a copy | `setRequestWords(…, { docIds })` → `lw.reqmeta` |
| draft | a new input, a new bid, the drag window: nothing saved yet | the window's own state | always (it is his unsaved work) | the window's callback; nothing is written until its Save or press |
| look | a made-up row: a replaced bid's notice, a held line | as given | never | — |

No new writer of `docId` / `docIds`: every change goes through the two doors above, so the guards, the one Undo step
and the History line come with it.

**4.2 A write starts from the record as it is at the press, never from what the window drew.** Add = the record's
whole list plus the new ids; Remove = the record's whole list minus the one id. A file this browser cannot show (its
content lives in another browser until the database) stays on the record. A press that is refused says why in the
app's own sentence (the read-only week's note, the medical "keep at least one document", the member's refusal) and
changes nothing; a button never fails silently. A request already holding 20 files refuses a twenty-first with a
sentence (new words — section 9).

**4.3 The input's own window and a saved input.** The Document button there reads the saved record, not the window's
draft, and the draft stops carrying files for a saved input, so the window's Save cannot put back a file removed a
moment ago or drop one just added (the Save's files branch runs only when the draft carries a list —
`inputedit.tsx:1530`). Its unsaved-changes question no longer counts files. A **new** input keeps today's behaviour
exactly: files held in the draft, written by the first Save, thrown away by Cancel, the "Upload / No document"
question unchanged.

**4.4 The foot, by situation.**

| Opened from | Who | Row 1 | Row 2 | Row 3 |
|---|---|---|---|---|
| a list, two or more entries with files | may change this entry | Remove · Edit input · ＋ Add | ‹ File n of m › | ‹ Previous · Input k of n · Next › |
| the same | may not | — | ‹ File n of m › | ‹ Previous · Input k of n · Next › |
| one entry (a schedule puck, a held line), or a list with one | may change | Remove · Edit input · ＋ Add | ‹ File n of m › | — |
| the same | may not | — | ‹ File n of m › | — |
| the entry's own window (its Document button) | may change | Remove · ＋ Add | ‹ File n of m › | — |
| Approvals | anyone, an admin too (D3156: look only) | — | ‹ File n of m › | ‹ Previous · Input k of n · Next › |

Rows keep their places for the whole visit: the window is one height and each row's place is kept when a member steps
from his own entry to someone else's (D3156). Row 2 with one file: his answer to T. After the last file of an entry is
removed the window stays on that entry, says there is no file, greys Remove and keeps ＋ Add; "Input k of n" does not
renumber until the window is closed (G, `fable-solution-242.md` §3).

**4.5 Previous and Next.** The list is taken once, at the tap, in the order that list shows its lines, holding only
lines with files: the Inputs list (its filters applied), the Inputs calendar's day, Approvals, a person's window and
My leave, the Leave War's day list. Each line becomes one entry of 4.1. The file row never crosses to another entry;
Previous and Next always land on the entry's first file.

**4.6 Edit input.** From a place on the Inputs page or the schedule it opens the input's own window over the file
window (D3176). From a place on the Leave War it opens that entry's own window on the Leave War (D3160 says so for My
leave; for the other Leave War places it is reading R2). Its Save or Cancel returns to the file window on the same
entry; an entry its Save deleted drops out of the list by the rule the file window already has for an Undo.

**4.7 The number on a mark** is the number of files on the record. Each place keeps its present test for drawing the
paperclip at all; only the number is added (the Inputs list, its cards, the person window) or shown from one
(Approvals, today from two).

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
Close, the top pager) is rewritten to the ruling and named in the commit.

1. **The two doors, proved from outside the screen.** A one-call door for a saved input's files beside
   `setLeaveRemarks`, and the gate's "may this person change this request's files now" test exported for the screen to
   ask. Tests: an add and a remove on a saved input are one Undo step each and Undo and Redo restore the list; History
   writes the documents line with who; a files-only change keeps the Leave War mark and the late time; a medical
   entry's last file is refused with its sentence; a read-only week refuses; a member is refused on another person's
   input and allowed on his own approved leave, on a closed day too; a shared input (several people) keeps every
   person's part; the same set for a request, with the closed-day cases (his own pending: allowed; his own refused:
   refused) and the 20-file limit; a file this browser cannot show survives an add and a remove of another file.
2. **The file window's new body and foot, for one entry.** The top line, the line under it, one height, the three
   rows, "File n of m", the arrows 44 wide, the tap areas, swipe and keys, no Close. The entry kinds of 4.1 replace
   the three shapes `setDocView` takes today; every caller is moved in the same step, look-only for now, so nothing
   on screen loses its way in. Tests: each ruling of section 2 marked "step 2" as a test of what is drawn; the page
   shown stays the same entry and file across an Undo (the existing tests, kept).
3. **Changing files in the file window.** ＋ Add, Remove and its card, Edit input and the return, the buttons shown by
   4.1's "may change". Tests: each row of 4.4; the write rules of 4.2; the last file of an entry; Remove's card and its
   focus; a refused press says why; Undo with the window open brings the file back and the window shows it.
4. **The one Document button**, replacing the chips in every place of section 3's second bullet; the input window's
   foot paperclip removed; 4.3. Tests: each place shows the button's two looks and no chips; a tap with no file opens
   the picker, with files the window; a saved input's add and remove are kept at once and survive the window's Save
   and its Cancel; a new input's files wait for its Save and go with its Cancel; a new bid's and the drag window's
   behave as today (R1).
5. **Previous and Next from the six lists** (4.5). Tests, per list: the order is the list's; lines with no file are
   skipped; hidden with one; a member stepping from his own entry to another's keeps Next in place.
6. **The look-only marks** (D3136): the number on the Inputs list, its cards and the person window; Approvals from
   one; the day list's read-only chips, the held line, the notice line and the schedule entry's sheet become the
   paperclip and number (R3). Tests: each place, with none, one and three files.
7. **His answers to U and V** (the Medical page's stepping; the Upchit button) — built only once answered.
8. **The drawing check** (D1494, D1495) against the approved pictures `img-flow/f1-*` … `f10-*` at his iPhone's and a
   desktop's size, run as each screen step lands and after every fix; then the FULL check of section 7.

## 6. The roll-call — every place a file shows or is attached

| Place | Today | After | Step |
|---|---|---|---|
| Input window, Inputs page (`InputWindow.tsx:1100`) | chips, "Document" / "Add" | the Document button; saved input at once, new input on Save | 4 |
| Input window's foot paperclip (`:1267`) | opens the file window | gone (D3177) | 4 |
| Leave War one-day window, a placed bid / an approved leave (`BidPicker.tsx:886`) | chips | the Document button, at once | 4 |
| the same, a new bid (`BidPicker.tsx:507`) | chips, held until the tap | the button, held until the tap (R1) | 4 |
| Drag window (`SelectSheet.tsx:466`) | chips, added on its press | the button, the same | 4 |
| Day list's lines (`DayList.tsx:96`, `:241`) | chips | the button, at once | 4 |
| Closed-day window (`ClosedNoteSheet.tsx:85`), Remarks window (`RemarksSheet.tsx:55`) | chips | the button, at once | 4 |
| Inputs list row and phone card | paperclip, no number | paperclip and number; Previous / Next | 5, 6 |
| Inputs calendar's day | paperclip, no number | the same | 5, 6 |
| Approvals | paperclip, number from two | number from one; Previous / Next; look only | 5, 6 |
| Person window, My leave | paperclip, no number | number; Previous / Next; his own leaves changeable (D3160) | 5, 6 |
| Day list read-only chip, notice chip; held line; schedule entry's sheet | a chip per file | paperclip and number, look only (R3) | 6 |
| Medical cards | page drawing and number from two | **must not change** (D966, D967) | — |
| Medical card's file window; its Upchit button | one pager over the episode; Upchit in the foot | his answers to U, V | 7 |
| Schedule puck's file window | Edit input · Close | 4.4's "one entry" rows | 3 |
| The Leave War grid's cells, the OIL day list | no mark | **must not gain one** (no ruling asks it) | — |
| The Tracker, the schedule's printed rows | no files | not touched | — |

## 7. The check

- **Tier FULL.** All eight of the order's questions that ask about saved data, permissions and more than one place
  answer yes.
- **Scenarios** designed by Astra and a fresh Fable, each blind to the other (D2440, D2443), from this plan and the
  rulings, never from the code. Seeds they must cover: two admins and a member each removing and adding on the same
  leave; Undo and Redo of each change with the window open and closed; a member on his own approved leave on a closed
  day; a member looking at another's; the input's window open behind the file window, then Save, then Cancel; a new
  input cancelled with files in it; a medical entry's only file; a request at 20 files; a list filtered, then stepped;
  the last file removed mid-list; a file added in one browser tab and looked at in another; a phone at 375 wide.
- **Walk** on a phone and a desktop, every control pressed, with pictures; the plain-user round of each page the
  roll-call names (D1557).
- **Code reads of the finished code, each blind:** Astra, a fresh Opus, a fresh Fable (high risk — D2255, D2440), and
  a security reader for who may change whose files and what one person sees of another's (D1411).
- **Not a finding (D56):** files already stored whose content this browser lacks.

## 8. Open with him — before the build

**Asked:** T — a leave with one file: the row empty, "File 1 of 1" alone (recommended), or the count between two
greyed arrows (page version 31).

**To draw on the real app and ask in one small round:**
- **U — the Medical page.** A card today opens one pager over every file of a person's whole episode (several
  entries). With the new rows the file row covers one entry only. Does Previous / Next go through the section's cards
  in its order (as every other list), only through the one card's entries, or not show there? D3159 kept this for a
  question of its own.
- **V — the Upchit button.** A Pending Upchit card's file window has an "Upchit" button today (his 27 Aug rule: a
  person taps his own card and files his upchit). The new foot has no place for a fourth button in row 1. Where does
  it go — in "Edit input"'s place on that card, a row of its own, or elsewhere?
- **W — History for a bid's files.** A leave's file change writes a History line; a pending bid's writes none today.
  D3217's "History recording each change" spoke of an approved leave. Add the same line for a bid, or leave it?

**Readings of his words, to show him (each stands unless he says otherwise):**
- **R1:** D3216's "a new input not yet saved keeps its files … with its first Save" is taken to cover a new bid not yet
  placed on the Leave War and the drag window too — as they work today.
- **R2:** "Edit input" in a file window opened on the Leave War opens that entry's own Leave War window, for an admin
  on the day list and a person's window as D3160 says for a member on My leave.
- **R3:** a replaced bid's line, a held line and the schedule entry's sheet count as "places that only show files":
  the paperclip and number, look only.
- **R4:** Approvals stays look-only for an admin too, until [DOC-APPROVE-IN-VIEWER] (D3156's "look only (Approvals)").

## 9. Words still to write (Opus drafts, a fresh Fable reviews — D2441)

- The refusal when a request already holds 20 files.
- The file's page when this browser lacks its content (today: "No document on file for this entry").
- Nothing else is new: every other sentence is the app's own or his ruled words.

## 10. Out of scope, models, order

- **Out of scope:** Approve and Refuse in the file window ([DOC-APPROVE-IN-VIEWER]); ATT C's words ([ATT-C-WORDS]);
  the reminder a day before a leave (D1150's later job); where files live at the database step; the new day window.
- **Models:** Fable builds steps 1, 3 and 4 (saved records, who may change what) and step 2 (a tough screen build);
  Opus builds steps 5 and 6 and walks; each step's code read as section 7 says.
- **Order:** 1 → 2 → 3 → 4 → 5 → 6 → (7 on his answers) → 8. One branch, one check, one merge on his "merge live".
