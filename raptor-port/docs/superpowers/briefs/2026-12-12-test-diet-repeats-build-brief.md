# Build brief for Astra — [TEST-DIET] the repeats removal (his D3952, 12 Dec 26)

You build; you do not read your own work afterwards — a fresh Opus and a fresh Fable read it. Work in this checkout
(`raptor-port/` holds the app; packages are installed there, so you may run single test files:
`npx vitest run <file> …` from `raptor-port/`). **Change test files only** — never a file under `raptor-port/src` that is
not a `.test.ts`/`.test.tsx`, never `docs/`. Do not commit, push or switch branch: the host does.

**Read first:** the ledger, `raptor-port/docs/superpowers/briefs/2026-12-12-test-diet-repeats-ledger.md` — its nine rows,
"Which way round", and the condition under rows 6–9. The owner approved all nine ("All 9", D3952). Plan §6:
`raptor-port/docs/superpowers/plans/2026-12-11-test-diet-plan-corrected.md`.

House style for tests: 2-space indent, no semicolons, single quotes; comments say WHY in prose, above the code; keep
every existing test TITLE exactly as it is (other tools find tests by title). Never weaken or delete an existing
assertion of a kept case. Each new `expect` carries a short message saying what it guards where the file's style does.

## Pass 1 — strengthen the kept cases only (this run)

Remove nothing in this pass. For each row, the kept case gets what the ledger's "Before it may go" names:

1. `src/engine/sans-notimes-strike.test.ts`, "a man who is not SANS is never asked": a comment naming D2585 (the case to
   go sits under "D2585 — left as they are"; the kept one must name both rulings).
2. Row 2: nothing.
3. `src/ui/logic.test.tsx`, "a value outside its bounds is refused": the case sets up its own starting state (Edit open,
   crew rest at a known value through the page) instead of inheriting it from the cases before it, and checks that "3h"
   reads as exactly 180 minutes (`ruleParse` from the rules engine) before the refusal checks.
4. `src/ui/logic.test.tsx`, "reset restores the standard exactly": its own starting state (ground switched on, crew rest
   changed, through the page), and after Reset a check that every setting is standard, the text setting included
   (`rulesOffCount()` is 0).
5. `src/leavewar/oil-award-add.test.ts`, "does not churn…": the award call's result checked (`toBeNull()`), and the
   award's own details (as `awardsOnDay` returns them) snapshotted after the first pass and compared after the second.
6–9. `src/state/midnight-swap-undo.test.ts` (the newer file):
   - row 6: after the sign-in back-and-forth, a check that the war loaded is still 149's (`lwUnitNow()`);
   - row 7: before Undo, the squadron the permissions read (`lwUnitNow()`) and his Leave War role (member);
   - rows 8 and 9: in the shared helper, after the edit, a check that its changes include the war's day record
     (`lastEntry().forward.some(c => c.collection === 'lw.cell')`); before Undo, the squadron check;
   - row 9: after the master admin's grant, a check that the step is the master admin's, not his
     (`lastEntry().actor.personId`);
   - **the dates:** the older file sets the Leave War's "today" to 1 Jan 2000 after each case
     (`msq-undo-worlds.test.ts:30`); the newer follows the test clock. Find out whether any of the four cases' results
     depend on it — run the strengthened newer cases once more with the older file's setting in force (a temporary
     local change you then take out, or a reasoned reading of where that setting is read) — and report what you found.
     If they do depend on it, say so and stop: the host decides.

Then run every changed file and the file each case to go lives in; all must pass. **Report in your final message:** each
change (file, case, what was added and why), the test runs and their results, the dates finding, and anything in the
ledger you found wrong. The host then reruns every break of the ledger against your strengthened cases before pass 2.

## Pass 2 — remove the nine (a later run, only once the host says the breaks held)

The host will start you again with the rows whose breaks held. Then: remove those cases to go; keep the older midnight
file's other 11 cases and its `fable4()` helper (the master admin's case still uses it); take out imports left unused by
the removals; run the touched files; report.
