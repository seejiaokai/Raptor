I am a fresh reader. I wrote none of this change. I read an exported copy of one commit, without pictures. The handoff’s job blocks and the builder’s reports were withheld. I saw the two previous reviews requested in this brief and no other current-round review. The original revision and preparation time were not supplied.

> # A blind read of fix round 2 of the test guard (his D4300). READ-ONLY.

> Last line of the brief: fix reader one.

# Fix reader one — round 2

**Verdict — not ready.** The previous readers’ specific examples are substantially repaired. I found three high-priority gaps in the revised comparison, including a way an earlier reason can still clear a different removal.

I ran no tests or probes. The findings below come from reading the code and searching the exported project. Complete reproduction tests follow for the host.

## 1. Previous findings

Line references are to `test-guard.mjs` unless otherwise stated. The last column names the corresponding tests in `test-guard.test.mjs`.

### Reader one

| # | Finding | Disposition | Evidence | Regression test |
|---|---|---|---|---|
| 1 | Skip through a helper | **Fixed** | 446–449, 462–476 carry the skip into the caller. | 465–467, 730–731 |
| 2 | Conditional continue or break | **Fixed but broke something else** | 246–255, 341–346 detect the jumps, but include unrelated assertions in their identity. Finding 6 below. | 479–485, 740–743 |
| 3 | One remaining helper call conceals a removal | **Fixed but broke something else** | 462–480 expand each call. Matching at 635–641 can still confuse distinct calls. Findings 1 and 2. | 494–500, 727–734 |
| 4 | Guard weakens its own tests | **Fixed but broke something else** | 19–21, 457–461 protect expected statuses and patterns. Changing only an example’s title now raises a flag. Finding 8. | 504–510, 762–763, 817–818 |
| 5 | Reason transfers between conditional copies | **Fixed** | 548, 557 include both sets of conditions and disabled states. The separate helper-call problem remains in finding 1. | 512–522 |
| 6 | Reason transfers between timed buttons | **Fixed** | 338–339, 609–620 identify the enclosing operation. | 524–537 |
| 7 | Custom runners lose the deciding comparison | **Still broken** | 22–38, 390–395 protect all three supplied examples. The document runner’s collected failures remain invisible. Finding 4. | 539–560, 764–765, 780–782 |
| 8 | Removing await | **Still broken** | 276–284, 475, 484, 660 catch the supplied direct assertions. They miss asynchronous helpers ending in ordinary assertions. Finding 3. | 562–568, 744–750 |
| 9 | Browser limits and shared helpers | **Fixed but broke something else** | 286–289, 411–445, 486 cover the reported browser cases. The replacement loses existing process timeouts. Finding 5. | 570–581, 751–757 |
| 10 | Empty manual comparison | **Fixed** | 694 refuses an empty committed comparison. Workflow line 141 supplies the first parent on main. | 583–591, 771–778 |
| 11 | Adding an assertion-only loop | **Fixed** | 259–269 exclude assertion-only scaffolding while retaining separate assertion checks. | 593–600, 760–761, 819–820 |

### Reader two

| # | Finding | Disposition | Evidence | Regression test |
|---|---|---|---|---|
| 1 | Manual run compares nothing and can cancel a push | **Fixed** | Workflow lines 26 and 141 separate event groups and select the parent. Guard line 694 refuses empty committed comparisons. | 603–614, 771–778 |
| 2 | Existing skip helper | **Fixed** | 446–449, 462–476 | 616–627 |
| 3 | An unconditional call conceals a conditional sibling | **Fixed but broke something else** | 462–480, 633–660 preserve conditions per call. Distinct inputs can still collapse during matching. Findings 1 and 2. | 629–638 |
| 4 | Reason transfers between different waits | **Fixed** | 338–339, 609–620 | 640–655, 758–759 |
| 5 | Move, rename and add a check | **Fixed** | 572–584 find a unique unused destination preserving all old occurrences. | 657–663 |
| 6 | Changing only a skip explanation | **Fixed** | 446–449 retain the predicate and surrounding conditions, excluding the explanation. | 665–672 |
| 7 | Shared browser timeout | **Fixed but broke something else** | 286–289, 486 cover the shared wait. The narrower operation list loses other real limits. Finding 5. | 674–686, 796–798 |
| 8 | Browser slow modifier | **Fixed** | 411–414, 427, 445 | 688–691, 751–754, 799–801 |
| 9 | Successful examples pass on empty fixtures | **Fixed** | 695–702, 760–761 report both inventories. Test lines 67–80 require them. Their shared implementation needs protection, finding 7. | 693–714 |
| 10 | Four-word minimum | **Fixed** | 721–725 require a letter and leave adequacy to the reader, as ordered. | 310–319, 716–724, 766–770 |

## 2. Findings in the fix

### 1. High — a reason still clears the wrong removed helper call

The schema tests contain this existing form.

```js
const conform = (v, spec, path) => {
  const e = []
  check(v, spec, path, e)
  expect(e).toEqual([])
}
```

**Base**

```js
conform(JSON.parse(histSnap()), WEEK_SNAP, 'histSnap')
conform(JSON.parse(weekStashSnap()), STASH_SNAP, 'weekStashSnap')
```

**Commit A, with a reason for removing the history snapshot check**

```js
conform(JSON.parse(weekStashSnap()), STASH_SNAP, 'weekStashSnap')
```

**Commit B, without a reason**

```js
conform(JSON.parse(histSnap()), WEEK_SNAP, 'histSnap')
```

The second commit restores the history check and removes the week-stash check. The earlier explanation can clear it.

**Cause.** Lines 466–478 retain each call’s identity. However, lines 635–641 pair the resulting assertions using their expression, owner and conditions, without first matching the originating calls.

Both assertions are `expect(e).toEqual([])`. Whichever call survives, the first old assertion consumes it. The second old call is reported missing both times. Lines 548 and 557 therefore receive the same identity twice, and line 730 accepts the earlier reason.

This also means the first report can name the wrong missing call.

**Real use.** `src/engine/schema.test.ts` lines 81 and 245–396 contain 22 calls to `conform` in 15 tests. Four tests contain multiple calls, including five in the test beginning at line 301.

**Fix.** Before matching identical expanded assertions by owner, pair surviving calls by their resolved declaration and normalized arguments, preserving multiplicity. Match their checks first. Retain the existing fallback for genuine extraction into a helper or an unchanged move. Build the reason identity from the correctly paired calls.

**Failing test:** Probe 1 below.

### 2. High — changing a helper’s actual expected answer can pass

There are two demonstrated ways the new expansion loses information.

**A. Expected answers supplied as remaining arguments**

The workflow tests already use this helper at `scripts/ci/e2e-parts.test.mjs` lines 610–614.

```js
function check(job, edited, ...expected) {
  const projects = job === 'geometry'
    ? ['raptor', 'lw-phone', 'lw-desktop']
    : ['raptor', 'leavewar']
  const errors = legsComplete(matrixLegs(edited, job), projects)
  assert.deepEqual(
    errors.map(error => error.split(':')[0]).sort(),
    expected.sort(),
    errors.join('\n')
  )
}
```

Before:

```js
check('geometry', edit(phone, ''), 'lw-phone')
```

After:

```js
check('geometry', edit(phone, ''))
```

The required missing project has disappeared from the expected result.

**B. The checked list is prepared in a local variable**

The Leave War browser tests already use this form at lines 503–507 and 586–587.

Before:

```js
expectApart(m.boxes, line1, `${what}, the tab row`)
expectApart(m.boxes, line2, `${what}, the View line`)
```

After:

```js
expectApart(m.boxes, line1, `${what}, the tab row`)
expectApart(m.boxes, line1, `${what}, the View line`)
```

The second row has lost its overlap check. The helper prepares `row` from `ids` before comparing neighbouring boxes.

**Cause.** Lines 225 and 468–472 discard remaining parameters and substitute only direct identifiers and default parameters. Lines 478–480 discard the original named assertion call once its body yielded a check. The comparison then sees the same `expected.sort()` or the same `row[i]` comparison.

The second example is a regression. The previous guard compared the `expectApart` call itself, including its arguments.

**Real use.** The workflow test contains nine calls to this `check` helper, six with explicit expected projects. The Leave War browser file contains six calls to `expectApart`, including two pairs checking different rows.

**Fix.** Bind remaining arguments as an array. Retain the normalized arguments of resolved checking helpers when their effects depend on local calculations. Compare surviving calls as well as their expanded assertions. Avoid charging a move into a helper when its effective check is demonstrably unchanged.

**Failing tests:** Probes 2a and 2b.

### 3. High — an asynchronous checking helper can lose its await

A real call in `e2e/leavewar.spec.ts`, line 3359:

Before:

```js
await expectBarLines(page, BAR_IDS)
```

After:

```js
expectBarLines(page, BAR_IDS)
```

The helper first awaits a browser measurement. Its five subsequent assertions are ordinary synchronous comparisons. The test can finish or change the page before those comparisons run.

A related real form occurs in the sign-in tests.

Before:

```js
await vi.waitFor(() => expect(pm.status).toBe('saved'), { timeout: 3000 })
```

After:

```js
vi.waitFor(() => expect(pm.status).toBe('saved'), { timeout: 3000 })
```

**Cause.** Line 475 carries whether the helper call was awaited. Line 484 combines that with whether the individual assertion was itself awaited or returned. For a synchronous assertion inside an asynchronous helper, the result is false on *both* sides.

For the second form, lines 377–380 follow the callback without recording whether the enclosing wait was awaited.

**Real use.** Nine awaited calls to `expectTopLines`, `expectTwoLines` and `expectBarLines` in the Leave War browser tests, eight in active tests and one in an already skipped test. Six additional direct `waitFor` calls containing assertions occur across three application test files.

**Fix.** Record completion of each asynchronous helper on the route to a check separately from completion of the assertion itself. Recognize the enclosing asynchronous assertion-wait operation too. Preserve equivalent `return` and `await` forms.

**Failing tests:** Probes 3a and 3b.

### 4. Medium — the document runner can stop detecting missing scenarios

The document self-test runs in four parts in the actual workflow.

Before, `scripts/docsize-selftest.mjs` lines 99–101:

```js
for (let id = 1; id <= count; id++) {
  if (!seen.has(id)) { errors.push(`Missing scenario ${id}`); break }
}
```

After:

```js
for (let id = 1; id <= count; id++) {
  if (!seen.has(id)) { break }
}
```

A missing scenario no longer contributes to the failure result.

Another example from line 91:

```diff
- if (!ran.length) problem('empty share')
```

**Cause.** Lines 22–29 register counters, selected variables and the final exit. They omit the collection of errors feeding that exit. Lines 453–456 already support failure collections for another runner.

The unconditional exit expression remains unchanged.

**Real use.** Eight calls to `problem`, plus one direct missing-scenario check, in the document runner’s combined result at lines 78–100. The workflow invokes this route at line 47.

**Fix.** Register `errors.push` in the document runner’s failure vocabulary. Follow `problem` to that collection and compare the controlling conditions, including a condition removed from a surviving failure statement. Keep diagnostic wording independent where possible.

**Failing tests:** Probes 4a and 4b.

### 5. Medium — the replacement timeout detector drops real test limits

Before, `scripts/ci/walk-trial.test.mjs` line 43:

```js
const r = spawnSync(process.execPath, ['-e', script],
  { env, encoding: 'utf8', timeout: 20_000 })
```

After:

```js
const r = spawnSync(process.execPath, ['-e', script],
  { env, encoding: 'utf8', timeout: 60_000 })
```

An operation previously required to finish within twenty seconds now has a minute.

The previous guard inspected literal timeout properties in test files. The revised guard omits this one.

**Cause.** Lines 286–289 restrict timeout collection to selected operations. Line 486 reads only the last argument. Process launches, command runners and callback-based executions are absent or have their options before the callback.

**Real use.** I found 55 literal process or command timeouts across nine test files, excluding the guard’s own tests, ordinary browser waits, an embedded example in a string and an example of test syntax. These include 37 in `pc-fixes.test.mjs`, ten across the three test files under `src/testing`, and eight in the remaining five script tests.

**Fix.** Extend the operation vocabulary to the process and command operations actually used here. Read the options from the appropriate argument, including before a callback. Keep ordinary data objects excluded and retain the normalized operation identity.

**Failing tests:** Probes 5a and 5b.

### 6. Medium — adding an assertion before a continue flags untouched checks

Before:

```js
for (const m of marks(root)) {
  if (m.alc == null) {
    expect(m.alo).toBeNull()
    continue
  }
  expect(+m.alc).toBeLessThanOrEqual(face)
}
```

After:

```js
for (const m of marks(root)) {
  if (m.alc == null) {
    expect(m.alo).toBeNull()
    expect(m.pending).toBe(true)
    continue
  }
  expect(+m.alc).toBeLessThanOrEqual(face)
}
```

The last assertion still runs in exactly the same circumstances. An extra assertion was added.

**Cause.** Lines 344–345 use the entire preceding statement as the condition on subsequent assertions. Its identity changes when an assertion inside that statement is added. Line 658 consequently reports a new condition.

**Real use.** Five existing one-line conditional blocks containing an assertion and a jump across three files. Two are in `al-older.test.tsx` lines 64 and 66, two in `leavewar.spec.ts` lines 1350 and 9585, and one in `insights.spec.ts` line 10. The first helper alone has 21 calls across 12 tests.

**Fix.** Represent the path to the jump using its decisions and jump kind. Exclude unrelated statements inside that path. Keep the assertion comparison separate. Retain the tests for broadening a continue and introducing a break.

**Failing test:** Probe 6.

### 7. Medium — the guard can lose half of its new inventory protection

Before, `test-guard.test.mjs` line 70:

```js
return [/0 flags/i, line('Base', base), line('Head', head)]
```

After:

```js
return [/0 flags/i, line('Head', head)]
```

The successful examples cease to establish what was read at the base. Their calls to `inventory` are unchanged. The empty-fixture rejection can still succeed because the head inventory is also wrong in that fixture.

**Cause.** Lines 19–21 and 457–461 protect the arguments supplied to `example` and `run`. They do not protect the shared construction of the patterns those calls require.

**Real use.** 46 written positive example registrations, producing 48 cases after the three limit variants are expanded. The helper is also used by the staged-work, revert, assertion-loop and empty-fixture cases.

**Fix.** Protect the inventory builder’s required comparisons in the guard’s own runner vocabulary. Add separate controls where only the base inventory is wrong and only the head inventory is wrong. Each must independently reject the result.

**Failing test:** Probe 7.

### 8. Low — renaming a guard example alone requires an explanation

Before:

```js
example('added check', it(), it('assert.ok(x); ' + check),
  [1,1,1], [1,1,2])
```

After:

```js
example('added assertion', it(), it('assert.ok(x); ' + check),
  [1,1,1], [1,1,2])
```

The inputs and requirements are identical.

**Cause.** Line 20 includes the title in the expected-value key. Line 461 also incorporates it into the subject. The ordinary test-rename allowance cannot pair this as an unchanged example.

**Real use.** 127 written example registrations, producing 148 cases after the loops are expanded.

**Fix.** Treat an example’s title as its label. Prefer an exact title match, then permit a unique rename with unchanged fixtures and requirements. Preserve the existing test for swapping requirements between two named examples.

**Failing test:** Probe 8.

### 9. Low — moving an exported helper can manufacture a lost check

Before:

```js
export async function openDatesWindow(page) {
  await expect(datesWindow(page)).toBeVisible()
}
export async function openMonths(page) {
  await openDatesWindow(page)
}
```

After:

```js
export async function openMonths(page) {
  await openDatesWindow(page)
}
export async function openDatesWindow(page) {
  await expect(datesWindow(page)).toBeVisible()
}
```

Nothing about execution changes.

**Cause.** Lines 495–500 scan unused declarations in insertion order. Scanning one declaration adds its nested calls to the shared `called` set at line 463. A declaration encountered earlier can therefore receive both its standalone scan and its caller’s scan. The same declaration encountered later receives only the caller’s scan.

**Real use.** Three exported checking helpers immediately before their callers in `e2e/app.ts` lines 345–382. `openDatesWindow` alone has twelve direct calls across ten browser tests.

**Fix.** Establish the roots of the standalone scan before expanding any of them. Keep those roots stable during expansion, including exported helpers that may also have local callers. Give recursive groups a deterministic treatment.

**Failing test:** Probe 9.

## 3. Complete probes for the host

Use a separate copy of the guard’s test harness through line 64, preserving its imports and `repo` helper. Replace its guard-path declaration with:

```js
const script = process.env.GUARD_SCRIPT
```

Set that variable to the absolute path of the guard under review. Append the following cases. They leave the production count of 212 alone.

These are expected-behaviour tests. I predict that the submitted guard fails each of them.

```js
const spec = 'raptor-port/e2e/example.spec.ts'
const unit = 'raptor-port/src/example.test.ts'
const nodeCase = 'raptor-port/scripts/example.test.mjs'
const self = 'raptor-port/scripts/test-guard.test.mjs'
const docs = 'raptor-port/scripts/docsize-selftest.mjs'
const support = 'raptor-port/e2e/app.ts'

function editCase(name, path, before, after, status, patterns) {
  test(name, async t => {
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(status, patterns)
  })
}

// 1. Same final assertion, different checking calls.
test('1 reason cannot move between schema checks', async t => {
  const source = calls => `
    const conform = (v, spec, path) => {
      const e = []
      check(v, spec, path, e)
      expect(e).toEqual([])
    }
    it('snapshots', () => {
      ${calls}
    })`

  const history =
    "conform(JSON.parse(histSnap()), WEEK_SNAP, 'histSnap')"
  const stash =
    "conform(JSON.parse(weekStashSnap()), STASH_SNAP, 'weekStashSnap')"

  const r = await repo(t, source(history + '\n' + stash))

  await r.commit(source(stash),
    'history\n\nTest-change: ' + file +
    ' - History snapshot covered elsewhere')

  await r.run(0, [/1 flag\b/i, /History snapshot covered elsewhere/])

  await r.commit(source(history))
  await r.run(1, [
    /Needs a reason.*weekStashSnap/i,
    /Test-change:/
  ])
})

// 2a. Rest arguments are expected answers.
const projectCheck = `
  function check(job, edited, ...expected) {
    const projects = job === 'geometry'
      ? ['raptor', 'lw-phone', 'lw-desktop']
      : ['raptor', 'leavewar']
    const errors = legsComplete(matrixLegs(edited, job), projects)
    assert.deepEqual(
      errors.map(error => error.split(':')[0]).sort(),
      expected.sort(),
      errors.join('\\n')
    )
  }
`

editCase('2a removing an expected project', nodeCase,
  projectCheck + `
    test('projects', () => {
      check('geometry', edit(phone, ''), 'lw-phone')
    })`,
  projectCheck + `
    test('projects', () => {
      check('geometry', edit(phone, ''))
    })`,
  1, [/Test-change:/, /lw-phone/])

// 2b. A local calculation separates the check from the argument.
const apart = `
  function expectApart(boxes, ids, what) {
    const row = ids.map(id => ({ id, ...boxes[id] }))
      .sort((a,b) => a.l - b.l)
    for (let i = 1; i < row.length; i++)
      expect(row[i].l, what)
        .toBeGreaterThanOrEqual(row[i-1].r - 0.5)
  }
`

editCase('2b checking the first row twice loses the second', spec,
  apart + `
    test('both rows', () => {
      expectApart(m.boxes, line1, 'tab row')
      expectApart(m.boxes, line2, 'View line')
    })`,
  apart + `
    test('both rows', () => {
      expectApart(m.boxes, line1, 'tab row')
      expectApart(m.boxes, line1, 'View line')
    })`,
  1, [/Test-change:/, /line2/])

// 3a. The operation is asynchronous, its assertions synchronous.
const bar = `
  async function expectBarLines(page, ids) {
    const m = await page.evaluate(ids => measure(ids), ids)
    expect(m.lines.length).toBeLessThanOrEqual(2)
    for (const b of m.boxes)
      expect(b.cut).toBe(false)
  }
`

editCase('3a dropping await on the measuring helper', spec,
  bar + `
    test('bar', async ({page}) => {
      await expectBarLines(page, BAR_IDS)
    })`,
  bar + `
    test('bar', async ({page}) => {
      expectBarLines(page, BAR_IDS)
    })`,
  1, [/await|return/i, /expectBarLines/])

editCase('3b dropping await on an assertion wait', unit,
  `it('saved', async () => {
     await vi.waitFor(() => expect(pm.status).toBe('saved'),
       {timeout:3000})
   })`,
  `it('saved', async () => {
     vi.waitFor(() => expect(pm.status).toBe('saved'),
       {timeout:3000})
   })`,
  1, [/await|return/i, /saved/])

// 4. Document-runner collection failures.
editCase('4a missing scenario no longer recorded', docs,
  `const errors = []
   for (let id=1; id<=count; id++) {
     if (!seen.has(id)) {
       errors.push('Missing scenario ' + id)
       break
     }
   }
   process.exit(misses || errors.length ? 1 : 0)`,
  `const errors = []
   for (let id=1; id<=count; id++) {
     if (!seen.has(id)) {
       break
     }
   }
   process.exit(misses || errors.length ? 1 : 0)`,
  1, [/Test-change:/, /Missing scenario|errors/i])

editCase('4b empty share no longer rejected', docs,
  `const errors = []
   const problem = why => errors.push(why)
   if (!ran.length) problem('empty share')
   if (!valid) problem('invalid closing report')
   process.exit(misses || errors.length ? 1 : 0)`,
  `const errors = []
   const problem = why => errors.push(why)
   if (!valid) problem('invalid closing report')
   process.exit(misses || errors.length ? 1 : 0)`,
  1, [/Test-change:/, /ran|empty share/i])

// 5. Test operations with literal time limits.
editCase('5a spawnSync test timeout increases', nodeCase,
  `test('child', () => {
     const r = spawnSync(process.execPath, ['-e', script],
       {env, encoding:'utf8', timeout:20_000})
     assert.equal(r.status, 0, r.stderr)
   })`,
  `test('child', () => {
     const r = spawnSync(process.execPath, ['-e', script],
       {env, encoding:'utf8', timeout:60_000})
     assert.equal(r.status, 0, r.stderr)
   })`,
  1, [/timeout/i, /20_?000.*60_?000/])

editCase('5b timeout before callback increases', nodeCase,
  `test('child', async () => {
     const result = await new Promise(resolve =>
       cp.execFile(process.execPath, args,
         {timeout:20000, windowsHide:true}, resolve))
     assert.ok(result)
   })`,
  `test('child', async () => {
     const result = await new Promise(resolve =>
       cp.execFile(process.execPath, args,
         {timeout:60000, windowsHide:true}, resolve))
     assert.ok(result)
   })`,
  1, [/timeout/i, /20000.*60000/])

// 6. Adding a check does not change the jump condition.
const marksCase = extra => `
  it('marks', () => {
    for (const m of marks(root)) {
      if (m.alc == null) {
        expect(m.alo).toBeNull()
        ${extra}
        continue
      }
      expect(+m.alc).toBeLessThanOrEqual(face)
    }
  })`

editCase('6 new assertion before unchanged continue', unit,
  marksCase(''),
  marksCase('expect(m.pending).toBe(true)'),
  0, [/\b0 flags\b/i, /Base: 1 test file, 1 test, 2 checks/i,
    /Head: 1 test file, 1 test, 3 checks/i])

// 7. Protect both halves of the generated expectations.
const inventorySource = expression => `
  function inventory(base, head) {
    const line = (side, [files, tests, checks]) =>
      new RegExp('^' + side + ': ' + files +
        ' test files?, ' + tests + ' tests?, ' +
        checks + ' checks?$', 'im')
    return ${expression}
  }
  test('added check', async t => {
    await r.run(0, inventory([1,1,1], [1,1,2]))
  })`

editCase('7 losing the base inventory is a weakened test', self,
  inventorySource("[/0 flags/i, line('Base', base), line('Head', head)]"),
  inventorySource("[/0 flags/i, line('Head', head)]"),
  1, [/Test-change:/, /Base|inventory/i])

// 8. A case title is not an expected answer.
editCase('8 example title changes alone', self,
  `example('added check', it(), it('assert.ok(x); ' + check),
     [1,1,1], [1,1,2])`,
  `example('added assertion', it(), it('assert.ok(x); ' + check),
     [1,1,1], [1,1,2])`,
  0, [/\b0 flags\b/i, /Base: 1 test file, 0 tests, 1 check/i,
    /Head: 1 test file, 0 tests, 1 check/i])

// 9. Exported checking helpers do not change by source order.
const openDates = `
  export async function openDatesWindow(page) {
    await expect(datesWindow(page)).toBeVisible()
  }
`
const openMonths = `
  export async function openMonths(page) {
    await openDatesWindow(page)
  }
`

editCase('9 exported declarations reordered', support,
  openDates + openMonths,
  openMonths + openDates,
  0, [/\b0 flags\b/i])
```

## 4. What I checked and found sound

- I read the complete patch and guard, the changed test passages, both work orders, both previous reports and the workflow’s relevant steps. I checked the patch’s new lines against the exported files.
- Direct local helper resolution now distinguishes ordinary block-scoped declarations with the same name. Nested calls carry their conditions, and the active-call stack stops recursive expansion.
- The supplied conditional `continue` and `break` examples are covered. The jump search respects ordinary loop and switch boundaries.
- The earlier conditional-copy and different-button reason cases now have distinct identities. Repeated reasons still cannot accumulate permission for extra copies.
- Direct awaited assertions and the supplied return-to-await conversion are covered.
- The slow modifier, the shared browser wait, ordinary data timeout exclusion, skip explanation change and unique moved-test example have explicit coverage.
- Manual runs on main select the first parent. Their cancellation group is separate from pushes. Empty committed comparisons fail while working-copy comparisons remain available.
- I independently counted 148 generated `example` cases, 15 `checkEdit` cases and 49 other registered cases, agreeing with the new expected total of **212**.
- The removal of the four-word minimum is intentional. I found no reason to restore it.

**Tidiness.** Keeping each runner’s vocabulary together is an improvement. The remaining maintenance risk is that call expansion, assertion matching and reason matching use different information to decide whether two checks are the same. I would settle that identity once and reuse it throughout.

**Unused shapes.** I did not pursue labelled jumps, arbitrary aliases, dynamic dispatch or computed time limits.

**Not checked:** No suite, probe, GitHub run, history replay, timing measurement or live repository setting. The host must reproduce these findings before counting them as confirmed. I could not verify the original commit or the export preparation time independently.

**Walk:** NONE. No application behaviour or screen changed.

**Rulings:** none this session.

**Final verdict — not ready.** The guard can still accept a different loss under an earlier reason, overlook changed expected answers in existing helpers, and miss removal of asynchronous checking work. Those three failures affect its central promise. The remaining findings should be reproduced alongside them before the next decision.