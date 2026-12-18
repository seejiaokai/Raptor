# Brief — write and prove the missing test cases for one group of the Insights rules (chat A279, 5 Dec 26)

You are a fresh Opus builder. You write TESTS ONLY. No app file changes are kept, anywhere. Do not open `HANDOFF.md`.

## What this job is

The owner ruled (D3306, D3307) that a built rule written out on a rulings page may leave the page once tests are
PROVED to hold every claim it makes. A helper has already listed the claims of your group's lines and sorted them;
the claims sorted NOT HELD each have a missing test case written out. You write those cases and prove each one.
The rules are built already: every new case must PASS the moment it is written.

## Paths

- The sort report for your group (READ IT FIRST, whole): `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/sort-<GROUP>.md`
  — every row sorted NOT HELD is yours unless this message says otherwise; rows marked "(browser)" are NOT yours.
- The repository (READ ONLY — for the rulings' full rows and nothing else):
  `C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7`;
  a ruling's full row: `grep -h '^| D529 |' .claude/decisions-full/*.md` (the shell's grep). The page lines:
  `.claude/rules/decisions/scheduler.md`, "### Insights" under "## Built, stated here" (lines 527–543).
- YOUR scratch copy — the only place you edit: `D:/raptor-work/a279/<COPY>/raptor-port` (Git Bash:
  `/d/raptor-work/a279/<COPY>/raptor-port`). It is an exported folder with no link to the repository, the same commit.
  Its `node_modules` is a link to the installed packages: never delete, move or reinstall it; never `npm ci`.
  First make sure it is clean: `cd /d/raptor-work/a279/<COPY> && tar -xf ../base.tar` (restores every exported file).
- Your proof log: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/newtests-<GROUP>.md` — written with
  the Write tool, saved after every case (a log only in your final message is lost).

## Writing a case

- Put it in the existing test file whose harness the sort report names (or the one that fits best), **appended at the
  END of that file**, under one marker comment for the batch:
  `/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */`
  (one marker a file; later cases go under it). Do not move, rename or reorder anything already in the file.
- Do not add an import to an existing file unless the case cannot be written without it; if you add one, put it on
  its own new line directly after the file's last import and list it in your report.
- **The title** starts with the ruling number(s) the claim comes from and says the claim in plain words, so the title
  alone tells a reader what would be wrong if it failed, e.g.
  `it('D529 — a Mission edit that leaves the formation needing an answer asks Blue or Red by itself', …)`.
  Titles are unique within the file; no `.only`, `.skip`, `.todo`.
- **One claim, one named assertion.** Each claim gets an `expect` of its own with a message naming the claim
  (`expect(x, 'the button goes when the Remarks box is left').toHaveLength(0)`). A case may hold two or three closely
  tied claims if each has its own assertion; say which assertion holds which claim.
- Go through the app's real routes, as the neighbouring tests do (the mounted `App`, real clicks and focus events,
  the real commands) — never by setting inner state that the claim is about. A claim about what is on screen is
  asserted on what the mounted page holds.
- Assert the thing the claim says, tightly: an exact word with `toBe`, an exact count with `toHaveLength` /
  `toBe(n)` — never `toContain` on a string something else could satisfy, never "greater than 0" where the number is
  known.
- Match the file's own style (the `src/ui` tests here are dense; engine tests too). Comments say WHY, briefly.
- **Strengthening an existing test** is allowed only by ADDING an assertion to it where the sort report says the
  existing test already walks the route but never asserts the claim (never remove, loosen or reword an existing
  assertion or title). List every such addition.
- Never change an app file to make a case pass. **If a case you believe is right FAILS on the untouched app, stop
  on that case:** do not bend the test, do not touch the app. Write down exactly what the app did against what the
  page line says, with the output, as a DISAGREEMENT for the host, and go on to the next case.
- If a claim turns out not testable in a unit test after a real attempt, say why and what kind of test would hold it.

## Proving a case (every new case and every added assertion)

1. It passes on the untouched app: `cd /d/raptor-work/a279/<COPY>/raptor-port && npx vitest run <file> -t "<a unique
   part of the title>" > ../run.txt 2>&1; echo exit $?` — read the tail, and check the number of tests run is 1 (a `-t`
   that matches nothing "passes" with 0 tests).
2. Break the APP so that this ONE claim is false and as little else as possible (for a number or an exact word: two
   breaks, one after the other — too many and too few; the wrong word and no word).
3. Run it again: it must FAIL at the assertion you named for the claim — read the file, line, expected and received.
   A crash, a timeout or another assertion failing does not count: fix the TEST until the named assertion is what
   fails (or split the case), then re-prove.
4. Undo the break exactly; it passes again.
5. Log it: `### <claim id> — <claim>` · the test file, title, the assertion and its line · the break (file, line,
   before → after) · result 1 (passed, 1 test) · result 2 (failed at <file:line>, expected X received Y) · result 3
   (passed). One break a run; never two changes at once.

## Finishing

- Run each test file you touched, whole, once: all its tests pass. Note its run time before and after your cases if
  you can (`Duration` in vitest's last lines).
- Restore every app file: `cd /d/raptor-work/a279/<COPY> && tar -df ../base.tar 2>&1 | grep -v -E 'Mode|Uid|Gid|Mod time' | grep -v node_modules`
  must list ONLY the test files you changed (as "Contents differ" / "Size differs"). Paste what it printed.
- Leave the test files in the scratch copy as they are — the host copies them into the repository.
- No browser tests, no build, no full suite, no git, no push. Single test files only.

## Your final message (short)

A table: claim id · test file · title · assertion (line) · proved (yes / no, log entry). Then: every assertion
added to an existing test; every import added; every DISAGREEMENT (a case that failed on the untouched app); every
claim you could not hold and why; the files you changed; minutes spent; the restore check's output.
