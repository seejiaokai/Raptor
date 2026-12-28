PLAN-622-FABLE-2

| Finding | Verdict |
|---|---|
| Astra 1, repeated ids | Taken: no id in any single-result search; the kept two-part shape hands the whole search over unless exactly one element carries the id |
| Astra 2, text that changes under lowercasing; zero characters | Taken: `=` only, values of printable ASCII, a case-only difference hands the whole search over |
| Astra 3, prefixed names, namespaced attributes | Taken: each is a doubt, and a doubt hands the whole search over; the odd-name cache holds spellings only |
| Astra 4, asking one element cannot settle a search | Taken: on any doubt the original whole operation runs; own document only; connected roots for searches |
| Astra 5, array in place of a NodeList; more than one turned test | Taken: a real jsdom NodeList is returned; both turned expectations listed (§1a) |
| Astra 6, the proof can pass without proving | Taken: one kept record, failed after each test and at the file's end; re-entry guard; counts printed by every part; planted-difference tests. "Off against on" taken as the baseline comparison of §6 |
| Astra 7, React pin changes more than warning text | Taken: §1b says what, decides by tests, and the pin is the first tool dropped. A separate full run for it alone: not taken (20 machine-hours share; R1 against the baseline covers results) |
| Astra 8, two guards will reject | Taken: verified. `held-by-runners.test.mjs` and `deploy.held.yml` are in the build order; `docs-guard.held.yml` is named and not touched (§6) |
| Astra 9, permanent splitting rule too strong; wrong row | Taken: the rule now says refresh and look first; the chosen layout modelled under overlap (25.0) |
| Astra 10, no proof of what GitHub tested | Taken in another way: the pull request's run records the tree it tested; the merge's tree must equal it. No ancestry reasoning left |
| Astra 11, one page, partial re-runs | Taken: 100 a page and the count checked. Partial re-runs stay allowed: a re-run keeps each passed job's first start time (Opus saw it on run 51951122673), so the age rule holds. Docs guard as a fifth proof: not taken, it does not touch the built files |
| Astra 12, fallback bypasses the day limit; `public/*.md` | Taken: the push route uses the proof alone, no notes exception, no older success. The `public` note is filed (FIND 5); none is there today |
| Astra 13, repeat may not start or survive | Taken: same path list on both workflows, a repeat must be listed, a by-hand run no longer cancels main's |
| Astra 14, failed repeat still published | Taken: proof 5, read at the decision and again before the write; by-hand and late runs never use the early proof |
| Astra 15, queue does not prove current | Taken in part: main's newest commit must be the merge at the decision and again before the write. A published-identity record: not taken tonight, the normal route has run without one since 5 Dec; filed |
| Astra 16, the chat can miss a failure | Taken in part: a served merge whose own repeat failed is a PROBLEM at once; both watches start at the merge. A GitHub-side alert: not tonight (host's steer 4) |
| Astra 17, live-check decision table | Taken: exact order in §4 |
| Astra 18, reverting one merge | Taken: app files only, its limits and its authority stated; no merge onto a red main |
| Astra 19, evidence that every test survived | Taken: counted lists with project, file, full title and outcome |
| Astra 20, proof before the changes it covers | Taken: tools frozen, then P; any later tool change needs P again; final commit's run green before merge |
| Astra 21, the timer test can test the wrong timer | Taken: §5 |
| Astra 22, narrower permissions | Taken in part: no new permission. Splitting build from publish: not taken tonight, it rebuilds the publishing job; filed |
| Opus 1, order, first match, repeated ids | Taken, narrower than his three rules: no chains at all but one kept two-part shape |
| Opus 2, array hides a real error | Taken: real NodeList |
| Opus 3, swallowed difference; vitest's own limits; P again | Taken |
| Opus 4, failed repeat published | Taken: proof 5 |
| Opus 5, whole revert refused | Taken: verified in principle (rulings rows); app files only |
| Opus 6, only a running chat notices | Taken: the merge steps read main's newest app run. Session-start line: a later proposal to him only |
| Opus 7, dry run on a notes merge | Taken: four app merges with `--now` |
| Opus 8, 30 to a page | Taken |
| Opus 9, `checks: read` not needed | Taken |
| Opus 10, no path filter | Taken |
| Opus 11, retry before "not proved" | Taken |
| Opus 12, re-run cancels a newer run | Taken |
| Opus 13, docs guard's held copy | Taken in another way: the new tests run in `build`, so the docs guard and its copy do not change |
| Opus 14, sampling keyed by selector | Taken: keyed by shape |
| Opus 15, times from one run | Taken: first from R1, then the average of R2 and R3 |

# The plan

Builder: Opus 5.6, high. No full suite on the PC. Never push while the pull request's run is going. Window: 04:35 to about 08:35.

## 0. Target, unchanged in kind

- Trial run 52160421182: scheduler unit time down 13%, Leave War 26%; 22.4 min with two other chats' runs sharing the machines.
- Chosen layout by the model, unit parts first as built: **15.0 min alone (1 in 10 over 15.8); 25.0 when two full runs overlap (26.1)**. Today 20 to 21 and 26 to 28. Floor: 214 machine-minutes ÷ 20 machines = 10.7.
- The narrower search tool may give back a little of the 13%; the first run says how much.

## 1. The tools

### 1a. `src/testing/fast-select.ts` replaces `fast-attr-qsa.ts`: few shapes, each provably jsdom's

**What it answers (nothing else):**

| Method | Root | Selector |
|---|---|---|
| `querySelectorAll` | the test's document, or a connected element of it | a comma list of compounds; from the document only, a part may also be `#id [attr]` or `#id tag[attr]` (the two shapes main answers today) |
| `querySelector` | the same | one compound, no comma, no id |
| `closest`, `matches` | any element of the test's document | a comma list of compounds, no id |

- A compound is one or more of `.class`, `[name]`, `[name="value"]`, with no tag, no `*`, no combinator, no pseudo-class.
- `name`: lowercase `[a-z][a-z0-9_-]*`, never `id`, `class` or `lang`. `value`: quoted, one or more printable ASCII characters, no quote or backslash. Only `=`.
- Only where the owner document is `globalThis.document`, `text/html`, standards mode. `sel` must be a string.
- These carry the hot searches the four profiles name: `ui/highlights.ts` (`.puck[data-person]`, `[data-warnkey]`, `[data-slot],[data-fill]`, `[data-inpseat]`, `[data-bfld]`, `.armed`, `.sb-fresh,.sb-fresh-out`, `.oktake,.oktake-f` and its `closest` lists), `ui/histbubble.ts` and `ui/timegap-paint.ts` (`closest`, and `#eWeek [data-txt], #schedBoard input[data-bfld]`), the tests' `tid` and `lines` (`[data-testid="…"]`), `[data-wsel="…"]`, `.day[data-day="N"]`, the Leave War's `[data-testid="head-…"]`. By the call sites, about 85 to 90% of the search time in the four profiles; the stats mode below measures it.
- Left to jsdom on purpose: every id search (`$('#x')`, `#eWeek [data-txt="k"]`), `:not`, `>`, any chain (`ui/floatwin.ts` `warningBand`'s two selectors, about 4% of two profiles), tag-only searches.

**A doubt hands the WHOLE operation to jsdom's original method. No element is ever put to `matches` one by one.** A doubt is any of:
- an element on the walk carries an attribute with a capital, a colon or a namespace whose lowercased name, or part after the colon, equals `class` (when the selector has a class part) or a `name` the selector uses (the `<svg viewBox>` against `[viewbox]` case);
- a class token, or an attribute value, equal to the selector's only when case is ignored;
- for the kept two-part shape: not exactly one element with that plain `id`; an `id` attribute of the odd kind above; for its tag, any element that is not HTML-namespace with no prefix whose lowercased local or qualified name could be the tag.
- The odd-name cache maps a spelling to a boolean, nothing about an element or a page.

**The answer is a real NodeList.** Take one from the original method on an empty detached element (`orig.call(EMPTY, 'i')`), and put the found nodes in its `_list` (jsdom's own static list: `NodeList-impl.js`, `_isLive` false). So `instanceof NodeList`, no `map`, `item()` and its errors are jsdom's.

**A difference can never be lost.**
- Every difference, and every error kind that differs, goes into one module record and is thrown at once.
- An `afterEach` and an `afterAll` in the set-up fail while the record is not empty. Nothing clears it but being reported.
- While the original runs for a comparison a flag is up; a patched method entered under the flag passes straight to its original.

**Proof, in this order**
1. **Differential test** (`fast-select.test.tsx`), red first on the trial's code: seeded random selectors, in and out of the grammar, over seeded random trees with svg, capitals, colons, namespaced `id` and `class`, prefixed elements, repeated ids, nested same-class trees, case-only values, detached trees. For each method it compares members, **order**, first match, error kind and the list's type against the original. Fixed cases by name: Astra's `#x.wanted` pair and its reverse, `ΟΣΑ`, a zero character, `p:div`, `[viewbox]`.
2. The real pages, as today's test.
3. Planted-difference tests (`_plant()` for tests only): thrown inside a caught handler, in a `beforeAll`, in an `afterAll`: each still fails.
4. **Run P, the whole suite on GitHub, after the last change to the tools.** Branch `claude/faster-checks-622-proof` = the frozen build plus one commit: `FAST_QSA_VERIFY: '1'` in the `env:` of the unit job's Test step in `deploy.yml` (not `vite.config.ts`: the Leave War project sets its own `env`), `testTimeout` 90,000 and `hookTimeout` 60,000 in both projects, unit `timeout-minutes` 60. Started by hand. With it on, every answered search also runs the original and compares. Each test file prints one line at its end: answered, compared, handed over, differ. **P counts only if all 14 unit parts are green and the builder's sum over their logs shows comparisons above zero in both projects and for each of the four methods.** The sums and the run id go on the evidence sheet and in the file's head.
5. **Any later change to `fast-select.ts`, `react-traces.ts`, `marks-guard.ts` or a set-up file needs P again.** No exception for "small".
6. Every run, for ever: uses number 1, 10, 100, 1000 … of each (method, **shape**: the selector with its values taken out) in a test file are compared the same way.
7. A canary at install (fixed selectors on a fixed tiny tree with the odd cases, and the list's fields) throws in every test file if jsdom changed. `PROVED_ON` (jsdom 30.0.1, `@asamuzakjp/dom-selector` 8.3.0) is held by a test: a bump is red until P is run again.

**Switches:** `FAST_SELECT=0` off; `FAST_SELECT_STATS=1` prints, at each file's end, the handed-over searches by shape with their count and time.

**Turned expectations, to name in the closing report (D4503; his go of 03:37 to question 1):**
- `.puck[data-person]` and `[data-slot="1"]` were "left to jsdom"; now "answered, as jsdom answers".
- An answered search returned an Array (`Array.isArray(got)`); now every answer is a NodeList, and "answered by the walk" is shown by the tool's counter.

Rejected: Opus's three hand-over rules with the wide grammar (sound by his 102,000 cases, but wider than the profiles need) · per-element `matches` on doubt · an Array subclass with methods hidden.

### 1b. `src/testing/react-traces.ts`: kept, decided by tests, dropped first if any is unclear

- What the pin changes, all of it (React 19.2.8 source): the "made by" lines in React's own warnings and `captureOwnerStack()`; React no longer reads a component's `displayName` or `name` when an element is made; every element carries one shared debugging task in place of its own (`console.createTask` exists in Node 22; the task's `run` calls the function either way). React is already in this state after 10,000 elements within a second.
- Tests, red first: two elements share one `_debugStack` · a missing-key warning still reaches `console.error` · an error boundary's `componentStack` still names the thrower, by JSX and by `createElement` · a rejected render still reports · **nothing under `src/` defines `displayName`, or calls `console.createTask` or `captureOwnerStack`** (none today; this test is what makes the two extra changes unobservable, and goes red the day one is added) · React's source still holds the `1e4 >` line; a missing field throws at install.
- `REACT_TRACES=1` turns the pin off; the tool's own tests run under both.
- If any of these is not green within 20 minutes of work: remove its one line from `marks-guard.ts` and ship without it.

### 1c. One profile look, after commit 3

- Run the four profiled files with `FAST_SELECT_STATS=1` (light jobs). A handed-over shape is added only if it is 8% or more of a profile and fits the table's rule with no new kind of doubt. At most one addition, 20 minutes, then the tools are frozen. Everything else to [TEST-DIET] with its share.

## 2. Long files stay whole

- Cutting changes the chosen layout by 0.2 min at the slow end. No file is cut. The host tells him this departs from the outline he approved, with the two rows.
- New assertion in `shard-plan.test.ts`: a file over 1.25 of one worker's share of its part (project total ÷ parts ÷ 3) is red, with the message "refresh the times first; cut the file only if it still stands on fresh times in two runs and that part finishes last". Red today on the stale times, green after the refresh.

## 3. Parts

- Unit: scheduler **10**, Leave War 4. Scheduler browser: **5** parts by time. The rest as now. Order as D4632.
- In the same commit: `scripts/held-by-runners.test.mjs` lines 331 to 339 to exactly 14 unit legs and the nine named browser legs (`geometry-raptor-part1of5` … `part5of5`, then the four Leave War legs).
- Times: `unit-times.mjs` and `e2e-times.mjs` from R1; again from R2 and R3 together in the records commit.
- A by-hand run of the checks gets a group of its own, so it no longer cancels main's run: `group: ${{ github.event_name == 'pull_request' && format('pages-pr-{0}', github.event.pull_request.number) || github.event_name == 'push' && 'pages' || format('pages-hand-{0}', github.run_id) }}`. **The same line in `raptor-port/scripts/ci/deploy.held.yml`.** P then needs no group change.

## 4. The link's early update: fail closed, few parts

**The record.** In `deploy.yml`'s `build` job, pull requests only: `git rev-parse 'HEAD^{tree}'`, then `actions/upload-artifact@v4` with `name: tested-tree-<that id>`, a one-line file, `retention-days: 2`. Every job of a run checks out the same commit, so this names the files the run tested.

**The trigger.** `pages.yml` gains `push: branches: [main]` with **the same `paths:` list as `deploy.yml`'s push**; the list test in `checks-passed.test.mjs` is extended to hold the two equal. The `main-link` job's `if` gains the push. No new permission: `actions: read` and `contents: write` as now.

**The decision on a push uses the proof alone**: no "newest checked commit" fallback, no notes exception. `node raptor-port/scripts/ci/early-link.mjs prove`, with `SHA` = `github.sha`, `BEFORE` = `github.event.before`. All must hold:
1. M has exactly two parents and its first is `BEFORE`.
2. Among `deploy.yml` runs with `event=pull_request&head_sha=<M's second parent>`: none completed in failure or timed out; one is `success`, from this repository, and its artifact list holds exactly one `tested-tree-<T>` with T equal to M's tree (40 hex).
3. In that run's latest jobs: `checks passed`, `build`, `held by the runners`, `tracker (smoke)` and `code check` are `success`; no job failed or was cancelled.
4. The oldest `started_at` among those jobs is under 24 hours old and not in the future.
5. The repeat: a `deploy.yml` push run for M is listed, and none for M completed in anything but `success`.
6. Main's newest commit is M.

- Every list is read 100 a page and refused unless the count fetched equals `total_count`.
- A read that fails or cannot be parsed is asked three times, 10 seconds apart; a clear "no" is never asked again. Anything still unread is "not proved". The reason goes to the log and the step summary. The link then waits for main's own run, as today.
- **After the build, before the write:** `early-link.mjs still` reads 5 and 6 again; "no" skips the publish.
- On `workflow_run` and by hand the job's lines are exactly today's; the early proof is never used there.
- (Replaced: `2026-12-28-live-check-redesign.md`.) `mainLinkGo` is not changed. After a green repeat the normal route publishes the same commit: `unchanged`.

**Tests** (`scripts/ci/early-link.test.mjs`, run by a new step in the `build` job, so `docs-guard.yml` and `raptor-port/scripts/ci/docs-guard.held.yml` do not change): each proof failing alone; notes-only run (`build` skipped); a fork; a squash; first parent not `BEFORE`; two records; record of another tree; 31 jobs over two pages; a failed and a cancelled repeat, at the decision and at `still`; main moved on; a re-run with old start times; unread answers.

**Dry runs before the switch goes in** (`early-link.mjs --say <sha> --now <time>`, read-only, publishes nothing):
- app merges `2dc7bd4d8d`, `d472a7e82`, `ee37559cf`, `bbaba120d`, `--now` an hour after each: every proof reads "holds" except 2's record, which must read "no record" (they predate it);
- pull request 1086's merge: "not proved", `build` skipped;
- this job's own run R2: its record equals `git rev-parse 'HEAD^{tree}'` of the pushed commit.
- These use the builder's own sign-in. The workflow's token is first proved on this job's own merge, where any refusal fails closed and is named in the summary.

**`live-check.mjs`, exactly**
- `linkPart`: the test "a successful link run published a commit that holds the merge" (served or not), and the unreadable-log guard, move above `if (checked.state !== 'ok')`. Everything below that line is unchanged, so it still runs only when a green check exists.
- `judge`: when the link part is ok and the merge's **own** run (`sha` equal) completed in anything but success or cancelled, and no holding run succeeded, the checks part is bad at once ("its own repeat failed; the link already shows it"), even while a later merge's run goes. Without a served link the present waiting stands; the existing test is not turned.
- New flag `--link`: ends with `ON THE LINK` and exit 4 when the link, the notes check and Vercel are done, the checks wait, and a repeat run is listed as not finished. Without the flag nothing changes: `LIVE` still needs the repeat.
- Tests: every row of link (not published, published not served, served, unread, failed) against repeat (none listed, queued, running, green, failed, cancelled).

**Who notices a red repeat**
- The merging chat: at the merge it starts both in the background, `live-check <n> --link` and `live-check <n>`. `ON THE LINK`: the one notification, with the link. The second ends `LIVE` (a line in the chat, no second notification) or `PROBLEM` (a new stop: notify him).
- Every chat, before every merge: the steps' first act under the lock reads main's newest app run (`gh run list --workflow deploy.yml --branch main --event push --limit 1`). Red, timed out, or cancelled with nothing after it: nobody merges onto it; look, tell him.
- Not built tonight: any hook or setting. A session-start line saying main's newest app run is red is a later proposal to him.

**On a red repeat** (28 Dec 26: `put-back.mjs` was built, read, and taken out before the merge, for nothing uses it while the early update is off; its reads found it could lose files in rare cases. The steps carry the work by hand, in a fresh copy.)
1. Tell him at once.
2. `gh run rerun <id> --failed`, once, **only when no newer main run exists**; otherwise watch the newer one, which holds the merge.
3. Red again, or a real fault: **put back the app's own files only.** A branch level with main; every file the merge changed that is not a note goes back to what it was at the merge's first parent (added ones removed); every note stays; one line in the job's handoff block and backlog item says the app change is out. The files are laid back by hand, as described here (the script for it was taken out on 28 Dec 26, `80a60218ad`; it is in git at `f3c19d628e`). Pull request, full check, merge under the lock; the link follows by its own proof.
- Its limits, said plainly: the fault can show for about 45 minutes (repeat, one re-run, the put-back's own check) · with another app merge on top it is not used; fix forward · the job's branch must undo the put-back before it lands again · if the docs guard objects to a note that names a removed file, that note is mended in the same pull request · Vercel follows main as always.
- (Set aside 28 Dec 26: the put-back waits for his "merge live" until he says otherwise, D4638's open reading.) Authority: the put-back merge needs no fresh "merge live" (his approved words of 03:37: "fixes a real fault or puts the old version back"); a fix does. This is a named exception for D4638 and `shipping.md`, written by Opus, checked by a fresh Opus, and told to him in the report.

Rejected: ancestry reasoning in place of the record · the proof tried on by-hand and late runs · reverting the whole merge (the docs guard refuses lost rulings) · a published-identity file · a second publishing job.

## 5. The small ones

- **[LIVE-CHECK-EMPTY-LIST]:** in `allFiles()`, an empty list asks GitHub's comparison `M~1...M` (it lists 300 for `2dc7bd4d8d`); unread stays unread; files there make it an app change, 300 or more adding a marker that is no note; none there keeps today's reading.
- **The press-eater's timer (`AskCard.tsx:85`):** cure in the tests. `resetAnswerTwin()` also ends the press-eater (one line; a tests-only switch). `src/testing/press-eaters.ts`, imported by `marks-guard.ts`: an `afterEach` calls it only where `ui/AskCard` is already loaded (the check `entry-checker.ts` uses). Red-first test, by the real route: a card up, a press **outside** it, the **same pointer's release**; assert the 400 ms timer is pending and a following click is eaten (the premise); reset; the next ordinary press goes through, advancing 400 ms does nothing, a timer the test set itself survives. With fake and real timers, once in each project.
- **`deploy.yml` head, lines 5 and 6:** the Pages site is back (D3356); part counts brought up to date. Comments only.
- **Minutes in the rules:** `shipping.md` line 93 names no figure and points to the steps; `shipping-steps.md` line 153 carries the measured figure with its date and "longer when several chats' runs share GitHub's machines".

## 6. Order, runs, what is dropped

| # | Commit | Red first |
|---|---|---|
| 1 | [LIVE-CHECK-EMPTY-LIST] | its case in `live-check.test.mjs` |
| 2 | Press-eater ended between tests | §5's test |
| 3 | `fast-select.ts` in, `fast-attr-qsa.ts` out, `file-map.md` | the differential test on the trial's code |
| 4 | `react-traces.ts` | its tests |
| | **Push, open the pull request: R1.** Then §1c's look; then the tools are frozen | |
| | **P** on the proof branch, started as soon as R1 is green and the tools are frozen | |
| 5 | Parts 10 and 5; times from R1; the share assertion; `held-by-runners.test.mjs`; the by-hand group with `deploy.held.yml`; `deploy.yml` head | the assertion; the leg-count test |
| 6 | The record step; `early-link.mjs` (`put-back.mjs` taken out again), their tests and the `build` step; `live-check.mjs` | their cases |
| 7 | **The switch:** `push:` in `pages.yml` with its path list, the extended list test, and every rule and step that speaks of the early link | the list test |
| | **Push: R2**, then `gh run rerun` of it: **R3** | |
| 8 | Records, minutes from R2 and R3, times from both, evidence sheet | Docs guard |
| | **R5** on the last commit: green before the merge; the third timing | |

- **What each run proves:** R1: no result changes with the tools (against the baseline). P: every search of every test answered as jsdom answers. R2: the layout runs every file once. R2, R3, R5: the minutes.
- **Every test still run (D1089):** compare main's last green run (52148323426) with R1 and with R5 as counted lists of (project, file, full nested title, outcome); existing skips and the canaries must be the same; a missing, doubled or newly skipped case is red; retries listed apart; the only differences allowed are this job's own tests, by name.
- **Dropped first when time runs short, in this order:** §1c's look · the second times refresh · R3 · `put-back.mjs` (the steps then carry the hand recipe) · the trace pin (one line) · commit 7, the switch, which then waits for a pull request of its own. **Never dropped:** P after the last tool change, the test comparison, the guards.
- **How the parts separate:** each tool is one line in `marks-guard.ts`; with the search tool out, `fast-attr-qsa.ts` stays as on main and the times are taken from a run without it. The layout needs neither tool. Without commit 7 the early link is inert: the record is harmless, `--link` never sees an early publish, and no rule speaks of it.
- Reads of the finished code: one Astra, one fresh Opus, blind. A fix that touches a tool needs P again.
- After the merge: one line to every running chat (D4401).

**What could make a green run mean less, and its guard**
- A search answered other than jsdom would: the narrow table, whole-operation hand-over, differential test, P, sampling, canary, version pin.
- React's pin hiding something: its six tests, the source test, the off switch.
- A file in no part: `shard-plan.test.ts`, `e2e-parts.test.mjs`, `held-by-runners` and its fixed-count test.
- The link showing a merge whose repeat fails: the six proofs, read twice; what may merge is unchanged.
- No test is removed, skipped, loosened or given a longer limit outside the proof branch.

## Open doubts

1. What `orig.call(EMPTY, 'i')` costs per answered search. If it shows in the stats, make the list once per file and copy its prototype chain is not allowed; instead hand `querySelectorAll` back to jsdom for small pages.
2. How much of the 13% the narrow table keeps. R1 says; the target stands on the layout, not on this.
3. Whether the workflow's own token reads the artifact and run lists as the builder's does. First proved on this job's merge; fails closed.
4. Whether the docs guard accepts a put-back that leaves notes naming removed files. Unknown until one is made; the limit is stated.
5. The model is good to about a minute and a half, for a run alone.

Only the owner can decide: nothing. To tell him: the file cuts are not built and why; the put-back merges without a fresh word, as his approved wording has it; a session-start line for a red main is offered for later.

FIND 1 | NOT THE APP | `src/testing/fast-select.ts` on branch `claude/faster-checks-622-trial`: differs from jsdom on `[viewbox]`, case-only values, repeated ids, order and first match of chains, and returns an Array; never merged as it stands
FIND 2 | NOT THE APP | `raptor-port/src/testing/fast-attr-qsa.ts` on main: `[href]` against an HTML element's `xlink:href` differs from jsdom, a repeated id in `#id [attr]` differs, and its answers are Arrays; goes when the file is replaced
FIND 3 | NOT THE APP | `raptor-port/scripts/ci/e2e-times.json`: stale since the multi-squadron build; refreshed in commit 5
FIND 4 | NOT THE APP | `.github/workflows/deploy.yml`: a by-hand run joins main's group and cancels main's run (cured in commit 5); job `build` uploads a Pages bundle nothing reads (left)
FIND 5 | NOT THE APP | `raptor-port/scripts/ci/checks-passed.mjs` `NOTES_ONLY`: a `.md` under `raptor-port/public/` would count as a note though the build copies it; none is there today
FIND 6 | NOT THE APP | `.github/workflows/pages.yml`: nothing records which commit the main link shows, and the whole publishing job holds write permission; both left, filed for [CHECKS-TIDY]
