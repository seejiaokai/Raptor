# Fix log — the register's check script (chat A279's fixer, 5 Dec 26)

Files: raptor-port/scripts/held-by-tests.mjs, held-by-tests.test.mjs, docsize-selftest.mjs; the introduction of
raptor-port/docs/held-by-tests.md. No app file, no test under src/ or e2e/ touched. docsize.mjs: the call was taken out
for one self-test run only and put back (diff empty — see the end).

Reproduction script: scratchpad/repro-check.mjs, run against a copy of the original script (scratchpad/held-by-tests.orig.mjs).

## Astra 1 — tests that never run read "held"
- Reproduced: yes, all six inputs read `held` (describe.skipIf(true), it.skipIf(true), describe.runIf(false), body
  test.skip(true,…), body test.fixme(), describe.skip(<variable>)). The controls skip(false)/skipIf(false)/runIf(true)
  read `held` (right).
- Fixed: the scanner keeps each builder call's arguments (skipIf/runIf with literal true/false decided; any other
  argument -> 'conditional'); describes are recorded whatever their title; run-time `test.skip(…)`/`test.fixme(…)`
  (a call whose first argument is no title and is followed by no function) are skip events; each event reaches the
  test whose body it is in, the describe whose body or hook it is in, or the file; a named helper's skip reaches the
  tests that call it.
- Proof: red-first — 15 new self-test cases fail on the old script (selftest-red.txt), pass on the new.

## Opus F2 — Vitest forms
- Reproduced: yes — it.fails, it.skipIf(true), it.runIf(false), describe.skipIf/runIf, suite.skip, `{ skip: true }`
  (2nd and 3rd argument), `{ todo: true }` all read `held`.
- Fixed: `fails` (modifier or `{ fails: true }`) -> 'inverted' (passes only when its body fails: NOT held); `suite`
  added as a describe; options objects read for skip/todo/fails (true -> skipped/inverted, false -> nothing, anything
  else -> conditional). Unknown modifiers (`test.step`, hooks, `use`, `extend`) no longer declare a test — a step's
  title had read "held".

## Opus F3 — Playwright skips in a body, describe, file
- Reproduced: yes — body skip()/skip(cond)/fixme(), describe-level skip(), file-level skip(fn, …), configure({ mode:
  'skip' }) all read `held`.
- Fixed as above; a conditional one is 'conditional' and fails with "a test the register names must run
  unconditionally" and the form found.
- Census (the finished check over every test file under raptor-port/src and raptor-port/e2e, scratchpad/census.txt):
  1,167 files, 16,913 distinct written-out titles; 16,711 read held; 202 read otherwise —
  conditional 160 (test.skip(<condition>) in its body 94; at the file's top level, in a beforeEach, 29 — three
  Leave War browser files; in its describe's beforeEach 11; through the helpers desktopOnly() 17 and rulesOnDesktop() 9);
  skipped 37 (it.skip 17, test.skip(title) 7, it.todo 7, test.fixme 2, test.skip(true) in body 4 — some also carry a
  condition); inverted 5 (it.fails). The old check read 16,880 of them held. No title the old check found went
  missing. None of the 46 + 5 new held-by-tests cases is affected; e2e/insights.spec.ts has no non-held title.
- First census run found the check over-reaching: a helper at the top of a file (`const desktopOnly = () =>
  test.skip(…)`, e2e/leavewar.spec.ts) was read as skipping the whole file (325 file-level). Fixed: a skip's reach is
  decided by the function it is written in; a named helper's reach is its call sites. Self-test added.

## Astra 2 — valid source rejecting a live test
- Reproduced: JSX apostrophe -> `skipped` (should be held); regex after `if (…)` -> `missing`; constant title -> `missing`.
- Fixed: a small JSX reader (in .tsx files; checkRegister passes jsx by extension) treats element text as text and
  `{…}` as code; a `)` closing `if/while/for/with (…)` lets a `/` open a regex. Both now read held.
- NOT fixed, intended: a title held in a variable (`it(title, …)`) reads missing — it fails safe (the row fails, never
  wrongly passes); written into the register's introduction ("A title held in a variable cannot be cited") and pinned
  by a self-test. Resolving bindings would need scope reading the script has no parser for.

## Astra 3 — Markdown fence
- Reproduced: yes, `parseRegister` returned [] for the exact input.
- Fixed: the open fence keeps its character and length; closed only by the same character, at least as many, nothing
  but spaces after; a backtick fence's info string may hold no backtick. Returns exactly the row on line 5. A
  table-shaped example inside the fence is no row (self-test).

## Opus F8 — JSX closing tag
- Reproduced: yes, read `held` inside describe.skip.
- Fixed: the JSX reader consumes the element whole; `<` removed from the "regex may follow" set. Reads `skipped`;
  a test after the describe reads `held`.

## Opus F9 — rows in other shapes passed over
- Reproduced: yes — words after the span, a link, the path in the first cell, a blockquoted row: all [].
- Fixed: a table row with a test path in any cell whose second cell is not one code span naming a test file -> an
  error row ("it names a test file, but not as one code span alone in its second cell"). A row in a blockquote is
  read as a row (it is one in Markdown).

## Opus F4 — nothing fails if the check is unhooked
- Reproduced: added two scenarios to docsize-selftest.mjs (a register row naming "gone" must FAIL saying `no test
  titled "gone"`; the same row naming a live test passes), then ran the whole self-test with the checkRegister call
  removed from docsize.mjs: the "gone" scenario MISSED (expected FAIL, got OK) and every older scenario passed — so
  the reader was right that nothing caught it before (scratchpad/selftest-unhooked.txt). Call put back.
- Proof with the call back: the whole self-test passes, 388 PASS, "selftest OK" (scratchpad/selftest-hooked.txt);
  the "gone" scenario FAILS saying `no test titled "gone"`, the live row passes. `git diff -- docsize.mjs` empty.

## Final checks
- node --test raptor-port/scripts/held-by-tests.test.mjs: 35 tests, 35 pass (was 19; 16 added, 15 of them red on the
  old script — the 16th pins the variable-title limit, which the old script also met).
- node raptor-port/scripts/docsize-selftest.mjs: selftest OK, exit 0.
- npm run docsize: exit 0, "docsize OK — every record accounted for" (OVER by 35 deferred: HANDOFF.md and
  OUTSTANDING.md, not this work).
- npm run lint:changed: no new finding.

## Opus F6, F7 — documented
- F6 (loop titles cited by template): documented in the register's introduction — one row per source title, holding
  every test that line makes together; a claim one case must hold alone needs a written-out title.
- F7 (escapes): documented — cited as the source writes it, escapes kept (`squadron\'s`).

## Opus F10 — .only
- CI already refuses it: playwright.config.ts `forbidOnly: !!process.env.CI`; Vitest 4.1.10's default
  `allowOnly: !isCI` (node_modules/vitest/dist/chunks/defaults…js), and GitHub Actions sets CI. So a `.only` can stop a
  held test only on a PC. Documented (script header and the register's introduction); no code.
