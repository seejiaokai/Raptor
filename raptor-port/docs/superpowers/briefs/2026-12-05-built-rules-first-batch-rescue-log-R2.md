# Rescue log R2 — Insights counting and drawing (chat A279, 5 Dec 26)

Scratch copy: `D:/raptor-work/a279/s4/raptor-port`. Every app break restored with `tar -xf ../base2.tar raptor-port/<path>`.
Before I started, the copy already differed from base2.tar in 19 lines of listing (scripts, e2e spec, CLAUDE.md etc. — tonight's state, not mine): `r2-basediff.txt`.

## Claim 1 — 538.1 (second row) and 528.10: any unanswered role among answered ones, no split for that person

Row's words (D523): "if any is unresolved for a person, their whole bar remains an ordinary total rather than showing a misleading complete breakdown."

- Opus's break 1 REPRODUCED. File `src/ui/insights-html.ts`, `split=I.tracking && mix && !mix.unresolved` → `split=I.tracking && mix && (!mix.unresolved || (mix.unresolved===1 && (mix.blue+mix.red)>0))`. Run of `src/ui/insights-mix.test.tsx`: 2 failed / 10 passed. MIX4 and MIX15 PASSED (so they do not hold the "among answered ones" case). Failed: `D523 D526 D530 — once his only unanswered role is chosen…` at 'unanswered: no split yet', and my new case (below) at 'one unanswered among answered blue and red: no split'.
- The existing set-up assertion 'unanswered: no split yet' IS a correct holder: its man has one plain ACM (blue, automatic) and one ACM with a DS cue (unanswered) — exactly one unanswered among an answered one. But it is labelled a set-up step of a case about something else, and its man has no red; so a case of its own was written.
- NEW CASE · `src/ui/insights-mix.test.tsx` · `D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar`
  - Set-up: one man, a plain ACM (blue), an exact RED (red), an ACM that then gets 'DS FOR VL' in its remarks (unanswered). Guard 'set-up: with all three answered (none unanswered) his bar splits'; 'set-up: his total is still his three sorties'.
  - Assertions: 'one unanswered among answered blue and red: no split' (`.mix-segments` null); 'one unanswered among answered blue and red: his ordinary total bar' (`.fill` present).
  - Untouched: PASS.
  - Break A (one unanswered splits, the change above): FAIL at 'one unanswered among answered blue and red: no split'. Restored: PASS.
  - Break B, the other way (never split: `split=false`): FAIL at the guard 'set-up: with all three answered (none unanswered) his bar splits' — so zero unanswered must split for the case to run. Restored: PASS.
  - Break C (no ordinary bar for an unresolved man: `class="fill"` → `class="${I.tracking&&mix&&mix.unresolved?"nofill":"fill"}"`): FAIL at 'one unanswered among answered blue and red: his ordinary total bar'. Restored: PASS.
- Re-cite: 538.1 second row and 528.10 → the new case, assertions 'one unanswered among answered blue and red: no split' (and 528.11/538.2's "ordinary total bar" may add '…: his ordinary total bar').

## Claim 2 — the claims resting on one case of a loop-made test (528.4–528.6, 533.1–533.3, 535.6; 533.7)

Rows' words: D518/D531 "a mission of exactly DS, red or red air counts red with no question"; D518 "a mission that contains DS or red without being exactly one of the three (DS-2, red air 2, ACM/DS) asks — never counted blue or red by guessing"; 535.6 "the exact DS, red and red air missions get no override". Register row 533.7 names six cases: DS-2, DS2, RED AIR 2, REDAIR2, RED-AIR2, ACM/DS.

FINDING while doing it: the loop case `%s is exact automatic Red, even with a contrary stored answer` stores an answer with the id 'unused' — not a valid answer — so the resolver throws it away whatever it does with exact missions. Break: exact DS takes a VALID stored answer (the first DS break below). The loop case PASSED (exit 0). So 535.6 ("no override") was not held by it at all; the new cases store a valid Blue answer (a guard asserts it is valid).

NEW CASES · `src/engine/mission-role.test.ts` (9, after the marker) — titles verbatim:
- `D518 D531 — a mission of exactly DS counts red with no question, even with a valid stored Blue answer` — 'DS: counts red, the stored Blue answer not taken'; 'DS: no question'; guard 'set-up: the stored Blue answer is a valid one for this formation'
- `D518 D531 — a mission of exactly RED counts red with no question, even with a valid stored Blue answer` — 'RED: counts red, the stored Blue answer not taken'; 'RED: no question'
- `D518 D531 — a mission of exactly RED AIR counts red with no question, even with a valid stored Blue answer` — 'RED AIR: counts red, the stored Blue answer not taken'; 'RED AIR: no question'
- `D518 D531 — a mission of DS-2 asks blue or red and is not guessed` — 'DS-2: asks'; 'DS-2: not guessed'
- `D518 D531 — a mission of DS2 asks blue or red and is not guessed` — 'DS2: asks'; 'DS2: not guessed'
- `D518 D531 — a mission of RED AIR 2 asks blue or red and is not guessed` — 'RED AIR 2: asks'; 'RED AIR 2: not guessed'
- `D518 D531 — a mission of REDAIR2 asks blue or red and is not guessed` — 'REDAIR2: asks'; 'REDAIR2: not guessed'
- `D518 D531 — a mission of RED-AIR2 asks blue or red and is not guessed` — 'RED-AIR2: asks'; 'RED-AIR2: not guessed'
- `D518 D531 — a mission of ACM/DS asks blue or red and is not guessed` — 'ACM/DS: asks'; 'ACM/DS: not guessed'

All 9 PASS untouched. 18 breaks, one a run, all in `src/engine/mission-role.ts` (line `if (['DS', 'RED', 'RED AIR'].includes(mission)) return { context, role: 'red', conditional: false }` or `let role: MissionSide | null = null`), each run of the 9 cases: exactly 1 failed, 8 passed, at the named assertion; each restored and identical; all 9 PASS after. Full transcript: `r2-claim2-breaks.txt`.
- For each of DS / RED / RED AIR: (a) that one mission alone takes a valid stored answer → fails at '<M>: counts red, the stored Blue answer not taken' (got 'blue'); (b) that one mission alone gets `conditional: true` → fails at '<M>: no question'. The other two exact cases pass in each run.
- For each of the six: (a) that one mission added to the exact list → fails at '<M>: asks' (got false); (b) `let role = mission === '<M>' ? 'red' : null` → fails at '<M>: not guessed' (got 'red'). The other cases pass in each run.

Re-cite: 528.4/533.1 → DS case 'DS: counts red…' (+ 'DS: no question' for "no question"); 528.5/533.2 → RED; 528.6/533.3 → RED AIR; 535.6 → the three '…counts red, the stored Blue answer not taken' (the old citation does not hold it); 533.4 (engine side) → the three '<M>: no question'; 533.7 → the six '<M>: asks'; 533.8 → the six '<M>: not guessed'.

## Claim 3 — line 542 / D478: every figure follows each day's latest published version

Row's words (D478): "Every figure of the window follows it (sorties, formations, hours, issues by day and by type)"; the register's note adds who is not flying (D478's build pins it too). Split into: (a) a change waiting on published Tuesday does not move the figure; (b) once the amendment goes out, it does.

Breaks, all in `src/engine/insights.ts`, one figure a run (full changes in `r2-claim3-breaks.txt`):
- "read from the working copy": computeInsights also computed once over the working copy (`DAYS` from data, `EVD`, `workingWarn()`), and that one returned field taken from it.
- "frozen": that one returned field cached at its first reading in the run (so it stays at the version before the amendment).

WHAT THE EXISTING CASE HOLDS — `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment`:
| Figure | working-copy break (a) | frozen break (b) |
|---|---|---|
| sorties (week) | fails at "on ${page}: nothing in the window has moved" | fails at `expect(after.sorties).toBeLessThan(before.sorties)` (no message) |
| formations (week) | fails, same "nothing … moved" | fails at `expect(after.forms).toBe(before.forms - 1)` (no message) |
| a man's sorties (flying list) | fails, "nothing … moved" | fails at 'the man taken off flies one fewer' |
| WHO IS NOT FLYING | **PASSES — not held** | **PASSES — not held** |
| issues by type | fails, "nothing … moved" | fails at 'the hidden warning is out of "by type"' |
| by day (sorties, formations, issues) | fails, "nothing … moved" | fails at 'the cancelled formation is gone from the count' |
| work hours | fails, "nothing … moved" | fails at 'and works fewer hours' |
| issues (week tile) | fails, "nothing … moved" | **PASSES — not held after the amendment** (only the by-day issue count is checked against the day's bar) |
So the existing case holds (a) for every figure except who is not flying (its changes never move that list — the man taken off still flies elsewhere), and (b) for all but who is not flying and the week's issues total.

NEW CASES · `src/ui/insights-published.test.tsx`, describe `IN1 (D478) — each figure on its own: waiting moves it not, the amendment moves it` — titles verbatim:
1. `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` — "waiting: the week's sorties have not moved", "waiting: the week's formations have not moved", "waiting: Tuesday's sorties have not moved", "waiting: Tuesday's formations have not moved"; "amended: the week's sorties are fewer by the formation's aircraft", "amended: the week's formations are one fewer", "amended: Tuesday's sorties are fewer by the formation's aircraft", "amended: Tuesday's formations are one fewer".
2. `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment` — 'waiting: his sorties have not moved', 'waiting: his work hours have not moved'; 'amended: he flies one fewer', 'amended: he works fewer hours'.
3. `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` — "waiting: the week's issues have not moved", "waiting: Tuesday's issues (by day) have not moved", 'waiting: the long work day count (by type) has not moved'; "amended: the week's issues are one fewer", "amended: Tuesday's issues (by day) are one fewer", 'amended: the long work day count (by type) is one fewer'.
4. `D478 — a man not flying put on a seat on published Tuesday: he leaves the list of who is not flying only with the amendment` — 'waiting: he is still listed as not flying'; 'amended: he is no longer listed as not flying'. (The man is the first non-special id of the published week's not-flying list — 'shaft' in tonight's demo week; guarded by 'set-up: someone on the roster is not flying this week'.)
All four PASS untouched (file 12/12). Each of the 16 breaks failed the matching new case at its own named assertion, the other new cases passing (the by-day break, one object holding day sorties, formations and issues, fails cases 1 and 3, each at its by-day assertion):
- sorties: (a) "waiting: the week's sorties have not moved" (30 vs 32); (b) "amended: the week's sorties are fewer by the formation's aircraft" (32 vs 30)
- formations: (a) "waiting: the week's formations have not moved"; (b) "amended: the week's formations are one fewer"
- a man's sorties: (a) 'waiting: his sorties have not moved'; (b) 'amended: he flies one fewer'
- who is not flying: (a) 'waiting: he is still listed as not flying'; (b) 'amended: he is no longer listed as not flying'
- by type: (a) 'waiting: the long work day count (by type) has not moved'; (b) 'amended: the long work day count (by type) is one fewer'
- by day: (a) "waiting: Tuesday's sorties have not moved" + "waiting: Tuesday's issues (by day) have not moved"; (b) "amended: Tuesday's sorties are fewer by the formation's aircraft" + "amended: Tuesday's issues (by day) are one fewer"
- work hours: (a) 'waiting: his work hours have not moved' (400 vs 765); (b) 'amended: he works fewer hours'
- issues (week): (a) "waiting: the week's issues have not moved"; (b) "amended: the week's issues are one fewer"
Every app file restored identical after each break; file 12/12 after.

## Claim 4 — line 543 / D516: a duty is not a blue sortie merely because its wording lacks Red/DS

Row's words: "A duty is not a blue sortie merely because its wording lacks Red/DS." Claim: tracking on, an SC / AVALON / BB standby line that does not fly adds nothing to a man's blue count, nor red.

NEW CASES · `src/engine/insights-mission-mix.test.ts` (after the marker), a man ('ignite') flies one plain ACM Monday and stands by on Tuesday, nothing typed; guard 'set-up: his one sortie is the ACM; the standby line does not fly':
- `D516 — with tracking on, an SC standby duty that does not fly adds nothing to his blue count, nor his red` — 'SC standing by: his blue count is his ACM alone'; 'SC standing by: his red count is none'
- `D516 — with tracking on, an AVALON standby duty that does not fly adds nothing to his blue count, nor his red` — 'AVALON standing by: …' (same two)
- `D516 — with tracking on, a BB standby duty that does not fly adds nothing to his blue count, nor his red` — 'BB standing by: …' (same two)
All PASS untouched (file 8/8). 6 breaks in `src/engine/insights.ts` (before the standby loop's `const fl=…`: for that one duty kind, every seated row that does not fly adds 1 to the man's blue — or red — count): each failed only its own duty's case, at '<KIND> standing by: his blue count is his ACM alone' (2 vs 1) or '<KIND> standing by: his red count is none' (1 vs 0). The existing `SC/AVALON/BB remain outside flying load and tracking changes no work-hours total` and `SC AM standing by: no sortie, …` PASSED every one of the 6 breaks — they did not hold this claim. Restored identical; 8/8 after. Transcript `r2-claim4-breaks.txt`.

What the app draws for a standby line that ACTUALLY flies (reported, not pinned): the engine counts that row's sortie in the man's total and in a separate 'standby' count, never blue, red or unanswered; the split bar then draws it as a third part after blue and red, grey (the style sheet's third ink colour), with the hover text "Standby rows that flew"; the numbers beside the bar show only the blue and red counts and his total. No case written for it (a question waiting for the owner).

## Claim 5 — line 530 / D513: nothing to do; no gap met.

## End
Touched files run whole: mission-role.test.ts 31/31, insights-mission-mix.test.ts 8/8, insights-mix.test.tsx 12/12, insights-published.test.tsx 12/12. tar diff against base2.tar: only test files beyond the 19 lines that differed before I started (`r2-basediff.txt` / `r2-enddiff.txt`; the one new line is mission-role.test.ts); no app file left broken.
