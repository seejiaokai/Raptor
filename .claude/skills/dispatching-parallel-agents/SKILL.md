---
name: dispatching-parallel-agents
description: Use when facing 2+ independent tasks that can be worked on without shared state or sequential dependencies
---

# Dispatching Parallel Agents

## Overview

You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

When you have multiple unrelated failures (different test files, different subsystems, different bugs), investigating them sequentially wastes time. Each investigation is independent and can happen in parallel.

**Core principle:** Dispatch one agent per independent problem domain. Let them work concurrently.

## When to Use

```dot
digraph when_to_use {
    "Multiple failures?" [shape=diamond];
    "Are they independent?" [shape=diamond];
    "Single agent investigates all" [shape=box];
    "One agent per problem domain" [shape=box];
    "Can they work in parallel?" [shape=diamond];
    "Sequential agents" [shape=box];
    "Parallel dispatch" [shape=box];

    "Multiple failures?" -> "Are they independent?" [label="yes"];
    "Are they independent?" -> "Single agent investigates all" [label="no - related"];
    "Are they independent?" -> "Can they work in parallel?" [label="yes"];
    "Can they work in parallel?" -> "Parallel dispatch" [label="yes"];
    "Can they work in parallel?" -> "Sequential agents" [label="no - shared state"];
}
```

**Use when:**
- 3+ test files failing with different root causes
- Multiple subsystems broken independently
- Each problem can be understood without context from others
- No shared state between investigations

**Don't use when:**
- Failures are related (fix one might fix others)
- Need to understand full system state
- Agents would interfere with each other

## The Pattern

### 1. Identify Independent Domains

Group failures by what's broken:
- File A tests: Tool approval flow
- File B tests: Batch completion behavior
- File C tests: Abort functionality

Each domain is independent - fixing tool approval doesn't affect abort tests.

### 2. Create Focused Agent Tasks

Each agent gets:
- **Specific scope:** One test file or subsystem
- **Clear goal:** Make these tests pass
- **Constraints:** Don't change other code
- **Expected output:** Summary of what you found and fixed

### 3. Dispatch in Parallel

Issue all three subagent dispatches in the same response — they run in parallel:

```text
Subagent (general-purpose): "Not a walk: fix agent-tool-abort.test.ts failures"
Subagent (general-purpose): "Not a walk: fix batch-completion-behavior.test.ts failures"
Subagent (general-purpose): "Not a walk: fix tool-approval-race-conditions.test.ts failures"
# All three run concurrently.
```

Multiple dispatch calls in one response = parallel execution. One per response = sequential.

### 4. Review and Integrate

When agents return:
- Read each summary
- Verify fixes don't conflict
- Run full test suite
- Integrate all changes

## Agent Prompt Structure

Good agent prompts are:
1. **Focused** - One clear problem domain
2. **Self-contained** - All context needed to understand the problem
3. **Specific about output** - What should the agent return?

```markdown
Not a walk: a fix of three tests
Fix the 3 failing tests in src/agents/agent-tool-abort.test.ts:

1. "should abort tool with partial output capture" - expects 'interrupted at' in message
2. "should handle mixed completed and aborted tools" - fast tool aborted instead of completed
3. "should properly track pendingToolCount" - expects 3 results but gets 0

These are timing/race condition issues. Your task:

1. Read the test file and understand what each test verifies
2. Identify root cause - timing issues or actual bugs?
3. Fix by:
   - Replacing arbitrary timeouts with event-based waiting
   - Fixing bugs in abort implementation if found
   - Adjusting test expectations if testing changed behavior

Do NOT just increase timeouts - find the real issue.

Return: Summary of what you found and what you fixed.
```

**Decide where the report lives, and how the agent ends, before dispatching.**
A report that must be kept: an agent that may write files writes it to a named
path and returns a short summary (the count, one line per finding, the path); a
read-only agent is given a length cap, and the host saves its message once,
verbatim, by a script — never by retyping it. Say how the agent ENDS: "send
your report ONCE, after stopping every script and browser you started". And
bound it: a helper's cost is set by its brief — a scenario count, a
stop-and-report rule after N failed attempts at one step, and only the
evidence actually needed.

## Common Mistakes

**❌ Too broad:** "Fix all the tests" - agent gets lost
**✅ Specific:** "Fix agent-tool-abort.test.ts" - focused scope

**❌ No context:** "Fix the race condition" - agent doesn't know where
**✅ Context:** Paste the error messages and test names

**❌ No constraints:** Agent might refactor everything
**✅ Constraints:** "Do NOT change production code" or "Fix tests only"

**❌ Vague output:** "Fix it" - you don't know what changed
**✅ Specific:** "Return summary of root cause and changes"

**❌ Your paraphrase as the oracle:** "expect exactly one warning" written from memory — the agent verifies your sentence, and a wrong one comes back as a confident false finding
**✅ The source of truth:** point at the rule document or the test that pins the behaviour, have the agent derive the expected result from it, and label each FAIL "contradicts the doc" or "contradicts the brief"

**❌ UI tests through the back door:** tests that call the state setter directly pass even when the button is never wired to it
**✅ Through the control:** at least one test per interactive control clicks the real rendered control and checks what the user sees

**❌ Research split by topic for an "everywhere X" feature:** each agent returns a list, and nobody knows which hits need edits
**✅ Split by code boundary** (each package or app, plus the docs), and have each agent classify every hit: "derives automatically", "hand-written — must edit", or "a test pins the exact list"

## When Agents Share the Working Tree or the Machine

Parallel agents share one filesystem and one machine but not one view of
them — an agent sees another's side effects, never its intent. Say it in the
brief:

- **Who owns which files.** A second writer's brief lists the files another
  agent owns as read-only, with an escape hatch: "report the change you need
  instead of making it". You apply cross-boundary edits when you integrate.
- **Shared vocabulary is decided before the fan-out.** Disjoint files are not
  enough when the work adds types at an edge two agents share, or moves a
  helper another also calls: name the one type for each shared record and
  which agent owns each movable helper — or let one agent own the shared edge
  and finish first. Each agent's own check stays green; the clash shows only
  when the branches meet, and the merge becomes the integration step.
- **Scratch files go in each agent's own scratch folder**, never the repo
  tree — name each helper's own sub-folder or file prefix in its brief, or two
  of them will pick the same output name. An untracked file an agent did not
  create belongs to someone else — never delete or "restore" it.
- **Stage by explicit path** in any checkout where someone else's files can
  sit — a helper's half-finished output, another session's untracked folder:
  never `-A`, `.` or a shared parent directory, and read the staged file count
  before the commit. A commit should hold what its author did. This is how
  the rule below is kept when your own commit cannot wait: only files you
  finished go in, by name; nothing a running agent has written or may still
  write is staged.
- **A helper that shares the checkout never moves it:** its brief says no
  `checkout`, `switch`, `stash` or detach there — it reads by `git show
  <commit>:<path>` (9 Nov 26: the checkout went detached under the host while
  helpers worked, and three commits went off the branch).
- **Machine resources:** which test suites, ports and folders are already in
  use. Agents run named unit test files: a single short one in the foreground,
  several on one version, or a slow one, as one send to GitHub, grouped before
  they start (`raptor-port/docs/shipping-steps.md` §The checks, D4851; browser
  and Node tests by their own rules there). The order gives the exact send line,
  all but the files filled in (D4853; for a worktree, that worktree's own
  sender); an agent that cannot push lists the files for its host, and so do
  agents that share one checkout: a send takes the whole folder, another's
  half-done work too, so the host sends once all have stopped. They
  never re-run a suite they already started — backgrounded full runs pile up
  until none finishes.
- **Never commit a tree an agent is still writing**, whatever a hook or
  reminder says; push only history that is already committed.
- **A stop applies to agents too.** If work must pause (plan mode, "stop"),
  stop every running agent that can write, then check `git status` and undo
  partial edits.

## A Brief That Worked: Old Tests Re-Expressed After a Rule Change

The builder's own new tests share the builder's picture of the change; the OLD
tests are a list of situations somebody once found worth pinning. Translated
onto the new rule by helpers who did not write the build, they are a second,
independent scenario pass — it found eight to twelve product faults a step
where the builder's own tests had found one. The brief:

- disjoint file lists per helper; a single short test file run in the foreground,
  several or a slow one listed for the host, who sends once all have stopped
  (D4851); no git writes;
- four allowed outcomes per old case and no others: the rule survives (rebuild
  the fixture) · a named decision changed it (re-express it, cite the
  decision) · the old rule still holds for old data (keep it as a legacy
  case) · the subject is gone (pin what is true now, name what was retired);
- no skip, no todo, no loosened assertion;
- "a product fault is reported, never pinned: write the test for what SHOULD
  happen and leave it failing";
- "say which old cases were passing vacuously";
- then a second scenario pass of the helper's own area.

Read the reports for the faults before the pass counts.

## When NOT to Use

**Related failures:** Fixing one might fix others - investigate together first
**Need full context:** Understanding requires seeing entire system
**Exploratory debugging:** You don't know what's broken yet
**Shared state:** Agents would interfere (editing same files, using same resources)

## Real Example from Session

**Scenario:** 6 test failures across 3 files after major refactoring

**Failures:**
- agent-tool-abort.test.ts: 3 failures (timing issues)
- batch-completion-behavior.test.ts: 2 failures (tools not executing)
- tool-approval-race-conditions.test.ts: 1 failure (execution count = 0)

**Decision:** Independent domains - abort logic separate from batch completion separate from race conditions

**Dispatch:**
```
Agent 1 → Fix agent-tool-abort.test.ts
Agent 2 → Fix batch-completion-behavior.test.ts
Agent 3 → Fix tool-approval-race-conditions.test.ts
```

**Results:**
- Agent 1: Replaced timeouts with event-based waiting
- Agent 2: Fixed event structure bug (threadId in wrong place)
- Agent 3: Added wait for async tool execution to complete

**Integration:** All fixes independent, no conflicts, full suite green

## Verification

After agents return:
1. **Review each summary** - Understand what changed
2. **Check for conflicts** - Did agents edit same code?
3. **Run full suite** - Verify all fixes work together
4. **Spot check** - Agents can make systematic errors
