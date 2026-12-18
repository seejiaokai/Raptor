# Build brief — the register of rules held by tests, and the check that keeps it (chat A279, 5 Dec 26)

You are an Opus builder. Build exactly this, in the repository working copy
`C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7` (branch
`claude/built-rules-first-batch-274`). Do NOT commit, push, switch branch or run git beyond reading. Other helpers are
reading this working copy at the same time: touch ONLY the files named below. Do not open `HANDOFF.md`.

## Why

His D3306/D3307: a built rule written out on a rulings page may leave the page once tests are proved to hold every
claim it makes. The line is then moved whole to a register, `raptor-port/docs/held-by-tests.md`, with each claim's
test file, test title and assertion beside it. The plan
(`raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md` §2.6 and §3 "Keeping a held rule held
afterwards" — read those two passages) asks for a small check: the document check reads the register and FAILS when a
test title it names no longer exists or is skipped. It cannot know an assertion was weakened; it only guards the
title.

## What to build

1. **`raptor-port/docs/held-by-tests.md`** — the register's skeleton, no rule entries yet (the host fills it later).
   Use this text, then stop (no entries):

   ```
   # Built rules held by tests — the register (searched, never loaded)

   A built rule that left a rulings page because tests hold every claim it makes (his D3306, D3307; the plan,
   `superpowers/plans/2026-12-04-built-rules-sort-plan.md`). Each entry is the page line as it stood, moved whole,
   and under it every claim with the test that holds it — proved by breaking the app in a scratch copy and watching
   that assertion fail. Nothing here is loaded into a chat: **search it for the screen or the rule before changing
   or checking that screen**, as the look-only rows are searched (`grep -n -i 'insights' raptor-port/docs/held-by-tests.md`).

   **Keeping a rule held.** The document check (`npm run docsize`) fails when a test title named here no longer
   exists or is skipped. It cannot see a weakened assertion: a change that removes or loosens an assertion named
   here either supplies proved cover in the same change or puts the line back on its page
   (`bug-check-checklist.md`).

   **The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
   `raptor-port/`), the third the test's title exactly as its source writes it, each in a code span.

   ## The scheduler's page — `.claude/rules/decisions/scheduler.md`
   ```

   (Keep the wording; you may fix a path if one is wrong. Lines at most 120 characters.)

2. **`raptor-port/scripts/held-by-tests.mjs`** — a small module, no dependencies beyond `node:fs` / `node:path`:
   - `export function parseRegister(text)` → the list of `{ line, file, title }` for every Markdown table row whose
     SECOND cell is one code span holding a path that ends `.test.ts`, `.test.tsx`, `.test.mjs` or `.spec.ts`, and
     whose THIRD cell is one code span (the title). A code span may be written with one or with two backticks
     (`` `x` `` or ``` ``x`` ```), so that a title containing a backtick or a `|`-free template literal can be
     quoted; a `\|` inside a cell is an escaped pipe and is part of the cell. Header and separator rows, and rows
     whose second cell is not such a path, are ignored. A row whose second cell IS such a path but whose third cell
     is not a code span is an error (returned, not thrown).
   - `export function findTitle(source, title)` → `'held' | 'missing' | 'skipped'`:
     - `held` when the source has at least one test declared with exactly that title string that is not skipped;
     - a test declaration is `it(`, `test(`, or either with modifiers (`it.each(…)(`, `test.each(…)(`,
       `it.concurrent(`, `test.only(` …), whose FIRST argument is a string literal — single quotes, double quotes
       or a template literal — equal to the title as written in the source (compare the literal's raw text between
       its quotes; for a template literal the register cites it raw, `${tag}` and all);
     - `skipped` when every declaration of that title is skipped: its own modifier chain contains `skip`, `todo` or
       `fixme`, or it is `xit(` / `xtest(`, or it sits inside the body of a skipped `describe` (`describe.skip(`,
       `describe.todo(`, `xdescribe(`, `test.describe.skip(`, `test.describe.fixme(`) — enclosure worked out from the
       source text by bracket depth, with strings, template literals, regex-free heuristics and comments handled
       well enough that a `{` or `(` inside a string or a comment does not throw the depth off;
     - `missing` otherwise (the title appears nowhere as a test's first argument — appearing only in a comment, in a
       `describe(` title or inside another string does not count).
   - `export function checkRegister({ registerPath, root })` → an array of failure strings (empty = pass). For each
     parsed row: the file must exist under `root` (the `raptor-port/` folder); `findTitle` must say `held`. Each
     failure names the register's line number, the file, the title and what is wrong, and ends with what to do:
     "supply proved cover in the same change, or put the rule's line back on its page (docs/held-by-tests.md)".
     A register file that does not exist is one failure.
   - House style: this folder's scripts are plain ESM `.mjs` with prose comments that say WHY above the code — match
     the neighbours (`docsize-reads.mjs`, `docsize-rulings.mjs`). Keep it small and readable.

3. **`raptor-port/scripts/held-by-tests.test.mjs`** — its self-test, in the SAME style and runner the neighbouring
   `scripts/*.test.mjs` files use (read `lean-copy.test.mjs`, `records-merge.test.mjs`; find how they are run —
   `package.json` scripts and `.github/workflows/*.yml` — and wire the new test file in the same way, in the same
   place, if they are wired by name). Cases at least: a held title in each quote style; `it.each(…)('title')`;
   a title only in a comment → missing; only in a `describe(` title → missing; `it.skip` → skipped; `test.fixme` →
   skipped; inside `describe.skip(… { … })` → skipped; inside `test.describe.skip` → skipped; one skipped and one
   live declaration of the same title → held; a brace inside a string before the test does not break enclosure;
   a renamed title → missing; a missing file → failure; a row with a two-backtick code span; a row whose second
   cell is not a test path → ignored; the real register file in the repository passes (`checkRegister` on it
   returns `[]`).

4. **`raptor-port/scripts/docsize.mjs`** — call the check, the smallest change that fits the file: import
   `checkRegister` at the top with the other imports, and add its failures where the structural (non-size) checks
   collect theirs, so that `npm run docsize` fails with those messages and it also runs at the end of a turn (read
   how `structure()` and the Stop-hook path report failures, and follow that path — NOT the size/ceiling path).
   **Do not touch the `RULING_BYTES`, `PAGE_LIMITS` or `FILES` rows** — another branch is changing them; if the new
   register needs a row there to pass, stop and say so instead.

5. **The maps** (the document check fails a new reference doc no map names, and a new file the file map misses):
   - `raptor-port/docs/file-map.md` — a line each for `docs/held-by-tests.md`, `scripts/held-by-tests.mjs` and
     `scripts/held-by-tests.test.mjs`, in the places and the style the neighbours have.
   - `raptor-port/CLAUDE.md` §Where things live — ONE table row, placed after the row that begins
     "**What kind of WALK a change needs**":
     `| **Built rules that left a rulings page because tests hold them whole** (D3306, D3307) — each line as it stood, each claim with its test, file and assertion; searched before changing or checking a screen, never loaded; the document check fails a test title it names that is gone or skipped | `docs/held-by-tests.md` |`
     Nothing else in that file changes.

## Proving it

- Run the new self-test the house way; all cases pass.
- `cd raptor-port && npm run docsize > <a file> 2>&1; echo exit $?` passes (exit 0) with the skeleton register.
- Red-first for the wiring: add ONE temporary row to the register naming a real test file and a title that does not
  exist; `npm run docsize` must now FAIL with your message; remove the row; it passes again. Say you did this and
  quote the failure line.
- If `npm run lint:changed` exists and covers scripts, run it; report what it says.
- Never weaken or edit any other test. Do not run the full unit suite, a build or any browser test.

## Report back (short)

The files you changed or added (each with one line on what), the self-test's result (N cases), the docsize result,
the red-first failure line, how the self-test is wired to run in CI (or that the neighbours are not wired and so
neither is this one), and anything you could not do or had to decide. No file dumps.
