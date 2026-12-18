
codex
Read-only scenario design for **PAGES-FOLLOWS-MAIN**, based on the supplied exported copy. **No files changed. No scenarios executed.** These are tests to run, not confirmed findings.

Use **Main**, **Preview 1** and **Preview 2** for the three addresses in the brief. Within each run, all three must share one browser context and one local address. Repeat app scenarios in Chromium and WebKit at phone and desktop sizes. Create records through the app’s controls, using distinctive text such as “MAIN”, “ONE” and “TWO”. Save and inspect pictures of the decisive results.

Do not use `?fresh=1` for ordinary persistence tests. A new preview starting with demo data is correct. Separate tabs do not promise live synchronisation: reload before judging what was durably saved. The project also records a Windows WebKit limitation saving document files; compare that behaviour with the unchanged main build before calling it a new fault.

The scenarios below are ranked in the order I would investigate.

1. **A successful publish actually reaches the public preview**

   **Steps:** After this pull request’s publishing run finishes, open its exact GitHub preview address in a fresh tab. Sign in, open Leave War and Tracker, make a distinctive input, then reload. Independently check that the files served publicly match the build that the run published. Open the main link alongside it.

   **EXPECTED:** The preview serves this pull request’s build, all three areas open, and its input survives reload. The main link still serves the main build and does not acquire the input.

   **Source:** D3356; the publishing workflow’s separate main and preview destinations.

   **Why it could fail:** Updating the publishing branch is not proof that GitHub has updated the public site. A missing deployment, wrong address or wrong asset location can leave a green run serving nothing, an older build or the main app.

2. **Three links start separately and keep separate records**

   **Steps:** On Main, change a day note, add an input and change one editable qualification. Open Preview 1 for the first time and inspect those exact places before editing anything. Give it different values. Repeat with Preview 2. Close the tabs, reopen all three and inspect the same people and dates.

   **EXPECTED:** Each first-time preview starts with its own demo world. Subsequently each link retains only its own changes. None borrows another link’s records or treats another link’s first boot as its own completed setup.

   **Source:** D3356; the saved-data contract’s first-boot and reload rules.

   **Why it could fail:** A first read, setup marker or record scan could reach the shared browser store before separation takes effect.

3. **Documents stay separate, including their actual contents**

   **Steps:** On each link, create a medical input for the same person and date. Attach a file with the same filename but visibly different contents: MAIN, ONE or TWO. Reload, open each document from its input and from Medical, and inspect its contents. On Preview 1, delete the input, press Undo, then reopen its document and reload again.

   **EXPECTED:** Each link shows its own file contents after reload. Undo restores Preview 1’s input with its document. Main and Preview 2 retain their inputs and files throughout.

   **Source:** D3356; the attachment contract says files survive reload and are retained so Undo can restore their owning input.

   **Why it could fail:** The input’s text record could be separated correctly while the document drawer remains shared, or the preview’s replacement drawer could fail with real files despite passing a simulated test.

4. **Preferences read during startup belong to the right link**

   **Steps:** On Main, hide the Tracker bar and widen the Scheduler Board’s side panel. Open a previously unused Preview 1 and inspect both before changing them. Give each preview a different panel width and Tracker bar choice. For the same signed-in person, choose a different Tracker course, chart and student on each link. Sign out, sign back in and reload.

   **EXPECTED:** Main’s choices do not become either preview’s starting choices. Each link remembers its own settings and each person’s own Tracker place.

   **Source:** D3356; D376; the saved-data contract’s browser preference entries.

   **Why it could fail:** These preferences bypass the main record-saving route, and some are read while modules first load.

5. **Leaving immediately after an edit saves to the departing link**

   **Steps:** In Preview 1, commit a distinctive day-note edit, then immediately navigate that same tab to Main without waiting for the saving indicator. Make a Main edit and navigate to Preview 2. Use Back and Forward, then reload each link. Repeat with an input save and a Tracker mark.

   **EXPECTED:** Every accepted edit that saves successfully belongs to the link on which it was made. Returning from browser history never shows another link’s world. Any warning about an unsuccessful save is recorded and respected.

   **Source:** D3356; the leaving-page contract requires pending browser saves to flush when the page is left or hidden.

   **Why it could fail:** A delayed save, restored page or retained reference to the wrong store could write after navigation into the wrong place.

6. **An old open tab cannot overwrite another link’s later work**

   **Steps:** Open all three links before making changes. In Main, change an input and save it. In Preview 1, change the corresponding demo input differently, then visit another page and return. In Preview 2, delete its corresponding input. Return to the still-open Main tab and make an unrelated edit. Reload all three. Repeat with Tracker marks.

   **EXPECTED:** Main retains Main’s change, Preview 1 retains its change, and Preview 2 retains its deletion. No later save copies an old tab’s world over another link’s work.

   **Source:** D3356. Immediate updates between tabs are not required by today’s browser-storage contract.

   **Why it could fail:** Long-lived in-memory records, background writes or responses to another tab’s storage activity could cross the link boundary.

7. **A failed-download recovery note cannot redirect another link**

   **Steps:** On Preview 1, have the browser driver block the Tracker download. Open Tracker, restore the connection and press Retry. After the reload reaches sign-in, navigate the same tab to Preview 2 before signing in. Sign in there. Within ten minutes, return to Preview 1 and sign in. Repeat with Main’s Leave War recovery note and a preview in the opposite order.

   **EXPECTED:** The other link opens normally and neither consumes nor follows the pending recovery note. Returning to the original link reopens the failed page once. A later ordinary sign-in does not keep reopening it.

   **Source:** D3356; D1633 and D1635.

   **Why it could fail:** The recovery note uses tab storage, which is separate from the main saved records and survives navigation within the same tab.

8. **A failed save stays confined to one tab and link**

   **Steps:** Establish saved inputs and Tracker marks on all three links. Reopen Preview 1 with `?savefail`, change an input and a Tracker mark, then press Retry. Keep that tab open while saving new work on Main and Preview 2. Finally leave the failing tab, accepting any leave warning, and reopen Preview 1 without the switch.

   **EXPECTED:** Preview 1 reports the failed save, and Retry does not claim success while the switch remains active. The Tracker does not contradict the warning by claiming the work is saved. Main and Preview 2 save normally. Reopening Preview 1 shows its last successfully saved state.

   **Source:** D1666; D3356; the Tracker’s saving-status contract.

   **Why it could fail:** The failure wrapper could surround the wrong store, or saving status and retry work could become associated with another link.

9. **Temporary modes do not replace a link’s saved world**

   **Steps:** With distinctive records already saved, open Preview 1 with `?fresh=1`. Make temporary changes in Inputs, Leave War and Tracker. Return to its ordinary address. Repeat with `?nostore`, including an attempted document attachment. While each temporary session is open, inspect Main and Preview 2.

   **EXPECTED:** Ordinary Preview 1 returns to its previously saved records. Temporary record changes reach none of the three saved worlds. `?nostore` shows “Not kept”; Tracker does not claim durable saving. Deliberately fresh mode is not required to show that warning.

   **Source:** D3356; D1901; the backend-selection and attachment contracts.

   **Why it could fail:** One module could continue writing browser records while the others use temporary memory, or fall back to Main’s store.

10. **Leave War decisions stay within their link across every related page**

    **Steps:** On each link, open a future period for bidding and give the same member sufficient leave balance through the normal controls. Sign in as that member and place a distinct bid. On Preview 1, sign in as admin and approve its bid. Inspect Approvals, the grid, Balances, Inputs and the schedule. Sign back in as the member and inspect the bell. Reload all three links.

    **EXPECTED:** Preview 1’s approved leave agrees across its pages and survives reload. Its member receives its decision notice. Main and Preview 2 retain their own pending bids and balances, with no Preview 1 approval or notice.

    **Source:** D3356; D1142; D263; the saved-data contract for Leave War and Inputs.

    **Why it could fail:** Approval writes several related records through different parts of the app. Separating only the bid or only the resulting input would leave inconsistent worlds.

11. **Tracker imports and broad deletions cannot sweep another link**

    **Steps:** On all three links, use matching course and syllabus names but different students, marks and event details. On Preview 1, export its course with students and marks. Change its marks, import its exported file through File, and answer the normal questions. Then delete a temporary course or duplicated syllabus there. Reload all links and export their records for comparison.

    **EXPECTED:** Preview 1’s import and deletion affect only Preview 1. Main and Preview 2 retain their courses, students, marks and details. Each export contains that link’s records only.

    **Source:** D3356; D121; the Tracker’s saved-data and import/export contracts.

    **Why it could fail:** Import, export and deletion enumerate families of records. A single-record save can work while these wider scans reach another link.

12. **Clearing history or old clutter clears only the selected link**

    **Steps:** On each link, create distinct calendar notes outside the displayed week and make edits that appear in History. On Preview 1, use Admin → Data to clear old clutter in the chosen period, completing both presses. Inspect the result, press Undo, then repeat the clear. Separately clear edit history for a period containing its test edits. Reload all three links.

    **EXPECTED:** Only Preview 1’s eligible calendar items and history entries are removed. Its leave, medical entries and saved weeks remain. Main and Preview 2 retain their own items and history. Undo of clutter clearing restores only Preview 1’s items.

    **Source:** D3356; the two clearing controls’ own stated scope; the clutter-clearing contract.

    **Why it could fail:** A clearing operation may enumerate more records than an ordinary edit, or count one link’s records and delete another’s.

13. **Undo and Redo cannot cross a link or sign-in boundary**

    **Steps:** Keep Main and Preview 1 open. Make different edits to the corresponding schedule note on each. Press Undo and Redo on Preview 1, inspecting Main after each. Repeat with a Tracker mark. Sign out of Preview 1, sign in as the member and inspect Undo. Reload and check the saved results.

    **EXPECTED:** Undo and Redo affect only the current link’s own changes. Signing out clears the departing person’s Undo list. Reload preserves the final saved records, but not the session’s Undo history.

    **Source:** D3356; D148; the saved-data contract’s session-only Undo rule.

    **Why it could fail:** Restoring an earlier snapshot might write through a shared destination even when the original edit was separated correctly.

14. **Account changes on a preview do not change access elsewhere**

    **Steps:** Confirm the member can sign in on all three links. On Preview 1, sign in as admin and suspend that member through Admin → Users. Sign out and attempt the member’s sign-in there. Try the same member on Main and Preview 2. Re-enable the account on Preview 1 and retry. Also add one new person and account on Preview 1 and inspect the other links’ Users lists.

    **EXPECTED:** Suspension and re-enabling apply only to Preview 1. The new person and account appear only there. Main and Preview 2 keep their original access and roster.

    **Source:** D3356; D280 and D166.

    **Why it could fail:** Account and roster records share the settings store with startup information; an overlooked read can make a preview change who can enter Main.

15. **Main behaves as before when separation is not requested**

    **Steps:** Using the unchanged main build, create fresh test records through the controls: a schedule edit, published day, input with document, Leave War bid, Tracker mark and view preference. Serve the changed main build at the same address without resetting the browser. Reopen every item, make one further edit and reload. Repeat the ordinary task sequence on both builds for comparison.

    **EXPECTED:** The changed main build retains the newly created work and behaves as the unchanged build does. Its document contents, published version and saved choices remain intact; further edits persist normally.

    **Source:** The separation contract says builds without a preview setting install nothing; the saved-data contract.

    **Why it could fail:** Merely importing the new startup code could alter Main’s storage or startup order. This tests current, newly created data—not repair of obsolete stored data.

16. **Updating one preview keeps its saved work and recovers old open tabs**

    **Steps:** Save distinctive work on Preview 1 and leave a tab open before visiting Tracker or Leave War. Publish a newer build to that same preview address. Open a fresh tab to check the update, then attempt the unopened page in the old tab. If its download fails, press Retry. Inspect all three links after reload.

    **EXPECTED:** Preview 1’s new build reads Preview 1’s saved work. The old tab either opens the page or offers working recovery; successful Retry returns to the failed page after sign-in and keeps saved work. Main and Preview 2 remain unchanged.

    **Source:** D3356; D1633, D1635 and D1638.

    **Why it could fail:** A rebuild could change the preview’s storage identity, fetch page files from Main, or remove files still needed by an open tab without recoverable handling.

17. **Concurrent publishes preserve every other destination**

    **Steps:** In a disposable publishing setup, establish a main build and two previews with distinguishable versions. Overlap a main update with a Preview 1 update. Repeat with both previews updating together, then with Preview 1 being removed while Preview 2 updates. Open every surviving address and its lazy-loaded pages after completion.

    **EXPECTED:** Every completed update remains present. Main updates preserve both previews; preview updates preserve Main and each other; removal affects only the requested preview. No surviving page has missing styles or scripts.

    **Source:** D3356; the publisher’s contract that each operation changes only its own destination.

    **Why it could fail:** Two publishers can start from the same old site contents. A retry that uses that stale copy can silently erase the other completed update.

18. **Closing and reopening a pull request cannot resurrect or erase the wrong site**

    **Steps:** In the disposable setup, start a slow preview update and close its pull request before publishing finishes. Confirm the preview is removed. Reopen it and let the preview rebuild. Repeat after changing the request so its remaining difference is notes only. Include a close caused by an authorised merge as a separate event case.

    **EXPECTED:** A closed request’s preview is taken down and is not resurrected by an older run. Reopening an app-changing request recreates its preview. Main and the other preview remain available. Closing must not leave an earlier preview stranded merely because the request now contains only notes.

    **Source:** The publishing workflow’s stated close/removal contract; D3356.

    **Why it could fail:** Filtering by changed files can skip cleanup, or cancellation can arrive after an older publisher has already begun writing.

19. **Main cannot move backwards or publish a revision whose checks failed**

    **Steps:** In a disposable workflow test, give two successive main revisions distinguishable builds. Complete the newer revision’s successful checks first and deliver the older successful completion later. Also exercise failed and cancelled checks, a notes-only merge, and the manual rebuild control while the current main revision’s checks have not passed.

    **EXPECTED:** An older completion never replaces a newer published main build. Failed or cancelled checks do not publish their revision. A manual rebuild must not bypass the stated requirement for Main’s checks. For a notes-only merge, **RECORD exactly which build remains served and whether a publishing run starts**; compare that with D3353’s “every merge” wording.

    **Source:** D3353; the workflow’s promise that Main publishes after its own checks pass.

    **Why it could fail:** Serial execution does not itself guarantee revision order. Manual dispatch and notes-only filtering follow different routes from the normal successful-check event.

20. **Vercel skips branches while Main can still catch up**

    **Steps:** Exercise the ignore decision with an app-changing branch, a first deployment of another branch, a notes-only Main change, an app-changing Main change and missing deployment history. Observe the connected service’s result where available. After a refused Main deployment, check the next successful Main deployment against the latest Main build.

    **EXPECTED:** Named non-main branches are skipped, including their first deployment. App-changing Main remains eligible to build; the existing notes-only rule remains intact. A later successful Main build includes the accumulated changes. Where the service supplies no branch identity, **RECORD the result and whether that route can deploy unmerged work**.

    **Source:** D3355; D3356; the existing Vercel ignore contract.

    **Why it could fail:** An absent or unexpected branch value can escape the branch check, while an incorrect comparison with the last deployment can leave Main permanently behind.

The control-driven clearing scenarios do not prove every low-level storage operation. Keep the focused storage tests beside this walk, particularly whole-store clearing and document-database listing and deletion. Likewise, separated records do not imply separate browser storage capacity.

**Walk: not run; scenario design only.**  
**Rulings: none this session.**
tokens used
194,276
Read-only scenario design for **PAGES-FOLLOWS-MAIN**, based on the supplied exported copy. **No files changed. No scenarios executed.** These are tests to run, not confirmed findings.

Use **Main**, **Preview 1** and **Preview 2** for the three addresses in the brief. Within each run, all three must share one browser context and one local address. Repeat app scenarios in Chromium and WebKit at phone and desktop sizes. Create records through the app’s controls, using distinctive text such as “MAIN”, “ONE” and “TWO”. Save and inspect pictures of the decisive results.

Do not use `?fresh=1` for ordinary persistence tests. A new preview starting with demo data is correct. Separate tabs do not promise live synchronisation: reload before judging what was durably saved. The project also records a Windows WebKit limitation saving document files; compare that behaviour with the unchanged main build before calling it a new fault.

The scenarios below are ranked in the order I would investigate.

1. **A successful publish actually reaches the public preview**

   **Steps:** After this pull request’s publishing run finishes, open its exact GitHub preview address in a fresh tab. Sign in, open Leave War and Tracker, make a distinctive input, then reload. Independently check that the files served publicly match the build that the run published. Open the main link alongside it.

   **EXPECTED:** The preview serves this pull request’s build, all three areas open, and its input survives reload. The main link still serves the main build and does not acquire the input.

   **Source:** D3356; the publishing workflow’s separate main and preview destinations.

   **Why it could fail:** Updating the publishing branch is not proof that GitHub has updated the public site. A missing deployment, wrong address or wrong asset location can leave a green run serving nothing, an older build or the main app.

2. **Three links start separately and keep separate records**

   **Steps:** On Main, change a day note, add an input and change one editable qualification. Open Preview 1 for the first time and inspect those exact places before editing anything. Give it different values. Repeat with Preview 2. Close the tabs, reopen all three and inspect the same people and dates.

   **EXPECTED:** Each first-time preview starts with its own demo world. Subsequently each link retains only its own changes. None borrows another link’s records or treats another link’s first boot as its own completed setup.

   **Source:** D3356; the saved-data contract’s first-boot and reload rules.

   **Why it could fail:** A first read, setup marker or record scan could reach the shared browser store before separation takes effect.

3. **Documents stay separate, including their actual contents**

   **Steps:** On each link, create a medical input for the same person and date. Attach a file with the same filename but visibly different contents: MAIN, ONE or TWO. Reload, open each document from its input and from Medical, and inspect its contents. On Preview 1, delete the input, press Undo, then reopen its document and reload again.

   **EXPECTED:** Each link shows its own file contents after reload. Undo restores Preview 1’s input with its document. Main and Preview 2 retain their inputs and files throughout.

   **Source:** D3356; the attachment contract says files survive reload and are retained so Undo can restore their owning input.

   **Why it could fail:** The input’s text record could be separated correctly while the document drawer remains shared, or the preview’s replacement drawer could fail with real files despite passing a simulated test.

4. **Preferences read during startup belong to the right link**

   **Steps:** On Main, hide the Tracker bar and widen the Scheduler Board’s side panel. Open a previously unused Preview 1 and inspect both before changing them. Give each preview a different panel width and Tracker bar choice. For the same signed-in person, choose a different Tracker course, chart and student on each link. Sign out, sign back in and reload.

   **EXPECTED:** Main’s choices do not become either preview’s starting choices. Each link remembers its own settings and each person’s own Tracker place.

   **Source:** D3356; D376; the saved-data contract’s browser preference entries.

   **Why it could fail:** These preferences bypass the main record-saving route, and some are read while modules first load.

5. **Leaving immediately after an edit saves to the departing link**

   **Steps:** In Preview 1, commit a distinctive day-note edit, then immediately navigate that same tab to Main without waiting for the saving indicator. Make a Main edit and navigate to Preview 2. Use Back and Forward, then reload each link. Repeat with an input save and a Tracker mark.

   **EXPECTED:** Every accepted edit that saves successfully belongs to the link on which it was made. Returning from browser history never shows another link’s world. Any warning about an unsuccessful save is recorded and respected.

   **Source:** D3356; the leaving-page contract requires pending browser saves to flush when the page is left or hidden.

   **Why it could fail:** A delayed save, restored page or retained reference to the wrong store could write after navigation into the wrong place.

6. **An old open tab cannot overwrite another link’s later work**

   **Steps:** Open all three links before making changes. In Main, change an input and save it. In Preview 1, change the corresponding demo input differently, then visit another page and return. In Preview 2, delete its corresponding input. Return to the still-open Main tab and make an unrelated edit. Reload all three. Repeat with Tracker marks.

   **EXPECTED:** Main retains Main’s change, Preview 1 retains its change, and Preview 2 retains its deletion. No later save copies an old tab’s world over another link’s work.

   **Source:** D3356. Immediate updates between tabs are not required by today’s browser-storage contract.

   **Why it could fail:** Long-lived in-memory records, background writes or responses to another tab’s storage activity could cross the link boundary.

7. **A failed-download recovery note cannot redirect another link**

   **Steps:** On Preview 1, have the browser driver block the Tracker download. Open Tracker, restore the connection and press Retry. After the reload reaches sign-in, navigate the same tab to Preview 2 before signing in. Sign in there. Within ten minutes, return to Preview 1 and sign in. Repeat with Main’s Leave War recovery note and a preview in the opposite order.

   **EXPECTED:** The other link opens normally and neither consumes nor follows the pending recovery note. Returning to the original link reopens the failed page once. A later ordinary sign-in does not keep reopening it.

   **Source:** D3356; D1633 and D1635.

   **Why it could fail:** The recovery note uses tab storage, which is separate from the main saved records and survives navigation within the same tab.

8. **A failed save stays confined to one tab and link**

   **Steps:** Establish saved inputs and Tracker marks on all three links. Reopen Preview 1 with `?savefail`, change an input and a Tracker mark, then press Retry. Keep that tab open while saving new work on Main and Preview 2. Finally leave the failing tab, accepting any leave warning, and reopen Preview 1 without the switch.

   **EXPECTED:** Preview 1 reports the failed save, and Retry does not claim success while the switch remains active. The Tracker does not contradict the warning by claiming the work is saved. Main and Preview 2 save normally. Reopening Preview 1 shows its last successfully saved state.

   **Source:** D1666; D3356; the Tracker’s saving-status contract.

   **Why it could fail:** The failure wrapper could surround the wrong store, or saving status and retry work could become associated with another link.

9. **Temporary modes do not replace a link’s saved world**

   **Steps:** With distinctive records already saved, open Preview 1 with `?fresh=1`. Make temporary changes in Inputs, Leave War and Tracker. Return to its ordinary address. Repeat with `?nostore`, including an attempted document attachment. While each temporary session is open, inspect Main and Preview 2.

   **EXPECTED:** Ordinary Preview 1 returns to its previously saved records. Temporary record changes reach none of the three saved worlds. `?nostore` shows “Not kept”; Tracker does not claim durable saving. Deliberately fresh mode is not required to show that warning.

   **Source:** D3356; D1901; the backend-selection and attachment contracts.

   **Why it could fail:** One module could continue writing browser records while the others use temporary memory, or fall back to Main’s store.

10. **Leave War decisions stay within their link across every related page**

    **Steps:** On each link, open a future period for bidding and give the same member sufficient leave balance through the normal controls. Sign in as that member and place a distinct bid. On Preview 1, sign in as admin and approve its bid. Inspect Approvals, the grid, Balances, Inputs and the schedule. Sign back in as the member and inspect the bell. Reload all three links.

    **EXPECTED:** Preview 1’s approved leave agrees across its pages and survives reload. Its member receives its decision notice. Main and Preview 2 retain their own pending bids and balances, with no Preview 1 approval or notice.

    **Source:** D3356; D1142; D263; the saved-data contract for Leave War and Inputs.

    **Why it could fail:** Approval writes several related records through different parts of the app. Separating only the bid or only the resulting input would leave inconsistent worlds.

11. **Tracker imports and broad deletions cannot sweep another link**

    **Steps:** On all three links, use matching course and syllabus names but different students, marks and event details. On Preview 1, export its course with students and marks. Change its marks, import its exported file through File, and answer the normal questions. Then delete a temporary course or duplicated syllabus there. Reload all links and export their records for comparison.

    **EXPECTED:** Preview 1’s import and deletion affect only Preview 1. Main and Preview 2 retain their courses, students, marks and details. Each export contains that link’s records only.

    **Source:** D3356; D121; the Tracker’s saved-data and import/export contracts.

    **Why it could fail:** Import, export and deletion enumerate families of records. A single-record save can work while these wider scans reach another link.

12. **Clearing history or old clutter clears only the selected link**

    **Steps:** On each link, create distinct calendar notes outside the displayed week and make edits that appear in History. On Preview 1, use Admin → Data to clear old clutter in the chosen period, completing both presses. Inspect the result, press Undo, then repeat the clear. Separately clear edit history for a period containing its test edits. Reload all three links.

    **EXPECTED:** Only Preview 1’s eligible calendar items and history entries are removed. Its leave, medical entries and saved weeks remain. Main and Preview 2 retain their own items and history. Undo of clutter clearing restores only Preview 1’s items.

    **Source:** D3356; the two clearing controls’ own stated scope; the clutter-clearing contract.

    **Why it could fail:** A clearing operation may enumerate more records than an ordinary edit, or count one link’s records and delete another’s.

13. **Undo and Redo cannot cross a link or sign-in boundary**

    **Steps:** Keep Main and Preview 1 open. Make different edits to the corresponding schedule note on each. Press Undo and Redo on Preview 1, inspecting Main after each. Repeat with a Tracker mark. Sign out of Preview 1, sign in as the member and inspect Undo. Reload and check the saved results.

    **EXPECTED:** Undo and Redo affect only the current link’s own changes. Signing out clears the departing person’s Undo list. Reload preserves the final saved records, but not the session’s Undo history.

    **Source:** D3356; D148; the saved-data contract’s session-only Undo rule.

    **Why it could fail:** Restoring an earlier snapshot might write through a shared destination even when the original edit was separated correctly.

14. **Account changes on a preview do not change access elsewhere**

    **Steps:** Confirm the member can sign in on all three links. On Preview 1, sign in as admin and suspend that member through Admin → Users. Sign out and attempt the member’s sign-in there. Try the same member on Main and Preview 2. Re-enable the account on Preview 1 and retry. Also add one new person and account on Preview 1 and inspect the other links’ Users lists.

    **EXPECTED:** Suspension and re-enabling apply only to Preview 1. The new person and account appear only there. Main and Preview 2 keep their original access and roster.

    **Source:** D3356; D280 and D166.

    **Why it could fail:** Account and roster records share the settings store with startup information; an overlooked read can make a preview change who can enter Main.

15. **Main behaves as before when separation is not requested**

    **Steps:** Using the unchanged main build, create fresh test records through the controls: a schedule edit, published day, input with document, Leave War bid, Tracker mark and view preference. Serve the changed main build at the same address without resetting the browser. Reopen every item, make one further edit and reload. Repeat the ordinary task sequence on both builds for comparison.

    **EXPECTED:** The changed main build retains the newly created work and behaves as the unchanged build does. Its document contents, published version and saved choices remain intact; further edits persist normally.

    **Source:** The separation contract says builds without a preview setting install nothing; the saved-data contract.

    **Why it could fail:** Merely importing the new startup code could alter Main’s storage or startup order. This tests current, newly created data—not repair of obsolete stored data.

16. **Updating one preview keeps its saved work and recovers old open tabs**

    **Steps:** Save distinctive work on Preview 1 and leave a tab open before visiting Tracker or Leave War. Publish a newer build to that same preview address. Open a fresh tab to check the update, then attempt the unopened page in the old tab. If its download fails, press Retry. Inspect all three links after reload.

    **EXPECTED:** Preview 1’s new build reads Preview 1’s saved work. The old tab either opens the page or offers working recovery; successful Retry returns to the failed page after sign-in and keeps saved work. Main and Preview 2 remain unchanged.

    **Source:** D3356; D1633, D1635 and D1638.

    **Why it could fail:** A rebuild could change the preview’s storage identity, fetch page files from Main, or remove files still needed by an open tab without recoverable handling.

17. **Concurrent publishes preserve every other destination**

    **Steps:** In a disposable publishing setup, establish a main build and two previews with distinguishable versions. Overlap a main update with a Preview 1 update. Repeat with both previews updating together, then with Preview 1 being removed while Preview 2 updates. Open every surviving address and its lazy-loaded pages after completion.

    **EXPECTED:** Every completed update remains present. Main updates preserve both previews; preview updates preserve Main and each other; removal affects only the requested preview. No surviving page has missing styles or scripts.

    **Source:** D3356; the publisher’s contract that each operation changes only its own destination.

    **Why it could fail:** Two publishers can start from the same old site contents. A retry that uses that stale copy can silently erase the other completed update.

18. **Closing and reopening a pull request cannot resurrect or erase the wrong site**

    **Steps:** In the disposable setup, start a slow preview update and close its pull request before publishing finishes. Confirm the preview is removed. Reopen it and let the preview rebuild. Repeat after changing the request so its remaining difference is notes only. Include a close caused by an authorised merge as a separate event case.

    **EXPECTED:** A closed request’s preview is taken down and is not resurrected by an older run. Reopening an app-changing request recreates its preview. Main and the other preview remain available. Closing must not leave an earlier preview stranded merely because the request now contains only notes.

    **Source:** The publishing workflow’s stated close/removal contract; D3356.

    **Why it could fail:** Filtering by changed files can skip cleanup, or cancellation can arrive after an older publisher has already begun writing.

19. **Main cannot move backwards or publish a revision whose checks failed**

    **Steps:** In a disposable workflow test, give two successive main revisions distinguishable builds. Complete the newer revision’s successful checks first and deliver the older successful completion later. Also exercise failed and cancelled checks, a notes-only merge, and the manual rebuild control while the current main revision’s checks have not passed.

    **EXPECTED:** An older completion never replaces a newer published main build. Failed or cancelled checks do not publish their revision. A manual rebuild must not bypass the stated requirement for Main’s checks. For a notes-only merge, **RECORD exactly which build remains served and whether a publishing run starts**; compare that with D3353’s “every merge” wording.

    **Source:** D3353; the workflow’s promise that Main publishes after its own checks pass.

    **Why it could fail:** Serial execution does not itself guarantee revision order. Manual dispatch and notes-only filtering follow different routes from the normal successful-check event.

20. **Vercel skips branches while Main can still catch up**

    **Steps:** Exercise the ignore decision with an app-changing branch, a first deployment of another branch, a notes-only Main change, an app-changing Main change and missing deployment history. Observe the connected service’s result where available. After a refused Main deployment, check the next successful Main deployment against the latest Main build.

    **EXPECTED:** Named non-main branches are skipped, including their first deployment. App-changing Main remains eligible to build; the existing notes-only rule remains intact. A later successful Main build includes the accumulated changes. Where the service supplies no branch identity, **RECORD the result and whether that route can deploy unmerged work**.

    **Source:** D3355; D3356; the existing Vercel ignore contract.

    **Why it could fail:** An absent or unexpected branch value can escape the branch check, while an incorrect comparison with the last deployment can leave Main permanently behind.

The control-driven clearing scenarios do not prove every low-level storage operation. Keep the focused storage tests beside this walk, particularly whole-store clearing and document-database listing and deletion. Likewise, separated records do not imply separate browser storage capacity.

**Walk: not run; scenario design only.**  
**Rulings: none this session.**
