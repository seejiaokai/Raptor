### 1. D4303 — What it means

```markdown
**Keep GitHub's test guard as it is, reporting only, for one trial and drop it without another round unless a fresh Fable and a fresh Astra show it caught something he needed to know.** This restates D4302 in full. **What the guard does.** When work reaches GitHub, the guard compares each branch with the live version. It asks whoever wrote the change, Astra included, why a test or check was removed, switched off or made conditional, or why an expected answer changed. Never block an edit just because it touches a test. Every fix needs a failing test first. New tests pass freely, as he was told before he answered. A stated reason satisfies the guard. Readers judge whether the reason is good. Giving a reason never excuses weakening a test to pass. A fresh reader checks the guard before it is switched on. It first goes live only on his "merge live". **The trial he agreed to.** The guard only reports. Leave it as built, known gaps included. Make no fixes to the guard during the trial. The trial ends once 10 changes touching existing tests have gone through, or on 27 Dec 26 if sooner. A fresh Fable and a fresh Astra each check every flag and judge the results. The host has no part in that judgement. Unless they show the guard caught something he needed to know, drop it without another round. Only on his separate "merge live" may the guard start blocking changes until a reason is given. **The multi-squadron batch.** Pull request 826 stays report-only until its own "merge live". Give its final readers every flag and any reason given. Remove the exception in that same merge. **The reports he agreed to.** During the trial every closing report answers every flag and gives the trial count. Never ask for "merge live" before doing both. From 27 Dec 26 the guard's own report says the trial is over and needs his decision. The agents are responsible for both additions. Reviewers compare the guard's list with the closing report. **A rule that stays whatever happens to the guard.** If a test now expects the opposite of before, say in plain words in the closing report what it used to expect and what it expects now. Name his decision that allowed the change. If there is none, ask him before the change goes live. **The agent's readings, not checked with him.** The first chat that finds the trial over, by date or count, starts both fresh readers at once without waiting for him. Give each every flag, every reason given and every closing-report answer. Take their result to him. If they show the guard caught something he needed to know, he decides what follows. After the trial ends, every closing report still answers every flag and gives the trial count before anyone asks for "merge live". Both duties continue until the guard blocks or he drops it. Neither extends the trial. Show the trial-end message only while his decision is outstanding. The workflow's own time limits may be kept right without changing how the guard recognises test changes. Added checks pass freely too. Keep every flag and any reason given visible to the readers. GitHub already refuses "run only this test". The guard does not repeat that check. Run the guard inside the document check "docs-guard", which must pass before any merge into main (D4270). This covers test changes even when GitHub counts the work as notes only. Flag longer time limits too. The guard may ask for a reason for any change to an existing test that does more than add to it. Give one line per flagged test file in a commit, in the form `Test-change: <file> — <reason>`. A reader checks each reason against the change.
```

### 2. General page — guard line

```markdown
- GitHub's test guard asks all authors, even Astra, why tests or checks were removed, disabled or made conditional or expected answers changed. New tests pass freely. No reason excuses weakening a test. Readers judge reasons and compare flags with reports. Keep the guard unchanged, reporting only. The trial ends on 27 Dec 26 or after 10 live changes touching existing tests if sooner. Each closing report answers every flag and gives the trial count before asking for "merge live". Both continue until it blocks or is dropped (the agent's reading). At trial end follow [TEST-WEAKEN-GUARD] [D4303].
```

### 3. AGENTS.md — hard limits

```markdown
  Never weaken a test to pass. Giving a reason never excuses it. Restore any accidental loss.
  For a justified change that GitHub's test guard flags, give one
  `Test-change: <file> — <reason>` line per flagged test file in a commit. Readers judge each reason
  and compare the guard's list with the closing report. During the trial the guard only reports.
  Make no fixes to the guard. The trial ends once 10 changes touching existing tests have gone
  through or on 27 Dec 26, whichever comes first. The first chat that finds it over starts both
  fresh readers at once, without waiting for him (the agent's reading). Follow [TEST-WEAKEN-GUARD].
  Every closing report must answer every flag and give the trial count before anyone asks for
  "merge live". Both duties continue until the guard blocks or he drops it. Neither extends
  the trial (the agent's reading).
  Whatever happens to the guard, if a test now expects the opposite of before, say plainly in the
  closing report what it used to expect and what it expects now. Name his decision that allowed
  the change. If there is none, ask him before the change goes live (D4303).
```

### 4. gates-and-deploy.md — trial instructions

```markdown
  During the trial the guard only reports. Leave it as built, known gaps included. Make no fixes
  to the guard. The workflow's own time limits may be kept right without changing how the guard
  recognises test changes (the agent's reading).
  The trial ends once 10 changes touching existing tests have gone through or on 27 Dec 2026,
  whichever comes first. A fresh Fable and a fresh Astra each check every flag and judge the
  results. The host has no part in that judgement.
  The first chat that finds the trial over, by date or count, starts both readers at once without
  waiting for him. Give each every flag, every reason given and every closing-report answer.
  Take their result to him (the agent's reading).
  Unless they show the guard caught something he needed to know, drop it without another round.
  If they do, he decides what follows (the agent's reading). Blocking changes until a reason is
  given needs his separate "merge live".
  During the trial every closing report answers every flag and gives the trial count before anyone
  asks for "merge live". Keep doing both until the guard blocks or he drops it. Neither duty
  extends the trial (the agent's reading).
  From 27 Dec 2026 the guard's own report says the trial is over and needs his decision. Show that
  message only while his decision is outstanding (the agent's reading).
```

### 5. OUTSTANDING.md — opening note

```markdown
**Follow D4303 and the passage beginning "His *'ok as recommended'*" below, including the two closing paragraphs. Keep the earlier instructions for the history. The original "To do", "Cost" and "Where", the host's instructions under "D with both" to judge the flags, fix the guard and ask to make it block, and the firm end under "A" no longer apply.**
```

### 6. OUTSTANDING.md — closing paragraphs

```markdown
**The agent's readings under D4303.** Keep every flag and any reason given visible to the readers. The first chat that finds the trial over, by date or count, starts a fresh Fable and a fresh Astra at once without waiting for him. Give each every flag, every reason given and every closing-report answer. Take their result to him. After the trial ends, every closing report still answers every flag and gives the trial count before anyone asks for "merge live". Both duties continue until the guard blocks or he drops it. Neither extends the trial. From 27 Dec 26 the guard says the trial is over only while his decision is outstanding. The workflow's own time limits may be kept right without changing how the guard recognises test changes.
**When the trial is settled.** The fresh Fable and fresh Astra each check every flag and judge the results. The host has no part in that judgement. Unless they show the guard caught something he needed to know, drop it without another round. If they do, he decides what follows (the agent's reading). Blocking needs his separate "merge live". In the same change that makes the guard block or drops it, update the general page's guard line, the guard passage in `AGENTS.md`, the instructions in `raptor-port/docs/gates-and-deploy.md`, the checklist's step 20 and the guard's header where it remains. Keep the separate rule on reversed tests in every case. If he chooses a smaller guard, restate D4303 in full to say exactly what it covers. The present ruling also requires a reason for a check removed from a test that stays, or made conditional.
```

### 7. Checklist — addition to step 20

```markdown
    each reversed test's old and new answers and his ruling (ask him before release if none), answers to all guard flags and the trial count while due (D4303),
```

### 8. Guard — header comment

```markdown
// D4303. Freeze the guard for the trial. Workflow time limits may be fixed.
```

Rulings: None new. Chat 494, D4303 wording only.

Not checked: No files changed or tests run. The three length limits were checked.