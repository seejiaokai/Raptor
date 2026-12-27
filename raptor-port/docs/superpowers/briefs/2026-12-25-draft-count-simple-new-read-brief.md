# Code read: the simple "N new", its two last fixes (chat 595, 25 Dec 26)

You are a fresh, blind reader of finished code you did not write. High risk: what a person is told is new on a published record. **Your main job: find where the code does not do what the rules below say, above all a line or a call that is MISSING.** Also do the security side: what one person can learn of another, and whether one person's "seen" can touch another's.

Read only: no edit, no commit, no build, no browser, no helper. You may run one existing unit test file at a time from `raptor-port/` (`npm test -- <file>`). To try a claim, write the failing test as text in your report; the host runs it.
**Do not open** `HANDOFF.md`, `docs/handpass/`, `docs/archive/`, `docs/walk-ledger.md`, or any file in `docs/superpowers/briefs/` with `draft-count` in its name but this one and the two orders named below. If you meet another reader's or walker's report, stop reading it and say so.

## What to read
- The two changes: `git show 080b750432`, and the commit your message names. Their orders: `docs/superpowers/briefs/2026-12-25-draft-count-signing-publishing-build-order.md` and `2026-12-25-draft-count-notes-documents-late-build-order.md`.
- The code as it stands now, whole where it matters: `src/ui/changesmodel.ts`, `src/engine/histclass.ts`, `src/state/changelines.ts`, `src/state/changes.ts`, `src/engine/editlog.ts`, `src/ui/ChangesWindow.tsx`, `src/ui/changesopen.ts`, `src/ui/html.ts` (`dayStatParts`, `dayNewToYou`, `dayInfoHTML`), `src/ui/histbubble.ts`, and every place that reads the count, the NEW marks or the OG tag.
- The rulings' full rows, from the project's top folder in the shell: `grep -h '^| D4296 |' .claude/decisions-full/*.md`, and so on for D4192, D4292, D4202, D4569, D4567, D4204, D4290, D3956, D3954, D3466, D170, D109, D113, D736. The page `.claude/rules/decisions/scheduler.md` §History and undo: its lines citing D4567 and D4569 are in force for this count; the others there on how a number counts wait, "not built" or not (D4567).

## The rules this code must keep
1. A signing or a clearing never counts and is never NEW.
2. A publish, its Undo and its Redo add nothing and are never NEW, whoever made them.
3. Someone else's withdrawal, by Withdraw or Undo, of the newest issue you last marked seen or issued yourself counts 1 while it stands, its line NEW; nothing once that issue is out again; two taken back, 1; one you never marked seen, nothing.
4. An Inputs calendar note, an input's documents, its LATE mark and a day title add nothing and are never NEW, nor their Undo and Redo, a reordered note's included. Your own document or LATE mark on an input still proves you knew it: another's unseen filing of it is settled, its later deletion by another is 1.
5. Mixed: an input whose time and document both changed is 1; a new input carrying a document is 1; an Undo of several things counts for the ones that count.
6. One count feeds the heading, the gold dot, the ⓘ panel, the window's dots, the top clock and the OG tag, and no door opens on an empty "New to you". The window's NEW marks and "New to you" go line by line, so they may list more: known, and going to him, are a change and its unseen put-back, or one you settled yourself, still NEW beside a heading with no number, and the ⓘ panel naming only what is pending where both stand. Report any OTHER disagreement, and any line of the kinds in 1, 2 and 4 that is NEW.
7. Everything else counts as before 080b750432: schedule notes (scheduler-only too), moves, swaps, inputs, rows, Quals, leave figures. "N pending", every line's words and what is saved are unchanged.
8. Every changed expectation in a test follows from a ruling named there; none was weakened.

**Not findings:** harm only in data already stored (it is demo data, cleared before the database step); a scheduler who is not an admin; "new" with no two-week limit; the parked exact count behind `unitsV2()`, unless it runs with the switch off; your own later change to the same place settling theirs (D4569, his word).

## Three things to judge, each with its rule and your answer
- (a) "✓ Mark all as seen" now marks every line listed for that day or week, the quiet ones too. Can that mark something the person was never shown, or leave something that then counts?
- (b) An account made after an issue went out counts that issue as seen. Is that what the rules want when the issue is then withdrawn?
- (c) A withdrawal by Undo reads "Undo — publishing a day" as its NEW line, where D4292's own example says "AL1 withdrawn". Does D4292 require those words, or only that the withdrawal shows as NEW?

## Also check one rule line, for meaning
`git diff 080b750432 -- .claude/rules/decisions/scheduler.md` changes the line that begins "That simple "N new" compares". Against the full rows of D4296 and D4567: is anything dropped, added or open to misreading? Give the exact words to use if so.

## Report (final message, at most 900 words)
Findings first, worst first, each: what a person does, what they see, what the rule says, the file and line, how sure you are, how often it would happen on an ordinary day, and the failing test as text. Then (a), (b), (c). Then the rule line. Then what you checked and found right, and what you did not reach.
