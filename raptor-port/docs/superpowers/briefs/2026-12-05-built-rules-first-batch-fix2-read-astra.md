GPT-6 Astra — second-fix-round review of the exported copy at commit `74ed37b1fb61f02a650f197860c0feeb509cec0d` (`copy`). The original repository commit was not identified in the prompt. This read was blind to the other reader, earlier code-review reports and builders’ logs. I did not open `HANDOFF.md`.

**Recommendation: reproduce the five findings below before accepting this round.** They are source-based findings: I ran no tests, browser checks or mutation experiments. No file was changed.

**Findings, ranked**

**1. P2 — The painted-bar test still passes when neither coloured part is visible.**

File: `raptor-port/e2e/insights.spec.ts:343`  
Case: “D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red…”

The rule requires a person to see the blue and red parts. The test checks each child’s opacity, rectangle, background colour and pointer hit, but not the parent’s opacity.

Exact break: in `src/ui/scheduler/21-insights.css:10`, add `opacity:0` to `.mix-segments`.

Both children retain opacity `1`, positive rectangles, different background colours and pointer hits. Their measured widths remain 3:1. Every assertion therefore still passes while the coloured bar is invisible.

A covering element with `pointer-events:none` is another escape: pointer hits alone do not prove what is painted. Comparing colour strings also does not establish visible colour separation.

Fix:

1. Keep the existing geometry and count assertions.
2. Add an independently inspected image baseline of the actual track, for example:

   ```ts
   await expect(row.locator('.track')).toHaveScreenshot(
     'insights-mixed-3-to-1.png',
     { maxDiffPixels: 0, animations: 'allow' },
   )
   ```

3. Prove that parent transparency, a covering layer and wrong colours each fail that assertion.
4. Before treating this as cover for arbitrary proportions, add another unequal ratio. CSS forcing 75%/25% would satisfy this particular browser case even when other people’s proportions were wrong.

**Execution:** not run. Host command, in a fresh scratch build:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --grep "D512 D523 with blue/red tracking on"
```

**2. P2 — An ordinary shared options object can switch a cited test off while the check reports `held`.**

File: `raptor-port/scripts/held-by-tests.mjs:316`

Exact input:

```js
const options = { skip: true }
it('held', options, () => {})
```

`optionFlags` reads only an object written directly in the argument list. It ignores `options`; the new skip census also ignores the `skip: true` property. The declaration consequently receives no adverse flag.

This is a routine extraction of test options, not an exotic JavaScript construction. The same problem applies to an inline spread:

```js
const options = { skip: true }
it('held', { ...options }, () => {})
```

Fix:

1. Resolve locally declared immutable options objects where their value is unambiguous.
2. Treat unresolved options and unresolved spreads as `conditional`.
3. Add assertions that these inputs are not `held`, alongside a positive case using `{ skip: false }`. Cover `todo` and `fails` through the same options path.
4. Qualify the register guide’s unconditional promise until this is enforced.

**Execution:** not run. Exact host probe, from `raptor-port`:

```powershell
@'
import { findTitle } from './scripts/held-by-tests.mjs'
for (const source of [
  "const options = { skip: true }; it('held', options, () => {})",
  "const options = { skip: true }; it('held', { ...options }, () => {})",
]) console.log(findTitle(source, 'held', { jsx: false }))
'@ | node --input-type=module
```

Source reasoning predicts `held` twice; both should fail the register check.

**3. P2 — The new runner check assumes unit-test inclusion instead of checking it.**

File: `raptor-port/scripts/held-by-tests.mjs:693`

Every `src/…test.ts` or `src/…test.tsx` is accepted without reading `vite.config.ts`. The current configuration matches that assumption, but an ordinary exclusion changes which files run without changing this answer.

Exact reproduction:

1. Cite a live title from `src/ui/insights-mix.test.tsx`.
2. Add `'src/ui/insights-mix.test.tsx'` to the `raptor` project’s `exclude` list.
3. Leave the test source untouched.

Neither Vitest project now runs that file, yet `checkRegister` still accepts it. This contradicts the new document’s promise that a cited file no runner runs causes failure.

Fix:

1. Check the actual configured include/exclude result. If that work remains deferred, reject configuration changes outside the explicitly supported configuration rather than silently assuming inclusion.
2. Extend “a cited file no test runner runs is an error” with an excluded unit file.
3. Assert that `checkRegister` returns an error naming that file.
4. Document the remaining limits of configuration and workflow text inspection.

**Execution:** not run. Host commands after adding that regression:

```powershell
node --test raptor-port/scripts/held-by-tests.test.mjs
```

From `raptor-port`, confirm collection separately:

```powershell
npx vitest list src/ui/insights-mix.test.tsx
```

These are the only two fail-open families I am reporting.

**4. P2 — The revised sorting fixture still accepts reverse identifier order.**

File: `raptor-port/src/ui/insights-mix.test.tsx:95`  
Case: “D513 — the flying list is ordered most sorties first, a tie by callsign”

The new guard establishes that Echo’s identifier precedes Bravo’s. That rejects ascending identifier order, but means **descending identifier order produces the expected Bravo/Echo result**.

Exact break in `src/engine/insights.ts:69`:

```ts
// Before
b.n-a.n || flyerName(a.id).localeCompare(flyerName(b.id))

// After
b.n-a.n || String(b.id).localeCompare(String(a.id))
```

The test’s count and name assertions still pass. Reverse encounter order also coincides with the required order for this two-person tie.

Fix:

1. Use three tied people.
2. In ascending identifier order, give them callsigns `Echo`, `Bravo`, `Charlie`.
3. Write their first appearances in that same order.
4. Give each two sorties, with Zulu still on three and Yankee on one.
5. Assert:

   ```ts
   expect(names).toEqual(['Zulu', 'Bravo', 'Charlie', 'Echo', 'Yankee'])
   expect(counts).toEqual(['3', '2', '2', '2', '1'])
   ```

This distinguishes callsign order from ascending/descending identifier order and forward/reverse encounter order.

**Execution:** not run. Host command from `raptor-port`:

```powershell
npx vitest run src/ui/insights-mix.test.tsx -t "the flying list is ordered most sorties first"
```

**5. P2 — The settling wait’s advertised 15-second cap does not bound the wait.**

File: `raptor-port/e2e/insights.spec.ts:235–246`  
Case family: “D520 answering … removes the question’s space…”

When the polling loop reaches 15 seconds with an animation still running, it resolves `false`. The code then unconditionally awaits every running animation’s `finished` promise **before returning that failure**.

Exact proof input: immediately after a successful answer, start this harmless animation on the observed schedule root:

```ts
root.animate(
  [{ opacity: 1 }, { opacity: 1 }],
  { duration: 60_000 },
)
```

The geometry stays correct. At 15 seconds the loop decides failure, then waits for the 60-second animation. The outer browser-test timeout can fire instead of the intended “schedule came to rest” assertion.

Fix:

1. Return `false` immediately when the deadline expires.
2. Check the deadline before accepting a quiet interval.
3. Keep the final frame checks within the same bounded wait; do not append an unbounded `finished` wait.
4. Add a regression asserting that a long animation returns the intended failure within the deadline plus a small scheduling allowance.

There is also a limit to the “600 ms means finished” explanation: the postman’s 300 ms value is the delay **before sending**, not a bound on completion. A quiet DOM interval does not prove there is no delayed work pending. Wait for the relevant save/render completion before beginning the quiet interval if the test is intended to cover that later redraw.

**Execution:** not run. Host command from `raptor-port`:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --grep "D520 answering"
```

**Seen in the app, not part of this change**

No additional app defect established. The deliberate breaks above are proposed proof experiments, not claims about the unchanged app.

**Explicit negatives and remaining limits**

- **`insights-mix.test.tsx`:** the revision retains both previous ordering assertions and adds a guard. It now rejects ascending identifier order and unchanged encounter order. Nothing was loosened; finding 4 is the remaining fixture ambiguity.
- **`msq-b5-role-undo.test.ts`:** the nonempty assertion prevents vacuous success, and the new `homeOn` assertion rejects 142’s ordinary seeded flyers masquerading as 149’s. No assertion was removed. I found no new defect in this addition. It establishes the flyers’ squadron membership, rather than exact week contents or counts.
- **`e2e/insights.spec.ts`, mixed bar:** setup uses real Remarks editing and a real Red answer. The 3/1/4 guards prevent a different demo count from silently satisfying the measurement. It still depends on the fixed formation/aircraft position, that person remaining in the initial list, and the seed retaining those totals; such changes can fail setup rather than the painting claim.
- **`e2e/insights.spec.ts`, question space:** both answers, both surfaces and both viewport sizes remain covered. The opening displacement and final gap assertions remain; the absence check is stronger. Eight consecutive correct gap measurements were replaced by one measurement after DOM/animation quietness. Those are different guarantees. Finding 5 concerns the new wait.
- **`held-by-tests.mjs`, false failures:** I found no new unexplained rejection in the ordinary direct declarations and loop forms inspected. There is a deliberate cost: live tests inside shared suite functions are rejected even when the file calls that function unconditionally. The real `src/storage/contract.test.ts` does this through `contractTests(...)`, including its unconditional BrowserBackend call. Its title “loadAll on an empty store returns every collection, empty” is therefore classified `conditional`. This is an acknowledged design limitation, already represented in the new self-test, rather than a separate new finding.
- **`held-by-tests.test.mjs`:** the new cases retain the older assertions. I found no additional defect beyond the missing regressions described above. My interim syntax concern was withdrawn: character inspection confirmed valid curly apostrophes.
- **`docsize.mjs`:** all recognised non-`held` outcomes enter the failure list and lead to exit status 1, including the inventory-only checking route. The separate reporting modes intentionally exit without running the gate.
- **`docsize-selftest.mjs`:** the missing-title scenario requires both failure and the named diagnostic; the live-title scenario requires success. Removing the `checkRegister` call would make that self-test fail. This was traced from source, not executed.
- **`docs-guard.yml`:** the checker self-test is invoked as a required ordinary step. No swallowing of its failure found.
- **`held-by-tests.md`:** it explains escapes, template titles, loop omissions and deliberate conservative rejection. Its claims about skipped tests and runner inclusion are too broad given findings 2 and 3.
- **Patch scope:** the supplied patch changes tests, the checker, its self-test and the register guide. It contains no app implementation change. The export’s single synthetic commit prevents an independent comparison against the original parent.

The changed cases do not rely on D529’s aircraft-add/remove reading or D598’s open-question-count reading.

**Host verification still owed**

Run each proposed break separately: untouched case passes, break survives or exposes the stated failure, strengthened test rejects it, restoration passes. Also run:

```powershell
node --test raptor-port/scripts/held-by-tests.test.mjs
node raptor-port/scripts/docsize-selftest.mjs
```

In a disposable copy, remove only the register-check call and confirm the document self-test fails. I have not performed any of these runs.

**Tidiness note — filed here, not fixed**

- **Existing helpers duplicated?** The new settling routine overlaps the existing browser settling helpers, but its DOM-quiet contract differs. Consolidate only if that distinction remains explicit.
- **Cases longer than their claim needs?** The settling machinery should become a separately tested helper; its timeout behaviour is difficult to assess inside the question-space case.
- **Titles understandable in six months?** Yes. The mixed-bar title clearly describes its one 3:1 example; it should not be cited as proof of every possible proportion.

Rulings: none this session.  
Walk: NOT DONE — read-only source review; execution unavailable.  
Files changed: none.

