# Blind review — reader two

I read an exported copy of one commit, without pictures or history. The handoff’s job blocks, the builder’s report and the earlier reads were withheld. I wrote none of the implementation. The original revision and preparation time were not supplied. I saw no withheld report.

**First line of the brief**

> # A blind read of the test guard's new design, as built (his D4302). READ-ONLY.

**Last line of the brief**

> Last line of the brief: new design, reader two.

## Verdict — not ready

I found a way to switch off an existing test without a flag, two ways to miss a listed softening by addition, and a way for an earlier reason to cover a different test. I also found weaknesses in the trial count, reporting and workflow checks.

**These are findings from reading the code. The host must reproduce each before counting it.** I ran no test suite or guard probe and changed nothing.

The first two questions have concrete answers. The proposed fixes need no additional words in the adding rule. The reason-transfer problem needs particular attention because the design itself defines identity too loosely.

## Findings at a glance

| Rank | Finding | Design consequence |
|---|---|---|
| High | An existing Node test can be switched off as a title edit | Inside the design |
| High | A reason can move between different tests | Tighten the design’s identity rule |
| Medium | A direct listed call can escape through TypeScript syntax | Inside the design |
| Medium | A local helper’s default argument can hide a skip | Inside the design |
| Medium | An entirely new test can make an unchanged test look edited | Inside the design |
| Medium | Incomplete live history can produce a false trial count | Inside the design |
| Medium | A guard that cannot start can leave a green workflow without its warning | Inside the design |
| Low | Different expected answers can be printed identically | Inside the design |

The counts below are searches of the exported source. They distinguish existing uses of the relevant construction from existing instances of the exact failure.

## Probes for the host

The following tests use the existing guard test file’s imports, constants, `repo`, `example`, `editCase` and `inventory` helpers. For independent reproduction, use its first 102 lines in a separate test file alongside the original, followed by these tests. That avoids the original file’s fixed count of 125 cases. Keep the original tests untouched.

### 1. High — an options object is mistaken for a title

**Question 1.** An existing test can be switched off without changing its callback.

Before, using a real test from the project:

```js
test('nothing new on the page: no problem', () => {
  assert.deepEqual(run(PAGE), [])
})
```

After:

```js
test({ skip: true }, () => {
  assert.deepEqual(run(PAGE), [])
})
```

Node permits the test name to be omitted and accepts an options object containing `skip`. The second version therefore switches the test off. [Node’s test runner documentation](https://nodejs.org/api/test.html#testname-options-fn)

**Predicted result:** zero flags.

**Cause.** The declaration check at lines 129–135 accepts any first argument other than a function when a later argument is a function. Line 164 then discards the entire first argument from the comparison. An options object and a title consequently have identical representations.

**Reach.** I found 681 ordinary single-quoted, two-argument Node test declarations across 21 other test files. Three existing declarations already use a separate skip option. I found no existing declaration using the exact shortened skip form.

**Smallest fix.** Preserve an options object in the comparison. Exempt a first argument only when it is a title. Include a regression for an options object replacing a title, as well as one for changing an existing first-position options object.

**Design:** inside. The exception is for titles. Options were never included.

```js
test('a Node options object cannot replace a title and skip the test',
  async t => {
    const before = `
      import test from 'node:test'
      test('nothing new on the page: no problem', () => {
        assert.deepEqual(run(PAGE), [])
      })`
    const after = before.replace(
      "'nothing new on the page: no problem'",
      '{ skip: true }'
    )
    const r = await repo(t, { [nodeCase]: before })
    await r.commit({ [nodeCase]: after })
    await r.run(1, [
      /Changed or removed/,
      /skip:\s*true/,
      /Test-change: raptor-port\/scripts\/example.test.mjs/,
      ...inventory([3,3])
    ])
  })
```

### 2. High — a reason follows an identical skip into another test

**Yes, a reason can cover a change it was not written for.**

Before:

```js
test('first', async ({ page }) => {
  await expect(first).toBeVisible()
})
test('second', async ({ page }) => {
  await expect(second).toBeVisible()
})
```

First commit, carrying a reason explicitly about the first test:

```js
test('first', async ({ page }) => {
  test.skip(!isPhone(), 'the overlay is a phone-only creature')
  await expect(first).toBeVisible()
})
test('second', async ({ page }) => {
  await expect(second).toBeVisible()
})
```

Later commit, with no reason:

```js
test('first', async ({ page }) => {
  await expect(first).toBeVisible()
})
test('second', async ({ page }) => {
  test.skip(!isPhone(), 'the overlay is a phone-only creature')
  await expect(second).toBeVisible()
})
```

**Predicted result:** the second test’s new skip is marked covered by the first test’s reason. Exit status is zero.

**Cause.** The identity at line 311 includes the enclosing statement’s shell. That shell excludes both the title and the callback’s statements. The two tests therefore have the same enclosing identity despite testing different things.

The old and new skip statements also have identical identities. The copy-count protection cannot help because only one skip exists at either commit.

**Reach.** Four actual browser tests use precisely the skip statement above, with the same callback shape. I found 13 repeated skip texts across the browser tests. The same issue applies to identical assertions removed from different tests.

**Smallest fix.** Anchor a reason to the corresponding original enclosing statement and nested-list position. Use that original position consistently when replaying reasons against the same comparison base. Preserve the existing allowance for harmless formatting and title changes.

**Design:** the written identity rule needs tightening. This does not require a third exception or additional adding-rule words. However, the build is following the stated identity closely enough that fixing only the implementation without clarifying the design would leave a disagreement.

```js
test('a reason cannot follow the same skip into another test',
  async t => {
    const skip =
      "test.skip(!isPhone(), 'the overlay is a phone-only creature')"
    const source = (a, b) => `
      test('first', async ({ page }) => {
        ${a}
        await expect(first).toBeVisible()
      })
      test('second', async ({ page }) => {
        ${b}
        await expect(second).toBeVisible()
      })`
    const r = await repo(t, { [spec]: source('', '') })

    await r.commit(
      { [spec]: source(skip, '') },
      'first\n\nTest-change: ' + spec +
      ' — The first overlay is phone only'
    )
    await r.run(0, [
      /Covered.*first/,
      /The first overlay is phone only/,
      ...inventory([4,5])
    ])

    await r.commit({ [spec]: source('', skip) })
    const out = await r.run(1, [
      /Needs a reason.*second/,
      /Test-change: raptor-port\/e2e\/example.spec.ts/,
      ...inventory([4,5])
    ])
    assert.doesNotMatch(out, /Covered.*second/)
  })
```

The existing test called “enclosing shells distinguish identical removals” uses two different conditions. Those conditions remain in the enclosing shells. It does not exercise this collision.

### 3. Medium — a direct listed skip escapes through TypeScript syntax

**Question 2.** This uses the very same Playwright skip instruction that the guard promises to catch.

Before:

```ts
test('counts', () => {
  expect(score).toBe(42)
})
```

After:

```ts
test('counts', () => {
  test.skip!(true, 'temporarily unavailable')
  expect(score).toBe(42)
})
```

The exclamation mark tells TypeScript that the function exists. It disappears when the code runs. The skip still executes.

**Predicted result:** zero flags.

**Cause.** Lines 277–283 inspect the immediate function being called. Here that is a TypeScript non-null expression wrapping the member access. Descending into the member access later does not recheck it as a call.

**Reach.** I found 34 member calls using this TypeScript construction across 12 real test files. There are 114 direct browser skip statements. No current skip uses the exact combined spelling.

**Smallest fix.** Peel off transparent TypeScript expression wrappers before examining the called function. Apply the same treatment to the bare calls and local helper definitions where applicable.

**Design:** inside. No new method name or exception is needed.

```js
editCase('a TypeScript non-null assertion cannot hide a direct skip',
  spec,
  "test('counts', () => { expect(score).toBe(42) })",
  "test('counts', () => { test.skip!(true, 'temporarily unavailable'); expect(score).toBe(42) })",
  1,
  [/Added.*skip/, /temporarily unavailable/, /Test-change:/,
   ...inventory([2,3])])
```

### 4. Medium — the local helper search misses default arguments

Before:

```ts
function desktopOnly(
  unused = test.skip(isPhone(), 'desktop only')
) {}

test('counts', () => {
  expect(score).toBe(42)
})
```

After:

```ts
function desktopOnly(
  unused = test.skip(isPhone(), 'desktop only')
) {}

test('counts', () => {
  desktopOnly()
  expect(score).toBe(42)
})
```

Calling the helper without an argument evaluates its default expression. On a phone the assertion is skipped.

**Predicted result:** zero flags.

**Cause.** Lines 295–297 store only the body of each named function. The default argument is outside that body. Consequently the helper never enters the list of names that can switch tests off.

This is a same-file function called directly by name. It is not an imported helper, method or passed-in callback.

**Reach.** I found 23 test helper definitions with a function call in a default argument. The browser tests also contain three named skip helpers, with 29 direct calls between them. None currently puts the skip in its default argument.

**Smallest fix.** Examine the function’s parameter initialisers alongside its body when collecting the names of local functions that make listed calls. Keep the existing treatment of uncalled definitions.

**Design:** inside. It implements the existing same-file function rule.

```js
test('a local skip helper includes its default arguments', async t => {
  const helper =
    "function desktopOnly(unused = test.skip(isPhone(), 'desktop only')) {}\n"
  const before =
    helper + "test('counts', () => { expect(score).toBe(42) })"
  const after =
    helper + "test('counts', () => { desktopOnly(); expect(score).toBe(42) })"

  const r = await repo(t, { [spec]: before })
  await r.commit({ [spec]: after })
  await r.run(1, [
    /Added.*desktopOnly/,
    /counts/,
    /Test-change:/,
    ...inventory([3,4])
  ])
})
```

### 5. Medium — adding a new test can cause a false flag

This is outside the permitted harmless-change complaints. Nothing that stood was edited.

Before:

```ts
test('existing', () => {
  expect(score).toBe(42)
})
```

After:

```ts
test('new phone case', () => {
  test.skip(!isPhone(), 'phone only')
  expect(score).toBe(42)
})
test('existing', () => {
  expect(score).toBe(42)
})
```

**Predicted result:** an added skip is reported against the existing test, although that test is unchanged. The new test should own its callback and pass freely.

**Cause.** Lines 218–224 consume the first acceptable match whenever all old statements stand. The newly inserted test is an acceptable match because its title is excluded and it contains the original assertion. The subsequent identical old test is treated as the addition.

The exact-first reporting logic at lines 227–242 is bypassed.

**Reach.** I found 67 browser test declarations with the common page callback and an immediate skip. The four repeated overlay skips are examples of closely related tests with nearly identical structure. I cannot establish how often a new test was inserted before an older one without history.

**Smallest fix.** Keep greedy containment for the decision. When deciding which additions to inspect for reporting, prefer an identical surviving statement where doing so still allows the remaining old statements to stand in order.

**Design:** inside. The design expressly distinguishes greedy containment from identical-first reporting.

```js
example('a new test with a skip cannot displace an intact older test',
  "test('existing', () => { expect(score).toBe(42) })",
  "test('new phone case', () => { test.skip(!isPhone(), 'phone only'); expect(score).toBe(42) })\n" +
  "test('existing', () => { expect(score).toBe(42) })",
  [2,5])
```

The existing “earlier near match” test inserts `go()` instead of a copy containing the old assertion. Its first candidate cannot match, so it does not exercise this failure.

### 6. Medium — unavailable history is reported as a count

There are two routes.

**Missing live reference.** A copy has the script and a usable explicit comparison base, but no `origin/main`. Line 436 returns zero without establishing whether the script has reached the live branch.

**Short history.** The script was installed, ten qualifying changes followed, and a copy contains only the latest two commits. The immediate comparison is still possible. Git treats the oldest available commit as a history boundary. The trial calculation can count only the visible changes and report that the trial is still running.

Before and after for the final qualifying change:

```js
// Before
it('counts', () => { expect(score).toBe(9) })

// After
it('counts', () => { expect(score).toBe(10) })
```

**Predicted result:** a misleading trial count of zero or one, instead of ten or an explicit refusal to count.

**Cause.** Lines 434–442 equate a missing reference with the legitimate pre-installation count. They do not check whether the first-parent history is complete.

**Reach.** Every invocation calculates the trial count. The current GitHub workflow requests complete history, which protects its ordinary checkout from the shallow-copy case. The guard’s own tests contain one shallow-copy comparison and two trial-count/date tests. None combines readable comparison commits with incomplete trial history.

**Smallest fix.** Distinguish three states — verified history before installation, verified history after installation, and unavailable history. Print a clear count-unavailable message for the third. On GitHub, treat an unavailable required count as an uncheckable run. Preserve the actual comparison results where possible.

**Design:** inside. A verified zero is required before installation. An invented zero is not.

```js
test('a readable comparison cannot turn missing live history into zero',
  async t => {
    const r = await repo(t)
    await r.commit({ 'raptor-port/scripts/test-guard.mjs': '' })
    await r.commit(it('expect(score).toBe(43)'))

    const out = await r.run(1, [
      /Changed or removed/,
      ...inventory([2,2])
    ], ['--base', 'HEAD^'], {})

    assert.doesNotMatch(out, /Trial: 0 of 10 changes/)
    assert.match(out, /trial.*(unavailable|cannot count|unknown)/i)
  })
```

```js
test('a shallow copy cannot manufacture a later trial start',
  async t => {
    const r = await repo(t)
    await r.commit({ 'raptor-port/scripts/test-guard.mjs': '' })

    for (let i = 1; i <= 10; i++)
      await r.commit(it('expect(score).toBe(' + i + ')'))

    await r.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
    await r.run(1, [
      /Trial: 10 of 10 changes/,
      /trial is over/i,
      ...inventory([2,2])
    ], ['--base', 'HEAD^'], { TESTGUARD_TODAY: '2026-12-26' })

    const clone = join(r.dir, 'short-history')
    await r.git('clone', '-q', '--depth=2',
      pathToFileURL(r.dir).href, clone)

    const out = await r.run(1, [
      /Changed or removed/,
      ...inventory([2,2])
    ], ['--base', 'HEAD^'],
       { TESTGUARD_TODAY: '2026-12-26' }, clone)

    assert.doesNotMatch(out, /Trial: [0-9] of 10 changes/)
    assert.match(out, /trial.*(unavailable|cannot count|unknown)/i)
  })
```

These probes allow a local comparison to retain its proper result while requiring an honest count message. If the host opts to refuse the entire invocation, the expected status should instead be 2 with a specific trial-history explanation.

### 7. Medium — the guard cannot warn if it never starts

Before, the reporting step launches the working script.

```yaml
run: node raptor-port/scripts/test-guard.mjs
```

After, the reporting step is unchanged, but the script contains a startup syntax error, for example:

```js
const TRIAL = {
```

Alternatively, the script is absent.

**Predicted result:** Node fails before the guard’s error handler runs. The step is allowed to fail. No guard warning or guard summary is emitted. The overall job can remain green.

The same concern applies to a failed guard self-test followed by a superficially successful guard comparison. There is no explicit workflow warning explaining that its own tests failed.

**Cause.** The warning and summary are produced entirely inside the program they are supposed to report on. The workflow does not independently check that the program delivered a report.

**Reach.** All three guard steps are allowed to fail. One existing test checks the warning produced by a running script when a comparison fails. None tests failure before startup.

**Smallest fix.** Have the reporting step check that a report was produced. If the command failed before producing one, append an uncheckable summary and issue a warning from the workflow itself. Preserve the original command’s exit status. Also make a failed self-test visibly distinct from a clean comparison.

**Design:** inside. The build order explicitly requires a warning and a summary for an uncheckable run.

The following probe extracts the reporting step’s actual command and runs it in a disposable repository with an unreadable script. It uses Bash because that is the workflow’s execution environment.

```js
test('the workflow warns when the guard cannot start', async t => {
  const r = await repo(t, {
    'raptor-port/scripts/test-guard.mjs': 'const TRIAL = {'
  })
  const workflow = readFileSync(
    new URL('../../.github/workflows/docs-guard.yml', import.meta.url),
    'utf8'
  )
  const step = workflow.split('- name: Report test changes').at(-1)
  const match = step.match(/^\s*run:\s*([^\r\n]+)\r?\n?([\s\S]*)$/m)
  assert.ok(match, 'reporting command must exist')
  const command = match[1].trim() === '|'
    ? match[2].replace(/^ {10}/gm, '')
    : match[1].trim()

  const summary = join(r.dir, 'summary')
  writeFileSync(summary, '')

  const result = await execute('bash', ['-e', '-c', command], {
    cwd: r.dir,
    env: {
      ...process.env,
      GITHUB_ACTIONS: 'true',
      GITHUB_STEP_SUMMARY: 'summary',
      TESTGUARD_BASE: r.base
    },
    encoding: 'utf8'
  }).catch(error => error)

  assert.ok(Number.isInteger(result.code) && result.code !== 0)
  assert.match(result.stdout + result.stderr,
    /::warning::.*(could not|cannot|failed)/i)
  assert.match(readFileSync(summary, 'utf8'),
    /test guard.*(could not|cannot|failed)/i)
})
```

This proves the current reporting command lacks an independent fallback. A replacement implemented as a separate workflow step needs a corresponding workflow-level test.

### 8. Low — a changed expected answer can look unchanged

Before, from a real test:

```ts
expect(intimeFold('0800  0900')).toBe('08:00  09:00')
```

After:

```ts
expect(intimeFold('0800  0900')).toBe('08:00 09:00')
```

**Predicted result:** the guard correctly asks for a reason, but prints the same text on both sides.

**Cause.** Line 326 replaces every run of whitespace with a single space, including whitespace inside quoted expected answers. The report destroys the evidence readers need to judge the change.

**Reach.** Six actual assertions across five files expect text containing repeated spaces. They include time formatting and preserved remarks.

**Smallest fix.** Preserve spaces within literals. If two different statements still render identically, show an escaped excerpt around their first actual difference.

**Design:** inside. This is a reporting correction.

```js
example('an expected double space remains visible in the report',
  "expect(intimeFold('0800  0900')).toBe('08:00  09:00')",
  "expect(intimeFold('0800  0900')).toBe('08:00 09:00')",
  /Changed or removed/,
  /was: .*toBe\('08:00  09:00'\)/,
  /now: .*toBe\('08:00 09:00'\)/)
```

## Do the tests prove their titles?

I read the entire test file. The declared cases add up to **125**, including the five groups generated by loops. The four retained reader sections contain **18 + 12 + 10 + 13 = 53** cases. All six deliberately conservative outcomes are labelled.

The overall structure is good. The tests create real repositories and exercise the public command. They check actual exit statuses. Passing examples check both inventories.

These claims need qualification.

| Test or group | What its assertions establish | What remains unproved |
|---|---|---|
| Earlier near match | An incompatible earlier test does not consume the match | An earlier compatible extension beside an identical survivor |
| Callback and options still stand | A second-position timeout change is detected | An options object occupying the first position |
| Every listed call asks | All 13 ordinary spellings are detected | Transparent TypeScript wrappers around those calls |
| Named functions followed to a fixed point | A chain and a circular dependency inside function bodies are followed | Calls evaluated in parameter initialisers |
| Enclosing shells distinguish identical removals | Different surrounding conditions distinguish the removals | Different tests with the same callback shape |
| Switching off a different test with the same title | Different callback contents distinguish a whole-test switch-off | An identical addition or removal inside two callbacks |
| Dispatch uses first parent and cannot cancel pushes | The script accepts `HEAD^1`, and particular words occur in the workflow | The workflow actually selects the intended base and separates every event’s cancellation group |
| Trial counts without reading blobs | The successful comparison cases reach 0, 9 and 10, and a separate blobless case retains missing objects | An incomplete but usable history cannot produce a false count |
| GitHub gets one warning | The running program supplies a warning and escaped summary for the three tested outcomes | Startup failures and failed guard self-tests |
| Deleting the trial constant | A copy of the script without the constant can compare a change | The remaining trial-specific tests and workflow expectations will also be retired when blocking begins |
| Seeded real files | Twelve named files each undergo five edits to a selected assertion pair | The claim that insertions work **anywhere**, or that every kind of statement was sampled |
| Earlier reader cases using only the default `editCase` expectation | The synthetic change leads to an unexplained flag | The precise reason, location and wording of that flag |

The last point applies to several useful regression tests. They still protect against a silent pass, but some could stay green if the guard began complaining about something unrelated in the same fixture.

The final count check is useful. It proves that the expected number of distinct named cases reached at least one successful command assertion. It does not prove that every conclusion in a test title was established.

## Design and build comparison

**Implemented as requested**

- Both settings files and the designated custom runners are watched.
- The old specialised runner matching has been replaced with ordinary statement comparison.
- Missing bases, unrelated histories, parsing failures and a comparison against the same commit take the error route.
- Reports retain covered flags and the reasons that covered them.
- The three trial steps are allowed to fail, and the report still runs after an earlier failure unless the run was cancelled.
- The trial date and threshold live together. The date uses Singapore time, and the override is restricted to the test context.
- The documentation describes the report-only period, the separate decision required for blocking and the special treatment of pull request 826.
- The obsolete ruling number is absent from the five requested implementation and documentation files.

**Differences or unfinished promises**

1. Exact-first reporting is bypassed when the greedy containment check succeeds.
2. The title exception extends to non-title arguments.
3. Local function analysis examines bodies but omits default argument evaluation.
4. A trial count can be asserted without establishing the necessary live history.
5. An uncheckable run is reported properly only if the guard starts.
6. The reason identity is insufficient to preserve which test the reason concerned, even though the identity largely follows the design.

I would not report the absence of a separate executable exception for pull request 826 as a defect today. Every pull request currently receives report-only treatment. The exception must become effective separately when blocking begins, if that batch is still open.

## Other shapes with no current direct use

Each of these is a short additional probe or limitation for the host. I have not elevated them into separate findings.

- A listed call hidden inside `test.step('part', async () => { test.skip() })` can be mistaken for a new test callback. I found no live browser use of `test.step`.
- An added `test[\`skip\`](true)` is another spelling the current property lookup does not resolve. I found no such live call.
- A literal `Test-change: src/example.test.ts — <reason>` contains letters and is accepted. The human reader must still reject the placeholder. I found no real history available to measure this.

## What I checked and found sound

- Ordinary changed answers, removed assertions, changed conditions and missing waits are represented in the parsed comparison.
- The jump search distinguishes a break caught inside a new loop from one leaving it, and a switch does not swallow an outer continue.
- The same-file helper search terminates on circular references.
- The reason comparison distinguishes different expected answers, different source paths, different surrounding conditions and different replacement statements.
- Repeating a reason does not multiply the number of identical copies it can cover.
- Reasons on the supplied base are excluded. Merge-result reasons are examined.
- The inventory is calculated from parsed files on both sides.
- The workflow keeps manual events separate from pushes in its cancellation group. Its declared main-manual, branch-manual, pull-request and push bases have the intended arrangement.
- The first-parent trial count uses names and change types, with rename similarity detection disabled. In a complete history, a rename’s old path counts as a deletion and a new file alone does not count.
- The trial’s Singapore date boundary and threshold comparisons are inclusive.
- The ordinary report escapes both forms of GitHub workflow commands.
- The documented blind spots are substantially present in the header. I have excluded those from the findings.

**Tidiness note.** The guard keeps its comparison, reasons and trial reporting together, with no new responsibility in application code. I found no new feature-only branch in shared application behaviour. I could not establish whether every helper was newly written or duplicated elsewhere from this export alone.

**Trial count:** unavailable. This export has no live-branch history. Zero would be an unsupported answer.

**Walk:** NONE. This is a read-only review of the checking machinery.

**Rulings:** none this session.

**Not checked:** No tests or probes were executed. I did not rerun the historical softenings, inspect either live branch, measure runtime, exercise a real GitHub job, verify the live trial count or compare the implementation with the withheld prototype. The host must reproduce each proposed failure before accepting it.

## Final verdict — not ready

Use the authorised fix round to address the demonstrated cases, beginning with the title exception and reason transfer. The proposed adding-rule repairs use existing vocabulary.

The reason identity requires an explicit correction to the design. If the owner’s limit prevents that correction, or an existing statement can still disappear after the single fix round, stop and return to the smaller guard as agreed. Do not proceed to blocking on the strength of the present tests alone.