# Work order: [DRAFT-COUNT-HANDOVER] step 1, the narrow "words added" rule (chat 573, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch, install nothing. `HANDOFF.md`, rulings, designs and plans are not yours. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3`, only `raptor-port/src/engine/` (`listmatch.ts`, `units.ts`, `reporting.ts` — `lineWords` and its comment alone — `count.ts`, and the tests `listmatch`, `units`, `units-match`,
`units-count`, `units-wordings`) and their rows in `raptor-port/docs/file-map.md` where a row is no longer true. Scratch: `D:/raptor-work/573/build/`. All else is read-only. Do not open `D:/raptor-work/573/host/`, `D:/raptor-work/566/` or `D:/raptor-work/554/`.

## Read first
1. THE DESIGN, whole, with the host's decisions at its foot: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-narrow-design.md`. Its final files: `D:/raptor-work/573/fable/proto/engine/`; the exact test swaps `D:/raptor-work/573/fable/run/test-changes.mjs`, the new tests `run/new-units-match.test.ts`, the breaks `run/breaks.mjs`.
2. The ruling: `grep -h '^| D4530 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. The files you change, and their tests.

## Build
The design's final code, behaviour copied exactly (copy the files; keep the project's line endings; `git diff` must show only the design's changes). Not one letter of `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, nor of `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights`.
The owner's caution: "but will mixing rules cause the design to be creating more problems. something to be wary about": add no rule and no exception of your own. If something seems to need one, stop that part and show it.
- Question A (a line with no clock time) is built as the design has it; the condition it leaves out carries a comment that begins `READING D4530`, saying what the other reading would be.
- Comments and test titles in these files that cite D4470 now cite D4530 where D4530 restates the same thing; a comment that says "WIDER THAN HIS RULING", the old limit and the old Q1 go. Name no model in a comment. In a block comment write no `in-times` between two apostrophes.

## Tests
1. The expected values that change: exactly the design's table, no other, each with a comment: what it used to expect, what it expects now, the ruling (D4303). For VIPER 101 and 102 the ruling is D4530 ("the same for `1 X VIPER 1` and `1 X VIPER 2`"; in-times by formation). If ANY other expected value would change, STOP that part and show it.
2. **Do not lower the two bars** of `units-count.test.ts` (at least 10, at least 30 lists with a choice of names): add made-up days dense in such choices until the old bars hold again, if the file stays near its present time (about 25 seconds on GitHub). If it cannot, keep the design's bar and say so.
3. The design's 28 new tests, each both ways, with the number, the order and the lines named. Work each number out from the row first; say if one differs from the design's. Titles say what a person would see and name the ruling.
4. `units-wordings.test.ts`: put WX among the remarks and numbered names (VIPER 1, VIPER 2, VIPER 101) among the callsigns, still counting the DIFFERENT days and holding a floor on them. Its own time must stay near what it is now.
5. Never loosen, skip or remove a test.

## Checks
- **Tests go to GitHub, several files in one send:** from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 573 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If the sends are full, try again about every 45 seconds. What is sent is public: nothing private.
- First send: the new and changed tests with the code AS BUILT NOW. It must FAIL, naming them; keep the output. List any new test that passes there.
- Then the build, and in one go two sends side by side: (a) `units`, `units-match`, `units-count`, `units-wordings`, `listmatch` (all `src/engine/`); (b) `pendunits`, `trafficmarks`, `intimes`, `intimes-order`, `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`.
- While they run, `npm run build` and `npm run lint:changed` on the PC, by the project's usual route.
- The design's 19 breaks on copies of YOUR files against the project's own tests: each must fail at least one; name any that does not.
- Independent runs side by side, at most three at once, each about a minute; never fewer days or checks to save time. Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell, and refuses `sed -i`. No encoded or inline loaders.

## Report (your last message; write no report file; at most about 900 words)
Status; files changed; how the new tests failed first; every expected value changed, old and new, with its ruling; each break that nothing caught; checks with counts and seconds; where you left the design's files and why; what you had to read into the design; what you did not check.
