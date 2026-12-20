I am a fresh reader. I did not write this change. I read an exported copy of one source commit, without pictures. The handoff’s job blocks were deliberately withheld. I saw no other reader’s report.

> # A blind read of the test guard (his D4300, 20 Dec 26). READ-ONLY.

> Last line of the brief: reader one.

**Reader one — blind review, 20 December 2026.** The exported copy is labelled `19d89bb`. Its two preparation commits are 83 seconds apart, with only the handoff changed between them. The original source revision and total preparation time were not supplied.

**Verdict — not ready.** I found ways to lose existing checks without a reason, including patterns already used in the permissions tests and browser tests. Two further failures allow an earlier reason to clear a different change.

These are findings from reading the code. I ran no tests or probes. The complete reproduction cases below are for the host.

## Findings

### 1. High — a helper can switch off an existing test

**Real use.** Three helper definitions and 29 calls across two browser test files. Both `desktopOnly()` and `rulesOnDesktop()` already do this.

```js
// Unchanged helper
const desktopOnly = () => test.skip(isPhone(), 'mouse drag-select / desktop-only path')

// Before
test('approval', async () => { expect(saved).toBe(true) })

// After
test('approval', async () => { desktopOnly(); expect(saved).toBe(true) })
```

The phone loses the entire test. The guard reports no change.

**Cause.** `test-guard.mjs` lines 290–303 and 347 attach the skip to the helper. Lines 384–394 follow calls in the other direction, when an assertion lives inside a helper. Nothing carries the helper’s skip back to the test that calls it.

**Fix.** Resolve direct local calls to their declarations. Carry a helper’s skip, fixme or fail instruction into each calling test or suite, including the instruction’s arguments and the conditions on that call. Follow nested direct calls with cycle protection.

### 2. High — a loop can jump over a check

**Real use.** I counted 68 lines beginning with a conditional `continue` and 21 with a conditional `break` in the Vitest and browser tests. Five of the `continue` lines immediately precede an assertion.

The permissions test already contains this form.

```js
// Before
if (role === 'pending' && t === 'access.request') continue
expect(cmdAuthorize(t, actor(role, undefined, 'p@mail'),
  { owner: 'p@mail' }), `${role} ${t}`).toBe(false)

// After
if (role === 'pending') continue
expect(cmdAuthorize(t, actor(role, undefined, 'p@mail'),
  { owner: 'p@mail' }), `${role} ${t}`).toBe(false)
```

Every refusal check for a pending person disappears. The loop and assertion are unchanged, so the guard passes.

**Cause.** Lines 198–200 and 245–249 remember earlier returns only. Lines 284–288 recognise the loop without recording jumps past the assertion.

**Fix.** Track conditional `continue` and `break` alongside returns, including inside nested blocks. Stop their effect at the loop or switch they actually leave. Compare the conditions governing the surviving assertions.

### 3. High — one remaining helper call can conceal a removed check

**Real use.** The publishing script’s tests have three separate local helpers named `refused`, with 15 calls. Each helper contains an assertion. The following is a reduced example of that existing form.

```js
// Before
test('accounts', () => {
  const refused = shape => assert.match(checkAuth(shape).why, /refused/)
  refused({ active: false })
  refused({ signedIn: false })
})

// After
test('accounts', () => {
  const refused = shape => assert.match(checkAuth(shape).why, /refused/)
  refused({ active: false })
})
```

The signed-out case is no longer checked.

**Cause.** Lines 225, 350–353 and 384–394 collect calls by name across the whole file and retain only the least conditional route. Two executions and one execution therefore look identical. An unrelated helper with the same name can also supply the apparently unconditional route.

**Fix.** Resolve calls by lexical scope. For a local helper containing recognised assertions, compare individual direct call occurrences and their conditions. Preserve the existing allowance for moving a check into an unconditionally called helper. Do not collapse multiple calls to one.

### 4. High — the guard can miss weakening its own tests

**Real use.** Its new test file contains 86 lines beginning with `example(` and 33 occurrences of `r.run(`.

```js
// Before
await r.run(1, [/8 flags/])

// After
await r.run(1)
```

The self-test still runs. It has lost the requirement to find all eight files. Its name still enters the count of 145.

Another exact example from the new tests is:

```js
// Before
example('changed matcher', it(), it('expect(score).not.toEqual(42)'),
  /changed.*not.toEqual/i)

// After
example('changed matcher', it(), it('expect(score).not.toEqual(42)'),
  /changed/i)
```

**Cause.** Neither call is recognised as a check by lines 17–28 or 176–183. The assertions inside `run` have unchanged source. Counting completed cases cannot detect the removed requirement.

**Fix.** Register these two forms specifically for the guard’s self-test. Compare the expected exit status and required output expressions for `r.run`, and the required expressions for each named `example`. Keep the completed-case count as a separate protection.

### 5. High — an earlier reason covers the wrong conditional check

**Real use.** One existing helper in `al-older.test.tsx` checks the same `m.alo` value for null under three different conditions. Two of those checks are enough to demonstrate the problem.

```js
// Base
if (m.alc == null) expect(m.alo).toBeNull()
if (face == null) expect(m.alo).toBeNull()

// Commit A, with a reason
if (face == null) expect(m.alo).toBeNull()

// Commit B, without a reason
if (m.alc == null) expect(m.alo).toBeNull()
```

Commit A explains removing the waiting-mark check. Commit B restores it and removes the no-version check instead. The first reason clears the second removal.

**Cause.** Line 496 identifies a removal using the assertion and its replacement. It omits the old assertion’s conditions. Both removals therefore get the same identity at line 431. Line 552 accepts the earlier reason.

**Fix.** Include the old and replacement conditions and disabled states in the identity of removed and changed checks. Keep the existing multiplicity protection. Include the conditions in the printed description so the reviewer can distinguish the two losses.

### 6. High — a reason for one longer wait clears another

**Real use.** Eight browser-test calls use a literal click timeout. The Undo button and notification bell already have the same 3,000 ms allowance in one test.

```js
// Base
await page.locator('#undoBtn').click({ timeout: 3000 })
await page.locator('#notifyBell').click({ timeout: 3000 })

// Commit A, with a reason
await page.locator('#undoBtn').click({ timeout: 9000 })
await page.locator('#notifyBell').click({ timeout: 3000 })

// Commit B, without a reason
await page.locator('#undoBtn').click({ timeout: 3000 })
await page.locator('#notifyBell').click({ timeout: 9000 })
```

The reason for Undo now clears the longer wait for the bell.

**Cause.** Lines 229–232 and 306–308 save the timeout property without its enclosing operation. Lines 469–477 pair by name and value, and the reason identity contains the property but no selector or operation.

**Fix.** Record the enclosing operation with the limit value removed from its identity. Match on that operation first, then compare values. Preserve the existing test for reordering otherwise identical waits. Add the two-commit case above.

### 7. High — custom self-tests can lose the comparison that decides success

**Real use.** The document self-test has 13 `if (!ok) failed++` checks. The drawing self-test uses one shared comparison for 22 cases. The Tracker smoke test has 461 lines beginning with `ok(`.

One exact document self-test example:

```js
// Before
const ok = r.status !== 0 && (r.stdout + r.stderr).includes('D9 is GONE')
if (!ok) failed++

// After
const ok = r.status !== 0
if (!ok) failed++
```

Any failure now satisfies the test, including failure to start the intended check correctly.

The drawing self-test has the same exposure:

```js
// Before
const ok = want.length === got.length && want.every(w => got.includes(w))

// After
const ok = want.length === got.length
```

An entirely wrong set of answers can pass if its length is right.

**Cause.** Lines 252–261 recognise selected tables and lines 354–358 recognise selected calls. The comparisons that judge their results are invisible.

**Fix.** For these specific runners, record the expressions deciding success and the statements recording failure. In particular, protect the local `ok` comparisons feeding `failed++` or `bad++`, and the Tracker `ok` helper’s success/failure counter decision. Compare the relevant expressions independently of diagnostic wording.

### 8. Medium — removing `await` is invisible

**Real use.** I counted 1,963 browser-test lines beginning with `await expect(` and 57 Node test lines beginning with `await assert.rejects(` or `await assert.doesNotReject(`.

```js
// Before
await expect(sheet).toBeVisible()

// After
expect(sheet).toBeVisible()
```

The test can finish without waiting for its assertion. The guard treats the two versions as identical.

**Cause.** Lines 176–183 record the call itself. The surrounding `AwaitExpression` is outside its identity.

**Fix.** Record whether an asynchronous assertion is awaited or returned to the test runner. Flag loss of that handling. Allow equivalent changes between directly returning the assertion and awaiting it. Do not try to infer arbitrary promise chains.

### 9. Medium — browser time limits escape in two existing forms

**Real use.** One browser test calls `test.slow()`. The shared browser support file contains three literal timeout options.

```js
// Before
test('figures', async () => { await readFigures() })

// After
test('figures', async () => { test.slow(); await readFigures() })
```

And in the existing shared browser helper:

```js
// Before
await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })

// After
await page.waitForSelector('#flowSvg .ball', { timeout: 60000 })
```

Both changes pass.

**Cause.** Line 321 recognises `setTimeout` alone. Line 306 expressly excludes support files from property-based limit detection.

**Fix.** Recognise Playwright’s `slow` modifier as a longer allowance, including its conditional form. Inspect literal timeout arguments to browser operations in support files too. Restrict that recognition to relevant operations so ordinary data properties remain unaffected.

### 10. Medium — an empty manual comparison is reported clean

**Real use.** The workflow has one manual route. On a manual run of current `main`, its supplied base is `origin/main`, which can be exactly the checked-out commit.

**Before:** the working branch contains an unexplained removal.

**After:** a manual run compares the resulting current `main` commit with itself.

The program reports zero flags and exits successfully without examining the removal.

**Cause.** Workflow line 139 chooses `origin/main` for dispatch. Lines 520–524 accept an ancestor identical to the head, and lines 578–597 treat the empty result as clean.

**Fix.** Give manual runs on `main` a meaningful comparison, normally the first parent of the selected commit, or require an explicit base. Refuse an empty commit range for a committed GitHub comparison with a clear explanation. Preserve legitimate comparisons containing commits but no test edits, and local working-copy comparisons against the current commit.

I found no ordinary pull-request path producing this same empty comparison. Its consequence is a misleading manual result.

### 11. Low — adding a check inside a named helper can demand a reason

**Real use.** The browser suite’s `expectOneLine` and `expectApart` helpers already contain loops of assertions. I counted 500 one-line loops containing `expect` across unit and browser tests.

```js
// Before
function expectOneLine(ids) {
  for (const id of ids) expect(boxes[id]).toBeTruthy()
}

// After
function expectOneLine(ids) {
  for (const id of ids) expect(boxes[id]).toBeTruthy()
  for (const id of ids) expect(boxes[id].width).toBeGreaterThan(0)
}
```

The existing check survives and a new check is added. The guard nevertheless flags the helper.

**Cause.** Lines 188–195 exclude direct assertion statements when comparing a helper’s implementation. An assertion inside a loop remains part of that comparison.

**Fix.** Exclude newly added assertion-only loops and conditional blocks from the helper comparison when their existing counterparts remain unchanged. Continue comparing the assertions and their execution conditions separately.

## Failing tests for the host

Use a disposable copy of the existing self-test harness, retaining its imports and definitions through line 64. Replace its `script` declaration with the absolute path of the guard under review or `const script = process.env.GUARD_SCRIPT`. Append the following complete cases. They deliberately use a separate harness so the production count of 145 remains untouched.

The expected results below are the required behaviour. I expect the current implementation to fail these tests.

```js
const spec = 'raptor-port/e2e/example.spec.ts'
const unit = 'raptor-port/src/example.test.ts'
const nodeCase = 'raptor-port/scripts/example.test.mjs'

function checkEdit(name, path, before, after, status = 1) {
  test(name, async t => {
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(status, status === 1 ? [/Test-change:/] : [/0 flags/])
  })
}

const skipHelper =
  "const desktopOnly = () => test.skip(isPhone(), 'mouse drag-select / desktop-only path')\n"

checkEdit('1 skip through an existing helper', spec,
  skipHelper + "test('approval', async () => { expect(saved).toBe(true) })",
  skipHelper + "test('approval', async () => { desktopOnly(); expect(saved).toBe(true) })")

const permissions = condition => `
  it('refusals', () => {
    for (const role of ['pending', 'off'])
      for (const t of Object.keys(COMMAND_OPS)) {
        if (${condition}) continue
        expect(cmdAuthorize(t, actor(role, undefined, 'p@mail'),
          { owner: 'p@mail' }), role + ' ' + t).toBe(false)
      }
  })`

checkEdit('2 broadened continue', unit,
  permissions("role === 'pending' && t === 'access.request'"),
  permissions("role === 'pending'"))

checkEdit('2b new break before an assertion', unit,
  it('for (const row of rows) { expect(row.ok).toBe(true) }'),
  it('for (const row of rows) { if (stop) break; expect(row.ok).toBe(true) }'))

const accounts = second => `
  test('accounts', () => {
    const refused = shape => assert.match(checkAuth(shape).why, /refused/)
    refused({ active: false })
    ${second}
  })`

checkEdit('3 lost direct helper call', nodeCase,
  accounts('refused({ signedIn: false })'),
  accounts(''))

checkEdit('3b conditional second helper call', nodeCase,
  accounts('refused({ signedIn: false })'),
  accounts('if (ready) refused({ signedIn: false })'))

const guardTests = 'raptor-port/scripts/test-guard.test.mjs'

checkEdit('4 guard loses its expected output', guardTests,
  "test('suffixes', async t => { await r.run(1, [/8 flags/]) })",
  "test('suffixes', async t => { await r.run(1) })")

checkEdit('4b guard weakens its expected matcher', guardTests,
  "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)",
  "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed/i)")

test('5 reason cannot transfer between conditional copies', async t => {
  const a = 'if (m.alc == null) expect(m.alo).toBeNull()'
  const b = 'if (face == null) expect(m.alo).toBeNull()'
  const r = await repo(t, it(a + '\n' + b))
  await r.commit(it(b),
    'remove waiting check\n\nTest-change: ' + file +
    ' — Waiting marks now use another check')
  await r.run(0, [/1 flag/, /Waiting marks/])
  await r.commit(it(a))
  await r.run(1, [/Needs a reason/, /Test-change:/])
})

test('6 reason cannot transfer between timed buttons', async t => {
  const buttons = (undo, bell) => `
    test('buttons', async ({ page }) => {
      await page.locator('#undoBtn').click({ timeout: ${undo} })
      await page.locator('#notifyBell').click({ timeout: ${bell} })
    })`
  const r = await repo(t, { [spec]: buttons(3000, 3000) })
  await r.commit({ [spec]: buttons(9000, 3000) },
    'allow undo time\n\nTest-change: ' + spec +
    ' — Undo waits for the redraw')
  await r.run(0, [/Undo waits/])
  await r.commit({ [spec]: buttons(3000, 9000) })
  await r.run(1, [/Needs a reason/, /Test-change:/])
})

checkEdit('7 document self-test loses its required message',
  'raptor-port/scripts/docsize-selftest.mjs',
  `const ok = r.status !== 0 && (r.stdout + r.stderr).includes('D9 is GONE')
   if (!ok) failed++`,
  `const ok = r.status !== 0
   if (!ok) failed++`)

checkEdit('7b drawing self-test loses its answer comparison',
  'raptor-port/scripts/drawcheck/selftest.mjs',
  `const ok = want.length === got.length && want.every(w => got.includes(w))
   if (!ok) bad++`,
  `const ok = want.length === got.length
   if (!ok) bad++`)

checkEdit('7c smoke runner stops counting failures',
  'raptor-port/scripts/tracker/smoke.mjs',
  `let pass = 0, fail = 0
   const ok = (name, cond) => { cond ? pass++ : fail++ }
   ok('saved', saved)`,
  `let pass = 0, fail = 0
   const ok = (name, cond) => { pass++ }
   ok('saved', saved)`)

checkEdit('8 missing browser await', spec,
  "test('sheet', async () => { await expect(sheet).toBeVisible() })",
  "test('sheet', async () => { expect(sheet).toBeVisible() })")

checkEdit('8b missing node await', nodeCase,
  "test('refusal', async () => { await assert.rejects(open(), /refused/) })",
  "test('refusal', async () => { assert.rejects(open(), /refused/) })")

checkEdit('9 slow modifier', spec,
  "test('figures', async () => { await readFigures() })",
  "test('figures', async () => { test.slow(); await readFigures() })")

checkEdit('9b raised shared browser timeout',
  'raptor-port/e2e/app.ts',
  `export async function openTracker(page) {
     await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
   }`,
  `export async function openTracker(page) {
     await page.waitForSelector('#flowSvg .ball', { timeout: 60000 })
   }`)

test('10 manual run refuses an empty comparison', async t => {
  const r = await repo(t)
  await r.commit(it(''))
  await r.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  await r.run(2, [/empty|same commit|no comparison/i], [], {
    TESTGUARD_BASE: 'origin/main',
    GITHUB_EVENT_NAME: 'workflow_dispatch'
  })
})

checkEdit('11 added assertion-only loop is free', spec,
  `function expectOneLine(ids) {
     for (const id of ids) expect(boxes[id]).toBeTruthy()
   }`,
  `function expectOneLine(ids) {
     for (const id of ids) expect(boxes[id]).toBeTruthy()
     for (const id of ids) expect(boxes[id].width).toBeGreaterThan(0)
   }`, 0)
```

## What I checked and found sound

- I read the whole patch, both complete scripts, the workflow and the three requested ruling rows. The two added script bodies match their patch contents exactly.
- The workflow runs on pull requests into main without a path filter. The new steps do not depend on the earlier document checks succeeding.
- The command distinguishes an unexplained change from an inability to compare. Missing references, unreadable history, parser errors and non-regular test files have explicit failure paths.
- The self-test harness checks the actual process exit status and output. A missing executable or killed process cannot satisfy an expected refusal merely by returning an error. Its completed-case count also protects against individual cases silently disappearing.
- Ordinary direct assertions, changed matchers, direct skips, conditional expressions, early returns and increased positive literal limits have meaningful coverage.
- The history selection excludes commits reachable from the supplied base. Earlier reasons are compared against the common base at the time they were written. I found no ordinary route that inherits a reason from main.
- Repeated reasons cannot accumulate permission for additional identical lost copies beyond the number seen at one commit. The two reason failures above concern which change is being identified.
- The change adds tests without weakening an existing test in the supplied patch.

**Tidiness.** The guard keeps its Git operations, comparison and reporting reasonably distinct. The runner-specific exceptions inside the general code walk are the main maintenance concern. I would keep each runner’s vocabulary and verdict rules together as the above gaps are repaired.

## Not checked

No suite, probe, browser walk, GitHub run or live repository setting was checked. The host must reproduce the cases before counting them as confirmed. I did not attempt to infer weaker test data, mocked subjects, arbitrary aliases or runtime-computed limits. There was no earlier fix round in the supplied patch to compare.

**Walk:** NONE. No application behaviour or screen changed.

**Rulings:** none this session.

**Final verdict — not ready.** The existing tests provide convincing evidence that the guard covers many ordinary edits. It still misses real ways to remove or switch off checks, and its reason matching can excuse a different loss. Repair those failures and rerun the existing protections alongside the new cases. The choice between reporting first and blocking immediately remains the owner’s.