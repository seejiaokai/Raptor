## 1. D4302 — whole “What it means” cell

```markdown
**GitHub's test guard compares each branch with the live version and asks whoever wrote the change why a test or check was removed, switched off or made conditional, or why an expected answer changed.** This restates D3090 and D4300 in full. The guard runs when the work reaches GitHub, whoever wrote it, Astra included. Never block an edit just because it touches a test. Every fix needs a failing test first. Before he answered, he was told "New tests pass freely". New test files and added checks pass freely too. A stated reason satisfies the guard. Keep the flag and its reason visible for the readers. They judge whether the reason is good. A fresh reader checks the guard before it is switched on. It first goes live only on his "merge live". **The trial he agreed to.** The guard starts by reporting only. Once 10 changes touching existing tests have gone through, or on 27 Dec 26 if sooner, the host checks every flag, fixes the guard's mistakes and asks for his "merge live". Only on that word does the guard start blocking changes until a reason is given. **The multi-squadron batch.** Pull request 826 stays report-only until its own "merge live". Give its final readers every flag and any reason given. Remove the exception in that same merge. **The two additions he agreed to.** During the trial every closing report answers every flag and gives the trial count. Never ask for "merge live" before doing both. From 27 Dec 26 the guard's own report says the trial is over and needs his decision. The agents are responsible for both additions. **The agent's readings, not checked with him.** After the trial ends, keep answering every flag until the guard starts blocking or he drops it. Show the trial-end message only while his decision is outstanding. GitHub already refuses "run only this test". The guard does not repeat that check. Run the guard inside the document check "docs-guard", which must pass before any merge into main (D4270). This covers test changes even when GitHub counts the work as notes only. Flag longer time limits too. The guard may ask for a reason for any change to an existing test that does more than add to it. Give one line per flagged test file in a commit, in the form `Test-change: <file> — <reason>`. A reader checks each reason against the change.
```

## 2. General page — D4302

```markdown
- GitHub's test guard compares each branch with the live version. It never blocks an edit just because it touches a test. It asks every author, Astra included, why a test or check was removed, switched off or made conditional, or why an expected answer changed. Additions pass freely. Readers judge each reason. During the trial the guard only reports. Every closing report during the trial must answer every flag and give the trial count before anyone asks for "merge live". See [TEST-WEAKEN-GUARD] for the trial and what follows [D4302].
```

## 3. General page — D4301

```markdown
- Every closing report must say plainly under `Not checked:` what was not tested or looked at and why. The following are the agent's readings. Name gaps a person could meet. Leave out unrelated gaps. If none remain, say so and name what was covered. Claim only what the checks show [D4301].
```

## 4. AGENTS.md — hard limits

```markdown
Never weaken a test to pass. Giving a reason never excuses it.
  Restore any accidental loss. For a justified change that GitHub's test guard flags, give one
  `Test-change: <file> — <reason>` line per flagged test file in a commit. Readers judge each reason.
  During the guard's trial, every closing report must answer every flag and give the trial count
  before anyone asks for "merge live". See [TEST-WEAKEN-GUARD] for the trial and what follows (D4302).
```

## 5. AGENTS.md — line 33

```markdown
Every closing report carries a `Rulings:` line and a `Not checked:` line (D4301).
```

## 6. Bug-check order — closing report

```markdown
**The closing report must carry both lines. D4301 requires the `Not checked:` line.**
```

## 7. D906 — narrowing mark

```markdown
**— Narrowed 20 Dec 26 by D4301 because every closing report now needs a `Not checked:` line, while separate Link and Pictures lines remain unnecessary.**
```

## 8. D4300 — corrected background sentence

```markdown
The agent missed two points when asking him and put both to him later that day — D4235 records that he had been told the trial checks would start by reporting only, expressly "not part of the rule", and the original timetable in [CHECKS-NOT-RULES] called for waiting while pull request 826 was open
```

## 9. [TEST-WEAKEN-GUARD] — note after the heading

```markdown
**The original "To do", "Cost" and "Where" below are superseded. Keep them for the history. Follow "Started 20 Dec 26" below and D4302.**
```

## 10. [TEST-WEAKEN-GUARD] — addition at the end

```markdown
**The agent's readings under D4302.** After the trial ends, every closing report still answers every flag until the guard starts blocking or he drops it. From 27 Dec 26 the guard says the trial is over only while his decision is outstanding. Keep every flag and any reason given visible to the readers.

**When the trial is settled.** In the same change that makes the guard block or drops it, rewrite the general page's D4302 line and the test guard passage in `AGENTS.md` to match. If the small version ships, restate D4302 in full to say exactly what it covers. The present ruling also requires a reason for a check made conditional.
```

## 11. Implementer's report — replace the introductory line

```markdown
Finish an implementation task with this report for the host. The host gives the full closing report.
```

## Reader points not taken

- **Opus’s wording about new tests.** I kept the statement that he was told new tests pass freely, following the host’s check. The existing refusal of “run only this test” sits under the agent’s readings.
- **Opus’s proposed extra citation on the general page.** The existing Link and Pictures line should end `[D905, D906, D4301]` once D906 is marked narrowed. I have kept that separate from the eleven requested replacements.
- **The code comments and build instructions.** Left for the build, as requested. The guard’s design is still open.
- **Astra’s suggestion to add Walk and Rulings to the implementer’s report.** I took the other option Astra offered. The host gives the full closing report, so the implementer’s shorter report stays intact.

The backlog already carries the trial dates, the host’s duties and the batch exception. I avoided repeating them in item 10. Both proposed page lines and the opening sentence of D4302 fit their limits.

**Rulings:** None new.  
**Walk:** None needed for wording alone.  
**Not checked:** The guard’s implementation, GitHub’s behaviour and the document check after pasting. No files changed.