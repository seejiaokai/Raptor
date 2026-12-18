# A blind read of the fix round — chat A279

- Reader: Opus (claude-opus-5-5), a fresh helper.
- Read: an exported copy of commit 00292d59d (branch claude/built-rules-first-batch-274), at `D:/raptor-work/a279/read4`.
- A read of the fix round, blind to the other reader, to the earlier readers' reports and to the builders' logs. No
  handoff block was pasted into my context.
- Method: the check script driven by about 150 probe inputs of my own (`D:/raptor-work/a279/read4-scratch/probe*.mjs`,
  each printing expected against got); the six "several formations" cases and one ordering case each run against a
  break of the app; the document check's own self-test run with the register call removed. Every break was put back
  (`git status --short` empty at the end).

Summary: 8 findings — High 2 (F1, F2), Medium 3 (F3, F4, F5), Low 3 (F6, F7, F8). The fixes to the test cases
themselves hold up: every changed case keeps or strengthens what it held, and the six "several formations" cases each
fail at their named assertion under a break; one ordering case (F4) does not tell "by callsign" from "by id". The
check script's lexer is now solid; what it still misreads is not the text but the PLACE: a test or skip whose
surroundings it does not follow counts as running, always (F1, F2).

## Findings, ranked

### F1 (High) — a test declared under a condition, or inside a function, reads `held`

`raptor-port/scripts/held-by-tests.mjs`, `scan()` / `testsIn()`. A declaration is taken wherever its `test(`/`it(` token
stands; nothing asks whether the statement around it always runs. The doc now promises the opposite ("a test named
here must run unconditionally, so a phone-only or desktop-only browser case cannot be cited").

Inputs, all reading `held` (expected `conditional`, or `missing`/`conditional` for the uncalled function):

```ts
if (process.env.X) { test('T', async () => {}) }
if (!isMobile) test('T', async () => {})
ok && test('T', async () => {})
x ? test('T', async () => {}) : null
function defs() { test('T', async () => {}) }      // never called: the test does not exist at run time
```

Not hypothetical: the repo's own `raptor-port/e2e/save-note.spec.ts` declares eight tests this way, inside its sizes
loop — e.g. line 535 `if (!touch) test('a changes window he has moved keeps its place and size when the warning comes and
when it goes', …)` and line 372 `if (touch && viewport.width <= 620) test('on the board’s Desktop layout the warning and
its Retry are on screen together, at any pan', …)`. `explainTitle` on the real file gives `{"state":"held","forms":[]}`
for both (probe3.mjs). A register row citing either — a desktop-only and a phone-only case — passes the check.

Fix, step by step:
1. In `testsIn`, for each non-suite declaration, take its root token `k` and walk outward with the resolver's own
   tools (`parent`, `rev`, the `ctrl` flag on `)`): the statement is conditional if (a) the token before `k` is `)`
   with `ctrl` true and that `(` follows `if` or `while`, or is `else`; or (b) the token before `k` is `&&`, `||`,
   `??`, `?` or `:` (a `:` that is not an object key); or (c) any enclosing `{` block is opened by `if (…)`, `else`,
   `while (…)`, `switch`, `case`, `try`/`catch`; or (d) the nearest enclosing function is neither a describe's body
   nor the file (`at(k)` returns `{ helper: … }`). For (a)–(c) push `{ state: 'conditional', form: 'declared under a
   condition' }`; for (d) push `{ state: 'conditional', form: 'declared inside a function the check cannot follow' }`.
2. Keep `for (…)` blocks and `for (…)` single statements as unconditional — `e2e/insights.spec.ts`'s held cases are
   declared inside `for (const [name, viewport] of …)` and `for (const where of ['Board','week'])` and must stay `held`.
3. Tests for `held-by-tests.test.mjs`: the five inputs above → `conditional`; the insights.spec shape (a test in a
   `for … of` inside a `test.describe` inside a `for … of`) → `held`; `if (x) { … } test('T', …)` (a test AFTER an
   if-block) → `held`.

### F2 (High) — a skip the resolver cannot place is dropped in silence, so many real skips read `held`

`testsIn()`: `if (!s.where.helper) { if (s.where.helper !== null) placed.push(s); continue }` — a skip whose place
resolves to `{ helper: null }` is discarded, and a named helper's skip is discarded after three rounds. Every shape the
resolver does not know therefore counts for nothing. Inputs reading `held` that do not run (expected in brackets):

```ts
// Playwright's own in-hook skip through the test-info argument — reads held (conditional)
test.beforeEach(async ({ page }, testInfo) => { testInfo.skip(testInfo.project.name === 'p') })
test('T', () => {})
// …and Vitest's: describe('D', () => { beforeEach((ctx) => { ctx.skip() }); it('T', () => {}) })   (skipped)
test('T', async ({}, testInfo) => { testInfo.fixme(true) })                       // (skipped) — only `.skip` is known
test('T', async () => { test.info().skip() })                                    // (skipped)
const only = (p: Page): void => { test.skip() }; test('T', async ({page}) => { only(page) })   // return type: (skipped)
const only: () => void = () => test.skip(); test('T', async () => { only() })                // typed const: (skipped)
const only = <T,>(p: T) => { test.skip() }; test('T', async ({page}) => { only(page) })       // generic: (skipped)
const only = () => test.skip(); test.beforeEach(only); test('T', async () => {})             // by reference: (skipped)
class P { gate() { test.skip() } }; test('T', async () => { new P().gate() })                // method: (skipped)
const o = { g: () => test.skip() }; test('T', async () => { o.g() })                         // (skipped)
const a = () => test.skip(); const b = () => a(); const c = () => b(); const d = () => c(); test('T', async () => { d() })  // 4 deep: (skipped)
switch (x) { case 1: test.skip() }  test('T', () => {})                                       // (skipped)
{ test.skip() }  test('T', () => {})                                                          // (skipped)
```

Why the first one fails: the `ctx.skip` branch calls `callSkip(k, …)` with `k` the index of the word `skip`; `at(k)`
then sees a `.` before it, matches none of its cases and returns `{ helper: null }`. Inside a test's own token span
it works only because the span test runs first.

Fix, step by step:
1. Fail closed: in `testsIn`, a skip whose `where` is `{ helper: null }`, a named helper still pending after the last
   round, or a helper name never found called, is placed on EVERY test of the file as
   `{ state: <its state, at least 'conditional'>, form: '<form> where the check cannot follow it' }`. A wrong `held`
   then becomes a loud failure, which the register can live with (a builder rewrites the skip in a shape the check
   reads, or cites another test).
2. In the `ctx.skip` branch call `callSkip(k - 2, …)` (the receiver word), so `at` resolves from a statement start;
   accept `fixme` and `fail` there as well as `skip` (`fail` giving `inverted`, see F3); and accept a receiver that is a
   call — `test.info().skip(…)` (`)` `.` `skip`).
3. In `owner()`, step back over a return-type annotation (`): Type =>`) and over a `: Type =` on a const, and over a
   leading `<T,>`; raise the helper rounds from 3 to a loop that stops when no new call is found.
4. Tests: each input above, with its expected state.

### F3 (Medium) — Playwright's `test.fail` is unknown: an inverted test reads `held`, or `missing` for the wrong reason

`MODS` knows Vitest's `fails` but not Playwright's `fail`. The doc names "run as `.fails` (it passes only when its
assertions fail)" — Playwright's `test.fail` is exactly that.

```ts
test('T', async () => { test.fail() })              // reads held — expected inverted
test('T', async () => { test.fail(isMobile) })      // reads held — expected conditional
test('T', async ({}, testInfo) => { testInfo.fail() })   // reads held — expected inverted
test.fail('T', async () => {})                      // reads missing ("renamed or deleted?") — expected inverted
```

Fix: add `'fail'` to `MODS`; in `scan`, treat `names.includes('fail')` like `skip`/`fixme` for the call form, but push
`'inverted'` for no argument or a literal `true` and `'conditional'` for a condition; flag a titled `test.fail('T', fn)`
declaration `'inverted'`; with F2 step 2, `testInfo.fail()` too. Add the four inputs to the self-test.

### F4 (Medium) — the D513 ordering case passes when the tie is ordered by the person's id, not his callsign

`raptor-port/src/ui/insights-mix.test.tsx`, `D513 — the flying list is ordered most sorties first, a tie by callsign`.
The tied pair is `slipway` (renamed Echo) and `dj` (renamed Bravo). By id, `dj` comes before `slipway` — the same order
as by callsign — so a sort that broke the tie by id passes. Proved: `src/engine/insights.ts` line 69,
`flyerName(a.id).localeCompare(flyerName(b.id))` → `String(a.id).localeCompare(String(b.id))`; the case passed
(`Tests 1 passed`). (The case does beat "kept in the order written": that order puts Echo first.) With two tied men only
two orders exist, so the tie must be between people whose id order AND written order both disagree with their
callsign order.

Fix: give the tie to `ids[0]` and `ids[1]` (`bane`, `stiff`: written first and lower by id) and name them so their
callsigns sort the other way — e.g. `bane` → 'Echo', `stiff` → 'Bravo', `slipway` → 'Zulu' (3 sorties), `dj` →
'Yankee' (1); push the extra formations for `slipway` ×2, `bane` ×1, `stiff` ×1; expect `['Zulu','Bravo','Echo','Yankee']`.
Better still, add two people of the case's own (`(PEOPLE as any)['held-a']={cs:'Echo',…}`, `'held-b'` → 'Bravo',
written `held-a` first) so neither order hangs on the demo ids. Then re-run the break above: it must fail.

### F5 (Medium) — a cited file that no runner runs reads `held`

`checkRegister` asks only that the file exists. `raptor-port/playwright.config.ts` runs an e2e spec only if its name
is in a project's `testMatch` (the `raptor` project lists about forty spec names by hand; `lw-*` only
`leavewar.spec.ts`), and the Docs guard runs `scripts/*.test.mjs` only where its workflow names them. A register row
citing `e2e/new-thing.spec.ts` (not in any `testMatch`) or a `scripts/x.test.mjs` no workflow runs passes, though the
test never runs on GitHub. The doc's "does not run every time … fails" promises more.

Fix: for a row under `e2e/`, read `playwright.config.ts`'s `testMatch` regexes (as text, or import the config) and
fail the row when none matches the file's base name; for `scripts/*.test.mjs`, fail unless a workflow under
`.github/workflows/` names the file; for `src/` files, check against Vitest's `include`/`exclude` in `vite.config.ts`
(`src/**/*.test.{ts,tsx}`, `src/leavewar/**` in its own project). Or narrow the doc to say the check does not see the
runners' configuration.

### F6 (Low) — register rows in valid Markdown shapes that are passed over with no error

`parseRegister`:
- A GFM table row without a leading pipe — `claim | \`src/a.test.ts\` | \`T\`` (allowed by GFM when the table is
  written that way) — is neither read nor reported: `[]`. The doc says "a row naming a test file any other way fails".
- A code fence left unclosed anywhere above silences every row after it (`'```\n| c | \`src/a.test.ts\` | \`T\` |'` →
  `[]`); `checkRegister` then passes.
- A path ending `.spec.tsx` or `.test.js` matches neither `TEST_PATH` nor `TEST_PATH_IN`, so such a row is passed over
  in silence (no such file exists in the repo today).

Fix: outside a fence, any line that contains `|` and matches a widened `TEST_PATH_IN` (`/[\w./-]+\.(?:test|spec)\.[cm]?[jt]sx?\b/`)
and is not read as a row → error "a row naming a test file that the check cannot read"; a fence still open at the end
of the register → error naming its line (the gate already has `RL.unclosedFences` for other files).

### F7 (Low) — false failures (the check errs loud, with a misleading message)

All of these are live tests the check reads as not running; each would block a change with a wrong reason:
- A local of the helper's name: `const h = () => test.skip(); test('T', async () => { const h = () => 1; h() })` →
  `skipped`.
- A skip inside a function in the body that is never called: `test('T', async () => { const f = () => test.skip() })` →
  `skipped`.
- A regex misread after a postfix `++`: `a++ / 2; const s = "'"; it('T', () => {})` (one line) → `missing` — the `/` is
  taken for a regex and swallows the rest of the line.
Fix (if wanted): treat `++`/`--` as ending an expression (not in `EXPR_PUNCT` when doubled); skip a nested function's
body unless it is called. Low priority — they fail closed.

### F8 (Low) — the "removes the question's space" browser case: a fixed-time window in disguise

`raptor-port/e2e/insights.spec.ts`, `D520 answering ${Blue|Red} removes the question's space: what sat below it moves
back up to where it was — ${where}`. `expect.poll` at 50 ms intervals until eight readings in a row sit within 1 px of
the gap before the question. It does not pass too EARLY in the sense of reading before the answer (the click removes
the question synchronously, and `toHaveCount(0)` precedes; a reading still holding the "Change mission role" line
resets the count). But it only watches for about 0.4–1 s: a redraw that puts the space back later (a store notify after
a save's debounce, a reconcile timer) is missed. On a slow machine it does not flake toward a false failure unless the
layout keeps changing for the whole 5 s. A sounder wait on the same thing:
1. `await expect(page.locator('.mission-role-question, .mission-role-action')).toHaveCount(0)` after the blur;
2. `await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)))`;
3. `await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))))`;
4. one reading: `expect(Math.abs(await gap() - g0)).toBeLessThanOrEqual(1)`.
If "and stays" is meant, say so in the title and keep a poll — but then the title claims more than eight readings in
half a second can hold.

A smaller point in the same file (not ranked separately): `qHit` (the element at the question's centre is the question) fails if the question
lies below the viewport, which `elementFromPoint` reports as null — a failure for a reason not in the title ("is
drawn"). Today the field is scrolled into view first, so it passes; a taller formation above it on a phone would break
it for that reason.

## The wording the patch adds — `raptor-port/docs/held-by-tests.md` (scope 3)

It promises more than the check does, in four places, each a finding above: "a test named here must run
unconditionally, so a phone-only or desktop-only browser case cannot be cited" (F1: `if (!touch) test(…)` passes); "a
skip in … a hook … or a helper it calls" (F2: `testInfo.skip(…)` in a hook, a typed or generic helper, a helper passed
by reference all pass); "run as `.fails`" (F3: Playwright's `test.fail` passes); "does not run every time" (F5: a file no
runner picks up passes). "A row naming a test file any other way fails" overreaches slightly (F6). The rest — the
escapes kept in a cited title, the loop title cited by its template and what that cannot see, the `.only` note (the
config has `forbidOnly: !!process.env.CI`; Vitest's `allowOnly` defaults off under CI, which GitHub sets) — is accurate.
Either fix the check (F1–F3, F5) or narrow the sentences to what it reads.

## Explicit negatives (checked, nothing found)

**The check script** (`held-by-tests.mjs`, ~150 probe inputs, probe*.mjs):
- The reworked lexer. All read correctly: `>` inside a JSX attribute string; an arrow function inside a JSX attribute
  (`onClick={() => x > 1}`); an apostrophe in JSX text, in a fragment, in nested same-name elements, after a JSX
  comment child; `a > b` and `a < b` as JSX text; a template literal nested in a JSX attribute with a nested template
  inside it; `<T,>(x: T) =>` and `<T extends object>` in a `.tsx` file, with JSX or a quoted apostrophe after; a type
  assertion `<any>y` in a `.ts`; `new Map<string, number>()`, `useState<number>(0)`, `vi.fn<(a: number) => void>()`;
  comparisons `a < b`, `n <limit && m > 0`, `if (a <b) { x("it's") }`; regex literals after `return`, `typeof`,
  `if (…)`, `for (…)`, `}` at statement start, with `/` inside a class and `//` escaped inside; division after `)`,
  `]`, a word; `//` inside a string; a BOM and CRLF. No live test read as anything but `held` except F7's three.
- Skip directions that ARE caught: `it.skip`, `describe.skip`, `describe.skipIf(x)` (conditional), `it.skip.each`,
  `test.fixme`, `test.describe.skip/fixme`, `configure({ mode: 'skip' })`, `it.todo`, `it.fails`, `{ skip: true }`,
  `it.runIf(false)`, `test.skip(cond)` / `test.skip()` / `test.fixme(cond)` in a body, a skip after an early `return`
  (reads skipped — safe), a `beforeEach`/`beforeAll` skip in its own describe, a top-level hook's, a top-level `if`
  block's, a describe body's after its tests, a named helper (arrow, `let`, `function`, `async function`, `export
  function`, default and typed parameters) called in a body or a describe, a helper on one branch, `ctx.skip()` in a
  body; a title only in a comment, a string, a describe or a `test.step` reads `missing`.
- A `beforeEach` skip in ONE describe does not reach a sibling describe (Playwright's `test.beforeEach` and Vitest's
  bare `beforeEach`): sibling reads `held`. A helper called only in a sibling test does not reach this one.
- Register rows: escaped pipes in a title, two-backtick spans holding a backtick, a path with a space, the padding
  rule for spans, extra cells after the title, rows in a blockquote, rows inside a fence (excluded), a path in the
  wrong cell, a link, a non-span title, an empty span, two spans in one cell — each read or errored as the doc says.
- Every state that is not `held` is a failure of `checkRegister` (missing, skipped, inverted, conditional, a row
  error, a missing file) — no other state exists.
- The wiring: `structure()` in `docsize.mjs` calls `checkRegister`, and `structure()` runs on `--inventory` too, so the
  Stop hook (`backlog-guard.sh` runs `docsize.mjs --inventory`), `npm run docsize` and the Docs guard all reach it; the
  workflow also runs `held-by-tests.test.mjs` (35 pass). **The self-test now fails if the call is removed:** with the
  `checkRegister(…)` line taken out of `docsize.mjs`, `docsize-selftest.mjs` gave `MISS the held-rules register naming
  a test title that does not exist fails, by name (D3306) — expected FAIL, got OK`, and that was its only MISS; the
  file was put back.

**`mission-role-offer.test.tsx`:**
- The six "…that leaves several formations needing answers opens no question by itself…" cases each drive the route
  their title names through the real control (the wave template's `[data-wmtpl]`, Monday's day-template picker, the
  plans selector, the Undo and Redo buttons with the global undo installed) — except "another person's change", which
  goes through `commitAs(…, { origin: 'remote' })`; the app has no other remote-arrival path yet, so that is the
  nearest real route. Each asserts BOTH formations need an answer (`[true,true]`) immediately before the "no question"
  assertion.
- Break run: `src/ui/mission-role-offer.ts`'s store-change handler made to ask for every formation needing an answer.
  All six failed, each at its named "no question opens by itself" assertion — none at the set-up guard. So the reset
  in `cleanStart` is not what makes them pass: it runs before the gesture, and every ask path snapshots `offerEpoch`
  and the target generation at its own event, after the reset. File restored.
- The "pressed again" Logic switch case now starts Off and presses twice, asserting On and the stored On between —
  the title's claim, both halves. The single-formation "another person's change" case only swapped the demo person for
  the case's own; nothing loosened.

**`mission-role-interim-fixes.test.tsx`** (D525, a chosen role ends): the old main assertion stays as a set-up line
and two stronger ones were added (Insights counts the sortie unanswered; Remarks offers Choose, not Change); the case's
own person is removed in `finally`. Passes on the app.

**`insights-mix.test.tsx`:** the mixed bar is now 2 blue / 1 red, so a swapped share or a count beside the wrong colour
fails (class order, widths, counts and the numbers' order all asserted); no loosening. "A rostered man with no sortie"
uses the case's own callsigns, and the `afterEach` restores `PEOPLE` whole. The ordering case: F4.

**`insights-published.test.tsx`:** the added comparison is of `insightsHTML()`, which is exactly what the Insights
window (`Modals.tsx`) renders, with no arguments — so it is the drawn window's markup. Additions only.

**`insights-mission-mix.test.ts`:** title narrowed to "the figures Insights computes" — honest, and no assertion
changed. Note for the register: this case can no longer be cited for the drawn window.

**`rulesfirst-2-standby.test.ts`** (D1043): the totals kept as set-up and WHO is counted added (`[['stiff',1]]`), so the
wrong seated row counting now fails. It still writes the demo ids `bane`/`stiff` into the seats itself (no lookup of a
demo name's existence); acceptable.

**`msq-b5-role-undo.test.ts`:** the `fal9` pin was replaced by "149 is in view by id, has flyers, and is not the
case's own 142 week" — weaker as a pin on WHICH week, but the claim is about 149's setting, which `computeInsights` reads
for the squadron in view; the new "149 On: every flyer counted" assertion adds strength. Not a loosening of the claim.

**`e2e/insights.spec.ts`:** the two renamed cases add `qShown` (visibility, opacity 1, ≥20 px high — the question has
no transition in `21-insights.css`, so opacity reads 1 at once) and `qHit`; additions only. The Insights window case
adds "the title bar at the window's inside top edge, before and after the scroll" (border counted via `clientTop`);
additions only. The new "removes the question's space" cases: F8.

**`docsize-selftest.mjs`:** the two new scenarios hold both directions (a missing title fails by name; the same row
citing a live test passes), on the real gate copied in.

## Seen in the app, not part of this change

- The `structural` click watcher's "several changed: ask none" guard (`changedIdentities===1`) is unreachable by any
  gesture today, as the test file's own comment says; nothing holds it, so removing it would pass every test. Not a
  fault today.

## Could not check

- No browser run (not allowed here). F8 is by reading. The host may confirm F8's "late redraw is missed" with a break:
  in `mission-role-offer.ts`'s Blue/Red click branch, after `dropMine()`, add
  `setTimeout(()=>{const n=document.createElement('div');n.style.height='40px';n.className='late';anchor(t)?.after(n)},1500)`
  and run `npx playwright test e2e/insights.spec.ts -g "removes the question's space"`; by my reading it passes.
- F1–F3, F5, F6 were proved on the check's functions directly (probe*.mjs in the scratch folder), not by a full
  `npm run docsize` with a register row, since the register in this commit holds no rows; the host can add one row
  citing `e2e/save-note.spec.ts` and the title at line 535 to `docs/held-by-tests.md` and run `npm run docsize`: it
  passes, by my reading.

## Tidiness note (the changed lines only; filed, not fixed)

1. Duplicated helper: `eachOffersChoose` repeats the focus-and-read loop the wave-template case already writes inline
   (lines ~273–278); the wave-template case could call it. The `#sbSign [data-planmenu="0"]` → `[data-plansel]` pair
   appears five times; a `pickPlan(id)` helper would shorten the plan, Undo and Redo cases.
2. Longer than the claim needs: the Undo case's comment and the twin plan switches are needed for its set-up; nothing
   else is excess. The `try {` blocks added at column 0 in two cases read oddly against the file's indentation.
3. Titles six months on: clear. "D520 answering Blue removes the question's space: what sat below it moves back up to
   where it was" is clear; the 50 ms × 8 reading is explained in its comment but not why eight (see F8).
