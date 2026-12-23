READ-537-GUIDES
First line of the brief: "BRIEF-START-537-GUIDES"; last: "BRIEF-END-537-GUIDES".

Paths are under `.claude/skills/` unless given in full. Findings are from reading and tracing the text. Nothing was tried on a live job.

## Findings, most serious first

**1. Subagent guide, final review: a design called wrong still gets a patch first.**
- **Text:** "If the final whole-branch review returns findings, dispatch ONE fix subagent with the complete findings list".
- **Wrong act:** the final reader says the design is wrong, and the agent patches before calling Fable. The task loop goes straight to Fable. Breakage caused by the fix wave also has no route, because only findings "still open" reach Fable.
- **Breaks:** D4340, item 3.
- **Replace that sentence's opening with:** "If the final whole-branch review calls the design itself wrong, go straight to the Fable step below. For other findings, dispatch ONE fix subagent with the complete findings list".
- **Replace** "A finding still open after that re-review has had its one fix: a fresh Fable" **with** "If a finding is still open after that re-review, or the fix wave broke something Critical or Important, a fresh Fable gets both and".
- **Then** "finds the cause and redesigns" follows unchanged. Match the diagram's "Final findings?" label.

**2. Subagent guide, the ledger cannot say which step is due after a compaction.**
- **Text:** "`Task <N>: fix round <R>/5 (<X> addressed, <Y> open — <finding one-liners>; …)`". Setup says to resume "at the next round".
- **Wrong act:** the next step now depends on whether each finding has had its fix or its redesign, and the line records neither. A resumed chat can patch twice, or call a second Fable instead of stopping.
- **Breaks:** D4340.
- **Replace with:** "`Task <N>: fix round <R>/5 (<patch | redesign>; <X> addressed, <Y> open — <finding one-liners, each marked new | fix used | redesign used>; commits <a7>..<b7>)`".

**3. Subagent guide, the breaker denies new breakage its one fix.**
- **Text:** "Stop dispatching when a finding is still open after its redesign was built and re-reviewed". This contradicts "New breakage in a fix diff is a new finding, with one fix of its own".
- **Wrong act:** the redesign leaves A open and creates C. Prose and diagram both adjudicate every open finding, so C can be parked without ever being fixed.
- **Replace with:** "Stop dispatching on a finding still open after its redesign was built and re-reviewed; new breakage beside it still gets its one fix first, within the five rounds. Stop altogether when the task has used five rounds."
- **Diagram:** change the "yes" test to "Every open finding already redesigned, or 5 rounds used?", and make the Fable test skip findings already redesigned.
- **Also:** after a redesign, "resume the original implementer" picks a helper who never saw it. Say "resume the implementer that last built this task".

**Loop trace otherwise:** nothing loops for ever (five rounds is a hard cap), and every fix or redesign gets a re-review.

**4. New-working-copy guide, Step 3: allows an unbooked heavy check.**
- **Text:** "Run only the test files for the code you are about to change. The full suite is GitHub's run, or goes through the booking command".
- **Wrong act:** the agent runs several test files together, unbooked. `shipping.md` §The checks counts "several test files together" as heavy.
- **Breaks:** item 11.
- **Replace with:** "Run the one unit test file closest to the code you are about to change. Several test files together, or the full suite, are heavy checks: they go to GitHub, or through the booking command on his PC (`raptor-port/docs/shipping-steps.md` §The checks)."

**5. Same guide, Step 2: the install is not pointed to booking, and the check fails on a new copy.**
- **Text:** "Install there only after checking that `raptor-port/node_modules` is a real folder".
- **Wrong act:** a new copy has no such folder, so read literally the agent may not install. If it does, it runs a bare install, though an install takes a booked place.
- **Breaks:** item 11.
- **Replace with:** "If `raptor-port/node_modules` is a link to another checkout's, remove only the link first (D4121). Then install from `raptor-port/` with `npm run pc -- ci`, which books its place (`raptor-port/docs/shipping-steps.md` §The checks)."

**6. Debugging guide, Red Flags: two opposite orders for one case.**
- **Text:** the list holds "One more fix attempt (when one has already failed)", then says "ALL of these mean: STOP. Return to Phase 1." The next line sends the same case to Phase 4, step 4.
- **Wrong act:** the agent returns to Phase 1 and makes a second fix itself.
- **Breaks:** D4340.
- **Replace both closing lines with:** "**All but the last two mean: STOP. Return to Phase 1. The last two mean a fix has already failed: stop patching and go to Phase 4, step 4.**"

**7. Debugging guide, Phase 3 step 3: the exemption can swallow the rule.**
- **Text:** "An experiment that only tests a hypothesis, and is taken back, is not a failed fix".
- **Wrong act:** the agent tries fix after fix, takes each back and calls each an experiment. Phase 4 calls the same result ("a test… finds the fault still there") a failed fix.
- **Replace with:** "A change you decided beforehand to take back whatever it shows is an experiment, not a fix. A change you meant to keep is a fix: if the fault is still there, go to Phase 4, step 4".

**8. Test-first guide: two leftovers contradict keeping the code.**
- **Text:** the heading "Red Flags - STOP and Start Over", and the checklist line "Watched each test fail before implementing", now followed by "Finish any box you can't tick".
- **Wrong act:** when code came first, that box can never be ticked. The only literal way out is to start over, which item 12 removed.
- **Breaks:** D4391.
- **Replace with:** "## Red Flags - Prove the Test First" and "- [ ] Watched each test fail without the code it covers".
- **Otherwise:** the test is still certain to be seen failing. The Iron Law, Verify RED and Final Rule all require it.

**9. Brainstorming and `raptor-port/CLAUDE.md`: each defers to the other on specs and plans.**
- **Text:** brainstorming now says a written spec and plan are "set by risk in `raptor-port/CLAUDE.md`". That file's line says "`/brainstorming` overrides this section… it mandates a committed spec". Checklist steps 6 to 9 and the diagram still require both.
- **Wrong act:** a medium-risk job with an unclear shape gets a full spec, a second approval and a plan. The project's default for medium is neither.
- **In brainstorming, after** "complete them in order:" **add:** "Steps 6 to 9 apply only where that risk test calls for a written spec and plan; otherwise build once the design is approved." Add the same branch to the diagram and to "The terminal state".
- **In CLAUDE.md, replace** "overrides this section, and usually should not:** it mandates a committed spec and a task-by-task plan —" **with** "is for a big or unclear job (D4390); the risk test below still decides whether it gets a spec and plan:**". Bring `guide-full.md` §Brainstorming is the heavy path level.

**The four asks:**
- Small ask: build.
- Small ask that adds a button: picture first, then build.
- Unclear ask: question first.
- Big job: design approved first.

All four match D4390, D1625 and D541.

**10. Writing-plans against the two building guides.**
- **Text:** writing-plans sends "closely tied" tasks to executing-plans "in this chat". The subagent guide's first diagram sends "tightly coupled" to "Manual execution or brainstorm first", and calls executing-plans a "parallel session". Executing-plans' description says "in a separate session".
- **Wrong act:** the agent starts another chat, or restarts brainstorming, for an approved plan.
- **Breaks:** item 6.
- **Executing-plans description:** "Use when you have a written implementation plan whose tasks are few, small or closely tied, to build in this chat".
- **Subagent guide:** point the "tightly coupled" arrow at "executing-plans", remove the "Stay in this session?" step and retitle "(parallel session)" as "(in this chat)".
- **Plan header:** a later chat cannot know "whichever the chat chose". Use "REQUIRED SUB-SKILL: Use [subagent-driven-development | executing-plans — write the one chosen]".

**11. Executing-plans: a failed fix sits under "Stop and Ask for Help".**
- **Wrong act:** the agent asks him, a technical question, instead of calling Fable.
- **Replace the bullet with:** "A fix has failed once: do not ask him how to patch it; follow systematic-debugging, Phase 4, step 4".

**12. Subagent guide, worked example:** "You: I'm using Subagent-Driven Development to execute this plan." is the announcement D4391 ends. Replace with "You: Starting the plan: four tasks, the first is the installation script."

**13. Edits he was not told about.** `impeccable/SKILL.md`'s opening ("Go all out", "Dream big and bold") is not a harsh order, and `session-handoff/SKILL.md` lost dated evidence. Neither is on his list. They look harmless; name both in the closing report.

## Sound
- `overnight`: items 1 and 2 done; no 98% left in it.
- `receiving-code-review`, `verification-before-completion`: calmer, no safeguard lost.
- `task-observer/SHORT-FORM.md` and `SKILL.md`: they agree; pending notes are still written at deliverables.
- The three subagent prompt files.
- `AGENTS.md`.
- `raptor-port/docs/bug-check-order.md`: D4365 covers every place naming Sonnet as walker.
- `raptor-port/docs/guide-full.md` and `raptor-port/CLAUDE.md`: items 1 and 8 done (finding 9 aside).
- The vendored registers.

## Not checked
- His personal instructions (items 1 and 7) and the memory note (item 15): outside this folder.
- `HANDOFF.md` `## Now` blocks: withheld.
- The rules page and the two architecture files: seen in the patch only, not judged.
- The document check run here fails on two missing pictures (D3418, D340), perhaps because this is an exported copy. Its size check passed.

PASS WITH FIXES