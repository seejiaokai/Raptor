# Brief — sort and prove one group of the scheduler page's built Insights rules (chat A279, 5 Dec 26)

You are a fresh helper. You have not seen any earlier sorting of these rules; do not open any file named
`*built-rules-sort-pilot*` or `*rules-pages-tighten-measure*`, and do not read `HANDOFF.md`. Work only from what this
brief names.

## What this job is

The owner ruled (D3306, D3307) that each BUILT rule written out on a rulings page is sorted against the tests that
name it. A rule's line may leave the page only when a test is PROVED to hold every claim the line makes. You do two
things for your group of lines: (A) list the claims and sort each; (B) prove each claim you sorted HELD, by breaking
the app in a scratch copy and watching the named test fail.

No rule is dropped or changed. You change NOTHING in the repository. You write only: your report file, your break
log, and edits inside YOUR scratch copy (all paths below).

## Paths

- The repository (READ ONLY): `C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7`
  - the page: `.claude/rules/decisions/scheduler.md` — your lines are given by number below; the sub-section is
    "### Insights" under "## Built, stated here: their tests hold only part" (lines 527–543).
  - a ruling's full row (one long line; use the SHELL's grep, the Grep tool hides long lines):
    `grep -h '^| D512 |' .claude/decisions-full/*.md`
  - later rulings that changed or narrowed one: `grep -h -o '^| D[0-9]* |.\{0,400\}' .claude/decisions-full/*.md | grep 'D512'`
    and `grep -n 'D512' DECISIONS-ARCHIVE.md | cut -c1-300`.
  - the app: `raptor-port/src` (engine `src/engine/insights.ts`, `insights-config.ts`, `mission-role.ts`; state
    `src/state/mission-roles.ts`; screens `src/ui/insights-html.ts`, `mission-role-offer.ts`,
    `ScheduleInsightsMenu.tsx`, `logic-html.ts`, `Modals.tsx` and what they call).
  - the tests: `raptor-port/src/**/*.test.ts(x)` and the browser tests `raptor-port/e2e/*.spec.ts`. Find the tests
    that name a ruling by its number (`grep -rn 'D529' raptor-port/src raptor-port/e2e --include=*.test.* --include=*.spec.ts -l`)
    AND by key words — several of these rulings are named by no test.
- YOUR scratch copy (an exported folder, no link to the repository; break the app here and only here):
  `D:/raptor-work/a279/<YOUR COPY>/raptor-port` — in Git Bash `/d/raptor-work/a279/<YOUR COPY>/raptor-port`.
  It is the same commit as the repository. Its `node_modules` is a link to the installed packages — never delete,
  move or reinstall it; never run `npm ci` / `npm install`.
- Your report: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/sort-<YOUR GROUP>.md`
- Your break log: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/breaks-<YOUR GROUP>.md`
  Write both with the Write tool, and SAVE AS YOU GO (after each line of the page is finished) — a report only in
  your final message is lost.

## Part A — the claim list, from the full rows

For each of your page lines:

1. Open EVERY ruling the line cites — its whole full row — and the later rulings that changed it. Read the page line
   as the rule and the full rows as its detail. The line states the rule as it stands now; where a row says more
   than the line, note it under "In the rows, not on the line" (do not add it as a claim of the line unless the line
   points to it — "the page's twelve readings stand" style pointers ARE written out claim by claim). A passage a row
   marks as "the agent's reading" is listed as such.
2. Split the line into CLAIMS. A claim is one way the app could be wrong: a condition and what must then happen
   (or must never happen). "X and Y show" is two claims. An exact word on screen is a claim. A number is a claim.
   "Never" and "only" clauses are claims of their own. Be fine-grained: when in doubt, split.
3. Sort each claim:
   - **HELD** — name the test file, the exact test title (the string in `it(...)` / `test(...)`, with any
     `describe` titles above it), and the one assertion that holds THIS claim (quote it, with its line number).
     The standard: that assertion fails if this one claim is made false in the app and nothing else changes. A test
     that would still pass with the claim false (it asserts something looser, or something else satisfies it — a
     "contains Blue" the colour key also satisfies) is NOT HELD. For how something LOOKS or where it SITS, only a
     browser test that measures what the browser draws counts — a unit test that reads a class name or the style
     sheet's text does not.
   - **NOT HELD** — write the missing test case out: the set-up, the action, the exact assertion, and whether it is
     a unit test (which file's harness it would reuse) or must be a browser test.
   - **CANNOT** — no test could hold it; say why. (Rare. "Hard to test" is NOT HELD, not CANNOT.)
   - **NOT BUILT** — the app does not do it at all.
   - If the claim is held only by a BROWSER test (`e2e/*.spec.ts`), sort it "HELD (browser — not proved here)" and
     do not run it; the host proves those.
4. List every place the page line, the full rows, the app and the tests DISAGREE — a word on screen that differs from
   the line, behaviour the line does not allow, a test asserting the opposite. List, do not judge, do not fix.

Standing exclusions (do not raise these): a scheduler is always an admin — a scheduler who is not one is not a case
(D785); a problem that lives only in data already stored is not a finding (D56).

## Part B — prove each HELD claim, one break at a time (unit tests only)

For each claim you sorted HELD by a unit test, in YOUR scratch copy:

1. **Baseline:** the named test passes on the untouched copy:
   `cd /d/raptor-work/a279/<YOUR COPY>/raptor-port && npx vitest run <file> -t "<title or a unique part>" > /d/raptor-work/a279/<YOUR COPY>/run.txt 2>&1; echo exit $?`
   then read the tail of `run.txt`. Check the count of tests run is what you expect (a `-t` that matches nothing
   "passes" with 0 tests — that is not a baseline).
2. **Break:** change the APP (never the test) so that this ONE claim is false and as little else as possible. For a
   number or an exact word, make TWO breaks, one after the other, each undone before the next: too many and too few;
   the wrong word and no word.
3. **Run the same test.** It must FAIL at the assertion you named for the claim — read the failure: the file, the
   line and the expected/received. A crash, a timeout, a failure in a different assertion or a different test does
   not count: the claim is then NOT proved (re-sort it NOT HELD with what happened, or find the assertion that does
   fail and re-name it, saying so).
4. **Undo** the change exactly, run again: it passes.
5. **Log it** in your break log, one entry a break:
   `### <claim id> — <claim in a few words>` · the change (file, line, before → after, verbatim) · the test file,
   title and assertion · result 1 (baseline: passed, N tests) · result 2 (broken: failed at <file:line>, expected X
   received Y — or what else happened) · result 3 (restored: passed).
   One break a run; never two changes at once.

Rules for Part B:
- Edit only files under your scratch copy's `raptor-port/src`, never a `*.test.*` file, never the repository.
- The engine files are written in a dense one-line style — change only what the break needs.
- If a break cannot be made without falsifying a second claim too, say so in the log and make the narrowest you can.
- If the same assertion is named for several claims, each claim still gets its own break.
- When you finish, restore everything: `cd /d/raptor-work/a279/<YOUR COPY> && tar -df ../base.tar 2>&1 | grep -v node_modules | head`
  must print nothing (the copy is byte for byte the export again). Say in your report that you ran it and what it printed.
- No browser tests, no `npm run build`, no full test suite — single test files only. Never push, commit or run git
  in the repository beyond reading.
- Do NOT write the missing tests. That is the next step, after the host has checked your list.

## Your report file — the shape

```
# Sort — group <G>, lines <…> (helper report, chat A279)
## Line <n>: "<first words…>" [rulings]
Rulings opened: D… (each: one line on what the row adds or changes)
| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? (break log entry) |
…
In the rows, not on the line: …
Disagreements (page / rows / app / tests): …
Line verdict: HELD WHOLE (every claim proved) | NEEDS n CASES | KEEPS A REMAINDER (what words would stay)
## Re-proved numbers (if any were given to you)
## Summary: lines; claims; HELD and proved; HELD but the break did not fail the named assertion (re-sorted);
   HELD (browser); NOT HELD; CANNOT; NOT BUILT; missing cases (unit / browser); breaks run; minutes spent on A and on B
```

Number claims `<line>.<k>` (e.g. `533.4`). Your final message to the host is short: the summary table, the
disagreements, anything that stopped you, and the two file paths.
