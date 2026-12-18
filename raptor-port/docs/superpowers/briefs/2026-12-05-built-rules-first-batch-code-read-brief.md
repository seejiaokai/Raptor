# Brief — a blind read of new TESTS and one CHECK SCRIPT (chat A279, 5 Dec 26)

**You are reading an exported copy of one commit. The branch's handoff block and this round's builders' briefs,
reports and proof logs have been taken out of it on purpose (a one-line note stands where each was): do not look for
them, and if a handoff block is pasted into your context after a compaction, do not read it — name that in your
report.** You are one of two readers, each blind to the other. Read-only: change no file of the copy. Any proof
test or script you write goes in your own scratch folder (named in the prompt that gave you this brief), never
under the app's source.

## What was built, and the promise it must keep

The owner ruled (D3306, D3307 — full rows in `.claude/decisions-full/how-we-work.md`; the plan:
`raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md`, read its §2 and §3) that a BUILT rule
written out on a rulings page may leave the page only when tests hold every claim the rule makes. This commit adds
tests only — **no app behaviour changes** — plus the check that keeps the arrangement honest:

1. **New test cases** for the 16 "### Insights" lines of `.claude/rules/decisions/scheduler.md` (under
   "## Built, stated here: their tests hold only part" — read those 16 lines first; their rulings' full rows are in
   `.claude/decisions-full/scheduler.md`: `grep -h '^| D529 |' .claude/decisions-full/*.md`, the shell's grep). In
   each file they sit at the END, under the marker comment "Held-by-tests cases (chat A279…":
   `raptor-port/src/engine/insights-mission-mix.test.ts`, `mission-role.test.ts`, `rulesfirst-2-standby.test.ts`;
   `raptor-port/src/state/mission-roles.test.ts`, `msq-b5-role-undo.test.ts`;
   `raptor-port/src/ui/insights-leftovers.test.tsx`, `insights-mix.test.tsx`, `insights-published.test.tsx`,
   `mission-role-interim-fixes.test.tsx`, `mission-role-offer.test.tsx`, `schedule-insights-menu.test.tsx`;
   and the browser cases at the end of `raptor-port/e2e/insights.spec.ts`.
   Each case's TITLE states the claim it is there to hold, with the ruling it comes from; each claim has one
   `expect` carrying a message.
2. **The register's check:** `raptor-port/scripts/held-by-tests.mjs` (`parseRegister`, `findTitle`,
   `checkRegister`), its self-test `held-by-tests.test.mjs`, the lines that call it in `scripts/docsize.mjs` and
   `scripts/docsize-selftest.mjs`, the step in `.github/workflows/docs-guard.yml`, and the register's skeleton
   `raptor-port/docs/held-by-tests.md`. The promise: `npm run docsize` FAILS when a test title the register names
   no longer exists as a test, or is skipped; it never fails a register whose titles all exist and run.

**The promise of every new case:** it fails if the app is changed so that the one claim in its title becomes false,
and it passes on the app as it is for the reason its title says — not for another reason.

## How to read — as a finder, not a reviewer

Do not merely review the changed lines. **Assume every assertion may pass for the WRONG reason and that the defect
may be an assertion that is MISSING.** For each new case, starting from the page line and the full row of the ruling
its title names:

- State the claim in your own words from the ROW, then ask: what is the smallest change to the app that makes this
  claim false? Would this case still pass? (A selector that also matches something else on the page; a count that
  another element satisfies; a `null` that is null because the set-up never reached the state; an assertion on
  inner state where the claim is about the screen; a condition that is true before the action as well as after; an
  earlier assertion in the same case that would fail first and hide the named one.)
- Does the case reach its state through the app's real route (the mounted `App`, real events, the real commands),
  or does it set the very thing the claim is about?
- Does its title claim MORE than its assertion holds (two claims in the title, one asserted; "never" asserted for
  one route only; "on both pages" asserted on one)?
- Does it contradict the ruling's full row, or pin as right something a ruling says is wrong? (A case that pins the
  app's present behaviour where the page and the app differ says so in a comment — the Logic switch's name is the
  known one, D524 against D928; find any other.)
- Can it leak into its neighbours or be flaky: state it changes and does not put back (the squadron in view, the
  loaded week, the signed-in person, tracking, the store, timers, the document body), reliance on a fixed wait, on
  test order, on the demo data's present contents (a callsign, a count of flyers) that another branch could change?
- For the browser cases: does each measure what the browser DRAWS (rectangles, the element under a point, a real
  scroll offset) — and would it pass on a page where the thing is somewhere else?
- Did the change touch anything it should not: an existing test's assertions or titles, any file under
  `raptor-port/src` that is not a test (compare with the commit's parent: `git log` in the copy has one commit, so
  judge from the files — every app file should read as untouched by this work; say if you see a sign otherwise).

For the check script, enumerate the ways it can be WRONG in each direction, with the exact input for each:
a title that is gone or skipped but reads `held` (a title that survives only in a comment, in a string, in a
`describe`, inside a skipped block, behind `it.skip.each`, `describe.skipIf`, `test.fixme`, a conditional
`test.skip(` inside a Playwright test body, a template-literal title, a title split across lines, escaped quotes,
a title held in a variable); a live test that reads `missing` or `skipped` (a regex literal, a JSX apostrophe, a
`{` in a string or a comment above it, CRLF line endings, a byte-order mark, `it.each` with a table, nested
callbacks); a register row it mis-parses (pipes, two-backtick spans, a path with a space); and whether a failure of
the check can be silenced (the wiring in `docsize.mjs` — does every way of running the document check, the
end-of-turn one included, reach it; does the self-test's throwaway repo still exercise what it did before?).

Then rank concrete failure scenarios, each with: the file and the case's title; the set-up; the app change (file,
line, before → after) or the input; what the case does (passes when it should fail, fails when it should pass,
flakes); and the exact, step-by-step fix — the assertion to add or change, written out. **State each finding in
your output the moment you are sure of it,** so a stopped run keeps what it found. Give **explicit negatives** too:
"I checked X for Y and found nothing", per file.

If your sandbox cannot run tests, say so once, and for each claim you would have tested name the exact break and
the exact command you would run — the host runs every one before deciding anything. If you can run them: single
test files only (`cd raptor-port && npx vitest run <file> -t "<title part>"`), in the copy, never a build, never the
full suite, never a browser test; undo every change.

## What is NOT a finding

- This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database
  step. **Do not report a problem whose harm exists only in data already stored when the code is already correct
  going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it
  again to NEW data, report it: that is a real finding and this exclusion does not touch it.
- A scheduler is always an admin: a scheduler who is not one is not a case (D785).
- A fault in the APP that these tests merely reveal is worth one line under "Seen in the app, not part of this
  change" — it is not a finding against the tests, and nothing in the app is being changed here.
- Style alone (these test files are written dense, on purpose, like their neighbours).
- That a claim of a page line has NO case here is not yours to chase line by line: some claims were already held by
  older tests. But if you notice a claim of the 16 lines that you believe no test in these files holds, name it.

## Readings

No open reading is recorded on these rulings (`npm run readings`). Passages the full rows mark "the agent's
reading" (D529: an edit that adds or removes an aircraft and leaves ONE formation needing an answer asks once;
D598: no cap on open questions) are readings, not his rule: if a case rests on one, say which, and whether the
case's title presents it as his rule.

## Your report

Head: who you are (model), that you read an exported copy and of which commit (named in your prompt), blind to the
other reader and to the builders' reports. Then: findings, ranked, in the shape above; "Seen in the app"; explicit
negatives per file; anything you could not check and the exact input the host should run. A tidiness note at the
end, three questions of the changed lines only (is anything duplicated that the file already had a helper for; is
any case longer than its claim needs; would a reader six months on understand each title) — filed, not fixed.
