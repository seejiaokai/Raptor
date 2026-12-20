**494 · READY FOR INDEPENDENT REVIEW**

The one permitted fix round is complete. All 196 tests pass. The historical comparisons match Fable’s amended figures. Nothing committed or pushed.

## Changes

| File | Before | After | Difference |
|---|---:|---:|---:|
| Test guard | 505 | 544 | +39 |
| Guard tests | 1,154 | 1,640 | +486 |
| GitHub workflow | 146 | 159 | +13 |
| File map | 2,419 | 2,419 | 0 |
| Gates and deployment guide | 979 | 980 | +1 |

The guard now requires both the test file and its live copy to remain unchanged for an earlier reason to count. It explains expired reasons and recommends writing the reason last.

Changed titles ask for a reason. The report also lists lost checks inside renamed tests. The remaining amendments cover imports, wrapped calls, default arguments, spacing, incomplete history and workflow warnings.

The adding rule is unchanged. No third exception was added.

## Historical comparisons

### Five past softenings and four disputed changes

| Change | Files | Flags | Result |
|---|---:|---:|---|
| `7943466894` | 1 | 2 | Asks |
| `2eb9eb49e7` | 1 | 3 | Asks |
| `4934adaa4b` | 4 | 18 | Asks |
| `5b4dd9fa22` | 18 | 209 | Asks |
| `e20a85b387` | 1 | 2 | Asks |
| `91d72572b8` | 2 | 6 | Asks |
| `ff4d27a9b8` | 1 | 4 | Asks |
| `cceea2be5b` | 2 | 3 | Asks |
| `2e72f23db9` | 0 | 0 | Passes |

All nine behaved as required.

### Last 15 merges

| Pull request | Files | Flags |
|---|---:|---:|
| 840 | 1 | 1 |
| 1018 | 1 | 58 |
| 1017 | 0 | 0 |
| 1015 | 0 | 0 |
| 978 | 7 | 73 |
| 997 | 1 | 4 |
| 998 | 0 | 0 |
| 985 | 0 | 0 |
| 973 | 1 | 1 |
| 970 | 0 | 0 |
| 967 | 0 | 0 |
| 966 | 0 | 0 |
| 958 | 0 | 0 |
| 960 | 0 | 0 |
| 952 | 4 | 14 |
| **6 of 15** | **15** | **151** |

### Wider comparison

| Set | Fable’s amended result | This build | Flags |
|---|---|---|---:|
| Last 15 merges | 15 files in 6 | 15 files in 6 | 151 |
| Multi-squadron | 80 files | 80 files | 339 |
| Draft-count | 18 files | 18 files | 61 |
| 98 ordinary changes | 205 files in 65 | 205 files in 65 | 1,634 |

**No differences from Fable’s amended results.** I compared the individual results, affected file lists and kinds of flags.

The six additional ordinary files against the original design come from title changes. Listing changed titles and the losses inside their bodies accounts for the larger reports on multi-squadron and draft-count.

Two further historical comparisons encountered unreadable test files, just as Fable’s did. They returned errors and were excluded from the 98 comparable changes.

## Proof that the tests catch broken rules

I deliberately broke individual rules in temporary copies. **88 checks produced the intended test failure.** Related checks are grouped below.

| Rule deliberately broken | Test that failed |
|---|---|
| Ignore a later file change | A reason survives notes, expires on an addition and covers an exact restoration |
| Ignore a change on live alone | Merge after the reason changes live only |
| Accept either unchanged copy | Merge after the reason changes live only |
| Ignore uncommitted changes | A different answer even in uncommitted work |
| Mishandle absent files | A deletion stays covered |
| Lose an old or renewed reason | Reason restoration and branch-only merge cases |
| Accept a placeholder or inherited reason | Invalid trailer placeholder, merged main |
| Omit the expired-reason explanation or advice | Reason survives notes |
| Allow title changes freely | Title alone asks |
| Stop pairing renamed tests for reporting | Renamed test still lists the changed answer |
| Pair different statement kinds or unequal bodies | Different statement kinds, unequal body counts |
| Hide outer or inner losses | Changed table and answer, changed condition, long-body timeout |
| Lose or miscount repeated blocks | Lost check is listed once, ordered extensions still fit |
| Let a step, hook or modified group hide a skip | New step, titled hook, modified group |
| Reject a genuine new test’s callback | New test or group owns its callback |
| Miss wrapped calls | Individual cases for parentheses, optional calls, assertions, type wrappers and generic calls |
| Miss a literal template name | Listed call through a template key |
| Ignore default arguments | Function and arrow default-argument cases |
| Lose a running import or confuse type-only names | Side-effect import, last running import, type-only name beside a value |
| Ignore a removed duplicate import | One removed import |
| Change quoted or template spacing | Changed space in an answer, preserve template spaces |
| Preserve irrelevant code spacing | Squeeze only code spacing |
| Invent a trial count | Missing history, shallow copy, truncated history |
| Refuse an otherwise readable shallow comparison | Valid comparison cannot certify the trial count |
| Mishandle the trial date or threshold | Trial dates, ten changes, missing count |
| Miss a failed or silent guard | Workflow cannot start, missing guard, silent success and silent failure |
| Lose a workflow warning or result | Failed self-tests, clean and flagged comparisons, comparison error |
| Change the existing adding rule | All 13 listed calls, outward jumps, internal jumps, chained calls and no extra vocabulary |

The repeated-title and same-shaped untitled cases retain the documented limitation that a flag can appear against the other copy. The loss remains listed.

## Checks

All commands ran from `raptor-port/` unless stated otherwise. Independent comparisons were limited to four at once.

| Check | Result |
|---|---|
| New tests against the original build | Failed as intended |
| `node --test --test-reporter=spec scripts/test-guard.test.mjs` | **196/196 passed**, 64.2 seconds |
| Same tests with `CI=true` | **196/196 passed**, 54.2 seconds |
| Both readers’ 17 cases | Passed with the agreed shallow-history expectation |
| Fable’s amendment cases and merge histories | Passed |
| Actual workflow steps under `bash -e` | Passed |
| 60 deliberate edits across 12 real test files | Passed |
| `node scripts/test-guard.mjs --base <base> --head <head>` | Historical tables above |
| `node --check` on both scripts | Passed |
| `git diff --check` | Passed |
| `npm run docsize` — run last | **Passed** |

The document check accounted for every record. No size limit changed.

## Trial and flag answers

**Trial count: 0 of 10** in the locally available full history. GitHub authentication prevented refreshing that history, so this is a local count.

Against the local copy of live, the guard reported **zero flags**. Against the starting build, it reported **38 flags in its own test file**. I checked all 38. They cover the amended expectations, stronger checks of the readers’ claims, clearer test names and the workflow tests.

The reason for the host’s commit is:

```text
Test-change: raptor-port/scripts/test-guard.test.mjs — D4302 now holds titles and both file versions, shows nested losses and reports missing history as unknown. The 196 cases keep the earlier coverage, strengthen the reader checks and run the workflow steps under Bash.
```

**Open items:** No contradiction or fault found in the amendment. The ordinary local test run exceeded a minute by 4.2 seconds. The local CI-mode run finished within a minute.

**Rulings:** No new ruling. D4302 and the supplied amendment followed.

**Readings:** No new open reading.

**Not checked:** A real GitHub run, refreshed remote history, reasons on an existing real branch, and Fable’s complete property probe. The merge and reason checks used constructed histories. No app walk was needed for this tooling-only change.

**Still owed:** The host’s inspection of the changes, the required fresh independent reads and GitHub checks.