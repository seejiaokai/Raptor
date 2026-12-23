**Status: READY FOR INDEPENDENT REVIEW — Chat 494, fix round 1.**

Both fixes are complete in the working folder. Nothing committed or pushed.

### What changed

- A reason covers only the changes present when it was written. Later changes are labelled **Needs a reason**, alongside those already **Covered**.
- The guard compares the kind of change, the test and its underlying code. Comments, formatting and neighbouring tests preserve existing coverage.
- All 145 tests run four at a time, each in its own temporary repository. The existing workflow command stays unchanged.
- Updated the guard’s instructions in the deployment guide.

### Choices made

| Situation | Result |
|---|---|
| Reason on a merge | Covers the merged result |
| Reason written too early | Covers nothing |
| Unrelated main changes merged later | Existing reason stands |
| Main changes the original answer | Fresh reason required |
| File renamed | Existing reason follows the original path |
| Two identical losses, one explained | Second loss needs a reason |
| Several reasons | Their coverage combines |

### Checks

**145/145 passed in 49.1 seconds**, down from the reported 158 seconds for the original 130 cases.

Nine new tests failed before the fix. Two further cases exposed and corrected additional gaps. Deliberately breaking the fix made its test fail, and I restored the original bytes exactly.

Leaving out one case failed the command at 144/145. Leaving out the entire group also failed.

Ten reason commits on a temporary copy of the large branch took **25.2 seconds**.

### Historical comparisons

Every report matched its original output byte for byte.

| Past case | Flags | Files needing reasons | Time |
|---|---:|---:|---:|
| Exact position softened | 2 | 1 | 1.8s |
| Check made conditional | 2 | 1 | 1.3s |
| Posting wording widened | 9 | 3 | 1.2s |
| Refuses changed to allows | 174 | 15 | 1.6s |
| Redundant check removed | 1 | 1 | 0.9s |
| Multi-squadron branch | 150 | **52** | 10.8s |

The document check passed in 20.2 seconds. The working branch comparison against main reported zero flags.

**Walk:** None required. No app behaviour changed.

**Not checked:** GitHub’s actual eight-minute job and its Node 22 environment. Local tests used Node 24. The project’s type checker excludes these scripts.

**Open items:** Two fresh Astra reviews, followed by Opus on the final round. The host should also review the three changes identified when comparing the rewritten test runner directly with its previous version. They arise from making the commands asynchronous.

**Rulings:** None this session. D4300 and D4301 already recorded.

**Readings:** None newly opened.