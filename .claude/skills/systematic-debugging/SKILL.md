---
name: systematic-debugging
description: Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes
---

# Systematic Debugging

## Overview

**Core principle:** find the root cause before fixing. A fix aimed at the symptom leaves the fault in place and hides
it from the next person.

Finish Phase 1 before proposing a fix.

## When to Use

Use for ANY technical issue:
- Test failures
- Bugs in production
- Unexpected behavior
- Performance problems
- Build failures
- Integration issues

**Use this ESPECIALLY when:**
- Under time pressure (emergencies make guessing tempting)
- "Just one quick fix" seems obvious
- You've already tried multiple fixes
- Previous fix didn't work
- You don't fully understand the issue

**Don't skip when:**
- Issue seems simple (simple bugs have root causes too)
- You're in a hurry (rushing guarantees rework)
- Manager wants it fixed NOW (systematic is faster than thrashing)

## The Four Phases

You MUST complete each phase before proceeding to the next.

### Phase 1: Root Cause Investigation

**BEFORE attempting ANY fix:**

1. **Read Error Messages Carefully**
   - Don't skip past errors or warnings
   - They often contain the exact solution
   - Read stack traces completely
   - Note line numbers, file paths, error codes

2. **Reproduce Consistently**
   - Can you trigger it reliably?
   - What are the exact steps?
   - Does it happen every time?
   - If not reproducible → gather more data, don't guess
   - Run it several times and note WHERE it fails: the same spot every time
     is deterministic (it depends on accumulated state), not flaky
   - If it will not reproduce, stop re-running it. Instrument a PASSING run:
     log the state the failing check depends on at each step. The mechanism
     is present on every run; only the outcome varies
   - Can't run the failing device or browser at all? See
     `device-only-bugs.md`
   - A flash, a jump or a flicker lives in ONE painted frame, so a check made
     after a wait can never see it. Reproduce it by sampling inside the page on
     every animation frame; pin it with a `MutationObserver` armed before the
     action, measuring in its callback — it runs at the microtask checkpoint,
     before the next rendering opportunity — never after a timeout
   - An intermittent failure between two consecutive driver actions (type,
     then Tab) is an ORDER, not a speed. Name the two actors that race — an
     app timer or redraw, and the driver's next step (read the driver's own
     source for its step boundaries) — and force the suspect order: in one
     in-page task, or with a deliberate pause BETWEEN the two actions. A busy
     machine widens that gap; slowing the whole page slows both sides alike
     and reproduces nothing. Show which it is — the app never did it (mark
     the element, watch for its replacement) or the test looked too early —
     and prove the repair by running it WITH the pause that used to break it
   - A press, key or frame DURING an animation or scroll that will not
     reproduce is different: the app's motion, not the driver, carries the
     timing. Re-run it with the page's processor slowed (the browser's CPU
     throttling, at two or three rates) before calling it flaky or fixed;
     once it shows, pin the cause with a check that does not depend on pace
     (hit-test every element mid-animation), beside the end-to-end check run
     slowed

3. **Check Recent Changes**
   - What changed that could cause this?
   - Git diff, recent commits
   - New dependencies, config changes
   - Environmental differences:
     - A fresh clone or a CI checkout lacks your clone's local config and
       falls back to the machine's defaults (a linked worktree shares its
       repository's config, unless per-worktree config is switched on). Local
       green and a fresh checkout red: diff the checkouts' settings (line
       endings; `git config --show-origin --get-all <key>`) before the code,
       and rehearse the fix on a throwaway clone before paying for another
       slow pipeline run
     - A step that hangs after moving from your session to a service (or to
       another account) may be waiting on a person: a credential manager, an
       elevation prompt, a first-run question. With the CPU idle, the process
       tree's creation times (another account's command lines are hidden)
       show what started when the step began. A service can answer no prompt
       — make each one fail fast (for Git on Windows, both
       `GIT_TERMINAL_PROMPT=0` and `GCM_INTERACTIVE=never`) and switch off
       optional network look-ups
     - A browser test that fails only on one machine, by a consistent AMOUNT
       (N rows, N px) in both directions, is a layout shift, not timing: a
       transient element whose size depends on the environment (fonts,
       display scaling, scrollbar width) is moving the page under the
       pointer. Record geometry and DOM mutations per frame ON that machine,
       and re-measure the same surface locally at other widths — the other
       machine is often just another width. Measure the elements the failure
       depends on across a few widths BEFORE slowing anything (another
       system's wider letters wrap a bar at a width yours does not), run the
       test at the width where your layout matches, and add that width to the
       test so it fails on any machine. Where the app is what moves, fix the
       app; the test then passes unchanged
   - Did YOUR last change cause it? A symptom that appears right after a fix
     may be the fix's side effect on top of behaviour the app had on
     purpose — ask what the user expected before removing a deliberate rule.
     Settle "is this mine?" by setting the change aside and running the
     identical probe on the base revision: one run decides, reasoning does not
   - A cause someone else wrote down (a handoff, a review, an earlier chat)
     is a hypothesis: trust the symptom, re-measure the mechanism
   - A test that passes on one version and fails on another: run the test's
     own steps on BOTH, printing the same state after every step, and find
     the first step where the two runs part before suspecting any change. The
     first difference names the cause, and it is often upstream of the
     failing assertion — removing suspected changes one build at a time
     found nothing in three builds; one side-by-side run found it

4. **Gather Evidence in Multi-Component Systems**

   **WHEN system has multiple components (CI → build → signing, API → service → database):**

   **BEFORE proposing fixes, add diagnostic instrumentation:**
   ```
   For EACH component boundary:
     - Log what data enters component
     - Log what data exits component
     - Verify environment/config propagation
     - Check state at each layer

   Run once to gather evidence showing WHERE it breaks
   THEN analyze evidence to identify failing component
   THEN investigate that specific component
   ```

   **Example (multi-layer system):**
   ```bash
   # Layer 1: Workflow
   echo "=== Secrets available in workflow: ==="
   echo "IDENTITY: ${IDENTITY:+SET}${IDENTITY:-UNSET}"

   # Layer 2: Build script
   echo "=== Env vars in build script: ==="
   env | grep IDENTITY || echo "IDENTITY not in environment"

   # Layer 3: Signing script
   echo "=== Keychain state: ==="
   security list-keychains
   security find-identity -v

   # Layer 4: Actual signing
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   **This reveals:** Which layer fails (secrets → workflow ✓, workflow → build ✗)

   **Take instrumentation out by an exact edit of its own lines** (tag each
   with one unique marker and delete the tagged lines), never by restoring the
   file — a restore takes every uncommitted edit in that file with it. Or
   commit before instrumenting, so a restore can only take the instrumentation.

   **A failure only a remote CI machine shows:** instrument the one test
   with a cheap in-page event log, dumped only when it fails; record a trace
   for that single test, never a whole share — tracing slows every step and
   changes the timing it is chasing (seven unrelated tests timed out and the
   flake never showed). Such a failure often follows the machine: spread the
   repeats across several machines rather than many loops on one.

5. **Trace Data Flow**

   **WHEN error is deep in call stack:**

   See `root-cause-tracing.md` in this directory for the complete backward tracing technique.

   **Quick version:**
   - Where does bad value originate?
   - What called this with bad value?
   - Keep tracing up until you find the source
   - Fix at source, not at symptom

### Phase 2: Pattern Analysis

**Find the pattern before fixing:**

1. **Find Working Examples**
   - Locate similar working code in same codebase
   - What works that's similar to what's broken?
   - "This looks different" on screen: read the element's computed style and
     diff it against a neighbour that looks right, before theorising from
     the screenshot

2. **Compare Against References**
   - If implementing pattern, read reference implementation COMPLETELY
   - Don't skim - read every line
   - Understand the pattern fully before applying

3. **Identify Differences**
   - What's different between working and broken?
   - List every difference, however small
   - Don't assume "that can't matter"

4. **Understand Dependencies**
   - What other components does this need?
   - What settings, config, environment?
   - What assumptions does it make?

### Phase 3: Hypothesis and Testing

**Scientific method:**

1. **Form Single Hypothesis**
   - State clearly: "I think X is the root cause because Y"
   - Write it down
   - Be specific, not vague

2. **Test Minimally**
   - Make the SMALLEST possible change to test hypothesis
   - One variable at a time
   - Don't fix multiple things at once

3. **Verify Before Continuing**
   - Did it work? Yes → Phase 4
   - Didn't work? Take the change back and form a NEW hypothesis
   - A change you decided beforehand to take back, whatever it shows, is an
     experiment, not a fix. A change you mean to keep is a fix: do Phase 4, step 1
     before you make it (D4870). If the fault is still there after it, go to Phase 4,
     step 4 (the agent's reading of D4340)
   - DON'T add more fixes on top
   - An intermittent failure: a run of passes proves nothing until the old
     rate would almost surely have shown in it — at one failure in five, 8
     clean runs happen about one time in six; 21 are needed to be 99%
     sure. Before believing a story, record what the failing step actually
     did (the event's real target, the element's position at each moment)
     rather than reasoning from the code

4. **When You Don't Know**
   - Say "I don't understand X"
   - Don't pretend to know
   - Ask for help
   - Research more

### Phase 4: Implementation

**Fix the root cause, not the symptom:**

1. **Create Failing Test Case**
   - Simplest possible reproduction
   - Automated test if possible
   - One-off test script if no framework
   - MUST have before fixing
   - Use the `test-driven-development` skill for writing proper failing tests
   - A failure someone else reported (a walker, a reviewer): reproduce it in
     the RUNNING app first, by the reported gesture, and check the expectation
     is something the app promises — then write the test in the environment
     that can hold the failing state. A layout-less unit test can fabricate a
     state the product never reaches, and a fix for that state is dead code
     with a green tick
   - A filed finding is a sample of a defect, and its expected value a
     hypothesis. Reproduce exactly the case it names, matching its shape (one
     day or several, one kind or another); list the siblings that reach the
     same state by the same mechanism and add each as a red case — one that
     fails for a different cause is filed as its own item, not folded in.
     Where the fault is about a PREDICTION of an action (a count, a preview,
     a confirm button's promise, a dry run), the red test also performs the
     action and asserts that the prediction equals what it did — the filed
     "right answer" was wrong once the real action ran
   - For every bug, before any fix: open `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md`
     and do its step 1 (the nearby cases, their tests, known gaps; D4870). A case
     filed apart, as above, is a known gap: tell your human partner

2. **Implement Single Fix**
   - Address the root cause identified
   - The simplest complete fix, never the smallest change (D4870)
   - ONE change at a time
   - No "while I'm here" improvements
   - No bundled refactoring

3. **Verify Fix**
   - Test passes now?
   - No other tests broken?
   - Issue actually resolved?
   - Use the `verification-before-completion` skill before claiming success

4. **If the Fix Doesn't Work: Stop After One**
   - A fix has failed when a test, a reader or the walk finds the fault still
     there, or the fault comes back later (the agent's reading). Stop patching then (D4340): a second
     try on a cause nobody has found usually moves the fault
   - Gather the evidence. Re-run the finder's own script on the fixed build
     before trusting a new test: a test that takes another route (it scrolled
     the box to the centre first) can pass a fix that does not cure. Instrument
     the events — every pointer, focus and change event on the elements
     involved, with their values — rather than re-reasoning the cause
   - Hand it to a fresh Fable (after a Fable's redesign of this same fault, to the
     redesigners in step 5 instead, D4597, D4870), at high thinking, after one failed fix too (the
     agent's reading); extra when a reader called the design wrong, the job is very
     hard and high-risk, the last Fable's work came back thin or wrong, or the fault
     has returned after a different model took it on; never max (D4486): the symptom,
     how to reproduce it, what was tried and what the evidence shows. It finds
     the cause and redesigns; Opus builds the redesign
   - At that first hand-over enter the bug in `OUTSTANDING.md` [FAILED-FIX-TRIAL],
     unless ten are entered already, as that item says (D4870; the ten's limit is
     the agent's reading)
   - A helper that cannot start one stops and reports this evidence to the chat
     that started it

5. **What the Redesign Has to Question**

   **Signs that the design is wrong, not the line** — name any you saw in the hand-over:
   - Each fix reveals new shared state/coupling/problem in different place
   - Fixes require "massive refactoring" to implement
   - Each fix creates new symptoms elsewhere

   **Questions for the redesign:**
   - Is this pattern fundamentally sound?
   - Are we "sticking with it through sheer inertia"?
   - Should we refactor architecture vs. continue fixing symptoms?

   Anything new a person will see in the redesign goes to your human partner
   first, as a mock-up (D1625). If the same fault
   is still there or comes back after a Fable's redesign, a fresh Opus and a fresh Astra, both on extra thinking,
   each redesign it, blind to each other; the chat takes the better design and
   Opus builds it (D4597). On trial for the next ten bugs to reach Fable, a fresh
   Astra redesigns alone in the pair's place and a fresh Opus only checks its
   design: steps 2 to 4 of the trial's page (Phase 4, step 1; D4870). If that fails too, stop and tell them plainly what was
   tried and what you recommend.

   **On a device you cannot run, a second miss means the stand-in is wrong.** Say
   so to the pair (D4597), or on the trial to Astra and the Opus checking it (D4870). When the fix, the Fable's redesign and the one after it all pass a stand-in (an emulated phone, a
   model of its keyboard) and fail on the real device, stop before another round
   and put three options to your human partner: go back to the
   last build they called better; a guardrail that hides the symptom
   whatever the platform does; or a fresh model or reader — and say plainly
   that the stand-in has not predicted the device.

## Red Flags - STOP and Follow Process

If you catch yourself thinking:
- "Quick fix for now, investigate later"
- "Just try changing X and see if it works"
- "Add multiple changes, run tests"
- "Skip the test, I'll manually verify"
- "It's probably X, let me fix that"
- "I don't fully understand but this might work"
- "Pattern says X but I'll adapt it differently"
- "Here are the main problems: [lists fixes without investigation]"
- Proposing solutions before tracing data flow
- "That run must have been stale" (or "the fix works") about numbers that are
  identical before and after a change — either the change did nothing or the
  run never exercised it. Run the one check that tells them apart (the build
  time, the bundle actually served, a reused server) before saying either
- **"One more fix attempt" (when one has already failed)**
- **Each fix reveals new problem in different place**

**All but the last two mean: STOP. Return to Phase 1.** The last two mean a fix has already failed or the design is wrong: stop patching and go to Phase 4, step 4.

## your human partner's Signals You're Doing It Wrong

**Watch for these redirections:**
- "Is that not happening?" - You assumed without verifying
- "Will it show us...?" - You should have added evidence gathering
- "Stop guessing" - You're proposing fixes without understanding
- "Ultra-think this" - Question fundamentals, not just symptoms
- "We're stuck?" (frustrated) - Your approach isn't working

**When you see these:** STOP. Return to Phase 1.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Issue is simple, don't need process" | Simple issues have root causes too. Process is fast for simple bugs. |
| "Emergency, no time for process" | Systematic debugging is FASTER than guess-and-check thrashing. |
| "Just try this first, then investigate" | First fix sets the pattern. Do it right from the start. |
| "I'll write test after confirming fix works" | Untested fixes don't stick. Test first proves it. |
| "Multiple fixes at once saves time" | Can't isolate what worked. Causes new bugs. |
| "Reference too long, I'll adapt the pattern" | Partial understanding guarantees bugs. Read it completely. |
| "I see the problem, let me fix it" | Seeing symptoms ≠ understanding root cause. |
| "One more fix attempt" (after one has failed) | The cause is not known yet. Stop patching: Phase 4, steps 4 and 5, say who finds it and redesigns (D4340, D4597, D4870). |

## Quick Reference

| Phase | Key Activities | Success Criteria |
|-------|---------------|------------------|
| **1. Root Cause** | Read errors, reproduce, check changes, gather evidence | Understand WHAT and WHY |
| **2. Pattern** | Find working examples, compare | Identify differences |
| **3. Hypothesis** | Form theory, test minimally | Confirmed or new hypothesis |
| **4. Implementation** | Create test, fix, verify | Bug resolved, tests pass |

## When Process Reveals "No Root Cause"

If systematic investigation reveals issue is truly environmental, timing-dependent, or external:

1. You've completed the process
2. Document what you investigated
3. Implement appropriate handling (retry, timeout, error message)
4. Add monitoring/logging for future investigation

**But:** 95% of "no root cause" cases are incomplete investigation.

**"Flaky" is a hypothesis, never a diagnosis.** Never paper over an
uninvestigated flaky TEST or check with a retry or a longer timeout — that
hides the mechanism. The handling above (a bounded retry, monitoring) is for a
genuinely external condition in the product itself, once the investigation has
proven one. For a flaky check, ask first:
- What does the check assert that the system does not promise? A background
  loop, a timer or a deferred write racing the assertion makes the outcome
  depend on how fast the runner is.
- What leaked between runs? A server a failed run never stopped holds its
  port and fails the next run; the pile-up looks random.
- Did it start right after a timing change? Then it is that change's bug
  announcing itself.
- Is the asserted state permanent, or one the system passes through and
  leaves? A poll after the event can miss a transient on a slow machine. Delay
  the check on purpose (a pause before the assertion): if it then fails every
  time, take the reading at the event itself (an observer armed in the same
  task as the action) — waiting longer only hides it.
- Could a USER leave the same state behind? A test failing on what an earlier
  test left (a component that is never unmounted keeps per-window state) is
  evidence about state lifetime: if a user can reach the same carry-over —
  reopen, navigate, sign in again — it is a product bug. Reproduce it as its
  own test; don't add test cleanup.
- Can a person at ordinary pace reach the failing outcome? Then it is a
  product bug, however "load-sensitive" it looks — see
  `condition-based-waiting.md` §Before You Pace or Settle a Test.

A failure that moves between runs, lies outside your change and passes on its
own is a hypothesis that it is not yours — not an exoneration: your change
can leak a timer, a global or a server into whichever test runs next. Compare
the same run on the code before your change (or CI), and name the mechanism,
before calling it unrelated. Either way, record it — it is still a defect.

## Supporting Techniques

These techniques are part of systematic debugging and available in this directory:

- **`root-cause-tracing.md`** - Trace bugs backward through call stack to find original trigger
- **`defense-in-depth.md`** - Add validation at multiple layers after finding root cause
- **`condition-based-waiting.md`** - Replace arbitrary timeouts with condition polling
- **`device-only-bugs.md`** - Bugs you cannot reproduce here: phone-only, or seen only in a recording

**Performance problems:** name no cause before measuring. This project's
method and its measured dead ends are in `raptor-port/docs/performance.md`
("measure first", "Dead ends") — read them before proposing a fix.
