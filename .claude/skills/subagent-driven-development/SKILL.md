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

**Continuous execution:** Run every task in the plan without asking whether to continue. Stop only for a BLOCKED status you cannot resolve, ambiguity that genuinely prevents progress, or the end of the plan.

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
        "Plan marks this task for review?" [shape=diamond]; // (D4054, D4082)
        "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" [shape=box];
        "Spec ✅ and quality approved?" [shape=diamond];
        "Finding conflicts with plan text?" [shape=diamond];
        "Does that plan text record a decision (a chosen behaviour or trade-off)?" [shape=diamond];
        "Ask human partner which governs" [shape=box];
        "Rule for the stated intent; fix corrects plan/spec text; ledger the evidence" [shape=box];
        "A finding not yet redesigned has had its one fix, or design called wrong?" [shape=diamond]; // (D4340)
        "Fix round: resume the implementer" [shape=box];
        "Fresh Fable finds the cause and redesigns; fresh Opus builds it" [shape=box];
        "Dispatch scoped re-review (./re-review-prompt.md)" [shape=box];
        "All findings addressed?" [shape=diamond];
        "Every open finding already redesigned, or 5 rounds used?" [shape=diamond];
        "Adjudicate each open finding" [shape=box];
        "Any load-bearing finding?" [shape=diamond];
        "STOP: report BLOCKED to human partner" [shape=box];
        "Park findings in ledger with rulings" [shape=box];
        "Append completion to ledger, mark todo complete" [shape=box];
    }

    "Setup: worktree, ledger check, read plan, pre-flight review" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" [shape=box];
    "Final findings? The task loop's rules: first fixes in ONE dispatch, the Fable step where due, scoped re-reviews, then adjudicate residuals" [shape=box];
    "Load-bearing finding still open?" [shape=diamond];
    "STOP: report to human partner before calling it ready" [shape=box];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Ship by .claude/rules/shipping.md" [shape=box style=filled fillcolor=lightgreen];

    "Setup: worktree, ledger check, read plan, pre-flight review" -> "Dispatch implementer subagent (./implementer-prompt.md)";
    "Dispatch implementer subagent (./implementer-prompt.md)" -> "Implementer asks questions?";
    "Implementer asks questions?" -> "Answer questions, provide context" [label="yes"];
    "Answer questions, provide context" -> "Implementer implements, tests, commits, self-reviews";
    "Implementer asks questions?" -> "Implementer implements, tests, commits, self-reviews" [label="no"];
    "Implementer implements, tests, commits, self-reviews" -> "Plan marks this task for review?";
    "Plan marks this task for review?" -> "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" [label="yes"];
    "Plan marks this task for review?" -> "Append completion to ledger, mark todo complete" [label="no"];
    "Generate review package, dispatch task reviewer (./task-reviewer-prompt.md)" -> "Spec ✅ and quality approved?";
    "Spec ✅ and quality approved?" -> "Append completion to ledger, mark todo complete" [label="yes"];
    "Spec ✅ and quality approved?" -> "Finding conflicts with plan text?" [label="no"];
    "Finding conflicts with plan text?" -> "Does that plan text record a decision (a chosen behaviour or trade-off)?" [label="yes"];
    "Does that plan text record a decision (a chosen behaviour or trade-off)?" -> "Ask human partner which governs" [label="yes"];
    "Does that plan text record a decision (a chosen behaviour or trade-off)?" -> "Rule for the stated intent; fix corrects plan/spec text; ledger the evidence" [label="no - a technical premise the finding disproves"];
    "Ask human partner which governs" -> "A finding not yet redesigned has had its one fix, or design called wrong?";
    "Rule for the stated intent; fix corrects plan/spec text; ledger the evidence" -> "A finding not yet redesigned has had its one fix, or design called wrong?";
    "Finding conflicts with plan text?" -> "A finding not yet redesigned has had its one fix, or design called wrong?" [label="no"];
    "A finding not yet redesigned has had its one fix, or design called wrong?" -> "Fix round: resume the implementer" [label="no"];
    "A finding not yet redesigned has had its one fix, or design called wrong?" -> "Fresh Fable finds the cause and redesigns; fresh Opus builds it" [label="yes"];
    "Fix round: resume the implementer" -> "Dispatch scoped re-review (./re-review-prompt.md)";
    "Fresh Fable finds the cause and redesigns; fresh Opus builds it" -> "Dispatch scoped re-review (./re-review-prompt.md)";
    "Dispatch scoped re-review (./re-review-prompt.md)" -> "All findings addressed?";
    "All findings addressed?" -> "Append completion to ledger, mark todo complete" [label="yes"];
    "All findings addressed?" -> "Every open finding already redesigned, or 5 rounds used?" [label="no"];
    "Every open finding already redesigned, or 5 rounds used?" -> "A finding not yet redesigned has had its one fix, or design called wrong?" [label="no - next round"];
    "Every open finding already redesigned, or 5 rounds used?" -> "Adjudicate each open finding" [label="yes - breaker trips"];
    "Adjudicate each open finding" -> "Any load-bearing finding?";
    "Any load-bearing finding?" -> "STOP: report BLOCKED to human partner" [label="yes"];
    "Any load-bearing finding?" -> "Park findings in ledger with rulings" [label="no"];
    "Park findings in ledger with rulings" -> "Append completion to ledger, mark todo complete";
    "Append completion to ledger, mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "Dispatch implementer subagent (./implementer-prompt.md)" [label="yes"];
    "More tasks remain?" -> "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" [label="no"];
    "Dispatch final code reviewer (../requesting-code-review/code-reviewer.md)" -> "Final findings? The task loop's rules: first fixes in ONE dispatch, the Fable step where due, scoped re-reviews, then adjudicate residuals";
    "Final findings? The task loop's rules: first fixes in ONE dispatch, the Fable step where due, scoped re-reviews, then adjudicate residuals" -> "Load-bearing finding still open?";
    "Load-bearing finding still open?" -> "STOP: report to human partner before calling it ready" [label="yes"];
    "Load-bearing finding still open?" -> "Final review clean: delete this plan's workspace" [label="no"];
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
  line names your plan file, tasks with a `Task <N>: complete` line are DONE
  — do not re-dispatch them; resume at the first task without one. A task
  whose last line is a fix round is mid-loop: apply the
  breaker, then the one-fix rule, to the marks on that line, and resume at the step they show is due. A ledger whose first line names a different plan file — or a stray
  ledger at the old flat path `.superpowers/sdd/progress.md` — is another
  plan's progress: leave it in place and start your own, fresh.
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
  Opus's to write (D4349).
- **A finding still open after one fix, or a design a reader calls wrong:** a fresh Fable finds the cause and redesigns,
  and Opus builds it (D4340).
- **A task review during the build, and its re-reviews:** a fresh Opus that did not write the code (the agent's reading).
- **The final whole-branch review, and the re-review of its fixes:** this is the job's code read, so the number of
  readers and who they are follow the job's risk (D4341).

Choose by the work, not by the price of a model. A cheaper model often takes two or three times the turns on multi-step
work and costs more overall.

**Name the model and the thinking level in every dispatch** (D4227). A helper started without them inherits the
session's model and runs at the default level, whether or not that suits the job.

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
  suites, ports and folders you own; helpers run only named test files, in
  the foreground, one at a time, and never re-run a suite they already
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

**DONE:** Check the implementer's test results. Follow the plan's review decision (D4054, D4082).

- **No:** Read the report's RED and GREEN evidence (the command, the failing output before, the passing output after). If any is missing or a test fails, resume the implementer to finish it, unless the task was to fix a fault and its test still shows that fault after the fix: then it goes to a fresh Fable, as in **4. The fix loop**; never complete a task on the summary line alone. Once the tests pass, go to **5. Complete the task**.
- **Yes:** Generate the review package (`scripts/review-package PLAN_FILE BASE HEAD`, from this skill's directory). It prints the unique file path it wrote. BASE is the commit you recorded before dispatching the implementer — never `HEAD~1`, which silently drops all but the last commit of a multi-commit task. Dispatch the task reviewer with the printed path.

**DONE_WITH_CONCERNS:** Read the concerns before proceeding. Address concerns about correctness or scope. Note observations (e.g., "this file is getting large"). If a concern names a requirement the implementer left undone ("beyond the brief — their call"), resume the implementer to finish and test it. Then follow **DONE** above. For a marked task, review the combined diff (D4054, D4082). An implementer whose measured value disagrees with a number in the brief reports it here; neither the code nor the test is bent to match silently. You settle it: check the measured value against the fixture, correct the brief and the plan, and ledger it — a number is yours to verify, never a question for your human partner.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Provide the missing context and re-dispatch.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker:
- If a fix it was sent to make has failed (the fault is still there), do not re-dispatch a builder: go to the fresh Fable in **4. The fix loop**, or to the breaker if that fix was the redesign (D4340)

For any other blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch a fresh Opus at a higher thinking level (D4227)
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, escalate to the human

**Never** ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.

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

The loop triggers when the review reports spec ❌, any Critical or Important
finding, or a ⚠️ item you confirmed as a real gap.

Before the loop starts, two routes leave it immediately:

- Record Minor findings in the progress ledger as you go
  (`Task <N>: minor (deferred): <one-liner>`), and point the final
  whole-branch review at that list so it can triage which must be fixed
  before merge. A roll-up nobody reads is a silent discard. Minor findings
  never trigger or extend a round; they may only ride one that is already
  open (see "What rides along" below).
- A finding labeled plan-mandated — or any finding that conflicts with
  what the plan's text requires — is the human's decision, like any plan
  contradiction: present the finding and the plan text, ask which governs.
  Do not dismiss the finding because the plan mandates it, and do not
  dispatch a fix that contradicts the plan without asking.
  **Escalate decisions, not premises.** That rule is for plan text that
  records a CHOICE (a behaviour, a trade-off). When the plan text rests on a
  technical premise the finding proves false, and the design's intent is
  stated elsewhere, rule for the intent yourself: the fix round also corrects
  the plan/spec sentence, and the ledger records your ruling with its
  evidence. A question your human partner cannot answer in their own terms is
  not their decision.
Everything else enters the loop. A fix round is one fix dispatch plus one
scoped re-review.

**A finding gets one fix: resume the implementer that last built this task.** Send it
the findings still due their first fix, verbatim. Its context is intact: it knows the task, the code, and its own
choices. If your harness cannot send another message to a live subagent,
dispatch a fresh implementer carrying the brief path, the report-file path,
and the findings — the report file is the persistent memory either way.

**A finding still open after its fix: stop patching (D4340).** It is still open
when the re-review says NOT ADDRESSED, a test or the walk still shows the
fault, or the fault comes back later. A reader who says the design itself is
wrong brings you here at once, with no fix first. A second patch on a cause
nobody has found usually moves the fault instead of curing it.
1. Dispatch a fresh Fable at high thinking, extra when a reader called the design wrong or the
   fault has come back again, never max (D4227), with the brief path, the
   report-file path, the fix diff and every open finding not yet redesigned. It finds the cause and
   returns a redesign, not code.
2. If the redesign changes a choice the plan records as your human partner's, or
   anything they will see, that part goes to them first (D1625).
3. Save the redesign beside the task's report and dispatch a fresh Opus implementer
   with it, the brief path and the report-file path. A scoped re-review follows.

**New breakage in a fix diff is a new finding,** with one fix of its own (the agent's
reading of D4340). When a finding is still open after its one fix and there is new breakage
too, the Fable gets both. A finding still open after its redesign goes to neither: the
breaker holds it.

**Every round, either way:** the implementer fixes, re-runs the tests
covering the amended code, appends its fix report to the same report file,
and returns the short contract. Before re-dispatching the reviewer, confirm
the fix report contains the covering tests, the command run, and the
output; dispatch the re-review once all three are present. Name the
covering test files in the fix message — a one-line fix does not need the
whole suite.

**What rides along, and what a fix brief must say:**
- Each finding is stated as the case, the wrong result and the RIGHT result in
  the user's terms, with the test that must go red first; a mechanism, if
  given, is marked a suggestion to check against that right result — a
  prescribed mechanism is built even when it is wrong ("land on the first row
  whose place differs" landed on a neighbour that had only shifted).
- Minor findings never TRIGGER a round, but when a round is open anyway, send
  that task's ledgered minors with it under a separate "optional, not
  blocking" heading; the re-review verdicts them ADDRESSED or DEFERRED without
  extending the loop. The implementer who still holds the context fixes them
  in minutes.
- Two findings of one class: state the rule they break and have the round fix
  every place it applies, not the two named sites (receiving-code-review).
- "Delete X and what depends on it": build the dependents by tracing what
  reads X and what those write — never from a name two features happen to
  share — and write into the brief what STAYS beside what goes.
- A round that changes a value or behaviour an earlier round documented
  re-reads every sentence about that behaviour. Search for the old
  behaviour's wording, not only the number: prose describes effects, so a
  search for the constant finds nothing.

**The re-review is scoped.** Run `scripts/review-package PLAN_FILE FIX_BASE HEAD`
where FIX_BASE is the head the previous review saw — or, when other work's
commits landed in between, the commit just before the fix's first commit,
named in the ledger (otherwise the re-review reads someone else's diff) — and
dispatch
[re-review-prompt.md](re-review-prompt.md) with the findings list, the
brief, the report file, and the printed diff path. The re-reviewer verdicts
each finding ADDRESSED or NOT ADDRESSED and flags new breakage in the fix
diff only. New Critical/Important breakage in the fix diff joins the open
findings list. Out-of-scope observations go to the ledger as deferred
minors — they never extend the loop.

**After each round,** append to the ledger:
`Task <N>: fix round <R>/5 (<patch | redesign>; <X> addressed, <Y> open — <finding one-liners, each marked new | fix used | design called wrong | redesign used>; commits <a7>..<b7>)`
The marks tell a chat resuming after a compaction which step each finding is due.

Never fix findings yourself in the controller session — your context stays
clean for coordination, and controller fixes skip review.

**The breaker (the cap).** Stop dispatching on a finding still open after its redesign
was built and re-reviewed. New breakage beside it still gets its one fix first, within
the five rounds. Stop altogether when the task has used five rounds. Then
adjudicate each open finding yourself — you hold the plan and
the cross-task context the reviewer lacks:

- **The reviewer is wrong, or the point is contestable:** park it —
  `Task <N>: parked — <finding> — ruling: <why the code stands>`. The final
  review sees both sides.
- **Real, but nothing downstream builds on it:** park it the same way, with
  a ruling that says it's real and deferred.
- **Real and load-bearing** — a later task builds on it, or it reveals a
  plan defect: STOP. Append `Task <N>: BLOCKED — <reason>` and report to
  your human partner with the finding, the plan text it collides with, and
  the fix history. Parking a structural failure lets every dependent task
  build on it and hands the final review a problem it cannot fix either.

Adjudicate only at the cap. Adjudicating earlier to end a loop is
pre-judging with a different name. Every adjudication is a ledger entry —
a silent discard is forbidden.

### 5. Complete the task

For a task marked no, record completion once the implementer's tests pass.
For a marked task, wait until the review comes back clean or every open
finding is parked with a ruling at the cap (D4054, D4082). Append the
completion line to the ledger in the same message as your other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, tests passed, no task review planned)`
- `Task <N>: complete (commits <base7>..<head7>, review clean)`
- `Task <N>: complete (commits <base7>..<head7>, <K> parked)` after a
  tripped breaker

Then mark the todo complete and move on. Never move to the next task while
the review has open Critical/Important issues that are neither fixed nor
parked-with-ruling at the cap.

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

The final review's findings follow the task loop's rules, read with the ledger beside them (D4340):

- **A design called wrong, or a fault that already had its one fix, but no redesign, in a task,** goes
  straight to a fresh Fable, and a fresh Opus builds the redesign. No patch first.
- **Every other finding** gets its first fix in ONE dispatch with the complete list, not
  one fixer per finding. Per-finding fixers each rebuild context and re-run suites; a
  real session's final-review fix wave cost more than all its tasks combined.

Each changed batch then gets a scoped re-review
(`scripts/review-package PLAN_FILE FIX_BASE HEAD` over the fix range,
[re-review-prompt.md](re-review-prompt.md)). A finding still open goes to the Fable.
New breakage is a new finding with one fix of its own. The breaker holds here too, with
five rounds of its own: adjudicate what is left, parking it with a ruling. Here any real
Critical or Important finding still open counts as load-bearing (the agent's reading). It
is never parked: it goes to your human partner before the work is called ready.

## Finish

When the final whole-branch review is clean, or what is left is parked with a ruling, and its fixes are merged,
delete this plan's workspace (`rm -rf <workspace>`) — the git history is
the record now. Sibling directories belong to other plans; leave them
alone.

Ship it by `.claude/rules/shipping.md`.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Close enough on spec compliance" | Reviewer found spec gaps = not done. Fix or hit the cap and adjudicate — those are the only exits. |
| "I'll fix it myself, dispatching is overhead" | Controller fixes pollute your context and skip review. Resume the implementer. |
| "One more patch will do it" | A finding that survived its fix has a cause nobody has found yet. A fresh Fable finds it (D4340). Past the cap, adjudicate and route. |
| "The reviewer will just find something new anyway" | Scoped re-reviews verify fixes; they cannot wander. New findings on untouched code go to the ledger, not the loop. |
| "This finding is obviously wrong, I'll drop it" | You adjudicate only at the cap, and every ruling is a ledger entry. Silent discards are forbidden. |
| "The fix was small, skip the re-review" | Unreviewed fixes are how regressions land. Every round ends with a scoped re-review. |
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

[Fix round 1: resume the implementer with both findings]
Implementer: Added progress reporting, extracted PROGRESS_INTERVAL constant.
  Re-ran test/recovery.test.js — 10/10 passing. Fix report appended.

[Run review-package PLAN_FILE FIX_BASE HEAD; dispatch scoped re-review]
Re-reviewer: Missing progress reporting — ADDRESSED (src/recovery.js:41).
  Magic number — ADDRESSED (src/recovery.js:7). New breakage: none.
  Verdict: all findings addressed.

[Ledger: Task 2: fix round 1/5 (patch; 2 addressed, 0 open; commits d4e5f6a..b7c8d9e)]
[Ledger: Task 2: complete (commits d4e5f6a..b7c8d9e, review clean)]

...

[After all tasks]
[Run review-package PLAN_FILE MERGE_BASE HEAD; dispatch the final readers the job's risk sets]
Final reviewer: All requirements met. Deferred minors triaged: none block merge.

[Delete this plan's workspace — the record now lives in git]

Done! Shipping by .claude/rules/shipping.md.
```
