# Fable, check of the guard's tests, exported copy of commit e8875adb6

How it was run: `D:/raptor-work/304/fable-scratch/breaks.mjs` copies the guard with one break into its own folder
(`fable-scratch/<nn>-<name>/`) and runs the copy's `held-by-runners.test.mjs` against it. 23 breaks tried; 3 were caught
(flaky warning dropped, project check skipped on an unsharded leg, a row held when its file ran but its title did not).
The unbroken copy passes. Every break below left all 18 tests green. Nothing in the copy was changed.

## Uncaught breaks, worst first

**1. The guard prints its errors and exits 0 (break 01) — run.** Remove `process.exit(1)` (line 221). No test starts the
script as a command; all call `verdict()`. Proved: against an empty reports folder the real guard prints 255 errors and
exits 1, the broken copy prints the same 255 and exits 0. On GitHub the job "held by the runners" is green whatever it
found, so every switched-off cited test passes. The same hole covers `readReports` and the paths the command reads the
register and deploy.yml from — all untested.
*Test to add:* spawn `node held-by-runners.mjs <folder>` on a temp tree (register, deploy.yml, reports): exit 1 with a
leg missing and with a cited test skipped, exit 0 on a whole good run.

**2. The workflow's guard step made harmless — by reasoning (no test can run a workflow).** `run: node
scripts/held-by-runners.mjs results || true`, or `continue-on-error: true` on the step or job. Five test files read
deploy.yml (held-by-runners, checks-passed, shard-plan, pages-publish, vercel-ignore); none reads the `held-by-runners`
job's block — only the two matrices and the push `paths:`. The job reports success, `checks-passed.mjs` sees
`success`, the pull request merges. (Dropping the job from `checks-passed`'s `needs:` is safe: it reads "missing" and
fails. Breaking the guard's `if:` is caught on a pull request as "skipped", but on a push to `main` nothing reads it.)
*Test to add:* in the guard's test file, read the job's block from the real deploy.yml: its last step's `run:` is exactly
the command, no `continue-on-error`, no `||`, `needs:` holds unit and geometry, and `checks-passed`'s `needs:` holds it.

**3. A browser test that never started counts as passed (breaks 02, 17) — run.** `ok = expected passed && (last passed ||
no result at all)`, or a deny-list of `failed/timedOut/interrupted`. No fixture has `results: []`. Playwright writes
exactly that — `expectedStatus: "passed"`, `status: "skipped"`, `results: []` — for a test not reached when the run was
cut short (the leg's time limit, a worker crash, a stop after failures). `fable-scratch/demo02.mjs` shows the real guard
reads it "skipped (expected passed, last try none)", the break reads it passed.
*Test to add:* a spec with `results: []`, expected passed, status skipped → the row is red.

**4. A browser leg with no report, or an empty one, passed over; a unit leg's unreadable report passed over (breaks 04,
05, 06) — run.** Each of the three fail-closed checks is tested on one kind of leg only: "no report" and "empty" on a
unit leg, "unreadable" on a browser leg. Guarding each with `leg.startsWith('unit-')` (or its opposite) is green. On
GitHub: the phone leg times out and uploads nothing; the desktop legs ran the same `leavewar.spec.ts` titles and passed,
so every Leave War row is held with the phone never run. The canary only protects the one shard it sits in.
*Test to add:* run the missing / unreadable / empty trio over both kinds of leg (a loop over one unit and one browser
leg).

**5. A row matched by title in any file (break 07) — run.** Drop `x.file === row.file`. The "gone file" test cites a
title no fixture reports anywhere, so it still reads "no runner ran". On GitHub: the cited file drops out of the
settings (the very case the guard was built for) while another file holds a test of the same title that passes — held.
*Test to add:* the cited title passing in `src/b.test.ts`, the row citing `src/a.test.ts` → red.

**6. The browser canary found but not checked as skipped (break 03) — run.** `kind === 'unit' &&` before the skipped
check. Only the unit canary is ever fed as "passed"; the browser canary is only tested missing. A Playwright update
that changes how a skip is written would then go unseen — what the canary exists to catch.
*Test to add:* the browser canary reported `expected / passed / passed` → "did not read as skipped".

**7. Smaller, all run, all green:**
- *Reported title a prefix of the cited one* (15, `m.exact.startsWith(title)`): the cited test deleted, a shorter-titled
  neighbour holds the row. Add: cited "D1 it holds when X", reported "D1 it holds" → red.
- *Vitest status by deny-list* (10): any status outside the five listed counts as passed. Add: an unknown status
  (`"queued"`) → red.
- *Template looser* (11 `MIN_FIXED = 2`; 12 anchors dropped): the fixtures refuse only a 1-character template and never
  offer a title with extra text before or after. Add: a 6-character template refused; a title with a tail not matched.
- *Leg identity looser* (13 first result's project only; 14 shard total unchecked): add a second result of the wrong
  project, and a report saying shard 1 of 3 for a "1of1" leg.
- *Any passing try counts* (16): add tries `passed, failed` → red (Playwright does not write this today).
- *A result whose path cannot be placed is dropped in silence* (08) and *an unknown report not warned of* (20): no
  test feeds `verdict()` either. Both end red through missing rows, but the message that says why is unheld.
- *Describe blocks not walked* (09, the `suite.suites` loop deleted): green, because every browser fixture is flat. On
  GitHub this turns red, not green (rows "no runner ran") — but the nested shape is the common real one and no test
  reads it. Add one nested fixture.
- *Canary `some` → `every`* (22): no fixture has a canary twice.

`checks-passed.mjs` itself: no break found that its tests miss and that changes an outcome (taking the guard out of
GATES alone changes nothing — SPLIT still fails it).

## The fixtures against the real report shapes

**Vitest 4 — checked against a real report** (`D:/raptor-work/304/reports-run1/unit-raptor-5of6.json`, 123 files, 1,924
tests). Every field the guard reads matches: `testResults[].name` an absolute path under
`/home/runner/work/Raptor/Raptor/raptor-port/`, `assertionResults[].title` the bare title (describe names only in
`ancestorTitles` / `fullName`), `status` a string. That report holds only `passed` and `todo` — no skipped test, so the
skipped shape (`"skipped"`) rests on Vitest's own mapping, not on a saved report; the canary covers it on each run.
`"disabled"` in the test's status list is Jest's word, not one Vitest writes — harmless.

**Playwright 1.62 — from knowledge of the reporter; no saved browser report and no installed package in the copy to
check against.** The fields read match: `config.rootDir` (the `e2e` folder, absolute), `config.shard` (`{ total,
current }` or `null`), suite `file` and spec `file` relative to `rootDir`, `tests[].projectName / expectedStatus /
status / results[].status`. Three gaps, none a wrong field: no fixture with `results: []` (finding 3); no nested
`suites` (finding 7); the canary fixture gives a declared skip one result of status `skipped`, which is what I expect
1.62 to write, but it is unverified here — the guard reads it as skipped either way. Worth saving one real browser
report beside the unit one and cutting the fixtures from it.
