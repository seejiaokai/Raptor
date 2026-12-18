# Fresh read of the revised [DOC-ONE-BUTTON] plan (D3245–D3249) — Opus, blind

Repo read: `C:/Users/User/projects/Raptor-lwsmall` at `27c011d1d`, plan as it stands plus the uncommitted diff. Rulings read from their full rows.

## Findings, most serious first

### 1. The "one test" 4.6 names does not exist, and the real one would break D3248 for a member
(a) 4.6: "Which of the two is decided by one test, exported and never copied: the test the Leave War's own window uses when it shows 'change it on the Inputs page' instead of its controls." Step 3 repeats it: "the one test that picks the window is the Leave War window's own (a test fails if the two ever disagree)."
(b) No single test exists. Which window the Leave War opens on a cell depends on who is signed in, whose row it is, and whether the day is open for bidding. That is not the same as "filed on the Inputs page". A member who taps his own leave filed on the Inputs page, on a day not open for bidding, gets the Remarks window. That window changes the words and the Document (`LeaveWords` → `setLeaveRemarks`) and never says "change it on the Inputs page". Export the Leave War's routing as the plan says, and Edit input from My leave sends that member to the Leave War window. D3248 says the opposite: "on My leave, a member's own leave filed on the Inputs page opens the Inputs page's window, not its Leave War window". The step-3 agreement test cannot pass for that case.
(c) `leavewar/ui/Matrix.tsx:3684` (`remarkRow`: member, own row, any leave input), `:3713` (`openHeld` only when `bidOpenOn`), `:3731` (`canRemark`), `:4443` (`RaptorSheet` behind `lockedOnWar` and `!canRemark`); `leavewar/ui/BidPicker.tsx:93` (held line), `:1313`–`:1318` (the schedule entry sheet's words); `leavewar/ui/RemarksSheet.tsx` (editable words and Document). The fact that actually splits the two cases is the record's own Leave War mark (`row.lw`, as `sync.ts:1196`, `:1203` use it), or the entry being a request.
(d) Fix 4.6's last bullet to: "Which of the two is decided by one exported test of the entry: a request, or a leave carrying the Leave War's approval mark, opens the leave's Leave War window; any other leave opens the Inputs page's window. The file window holds no second rule." Step 3: replace "the one test … is the Leave War window's own (a test fails if the two ever disagree)" with a test of that function. Add the case "a member, from My leave, on his own leave filed on the Inputs page on a day not open for bidding → the Inputs page's window".

### 2. The window Edit input opens would be drawn UNDER the file window
(a) 4.6: "While the entry's window … is up over the file window, the file window stays in place but gives up Escape, Tab, ← → and the tap outside". Section 1: "Edit input opens the entry's own window over the file window". Also 4.6's three layers on a person's window.
(b) The page's stacking does the reverse. The Leave War's windows sit at level 80, or 481 when raised. The file window sits at 460, and a standing rule lifts every pop-up to 482 whenever a raised Leave War window is up. So a Leave War window opened by Edit input sits behind the file window and its grey cover. On a person's window the new window opens raised, which pushes the file window to 482 above it. The Inputs page's window and the file window share level 460, and the file window is mounted later, so it paints on top. Following the plan exactly, he presses Edit input and sees nothing come up: the window is behind, and a tap aimed at it lands on the file window's cover. That is a window he cannot reach. Today this never happens only because Edit input closes the file window first (`DocViewer.tsx:130`).
(c) `leavewar/ui/bidpicker.css:57`–`:59` (`.bidsheet` z-index 80), `:54`–`:55` (raised 480/481), `:2125` (`body:has(.bidsheet.raised) .airpop { z-index: 482 }`, pinned by `raisedpop-css.test.ts`); `ui/scheduler/08-windows-tools.css:420` (`.airpop` 460); `ui/App.tsx:62` (`<InputEditor />` before `<DocViewer />`); `ui/InputWindow.tsx:1407` (the input window is an `.airpop`); `leavewar/ui/Sheet.tsx:590` (a modal sheet is raised while a `.bidsheet.nonmodal` such as the person window is up).
(d) Add to 4.6: "The window Edit input opens stands above the file window, at both sizes and on a person's window. The file window steps one level down while it is up, and the rule that lifts every pop-up above a raised Leave War window does not lift the file window under it. The second file window opened from that window's Document button stands above that window." Add to step 3: "a real-browser test at each of the three layers, phone and desktop, that the top window is the one drawn on top and takes the tap (`elementFromPoint`)". Name `raisedpop-css.test.ts` as a test whose expected result this changes, rewritten and named in the commit.

### 3. Move in the Leave War window would hand him to the grid under a returning file window
(a) 4.6: "the Leave War's own window has neither, so its close returns — its ✕, Escape, a tap outside, or a press there that closes it."
(b) Move in the one-day window closes the window and puts the grid in move mode, waiting for a tap on the target day. Under the plan, that close brings the file window back over the grid. Its cover then takes the target tap and closes it (a tap outside), and it takes every Escape on the page, the key that would cancel the move. The move is left half-done under a window. The same goes for any other press that hands him to the grid.
(c) `leavewar/ui/Matrix.tsx:4870`–`:4878` (`onMove`: `close()`, then `setMoveSel`); `leavewar/ui/BidPicker.tsx:864`; `ui/DocViewer.tsx:110`–`:113` (Escape taken on the capture phase), `:157` (tap outside closes).
(d) Add to 4.6: "A press in that window that hands him to the grid — Move, and any press that starts a pick on the grid — closes the file window too; nothing returns." Add to step 3: "from the day list, Edit input on a bid, then Move: the file window is gone and the move lands on the day tapped".

### 4. The drag window's 20-file check misses where the held files really go
(a) 4.12: "if any bid or war-approved leave among the days would pass 20 with the files held, the pick is refused … so the close has nothing to refuse."
(b) The files held in the drag window also go onto every new bid or leave a leave button places from that window, and onto a course, overseas duty or Attach filed from it. Placing a new bid cuts its files to 20 without a word. Say he drags over empty days and picks 25 files. No existing bid or leave is among the days, so the plan's check passes. He taps LL, and the new bids keep 20 files, losing 5 silently. That breaks 4.2's "No file is ever cut silently". The same hole exists for a new bid's files in the one-day window.
(c) `leavewar/ui/SelectSheet.tsx:294` (`placeApproved(…, wordsOf(fillWords()))`), `:301` (`setCells(…, wordsOf(fillWords()))`), `:320` (`fileStraight(…, wordsOf(own))`); `leavewar/ui/reqdraft.ts:18`–`:22` (`wordsOf` carries `docIds`); `leavewar/state/store.ts:3635` (`.slice(0, MAX_REQ_DOCS)` on a new bid's papers).
(d) In 4.12's rule add: "…and a pick that would take the files held in the window past 20 is refused the same way, since a leave button there places them whole on each new bid." Apply the same in 4.2 to "a new bid not yet placed". Add to step 4: "files held, then a leave button over empty days: each new bid holds them all; 19 held plus a pick of two is refused".

### 5. 4.10's facts about History's marks and day-joining are wrong, so its safeguard test checks the wrong thing
(a) 4.10: "`leavewar/sync.ts`'s 'also since you last looked' and the person window's struck lines read `'withdrawn'` and `'deleted'` and must not react to it (tested)"; "joined into one line over their dates, as the Leave War's other lines join days". Section 3: "a machine mark (`fld`: `'withdrawn'`, `'deleted'`, `'moved'`, `'kind'`) that `leavewar/sync.ts` and the person window read".
(b) The person window reads `'deleted'`, `'moved'`, `'kind'` and `'back'`, never `'withdrawn'`. Only "also since you last looked" reads `'withdrawn'`. History's speech bubble reads `'whose'` and the `one` flag. A test written to the plan would leave `'moved'`, `'kind'` and `'back'` unchecked. And the Leave War's bid lines are not joined today: one line is written per record per day. Only an approved leave's lines join days. So the run-joining is new code, not "as the other lines".
(c) `leavewar/ui/personleave.ts:104`, `:113`, `:220`; `leavewar/sync.ts:4644`; `ui/histbubble.ts:340`; `state/changelines.ts:240`–`:290` (`warLines`, `say` per record and day), against `:347`, `:407`–`:417` (`warInputLines` joins with `runsWords`).
(d) Rewrite as: "…`sync.ts`'s 'also since you last looked' (`'withdrawn'`), the person window's struck and news lines (`'deleted'`, `'moved'`, `'kind'`, `'back'`) and History's bubble (`'whose'`, `one`) must not react to it (tested, each)". Replace "as the Leave War's other lines join days" with "as an approved leave's lines join days (`warInputLines`); `warLines` writes one a day today, so this joining is new". Correct the section 3 bullet the same way.

### 6. The "schedule puck's file window" does not exist in the code
(a) Section 3, revised bullet: "opens over the schedule today from a puck's file window". 4.6: "from an Inputs-page place (… a Medical card, a schedule puck)". 4.4: "one entry (a schedule puck, a held line)". Section 6: "Schedule puck's file window | Edit input · Close".
(b) Nothing opens the file window from a schedule puck. Every opener is the Inputs list and its cards, the Inputs calendar's day, the input window's foot and its chips, a Medical card, and the Leave War's two openers. A builder following the plan would either build a new opener nobody ruled or drew (D1625), or chase a place that is not there.
(c) Every `setDocView(` call in `src`: `ui/InputsCal.tsx:1193`, `ui/InputsPage.tsx:801`, `:941`, `ui/InputWindow.tsx:105`, `:1268`, `ui/MedicalView.tsx:212`–`:213`, `leavewar/sync.ts:4675`, `:4696`. Nothing under `ui/board*.ts` imports it.
(d) Strike "a schedule puck" from 4.4 and 4.6, strike the section 6 row, and correct section 3 to "nothing opens the file window from the schedule". If a puck opener is wanted, it is a new place: a question and a drawing first.

### 7. Upchit can still be pressed after an Edit input Save took the person out of Pending Upchit, and it would cut his new medical
(a) 4.11: "Edit input opens the Inputs page's window on the medical entry shown and returns (4.6)". The Upchit row stays "on every entry stepped through in Pending Upchit".
(b) An admin steps through Pending Upchit, presses Edit input on a downchit, extends it past today and saves. The window returns with the list made at the tap, so the Upchit row is still drawn. He presses Upchit and an upchit dated today is filed for a man now medically down. The upchit rule cuts every downchit covering that day to end the day before, so it quietly shortens the extension he just saved. D3246's row hangs on "every card stepped through there", and this man's card is no longer there.
(c) `engine/medical.ts:69`–`:85` (`pendingUpchits`: dropped when a downchit covers the as-of date or starts later); the trim rule's comment after `medEpisode` (an upchit on X cuts every covering downchit to end the day before); `ui/DocViewer.tsx:134`–`:142` (the upchit seed, dated today).
(d) Add to 4.4 and 4.11: "The Upchit row is drawn while the entry's person still stands in Pending Upchit on the page's date, read live; once he does not, its place stays, empty." Add to step 7: "Edit input → extend the downchit past the page's date → Save → the Upchit row is empty".

### 8. Section 12 leaves out choices the revision made
(a) Section 12, "Chosen by this revision, not ruled by him".
(b) Not listed, though each is the reviser's own:
- D3248 says "its Save or Cancel returns to the file window". The Leave War window has neither, and 4.6 makes its close (✕, Escape, a tap outside, or a press that closes it) count as one. Finding 3 shows a case where that reading does harm.
- 4.4 keeps the Upchit row's place empty for a person who may not file that upchit.
- 4.10 gives the new History line a machine mark of its own.
- 4.5 opens "on the card's first entry that has one (as today)". That is "as today" only when two or more entries of the episode have files. With one, today's window opens on the card's own entry, with no file.
(c) D3248's row; `ui/MedicalView.tsx:208`–`:213` (one filed entry → `setDocView({ row })`, the card's own row).
(d) Add the four lines to section 12. Change "(as today)" in 4.5 to "(as today when two or more of the card's entries have files)".

### 9. The bid's History line is new words and is neither drawn nor sent through the wording review
(a) Section 9: "Nothing else is new: every other sentence is the app's own or his ruled words." Section 8 lists three undrawn states, and the bid line is not among them.
(b) D3247 rules the line's content ("who, when, and the count before and after") but adds "Where a bid's line shows is the build's to work out". The line's full wording is new text people read: the "Leave War · callsign · code" opening, the joined dates, "documents". So is the place it shows. D2441 (Opus drafts, a fresh Fable adjusts) and D1625 (drawn before it is built) both apply.
(c) D3247's row; D2441; D1625; `state/changelines.ts:251`–`:252` (the war line's shape) against `:196` (the input's).
(d) Add to section 9: "The History line for a bid's files (4.10): its words and where it shows." Add to section 8's list: "the bid's documents line in History and in the person's changes, drawn before step 1".

### 10. Step 7 is put on Opus as a low-risk step, but it adds writes and a permission test
(a) Section 10: "Opus builds steps 5, 6 and 7 (step 7 changes what is shown and stepped through; the Upchit path and every write stay as built)".
(b) Step 7 adds two things. Medical entries gain Remove and ＋ Add in the Medical page's window, which writes saved records that today change only in the input window. And it adds a newly exported permission test that decides who sees the Upchit row for someone else's medical. The owner's rule puts saved records and permissions at high risk, which is Fable's work. "Every write stays as built" is not true of what step 7 wires in.
(c) The owner's model rule (high risk: "permissions, saved or published records" → Fable); D2255, D2440; plan 4.11 and step 7.
(d) "Fable builds steps 1, 3, 4 and 7's Upchit gate and its Remove / ＋ Add wiring; Opus builds steps 5, 6 and the rest of 7."

### 11. A held line is both changeable and look only
(a) 4.4's third row: "one entry (a schedule puck, a held line), or a list with one | may change | Remove · Edit input · ＋ Add".
(b) 4.1 makes a held line a "look" entry that may "never" change, and R3 and sections 1 and 6 call it look only. This contradiction was there before the revision. It matters more now that 4.6 says where Edit input goes from a Leave War place: a builder reading 4.4 would give an admin Remove, ＋ Add and Edit input on a held line.
(c) Plan 4.1 table ("look"), section 8 R3, section 6's held-line row.
(d) Remove "a held line" from 4.4's third row. It belongs to the "may not" row.

### 12. "A page change closes both windows, as today" is half true
(a) 4.6: "opened over the Leave War, without leaving the page (a page change closes both windows, as today)".
(b) A page change closes the file window, but nothing in the code closes the input window on a page change. It is reset only at the end of a session. What actually stops a page change under it is that it keeps the top bar covered. If a page change does happen with both up, the input window stays open over the wrong page.
(c) `ui/pops.ts:243` (`DOCVIEW_NAV`, page scope), against `:198` (`INPEDIT` only in the session reset); D1645.
(d) Write: "(the input window keeps the top bar covered, so no page changes under it; a page change closes the file window, as today)". Or add the input window to the page reset, as a step 3 change with its test.

### 13. A small slip in section 3 about how today's Medical window counts files
(a) Section 3, revised bullet: "The card's number and the pager both count files this browser holds (`docHas`)."
(b) Only the card's number counts files this browser holds. The pager counts every file the record names, on the entries that have at least one held file. The fix 4.7 makes is right, but this sentence misstates today's code.
(c) `ui/MedicalView.tsx:205`–`:206`; `ui/DocViewer.tsx:58`–`:61` (`els` from `rowDocIds`).
(d) "The card's number counts files this browser holds; the pager steps every file the record names on the entries holding at least one."

## Question by question
1. Matches the rulings, with the gaps in 7 and 8 (and 1, which turns D3248 round for a member). Section 12 is missing four choices (finding 8).
2. Contradictions: 4.6's test against D3248 (1). 4.4's held line against 4.1 and R3 (11), now stale with 4.6. Section 10 against the owner's risk rule (10).
3. Code facts wrong: the window-choosing test (1), the marks and the day-joining (5), the schedule puck (6), the page reset (12), the pager's count (13). The rest are right (list below).
4. Holes: a window drawn under the file window (2), a move broken by the return (3), files cut silently from the drag window (4), Upchit cutting a fresh medical (7).

## Checked and found right
- Three sections, each cards; Medically Down and Pending Upchit sorted by crew order, Upchit Complete newest first: `ui/MedicalView.tsx:199`–`:201`, `engine/medical.ts:51`, `:69`, `:87`.
- `medEpisode`: the person's downchits that touch or overlap, his upchits inside, sorted by first day: `engine/medical.ts:115`–`:129`.
- A card with no file still opens the window, which shows "No document on file for this entry": `ui/MedicalView.tsx:213`, `ui/DocViewer.tsx:175`.
- Upchit drawn only on the card's own entry (`up: !!up && x === row`), only for `canEditSched() || isMe(pid)`, press closes the window and opens a new Upchit dated today, nothing returns: `ui/MedicalView.tsx:210`, `ui/DocViewer.tsx:129`, `:134`–`:142`, `:182`.
- Only an admin or the person may file an upchit (members file for others only in the "other" group): `state/perms.ts:337`.
- The input's documents line: `state/changelines.ts:196`. `warLines` at `:240` compares a staying record only for code and state, so a bid's file change writes nothing: `:286`–`:290`. A member's own bid placed writes no line (D263): `:281`–`:284`.
- The input window and the file window are each mounted once for the whole app: `ui/App.tsx:62`. The file window closes on a page change: `ui/pops.ts:243`. Nothing on the Leave War opens Edit input today, since both openers pass `readOnly`: `leavewar/sync.ts:4675`, `:4696`; `ui/DocViewer.tsx:128`–`:129`.
- The drag window's Remarks and Document row, one person only: `leavewar/ui/SelectSheet.tsx:466`. `keepWords`: held files are joined (union) onto every bid of the selection (`setRemarksOn`, run written whole) and every leave approved on the war, a leave filed on the Inputs page skipped, in one command: `:349`–`:375`, `leavewar/state/store.ts:3705`–`:3735`.
- `setLeaveRemarks(row, remarks, person, files, till)` splits one man's part off a shared leave first: `ui/inputedit.tsx:723`–`:731`. `mayEditInput`: admin, only named person or filer: `state/perms.ts:407`–`:418`.
- `MAX_REQ_DOCS` is 20 and the cuts are silent: `leavewar/engine/warrecs.ts:81`, `store.ts:3683`, `sync.ts:1005`.

## The brief this read was given (chat 261, 4 Dec 26) — and what the host did with it

A fresh Opus helper, read-only, told nothing of the reviser's reasoning. It was given: the repo folder; the plan
`raptor-port/docs/superpowers/plans/2026-12-04-doc-one-button-plan.md` with its uncommitted diff as the revision; the
five rulings D3245–D3249 and the earlier ones they touch (D3159, D3160, D3176, D3217, D3156, D3154, D3157, D3216,
D3218, D3240, D3138, D3136, D3048, D966, D967, D263, D1339, D1341, D148, D1645, D1625), each to open as its full row;
the Leave War page's Document-button and viewer lines; and the source files the revision states facts about. Four
questions: (1) does each revised passage say what the five rulings say, and is section 12's list of the reviser's
own choices complete; (2) does anything contradict another ruling or another line of the plan, or leave a line
stale; (3) is each code fact stated true, with file and line for any that is not; (4) does the revision drop a
safeguard or leave a hole, worked through on named cases. Not findings: a fault only in stored demo data (D56), two
tabs overwriting each other until the database, a scheduler who is not an admin (D785), taste. Each finding to give
its place, the concrete failure, the evidence and the exact fix.

The host checked findings 1 to 6, 12 and 13 in the code by its own reads (the callers of the file window, the
stacking levels, the marks' readers, Move's handler, the drag window's leave buttons, the grid's routing, the page
reset) and found each as stated; 7 to 11 are arguments from the plan's own text and the rulings, read and taken.
All 13 went into the plan; its section 12 says where.
