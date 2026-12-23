# Work order: [DRAFT-COUNT-HANDOVER] step 1, the third fix round (chat 544, 23 Dec 26; a fresh Opus, effort high)

You BUILD, tests first. The hosting chat checks and commits. HIGH RISK. Commit nothing, push no branch, switch no branch,
install nothing; `HANDOFF.md`, rulings, designs and plans are not yours. Start no other agents; stop only what you started.
Folder: `D:/raptor-work/chats/Raptor/elastic-cerf-38e2bf`, only `raptor-port/src/engine/` and the rows of
`raptor-port/docs/file-map.md` that name what you change. Scratch: `D:/raptor-work/544/build/`. All else is read-only; do not
open `D:/raptor-work/544/host/` or `D:/raptor-work/519/host/` (the host's separate check).

## Read first
1. THE DESIGN, whole: `raptor-port/docs/superpowers/briefs/2026-12-23-draft-count-step1-third-fix-design.md`. Its prototype,
   proved by its writer and by the host apart: `D:/raptor-work/543/fable/proto/`. Copy the behaviour exactly; tidy names, types, comments.
2. The full rows of D4313 and D4314: `grep -h '^| D4313 |' .claude/decisions-full/scheduler.md` (the shell, not the Grep tool).
3. `listmatch.ts`, `units.ts`, `reporting.ts` (to `clocklessWords`), and the tests `units`, `units-match`, `units-count`, `listmatch`.

## Build
The design's part 3, as written. Not changed in what they give: `eachClock`, `intimeTime`, `intimeFold`, `parseReportingLines`;
`lineup.ts`, `trafficmarks.ts` and `canonical.ts` not by one letter. Fault (c) is not a finding: no code and no test for it.

## Tests (the design's part 6, all ten), and these gaps from earlier readers, each a break every test passed
Worked cases with whole lines, both ways. For each, make the break on a copy and see the new test catch it.
1. Namesakes: the second one renamed on its row. `VL 06:00 WX, FERRY, RU 07:00` (VL, vl, RU) to `RU 07:00, VL 06:10 LOW, CREW`
   (VL, HK, RU): five, two removed, two added, the rename.
2. A callsign with a space typed after it (`VL ` on the row, renamed the same day): still the same formation.
3. A line of spaces only is no wording: it is never "known again".
4. `24:30` and `10:60` are no clocks (only `25:90` is tested, which breaks both limits at once).
5. `500/1000 FT` is a range; `HELO 0900 / 500 FT` moved and retimed is one line (the app writes its own lines with ` / `);
   `500-1000  FT` with two spaces; `T/O.0900` ends in a time; `XA100-900` is no altitude.
6. The two ranks (stood over known, known over left over) by a worked case each. Today only random days catch them.
7. In `sameLines`, a wording whose lines name different formations names none: taking the last line's must fail, as the first's does.
Keep a test file under about 10 seconds. Add the second random generator BESIDE the one in `units-count.test.ts`, so no pinned value
moves. No existing expected value changes; if one would, STOP that part and show it. Never loosen or remove a test (D4303).
Comments say why, in prose, naming the ruling, and name no model. In a block comment write no `in-times` between two apostrophes.

## Checks
- **Tests go to GitHub, several files in one send** (his word): from `raptor-port/`, in the background,
  `node scripts/ci/tests-send.mjs --chat 544 --files "src/engine/a.test.ts src/engine/b.test.ts"`. Change nothing until it prints
  `SNAPSHOT TAKEN`. The last line decides: PASSED, FAILED, WRONG COMMAND or NO RESULT. If it says the sends are full, try again about
  every 45 seconds; after 12 tries use the PC, one file at a time (`npm test -- src/engine/<file>.test.ts`). What is sent is public:
  nothing private in a test.
- First send: the new tests with TODAY'S code. It must FAIL, naming them; keep the output. Tests of what already works will pass there: list them.
- Then the build, and one send of `units`, `units-match`, `units-count`, `listmatch`, `pendunits`, `trafficmarks`, `intimes`,
  `rallybox`, `scrally`, `canonical`, `canonical.wire` (all `src/engine/`), `src/state/inputcount.test.ts`, `src/ui/intimesadd.test.tsx`.
- `npm run build` and `npm run lint:changed` on the PC: no new finding. The prototype was never type-checked.
- The breaks: the design's three, those above, and one for each new step of `sameLines` (the most alike way; the ranked taking where the
  order is new). On copies in your scratch, plain Node files bundled with the project's rolldown, a few at a time, about a minute each.
- `intimeFold`, `intimeTime` and `parseReportingLines`, the committed file beside the new one, on many different texts: the same.
- 100 lines a list: the design's times or better.
- Write files that hold a backslash with the Write tool; a guard refuses them typed into the shell. Never use encoded or inline loaders
  (`--import=data:`): they set off his antivirus.

## Report (your last message; write no report file)
Status; files changed; how the new tests failed first; any expected value changed (should be none); each break and what caught it; checks
with counts and seconds; where you left the prototype and why; what you had to read into the design; what you did not check.
