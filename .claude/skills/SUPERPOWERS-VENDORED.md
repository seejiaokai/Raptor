# Vendored: obra/superpowers

The 14 skill directories beside this file — everything except `session-handoff`,
which is ours — come from [obra/superpowers](https://github.com/obra/superpowers)
**v6.2.0**, MIT licensed (`SUPERPOWERS-LICENSE`, © 2025 Jesse Vincent).

## Why vendored rather than installed

Superpowers is a plugin marketplace, and a plugin install lives in
`~/.claude/plugins` on the machine that ran `/plugin marketplace add`. Claude
Code web sessions get a fresh container with only this repo cloned into it, so a
locally-installed plugin is never present. Repo-level skills ship with the clone,
which is why `session-handoff` has always worked in web sessions and superpowers
did not.

## What changed from upstream

1. **Cross-references de-namespaced.** Upstream skills call each other as
   `superpowers:test-driven-development`; a repo-level skill is invoked by its
   bare name, so the `superpowers:` prefix was stripped from all 26 references.
   Beyond that, the skill bodies were upstream's until change 3.
2. **The SessionStart hook is vendored but NOT wired in.** Upstream ships a hook
   that injects the whole `using-superpowers` skill into every session as
   `<EXTREMELY_IMPORTANT>` context. The adapted script is at
   `.claude/hooks/superpowers-session-start.sh` with enabling instructions in its
   header. Nothing in `.claude/settings.json` references it.

   Without the hook the skills still work normally — the Skill tool matches them
   on their descriptions. The hook only makes `using-superpowers` unconditional,
   at a cost of ~8K of context on every session start in this repo.
3. **Local lessons from the skill review of 23 Sep 26** (owner-approved;
   `.claude/skills/TASK-OBSERVER-VENDORED.md` §Reviews in this repo says why
   lessons land in skills). An upstream refresh overwrites these — re-apply
   them (see Updating). `git log -p -- .claude/skills/<skill>` shows each one.

   | Skill | What was added |
   |---|---|
   | `verification-before-completion` | seven rows in Common Failures; the "long check runs" pattern (bash + PowerShell); new `browser-checks.md` |
   | `systematic-debugging` | reproduce / recent-change / working-example lines; the "flaky is a hypothesis" block; new `device-only-bugs.md`; pointer to `raptor-port/docs/performance.md` |
   | `test-driven-development` | Verify RED/GREEN additions (green-before-implementation, reverting only the fix, races, shared fixtures, deliberate behaviour changes); `writing-good-tests.md` additions |
   | `writing-plans` | plan-file check, per-task browser check, `Model:` line, standing orders, three No-Placeholders items, self-review checks 4-9 (4 hands its checks to an independent plan reviewer) |
   | `subagent-driven-development` | pre-flight items, brief contents, machine rules, safe parallelism, DONE_WITH_CONCERNS (incl. settling a disputed number), decisions-vs-premises in the text AND the flowchart, minors ride an open round, FIX_BASE after interleaved commits, ledger/turn-boundary/stop lines, pre-final-review deviation list; `implementer-prompt.md`, `task-reviewer-prompt.md`, `re-review-prompt.md` (optional minors, FIX_BASE); `scripts/task-brief` prepends the plan's shared header |
   | `dispatching-parallel-agents` | three Common Mistakes pairs; "When Agents Share the Working Tree or the Machine" |
   | `brainstorming` | visual-first layout rounds; enumerate "every"; layered-rule decision table; trap hunt; search stylesheet comments for a device; reversed rules list their old pins; the offer-as-an-answer exception; mocks drawn on the real app (local/preview build, never production) |
   | `requesting-code-review` | line-ending check before review; `code-reviewer.md` "Shared state and data" checklist + one Testing item |
   | `receiving-code-review` | finding / diagnosis / fix as three claims; two-of-a-kind; "can't happen" needs proof |
   | `executing-plans` | premise check before building (`git status -sb`, merged/behind); deviation list before review |
   | `using-git-worktrees` | the symlinked-dependencies staging trap (`--summary` check, ignore without trailing slash); a spare copy's own packages, never a link (D4333) |
4. **Local lessons from the skill review of 24 Sep 26** (owner-approved, D146; the same rules as change 3 — an
   upstream refresh overwrites these, re-apply them).

   | Skill | What was added |
   |---|---|
   | `systematic-debugging` | Phase 1: a one-frame defect (sample per frame, pin with a `MutationObserver`); two "environmental differences" (a fresh checkout's defaults, a service that cannot answer a prompt); Red Flags: identical before/after numbers; the flaky questions: a test's leftovers as the product's bug, human pace; `condition-based-waiting.md`: "Before You Pace or Settle a Test" (human pace first, reproduce the CI's slowness) and two Common Mistakes (waiting on a proxy, reading what is not there yet) |
   | `test-driven-development` | Verify RED: the second cure in a scenario; read the red (premises, ids not counts); a flash or a jump; failure paths injected at the call |
   | `verification-before-completion` | three Common Failures rows (a clean verdict's scope, "removed everywhere", green elsewhere); a "long check runs" line (a gate chained into a commit); `browser-checks.md`: line positions not rects, measuring across a mode switch |
   | `writing-plans` | Task Right-Sizing: a migration of shared records starts with its checks |

5. **Local lessons from the skill review of 13 Oct 26** (owner-approved, D811; the same rules as changes 3 and 4 — an
   upstream refresh overwrites these, re-apply them). The drafts were read by one fresh Opus reader (D810).

   | Skill | What was added |
   |---|---|
   | `test-driven-development` | Verify RED: set the fix aside with a copy, not the stash; "red is an observation of each assertion"; a test selected by name; an assertion of absence; the pair for a state-comparison fault; a finding from a device-specific walk. GREEN: a fix guarded on a flag; a guard that suppresses input. Verify GREEN: "which other tests?"; a replaced control and removed data. `writing-good-tests.md`: the absolute table beside a parity test; three more stand-ins; reaching past the door; four fixture rules |
   | `verification-before-completion` | six Common Failures rows (a silent typecheck, a background run, edits that landed, an audit script's count, a mechanical rewrite, a deferred check); `browser-checks.md`: proving a reused server, an unused scratch name, a control that acts on release, a dragged clone, a landing judged at rest, class names on a wide ancestor and in a global stylesheet |
   | `systematic-debugging` | Phase 1: an order between two driver actions; a failure by a consistent amount; the identical probe on the base revision. Phase 4: reproduce a reported failure in the running app first |
   | `writing-plans` | a step that crosses a privacy boundary; Self-Review 4 (platform claims, text rules, promised moments); new checks 10 (what the plan decided itself), 11 (plans that reshape stored data), 12 ("like the existing X", and sketches) |
   | `receiving-code-review` | a batch of claims from a read that ran nothing; "Before applying a reviewer's fix"; every branch of a "can't happen" |
   | `dispatching-parallel-agents` | where the report lives and how the agent ends; each helper's scratch sub-folder; stage by explicit path; "A Brief That Worked: Old Tests Re-Expressed After a Rule Change" |
   | `executing-plans` | "each of these N sites" is a pointer; a branch that merged in another open branch |
   | `brainstorming` | a pointer to the new reference `mockups-on-the-real-app.md` (the method, the traps of injecting into a live page, judging the proposal, showing it) |

6. **Local lessons from the skill review of 27 Oct 26** (his approval to come; the drafts read by one fresh Opus
   reader, D1414; the same rules as changes 3 to 5 — an upstream refresh overwrites these, re-apply them).

   | Skill | What was added |
   |---|---|
   | `systematic-debugging` | Phase 1: two versions side by side, step by step; a failure only a CI machine shows. Phase 4: a filed finding is a sample and its expected value a hypothesis; re-run the finder's script, instrument before a second guess; two misses on a device. Flaky: a transient state. `device-only-bugs.md`: the frame cap before "smoother"; the project's frame tool |
   | `test-driven-development` | Verify RED: a case picked from what is on screen. Verify GREEN: other tests found by how tests reach the thing. `writing-good-tests.md`: a stand-in's numbers come from the real thing |
   | `verification-before-completion` | the push row reads the remote back; two rows (a summary list rewritten, a merge's conflicts); `browser-checks.md`: an edge-anchored element on a phone; an exclusion that changes a rule's weight |
   | `brainstorming` | `mockups-on-the-real-app.md`: the picture a ruling was made from; marks drawn on the element; from the picture to the build; five traps; choosing the state, one data set, a quantity measured, a detector's copy; captions from what was measured; four lines on showing it |

7. **Local lessons from the skill review of 10 Nov 26** (his approval to come; the drafts read by Astra and a fresh,
   blind Opus reader, each blind to the other, D1761, D1770; the same rules as changes 3 to 6).

   | Skill | What was added |
   |---|---|
   | `writing-plans` | Task Right-Sizing: a task of more than one session lists each slice and its clean stop; Self-Review 4: a promised saving estimated from the parts a stated case must use; 8: old findings re-checked on today's build first; 10: a table of open questions is a home of each answer |
   | `brainstorming` | `mockups-on-the-real-app.md`: his picture's device answered on; the "today" premise asserted on screen, for every role, a code-filed fault reproduced, a safety-net message reached through a real refusal; hide, never remove, a part the app drew; a mark that moves nothing and is not clipped; the recorder beside the script, a computed place said in words; four traps (code sent into the page, a panel covering live parts, a restyled element's leftovers, a CSS fix drawn in the real rule); a colour read on the drawn part; a drawn event's result asserted to fire; reusing an older drawing; width changes drawn at the narrow end; a question about feel, and animations frame by frame; the approved pictures kept as files |
   | `test-driven-development` | RED: a committed fix proved red by taking back only its own diff, restored in a trap, red and green in one lock turn; a date-windowed list's row among a case's premises; a change behind a guard the test environment trips (sizes and features supplied, the framework's warnings fail it); a frame-sampled loop given a frame per position; GREEN: a new flag's every caller listed, aliases included; `writing-good-tests.md`: a reload that re-bases the change comparison, the baseline put back level in shared set-up |
   | `systematic-debugging` | Phase 1: a press during an animation re-run with the processor slowed, the cause pinned pace-free; a CI-only layout failure measured across widths before slowing anything, the width added to the test; instrumentation taken out by an exact edit, never a file restore; Phase 3: how many passes an intermittent failure needs, and recording what the failing step did |
   | `receiving-code-review` | two reviewers agreeing on a finding but not its fix — the fix settled before the fixer starts; a "decided from one source" finding treated as a family, a case per sibling state, a name filter for a long suite |
   | `dispatching-parallel-agents` | shared vocabulary (one type per shared record, an owner per movable helper) decided before the fan-out; a helper that shares the checkout never moves it (no checkout, switch, stash or detach — it reads by `git show <commit>:<path>`) |

8. **Local lessons from the skill review of 20 Nov 26** (his rounds approved, D2230; the drafts read by Astra and a
   fresh, blind Opus reader, each blind to the other, D1761, D1770, and approved as fixed, D2231; the same rules as
   changes 3 to 7).

   | Skill | What was added |
   |---|---|
   | `brainstorming` | "Working in existing codebases": before a new record, list or screen, how the product enters the same fact today. `mockups-on-the-real-app.md`: the phone at his iPhone's size, never typed by hand; a shared edge measured against the neighbour's first letter; a tag laid on the page where the element cannot hold one; a tag shows a number he answers by or "New"; a drawing brief gives purpose and ruled words, shape read from the app; a drawing script's one home; a pure-style proposal drawn with the exact rule in the place it will take; a moved rule asserted painted in the build; an older drawing's words checked against later rulings; a scroll-reached state checked per device; a check's output row staged and read back; several parties' views keep whose view |
   | `test-driven-development` | Verify RED "Read the red": a premise asserted, never behind an `if`; a fixture read back through the app's own loader; a failing control sends you to the fixture first, then to the code. GREEN "Which other tests?": the whole-output tests of a builder whose output changed. Verify GREEN: a new or changed test file passes the pipeline's own type check, confirmed to include it, or is named not type-checked |
   | `subagent-driven-development` | "What rides along": each finding stated as the case, the wrong and the right result, a mechanism only a suggestion |

9. **Local change of 15 Dec 26** (his D4054 and D4082; the drafts written by Astra under D4037 and read by a
   fresh, blind Opus reader and a fresh Astra session, each blind to the other; the same rules as changes 3 to 8).

   | Skill | What changed |
   |---|---|
   | `writing-plans` | Each task says whether it gets a review during the build and briefly why — hard to undo, later tasks build on it, or neither. The task template and execution offer follow that rule. |
   | `subagent-driven-development` | The implementer tests every task. Only marked tasks go through task review and its fix loop. The diagram, report handling, ledger and worked example follow the plan's decision. The final whole-branch review stays. |
   | `requesting-code-review` | The mandatory task review and its example follow the plan's marks, in either execution route; the example's fix ends in a clean re-review. The major-feature and pre-merge reviews stay. |
   | `executing-plans` | Step 2: a task the plan marks gets a code review, and its findings fixed, before the next task. |
   | `using-superpowers` | `references/codex-tools.md` closes an implementer when its task is recorded complete, keeping it available through any required review and fix loop. |
   | `writing-skills` | `persuasion-principles.md` uses a marked task in its example of an immediate review. |

10. **Local changes of 16 Dec 26 (draft, D4170).** Reapply both on refresh.
    - `executing-plans` Step 1 catches missing review marks before work starts (D4054, D4082).
    - `brainstorming/mockups-on-the-real-app.md` checks the original state, matched pictures, live values,
      marks, cleanup, publication and final wording.

11. **Local changes of 23 Dec 26, the instruction audit** (his "Yes to all"; D4390, D4391; the list, his words and the
    drafts: `raptor-port/docs/superpowers/plans/2026-12-23-prompt-audit-fixes.md`). Reapply on refresh.

    | Skill | What changed |
    |---|---|
    | `brainstorming` | Approval of a design first only for a big or unclear job; the description, the gate, "Too Simple", the checklist and the diagram follow. Questions in small rounds. The project's paths |
    | `writing-plans` | The chat chooses how the plan is built and says why; no announcement; the project's paths |
    | `subagent-driven-development` | Model Selection follows Model C. One fix for a finding, then a fresh Fable and a redesign, then a simpler way offered to your human partner and, on their no, a fresh Astra, a fresh Opus checking (D4856), in the loop, the diagram and the final review. Short updates. Ends at the shipping rules. Its three prompt files follow |
    | `systematic-debugging` | Stops after one failed fix; steps 4 and 5, the Red Flags and the excuses follow. Said calmly |
    | `executing-plans` | When to use helpers instead; stops after one failed fix; ends at the shipping rules; no announcements |
    | `test-driven-development` | Code written before its test is kept and the test seen to fail without it. Said calmly |
    | `verification-before-completion`, `receiving-code-review` | The same rules said calmly, each with its reason |
    | `using-git-worktrees` | The project's folder for copies, packages in `raptor-port/`, no unbooked full test run, no announcement |

12. **Local change of 23 Dec 26, his PC's one door** (D4430; two blind readers of the guides asked for it), as changed on 31 Dec 26 (D4851, D4854). Reapply on refresh.
    - `using-git-worktrees` Step 3, `subagent-driven-development/SKILL.md` (machine rules) and its `implementer-prompt.md`, and
      `dispatching-parallel-agents` (machine resources): of the unit test files it touched a helper runs a single short one on his PC;
      several, or a slow one, go as one send to GitHub, by the exact line in its order, or to its host's list where it cannot push; the full suite is GitHub's run,
      and his PC refuses it without a true reason. `re-review-prompt.md` (the final reader's hand-back) and the dispatching guide's
      worked brief say the same.
    - `systematic-debugging/find-polluter.sh` keeps a slow test on his PC (`PC_ONE_FILE=private`) and stops, in the PC's own
      words and with its code, at a test the PC did not run, never calling it clean.

13. **Local change of 28 Dec 26, what a start says of itself** (D4643). Reapply on refresh: the first line `Not a walk: …` in the prompts of `brainstorming`
    (spec reader), `writing-plans` (plan reader, and the sentence above its prompt), `requesting-code-review`, `subagent-driven-development` (implementer, task
    reader, re-review) and the examples of `dispatching-parallel-agents`.

14. **Local change of 31 Dec 26, the order after a failed fix** (D4856). Reapply on refresh.
    `systematic-debugging`: Phase 3 step 3, Phase 4 steps 1, 2, 4 and 5, and the excuses.
    `subagent-driven-development`: Model Selection, the table, the first mark, the Fable step, "Before any bug fix, and the count",
    "The Astra step" and `implementer-prompt.md`. `test-driven-development`: Verify GREEN. Each points to
    `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md`, never a copy of it.

    **Where to read changes 3–8.** Open the local checks below for the task in hand. Project rulings and
    the current method win over upstream instructions on readers, checks, approvals and commits.

    | When | Open in this folder |
    |---|---|
    | Design | brainstorming, Working in existing codebases and design checks. For pictures use its mockups-on-the-real-app.md. |
    | Plan | writing-plans, Task Right-Sizing and Self-Review. Check sources and decisions the plan made itself. |
    | Start | executing-plans Step 1. For a new copy also using-git-worktrees Step 2 on its own packages and older links. |
    | Delegate | dispatching-parallel-agents, Common Mistakes and sharing a machine. For builders also subagent-driven-development on preflight, briefs, concerns and fixes. |
    | Test | test-driven-development, Verify RED and Verify GREEN, plus writing-good-tests.md for fixtures and substitutes. Verify that the pipeline type-checks changed tests or name the gap. |
    | Diagnose | systematic-debugging, Phases 1, 3 and 4 and flaky tests. For timing or device issues see condition-based-waiting.md or device-only-bugs.md. |
    | Review | requesting-code-review on line endings and code-reviewer.md on shared data and testing. On return, receiving-code-review on separate claims and sibling cases. |
    | Finish | verification-before-completion, Common Failures and long runs. For browser evidence also browser-checks.md. |

## Updating

There is no auto-update. Re-clone upstream, copy `skills/` over, and re-apply
change 1 — then changes 3 to 14, each as it says: `cp -a` overwrites every edited file (and keeps
the added reference files), so diff each skill and prompt that changes 3 to 14 name
against the pre-refresh commit and carry the local lines forward:

```sh
git clone --depth 1 https://github.com/obra/superpowers.git /tmp/sp
cp -a /tmp/sp/skills/. .claude/skills/
cd .claude/skills
NAMES=$(ls -d */ | tr -d '/' | grep -v session-handoff | paste -sd'|')
grep -rlEZ "superpowers:($NAMES)" . | xargs -0 sed -i -E "s/superpowers:($NAMES)/\1/g"
```

Check upstream's release notes before taking a new version: several of these
skills carry deliberately aggressive trigger descriptions (upstream's `brainstorming`
says "You MUST use this before any creative work"; ours no longer does, change 11),
so a version bump can change how often they fire.

## Overlap with what this repo and Claude Code already have

Not conflicts, but know they coexist:

| superpowers skill | already covered by |
|---|---|
| `using-git-worktrees` | the Agent tool's `isolation: "worktree"` |
| `dispatching-parallel-agents` | the Agent tool and Workflow |
| `requesting-code-review` | `/code-review`, `/security-review` |
| `verification-before-completion` | `CLAUDE.md` §Build & verify — **that one wins**, it names this repo's five actual gates |
