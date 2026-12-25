# [DRAFT-COUNT-HANDOVER]: the read of the seven fixes, one fresh, blind Opus (chat 595)

Read only the fixes: `git diff ba344d1a8c..HEAD -- raptor-port/src raptor-port/e2e`, and as much round them as you need. You did not write them; read no walk report, no other reader's report, no `HANDOFF.md`, no evidence sheet in `raptor-port/docs/handpass/`. Edit nothing; run single unit test files only; a throwaway test goes in `D:/raptor-work/595/reader/`, never the project.

**What they must do:** his D4571 and D4572 (`grep -h '^| D4571 |' .claude/decisions-full/*.md` in the shell), the answers file `2026-12-25-draft-count-release-answers.md` in this folder, with D4569, D4296, D3954, D3466, D3462, D4195, D4204, D4293, D4078. The exact count's switch (`UNITS_V2`) is off, and must stay so, its own behaviour unchanged.

**Your main job: a change that is hidden.** Someone else's change that still stands and that you have not marked must count, be NEW and be listed. Look hardest at:
1. your own edits on an unmarked new item (a wave holding a line holding a jet; the item moved, copied, sorted, deleted, undone; edits by you on one day and theirs on another);
2. the lines dropped from "New to you": a put-back in part, two people's changes to one place, a step that changed several places of which one still counts, an Undo, a Redo, an input over several days, a move across days or weeks, a published day with changes waiting, a withdrawal;
3. what "Mark all as seen" marks now that the list is shorter: does anything left unmarked come back as new, or anything unseen get marked;
4. the kinds that add nothing: is one of them printed, checked or published somewhere; is a refusal of an approved leave wrongly among them;
5. the new Auto sort line and the cancelled line's place: Undo and Redo, two tabs, a reload, a row deleted or moved since, "N pending" unchanged from `origin/main`, what is saved, an old line without the new place;
6. the seven places that show the number agreeing; the cost in a big week (the count runs at each render: `raptor-port/docs/performance.md` Part 1);
7. each reversed test expectation: does the ruling it names say so.

Leave out what lives only in demo data already stored (D56) and what `origin/main` does the same, unless the fixes make it worse; name the second in one line.

**Report, at most 500 words:** each claim with the presses, what shows, what should, the ruling, the place in the code, ORDINARY or RARE, and a failing test written out for it. Then what you checked and found right, in one paragraph.
