Model: GPT-6 Astra. Read of an exported copy of commit **00292d59d**, fix round, blind to the other reader, the earlier readers’ reports and the builders’ logs.

**Eight findings.** This was a static, read-only review: no tests ran and no files changed. The results below are predictions from tracing the code, pending the host’s reproduction.

**1. [P1] Executable skips disappear inside JSX and template literals.**

In [held-by-tests.mjs](D:/raptor-work/a279/read3/raptor-port/scripts/held-by-tests.mjs:109), the lexer reads embedded expressions to find their ending, but discards their tokens. These inputs therefore read `held`, although the test skips:

```tsx
it('held', ctx => {
  const el = <div data-x={(ctx.skip(), 'x')} />;
  expect(1).toBe(2);
});
```

```js
it('held', ctx => {
  const text = `${ctx.skip()}`;
  expect(1).toBe(2);
});
```

Expected: `skipped`. Predicted current result: `held`.

Fix:
1. Retain executable expressions from JSX attributes, JSX children and template substitutions.
2. Associate those expressions with their enclosing execution scope.
3. Add both inputs to the self-test, asserting `skipped`; retain the existing tests proving that ordinary JSX text and string contents do not become code.

**2. [P1] Real skips are lost through ordinary hook syntax and helper calls.**

Three independent inputs expose this in the resolver at lines 419–450:

```js
test.beforeEach(() => {
  const ready = true
  test.skip()
});
test('held', async () => {});
```

```js
function gate() { return test.skip(); }
test('held', async () => { gate(); });
```

```js
function a() { test.skip(); }
function b() { a(); }
function c() { b(); }
test('held', async () => { c(); });
```

All should be `skipped`; all trace to `held`.

The first two are discarded because the token immediately before `test.skip` is neither accepted punctuation nor one of the few accepted words. The third exhausts the three-pass limit with the test’s skip still waiting to be processed.

Fix:
1. Resolve execution scope independently of the preceding token, including semicolon-free statements and `return` expressions.
2. Follow helper calls until no new reachable calls remain, with a visited set to stop cycles.
3. Never discard unresolved work as though it proved `held`.
4. Add all three exact inputs as assertions of `skipped`.

**3. [P1] A declaration that never registers a test still counts as held.**

The declaration scanner, particularly lines 350–362, does not check whether the declaration executes:

```js
function neverCalled() {
  it('held', () => {});
}
```

```js
if (process.env.RUN_HELD) {
  it('held', () => {});
}
```

Predicted result: `held` for both. The first registers nothing; the second registers a test only conditionally.

Fix:
1. Track the execution context of declarations as well as skips.
2. Treat an uncalled function’s declaration as absent from the registered tests.
3. Treat registration behind an unresolved condition as `conditional`.
4. Add assertions of `missing` and `conditional`, respectively. Include `if (false)` as a case that must never return `held`.

**4. [P1] Playwright’s expected-failure annotation is ignored.**

At line 242, the recognized modifiers include Vitest’s `fails`, but not Playwright’s `fail`. This input reads `held`:

```js
test('held', async () => {
  test.fail();
  expect(1).toBe(2);
});
```

Expected: `inverted`. Predicted current result: `held`.

Fix:
1. Recognize Playwright’s runtime `test.fail()` and conditional overload.
2. Propagate it through the same test, hook, describe and helper scopes as other runtime annotations.
3. Assert `inverted` for the input above, `held` for `test.fail(false)`, and `conditional` for an unresolved condition.
4. Verify that `checkRegister` rejects these results through the document check.

**5. [P1] Removing the opening pipes silently removes register coverage.**

At line 73, every line not starting with `|` is ignored. This is a valid Markdown table:

```markdown
Claim | Test file | Title
--- | --- | ---
a claim | `src/x.test.ts` | `gone`
```

Expected: one parsed row, followed by a missing-file or missing-title failure. Predicted current result: `parseRegister` returns `[]`; the register check passes.

This directly contradicts the new introduction’s promise that a row naming a test file in another shape fails.

Fix:
1. Recognize table rows with optional outer pipes.
2. Either parse this row normally or reject it explicitly.
3. Add a self-test asserting one parsed row.
4. Add a document-check scenario containing this table and a real file without the named title; require the missing-title diagnostic.

**6. [P2] Unreachable skips and shadowed helpers reject live tests.**

The resolver’s initial “inside a test’s token span” check at line 419 treats these as executed skips:

```js
test('held', async () => {
  const unused = () => test.skip();
  expect(1).toBe(1);
});
```

```js
test('held', async () => {
  expect(1).toBe(1);
  return;
  test.skip();
});
```

The helper-name search also confuses different bindings:

```js
function gate() { test.skip(); }
test('held', async () => {
  const gate = () => {};
  gate();
  expect(1).toBe(1);
});
```

Expected: `held` for all three. Predicted current result: `skipped`.

A helper with a provably untaken branch has the same problem:

```js
function gate() { if (false) test.skip(); }
test('held', async () => { gate(); });
```

Fix:
1. Resolve nested function ownership before assigning a skip to its surrounding test.
2. Follow calls to the actual binding, respecting local shadowing.
3. Ignore provably unreachable statements; classify unresolved branch-dependent skips as `conditional`.
4. Add all four inputs as assertions of `held`.

The self-test at [held-by-tests.test.mjs:146](D:/raptor-work/a279/read3/raptor-port/scripts/held-by-tests.test.mjs:146) also pins a conditional hook skip as `skipped`. Its `if (slow)` case should assert `conditional`, alongside literal-false and literal-true cases.

**7. [P2] The revised mixed-bar test still does not hold its visual claim.**

Case: “D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown,” in [insights-mix.test.tsx:49](D:/raptor-work/a279/read3/raptor-port/src/ui/insights-mix.test.tsx:49).

D512 requires visible blue/red portions. The unequal split and exact count ordering strengthen the test, but its assertions still inspect only markup and inline widths.

Exact break in [21-insights.css:10](D:/raptor-work/a279/read3/raptor-port/src/ui/scheduler/21-insights.css:10):

```css
/* before */
.mix-blue{background:#468ee6}

/* after */
.mix-blue{background:#468ee6;visibility:hidden}
```

Predicted result: this test still passes while its blue portion is invisible. Swapping the blue and red background colours also passes. The file’s new comment acknowledges the limitation, but the title retains the visual claim, and the browser patch adds no corresponding mixed-bar case.

Host command, from `raptor-port` in a writable scratch copy:

```powershell
npx vitest run src/ui/insights-mix.test.tsx -t "a mixed bar draws"
```

Fix:
1. Keep this unit test, naming its claim as generated markup.
2. Add a browser case with the same two-blue/one-red fixture.
3. Assert both segments are visible, have positive rectangles, have the expected computed colours, and occupy approximately two-thirds and one-third of the rendered bar.
4. Assert the visible counts beside them are `2`, `1`, and total `3`.
5. Prove the browser case fails separately for hiding a segment, swapping colours and swapping proportions.

**8. [P2] The replacement squadron guard permits the wrong squadron’s week.**

Case: “D521 D522 — blue/red tracking is each squadron’s own … and Insights follows the squadron in view,” in [msq-b5-role-undo.test.ts:57](D:/raptor-work/a279/read3/raptor-port/src/state/msq-b5-role-undo.test.ts:57).

The removed assertion identified 149’s data. Its replacements prove only that the view says 149 and the nonempty flying list differs from `[['bane', 2]]`. Many incorrect weeks satisfy that.

Exact break in [weeks-data.ts:147](D:/raptor-work/a279/read3/raptor-port/src/engine/weeks-data.ts:147), within the `u149` return:

```ts
// before
seedRids(week149Days(),v,'r9s')

// after
seedRids(JSON.parse(WEEK1_DAYS_SNAP),v,'r9s')
```

This generates 142’s ordinary seed week for 149. The setting still switches correctly, the list is nonempty and differs from the test’s custom 142 list, and its flyers receive or lose `roleMix` normally. The revised assertions therefore permit it; the removed `fal9` assertion would reject it.

This concerns wrongly generated new data, not an old stored-data migration.

Host command:

```powershell
npx vitest run src/state/msq-b5-role-undo.test.ts -t "D521 D522"
```

Fix without reinstating a dependency on one demo callsign: retain the nonempty guard and verify the fixture’s flyers belong to 149 on its dates:

```ts
const { homeOn } = await import('../state/units')
expect(
  off149.flyers.every((p: any) => homeOn(p.id, '2026-07-13') === 'u149'),
  "149's fixture contributes only its own flyers",
).toBe(true)
```

A stronger version supplies two explicitly owned weeks before boot and asserts each exact result.

**Exact host probes for findings 1–6**

From the exported copy’s `raptor-port` directory, this command tests the checker without editing any repository file. Each assertion states the required result:

```powershell
@'
import test from 'node:test';
import assert from 'node:assert/strict';
import { findTitle, parseRegister } from './scripts/held-by-tests.mjs';

const cases = [
  ['JSX expression', "it('held', ctx => { const el = <div data-x={(ctx.skip(), 'x')} />; expect(1).toBe(2); });", 'skipped'],
  ['template substitution', "it('held', ctx => { const text = `${ctx.skip()}`; expect(1).toBe(2); });", 'skipped'],
  ['semicolon-free hook', "test.beforeEach(() => {\nconst ready = true\ntest.skip()\n}); test('held', async () => {});", 'skipped'],
  ['returned skip', "function gate() { return test.skip(); } test('held', async () => { gate(); });", 'skipped'],
  ['three helpers', "function a(){test.skip();} function b(){a();} function c(){b();} test('held',async()=>{c();});", 'skipped'],
  ['uncalled registration', "function neverCalled(){it('held',()=>{});}", 'missing'],
  ['conditional registration', "if(process.env.RUN_HELD){it('held',()=>{});}", 'conditional'],
  ['Playwright inversion', "test('held',async()=>{test.fail();expect(1).toBe(2);});", 'inverted'],
  ['unused nested helper', "test('held',async()=>{const unused=()=>test.skip();expect(1).toBe(1);});", 'held'],
  ['after return', "test('held',async()=>{expect(1).toBe(1);return;test.skip();});", 'held'],
  ['shadowed helper', "function gate(){test.skip();} test('held',async()=>{const gate=()=>{};gate();expect(1).toBe(1);});", 'held'],
  ['untaken helper branch', "function gate(){if(false)test.skip();} test('held',async()=>{gate();});", 'held'],
];

for (const [name, source, expected] of cases) {
  test(name, () => assert.equal(findTitle(source, 'held'), expected));
}

test('table without outer pipes remains checked', () => {
  const rows = parseRegister(
    'Claim | Test file | Title\n--- | --- | ---\na claim | `src/x.test.ts` | `gone`\n'
  );
  assert.equal(rows.length, 1);
});
'@ | node --input-type=module
```

**Document-check wiring**

I found no wiring defect:

- `checkRegister` produces failures for all four non-`held` states.
- `structure()` includes those failures.
- Both ordinary `npm run docsize` and the hook’s `--inventory` route reach `structure()`.
- The final failure path exits nonzero.
- The new missing-title scenario checks both failure status and the specific diagnostic. The live-title counterpart prevents an always-failing substitute from passing.

Exact mutation for the host: in [docsize.mjs:1116](D:/raptor-work/a279/read3/raptor-port/scripts/docsize.mjs:1116), replace:

```js
...checkRegister({ registerPath: join(ROOT, 'docs/held-by-tests.md'), root: ROOT })
```

with:

```js
...[]
```

Then run:

```powershell
node scripts/docsize-selftest.mjs
```

Expected: the new missing-title scenario fails. Restore the call and rerun. I did not execute either run.

**The six “several formations” routes**

I found no reset-based false pass in these changed cases.

| Route | What the case actually drives | State at the no-question assertion |
|---|---|---|
| Wave template | Board’s template picker | Both added formations independently need answers |
| Day template | Monday’s real day-template picker | Both formations change from plain to unanswered |
| Saved plan | Board’s plan selector | Both formations need answers in the selected plan |
| Undo | Actual Undo button after recorded plan switches | Both need answers after the undo |
| Redo | Actual Redo button after undoing a plan switch | Both need answers after the redo |
| Another person’s change | Remote-origin command with a distinct actor | Both changed formations need answers |

For each, the subsequent focus operations check the separate ALPHA and BRAVO “Choose mission role” offers. The reset precedes the action under test; there is no reset between that action and its no-question assertion. It changes transient offer state, but does not permanently disable subsequent offers.

D529 labels the structural-edit interpretation as the agent’s reading. D598 expressly carries forward the no-burst rule. These cases do not depend on the separate “no cap on open questions” reading.

**The eight-reading gap poll**

At [insights.spec.ts:231](D:/raptor-work/a279/read3/raptor-port/e2e/insights.spec.ts:231), this is a retrying condition check with a five-second deadline, not a single fixed sleep. A delayed initial collapse can recover.

Its limitation is the claim “stays”: eight successful samples establish roughly 350 ms of sampled stability, not completion of queued redraw work. A later redraw can restore a gap after the test has passed; slow evaluations can also consume the deadline despite correct geometry.

I have not established a current-app flake. A sounder check waits for the relevant redraw/reconciliation completion, then checks the gap, and explicitly checks it again after a completed ordinary redraw. Increasing the sample count would only move the timing assumption.

Host command:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --workers=1 -g "D520 answering"
```

**Explicit negatives, by changed file**

These are source-review conclusions, not claims of executed passes.

| File | What I checked and found no additional defect in |
|---|---|
| `held-by-tests.mjs` | Quoted JSX attributes containing `>`, arrow expressions in attributes, `<T,>` generics, ordinary comparisons, regex after control-condition `)` and `return`, CRLF/BOM handling, and hook containment within sibling describes. Embedded executable expressions remain finding 1. |
| `held-by-tests.test.mjs` | Existing assertions remain; added cases cover basic skip forms and diagnostic results. They do not cover the failures listed above. |
| `docsize-selftest.mjs` | Both new scenarios exercise the copied real checker; previous scenarios are retained. |
| `mission-role-offer.test.tsx` | The Logic switch now genuinely goes Off → On → Off, checking storage both times. Changed remote cases use a distinct actor and remove the added person. All six multi-formation routes reach their stated postconditions. |
| `mission-role-interim-fixes.test.tsx` | The changed mission case verifies Red beforehand, commits the mission through the editor, checks unresolved computation afterwards and checks “Choose” rather than “Change.” The added person is removed in `finally`. |
| `insights-mix.test.tsx` | Unequal shares and count ordering strengthen the markup test. Sorting now separates total order from the callsign tie-break. The zero-sortie case checks a genuinely non-flying fourth person; callsigns are restored. Visual coverage remains finding 7. |
| `insights-published.test.tsx` | Existing figure assertions remain. Added comparisons use the actual shared HTML builder after pending changes, on Board, Inputs and Logic. Board state is cleared in `finally`. These are generated-HTML checks, not browser-paint checks. |
| `insights-mission-mix.test.ts` | Only the title/comment changes: its narrower computation claim matches its existing comparison. No assertion was removed. |
| `rulesfirst-2-standby.test.ts` | Totals remain asserted; the new exact flyer/count assertion now rejects counting the unticked occupant instead. |
| `msq-b5-role-undo.test.ts` | Setting independence and switch-back assertions remain. Checking every flyer’s split strengthens that portion. Data identity is weakened as finding 8 describes. |
| `e2e/insights.spec.ts` | Existing placement assertions remain. Added question visibility/hit checks reject direct hiding, zero opacity and collapsed height. The close-bar checks now require its actual top-edge position before and after real scrolling. |
| `docs/held-by-tests.md` | Raw-title, variable-title and loop limitations are stated. Its unconditional-run and malformed-row guarantees exceed the checker’s actual coverage, as findings 1–6 show. |

The supplied patch contains only tests, scripts and the register introduction. It contains no application-source change. The exported repository has no parent history with which to independently prove the wider branch’s application files unchanged.

**Seen in the app, not part of this change:** no additional confirmed app defect. The known Logic-label disagreement is already identified in the test’s comment.

**Tidiness note — filed here, not fixed**

1. Duplication: the wave-template case repeats the focus/offer loop now represented by `eachOffersChoose`; a parameterized formation location could share it.
2. Length: `twoPlans` usefully centralizes the long setup. I found no changed case whose necessary route could plainly be shortened without losing its evidence.
3. Titles: the computation-only title is clearer. The mixed-bar title still overstates its evidence; the long six-route titles do identify their distinct routes.

Rulings: none this session. Walk: not performed; read-only review. Files changed: none. No commit or push.

