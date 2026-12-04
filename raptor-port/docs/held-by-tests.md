# Built rules held by tests — the register (searched, never loaded)

A built rule that left a rulings page because tests hold every claim it makes (his D3306, D3307; the plan,
`superpowers/plans/2026-12-04-built-rules-sort-plan.md`). Each entry is the page line as it stood, moved whole,
and under it every claim with the test that holds it — proved by breaking the app in a scratch copy and watching
that assertion fail. Nothing here is loaded into a chat: **search it for the screen or the rule before changing
or checking that screen**, as the look-only rows are searched
(`grep -n -i 'insights' raptor-port/docs/held-by-tests.md`).

**Keeping a rule held.** The document check (`npm run docsize`) is a tripwire, not a proof. It fails when a
test title named here is gone, skipped (`.skip`, `.todo`, `.fixme`, `xit`, no body, `{ skip: true }` written in
the call, a skip in its body, describe, hook, file or a helper of the same file it calls), inverted (`.fails`,
Playwright's `test.fail`: it passes only when its assertions fail) or conditional (`skipIf(…)`, `runIf(…)`,
`test.skip(<a condition>, …)`, or declared after an `if`, `&&`, `||`, `?` or inside a function) — a test named
here must run unconditionally, so a phone-only or desktop-only browser case cannot be cited. It fails a cited file
whose name no runner's settings match, and a row it cannot read. Where it knows it cannot tell, it FAILS CLOSED: a
skip it cannot place (one inside a JSX or `${…}` expression, a helper it cannot follow) makes every test of that
file read conditional.

**What it does not see** — each of these reads as held today (the readers of 5 Dec 26 found them; the host reproduced
each): a skip inside a helper IMPORTED from another file; a test switched off through an options object held in a
variable (`it('T', options, …)`, `{ ...options }`) or through `skip` taken from the test's own arguments
(`({ skip }) => skip()`); a test that returns early before its assertions; a unit file the Vitest settings exclude
or a browser file the Playwright settings ignore (it matches the file's name against the settings' include patterns
and reads no exclusion, `grep` or project list); a `.only` elsewhere in the file (GitHub's run refuses one —
Playwright's and Vitest's own settings when CI is set); and a weakened assertion — a change that removes or loosens
an assertion named here either supplies proved cover in the same change or puts the line back on its page
(`bug-check-checklist.md`). It errs the other way, loud, never silent, on an ordinary object's own method called
`skip`, `fail`, `todo` or `fixme`, a skip in a function never called, and a helper whose name a local shadows:
rewrite it in a shape the check reads, or cite another test. The sound guard, filed as a follow-up in the backlog
item [RULES-PAGES-TIGHTEN], is to ask the test runners which named titles actually ran and passed in GitHub's run,
never the source text.

**The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
`raptor-port/`), the third the test's title exactly as its source writes it, each in a code span; a row naming a
test file any other way fails. "As its source writes it" means escapes kept (`squadron\'s`, not the `squadron's` a
test report shows), and a title built in a loop cited by its template (`${page}`): one row per source title, holding
every test that line makes together, never one of them alone — a case dropped from the loop's list is not seen, so
a claim one case must hold by itself needs a test with a written-out title. A title held in a variable cannot be
cited.

## The scheduler's page — `.claude/rules/decisions/scheduler.md`
