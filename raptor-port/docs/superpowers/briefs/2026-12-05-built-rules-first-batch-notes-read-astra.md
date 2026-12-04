GPT-6 Astra — commit read: `fd4b8018dd3b7e306a50f21c02ba90d4d8f26f2e` (the export’s commit; its original repository commit is not identified in the brief) — **a blind read of the notes, the plan’s step 7**.

**The fifteen-line move is not ready.** The lines were copied faithfully, but several entries do not meet the plan’s requirement that every surviving claim be protected.

**1. Requirements from the full rulings have no registered, proved claim.**

The [register](/D:/raptor-work/a279/read7/raptor-port/docs/held-by-tests.md) repeatedly puts requirements under “Not on the line, in its rulings’ full rows” without giving them claim rows. That does not satisfy §2.1 of the [plan](/D:/raptor-work/a279/read7/raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md): “Its claims are listed from the full rows, not from the page line alone.”

These are concrete omissions:

| Affected entry | Requirement omitted from its registered proof |
|---|---|
| 534, also the entries citing D529 | D529: removing or adding an aircraft that leaves one formation needing an answer asks once. The register acknowledges this only in prose. |
| 536, also entries citing D520 | D520: “Preserve the next tap/Tab focus and wait for that transition to complete without interrupting typing.” Placement and gap measurements do not protect focus or uninterrupted typing. |
| 535 | D527: the existing schedule-edit permission applies to correcting an answer. No row protects refusal of an unauthorized correction. |
| 537 | D535: on pressing an answer, check the same formation, wording, view and sign-in, and “nobody else’s answer in between.” Removing questions on navigation is not the same as validating an answer when pressed. |
| 539 | D526: “A later answer is a separate saved action/Undo step.” No row proves that undoing the answer preserves the earlier saved wording. |
| 539 | D526: unresolved roles are valid saved data for all forward writers; creation and publication must not require an answer. No row protects those boundaries. |
| 541, also entries citing D530 | D530: the answer is saved, appears in history with its author, and can be undone. Row 535.4 protects the change of sides, not this complete set of obligations. |
| 543 | D516: “A duty is not a blue sortie merely because its wording lacks Red/DS.” The registered standby assertions check sortie, formation and work-hour totals, not this classification. |

Evidence is in the corresponding full rows in [.claude/decisions-full/scheduler.md](/D:/raptor-work/a279/read7/.claude/decisions-full/scheduler.md). Some relevant tests already exist—for example, `real answer intent writes one annotation, keeps the programme byte-for-byte, and round-trips live Undo` and `MIX14 same-key competing actor blocks the old answer and own Undo, while a different context does not` in [mission-roles.test.ts](/D:/raptor-work/a279/read7/raptor-port/src/state/mission-roles.test.ts). They are not registered protection for these omitted claims.

**Verification:** reasoned from the full rows, register, tests and supplied proofs; no tests or breaks run.

**Fix:** restore the affected lines pending completion. Add a separate row and specific proof for each surviving requirement. Keep requirements about what must not be built as complete instructions on the page.

**2. Standing restrictions and unresolved disagreements were moved despite the plan’s explicit prohibition.**

Affected entries: **528, 530, 537, 538 and 539**, with D516 also relevant to **543**.

The register itself supplies the evidence:

- Entry 528 says a flying standby duty receives a “plain third part” of the bar, “the builder’s own choice, never ruled by him.” D523 says, “No third category is approved.” The later standby rulings authorize counting flying standby duties; they do not settle this chart-category question.
- Entry 537 says Board Auto sort keeps the question, although D535 says a structural move removes it. It records that the draft move test failed on the untouched app and was removed. The supplied [newtests-G3 log](/D:/raptor-work/a279/read7/raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-newtests-G3.md:157) expressly calls this a **DISAGREEMENT**.
- D512 prohibits a new date range or airborne-hours chart; D513 prohibits a new date range, sort or work-hours collapse. These instructions survive only as register notes.
- D526’s prohibition on requiring an answer before creation or publication is likewise only a note.

The plan says, “No line with an open disagreement leaves.” Calling these entries “HELD WHOLE” does not resolve either disagreement.

**Verification:** reasoned from the rulings, current source and supplied logs; I did not reproduce the Auto sort result.

**Fix:** restore the affected lines while the disagreements are settled through the plan’s process. Keep complete instructions such as:

> Keep Insights within its approved weekly sortie chart. Do not add a date range, a new sort, an airborne-hours chart, a work-hours collapse or a third mission-role category without the owner’s ruling.

> Save and allow creation and publication with unanswered roles; do not make a blue/red answer a prerequisite.

The structural-move requirement must remain stated until its meaning or implementation is resolved.

**3. The “one gesture” guarantee explicitly leaves a real route unprotected.**

Affected claims: **538.5 and 598.7**.

The register lists six routes, then admits:

> “Load onto working copy” of an issued version can also leave several formations needing answers and has no case.

The cited tests in [mission-role-offer.test.tsx](/D:/raptor-work/a279/read7/raptor-port/src/ui/mission-role-offer.test.tsx) exercise wave templates, day templates, saved plans, Undo, Redo and another person’s change. None exercises loading an issued version onto the working copy. An automatic burst introduced specifically through that route would not be checked by these assertions.

**Verification:** source reasoning and supplied route/proof logs only; no run.

**Fix:** restore line 538 and remove the whole-coverage claim for D598 until that route has a registered test. Exercise the real loading action, verify that no question opens automatically and that each formation remains reachable through its button, then prove that exact assertion with a break.

**4. Three visual claims exceed what their browser tests establish.**

Affected claims: **528.3, 532.1 and 536.2**.

Evidence in [insights.spec.ts](/D:/raptor-work/a279/read7/raptor-port/e2e/insights.spec.ts):

- **528.3:** the painted mixed-bar test explicitly uses a desktop viewport. The register admits that the phone version is “Not held,” although D512 targets the existing chart shown in the owner’s phone picture. A phone-only style hiding the red segment would leave the cited desktop proof intact.
- **532.1:** `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` measures rectangles and hit ownership, then presses the cross. It does not establish that the cross is painted. Making the cross transparent preserves those measurements and its ability to receive a press.
- **536.2:** the Remarks visibility test checks its rectangle, viewport position, overlap and hit ownership. The opacity check is for the **question**, not Remarks. Transparent Remarks can satisfy every named assertion while their words are no longer in sight.

The last two are specific examples of invisible content retaining its layout and hit target.

**Verification:** reasoned from the browser-test bodies; no browser or style break run.

**Fix:** keep the relevant lines until phone coverage and actual visibility checks are registered and proved. Any remaining judgment by eye must stay as a complete instruction—for example: “On phones as well as desktop, a mixed weekly sortie bar visibly shows both its blue and red portions.”

**5. An engine classification assertion is registered as proof that the interface offers no question or button.**

Affected claims: **533.4 and 535.7**, also the “no question” part of **528.4–528.6**.

The registered test is:

> `%s is exact automatic Red, even with a contrary stored answer`

In [mission-role.test.ts](/D:/raptor-work/a279/read7/raptor-port/src/engine/mission-role.test.ts), it checks `role: 'red'` and `conditional: false`. It does not open or inspect the interface.

The distinction is concrete: [mission-roles.ts](/D:/raptor-work/a279/read7/raptor-port/src/state/mission-roles.ts:101) separately rejects a target with `if (!result.conditional) return null`. Removing that interface-facing guard would leave the cited engine assertion unchanged.

The register mentions another interface test in prose but says its concatenated title cannot be registered. That leaves its protection outside the register’s safeguard.

**Verification:** source reasoning only; no mutation run.

**Fix:** register an interface test with a usable title, covering the exact automatic-red missions and asserting that no Choose/Change button or question is offered. Prove that assertion by breaking the interface guard. Until then, keep the affected lines.

**6. Two rows claim protection for a state their tests never enter.**

Affected claims: **540.6 and 537.12b**.

- **540.6**, “A timing edit never asks again,” belongs to the rule about a **chosen** role. Its cited test, `changing an unanswered cue to another cue asks again, while a noncue/timing edit does not`, presses **Later** twice and never chooses Blue or Red. Its timing edit therefore proves the unanswered state, not the remembered-answer state.
- **537.12b**, “A crew or timing edit on the same formation never removes it,” cites `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation`. That test changes the same formation’s take-off time, not its crew. Row 540.7 changes crew after an answer has been chosen; it does not fill the open-question gap.

Evidence: [mission-role-offer.test.tsx](/D:/raptor-work/a279/read7/raptor-port/src/ui/mission-role-offer.test.tsx) and [mission-role-interim-fixes.test.tsx](/D:/raptor-work/a279/read7/raptor-port/src/ui/mission-role-interim-fixes.test.tsx).

**Verification:** source and break-log reasoning only; no run.

**Fix:** split the claims. Add and prove a timing edit after choosing an answer, and a crew edit while a question remains open. Retain lines 540 and 537 until those states are covered.

**7. “Every figure” is too coarse a claim, and the amendment assertion does not protect every figure.**

Affected claims: **542.1–542.4**, especially **542.2**.

D478 explicitly covers sorties, formations, hours, issues by day and type, and who is not flying. The register puts that list in prose rather than separating its independently breakable requirements.

In [insights-published.test.tsx](/D:/raptor-work/a279/read7/raptor-port/src/ui/insights-published.test.tsx), the cited “a hide, a seat, a cancelled formation and a leave…” test compares the complete result while changes are pending. After publication, however, it checks selected counts, hours and warnings—not the resulting list of people who are not flying.

The registered assertion for 542.2 is only:

> “the cancelled formation is gone from the count”

The corresponding [break log](/D:/raptor-work/a279/read7/raptor-port/docs/superpowers/briefs/2026-12-05-built-rules-first-batch-breaks-G3.md:101) proves a formation-count failure. It does not prove that the non-flying list follows the latest amendment. Keeping that list at its pre-amendment result would not falsify the named assertion.

**Verification:** source and supplied-break reasoning only; no run.

**Fix:** restore line 542 until the full-row list has separate mappings and proofs. Include a person whose membership of the non-flying list actually changes when the amendment goes out.

**8. The introduction promises more than the document checker detects, and its stated follow-up is not filed.**

Affected text: the register’s **“Keeping a rule held”** introduction.

It promises detection of skips in “a helper it calls,” failure when no GitHub runner runs the file, and failure whenever it cannot tell.

In [held-by-tests.mjs](/D:/raptor-work/a279/read7/raptor-port/scripts/held-by-tests.mjs:612):

- Helper analysis starts with skip calls found in the cited file. It does not read imported helper bodies. Moving a skip into an imported helper therefore falls outside the claimed protection.
- For a file under `src/`, runner membership is accepted from its filename ending in `.test.ts` or `.test.tsx`. The checker does not read Vitest’s current exclusions. Excluding a cited file from the runner would not be detected by that branch.

These are limits of the introduction’s promise; this is not a request to repeat the script’s separate code review.

The introduction also says runner-result verification is “filed as a follow-up” in `[RULES-PAGES-TIGHTEN]`. The supplied [backlog item](/D:/raptor-work/a279/read7/OUTSTANDING.md:440) does not contain that follow-up.

**Verification:** source and backlog reading only; no checker reproduction run.

**Fix:** reword the introduction to state these limits accurately, require manual checking of imported skip helpers and runner selection, and actually file the claimed follow-up.

The text-transfer checks were sound: all fifteen removed lines match their register quotations exactly, and the switch line left on the page is unchanged. The newly added held-list numbers are scheduler rulings whose last ordinary citation on that page was removed. I found no dangling cross-page pointer. The two guide additions correctly require replacement proof or restoration in the same change and sit in appropriate checking steps; the register’s overstatement of automated protection is finding 8.

The fifteen removed lines:

- When blue/red tracking is on — see findings 1, 2, 4 and 5.
- Insights first shows the first twelve flying people — see finding 2.
- A blue/red answer is for the whole formation — sound.
- The Week Insights window’s close cross — see finding 4.
- With tracking on, a mission of exactly DS — see findings 1 and 5.
- Blue or red is asked by itself — see finding 1.
- While its relevant remarks are edited — see findings 1 and 5.
- The blue/red question sits below — see findings 1 and 4.
- An open blue/red question stays — see findings 1, 2 and 6.
- With tracking on, a person with any unanswered flight role — see findings 1, 2 and 3.
- Remarks are saved even while — see findings 1 and 2.
- A chosen role is remembered — see finding 6.
- A blue/red answer counts in Insights at once — see finding 1.
- Insights counts each day’s latest published version — see findings 1 and 7.
- SC, AVALON and BB standby duties — see findings 1 and 2.

**Not checked:** I ran no tests, deliberate breaks, build, document checker or browser session. Reported passes in the supplied logs were not independently reproduced. I ran read-only searches and a text comparison of the moved lines. I did not inspect HANDOFF.md or the withheld reviewer reports, change any file, or verify GitHub status, merged-test status or physical-device behaviour. The host must reproduce the reasoned findings before disposition.

Rulings: none this session.