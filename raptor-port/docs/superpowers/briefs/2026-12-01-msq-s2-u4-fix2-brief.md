# U4 fix round 2 — the brief for one fresh Fable fixer (chat 226, 1 Dec 26)

A fault fix round 1 meant to close came back, so this round is Fable's (his D2233). Branch `claude/msq-s2-u4-225`,
worktree `D:/wt/a225-u4`, HEAD `8cb112fef` (fix round 1's code is `3fddfa37b`). You did not build U4 and have not read
it before. First line of your final reply: the model you run on (name and id). Red first: each test seen failing on the
code as it is, then the fix, then green.

Read first: `raptor-port/CLAUDE.md`; the build brief `…/briefs/2026-11-30-msq-s2-u4-brief.md` (head sections win; R3,
R3a, R7, decision 3); round 1's brief and report `…/briefs/2026-12-01-msq-s2-u4-fix1-{brief,report}.md`; and **the
narrow read of round 1, `…/briefs/2026-12-01-msq-s2-u4-fix1-read.md` — your work order: its findings A and B.**

## The fault (fault 1 of round 1, not closed)
The rule: a group holding his open row is never folded by the search; its fold state underneath is kept, so clearing
brings it back as he left it before the search; his own press on "▾ Archived" during a search still folds it over the
row, held and counted (pinned: `msq-s2-page.test.tsx` R3a's tests, `msq-s2-rejudge3` ~l.471, `msq-s2-rejudge5` ~l.542).
Round 1 wrote his no-search Archived choice to "open" whenever the search changed with his open archived row drawn
(`UsersPanel.tsx` ~l.2284, `keepArch`). The narrow read showed:
- **B:** Kestrel types "merlin", opens Merlin's archived row, types "Wizard" (and picks a post-in date), presses Save
  name — the search no longer matches, the fold hides, the row held — then clears the search: the fold is SHUT over his
  row, the work still counted (the original harm).
- **A, A2:** the fix leaves a lasting change — after his row is closed and the search cleared, the fold stays open though
  he had it shut before the search (a squadron fold, the control, folds back).

The reader recommends holding the Archived fold open on the open archived row the way the model already holds a
squadron's fold (`held` in `withPage` / `foldIsOpen`), instead of writing his tap: its steps 1–6 in the report. Judge it
yourself; take it or a better one, and say why. It must keep every pin above, leave nothing behind once the row is
closed, and cover every path that changes the search or hides the row: the box, Save name, a landing, Archive/Restore
pressed in the row.

## Tests
Write A, A2 (with the Ranger-under-142 control), B and B2 (with the no-search Save name control) from the read as real
tests in `raptor-port/src/ui/msq-s2-page.test.tsx`'s R3a block, red first; keep round 1's tests. Then run every test file
that mentions `UsersPanel` or `usersfilter-model` (find them by search) and `npx tsc -b` from `raptor-port/`. Never the
whole suite, never a build, no browser test (none is needed).

## Limits
Touch only `raptor-port/src/ui/UsersPanel.tsx`, `raptor-port/src/ui/usersfilter-model.ts` if needed, and their tests;
correct any comment that no longer describes the code (round 1's comment at `keepArch` among them). Do not commit, stage
or push; do not edit `HANDOFF.md`.

## What to hand back (your final reply)
The red tests (file, names) and failing output; the fix (file and lines) and why this one; the green output; every pin
changed and why; the touched files' results and `tsc -b`'s; anything you could not do.
