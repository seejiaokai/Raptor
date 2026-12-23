All faults are in `subagent-driven-development/SKILL.md` unless named.

**SERIOUS**

1. **A failing test can get two patches.** §2 DONE, "No": "If any is missing or a test fails, resume the implementer to finish it."
   - Case: an unmarked feature task reports DONE with its own test failing. The resume is patch one, with no ledger line. If it still fails, first-mark rule 4 gives `fix due`, which is patch two. Read the other way, §2 resumes forever.
   - Replace: "If any is missing, resume the implementer to supply it. A test still failing in a finished report is a finding: `fix due` in **4**."
   - Add to §4's definition: "a test still failing in a finished report".

2. **BLOCKED has two next steps.** §4: "A builder's BLOCKED… is already the verdict: still there." §2 sends "any other blocker" back with more context.
   - Case: a fix builder blocks on a missing fixture, or fixes F2 and fails F1. §4 sends everything to Fable.
   - Replace: "A builder's BLOCKED saying its fix failed, or a test or the walk still showing the fault, is already the verdict for the findings it names; the others get theirs as above. A builder that made no fix keeps the mark `sent`: handle its blocker by **2**."

3. **A false finding has no exit.** "You rule only on a `ruling due` finding". But D4340's host judges whether a finding is real, and the how-we-work page (D4341) says the host reproduces every finding before it counts.
   - Case: a final reader's claim does not reproduce, yet code must be changed. If Fable then finds no fault, `Fable due` has no exit.
   - Add under "settled before any mark": "At the final review, reproduce each finding first (D4341). One that does not reproduce is `closed — not reproduced: <evidence>`."
   - Add to Fable step 1: "If it finds no fault, mark `ruling due`."

4. **A fault returning in a later task can be lost.** "A closed finding that comes back is marked the same way."
   - Case: Task 2 F1 returns during Task 5. A mark on Task 2's line is skipped on resume (Task 2 is complete), and neither Task 5's completion nor the final check looks at it.
   - Add: "Enter it as a new finding of the task in hand, its line naming the one it continues."

**SMALLER**

5. Excuses table: "Resume the implementer." On a `Fable due` finding that is a second patch. Replace: "Do the step its mark names."

6. D1625 is misstated: "anything they will see, goes to them first". It drops "new" and the mock-up, so an agent would describe it in words. Replace: "anything new a person will see, goes to them first, as a mock-up (D1625)". Same in systematic-debugging, Phase 4 step 5.

7. D4349 drops the check. Add after "Opus's to write": ", and a fresh Opus checks it before it is recorded".

8. Unmarked readings:
   - "comes back later" and who finds it (D4340), in both guides
   - "fixing it was a task's own job: `Fable due`"
   - Fable's thinking levels (D4227), in both guides
   - "No re-review (D4082)"
   - "fresh" Opus builder (D4340)

**SOUND**
- These traces give one step and end: first fix fails; design wrong at once; redesign fails beside new breakage; fix-failed BLOCKED, marked and unmarked (single finding); five rounds used; resume at each mark; fixed or redesigned faults returning at the final review; serious finding open at its end.
- The diagram agrees with the table.
- Old lessons are kept: fix base, ride-along minors, parking, load-bearing stop, one final fixer, stand-in device.
- Phase 3's experiment/fix split is clear and marked.

**NOT CHECKED**
- The scripts' behaviour, and any live run.
- `requesting-code-review`: searched only. Its lines 53–54 ("Fix Critical issues immediately") set no failed-fix step.

**CHANGE NEEDED** (items 1–4; the table itself stands)