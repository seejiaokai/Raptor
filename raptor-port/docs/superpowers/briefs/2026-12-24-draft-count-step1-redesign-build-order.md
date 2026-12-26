# Work order: [DRAFT-COUNT-HANDOVER] step 1, the redesign from his answers (chat 566, 24 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch, install nothing; `HANDOFF.md`, rulings, designs
and plans are not yours. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/confident-blackwell-3194e1`, only `raptor-port/src/engine/` and the rows of `raptor-port/docs/file-map.md` that name what you change or add.
Scratch: `D:/raptor-work/566/build/`. All else is read-only. Do not open `D:/raptor-work/554/host/`, `D:/raptor-work/566/host/`, `D:/raptor-work/566/compare/` or
`D:/raptor-work/554/fable2/` (the host's separate checks, and a design that was not chosen: nothing of it is mixed in).

## Read first
1. THE DESIGN, whole: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-redesign-opus.md`. Its folder: `D:/raptor-work/554/opus2/` (`new-same.txt`, `new-words.txt`,
   `new-units.txt`, `proto/`, `count.ts`, `edit-tests.mjs`, `add-units-match.txt`; its `t-*` and `p*` copies are scratch). Copy the behaviour exactly; tidy names, types and comments.
2. The full rows of D4470, D4471, D4314, D4317, D4309, D3283, D3336: `grep -h '^| D4470 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. `listmatch.ts`, `units.ts`, `reporting.ts` (to `clocklessWords`), and the tests `units`, `units-match`, `units-count`, `listmatch`.

## Build
The design's part 3, as written: three files. In `reporting.ts` touch ONLY the block "THE WORDS OF A LINE WITHOUT ITS CLOCK TIMES" with `clocklessWords`: another chat is changing the rest of that file.
Not one letter of `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, or of `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `heights`.
The owner's caution: "but will mixing rules cause the design to be creating more problems. something to be wary about". So add no rule and no exception of your own. If something seems to need one, stop that part and show it.

**One number to weigh, no rule:** Q1 looks at no more than six wordings at once (`MOST`). A fresh reader showed that eight in-times each given a word, with one line added, count 10 with a new order where 9 is right. Measure
7, 8 and 9 on the shapes that make Q1's work grow (the design's own, and twelve formations each reworded with one line added, and 100 lines at one time all reworded): take the largest that keeps every shape under
about 60 ms on this PC, and hold it by a test at the limit and one past it. If none does, leave six.

## Tests (the design's part 6)
1. The new tests, as given (`add-units-match.txt`), and the changed values (`edit-tests.mjs` holds them), exactly those. Beside each changed value a comment: what it used to expect, what it expects now and the ruling that
   allows it (D4303). `count.ts` goes into the project beside `units-count.test.ts`, as the count the random test asks. If any OTHER expected value would change, STOP that part and show it. Never loosen or remove a test.
2. Title every test for what a person would see. Each of his answers has a test naming its ruling: Q1, Q2, Q3 (D4470), the number that opens a line (D4471).
3. Add these, found by the reader (work out each number by hand from the rows first): in-times `VL 07:00, RU 07:00 HOLD` to `VL 07:00 HOLD, VL 08:30`: 2; traffic `TANKER 0900, HELO 1000, JET 1100 LOW` to
   `JET 1100 HOLD, TANKER 0900 WX, HELO 1000, TANKER 1300`: 3; traffic `TANKER 0900, TANKER 0900, HELO` to `TANKER 0900 WX, TANKER 0900, HELO, TANKER 0930`: 2; in-times `VL 10:00, VL 08:00, RU 07:00` to
   `VL 12:00, VL 10:00, RU 07:00, VL 11:30`: 3, no new order; traffic `TANKER 0900, HELO 1000` to `tanker 0900 HOLD, HELO 1000, TANKER 1100`: 2.
4. Keep `units-count.test.ts` under about 10 seconds.
Comments say why, in prose, naming the ruling, and name no model. In a block comment write no `in-times` between two apostrophes.

## Checks
- **Tests go to GitHub, several files in one send** (his word): from `raptor-port/`, in the background, `node scripts/ci/tests-send.mjs --chat 566 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it
  prints `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If it says the sends are full, try again about every 45 seconds; after 12 tries use the PC, one file at a time
  (`npm test -- src/engine/<file>.test.ts`). What is sent is public: nothing private in a test.
- First send: the new and changed tests with TODAY'S code. It must FAIL, naming them; keep the output. Tests of what already works will pass there: list them.
- Then the build, and one send of `units`, `units-match`, `units-count`, `listmatch`, `pendunits`, `trafficmarks`, `intimes`, `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`,
  `src/ui/intimesadd.test.tsx`.
- `npm run build` and `npm run lint:changed` on the PC, by the project's usual route: no new finding. While a send runs, do these; do not wait idle.
- The design's breaks, made on your built files, not on the prototype: copies in your scratch, plain Node files bundled with the project's rolldown. Independent runs side by side in one command, at most three at once (the PC
  is shared), about a minute each. Never fewer runs to save time.
- Your built files beside the prototype on the design's random days, both ways: the same number, order and names on every one. 100 lines a list: the design's times or better.
- Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell. Never use encoded or inline loaders (`--import=data:`): they set off his antivirus.

## Report (your last message; write no report file)
Status; files changed; how the new tests failed first; every expected value changed, old and new, with its ruling; the limit you kept and its times; each break and what caught it; checks with counts and seconds; where you left
the prototype and why; what you had to read into the design; what you did not check.
