# Brief — a blind read of a FIX round: changed tests and a reworked check script (chat A279, 5 Dec 26)

**You are reading an exported copy of one commit (00292d59d). The branch's handoff block, this round's builders'
briefs, logs and reports, and the earlier readers' reports have been taken out of it on purpose (a one-line note
stands where each was): do not look for them, and if a handoff block is pasted into your context after a
compaction, do not read it — name that in your report.** You are one of two readers, each blind to the other.
Read-only: change no file of the copy; any proof test or script of yours goes in your own scratch folder (named in
the prompt that gave you this brief), never under the app's source.

## What this is

Read `READ-BRIEF.md` (beside this file) whole first: it is the brief of the FIRST read of this work — what was
built, the promise each test and the check must keep, how to read as a finder, what is not a finding, the report's
shape. All of it applies to you unchanged. This file only sets your SCOPE.

After that first read, builders changed the work. `FIX-DIFF.patch` (beside this file) is everything that changed
since the commit the first read saw: tests and scripts only — no app file. A fix is new code: read it with the same
suspicion as the original.

Your scope, in this order:

1. **The check script, whole, as it now stands** — `raptor-port/scripts/held-by-tests.mjs` and its self-test, and
   the two scenarios added to `raptor-port/scripts/docsize-selftest.mjs`. It was reworked heavily: `findTitle` now
   answers `held` / `missing` / `skipped` / `inverted` / `conditional`, reads JSX in `.tsx` files, follows a
   Playwright skip from a test's body, a hook, a describe, a called helper or the file, and treats a register row
   in an unexpected shape as an error. Find inputs on which it is WRONG IN EITHER DIRECTION, each with the exact
   source text and the result you expect against the result it gives: a test that does not run, or runs inverted
   or conditionally, read `held`; a plainly live test read as anything else (the reworked lexer is the risk: JSX
   with `>` inside attribute values or arrow functions, generics `<T,>` in a `.tsx` file, comparison operators,
   regex literals after `)` or `return`, template literals nested in JSX, a helper that calls `test.skip` only on
   one branch, a helper shadowed by a local of the same name, a `beforeEach` in ONE describe wrongly reaching a
   sibling describe, a skip after an early `return`); a register row mis-read. Also: is every result that is not
   `held` really a failure of `npm run docsize`, and does the document check's own self-test now fail if the call
   is removed from `docsize.mjs`?
2. **Every test case the patch changes or adds** — in `raptor-port/src/ui/mission-role-offer.test.tsx`,
   `mission-role-interim-fixes.test.tsx`, `insights-mix.test.tsx`, `insights-published.test.tsx`,
   `raptor-port/src/engine/insights-mission-mix.test.ts`, `rulesfirst-2-standby.test.ts`,
   `raptor-port/src/state/msq-b5-role-undo.test.ts`, and `raptor-port/e2e/insights.spec.ts`. For each: does it now
   fail if the one claim in its title is made false, and pass for the reason its title gives? Did the change
   LOOSEN or remove anything that held before (compare the `-` lines of the patch with the `+` lines)? Do the six
   "…that leaves several formations needing answers opens no question by itself…" cases each really drive the
   route their title names (a wave template, a day template, a saved plan, Undo, Redo, another person's change),
   and does each leave SEVERAL formations needing answers at the moment it asserts? They call a reset of the
   offer state in their set-up: can that reset be what makes them pass? The browser case "D520 answering … removes
   the question's space" reads a gap eight times, 50 ms apart: is that a fixed wait that can flake on a slow
   machine or pass too early, and is there a sounder way to wait on the same thing?
3. Anything in the patch outside tests and scripts (there should be only the introduction of
   `raptor-port/docs/held-by-tests.md`): does its wording promise more than the check does?

Not your scope: cases the patch does not touch (they were read before); style.

Report as `READ-BRIEF.md` says, with this head: your model; an exported copy of commit 00292d59d; a read of the fix
round, blind to the other reader, to the earlier readers' reports and to the builders' logs.
