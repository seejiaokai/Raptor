PLAN-622-FABLE

# Faster GitHub checks and the link's early update: the build plan (chat 622, 28 Dec 26)

Planner: Fable 5.2. Nothing in the checkout was changed. Scratch: `D:/raptor-work/622/plan/` (`mk-sim.mjs`, `sim-trial.mjs`: chat 618's arithmetic model with the trial's file times put in).

## 0. What the evidence says (read before the decisions)

- **Trial run 52160421182** (both cures in, today's 8+4 layout, stale times): 22.4 min end to end, but two other chats' full runs and a break-test run shared the 20 machines, and two browser parts waited 8 to 10 min for one. Unit test time: scheduler 16,939 s to 14,664 s (13%), Leave War 4,315 s to 3,201 s (26%). Slowest files now: warswitch 574 s, histjump 571, msq-guard-open 507, escmembers-shown 459.
- **It ended red on the tool's own test file only** (`src/testing/fast-attr-qsa.test.tsx`, 2 tests): every other unit, browser and smoke test passed with both cures in. One red is a real fault of the trial walk (`[viewbox]`, §1); the other is the old contract "every other shape is left to jsdom", which the wider tool ends on purpose (a turned test: name it in the closing report under D4503, his go of 03:37 to question 1 allowing it).
- **The floor is machine-minutes, not the longest file.** With the tools, a run is about 214 machine-minutes; 20 machines give 10.7 min if packed perfectly. The model (400 tries each, real spread of machine speed 0.73 to 1.30):

| Layout (unit raptor + Leave War, scheduler browser parts) | machine-min | middle | 1 in 10 over |
|---|---|---|---|
| today's 8+4, 4, stale times (the trial as run, alone) | 211 | 18.6 | 20.9 |
| 8+4, 4, times refreshed | 211 | 17.1 | 18.4 |
| **10+4, 5, long files whole** | 214 | **14.9** | 15.6 |
| 10+4, 5, files over 5 min cut | 214 | 14.9 | 15.4 |
| 12+4, 6, cut | 217 | 15.0 | 15.5 |
| 20+6, 6, long files whole | 244 | 15.1 | 15.7 |
| 20+6, 6, cut (38 jobs) | 225 | 13.8 | 14.3 |
| 12+4, 6, cut, two full runs at once | 217 | 24.9 | 25.6 |

- **Honest target: about 15 minutes alone (14 to 16), from 20 to 21; about 25 when two full runs overlap (26 to 28 today).** Each further 10% off unit time is worth about 0.8 min. Under about 11 is not reachable without removing work. This matches what he was told on 28 Dec (14 to 15, not 18 to 21). No figure goes into a rule until three green runs are measured (§6).

## 1. The tools

**Ship both cures, as two files, both rewritten from the trial, not copied.**

### 1a. `src/testing/fast-select.ts` replaces `fast-attr-qsa.ts`
- Delete `fast-attr-qsa.ts`; its shapes are a subset. Its test becomes `fast-select.test.tsx` (same real-page comparisons, widened). `marks-guard.ts` installs it. `docs/file-map.md` in the same commit.
- Grammar as the trial: lowercase tag or `*`, `#id`, `.class`, `[name]`, `[data-*|aria-* = ^= $= *= "value"]`, joined by space, `>`, comma. Take `lang` out of the names. From an element: one compound, no id (jsdom 30's own answer to chains and ids from an element is not copied). `matches`, `closest`: the whole grammar. Only an HTML document in standards mode. Everything else to jsdom.
- **The fault found, and the rule that cures the kind, not the case.** jsdom's engine (`@asamuzakjp/dom-selector` 8.3.0, `matcher.js` `matchAttributeSelector`) does not follow the standard: in an HTML document `[name]` matches any attribute whose lowercased name, or its part after a colon, equals `name` (so `[viewbox]` finds `<svg viewBox>`); and a valued attribute is compared with both sides lowercased. The trial compares names and values exactly. jsdom also carries a second engine (`nwsapi.js`), so reading one function is no proof.
- **So the walk decides an element only when every reading agrees, and puts a doubtful element, that one alone, to jsdom's own `matches`** (the method kept from before the patch). Three answers a part: yes, no, doubt.
  - `[name]`: yes when an attribute is named exactly so; no when no attribute's lowercased name, nor its part after a colon, equals it; else doubt.
  - `[name op "v"]`: doubt when a second attribute could also answer to the name; else no attribute is no, exact comparison true is yes, lowercased comparison false is no, the rest doubt.
  - tag: yes for an HTML-namespace element of that exact name; no when the lowercased name differs; else doubt. Class and id: exact is yes, different even ignoring case is no, else doubt.
  - Any doubt met while judging a candidate sends that candidate to jsdom. `<svg viewBox>` against `[data-warnkey]` is a plain no (no jsdom call), so pages with svg keep the speed.
  - Per-name "odd name" cache so the slow path costs nothing where no name has a capital or a colon.
- Rejected: copy the engine's rules from its source (two engines, will drift) · hand any page with an svg to jsdom (nearly every page) · public DOM calls instead of jsdom's own nodes (the conversions are the cost) · another DOM (every test's meaning) · caching answers (stale).

**How equality is proved**
1. **Differential test, standing** (`fast-select.test.tsx`), red first: seeded random selectors from the grammar over seeded random small trees holding HTML and svg elements, capital and colon attribute names, values and classes differing only by case, duplicate ids; every installed method against jsdom's own, element for element, a few thousand cases, under 3 s. It must be red on the trial code (`[viewbox]`, value case) before the rewrite. If it shows jsdom's `matches` and `querySelectorAll` disagreeing on a doubtful element, that selector's whole query goes to jsdom whenever the tree holds such an element.
2. **The real pages**, as today's test does (Edit Schedule, the board, View-only Sched), with the new shapes added.
3. **Once over the whole suite on GitHub**: branch `claude/faster-checks-622-proof` = the build branch plus one commit (`test.env.FAST_QSA_VERIFY='1'` in `vite.config.ts`, unit time limit 60, a concurrency group of its own), started by hand, never merged. Every answered search of every test also asks jsdom and throws on a difference. All 12 unit parts green is the proof; the run id goes in the file's head and the evidence sheet. The same recipe is written in the file's head for the next jsdom update.
4. **Always on, every run**: uses number 1, 10, 100, 1000 … of each (method, selector) in each test file also ask jsdom. A difference throws and is also kept for an `afterEach` that fails the test, so a swallowed throw still fails. Measure its cost on the first run; over 2% of unit time, keep uses 1 and 100 only.

**What fails loudly if jsdom changes underneath**
- At install, a canary: about 15 fixed selectors on a fixed tiny tree (svg and odd names in it) against jsdom's own; any difference, or any internal field gone, throws in every test file. The trial's silent paths (`_localName` renamed gives "no match") become throws.
- `PROVED_ON` (jsdom 30.0.1, dom-selector 8.3.0, React and React DOM 19.2.8) compared with the installed versions by a test: a bump is red until step 3 is run again and the line changed.
- `FAST_SELECT=0` switches the tool off, to try a doubted test on jsdom alone.

### 1b. `src/testing/react-traces.ts`
- Holds React's `recentlyCreatedOwnerStacks` at 10,000, so the development build uses its ready-made trace for every element. React itself is in this state after 10,000 elements within a second, and it resets by the real clock, so heavy tests already run partly in it; the pin makes it the same every time.
- Tests, red first: two elements made in a row share one `_debugStack` (today each takes a new Error) · a missing-key warning still reaches `console.error` · an error boundary's `componentStack` still names the throwing component (if this is red, do not ship the pin; report) · React's development source still holds `1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++` and the field is a number; **missing field throws at install** (the trial skipped in silence).
- What changes in meaning: only the "made by" lines inside React's own warnings and `captureOwnerStack()`. No test reads either (searched; and the trial run was green with it in). `REACT_TRACES=1` turns the pin off for someone chasing a warning.
- Rejected: production React (no `act`, no warnings) · `Error.stackTraceLimit = 0` (cuts the tests' own failure traces).

### 1c. One more profile round, with a stop rule
- After 1a and 1b are in: profile one long file on the PC as a light job (one file, `-t` filter, `NODE_OPTIONS=--require D:/raptor-work/622/prof/prof.cjs`, read with `read.mjs` and `callers.mjs`); shares of time, not minutes.
- Take the largest remaining cost only if all three hold: it is 8% or more of the profile; it lies in the test tools (jsdom, React's development build, vitest, our set-up files), never the app or a test's own steps; its cure is about 40 lines in `src/testing` with a differential test against the tool's own answer.
- **Stop** after two cures, or at the first round with no such candidate, or at 60 minutes, whichever comes first. The rest is filed under [TEST-DIET] with its share. Known leads from the first profiles: jsdom's tree walking (`symbol-tree` `treeToArray`, `following`) and the per-file set-up of the Leave War suite (72 to 100 s a part).

## 2. Splitting long files: not tonight; the rule and the mechanism ready

- **Numbers:** at 10 to 16 unit parts, cutting files over 5 minutes changes the middle run by under a quarter of a minute (table above). It pays about 1.3 min only with 26 unit parts and 38 jobs, which also adds 11 machine-minutes of set-up, the wrong direction when chats' runs share machines. After the tools the longest file (574 s) is about one worker's share of a part at 10 parts (548 s).
- **Decision:** no file is cut in this job. This departs from the outline he approved ("files over 5 minutes cut up"); the host tells him plainly, with the two table rows.
- **The standing rule, a new assertion in `shard-plan.test.ts`:** no file's time may exceed 1.25 of one worker's share of its part (project total ÷ parts ÷ 3). Red today with the stale times and 10 parts, green once the times are refreshed. When it next goes red, that file is cut.
- **Fallback tonight:** if the three measured runs (§6) show a unit part whose test step is over 1.3 times the middle part's and one file is over 60% of it, cut that file.
- **Mechanism when needed: cut the source file** into `name-a.test.tsx`, `name-b…`, shared set-up moved to a kit under `src/test-support/`. No new machinery: `shard-plan` sees ordinary files (unknown ones go by hash until the times are refreshed in the same job). Proof each test runs once: the multiset of full test names of the old file from a green run's report equals that of the pieces from the next run's; kept on the evidence sheet. `held-by-runners`: none of the ten longest unit files is named by a register row today (checked); a named file's rows change name in the same commit. Before cutting, search every open branch for changes to the file (D302) and every script and guide for its name.
- Rejected: one file run in slices by a filter (the same file in two reports, skipped entries the runner guard must learn to forgive, a new way to run a test twice or never) · `test.concurrent` (the tests share the store).

## 3. Parts, order, times

- **Unit: scheduler 10 parts (from 8), Leave War 4.** **Scheduler browser: 5 parts by time (from 4).** Leave War browser 2+2, Tracker smoke 1, build 1: 25 test jobs. Rejected: 12+4 and 6 (same minutes, more set-up) · 20+6 (needs the cuts) · Leave War unit in 3 (failed 11 Dec: its heavy files want a core each) · exactly 20 equal jobs (the slowest machine of 20 sets the run).
- **Order stays as D4632:** unit parts first, build, browser and smoke after the code check. No change to `needs`.
- **Times refreshed in this job, after the tools are green:** `node scripts/unit-times.mjs <run>` and `scripts/e2e-times.mjs` from the same green run. The browser times are stale too: scheduler browser part 4/4 ran 10 to 11.6 min against 6.6 for part 1/4.
- Time limits stay (30): a limit is not a target.
- `shard-plan.test.ts`, `e2e-parts.test.mjs` and `held-by-runners` read the matrices from `deploy.yml` and need no change beyond the new assertion; the matrix lines are not among the held lines of `deploy.held.yml`.

## 4. The link's early update

**One job, one question.** `pages.yml`'s `main-link` job gains a third trigger and its decide step a second kind of "checked". No second job: jobs in the `ghlink-main` queue replace each other, so every survivor must ask the whole question, as today.

- `on: push: branches: [main]` (no path filter; a notes merge proves nothing and publishes nothing). Job `if` gains `github.event_name == 'push'`.
- Job permissions: `contents: write` and `actions: read` as now, plus `checks: read`. No secret, nothing wider.
- Decide step, in this order, first "go" wins; every candidate still passes through `mainLinkGo` unchanged, so only main's newest commit, or one with only notes after it, is ever published:
  1. the run's own commit (after main's checks pass), as today;
  2. **new:** the pushed merge, then main's newest commit, each put to `node raptor-port/scripts/ci/early-link.mjs <sha>`: exit 0 is proved, anything else is not;
  3. the newest main commit whose own checks passed, as today.
- **`scripts/ci/early-link.mjs`** (new; pure `proven(facts)` plus a thin reader over `gh api`; tests `early-link.test.mjs`, added to the Docs guard's list). All must hold:
  1. the commit has exactly two parents and GitHub's comparison `M^1...M^2` says `ahead`, `behind_by` 0;
  2. `tree(M)` equals `tree(M^2)`, both real 40-character ids;
  3. every check run named `checks passed` on `M^2` (GitHub Actions' own) is `success`, at least one; its run is `deploy.yml`, event `pull_request`, head `M^2`, from this repository, conclusion `success`; and in that run's latest jobs `build`, `held by the runners`, `tracker (smoke)`, `code check`, at least one `unit (` and one `geometry (` are `success` and none is failed or cancelled (so a notes-only pass never counts);
  4. the oldest of those jobs started less than 24 hours ago.
  - Why 1 and 2 suffice: main never moves backwards, so the pull request's run tested the head merged with an ancestor of the head, which is the head's own files, which are the merge's.
  - **Fail closed:** any failed call, missing field, unparsable answer or surprise shape is "not proved", with the reason on the log and in the step summary. The link then waits for main's own run, exactly as today.
- **Races**
  - Two merges close together: the queue runs one at a time; an older proved merge is refused by `mainLinkGo` once an app change came after it; the newer publishes on its own proof or its own run.
  - The repeat run cancelled by a newer merge: the newer merge's run holds the older merge; `live-check` already counts it.
  - A re-run of an old run, of either workflow: `mainLinkGo` refuses any commit main has moved past by an app change; the 24 hours are counted at the moment of asking.
  - Main moves while the job builds: the next job in the queue publishes the newer state; never an older one over a newer.
- **The later normal publish does no harm with `mainLinkGo` as it stands:** after the repeat run passes it builds the same commit and the publish step says `unchanged`. After a failed repeat nothing publishes, and the "newest checked" fallback is refused while the unchecked merge sits at the top. Add tests for those three cases to `pages-publish.test.mjs`; change no logic there.
- **How a failed repeat is noticed, and by whom:** by the chat that merged, through `live-check.mjs`:
  - the link part no longer waits for the checks: a published and served merge is read as such whatever the checks say;
  - new ending `ON THE LINK` (exit 4): everything but main's checks is done and they are still running. The chat sends him the one notification with the link, then starts `live-check <n> --repeat`, which never stops at the link;
  - `LIVE` (0) only when the repeat is green too; `PROBLEM` (1) the moment GitHub says it failed, with the link part saying it is already served.
- **On a red repeat:** tell him at once; `gh run rerun <id> --failed` once; green ends it. Red again or a real fault: fix it (his "merge live"), or **put the old version back by reverting that one merge through a pull request**; the revert merge is level and freshly checked, so the link follows it at once. Rejected: a by-hand lever that publishes an older build while main keeps the fault (the link and main would disagree; Vercel already shows main at once anyway).
- **Rules to reword** (Opus writes, a fresh Opus checks, D4349): `.claude/rules/shipping.md` and `docs/shipping-steps.md` §"Done" means LIVE: the notification goes when the merge is on the GitHub link and Vercel has it; the chat's duty runs on until main's own run is green; what a red repeat requires. `gates-and-deploy.md`: the trap list. `pages.yml` head: the new trigger. D4638 by the host.
- First real trial is this job's own merge, watched from start to finish. Before that, a dry run: `early-link.mjs --say <merge of pull request 1086>` against live GitHub, read-only, to prove the answers' shapes.

## 5. The small ones

- **[LIVE-CHECK-EMPTY-LIST]:** GitHub's commit page gives no files and all-zero counts for a very big merge (checked on `2dc7bd4d8d`), but its comparison `M~1...M` lists 300. In `allFiles()`: an empty list asks the comparison; unread is unread; files there make it an app change (300 or more adds a marker that is no note); none there is truly empty and keeps today's reading. Test in `live-check.test.mjs`, red first.
- **The timer at `AskCard.tsx:85`:** the cure belongs in the tests. In a browser the page never goes; in a test the press-eater's 400 ms timer outlives the page and then reads `window` (run 52157600461, `leavewar/ui/undo-twice.test.tsx`). It is also a leak between tests. `resetAnswerTwin()` (already a tests-only switch) also ends the press-eater: one line in `AskCard.tsx`, no behaviour of the app changed. New `src/testing/press-eaters.ts`, imported by `marks-guard.ts`: an `afterEach` calls it where `ui/AskCard` is already loaded (the loaded-modules check `entry-checker.ts` uses for the store), never loading it into a file that did not. Red first: with fake timers, a press on a card, the reset, `vi.getTimerCount()` is 0; and a second test in the same file starts with none. Rejected: a `typeof window` guard in the app (app code bent for tests, the leak kept) · ignoring errors after a run (hides real ones).
- **`deploy.yml` head, lines 5 and 6:** the Pages site is back since D3356; say so, and bring the part counts in the head up to date. Comments only, so the held copy does not change.
- **Minutes in the shipping rules:** `shipping.md` line 93 and `shipping-steps.md` line 153 say "about 6 minutes". The short rule names no figure and points to the steps; the steps carry the measured figure with its date and "longer when several chats' runs share GitHub's machines". Written only after §6's three runs.
- Found, optional: `build` still uploads a Pages bundle on every run of main that nothing reads.

## 6. Order of build, runs, target

Builder: Opus 5.6, high. No full suite on the PC; single test files as light jobs. Never push while the pull request's run is going.

| # | Commit | Its failing test first |
|---|---|---|
| 1 | [LIVE-CHECK-EMPTY-LIST] | the big-merge case in `live-check.test.mjs` |
| 2 | The press-eater ended between tests | `press-eaters.test.tsx` |
| 3 | `fast-select.ts` in, `fast-attr-qsa.ts` out | the differential test, red on the trial's code |
| 4 | `react-traces.ts` | shared `_debugStack`; warning still spoken; boundary's stack |
| | **Push, open the pull request: run R1** (everything green with the tools; first timing). When R1 ends: **run P** on the proof branch (§1a step 3). | |
| 5 | Profile round(s), at most two cures (§1c) | each its own differential test |
| 6 | `early-link.mjs` and its tests; `pages.yml`; three cases in `pages-publish.test.mjs` | the proof's table of cases, each failing closed |
| 7 | `live-check.mjs`: early link read, `ON THE LINK`, `--repeat` | its cases in `live-check.test.mjs` |
| 8 | Times refreshed from R1 (unit and browser); matrices 10 and 5; the one-worker-share assertion; `deploy.yml` head | the new assertion (red before the refresh) |
| 9 | Rules, steps, guides, records, evidence sheet | Docs guard |
| | **Push: run R2**, then two more of the same commit while no other full run is going (`gh run list --status in_progress` noted beside each): R3, R4. | |

- **What each run proves:** R1: no test's result changes with the tools. P: every search of every test answered as jsdom answers. R2: the new layout runs every file once (the partition tests, the runner guard) and is green. R2 to R4: the minutes; the middle of the three goes into the steps.
- **Every test still run (D1089):** compare the unit and browser reports of main's last green run (52148323426, kept 7 days) with R2's: the same set of (file, title), each passed, apart from the tool tests this job adds or renames, listed by name. On the evidence sheet.
- If time runs short, drop in this order: commit 5's second cure, then commit 5. The tools, the proof, the early link and the layout stay.
- After the merge: one line to every running chat (D4401): the live check's new ending, the new minutes.

**What could make a green run mean less than today, and its guard**
- The walk answers other than jsdom: the certain-or-ask rule, the differential test, run P, the sampling in every run, the canary, the version pin.
- React's warnings lose their "made by" lines: nothing reads them; three standing tests; the off switch.
- A file in no part after the new counts: `shard-plan.test.ts`, `e2e-parts.test.mjs` and its verify step, `held-by-runners`.
- The link shows a merge whose repeat then fails: the four proofs; the repeat still runs and `LIVE` still needs it; `PROBLEM` at once; what merges is unchanged (`checks passed` is still required).
- `ON THE LINK` taken for done: its own word and exit code; the rule says the duty runs on.
- The `afterEach` hiding a test that leaned on a leftover eater: R1.
- No test is removed, skipped, loosened or given a longer limit. One test is turned on purpose: "any other shape left to jsdom" becomes "answered by the walk, as jsdom answers".

## Open doubts I could not settle

1. Whether jsdom's own `matches` and `querySelectorAll` always agree on a doubtful element. The differential test decides; the fallback is written in §1a.
2. The cost of the always-on sampling. Measured on R1; the fallback is written.
3. Whether the error boundary's `componentStack` is untouched by the pin (I believe so, not run). Its test decides before the pin ships.
4. The exact shape of the check-run answers (`details_url`, `app.slug`) and whether the job's token reads them with `checks: read`. The dry run decides; any surprise fails closed.
5. The model is good to about a minute and a half, and GitHub's machines are shared: the trial took 22.4 min with two other runs beside it. The target is for a run alone.
6. Readings for D4638's writer, not questions for him: the notification goes at `ON THE LINK`; a red repeat is a new stop and may notify again; putting the old version back by a revert merge needs no fresh word (his approved wording: "fixes a real fault or puts the old version back"), a fix does.

Only the owner can decide: nothing. The host should tell him that the file cuts he approved in outline are not built, why, and the rule that will call for them.

FIND 1 | NOT THE APP | `src/testing/fast-select.ts` on branch `claude/faster-checks-622-trial`: answers `[viewbox]` and any valued attribute differing only by case differently from jsdom (jsdom ignores case in both); cured by §1a's rewrite, never merged as it stands
FIND 2 | NOT THE APP | `raptor-port/src/testing/fast-attr-qsa.ts` on main: for an HTML element with a colon-named attribute (`xlink:href`), `[href]` is a match in jsdom and not in the walk; read in the engine's source, not run; goes when the file is replaced
FIND 3 | NOT THE APP | `raptor-port/scripts/ci/e2e-times.json`: the browser times are stale since the multi-squadron build, so scheduler browser part 4/4 runs 10 to 11.6 min against 6.6 for part 1/4; refreshed in commit 8
FIND 4 | NOT THE APP | `.github/workflows/deploy.yml`, job `build`: uploads a Pages bundle on every run of main that nothing reads
