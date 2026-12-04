# A read of the second fix round — fresh Opus reader

Model: Claude Opus 5.5. I read the exported copy `D:/raptor-work/a279/read6` (one commit, chat A279, after the second fix round; the copy's head is the fix-round-2 commit). I read it blind to the other reader, to the earlier readers' reports and to the builders' logs. I did not open `HANDOFF.md`, no handoff block was pasted into my context, and I opened nothing outside the copy and my scratch folder. Proof scripts: `D:/raptor-work/a279/read6-scratch/` (`census.mjs`, `probes.mjs`, `probes2.mjs`, `reg.mjs`). The copy's working tree is clean (`git status --short` printed nothing).

## Findings, most serious first

### F1 — D513 tie order: a sort that breaks the tie by id DESCENDING still passes (RAN)
- **Where:** `raptor-port/src/ui/insights-mix.test.tsx`, "D513 — the flying list is ordered most sorties first, a tie by callsign".
- **Break:** in `src/engine/insights.ts` line 69 I changed `flyerName(a.id).localeCompare(flyerName(b.id))` to `String(b.id).localeCompare(String(a.id))`, and ran `npx vitest run src/ui/insights-mix.test.tsx -t "ordered most sorties first"`.
- **Expected:** the case fails, because the tie is no longer broken by callsign.
- **Happened:** exit 0, 1 passed. Then I put the file back with `git checkout`.
- **Why:** the case has one tied pair. Echo is written first and has the smaller id ('bane'). Bravo is written second and has the larger id ('stiff'). A sort by ascending id, or by written order, puts Echo first, and both of those are now caught. But any tie-break that runs the other way puts Bravo first, just as callsign order does, so it passes. That covers id descending and "the most recently written first". Reasoned for the second, which follows the same arithmetic.
- **Fix:** add a second tied pair whose callsign order AGREES with ascending id and with written order. Use `flyers(5)` → `[echo,bravo,zulu,kilo,lima]` (ids bane, stiff, slipway, dj, nact; 'dj' < 'nact'). Name them `kilo`→'Kilo' and `lima`→'Lima', one sortie each (Yankee goes). Guard `expect(String(kilo).localeCompare(String(lima))).toBeLessThan(0)`. Expect counts `['3','2','2','1','1']` and names `['Zulu','Bravo','Echo','Kilo','Lima']`. Every ordering rule that is not callsign then fails on one pair or the other.

### F2 — the check reads a test held when it skips itself through the destructured context: `({ skip }) => { skip() }` (RAN; the likeliest fail-open form)
- **Where:** `raptor-port/scripts/held-by-tests.mjs`, `skipLike` and `scan`. Both only see a skip that follows a `.`.
- **Input:** `it('T', ({ skip }) => { skip(); expect(1).toBe(2) })`. Also `it('T', ({ skip }) => { skip(process.env.X === '1') })`. In Playwright, `test('T', async ({ page }, { skip }) => { skip(true) })`.
- **Expected:** skipped, or conditional.
- **Happened:** `held`, with no form named (`probes.mjs` A, A2, C).
- **Why it matters:** the destructured `{ skip }` is the form Vitest's own documentation shows for a skip inside a test, so an ordinary edit could write it.
- **Fix:** fail closed on it. In `scan`, if a test's function parameter list (its first or second argument's `(…)`) destructures a name in `SKIP_WORDS`, add a `conditional` flag naming "a skip taken from the test's context". Simpler still, treat any bare call `skip(`/`fixme(`/`fail(` that is not preceded by `.` and is not a declared local function as unplaced, which makes the file conditional.

### F3 — a skip in a helper IMPORTED from another file reads held, and the document promises otherwise (RAN for the check; the document claim is read)
- **Input:** `import { desktopOnly } from './app'` and then `test('T', async ({ page }) => { desktopOnly(); … })`. In the real repo, `desktopOnly = () => test.skip(…)` is defined twice, once in `e2e/leavewar.spec.ts:1789` and once in `e2e/step4-leavewar.spec.ts:24`. Moving that shared helper into `e2e/app.ts` is an ordinary tidy-up.
- **Expected:** conditional.
- **Happened:** `held` (`probes.mjs` B). The check follows only helpers defined in the same file, by name.
- **The document:** `raptor-port/docs/held-by-tests.md` says the check fails a test skipped by "a skip in its body, describe, hook, file or a helper it calls", and that "a helper it cannot follow" fails closed. An imported helper is neither followed nor failed closed. It is simply not seen.
- **Fix, either:**
  - (a) Write in the document: "a helper defined in the same file; a skip inside a helper imported from another file is not seen".
  - (b) Make the check fail closed: for each cited file, read the e2e/src modules it imports by a relative path. If any of them contains a skip-like call, mark every test of the cited file conditional. That is cheap: it is one more `skipLike` over each imported file.

### F4 — the mixed-bar browser case passes when the bar is invisible to the eye because of an ANCESTOR's opacity, or covered by a see-through-to-clicks overlay (reasoned from the source; no browser run)
- **Where:** `raptor-port/e2e/insights.spec.ts`, "D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red has his Insights bar painted as two parts…".
- **Break 1:** in `src/ui/scheduler/21-insights.css`, add `.mission-mix-row .mix-segments{opacity:0}` (or the same on `.ibar .track`). `shown` reads only each part's OWN computed opacity, which stays 1. `elementFromPoint` ignores opacity, so `hit` stays true. Rectangles, widths, order and background colours are all unchanged. The case passes while nothing is seen.
- **Break 2:** an element laid over the bar with `pointer-events:none`, such as a sheen or a sticky band. `elementFromPoint` skips it, so `hit` stays true.
- **Fix:** in `part()`, walk `e` and its ancestors up to `#insightModal` and multiply their computed `opacity`; require the product to be ≥ 0.5. Also require no ancestor `filter`/`clip-path` other than `none`. For overlays, check that `document.elementsFromPoint(x,y)` lists no element above `e` with a non-transparent background. Optionally compare a `page.screenshot({clip})` pixel at each part's centre with the expected colour. That alone closes both breaks.
- **Also, weaker but noted:** the colours are tied only to the counts' own colours, never to "blue" and "red". A change that greys both the blue part and the blue count passes. Two near-identical colours also pass `not.toBe`. Consider adding a hue check: the blue part's blue channel is greater than its red channel, and the reverse for the red part.

### F5 — false failure, loud: any method named `fail`, `skip`, `todo`, `fixme`, `fails`, `skipIf` or `runIf` on an ordinary object (RAN)
- **Input 1:** `fake.fail()` in a `beforeEach` → every test of that describe reads `inverted`.
- **Input 2:** `be.fail()` in a test body → that test reads `inverted`.
- **Input 3:** `reader.skip(2)` → that test reads `conditional`.
- **Input 4:** `list.todo('x')`, or a `.skip(…)` inside a JSX `{…}` or a `${…}`, anywhere in the file → EVERY test of the file reads `conditional`.
- **Source:** `probes.mjs` L, L2 and `probes2.mjs`.
- **How likely:** low today. The census found no such call in any test file, and no app object has such a method. But a fake backend with a `.fail()` switch is a common testing pattern.
- **Fix:** in `scan` and `skipLike`, only treat `recv.skip/fixme/fail(…)` as a skip when the receiver is the test function's own context or info parameter, by name, or is `test.info()`. Leave anything else unplaced only if the receiver name is one of `ctx`, `context`, `testInfo`, `info`, `t`. This stays closed for real skips and stops blaming fakes. Or at least name this limit in the document ("a method of that name on any object counts as a skip").

## The four changed tests

- **insights-mix, D513:** improved. The id-ascending and written-order sorts are now caught; I confirmed the order of the four ids. It still lets through a tie-break that runs the other way (F1). Nothing was loosened: the `-` lines held the same two assertions.
- **msq-b5-role-undo, D521 D522:** sound. I RAN it, and it passes.
  - `homeOn` falls back to `u142` (DEMO_HOME) for anyone with no rows. So 142's seed week shown in 149's place would fail the new guard, and an empty list is already stopped by the `length > 0` guard.
  - One small point, not a finding: the guard's date is written in as `'2026-07-13'`, not taken from the week in view. It is right while the demo week is that week.
  - Nothing was loosened.
- **insights.spec, mixed bar:** it measures drawn rectangles, the thing under each centre, order, a 3:1 width within 1px and colours, so it is much stronger than the unit case. Its gaps are in F4.
  - **Set-up:** it leans on the demo week. Monday wave 1 formation 2 must have a second aircraft with a back-seater who flies 4 sorties, all blue. If the demo changes, the three count assertions (3, 1, 4) fail loudly. They cannot let it pass for the wrong reason.
  - **The 3:1 proportion:** it cannot tell a share of all his sorties from a share of only the answered ones, because this man has no unanswered or standby sortie. That is a limit of one case, not a fault.
- **insights.spec, D520 answering removes the question's space:**
  - **The wait:** it observes the schedule's own React-owned container (`#eWeek` / `#sbBoard`, stable `<div>`s in `EditWeek.tsx:269` and `SchedBoard.tsx:853`). The question node is inserted inside it (`mission-role-offer.ts` `at.after(node)`), so the space being put back is a change it sees.
  - **Never at rest:** nothing in the app changes that container on a timer. The only `setInterval` in the app is the page-claw's, which reads and does not write. So a page that never rests is unlikely, and the 15 s cap fails loudly if it happens.
  - **At rest too early:** possible only if a redraw comes more than 600 ms after the last change. The save's own 300 ms wait sits well inside that. If that wait is ever raised past about 500 ms, this wait could end before the save's redraw.
  - **What was asserted before:** the old "stays for eight readings" is replaced by "one reading after a 600 ms quiet spell", which is at least as strong. The new "neither the question nor the Change mission role line is on the page" is an addition. Nothing that was asserted before is lost.
  - One small point: `Promise.all(live().map(a=>a.finished))` rejects if an animation is cancelled at that moment. That would be a loud flake, and it is rare, because the quiet spell already requires that no animation is running.

## The check script

- **False failures on live tests in this repository:**
  - I RAN the check over all 1,177 test files: 17,169 tests. 232 read as not held, in 21 files.
  - Every one I looked at is genuinely skipped, conditional or inverted. Examples: browser `test.skip(<condition>)` cases for phone or desktop only; `it.skip`, `it.todo` and `it.fails` in the Leave War tests; `src/storage/contract.test.ts`, whose tests sit inside `if (faults)` and inside a function called per backend.
  - I also probed 20 ordinary shapes from this repo's style: a `!` or `?:` or a generic type ending the line before, `interface`, `type`, `enum`, `class`, `declare`, a return type, `satisfies`, `for…of` with template titles, `describe.serial`, a timeout option, `vi.mock` before a describe, and an `if` inside a hook. All read `held`.
  - So the check raises no false failure on how this repository writes tests today. The only class I found is F5.
- **The real register:** it has no rows yet, so `checkRegister` returns nothing. The two cases this round added or changed in `insights.spec.ts` both read `held`.
- **Every result that is not `held` fails `npm run docsize`:**
  - `checkRegister` has a branch for each of missing, skipped, inverted and conditional, plus errors for a row, a file or a runner. Those are the only states there are.
  - `structure()` spreads its result into `st.fails`, which goes into `failures` unconditionally. No `Docs-guard-allow` filter touches it.
  - `docsize-selftest.mjs`, "the held-rules register naming a test title that does not exist fails, by name", expects a failure. Remove the call from `docsize.mjs` and that scenario turns red. Reasoned, not run.
- **`notRun`:**
  - It reads `testMatch` from `playwright.config.ts` text. It does not read `testIgnore` or `grep` in that file, or a `--project` list in the workflow; none is in use today.
  - For `src/` it uses a fixed include list rather than reading `vite.config.ts`'s `exclude`, so a new exclude would not be seen.
  - Neither is a present fault. The document should say both limits.
- **The check's self-test:** `node --test scripts/held-by-tests.test.mjs` passes, 50 of 50 (RAN).

## The three likeliest fail-open forms (as the brief asked, no more)
1. The destructured context skip, `({ skip }) => skip()` (F2).
2. A skip helper imported from a shared e2e module (F3).
3. An early `return` guard in a test body, `if (!cond) return`. The test runs and passes with its assertions never reached. The check reads it held. The document covers this only under "it cannot see a weakened assertion"; it is worth naming plainly in that sentence.

## Seen in the app, not part of this change
- The legend's text spans carry the same `mix-blue` / `mix-red` class as the bar parts, so the stylesheet paints the legend's words with the bar's block background as well as their `:before` dots. This is from reading `insights-html.ts:23` and `21-insights.css:10`; not looked at in a browser.

## Explicit negatives
- `insights-mix.test.tsx`: the guard is right for the current roster; there is no other leak (the afterEach puts PEOPLE and DAYS back).
- `msq-b5-role-undo.test.ts`: the new guard cannot pass on 142's week; checked through `homeOn` and its fallback.
- `insights.spec.ts`: no fixed waits remain in the two cases; tracking is per test context.
- `held-by-tests.mjs`:
  - No crash on any of the 1,177 files.
  - An unclosed fence, a row with no opening pipe, an odd file ending, and a third cell that is no span are all errors, as the document says.
- `docs/held-by-tests.md`: apart from F3, and the limits named under `notRun` and F5, its promises match the code.

## Not checked
- No browser run (by instruction). F4 and the D520 wait are reasoned from the source and the style sheets.
- `docsize-selftest.mjs` was not run with the call removed; that is reasoned.

## Tidiness note (filed, not fixed)
- The mixed-bar case's `part()` repeats the "drawn and under its centre" measurement that the file's `drawn()` helper already does for the question. It could be one helper.
- The D520 rest-wait would be worth a named helper if a second case needs it.
- Every title reads clearly six months on.
