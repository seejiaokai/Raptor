**GPT-6 Astra — the last blind read of the notes, the plan’s step 7.**  
Exported-copy commit: `598345a2fe01c9dd37d0a152c17aabf4488bec0a` (“copy”). The original repository commit is not identified in the supplied brief.

**Two more lines should stay. The register’s description of its check also needs one correction.**

1. **543.4–543.4d / D516 — flying AVALON and BB are not held by the cited tests.**

   The line covers all three standby duties, including when they fly. However, every positive flying case cited in [the register](/D:/raptor-work/a279/read11/raptor-port/docs/held-by-tests.md:456) constructs SC. In [the test source](/D:/raptor-work/a279/read11/raptor-port/src/engine/rulesfirst-2-standby.test.ts:224), the case beginning “SC AM standing by…” activates only SC; its AVALON remains standing by. The B-only and hand-ticked cases also construct SC. BB’s cited case checks only that an unticked row contributes nothing.

   Making Insights count flying standby rows only when they are SC would therefore leave these cited assertions satisfied while violating the line for AVALON and BB. The [audit’s D516 sentence 8](/D:/raptor-work/a279/read11/raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-register-audit.md:41) overstates their coverage.

   **Basis:** source reasoning; I ran no test or deliberate break.  
   **Fix:** put the complete line back, mark its entry STAYS ON THE PAGE, and remove D516 from the joining numbers. No further test round under this brief.

2. **540.6 / D525 — the timing exception remains an unresolved reading.**

   The ruling says “crew and timing changes do not ask again.” Yet [the audit](/D:/raptor-work/a279/read11/raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-register-audit.md:68) records that changing `DS FOR VL REJOIN 1430` to `…1440` asks again, says the record “reads either way,” and nevertheless allows D525 to join.

   The cited test, “D525 — with a blue/red role chosen, a take-off time edit on the same formation keeps the answer and never asks again,” changes the separate take-off box. It does not settle the time written inside remarks. The source keeps that entire DS clause in the answer’s context, consistent with the logged probe.

   Knowing what the app does does not settle what the ruling requires. A fresh builder could treat asking again after this timing-only change as approved behaviour, although that reading remains open.

   **Basis:** source reasoning and the supplied probe log; I ran neither the test nor the probe.  
   **Fix:** restore the complete line, mark it STAYS ON THE PAGE, and keep D525 off the held line while this reading remains unsettled.

3. **Register introduction — the check does not read Vitest’s include settings.**

   The introduction says it matches filenames against the settings’ include patterns. But [the script](/D:/raptor-work/a279/read11/raptor-port/scripts/held-by-tests.mjs:692) accepts any `src/` path ending in `.test.ts` or `.test.tsx` without opening the Vitest configuration. Narrowing its include patterns could stop a cited test running while this check still accepts it. The listed exclusion limitation does not disclose this separate limitation.

   **Basis:** source reasoning; I ran no check or configuration experiment.  
   **Fix:** reword the introduction to distinguish the browser-pattern check from the hard-coded unit-file path check, explicitly listing changes to Vitest’s include patterns among what it misses.

The ten verdicts:

- **Insights first shows the first twelve… — leaves.** The cited cases hold the count, ordering, flying-only list and Show all action.
- **A blue/red answer is for the whole formation… — leaves.** The cited case checks both aircraft and both cockpit seats.
- **With tracking on, a mission of exactly DS, red or red air… — leaves.** Written-out cases hold the exact missions and the unresolved alternatives.
- **Blue or red is asked by itself… — leaves.** The cited cases distinguish own edits, unchanged boxes and the other routes.
- **While its relevant remarks are edited a temporary “Change mission role”… — leaves.** Correction, unchanged wording, temporary access, permissions and automatic-mission exclusions are checked.
- **With tracking on, a person with any unanswered flight role… — leaves.** The mixed answered/unanswered case and the seven multi-formation routes hold its claims.
- **A chosen role is remembered… — stays:** the acknowledged timing-in-remarks reading remains unsettled; finding 2.
- **A blue/red answer counts in Insights at once… — leaves.** The cited cases cover counting, sign-offs, amendments, storage, history and Undo.
- **Insights counts each day’s latest published version… — leaves.** The cited cases check the individual figures before and after publication, including displayed values.
- **SC, AVALON and BB standby duties… — stays:** the positive flying cases cited for AVALON and BB are missing; finding 1.

All six retained lines match the original wording exactly, as do all sixteen whole-line copies in the register. Their stated reasons for staying are supported. The six proposed joining numbers belong to the scheduler and have no other statement on its page; the seven numbers specifically required to remain cited still are. I found no broken cross-page pointer or additional conflict in guide point 9 or the checklist sentence.

**Not checked:** I ran no tests, browser checks, deliberate breaks or document check. The recorded pass/fail results are supplied evidence, not results I reproduced. Older coverage was spot-checked rather than exhaustively re-proved. I did not open HANDOFF.md or the withheld reader reports. No file changed.

Rulings: none this session.