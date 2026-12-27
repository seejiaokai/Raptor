# The last read before his look: "new" out and the better "N pending" on, joined (chat 601, 27 Dec 26)

[DRAFT-COUNT-HANDOVER], high risk (D4341). Three fresh readers, blind to each other: Seats 1 and 2 Astra's, Seat 3 an Opus, which takes security and his rulings too. You wrote none of this. You read code to find faults a person would meet, and change nothing in the shared checkout.

## What it is
"N pending" on a published day says how many whole changes wait to go out with the next amendment; the list "To go out" tells each one. Its new count (`engine/units.ts`, `count.ts`, `penditems.ts`, `ownparts.ts`, `faceparts.ts`, `listmatch.ts`, `lineup.ts`, `unitview.ts`; its words in `ui/pendlist.ts`) is now switched on (`engine/unitswitch.ts`). "New", the count of what others changed since you last looked, is out of the app. Each half has had three blind reads. **What no reader has seen is the change below, and the two halves together with the switch on.**

## What to read
- **The change:** `git diff 13523e5401 <the revision> -- raptor-port/src raptor-port/e2e`, every line of it. 13523e5401 is the join of the two halves, switch off.
- Then follow each changed function to what calls it and what it calls: `publish.ts` (`crowdMovers`, `dayPendingItemsByUnit`, the amendment's stamp `uv`), `faceparts.ts` (a kept warning on several people), `penditems.ts inputItems`, `pendlist.ts` (`twinOnDay`, `inputLine`, `unitWords`), `ui/changesmodel.ts` (`linesFor`, `anchorOf`, `entriesOf`: an input changed, then moved).
- **Every reader of the count now that it is on:** the day's heading, the Board, ⓘ Day details, the changes window, the Amendments panel, the sign-off line, the Publish button, "Discard N edits", a plan's switch message, View-only Sched, the CSV and the printed page. Do any two disagree, or does one still speak the old count's language?
- **The rules**, their full rows in the shell, `grep -h '^| D4165 |' .claude/decisions-full/*.md`: D45, D109, D114, D736, D4163, D4165, D4166, D4167, D4190, D4192, D4197, D4205, D4207, D4208, D4209, D4210, D4290, D4292, D4293, D4295, D4308, D4309, D4540, D4585; the pages `.claude/rules/decisions/scheduler.md` and, for what a day earns, `oil.md`.

Do not open, before your own list is written: `HANDOFF.md`, an evidence sheet of 26 or 27 Dec in `docs/handpass/`, `read-1-astra.md`, `read-2-fable.md` or `read-3-opus.md` in this folder, a walk's report, or another reader's report.

## Every seat: the worst faults, in this order
1. A change that waits and is told by no line, or "0 pending" beside a real difference.
2. A published amendment's record or its number altered, or a signature dropped or kept wrongly, by the count.
3. A wrong number on an ordinary edit. Say for each fault whether it is **ORDINARY** (an edit people make in a normal week) or **RARE**, and why.

## Each seat's own main job
- **Seat 1:** the arithmetic: each changed function against its rulings, for every kind of place: a row, a flight, a person, an input on a day, one person's own hours, an ALL AVAIL crowd, a warning, a sort.
- **Seat 2:** orders of action by two and three people: Undo and Redo in the middle, an amendment published, withdrawn and published again, a world saved before the switch was on, plans made and switched, the Original loaded back, an input moved to another week, deleted and filed again, the same thing changed from two pages, a reload, a squadron change.
- **Seat 3:** security: what a member, a guest or a person awaiting access is shown; that no guard, refusal or sign-off is weakened by the switch or the removal. **His rulings**, each named above, against what the code does. **The turned tests:** every test in the change whose number or words turned: is the ruling named the right one, does the new number follow from it by your own working, and is anything the old test proved now proved nowhere? No test made easier to pass.

## Known, not findings
- [DRAFT-COUNT-PREEXISTING] (10) to (12): two shared leaves with own hours, both deleted and filed again with people swapped, one too many; a kept warning hidden as the day went out and cleared since, still 1; a request taken off a day before it went out still ties its person to the day.
- A row dragged by its grip, the red box and "information only" write no history line, though they count. An old step of an input moved to another day listed on the old day only ([MOVED-INPUT-HISTORY]).
- The body of the old count kept behind `false` for tests: taking it out is a job of its own.
- Harm only to data already stored, where new data is right (D56). A scheduler who is not an admin (D785). A fault nobody can meet today (`docs/cannot-happen-today.md`): its `NOT TODAY` line only.

## Prove it
Write every claim as a failing test before you believe it, in your own copy and nowhere else. One test file at a time, `npx vitest run <file>`; no full suite, no browser. Never stop a program you did not start. No encoded inline Node code. No git command that changes anything. One wait a step, at most 4 minutes; anything longer goes in the background.

## Report, in your final message, at most 500 words
Each finding: what the person does, what they see, what they should see, ORDINARY or RARE, the test's name and its result, the ruling. Then what you read and found sound. Then what you did not check. End with one line a finding, `FIND <n> | TODAY | <who> ; <where> ; <presses>`, or `NOT TODAY`.
