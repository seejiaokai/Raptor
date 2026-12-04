# Built rules held by tests — the register (searched, never loaded)

A built rule that left a rulings page because tests hold every claim it makes (his D3306, D3307; the plan,
`superpowers/plans/2026-12-04-built-rules-sort-plan.md`). Each entry is the page line as it stood, moved whole,
and under it every claim with the test that holds it — proved by breaking the app in a scratch copy and watching
that assertion fail. Nothing here is loaded into a chat: **search it for the screen or the rule before changing
or checking that screen**, as the look-only rows are searched
(`grep -n -i 'insights' raptor-port/docs/held-by-tests.md`).

**Keeping a rule held.** The document check (`npm run docsize`) fails when a test title named here no longer
exists, or does not run every time the right way up: skipped (`.skip`, `.todo`, `.fixme`, `xit`, `{ skip: true }`,
a skip in its body, its describe, a hook, the file or a helper it calls), run as `.fails` (it passes only when its
assertions fail), or run only on a condition (`skipIf(…)`, `runIf(…)`, `test.skip(<a condition>, …)`) — a test
named here must run unconditionally, so a phone-only or desktop-only browser case cannot be cited. It cannot see a
weakened assertion: a change that removes or loosens an assertion named here either supplies proved cover in the
same change or puts the line back on its page (`bug-check-checklist.md`). Nor a `.only` elsewhere in the file:
GitHub's run refuses one (Playwright's and Vitest's own settings when CI is set).

**The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
`raptor-port/`), the third the test's title exactly as its source writes it, each in a code span; a row naming a
test file any other way fails. "As its source writes it" means escapes kept (`squadron\'s`, not the `squadron's` a
test report shows), and a title built in a loop cited by its template (`${page}`): one row per source title, holding
every test that line makes together, never one of them alone — a case dropped from the loop's list is not seen, so
a claim one case must hold by itself needs a test with a written-out title. A title held in a variable cannot be
cited.

## The scheduler's page — `.claude/rules/decisions/scheduler.md`
