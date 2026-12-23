# Redesign of the fix loop in `subagent-driven-development/SKILL.md`

Read only: no project file was changed. Nothing was run against a live job; the traces are by reading. The same text, with `@@P…` markers between passages, is in `C:\Users\User\AppData\Local\Temp\claude\s\417169343493\scratchpad\sdd\draft.md` if you would rather copy from a file.

## 1. The cause

A finding's next step depends on that finding's own history (no fix yet, fix used, redesign used, design called wrong), but the guide never keeps that history per finding. It re-tells the rule once for each event and place: the diagram, Setup's resume line, DONE, BLOCKED, three paragraphs of the loop, the breaker, the round line's marks, the final review and the excuses table.

Each telling is a partial copy that tests the open findings as a set, so every patch fixed one copy and left the others disagreeing. A mixed set (one finding redesigned, one new) had no right answer in any of them.

The history was also written down only as a side effect of one event, a finished round with a re-review. Anything that moved a finding without one left no mark: a BLOCKED, a failed test on an unmarked task, a fault returning at the final review, a compaction between dispatch and verdict.

## 2. The redesign

- **One table, in section 4.** Each finding gets its own ledger lines. The mark on its last line names its one next step, and the table says which mark to write after that step.
- **Marks are written at the dispatch as well as at the verdict.** A step in flight is then visible to a resumed chat.
- **A fault's first mark comes from its history in the whole ledger.** A fault returning in a later task or at the final review needs no rule of its own.
- **Every other place only points to the table.** The diagram has one box, "Do each mark's step". Setup, DONE, BLOCKED, section 5, the final review and the excuses table say "by the table in 4" and set no step.

The seven marks: `fix due` → `fix sent` → `Fable due` → `redesign sent` → `ruling due` → `closed` or `with human`.

**Choices I made that you should check (they are rule lines, so D4349 applies):**

1. **The ruling happens as soon as a finding is `ruling due`, before any further build.** "Adjudicate only at the cap" becomes "rule only on a `ruling due` finding". The old text did not say whether a finding whose redesign failed waited for the other findings.
2. **One builder a round.** When a Fable step and a first fix are due together, the redesign's builder makes the first fix too, and it counts as that finding's one fix (`fix sent`). This settles "the Fable gets both", which did not say whether the new breakage had then used its fix or its redesign.
3. **On an unmarked task the verdict is the fault's own test, read by the controller, with no re-review, also after a redesign.** That is my reading of "no review loop" (D4082). If you would rather a redesign always gets a re-review, change the second verdict bullet only.
4. **`with human` is a new mark.** It covers the plan-conflict question, the D1625 part of a redesign and the load-bearing stop, so a resumed chat can see a wait. It replaces the `Task <N>: BLOCKED — <reason>` line.
5. **The four plan-conflict boxes leave the diagram.** The lesson stays whole in section 4's prose. The diagram's copy was a second telling and about 150 words. If you want them back, their three exits go to "Mark each new finding (4. The fix loop)".
6. **The example stays on the plain fixed-first-time path, in the new ledger form.** I did not add a Fable walk-through, because that would be another copy of the route to keep level.
7. **A human's answer sets the mark directly.** It is not run through the first-mark list. Otherwise "try once more" on a redesigned finding would bounce straight back to `ruling due`.

**Size.** The passages below come to 3,008 words against today's 3,011, and 18,862 characters against 20,011 (6% fewer). The margin is small because section 4 now holds what the other places restated, and the kept lessons are unchanged. The diagram falls from 836 to 600 words. Restoring the plan-conflict boxes would put the total over today's.

## 3. Replacement text

### A. The process diagram
Replaces the whole second graph, from `digraph process {` / `rankdir=TB;` to `"Final review clean: delete this plan's workspace" -> "Ship by .claude/rules/shipping.md";` / `}`.

````
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "Dispatch implementer subagent (./implementer-prompt.md)" [shape=box];
        "Implementer asks questions?" [shape=diamond];
        "Answer questions, provide context" [shape=box];
        "Implementer implements, tests, commits, self-reviews" [shape=box];
        "Fault the task was sent to fix still there?" [shape=diamond]; // (D4340)
        "Review planned and not yet run?" [shape=diamond]; // (D4054, D4082)
        "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" [shape=box];
        "Spec ✅ and quality approved?" [shape=diamond];
        "Mark each new finding (4. The fix loop)" [shape=box];
        "Do each mark's step (the table in 4)" [shape=box];
        "A finding with human?" [shape=diamond];
        "Stop: report to human partner" [shape=box];
        "Every finding closed?" [shape=diamond];
        "Append completion to ledger, mark todo complete" [shape=box];
    }

    "Setup: worktree, ledger check, read plan, pre-flight review" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" [shape=box];
    "Final findings: mark each, do each mark's step (the same table)" [shape=box];
    "A final finding with human?" [shape=diamond];
    "Stop: report to human partner before calling it ready" [shape=box];
    "Every final finding closed?" [shape=diamond];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Ship by .claude/rules/shipping.md" [shape=box style=filled fillcolor=lightgreen];

    "Setup: worktree, ledger check, read plan, pre-flight review" -> "Dispatch implementer subagent (./implementer-prompt.md)";
    "Dispatch implementer subagent (./implementer-prompt.md)" -> "Implementer asks questions?";
    "Implementer asks questions?" -> "Answer questions, provide context" [label="yes"];
    "Answer questions, provide context" -> "Implementer implements, tests, commits, self-reviews";
    "Implementer asks questions?" -> "Implementer implements, tests, commits, self-reviews" [label="no"];
    "Implementer implements, tests, commits, self-reviews" -> "Fault the task was sent to fix still there?";
    "Fault the task was sent to fix still there?" -> "Mark each new finding (4. The fix loop)" [label="yes"];
    "Fault the task was sent to fix still there?" -> "Review planned and not yet run?" [label="no"];
    "Review planned and not yet run?" -> "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" [label="yes"];
    "Review planned and not yet run?" -> "Append completion to ledger, mark todo complete" [label="no"];
    "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" -> "Spec ✅ and quality approved?";
    "Spec ✅ and quality approved?" -> "Append completion to ledger, mark todo complete" [label="yes"];
    "Spec ✅ and quality approved?" -> "Mark each new finding (4. The fix loop)" [label="no"];
    "Mark each new finding (4. The fix loop)" -> "Do each mark's step (the table in 4)";
    "Do each mark's step (the table in 4)" -> "A finding with human?";
    "A finding with human?" -> "Stop: report to human partner" [label="yes"];
    "Stop: report to human partner" -> "Do each mark's step (the table in 4)" [label="their answer sets the mark"];
    "A finding with human?" -> "Every finding closed?" [label="no"];
    "Every finding closed?" -> "Mark each new finding (4. The fix loop)" [label="no"];
    "Every finding closed?" -> "Review planned and not yet run?" [label="yes"];
    "Append completion to ledger, mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "Dispatch implementer subagent (./implementer-prompt.md)" [label="yes"];
    "More tasks remain?" -> "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" [label="no"];
    "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" -> "Final findings: mark each, do each mark's step (the same table)";
    "Final findings: mark each, do each mark's step (the same table)" -> "A final finding with human?";
    "A final finding with human?" -> "Stop: report to human partner before calling it ready" [label="yes"];
    "Stop: report to human partner before calling it ready" -> "Final findings: mark each, do each mark's step (the same table)" [label="their answer sets the mark"];
    "A final finding with human?" -> "Every final finding closed?" [label="no"];
    "Every final finding closed?" -> "Final findings: mark each, do each mark's step (the same table)" [label="no"];
    "Every final finding closed?" -> "Final review clean: delete this plan's workspace" [label="yes"];
    "Final review clean: delete this plan's workspace" -> "Ship by .claude/rules/shipping.md";
}
````

A script confirmed every node in an edge is declared and every declared node is used (23 each). Graphviz is not on the PC, so it was not drawn.

### B. Setup, the ledger-check bullet
Replaces "- Check for this plan's ledger at `<workspace>/progress.md`." … "leave it in place and start your own, fresh."

````
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, tasks with a `Task <N>: complete` line are done:
  do not re-dispatch them, and resume at the first task without one. If that
  task, or the final review, has finding lines (`Task <N> F<k>: …`,
  `Final F<k>: …`), it is mid-loop: do the step each finding's last mark names
  in the table of **4. The fix loop**. A ledger whose first line names a
  different plan file — or a stray ledger at the old flat path
  `.superpowers/sdd/progress.md` — is another plan's progress: leave it in
  place and start your own, fresh.
````

### C. Handle the report: DONE
Replaces "**DONE:** Check the implementer's test results." … "Dispatch the task reviewer with the printed path." Only the opening paragraph and the **No** bullet change; the **Yes** bullet is as today.

````
**DONE:** Check the implementer's test results. A task sent to fix a fault, whose test still shows that fault, has a finding whichever way the plan marks it: handle it by **4. The fix loop**. Otherwise follow the plan's review decision (D4054, D4082).

- **No:** Read the report's RED and GREEN evidence (the command, the failing output before, the passing output after); never complete a task on the summary line alone. If any is missing or a test fails, resume the implementer to finish it. Once the tests pass, go to **5. Complete the task**.
- **Yes:** Generate the review package (`scripts/review-package PLAN_FILE BASE HEAD`, from this skill's directory). It prints the unique file path it wrote. BASE is the commit you recorded before dispatching the implementer — never `HEAD~1`, which silently drops all but the last commit of a multi-commit task. Dispatch the task reviewer with the printed path.
````

### D. Handle the report: BLOCKED
Replaces "**BLOCKED:** The implementer cannot complete the task." … "If the implementer said it's stuck, something needs to change."

````
**BLOCKED:** The implementer cannot complete the task. Assess the blocker.

If a fix it was sent to make has failed (the fault is still there), that report is the finding's verdict, on a marked task or not: write its line and take its step by **4. The fix loop**. Nothing goes back to a builder first.

For any other blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch a fresh Opus at a higher thinking level (D4227)
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, escalate to the human

Never ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.
````

### E. Section 4, whole
Replaces "### 4. The fix loop" / "The loop triggers when the review reports spec ❌" … "Every adjudication is a ledger entry — a silent discard is forbidden."

````
### 4. The fix loop

A finding is a spec ❌ gap, a Critical or Important issue, a ⚠️ item you confirmed
as a real gap, or a fault still there after a builder was sent to fix it.

Two kinds are settled before any mark:

- Minor findings go in the ledger as you meet them
  (`Task <N>: minor (deferred): <one-liner>`), and the final review is pointed at
  that list to say which must be fixed before merge. A roll-up nobody reads is a
  silent discard. Minors never open or extend a round (see "What rides along").
- A finding that conflicts with what the plan's text requires is your human
  partner's decision: present the finding and the plan text, ask which governs,
  and mark it `with human`; if the finding governs, it then takes its first
  mark. Neither dismiss it because the plan mandates it nor dispatch a fix that
  contradicts the plan.
  **Escalate decisions, not premises:** that is for plan text recording a choice
  (a behaviour, a trade-off). When the text rests on a technical premise the
  finding proves false, and the design's intent is stated elsewhere, rule for the
  intent yourself: the fix also corrects the plan or spec sentence, and the
  ledger records your ruling with its evidence. A question your human partner
  cannot answer in their own terms is not their decision.

**A finding's next step.** Each finding has its own ledger lines,
`Task <N> F<k>: <mark> — <note>` (`Final F<k>` at the final review), and the mark
on its last line names its one next step. Only this table sets the steps; every
other part of this guide points here.

| Last mark | Its one next step, then the mark to write |
|---|---|
| `fix due` | Its one fix. At the dispatch: `fix sent` |
| `fix sent` | The verdict. Addressed: `closed`. Still there: `Fable due` |
| `Fable due` (fix failed, or design called wrong) | The Fable step (D4340). At the builder's dispatch: `redesign sent` |
| `redesign sent` | The verdict. Addressed: `closed`. Still there: `ruling due` |
| `ruling due` (redesign failed too, or rounds used) | Your ruling, and no more building: `closed` or `with human` |
| `with human` | Wait for their answer, dispatching nothing else in that task or review; it gives the next mark |
| `closed` (addressed, or parked with a ruling) | None |

Write the line in the same message as the dispatch, verdict or ruling that moved
the mark: a step that left no line is repeated after a compaction, which for a
fix means a second patch. The first line states the finding and who raised it. A
`sent` line gives `round <R>/5`, the head at the dispatch, and the builder's
model and thinking level (D4227).

**The first mark** depends on the fault's history, so look for the same fault in
the whole ledger, other tasks included. A closed finding that comes back is
marked the same way. Take the first that fits:

1. it has a `redesign sent` line: `ruling due`;
2. it has a `fix sent` line, or fixing it was a task's own job: `Fable due` (a
   fault that comes back later is a fix that failed, D4340);
3. a reader says the design itself is wrong: `Fable due`, with no fix first;
4. otherwise `fix due`. New Critical or Important breakage in a fix or redesign
   diff is a new finding and starts here, with one fix of its own (the agent's
   reading of D4340).

**Order and rounds.** Each time you act: the verdicts that are due, then the
rulings (a load-bearing finding stops the plan), then one build dispatch for
everything marked `fix due` or `Fable due` (two builders in the same files
collide). That dispatch and its verdicts are a round. A task has five, and the
final review five of its own (the agent's reading); after the fifth, every
finding still due a fix or a Fable step becomes `ruling due`.

**Its one fix.** Resume the implementer that last built the task with every
`fix due` finding, verbatim: its context is intact. If your harness cannot
message a live subagent, dispatch a fresh Opus with the brief path, the
report-file path and the findings. (With a Fable step due too, see its step 3.)

**The Fable step (D4340).** A second patch on a cause nobody has found usually
moves the fault instead of curing it.

1. Dispatch a fresh Fable with the brief path, the report-file path, the failed
   fix's diff if there is one and the finding lines: at high thinking, extra when
   a reader called the design wrong, the job is very hard and high-risk, the last
   Fable's work came back thin or wrong, or the fault has come back again, never
   max (D4227). It finds the cause and returns a redesign for the `Fable due`
   findings, not code.
2. Save the redesign beside the task's report and name its path on the finding's
   line, so a resumed chat goes on from step 3. A part that changes a choice the
   plan records as your human partner's, or anything they will see, goes to them
   first (D1625): `with human`.
3. Dispatch a fresh Opus builder with the redesign, the brief path and the
   report-file path. It also makes the first fix of any `fix due` finding, since
   a redesign often replaces the code the breakage sits in.

**The verdict.** Name the covering test files in the fix message; a one-line fix
does not need the whole suite. The builder appends its fix report (those tests,
the command, the output) to the same report file. Then one of:

- **Marked task or final review: a scoped re-review,** dispatched once the fix
  report shows all three. Run `scripts/review-package PLAN_FILE FIX_BASE HEAD`,
  FIX_BASE being the head on the `sent` line or, when other work's commits
  landed in between, the commit just before the fix's first commit (otherwise
  the re-review reads someone else's diff). Dispatch
  [re-review-prompt.md](re-review-prompt.md) with the `sent` findings, the brief,
  the report file and the printed diff path. It verdicts each ADDRESSED or NOT
  ADDRESSED and flags new breakage in the fix diff only; out-of-scope
  observations become deferred minors.
- **Unmarked task: the fault's own test** in that fix report, failing before and
  passing after, read by you. No re-review (D4082).
- **A builder's BLOCKED, or a test or the walk still showing the fault,** is
  already the verdict: still there.

**The ruling.** You hold the plan and the cross-task context the reviewer lacks:

- **The reviewer is wrong, the point is contestable, or it is real but nothing
  downstream builds on it:** `closed — parked: <ruling>`, the ruling saying which
  and why. The final review sees both sides.
- **Real and load-bearing** (a later task builds on it, or it reveals a plan
  defect): `with human`. Stop and report the finding, the plan text it collides
  with and its ledger lines. Parking a structural failure lets every dependent
  task build on it and hands the final review a problem it cannot fix either.

At the final review every real Critical or Important finding that reaches a
ruling counts as load-bearing, since nothing later will catch what is parked (the
agent's reading): it is never parked, and goes to your human partner before the
work is called ready.

Rule only on a `ruling due` finding; ruling earlier to end a loop is pre-judging
under another name. Never fix a finding yourself: your context stays clean for
coordination, and a controller's fix skips review.

**What rides along, and what a fix brief must say:**
- Each finding is stated as the case, the wrong result and the right result in
  the user's terms, with the test that must go red first; a mechanism, if
  given, is marked a suggestion to check against that right result — a
  prescribed mechanism is built even when it is wrong ("land on the first row
  whose place differs" landed on a neighbour that had only shifted).
- When a round is open anyway, send that task's ledgered minors with it under a
  separate "optional, not blocking" heading; the re-review verdicts them
  ADDRESSED or DEFERRED without extending the loop. The implementer who still
  holds the context fixes them in minutes.
- Two findings of one class: state the rule they break and have the round fix
  every place it applies, not the two named sites (receiving-code-review).
- "Delete X and what depends on it": build the dependents by tracing what
  reads X and what those write — never from a name two features happen to
  share — and write into the brief what stays beside what goes.
- A round that changes a value or behaviour an earlier round documented
  re-reads every sentence about that behaviour. Search for the old
  behaviour's wording, not only the number: prose describes effects, so a
  search for the constant finds nothing.
````

### F. Section 5
Replaces "### 5. Complete the task" … "neither fixed nor parked-with-ruling at the cap."

````
### 5. Complete the task

A task is complete when its tests pass, its review is back if the plan marks one,
and every finding in its ledger lines is `closed` (D4054, D4082). Append the
completion line in the same message as your other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, tests passed, no task review planned)`
- `Task <N>: complete (commits <base7>..<head7>, review clean)`
- `Task <N>: complete (commits <base7>..<head7>, <K> parked)`

Then mark the todo complete and move on. Never move to the next task while one
of this task's findings is not `closed`.
````

### G. Final Review, the closing part
Replaces "The final review's findings follow the task loop's rules, read with the ledger beside them (D4340):" … "it goes to your human partner before the work is called ready." The two paragraphs above it (the package, the plan comparison) stay.

````
The final review's findings go through the table in **4. The fix loop**; no step
is set here. Enter each as `Final F<k>`. Two things differ from a task:

- **The first mark is read against the whole ledger.** A fault a task already
  fixed or redesigned comes in with that history: its line names the task finding
  it continues, and it may start at `Fable due` or `ruling due`.
- **The round's one builder is a fresh Opus,** there being no single task builder
  to resume, and it gets the complete list. Per-finding fixers each rebuild
  context and re-run suites; a real session's final-review fix wave cost more
  than all its tasks combined.

The work is ready when every `Final` finding is `closed`.
````

The five rounds of its own and the load-bearing rule now sit in section 4 only. The readers of each re-review stay where Model Selection already states them.

### H. Common Rationalizations, four rows
Each replaces the row with the same first cell.

````
| "Close enough on spec compliance" | A spec gap is a finding. It ends addressed, or ruled on once it is `ruling due` (the table in 4). |
| "One more patch will do it" | A finding gets one fix. After that the table in 4 names its step (D4340). |
| "This finding is obviously wrong, I'll drop it" | You rule only on a `ruling due` finding, and every ruling is a ledger line. Silent discards are forbidden. |
| "The fix was small, skip the re-review" | Unreviewed fixes are how regressions land. A `sent` finding closes only on its verdict. |
````

### I. Example Workflow, Task 2's fix round
Replaces "[Fix round 1: resume the implementer with both findings]" … "[Ledger: Task 2: complete (commits d4e5f6a..b7c8d9e, review clean)]".

````
[Ledger: Task 2 F1: fix due — no progress reporting (spec: every 100 items); task review]
[Ledger: Task 2 F2: fix due — magic number 100; task review]
[Resume the implementer with both]
[Ledger: Task 2 F1, F2: fix sent — round 1/5, head b7c8d9e, Opus at high]
Implementer: Added progress reporting, extracted PROGRESS_INTERVAL constant.
  Re-ran test/recovery.test.js — 10/10 passing. Fix report appended.

[Run review-package PLAN_FILE FIX_BASE HEAD; dispatch scoped re-review]
Re-reviewer: Missing progress reporting — ADDRESSED (src/recovery.js:41).
  Magic number — ADDRESSED (src/recovery.js:7). New breakage: none.
  Verdict: all findings addressed.

[Ledger: Task 2 F1, F2: closed — addressed (commits b7c8d9e..c9d0e1f)]
[Ledger: Task 2: complete (commits d4e5f6a..c9d0e1f, review clean)]
````

### J. Model Selection, one bullet
Replaces "- **A finding still open after one fix, or a design a reader calls wrong:**" … "and Opus builds it (D4340)." It was a tenth telling of when the step is due.

````
- **The Fable step** (when it is due is set in **4. The fix loop** and nowhere else): a fresh Fable finds the cause
  and redesigns, and a fresh Opus builds it (D4340).
````

### K. Three small pointers, optional
- **Top of the guide, "Continuous execution".** "Stop only for a BLOCKED status you cannot resolve" → "Stop only for a finding marked `with human`, a BLOCKED status you cannot resolve".
- **`re-review-prompt.md`, the `[FINDINGS]` placeholder.** "the Critical/Important findings and spec gaps from the previous review, copied verbatim, one per bullet" → "the findings on this round's `sent` lines, copied verbatim from the review that raised them, one per bullet".
- **`implementer-prompt.md`.** No change is needed. Its "stop, do not try a second fix, report BLOCKED" paragraph is the builder's half of the same rule and already fits. The redesign's builder uses the same template, so it stops the same way.

## 4. Traces through the new text

**First fix fails (marked task).**
1. The review raises F1 with no history: `fix due` (first mark 4).
2. Resume the implementer: `fix sent — round 1/5`.
3. Re-review says NOT ADDRESSED: `Fable due`.
4. Fable at high, redesign saved, fresh Opus builds: `redesign sent — round 2/5`.
5. ADDRESSED: `closed`. NOT ADDRESSED: `ruling due`, then your ruling, parked or `with human`. No third build exists in the table.

**Design called wrong at once.**
1. First mark 3: `Fable due`, no fix. The Fable runs at extra.
2. Other findings from the same review are `fix due`, and the redesign's builder makes their first fixes in the same dispatch (`fix sent`).
3. Then as above.

**Redesign fails beside new breakage.**
1. Round 2's verdicts: F1 was `redesign sent`, still there: `ruling due`. New breakage F3 has no history: `fix due`.
2. Rulings come first. F1 parked: go on. F1 `with human`: stop; F3 keeps `fix due` in the ledger until the answer.
3. If going on: resume the redesign's builder with F3: `fix sent — round 3/5`. If it fails: `Fable due`, `redesign sent — round 4/5`, then `closed` or `ruling due`.
4. F1 is never sent to a builder or a Fable again.

**Builder reports BLOCKED because its fix failed, marked task.**
- It was a resumed fixer and F1 was `fix sent`: BLOCKED is the verdict (third verdict bullet): `Fable due`, line written, no re-review. Another finding of the same dispatch that it did fix still gets its scoped re-review.
- It was the redesign's builder: `ruling due`.
- The task was itself a fix and the first build failed: first mark 2 ("fixing it was a task's own job"): `Fable due`. Once that finding closes, the diagram returns to "Review planned and not yet run?", so the task review still runs.

**The same on an unmarked task.**
1. DONE with the fault's test still failing, or BLOCKED: first mark 2: `Fable due`.
2. Fable, then fresh Opus: `redesign sent — round 1/5`.
3. Verdict by the fault's own test in the fix report. Passing: `closed`, then the task completes with no review. Still failing or BLOCKED: `ruling due`.
4. No re-review is dispatched at any point.

**Five rounds used.** After round 5's verdicts, every finding still due a fix or a Fable step becomes `ruling due`. A `fix sent` finding that just failed goes there too. Then rulings only. A finding parked without ever having its fix has no `sent` line, so if the final review raises it, it starts at `fix due` there.

**A resumed chat.** Setup sends it to the table with each finding's last mark:
- `fix due`: dispatch the fix.
- `fix sent` or `redesign sent`: get the verdict. The `sent` line gives the round and the head for FIX_BASE.
- `Fable due`: run the Fable step, from step 3 if the line names a saved redesign.
- `ruling due`: rule.
- `with human`: wait; the line holds the question.
- The round count is the highest `round <R>/5` on the task's lines.

**A fault fixed in a task returns at the final review.**
1. The ledger shows `Task 2 F1: fix sent` and no `redesign sent`: first mark 2: `Final F1: Fable due`, continuing Task 2 F1. No patch.
2. Fable, then one fresh Opus who also takes the final review's `fix due` findings.
3. Re-review by the job's readers: `closed` or `ruling due`.

**A fault redesigned in a task returns at the final review.**
1. The ledger shows `redesign sent`: first mark 1: `Final F1: ruling due`. No building.
2. Ruling: if real and Critical or Important, `with human` before the work is called ready. Parked only if wrong or contestable.

**A serious finding still open at the end of the final review.** It is `ruling due` (redesign failed, or the final review's five rounds used). The ruling paragraph makes every real Critical or Important finding load-bearing there: `with human`, never parked. The diagram cannot reach "Final review clean" while a final finding is not `closed`.

## 5. What is not covered

- **Not tried on a job.** No fresh reader has seen this text.
- **A contestable finding at the final review can still be parked,** as today. Nothing later sees both sides there. Tightening it would be a new rule, so I left it.
- **The same thinking-level fault is still in `systematic-debugging/SKILL.md`** (Phase 4, step 4: "extra when a reader called the design wrong or the fault has come back again"). The last read's finding 5 named both guides. This redesign corrects only this one.
- **Not opened:** `task-reviewer-prompt.md` beyond a search, `executing-plans`, and the scripts beyond their names.