I read an exported copy of one commit, without pictures or original history. The handoff’s job blocks and the builder’s reports were withheld. I wrote none of this. I read the two previous readers’ reports as requested. The original revision and export preparation time were not supplied.

> # A blind read of the test guard's one fix round (his D4302). READ-ONLY.

> Last line of the brief: fix round, reader two.

# Verdict — not ready

**I found a candidate that meets the owner's stopping condition.** An existing assertion can be changed so that it accepts the very result it previously rejected, while the guard can represent both versions identically.

I also found a deletion reason that can remain valid after the file has been restored locally, a reporting gap that conceals a removed assertion, and weaknesses in the trial count and workflow fallback.

All 15 earlier examples appear fixed on inspection.

**These are static findings.** I ran no test suite or reproduction probe. The host must run the probes before counting them or applying the owner's stopping condition.

## 1. Disposition of the earlier findings

Line numbers below refer to the amended guard unless marked otherwise.

### Reader one

| # | Finding | Disposition | Evidence |
|---|---|---|---|
| 1 | Options replacing a title switch off an existing test | **Fixed** | 169–178 retain the complete argument list. Tests 729–742 and 864–883. |
| 2 | A reason moves between tests losing identical assertions | **Fixed** | 430–436 require the same file version and live version. Test 744–770. |
| 3 | A reason for returning after checks covers returning before them | **Fixed** | 433–436 reject the changed file. Test 772–789. |
| 4 | An earlier similar test hides a skip in the existing test | **Fixed** | 169–178 retain titles, so 187 cannot accept the differently titled substitute. Both directions tested at 791–823. |
| 5 | A running import becomes an erased import | **Fixed** | 155–160 retain the running source and distinguish type-only names. Tests 649–661 and 825–829. |
| 6 | Short history produces a false count | **Fixed** | 461 and 475–478 give an unknown count while allowing the comparison. Tests 831–849 and 967–994. This follows the settled answer. |
| 7 | Different numbers of spaces print identically | **Fixed** | 344–354 preserve literal spaces. Tests 851–862 and 996–1001. A separate display collision remains below. |

### Reader two

| # | Finding | Disposition | Evidence |
|---|---|---|---|
| 1 | An options object is mistaken for a title | **Fixed** | 169–178. Tests 601, 729 and 864. |
| 2 | A reason follows a skip into another test | **Fixed** | 430–436. Test 885–918. |
| 3 | TypeScript syntax conceals a listed call | **Fixed** | 123–127 and 289–293 remove the expression wrappers before checking the call. Tests 632–635 and 920–926. |
| 4 | A helper's default argument conceals a skip | **Fixed** | 306–316 inspect parameters and bodies. Tests 646–648 and 928–944. |
| 5 | A new test displaces an intact test | **Fixed** | 169–178 and 187 retain the different titles. Tests 811–823 and 946–950. |
| 6 | Missing or shallow live history produces a number | **Fixed** | 460–461 and 475–478. Tests 952–994. A distinct reference-selection problem remains below. |
| 7 | A guard that cannot start leaves no warning | **Fixed** | Workflow 140–145 and 151–159. Tests 695–727 run the commands under Bash. An incomplete report beginning with the expected words remains a gap. |
| 8 | Different expected spacing prints identically | **Fixed** | 344–354. Tests 662–666 and 996–1001. |

I have marked the concrete earlier failures separately from neighbouring failures. I found no evidence that restoring any of the old rules would improve the result.

## 2. New findings

| Rank | Finding | Consequence |
|---|---|---|
| **High** | An existing expected value can change without a flag | Potential stopping condition |
| **Medium** | A restored working file can inherit a deletion reason | A different change is described as covered |
| **Medium** | A removed assertion can disappear from the report | Readers cannot see the loss they are judging |
| **Medium** | A partial workflow report can suppress the fallback | No comparison, warning or summary |
| **Low** | A similarly named reference can supply a false trial count | The wrong history is counted |
| **Low** | Escaping the report can make different answers identical | The displayed evidence is misleading |

### Reproduction instructions for the host

Use a separate test file alongside the guard's existing tests. Copy lines 1–104 of the existing test file, followed by lines 675–694 for the workflow helper, then append the probes below.

Do not copy the existing suite's completion assertion. It deliberately requires 196 cases.

Each probe uses the existing public-command helpers and temporary repositories. Run each independently before accepting it.

### 2.1 High — an existing expected answer can change without a flag

**Question 2. This is the deciding probe.**

The project contains this assertion in `src/ui/barfree.test.tsx`, line 225.

Before

```ts
expect(AIRKEY).not.toBe(null)
```

After

```ts
expect(AIRKEY).not.toBe(1e400)
```

The original assertion rejects a missing value. The replacement accepts a missing value because the number evaluates to positive infinity.

The assertion itself was edited. There is no added statement, renamed test, repeated block or imported helper involved.

**Predicted guard result:** zero flags.

**Cause.** Lines 169–178 discard literal spelling and use `JSON.stringify` to construct the comparison.

Oxc represents both numeric and null literals as `Literal` nodes in its ESTree output. The numeric base is omitted. [Oxc literal representation](https://docs.rs/oxc_ast/latest/src/oxc_ast/ast/literal.rs.html)

JavaScript serialises positive infinity and `null` identically. [JavaScript JSON serialization](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)

Once the spelling is discarded, the two literal representations can become identical. Lines 179 and 187 then accept the entire statement as unchanged.

The host must establish the precise representation returned by this project's locked parser. If that parser rejects the number or preserves another distinguishing field, this probe is disproved.

**Reach.** Grep found 12 negative null assertions in seven source test files, belonging to nine distinct tests. There are also 519 assertion lines ending in `.toBe(null)` across 111 source test files. No existing assertion uses the overflow spelling.

The existing negative assertions include checks on refused account changes and deletion, stored information and whether a window opened.

**Smallest technical fix.** Preserve a distinct representation for non-finite numeric literals before serialisation. If the parser has already converted the value to `null`, retain its numeric spelling specifically where the spelling distinguishes it from an actual null literal.

**Design fit.** This requires no new exception or adding-rule word. It is nevertheless a change to something that stood which passes silently if reproduced. The owner's stopping condition applies independently of how small the repair would be.

```js
test('a negative null assertion cannot become a comparison with infinity',
  async t => {
    const before = 'expect(AIRKEY).not.toBe(null)'
    const after = 'expect(AIRKEY).not.toBe(1e400)'

    assert.equal(1e400, Infinity)
    assert.equal(Object.is(null, null), true)
    assert.equal(Object.is(null, 1e400), false)

    const r = await repo(t, it(before))
    await r.commit(it(after))

    await r.run(1, [
      /1 flag\b/,
      /Changed or removed/,
      /was: .*not\.toBe\(null\)/,
      /now: .*not\.toBe\(1e400\)/,
      /Test-change: src\/example.test.ts/,
      ...inventory([2,2])
    ])
  })
```

Run this second probe to establish the cause independently of the command's exit status.

```js
test('literal comparison distinguishes overflow from null',
  async () => {
    const { parseSync } = await import('rolldown/experimental')

    function representation(source) {
      const { program, errors } = parseSync(file, source)
      assert.deepEqual(errors, [])

      const literal =
        program.body[0].expression.arguments[0]

      return JSON.stringify(literal, function (key, value) {
        if (key === 'start' || key === 'end' ||
            key === 'raw' && this.type === 'Literal') return
        if (typeof value === 'bigint') return String(value)
        return value
      })
    }

    assert.notEqual(
      representation('check(null)'),
      representation('check(1e400)')
    )
  })
```

The first probe decides whether the production guard misses the edit. The second explains why.

### 2.2 Medium — a deletion reason can cover a file restored in the working copy

**Question 3.**

Before

```ts
it('counts', () => { expect(score).toBe(42) })
```

The author deletes the file in a commit and explains the deletion.

```text
Test-change: src/example.test.ts — Duplicate coverage removed
```

The author subsequently recreates the file locally, without staging it.

```ts
it('counts', () => { expect(score).toBe(41) })
```

The current working file exists and contains a changed assertion.

**Predicted result:** the guard reports a covered deletion, counts no head file and returns success.

**Cause.**

- Lines 78–92 take Git's tracked comparison as the complete description of the working copy.
- A file removed from the index and subsequently recreated can be untracked.
- Line 92 consequently omits the working version entirely.
- Lines 98–99 never examine that path on disk.
- Lines 496 and 433–436 then see an absent file at both the reason commit and the reported head.

The new distinction between `null` for a working file and `undefined` for a deletion is sound only after actual absence has been established.

Git's tracked comparison and its reporting of untracked files are separate operations. [Git diff](https://git-scm.com/docs/git-diff), [Git status](https://git-scm.com/docs/git-status).

**Reach.** The guard has one new deletion-coverage test at 562–568. It keeps the file absent throughout. The uncommitted-answer test at 324–330 keeps the path tracked throughout. Neither exercises their combination. This route applies to any of the 1,153 source test files found by grep.

This affects local checking with `--worktree`. A committed recreation follows the ordinary committed comparison.

**Smallest fix.** For a deletion in a working comparison, establish whether the old path actually exists. Read an existing regular file as the working version. Refuse an unreadable or non-regular replacement. Only genuine absence qualifies for deletion coverage.

**Design fit.** Inside the amendment. No additional exception or vocabulary.

```js
test('a deletion reason expires when the file is recreated unstaged',
  async t => {
    const before = it('expect(score).toBe(42)')
    const restored = it('expect(score).toBe(41)')
    const r = await repo(t, before)

    await r.commit(
      { [file]: null },
      'drop\n\nTest-change: ' + file +
      ' — Duplicate coverage removed'
    )

    await r.run(0, [
      /Covered.*File deleted/,
      ...inventory([2,0], 1,0)
    ], ['--worktree'])

    r.write(restored)

    assert.equal(
      readFileSync(join(r.dir, file), 'utf8'),
      restored
    )
    assert.equal(
      await r.git('ls-files', '--others',
        '--exclude-standard', '--', file),
      file
    )

    const out = await r.run(1, [
      /Needs a reason.*Changed or removed/,
      /42.*41/,
      /Duplicate coverage removed/,
      /Test-change: src\/example.test.ts/,
      ...inventory([2,2])
    ], ['--worktree'])

    assert.doesNotMatch(out, /Covered|File deleted/)
  })
```

### 2.3 Medium — a removed check is flagged at the outer level but never shown

The following is based on the real test at `src/undo/derive.test.ts`, lines 17–28.

Before

```ts
it('reads the week from every scheduler-week key shape', () => {
  expect(weekOf('days', 'W12#3')).toBe('W12')
  expect(weekOf('sched.book', 'W12#3')).toBe('W12')
  expect(weekOf('sched.mutes', 'W12#3')).toBe('W12')
  expect(weekOf('sched.week', 'W12')).toBe('W12')
  expect(weekOf('sched.issuance', 'W12:2026-01-05#1~0')).toBe('W12')
  expect(weekOf('sched.retraction', 'W12:2026-01-05#1~0')).toBe('W12')
  expect(weekOf('weekstash', 'W09')).toBe('W09')
  expect(weekOf('weekstash', 'W09#4')).toBe('W09')
  expect(weekOf('weekstash', 'W09:is:2026-01-05#1~0')).toBe('W09')
  expect(weekOf('inputs', 'i1')).toBeNull()
})
```

After

```ts
if (enabled) {
  it('reads the week from every scheduler-week key shape', () => {
    expect(weekOf('days', 'W12#3')).toBe('W12')
    expect(weekOf('sched.book', 'W12#3')).toBe('W12')
    expect(weekOf('sched.mutes', 'W12#3')).toBe('W12')
    expect(weekOf('sched.week', 'W12')).toBe('W12')
    expect(weekOf('sched.issuance', 'W12:2026-01-05#1~0')).toBe('W12')
    expect(weekOf('sched.retraction', 'W12:2026-01-05#1~0')).toBe('W12')
    expect(weekOf('weekstash', 'W09')).toBe('W09')
    expect(weekOf('weekstash', 'W09#4')).toBe('W09')
    expect(weekOf('weekstash', 'W09:is:2026-01-05#1~0')).toBe('W09')
  })
}
```

Two things changed. The test became conditional and its final assertion disappeared.

**Predicted result:** the guard asks for a reason but shows only the beginning of both versions. The report contains no mention of the lost `inputs` assertion.

**Cause.** The new fourth pairing at 252–253 requires identical statement kinds and equal body counts. An expression changed to an `if` does not qualify. Lines 246–248 pass the whole old statement to `lost`. Lines 324–330 retain only the first differing region, which begins at the new condition.

Tests 619–622 deliberately retain this treatment of unmatched containers. Their bodies are short enough that nothing is hidden.

**Reach.** A narrow multiline grep found 43 tests across 36 source files containing at least seven consecutive assertion lines immediately inside an ordinary test. This is a lower bound on long bodies exposed to clipping. The example above has ten.

**Smallest fix.** Keep the conservative matching decision. For an unmatched container, make the full old and replacement statements available in the job summary, with the short excerpt retained for the log. Alternatively list the old nested checks separately when clipping would hide them.

This does not require determining which new conditional statement corresponds to which old test.

**Design fit.** A reporting repair within the design. The guard has already asked for a reason. This is separate from a silent pass.

```js
test('wrapping a long test cannot hide its final lost assertion',
  async t => {
    const path = 'src/undo/derive.test.ts'
    const source = readFileSync(join(application, path), 'utf8')
      .replaceAll('\r', '')

    const start = source.indexOf(
      "it('reads the week from every scheduler-week key shape'"
    )
    assert.ok(start >= 0)

    const end = source.indexOf('\n  })', start)
    assert.ok(end > start)

    const before = source.slice(start, end + 5)
    const lost = "expect(weekOf('inputs', 'i1')).toBeNull()"

    assert.equal(before.split(lost).length, 2)
    assert.ok(before.indexOf(lost) > 160)

    const after = 'if (enabled) {\n' +
      before.replace(lost, '') + '\n}'

    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })

    const summary = join(r.dir, 'summary')
    const out = await r.run(1, [
      /Changed or removed/,
      /if \(enabled\)/,
      /Test-change: src\/undo\/derive.test.ts/
    ], [], {
      TESTGUARD_BASE: r.base,
      GITHUB_STEP_SUMMARY: summary
    })

    const body = readFileSync(summary, 'utf8')
    assert.ok(
      out.includes(lost) || body.includes(lost),
      'The reader must be shown the removed assertion'
    )
  })
```

### 2.4 Medium — a partial workflow report can suppress the fallback

Before, the guard completes its comparison and prints the result.

```js
const result = main(values)
print([...trial, ...result.lines])
```

After, simulate an initial message followed by a startup failure.

```js
console.log('Test guard starting')
process.exit(7)
```

**Predicted result:** the step exits 7 without a guard warning or summary. The workflow permits that step to fail.

**Cause.** Workflow line 154 accepts any output line beginning with `Test guard`. It does not establish that the line contains a completed comparison or an explicit comparison failure.

The same weakness exists if a partial implementation prints an introductory message and exits successfully.

The new startup tests cover missing code, invalid syntax, silence and silent failure. All four produce no matching introductory line, so they cannot distinguish this case.

I found no current introductory print in the guard. This is a weakness in the new fallback's guarantee, rather than evidence that today's normal command prints that message.

**Reach.** One workflow reporting step. Four new no-report fixtures at 695–701, none exercising a partial report. The condition applies independently of the contents of a test file.

**Smallest fix.** Require a completed report headed by the exact count format and both inventories, or the explicit uncheckable result. Otherwise issue the independent fallback warning and summary. Preserve a non-zero exit status.

The fallback should say that no complete report was received. The step cannot establish whether the underlying comparison started.

**Design fit.** Inside the workflow amendment.

```js
test('a startup message cannot substitute for a completed guard report',
  async t => {
    const r = await repo(t, {
      [guard]:
        "console.log('Test guard starting')\n" +
        "process.exit(7)\n"
    })

    const result = await step(
      t, r, report, 7,
      /::warning::.*(could not|cannot|incomplete|no report)/i
    )

    assert.match(
      result.summary,
      /test guard.*(could not|cannot|incomplete|no report)/i
    )
  })

test('a startup message followed by success cannot certify a comparison',
  async t => {
    const r = await repo(t, {
      [guard]: "console.log('Test guard starting')\n"
    })

    const result = await step(
      t, r, report, 2,
      /::warning::.*(could not|cannot|incomplete|no report)/i
    )

    assert.match(
      result.summary,
      /test guard.*(could not|cannot|incomplete|no report)/i
    )
  })
```

### 2.5 Low — a similarly named reference can produce a false trial count

Before, the repository has the exact live reference.

```text
refs/remotes/origin/main
```

After, the exact reference is absent. The only similarly named reference is:

```text
refs/remotes/origin/main/archive
```

That other history contains the guard installation followed by one existing-test edit.

```ts
// Before
it('counts', () => { expect(score).toBe(42) })

// After
it('counts', () => { expect(score).toBe(41) })
```

**Predicted result:** the guard prints a trial count of one, although the live reference is unavailable.

**Cause.** At line 460, the argument to `for-each-ref` is a pattern. Git also matches a literal prefix ending at a slash. [Git reference matching](https://git-scm.com/docs/git-for-each-ref)

Line 461 checks for an empty result, so a solitary descendant reference is accepted.

This problem is unlikely in the ordinary GitHub checkout, where the actual live branch exists. It is relevant to the explicit missing-history promise.

**Reach.** The existing tests create the exact remote reference or leave it absent. Grep found no descendant-reference fixture.

**Smallest fix.** Resolve the exact full reference using `git show-ref --verify --hash refs/remotes/origin/main` or an equivalent exact lookup. Distinguish absence from a failed history read.

**Design fit.** Inside the amendment. No additional matching rule.

```js
test('a descendant reference cannot stand in for the live branch',
  async t => {
    const r = await repo(t, {
      [guard]: '',
      [file]: it()
    })

    await r.commit(it('expect(score).toBe(41)'))
    await r.git(
      'update-ref',
      'refs/remotes/origin/main/archive',
      'HEAD'
    )

    const out = await r.run(1, [
      /Changed or removed/,
      /Trial count unknown/i,
      ...inventory([2,2])
    ], ['--base', 'HEAD^'], {
      TESTGUARD_TODAY: '2026-12-26'
    })

    assert.doesNotMatch(out, /Trial: \d/)
  })
```

### 2.6 Low — report escaping can erase a changed answer

The original assertion comes from `src/ui/words-r2.test.tsx`, line 57.

Before

```ts
expect(css).not.toMatch(/\.rk-till::after/)
```

After

```ts
expect(css).not.toMatch(/\.rk-till: :after/)
```

The replacement would allow the original unwanted CSS selector.

**Predicted result:** a flag is produced, but both sides of the report show the replacement spelling.

**Cause.** The new literal preservation at 344–354 works. The later safety conversion at 449–450 turns `::` into `: :`. The second spelling already contains that space.

The existing escaping test at 301–306 proves the potentially active text disappears. It does not prove different answers remain distinguishable.

**Reach.** A narrow grep found six assertion lines with double colons in their expected values across three source test files. Four are in the same test as the example. Other assertions inspect selectors containing double colons through helper calls.

**Smallest fix.** Keep the workflow-command protection. Display an unambiguous escaped representation of the differing text, escaping the escape character itself as necessary. Another small option is to add an explicit character-code difference when distinct excerpts become identical after safety conversion.

**Design fit.** Inside the reporting design. No new exception.

```js
test('workflow-safe output keeps different CSS answers distinguishable',
  async t => {
    const before = String.raw`expect(css).not.toMatch(/\.rk-till::after/)`
    const after = String.raw`expect(css).not.toMatch(/\.rk-till: :after/)`
    const r = await repo(t, before)

    await r.commit(after)

    const summary = join(r.dir, 'summary')
    const out = await r.run(1, [
      /1 flag\b/,
      /Changed or removed/,
      ...inventory([1,1])
    ], [], {
      TESTGUARD_BASE: r.base,
      GITHUB_STEP_SUMMARY: summary
    })

    for (const text of [out, readFileSync(summary, 'utf8')]) {
      const pair = text.match(/was: (.*?) → now: ([^\r\n]+)/)
      assert.ok(pair, text)
      assert.notEqual(pair[1], pair[2], text)
      assert.doesNotMatch(text, /::|##\[/)
    }
  })
```

## 3. Detailed review of the amended reporting path

### Reasons and live merges

The principal redesign is sound for ordinary committed histories.

| Situation | Reading |
|---|---|
| Reason followed by unrelated notes | Remains valid |
| Reason followed by another change to the file | Expires |
| Both file versions restored exactly | Valid again, as the amendment specifies |
| Two stale reasons for different versions | Cannot combine |
| A reason inherited solely from live | Excluded by 410 |
| A reason given on the merge itself | Included |
| Merge changes neither version | Remains valid |
| Merge changes only the branch file | Expires |
| Merge changes only the live file | Expires |
| Merge changes both | Expires |
| Earlier reason expires and a fresh one follows | Fresh reason covers the current comparison, old reason remains visible |
| Explained deletion, file remains absent | Remains valid |
| Explained deletion, working file recreated unstaged | Finding 2.2 |

The `contentAt` lookup at 403–406 uses literal paths and retrieves the object identifier before the path text. Ordinary filenames containing spaces do not disturb that extraction.

I found no transfer of a reason between two different **committed** file versions through the merge cases specified in the order.

### Statement reporting

The added fourth pairing is correctly subordinate to the three existing passes. It asks about the changed enclosing statement before descending into its bodies.

The changed title plus changed answer, altered table plus answer, and long body plus changed timeout are well chosen examples. The decision path still uses ordered containment independently of reporting.

The remaining limitation is what happens outside that pairing, detailed in finding 2.3.

### Trial count and main command

I found the following sound by inspection.

- Missing and shallow history return an unknown count in the ordinary cases.
- The date can end the trial even when the count is unknown.
- The date comparison and count threshold are inclusive.
- History follows the live branch's first parents.
- A new file alone does not count.
- Deletions and the old side of a move count.
- Multiple qualifying files in one change count once.
- Comparison failure cannot reach the ordinary zero-flag result through the main exception handler.
- A covered change remains visible and still produces the GitHub warning.
- A committed comparison whose common base equals the head is refused.

The reference-selection exception is finding 2.5.

### Workflow

The three trial steps remain report-only. Their conditions allow reporting after earlier failures unless cancelled. The manual comparison arrangements and distinct cancellation groups remain intact.

The new self-test failure warning is useful. The reporting command preserves an ordinary guard failure's exit status. Its test for whether a report arrived is too broad, as described in finding 2.4.

There is no separate operational exception needed for pull request 826 while every change is report-only. That exception still needs to be handled when blocking begins, if the batch remains open.

## 4. Do the changed tests prove their titles?

Most of the earlier overclaims have been corrected. The changed tests also make substantially better use of the actual output.

| Test group | Assessment |
|---|---|
| Changed title and first-position options | Directly exercises the previous failure |
| Different tests losing identical assertions | Exercises the original collision |
| Moving a return | Checks both the covered original and the later refusal |
| Similar new test before an existing test | Both directions exercised |
| Thirteen plain calls | Individually checks every displayed call |
| TypeScript wrappers | Eleven forms exercised, with the old separate reproduction retained |
| Default arguments | Both a named declaration and an arrow function exercised |
| Type-only imports | Covers names, running sources, combining imports and ordinary removal |
| Merge after a reason | Strong four-way fixture, independently verifies which file versions changed |
| Duplicate titles and blocks | Checks a real lost assertion and ordered extensions |
| Trial history | Both an incomplete readable history and an unavailable live reference exercised |
| Startup and self-test failures | Executes the extracted Bash commands, including exit status and summary |
| Seeded real-file sample | The revised title accurately limits the claim to one pair in each of twelve files |
| Dispatch and cancellation | The revised title accurately says that the workflow names the relevant settings |
| Removing the trial constant | The revised title accurately limits the claim to a script copy |
| Earlier reader fixtures | Removing the default `editCase` expectations makes the previously vague cases more specific |

Four qualifications remain.

1. **The deletion test never recreates the file.** It establishes continued coverage during continued absence.
2. **The workflow tests never receive a partial report.** A guard printing only the introductory words has different behaviour from silence.
3. **The unmatched-body tests use short bodies.** They cannot establish that clipped reports retain the evidence of every loss.
4. **The merge fixture's “both” wording check is weaker than its setup.** Lines 590–591 accept the phrase about the live copy even in the case where both copies changed. The independent object comparisons are valuable, but the test would still accept an incomplete explanation of why the reason expired.

The completion assertion at line 107 requires 196 distinct cases to reach a successfully checked command. I did not execute it or independently establish a passing count.

## 5. Recommendation to the host

1. Run finding 2.1 first, including its parser-level explanation.
2. If the production command reports zero flags for that changed assertion, apply the owner's stopping condition. Stop this design and return with the smaller proposal covering deleted tests, switched-off tests and changed answers.
3. Run the reporting and reason probes separately. Their results remain useful whichever design is retained.
4. If the deciding probe is disproved, reassess the remaining findings against the one-round limit before claiming readiness.

**Unused shapes.** Grep found no imported names literally called `ImportDefaultSpecifier` or `ImportNamespaceSpecifier`. At 158–160 such a named import can share an identity with a default or namespace import. Include the specifier kind separately if retaining this comparison.

## 6. Closing checks

**Checked and found sound:** The earlier 15 concrete cases on inspection, ordinary recursive statement comparison, the amended committed-file reason rule, all four requested live-merge combinations, ordinary trial thresholds, and the normal workflow warning paths.

**Tidiness:** Removing the earlier reason replay and its caches simplifies the implementation materially. The separation between deciding a change and displaying it is worth retaining. File existence and the displayed evidence each need a single consistent interpretation.

**Changes:** None. Read-only throughout.

**Walk:** NONE. No application screen is affected.

**Rulings:** None this session.

**Trial count:** Unknown. The export contains no live history from which to establish it.

**Not checked:** No suite, guard command, parser probe or workflow command was run. I did not verify historical comparisons, actual GitHub execution, timings, live branch inventories or the builder's withheld results. The host must reproduce each proposed failure before accepting it.

**Final verdict — not ready.** The original examples appear repaired, but the changed-answer probe could establish exactly the failure the owner said should end this design. The remaining reporting and working-copy gaps also prevent an unconditional recommendation to proceed.