**Status: READY FOR INDEPENDENT REVIEW**

Built D4302 in the supplied working folder. All five authorised files changed. Nothing committed or pushed.

**125 tests passed in 38.2 seconds. All 61 deliberate rule breaks were caught.** The historical comparisons matched Fable’s results, including the wider sample of 100 changes.

**Trial: 0 of 10 changes.** The guard only reports.

## Changes

| File | Final lines | Change |
|---|---:|---|
| `test-guard.mjs` | 505 | Replaced the old matcher with the new design, trial counting and reporting |
| `test-guard.test.mjs` | 1,154 | All 53 reader cases, real-file comparisons, rule tests and trial tests |
| `docs-guard.yml` | 146 | Three report-only steps and their removal instruction |
| `file-map.md` | 2,419 | Updated the guard description |
| `gates-and-deploy.md` | 979 | Updated trial duties, reasons and the exception for pull request 826 |

The guard is down from 787 lines. Fable’s 338-line prototype left out parts of the production Git handling, trial and reporting.

The guard retains exit codes 0, 1 and 2. Flags and their reasons remain visible together. GitHub receives a warning for flagged and uncheckable comparisons.

## Historical proof

Each comparison used its first parent unless otherwise stated. Times are seconds, with at most four comparisons running together.

### Five past softenings and four disputed changes

| Change | Flags | Files flagged | Seconds | Expected result |
|---|---:|---:|---:|---|
| `7943466894` | 2 | 1 | 1.37 | Asked ✓ |
| `2eb9eb49e7` | 3 | 1 | 1.09 | Asked ✓ |
| `4934adaa4b` | 17 | 4 | 1.10 | Asked ✓ |
| `5b4dd9fa22` | 203 | 18 | 1.42 | Asked ✓ |
| `e20a85b387` | 2 | 1 | 0.90 | Asked ✓ |
| `91d72572b8` | 3 | 2 | 0.89 | Asked ✓ |
| `ff4d27a9b8` | 4 | 1 | 0.85 | Asked ✓ |
| `cceea2be5b` | 3 | 2 | 0.98 | Asked ✓ |
| `2e72f23db9` | 0 | 0 | 0.82 | Passed freely ✓ |

### Last 15 merges touching tests

| Pull request | Flags | Files flagged | Seconds |
|---|---:|---:|---:|
| 840 | 1 | 1 | 0.91 |
| 1018 | 56 | 1 | 0.99 |
| 1017 | 0 | 0 | 0.80 |
| 1015 | 0 | 0 | 0.96 |
| 978 | 78 | 7 | 1.25 |
| 997 | 4 | 1 | 0.83 |
| 998 | 0 | 0 | 0.86 |
| 985 | 0 | 0 | 0.80 |
| 973 | 1 | 1 | 0.84 |
| 970 | 0 | 0 | 0.88 |
| 967 | 0 | 0 | 0.87 |
| 966 | 0 | 0 | 0.88 |
| 958 | 0 | 0 | 0.86 |
| 960 | 0 | 0 | 0.83 |
| 952 | 14 | 4 | 0.88 |
| **Total** | **154** | **15** | |

**Six merges asked for reasons.** Every flagged file and flag count matched Fable’s recorded results.

### Branches and ordinary changes

Both branches were compared with their common base with `origin/main`.

| Comparison | Files before → after | Flags | Files flagged | Seconds |
|---|---:|---:|---:|---:|
| Multi-squadron, 826 | 102 → 335 | 272 | 80 | 3.93 |
| Draft count handover | 20 → 28 | 51 | 18 | 1.40 |
| 100 ordinary changes | 98 comparable | — | 199 across 60 changes | 23.51 |

The same two ordinary changes were unreadable. All 100 outcomes matched Fable’s recorded results.

**Differences explained**

- Fable’s design table names 100 and 19 edited test files. Including the two settings files gives 102 and 20 respectively, matching his underlying measurements.
- The draft-count branch had advanced through documentation and drawing changes. Its test results were unchanged.
- The multi-squadron comparison took 3.93 seconds against Fable’s measured 4.35 seconds. There were no differences in the flagged files or their counts.

## Tests and deliberate breaks

All 53 reader cases passed with the design’s answers. The six deliberate asks are marked in their test titles.

The seeded sample used 12 real project test files. All **60 edits** behaved as promised. Removal, conditional wrapping, swapping and alteration asked for reasons. Harmless insertion passed.

I broke each rule independently in memory. Each named test below failed on the broken version.

| Rule broken | Test that caught it |
|---|---|
| Statement order | `statement order` |
| Nested statement containment | `nested lists cannot trade` |
| Switch cases | `each switch case` |
| Class bodies | `additions inside classes` |
| Ignore spelling and formatting | `comments, spelling and positions` |
| Preserve parsed values | `a regexp flag` |
| Greedy matching | `an earlier near match` |
| Identical statements paired first | `report pairs identical` |
| Extended statements retained while reporting changes | `report keeps an extended test` |
| Checks printed first | `print checks first` |
| Import additions and reordering | `added, reordered and split imports` |
| Removed and re-sourced imports | `a name removed from imports`, `a name imported from elsewhere` |
| Title exception and required callback | `title alone`, `title exception requires a callback` |
| New test and group callbacks | `a new test or group owns its callback` |
| Function definitions | `only a function definition` |
| Outward return, break and continue | `return leaves`, `break leaves`, `continue crosses a switch` |
| Internal jumps | `internal jumps stay free` |
| Each of the 13 listed calls, individually and by group | `every listed call asks` |
| Unlisted calls | `no extra vocabulary` |
| Same-file function names and following them through other functions | `1 skip through an existing helper`, `named functions followed to a fixed point` |
| Settings, test suffixes and custom runners | `both settings`, `all tracked test suffixes`, `7 document self-test` |
| New and deleted files | `new files and stored evidence`, `deletion or move` |
| Parsing refusal | `syntax error added` |
| Missing base, unrelated histories and empty comparison | `missing base`, `unrelated histories`, `10 manual run` |
| Common-base comparison | `diverged main` |
| Reason wording and timing | `invalid trailer no word`, `reason scope: written too early` |
| Old statement, enclosing statements and replacement identity | `5 reason cannot transfer`, `reason scope: enclosing`, `reason scope: a different answer` |
| One reason per matching copy | `reason scope: repeated reasons` |
| Output escaping | `quotes and workflow` |
| Explicit head and working edits | `default base`, `staged and unstaged` |
| Trial date and count boundaries | `trial dates`, `trial counts first-parent` |
| GitHub warning | `GitHub gets one warning` |

The trial tests also covered the day before, on and after 27 December, counts 0, 9 and 10, a new file, a rename, a deletion, a merge, a checkout without file contents and removal of the trial constant.

## Checks

Run from `raptor-port/` unless indicated.

| Command | Result |
|---|---|
| `node --test --test-reporter=spec scripts/test-guard.test.mjs` | PASS, 125/125 |
| `node --check scripts/test-guard.mjs` | PASS |
| `node --check scripts/test-guard.test.mjs` | PASS |
| `node scripts/test-guard.mjs --base <base> --head <head>` | PASS, historical results above |
| `node scripts/test-guard.mjs --base origin/main --worktree` | PASS, zero flags |
| `node scripts/test-guard.mjs --base HEAD --worktree` | Expected exit 1, answered below |
| Workflow YAML parse and three report-only settings | PASS |
| `git diff --check` | PASS |
| `npm.cmd run docsize` | PASS, run last |

## Closing report

**Flag answer.** Against live, the guard tests are a new file and pass freely. Against the starting folder, all 194 flags belong to the rewritten test file. The reason for the host’s eventual commit is:

```text
Test-change: raptor-port/scripts/test-guard.test.mjs — D4302 replaces the old matching rules and check counts with ordered statements. All 53 reader cases remain, with the new design’s answers, plus real-file, reason, reporting and trial checks.
```

**Open items:** Independent review remains outstanding. No design contradiction found that required stopping the build.

**Readings:** The trial date uses Singapore time. Statement totals include import declarations. The test-only date override is `TESTGUARD_TODAY`.

**Rulings:** D4302 applied. No new ruling.

**Trial: 0 of 10 changes.** Report-only.

**Not checked:** The actual GitHub run, its cancellation behaviour and installation on GitHub’s machines. Historical comparisons used the available local remote references because refreshing them was unavailable. No app walk was needed because the change affects the guard and its documentation only.

Nothing committed, pushed or merged.