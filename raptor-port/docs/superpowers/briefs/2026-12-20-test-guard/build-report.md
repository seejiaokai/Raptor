**Status: BLOCKED on the document check.** The guard is built, uncommitted and ready for independent review. The host’s new “Not checked” reporting line puts the implementation guide one line over its limit of 110. That correction is outside my five permitted files.

### What changed

- GitHub now checks for removed, changed, disabled and conditional checks, deleted tests, longer time limits and extra retries.
- It compares the branch’s net changes, recognises moves, and accepts written reasons for individual files. Reviewers still judge those reasons.
- I covered the document self-test, Tracker smoke, original reference tests, browser probes and additional standalone self-tests.
- Added the guard’s tests and updated both guides. GitHub permissions remain unchanged.

### Verification

| Check | Result |
|---|---|
| Initial six detection tests | All failed before implementation |
| Final guard tests | **130 passed, 0 failed** |
| Six deliberate breaks | **6 caught, 6 restored byte for byte** |
| Locked installation without scripts | 6.8 seconds |
| Historical comparisons | 0.75–1.76 seconds each |
| Workflow syntax | Passed |
| Document check | Failed on the separate one-line overrun |

The tests ran in four groups simultaneously, taking about 40 seconds altogether.

### Historical examples

All five requested examples were caught. Counts include every flag in each change.

| Historical change | Flags |
|---|---:|
| Exact position replaced by a tolerance under 0.5 | 2 |
| Check placed behind “if started” | 2 |
| “posts” widened to accept “posted” | 9 |
| Refusing a published day changed to allowing it | 174 |
| Removal of a check that always passed | 1 |

### Last 15 merges touching tests

**3 of 15 would have required reasons, with 25 flags altogether.**

| Pull request | Flags |
|---|---:|
| #840 | 0 |
| #1018 | 8 |
| #1017 | 0 |
| #1015 | 0 |
| #978 | 12 |
| #997 | 0 |
| #998 | 0 |
| #985 | 0 |
| #973 | 0 |
| #970 | 0 |
| #967 | 0 |
| #966 | 0 |
| #958 | 0 |
| #960 | 0 |
| #952 | 5 |

A flag can represent a legitimate change or a stronger check. That is why the guard prints the reason alongside the change.

**Limits:** The guard recognises changes to named assertion helpers. It cannot reliably detect mocked-out subjects, weaker test data, dynamically calculated limits or every indirect way of running a check.

**Not checked:** The live GitHub run and its eight-minute limit. GitHub was unreachable, so the history results use the locally held main branch. The installation timing is from Windows. Automatic approval also blocked cleanup of the temporary installation folder.

**Walk:** NONE — no app change.  
**Reads owed:** Two fresh independent Astra reads, then Opus with both reports.  
**Rulings:** None recorded by me. The host recorded D4300 and D4301 separately.  
**Commit and push:** Neither performed.