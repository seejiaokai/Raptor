I read the exported copy at **1fe0e6ee5**: the patch and resulting source were visible; pictures, this branch’s handoff, builder’s report and other readers’ reports were not. Tests were **read, not run**.

No actionable code findings.

1. **Retry is preserved.** The wording remains “Blocked: press Retry to save your changes, then …”. The pick, ☰ menu, bell and view switch retain their endings; Undo retains “press Undo again.” The same Retry-button selector reaches the unchanged placement code, including the phone’s foot placement. Actual screen clearance was **read, not run**. Redo’s silence predates this patch.

2. **No dangling executable references found.** Searches across source, browser tests, probes and scripts found no remaining executable use of the removed names. The historical drawing script explicitly excluded by the brief remains unchanged.

3. **The retained tests cover the live requirements.** The two restored tests hold hidden Admin work and desktop Calendar placement. Form reports, Tracker state, note placement and the Undo Retry assertion remain covered in test source. The switch cases remain present. These tests were **read, not run**; I make no pass-count claim.

4. **Part B and the protected files remain intact.** The reports and helpers reserved for G1 remain. The patch does not touch the note-placement file, Tracker, Undo timeline or rules engine.

Rulings: none this session. No files changed.

**Verdict: PASS for this blind code read; runtime and visual verification remain outside this review.**

Tidiness note, for the host to file: nothing accidentally half-removed found; retained old names are intentional Part B. Stale comments remain: [the Undo test introduction](/D:/raptor-work/301/astra-copy/raptor-port/src/ui/msq-guard-doors-undo.test.tsx:19) names the deleted words table; [the note test introduction](/D:/raptor-work/301/astra-copy/raptor-port/src/ui/msq-guard-note.test.tsx:16) says no door calls the guard; [the window-order comment](/D:/raptor-work/301/astra-copy/raptor-port/src/ui/winorder.ts:39) still attributes its reader to the guard’s note. These need comment corrections only; none was changed.