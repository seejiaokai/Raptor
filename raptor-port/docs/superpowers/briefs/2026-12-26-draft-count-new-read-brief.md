# "N new", the last try: the code read (chat 600, 26 Dec 26)

[DRAFT-COUNT-HANDOVER], high risk. Three fresh readers, blind to each other: Seat 1 an Opus (the security side with it), Seats 2 and 3 Astra's. You wrote none of this. You read code to find faults a person would meet, and change nothing in the shared checkout.

## What to read
The number "N new" on a day tells a scheduler how many changes other people made since they last pressed "✓ Mark all as seen". It compares what they last knew with what stands, from the change history and the day itself.
- **The change:** `git diff 5512390498 dc9a99257b -- raptor-port/src/ui/changesmodel.ts`: `newPlaces` played over the history with Undo and Redo as steps, `changesTo`, `stoodForYou`, `liveCell`'s In-time lines, and the save that moves an input and changes it. Read `newPlaces`, `unitsOf`, `linesFor`, `entriesOf` and what calls them whole, and what writes their lines: `src/engine/editlog.ts`, `src/engine/publish.ts` (`markEdit`, `markInTimes`), `src/state/changes.ts`.
- **The rules**, their full rows in the shell, `grep -h '^| D4583 |' .claude/decisions-full/*.md`: D4583, D4580, D4571, D4569, D4567, D3954, D3956, D3466, D4133, D4190, D4192, D4195, D4292, D4296, D109, D113.
- Its tests: `draft-count-fresh.test.tsx`, `new-to-you.kinds.test.tsx`, `new-to-you.random.test.tsx` with its model.

Do not open the evidence sheet `docs/handpass/2026-12-25-draft-count-release.md`, a walk's report, `HANDOFF.md`, another reader's report, or `docs/superpowers/briefs/2026-12-26-count-read5/` before your own list is written: they would lead you.

## Every seat: the worst fault
**A change by someone else that differs from what the person last knew, and reads nothing new, or has no line marked NEW.** Say for each whether it is **ORDINARY** (an edit people make in ordinary work) or **RARE**, and why: an ordinary one takes the number out of the app (D4580). Look hardest where the code leaves early, drops a step, or trusts two spellings of one value to agree.

## Each seat's own main job
- **Seat 1:** the arithmetic of `newPlaces` against the rules, step by step, for every kind of place: a row, an input on a day, a detail of an input, a role, a wave's lines, a crowd. **And security:** the count, its lines and the changes window show a member nothing the day itself does not; no guard or refusal is weakened. Say plainly what you checked.
- **Seat 2:** orders of action by two and three people: marking in the middle, Undo and Redo of one's own and after others' edits, a published day loaded back, plans made, switched and deleted, a week left and returned to, a reload, a sign-out, the same thing changed from two pages.
- **Seat 3:** what writes the history: every door that changes a day (typing, dragging, buttons, Inputs, the Leave War, Quals, templates, sorts, take-overs of a row by an input) against what the count can read back. A door whose line has no before and after, or spells a value unlike the day does.

## Known, not findings
- A dragged row, flying line or wave, the red box and "information only" write no line (D4583, a separate job).
- An In-time line cut or joined in two steps exactly at a typed " / " reads nothing: rare, filed.
- A rejected input given another date reads nothing on its new day: as ruled (D4195).
- A number too high with every change listed: one line each, no proof, unless ordinary and off by more than two.
- The exact count behind `UNITS_V2`, switched off. Harm only to data already stored, where new data is right (D56). A scheduler who is not an admin (D785). A fault nobody can meet today (`docs/cannot-happen-today.md`): its `NOT TODAY` line only.

## Prove it
Write every claim as a failing test before you believe it, in your own copy, `D:/raptor-work/600/<your seat>/`, and nowhere else. One test file at a time, `npx vitest run <file>`; no full suite, no browser. Never stop a program you did not start. No encoded inline Node code. No git command that changes anything. One wait a step, at most 4 minutes; anything longer goes in the background.

## Report, in your final message, at most 450 words
Each finding: what the person does, what they see, what they should see, ORDINARY or RARE, the test's name and its result, the ruling. Then what you read and found sound. Then what you did not check. End with one line a finding, `FIND <n> | TODAY | <who> ; <where> ; <presses>`, or `NOT TODAY`.
