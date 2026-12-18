Astra — blind read of the exported, picture-free Raptor copy at commit `f5ac617ea`, branch `claude/walk-pics-to-d-303`.

**Question 1 — Fixes and their tests**

The tests check for the picture-specific rejection, rather than accepting any failure. They cover pictures removed after committing, redrawn old pictures, inherited pictures in completed and pending merges, and new pictures introduced during a merge.

The export’s sole commit says “copy”; the original fix message and round-1 code are unavailable. I therefore cannot certify the message-by-message comparison or prove that these tests fail against round 1. No findings.

**Question 2 — New faults**

1. **Should-fix — The recovery instructions can discard fresh evidence, and one version does not clear the rejection.**

   In `walk-scripts.md:238` and `lean-copy.mjs:212`, an old script’s newly captured picture is restored without first preserving it. If already staged, `git restore -- <file>` simply restores that new staged picture, leaving the commit blocked. The stronger remedy in `docsize.mjs:1399` clears both copies but discards the new picture unless someone first saves it elsewhere.

   **Exact replacement for the redrawn-picture instruction in all three places:**

   > First copy the newly captured picture to `D:/raptor-work/<chat>/walks/<date>-<job>/` and verify that copy. Copy any deciding picture beside the evidence sheet and link it there. Then restore the old tracked path with `git restore --source=HEAD --staged --worktree -- <file>`.

2. **Should-fix — A failed rule read can silently pass a prohibited picture.**

   At `docsize.mjs:1380` and `:1390`, a failed Git read returns `null`, which is treated as “this commit has no picture rule.” The guard then skips checking it.

   Running the actual guard in memory with injected read failures reproduced this: the healthy case rejected the picture; failure reading either the commit’s or the staged `.gitignore` produced **zero findings**.

   **Exact replacement:** determine whether `.gitignore` exists using checked `git ls-tree -z <commit> -- .gitignore` for commits and checked `git ls-files --stage -z -- .gitignore` for the index. Only confirmed absence may mean “no rule.” When present, read it through `need('show', …)` so failure reaches the existing rejection. Add separate regression cases for both failed reads and genuine absence.

No concrete wrong rejection was established for the merge cases. The many-commit, 20-second limit remains unverified.

**Question 3 — Outstanding round-1 requests**

No further omission was established from the supplied brief. Without the original fix message or round-1 code, completeness cannot be certified. No findings.

Validation comprised source inspection, actual Git ignore checks, and the in-memory failure reproduction. The suites that create temporary repositories were not run under the read-only restriction. No files changed.

Rulings: none.