I read the exported copy at a437bfc31: the supplied patch, source and briefs were visible; pictures, this branch’s handoff and the builder’s report were unavailable. Tests were read, not run.

No actionable findings.

1. **Chart edits:** I found no new path that loses completed edits or saves them to another squadron. Save and Discard finish before the new close; Stay and a failed-save refusal do not reach it. I traced pending saves, Tracker windows and name boxes, another page being shown, the phone menu, and the Input window’s return button. Phone appearance and gesture behaviour remain **read, not run**.

2. **Unwanted closing:** The new close runs only after a successful switch that leaves the pages on the same squadron. A switch moving them uses the existing path instead. The test-only switch, access refresh, squadron picker, bell and Undo do not call the new close.

3. **Tests:** Each added case asserts its editor and unsaved-work premise before the switch. The old “editor stays open” test was rewritten to check the requested behaviour, without weakening its squadron check. The expected before/after differences follow from the code, but are **read, not run**. Test 8’s final editor-close assertion should fail before this change; its earlier assertions remain existing behaviour.

4. **Scope and readings:** The supplied patch contains only the four named files; it cannot establish changes elsewhere on the branch. Closing on return to admin and cancelling a held chart press are marked `READING D2827` and remain yours to settle.

Rulings: none this session.

**Verdict: No blocking finding from this blind code read; test results and browser behaviour remain unverified.**

Tidiness: no concern to file. The change reuses the existing editor exit and keeps Tracker details out of the shared switch. Nothing changed.