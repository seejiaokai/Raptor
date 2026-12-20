I am a fresh reader. I did not write this change. I read the exported copy of one source commit, without pictures. The handoff’s job blocks were withheld deliberately. I saw no other reader’s report or walk results. The original revision and preparation time were not supplied. The export has two local preparation commits.

> # A blind read of the test guard (his D4300, 20 Dec 26). READ-ONLY.

> Last line of the brief: reader two.

# Reader two — independent review

**Verdict — not ready.** The guard can report a clean result without comparing any changes, miss checks switched off through existing helpers, and accept an earlier explanation for a different change. It also has some avoidable false alarms.

These are findings from reading the code. I have written the failing tests below for the host to reproduce. I ran no tests or probes.

## Findings

The counts below come from searching the exported project. I excluded the guard’s own tests and stored documentation from counts of real test patterns. There are 1,235 other conventionally named test files.

The proposed tests use the existing `repo`, `example`, `it`, `check`, `file` and `trailer` helpers. Add them inside the existing suite and increase its final expected count by the number added.

### 1. High — a manual run on main can report a clean result without comparing anything

**Failure.** Start with a commit containing `expect(score).toBe(42)`. The next commit removes it without a reason. Run the document check manually on main after that commit reaches main.

The workflow selects `origin/main` as its base. The checked-out commit is also main. The comparison has no changes and the guard reports zero flags.

There is a second consequence. The manual run and a push to main share the same cancellation group. A manual run can cancel the genuine push comparison and replace it with the empty one.

**Reach.** One manual route, one push route and one shared cancellation group in the required workflow. This is a real configuration, independent of test style. GitHub documents both the [manual run’s selected revision](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch) and [cancellation within a concurrency group](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency).

**Cause.** The workflow selects `origin/main` unconditionally for manual runs. The guard accepts a common ancestor equal to the head without distinguishing an empty range from a genuine comparison whose changes were reverted.

**Fix.**

- Give manual runs on main the checked-out commit’s first parent as the default base. Allow an explicit earlier base when replaying a multi-commit push.
- Keep manual runs in a separate cancellation group.
- Refuse an empty committed comparison range with a clear diagnostic. Preserve working-tree comparisons against HEAD and genuine reverts between distinct commits.
- Change the existing staged-work test to create a distinct, unchanged commit before checking its default committed result.

**Failing test.**

```js
test('a manual main run cannot report its own head as clean', async t => {
  const r = await repo(t)
  await r.commit(it(''))
  const head = await r.git('rev-parse', 'HEAD')
  await r.git('update-ref', 'refs/remotes/origin/main', head)

  await r.run(2, [/empty comparison|same commit/i], [],
    { TESTGUARD_BASE: 'origin/main' })

  await r.run(1, [/removed.*score/i],
    ['--base', 'HEAD^'])
})
```

The first invocation currently returns success.

### 2. High — calling an existing skip helper switches off a test without a flag

**Failure.** The project already uses this pattern.

Before:

```js
const desktopOnly = () => test.skip(isPhone(), 'desktop only')
test('counts', () => { expect(score).toBe(42) })
```

After:

```js
const desktopOnly = () => test.skip(isPhone(), 'desktop only')
test('counts', () => {
  desktopOnly()
  expect(score).toBe(42)
})
```

On a phone the test is now skipped. The guard sees the same assertion, with no new condition.

**Reach.** Three such helper definitions and **29 calls** across two browser test files. Likely.

**Cause.** The skip belongs to the helper’s recorded scope. The guard follows calls to determine whether assertions inside a helper are conditional, but it does not carry a helper’s skip back to the test calling it.

**Fix.** Resolve direct local calls to helpers containing skip, fixme or equivalent modifiers. Carry the modifier and its condition to the calling test or suite, including nested direct calls. Compare these effects before deciding that an assertion still runs.

**Failing test.**

```js
test('an existing desktop-only helper newly skips a test', async t => {
  const helper =
    "const desktopOnly = () => test.skip(isPhone(), 'desktop only')\n"

  const r = await repo(t,
    helper + "test('counts', () => { expect(score).toBe(42) })")

  await r.commit(helper +
    "test('counts', () => { desktopOnly(); expect(score).toBe(42) })")

  await r.run(1, [/switched off.*counts|conditional.*counts/i])
})
```

### 3. High — one unconditional helper call conceals another call becoming conditional

**Failure.**

Before:

```js
function verify(x) { expect(x).toBe(42) }
it('first', () => { verify(a) })
it('second', () => { verify(b) })
```

After:

```js
function verify(x) { expect(x).toBe(42) }
it('first', () => { if (ready) verify(a) })
it('second', () => { verify(b) })
```

The first check can now disappear. The second test still calls the helper unconditionally, so the guard reports no loss.

**Reach.** One real schema test file alone contains **22 calls** to a local checking helper named `conform`. Four tests use it as their whole body. That file also has two tests calling another shared checking helper named `walk`. Likely.

**Cause.** The helper-condition calculation sorts all call paths by number of conditions and keeps only the shortest. It therefore treats the safest call as representative of every call.

**Fix.** Preserve each directly resolved call occurrence and its enclosing test. Compare the occurrences individually, retaining the existing allowance for moving an assertion into a directly called helper. Do not use the least conditional call as evidence for its siblings.

**Failing test.**

```js
example('one guarded helper call beside an unconditional call',
  "function verify(x) { expect(x).toBe(42) }\n" +
  "it('first', () => { verify(a) })\n" +
  "it('second', () => { verify(b) })",

  "function verify(x) { expect(x).toBe(42) }\n" +
  "it('first', () => { if (ready) verify(a) })\n" +
  "it('second', () => { verify(b) })",

  /conditional.*first|conditional.*ready/i)
```

This is within the script’s stated support for simple local calls.

### 4. High — a reason for increasing one wait covers a different wait

**Failure.** One test has two waits.

Base:

```js
waitForWeek({timeout: 3000})
waitForCopies({timeout: 3000})
```

Commit A, with a reason explaining the week wait:

```js
waitForWeek({timeout: 6000})
waitForCopies({timeout: 3000})
```

Commit B, without a reason:

```js
waitForWeek({timeout: 3000})
waitForCopies({timeout: 6000})
```

The original increase has been reverted. A different operation now has the extra time. The guard accepts the old reason.

**Reach.** **18** browser-test lines contain a wait and a literal timeout on the same line. Two files contain consecutive waits for different things with the same 3,000 ms limit. This is an exact project pattern.

**Cause.** For ordinary wait options, the guard records the individual `timeout` property. It loses the operation containing it. The reason identity contains the test and the two timeout properties, which are identical across these commits.

The existing test called “the same number on a different limit” changes a method call into an object property. That succeeds because the syntax differs. It does not cover two ordinary wait properties.

**Fix.** Attach each limit to its enclosing operation. Include the operation’s normalized identity, with the limit value removed, in both the pairing and reason key. Preserve reordering of unchanged waits.

**Failing test.**

```js
test('a reason for one wait cannot cover the next wait', async t => {
  const waits = (week, copies) => it(
    `waitForWeek({timeout:${week}}); ` +
    `waitForCopies({timeout:${copies}})`
  )

  const r = await repo(t, waits(3000, 3000))

  await r.commit(waits(6000, 3000),
    'week\n\nTest-change: ' + file +
    ' — The week transition takes longer')

  await r.commit(waits(3000, 6000))

  await r.run(1, [/Needs a reason.*6000/i])
})
```

### 5. Medium — moving and renaming a test while adding a check is reported as a deletion

**Failure.**

Before, in the original file:

```js
it('counts', () => { expect(score).toBe(42) })
```

After, in a new test file, with the original file removed:

```js
it('counts the weekend', () => {
  expect(score).toBe(42)
  assert.ok(extra)
})
```

Every original check remains and one was added. The guard reports the original test removed.

**Reach.** The project has **1,235** other conventionally named test files. The simple one-line `it` form with a block containing `expect(...).toBe(...)` appears 16 times in the application’s unit tests. The export cannot establish how often these three edits travel together. Medium likelihood.

**Cause.** The test matcher requires a matching path, title or complete body for this case. Its last attempt to match by shared assertion subject requires the same path. The assertion matcher can see the move, but it runs after the deletion has already been recorded.

**Fix.** Before declaring an unmatched test removed, use the already paired assertions to identify a unique destination test containing all its surviving checks. Require one-to-one matching and retain the existing checks for newly disabled or conditional assertions.

**Failing test.**

```js
example('move and rename while adding an assertion',
  it(),
  {
    [file]: null,
    'moved.spec.ts': it(check + '; assert.ok(extra)',
      'counts the weekend')
  })
```

This should succeed without a reason.

### 6. Medium — changing only a skip explanation is flagged as switching off a test

**Failure.**

Before:

```js
test.skip(!isPhone(), 'phone only')
```

After:

```js
test.skip(!isPhone(), 'requires a touch screen')
```

The same devices run the test before and after.

**Reach.** **49** standalone calls with this exact `!isPhone()` condition across three browser test files. There are 119 browser-test lines containing `test.skip` overall. Likely.

**Cause.** The guard compares the entire skip call, including the human-readable explanation. It already strips explanatory messages from several assertion types.

**Fix.** For runtime skip and fixme calls, compare the modifier and predicate. Exclude the explanatory argument from the comparison while keeping it available for display. Do not strip a test declaration’s title or its callback.

**Failing tests.**

```js
example('editing only the skip explanation is harmless',
  it("test.skip(!isPhone(), 'phone only'); " + check),
  it("test.skip(!isPhone(), 'requires a touch screen'); " + check))

example('editing the skip condition still needs a reason',
  it("test.skip(!isPhone(), 'phone only'); " + check),
  it("test.skip(isPhone(), 'phone only'); " + check),
  /switched off/i)
```

The second case protects against loosening the guard while correcting the first.

### 7. Medium — longer waits in shared browser-test helpers are ignored

**Failure.** In the existing shared browser-test support file:

```js
await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
```

Change only the limit.

```js
await page.waitForSelector('#flowSvg .ball', { timeout: 60000 })
```

The guard does not require a reason.

**Reach.** The shared browser helper already has **three** literal timeout options, including this exact line. The same wait occurs in several browser tests.

**Cause.** The guard deliberately excludes files classified as support from the branch that collects numeric timeout properties. The existing “a helper limit raised” test uses a helper inside a test file, where that exclusion does not apply.

**Fix.** Collect literal timeout and retry options belonging to recognized test-runner and browser operations in support files too. Continue to exclude unrelated data fields. Associate the limit with the helper and operation as in finding 4.

**Failing test.**

```js
test('a shared browser wait still needs a reason', async t => {
  const path = 'raptor-port/e2e/app.ts'
  const source = n =>
    'export async function openTracker(page) {' +
    " await page.waitForSelector('#flowSvg .ball'," +
    ' { timeout: ' + n + ' }) }'

  const r = await repo(t, { [path]: source(20000) })

  await r.commit({ [path]: source(60000) })

  await r.run(1, [/timeout.*20000.*60000/i, /e2e\/app.ts/])
})
```

### 8. Medium — the browser runner’s built-in longer limit is missed

**Failure.**

Before:

```js
test('counts', () => { expect(score).toBe(42) })
```

After:

```js
test('counts', () => { test.slow(); expect(score).toBe(42) })
```

Playwright [triples the default timeout](https://playwright.dev/docs/test-timeouts) for this declaration.

**Reach.** **One** existing use in the Leave War browser tests. Its accompanying comment specifically explains why the default time was insufficient. Low frequency, demonstrated use.

**Cause.** The guard recognizes `setTimeout` and numerical options but does not recognize `slow`.

**Fix.** Record the new slow modifier as a limit increase, including conditional and suite forms. Preserve existing slow modifiers and harmless changes to their explanatory text.

**Failing test.**

```js
example('Playwright slow increases the permitted time',
  "test('counts', () => { expect(score).toBe(42) })",
  "test('counts', () => { test.slow(); expect(score).toBe(42) })",
  /slow|timeout/i)
```

### 9. Medium — 35 successful examples can pass without establishing that their fixtures were compared

**Failure.** The positive example for adding an assertion currently checks only successful termination and output containing the words “test guard”.

Its intended comparison is:

```js
it('counts', () => { expect(score).toBe(42) })
```

against:

```js
it('counts', () => { assert.ok(x); expect(score).toBe(42) })
```

Replace both fixtures with empty objects. The same test still passes, despite never exercising addition of a check.

**Reach.** **35 of the 145** generated cases use this pattern. Two further explicit calls use `r.run(0)` without an expected result pattern, although both belong to longer cases with additional checks.

**Cause.** The final count measures distinct test names reaching the command’s successful assertion path. It does not measure whether a comparison contained the intended tests or assertions.

**Fix.**

- Have the guard report the number of changed test files read on each side and the counts of recognized tests and checks.
- Require the positive examples to assert the expected inventory as well as zero flags.
- For cases intentionally involving no recognized tests, assert that exact result and the intended exclusion.
- Keep the independent count of completed cases.

**Failing test for the required evidence.**

```js
test('the added-check case proves both sides were read', async t => {
  const r = await repo(t, it())
  await r.commit(it('assert.ok(x); ' + check))

  await r.run(0, [
    /0 flags/i,
    /base.*1 test.*1 check/i,
    /head.*1 test.*2 checks/i
  ])
})
```

This would fail today because the evidence is absent.

For the host’s check of the repaired example helper, this empty substitute must fail its expected inventory:

```js
test('an empty fixture cannot prove an added check', async t => {
  const r = await repo(t, {})
  await r.commit({})

  await assert.rejects(
    r.run(0, [
      /base.*1 test.*1 check/i,
      /head.*1 test.*2 checks/i
    ]),
    { name: 'AssertionError' }
  )

  await r.run(0, [/0 flags/i, /base.*0 tests/i, /head.*0 tests/i])
})
```

### 10. Low — a genuine three-word reason is rejected

**Failure.** Remove a duplicate assertion and state why.

```text
Test-change: src/example.test.ts — Removed duplicate assertion
```

The guard rejects the explanation solely because it contains three words.

**Reach.** One explicit minimum in the implementation, one test enforcing it and one new instruction in the operating guide. The guard has not accumulated a history of real explanations in this export.

**Cause.** The implementation adds a four-word requirement. D4300 says people judge the reason. The brief specifies a reason without a minimum length.

**Fix.** Require a nonempty explanation containing meaningful text. Leave its adequacy to the reader. Replace the existing three-word rejection test with the following acceptance case and retain rejection of empty explanations.

```js
test('a concise reason for removing a duplicate is accepted', async t => {
  const r = await repo(t, it(check + '; ' + check))

  await r.commit(it(),
    'edit\n\nTest-change: ' + file +
    ' — Removed duplicate assertion')

  await r.run(0, [/1 flag\b/i, /Removed duplicate assertion/])
})
```

This is an implementation choice exceeding the stated requirement. I would remove it unless the owner has separately approved it.

## Review of the 145 tests

I independently counted the registrations, including the loops that generate several cases. They add up to **145**.

| What the tests establish | Assessment |
|---|---|
| The public command actually starts | Good. Launch failures and killed processes are rejected. |
| A refusal is the expected refusal | Generally good. Most cases inspect the reported reason and exit status. |
| Every registered case reaches the command | Good. The separate count catches a missing case or one that never reaches its successful assertion path. |
| Every successful example exercises its advertised change | Insufficient. Finding 9. |
| A missing base, invalid head or missing history fails | Covered. |
| A real revert produces no net loss | Covered through restoration of the original file in a later commit. |
| A merge cannot inherit main’s explanation | Covered for the ordinary merge example. |
| A manual run cannot compare a commit with itself | Missing. Finding 1. |
| A changed explanation cannot cover a different wait | Partly covered. Finding 4 distinguishes the missing case. |
| A switched-off helper affects each caller | Missing. Findings 2 and 3. |
| The complete GitHub workflow actually runs the guard | The command tests do not establish this. |

The tests use real temporary repositories and real commit messages. That is a substantial strength. I found no reason to discard that approach.

## GitHub, branch history and download review

| Route | Result of the read |
|---|---|
| Ordinary pull request into main | Correct comparison in principle. GitHub checks out the [proposed merge result](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#how-the-merge-branch-affects-your-workflow), and the workflow supplies the pull request’s base revision. |
| Main merged into a working branch | The common-ancestor calculation excludes changes already in main. Reasons from main are excluded too. |
| Ordinary push to main | The previous main revision is supplied. For the project’s normal merge-commit route this compares the right trees. |
| Stacked branch | Once proposed directly against main, the comparison includes the outstanding parent-branch changes. Pull requests targeting another branch do not trigger this workflow, consistent with the existing shipping arrangement. |
| Rebased branch | The comparison follows the rewritten history. Reasons must survive in the rewritten commit messages and still match the current flags. |
| Revert | Restoring the original checks removes the net flags. |
| First push of a new main branch | An all-zero base is rejected. It cannot silently pass. The ordinary existing-main route is unaffected. |
| Manual run | Incorrect when the selected revision equals the base. Finding 1. |
| Earlier document check fails | The new installation, self-test and comparison steps use `!cancelled()`, which [allows them to run after an earlier failure](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions). |
| Cancellation or job timeout | The new steps can remain unrun. I found no ordinary failure-to-success conversion in their configuration. A cancelled run still needs a completed replacement. |
| Sparse, blobless checkout | The guard uses full commit history, disables rename detection, identifies test objects by their Git identities and requests missing contents together. This is a sensible design. |

### Download and time budget

The existing document job has an eight-minute limit. The new work includes a complete dependency installation, the 145 command cases and the actual comparison.

The earlier recorded timings do not measure that combined job. A dependency download failure can now fail even a notes-only change. I did not establish that the combined job exceeds eight minutes, so I am **not** reporting a timeout defect.

I would retain the time limit pending evidence from the actual combined job. The host should measure a notes-only change, a large test change, and a change with several earlier reason commits. Each earlier relevant reason can require another historical comparison.

The sparse-clone test establishes that a comparison can find a removed check when objects were initially missing. It does not establish the number of network requests or prove that unrelated pictures remained unfetched.

### Command handling and report integrity

The guard passes Git arguments separately, uses object identities for content reads and parses test source without importing the tests. Its ordinary report-writing path removes control characters and neutralizes both workflow-command formats covered by its test.

I did not perform an adversarial command-execution or output-forgery assessment. I cannot certify that aspect of the workflow. The project’s existing warning that a pull request runs its own copy of the check remains relevant. The new test guard does not remove the need for independent review of changes to the guard itself.

## Past misses revisited

- **A conditional check counted as run.** Still possible. Findings 2 and 3.
- **A guard passing when its program never started.** The test harness rejects a failed launch, a killed child and a missing guard message. The complete workflow was not executed.
- **An empty comparison reported clean.** Still possible. Finding 1.
- **A skipped step taken as a pass.** I found no new success condition treating an ordinary skipped comparison as proof. Cancellation and the manual replacement route need attention.
- **A correction loosening the check it repaired.** The proposed paired tests retain the adverse cases. No previous fix round was available to compare.

## Tidiness note

The new guard has its own responsibility and keeps most of its logic outside the shared workflow. The existing document-history downloader already performs similar missing-object checks, including verification after downloading. The host should consider sharing that small piece when the behaviour is settled. I would keep this separate from the correctness repairs.

## Closing assessment

**Checked and found sound.** I read the complete patch, both new programs, the complete workflow and the three requested ruling rows. I verified that the new program bodies match the patch. I traced the normal merge, revert, reason-history and download paths, counted the test registrations, and searched real project tests for the reported patterns.

**Not checked:** No test suite, probe, live GitHub run, historical replay, elapsed-time measurement, independent security assessment or remote repository-setting inspection. The original source history was unavailable in the exported copy. All proposed failures still require reproduction by the host.

**Walk:** Not applicable. This change introduces no application screen or gesture.

**Rulings:** none this session.

**Verdict — not ready.** Correct the empty comparison, missed helper effects and incorrectly reused timeout reasons first. Repair the false alarms and strengthen the evidence from successful tests before relying on the guard. Whether it initially reports or blocks remains the owner’s decision.