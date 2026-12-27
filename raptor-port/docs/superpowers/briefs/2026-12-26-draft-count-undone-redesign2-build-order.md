# [DRAFT-COUNT-HANDOVER]: build the second redesign of "stays 1 new" (chat 595, 26 Dec 26)

For a fresh Opus 5.6 on high thinking. You did not write the design. Build it as it stands; do not redesign it. If a part cannot be built as designed, or a built test must expect the opposite, stop that part and say so: this fault has come back twice, and if it comes back again the work stops and the owner is told (D4551).

## Read first
- The design and its report: `2026-12-26-draft-count-undone-redesign2-opus.md` (this folder). The order it answered: `2026-12-25-draft-count-undone-redesign2-brief.md`.
- The rulings, whole, by the shell: `grep -h '^| D4571 |' .claude/decisions-full/*.md`, then D4569, D4567, D3954, D3466, D4133, D4150, D4296.
- Open `.claude/rules/decisions/scheduler.md` §History and undo.

## Its files, in `D:/raptor-work/595/redesign2/` (read them there, change none)
`changesmodel.after.ts`, `trial.diff`, `r4tail.txt`, and in `raptor-port/src/ui/`: `new-to-you.model.ts`, `new-to-you.random.test.tsx`, `r3claims.test.tsx`, `r4claims.test.tsx`. The app's `changesmodel.ts` has not changed since the design's base (2a4f82c49e), so the design's file fits as it is; prove that with a diff before you copy it.

A first builder was stopped after 7 minutes, on 26 Dec 26 at 01:46. Its four files are in `D:/raptor-work/595/build-part/`: `changesmodel.ts` there is the design's file, line for line; its tests are unfinished and were never seen to pass. Use what helps, and check it as your own. Nothing of it is in the checkout.

## Build, in this order
1. **Tests first.** Fold the claims of `r3claims` (A1 to A4, B1 to B3, C1) and of `r4tail.txt` into `src/ui/draft-count-fresh.test.tsx`, each title naming its ruling (D4571, D4569, D3954, D3466). Drop a claim only where a built test already holds it, and name both. Run them on today's code and keep the list that fails.
2. **The standing check:** `new-to-you.model.ts` and the 25 fixed seeds of `new-to-you.random.test.tsx`, under about 10 seconds. The long runs do not go into the project. See it fail on today's code, seed by seed.
3. **The code:** `newPlaces` and what the design changes beside it, `linesFor` and `entriesOf` (`CLine.on`, finding 27) included. Read each changed line against the design. The exact count behind `UNITS_V2` stays byte for byte as it is: show it.
4. **The comments** say what the code does now, short; no name of a part that is gone (`dead`, `mute`, `observed`, `seenAt`, `goneRows`, `covered`, `rep`).
5. **The documents:** `docs/ui-contracts.md` (the line on "A change that stands undone", and the rule for a day with several plans); `docs/file-map.md` for the two new files. In `OUTSTANDING.md`, under [DRAFT-COUNT-HANDOVER], one plain line for each of the two rare cases the report leaves.

## Then check
- The files that read the count, one at a time on this PC, or together on GitHub: `node raptor-port/scripts/ci/tests-send.mjs --chat 595 --files "…"`. The report says 27; find them yourself by what imports `changesmodel`.
- `npm run build` (the type check; `tsc --noEmit` proves nothing here), `npm run lint:changed`, `npm run rulecheck`, `npm run docsize`.
- One browser test file, `e2e/changeswin.spec.ts`.
- Finding 27 in the running build, one picture of the week's list on a desktop and one on a phone, to `D:/raptor-work/595/walks/2026-12-26-redesign2/`.

## Limits
Work in this checkout, on `raptor-port/src/ui/changesmodel.ts`, the tests and the documents above. Leave `src/ui/changeland.ts`, `src/undo/`, `state/undo-wire.ts`, `engine/editlog.ts` and `state/changelines.ts` alone. No commit, no push, no branch switch. Never weaken a test. Nothing on ports 3580 and 3581; close no browser and stop no program you did not start. Scripts with backslashes are written with the Write tool, not a heredoc; no encoded inline Node code. One wait a step, at most 4 minutes; a longer run goes in the background. Another helper reads the design's code meanwhile, in its own folder.

## Report, in your final message, at most 350 words
What was built; the tests that failed before and pass now, by count; every place you left the design and why; any built test whose expectation changed (there should be none); what each check gave; what is not checked.
