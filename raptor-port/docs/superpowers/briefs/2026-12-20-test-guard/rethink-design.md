# The test guard, redesigned by a fresh Fable (20 Dec 26; his D4302) — its report whole; the host reran its cases, the five past softenings and both branches: they hold

Read-only: no project file changed. Probes and a working prototype (`cand.mjs`, 338 lines, reference only): `D:\raptor-work\494\rethink\`

## 1. Pick: additions only, two exact exceptions, one small rule for softening by adding (candidate 3)

The approach is the fault, not its patches: it must list every way to soften a test, and its allowance for "moved" checks hides real changes. On real history today's script printed "0 flags" where expected answers changed (`91d72572b8`, `ff4d27a9b8`; one file of `cceea2be5b`) and asked for a reason on a commit that only added tests (`2e72f23db9`).

| | 1 Today | 2 Additions only, pure | **3 Mix (pick)** | 4 Any deleted line, no parser |
|---|---|---|---|---|
| Five past softenings caught | 5 | 5 | **5** | 5 |
| Readers' 37 softening cases missed | 12 | 5 | **0** | anything done by adding (by reading) |
| Asked where a reader wanted it free | 6 | 6 | **6** | not run |
| Last 15 merges: files (merges) | 6 (3) | 17 (7) | **15 (6)** | 17 (7) |
| `msq-b1-screens-135`, 100 edited files | 53 | 84 | **80** | 81 |
| `draft-count-handover-360`, 19 edited | 13 | 18 | **18** | 19 |
| 98 ordinary commits, 303 edited files: files (commits) | 130 (40) | 222 (69) | **199 (60)** | 222 (69) |
| Lines | 787 | | **338** | about 40 |

All 53 runnable cases were run against 1, 2 and 3 (two differ only in the prototype's wording). Two of the 100 ordinary commits hold a test file that does not parse; every candidate refuses them. The pick's counts include 3, 3 and 2 asks on two settings files I added. msq takes 4.4 s; today's 14.8 s.

**The extra asks.** I read 50 of the 70 files the pick asks about and today does not. 21 change a check, an expected answer, or a table of answers or allowances (`toBe(0)` to `toBe(1)`; a schema field `'string'` to `'string?'`). 26 change what the test does or is fed (11 from one selector rename; on msq a permissions test's signed-in admin). 3 are pure mechanics. Measured and left out, each at most 1 file in 100 commits: moves, message-only edits, brace style, type marks, renames. Kept: imports (20 files), titles (6).

## 2. The design, as rules

- **Watched files:** today's path rule; the runner table becomes a plain list of paths. I added `playwright.config.ts` and `vite.config.ts`; drop them if unwanted.
- **Compared:** merge-base to head, each changed watched file parsed at both sides. Cannot parse, no base, or base equal to head: "could not check".
- **A statement** is one entry of a statement list: the file's top level, a `{ }` block, a switch case, a class body. Its **shell** is its parsed code, without positions, comments or spelling, with every nested list cut out.
- **Stands:** an old statement stands when the new list holds, in the same order, a statement with the same shell whose nested lists hold all its statements the same way. A file whose old statements all stand passes freely, unless the adding rule catches it. New files pass.
- **Flag "Changed or removed":** each old statement that does not stand, with its enclosing statements, what it was and what is now in its place. A deleted file is one flag.
- **Two exceptions only:** imports compare as a set of names (additions free; a name gone or re-sourced flagged); the title of `it / test / describe[.modifier](title, …, function)` is not part of the shell.
- **Softening by adding, the only vocabulary:** an added statement in an existing file is flagged when, outside a function it only defines and outside a new test's or group's own callback, it (a) holds a `return`, `break` or `continue` that leaves it; (b) calls `.skip`, `.fixme`, `.slow`, `.setTimeout`, `.setDefaultTimeout`, `.setDefaultNavigationTimeout`, `.configure`, `.setConfig`, `.retryTimes`, `.exit`, `test.fail`, or bare `skip()` / `fixme()`; or (c) names a same-file function that does (b), by name, followed through one another.
- **A reason** covers the flags that stood, with the same identity, at the commit carrying it. Identity: kind, enclosing shells, the old statement, the statements now in its place. One copy covers one copy. Trailers are read as today.
- **Custom self-tests:** nothing special: every statement of a listed runner is held.
- **Decide** by the greedy in-order match; **report** by pairing identical statements first, flags holding `expect` or `assert` printed first (an order, never a filter).
- **Keeps:** Git reading, parser, trailers, escaping, exit codes, options, the empty-comparison refusal, the workflow. **Loses:** runner vocabulary, check recognition, name binding, helper following, conditions, waits, limits, every pairing pass: about 480 lines for about 180.

## 3. The readers' cases

- **Caught:** all 37 softenings and both empty comparisons, including the 12 today misses.
- **Free, as wanted:** an assertion loop added to a helper; an assertion added before an unchanged `continue`, or inside an existing wait.
- **Flagged on purpose where a reader wanted it free (6 cases):** a test moved, renamed and extended; only a skip's words changed; a shorter limit; a guard `example` renamed (twice); two exported helpers reordered. Each changes text that stood; telling it from a softening needs meaning; history shows them rare; one line each.

## 4. What it cannot see

- Softening by adding anything else: a mock or spy, a reassignment or shadowing, a sleep, extra set-up, a new `beforeEach`.
- A skip, jump or limit reached through an imported helper, a method or a passed-in callback; other runners' words (`this.timeout`, `t.todo()`).
- A title claiming more than the test checks; comment pragmas.
- Anything outside the watched files: app code, `package.json` scripts, the workflow, data files.

## 5. Checking the build, and the sign this design is wrong too

- **The promise as a test on the project's own files:** remove, wrap in an `if`, swap or alter a statement and it must ask; insert a harmless statement anywhere and it must pass. My probe, 60 files: 2,801 of 2,817 edits as promised; the other 16 landed in a title or comment, free by design.
- All 53 cases, the five softenings, the four commits named in 1, and the table's counts, each difference explained.
- Break each rule in turn (order, nesting, each adding shape, imports, the reason's identity, the empty refusal): a test must go red.
- Blind readers get two questions: find a change to something that stood that passes; find a softening by adding the header does not name.
- **The sign:** after the one fix round a reader still finds the first kind, or a fix needs a third exception or more adding-rule words. Then stop; the smaller version is candidate 2. In the trial, count answers that were "nothing to explain": two in three edited test files will be asked (today's: four in ten); if most are boilerplate, the asking is too fine.

## 6. Not checked

- The GitHub job (install, blobless checkout, timings); merges of `main` and trailer handling, kept from today; `--worktree`.
- Many reason commits on a real branch (synthetic only: 52 files, ten reasons, about 5 s).
- 20 of the 70 extra files, half the branches' 32; my sorting is unchecked.
- Whether he knows the two-in-three rate (D4302's "more than add" is the agent's reading); the settings files go beyond its words.
