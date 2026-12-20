## 1. D4303 — What it means

```markdown
**Keep GitHub's test guard as it is, reporting only, for one trial and drop it without another round unless a fresh Fable and a fresh Astra show it caught something he needed to know.** This restates D4302 in full. **What the guard does.** When work reaches GitHub, the guard compares each branch with the live version. It asks whoever wrote the change, Astra included, why a test or check was removed, switched off or made conditional, or why an expected answer changed. Never block an edit just because it touches a test. Every fix needs a failing test first. New tests pass freely, as he was told before he answered. A stated reason satisfies the guard. Readers judge whether the reason is good. A fresh reader checks the guard before it is switched on. It first goes live only on his "merge live". **The trial he agreed to.** The guard only reports. Leave it as built, known gaps included. Make no fixes to it during the trial. The trial ends once 10 changes touching existing tests have gone through, or on 27 Dec 26 if sooner. A fresh Fable and a fresh Astra judge the results. The host has no part in that judgement. Unless they show the guard caught something he needed to know, drop it without another round. If they do, he decides what follows. Only on his separate "merge live" may the guard start blocking changes until a reason is given. **The multi-squadron batch.** Pull request 826 stays report-only until its own "merge live". Give its final readers every flag and any reason given. Remove the exception in that same merge. **The reports he agreed to.** During the trial every closing report answers every flag and gives the trial count. Never ask for "merge live" before doing both. From 27 Dec 26 the guard's own report says the trial is over and needs his decision. The agents are responsible for both additions. Reviewers compare the guard's list with the closing report. **A rule that stays whatever happens to the guard.** If a test now expects the opposite of before, say in plain words in the closing report what it used to expect and what it expects now. Name his decision that allowed the change. If there is none, ask him before the change goes live. **The agent's readings, not checked with him.** Added checks pass freely too. Keep every flag and any reason given visible to the readers. After the trial ends, every closing report still answers every flag and gives the trial count before anyone asks for "merge live". Both duties continue until the guard starts blocking or he drops it. Show the trial-end message only while his decision is outstanding. GitHub already refuses "run only this test". The guard does not repeat that check. Run the guard inside the document check "docs-guard", which must pass before any merge into main (D4270). This covers test changes even when GitHub counts the work as notes only. Flag longer time limits too. The guard may ask for a reason for any change to an existing test that does more than add to it. Give one line per flagged test file in a commit, in the form `Test-change: <file> — <reason>`. A reader checks each reason against the change.
```

## 2. General page — test guard

```markdown
- GitHub's test guard compares each branch with the live version. Tests may be edited. New tests pass freely. So do added checks (the agent's reading). It asks all authors, even Astra, why tests or checks were removed, switched off or made conditional, or expected answers changed. Reviewers judge reasons and compare its list with the closing report. During the trial it only reports. No fixes. Every closing report answers every flag and gives the trial count before anyone asks for "merge live". Both continue until it blocks or is dropped (the agent's reading). See [TEST-WEAKEN-GUARD] [D4303].
```

## 3. General page — reversed tests

```markdown
- If a test now expects the opposite of before, say in plain words in the closing report what it used to expect and what it expects now. Name his decision that allowed the change. If there is none, ask him before the change goes live. This applies even if the guard misses it or is dropped [D4303].
```

## 4. AGENTS.md — Hard limits

```markdown
  Never weaken a test to pass. Giving a reason never excuses it. Restore any accidental loss.
  For a justified change that GitHub's test guard flags, give one
  `Test-change: <file> — <reason>` line per flagged test file in a commit. Readers judge each reason
  and compare the guard's list with the closing report. During the trial the guard only reports.
  Leave it as built. Every closing report must answer every flag and give the trial count before
  anyone asks for "merge live". Both duties continue until the guard blocks or he drops it
  (the agent's reading). See [TEST-WEAKEN-GUARD] for the trial and what follows.
  Whatever happens to the guard, if a test now expects the opposite of before, say plainly in the
  closing report what it used to expect and what it expects now. Name his decision that allowed
  the change. If there is none, ask him before the change goes live (D4303).
```

## 5. gates-and-deploy.md — test guard

```markdown
- **When the test guard flags a change** (D4303), read both sides and restore any accidental loss.
  Never weaken a test to pass. Giving a reason never excuses it.
  During the trial the guard only reports. Leave it as built, known gaps included. Make no fixes to it.
  The trial ends once 10 changes touching existing tests have gone through or on 27 Dec 2026,
  whichever comes first. A fresh Fable and a fresh Astra judge the results. The host has no part
  in that judgement. Unless they show the guard caught something he needed to know, drop it without
  another round. If they do, he decides what follows. Blocking changes until a reason is given
  needs his separate "merge live".
  During the trial every closing report answers every flag and gives the trial count before anyone
  asks for "merge live". Keep doing both until the guard blocks or he drops it (the agent's reading).
  From 27 Dec 2026 the guard's own report says the trial is over and needs his decision. Show that
  message only while his decision is outstanding (the agent's reading).
  Pull request 826 stays report-only until its own "merge live". Give its final readers every flag
  and any reason given. Remove the exception in that same merge.
  For a deliberate change, put one `Test-change: <path from the repo root> — <reason>` line per flagged
  file in the last paragraph of a commit message. Copy the printed path. A new commit is enough.
  Write the reason last, once the work is ready. If the file or its live copy changes afterwards,
  the guard asks again. Readers check each reason against the change and compare the guard's list
  with the closing report.
  Whatever happens to the guard, if a test now expects the opposite of before, say plainly in the
  closing report what it used to expect and what it expects now. Name his decision that allowed
  the change. If there is none, ask him before the change goes live.
  Check the file and statement counts on both sides. A partial report warns in the log and summary.
  A removed test shows its old checks together under one flag. Additions use the new title and losses
  use the old one. The guard keeps literal spellings where values can lose detail. A harmless respelling
  can therefore ask for a reason. Changing just the quotes is usually free. Quotes round an escaped
  backslash can still trigger a flag. Swapping two existing imports can go unseen.
  A manual run on main uses its first parent. Other manual runs use main. For local edits use
  `--base HEAD --worktree`. To include committed changes and files recreated since deletion, use
  `--base origin/main --worktree`. A file still on disk is compared even if Git lists it as deleted.
  With `--worktree`, the guard can miss a file Git has been told to assume unchanged.
```

## 6. OUTSTANDING.md — priority line

```markdown
- [TEST-WEAKEN-GUARD] — Reporting only, no fixes during the trial. It ends on 27 Dec 26 or once 10 changes touching existing tests have gone through, whichever comes first. A fresh Fable and a fresh Astra judge the results. Unless they show it caught something he needed to know, drop it without another round. Otherwise he decides what follows. Blocking needs his separate "merge live". Pull request 826 stays report-only until its own merge (D4303, 20 Dec 26).
```

## 7. OUTSTANDING.md — closing paragraphs

```markdown
**The agent's readings under D4303.** Keep every flag and any reason given visible to the readers. After the trial ends, every closing report still answers every flag and gives the trial count before anyone asks for "merge live". Both duties continue until the guard starts blocking or he drops it. From 27 Dec 26 the guard says the trial is over only while his decision is outstanding.
**When the trial is settled.** Unless a fresh Fable and a fresh Astra show the guard caught something he needed to know, drop it without another round. If they do, he decides what follows. Blocking needs his separate "merge live". In the same change that makes the guard block or drops it, update the general page's guard line, the guard passage in `AGENTS.md` and the instructions in `raptor-port/docs/gates-and-deploy.md`. Keep the separate rule on reversed tests in every case. If he chooses a smaller guard, restate D4303 in full to say exactly what it covers. The present ruling also requires a reason for a check removed from a test that stays, or made conditional.
```

## 8. test-guard.mjs — header additions

```markdown
// Swapping two existing imports can go unseen.
// With --worktree, the guard can miss edits to a file Git has been told
// to assume unchanged.
```

## Other live places where D4302 becomes D4303

- `.github/workflows/docs-guard.yml` — comment above the test guard steps.
- `raptor-port/scripts/test-guard.mjs` — opening comment.
- `raptor-port/scripts/test-guard.test.mjs` — opening comment.
- `raptor-port/docs/file-map.md` — Tooling, test guard row.
- `OUTSTANDING.md` — `[TEST-WEAKEN-GUARD]` heading, opening instruction and current rule in “Started 20 Dec 26”.
- `OUTSTANDING.md` — `[CHECKS-NOT-RULES]` priority line and both references in the item.
- `DECISIONS.md` — general rulings map, regenerated by the archive command.
- `HANDOFF.md` — chat 494's current rulings list.

## Conditions of D4302 that change

- **The host judges every flag at the trial's end.** A fresh Fable and a fresh Astra now judge the results. The duty to answer every flag stays.
- **The host fixes the guard's mistakes.** The guard stays as built throughout the trial. His later agreement removes the promised repair round.
- **The host asks to start blocking after the trial.** The guard is dropped without another round unless the two readers show it caught something he needed to know. If they do, he decides what follows. Blocking still requires his separate “merge live”.

All other conditions carry forward. The earlier account of “D with both” stays under D4302 as history.

**Rulings:** D4303 drafted for chat 494. No files changed.

**Not checked:** The document check and the independent comparison of the two rulings. Both remain for the host once the wording is in place.