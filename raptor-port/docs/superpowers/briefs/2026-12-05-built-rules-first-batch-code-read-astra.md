Model: **GPT-6 Astra**. I read **an exported copy of commit 3d1f61330**, blind to the other reader and to the builders’ reports.

**Recommendation: repair the gaps below before treating these claims as held whole.** This was a read-only review: no tests, browser runs, edits, commits or pushes. The outcomes below are predictions established from the source, awaiting the host’s reproduction.

Paths below are relative to the exported copy. Run reproduction commands in a separate writable scratch export, one break at a time, checking unchanged → broken → restored.

**Ranked findings**

**1. [P2] The register accepts tests whose assertions never run.**

Location: [held-by-tests.mjs:174](/D:/raptor-work/a279/read1/raptor-port/scripts/held-by-tests.mjs:174), especially the modifier handling and `findTitle` at lines 178–220. Its self-tests omit these cases.

The promise is that a registered title names a running test. These exact inputs violate it:

| Source supplied to `findTitle(source, 'held')` | Current result, from reading | Required result |
|---|---|---|
| `describe.skipIf(true)('suite', () => { it('held', () => {}) })` | `held` | `skipped` |
| `it.skipIf(true)('held', () => {})` | `held` | `skipped` |
| `describe.runIf(false)('suite', () => { it('held', () => {}) })` | `held` | `skipped` |
| `test('held', async () => { test.skip(true, 'blocked'); })` | `held` | `skipped` |
| `test('held', async () => { test.fixme(); })` | `held` | `skipped` |
| `const group = 'suite'; describe.skip(group, () => { it('held', () => {}) })` | `held` | `skipped` |

The first three lose the condition while stepping through chained calls. The next two never affect the enclosing test’s status. The last loses the skipped enclosure because its title is not a string token.

**Fix:**

1. Preserve each modifier’s arguments, including `skipIf` and `runIf`.
2. Identify skipped suite bodies independently of whether their titles are literals.
3. Detect executable skip/fixme calls in the test and its enclosing hooks; distinguish `true` from `false`.
4. For conditions that depend on runtime state, use runner evidence rather than declaring the test held merely because its text exists.
5. Add every assertion above, with paired live controls such as `skipIf(false)`, `runIf(true)` and `test.skip(false, 'reason')`.

The exact host command and assertions are in the checker reproduction block below.

---

**2. [P2] Valid source can make the register reject a live test.**

Locations: [held-by-tests.mjs:111](/D:/raptor-work/a279/read1/raptor-port/scripts/held-by-tests.mjs:111), lines 126–151 and 198–203.

These are valid source inputs:

```tsx
describe.skip('parked', () => { const el = <span>pilot's</span>; });
it('held', () => {})
```

The JSX apostrophe starts a supposed quoted string. It consumes the closing `});` on that line. The skipped suite then appears to extend to the end of the file, so the live `held` test reads **skipped**.

```js
if (true) /'/.test("x"); it('held', () => {})
```

A regex after the condition’s closing parenthesis is treated as division. Its apostrophe starts another supposed string, swallowing the test declaration. The live test reads **missing**.

```js
const title = 'held';
it(title, () => {})
```

The live test also reads **missing**, because only literal first arguments are accepted. This is an unsupported case under the brief’s broader “never fails a register whose titles all exist and run” promise.

**Fix:**

1. Replace the quote/bracket heuristic with syntax-aware TS/TSX parsing.
2. Resolve simple constant title bindings and suite bindings.
3. Preserve the register’s documented source-spelling convention for escaped and template titles.
4. Add the three inputs above with `assert.equal(findTitle(source, 'held'), 'held')`.

Merely stopping quoted strings at a newline does not repair the JSX case: the brackets lost before that newline still matter.

---

**3. [P2] A valid Markdown fence can silence a real register row.**

Location: [held-by-tests.mjs:58](/D:/raptor-work/a279/read1/raptor-port/scripts/held-by-tests.mjs:58).

Exact register input:

`````text
````text
```
example
````
| claim | `src/x.test.ts` | `held` |
`````

The four-backtick fence legitimately contains a three-backtick line. The checker remembers only the fence character, so it:

1. Opens at four backticks.
2. Incorrectly closes at three.
3. Treats the real four-backtick closing fence as a new opening.
4. Ignores the actual register row.

`parseRegister` returns `[]`; a missing or skipped `held` test is therefore never checked. A table-shaped example inside that fence can produce the opposite failure: it is checked as a real register entry.

**Fix:** retain both the opening character and its length. Close only on the same character repeated at least that many times, with only permitted trailing whitespace. Assert that the example above produces exactly the row on line 5.

---

**4. [P2] The mixed-bar case proves markup, not the promised visible blue/red split.**

Location: [insights-mix.test.tsx:50](/D:/raptor-work/a279/read1/raptor-port/src/ui/insights-mix.test.tsx:50).

Case:

> D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown

D512 requires the person to **see** both parts. This case creates detached HTML and reads inline widths and text.

Exact break at [21-insights.css:10](/D:/raptor-work/a279/read1/raptor-port/src/ui/scheduler/21-insights.css:10):

```css
/* Before */
.mix-red{background:#d76871}

/* After */
.mix-red{background:#d76871;display:none}
```

The red part disappears in the browser; all four assertions still pass. The later case beginning **“D523 D526 D530 — once his only unanswered role is chosen…”** has the same visible-result limitation.

Host command, from `raptor-port`:

```powershell
npx vitest run src/ui/insights-mix.test.tsx -t "a mixed bar draws"
```

**Fix:**

1. Keep the computation/markup assertions.
2. Add a browser case with a deliberately unequal split, such as two blue sorties and one red.
3. Scope the measurements to that fixture person’s row.
4. Assert visible, nonzero rectangles, the proportions and the actual colours:

```ts
await expect(blue).toBeVisible()
await expect(red).toBeVisible()
await expect(blue).toHaveCSS('background-color', 'rgb(70, 142, 230)')
await expect(red).toHaveCSS('background-color', 'rgb(215, 104, 113)')
expect(blueBox.height).toBeGreaterThan(0)
expect(redBox.height).toBeGreaterThan(0)
expect(blueBox.width / segmentsBox.width).toBeCloseTo(2 / 3, 2)
expect(redBox.width / segmentsBox.width).toBeCloseTo(1 / 3, 2)
```

Equal halves alone also cannot distinguish a reversed proportion calculation.

---

**5. [P2] The hand-ticked standby case can count the wrong person and still pass.**

Location: [rulesfirst-2-standby.test.ts:370](/D:/raptor-work/a279/read1/raptor-port/src/engine/rulesfirst-2-standby.test.ts:370).

Case:

> D1043 — a standby row ticked "Flies" by hand counts, that row only: one sortie, one formation, the unticked MAIN beside it none

The setup seats `bane` on the unticked MAIN and `stiff` on the ticked row. Its sole assertion checks aggregate totals `[1, 1]`.

Exact break at [waves.ts:45](/D:/raptor-work/a279/read1/raptor-port/src/engine/waves.ts:45):

```ts
// Before
return saTyped(f)||!!(a&&a.fly);

// After
return saTyped(f)||!!(a&&!a.fly);
```

For this fixture, the wrong seated row now counts. There is still exactly one sortie and one formation, so the named assertion passes.

Host command:

```powershell
npx vitest run src/engine/rulesfirst-2-standby.test.ts -t "a standby row ticked"
```

**Fix:** retain the totals and assert the counted identity:

```ts
expect(
  I.flyers.map(({ id, n }) => [id, n]),
  'only the hand-ticked row counts; the unticked MAIN contributes nothing'
).toEqual([['stiff', 1]])
```

This setup is suitable for an eligibility test; the problem is the missing identity assertion, not its direct setting of the tick.

---

**6. [P2] The close-cross test allows the title bar to stay well below the top.**

Location: [insights.spec.ts:250](/D:/raptor-work/a279/read1/raptor-port/e2e/insights.spec.ts:250), particularly lines 262–263.

Case:

> D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it

D562 requires the cross to remain **at the top**, visible and reachable. The test proves an unchanged offset and that the cross is inside the header. Its only header/window comparison is a lower bound.

Exact break at [21-insights.css:4](/D:/raptor-work/a279/read1/raptor-port/src/ui/scheduler/21-insights.css:4):

```css
/* Before */
#insightModal .modal-head{position:sticky;top:0;z-index:1;background:var(--panel)}

/* After */
#insightModal .modal-head{position:sticky;top:100px;z-index:1;background:var(--panel)}
```

The header can remain 100 pixels below the window’s top before and after scrolling, still contain the cross, and still receive its tap. The present comparisons accept that.

Host command, against a fresh scratch build:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --workers=1 --retries=0 -g "D562 with the Week Insights"
```

**Fix:** include the scroll container’s border width in `read()`, then check the header’s actual top both before and after scrolling:

```ts
expect(
  Math.abs(after.headTop - (after.boxTop + after.clientTop)),
  'the title bar stays at the inside top edge of the window'
).toBeLessThanOrEqual(1)
```

Add the equivalent assertion for `before`. Keep the existing real-scroll, hit-test and dismissal assertions.

---

**7. [P2] The question-placement browser cases accept an invisible question.**

Locations: [insights.spec.ts:168](/D:/raptor-work/a279/read1/raptor-port/e2e/insights.spec.ts:168), cases at lines 189 and 196.

Titles:

> D520 D529 the blue/red question sits below its formation's AREA strip, within the formation, above the next — `${where}`

> D520 with the blue/red question open its formation's Remarks box is still in sight, uncovered — `${where}`

The helper checks only that one question exists. The measurements check rectangles and hit-test **Remarks**, not the question.

Exact break: after [21-insights.css:14](/D:/raptor-work/a279/read1/raptor-port/src/ui/scheduler/21-insights.css:14), add:

```css
.mission-role-question{visibility:hidden}
```

Its rectangle remains, Remarks remains uncovered, and both cases still satisfy their assertions.

Host command:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --workers=1 --retries=0 -g "D520"
```

**Fix:** after the count assertion and before measuring:

```ts
const question = page.locator('.mission-role-question')
await expect(question, 'the question is actually visible').toBeVisible()
await expect(question).toHaveCSS('opacity', '1')
```

Also hit-test the answer controls where the case claims they are reachable. Retain the existing formation-specific rectangle checks; those are useful.

---

**8. [P2] No inspected browser case holds D520’s removal of temporary space after either answer.**

Relevant location: [insights.spec.ts:233](/D:/raptor-work/a279/read1/raptor-port/e2e/insights.spec.ts:233).

The new D599 week-navigation case answers Red and checks that the question count becomes zero. The older browser answer case does the same. Neither measures the following formation after answering; Blue has no equivalent space check.

D520’s full row requires **either answer to remove the question’s temporary space**.

Exact break at [mission-role-offer.ts:86](/D:/raptor-work/a279/read1/raptor-port/src/ui/mission-role-offer.ts:86), replace:

```ts
o.node.remove();
```

with:

```ts
const gap = document.createElement('div');
gap.style.height = `${o.node.getBoundingClientRect().height}px`;
o.node.replaceWith(gap);
```

The question disappears and the answer saves, but an empty gap remains. The inspected assertions accept that.

Host command:

```powershell
npx playwright test e2e/insights.spec.ts --project=raptor --workers=1 --retries=0 -g "D599 on Edit Schedule"
```

**Fix:**

1. Parameterise a browser case over Blue/Red and Board/week.
2. Measure the next formation’s top relative to the current formation’s AREA bottom **before opening** the question.
3. Open it through an edit; confirm the gap increased.
4. Move focus outside relevant Remarks so a legitimate temporary Change button does not replace it.
5. Answer and assert:

```ts
await expect(question).toHaveCount(0)
expect(
  Math.abs(afterAnswerGap - beforeQuestionGap),
  'answering removes the temporary question space'
).toBeLessThanOrEqual(1)
```

This is a missing claim I noticed among the sixteen lines, rather than a demand to duplicate every older test.

---

**9. [P3] Several new assertions depend on the demo roster’s current names or ranking.**

Locations:

- [insights-mix.test.tsx:86](/D:/raptor-work/a279/read1/raptor-port/src/ui/insights-mix.test.tsx:86): **“D513 — the flying list is ordered most sorties first, a tie by callsign”**.
- Same file, line 95: **“D513 — a rostered man with no sortie is not in the flying list”**.
- [msq-b5-role-undo.test.ts:74](/D:/raptor-work/a279/read1/raptor-port/src/state/msq-b5-role-undo.test.ts:74): the D521/D522 squadron-switch case requires `fal9` to be the first flyer.

The first two select people by object insertion order, then expect literal names. The squadron case treats today’s leading flyer as proof of which squadron is loaded.

Exact harmless change at [people.ts:52](/D:/raptor-work/a279/read1/raptor-port/src/engine/people.ts:52):

```ts
// Before
bane:{cs:'Ranger',seat:'FCP',q:'IP',sxo:true},

// After
bane:{cs:'Ranger II',seat:'FCP',q:'IP',sxo:true},
```

The first two tests fail although sorting and exclusion remain correct.

Host command:

```powershell
npx vitest run src/ui/insights-mix.test.tsx -t "D513"
```

**Fix:** explicitly set fixture callsigns and sortie counts in these cases, restoring them through the existing cleanup. Assert those fixture names. For the squadron case, assert `UNIT === 'u149'` and establish a controlled 149 fixture; remove the requirement that the demo week’s first flyer be `fal9`.

This is test brittleness, not a stored-demo-data migration finding.

**Exact checker reproduction command**

Run from the scratch export’s root. This writes no files. It exercises findings 1–3 and reports each mismatch rather than stopping at the first:

```powershell
@'
import assert from 'node:assert/strict';
import { findTitle, parseRegister } from './raptor-port/scripts/held-by-tests.mjs';

const cases = [
  ['describe.skipIf(true)',
   "describe.skipIf(true)('suite', () => { it('held', () => {}) })", 'skipped'],
  ['it.skipIf(true)',
   "it.skipIf(true)('held', () => {})", 'skipped'],
  ['describe.runIf(false)',
   "describe.runIf(false)('suite', () => { it('held', () => {}) })", 'skipped'],
  ['Playwright body skip',
   "test('held', async () => { test.skip(true, 'blocked'); })", 'skipped'],
  ['Playwright body fixme',
   "test('held', async () => { test.fixme(); })", 'skipped'],
  ['skipped suite with variable title',
   "const group = 'suite'; describe.skip(group, () => { it('held', () => {}) })", 'skipped'],
  ['JSX apostrophe',
   "describe.skip('parked', () => { const el = <span>pilot's</span>; });\nit('held', () => {})", 'held'],
  ['regex after condition',
   `if (true) /'/.test("x"); it('held', () => {})`, 'held'],
  ['constant test title',
   "const title = 'held'; it(title, () => {})", 'held'],
  ['false skip control',
   "test('held', async () => { test.skip(false, 'reason'); })", 'held'],
  ['false skipIf control',
   "describe.skipIf(false)('suite', () => { it('held', () => {}) })", 'held'],
  ['true runIf control',
   "describe.runIf(true)('suite', () => { it('held', () => {}) })", 'held'],
];

let failed = 0;
for (const [name, source, expected] of cases) {
  try {
    assert.equal(findTitle(source, 'held'), expected);
    console.log('PASS', name);
  } catch (e) {
    failed++;
    console.error('FAIL', name, e.message);
  }
}

const fenced = [
  '````text',
  '```',
  'example',
  '````',
  '| claim | `src/x.test.ts` | `held` |',
].join('\n');

try {
  assert.deepEqual(parseRegister(fenced), [
    { line: 5, file: 'src/x.test.ts', title: 'held' },
  ]);
  console.log('PASS fence length');
} catch (e) {
  failed++;
  console.error('FAIL fence length', e.message);
}
process.exitCode = failed ? 1 : 0;
'@ | node --input-type=module
```

After repairs, run:

```powershell
node --test raptor-port/scripts/held-by-tests.test.mjs
node raptor-port/scripts/docsize-selftest.mjs
```

Add integration scenarios to the latter with one real register row: a live title passes; its deletion or skip fails **naming that row**, both normally and with `--inventory`. The present throwaway register is empty, so its existing scenarios do not prove this new connection.

**Other checker inputs examined**

These are source-reading conclusions, not executed results:

| Requested category | Conclusion |
|---|---|
| Title only in a comment, ordinary string or `describe` | Correctly excluded by the inspected logic; no finding. |
| `it.skip.each([[1]])('held', …)` | `.skip` is retained; correctly classified skipped. |
| Direct `test.fixme('held', …)` | Correctly classified skipped. Body-form fixme is finding 1. |
| Ordinary nested `describe.skip` callbacks | Enclosure logic works when tokenisation and literal suite recognition succeed. |
| Plain and interpolated template titles | Compared as raw source, consistent with the register documentation and existing self-test. |
| Declaration split across lines | Whitespace is skipped; no finding for `it(\n'held',\n()=>{})`. |
| Escaped quotes | Raw spelling is retained. The register must use that documented spelling, not the decoded runtime spelling. |
| Braces in ordinary strings/comments | Ignored correctly. |
| Regex after `=` | Recognised; no finding. Regex after a condition is finding 2. |
| CRLF or a leading BOM | Treated as whitespace; no finding. |
| Normal array/tagged `it.each` tables | Call chaining is recognised. This does not prove that a runtime-generated table contains any cases. |
| Escaped Markdown pipe, two-backtick span, path containing a space | Supported by the inspected parser/path handling; no finding. |
| Unescaped pipe in a table cell | Divides Markdown cells; not a valid way to quote that title in this format. |
| Runtime branches, uncalled registration helpers, dynamic skip conditions | Lexical presence cannot establish that a test runs. The guarantee needs runner evidence for these forms. |

**Seen in the app, not part of this change**

The known Logic label difference remains: D524 says “Track blue/red sorties”; the app says “Track Blue and Red sorties.” The new case explicitly documents that difference and cites D928. I found no additional established app fault to report from this read.

**Explicit negatives, per file**

“No additional finding” below means no concrete escape established by reading; it is not a test-pass claim.

| File | What I checked and found |
|---|---|
| `engine/insights-mission-mix.test.ts` | Checked that On/Off are genuinely different and that the comparison excludes only tracking/split fields. No additional comparison omission found. Its `>12` guard remains demo-dependent. |
| `engine/mission-role.test.ts` | Checked the old answer is valid before changing only the mission, and that the final assertion exercises the resolver. No additional finding. |
| `engine/rulesfirst-2-standby.test.ts` | BB’s zero totals and B-only MAIN/SPARE totals have distinguishable setups. No additional finding beyond the hand-ticked identity gap. |
| `state/mission-roles.test.ts` | Checked correction preserves programme bytes; unpublished answering changes the mix; published answering leaves pending count and four sign-offs unchanged; pending mission wording leaves the issued mix unchanged. No additional concrete escape found. The last case stops before publishing the amendment; the older published-context case covers that transition. |
| `state/msq-b5-role-undo.test.ts` | Checked real squadron switching and both directions of setting independence. No additional finding beyond the seeded-first-flyer assumption. |
| `ui/insights-leftovers.test.tsx` | Checked mounted Mission editing, saved-word confirmation and the day-specific pending chip. No selector collision found. |
| `ui/insights-mix.test.tsx` | Checked flying rows are separated from work-hours rows; Off excludes coloured markup; formation-wide Red covers both seats of both aircraft. No additional finding beyond visible-result coverage and demo names. |
| `ui/insights-published.test.tsx` | Checked a real published/working difference exists before comparing figures in Board, Inputs and Logic state. No additional computation finding. This case does not mount or inspect those screens. |
| `ui/mission-role-interim-fixes.test.tsx` | Checked positive setup guards before disappearance assertions; real correction, crew drag, week/version/day moves and Undo/Redo routes. No additional concrete false-null finding. Existing fixed-delay settling remains unexecuted; I established no flake. |
| `ui/mission-role-offer.test.tsx` | Checked the real Logic switch and Show all button, saved text with tracking Off, own Mission edit, Undo/Redo, remote-origin edit and template application. No additional concrete finding. The multi-formation case proves the template route; it does not exercise the structural handler’s cardinality guard. |
| `ui/schedule-insights-menu.test.tsx` | Checked both page variants, exact ellipsis text and the Edit Schedule calendar opening assertion. No additional finding. |
| `e2e/insights.spec.ts` | Checked formation IDs, AREA/next-formation bounds, real Remarks hit-testing, actual week displacement and return, Board day state, real modal scroll and cross hit-testing. Those are meaningful checks. Findings 6–8 describe their remaining gaps. |
| `scripts/held-by-tests.mjs` | Checked all three exported functions; findings 1–3. |
| `scripts/held-by-tests.test.mjs` | Existing comment/string/describe, direct-skip, bracket, table and missing-file cases have appropriate assertions. Missing regression inputs are listed above. |
| `scripts/docsize.mjs` | `structure()` calls `checkRegister`; its failures enter the final failure list. Normal and `--inventory` runs reach it. No allowance-based suppression found. `--reads`, `--moves` and `--marks` are explicitly reporting modes, not gate runs. |
| `scripts/docsize-selftest.mjs` | Copies the real new checker and supplies its required register. Existing exit-status and `mustSay` checks remain. No evidence that the new fixture silences the older destruction checks; new register integration cases are still needed. |
| `.github/workflows/docs-guard.yml` | The checker self-tests run without `continue-on-error`, followed by the document gate. No wiring bypass found. |
| `docs/held-by-tests.md` | An empty skeleton, as described by the brief. No rule entries have moved into it in this export. Its claimed running-test guarantee exceeds the current scanner. |

**Readings and limits**

- D529’s “adding/removing one aircraft asks once” is explicitly an agent’s reading. The older aircraft-removal case relies on it. None of the new titles I inspected newly presents that single-aircraft reading as a fresh owner ruling.
- D598’s unlimited number of open questions is also a reading. No new case proves “unlimited,” and I would not register that claim as held by the small existing examples.
- No parent commit is available in this copy. I therefore cannot certify that existing assertions/titles or non-test app files are unchanged. I found no A279/D3306/D3307 markers in non-test source and no affirmative sign of an app change in the implementation examined.
- I did not open the removed handoff block, this round’s builder evidence or the other reader’s report. No post-compaction handoff was supplied.
- Browser reproduction must use a newly built scratch copy, with no reused preview from an earlier mutation. Each finding needs the named assertion’s failure, followed by a restored pass.

**Tidiness note — filed, not fixed**

1. **Existing helpers duplicated?** No compelling duplication requiring extraction. The two new focus helpers in the interim-fixes file overlap, but their transition details differ.
2. **Cases longer than their claims need?** The squadron case combines defaults, isolation, return switching and Insights response; splitting those would make failures easier to attribute.
3. **Titles clear six months later?** Mostly yes. “Draws,” “at once” and “at the top” should remain only where the assertions prove the visible result. The no-burst case should name its template route.

**Rulings: none this session. No files changed.**

