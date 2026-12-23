**Faults (all in subagent-driven-development/SKILL.md unless stated)**

1. **Final Review: a fault already redesigned gets a patch.** "one fix, **but no redesign**, in a task" now drops a redesigned fault into "**Every other finding** gets its first fix". That is a patch after a failed redesign, against D4340. "A finding still open goes to the Fable" also contradicts the breaker.
   - Add bullet: "**A fault already redesigned in a task** gets no more building: the breaker holds it."
   - Replace the later sentence: "A finding still open after its first fix goes to the Fable; one still open after its redesign goes to the breaker."

2. **BLOCKED leaves no mark (traces c, d).** Ledger lines come only "After each round", and a round includes a re-review, which BLOCKED skips. After compaction the finding still reads "new", or has no line, so it is patched again. Append to the BLOCKED bullet: "First append the round's ledger line, marking that finding fix used (or redesign used); no re-review is needed."

3. **Diagram lacks (c).** Both fix boxes lead only to re-review. Add an edge from each to "Every open finding already redesigned, or 5 rounds used?" `[label="BLOCKED: the fix failed"]`.

4. **Final review rounds have no ledger form (d, e).** The line is `Task <N>` only, so a resumed chat loses the marks and the "five rounds of its own" count. Add after "five rounds of its own": ", logged as `Final review: fix round <R>/5 …` with the same marks; a resuming chat reads them the same way".

5. **Thinking level, here and in systematic-debugging.** "extra when a reader called the design wrong or the fault has come back again" drops two D4227 triggers, so those reruns stay at high. Replace: "extra when a reader called the design wrong, the job is very hard and high-risk, the last Fable's work came back thin or wrong, or the fault has come back again".

**SOUND**
- (a), (b): one next step, prose matches diagram, both end.
- (e): ends at your human partner, prose matches diagram.
- Other changed lines, including the systematic-debugging red-flag line.
- Tracker note: both facts match `src` (`core.js:5413`, `tracker.test.tsx:805`, `store.ts:55`, `logout.ts:18`).

**PASS WITH FIXES** (1 and 2 matter most)

Read only; traced by reading, nothing run.