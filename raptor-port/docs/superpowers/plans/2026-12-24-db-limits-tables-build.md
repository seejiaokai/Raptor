# Making and removing the three practice tables: the build order — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**His yes: 24 Dec 26 (D4526); and again the same day to what the shorter version left out: parts 2 to 6 may be built.** They are built in a folder and on a branch of their own (`claude/db-limits-tables-578`, `D:/raptor-work/578/build`), so that his sitting runs only code the four have read. Both lists of the design (1 and 1b) are built and read together; the second runs only after he is asked (D4523). It stands on `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-tables-design.md`.

---

**Rules.** After the accounts' parts 1 to 4. Tests first, in part order; each part goes green by itself. Paths are in `raptor-port/scripts/limits/`. Everything a first look, `bind` or `signin` does stays byte for byte: lines, notes, questions, clocks. Nothing is built before his yes (D4310). His mark is written only after all four readers have read parts 1 to 6 as one change. **Where parts 1 to 6 differ from "Mended after the first two readers", "What is ours, by counting", "Mended after the readers of the counting", "The last round", "The close" or "Astra's first seat", the later part holds.**

### Approved entries

| Part | `limits-guard-live.mjs` | `limits-guard.mjs` |
|---|---|---|
| 1, 5, 6 | none | none |
| 2 | `import ./limits-local.mjs`, `proofHosts` | `mayLook` |
| 3 | `import ./limits-shapes.mjs`, `readPolicy`, `browserSource` | none |
| 4 | both imports, `readPolicy`, `browserSource`, `states`, `settle` (its comment only; the code line stays byte for byte) | `createGuard` / `protect`, `route` |

Any other entry changing means stop: above all `structure`, `hostKind`, `approvedList`, `attach`, `readStates`, `requestStates`, `browserMay`, `leave`, `openProfile`.

### Shapes used throughout
- **`practiceTables`:** deeply frozen, the design's section 1 word for word, each entry with its Microsoft page's title.
- **`tableSteps(publisherId,form)`:** records `{n,method,path,headers,body}`, each body serialised once; eight for `whole`, 26 for `single` (the design's 1b), both from `practiceTables`. `listMark(form)`: the fingerprint of `tableSteps(<a fixed stand-in id>,form)`; his mark's and the journal's `list` hold it.
- **`tableReads`:** the ten new forms, each `{path,slots,strong}`.
- **The journal,** record `tables`: `{list,destination,admin,opened,stages,closed}`, and `removing` (the moment of the last delete) once a removal has sent one. A stage is `{n,state,absentAt,sentAt,open,ids,answer}`, `moments` (the moment of every sending) once it was sent, and `byName` and `told` once something was taken by its name (D4542). States: `not sent`, `sent`, `made`, `refused`. Forward only, but for `sent` back to `not sent` on "absent, 10 minutes on" (`sentAt` is kept), and `refused` to `made` when the name is found after all, only while an earlier sending is still open (D4542).
- **His mark,** `lists.tables`: `{by:'owner',date,until,list,firstLook,relay}`; any other key refuses. `until` governs `make` only, and is at most 6 Feb 27, 23:59:59.999 Singapore time.
- **`look`:** `{word:'tables',part,letter:'A'}`, `part` being `make` or `remove`.
- **Time:** `Date.now()`, as in the accounts' build; tests fix the clock.

### Part 1: the list, the forms, the judging (pure)
- **Touches:** `limits-shapes.mjs` only, new exports at its foot: the four above, and `answerOf(n,status,code)`, `madeId(header)`, `absentIn(answer,name)`, `compareMade(reads,serialRefused)`.
- **Tests, each red because the name is absent:**
  - the list: three tables, 24 columns, the kinds, nothing required, no `If-None-Match`, built twice the same;
  - the second list: 26 steps in the design's order; every column's body the same, byte for byte, as its entry in the first list, and each list names the same 24 columns; the two fingerprints differ, and each changes with any address, header, body or order;
  - every instruction differs from its fixture when any one fact changes;
  - `answerOf`: H5's table, with 404 on step 5 refused and on step 6 not known, in both forms; each busy code not known, in either letter case, any other code or none refused; its own form for a delete, where a 404 is not known;
  - `madeId`: both published forms of a column's answer; no header gives nothing;
  - `absentIn`: true only for a 200 with a `value` list and no further page; a 404, a body without `value`, an unfollowed next page: "not known";
  - `compareMade`: passes without the running number only when told its step was refused; fails on a listed column missing, a wrong kind or length, a date whose behaviour is `UserLocal` under `Format` DateOnly, a link whose delete is not `Restrict`, a wrong ownership; notes an extra column, a flag off, Microsoft's own columns.
- **Traps.** In this file the checker lets only `rows`, `argumentsByName`, `before.pageRows`, `after.pageRows` and `reply.headers` be indexed, and only `descriptions`, `headers`, `grant`, `entry` and those three be enumerated. Use arrays, `Map`, `.at()`, `.find()` and destructuring; never `x[key]` or `Object.keys` on a new name. Never bind `rows`, `descriptions`, `headers`, `grant`, `entry` or `argumentsByName` again.
- **Unchanged, byte for byte:** `rows`, `firstReads`, `vocabulary`, `shape`, `matchRequest`, `documentedReply`, `checkCondition`. A mark hangs on `vocabulary`, and the tests over every row on `rows`.
- **Check:** `limits-live`, `limits-approved` and the guard's own tests.

### Part 2: the journal, his mark, the table, the word
- **Touches.**
  - `limits-local.mjs`: the record key `tables`; `journalMove(journal,n,to,facts,now)`, pure; `madeKinds` also counts a journal that is not closed; `tablesMark(marks,look,now)`.
  - `proofHosts`: for a tables look it checks the mark and keeps journal and ledger out of its answer.
  - `mayLook`: `make` opens with his mark in date, a binding that fits, the accounts' mark gone; `remove` opens with his mark present and a journal standing.
  - The front of `command`: `tables make`, `tables remove`; another form is `ARGUMENTS`. Until parts 5 and 6 an allowed look ends `AWAITS_DESIGN` before any window.
- **Tests, and red today:**
  - `journalMove`, every move and every refused move; "absent" refused under 10 minutes. Absent.
  - With a standing journal `bind` and `signin` answer `ALREADY_MADE`; with a closed one they open. Today they open.
  - `mayLook`, cell by cell, and through `command`: no window, nothing written. No such cells.
  - `remove` still opens with his mark past its `until`, a changed list digest, no binding that fits. No word.
  - Each wrong field of the mark. Ignored.
  - A standing journal of the other form: `make` is `STOPPED NOT_APPROVED`, its note "other list"; `remove` opens. No word.
- **Traps.** Those of the accounts' part 2: the cuts of `command`, new functions above `const parked=`, no `Object.keys(mark)` in `limits-local.mjs`. `tables` never joins `parked`. In `limits-live.mjs` never bind `made`, `steps`, `item`, `rows`, `current`, `prior`: hence `stages`.
- **Unchanged:** `remember`, `abandonLocal` but for its owed line, R2's eight parked words.
- **Check:** the whole folder.

### Part 3: the window's reads
- **Touches.** `readPolicy`: for a tables look, its own list of read names, the forms from `tableReads`, the `Consistency: Strong` header, a next page followed only as the same read with a `$skiptoken`, 45 minutes in all. `browserSource`: one door, `tableRead(name,slots)`.
- **Tests,** a real browser on stand-in servers. Red today: the door is absent; asked through `ask`, every new read is `NOT_ON_READ_LIST`.
  - each listed read passes in its exact form; one changed character, a missing header, an unlisted read: refused unsent;
  - a 404, a 500, a body out of form: "not known", never "absent";
  - a first look, `bind` and `signin` still pass only their own questions, with their own clocks.
- **Traps.** `approvedList` wants exactly `firstReads`: the new names never go there. `proofHosts` reads his marks last.
- **Check:** the window files alone, then the whole folder.

### Part 4: the instruction path and its one new ending
- **Touches.**
  - `readPolicy`: `step(page,n)` for a make, and for a delete by a stage's recorded id. It builds the request itself; demands the next number, nothing unanswered, `WhoAmI` just asked and the admin's, the address the bound database's and of the kind "data" (`hostKind` asked as for a read), the page's request equal whole; "sent" is written before the fetch; `error.code` is taken from a refusal's body for `answerOf`, and kept with the status in the stage's `answer`.
  - `route`: a non-GET in a tables look goes to that check; its ticket carries 5 minutes, a tables read's 60 seconds; a listed instruction sent and not answered is settled as "reading".
  - `protect`: hands the ticket's time limit to the fetch it rebuilds, and nothing else.
  - `states`: a request settled as "reading" is "unanswered", not "uncertain".
  - `browserSource`: the door `tableStep(n)`.
- **Tests,** real browser. A fixed clock does not move Playwright's own limit: `io.stepLimit`, for memory stores only, as `proveLimit` is, and one real answer slower than 30 seconds. Red today: every change is `NOT_ON_READ_LIST`.
  - the eight pass in order, and the 26 of the second list; refused unsent: a changed byte, a wrong order, a repeat, a second while one waits, one past the last, a step of the other list, a delete of an id the journal lacks, any change from another tab;
  - a slow answer passes. Red once `step` is in and before `route` and `protect` change: cut at 30 seconds;
  - a 400 with a busy code: not known; the same 400 without one: refused;
  - an instruction never answered: the next reads pass in the same window. Red once `step` is in and before `states` changes: `REQUEST_UNCERTAIN`;
  - any other request left unanswered still trips; so does a read;
  - in a first look, `bind` and `signin` nothing is "reading" and the fetch keeps 30 seconds.
- **Traps.** `settle` is called with the new word; only its comment is edited. The stop's giving up is followed by the browser's "dropped", which `browserMay` allows: do not touch the table. While the stop waits, the request stays held, never handed.
- **Check:** every window file, twice; then take out each new demand in turn, and a named test must go red.

### Part 5: `tables remove`
- **Touches:** `limits-live.mjs`, the run of the design's section 5; the deletes built by `shape` from today's three rows and sent through part 4's path; the store's lock, the hold and the 15-minute rule, as `make` has them.
- **Tests,** on journals written by hand. Red today: `AWAITS_DESIGN`.
  - from every part-made state of both lists, in `removalOrder`; a doubled name: both;
  - a column sent under 10 minutes ago: no delete before its 10 minutes are up;
  - a refused column, the run cut after its table is deleted: the next run ends `DONE`, in both lists;
  - a busy delete: `STOPPED`; the word again: sent once more;
  - a "sent" step under 10 minutes old: it waits, then settles;
  - a refusal stops; nothing is sent twice in one run; a new run sends again;
  - a thing of our name the journal never sent is never deleted;
  - it opens after a changed user list, a new solution of Microsoft's, his mark's end;
  - each row of the removal's own table of endings;
  - a thing refused as a duplicate because its first sending landed late: found, recorded, removed;
  - `DONE` marks every ledger row removed, closes the journal, and `bind` opens again.
- **Unchanged:** `removeMade`, the parked `remove`.

### Part 6: `tables make`
- **Touches:** `limits-live.mjs`, the run of section 3; the store's lock from the journal's first line to the end, taken only after the window has opened, because the opening takes it itself; the hold on journal and ledger from the same moment.
- **Tests.** Red today: `AWAITS_DESIGN`.
  - a whole good run of each list; the same against the real hold; another writer trips it;
  - step 3 refused whole, then `remove`, his mark for the second list, `make`: `DONE`;
  - a busy answer: `STOPPED`, noted; the word again 10 minutes on: sent once more, made; busy again on that step: back to the agent;
  - the word typed 2 minutes after a lost answer: the window waits, then goes on;
  - one run for each row of section 4's table, with what is on file after;
  - killed at each point, then the word again: nothing there is sent again; a missing ledger row is written first;
  - a stranger's `talon_event`, made between two runs, is never recorded: `STOPPED EXISTS`;
  - a table that appears 5 minutes late; an absent one sent again only 10 minutes on;
  - the last step refused, in both lists: `DONE`, noted;
  - a changed user list: noted, `DONE`;
  - ledger rows: one a thing, each with its id, none before its id.
- **Check:** the whole folder, twice clean; a full rehearsal on stand-ins, make then remove. The host compares the renewed entries with the table above. Then the four readers.

### Stop and ask when
- an approved entry outside the table changes, or `leave` does not admit a tables look as the accounts' part 3 left it;
- a test not named here goes red, or an expected answer would have to change;
- a run lands in no row of section 4;
- a good run needs another server, another read, or a wait the design does not name;
- another new code seems needed;
- a fix fails once;
- anything needs his private file, the test's own folder or a real sign-in.

## As built (part 2, chat 579, 24 Dec 26): what the builder settled

For the four readers. On the branch `claude/db-limits-tables-578`. New test file: `limits-tables-record.test.mjs`.
1. **Codes the design does not name, all existing ones:** `tables remove` with no standing journal is `NOT_MADE_HERE`; with a role, flow or app of the test left, `REMOVAL_NOT_READY`; `tables make` beside the accounts' mark, `NOT_APPROVED`.
2. **"Refused while a role, flow or app exists" (the design's section 5) stands in the one table,** asked before any window, so that no sign-in is spent on it. A row, a build folder or anything else in the ledger does not shut the removal.
3. **A journal that cannot be read right stands:** `bind` and `signin` stay shut, a making is refused as "other list", and the removal opens. Part 5 must stop on it by itself: `journalMove` refuses it (`STATE_MISMATCH`).
4. **`journalMove` has three moves the order does not spell out:** an answer that settles nothing is kept on a sent step (`sent` to `sent`); a step sent once and set back is `made` when its first sending is found; a made step may gain an id, never lose one (a doubled name found later). "Read absent just before" is held to 5 minutes.
5. **Of an answer only its number and Microsoft's code are kept,** the code only in its own form (`0x` and eight digits).
6. **The base values are not kept for a tables run** (point 18 of the accounts' design is theirs alone): his file is held to the pin on file.
7. **`proofHosts` for a tables run holds both marks,** his for the tables and the accounts', so that one coming back in the run stops it.
8. **The note "other list" is written before any window,** by `command`, in the form of a look's note, its stage `start`. No other refusal before a window leaves a note, as today.
9. **For parts 5 and 6:** `proveFirst` asks that nothing is made before it opens a window. For a tables run that must not be asked: its journal stands. The join of the two branches writes it so.

Two lines of part 1 were refused by the text checker, and no standing test had shown it at the time (`frozen`, `foundIn`): rewritten in its allowed form, nothing they answer changed. **After every part ask the checker directly:** `node --import file:///D:/raptor-work/497/host/hook.mjs D:/raptor-work/579/struct.mjs`. Approved entries renewed: the three the table names for part 2. Every new check was taken out in turn (75, and part 1's 31): a test went red each time.

## As built (the join, and part 3, chat 580, 24 Dec 26): what the builder settled

**The join** with the job branch's fixes 5 to 7 (point 9 above): `proveFirst` asks "nothing made" of the accounts' looks only (K14), and his mark for the tables also asks that the marks beside it have come, for a removal too (K2a).

**Part 3.** New test file: `limits-tables-window.test.mjs`, ten tests in a real browser; two plain ones (T2a, T2b) in `limits-tables.test.mjs`.
1. **A making and a removal do not read the same.** A making: today's three questions and all ten new reads. A removal: who is signed in and which environment, and the publisher, solution and table lists only; never the list of users (the design's section 5).
2. **The stop builds each read itself** (`tableRequest`, in `limits-shapes.mjs`); the caller gives a name and, for one table, its name. The page's request must be equal to it whole as it leaves, the `Consistency` header included.
3. **The request is made inside `database`,** because the text checker lets the page ask nowhere else, and `structure` may not change. For a tables read its `request` is only a next page's address, or nothing. Every other name goes on as before.
4. **What comes back:** a whole list, all its pages joined, with 200; of anything else the number alone, which `foundIn` reads as "not known". So a 404, a 429, a 500, no JSON, no list, an error beside a list, a next page of another form, a second page that fails, or more than 21 pages can never say "absent", and none of them stops the run. A 401, a 403 or a redirect still ends it (`ACCOUNT`), the note naming the read.
5. **An answer that never comes still trips the stop** (`REQUEST_UNCERTAIN`, `NO_REPLY`), after today's 30 seconds: part 4 gives a tables read its 60.
6. **45 minutes for all it reads,** counted from the first question; after them `FORM`. The accounts' looks and a first look keep their two.
7. **The door is `tableRead(name,slots)` of `browserSource`.** The program's side (`limits-live.mjs`) does not hand it on yet: parts 5 and 6 do.

Approved entries renewed: the three the table names for part 3. Every new check was taken out in turn (`D:/raptor-work/580/mutants3.mjs`): 34, and a named test went red each time.

## As built (parts 4 to 6, the rehearsal and its mend, chat 580, 24 Dec 26): what the builders settled

**Part 4, the instruction path.** New: `limits-tables-step-window` and `limits-tables-step-slow-window`.
1. The door is `tableStep`: a make of the list in his mark, or a delete by an id the journal holds. "Sent" is written after every check and just before the page is asked; the journal is compared once more as the request leaves (`FIRST_LOOK_CHANGED`).
2. An instruction has 5 minutes for its answer, a tables read 60 seconds; `WhoAmI` keeps its 30.
3. Codes: unsent at the wire `FAILED REQUEST`; a wrong or repeated order `REQUEST`; a wrong step `STATE_MISMATCH`; an id not recorded `TARGET`; not the admin `ACCOUNT`; past 45 minutes `FORM`; the window closed before sending `INTERRUPTED`; closed while an instruction is out, `{status:undefined}`, and the next read ends the run.
4. **The stop does not hold the order of the deletes, nor the 15-minute rule: the run does.**
5. The window's closed list of doors (`limits-guard.test.mjs`, 6a9) names `tableRead` and `tableStep`: his yes, D4526.

**Parts 5 and 6, `tables remove` and `tables make`.** New: the `limits-tables-run…` files. Program: `limits-live.mjs`, `limits-local.mjs`.
1. Codes the design does not name: under 15 minutes `STOPPED INTERRUPTED`; an answer not known, or busy once `STOPPED SENT_UNCONFIRMED`; busy twice `STOPPED ROUTE_NO_SWITCH`; a busy delete `STOPPED REMOVAL_INTERRUPTED`; a read not known `STOPPED FORM`; a made thing that is gone `FAILED TABLE_MISMATCH`, nothing sent.
2. Refused, and there, on a first sending: not taken as ours, nor by a later `tables remove`, however long after (as first built it was, whenever the thing appeared).
3. A 204 that names no id: the list's id is taken, by its name alone (D4542). The removal closes the journal last. The lock is held until the window has closed.
4. An allowed tables word no longer ends `AWAITS_DESIGN` before a window: it opens one, for A, nothing written before it (`limits-tables-record`, K6, K8 to K10 changed so).
5. Nothing blocks a third `tables make` after "busy twice": that rests on the agent. He sees nothing on screen during a long wait.

**The full rehearsal,** `limits-tables-rehearsal-window`: make, remove and make again, in a real browser on made-up servers. It found one fault, mended: when the stop trips, the command now waits for the closing the stop began, 30 seconds at most, before it ends and lets the lock go (`fail` keeps it, `keepProfile` waits; `limits-closing`). **Left for the readers to judge:** a stop that trips while the window is still opening closes it in `openProfile`, which has the same gap; and if only the reads' own tab is closed while an instruction is never answered, the command waits its full 5 minutes (H8).

**The tables' set names** (`talon_days`, `talon_items`, `talon_events`) are named by us when a table is made and read back ("set name"): Microsoft makes the plural itself otherwise, and says not to rely on how. P18 in `limits-tables-run-make` used to end `DONE` with a strange set name; it now expects `TABLE_MISMATCH`.

**Run on all of it:** the whole folder, 24 Dec, 168 files: every one clean but P18, corrected after. Take-outs: 72 (part 4), 119 (parts 5 and 6), 11 and 3 (the rehearsal and its mend), each seen red but two of part 4's, which the whole match of the request catches. Owed: `docs/file-map.md` names none of the new test files yet, because this folder does not hold it: with the bringing in of `main`.

## Mended after the first two readers (chat 580, 24 Dec 26, his yes: D4538)

The findings, with their proofs: `D:/raptor-work/580/reads/tables/out/security.md` (S1, E1) and `fable.md` (F1, F2, F4, F5).
1. **Only what is ours is recorded, built on or deleted (S1, F2).** Which that is, was decided anew after the next two readers: "What is ours, by counting", below. A thing under our name that is not ours is left, and the note says "there, and not ours" with its step; so the removal now reads all five names, those never sent too.
2. **A making is refused only by an answer with Microsoft's own code** (`0x` and eight digits). A bare 400, 403, 404, 405 or 412 leaves the step "sent". A delete is judged by its number as before; its list is read again before anything is said of it (so for a refusal too since D4542).
3. **Nothing leaves a stop that has tripped (F1).** The door asks before "sent" is written; the route holds a listed step once the trip is marked or the stop's line is lost with its tab still there. Reads and sign-ins are as they were. Approved entries renewed: `browserSource` and `createGuard / route`, no other.
4. **His approvals and his file are looked at once more after the window has closed (E1, F4),** before a removal closes its journal and before `DONE`: `STOPPED FIRST_LOOK_CHANGED`. The same word again ends `DONE` and sends nothing twice.
5. **A step with an earlier sending open and now refused stays "sent", with that answer, until its name is read (F5).** Not known: `STOPPED FORM`; the next making finds it made, or, 10 minutes on, refused. It is never sent again (D4100).

**Tests.** Each finding's proof stands in the `limits-tables…` files, red before its mend; 40 take-outs, each seen red. What a standing test used to say and says now: a making refused with no code was "refused", and is "not known" (T3, S11, P6); a second thing beside an id on record was recorded and deleted, and is left and told (R3, R3a, P10); a step refused at its only sending was cleared with what stood there, and is not (R7, R17). P10, R7, R17 and J7 changed again with D4542, below.

**What stays open.**
- The window's note can say `OK` while the line gives the reason, if the stop trips during the closing, as with `bind` and `signin` (F3). The run's own note then ends with "not done" (D4542).
- The two gaps of the rehearsal above, left as they are: a trip while the window is opening, and the full 5 minutes when only the reads' tab is closed.

## What is ours, by counting (D4542)

Chat 580, 25 Dec 26, his yes. The findings: `D:/raptor-work/580/reads/tables-fix/out/security.md` (A, B) and `fable.md` (F-A, Q1 to Q3). The design as tried: `D:/raptor-work/580/ours-design/design.md`. The rule and every case: the design's section 2b.

**What changed.** Files: `limits-shapes.mjs`, `limits-local.mjs`, `limits-live.mjs`. The safety stop is byte for byte as it was, and no approved entry changed.
1. **Each sending is counted** (A, F-A): `open` in the journal, by `journalMove` alone, which also refuses to take more by a name than are open. `again` is gone. A journal without `open` is refused (`STATE_MISMATCH`); none is on file, as nothing has run on his account (the host makes sure of that before the first run).
2. **The id in an answer is kept at once,** so the next run waits for that thing and never sends it again.
3. **The removal stops before it deletes anything it knows by its name alone,** says "by its name alone" for each such step, and goes on when the word is typed again. When "he was told" is saved: "Mended after the readers of the counting", 1.
4. **A refused delete is judged like a busy one** (B): its list is read once first.
5. **Nothing leaves once his sign-in tab is closed** (Q1): the run asks `alive` before each instruction, not only while it waits.
6. **"not done"** ends the run's own note if the run stops after the window's note said `OK` (F3, Q3).
7. **Found on the way:** `tables make` after a removal had begun, with a column or link still "sent", stopped with `FORM` for ever. It now says "gone" (`FAILED TABLE_MISMATCH`). (Since "The close": once a removal has sent a delete, `tables make` is refused before that.)
8. **No exception for a solution refused at its only sending that holds our publisher** (Q2): not ours, told, and cleared by the steps below (the agent's reading).

**Tests.** New: `limits-tables-ours` (O1 to O13; the readers' proofs are in it: P1 and P1b in O1, P2 in O9, F-A in O3) and `limits-tables-histories` (500 made-up histories from fixed seeds, 0 wrong; and its judge seen red with three parts of the rule taken out).

| Standing test | Said | Says now, and why |
|---|---|---|
| J1, J3 to J8, M1 | `again`; two ids with one answer; the old answer kept at a new sending | `open`; an answer names one; more than are open is refused; a new sending has no answer yet |
| P6a, P9a, R7, R17 | what came after an unclear answer is deleted at the first word | he is told first, and the second word deletes it (rule, point 2) |
| P10 | "two things"; two there for one open sending are both recorded; `id:null` stood for an answer without an id | also "sent without a clear answer"; those two are not taken (row 11); `id:''`, because the stand-in put the real id back for `null` |
| P17 | after a 204 the step is "sent" | "made": its answer named it |
| R3a | "there, and not ours", "delete refused" | first "on record, and not there" |
| H3, H4 | the note begins with what was read back | first "sent without a clear answer" |
| P20 | over 90 points to be killed at | over 80: an answer and its id are one save, not two |
| P21, W1 | journals by hand | the same, with `open` |

**How it was tried,** on the finished program: 6,000 fresh histories, 0 wrong; 31 parts of the rule and its words taken out one at a time, each seen red (`D:/raptor-work/580/ours-build-work/cuts.mjs`); the 15 new tests and every changed one that asks for another answer red on the program before (J6, P20, P21 and W1 only had their journals or a count changed, and were green on both). Nothing was tried on Microsoft's side: an answer's id in another form than the list's would end in row 7, with ours called not ours.

**The unsteady test,** `astra1-look-436`, test 4 ("a refusal without a shape still counts"), counted 2 now and then. The second refused request was the made-up page's own: it asks for its environment as it loads, the stop refuses that, and on a busy PC the refusal came only once the look had begun. The test now waits for it before it looks; what it asks is unchanged. Nothing of the program was at fault.

**The big run,** on this PC through the lock, six side by side; each prints one line, and exits 1 if a history was wrong:
```
for i in 0 1 2 3 4 5; do node --import file:///D:/raptor-work/497/host/hook.mjs raptor-port/scripts/limits/limits-tables-histories.test.mjs $((<first seed>+i*1000)) 1000 & done; wait
```

**By hand: the look, and the cases that end there.** On Microsoft's page make.powerapps.com, signed in as the test admin, in the test environment. The names: the tables `talon_day`, `talon_item`, `talon_event`; the folder `talon_practice`, shown as "Talon practice"; the name tag `talon_publisher`. Where each stands: "The steps", below.
- **A removal ended with no line** (no `DONE`, `STOPPED` or `FAILED`). Before any tables word the agent reads the journal (`journal/tables.json` in the test's private folder). Any step with `told` true that he and the agent have not yet looked at together gets the look first (the agent's rule).
- **Before every `tables remove` while any of our three tables may still stand, and before one is deleted by hand (the agent's rule):** the links to our three tables. He opens **Relationships** of the day, the item and the event table (step 2). Only our two links, `talon_item_day` and `talon_event_day`, and Microsoft's own may stand there. If another's stands there, or one that the agent cannot place, nothing is deleted, no tables word is typed, and he is told; its maker takes the link off first. No maker found, or the maker will not: the agent stops and puts it to him.
- **He was told "by its name alone" (`STOPPED SENT_UNCONFIRMED` of a removal).** No page of Microsoft's is known that shows who made a table. So the agent sets what can be seen (steps 3 and 4) beside the journal: `moments` holds the moment of every sending of that step, and any of them may be the one that made it, except one that its run's note calls "refused": that one made nothing. Nor did a last sending whose answer in the journal has one of the six codes "Cannot start the requested operation" (the design, section 2); an earlier "busy" one may have. An id in `ids` but not in `byName` was made by the last sending, which made nothing else. Made within minutes after one of them, and for the folder and the name tag by the test admin: ours, and he types `tables remove` again. Made at no such moment, or by somebody else: another's, and its maker takes it away first. If it stays unclear, the agent says so, the word is not typed, and he decides (the agent's reading).
- **After a look that says "another's", no tables word is typed, for any reason, until that thing is gone (the agent's rule).** He counts as told, so the next `tables remove` deletes it, and a `tables make` builds on it. While it stays, the journal stays open and `bind` and `signin` stay shut. Once it is gone, `tables remove` ends `DONE`. No maker found, or the maker will not: the agent stops and puts it to him.
- **"There, and more than was sent" (`FAILED TARGET`).** The same look at each of them. The one that is not ours is cleared by its maker; if nobody can tell, he decides which goes (the agent's reading). `tables remove` then stops once more, "by its name alone", for the one left, unless he was told of it before; the word again deletes it. If the thing on record was the one cleared and another now stands there (the design, 2b, row 13), the program never takes that one: every word ends `FAILED TARGET`. If the look says it is ours, it is cleared by hand too (steps 5 to 7), then `tables remove`; if another's, its maker takes it away.
- **"There, and not ours", with "delete refused" after it.** The other's thing holds ours. Its maker takes it away, or he does if it proves to be the test's own. Then `tables remove` again.
- **`STOPPED EXISTS` after a removal that ended `DONE`.** Its last note says whether something might still come ("sent without a clear answer", "on record, and not there") or stood there already ("there, and not ours"). The same look. Ours is deleted by hand (steps 5 to 7), because its journal is closed; then `tables make`. Another's: its maker takes it away; until then no `tables make`.
- **Microsoft keeps refusing a delete, or the program cannot run.** Only what is ours: the thing's own id (steps 3 and 4) must be among that step's `ids`. One in `byName`, or one not on record whose step has a sending `open`, goes only if its look says it is ours. Anything else stays. Then steps 5 to 7. Step 8 only when the program runs again; until then the journal stays open, and `bind` and `signin` stay shut.
- Nobody makes anything under these names by hand while the journal is open (the agent's reading, in D4542).
- **Before the first `tables make`: the harmless look (the agent's rule).** The agent has him open two addresses, typed as in step 3, in the private window of step 1, signed in as the test admin. They only read; **not tried**. `<url>` is here the database's address in the test's private file, because no journal stands yet.
  1. `<url>/api/data/v9.2/publishers?$select=uniquename,customizationprefix`: every row must show `customizationprefix`.
  2. `<url>/api/data/v9.2/EntityDefinitions(LogicalName='account')/Attributes/Microsoft.Dynamics.CRM.StringAttributeMetadata?$select=LogicalName,MaxLength,AutoNumberFormat`: every row must show `MaxLength` and `AutoNumberFormat`.

  `null` or empty counts as shown. If one row does not show it, no tables word is typed: back to the agent, and the check is corrected first. It costs one sign-in on Microsoft's page and a few minutes (a guess), and saves him the one that a `tables make` ending in `FORM` would cost.

**The steps.** He clicks, and the agent names each page (the agent's reading). Nothing of this was tried: it is what Microsoft's pages said on 25 Dec 26. They are on learn.microsoft.com, under `/en-us/power-apps/maker/data-platform/` unless given otherwise.
1. Open make.powerapps.com in a private window (the agent's advice, so that his work account stays out of it) and sign in as the test admin. The environment named at the top must be the test one.
2. **Find a table:** left menu, **Tables**, then the tab **Custom**; **Recommended** shows Microsoft's own tables only (`create-edit-entities-portal`). Or **Solutions**, open "Talon practice", **Objects** (`solutions-area`). **Its links:** open the table, **Relationships** (`create-edit-1n-relationships-portal`).
3. **When a table was made:** the lists show only "Last modified" (`solutions-area`), and changes of a table's definition are not audited (`/en-us/power-platform/admin/manage-dataverse-auditing`). The definition itself holds `CreatedOn`, and nothing of who made it (`/en-us/power-apps/developer/data-platform/webapi/reference/entitymetadata`). An address typed in the browser can show it (`/en-us/power-apps/developer/data-platform/webapi/web-api-service-documents`). He types it in the same window; it only reads; **not tried**. `<url>` is the journal's `destination.url`. For a table, with its own name in it: `<url>/api/data/v9.2/EntityDefinitions(LogicalName='talon_day')?$select=LogicalName,CreatedOn,MetadataId`. The agent sets the id beside the journal's `ids`. Times are UTC, as in `moments`; Singapore is 8 hours on. **The agent who types the words tells him of these addresses before the first `tables make`:** they are not the page he was told of.
4. **When the folder was made:** **Solutions**, open it, **Overview**: the day it was created and its publisher, not who (`solutions-area`). **The name tag:** no page found. The database keeps who made it and when for both (`/en-us/power-apps/developer/data-platform/reference/entities/solution` and `publisher`), to be read as in step 3, **not tried** either. Folder: `<url>/api/data/v9.2/solutions?$filter=uniquename eq 'talon_practice'&$select=solutionid,createdon,_createdby_value`. Name tag: `<url>/api/data/v9.2/publishers?$filter=uniquename eq 'talon_publisher'&$select=publisherid,createdon,_createdby_value`. The id goes beside the journal's `ids`, the maker beside its `admin`.
5. **Delete the tables first:** item, event, day. **Solutions**, open "Talon practice", select the table, **Remove**, **Delete from this environment**, **Delete**; never **Remove from this solution**, which leaves the table standing (`data-platform-delete-entity`). Or **Tables**, select it, **Delete** (`create-edit-entities-portal`). It cannot be undone. No page asks for item and event before day; keep that order all the same. If Microsoft refuses, something still uses the table: stop. The agent finds what (`view-component-dependencies`); if it is another's, its maker takes it off. Nothing of another's is removed to get past it.
6. **Then the folder:** **Solutions**, select it without opening it, **Delete** (`create-solution`). That does not delete its tables, so step 5 comes first.
7. **The name tag last:** Microsoft refuses it while a solution uses it (the solution's page, step 4: `publisher_solution`, Delete `Restrict`). No page found that says where one is listed or deleted, only **New publisher** and a solution's **Settings** (`create-solution`). Microsoft's only written way is an instruction, which the program alone sends (`tables remove`); nobody sends it by hand. If the agent finds no place on the page, the name tag stays and he is told. Then a case that needs a name tag cleared by hand has no known way on: the agent stops and puts it to him. While the journal is open, `bind` and `signin` stay shut.
8. If the journal is still open and the program runs, `tables remove` once more: it says "on record, and not there" and closes it (by the program, not by a page of Microsoft's).

## What he is asked and told before the first `tables make`

The agent who types the words puts all of it to him, in these plain words. `tables make` waits for his answer to the first point.

**He decides:**
1. Deleting our three tables may also take a column, and what stood in it, off somebody else's table that links to one of ours, and rows with it. He was told that nothing the test did not make is changed. **May we delete our tables all the same?** (His answer to Question 3 of the morning page of 25 Dec 26 is the answer to this.) **A (recommended):** yes, and we look for such links by hand before each removal; a link made after the look, or misread, could still be harmed. **B:** no; the program must look for links itself, which changes the safety stop and needs its own yes (D4310). All four readers read that change, and the tables are not made until then.

**He is told:**
2. Each time `tables remove` is typed while one of the three tables may still stand, it costs an extra sign-in on Microsoft's page and a few minutes, for that look, even when nothing is wrong.
3. He was told that Microsoft's page would show who made a table. We know of no page that does. We compare times, using addresses he types that nobody has tried. If it stays unclear, he decides.
4. A removal can stop halfway. What is gone stays gone, and going on may cost one more sign-in, or two with that look. Once it has asked Microsoft to delete anything, nothing more can be made until a removal has ended with `DONE`: typed before that, `tables make` only answers `STOPPED REMOVAL_INTERRUPTED`, and opens no window. So everything is then removed first and made anew, even if Microsoft refused that delete.
5. If we have looked at something together and it is another's, or if another's thing holds ours, everything waits, the accounts' sign-ins too, until its maker removes it. (Another's thing that the program itself can tell apart is left alone, and he is told; only a new making waits for it.) If there is no maker, it comes back to him; he has no command to say "not ours".
6. He was told he could clear up to five things by hand. For the name tag we know no way, so it may stay. While it stays, the accounts' sign-ins and any new making stay shut, and it comes back to him. Deleting by hand cannot be undone.
7. If a run ends with no line, nobody types a tables word until the agent has looked. The screen can stay silent for 10 minutes or more; he leaves the window open.
8. From the first `tables make` until a removal has ended `DONE`, also while no table stands yet, he makes nothing under their names; and (the agent's advice) he adds no link, column or form to them.
9. Before the first `tables make` he opens two addresses, signed in as the test admin. They only read, and nobody has tried them. They show whether Microsoft's answers hold two things that the program must be told. If not, the program is corrected before he types anything. One sign-in on Microsoft's page and a few minutes ("By hand", the harmless look).

**True first:** his three accounts are checked; all four readers, Astra itself in its own two seats, have read this program, and Astra has read that check (D4531, D4537); every smaller fault left has been shown to him and rechecked (D4310). **No reason to wait, only a reminder:** he extends the test environment, once, from about 31 Dec, or it ends about 7 Jan.

## Mended after the readers of the counting (chat 592, 25 Dec 26)

The findings: `D:/raptor-work/580/reads/tables-ours/out/` (`security.md`, `fable.md`, `papers.md`). Both code readers call the rule right, and it is unchanged. Program: `limits-live.mjs`, `limits-local.mjs`, `limits-shapes.mjs`. The safety stop's files are byte for byte as they were, and no approved entry changed.
1. **"He was told" counts only once the run has stopped with that line** (security F1, Fable F1). It was saved step by step before the window closed. A cut there, a failed save or a trip of the stop left it on file though no line had said it, and the next word could delete another's thing. Now the run hands one mark for all the steps to the command (`told`, in the security reader's form), which saves it as its last act: after the window has closed, under the lock, only if `SENT_UNCONFIRMED` leads the line. If that save fails he is told once more. Fable's form, the mark carried by the refusal itself, is as short, but it is lost when the refusal is rewritten because the window closed at that moment: he would then be stopped again for a line he had seen. **What stays possible:** a cut between that save and the line being printed, a moment later. The next `tables remove` then deletes though he saw no line. Nothing closes in between any more. So after a removal that ended with no line at all: "By hand", first case.
2. **A thing on record that no list ever showed is named by every removal until `DONE`, that one too** (security F2). How the program knows it: "The last round", 1.
3. **The journal keeps the moment of every sending** (security F3, Fable Q1): `moments`, by `journalMove` alone.
4. **The last step, refused with an earlier sending of it open, is looked at once more at the comparison** (Fable Q2): the design's section 2b, "Steps 6 and on".
5. **Five more codes count as "busy", none of which closes a sending** (security B): `0x80071151`, `0x8004F077`, `0x80090447`, `0x80048563`, `0x80048543`. Microsoft's page of error codes was searched by keyword on 25 Dec 26 (4,478 rows), not read row by row (`/en-us/power-apps/developer/data-platform/reference/web-service-error-codes`). `0x80071155` is left out: it speaks of an import job's number, and we send none. What the list cannot know: the design, section 2.
6. **Not changed:** a link from another's table to one of ours (the design, section 2b, after note ¹). It is looked for by hand.

**Tests.** New in `limits-tables-ours`: O14 (S1), O15 (S1b, S1c, F1b, and every cut and every failed save of such a run), O16 (S2), O17 (S3), O18 (Fable Q2), O19 (the codes). Each is red on the program before this mend, for its own reason. The histories now also meet saves that fail, a window closed during a read, a removal whose power goes, and the second list (one in ten); U2 takes out five parts of the rule, not three. Both together take about 13 seconds.

| Standing test | Said | Says now, and why |
|---|---|---|
| O5, last case | a second thing on record, cleared by hand, is named by the run that marks its row and not again | with nothing sent after that step, no list is known to have shown it: it is named again. With a later step sent: as before |
| O7 | any word written by a killed run counted as "told" | only a run that ended with that line. At the very last point, the mark's own save, he counts as told though no line came: the one gap of point 1 |
| J1, J7 | a sending keeps its last moment | also `moments` |
| M1 | – | `moments` that are no list, hold something else, or do not end with the last sending are refused |
| T3 | seven busy codes; `0x80071151` a refusal | twelve; `0x80071155` stands in its place as a refusal |
| U1, U2 | a killed run's note counted as "told"; a word of any earlier run was enough at `DONE`; "gone" was untrue also where no answer had named the thing | only a run that ended with that line; a word of that very run; "gone" is untrue only of a thing that an answer named, as the judge's own words said (it had called one true "gone" untrue, seed 102906) |

**How it was tried:** 6,000 fresh histories (seeds 200001 to 206000), 0 wrong; 51 parts of the rule, its words and this mend taken out one at a time, each seen red (`D:/raptor-work/592/tables-mend/cuts.mjs`). Nothing was tried on Microsoft's side.

## The last round (chat 592, 25 Dec 26)

The findings: `D:/raptor-work/592/reads/tables-mend/out/` (`security.md`, `fable.md`, `papers.md`). Both code readers call the rule and the design right; both are unchanged. Program: `limits-live.mjs`, `limits-shapes.mjs`. The safety stop's files are byte for byte as they were, and no approved entry changed.
1. **"On record, and not there" follows from one plain fact: a list has shown this thing** (security S1, Fable A). It stands in the thing's ledger row (`shown`) from the moment any list that is read for a name shows it, in a making and a removal alike. A row whose thing shows is no longer `removed`. So the word is said of what is not there, but not of what this run deleted, nor of a row already marked `removed` whose thing a list had shown. The three states that were worked out from each other are gone (`unseen`, a later step sent, taken by its name). And the word is said before the row is saved, so a cut or a failed save in between only says it once more.
2. **At the comparison "not known" is never "absent"** (security S2): the list of tables, and each table's columns and links, must be well formed, or the run ends `STOPPED FORM`. The reader's own line held it for the running number's column alone.
3. **`tables make` asks once more whether the accounts' mark is gone, with its last question before the window** (security S3): `STOPPED FIRST_LOOK_CHANGED`, no window, no sign-in. The reader's line asked it after the sign-in.
4. **One more busy code,** `0x80090446`, which closes no sending (`papers.md`, row 11).
5. **By hand, new:** the look for links before every removal that deletes a table; the first case (no line); the addresses, not tried.

**Tests.** New in `limits-tables-ours`: O20 (security SM1, and the other ways a list can have shown a thing), O21 (Fable A, at every cut and every failed save), O22 (SM2, and the other lists), O23 (SM4). Each is red on the program before, for its own reason. The histories' judge now also sees a word said once too often ("named as if it might still land") and one that no run ever said; a shaky removal's deletes now go wrong too; U2 takes out seven parts of the rule, not five.

| Standing test | Said | Says now, and why |
|---|---|---|
| O5, last case | two on record, a later step sent: named once; none sent: named again | a row that says `shown`: named once; one that does not: named again, whether a later step was sent or not: that no longer decides it. Four cases, not two |
| T3, O19 | twelve busy codes; six of them close no sending | thirteen, with `0x80090446`; seven |
| P1 and every making's test that asks for the five rows; H1 to H5 | a row holds its kind, id, name and operation | also `shown` |
| R20 | a row of another kind with the same id is not marked `removed` | it is unchanged, whole |
| U2 | `unseen` taken out | the same rule in its new words, from a seed found anew: one more code changes every draw |

**How it was tried:** 6,000 fresh histories (seeds 310001 to 316000), 0 wrong. The 6,000 before them (300001 to 306000) had one wrong, seed 301217, by the stand-in's own fault: a link made while a slow delete of its table was still under way outlived that table and held the day for ever. In the stand-in a link now goes with its table; the same 6,000 again, 0 wrong. The taught judge on the program before, given only the new code: of 12,000 histories 42 wrong, 25 with a word said once too often and 19 with one never said. 24 checks taken out one at a time, each seen red (`D:/raptor-work/592/tables-last/cuts.mjs`). Nothing was tried on Microsoft's side.

## The close (chat 592, 25 Dec 26)

The findings: `D:/raptor-work/592/reads/tables-last/out/` (`fable.md`, `papers.md`). The rule of what is ours, and `shown`, are unchanged. Program: `limits-live.mjs` alone; the safety stop's files are byte for byte as they were, and no approved entry changed.
1. **Once a removal has sent a delete, nothing is made until a removal has ended `DONE`** (Fable A): the design, section 5. The reader's way was a mark in each thing's ledger row. It stands in the journal instead (`removing`), because the journal is what a removal's `DONE` closes and what a new making opens afresh: no row has to be matched, and no old mark can bind.
2. **Only the row of a thing that the open journal has on record is marked `shown` or loses `removed`** (Fable B).
3. **By hand:** the ten changes of `papers.md`, and the list for him, above.

**Tests.** New in `limits-tables-ours`: O24 (F1 and F2, every way a delete can end, both lists), O24a (every cut and every failed save of a removal), O24b (a removal that sent nothing shuts nothing; the run asks its journal itself), O25 (F3). Each is red on the program before, for its own reason; Fable's own control of F1 ("gone 4") now ends in the refusal too. The histories' judge now also sees something made, or a making's `DONE`, after a removal had asked for a delete, and a `DONE` on a thing that is about to vanish; U2 takes the run's own question out for both.

| Standing test | Said | Says now, and why |
|---|---|---|
| R16 | a delete that the stop itself refuses leaves the journal as it was | as it was, but for `removing`: that is saved before the stop is asked, because after a cut nobody could tell |
| R23 | killed at any point, the next removal ends `DONE` | killed right after its last act, the closing of the journal, nothing is left to clear: `NOT_MADE_HERE`. The program did so before; the test had never cut there |
| H1, H2 | the closed journal is the making's own | also `removing`, later than the last sending and not later than the closing |
| H6 | after a busy delete the journal is as it was | the same, and `removing` |

**How it was tried:** 6,000 fresh histories (seeds 410001 to 416000), 0 wrong. The taught judge on the program before: seed 301217 shows all three kinds, and of 6,000 histories (301001 to 307000) 87 are wrong. 16 checks taken out one at a time, each seen red (`D:/raptor-work/592/tables-close/cuts.mjs`). Nothing was tried on Microsoft's side.

## Astra's first seat (chat 592, 25 Dec 26)

The findings: `D:/raptor-work/592/reads/astra-b40fcbb6ad/tables/out/astra1.md`, "hold for correction"; the host ran its proof. Program: `limits-live.mjs` and `limits-shapes.mjs`. The safety stop's files are byte for byte as they were, and no approved entry changed. What is ours, `shown` and `removing` are unchanged.
1. **The one cause of its first finding:** a making looked for a thing by its id only on that thing's own turn; on every other list it went by the name, or did not look. **The one rule:** everything on record stands there by its own id, alone, on every list that a making reads (the design, section 2b, "How a making knows its things"). It takes away: the comparison's own search by names, its own "not known", the separate "gone" of a made step and of a sent one's table.
2. **New readings, nine in the first list and 45 in the second:** the folder before each step from 3 on, and the tables before each column or link. Without them the rule cannot cure the finding: the lists of links and columns do not show whose table it is, so a table replaced after its last list still got our link, and the run stopped only at the comparison.
3. **A publisher whose prefix the first answer leaves out, or gives as no text, is "not known"** (2). `null` and empty text mean that it has none: Microsoft's own publisher may be so, and a stricter check would then shut `tables make` for good. Not tried.
4. **The four typed lists say what is compared, or the run ends `STOPPED FORM`** (3).
5. **The change log is written down for each column too, and never called off when it is not known** (4): the note's `audit`.
6. **"Not done" also after a trip that comes just as `OK` is saved** (5).
7. **What changes while it closes:** no reading was moved. The last word, and why nothing after it does harm: the design, section 3, step 8.

**Tests.** New in `limits-tables-ours`: O26 (each thing on record replaced, taken away or doubled after any reading; every fifth way of the first list and every 101st of the second; all of the first were tried once), O27 (a list a little behind), O28 to O31. Each is red on the program before, for its own reason. The histories now also have somebody replace or take away a thing of ours in mid-making; the judge asks of all steps, not five; U2 takes out three parts more.

| Standing test | Said | Says now, and why |
|---|---|---|
| P15 | a making reads 40 lists | 49: point 2 |
| H1, H2 | before a step only its own list is read, then who is signed in | first the folder's list, and the tables' for a column or a link: point 2 |
| P18 | the running number, or a table, that the comparison's list lacks: "talon_event talon_serial missing", "talon_item missing" | "gone 8", "gone 4", 10 minutes after its sending: both are on record. The code is the same |
| T6 | a list that was not read: "talon_day unread", a difference | `FORM`: not known is no difference |
| T6, no value of an answer in the words | a length given as text is a wrong length | the text stands in a number's format: a length that is no number is now `FORM` |
| `standin2-alarm-528-window` | its race was left to a busy PC | made on purpose: the stop's answers to the page's files are held back, for the old stop and the built one alike |

**The alarm test.** In every green run before, nothing had got past the built stop, so its claim had never been tried. Made on purpose, the race takes files out past the old stop; the built stop gets them too, in every run, and its hold (D4382) refuses them: nothing leaves. The browser never announces those files, so the alarm that listens would not hear them: with the hold taken away in a scratch copy, up to 20 files left and the run said `DONE`. So the hold alone keeps them in. The alarm's own claim is now tried in six runs with a file that the browser announces and that is let past the stop: it trips every time.

**How it was tried:** 6,000 fresh histories (seeds 530001 to 536000), 0 wrong; the same on the program before, under today's judge: 7 times something built on another's thing, 5 times `DONE` on one, and in about 30 of 100 it had not looked just before. 27 parts taken out one at a time, each seen red (`D:/raptor-work/592/tables-astra/cuts.mjs`). Nothing was tried on Microsoft's side.

## The reader of that cure (chat 592, 25 Dec 26)

The findings: `D:/raptor-work/592/reads/tables-astra-fix/report.md`, no serious one: three smaller, one for judgment, four paper lines. Program: `limits-live.mjs` and `limits-shapes.mjs`. The safety stop's files are byte for byte as they were, and no approved entry changed. What is ours, `shown` and `removing` are unchanged.
1. **A column under the refused running number is left out of the comparison** (1): told, left, and the making ends `DONE`. One taken by its name, after an earlier sending, is compared as before.
2. **What an answer leaves out is "not known" in the other lists too** (2): a table's ownership and set name, a column's kind, a link's tables, column and delete rule.
3. **The run's note says what was not known** (3), each word once: "publisher prefix not known"; and of the comparison "ownership", "set name", "kind", "link", "length", "format", "range", "behaviour", and "text columns", "long columns", "whole columns" or "date columns" (that list has a row without a name, or does not hold a column of ours once), each with "not known". All that are met in one run, so that he does not sign in for each. It is the run's own note, because the words of the window's note stand in the safety stop. A list that did not come whole, or has a row without its id or name, has no word.
4. **"Gone" only after two readings in a row** (4), some 15 seconds apart. The wait of 10 minutes is as it was. **The same for a removal** (the builder's doubt, the host's word): one slip on the list of publishers had it end `DONE` with the name tag still there. One place holds it for both runs (`absent`): the first look, after a delete, the last look. And a thing that lands after its turn has another (the design, section 5): found by the histories, and likelier now that a removal takes longer.
5. **By hand, new:** the harmless look before the first `tables make`; point 9 of the list for him.

**Tests.** New in `limits-tables-ours`: O32 (1), O33 (2), O34 (3), O35 (4: every reading of the first list, every fourth of the second); in `limits-tables` two of T6. Each is red on the program before, for its own reason. In the histories one reading in 50 of a making now lacks what is on record; the judge asks of "gone" two readings in a row; U2 takes that out too. For the removal: O36 (one slip at every reading of nine kinds of removal changes nothing) O37 (nothing on file before the second reading; what it costs) and O38 (landed after its turn); the histories let one reading in 50 of a removal slip too, and U2 takes its rule out.

| Standing test | Said | Says now, and why |
|---|---|---|
| R4, R9a | a removal with nothing to wait for waits 0 times | 5 and 2 times: once after each delete, for the second reading |
| R25 | shown again by the second reading after its delete: `FAILED REMOVAL_INTERRUPTED` | that one only waits on, `DONE`; shown again after two that lacked it: as before |
| H1, H2 | after a delete its list twice | three times: two that lack it, and the last look |
| O29 | `FORM`, and no word of it in the note | the same, and the one fixed word: point 3 |
| U1, U2 | "gone" is true if the last reading lacked the name | only if the one before it, 15 seconds earlier or more, lacked it too: point 4. "On record, and not there" and a removal's `DONE` likewise |

**How it was tried:** 6,000 fresh histories (seeds 630001 to 636000), 0 wrong; under the same judge the program before said "gone" after one reading in 128 of the first 1,000. With the removal's rule: 6,000 more (seeds 750001 to 756000), 0 wrong. Before them, 8 of 6,000 were wrong by the judge's own fault (it held "by its name alone" against a later slip of the same list), and then 1 of 6,000 (seed 732354) by the program's: the thing that landed after its turn. A plain removal takes 110 seconds by the stand-in's clock, not 30, and reads 25 lists, not 20. 29 parts taken out one at a time, each seen red (`D:/raptor-work/592/tables-astra2/cuts.mjs`). Nothing was tried on Microsoft's side.
