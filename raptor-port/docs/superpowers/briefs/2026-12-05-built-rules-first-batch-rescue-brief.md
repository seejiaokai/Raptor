# Brief — close the gaps two readers found between rules and the tests said to hold them (chat A279, 5 Dec 26)

You are a builder of TESTS ONLY. No app file changes, ever: if a test you write fails on the untouched app, that is
a DISAGREEMENT between the owner's rule and the app — stop on that claim, take the test out, and report it; never
bend the test to the app or the app to the test.

## The job in one paragraph

The owner's rules for the Insights screen sit on a loaded page. A rule's line may leave that page for a searched
register (`held-by-tests.md`) only when a test holds EVERY claim of the line AND of the full record of each ruling
the line cites (the plan: `C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7/raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md`
§2 — read §2 whole, it is your standard of proof). Two blind readers read the register tonight and found claims
with no test, tests that do not hold their claim, and claims resting on one case of a loop-made test. Their reports:
`C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/astra-notes-read.md` and `…/opus-notes-read.md`
— read both whole. The register as they read it: `…/scratchpad/register-now.md` (claim ids like 538.1 are the page
line's number and a count). The owner's full rows: `grep -h '^| D526 |' "C:/Users/User/projects/Raptor/.claude/worktrees/rules-pages-tighten-274-c678d7/.claude/decisions-full/"*.md`
(with the shell's grep; a search tool hides long lines). Your assignment (in the prompt that gave you this brief)
names the claims that are yours.

## Method — for every claim assigned to you

1. **Write the claim down from the full row's own words** — one way the app could be wrong. If the row's sentence
   is a scope note ("this ruling approves no X") rather than something the app does or refuses, say so and move on.
2. **Look for an existing test that already holds it** (the readers name several). Prefer one with a written-out
   title — a plain string literal: a title joined from pieces (`'a' + name`), held in a variable, or made by a loop
   or `it.each` (`%s`, `${x}`) CANNOT be named for a claim that one case must hold by itself. If an existing test
   holds it: PROVE it (step 4) and give its row.
3. **Otherwise write one new case**, appended at the END of the right existing test file under the marker comment
   that file already has ("Held-by-tests cases (chat A279, 5 Dec 26…"), in the file's own style and helpers, with a
   written-out title that starts with the ruling numbers and says the one thing held in plain words, set-up of its
   own (no demo callsign or roster order leaned on — if you must lean on the demo data, guard it with an assertion
   that fails loudly when the data changes), every `expect` with a message naming what it holds. One claim a case
   where you can; never `it.skip`, `it.each`, an `if` around a test, or a conditional skip.
4. **Prove it, one break a run** (the plan's §2.2): the case passes on the untouched app → change the APP in your
   scratch copy so that this one claim is false → run that case → it FAILS AT THE ASSERTION NAMED FOR THE CLAIM (by
   its message), not by a crash, a guard or a neighbouring assertion → restore the app file → it passes. For a
   number or an exact word: both directions. A break that does not make the claim false proves nothing — say what
   the app then did. If a claim is held by an existing test's assertion that has no message, quote the assertion.
5. **Log it** — per claim: the claim in the row's words · the test file · the title VERBATIM AS THE SOURCE WRITES IT
   (escapes kept) · the assertion (its message) · the break (file, the exact change) · the three results.

## The machine

- Your scratch copy is named in your assignment (`D:/raptor-work/a279/sN/raptor-port`, Git Bash
  `/d/raptor-work/a279/sN/raptor-port`): an exported folder with no link to the repository, its tests already at
  tonight's final state. `node_modules` there is a link: never delete or change it. Restore an APP file after a
  break with `cd /d/raptor-work/a279/sN && tar -xf ../base2.tar raptor-port/<path>` — NEVER restore a test file
  that way (it would throw away tonight's cases).
- The repository under `C:/Users/User/projects/Raptor` is READ-ONLY for you. No commits, no git commands that write.
- Run one file at a time: `cd /d/raptor-work/a279/sN/raptor-port && npx vitest run <file> -t "<part of the title>" > ../out.txt 2>&1; echo exit $?`
  then read the tail of `../out.txt`. Unit tests only: no build, no browser run, no Playwright.
- Write scripts as FILES with your file-writing tool and run them; never type a script inline at the shell if it
  holds a backslash, a `$` or an apostrophe (this PC's shell mangles them).
- When done: run every test file you touched, whole — all pass; `cd /d/raptor-work/a279/sN && tar -df ../base2.tar 2>&1 | grep -v -E 'Mode|Uid|Gid|Mod time' | grep -v -E 'node_modules|dist'`
  must list only test files (no app file left broken).

## Your final message

Per assigned claim, one block: `claim id · HELD (existing test) / HELD (new case) / NOT HELD (why) / DISAGREEMENT
(what the app does against the row) / SCOPE NOTE (not a claim)` · file · title verbatim · assertion · the break and
where it failed. Then: the test files you changed; the count of new cases; anything about the app you met that the
owner should hear, in ordinary words. Your log file is named in your assignment.
