## 1. D4303 — What it means

```markdown
**Drop the test guard and keep the "Not checked:" line (D4301).** This replaces D4302 in full. Tests may be edited. Never weaken a test to pass. Write a failing test before every fix. At high risk a fresh Opus checks for weakened tests (D4128). GitHub refuses "run only this test". Build a new guard only if he asks (the agent's reading).
```

## 2. General page

```markdown
- Drop the test guard. Keep "Not checked:". Tests may be edited. Never weaken a test to pass. Write a failing test before every fix. At high risk a fresh Opus checks for weakened tests. GitHub refuses "run only this test". Build a new guard only if he asks (the agent's reading) [D4303].
```

## 3. AGENTS.md

```markdown
  Never weaken a test to pass. Giving a reason never excuses it.
  Restore any accidental loss.
```

The main branch's sentence is enough to forbid weakening a test. It leaves the duty to restore an accidental loss unstated. Keep all three sentences.

## 4. [TEST-WEAKEN-GUARD] — closing paragraph

```markdown
**Closed 20 Dec 26 (D4303).** We built two versions of the GitHub test guard and fixed every known miss in each round, but fresh readers found changes the tests missed. The host confirmed the last one: swapping two existing imports changed a test's answer without a warning, so the guard was dropped on the terms he accepted and never went live. A guard that must miss nothing cannot also allow exceptions.
**Last build:** `b9c352e2f9` in this branch's history · **Designs, orders and reads:** `raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/`
```

## 5a. [CHECKS-NOT-RULES] — trial (2)

```markdown
(2) **weakened tests caught — tried and dropped, 20 Dec 26 (D4303).** Two designs were built. Each round fixed every known miss. Fresh readers found changes the tests missed. Swapping two existing imports changed a test's answer without a warning. A guard that must miss nothing cannot also allow exceptions. It never went live. The written rule and the high-risk Opus read stand. See [TEST-WEAKEN-GUARD] in the archive.
```

## 5b. [CHECKS-NOT-RULES] — Place

```markdown
**Place.** Unless given a separate start above, the remaining checks wait until the multi-squadron batch is live and the move to the new GitHub project is complete ([GITHUB-SHRINK]). Until then, use genuine gaps to gather the past mistakes they must catch. Those checks stay optional on `main` while pull request 826 is open (D3003).
```

## 5c. [CHECKS-NOT-RULES] — priority line

```markdown
- [CHECKS-NOT-RULES] — Under D4235 the agents propose a check that accounts for every walk lesson after the multi-squadron batch is live and the move to the new GitHub project is complete. It starts by reporting only and becomes compulsory only once proved, on his "merge live". The test guard was tried and dropped (D4303). Three later candidates, and three more from chat 476 (every new skill note names its shape, first, then a merge's new clashes for other open jobs and quoted pointers). Also (d) [NO-LONG-PAUSES-GUARD], a guard against long foreground pauses, to build after the 21 Dec reset.
```

## Other live references

| Where | What remains | Action |
|---|---|---|
| `DECISIONS.md` 126 | D4302 in the How we work index | The rulings command updates it. |
| `.claude/decisions-full/how-we-work.md` 11 | D4302's full row | Mark replaced by D4303 and archive after the fresh read. |
| Same file, 12 | D4301 quotes his request to start the guard and report line. | Keep his words. The reporting rule stands. |
| `OUTSTANDING.md` 311 | The guard's own priority line | Remove with the archived item. |
| Same file, 384–393 | The open heading, old instructions, his answers, readings and instructions for settling the trial | Preserve with the closing paragraph in the archive. |
| `raptor-port/scripts/docsize.mjs` 328 | The reason for raising the general page's size limit names D4300's test guard. | Keep as history. |

The earlier size-limit notes at 212, 328 and 488 also refer to the original job or D3090. Keep those as history. The remaining search matches concern other checks or unrelated wording.

The general page's line 164, `AGENTS.md` 58–63 and the backlog's lines 269 and 3931 are covered by the replacements above.

## What ends with D4302

- **The automatic comparison.** No branch comparison for weakened tests, regardless of author. No special treatment of removed, skipped, conditional or changed checks, changed answers or longer time limits. The guard never went live.
- **Reasons and review of flags.** No `Test-change:` lines, no requirement to show every flag and reason to readers, and no duty to judge each stated reason. There are no guard reports to review.
- **The trial.** No reporting period, count of 10 changes, 27 Dec deadline, end message, review of mistakes or request to start blocking. His agreed stopping condition was met first.
- **Closing reports.** No answers to flags or trial count before asking for “merge live”. The extension of those duties expressly ended when he dropped the guard.
- **Pull request 826.** No separate treatment, list for its final readers or exception to remove at its merge. The timing of unrelated checks stays unchanged.
- **Switching the guard on.** No separate fresh read before activation, approval to activate it or requirement to run it inside the document check. There is nothing to activate. The standing document check and approval rules remain.
- **New tests and added checks.** They remain allowed. The promise that they pass the guard freely has no work left to do.
- **The smaller version and further fixes.** His later “A” set the final stopping point. No smaller version follows. Waiting for him to ask before building another guard is the agent's reading.

**Rulings:** D4303 drafted for chat 494. No files changed.

**Not checked:** I did not rerun the import example or perform the independent read of the replacement pair. I confirmed the last build is in this branch's history and contains both guard scripts.