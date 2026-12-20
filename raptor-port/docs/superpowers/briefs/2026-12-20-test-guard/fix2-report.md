**Status: READY FOR INDEPENDENT REVIEW — Chat 494, fix round 2.**

All ten requested fixes are implemented in the five permitted files. Nothing committed or pushed.

### What changed

- **A–B.** Each test now counts its own helper calls, including nested calls, skips, limits and conditions. Losing a call containing several checks produces one warning. Conditional jumps are tracked up to their destination.
- **C–E.** Reasons distinguish the conditions and operations involved. Dropped waits, longer browser limits and slow-test declarations are detected.
- **F–G.** The guard checks its own expected results and the other runners’ pass decisions. Manual runs on main compare against the first parent and cannot cancel push runs. Comparing a commit with itself fails.
- **H–J.** Corrected the reported false alarms. Passing examples verify what was read on both sides. A genuine one-word reason is accepted.

### Verification

| Check | Result |
|---|---:|
| Guard tests | **212/212 passed in 47.0s** |
| Reader one's original cases | 18/18 passed |
| Reader two's original cases | 12/12 passed |
| Deliberately broken fixes A–J | 10/10 caught |
| Empty added-check fixture | Correctly failed |
| Restored original bytes after each break | Verified |
| Document-history tests | 38/38 passed in 78.0s |
| Document check | Passed in 14.0s |
| Workflow syntax | Passed |

Before implementation, all 18 of reader one's cases and 11 of reader two's 12 cases failed. The remaining case was an existing protection against changed skip conditions. **No reader case needed correcting.**

### Historical comparisons

Counts show individual warnings and files requiring reasons. Times are seconds.

| Change | Warnings old → new | Files old → new | Time old → new |
|---|---:|---:|---:|
| Exact position softened | 2 → 2 | 1 → 1 | 1.51 → 1.59 |
| Check made conditional | 2 → 2 | 1 → 1 | 1.05 → 1.28 |
| Posting wording widened | 9 → 9 | 3 → 3 | 0.99 → 0.94 |
| Refuses changed to allows | 174 → 175 | 15 → 15 | 1.52 → 1.83 |
| Redundant check removed | 1 → 1 | 1 → 1 | 0.78 → 0.89 |
| **826** | **150 → 155** | **52 → 53** | **9.41 → 11.75** |
| **965** | **31 → 31** | **13 → 13** | **2.20 → 2.87** |

All five past cases remain caught. **826 with ten actual reason commits took 15.6 seconds.** Those reasons covered 17 warnings across ten files, leaving 43 files requiring explanations.

### Last 15 merges touching tests

| Pull request | Warnings old → new | Files old → new | Time old → new |
|---|---:|---:|---:|
| 840 | 0 → 0 | 0 → 0 | 0.96 → 1.06 |
| 1018 | 8 → 53 | 1 → 1 | 1.09 → 1.23 |
| 1017 | 0 → 0 | 0 → 0 | 0.73 → 0.72 |
| 1015 | 0 → 0 | 0 → 0 | 1.04 → 1.19 |
| 978 | 12 → 11 | 3 → 3 | 1.59 → 1.88 |
| 997 | 0 → 0 | 0 → 0 | 0.78 → 0.77 |
| 998 | 0 → 0 | 0 → 0 | 0.85 → 0.94 |
| 985 | 0 → 0 | 0 → 0 | 0.79 → 0.69 |
| 973 | 0 → 0 | 0 → 0 | 0.87 → 0.79 |
| 970 | 0 → 0 | 0 → 0 | 0.92 → 0.89 |
| 967 | 0 → 0 | 0 → 0 | 0.91 → 0.80 |
| 966 | 0 → 0 | 0 → 0 | 0.89 → 0.84 |
| 958 | 0 → 0 | 0 → 0 | 0.84 → 0.79 |
| 960 | 0 → 0 | 0 → 0 | 0.78 → 0.77 |
| 952 | 5 → 8 | 2 → 2 | 0.85 → 0.86 |
| **Total** | **25 → 72** | **6 → 6** | |

**Still 3 of 15 merges requiring reasons.** The increase on 1018 largely reflects the guard now seeing the document tests’ pass decisions and the conditions introduced when those tests were divided into four groups.

### Every file whose result changed

Only one additional file required a reason across all comparisons. None stopped requiring one.

**826 — Leave War posting and restoration tests. Correctly flagged.** I opened the file and compared both versions. The original posting check previously ran for both outcomes. It now runs only for overseas postings, with a separate route for a posting stored without an outcome. The change looks intentional and deserves an explanation.

An intermediate version also flagged a report-filing test incorrectly. I reproduced that false alarm, corrected it and added a permanent test.

### Handoff

**Walk:** NONE. No app behaviour changed.

**Not checked:** GitHub’s actual workflow, cancellation behaviour on GitHub, and Node 22. Local verification used Node 24. GitHub was unreachable, so historical comparisons used the locally held branches, which reproduced the supplied original counts exactly. The project's type checker excludes these scripts. Indirect calls across files, dynamically calculated limits and arbitrary promise chains remain outside the guard's coverage.

The separate document-history suite exceeded the requested approximate minute by 18 seconds. Every guard comparison and the guard's own suite stayed below a minute.

**Open items:** Two fresh Astra reads of this fix, then Opus on the final round. The host retains the decision about when enforcement begins.

**Rulings:** None this session. D4300 and D4301 already recorded.

**Readings:** None newly opened.