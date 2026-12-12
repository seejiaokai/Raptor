# Astra — blind read of the working-guide line (session-handoff SKILL.md, the Gates line) — chat 369, 12 Dec 26

Read the exported copy of commit c369246e6, blind to the fresh Opus read. Saved word for word.

---

# Astra — blind guide review

Read-only review of the exported copy of `c369246e6`.

**Verdict — one wording correction recommended. No safeguard lost.**

### 1. Does it reflect D3500 and the workflow?

**Yes, with one finding.** The ruling moves both checks to GitHub while keeping walks on the PC. The new line correctly reflects that distinction.

- The workflow, lines 671–679 and 746–756, confirms the job name `tracker (smoke)` and the exact step name **“Adapted probes and speed check”**.
- The step runs on code changes, including after a failed Tracker smoke, unless cancelled. Notes-only changes skip it.
- Lines 215–224 and 282–287 confirm that eligible private-project runs use the PC job instead, with the same step name.

**Finding — handoff template, lines 264–265.** “Since 12 Dec 26” presents an unmerged change as already established. A later merge would make the date misleading. Naming only the Tracker job also directs a future private-project handoff writer to the wrong job, potentially marking completed checks Unfinished.

**Exact replacement for the parenthesis:**

> (D3500 — “Adapted probes and speed check” in `tracker (smoke)` or `all gates (your PC)`. A UI or validation change is Unfinished unless that step passed on the last pushed commit.)

No other factual discrepancy found.

### 2. Does it contradict another guide or ruling?

**No separate contradiction found.**

- Shipping, lines 90–97 and 110–112, establishes the public and private arrangements and the documents-only exception.
- Project guide, lines 87 and 109–115, retains both checks and the live browser inspection.
- Full guide, lines 473–477, confirms both checks now share the Tracker job.
- Gates and deployment guide, lines 502–508, confirms both results are checked and either failure fails the job.

The new line does not cancel the local browser inspection or move walks to GitHub.

### 3. Does it drop a safeguard?

**No.** Template lines 250 and 261–265 retain both named checks and the reporting requirement inherited through `<the same>`. A bare “green” remains insufficient. Lines 32–34 independently classify failed or unrun checks as Unfinished.

The combined check, lines 29–41, rejects missing results, failed checks and incomplete passing totals. A skipped or cancelled step therefore cannot satisfy the new wording.

The proposed correction preserves those protections.

### 4. Does it add bulk?

**Yes, slightly.** The changed passage grows by 103 characters. Naming the step earns its space because the writer needs to find both results. The date adds avoidable bulk. No new section, reporting field or repeated procedure was introduced.

**Scope:** Document review only. No files changed, no checks executed and no app walk performed. This replaces no other required review or check.

Rulings: none this session.

