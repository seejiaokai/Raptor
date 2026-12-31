---
name: subagent-driven-development
description: Use when executing implementation plans with independent tasks in the current session
---

# Subagent-Driven Development

Dispatch a fresh implementer subagent to build and test each task. Dispatch a task reviewer (spec compliance + code quality) only for tasks the plan marks for review. Run the broad whole-branch review at the end (D4054, D4082).

**Why subagents:** You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

**Core principle:** Fresh implementer and tests per task + review of marked tasks (spec + quality) + broad final review (D4054, D4082).

**Updates:** say in a sentence what is starting when a task begins, and give a short update when a task ends, a fix
round opens, the plan changes or something slow is launched. The ledger holds the detail.

**Continuous execution:** Run every task in the plan without asking whether to continue. Stop only for a finding marked `with human`, a BLOCKED status you cannot resolve, ambiguity that genuinely prevents progress, or the end of the plan.

## When to Use

```dot
digraph when_to_use {
    "Have implementation plan?" [shape=diamond];
    "Tasks mostly independent?" [shape=diamond];
    "subagent-driven-development" [shape=box];
    "executing-plans" [shape=box];
    "Manual execution or brainstorm first" [shape=box];

    "Have implementation plan?" -> "Tasks mostly independent?" [label="yes"];
    "Have implementation plan?" -> "Manual execution or brainstorm first" [label="no"];
    "Tasks mostly independent?" -> "subagent-driven-development" [label="yes, several large ones"];
    "Tasks mostly independent?" -> "executing-plans" [label="no - few, small or closely tied"];
}
```

**vs. Executing Plans (the chat builds the plan itself):**
- Fresh subagent per task (no context pollution)
- Review only tasks the plan marks (spec compliance + code quality), broad review at the end (D4054, D4082)
- Faster iteration (no human-in-loop between tasks)

## The Process

```dot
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
```

## Setup

Ensure the work happens in an isolated workspace: use
using-git-worktrees to create one or verify the existing one.
Never start implementation on a main/master branch without your human
partner's explicit consent.

Conversation memory does not survive compaction. In real sessions,
controllers that lost their place have re-dispatched entire completed task
sequences — the single most expensive failure observed. Track progress in
a ledger file, not only in todos.

- Each plan owns a workspace: at skill start, run this skill's
  `scripts/sdd-workspace PLAN_FILE` — it prints the plan's git-ignored
  directory (`<repo-root>/.superpowers/sdd/<plan-basename>/`), home to
  every artifact for THIS plan: ledger, briefs, reports, review packages.
  Another plan's directory is never yours to read or write.
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, tasks with a `Task <N>: complete` line are done:
  do not re-dispatch them, and resume at the first task without one. If that
  task, or the final review, has finding lines (`Task <N> F<k>: …`,
  `Final F<k>: …`), it is mid-loop: do the step each finding's last mark names
  in the table of **4. The fix loop**. A ledger whose first line names a
  different plan file — or a stray ledger at the old flat path
  `.superpowers/sdd/progress.md` — is another plan's progress: leave it in
  place and start your own, fresh.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- The ledger is your recovery map: the commits it names exist in git even
  when your context no longer remembers creating them. After compaction,
  trust the ledger and `git log` over your own recollection.
- A ledger line says "pushed" only after the push result is read, and any
  statement about commit or push state — in the ledger or to your human
  partner — is read from git (`git status -sb`) in the same turn. A
  remembered push is a guess.
- Background implementers leave the tree dirty for minutes. If a hook or
  reminder nags about uncommitted or unpushed work at a turn boundary, triage
  by git state: HEAD moved and tree clean → push; the tree holds a running
  helper's files → wait for its completion. Never commit a tree a helper is
  still writing.
- If your human partner switches to plan mode or says stop, stop every
  running helper that can write, check `git status`, undo partial edits, and
  re-dispatch with the same brief after approval.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch); if
  that happens, recover from `git log`.

Read the plan once, note its context and Global Constraints, and create a
todo per task.

Before dispatching Task 1, scan the plan once for conflicts:

- tasks that contradict each other or the plan's Global Constraints
- anything the plan explicitly mandates that the review rubric treats as a
  defect (a test that asserts nothing, verbatim duplication of a logic block)
- a plan that defers every browser check to its last task — each task that
  changes the screen should run the check that can see it
- a code block that replaces existing lines and drops a guard they had
- a task with no **Review during build:** line — never read a missing mark
  as no: before Task 1, mark it in the plan yourself (yes if it would be hard
  to undo or later tasks build on it, with the reason) and ledger that you
  did (D4054, D4082)

Present everything you find to your human partner as one batched question —
each finding beside the plan text that mandates it, asking which governs —
before execution begins, not one interrupt per discovery mid-plan. If the
scan is clean, proceed without comment. The review loop remains the net for
conflicts that only emerge from implementation.

## Model Selection

Who builds and who reads follows Model C, stated in `.claude/rules/decisions/how-we-work.md` §Models and readers. Open it
for the detail and the jobs that keep their own readers. In short:

- **Implementers and fixers:** a fresh Opus, at every risk (D4340). Sonnet may build only a small, fully specified fix
  (a rename, a test's title, a records fix), and Opus reads it. It never touches OIL, permissions, sign-in, the
  published record, saved data or the rules engine (D588, D3472). A line stating a ruling or a working rule is
  Opus's to write, and a fresh Opus checks it before it is recorded (D4349).
- **The Fable step** (when it is due is set in **4. The fix loop** and nowhere else): a fresh Fable finds the cause
  and redesigns, and a fresh Opus builds it (D4340). After a Fable's
  redesign has failed, your human partner is offered a simpler way first, and the Astra step there comes only on their no (D4856).
- **A task review during the build, and its re-reviews:** a fresh Opus that did not write the code (the agent's reading).
- **The final whole-branch review, and the re-review of its fixes:** this is the job's code read, so the number of
  readers and who they are follow the job's risk (D4341).

Choose by the work, not by the price of a model. A cheaper model often takes two or three times the turns on multi-step
work and costs more overall.

**Name the model and the thinking level in every dispatch: high, or extra in the cases D4486 lists, never max**
(D4486). A helper started without them inherits the session's model and may run below high.

## The Task Loop

Everything you paste into a dispatch prompt — and everything a subagent
prints back — stays resident in your context for the rest of the session
and is re-read on every later turn. Hand artifacts over as files.

### 1. Dispatch the implementer

Record BASE (`git rev-parse HEAD`) before dispatching — the review package
and fix-round diffs need it.

- **Task brief:** before dispatching an implementer, run this skill's
  `scripts/task-brief PLAN_FILE N` — it extracts the task's full text to a
  uniquely named file and prints the path. Compose the dispatch so the
  brief stays the single source of
  requirements. Your dispatch should contain: (1) one line on where this
  task fits in the project; (2) the brief path, introduced as "read this
  first — it is your requirements, with the exact values to use verbatim";
  (3) interfaces and decisions from earlier tasks that the brief cannot
  know; (4) your resolution of any ambiguity you noticed in the brief;
  (5) the report-file path and report contract. Exact values (numbers,
  magic strings, signatures, test cases) appear only in the brief. Never
  make a subagent read the whole plan file.
- **What the brief must also carry:** the plan's Global Constraints —
  `scripts/task-brief` writes the plan's Goal, Architecture and Global
  Constraints at the top of every brief; glance at the printed brief to
  confirm they are there. And add to the dispatch what no test name reveals:
  the ordering contracts of the code being changed ("this command raises its
  dialog before its first await, so a guard here must be synchronous").
- **Machine rules, whenever you run gates while helpers work:** say which
  suites, ports and folders you own; helpers run only named unit test files: a
  single short one in the foreground, several on one version, or a slow one, as
  one send to GitHub, grouped before they start (`raptor-port/docs/shipping-steps.md`
  §The checks, D4851; browser and Node tests by their own rules there). The order
  gives the exact send line, all but the files filled in (D4854; for a worktree,
  that worktree's own sender); a helper that cannot push, or shares its
  folder with another that writes, lists the files for its host. They never re-run a suite they already
  started. An agent cannot see another's intent, only its side effects.
- **Report file:** name the implementer's report file after the brief
  (brief `…/task-N-brief.md` → report `…/task-N-report.md`) and put it in
  the dispatch prompt. The implementer writes the full report there and
  returns only status, commits, a one-line test summary, and concerns.
- A dispatch prompt describes one task, not the session's history. Do not
  paste accumulated prior-task summaries ("state after Tasks 1-3") into
  later dispatches — a real session's dispatch hit 42k chars of which 99%
  was pasted history. A fresh subagent needs its task, the interfaces it
  touches, and the global constraints. Nothing else.
- If an earlier task parked a finding in the area this task touches, carry
  a pointer to that ledger entry in the dispatch.
- Record the implementer's agent identity from the dispatch result —
  a fix round resumes the agent that last built the task.
- Never dispatch multiple implementation subagents in parallel on
  overlapping files (conflicts). What is safe: a read-only reviewer beside the
  next implementer, always; a second implementer only on a provably separate
  set of files — counting, for a task whose review is still open, the files
  its fix round may touch.

Template: [implementer-prompt.md](implementer-prompt.md)

### 2. Handle the report

Implementer subagents report one of four statuses. Handle each appropriately:

**DONE:** Check the implementer's test results. A task sent to fix a fault, whose test still shows that fault, has a finding whichever way the plan marks it: handle it by **4. The fix loop**. Otherwise follow the plan's review decision (D4054, D4082).

- **No:** Read the report's RED and GREEN evidence (the command, the failing output before, the passing output after); never complete a task on the summary line alone. If any is missing, resume the implementer to supply it. A test still failing in a finished report is a finding: **4. The fix loop** sets its mark. Once the tests pass, go to **5. Complete the task**.
- **Yes:** Generate the review package (`scripts/review-package PLAN_FILE BASE HEAD`, from this skill's directory). It prints the unique file path it wrote. BASE is the commit you recorded before dispatching the implementer — never `HEAD~1`, which silently drops all but the last commit of a multi-commit task. Dispatch the task reviewer with the printed path.

**DONE_WITH_CONCERNS:** Read the concerns before proceeding. Address concerns about correctness or scope. Note observations (e.g., "this file is getting large"). If a concern names a requirement the implementer left undone ("beyond the brief — their call"), resume the implementer to finish and test it. Then follow **DONE** above. For a marked task, review the combined diff (D4054, D4082). An implementer whose measured value disagrees with a number in the brief reports it here; neither the code nor the test is bent to match silently. You settle it: check the measured value against the fixture, correct the brief and the plan, and ledger it — a number is yours to verify, never a question for your human partner.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Provide the missing context and re-dispatch.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker.

If a fix it was sent to make has failed (the fault is still there), that report is the finding's verdict, on a marked task or not: write its line and take its step by **4. The fix loop**. Nothing goes back to a builder first.

For any other blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch a fresh Opus with what the first one learned: at high, or extra if a case D4486 lists applies, never max
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, escalate to the human

Never ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.

If the implementer asks questions — before starting or mid-task — answer
clearly and completely, provide additional context if needed, and don't
rush it into implementation.

### 3. Review a marked task

Run this step only for tasks the plan marks for review (D4054, D4082).
Never skip a marked task's review. Keep it scoped to that task and require
both verdicts — spec compliance and task quality. Implementer self-review
never replaces the task review. The broad whole-branch review happens
once, at the end.

- Hand the reviewer its diff as a file: run this skill's
  `scripts/review-package PLAN_FILE BASE HEAD` and pass the reviewer the file path
  it prints (or, without bash: `git log --oneline`, `git diff --stat`,
  and `git diff -U10` for the range, redirected to one uniquely named
  file). The output never enters your own context, and the reviewer sees
  the commit list, stat summary, and full diff with context in one Read
  call. Use the BASE you recorded before dispatching the implementer —
  never `HEAD~1`, which silently truncates multi-commit tasks. Never
  dispatch a task reviewer without a diff file.
- **A review that lists test files for you is not finished:** send them, give the
  same reviewer the answers, and take its verdict only then
  (`raptor-port/docs/shipping-steps.md` §The checks).
- **Reviewer inputs:** the task reviewer gets three paths — the same brief
  file, the report file, and the review package — plus the global
  constraints that bind the task.
- The global-constraints block you hand the reviewer is its attention
  lens. Copy the binding requirements verbatim from the plan's Global
  Constraints section or the spec: exact values, exact formats, and the
  stated relationships between components ("same layout as X", "matches
  Y"). The reviewer's template already carries the process rules (YAGNI,
  test hygiene, review method) — the constraints block is for what THIS
  project's spec demands.
- Do not add open-ended directives like "check all uses" or "run race tests
  if useful" without a concrete, task-specific reason
- Do not ask a reviewer to re-run tests the implementer already ran on the
  same code — the implementer's report carries the test evidence
- Do not pre-judge findings for the reviewer — never instruct a reviewer to
  ignore or not flag a specific issue. If you believe a finding would be a
  false positive, let the reviewer raise it and adjudicate it in the review
  loop. If the prompt you are writing contains "do not flag," "don't treat X
  as a defect," "at most Minor," or "the plan chose" — stop: you are
  pre-judging, usually to spare yourself a review loop.
The task reviewer may report "⚠️ Cannot verify from diff" items — requirements
that live in unchanged code or span tasks. These do not block the rest of the
review, but you must resolve each one yourself before marking the task
complete: you hold the plan and cross-task context the reviewer
lacks. If you confirm an item is a real gap, treat it as a failed spec
review — it enters the fix loop with the other findings.

Template: [task-reviewer-prompt.md](task-reviewer-prompt.md)

### 4. The fix loop

A finding is a spec ❌ gap, a Critical or Important issue, a ⚠️ item you confirmed
as a real gap, a test still failing in a finished report, or a fault still there
after a builder was sent to fix it.

Three kinds are settled before any mark:

- Minor findings go in the ledger as you meet them
  (`Task <N>: minor (deferred): <one-liner>`), and the final review is pointed at
  that list to say which must be fixed before merge. A roll-up nobody reads is a
  silent discard. Minors never open or extend a round (see "What rides along").
- At the final review, reproduce each finding first (D4341). One that does not
  reproduce is `closed — not reproduced: <evidence>`.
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
| `redesign sent` | The verdict. Addressed: `closed`. Still there: `with human`, its line saying "simpler way offered before Astra": stop, offer one, such as refusing the case, and wait (D4856). Their no: `Astra due`. A simpler way chosen: a `with human` line with their answer and the path of its design, then built by the Fable step's steps 2 and 3, `redesign sent` |
| `Astra due` (they said no to a simpler way) | The Astra step (D4856). At the builder's dispatch: `Astra sent` |
| `Astra sent` | The verdict. Addressed: `closed`. Still there: `with human`: stop, and say what was tried, what keeps defeating it and what you recommend (D4856) |
| `ruling due` (no fault found, or rounds used) | Your ruling, and no more building: `closed` or `with human` |
| `with human` | Wait for their answer, dispatching nothing else in that task or review; it gives the next mark |
| `closed` (addressed, or parked with a ruling) | None |

In an older ledger `pair due` reads as `Astra due` and `pair sent` as `Astra sent`.
An `Astra due` with neither their no nor an Astra already asked in its lines: `with human`, the offer first.

Write the line in the same message as the dispatch, verdict or ruling that moved
the mark: a step that left no line is repeated after a compaction, which for a
fix means a second patch. The first line states the finding and who raised it. A
`sent` line gives `round <R>/5`, the head at the dispatch, and the builder's
model and thinking level (D4486).

**The first mark** depends on the fault's history, so look for the same fault in
the whole ledger, other tasks included, and in `OUTSTANDING.md` [FAILED-FIX-TRIAL]
for earlier jobs. A closed finding that comes back is
entered as a new finding of the task in hand, its line naming the one it
continues. Take the first that fits:

1. its mark has been `Astra sent`, or a design was refused twice at the Astra step: `with human`;
2. it has a `redesign sent` line: `with human`, the offer first; `Astra due` if their no for this fault is in the ledger;
3. it has a `fix sent` line, or fixing it was a task's own job: `Fable due` (a
   fault that comes back later is a fix that failed: the agent's reading of D4340);
4. a reader says the design itself is wrong: `Fable due`, with no fix first;
5. otherwise `fix due`. New Critical or Important breakage in a fix or redesign
   diff is a new finding and starts here, with one fix of its own (the agent's
   reading of D4340).

**Order and rounds.** Each time you act: the verdicts that are due, then the
rulings (a load-bearing finding stops the plan), then, where nothing in this
task or review is `with human` unanswered, one build dispatch for
everything marked `fix due`, `Fable due` or `Astra due`, a simpler way they chose too (two builders in the same files
collide). That dispatch and its verdicts are a round. A task has five, and the
final review five of its own (the agent's reading); after the fifth, every
finding still due a fix or a Fable step becomes `ruling due`, and one still due
the Astra step or a simpler way goes `with human`: say the rounds are used and ask
whether to go on.

**Its one fix.** Resume the implementer that last built the task with every
`fix due` finding, verbatim: its context is intact. If your harness cannot
message a live subagent, dispatch a fresh Opus with the brief path, the
report-file path and the findings. (With a Fable step due too, see its step 3.)

**The Fable step (D4340).** A second patch on a cause nobody has found usually
moves the fault instead of curing it.

1. Dispatch a fresh Fable, which has neither built nor read this piece, with the brief path, the report-file path, the
   failed fix's diff if there is one and the finding lines: at high thinking, after one
   failed fix too (the agent's reading); extra when a reader called the design
   wrong, the job is very hard and high-risk, the last Fable's work came back thin
   or wrong, or the fault has returned after a different model took it on; never
   max (D4486). It finds the cause and returns a redesign for
   the findings due this step, not code. If it finds no fault, mark `ruling due`.
2. Save the redesign you take beside the task's report and name its path on the finding's
   line, so a resumed chat goes on from step 3. A part that changes a choice the
   plan records as your human partner's goes to them first, and so does anything
   new a person will see, as a mock-up (D1625): `with human`.
3. Dispatch a fresh Opus builder with the redesign, the brief path and the
   report-file path. It also makes the first fix of any `fix due` finding, since
   a redesign often replaces the code the breakage sits in.

**Before any bug fix, and the count (D4856).** Open `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md` before the first
fix of any bug.
- Before you dispatch any bug fix (a task whose own job is a fix, a finding's one fix, the build of a redesign), do the
  page's step 1. The brief carries the nearby cases. The builder writes their tests first, and keeps those already written.
- When a finding is first marked `Fable due`, enter the bug in `OUTSTANDING.md` [FAILED-FIX-TRIAL].

**The Astra step (D4856).** At `Astra due`, the page's step 3 from their no on; the first `Astra due` line quotes that no. A fresh Astra, on extra thinking, redesigns alone, and a
fresh Opus only checks its design. Neither has built or read this piece. Astra gets the Fable step's hand-over and the
Fable's failed redesign too.
- The mark stays `Astra due` until the builder is dispatched. In the same message as each action, add an `Astra due` line
  saying what is done, the file it is saved in and the one next action: the Opus's list of how a cure could fail, saved
  before it sees a design; Astra asked for design 1 (or 2), not yet back; design 1 (or 2) back, not yet checked; design 1 refused, the evidence, back to
  Astra with it; design accepted. Only an accepted design goes on to the Fable step's steps 2 and 3, then `Astra sent`.
  Never write `Astra sent` before the builder goes.
- Refused a second time, it counts as a failed redesign, Astra's only if Astra made it: `with human`.
- Astra unable to run, at either design: a fresh Opus, not the one checking, takes its place in all of this, and the
  `Astra due` line says so. Astra finds no fault: `ruling due` if the Opus agrees; if not, that is a refusal (the
  agent's readings).

**The verdict.** Name the covering test files in the fix message; a one-line fix
does not need the whole suite. The builder appends its fix report (those tests,
the command, the output) to the same report file. Then one of:

- **Marked task or final review: a scoped re-review,** dispatched once the fix
  report shows all three. Run `scripts/review-package PLAN_FILE FIX_BASE HEAD`,
  FIX_BASE being the head on the `sent` line or, when other work's commits
  landed in between, the commit just before the fix's first commit (otherwise
  the re-review reads someone else's diff). Dispatch [re-review-prompt.md](re-review-prompt.md) with
  the `sent` findings, the brief, the report file and the printed diff path. It
  verdicts each ADDRESSED or NOT ADDRESSED and flags new breakage in the fix diff
  only; out-of-scope observations become deferred minors.
- **Unmarked task: the fault's own test and its nearby cases' tests** in that fix report, the
  fault's failing before and all of them passing after, read by you. No re-review (the agent's reading of D4082).
- **A builder's BLOCKED saying its fix failed, or a test or the walk still showing
  the fault,** is already the verdict for the findings it names: still there. The
  others get theirs as above. A builder that made no fix keeps the mark `sent`:
  handle its blocker by **2. Handle the report**.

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

### 5. Complete the task

A task is complete when its tests pass, its review is back if the plan marks one,
and every finding in its ledger lines is `closed` (D4054, D4082). Append the
completion line in the same message as your other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, tests passed, no task review planned)`
- `Task <N>: complete (commits <base7>..<head7>, review clean)`
- `Task <N>: complete (commits <base7>..<head7>, <K> parked)`

Then mark the todo complete and move on. Never move to the next task while one
of this task's findings is not `closed`.

## Final Review

The final whole-branch review gets a package too: run
`scripts/review-package PLAN_FILE MERGE_BASE HEAD` (MERGE_BASE = the commit the
branch started from, e.g. `git merge-base main HEAD`) and include the
printed path in the final review dispatch, so the final reviewer reads
one file instead of re-deriving the branch diff with git commands. Dispatch
the readers the job's risk sets (see Model Selection), using
requesting-code-review's
[code-reviewer.md](../requesting-code-review/code-reviewer.md). Point it at
the ledger's deferred-minor and parked lines so it can triage which must be
fixed before merge.

Before dispatching it, compare the branch with the plan's explicit
instructions ("remove X", "add Y") and list every one the build did not
follow, with its reason, in the ledger and in the review brief. A "better
idea" that arrived mid-build is a surfaced decision, not something the
reviewer has to discover — the plan's review often priced that alternative
already.

The final review's findings go through the table in **4. The fix loop**; no step
is set here. Enter each as `Final F<k>`. Two things differ from a task:

- **The first mark is read against the whole ledger.** A fault a task already
  fixed or redesigned comes in with that history: its line names the task finding
  it continues, and it may start at `Fable due`, `Astra due` or `with human`.
- **The round's one builder is a fresh Opus,** there being no single task builder
  to resume, and it gets the complete list. Per-finding fixers each rebuild
  context and re-run suites; a real session's final-review fix wave cost more
  than all its tasks combined.

The work is ready when every `Final` finding is `closed`.

## Finish

When every final finding is `closed` and the fixes are merged,
delete this plan's workspace (`rm -rf <workspace>`) — the git history is
the record now. Sibling directories belong to other plans; leave them
alone.

Ship it by `.claude/rules/shipping.md`.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Close enough on spec compliance" | A spec gap is a finding. It ends addressed, or ruled on once it is `ruling due` (the table in 4). |
| "I'll fix it myself, dispatching is overhead" | Controller fixes pollute your context and skip review. Do the step its mark names. |
| "One more patch will do it" | A finding gets one fix. After that the table in 4 names its step (D4340). |
| "The reviewer will just find something new anyway" | Scoped re-reviews verify fixes; they cannot wander. New findings on untouched code go to the ledger, not the loop. |
| "This finding is obviously wrong, I'll drop it" | You rule only on a `ruling due` finding, and every ruling is a ledger line. Silent discards are forbidden. |
| "The fix was small, skip the re-review" | Unreviewed fixes are how regressions land. A `sent` finding closes only on its verdict. |
| "Reviews slow the loop down" | The plan decides which tasks get reviewed. Never skip a marked task's review or the final review (D4054, D4082). |
| "Ledger bookkeeping is overhead" | The ledger is what survives compaction. Controllers without one have re-dispatched entire completed task sequences. |

## Example Workflow

```
You: Starting the plan. The first task is the installation script.

[Setup: worktree verified]
[Read plan file once: docs/superpowers/plans/feature-plan.md]
[Resolve workspace: scripts/sdd-workspace docs/superpowers/plans/feature-plan.md — no ledger inside, fresh start]
[Create todos for all tasks]
[Read the plan's review decisions (D4054, D4082):
 Task 1 — yes, recovery modes build on the installation script.
 Task 2 — yes, later tasks rely on verification and repair.
 Tasks marked no go straight to the ledger once tested and self-reviewed.]

Task 1: Hook installation script

[Run task-brief for Task 1; dispatch implementer with brief + report paths + context]

Implementer: "Before I begin - should the hook be installed at user or system level?"

You: "User level (~/.config/superpowers/hooks/)"

Implementer: [Later]
  - Implemented install-hook command
  - Added tests, 5/5 passing
  - Self-review: Found I missed --force flag, added it
  - Committed

[Run review-package PLAN_FILE BASE HEAD; dispatch task reviewer with the printed path]
Task reviewer: Spec ✅ - all requirements met, nothing extra.
  Strengths: Good test coverage, clean. Issues: None. Task quality: Approved.

[Ledger: Task 1: complete (commits a1b2c3d..d4e5f6a, review clean)]

Task 2: Recovery modes

[Run task-brief for Task 2; dispatch implementer with brief + report paths + context]

Implementer: [No questions]
  - Added verify/repair modes
  - 8/8 tests passing
  - Committed

[Run review-package PLAN_FILE BASE HEAD; dispatch task reviewer with the printed path]
Task reviewer: Spec ❌:
  - Missing: Progress reporting (spec says "report every 100 items")
  Issues (Important): Magic number (100)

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

...

[After all tasks]
[Run review-package PLAN_FILE MERGE_BASE HEAD; dispatch the final readers the job's risk sets]
Final reviewer: All requirements met. Deferred minors triaged: none block merge.

[Delete this plan's workspace — the record now lives in git]

Done! Shipping by .claude/rules/shipping.md.
```
