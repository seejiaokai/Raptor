# Second fix round — the register's check script (chat A279, 5 Dec 26)

Reports: fix-read-astra.md (1–8), fix-read-opus.md (F1–F8). This helper's share: the check script only
(Astra 1–6, Opus F1, F2, F3, F5, F6, F7), under the host's decision: FAIL CLOSED, no chasing of each form.

## Reproduction (red run before any script change)
Every reader's exact input was added as a case to held-by-tests.test.mjs first. Run on the unchanged script:
`node --test raptor-port/scripts/held-by-tests.test.mjs` -> 37 pass, 13 fail (scratchpad/fix2-red.txt).
The 13 red cases are the readers' inputs: JSX / template skip (Astra 1), unplaced skips (Astra 2, F2), followable
skips (F2), conditional / uncalled declarations (F1, Astra 3), the no-body todo (Astra 3), save-note.spec.ts's real
phone-/desktop-only tests (F1), test.fail (Astra 4, F3), `++ /` (F7), the pipe-less row (Astra 5, F6), the unclosed
fence (F6), the unread endings (F6), the runner checks (F5, two cases). All reproduced: each read `held` (or `[]`
for the register rows) where the reader said.
The loop-generated cases ("stay held") passed before and must still pass after.

## Fixes (each red case above now green; whole self-test file 50 / 50 pass)
- Rule 1, fail closed (Astra 1, Astra 2, Opus F2): the lexer keeps the tokens of every `${…}` and JSX `{…}`
  ("embedded"); a raw scan lists every skip-like call (`.skip(` `.fixme(` `.todo(` `.fails(` `.fail(` `.skipIf(`
  `.runIf(`, the same before `.each`/a tagged table, `mode: 'skip'`, `xit(`/`xtest(`/`xdescribe(`); any the scan did
  not read, any inside an embedded region, and any skip whose place the resolver cannot settle (no-name helper, a
  helper never called, a helper calling itself) makes EVERY literal-titled test of the file `conditional`, form
  "<form> at line N: the check cannot tell which tests this reaches". Helper chains now followed to any depth (a
  visited set stops cycles). Followable forms added: `testInfo.skip/fixme/fail(…)`, `test.info().skip(…)` (receiver a
  call), `ctx.skip()` in a bare `beforeEach` (Opus F2 step 2). `assert.fail`/`expect.fail`/`chai.fail` are read as
  assertions, not annotations.
- Rule 2 (Opus F1, Astra 3): each test's declaration walks outward to the file: after `if (…)`/`while`/`with`, `else`,
  `&&`/`||`/`??`, `?`, `:`, inside `switch`/`catch` -> "declared under a condition"; inside a function that is not a
  describe's body or a `forEach`/`map`/`flatMap` callback -> "declared inside a function the check cannot follow";
  `for` loops, plain blocks, `try`/`finally`/`do` and describe bodies continue the walk. `it('T')` with no body ->
  skipped ("with no body (a todo)").
- Rule 3 (Astra 4, Opus F3): `fail` added; `test.fail()` / `test.fail(true)` / `testInfo.fail()` -> inverted,
  `test.fail(cond)` -> conditional, `test.fail(false)` -> nothing, `test.fail('T', fn)` -> inverted.
- Rule 4 (Opus F5): checkRegister fails a cited file no runner runs: `e2e/…` must match a `testMatch` regex literal read
  from playwright.config.ts's text (none read -> fails closed); `src/…` must end .test.ts/.test.tsx (vite.config.ts
  checked: `src/**/*.test.{ts,tsx}` and `src/leavewar/**/*.test.{ts,tsx}`); `scripts/*.test.mjs` must be named in a
  `.github/workflows/*.yml`; any other place -> error.
- Rule 5 (Astra 5, Opus F6): a line with `|` and a test path but no opening pipe -> error row; an unclosed fence ->
  error at its line, plus an error for each row-like line it hides; a code-span path ending .spec.tsx / .test.js /
  .test.jsx / .test.mts (any `.test|spec.[cm]?[jt]sx?`) -> error naming the four endings the check reads.
- Rule 6 (Opus F7): `a++ / 2` (and `--`) no longer opens a regex — fixed (a postfix ++/-- adjacent and after a word,
  string, `)` or `]` ends an expression). The other two false failures (a local shadowing a helper's name; a skip in an
  unused function inside a test body) left as they are — they fail loud; the introduction says so.
- Rule 7: held-by-tests.md's introduction "Keeping a rule held" rewritten (lines <= 120): what it fails on, FAILS
  CLOSED where it cannot tell, what it cannot see, and the sound-guard sentence as given.
- Also: a function with a return type (`function f(…): void {`) is named a function, not "an expression".

## Census (census-fast.mjs, every test file under src/ and e2e/; scratchpad/census3.txt)
1167 files, 16918 distinct written-out titles: held 16694, skipped 37, inverted 5, conditional 182. Fail-closed
(unplaced skip) in the repo: 0 titles. Against round 1's script: 22 titles moved held -> conditional, all by rule 2:
e2e/save-note.spec.ts 10 (declared under `if (touch …)` / `if (!touch)` / `if (viewport…)`, as the reader said), and
src/storage/contract.test.ts 12 (a shared suite inside `export function contractTests(…): void`, called from other
files — 7 "inside a function", 5 also under `if (faults)`). Loops (`for`, forEach) and describe-in-for stay held.

## Register on claude/built-rules-first-batch-notes-279 against this copy (fix2-register.mjs)
184 rows parsed, 0 failures. Every cited file: all titles held, no unplaced skip, runner check passes (14 files).

## Final checks
- node --test raptor-port/scripts/held-by-tests.test.mjs: 50 pass, 0 fail (was 35; 15 tests added, 13 red first).
- node raptor-port/scripts/docsize-selftest.mjs: selftest OK, 388 PASS, 0 MISS.
- npm run docsize: exit 0, "docsize OK" (OVER 43 deferred: HANDOFF.md 37, OUTSTANDING.md 6 — not this work).
- npm run lint:changed: no new finding.
- git diff -- raptor-port/scripts/docsize.mjs: empty. docsize-selftest.mjs not changed (wiring already held).
