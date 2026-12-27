# Work order: [DRAFT-COUNT-HANDOVER] step 1, the last fix (chat 573, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch, install nothing. `HANDOFF.md`, `OUTSTANDING.md`, rulings, designs and plans are not yours; the host may commit records in this folder while you work. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3`, only `raptor-port/src/engine/` (`listmatch.ts`, `units.ts`, `reporting.ts`, `count.ts`, and the tests `listmatch`, `units-match`, `units-count`, `units-wordings`) and their rows in `raptor-port/docs/file-map.md` where a row is no longer true. Scratch: `D:/raptor-work/573/build3/`. All else is read-only. Do not open `D:/raptor-work/573/host/`, `D:/raptor-work/566/` or `D:/raptor-work/554/`.

## Read first
1. THE DESIGN, whole, with the host's decisions at its foot: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-last-fix-design.md`. Its files: `D:/raptor-work/573/last/final/` (`code.diff`, `tests.diff`, and the eight files whole).
2. The rulings, by the shell: `grep -h '^| D4531 |' .claude/decisions-full/scheduler.md`, then D4532.
3. The files you change, and their tests.

## Build
The design's final code, copied exactly; keep the project's line endings; `git diff` must show only the design's changes. **The owner has ruled "finish and freeze" (D4532):** add no rule, no exception, no improvement of your own. If something seems to need one, stop that part and show it. In a block comment write no `in-times` between two apostrophes. Name no model in a comment.

## Tests
1. No existing expected value, floor or tally changes. If one would, STOP that part and show it.
2. The design's new tests: 22 rows in `units-match`, one in `listmatch`, the fourth set of made-up days in `units-count`. Work each number out from the row; say if one differs. Titles say what a person would see and name the ruling.
3. Two titles in `units-match.test.ts` carry D4531 twice ("D4531 D4471 D4531 one in-time left…", "…the same with nothing dragged"): once is enough.
4. Never loosen, skip or remove a test.

## Checks
- **Tests go to GitHub, several files in one send:** from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 573 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If the sends are full, try again about every 45 seconds. What is sent is public: nothing private.
- First send: the new tests with the code AS BUILT NOW. It must FAIL, naming them; keep the output; list any new test that passes there. (`units-count.test.ts` hands `count.ts` a new field, so send `count.ts` with it or leave that file for the second send; say which.)
- Then the build, and in one go two sends side by side: (a) `units`, `units-match`, `units-count`, `units-wordings`, `listmatch`; (b) `pendunits`, `trafficmarks`, `intimes`, `intimes-order`, `rallybox`, `scrally`, `canonical`, `canonical.wire`, `cutinputsign` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`.
- While they run, `npm run build` and `npm run lint:changed` on the PC, by the project's usual route.
- The design's breaks of the parts this fix adds, on copies of YOUR files against the project's own tests: each must fail at least one; name any that does not.
- Independent runs side by side, at most three at once, each about a minute; never fewer days or checks to save time. Write files that hold a backslash with the Write tool. No encoded or inline loaders.

## Report (your last message; write no report file; at most about 600 words)
Status; files changed; how the new tests failed first; any expected value that changed; each break nothing caught; checks with counts and seconds; where you left the design's files and why; what you had to read into the design; what you did not check.
