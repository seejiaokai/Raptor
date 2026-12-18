# Fresh Opus, read of an exported copy of commit e8875adb6

Scope: Part A of [HELD-BY-RUNNERS] as the brief names it. The guard's own tests pass in the copy: 18 of 18 in `held-by-runners.test.mjs` and 11 of 11 in `checks-passed.test.mjs`. I checked the Vitest report shape against a real report from GitHub's run (`unit-raptor-5of6.json`: Linux paths under `/home/runner/work/Raptor/Raptor/raptor-port/`, statuses `passed`/`todo`, `assertionResults[].title` is the test's own name). It matches what `fromVitest` reads. Scratch cases are in `D:/raptor-work/304/opus-scratch/` (`lib.mjs`, `t1.mjs`).

## Findings, worst first

### 1. A template row stays green after the very case it names has stopped running (code, wrong green)

**Concrete failure.** Fourteen register rows cite a loop-made title such as `${page}: …`, `${width}` or `${side…}`, and most of them claim one particular case of the loop:
- 558.1 is about viewsched and 558.2 ("Same on Edit Schedule") is about editsched.
- 558.9 is about widths 820 and 821. 558.13 is about 821 and 1440.
- 536.3 covers the Blue cases and 536.4 the Red cases.

`titleMatcher` turns every `${…}` into "any text". `verdict` then holds the row when at least one test matches and every match passes. Suppose the loop loses the case the row is about: `[['viewsched',…],['editsched',…]]` becomes viewsched only, or `820` drops out of `[320,…,820,821,1440]`, or `'red'` drops out of `['blue','red']`. The remaining cases still match, so the row stays held even though the test it names never ran.

Reproduced in `t1.mjs`. The register holds row 558.2 alone. The reports carry only `viewsched: More after Highlight, …` (passed). The result is `{"fails":[],"held":1,"rows":1}`. The text check is green too, because the template is still in the source.

**Cause.** `raptor-port/scripts/held-by-runners.mjs`:
- `titleMatcher`, the line that builds the pattern (`return { pattern: new RegExp('^' + lits.map(esc).join('[\\s\\S]+?') + '$') }`).
- `verdict`'s `found.length` test, which needs only one match.

The register has no place to say which case a row means.

**Fix.**
1. Let the third cell carry the resolved title or titles after the template: `` `${page}: More after …` → `editsched: More after …` ``. The text check keeps reading the template. `parseRegister` in `held-by-tests.mjs` returns `{ title, cases: [...] }`.
2. In `verdict`, a template row must name its cases. Refuse one without them, the same way a test.each title is refused. Each named case must match the template's pattern, and each must be found by exact title and pass.
3. Rewrite the 14 rows with their cases: 558.1 → viewsched; 558.2 → editsched; 558.3/5/6/7 → both pages; 558.4 → 320, 360, 375, 390, 820; 558.9 → 820 and 821; 558.13 → 821 and 1440; 536.1–536.4 → their Board/week and Blue/Red cases.
4. Add a test: a template row whose named case is missing from the reports is red.

### 2. The legs are read from deploy.yml by line shape, so an ordinary matrix edit can blind the guard to a leg (code, mostly fails safe, one wrong green)

**Concrete failure (a), wrong green.** `legsOf` builds leg names from `project` and `shard` only, and does not check for duplicates. Add a third matrix key to an existing leg, for example a second `- project: raptor / shard: 2/6` with `node: 24`. `legsOf` then returns `unit-raptor-2of6` twice (shown in `t1.mjs`). The workflow's step names both legs' artifacts `unit-raptor-2of6` with `overwrite: true`, so whichever finishes last replaces the other. A cited test that is skipped only in the overwritten leg (`it.skipIf` on that key) is never read.

**Concrete failure (b), fails safe but misleading.** Give a leg line a trailing comment: `- project: raptor   # heavy files`. That leg is silently dropped. The `shard: 2/6` line that follows it then rewrites the previous leg's shard, so the legs read become `[unit-raptor-2of6, 3of6, …]` and `1of6` is missing (shown in `t1.mjs`). Shard 1's report only earns a warning ("a report of no leg deploy.yml names — not read"). Rows in that shard go red with the wrong reason, "no runner ran". For `leavewar.spec.ts`, which two projects run, a skip on the dropped project would be missed.

**Cause.** `held-by-runners.mjs` `legsOf`, the two regexes `/^\s*-\s*project:\s*([\w-]+)\s*$/` and `/^\s*shard:…$/`, plus the missing duplicate check in `verdict`.

**Fix.**
- In `legsOf`, strip a trailing `# …` before matching. Fail when an `include:` item holds any line other than `project:`/`shard:`, or when `shard:` comes before `project:`.
- In `verdict`, fail when `legsOf` returns a name twice.
- In `verdict`, turn "a report of no leg deploy.yml names" into a failure for any file matching `^(unit|geometry)-`.

### 3. D3394 does not keep two things D3312's row required (records, D3244)

**Concrete failure.** D3312, now archived, carried the reading told to him: the stronger check and the move of the not-yet-built lines are "each a job of its own, planned first and merged only on his merge live", and the move of lines is "read blind by Astra and a fresh Opus". D3394 restates D3312 "in full" but does not carry the planned-first/own-job condition or the two blind readers for the move of the not-yet-built lines. The How we work page does not carry them either: line 121 has the two readers only for a built rule leaving. Nor does `how-we-work-when-needed.md` line 25, which has two readers only for the check's two parts. So the archived ruling still required something that no live record now states. A chat moving the not-yet-built lines would get one fresh reader (D1739, text moved whole), not two.

**Fix.** Add to D3394's bold rule: "the move of the not-yet-built lines a job of its own, planned first, read blind by Astra and a fresh Opus". Add it to line 25 of the when-needed doc, then rewrite the page line (finding 4).

### 4. The rewritten How we work line drops meaning (records)

**Concrete failure.** Line 121 of `.claude/rules/decisions/how-we-work.md` is the only every-chat statement. Against D3394 and D3393 it loses four things:
- **The stay-list is short two items.** It reads "his tastes, permissions, saved data, OIL, published records stay". D3394 also keeps "standing preferences" and "how we work", which came from the approved plan. A chat reading only the page could sort How we work lines or standing preferences off a page.
- **"A section a night" is gone.**
- **The condition on each further section is gone:** "after its report with its measured hours, GitHub runs and allowance".
- **D3393's rule is cited but not stated.** That rule says a new ruling of that kind stays on its page until a test holds it, then moves to the register. Until Part B lands, this line is its only loaded home.

Also, "Pages aren't reworded" reads wider than D3306, which stops only the whole-page rewording and keeps the size-limit tightening (D1932).

**Fix.** Restore those words on line 121 and raise the page's ceiling if needed, naming the raise. Or, if size forbids, add "detail: how-we-work-when-needed §The rules diet" while keeping the stay-list whole and "a section a night".

### 5. Stale statements left behind (records, D201)

- D3306's live full row still says "ANSWERED … BY D3312: … the sorting only for OIL, the published record and permissions", with no pointer to D3394. D3380's "Where it lives now" still says "D3380 beside D3312". **Fix:** add "— its third step changed 7 Dec 26 by D3394: every area, riskiest first" and "beside D3394".
- `raptor-port/docs/gates-and-deploy.md`:
  - Line ~295 gives the docs-only list with no register exception and says a push to main "skips them by the trigger's `paths-ignore`".
  - Line ~617 still says `paths-ignore`.
  - Nowhere does it name the new guard or what a red guard means.

  The doc a chat opens for gate traps therefore tells it that a register-only change skips the tests. **Fix:** name the exception and the `paths:` form, and add one entry for "held by the runners".
- The header of `checks-passed.mjs` (line 10) still says "A push to main keeps `paths-ignore`". **Fix:** say "a `paths:` list with `!` lines, the register put back last".

### Checked and found sound
- **The `if:` condition.** The guard's condition is the legs' condition plus `always()`, and `checks-passed` counts the guard in both GATES and SPLIT. A guard that is red, skipped, cancelled or missing fails a code pull request (its tests cover this). The PC path passing without the guard is the gap the plan leaves on purpose.
- **The push `paths:` list.** It equals the old ignore list with the register put back last, and a test pins it.
- **Path handling.** Paths in the browser container (`/__w/…`), on Linux and on Windows normalise correctly. Playwright's `spec.file` is relative to `config.rootDir` (`…/raptor-port/e2e`).
- **Browser test outcomes.** `test.fail`, `fixme`, a skip at run time, an interrupted test and a test with no result all read as not held.
- **Missing or empty reports.** A crashed or timed-out leg (no report), an empty report and an unreadable report are all red.
- **The canaries.** Each sits in a project and file pattern that runs it (the `raptor` Vitest project, and the `raptor` Playwright project's testMatch), and the guard searches all of that project's shards. They cannot go stale silently: removing one from its project turns the guard red.

## Tidiness note (filed, not fixed)
- **Duplicated:**
  - The five-line runner condition is now copied in five jobs (`build`, `unit`, `geometry`, `held-by-runners`, `tracker`). The guard's correctness rests on its copy staying identical to the legs', and no test compares them.
  - `legsOf(workflow, 'unit')` and `legsOf(workflow, 'geometry')` are each computed twice in `verdict`.
- **Unused:**
  - `verdict`'s comment documents a `textCount` parameter ("the text check's row count … (F-H8)") that the function neither takes nor checks. The plan's F-H8 comparison was not built; with one shared `parseRegister` it would be empty anyway.
  - `PLAYWRIGHT_JSON_OUTPUT_NAME` is set beside `PLAYWRIGHT_JSON_OUTPUT_FILE`, which overrides it.
  - The guard's default folder `raptor-port/results/` is not git-ignored, so a local run's reports can be committed. The legs check out the whole tree, and a committed `results/<leg>.json` would be uploaded if the runner died before overwriting it. The leg would then be red, so this is only untidy.
- **Misleading names:**
  - The guard job uses `always()`, so it also runs when the run is cancelled. `!cancelled()` says what is meant.
  - The canary's state test `/skip/i` matches the "last try skipped" text of a non-skipped Playwright state, so a canary read as `expected (expected passed, last try skipped)` would pass as "skipped". It should test `t.status === 'skipped'` and `expectedStatus === 'skipped'` (and Vitest's `status === 'skipped'`) directly.
