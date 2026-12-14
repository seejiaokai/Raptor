**Astra: the brief needs revision before building.** This was a read-only plan review. I changed no files, ran no tests and read no other reader’s report. The failures below concern the proposed instructions, not an already-built U4.

1. **The brief incorrectly removes the drawing blockers.**

   The opening says “None for the core” and that the recommended answers draw nothing new. Its final section then admits three undrawn arrangements: requests above “Nobody matches.”, Archived standing alone, and the Showing line disappearing with People. “If he wants any of these drawn” reverses D1625: drawing and showing them first is required.

   **Exact change:** replace those assurances with a blocking list. Draw those three arrangements at phone and desktop sizes before their affected pieces are built. Include the proposed open-row exception in point 3 below. Existing words and existing controls do not establish approval of a new arrangement.

2. **The Waiting recommendation, empty-result rule and model cannot all hold.**

   With two requests waiting and a search matching nobody, open point 2 and the Waiting test require the requests followed by “Nobody matches.” But Pass A defines that message as appearing only when **no group shows**. Waiting shows, so the message cannot appear. R4 also says there is no Waiting heading.

   Keeping requests outside the search is a reasonable recommendation: §19.12 says Waiting stays “as today”, and D2647’s named search groups omit requests. However, the proposed combined result is not settled by the drawings.

   **Exact change:** after the owner’s answer, distinguish “no searchable people match” from “nothing else is displayed”. If the recommendation is accepted, Waiting does not contribute to the search-match result; its requests remain above the empty-result message. Rewrite R4, Pass A and the test to agree.

   Also qualify “only one line under the top row”: an already-open **Add a person** form must remain intact under R1’s “untouched” promise. Add a test with that form partly completed, then a no-match search, then clearing the search. Its typing must survive.

3. **The open-row exception changes the ruled search destination.**

   R6 normally gives the upper group priority, but reverses that priority when the man’s row is open in his home fold. After U5, that means a View or Plan holder can appear under his home squadron during a search, with his row omitted from “From other squadrons”.

   D2652 N13(d) specifies both **once** and **in “From other squadrons”**. It contains no exception for an open row. D2730 Q6’s “one opened row” does not authorise changing the search destination.

   **Exact change:** remove the open-row exception as an assumed reading. Preserve the pending edit separately from where the search result is displayed, and use the ruled destination after U5. If keeping the editor in its original fold is preferred, put that exception to the owner with a drawing and name the ruling it changes.

   For U4 alone, explicitly label People as a temporary destination until U5. Do not claim that N13(d) itself specifies this intermediate arrangement. Test the actual page with a Plan holder opened in his fold before searching, not merely the model supplied with an “open place”.

4. **U3’s instruction and the section-1 handoff need explicit reconciliation.**

   U3’s head says the group containing an open row “stays drawn open … whatever the search does”. U4 reinterprets that as an invisible remembered fold state. That is a changed instruction, not a confirmed description of what U3 will build.

   The recommendation to hide a nonmatching group while retaining its edit fits D2647. But the older People tests prove preservation of a hidden **row**; they do not prove what happens to its **heading**.

   There is another dependency: section 1’s KR plan changes the reports from **changed work** to **open work with a closer**, including unchanged rows. U4’s blanket demand that the existing pins remain unchanged does not acknowledge that transition.

   **Exact change:** make Pass 0 resolve both contracts before Pass A:
   - Explicitly narrow U3’s instruction: a matching, visible group containing the editor remains open; a nonmatching group hides without losing its pending edit.
   - Check whether KR has landed, retain its registration of hidden open work and its silent close, and identify any legitimately changed pins.
   - Require every page-visibility check, landing and press-time check to use the same group placement and search result as the rendered page.

   Add a control-driven test: edit a row, hide its entire group by searching, pick another squadron, return and clear the search. Under D2825, the old edit must be gone, with nothing saved and no refusal.

5. **Archived does not currently remember the pre-search fold state the brief promises.**

   R3 says clearing the search restores each fold “as he left it”, citing today’s Archived state. Today, each search change replaces Archived’s explicit open/closed choice with the search-controlled state. Clearing a search therefore closes an Archived fold that was manually open beforehand.

   U3 introduces separate ordinary and search-time choices for the new squadron folds; it does not specify that repair for Archived. U4’s tests check restoration for squadron folds only.

   **Exact change:** add Archived’s pre-search choice and search-time override to Pass B, using the same behaviour as the squadron folds. Add tests for:
   - manually open Archived → search elsewhere → clear → still open;
   - initially closed Archived → matching search → clear → closed;
   - manually close it during a matching search → it stays closed until the query changes.

   This is necessary to deliver D2647’s restoration promise, not a new preference question.

6. **The group model does not explicitly distinguish absence, search hiding and folding.**

   Pass A offers one “shows” answer. U6 needs two different answers: an absent group has **no jump**, while an existing group hidden by search keeps a **disabled jump**. A matching group folded by hand must retain its heading and must not produce “Nobody matches.”

   The empty cases also differ: U5’s empty “From other squadrons” remains present, empty Incoming and Outgoing do not, U3 omits an empty squadron, and today Archived is absent when its applicable count is zero. “No search typed: nothing hides” obscures those distinctions.

   **Exact change:** specify separate answers for:
   - whether the group exists without this search;
   - whether its eligible rows match the search and ticks;
   - whether its heading is shown;
   - whether its contents are expanded.

   Restrict “nothing hides” to groups that otherwise exist. Keep whole heading counts separate from matching-row counts and the Showing line. Add tests for each empty case and for manually folding the only matching group. Hand these distinctions to U5 and U6 explicitly.

7. **The principal hidden-edit test does not create an edit.**

   The proposed test has Hunter open Ranger’s short row and pick **View**. In the named test world, Ranger already holds View of 149. Picking View creates no pending change.

   Before KR, the expected changed-work report is false. After KR, an open-work report can be true even though there is no pending edit. Either way, the test does not prove that hiding and restoring the group preserves an unsaved choice.

   **Exact change:** pick **None**, assert that the row shows an unsaved change and that the stored right remains View, then hide and restore it. Assert that None remains selected, the stored right is still View, and Cancel discards the choice.

   Extend the privacy tests beyond Ranger in a squadron fold: search a foreign **Plan holder’s sign-in while he is on People**, with and without ticks and with his row open. Compare headings, counts and the Showing line with an unrelated no-match query; then prove his callsign still finds him. Otherwise a correct fold matcher can conceal an incorrect People matcher.

   **I found no established disclosure route through the app’s controls in this draft.** R5’s intended rule is sound; these are missing tests of its different routes, not a claimed leak.

8. **Required checks are presented as optional decisions.**

   Open point 7 asks whether to add the security reader. D1411 already requires that reader for changes to what one person sees of another. Open point 8 likewise asks whether the drawing check runs now, although D1494–D1495 already require it during the build and after fixes.

   The suggested WALK tier also overlooks the checklist’s question 7, “who may do or see something”. The brief itself identifies search visibility as protecting another squadron’s sign-in.

   **Exact change:** make the security read and U4’s drawing checks mandatory. Replace the WALK guess with FULL under question 7; it may share the batch’s FULL check under D485, with U4’s cases explicitly included.

The eight open points should be assigned as follows:

| Open point | Recommended answer and who decides |
|---|---|
| **1. Three headings in U5** | **Yes. Builder/orchestrator scheduling decision.** Amend the U4/U5 responsibility list and move the associated fold tests with the headings. |
| **2. Waiting outside search** | **Reasonable, but the owner decides the new combined result.** Draw it first; repair the contradiction in point 2. |
| **3. Archived independent of People** | **Recommended.** It preserves archived-only finds. Its newly isolated appearance needs the owner’s look before building. |
| **4. Showing line and separators** | **Recommended with limits.** Keep the Showing line with People; preserve the drawn separator boundaries, rather than adding a separator between every pair of groups. Builder handles the mechanics; the undrawn arrangement needs the owner’s look. |
| **5. Once while searching** | **Upper-group priority is the right direction. The open-row exception is not authorised.** Any exception to the final ruled destination is the owner’s choice. |
| **6. Hidden group retains its edit** | **Recommended under D2647.** Builder/orchestrator explicitly reconciles U3 and preserves the edit. Keeping a nonmatching group visible instead would change the ruled search behaviour. |
| **7. Security reader** | **Required.** No new owner answer needed. |
| **8. Drawing check in U4** | **Required.** No new owner answer needed. |

Rulings: none this session. Walk: not run; this was a plan review.

- **1 — must fix:** restore the drawing blockers.
- **2 — must fix:** reconcile Waiting, the empty result and an open Add form.
- **3 — must fix:** remove or obtain approval for the search-destination exception.
- **4 — must fix:** reconcile U3 and KR before implementation.
- **5 — must fix:** preserve Archived’s pre-search fold choice.
- **6 — should fix:** distinguish absent, search-hidden and folded groups.
- **7 — must fix:** make the hidden-edit test exercise a real pending change; broaden privacy coverage.
- **8 — must fix:** require the security read, drawing checks and appropriate FULL coverage.

