# [TEST-DIET] — the blind reads of the tests' faster attribute search (12 Dec 26, chat 348)

Commit read: cc87d2e53 on `claude/test-diet-348` (`src/testing/fast-attr-qsa.ts`, its test, `marks-guard.ts`,
`vite.config.ts`'s worker limit, the `pc` job's limit). Both readers blind to each other. Findings are open until
each is reproduced by the host as a test that fails before the fix (D590, D3471).

## The brief (the same for both)

You are a blind code reader for the Raptor project (a React flying-schedule app; tests run in vitest with jsdom). Read only; change no file. Do not read HANDOFF.md, raptor-port/docs/superpowers/briefs/2026-12-12-pc-measure.md, or any other reader's report.

The repo checkout: C:\Users\User\projects\Raptor\.claude\worktrees\al-traffic-lines-bug-check-ec060e (branch claude/test-diet-348). Compare against origin/main with git (e.g. `git diff origin/main...HEAD -- <path>`).

What changed (job [TEST-DIET], the owner's ruling D3905: make the test runs faster without losing what the tests prove, the app itself never slower):
1. raptor-port/src/testing/fast-attr-qsa.ts (new) — in the tests' stand-in browser (jsdom) only, Document/Element querySelectorAll calls whose selector is made only of `[attr]`, `#id [attr]` or `#id tag[attr]` parts (comma-separated) are answered by a TreeWalker walk in document order instead of jsdom's selector engine. Installed from raptor-port/src/testing/marks-guard.ts, which is a setupFiles entry of the raptor project in raptor-port/vite.config.ts and imported by raptor-port/src/leavewar/test-setup.ts. FAST_QSA_VERIFY=1 compares every answer with jsdom's own.
2. raptor-port/src/testing/fast-attr-qsa.test.tsx (new) — the standing proof on real App pages.
3. raptor-port/vite.config.ts — `maxWorkers: Math.max(1, Math.min(12, availableParallelism() - 1))` at the root test level (vitest 4).
4. .github/workflows/deploy.yml — the self-hosted `pc` job's timeout-minutes 45 -> 60 (that job runs only when the repo is private).

Claims to test, not to trust: the walk returns exactly what jsdom's querySelectorAll returns for every selector it accepts (same elements, same order, root excluded, the id ancestor allowed above the root); every selector it does not fully understand goes to jsdom unchanged; the returned array is a safe stand-in for the NodeList wherever this codebase uses querySelectorAll's result (src/ and the vendored Tracker in src/tracker, plain JS/JSX); nothing changes in a real browser or in the built app; the node-environment test files (no jsdom) are unaffected; the maxWorkers line behaves on a 4-processor GitHub machine and on a 16-processor PC, and does not break vitest's projects or GitHub's `--shard` runs.

A finding counts only with a concrete failure — the selector or call, what jsdom returns, what the walk returns, the test whose meaning would change — its cause and its exact fix; where you can, show it with a short scratch test you run and then delete. A problem living only in data already stored is not a finding. No style or naming notes. Also give a short tidiness note (three questions of the changed lines: anything unused, anything duplicated, anything that should be simpler), filed not fixed.

End with your findings in your final message: each with severity (important / nit), the file and line, the failure, the cause, the fix — or "No findings".

## Astra (gpt-6-astra, high)

Three findings. No files changed.

1. **Important — [fast-attr-qsa.ts:44](C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e/raptor-port/src/testing/fast-attr-qsa.ts:44): element-scoped answers differ from installed jsdom.**

   Reproduced with:
   ```html
   <div id="eWeek"><div class="day"><input id="box" data-txt></div></div>
   ```
   Searching `.day` with `#eWeek [data-txt], #schedBoard input[data-bfld]` returns **`[]` from jsdom 30.0.1**, but **`[box]` from the walk**. The same mismatch occurs when `eWeek` itself is the search root.

   Cause: ancestor checking continues through and above the root. This breaks the element-root equivalence assertion used by the new proof’s `same()` helper.

   **Fix:** delegate Element queries containing an ID ancestor to original jsdom; retain the accelerated Document path. Update the proof to compare the installed dispatch against original jsdom for these cases.

2. **Nit — [fast-attr-qsa.ts:26](C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e/raptor-port/src/testing/fast-attr-qsa.ts:26): the parser accepts non-CSS whitespace.**

   On that fixture, `document.querySelectorAll('#eWeek\u00a0[data-txt]')` returns **`[]` natively**, but **`[box]` when patched**. With `\u000b`, native jsdom throws **`SyntaxError`**, while the patch returns **`[box]`**.

   Cause: JavaScript `\s` accepts more characters than CSS whitespace. The scratch equivalence assertions fail; the existing parser proof omits these cases. I found no current application call containing these characters.

   **Fix:** replace every whitespace `\s` with `[ \t\r\n\f]`, preserving native handling of everything else.

3. **Nit — [fast-attr-qsa.ts:37](C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e/raptor-port/src/testing/fast-attr-qsa.ts:37) and [line 49](C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e/raptor-port/src/testing/fast-attr-qsa.ts:49): SVG/XML case handling differs.**

   Reproduced with:
   ```html
   <svg id="flowSvg" viewBox="0 0 1 1">
     <linearGradient id="gradient" data-x=""></linearGradient>
   </svg>
   ```
   `#flowSvg linearGradient[data-x]` returns **`[gradient]` natively**, but **`[]` from the walk**. `[viewbox]` returns **`[flowSvg]` natively**, but **`[]` from the walk**.

   Causes: unconditional tag lowercasing and treating `hasAttribute()` as equivalent to jsdom’s attribute-selector matching. Both scratch equivalence assertions fail; these cases are absent from the standing proof.

   **Fix:** preserve each original selector part and use native `matches()` for non-HTML elements and XML documents before applying the HTML shortcuts.

Other checks: worker limits resolved to **3 and 12**, respectively, for both projects; shard selection worked. Tested fallback selectors, used list operations, static snapshots, and installation guards passed. Source inspection found no production import or Tracker-specific NodeList incompatibility.

The full App proof could not start: the read-only sandbox refused the runner’s temporary directory. Findings above were reproduced entirely in memory.

Tidiness, filed here only: **unused:** none found; **duplicated:** comparison checks serve distinct purposes; **simpler:** delegate unsupported cases instead of extending the replacement selector engine.

Rulings: none this session.

## A fresh, blind Opus reader

Blind Opus code read of [TEST-DIET] (branch claude/test-diet-348 against origin/main). I read only the brief, the four changed code files (fast-attr-qsa.ts, fast-attr-qsa.test.tsx, marks-guard.ts, vite.config.ts), deploy.yml's change, and the codebase's own querySelectorAll call sites. I changed no file: my one scratch test was written, run, then deleted, and `git status` is clean.

## What I ran
- `npx vitest run --project raptor src/testing/fast-attr-qsa.test.tsx`: 5/5 passed (exit 0). The walk is really installed under vitest's jsdom: the page is in no-quirks mode and the user agent is matched.
- A scratch test comparing the walk with jsdom's own engine (jsdom 30.0.1, @asamuzakjp/dom-selector) on edge cases. It produced the findings below. It also confirmed these cases agree: the id ancestor above the root, the root left out, duplicate ids, `<template>` contents, an attribute in a namespace, a quirks-mode document's `#Up`/`#up` (jsdom is case-sensitive there too), and an XML document's `[Foo]`/`[foo]`.

## Claims checked
- **Same answer as jsdom for every selector it accepts: false in general, but true for every selector this codebase passes today (finding 1).** I listed every literal selector passed to querySelectorAll in src (455 distinct). The 56 that take the fast path, plus the variable ones that do (`CELL_SEL`, `WEEK_TEXT`, `BOARD_TEXT`, testing-library's `[data-testid]`), use only lowercase attribute names, lowercase HTML tags (`input`, `tr`) and plain spaces. So no test's meaning changes today.
- **Every selector it does not fully understand goes to jsdom: false (finding 1).** It accepts uppercase names and non-CSS whitespace, then answers them with a different meaning.
- **The plain array is a safe stand-in for the NodeList: holds.** Every app call site that takes the fast path (highlights.ts, timegap-paint.ts, board.ts, boardland.ts, histbubble.ts, textedit.ts, Modals.tsx `[data-airi]`, seen.ts, InputsPage.tsx, interactions.ts, mission-role-offer.ts) only uses forEach, length, index, for-of, spread, Array.from or `push(...)`. All of them are TypeScript-typed, so a method a real NodeList lacks (map, filter, concat-flattening) would not compile. The vendored Tracker (plain JS, so nothing type-checks it) uses only class selectors (`#flowSvg .ball` and the like), which never take the fast path. No test checks `instanceof NodeList`, spies on querySelectorAll, or uses `Array.isArray` on a result, except the new proof test.
- **Nothing changes in a real browser or the built app: holds.** fast-attr-qsa and marks-guard are imported only by the raptor project's setupFiles and by leavewar's test-setup (hooks.ts and markcheck.ts only mention them in comments). Install is also refused unless `Document` exists and the user agent says jsdom.
- **Node-environment test files unaffected: holds.** The raptor project defaults to node, and the leavewar files marked `@vitest-environment node` have no `Document`, so install returns at once. Windows a test builds itself with `new JSDOM` (refwin.ts, html.test.ts) have their own prototypes, which stay unpatched.
- **maxWorkers: holds.**
  - vitest 4.1.10's own default in a run is `max(availableParallelism-1, 1)`, so a 4-processor GitHub machine keeps 3, the same as before. His 16-processor PC gets 12, and a 1-processor machine gets 1.
  - Both projects use `extends: true`, so they inherit the same value at the same `groupOrder`. That avoids vitest's "different maxWorkers but same groupOrder" error.
  - `--shard` and the timed sequencer don't touch it, and the CLI `--maxWorkers` and `VITEST_MAX_WORKERS` still override it.
  - The pc job's timeout 45 → 60 is a plain value change.

## Findings

**1. nit: src/testing/fast-attr-qsa.ts, line 26 (`ONE`) and lines 47–55 (`matches`). For selectors it accepts, the walk can disagree with jsdom.**

The failures, from the scratch test in an HTML document. The fixture had `<div id="Box"><svg viewBox=…><foreignObject data-x><rect data-x/></svg>…`:

| Call | jsdom | walk |
|---|---|---|
| `document.querySelectorAll('[viewbox]')` (also `'[VIEWBOX]'`) | `[svg]` | `[]` |
| `'#Box foreignObject[data-x]'` | `[foreignObject]` | `[]` |
| `'#Box RECT[data-x]'` | `[]` | `[rect]` |
| `'[data-mix]'` on a `<span>` given `setAttributeNS(null,'Data-Mix',…)` | `[span]` | `[]` |
| `'#Box [data-x]'` | `[]` | 4 elements |
| `'#Box\v[data-x]'` and `'[data-x]\v'` | throws SyntaxError | 4 elements |

In an XML document, `'#a Sub[Foo]'` gives `[Sub]` from jsdom and `[]` from the walk.

Which test's meaning would change: none today, since no selector in src or the testing library takes these forms. But a future search for an SVG attribute or a camelCase tag, or a malformed selector, would pass or fail differently from the browser without telling anyone. FAST_QSA_VERIFY is not wired into any CI run, so nothing would catch it. The proof test only checks lowercase data-* attributes on HTML elements.

Cause:
- `hasAttribute` lowercases the name only for HTML elements, while jsdom's engine matches attribute names ignoring case.
- The tag is lowercased and compared with `localName`, which is case-sensitive for SVG and XML elements.
- JS `\s` accepts NBSP, `\v`, ` ` and `﻿`, which CSS does not count as whitespace.

Exact fix:
- (a) Accept only lowercase names and CSS whitespace: `const ONE = /^[ \t\n\r\f]*(?:#([A-Za-z_][\w-]*)[ \t\n\r\f]+([a-z][a-z0-9-]*)?)?\[([a-z_][a-z0-9_-]*)\][ \t\n\r\f]*$/`
- (b) Send a non-HTML document straight to jsdom: in the installed function, `if (!parts || (this.nodeType === 9 ? this : this.ownerDocument).contentType !== 'text/html') return orig.call(this, sel)`
- (c) In `walkAll`, test elements outside the HTML namespace (the app's drawn SVG icons) with jsdom's own unpatched `el.matches(sel)`. That means passing `sel` in: `if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' ? el.matches(sel) : matches(el, parts)) out.push(el)`.

The `setAttributeNS` mixed-case attribute on an HTML element would still differ after (a)–(c). React never creates one, so leaving it is acceptable. Better, the file's header comment should state the narrowed contract.

No other findings.

## Tidiness note (filed, not fixed)
- **Anything unused?** No dead code. `jsdomQsa`'s fallback `|| (root as any).querySelectorAll` only matters when install was refused, so it is harmless. `FAST_QSA_VERIFY` has no caller in CI or package.json scripts, so it exists only for a manual run.
- **Anything duplicated?** Two places run the same "same length, same elements in order" comparison: the verify branch (lines 87–91) and the proof test's `same()`. One shared helper would keep them identical.
- **Anything simpler?** `CACHE` also stores `null` for every dynamic selector that misses (`[data-slot="…"]`, `.puck[data-person="…"]`). That is harmless, because each test file gets a fresh module, but caching only hits, or caching only selectors without a quote, would keep it small. Separately, `maxWorkers` now also applies in watch mode: 12 on his PC where vitest's default would be 8. It doesn't matter for `npm test` (`vitest run`); noted only.

Findings: 1 nit (fast-attr-qsa.ts, lines 26 and 47–55), no important findings.

## The host's reproduction and fix (12 Dec 26, chat 349)

Each finding was written first as a case in `src/testing/fast-attr-qsa.test.tsx` ("the installed search agrees with
jsdom on the shapes the blind reads found"), comparing the installed search with jsdom's own, answer or error alike;
all four cases failed before the fix — Astra's important one included (jsdom 30 answered [] for the element-rooted
`#eWeekX [data-txt], ...`, the walk the box), so the fresh Opus's "agreement above the root" was a different case.
The fix, commit aca81998c: an element-rooted search naming an id, and any document not `text/html`, go to jsdom
(`walkAnswers`); the parser takes CSS whitespace and lowercase tag and attribute names only; an element outside the
HTML namespace is tested by jsdom's own `matches`; the header states the narrowed contract (the mixed-case
`setAttributeNS` attribute left, as the Opus reader advised). The app's one id search (`timegap-paint.ts`) is
document-rooted, so it keeps the walk. The proof on the real pages now compares the INSTALLED search with jsdom's.
After it: the file's 9 tests pass; the whole-suite self-check (`FAST_QSA_VERIFY=1`, under the checks lock, 872 s)
found no difference in 1,134 files — the 3 Power Apps sign-in files could not load there (the chat's linked
packages lacked `@microsoft/power-apps`); with the chat's own packages installed they and the proof pass under the
same check, 10 files, 113 tests.

## Astra's re-read of the fix (gpt-6-astra, high — an exported copy of aca81998c)

No findings: the three earlier findings closed; the four new cases fail with the fix reversed (in memory); 4,848
further selector and root comparisons agreed; `matches` inside the walk never calls the patched search; the
testing library's searches agree; the after-paint pass's document-rooted searches keep the walk; the Tracker's
class searches stay with jsdom. Run in memory (the sandbox is read-only), the App tests through an assertion adapter,
not vitest. Tidiness, filed not fixed: the page-comparison helper computes `fastParts(s)` and `walkAnswers(...)`
twice; computing each once would remove the repeat.

## The GPT-6.3 Astra trial (his D3906, 12 Dec 26, chat 349) — the same brief, the same copy

After the Codex tool was updated (0.160 -> 0.177.3; his Codex settings untouched), GPT-6.3 Astra (`-m gpt-6.3-astra`,
high) read the exported copy of aca81998c with the brief GPT-6 Astra had answered above, not shown that answer.
Report: `D:/raptor-work/349-test-diet/astra63-report.md`. Side by side:

| | GPT-6 Astra | GPT-6.3 Astra |
|---|---|---|
| Verdict | No findings | No findings |
| The three findings closed | yes; the four new cases fail with the fix reversed | yes; 18 disagreements before the fix, none after, in 29 comparisons; the four cases fail on the old code |
| Extra comparisons | 4,848 selector and root pairs, all agreeing | more than 127,000 element matches watched: no recursion, no surprise errors |
| Beyond the brief | none | a coverage note: with the XML safeguard removed, or every document-rooted id search sent to jsdom, its in-memory copy of the nine tests still passed — two routing choices no test pins by itself (the code is right in both; not a failure, so not a finding) |
| Tidiness (filed) | the proof helper works out `fastParts(s)` and `walkAnswers(...)` twice | the same repeat; and the header's older sentence about an id ancestor "above the root" is outdated by the narrowed contract below it |
| Limits it named | in memory, the App tests through an adapter, not vitest | in memory, not the full vitest suite |

Neither was wrong; 6.3 found the same and a little more (the coverage note, the outdated header sentence). Both
tidiness points filed, not fixed (D489). The choice between 6.3 and staying on 6 is his (D3906).
