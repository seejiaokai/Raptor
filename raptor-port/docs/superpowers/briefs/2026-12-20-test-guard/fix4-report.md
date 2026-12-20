**Status: READY FOR INDEPENDENT REVIEW — Chat 494**

All nine fixes are in the working folder. Nothing committed or pushed. The guard caught every valid change in the real-test sample. No additional way to change an existing test unseen surfaced in my checks.

## Changes

| Area | Lines before | Lines now |
|---|---:|---:|
| Guard | 544 | 595 |
| Guard tests | 1,640 | 1,879 |
| GitHub workflow | 159 | 169 |
| File map | 2,419 | 2,419 |
| Checks guide | 980 | 985 |

The guard now preserves differences in literal spellings and omitted syntax, distinguishes import kinds, compares recreated files, shows lost checks in full, uses the correct old or new title, preserves differences when escaping GitHub text, recognises wrapped local functions and looks up the exact live branch. GitHub warns in both places when a report is incomplete.

No new exception, addition vocabulary or matching step.

## 1. Search for lost differences

Examined 1,236 project test files, covering 313,657 literals, 113 kinds of parsed code and 2,649,167 pairs of source positions. All parsed. No undefined fields appeared in that scan.

I checked numbers, rounding, overflow, underflow, big integers, escaped strings, lone character halves, regular expressions, templates, JSX text, missing arguments, array holes, optional calls, omitted brackets and every field the guard discarded.

The old comparison lost differences beyond the reported overflow. Examples included adjacent large integers, underflow to zero, alternative big-integer spellings, escaped strings, reordered regular-expression flags and constructor brackets.

The guard retains spelling and relevant syntax alongside parsed values. Ordinary quote changes remain free. Some harmless respellings can now ask for a reason, as allowed.

I also reproduced the previously unconfirmed import case.

### Seeded real-test sample

Seed 4302, 60 real project files, one comparison.

| Change | Valid edits | Flagged | Passed |
|---|---:|---:|---:|
| Literal | 60 | 60 | 0 |
| Operator | 50 | 50 | 0 |
| Name | 60 | 60 | 0 |
| Keyword | 59 | 59 | 0 |
| Argument removed | 60 | 60 | 0 |
| Formatting | 60 | 0 | 60 |
| Comment | 60 | 0 | 60 |
| Quote marks | 60 | 0 | 60 |
| **Total** | **469** | **289** | **180** |

Every passing edit was formatting, a comment or a quote change. One further operator edit produced invalid code and was excluded.

**Unexpected passes: zero.**

## 2. Fixes undone individually

Each reversal was made in memory and checked against its relevant test.

| Fix | Reversals that made a test fail |
|---|---:|
| Literal representation and omitted syntax | 3/3 |
| Import distinctions | 5/5 |
| Recreated working file | 1/1 |
| Lost checks | 2/2 |
| Correct title | 1/1 |
| GitHub-safe text | 3/3 |
| Complete report | 1/1 |
| Exact live branch | 2/2 |
| Wrapped local functions | 2/2 |
| **Total** | **20/20** |

Undoing the spelling fix also made the seeded real-file sample fail.

## 3. Historical comparisons

| Past weakening | Files | Flags | Result |
|---|---:|---:|---|
| Sub-pixel tolerance | 1 | 2 | Asked |
| Conditional check | 1 | 3 | Asked |
| Either tense accepted | 4 | 18 | Asked |
| Amendment test changes | 18 | 209 | Asked |
| Ineffective check removed | 1 | 2 | Asked |

| Requested comparison, in order | Files | Flags | Expected result |
|---|---:|---:|---|
| Standby rule | 2 | 6 | Asked ✓ |
| Hosting trial | 1 | 4 | Asked ✓ |
| Scheduler swipe and amendment | 2 | 3 | Asked ✓ |
| Previously saved request | 0 | 0 | Passed ✓ |

### Last 15 test-changing merges

| Pull request | Files | Flags |
|---|---:|---:|
| 840 | 1 | 1 |
| 1018 | 1 | 58 |
| 978 | 7 | 73 |
| 997 | 1 | 4 |
| 973 | 1 | 1 |
| 952 | 4 | 14 |
| 1017, 1015, 998, 985, 970, 967, 966, 958, 960 | 0 | 0 |
| **Total** | **15** | **151** |

Six of fifteen asked for reasons, as expected.

| Branch | Files | Flags |
|---|---:|---:|
| Multi-squadron | 80 | 339 |
| Draft-count handover | 18 | 61 |

**No differences from the saved comparison results**, including the flagged file lists and kinds of flags.

## 4. Checks

| Check | Result |
|---|---|
| Guard tests | **209/209 passed** |
| Reader one | 5/5 passed |
| Reader two | 7/8 passed |
| Individual reversals | 20/20 produced failures |
| Historical comparisons | All matched |
| Syntax and changed-line checks | Passed |
| Document check, run last | Passed |

The remaining reader-two failure is its standalone reproduction of the **old** comparison code. It contains its own copy of that code and never calls the guard. I left the reader’s file untouched. All twelve reader cases exercising the actual guard or workflow passed.

The final full run took **60.6 seconds** on this PC using GitHub’s test setting, four at once. With the PC’s normal automatic browser loading, it took 88.3 seconds.

### Commands for the host

From `raptor-port/`:

```powershell
$env:CI='true'
node --test --test-reporter=spec scripts/test-guard.test.mjs
node --test --test-reporter=spec D:/raptor-work/494/repro8.test.mjs
node --test --test-reporter=spec D:/raptor-work/494/repro9.test.mjs
node --check scripts/test-guard.mjs
node --check scripts/test-guard.test.mjs
node scripts/test-guard.mjs --base HEAD --worktree
node scripts/test-guard.mjs --worktree
git diff --check
npm.cmd run docsize
```

Historical comparisons used `node scripts/test-guard.mjs --base <base> --head <head>` with the supplied comparison sets.

## 5. The guard’s own flags

**Trial count: 0 of 10.** Comparing with live produced zero flags. Comparing this round with its starting point produced three, all in the guard’s tests.

- The required completed-case count rises from 196 to 209.
- Two new early returns collect independent cases into a shared comparison for speed. Each retains its own result and assertions.

Suggested reason for the host’s commit:

```text
Test-change: raptor-port/scripts/test-guard.test.mjs — Batch independent examples with separate assertions and raise the required completion count from 196 to 209 for the final guard regressions and seeded sample.
```

**Rulings:** No new rulings. D4302 and the agreed final-round limit stand.

**Readings:** None newly opened.

**Not checked:** Live GitHub execution and refreshed remote history. Windows credentials prevented fetching, so the historical runs used the available local branch copies. No app walk was needed for this tooling-only change. The sample cannot establish that every possible JavaScript or TypeScript change is caught.

**Open items:** The host’s independent probe and final blind reads remain. If those find another unseen change, the agreed outcome is to drop the guard and retain the “Not checked” line.