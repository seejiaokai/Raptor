(Astra — GPT-6 Astra, high — read an exported copy of commit b124bfaeb, 4 Dec 26, blind to the other reader. Its report, whole:)

**The plan needs changes before it goes to the owner.** I found serious gaps in what counts as proof and how that proof survives later changes.

This was a read-only review of the exported copy. No files changed; no build or test suite ran. I did not consult the other reader’s report for this plan. The export does not identify its original repository revision.

**Findings, most serious first**

1. **High — one successful break test can falsely qualify a claim as held.**

   **Plan:** “A claim is proved held by breaking it.”

   **Concrete case:** The Board pilot counts several “ring kept, no glow” claims as held by tests that read the styling instructions. Changing those instructions to introduce a glow would fail those tests. Adding a glow directly to the displayed puck could break the same rule while those tests still passed. The pilot acknowledges this limitation, and the test’s actual assertions confirm it.

   A test can also fail because the deliberate change prevents the app from opening, without ever checking the claimed behaviour.

   **Change:** Require a passing unchanged baseline, a deliberate change that demonstrably breaks the particular claim, failure at the relevant assertion, and a passing restored baseline. For appearance, test what the browser actually draws. Check distinct conditions and routes separately where they can fail independently. Treat the deliberate break as supporting evidence, not proof of complete coverage by itself.

2. **High — the claim inventory can omit incorporated rules, and the proposed remainders can lose their meaning.**

   **Plan:** “Each line split into claims”; “What no test can hold stays on the page, shortened to itself.”

   **Concrete cases:** The Approvals line says “the page’s twelve readings stand”. Its full ruling includes, among other things, “Approve all disarms when the list changes”. Sorting only the visible sentence can omit that obligation entirely.

   The Board pilot proposes keeping “on his iPhone” as the remainder of the sideways-phone rule. Those words alone no longer say that the button bar stays at the top with the keyboard open. That is precisely the behaviour the test browser cannot establish.

   **Change:** Before sorting, expand every incorporated list, drawing condition and referenced passage into explicit claims, checked against the full rulings and later changes. Retained text must be a complete instruction naming the place, condition and required behaviour. Both readers must compare the original material against the claim inventory, tests and retained wording—not merely check the sorter’s list.

3. **High — a rule can lose its test protection after its page text has gone, without the document check noticing.**

   **Plan:** “The test names the ruling’s number, as the document check already requires.”

   **Concrete case:** After the Insights rule leaves, a later test edit removes the assertion that sign-offs remain unchanged but leaves the ruling number and another assertion in the same test. Both the tests and document check can pass. The document check searches for the number anywhere in a qualifying test file; it does not establish which assertion survives, or whether the relevant test runs.

   **Change:** Keep a durable record connecting each removed claim to its specific test and assertion, with the checked version and break evidence. Require changes that remove, skip or reduce those assertions to supply reviewed replacement coverage or restore the claim to the page. Add a check for missing or disabled named coverage; semantic changes still need a reader. Discard the deliberately broken app, but retain reproducible evidence of the check.

4. **High — checking overlapping page lines does not protect against stale proof or shared-line merge conflicts.**

   **Plan:** “lists the lines … any open pull request also changes … and leaves those lines for later”; a batch “rarely meets another chat’s edit”.

   **Concrete case:** Another branch changes the Insights implementation or its tests without editing the rulings page. This batch’s page-line comparison finds no overlap, but its earlier proof no longer describes the app being merged.

   Separately, two batches removing different paragraphs both edit the single “Built, held by tests” line. Keeping one branch’s version can discard the other’s additions. Simply combining both lists can retain an obsolete claim after a ruling changes.

   **Change:** Coordinate overlapping implementation, tests, full rulings and shared records before work, as the shipping rules require. Record the version each classification covers. After bringing in newer work, recheck affected classifications and proofs before removing text. Reconcile the shared list claim by claim, keeping only current, supported entries; give both readers the final affected changes. Informing the coordinator only before merge is too late.

5. **Medium — the size-limit step conflicts with the check’s commit rule and reinstates the withdrawn zero-headroom approach.**

   **Plan:** “The page’s size limit is lowered to its new size in the same change (a ratchet).”

   **Concrete case:** A batch adds unit tests under the application source tree and changes the size limit in one commit. The document check rejects that combination, even though the new source files are tests. The two stored limit values must also agree.

   Lowering the limit to the exact resulting size leaves no room for the next mandatory correction. The standing record explicitly withdrew that automatic ratchet after it repeatedly created this pressure. The backlog carries the proposed lowering, but that does not resolve the conflict.

   **Change:** Specify separate test and document commits, with no source changes in the limit-changing commit. Change both stored limits together. Replace the automatic exact-size ratchet with a deliberate, explained limit that preserves headroom; if exact-size limits are intended, put that departure plainly to the owner.

6. **Medium — the estimate counts unbuilt work as built and understates the size of some batches.**

   **Plan:** “Each line is a rule that is built”; “one sub-section … 5 to 25 lines”; Stage 1 takes “about a day”.

   **Concrete cases:** The target sections contain explicit unbuilt work: the ALL AVAIL flags change, the Leave War’s month-boundary line, and parts of the new day window. A tests-only job cannot make those claims true.

   The Leave War’s grid subsection contains **37 bullets**, and its bid-windows subsection **65**, rather than at most 25. Splitting those safely means more batches and reviews than the stated 22.

   The pilot also counts styling-text checks as coverage despite acknowledging their limitations. Correcting that may increase browser work. Conversely, strengthening existing tests and sharing setups may reduce the number of new cases.

   **Change:** First distinguish built, partly built, unbuilt, disputed and device-only claims. Exclude unbuilt obligations from the promised cut. Size batches by claims and work, splitting large subsections explicitly. Present the current savings and effort figures as an unvalidated illustration, then replace them with measured ranges.

7. **Medium — the movement instruction can put another area’s ruling on a line that expressly forbids it.**

   **Plan:** “The number joins the ‘Built, held by tests’ line.”

   **Concrete case:** The scheduler’s Manning-block line cites the Leave War’s counter-reordering ruling alongside scheduler rulings. Moving all its cited numbers onto the scheduler’s held-by-tests line fails the document check: that line accepts only rulings belonging to its own area. Some other target lines similarly cite general rules.

   **Change:** Specify the destination for every citation. Add only the page’s own qualifying rulings to its held-by-tests line. Preserve other-area references where needed and verify their home still carries the obligation. A number shared by several statements must not be labelled wholly held merely because one statement has passed.

8. **Medium — the final shortcut and the narrow review brief leave routes around the safeguards.**

   **Plan:** Unbuilt sections “leave as that work is built and its tests land, by the same step 5”. The two-reader brief specifically checks lines that left and retained remainders.

   **Concrete cases:** Following step 5 alone removes newly built text without the claim inventory, break proof or two reads. Also, step 2 may “correct” a stale line that remains on the page; that rewritten line is neither a removed line nor a shortened remainder, so the stated review questions can miss it.

   **Change:** Replace “the same step 5” with the complete proof, review and merge sequence. Require both readers to inspect every changed statement, including disagreement corrections, and check that unresolved claims remain stated. Any urgent app fix discovered during sorting must follow its own required checks; the blanket “no walk” statement applies only while the delivered change truly leaves app behaviour unchanged.

**Questions**

- How much will the additional browser coverage actually lengthen checks? A count cannot answer this. Measure representative cases, including setup, phone/desktop runs and retries, before recommending the expensive batches.
- Can stronger assertions in existing tests provide the same protection more cheaply? The pilot already identifies several such opportunities. Compare bytes safely removed against measured implementation and recurring check cost.
- Which reported disagreements are stale wording, which are app faults, and which await the owner’s interpretation? The reports do not yet establish that distinction.

Sorting before writing the missing tests is reasonable provided every unproved claim remains stated and classifications are refreshed before use. The plan correctly retains two blind readers and the owner’s “merge live” for its main batch sequence.

Rulings: none this session.

**The three changes I would make before this plan goes to the owner**

1. Define complete claim inventories and reliable proof, with meaningful retained wording and lasting protection when tests change.
2. Make delivery safe: refresh proof after overlapping work, reconcile shared records, separate test and limit commits, and apply both reads to every changed statement.
3. Replace the headline estimate with a bounded first batch, measured effort and check costs, then a revised proposal that excludes unbuilt work.