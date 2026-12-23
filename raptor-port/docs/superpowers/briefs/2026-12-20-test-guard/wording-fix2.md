### 1. D4302 — What it means

```markdown
**GitHub's test guard compares each branch with the live version and asks whoever wrote the change why a test or check was removed, switched off or made conditional, or why an expected answer changed.** This restates D3090 and D4300 in full. The guard runs when the work reaches GitHub, whoever wrote it, Astra included. Never block an edit just because it touches a test. Every fix needs a failing test first. New tests pass freely, as he was told before he answered. A stated reason satisfies the guard. Readers judge whether the reason is good. A fresh reader checks the guard before it is switched on. It first goes live only on his "merge live". **The trial he agreed to.** The guard starts by reporting only. Once 10 changes touching existing tests have gone through, or on 27 Dec 26 if sooner, the host checks every flag, fixes the guard's mistakes and asks for his "merge live". Only on that word does the guard start blocking changes until a reason is given. **The multi-squadron batch.** Pull request 826 stays report-only until its own "merge live". Give its final readers every flag and any reason given. Remove the exception in that same merge. **The two additions he agreed to.** During the trial every closing report answers every flag and gives the trial count. Never ask for "merge live" before doing both. From 27 Dec 26 the guard's own report says the trial is over and needs his decision. The agents are responsible for both additions. **The agent's readings, not checked with him.** Added checks pass freely too. Keep every flag and any reason given visible to the readers. After the trial ends, keep answering every flag and giving the trial count before anyone asks for "merge live" until the guard starts blocking or he drops it. Show the trial-end message only while his decision is outstanding. GitHub already refuses "run only this test". The guard does not repeat that check. Run the guard inside the document check "docs-guard", which must pass before any merge into main (D4270). This covers test changes even when GitHub counts the work as notes only. Flag longer time limits too. The guard may ask for a reason for any change to an existing test that does more than add to it. Give one line per flagged test file in a commit, in the form `Test-change: <file> — <reason>`. A reader checks each reason against the change.
```

### 2. [TEST-WEAKEN-GUARD] — Last paragraph

```markdown
**When the trial is settled.** In the same change that makes the guard block or drops it, rewrite the general page's D4302 line and the test guard passage in `AGENTS.md` to match. If the small version ships, restate D4302 in full to say exactly what it covers. The present ruling also requires a reason for a check removed from a test that stays, or made conditional.
```

### 3. D906 — Narrowing mark

```markdown
**— NARROWED 20 Dec 26 BY D4301: every closing report now needs a `Not checked:` line, while separate Link and Pictures lines are still not added.**
```

### 4. General page — D4302

```markdown
- GitHub's test guard compares each branch with the live version. Tests may be edited. It asks all authors, even Astra, why a test or check was removed, switched off or made conditional, or why an expected answer changed. New tests pass freely. So do added checks (the agent's reading). Readers judge each reason. In the trial the guard only reports. Every closing report answers every flag and gives the trial count before anyone asks for "merge live". Both continue until the guard blocks or he drops it (the agent's reading). See [TEST-WEAKEN-GUARD] [D4302].
```

### 5. AGENTS.md — Test guard passage

```markdown
Never weaken a test to pass. Giving a reason never excuses it.
  Restore any accidental loss. For a justified change that GitHub's test guard flags, give one
  `Test-change: <file> — <reason>` line per flagged test file in a commit. Readers judge each reason.
  During the trial the guard only reports. Every closing report must answer every flag and give the trial count
  before anyone asks for "merge live". Both duties continue until the guard blocks or he drops it
  (the agent's reading). See [TEST-WEAKEN-GUARD] for the trial and what follows (D4302).
```