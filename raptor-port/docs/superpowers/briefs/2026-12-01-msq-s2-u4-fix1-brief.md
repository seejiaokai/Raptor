# U4 fix round 1 — the brief for one fresh Opus fixer (chat 226, 1 Dec 26)

You fix three faults on branch `claude/msq-s2-u4-225`, worktree `D:/wt/a225-u4` (HEAD `6d54c067b`). You did not build U4
and have not read it before. First line of your final reply: the model you run on (name and id). Each fix **red
first**: the test written and seen failing on the code as it is, then the fix, then the test green. Read
`raptor-port/CLAUDE.md` (how to build and test here) and the build brief
`raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md` (its head sections win) for the rules of the page.

## Fault 1 — the Archived fold folds shut over his open archived row when he clears the search
Found by two blind readers (`…/briefs/2026-12-01-msq-s2-u4-read-opus.md` finding 1, `…-read-fable.md` finding 2); the
host reproduced both proofs on this branch. Kestrel on 149's page, Merlin archived, the fold shut: he types "merlin"
(the fold opens on him, D3093), opens Merlin's row, types "Wizard" in its callsign box, clears the search → today the
fold shuts and his typing is out of sight (held, counted). The rule (the build brief's decision 3 and R3/R3a): a group
holding his open row is never folded by the search, and the squadron folds already keep it. Expected: the fold stays
open on his row, "Wizard" in the box. Both readers' proofs are in `…/briefs/2026-12-01-msq-s2-u4-read-proofs/{opus,fable}/`
(`.txt` copies of the test files) — use one as your red test. Both readers give a fix; choose the one that keeps every
existing pin green — in particular his OWN press on "▾ Archived" during a search still folds it over the row, held and
counted (`msq-s2-page.test.tsx` R3a's third test, `msq-s2-rejudge3` ~l.471, `msq-s2-rejudge5` ~l.542) — and prefer the
one that leaves no lasting change once the row is closed (Fable's names a cost: the fold stays open after the row closes
and the search clears; Opus's sets it only while the row is open and drawn). Say in your report which you took and why.

## Fault 2 — a bell landing under a Filter tick that hides the man fills the search with his callsign and collapses the page
Found by the blind Fable reader (`…-read-fable.md` finding 1); the host reproduced it. Kestrel opens Osprey's row, types
a sign-in, ticks Personnel (the tick hides Osprey; the row is held), taps a bell line about Osprey → today the search box
reads "Osprey" and the page under the top row is "Nobody matches." alone (People, its Showing line and both folds gone).
The rule (the build brief's R9): landings clear the search, so no group is hidden over the ringed row. Expected: the
search empty, People with its "Showing n of m · Clear" line and both folds still drawn; Osprey stays hidden by the tick
(whether a bell tap should also clear a hiding tick is a question for the owner — do NOT change the ticks). Fix as the
reader gives it (`landingSearch` in `UsersPanel.tsx`: clear wherever the callsign cannot bring him into view; `landWrites`:
let go of the press layer whenever the landing changes the search), then check `msq-s2-rejudge8.test.tsx` §46 and every
test that pins the callsign branch, and correct the comments that describe it (§46's header, the comment above
`useRingLanding`). Name any pin you had to change, with why.

## Fault 3 — the Add form's and Give access's Callsign/Name and Initials boxes leave one line when the long-name warning shows
Found by the walk (walker E, `…-walk-e-report.md` finding 1; older than U4). Kestrel, "+ Add a person", types
"Walkverylongname": "A callsign or name is at most 14 letters — use a short form" wraps under the Callsign box and the
Initials box beside it drops 34px (desktop 1536 at 125%); the same in Give access's New person. The pair must stand
on one line with its heads level (the standing layout lesson 23b). The same style sheet already fixes this for the
Role box's grey note: `raptor-port/src/ui/postout.css`, `#page-admin .adm-2col:has(> .mfield > .acc-role-note){align-items:flex-start}`
— do the same for the field holding the warning (`.cs-long`). Red first in a REAL browser (jsdom has no layout): a
Playwright test beside `e2e/users-fit.spec.ts`, desktop and a 402-wide phone, measuring that the two boxes' tops are
equal with the warning showing, in both forms. A browser test builds the app: **take the checks lock first**
(`node raptor-port/scripts/gatelock.mjs exec "claude/msq-s2-u4-225 — U4 fix1 e2e" -- npx playwright test <file>` from
`raptor-port/`) — the lock is free now; never run two at once.

## Limits
- Touch only `raptor-port/src/ui/UsersPanel.tsx`, `raptor-port/src/ui/usersfilter-model.ts` if needed,
  `raptor-port/src/ui/postout.css`, their tests, and one new browser test file. Stop and ask before editing a file another
  section owns (`msq-guard-*.test.ts`, `ui/guard.ts`, `ui/topstate.ts`, `ui/AdminPage.tsx`).
- After the fixes: run every test file that imports `UsersPanel` or `usersfilter-model` (find them by search), and
  `npx tsc -b` from `raptor-port/` (the unit runner does not type-check). Never the whole suite; never `npm run build`
  outside the lock.
- Do not commit, stage or push; do not edit `HANDOFF.md`. Put the readers' proofs into the right test files as real tests
  (never `zz-` files in `src/`).

## What to hand back (your final reply)
Per fault: the red test (file and name) and its failing output, the fix (file and lines), the green output; every pin
changed and why; the touched files' results and `tsc -b`'s; anything you could not do.
