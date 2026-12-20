I read an exported copy of one commit, without pictures or history. The handoff’s job blocks and the builder’s reports were withheld. I wrote none of the implementation. I read the two previous findings reports specified in the brief. The original revision and preparation time were not supplied.

> # A blind read of the test guard's one fix round (his D4302). READ-ONLY.

> Last line of the brief: fix round, reader one.

# Verdict — not ready

**I found two candidate changes to existing code that can pass without a flag.** The first changes an expected answer in a form used by real tests here. The second changes what an import supplies.

I also found a reason that can cover a different working file, incomplete reporting of removed checks, and a remaining way for the workflow to fail quietly.

All results below are from reading the exported code. **I ran no suite or reproduction probe. The host must reproduce each finding before counting it.**

If the host reproduces the first finding, the agreed stopping condition has been reached. Do not spend another round patching this design.

# 1. Previous findings

Line numbers refer to the current `test-guard.mjs` unless otherwise stated. Test numbers refer to `test-guard.test.mjs`.

## Reader one

| # | Previous finding | Verdict | Evidence |
|---|---|---|---|
| 1 | Options replace a title and switch off a test | **Fixed** | 169–178 retain every argument in the comparison. Tests 601 and 729–742. |
| 2 | A reason moves between two tests losing identical assertions | **Fixed** | 430–436 require both complete file versions to match. Test 744–770. |
| 3 | A reason follows a return from after the checks to before them | **Fixed** | 433–436 compare the entire changed file. Test 772–789. |
| 4 | An earlier similar test hides an added skip | **Fixed** | 169–178 retain titles, so differently titled declarations cannot satisfy `fits` at 186–188. Tests 791–823 cover both directions. |
| 5 | A running import becomes type-only | **Fixed** | 155–160 retain the running source separately and record whether each name is type-only. Tests 649–656 and 825–829. |
| 6 | Shortened history produces a false count | **Fixed** | 460–461 return an unknown count for shallow history. 475–477 print that distinction. Test 831–849 follows the settled comparison rule. |
| 7 | Expected spaces disappear from the report | **Fixed** | 344–345 preserve spaces within literals and template elements. Test 851–862. A separate reporting collision remains below. |

The additional default-argument case mentioned at the end of reader one's report is also fixed at 316.

## Reader two

| # | Previous finding | Verdict | Evidence |
|---|---|---|---|
| 1 | Node options mistaken for a title | **Fixed** | 169–178. Test 864–883. |
| 2 | A reason follows an identical skip into another test | **Fixed** | 430–436. Test 885–918. |
| 3 | TypeScript syntax hides a direct skip | **Fixed** | 123–127 and 289–293 unwrap the called expression. Tests 632–634 and 920–926. |
| 4 | A local function's default argument hides a skip | **Fixed** | 306–308 retain the function, and 316 checks parameters and body. Test 928–944. |
| 5 | A newly added test displaces an intact existing test | **Fixed** | 169–178 retain the distinguishing title. Test 946–950. |
| 6 | Missing or shortened history appears as a count | **Fixed** | 460–461 and 475–478. Tests 952–994 cover both histories. |
| 7 | The workflow stays quiet when the guard cannot start | **Still broken in one case** | Workflow 141–145 and 152–159 fix the supplied examples. The check at 154 accepts any output line beginning `Test guard`, including a line from a failed start. Finding 4 below. |
| 8 | Different expected answers print identically | **Fixed for the reported spaces** | 344–345. Test 996–1001. The final output escaping still creates another collision. |

I found no reason to classify the other fourteen original examples as having introduced a regression in their own repaired behaviour.

# 2. New findings and reproduction tests

For independent reproduction, take lines 1–104 of the current guard test file into a separate test file beside it, followed by the probes below. This keeps the existing 196-case completion check intact.

For the workflow probe, also copy lines 675–694, which provide the existing `step` helper and `report` constant.

The searches below cover 1,235 other test and specification files under `src`, `scripts` and `e2e`. Counts describe existing source shapes. The export cannot establish how frequently the proposed edits occurred in history.

## 1. High — changing an expected answer can produce zero flags

**Question 2. This is the deciding candidate.**

A real assertion from `src/ui/barfree.test.tsx`, line 225.

Before

```ts
expect(AIRKEY).not.toBe(null)
```

After

```ts
expect(AIRKEY).not.toBe(1e999)
```

JavaScript evaluates the new numeric literal as positive infinity. A null value that previously failed this assertion now passes.

**Predicted result:** zero flags, with both statement inventories present.

### Cause

Lines 169–178 create the statement's comparison value through `JSON.stringify`.

```js
if (key === 'start' || key === 'end' ||
    key === 'raw' && this.type === 'Literal') return
if (typeof value === 'bigint') return String(value)
```

The guard discards the literal's original spelling. JSON serialization represents a non-finite number as `null`.

Consequently, if the installed parser returns the ordinary numeric `Literal` with an infinite value, the statement containing the new number has the same serialized comparison value as the original null literal.

The rest follows directly through the comparison.

- Line 179 gives both statements the same complete comparison key.
- Line 187 accepts them as identical.
- Lines 225–228 consume the existing statement.
- Line 221 stops inspection of the supposedly identical contents.

No added-statement rule is involved.

The one fact requiring host verification is how the locked parser represents the overflowing literal.

### Reach

Grep for `\.not\.toBe\(null\)` found **14 assertions in 11 test declarations across eight files**. This corrects my preliminary count of ten declarations.

They include the Traffic window, account restrictions, another squadron's people, and stored data.

A broader search found 523 assertion lines with a direct null expectation, including the negative assertions. I found no existing overflowing numeric literal of the proposed spelling.

### Smallest fix

Give non-finite numeric literal values a distinct representation before serialization. Keep the distinction from strings and null.

For example, inside the existing serializer, before returning the value:

```js
if (typeof value === 'number' && !Number.isFinite(value))
  return { nonFiniteNumber: String(value) }
```

Check the parser's actual representation first. If it already converts the number to null, retain a tagged distinction using the original numeric spelling instead.

**Design fit:** inside the comparison design. No extra exception or adding-rule vocabulary. Nevertheless, a reproduced silent change meets the owner's stopping condition.

### Failing test

```js
test('an overflowing numeric answer cannot replace null silently',
  async t => {
    const before =
      "it('Traffic opens', () => { expect(AIRKEY).not.toBe(null) })"
    const after =
      "it('Traffic opens', () => { expect(AIRKEY).not.toBe(1e999) })"

    assert.equal(1e999, Infinity)
    assert.equal(JSON.stringify(1e999), 'null')
    assert.equal(Object.is(null, 1e999), false)

    const r = await repo(t, before)
    await r.commit(after)

    await r.run(1, [
      /1 flag\b/,
      /Changed or removed/,
      /was: .*not\.toBe\(null\)/,
      /now: .*not\.toBe\(1e999\)/,
      /Test-change: src\/example.test.ts/,
      ...inventory([2,2])
    ])
  })
```

I would run this first, individually.

---

## 2. Medium — an explained deletion can cover a different working file

A test is deleted deliberately, with a reason. Someone then recreates the same file locally with a weaker assertion, without staging it.

Before

```ts
it('counts', () => { expect(score).toBe(42) })
```

Explained commit

```text
src/example.test.ts is deleted

Test-change: src/example.test.ts — Duplicate test removed
```

Current working file

```ts
it('counts', () => { expect(score).toBe(0) })
```

**Predicted result:** the working comparison reports a covered deletion and exits successfully. The file actually exists and its changed answer has never been explained.

### Cause

Lines 78–92 obtain the working changes from Git's tracked-file comparison.

A file recreated following a committed deletion is untracked. The comparison against the original base can therefore continue to report a deletion.

Line 92 creates no entry for the recreated file when the recorded status is `D`.

Then:

- Line 358 creates the deletion flag.
- Line 496 records the current version as absent.
- Line 433 hashes only a working file represented by `null`. Here the value is `undefined`.
- Lines 434–436 accept absence at both the reason commit and the supposed working version.

The guard never looks at the restored file.

### Reach

This applies independently of the assertion's syntax. All 1,235 searched test files have paths that could be deleted and restored.

The guard has three relevant existing tests at 216, 324 and 562. They cover staged and unstaged changes, later working edits and continued absence. **Zero cover recreation after an explained deletion.**

### Smallest fix

For a working comparison, check whether each apparently deleted watched path actually exists in the working folder. If it does, read and compare that file using the existing regular-file checks. Reject an unresolved or non-regular replacement.

The reason check should use the exact working version that was compared.

**Design fit:** inside the amended two-version rule. No additional exception or adding-rule word.

### Failing test

```js
test('an explained deletion cannot cover a recreated working file',
  async t => {
    const before =
      "it('counts', () => { expect(score).toBe(42) })"
    const after =
      "it('counts', () => { expect(score).toBe(0) })"

    const r = await repo(t, before)

    await r.commit({ [file]: null },
      'remove duplicate\n\nTest-change: ' + file +
      ' — Duplicate test removed')

    await r.run(0, [
      /Covered.*File deleted/,
      /Duplicate test removed/,
      ...inventory([2,0], 1,0)
    ])

    r.write(after)

    assert.equal(
      await r.git('ls-files', '--others', '--exclude-standard'),
      file
    )
    assert.equal(readFileSync(join(r.dir, file), 'utf8'), after)

    const out = await r.run(1, [
      /Needs a reason.*Changed or removed/,
      /42.*0/,
      /Duplicate test removed/,
      /Test-change: src\/example.test.ts/,
      ...inventory([2,2])
    ], ['--worktree'])

    assert.doesNotMatch(out, /Covered.*File deleted/)
  })
```

This concerns the local working comparison. I found no corresponding failure in the ordinary committed-file comparisons.

---

## 3. Medium — a deleted test is flagged but none of its checks is listed

A real existing test from `src/state/roster-add.test.ts`, lines 47–52.

Before

```ts
it('personnel, a blank seat and a made-up one hold NO CAT (26 Aug 26) — the list is empty, so a CAT picked for a pilot cannot ride through Personnel (Astra read #2)', () => {
  expect(catsFor('GND')).toEqual([])
  expect(catsFor('')).toEqual([])
  expect(catsFor(undefined)).toEqual([])
  expect(catsFor('XYZ')).toEqual([])
})
```

After

```ts
// The entire declaration has been removed.
```

**Predicted result:** one flag. Its excerpt ends inside the title. None of the four removed assertions appears in the report.

### Cause

The new reporting step is effective when two surviving containers can be paired.

At 236–248, a completely removed container reaches the unmatched branch. Line 247 calls `lost` once for that container. It never descends into the removed body.

Lines 378–380 pass the entire old declaration to `flag`. Lines 324–330 retain only 158 characters when the replacement is `(nothing)` and the first difference is at the beginning.

The amendment says a lost check must remain listed. Here the reader learns that a test disappeared but cannot see a single answer that went with it.

The same underlying problem applies when a changed container has a different number of bodies and cannot be paired under line 253.

### Reach

Grep found **280 test declarations across 93 files** with an opening declaration of at least 160 characters before the callback.

A narrower multiline search found **10 declarations across eight files** with an assertion immediately inside such a long declaration.

Those are conservative counts. Shorter titles followed by substantial preparation can hide the checks too.

### Smallest fix

When an unmatched old container is reported, include its removed nested statements as report details. Keep the one flag for the deleted container if the existing counting convention is important.

Alternatively, retain the complete removed declaration in the job summary and shorten only the first line shown in the log.

**Design fit:** reporting only. No exception or adding-rule word.

### Failing test

```js
test('a removed long-titled test lists the checks that disappeared',
  async t => {
    const title =
      'personnel, a blank seat and a made-up one hold NO CAT ' +
      '(26 Aug 26) — the list is empty, so a CAT picked for a pilot ' +
      'cannot ride through Personnel (Astra read #2)'

    const before = `
      it('${title}', () => {
        expect(catsFor('GND')).toEqual([])
        expect(catsFor('')).toEqual([])
        expect(catsFor(undefined)).toEqual([])
        expect(catsFor('XYZ')).toEqual([])
      })
      it('neighbour', () => { expect(ok).toBe(true) })`

    const after = `
      it('neighbour', () => { expect(ok).toBe(true) })`

    const r = await repo(t, before)
    await r.commit(after)

    const out = await r.run(1, [
      /Changed or removed/,
      /Test-change: src\/example.test.ts/,
      ...inventory([7,2])
    ])

    for (const expected of [
      "expect(catsFor('GND')).toEqual([])",
      "expect(catsFor('')).toEqual([])",
      "expect(catsFor(undefined)).toEqual([])",
      "expect(catsFor('XYZ')).toEqual([])"
    ]) {
      assert.ok(out.includes(expected), out)
    }
  })
```

This is a reporting failure, separate from a zero-flag comparison.

---

## 4. Medium — a failed guard can still leave the workflow quiet

Before

```js
console.log('Test guard starting')
process.exit(7)
```

The existing workflow executes the command and captures its output.

After the necessary correction, that same failed command should produce the workflow's independent warning and summary, preserving exit status 7.

**Predicted result today:** exit status 7, no warning and an empty summary.

An actual syntax error can produce the same effect if Node prints an offending source line beginning with `Test guard`.

### Cause

Workflow lines 152–159:

```bash
out=$(node raptor-port/scripts/test-guard.mjs 2>&1) && code=0 || code=$?
printf '%s\n' "$out"
if ! grep -q '^Test guard' <<< "$out"; then
```

The check accepts a progress message or diagnostic as evidence of a completed comparison.

The step allows failure during the trial. No subsequent step checks that a real report was delivered.

### Reach

This affects the one reporting step, irrespective of the test changed.

The four startup cases at test lines 695–701 cover invalid syntax, a missing file, silent success and silent failure. **Zero cover a partial or misleading report heading.**

The self-test failure step itself has the intended explicit warning.

### Smallest fix

Recognise only a complete expected report format or a recognised failure report. Require the comparison inventories for a successful comparison, and treat unexpected exit statuses as failures even if a heading appeared.

Keep a fallback warning when the guard has not already supplied one. Preserve the original nonzero exit status.

**Design fit:** inside the existing workflow requirement.

### Failing test

Use the existing `step` helper and `report` constant from lines 675–694.

```js
test('a startup message is not a completed guard report',
  async t => {
    const source =
      "console.log('Test guard starting')\n" +
      'process.exit(7)\n'

    const r = await repo(t, { [guard]: source })

    const result = await step(
      t,
      r,
      report,
      7,
      /::warning::.*(could not|cannot|failed|incomplete)/i
    )

    assert.match(
      result.summary,
      /test guard.*(could not|cannot|failed|incomplete)/i
    )
    assert.doesNotMatch(result.summary, /0 flags/)
  })
```

---

## 5. Low — a new skip is attributed to the old test title

Before

```ts
test('desktop approval', () => {
  expect(saved).toBe(true)
})
```

After

```ts
test('phone approval', () => {
  test.skip(!isPhone(), 'phone only')
  expect(saved).toBe(true)
})
```

**Predicted result:** the title change is correctly flagged, and the added skip is correctly flagged. The skip's location says it belongs to `desktop approval`, although the new test is called `phone approval`.

### Cause

Line 222 retains only the old enclosing statement when descending:

```js
differences(list, b.lists[i], [...where, a], lost, added)
```

Line 362 always renders those enclosing statements from the old file.

Line 385 supplies the new file for the added statement itself, creating a location that mixes the new line number and the old enclosing title.

The new pairing of renamed containers at 241–242 and 253 makes this particularly relevant.

### Reach

A multiline search found **76 browser test declarations across three files** with `test.skip` immediately inside the callback. There are 114 direct skip lines in the searched browser specifications.

The export cannot establish how many were introduced beside a title change.

### Smallest fix

Carry both enclosing statements through a paired descent. Show the old enclosing path for losses and the new enclosing path for additions.

**Design fit:** reporting only.

### Failing test

```js
test('an added skip is located under the new test title',
  async t => {
    const before =
      "test('desktop approval', () => { " +
      'expect(saved).toBe(true) })'

    const after =
      "test('phone approval', () => { " +
      "test.skip(!isPhone(), 'phone only'); " +
      'expect(saved).toBe(true) })'

    const r = await repo(t, { [spec]: before })
    await r.commit({ [spec]: after })

    const out = await r.run(1, [
      /2 flags/,
      /Changed or removed.*desktop approval.*phone approval/,
      /Added \.skip.*phone approval/,
      /Test-change:/,
      ...inventory([2,3])
    ])

    assert.doesNotMatch(out, /Added \.skip.*desktop approval/)
  })
```

---

## 6. Low — the final escaping can still conceal a changed answer

A real assertion from `src/ui/words-r2.test.tsx`, line 57.

Before

```ts
expect(css).not.toMatch(/\.rk-till::after/)
```

After

```ts
expect(css).not.toMatch(/\.rk-till: :after/)
```

The changed expression no longer excludes the original CSS selector.

**Predicted result:** one correct flag, but identical displayed expressions before and after.

### Cause

The amended `snippet` preserves literal spaces. The final output transformation at 449–450 subsequently changes every `::` into `: :`.

That is indistinguishable from an actual colon, space, colon in the expected value.

### Reach

Grep found **nine matching assertion lines across five files**, including CSS selectors and expressions checking workflow output.

### Smallest fix

Use an unambiguous escaped representation for command-like sequences, including escaping the escape character itself when necessary. Preserve the existing protection against GitHub interpreting output as commands.

**Design fit:** reporting only.

### Failing test

```js
test('safe output distinguishes two colons from spaced colons',
  async t => {
    const before =
      String.raw`expect(css).not.toMatch(/\.rk-till::after/)`
    const after =
      String.raw`expect(css).not.toMatch(/\.rk-till: :after/)`

    const r = await repo(t, before)
    await r.commit(after)

    const out = await r.run(1, [
      /1 flag\b/,
      /Changed or removed/,
      ...inventory([1,1])
    ])

    const match = out.match(/was: (.*?) → now: ([^\r\n]+)/)
    assert.ok(match, out)
    assert.notEqual(match[1], match[2], out)
    assert.doesNotMatch(out, /::|##\[/)
  })
```

# 3. The statement comparison, line by line

| Lines | What I checked | Result |
|---|---|---|
| 118–120 | Function recognition and property names | Ordinary identifiers, quoted names and fixed template names are covered. |
| 123–128 | Transparent expression wrappers | The listed wrappers are removed repeatedly. |
| 131–140 | Which declarations own a new callback | The named modifier list excludes `test.step` and titled hooks. The former title exemption no longer affects statement comparison. |
| 143–152 | Separating imports and ordinary statements | Every ordinary top-level statement enters the ordered comparison. |
| 153–161 | Import keys | Running sources and type-only names are now distinct. A special name collision remains in the unused-shapes note below. |
| 166–171 | Statement representation | Position changes and ordinary spelling changes are deliberately ignored. The non-finite number distinction is vulnerable. |
| 172–180 | Nested lists and complete comparison keys | Separate slots preserve the positions of nested bodies, including empty bodies. |
| 186–195 | Recursive fit and ordered containment | The greedy match correctly determines whether an ordered fit exists, provided the statement representations are faithful. |
| 199–217 | Longest in-order reporting pairs | The pairing search and reconstruction agree. No ordinary statement can satisfy two old positions. |
| 219–232 | Successful containment | Added statements before, between and after the matched statements are inspected. Identical complete statements stop recursion correctly, subject to finding 1. |
| 234–254 | Failed containment and reporting | A paired shell change is flagged before descending. Unpaired old statements are flagged. The reporting shortcomings are findings 3 and 5. |
| 258–274 | Added jumps | Internal loop breaks, switch breaks, outer continues and labelled exits are distinguished. |
| 276–299 | Listed calls | The specified direct calls, wrapped calls and named local helpers are examined. |
| 303–319 | Local helper propagation | Default arguments now participate, and the fixed-point search terminates on cycles. |
| 357–377 | Imports and file removal | Ordinary removal, changes of source, aliases and type-only changes ask. Deduplication avoids asking twice for the same removed name and source. |

I did not find an ordinary reordered statement, removed assertion, changed condition, lost `await`, exchanged switch body or removed nested statement that passes through the matching algorithm when its parsed representation really differs.

The important distinction is that **the matching algorithm can be correct while its input has already lost the difference.** That is why finding 1 matters.

# 4. Reasons, counts and workflow

## What I found sound

- Complete committed-file equality replaces the previous transferable flag identities.
- A later change to the branch file invalidates an earlier reason.
- A later change to the live comparison file independently invalidates it.
- An exact restoration can use the earlier reason again, as specified by the amendment.
- Reasons inherited from the supplied base are excluded.
- A reason supplied at a later empty commit can cover the unchanged file.
- Repeating reasons cannot combine different file versions.
- A literal `<reason>` is rejected.
- The report retains the earlier reason and says which side changed.
- A missing live reference and a shallow history produce an unknown count.
- The trial date still applies when the count is unavailable.
- A complete pre-installation history can legitimately produce zero.
- The committed comparison refuses equal endpoints and missing common history.
- The three workflow steps remain report-only.
- The failure of the guard's own tests now explicitly warns readers against relying on the report.

I found no ordinary committed-history example where the two identical file versions yield different comparison results, apart from the distinction between a working file and a recorded deletion described above.

## Test claims

The revised tests address the earlier overstated titles. In particular, the former near-match test now claims only an incompatible earlier declaration, the timeout test isolates its second-position change, and the seeded real-file test describes its actual sample.

The added tests also cover the four combinations of changes to the branch and live files, the two matching ambiguities, first-position options, wrapped listed calls, default arguments, type-only imports and the actual Bash reporting commands.

The remaining gaps I would prioritise are the literal representation, recreated working files, lost contents of unpaired containers and incomplete workflow output.

## Shapes without current direct use

- **Low, second silent-change candidate.** `import * as view from './m'` → `import { ImportNamespaceSpecifier as view } from './m'` produces the same key at 158–160 because an internal specifier kind and an imported identifier share the same slot. There are 192 namespace import lines across 158 files, but zero uses of that exported identifier. Keep the specifier kind separate. Probe: `example('namespace and named imports differ', "import * as view from './m'", "import { ImportNamespaceSpecifier as view } from './m'", /Import changed or removed/)`.
- **Low.** Removing an empty `import type {} from './m'` creates no import entry at 156. Zero existing empty type-only imports found. This has no runtime consequence.
- **Low.** A wrapped function initializer such as `const desktopOnly = (() => test.skip(true)) as () => void` is missed by the definition search at 307 if a later addition calls it. No existing wrapped skip initializer found. Apply `peel` before testing the initializer.

None requires an additional adding-rule word.

# 5. Closing assessment

**Status:** Read-only review complete. Fourteen original examples are fixed. The workflow's failure-reporting weakness remains in a narrower form.

**Tidiness:** The removal of historical flag replay is a substantial simplification. The comparison, reason and reporting responsibilities remain reasonably separated. I would avoid introducing another matching mechanism.

**Changes:** None.

**Checks:** Read the full patch, all 544 implementation lines, the changed tests, test helpers, workflow reporting steps, both design documents, the fix order, both previous findings reports, the governing ruling and backlog entry. Searched the exported tests for the affected structures.

**Walk:** NONE. This is a review of checking machinery with no app interface change.

**Trial count:** Unknown. This export contains no live history from which to count.

**Rulings:** None this session.

**Not checked:** No tests or probes were executed, as instructed. I did not verify the installed parser's runtime representation, Git's behaviour on the proposed working-file recreation, actual GitHub execution, historical comparisons, branch counts, timings or the withheld builder's results.

**Final verdict — not ready.** Run finding 1 first. If it reproduces, an existing expected answer can still change without a flag after the single authorised fix round. That meets the agreed condition for dropping this design and bringing back the smaller guard. The other findings should remain separately recorded regardless of that decision.