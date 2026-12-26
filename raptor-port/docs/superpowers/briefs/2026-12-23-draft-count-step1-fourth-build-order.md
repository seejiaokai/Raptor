# Work order: [DRAFT-COUNT-HANDOVER] step 1, the fourth fix round (chat 554, 23 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch,
install nothing; `HANDOFF.md`, rulings, designs and plans are not yours. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/distracted-lederberg-7dadda`, only `raptor-port/src/engine/` and the rows of
`raptor-port/docs/file-map.md` that name what you change. Scratch: `D:/raptor-work/554/build/`. All else is read-only; do not
open `D:/raptor-work/554/host/`, `D:/raptor-work/544/host/` or `D:/raptor-work/519/host/` (the host's separate check).

## Read first
1. THE DESIGN, whole: `raptor-port/docs/superpowers/briefs/2026-12-23-draft-count-step1-fourth-fix-design.md`, the host's check at its foot too.
   Its prototype, proved by its writer and by the host apart: `D:/raptor-work/554/fable/proto/`. Copy the behaviour exactly; tidy names, types, comments.
2. The full rows of D4313, D4314, D4317 and D3283: `grep -h '^| D4313 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. `listmatch.ts`, `units.ts`, `reporting.ts` (to `clocklessWords`), and the tests `units`, `units-match`, `units-count`, `listmatch`.

## Build
The design's part 3, as written: three files. Not one letter of `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, or of `lineClocks`,
`intimeFold`, `intimeTime`, `parseReportingLines`. The prototype was never type-checked.

## Tests (the design's part 6)
1. The new tests for `listmatch.test.ts` and `units-match.test.ts`, as given (`D:/raptor-work/554/fable/add-listmatch.txt`, `add-units-match.txt`).
   Count by hand the two "no text" rows their writer took from the run (the second and the last); if your count differs, stop and say so.
2. The three expected values that change, exactly those. Beside each, a comment: what it used to expect, what it expects now and what allows it.
   `HELO FL 13:00 0900`: D4317. The 100 lines' likeness count: D3283. `1.0900 TANKER`: no ruling yet; the comment says he is asked before it goes
   live (D4303). If any OTHER expected value would change, STOP that part and show it. Never loosen or remove a test.
3. The project's own random test, `units-count.test.ts`, was blind to all six faults. Add a second generator BESIDE the first, so no pinned value moves.
   Its days hold: a sign behind a height, a formation called FL or FT, numbered lines with no H, callsigns whose number reads as a clock, a new row
   not called VL. It asks, in a new order too: no two retimed lines of one wording cross; every line stood or named once; the same number both ways.
   `D:/raptor-work/554/fable/gen.ts` has such days. Its expected number must come from how the day was made or from a count of its own, never from the
   code's reader. Keep the file under about 10 seconds.
Comments say why, in prose, naming the ruling, and name no model. In a block comment write no `in-times` between two apostrophes.

## Checks
- **Tests go to GitHub, several files in one send** (his word): from `raptor-port/`, in the background,
  `node scripts/ci/tests-send.mjs --chat 554 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints
  `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If it says the sends are full, try again about
  every 45 seconds; after 12 tries use the PC, one file at a time (`npm test -- src/engine/<file>.test.ts`). What is sent is public:
  nothing private in a test.
- First send: the new tests with TODAY'S code. It must FAIL, naming them; keep the output. Tests of what already works will pass there: list them.
- Then the build, and one send of `units`, `units-match`, `units-count`, `listmatch`, `pendunits`, `trafficmarks`, `intimes`,
  `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`.
- `npm run build` and `npm run lint:changed` on the PC, by the project's usual route: no new finding. While a send runs, do these; do not wait idle.
- The design's eleven breaks, made on your built files, not on the prototype: copies in your scratch, plain Node files bundled with the project's
  rolldown. Independent runs go side by side in one command, at most four at once, about a minute each. Fewer runs is no way to save time.
- 100 lines a list: the design's times or better.
- Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell. Never use encoded or inline loaders
  (`--import=data:`): they set off his antivirus.

## Report (your last message; write no report file)
Status; files changed; how the new tests failed first; every expected value changed, old and new; each break and what caught it; checks with counts
and seconds; where you left the prototype and why; what you had to read into the design; what you did not check.
