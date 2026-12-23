READ-537-DELTA

**1. BLOCKED skips the Fable (D4340).** `implementer-prompt.md` now says "Do not try a second fix. Report BLOCKED". But SKILL.md's BLOCKED list has no Fable route; its item 2 says "re-dispatch a fresh Opus at a higher thinking level".
Wrong act: the chat gives a failed fix a second patch.
Add above item 1: "If a fix it was sent to make has failed (the fault is still there), do not re-dispatch a builder: go to the fresh Fable in **4. The fix loop**, or to the breaker if that fix was the redesign (D4340)."

**2. The loop contradicts its breaker.** Case: finding A is still open after its redesign, and new breakage B appears. The breaker and diagram say stop on A and give B one fix. Three lines say otherwise:
- "Send it the open findings verbatim": A gets patched again. → "Send it the findings still due their first fix, verbatim."
- "When a round leaves an old finding open and new breakage too, the Fable gets both": A gets a second redesign. → "When a finding is still open after its one fix and there is new breakage too, the Fable gets both. A finding still open after its redesign goes to neither: the breaker holds it."
- Fable step 1, "every open finding" → "every open finding not yet redesigned".

**3. Ledger marks lose "design wrong".** "each marked new | fix used | redesign used".
Wrong act: a chat resuming after compaction sees "new" and patches a design a reader called wrong.
→ "new | fix used | design called wrong | redesign used".

**4. Final review.**
- "a fault that already had its one fix in a task" also covers one already redesigned, which would get a second redesign. → "a fault that already had its one fix, but no redesign, in a task".
- "The breaker holds here too": it counts a task's rounds, and defines load-bearing as "a later task builds on it, or it reveals a plan defect". No later task exists here, so a real lost-data fault could be parked and shipped. → "The breaker holds here too, with five rounds of its own. Here any real Critical or Important finding still open counts as load-bearing (the agent's reading)."

**5. `tracker.md`:** "+ Add is the plain "Student callsign:" box, kept on purpose and pinned". True of today's code, but D1931 removes it ([TRK-NO-TYPED-STUDENT], unbuilt).
Wrong act: a builder protects the box.
→ "+ Add is still the plain "Student callsign:" box (pinned in `tracker.test.tsx`) until [TRK-NO-TYPED-STUDENT] removes it (D1931)."
Minor: "wired by `peoplewire.ts`" is incomplete. Add "; `state/store.ts` and `ui/logout.ts` also call `role.js` directly, for the session's end and the logout question".

**6. Minor, both guides:** "at high thinking, extra for a redesign, never max". This Fable always returns a redesign, so the level is unclear. → "at high thinking, extra when a reader called the design wrong or the fault has come back again, never max (D4227)".

**7. Minor, debugging Red Flags:** "The last two mean a fix has already failed". "Each fix reveals new problem in different place" is Phase 4 step 5's sign of a wrong design. → "The last two mean a fix has already failed or the design is wrong:"

**The loop otherwise:** new breakage gets its own first fix, apart from fault 2; task rounds stop at five; a load-bearing finding cannot be parked in the task loop. Phase 3 step 3 and Phase 4 steps 4 and 5 agree.

**SOUND:** the `leave-war.md` note (all `lwSetRole` callers and open dates checked in source), how-we-work, how-we-work-when-needed (booked places are on `main`), bug-check-order, guide-full, `raptor-port/CLAUDE.md`, brainstorming, executing-plans, writing-plans, test-driven-development, using-git-worktrees, re-review-prompt.

**Not checked:** no tests, document check or install command run; the page size limits; D-numbers in unchanged text.

PASS WITH FIXES (1 and 2 before it ships)