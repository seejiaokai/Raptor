# The blind read of [HELD-BY-RUNNERS] Part A — the brief (chat 304, 7 Dec 26)

**You are reading an exported copy.** This branch's handoff block and this round's builder reports are taken out of it,
each replaced by one line saying so. Read-only: change no file. Do not read any other reader's report. Write your whole
report to the file your caller names, and return it as your final message too.

## What was built, and why

The owner's rulings pages may lose a built rule's line only when tests hold that rule whole; the lines that left are kept,
each claim beside the test that holds it, in `raptor-port/docs/held-by-tests.md` (the register, 236 rows). Until now the
only guard on those rows was `raptor-port/scripts/held-by-tests.mjs`, which reads the test files' TEXT, and its head lists
ways a test can be switched off that a text reading misses. The owner ruled (D3394, restating D3312; his go D3392) that
first a check must ask the test RUNNERS which named tests ran and passed in GitHub's run. That is this change:

- `.github/workflows/deploy.yml` — each unit leg (Vitest) and browser leg (Playwright, inside a container) writes its
  runner's JSON report and uploads it as an artifact; a new job `held-by-runners` ("held by the runners") downloads them
  and runs the guard; `checks-passed` needs it; the push trigger became `paths:` with `!` lines so a change to the
  register alone runs the tests.
- `raptor-port/scripts/held-by-runners.mjs` and its tests `held-by-runners.test.mjs` — the guard.
- `raptor-port/scripts/ci/checks-passed.mjs` and its test — the guard counted as a gate and a split job; the register
  never a "notes only" file.
- Two canaries, `raptor-port/src/testing/held-by-runners-canary.test.ts` and `raptor-port/e2e/held-by-runners-canary.spec.ts`
  (each one test switched off on purpose, which the guard must read as skipped), registered in `playwright.config.ts`
  and in the scheduler rulings page's `paths:` (a document-check requirement for every browser test file).
- `.github/workflows/docs-guard.yml` runs the guard's tests.
- The plan it was built from: `raptor-port/docs/superpowers/plans/2026-12-07-held-by-runners-plan.md` §1 (Part A).
  Part B (the plan's §2) is NOT built and is not yours to read.

Also in this change, records only: the owner's rulings D3392, D3393, D3394 in `.claude/decisions-full/how-we-work.md`,
D3312 marked replaced by D3394 and moved to `DECISIONS-ARCHIVE.md`, the How we work page's `[RULES-PAGES-TIGHTEN]` line
rewritten (`.claude/rules/decisions/how-we-work.md`, Order of work), and the rules-diet line in
`raptor-port/docs/how-we-work-when-needed.md`.

## What to look for — what is missing or wrong, not whether it reads well

1. **A green guard over a test that did not run or did not pass.** Any path — a status value the code does not know, a
   path it normalises wrongly (Linux runner, the browser container at `/__w/…`, his Windows PC), a title with escapes or
   a `${…}` template, the same title in two projects or shards, a describe-nested test, a retried case, a leg that
   crashed or timed out or was cancelled, an artifact missing or named differently, a matrix leg added or removed in
   `deploy.yml`, the guard job itself skipped or never started, a push to `main` versus a pull request. Check the shapes
   against the versions in `raptor-port/package.json` (Vitest 4, Playwright 1.62).
2. **The gate wiring.** Can a code change pass `checks passed` with the guard red, skipped or absent? Does the new
   `paths:` push trigger skip exactly what `paths-ignore` skipped before, except the register? Is the guard's `if:` the
   same as the legs it reads, so it neither runs where they did not nor is skipped where they ran?
3. **The canaries.** Can they go stale or mislead (wrong shard, wrong project, a project that never runs the file)?
4. **The records.** Does D3394's row keep everything D3312 still required (D3244: a ruling restated in full leaves for
   the archive only if nothing it required is lost)? Does the rewritten How we work line still say what D3306, D3307,
   D3380, D3392–D3394 say — any meaning dropped or changed?
5. A short **tidiness note** (D489): three questions of the changed lines only — is anything duplicated, is anything
   unused, is any name misleading. Filed, not fixed; no size number.

**Not a finding (D56):** a problem that lives only in data already stored, where the code is correct going forward. And
not a finding: the gaps the plan names as left on purpose — a weakened assertion, an early return before the
assertions, a Vitest `.fails` hidden in an imported helper (the runners report those as passed); his PC's `pc` job not
writing reports (deferred until his runner restarts); the older "Built, held by tests" lines not being runner-checked.

**For each finding:** the concrete failure (what goes green that should be red, or the reverse), its cause (file and
line), and the exact fix. A claim without a concrete failure is not a finding. Rank them, worst first.
