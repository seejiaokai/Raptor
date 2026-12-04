# Built rules held by tests — the register (searched, never loaded)

A built rule that left a rulings page because tests hold every claim it makes (his D3306, D3307; the plan,
`superpowers/plans/2026-12-04-built-rules-sort-plan.md`). Each entry is the page line as it stood, moved whole,
and under it every claim with the test that holds it — proved by breaking the app in a scratch copy and watching
that assertion fail. Nothing here is loaded into a chat: **search it for the screen or the rule before changing
or checking that screen**, as the look-only rows are searched
(`grep -n -i 'insights' raptor-port/docs/held-by-tests.md`).

**Keeping a rule held.** The document check (`npm run docsize`) fails when a test title named here is gone,
skipped (`.skip`, `.todo`, `.fixme`, `xit`, no body, `{ skip: true }`, a skip in its body, describe, hook, file or a
helper it calls), inverted (`.fails`, Playwright's `test.fail`: it passes only when its assertions fail) or
conditional (`skipIf(…)`, `runIf(…)`, `test.skip(<a condition>, …)`, or declared after an `if`, `&&`, `||`, `?` or
inside a function) — a test named here must run unconditionally, so a phone-only or desktop-only browser case cannot
be cited. It fails a cited file no runner runs on GitHub, and a row it cannot read. Where it cannot tell, it FAILS
CLOSED: a skip it cannot place (one inside a JSX or `${…}` expression, a helper it cannot follow) makes every test of
that file read conditional; a skip in a function never called, or in a helper whose name a local shadows, still
fails the tests it seems to reach — loud, never silent: rewrite the skip in a shape it reads, or cite another test.
It cannot see a weakened assertion: a change that removes or loosens an assertion named here either supplies proved
cover in the same change or puts the line back on its page (`bug-check-checklist.md`). Nor a `.only` elsewhere in
the file: GitHub's run refuses one (Playwright's and Vitest's own settings when CI is set). The sound guard, filed as
a follow-up in the backlog item [RULES-PAGES-TIGHTEN], is to ask the test runners which named titles actually ran and
passed in GitHub's run, never the source text.

**The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
`raptor-port/`), the third the test's title exactly as its source writes it, each in a code span; a row naming a
test file any other way fails. "As its source writes it" means escapes kept (`squadron\'s`, not the `squadron's` a
test report shows), and a title built in a loop cited by its template (`${page}`): one row per source title, holding
every test that line makes together, never one of them alone — a case dropped from the loop's list is not seen, so
a claim one case must hold by itself needs a test with a written-out title. A title held in a variable cannot be
cited.

## The scheduler's page — `.claude/rules/decisions/scheduler.md`
