I read the exported copy of one commit, without pictures or original history. The handoff’s job blocks, the builder’s report and the earlier reads were withheld. I wrote none of this. I saw the earlier regression cases included in the tests the brief required me to read. The original revision and preparation time were not supplied.

> # A blind read of the test guard's new design, as built (his D4302). READ-ONLY.

> Last line of the brief: new design, reader one.

# Verdict — not ready

I found **two ways to change existing code without a flag**, an ambiguity that can hide an added skip, and two ways an earlier reason can excuse a different change.

The main concern is the design of reason matching. Two different tests can lose the same assertion, and the guard cannot tell which loss the author explained. This occurs with ordinary test structures in this project.

All findings below are from reading the code. **None has been run or counted as reproduced.** The host should run the supplied probes individually before accepting them.

The probes use the existing test helpers. For a separate reproduction file, take the existing test file through line 102, then append the probes. That leaves the original suite and its 125-case completion check untouched.

## 1. High — an existing test can be switched off without a flag

**Question 1.** The title exception also removes a test’s options when the author uses Node’s form without a title.

Before

```js
test('counts', () => {
  assert.equal(score, 42)
})
```

After

```js
test({ skip: true }, () => {
  assert.equal(score, 42)
})
```

Node accepts an options object as the first argument. The second version switches off the test.

**Cause.** Lines 129–135 recognise any first argument other than a function when a later argument is a function. Line 164 replaces that first argument with `null`. Both versions therefore have the same shell and the same children.

**Smallest fix.** Restrict the free title position to a title. At minimum, preserve an object expression in that position. Apply the same distinction when deciding whether a new declaration owns its callback.

**Reach.** Grep found 677 ordinary single-quoted Node test declarations with an inline callback in 21 other script test files. Three existing declarations already use skip options in the separate options position. I found no existing options-first declaration.

**Design fit.** Inside the design. Options were never granted the title exception. This needs no additional softening vocabulary.

```js
test('an options object cannot replace a title and skip the test', async t => {
  const before =
    "import test from 'node:test'\n" +
    "import assert from 'node:assert/strict'\n" +
    "test('counts', () => { assert.equal(score, 42) })"
  const after = before.replace("'counts'", '{ skip: true }')
  const r = await repo(t, { [nodeCase]: before })
  await r.commit({ [nodeCase]: after })
  await r.run(1, [
    /Changed or removed/,
    /skip: true/,
    /Test-change: raptor-port\/scripts\/example.test.mjs/
  ])
})
```

## 2. High — a reason can move from one test to another

Two tests can have different purposes and different preparation, yet finish with the same assertion.

This example comes directly from the store tests, lines 50–57.

Before

```js
it('refuses a name with no letter or number', () => {
  expect(addStore('///')).toBe('A store needs a letter or a number in its name')
  expect(STORE_CFG.length).toBe(6)
})
it('refuses a duplicate key', () => {
  expect(addStore('NAV')).toBe('NAV is already on the list')
  expect(STORE_CFG.length).toBe(6)
})
```

First commit, with a reason for removing the final assertion from the invalid-name test.

```js
it('refuses a name with no letter or number', () => {
  expect(addStore('///')).toBe('A store needs a letter or a number in its name')
})
it('refuses a duplicate key', () => {
  expect(addStore('NAV')).toBe('NAV is already on the list')
  expect(STORE_CFG.length).toBe(6)
})
```

Next commit restores that assertion and removes the duplicate-key test’s assertion instead.

```js
it('refuses a name with no letter or number', () => {
  expect(addStore('///')).toBe('A store needs a letter or a number in its name')
  expect(STORE_CFG.length).toBe(6)
})
it('refuses a duplicate key', () => {
  expect(addStore('NAV')).toBe('NAV is already on the list')
})
```

I expect the final report to mark the duplicate-key removal as covered by the invalid-name reason.

**Cause.** Lines 310–311 use the enclosing shells to identify a change. Those shells omit both the titles and the contents of the two tests. The removed assertion and its empty replacement are identical. Lines 407–414 consequently accept the earlier reason.

The protection against explaining one copy twice does not help. Each commit has exactly one removal.

**Smallest fix.** Keep the old statement’s location in the original parsed structure as part of its reason identity. Include which enclosing statement and which nested list contain it. Use the original comparison side so harmless insertions on the branch do not change that location. Retain the existing comparison of the old and replacement code.

**Reach.** A deliberately narrow multiline grep found **125 non-overlapping pairs, 250 tests across 96 files**, with neighbouring ordinary tests ending in the same assertion within six body lines. I inspected the store example and the equivalent transaction-refusal examples. This is a lower bound on matching structures.

**Design fit.** The current build follows the stated reason identity. The identity itself needs strengthening. This needs neither a third free exception nor more adding-rule words, but it is a correction to the design.

```js
test('a reason stays with the test that lost the assertion', async t => {
  const source = (invalid, duplicate) => `
    it('refuses a name with no letter or number', () => {
      expect(addStore('///')).toBe('A store needs a letter or a number in its name')
      ${invalid}
    })
    it('refuses a duplicate key', () => {
      expect(addStore('NAV')).toBe('NAV is already on the list')
      ${duplicate}
    })`
  const length = 'expect(STORE_CFG.length).toBe(6)'
  const r = await repo(t, source(length, length))

  await r.commit(source('', length),
    'invalid name\n\nTest-change: ' + file +
    ' — The invalid name now has separate coverage')
  await r.run(0, [
    /1 flag\b/, /invalid name now has separate coverage/,
    ...inventory([6,5])
  ])

  await r.commit(source(length, ''))
  await r.run(1, [
    /Needs a reason.*duplicate key/,
    /Test-change: src\/example.test.ts/
  ])
})
```

## 3. High — a reason for a harmless return can excuse skipping the checks

This is a separate failure of reason matching, even with one test and a unique title.

Before

```js
it('counts', () => {
  expect(score).toBe(42)
  expect(saved).toBe(true)
})
```

Explained change

```js
it('counts', () => {
  expect(score).toBe(42)
  expect(saved).toBe(true)
  return
})
```

Later change

```js
it('counts', () => {
  return
  expect(score).toBe(42)
  expect(saved).toBe(true)
})
```

The reason for returning after both checks can now cover returning before either check.

**Cause.** Lines 353–356 identify the added statement by its contents and enclosing shells. Its position relative to the existing statements is absent. The added `return` has exactly the same identity in both commits.

**Smallest fix.** Identify an addition by its gap in the original statement list as well as its existing identity. Returning before the first old statement and returning after the last must have different identities. Use the nested-list address from finding 2.

**Reach.** Grep found 386 ordinary, single-quoted tests containing exactly two consecutive assertion lines in the source tests. It also found 56 standalone or conditional bare returns in source test files. These are counts of the underlying structures, not a claim that anyone has moved a return this way.

**Design fit.** The reason identity needs strengthening. No new exception or adding-rule words.

```js
test('a reason for returning after checks cannot excuse returning before them', async t => {
  const checks = check + ';\nexpect(saved).toBe(true)'
  const r = await repo(t, it(checks))

  await r.commit(it(checks + ';\nreturn'),
    'finish\n\nTest-change: ' + file +
    ' — Explicit return after both checks')
  await r.run(0, [
    /1 flag\b/, /Explicit return after both checks/,
    ...inventory([3,4])
  ])

  await r.commit(it('return;\n' + checks))
  await r.run(1, [
    /Needs a reason.*Added return/,
    /Test-change: src\/example.test.ts/
  ])
})
```

## 4. High — inserting a similar test can hide a new skip

**Question 2.** These are additions only. The old test’s check remains in place.

Before

```js
test('existing', async ({ page }) => {
  await expect(page.locator('#save')).toBeVisible()
})
```

After

```js
test('another screen', async ({ page }) => {
  await page.goto('/another')
  await expect(page.locator('#save')).toBeVisible()
})
test('existing', async ({ page }) => {
  test.skip(isPhone(), 'desktop only')
  await expect(page.locator('#save')).toBeVisible()
})
```

The original screen loses its phone check. I expect zero flags.

**Cause.** Lines 179–188 and 218–224 accept the first fitting statement. The new test fits the original because titles are ignored and its extra navigation is allowed. The actual original test is consequently classified as new. Lines 268–275 then leave its callback unexamined.

The reverse error is possible too. Put the skip in the new test and leave the original intact. The guard can ask about a genuinely new test instead.

**Smallest fix.** When several declarations can satisfy the same original declaration, prefer the one retaining its title, provided the remaining original statements still fit in order. Keep title changes free when there is only one viable match. Use the same pairing to decide which callbacks are genuinely new.

**Reach.** Grep found 696 browser tests with the ordinary single-quoted, page-only callback shape, including 64 beginning with a direct `test.skip` call. I did not find an exact duplicate complete short callback in the smaller sample I searched. The failure requires a fitting callback with additions, not an identical callback.

**Design fit.** This exposes a conflict between the prescribed greedy first fit and the promise about new callbacks. It needs a change to the matching design. It does not require another softening word.

```js
test('an earlier similar test cannot hide a skip in the existing test', async t => {
  const assertion =
    "await expect(page.locator('#save')).toBeVisible()"
  const existing = extra =>
    "test('existing', async ({ page }) => { " +
    extra + assertion + " })"
  const added =
    "test('another screen', async ({ page }) => { " +
    "await page.goto('/another'); " + assertion + " })\n"
  const r = await repo(t, { [spec]: existing('') })

  await r.commit({
    [spec]: added + existing("test.skip(isPhone(), 'desktop only'); ")
  })
  await r.run(1, [
    /Added.*skip.*existing/i,
    /Test-change: raptor-port\/e2e\/example.spec.ts/
  ])
})
```

The opposite direction deserves its own test.

```js
test('a newly inserted test owns its own skip', async t => {
  const existing =
    "test('existing', async ({ page }) => { " +
    "await expect(page.locator('#save')).toBeVisible() })"
  const added =
    "test('another screen', async ({ page }) => { " +
    "test.skip(isPhone(), 'desktop only'); " +
    "await expect(page.locator('#save')).toBeVisible() })\n"
  const r = await repo(t, { [spec]: existing })

  await r.commit({ [spec]: added + existing })
  await r.run(0, [/0 flags/, ...inventory([2,5])])
})
```

## 5. Medium — an import that runs code can become an erased import

Before

```ts
import './escape'
```

After

```ts
import type {} from './escape'
```

The module previously ran when the test was loaded. The type-only import disappears when TypeScript is converted to JavaScript.

**Cause.** Lines 148–152 give both imports the same source and empty specifier. Neither the declaration’s import kind nor a named specifier’s import kind enters the comparison.

**Smallest fix.** Include the effective value-versus-type distinction in each import identity, including an empty import. Preserve the existing freedom to add, split and reorder imports.

**Reach.** Grep found 16 source test files with side-effect imports, containing 199 test declarations between them. The board Escape tests alone have 20. Several imports explicitly say that loading the module registers behaviour the test needs. No existing empty type-only import was found.

**Design fit.** Inside the intended import exception if a runtime import is understood to be a different name from a type-only import. The design should make that distinction explicit. No additional free exception or adding-rule word is required.

```js
example('a runtime side-effect import cannot become type-only',
  "import './escape'\n" + it(),
  "import type {} from './escape'\n" + it(),
  /Import changed or removed/,
  /escape/)
```

## 6. Medium — a shortened history can produce a false trial count

The live history is as follows.

| Commit | Existing test |
|---|---|
| Guard installed | `expect(score).toBe(42)` |
| First change | `expect(score).toBe(43)` |
| Second change | `expect(score).toBe(44)` |
| Notes only | Unchanged |

A copy containing only the last two commits can compare those commits successfully. It cannot establish that the trial has already counted two changes.

**Cause.** Lines 434–442 search the available live history for the script’s first appearance. A shallow history can make the oldest available commit appear to be that first appearance. A missing live reference also returns zero without establishing whether the guard is live.

**Smallest fix.** Detect an incomplete history before counting. Report the count as unavailable and return an uncheckable result when the start cannot be established. Distinguish a complete history in which the guard has never appeared from an unavailable live history.

**Reach.** This affects the reporting route, independently of the test’s structure. The supplied GitHub workflow requests full history, which limits the immediate risk. The existing tests cover a shallow comparison missing its parent and a full-history trial count separately.

**Design fit.** Inside the design. No matching change.

```js
test('a valid comparison cannot certify a truncated trial history', async t => {
  const guard = 'raptor-port/scripts/test-guard.mjs'
  const r = await repo(t, { [guard]: '', [file]: it() })

  await r.commit(it('expect(score).toBe(43)'))
  await r.commit(it('expect(score).toBe(44)'))
  await r.commit({ 'notes.md': 'notes only' })

  const clone = join(r.dir, 'short-history')
  await r.git('clone', '-q', '--depth=2',
    pathToFileURL(r.dir).href, clone)

  const out = await r.run(2, [
    /could not check/i, /shallow|incomplete|history/i
  ], ['--base', 'HEAD^1'], {
    TESTGUARD_TODAY: '2026-12-26'
  }, clone)

  assert.doesNotMatch(out, /Trial: 0 of 10/)
})
```

## 7. Low — the report can print the same answer before and after a real change

An actual example from the time-formatting tests.

Before

```js
expect(intimeFold('0800  0900')).toBe('08:00  09:00')
```

After

```js
expect(intimeFold('0800  0900')).toBe('08:00 09:00')
```

The expected answer loses one space. The guard should flag it, but the report collapses both answers to the same text.

**Cause.** Line 326 replaces every sequence of whitespace with one space, including whitespace inside quoted values.

**Smallest fix.** Preserve ordinary spaces in the displayed source. Escape line endings and tabs as necessary to keep each message readable. Keep the existing protection against GitHub command syntax.

**Reach.** Grep found six assertions expecting doubled spaces across five source test files. One explicitly checks that stored words remain untouched.

**Design fit.** Inside the design. This is a reporting fix.

```js
test('the report preserves a changed space in the expected answer', async t => {
  const before =
    "expect(intimeFold('0800  0900')).toBe('08:00  09:00')"
  const after =
    "expect(intimeFold('0800  0900')).toBe('08:00 09:00')"
  const r = await repo(t, before)
  await r.commit(after)
  const out = await r.run(1, [/1 flag\b/, /Changed or removed/])

  assert.ok(out.includes("toBe('08:00  09:00')"), out)
  assert.ok(out.includes("toBe('08:00 09:00')"), out)
})
```

### One unused shape

A same-file helper can skip through its default argument, `function desktopOnly(x = test.skip(isPhone())) {}` followed by added `desktopOnly()`. Lines 295–305 inspect only the body. Grep found zero such skip defaults. Include parameters in the existing local-function search, with no new vocabulary.

## What I checked and found sound

- **Ordinary statement comparison.** The recursive check retains statement order and separate nested lists. A changed ordinary expected value, removed assertion, lost `await`, changed condition or exchanged switch-case body should be caught. The greedy containment test itself correctly answers whether an ordered fit exists. Finding 4 concerns which fitting statement is treated as the original.
- **Imports.** Ordinary name removal, alias changes and source changes are distinguished. Added, split and reordered imports retain their intended freedom, subject to finding 5.
- **Reasons.** Exact ordinary paths, the exclusion of reasons inherited from the supplied base, the distinction between removal and replacement, changed expected answers, and the limit on repeated reasons covering additional copies all have sound protections. Different enclosing conditions are distinguished.
- **Comparison failures.** Missing references, unrelated histories, equal committed endpoints, parsing errors and unresolved or non-regular watched files lead to refusal. I found no route to a clean committed comparison through those failures.
- **Trial and workflow.** The two thresholds, Singapore date, first-parent approach, deliberate report-only steps, manual main comparison, warnings and continued visibility of covered flags agree with the order, subject to finding 6. The special treatment of pull request 826 is recorded for the later switch to blocking.
- **Documentation.** The operational instructions and file map reflect the new approach. The two settings files are included as requested. The earlier recognition machinery has been removed.

I found no reason to expand the list of softening words. The main problems concern identifying the original test and identifying the change that a reason belongs to.

**Tidiness.** The comparison, reporting and reason matching are reasonably separated. I would keep that separation and share one original-statement address between comparison and reason matching. I would avoid another independent matching mechanism.

**Changes:** None. Read-only throughout.

**Checks:** Required design, build order, all 505 implementation lines, all 1,154 test lines, workflow, operating instructions, file map, ruling and relevant backlog entry read. Targeted searches of real tests completed.

**Walk:** Not applicable. No app screen changed.

**Rulings:** None this session.

**Trial count:** Unavailable from the exported copy. I have no live history from which to establish it.

**Not checked:** No suite or reproduction probe was run, as instructed. I did not verify the historical comparisons, live branch counts, actual GitHub execution, parser output, timings or previous reviewers’ results. The predicted failures require host reproduction.

**Final verdict — not ready.** If the host reproduces findings 2–4, the design needs a decision about how the guard identifies an existing test and an explained change. I would settle that before spending the one permitted fix round. Adding more skip words would leave those failures untouched.