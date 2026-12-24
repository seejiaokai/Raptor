# Work order: [DRAFT-COUNT-HANDOVER] step 1, the mend for D4531 (chat 573, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch, install nothing. `HANDOFF.md`, `OUTSTANDING.md`, rulings, designs and plans are not yours; the host may commit records in this folder while you work. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3`, only `raptor-port/src/engine/` (`listmatch.ts`, `units.ts`, `reporting.ts` — `lineWords` and its comment alone — `count.ts`, and the tests `listmatch`, `units-match`, `units-count`, `units-wordings`) and their rows in `raptor-port/docs/file-map.md` where a row is no longer true. Scratch: `D:/raptor-work/573/build2/`. All else is read-only. Do not open `D:/raptor-work/573/host/`, `D:/raptor-work/566/` or `D:/raptor-work/554/`.

## Read first
1. THE DESIGN, whole, with the host's decisions at its foot: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-mend-2-design.md`. Its final code: `D:/raptor-work/573/mend/proto/engine/`; its tests: `D:/raptor-work/573/mend/tests/`; the breaks: `D:/raptor-work/573/mend/run/mkvar.mjs` (`VARIANTS`, the names that begin `b-`).
2. The ruling: `grep -h '^| D4531 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. The files you change, and their tests.

## Build
The design's final code, behaviour copied exactly (copy the four files; keep the project's line endings; `git diff` must show only the design's changes). Not one letter of `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, nor of `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights`.
The owner's caution: "but will mixing rules cause the design to be creating more problems. something to be wary about": add no rule and no exception of your own. If something seems to need one, stop that part and show it.
- Comments and test titles in these files that cite D4530 as the rule in force now cite D4531, which restates it whole. A `CHANGED …` note that tells what an OLDER rule expected keeps the old number, and a note that a past change was "Allowed by D4530" keeps it too: it is history. Name no model in a comment. In a block comment write no `in-times` between two apostrophes.
- The comments are long. You may shorten one where it only repeats another; lose no reason, no example a test does not hold, and no ruling number.

## Tests
1. The expected values that change: exactly the design's list (§6.1), no other, each with its comment: what it used to expect, what it expects now, the ruling (D4503). If ANY other expected value would change, STOP that part and show it.
2. The design's 41 new tests, each both ways, with the number, the order and the lines named. Work each number out from the row first; say if one differs from the design's. Titles say what a person would see and name the ruling.
3. The "adds up" check in `units-count.test.ts` lets a reading stand on both sides only where Q1 decided the list. Make sure it is no looser than that: where a reading stands on both sides, ask also that the list has a line given words from that reading (or, the days the other way round, a line that lost them), so a real double count still fails. Show it failing on a double count made on purpose.
4. Lower no bar, floor or tally. Never loosen, skip or remove a test.

## Checks
- **Tests go to GitHub, several files in one send:** from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 573 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If the sends are full, try again about every 45 seconds. What is sent is public: nothing private.
- First send: the new and changed tests with the code AS BUILT NOW. It must FAIL, naming them; keep the output. List any new test that passes there (the design says 21 do, because they hold what must stay).
- Then the build, and in one go two sends side by side: (a) `units`, `units-match`, `units-count`, `units-wordings`, `listmatch` (all `src/engine/`); (b) `pendunits`, `trafficmarks`, `intimes`, `intimes-order`, `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`.
- While they run, `npm run build` and `npm run lint:changed` on the PC, by the project's usual route.
- The design's 23 breaks on copies of YOUR files against the project's own tests: each must fail at least one; name any that does not, and any caught by one test only.
- Independent runs side by side, at most three at once, each about a minute; never fewer days or checks to save time. Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell, and refuses `sed -i`. No encoded or inline loaders.

## Report (your last message; write no report file; at most about 900 words)
Status; files changed; how the new tests failed first; every expected value changed, old and new, with its ruling; each break that nothing caught; checks with counts and seconds; where you left the design's files and why; what you had to read into the design; what you did not check.
