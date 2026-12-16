---
name: writing-plans
description: Use when you have a spec or requirements for a multi-step task, before touching code
---

# Writing Plans

## Overview

Write comprehensive implementation plans assuming the engineer has zero context for our codebase and questionable taste. Document everything they need to know: which files to touch for each task, code, testing, docs they might need to check, how to test it. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

Assume they are a skilled developer, but know almost nothing about our toolset or problem domain. Assume they don't know good test design very well.

**Announce at start:** "I'm using the writing-plans skill to create the implementation plan."

**Context:** If working in an isolated worktree, it should have been created via the `using-git-worktrees` skill at execution time.

**Save plans to:** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- (User preferences for plan location override this default)
- Before committing the file, check it actually holds the plan — a shell
  pipeline ending in `> file` creates the file even when an earlier stage
  fails: `test -s PLAN && grep -q '### Task 1' PLAN`. Prefer one write tool
  over a `sed` pipeline for copying a plan.

## Scope Check

If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn't, suggest breaking this into separate plans — one per subsystem. Each plan should produce working, testable software on its own.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle. Fold setup,
configuration, scaffolding, and documentation steps into the task whose
deliverable needs them. Split only where a reviewer could meaningfully
reject one task while approving its neighbor. Each task ends with an
independently testable deliverable.

Decide during planning which tasks get a review during the build.
Give each task a yes or no and a short reason. Mark yes if the task
would be hard to undo or later tasks build on it. Otherwise mark no.
The implementer tests every task. The final review stays unchanged
(D4054, D4082).

A task whose change shows on screen ends with the browser check that can SEE
it (the affected browser project or spec), not only its unit tests. The last
task still runs every gate once; deferring the only check that can see a
change to the last task turns each task's findings into one big closing slice
owned by someone who never wrote that code.

A migration of shared records or documents (moving, splitting or renaming
what other readers depend on) starts with its checks: the FIRST task writes
the target structure's rules as executable checks and proves each can fail
(replay the known failure modes in a self-test, with a control run against the
previous checker — the one without the new rule — recording the expected fail
or pass for each case). The
migration tasks then run under those checks, and reviewers get the checker's
report of what left and did not arrive rather than the whole diff. Checks
written after a migration can only audit it.

A task sized at more than one session lists each session's slice and the
clean stop after it — built, tested, committed — sized against what a fresh
session has left once its start-up reading is loaded (measured, not guessed),
and one build to a slice where that build's scripts must be read whole.
Work is split where it is planned, never where a session happens to fill up.

## Bite-Sized Task Granularity

**Each step is one action (2-5 minutes):**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this header:**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]

---
```

**Standing orders belong in the plan.** Search the project's rules for orders
that fire before a kind of change ("before any layout change, read X and run
its checklist"). Each one that applies becomes a Global Constraint AND the
first step of the first task that touches that surface — an order that lives
only as a sentence in an index does not fire.

A step that copies or publishes material from a private or out-of-repo source
is its OWN step, with the owner's go-ahead recorded beside it at planning time
and "open every file before it crosses" as part of it — never a records
chore, and never "the N files known to carry X".

## Task Structure

````markdown
### Task N: [Component Name]

**Model:** [model · thinking level · why, one line — the task's completion report repeats it]

**Review during build:** [Yes — what would be hard to undo or which later tasks depend on it. No — neither applies.] (D4054, D4082)

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## No Placeholders

Every step must contain the actual content an engineer needs. These are **plan failures** — never write them:
- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" / "add validation" / "handle edge cases"
- "Write tests for the above" (without actual test code)
- "Similar to Task N" (repeat the code — the engineer may be reading tasks out of order)
- Steps that describe what to do without showing how (code blocks required for code steps)
- References to types, functions, or methods not defined in any task
- A number a test expects that was reasoned rather than computed. Compute it
  from the real data while writing the plan and say where it came from
  ("seed: opening 12 + granted 14 = 26"), or write "measure it on the fixture
  and pin the measured value". A plausible guess is worse than no number,
  because it can be pinned.
- A count of user-visible results (warnings, rows, messages) taken from the
  code path the change touches. Trace it through every merge or dedupe step
  between that code and the screen the test reads — or assert the behaviour
  ("the dropped case now appears") instead of a total.
- "Delete the tests about X." Name each test by file and title, or state the
  rule that makes a test obsolete AND list the look-alikes to keep.

## Self-Review

After writing the complete plan, look at the spec with fresh eyes and check the plan against it. This is a checklist you run yourself — not a subagent dispatch.

**1. Spec coverage:** Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.

**2. Placeholder scan:** Search your plan for red flags — any of the patterns from the "No Placeholders" section above. Fix them.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

**4. Claims about existing code:** Every "reuse X", "X already handles that"
or "X is a pure function" names the check that proved it — X's real signature
and side effects (globals it writes, live state it reads), or the value read
off the real target in a browser. A blanket rule does not reach a place you
have not checked (a CSS `*` never matches a pseudo-element). For a plan
touching three or more modules also check — and hand the same four checks to
an independent reviewer of the plan, because the author shares the plan's
blind spots: import cycles the plan creates, every existing reader of a rule
it changes, helpers it assumes exist, and any internal id the screen would
print. A claim about a third-party platform (its privileges, defaults, limits,
ordering) is verified against the vendor's documentation, and cited, before
anyone reviews the design. A rule that parses or splits user-typed text is run
over the real stored examples of that field; a promised on-screen moment names
the guard or event that lets the screen change then. A promised "after"
figure — a size, a cost, a time saved — is estimated from the parts one
stated case must use under the plan's own safety condition (write the rule
that bounds it first), never from a typical case, and the plan names the
parts that are always used whole.

**5. Replacement code:** For each code block that REPLACES existing lines,
list the guards and early returns in the original and confirm each survives
or is dropped on purpose, with the reason.

**6. One owner per shared thing:** Where two writers touch one thing — an
attribute both a hand-written painter and the framework set, a CSS property a
new rule and an existing state rule both set — the plan names the owner, says
which existing rule the new one must beat, and says how that is pinned
(computed style in a real browser on an element wearing the state, or a
specificity check where a tie counts as a loss).

**7. Reversed rules:** If the plan reverses or relaxes an existing rule, it
lists the tests and comments that pin the OLD rule (search the old rule's
wording) with a disposition for each: rewrite, delete, or keep because still
true.

**8. Plans built from review findings:** Each finding's code site, its callers
and the tests that pin it were re-read. A finding names a symptom; a task
needs the write path and the existing pins its fix must not move. Findings
filed more than a week or two ago are re-checked on today's build first —
still there, gone, or cannot reproduce, with the evidence kept: later work
often fixes them in passing without closing them.

**9. Shared state in tests:** A plan-authored test that switches shared state
restores it, and a test over a collection first asserts the collection is not
empty — both otherwise pass while proving nothing.

**10. What the plan decided itself:** A backlog item or spec that offers "A
or B" is an unanswered question for the owner unless a recorded decision picks
one — having a good reason for one option does not make it yours. A default
listed as a "reading" is held against the decision's own words AND every
reading recorded beside it: if it narrows, widens or contradicts either, it is
a question, with a recommended answer and a stated until-answered default that
follows the owner's words. Name your own readings as readings, so the plan's
reviewer attacks them as targets rather than reading them as facts. A table
of the questions a step waits on names the plan file itself as a home of
each answer, updated in the same change that records it — or the next
session meets settled questions shown as open.

**11. Plans that reshape or re-read stored data:** Before the design, an
inventory of every reader AND writer of the record, with a verdict per site
(stays right / must change / unsure, and why). Per site also: what it RETURNS
or passes on and who consumes that (a writer, an identity comparison, an
editor); who reads whether the record merely EXISTS; each job that every
delete or rewrite loop's comments and tests say it does; and, for each writer,
its PRODUCTION caller — a control a person can press (a writer with none is a
test seam or dead code, never "the door"). A retired field is swept by the
FIELD's name, copies included (change images, frozen snapshots, exports), not
by who reads the live collection. Prefer the shape in which existing fields
keep their meaning and the new meaning is added beside them. Where a derived
view sits on a saved base, the base is defined as what the persistence layer
writes at the moment it writes — trace every effect that runs before the
writer and every cache written on navigation — and a test compares "right
after the act" with "after a reload", Undo and Redo included.

**12. "Like the existing X", and sketches:** A new thing that behaves "like X"
lists every place X is plugged in (search X's entry points) with, for each,
where the new one goes or why not — no blank cells. A phase that an earlier,
reviewed plan only sketched inherits none of that review: re-check its
premises with a fresh sweep of every mechanism it names before detailing it.
And before the design, compare the files each other open branch changes with
the files this plan will touch; for each overlap the plan says which version
it builds on, and in what order.

If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a spec requirement with no task, add the task.

## Execution Handoff

After saving the plan, offer execution choice:

**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent to build and test each task, request reviews where the plan marks them, then request a final review of the whole branch (D4054, D4082).

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?"**

**If Subagent-Driven chosen:**
- **REQUIRED SUB-SKILL:** Use subagent-driven-development
- Fresh implementer and tests per task + review of marked tasks + final whole-branch review (D4054, D4082)

**If Inline Execution chosen:**
- **REQUIRED SUB-SKILL:** Use executing-plans
- Batch execution with checkpoints for review
