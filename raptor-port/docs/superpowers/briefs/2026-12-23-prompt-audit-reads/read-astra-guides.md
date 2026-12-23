READ-537-GUIDES

“You are a fresh, blind reader” … “PASS / PASS WITH FIXES / CHANGE NEEDED.”

Read the exported copy independently. The current handoffs were withheld. No other reader’s report was consulted.

## Findings

Paths below are relative to `.claude/skills/` unless otherwise stated.

**1. The final review can give a failed fix another attempt.**  
`subagent-driven-development/SKILL.md:488–498` — “dispatch ONE fix subagent”; diagram lines 80, 117–118. A fault fixed during a task returns at final review, or the final reader rejects the design. Both paths send it for another patch before Fable. Conversely, a new fault introduced by the final fix can go straight to Fable without its first fix. The diagram also leads directly to a clean finish after adjudication. Breaks D4340, item 3.

Replace the final-review instructions and diagram’s final decision with:

> Classify each finding using its full history. A rejected design or a failed or returning fix goes straight to fresh Fable. Otherwise batch first fixes in one dispatch. Fresh Opus builds each redesign. Re-review every changed batch. Treat new breakage as a new finding. Apply the breaker before another dispatch. Stop on unresolved load-bearing findings. Finish only when clear or explicitly parked.

**2. The final re-review prompt forbids required testing.**  
`subagent-driven-development/re-review-prompt.md:69–72` — “Run a test only when reading the code raises a specific doubt”. The changed model instructions now explicitly send the job’s required readers through this template. Astra can therefore skip the affected suites even on a saved-data fix. D4341 requires every affected test.

Replace with:

> For a task re-review, run focused tests where the evidence leaves doubt. For a final code re-review, follow D4341. Each Astra runs every test in the affected areas. Keep the code read scoped to the fix.

**3. A restart can bypass the breaker.**  
`subagent-driven-development/SKILL.md:142–144,426–433` — “resume the loop at the next round”. The recorded round totals do not distinguish a failed redesign from an ordinary first fix. After interruption, a failed redesign can receive another patch. The uninterrupted diagram itself is bounded at five rounds. Item 3, D4340.

Replace the restart instruction and ledger format with:

> Record each finding’s identity, first fix, redesign if any, re-review verdict and next permitted action. On resuming, apply the breaker and the one-fix rule to those records before dispatching anything.

**4. An implementer can keep retrying outside the loop.**  
`subagent-driven-development/SKILL.md:270,277–281` — “If … a test fails, resume the implementer”; `implementer-prompt.md:119–124` — “Fix them, re-run the tests”. An unmarked task’s attempted bug fix still fails its reproducing test. It can be resumed repeatedly without reaching the review loop. D4340, item 3.

Add to both instructions:

> If a test still reproduces the fault after its first attempted fix, stop and report the evidence. The controller sends it to fresh Fable before any further implementation, even on an unmarked task.

**5. Debugging gives conflicting restart instructions.**  
`systematic-debugging/SKILL.md:235–236,347–349` — “an experiment … is not a failed fix”; “ALL of these mean: STOP. Return to Phase 1.” An agent can undo an attempted correction, call it an experiment and try another. The red flags also send the same failed fix to two phases. D4340, item 3.

Replace with:

> A diagnostic experiment only gathers evidence. An attempted correction that leaves the fault counts as a failed fix even if reverted. After one failed fix or a reader’s design objection, go directly to Phase 4 step 4. After a failed redesign, stop under step 5. Otherwise return to Phase 1.

**6. Design approval and written planning still disagree.**  
`raptor-port/CLAUDE.md:39`, `raptor-port/docs/guide-full.md:182–188` — “only when the shape is genuinely unsettled”; `brainstorming/SKILL.md:37–40,65–73,139–149` — “The terminal state is invoking writing-plans.”

A large, settled list can bypass approval. A small clarification can force a committed specification and plan regardless of risk. A small clear button correctly requires a drawing, but the diagram omits changes to existing visuals. D4390, D541, D1625.

Replace the conflicting routes with:

> Big or unclear jobs require design approval first. Small, clear jobs proceed directly. Draw and show every new visible element and every visual change before building. Apply the project’s risk rules independently for written specifications, plans and required reads. Invoke writing-plans only when a plan is due.

**7. Declining the companion can cancel mandatory pictures.**  
`brainstorming/SKILL.md:158` — “If they decline, continue text-only”. An owner declining a browser tab can receive layout choices without pictures. D853, item 5.

Replace with:

> If declined, continue without the companion. Send the required marked pictures directly with each interface question or proposal.

**8. The test-first checklist cannot accept the approved recovery.**  
`test-driven-development/SKILL.md:248,306,334–338` — “Start Over”, “before implementing”, “failed first”. A recovered test demonstrably fails without the retained change, yet the agent cannot tick the checklist honestly. D4391, item 12.

Replace those instructions with:

> Write tests first. If code came first, retain it and demonstrate each test’s expected failure without the change, then restore it and verify the pass.

The detailed failure-proof procedure remains sound.

**9. Working-copy shortcuts contradict the new instructions.**  
`using-git-worktrees/SKILL.md:102–103,119–120,142–146` — “is a real folder”, “Use `.worktrees/`”. A fresh copy may have no packages folder. The table also directs agents elsewhere, and several targeted files together still require booking. Item 11, D3373, D3994.

Replace with:

> Create manual copies under `D:/raptor-work/<chat>/`. In `raptor-port/`, an absent packages folder is fine. Never install through a link. Use `npm run pc -- ci`. Follow shipping’s booking rules for every test run, including several targeted files together.

**10. The execution routes still disagree.**  
`executing-plans/SKILL.md:3` — “separate session”; `subagent-driven-development/SKILL.md:21–40` — “no - tightly coupled” leads to manual execution. A saved plan with dependent tasks can bypass the chosen execution guide. D4390, item 6.

Replace both descriptions and selection chart with:

> Several large independent tasks use fresh helpers. Otherwise execute the plan in this chat, retaining its marked reviews and final review.

**11. An announcement survives.**  
`subagent-driven-development/SKILL.md:527` — “I'm using Subagent-Driven Development”. A copied example announces the guide. D4391.

Replace with “I’ll start with the installation task and check it before moving on.”

## Sound within the changed scope

- `AGENTS.md` — corrected preview route.
- `overnight/SKILL.md` — walker assignments and 99% stop.
- `writing-plans/SKILL.md` — execution choice and explanation.
- `task-observer/SHORT-FORM.md` — pending notes retained.
- `task-observer/SKILL.md` — matching timing, empty markers removed.
- `TASK-OBSERVER-VENDORED.md` — accurately records the change.
- `impeccable/SKILL.md` — completion and verification retained.
- `IMPECCABLE-VENDORED.md` — refresh reminder retained.
- `receiving-code-review/SKILL.md` — verification before acceptance retained.
- `session-handoff/SKILL.md` — underlying lessons retained.
- `subagent-driven-development/task-reviewer-prompt.md` — explicit model and thinking selection.
- `raptor-port/docs/bug-check-order.md` — temporary walker substitution and sign-off preserved.

Rulings: none this session.

Not checked: private instructions, private memory edit, live trial count or actual execution. No files changed.

CHANGE NEEDED