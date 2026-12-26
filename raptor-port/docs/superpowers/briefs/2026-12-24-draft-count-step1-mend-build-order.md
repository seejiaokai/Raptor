# Work order: [DRAFT-COUNT-HANDOVER] step 1, the mend after the blind reads (chat 566, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch, install nothing; `HANDOFF.md`, rulings, designs and plans are not yours. Start no other
agents; stop only what you started. The night is short: **aim to report by about 04:55** (read the clock with `date`). If time runs out, never skip a check in silence: hand back what stands, naming what is not done.
Folder: `D:/raptor-work/chats/Raptor/confident-blackwell-3194e1`, only `raptor-port/src/engine/` (`listmatch.ts`, `units.ts`, `count.ts` and the tests `listmatch`, `units-match`, `units-count`) and their rows in
`raptor-port/docs/file-map.md` if a row is no longer true. Scratch: `D:/raptor-work/566/build2/`. All else is read-only. Do not open `D:/raptor-work/566/host/`, `D:/raptor-work/566/reports/` or `D:/raptor-work/554/`.

## Read first
1. THE DESIGN, whole: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-mend-design.md` (a fresh Fable's). Its files: `D:/raptor-work/566/fable/final/` (`listmatch.ts`, `units.ts`, `count.ts`, each with its `.diff`),
   its hand cases `D:/raptor-work/566/fable/cases.ts` and `breaks.ts`. The host ran them against its own checks: every find is mended.
2. The full rows of D4470, D4471, D4314, D4309, D3283: `grep -h '^| D4470 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. `listmatch.ts`, `units.ts`, `count.ts` and the three tests named above.

## Build
The three final files, behaviour copied exactly (they are ready to copy; keep the project's line endings, and check that `git diff` shows only the design's changes). Not one letter of `reporting.ts`, `lineup.ts`, `trafficmarks.ts`,
`canonical.ts`. His caution: "but will mixing rules cause the design to be creating more problems. something to be wary about": add no rule and no exception of your own; if something seems to need one, stop that part and show it.
Beside it, GitHub's code check has one finding on the code as built: `count.ts` line 164, an array lookup inside a loop. Mend it with a set, the count unchanged; `npm run lint:changed` must then report nothing new.

## Tests (the design's part 6)
1. The expected values that change: exactly the design's table, no other. Beside each a comment: what it used to expect, what it expects now, the ruling (D4303). The first row (another altitude typed where the line stood: 2 becomes 3
   with a new order) rests on the agents' narrower reading of D4470 Q1 and waits for the owner's answer before it goes live: the comment says so. If ANY other expected value would change, STOP that part and show it. Never loosen or remove a test.
2. The new tests of the design's part 6, each both ways, with the number, the order and the named lines; work each number out from the row first. Titles say what a person would see and name the ruling.
3. **The one that would have caught the fault:** random in-time days in the bare wording, in `VL IN TIME 0600` and in `0600H: FIRST WAVE VL IN TIME + WX/NOTAMS`, and traffic days bare and with words every line carries: the same edits give the same
   number and the same new order in every wording. Count the DIFFERENT days it met and hold a floor on them.
4. The likeness bounds of 1,000 become 200. A bound on the slow shape (seat 1's, 61 and 73 lines): under 1 second.
5. The most alike in lists Q1 or Q2 decided: hold the story named by `Story.alike` in `count.ts`, if it holds as it stands; if it does not, show the case and change nothing for it.
6. `units-count.test.ts` takes 15 seconds on GitHub today: put the wording test in `units-match` or in a file of its own, never fewer days anywhere.
Comments say why, in prose, naming the ruling, and name no model. In a block comment write no `in-times` between two apostrophes.

## Checks
- **Tests go to GitHub, several files in one send:** from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 566 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints `SNAPSHOT TAKEN`. The last
  line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If the sends are full, try again about every 45 seconds; after 12 tries use the PC, one file at a time (`npm test -- src/engine/<file>.test.ts`). What is sent is public: nothing private.
- First send: the new and changed tests with the code AS BUILT NOW. It must FAIL, naming them; keep the output. New tests that pass there: list them.
- Then the mend, and one send of `units`, `units-match`, `units-count`, `listmatch`, `pendunits`, `trafficmarks`, `intimes`, `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`,
  and any new test file.
- `npm run build` and `npm run lint:changed` on the PC, by the project's usual route, while a send runs.
- The design's five breaks (W, K, H, R, L) on copies of your built files, against the project's own tests: each must fail at least one; name which. Independent runs side by side, at most three at once, about a minute each.
- Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell. Never use encoded or inline loaders.

## Report (your last message; write no report file)
Status; files changed; how the new tests failed first; every expected value changed, old and new, with its ruling; each break and what caught it; checks with counts and seconds; where you left the design's files and why; what you had to
read into the design; what you did not check.
