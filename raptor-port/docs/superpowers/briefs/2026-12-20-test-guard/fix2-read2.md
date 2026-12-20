I am a fresh reader. I wrote none of this change. I read an exported copy of one commit, without pictures. The handoff’s job blocks and the builder’s reports were withheld. I read the two previous reviews as requested. I saw no other current-round review.

> # A blind read of fix round 2 of the test guard (his D4300). READ-ONLY.

> Last line of the brief: fix reader two.

**Chat 494 — fix reader two.** The exported copy is labelled `f724999`. The original source revision and preparation time were not supplied.

# Verdict — not ready

The manual comparison is repaired. All 21 original reproduction cases now appear addressed in the code. However, I found a new way to lose coverage unnoticed, a regression in detecting longer time limits, and three ways the fix can demand an explanation for harmless work.

These are findings from reading the code. **I ran no suite or reproduction probe.** The host’s reproduction cases follow.

## 1. Disposition of the previous findings

Line references below use **G** for `test-guard.mjs`, **T** for `test-guard.test.mjs` and **W** for `docs-guard.yml`. The status assesses the original case and any regression introduced by its repair.

### Reader one

| # | Status | Evidence |
|---|---|---|
| 1 | **Fixed** | G452–477 follows a local helper in its caller. G446–449 records the skip against that caller. T465–467. |
| 2 | **Fixed but broke something else** | G246–255 and G341–346 recognise jumps and their boundaries. They also treat unrelated changes inside the jumping statement as changes to the condition. Finding 3 below. |
| 3 | **Fixed but broke something else** | G462–480 expands separate calls and G663–675 collapses a whole lost call. The expansion can discard meaningful arguments to an assertion helper. Finding 1. |
| 4 | **Fixed but broke something else** | G19–21 and G457–461 protect the expected status and patterns. The example’s title is now part of its expected answer. Finding 5. |
| 5 | **Fixed** | G548–558 includes the previous and replacement conditions and disabled states in the reason identity. T512–522. |
| 6 | **Fixed but broke something else** | G336–339 and G608–620 distinguish operations. An added assertion inside an existing wait can now be reported as an added timeout. Finding 4. |
| 7 | **Fixed** | G22–38 and G390–395 record the cited comparisons and failure counters. G655–656 checks a removed condition on a verdict. T539–560, T764–765 and T780–782. |
| 8 | **Fixed** | G276–284, G475 and G484 track awaiting or returning a check. G660 flags losing it. T562–568 and T744–750. |
| 9 | **Fixed but broke something else** | G411–416, G427, G445 and G486 handle slow modifiers and shared browser limits. Narrowing the recognised operations dropped existing process timeouts. Finding 2. |
| 10 | **Fixed** | W141 selects the first parent on manual main runs. G694 refuses an empty committed comparison. T583–591 and T603–614. |
| 11 | **Fixed** | G259–270 excludes assertion-only loops and blocks from the separate helper-body comparison. T593–600, T760–761 and T819–820. |

### Reader two

| # | Status | Evidence |
|---|---|---|
| 1 | **Fixed** | W26 separates cancellation groups by event. W141 selects the first parent. G694 rejects an empty committed comparison. |
| 2 | **Fixed** | G446–449 and G462–477 carry the helper’s skip to the caller. T616–627. |
| 3 | **Fixed but broke something else** | G462–478 follows each call separately. G633–641 can nevertheless match away a meaningful change of helper arguments. Finding 1. |
| 4 | **Fixed but broke something else** | G338 and G609–620 distinguish the two waits. The same change causes finding 4. |
| 5 | **Fixed** | G572–584 requires one free destination containing every original check, including repeated copies. T657–663. |
| 6 | **Fixed** | G446–449 includes the predicate and surrounding conditions while leaving the explanation out of the comparison. T665–672 checks both directions. |
| 7 | **Fixed but broke something else** | G286–289 and G486 recognise browser waits in support files. The narrower operation list introduces finding 2. |
| 8 | **Fixed** | G411–414, G427 and G445 recognise slow modifiers. T688–691, T751–754 and T799–801. |
| 9 | **Fixed** | G699–703 and G761 print both inventories. T67–80 requires them for passing examples. T704–714 proves the positive fixture requirement rejects empty input. |
| 10 | **Fixed** | G722 accepts a reason containing a letter. T716–724 and T766–770 cover short reasons. T310–319 retains rejection of empty and wordless reasons. |

I accept the removal of the four-word minimum. It was expressly requested in this round.

## 2. New findings introduced by the fix

### 1. High — an assertion helper can lose one of the things it checks

**Real use.** Two calls to `expectBarLines` in two Leave War browser tests. The second already passes the following list directly. There are also 22 calls to `conform` in the schema tests, where the actual assertion checks a locally accumulated error list.

**Before**, from `leavewar.spec.ts:3386`:

```js
if (isPhone()) await expectBarLines(page,
  ['counts-toggle', 'open-chip', 'roster-arrange', 'legend-open'])
```

**After:**

```js
if (isPhone()) await expectBarLines(page,
  ['counts-toggle', 'open-chip', 'legend-open'])
```

The test stops checking the position and clipping of the Rearrange control. The guard can report zero changes.

**Cause.** The previous implementation recognised the `expectBarLines(...)` call itself as a check. G462–480 now replaces it with its internal assertions whenever it finds any.

At `leavewar.spec.ts:3290–3323`, the list is supplied to `page.evaluate`. The assertions subsequently inspect `m.boxes`, `lines` and individual boxes. None contains the original list argument. Consequently, the assertions and conditions matched at G633–641 remain identical.

The new test at T786–787 catches a changed argument only because its fixture uses the argument directly inside each assertion.

**Fix.** Keep the original assertion-helper call as evidence alongside its expanded checks. When comparing two surviving calls to the same assertion helper, retain meaningful argument changes even if expansion produces identical assertions. Avoid counting the same loss twice. Preserve the existing allowance for an unchanged direct assertion extracted into a helper.

The host should use the real helper as the regression case, included below.

### 2. Medium — longer test-process timeouts have become invisible

**Real use.** A narrow search found **14 same-line `spawnSync(process.execPath, …)` assignments with literal timeouts across four test files**, excluding the guard’s own tests. There are further multiline cases.

**Before**, from `walk-trial.test.mjs:43–44`:

```js
const r = spawnSync(process.execPath, ['-e', script],
  { env, encoding: 'utf8', timeout: 20_000 })
assert.equal(r.status, 0, r.stderr)
```

**After:**

```js
const r = spawnSync(process.execPath, ['-e', script],
  { env, encoding: 'utf8', timeout: 90_000 })
assert.equal(r.status, 0, r.stderr)
```

The test now permits a much slower operation to succeed without requiring an explanation.

**Cause.** The removed code at patch lines 464–466 recorded literal timeout properties in tests. G286–289 and G486 now limit detection to selected operations. The list omits `spawnSync`, including `cp.spawnSync`.

These are actual limits on the operation a test waits for. They are different from the ordinary data fields deliberately excluded by T755–757.

**Fix.** Add the project’s child-process operations to the recognised timeout vocabulary. Cover direct and namespace calls. Retain the ordinary-data negative tests and the checks for reduced timeouts.

### 3. Medium — adding an assertion before a jump creates false alarms on subsequent checks

**Real use.** I found five existing lines containing both an assertion and a jump across three test files. Another seven sites have a conditional `continue` or `break` immediately followed by an assertion.

**Before**, following the existing Insights browser test at `insights.spec.ts:10–11`:

```js
if (width > 820) {
  await expect(more).toHaveCount(0)
  await expect(page.locator('#insightBtn')).toBeVisible()
  continue
}
await expect(more).toBeVisible()
```

**After:**

```js
if (width > 820) {
  await expect(more).toHaveCount(0)
  await expect(page.locator('#insightBtn')).toBeVisible()
  await expect(page.locator('#insightBtn')).toBeEnabled()
  continue
}
await expect(more).toBeVisible()
```

The new assertion strengthens the desktop test. The phone check still runs under precisely the same condition.

**Cause.** G343–345 records the entire preceding statement as the jump condition. Adding the assertion changes that statement’s encoded value. G658–659 therefore reports the subsequent check as newly conditional.

The real Insights test contains numerous further assertions in the same loop. One added desktop check can produce a succession of misleading phone warnings.

**Fix.** Encode the controlling predicates, jump kind and destination. Exclude assertion statements that do not alter whether the jump happens. Keep the tests for changed predicates, nested jumps and jumps leaving their target scope.

### 4. Medium — an extra assertion inside an existing wait is reported as a new timeout

**Real use.** Four literal-timeout `vi.waitFor` calls containing assertions, across two test files. Two already use block callbacks.

**Before**, from `startup.test.tsx:52`:

```js
await vi.waitFor(() => {
  expect(document.querySelector('#paRetry')).not.toBeNull()
}, { timeout: 20_000 })
```

**After:**

```js
await vi.waitFor(() => {
  expect(document.querySelector('#paRetry')).not.toBeNull()
  expect(document.querySelector('#paCard')).not.toBeNull()
}, { timeout: 20_000 })
```

The wait still has exactly 20 seconds. No existing assertion is lost.

**Cause.** G338 removes the timeout number from the operation identity but retains the entire callback. Adding an assertion makes the operation appear unrelated to its old version. G610–618 then compares the existing 20-second timeout against the default and flags it as added.

This regression follows directly from the new operation-based matching.

**Fix.** Keep exact operation pairing first. For unmatched waits within one test, allow a unique pairing where the receiver, method, existing conditions and original callback checks survive, with only additional assertions. Compare the numerical limits afterwards. Retain the two-button and two-wait reason-transfer tests.

### 5. Low — renaming one of the guard’s own examples requires a reason

**Real use.** There are 126 lines beginning with `example(`, plus the dynamically generated conditional cases. Together the helper registers **148 examples**.

**Before**, from T103:

```js
example('changed matcher', it(),
  it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)
```

**After:**

```js
example('changing the matcher is reported', it(),
  it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)
```

Only the title changed.

**Cause.** G20 includes `args[0]` in the expected-answer values. G461 also uses the title in the subject. Both therefore change together, and the comparison can report a removed check.

**Fix.** Give an example a test identity separately from its expected status and output patterns. Match named examples first, then allow a unique title-only rename when the fixtures and expected results are unchanged. Keep the protection against exchanging the expected outcomes of two named examples.

## 3. Complete failing probes for the host

Use a disposable copy of the existing harness through T64. Replace its `script` declaration with:

```js
const script = process.env.GUARD_SCRIPT
```

Set `GUARD_SCRIPT` to the absolute path of the guard under review. Append the following cases. No production test count needs changing.

```js
const application = join(dirname(script), '..')

function editCase(name, path, before, after, status, patterns) {
  test(name, async t => {
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(status, patterns)
  })
}

// 1. The real helper. Its selector list feeds a measurement,
// and the assertions read the measurement afterwards.
test('a bar control cannot disappear from an assertion helper', async t => {
  const path = 'raptor-port/e2e/leavewar.spec.ts'
  const before = readFileSync(
    join(application, 'e2e', 'leavewar.spec.ts'), 'utf8'
  )
  const original =
    "if (isPhone()) await expectBarLines(page, " +
    "['counts-toggle', 'open-chip', 'roster-arrange', 'legend-open'])"
  const replacement =
    "if (isPhone()) await expectBarLines(page, " +
    "['counts-toggle', 'open-chip', 'legend-open'])"

  assert.equal(before.split(original).length, 2)
  const after = before.replace(original, replacement)
  const r = await repo(t, { [path]: before })
  await r.commit({ [path]: after })
  await r.run(1, [
    /expectBarLines/,
    /roster-arrange/,
    /Test-change: raptor-port\/e2e\/leavewar.spec.ts/
  ])
})

// 2. A genuine test-process deadline.
const processTest = n => `
  test('child finishes', () => {
    const r = spawnSync(process.execPath, ['-e', script],
      { env, encoding: 'utf8', timeout: ${n} })
    assert.equal(r.status, 0, r.stderr)
  })`

editCase('a longer child-process deadline needs a reason',
  'raptor-port/scripts/ci/walk-trial.test.mjs',
  processTest(20000), processTest(90000), 1,
  [/timeout.*20000.*90000/i, /Test-change:/])

editCase('a shorter child-process deadline is free',
  'raptor-port/scripts/ci/walk-trial.test.mjs',
  processTest(20000), processTest(10000), 0,
  [/0 flags/, /Base: 1 test file, 1 test, 1 check/,
    /Head: 1 test file, 1 test, 1 check/])

// 3. The jump is unchanged. Only the desktop gains a check.
const jumpTest = extra => `
  test('menu', async ({page}) => {
    for (const width of widths) {
      if (width > 820) {
        await expect(more).toHaveCount(0)
        await expect(page.locator('#insightBtn')).toBeVisible()
        ${extra}
        continue
      }
      await expect(more).toBeVisible()
    }
  })`

editCase('another assertion before continue is free',
  'raptor-port/e2e/insights.spec.ts',
  jumpTest(''),
  jumpTest("await expect(page.locator('#insightBtn')).toBeEnabled()"),
  0, [/0 flags/, /Base: 1 test file, 1 test, 3 checks/,
    /Head: 1 test file, 1 test, 4 checks/])

editCase('a broader continue still needs a reason',
  'raptor-port/e2e/insights.spec.ts',
  jumpTest(''), jumpTest('').replace('820', '390'),
  1, [/conditional.*390/i])

// 4. The existing wait gains a check, with no extra time.
const waitTest = (extra, timeout) => `
  it('retry', async () => {
    await vi.waitFor(() => {
      expect(document.querySelector('#paRetry')).not.toBeNull()
      ${extra}
    }, { timeout: ${timeout} })
  })`

const extraCheck =
  "expect(document.querySelector('#paCard')).not.toBeNull()"

editCase('adding an assertion does not add a timeout',
  'raptor-port/src/powerapps/startup.test.tsx',
  waitTest('', 20000), waitTest(extraCheck, 20000),
  0, [/0 flags/, /Base: 1 test file, 1 test, 1 check/,
    /Head: 1 test file, 1 test, 2 checks/])

editCase('adding an assertion cannot conceal a longer timeout',
  'raptor-port/src/powerapps/startup.test.tsx',
  waitTest('', 20000), waitTest(extraCheck, 60000),
  1, [/timeout.*60000/i])

// 5. The guard's own example is simply being renamed.
const exampleTest = title =>
  `example('${title}', it(), ` +
  `it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)`

editCase('renaming a guard example is free',
  'raptor-port/scripts/test-guard.test.mjs',
  exampleTest('changed matcher'),
  exampleTest('changing the matcher is reported'),
  0, [/0 flags/, /Base: 1 test file, 0 tests, 1 check/,
    /Head: 1 test file, 0 tests, 1 check/])
```

The first probe uses the entire real test file to avoid inventing a helper shape that the project does not use.

## 4. Do the new tests prove their titles?

I independently counted **212 registrations**, including generated cases. That agrees with T85.

| Group | Assessment |
|---|---|
| Passing examples | Much stronger. The 48 generated passing cases require both inventories. Substituting empty fixtures fails their expected counts. |
| Original reader-one cases | All are present. The shared `checkEdit` helper checks the refusal and trailer for adverse cases, but generally does not establish which detector fired. |
| Helper calls, nesting and scope | Good coverage of lost calls, conditional calls, repeated calls, recursion and shadowing. Missing the indirect-input case in finding 1. |
| Jump boundaries | Good adverse cases. Missing the harmless addition in finding 3. |
| Reason transfer | Good two-commit cases for conditions and separate timed operations. |
| Changed delay limits | Good coverage of browser operations, reduced limits and unrelated data. Missing findings 2 and 4. |
| Awaiting | The direct, implicit-return and awaited-helper cases test meaningful differences. |
| Short explanations | Good. Includes one-word acceptance and empty or wordless rejection. |
| Manual workflow | Correct implementation, incomplete proof of the workflow itself. |

Two particular tests deserve adjustment.

**T771–778 — “dispatch uses first parent on main and cannot cancel pushes.”** The command invocation demonstrates that supplying `HEAD^1` finds a removal. The two regular expressions establish that selected words appear in the workflow. They do not establish what the workflow evaluates to.

For example, make this exact change in a disposable workflow copy:

```diff
- github.ref == 'refs/heads/main'
+ github.ref != 'refs/heads/main'
```

Both regular expressions still match. The test's direct command still receives the hard-coded correct parent. Manual main runs now select the wrong base.

There is one such workflow expression. I would strengthen the test by checking the conditional structure, including the equality operator and the order of both outcomes, and retaining the direct command check. This is a gap in the proof. The supplied workflow itself uses the correct equality operator.

**T783–785 — “guard changes the status of a named example.”** Both fixtures include an `example` with no expected patterns. Since T77 now rejects that form, neither fixture represents a valid set of the guard’s own examples.

Use valid passing inventories in the exchanged cases:

```js
const before =
  "example('lost', old, next, /missing/);" +
  "example('ok', old, next, [1,1,1], [1,1,2])"

const after =
  "example('lost', old, next, [1,1,1], [1,1,2]);" +
  "example('ok', old, next, /missing/)"

editCase('exchanged outcomes of two valid named examples',
  'raptor-port/scripts/test-guard.test.mjs',
  before, after, 1, [/changed.*lost/i, /changed.*ok/i])
```

This would preserve the intended protection while repairing finding 5.

## 5. Workflow and growth of the branch

### Workflow

| Route | Result |
|---|---|
| Pull request into main | W16–17 and W141 retain the pull request’s base. |
| Push to main | W18–19 and W141 retain the previous main revision. |
| Manual main run | W141 selects `HEAD^1`. |
| Manual run on another branch | W141 selects `origin/main`. |
| Manual run overlapping a push | W26 gives each event a separate cancellation group. |
| Earlier document check fails | W132, W136 and W139 still permit installation, self-tests and comparison. |
| Installation fails | The job remains failed. Subsequent reporting steps are still attempted. |
| Empty committed comparison | G694 returns the inability-to-check path. |
| Genuine revert | Distinct commits with identical final test contents can still pass. |
| Working edits against HEAD | G694 preserves this route. T269 exercises it. |

I found no new ordinary workflow route reporting a successful comparison without performing one.

### Time as branches grow

The repair improves the expensive assertion matching. G525–542 and G635–641 index most matching passes by expression or subject. That is worthwhile.

Three costs still grow:

- G566–584 compares unmatched tests against potential destinations. A large rename and move can require many pairwise comparisons.
- G462–478 walks a helper separately for every direct call. That is necessary for the proposed approach, but a frequently used helper can produce many more checks than its source suggests.
- G714–730 repeats the comparison for each earlier commit containing a relevant reason. Ten earlier reason commits can require eleven comparisons, including the final one. Ten reasons in one commit require at most one historical comparison.

The cache reduces repeated parsing. It does not eliminate repeated matching.

For scale, my search found 1,235 other conventionally named test files. The 52 files with the most simple test declaration matches contain 4,296 such lines between them. That is a scale indicator, not a count for branch 826.

**I cannot establish a timing failure from this export.** Its history contains one commit. The workflow’s eight-minute limit must be assessed against the combined job, including installation and all 212 cases.

For the host, here is a complete synthetic growth probe using the same temporary-repository harness. It exercises the guard with 52 changed files, 4,160 tests, and ten earlier reason commits.

```js
test('52 changed files with ten historical reason commits', async t => {
  const paths = Array.from({ length: 52 },
    (_, i) => `src/growth-${i}.test.ts`)

  const source = (i, changed) =>
    Array.from({ length: 80 }, (_, j) =>
      `it('case ${i}-${j}', () => { ` +
      `expect(value${i}_${j}).toBe(${changed && j === 0 ? 2 : 1}) })`
    ).join('\n')

  const tree = changed => Object.fromEntries(
    paths.map((path, i) => [path, source(i, changed)])
  )

  const r = await repo(t, tree(false))
  await r.commit(tree(true))

  for (let i = 0; i < 10; i++) {
    await r.commit({},
      `explain ${i}\n\nTest-change: ${paths[i]} - Updated answer`)
  }
  await r.commit({}, 'final revision')

  const env = { ...process.env, TESTGUARD_BASE: r.base }
  delete env.GITHUB_STEP_SUMMARY
  const started = performance.now()

  const result = await execute(process.execPath, [script], {
    cwd: r.dir,
    env,
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 16 * 1024 * 1024
  }).catch(e => {
    if (e.killed || !Number.isInteger(e.code)) throw e
    return e
  })

  const elapsed = performance.now() - started
  const output = result.stdout + result.stderr
  assert.equal(result.code, 1, output)
  assert.match(output, /52 flags/)
  assert.match(output, /Base: 52 test files, 4160 tests, 4160 checks/)
  assert.match(output, /Head: 52 test files, 4160 tests, 4160 checks/)
  assert.equal((output.match(/Covered.*Check changed/g) || []).length, 10)
  assert.equal((output.match(/Test-change: src\/growth-/g) || []).length, 42)
  assert.ok(elapsed < 60000)
  t.diagnostic(`Comparison took ${Math.round(elapsed)} ms`)
})
```

The synthetic case complements the requested replay of 826. It cannot establish GitHub’s download time or the combined job’s duration.

## 6. Closing assessment

**Checked and found sound.** I read the supplied patch, the complete guard and self-test, the workflow, both prior reports, both work orders and the governing ruling. All 1,153 patch additions and context lines agree with their exported destinations. I checked the changed files’ recorded object identities, the registration count, manual comparison, cancellation separation, empty-range refusal, positive inventories, short reasons and the original reproduction cases.

**Tidiness.** The runner-specific table is clearer. The principal remaining maintenance problem is that the same encoded operation is used to decide whether coverage survived, whether an explanation still applies and whether a limit changed. Findings 1 and 4 illustrate why these comparisons need slightly different information.

**Not checked:** No suite, reproduction probe, historical replay, GitHub run, installation timing or live repository setting. I could not verify the requested mutation results, the five historical cases, branches 826 and 965, the last 15 merges or the one-minute and eight-minute budgets. The host must reproduce the findings before counting them as confirmed.

**Walk:** NONE. No application screen or behaviour changed.

**Rulings:** none this session.

**Final verdict — not ready.** Repair the lost assertion-helper coverage and the missed process deadlines first. Correct the false alarms on added assertions, unchanged waits and renamed examples. Then demonstrate the repaired cases and the actual branch timings. Whether the guard initially blocks or only reports remains the owner’s decision.