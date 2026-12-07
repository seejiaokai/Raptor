# Fresh Opus, round 2, read of an exported copy of commit e4a9b14f6

Scope: only what the round-1 fixes changed. I did not open any reader's report. The guard's own tests: 30 of 30 pass in the copy. My probes are in `D:/raptor-work/304/opus2-scratch/` (`probe.mjs`, `tmpl.mjs`).

## Verdict

**I found no fault in the guard's code.** No fix breaks something that used to work. No fix leaves its fault open. I found no new way for a cited test that did not run, or did not pass, to read as held. I have one small finding about the tests, and two notes on the records.

## What I checked, and how

- **`titleMatcher` (`*?`, lines 70–72):** It is anchored at both ends, so letting a `${…}` match empty text only finds more cases, and every case found must pass. That makes it stricter, never looser. I ran all 24 rows that cite files in the real 5-of-6 unit report: every one is held, and none matched a different set of tests than it did before. No template row falls in that shard.
- **`fromVitest` `skipped` (line 94):** Vitest 4's JSON reporter reports `it.skip` as `skipped` (it maps `skip` to that). The canary therefore reads correctly. `todo`, `pending`, `disabled` and `queued` all stay not-ok.
- **`fromPlaywright` (lines 115–117), against Playwright 1.62's real report shapes:**
  - **A declared `test.skip` (the canary):** the runner skips the whole group, writes one result with status `skipped`, expected status `skipped`, and outcome `skipped`. The guard reads this as skipped.
  - **A retried case:** one that fails and then passes gives outcome `flaky` with its last try `passed`. It is held, with a warning.
  - **A `test.describe.serial` group retried as a whole:** a test there that passed and then failed has its last try `failed`. It is red, which is fail-closed and fair.
  - **A `test.fail()` case:** it reports outcome `expected` but expected status `failed`. It is red.
  - **A case with no result**, for example a run stopped at its failure limit: last try `none`, so it is neither ok nor skipped. A cited test is red, and a canary with no result is red too. That second one is a false red, not a false pass, and acceptable.
  - **An outcome the guard does not know:** never ok.
- **`legsOf` (lines 133–165):** I ran it on the real `deploy.yml` (10 unit and 7 browser legs, the same with Windows line endings). Every shape it cannot read throws, so the run goes red. That covers a flow-style `{…}` entry, an alias, a block value, an unknown key, an entry with no project, and a list written at the same indent as `include:` (which throws "lists no legs"). Nothing is left out in silence.
- **`verdict`:**
  - Two legs with the same name are red.
  - A report named `unit-…` or `geometry-…` that matches no leg is red. Only the per-leg test reports are uploaded under those names, so this cannot misfire on GitHub's run.
  - The canary is checked by `skipped`, so a passing canary or one with an unknown status is red.
- **`checks-passed.mjs`:** the one changed comment is accurate. `.gitignore` adds `raptor-port/results/`, which matches where the reports are written locally.

## Finding (minor, the tests only)

1. **A check that can never fail.** `held-by-runners.test.mjs` line 296 is `assert.ok(!tail.pattern.test(…) || true)`, and `… || true` is always true.
   - The expression it wraps is itself true: a template ending in `${width}` does match a longer title, as my probe confirms. So the line looks like a check against a trailing `${…}` swallowing extra words, but it holds nothing.
   - Lines 297–298 do hold Fable's break [12], so no break goes uncaught. The risk is that a future reader believes this case is held.
   - **Fix:** delete lines 295–296. Or, if a trailing `${…}` matching any extra text is intended, state it as `assert.ok(tail.pattern.test('D558 MENU01 geometry and actual menu hits at 390'))`.
   - Tidiness, same file: line 315 repeats the retry-warning case already held at lines 114–117.

## Records

- **D3394 against D3312:** D3394 carries everything D3312 still required:
  - the order of the three steps, with no line leaving a page before the check;
  - each of the check and the move of not-yet-built lines a job of its own, planned first, live only on his "merge live";
  - the move read blind by Astra and a fresh Opus;
  - each further section asked of him after its report;
  - D3312's figures left in the archived row.

  D3312's "the sorting is not carried across the pages as the first batch ran it" is not in D3394's row in those words. It is implied by "on his word each time", and stated outright in the rules-diet line of `how-we-work-when-needed.md`. Nothing is lost.
- **D3306 and D3380** point to D3394 correctly. D3306's three "ANSWERED" notes are not in date order (D3307, then D3394, then D3312). That is cosmetic.
- **The How we work page line (line 121):** this falls under the known item you filed, not a new finding. So that the filer can check the raise covers them, here are the exact words it leaves out:
  - "how we work" and "standing preferences", from D3394's list of what stays on the pages;
  - "a section a night".

  All three are in the rules-diet line, which the page sends a chat to before any rules-diet work.
