Read commit `778e7ac0ee4b7ec8a8b7641c512a3c4c9a4270c2` (`git log -1`).

These are 38 ranked scenarios, not executed results. No files changed. I have not seen the other designer’s list or a report from this round.

“Plan” below means Build 1’s plan named in the brief. The later rulings take precedence: D3337 settles the Signed line; D3329 limits report readers and alerts to master admins; D2731 Q5 settles separate acknowledgements.

Use newly created reports and newly published versions throughout. Use one browser tab, signing out and in between people, with normal persistent storage. Before running, the host must prove each starting route as required by the walk-scripts guide. An unavailable control means **NOT WALKED**, never a pass through direct data changes.

1. **S1 — The board’s look at an older issued version.**  
   **Who/device:** Saber (142’s master admin), desktop.  
   **Setup/action:** On 149, publish an Original with an outside signer, then an amendment with different signers. Open the Scheduler Board, use the published-version look to select the Original, then the amendment, then return to the live copy.  
   **EXPECTED:** Each issued look shows that version’s four signers, with the outside signers’ frozen squadron numbers. Returning restores the latest published Signed line. **Source:** D3337; D95, D102; step-0 F9.  
   **Disproof:** The board substitutes today’s signers, drops a number, or retains the previous look’s line.

2. **S2 — Four names on the narrow phone Signed line.**  
   **Who/device:** Osprey (149’s member), phone at 375px.  
   **Setup/action:** Publish a new 149 day with a local CUR CK signer and three eligible outside signers bearing long callsigns, created through ordinary account and Quals controls. Open its View-only Sched and scroll through the complete day heading.  
   **EXPECTED:** All four names remain readable; outside names carry their numbers; a name and its number stay together when the line wraps. Phone wording remains names only. **Source:** D3337 and its approved card T; D102.  
   **Disproof:** A name disappears, splits from its number, overlaps another control, or is cut off.

3. **S3 — A move must not rewrite a newly published day.**  
   **Who/device:** Saber (142’s master admin) and Kestrel (149’s admin, temporarily made a master admin for the move), desktop and phone.  
   **Setup/action:** Publish a new 149 day signed by the 142 master admin. Have the second master admin move the signer to 149 through the production move control. Reload and reopen the old day on View-only Sched, the board and Edit Schedule. Repeat with a locally signed day whose signer subsequently moves away.  
   **EXPECTED:** The first day retains “Saber · 142”; the second retains its originally plain local name. Neither acquires today’s affiliation. **Source:** D3337; D2249.  
   **Disproof:** Moving changes either old Signed line. If the transfer control is absent, record **NOT WALKED** for the move portion.

4. **S4 — An amendment must freeze its own signers.**  
   **Who/device:** Hunter (142’s admin, Plan of 149, Scheduler tick enabled), desktop.  
   **Setup/action:** Publish 149’s Original with local signers. Make a schedule change, complete the required sign-offs using the outside Plan holder, and publish AL1. Open both versions.  
   **EXPECTED:** AL1 carries “Hunter · 142” in the relevant position; the Original retains its own local signers. **Source:** D3337; D2731 Q7; step-0 F9.  
   **Disproof:** Only the Original path adds numbers, or AL1 rewrites the Original.

5. **S5 — Working sign-off boxes beside an unchanged issued line.**  
   **Who/device:** Kestrel (149’s admin), desktop.  
   **Setup/action:** Publish a day with an outside signer. Make a further change and select different signers for the next amendment without publishing it. Compare the boxes with the Signed line on Edit Schedule and the board.  
   **EXPECTED:** The boxes describe the next signing; the Signed line still describes the last published version, including its frozen number. **Source:** D102; D3337; Plan §19.8.  
   **Disproof:** Editing a box silently changes the issued Signed line.

6. **S6 — Every option against its closed box.**  
   **Who/device:** Kestrel (149’s admin), desktop.  
   **Setup/action:** Open CUR CK, SKED CK, PLANNED BY and APPROVED BY individually. In each eligible list, select a local signer, an outside Plan holder and an outside master admin in turn. Inspect the closed box after every selection.  
   **EXPECTED:** Local names remain plain. Each eligible outside name reads “name · squadron” both in the option and in the closed box, without squadron colour. CUR CK remains local-only. **Source:** D2655 D12; D2646; D2245; step-0 F9.  
   **Disproof:** An option is correct but its closed box loses the number, or one of the three extended lists behaves differently.

7. **S7 — Adding labels must not change who can sign.**  
   **Who/device:** Hunter (142’s admin, Plan of 149, initially without the Scheduler tick), desktop.  
   **Setup/action:** Inspect 149’s lists before and after another authorised admin enables the Scheduler tick. Also inspect a day for which the person does not hold Plan, using the available dated-access setup.  
   **EXPECTED:** Outside Plan holders require the Scheduler tick and applicable Plan; outside master admins require the Scheduler tick. Eligible outsiders follow the day’s own people in the three extended lists. CUR CK gains none. **Source:** D2245; Plan §19.8.  
   **Disproof:** The new number makes an ineligible person selectable, removes an eligible one, or changes CUR CK’s membership.

8. **S8 — The phone’s native picker and its closed result.**  
   **Who/device:** Kestrel (149’s admin), phone.  
   **Setup/action:** Open each sign-off picker, select an eligible outside signer, close it, then reopen and cancel a different choice. Repeat using a local signer.  
   **EXPECTED:** The browser’s own picker remains; outside options and closed boxes use the dot and number in plain text. Cancelling preserves the previous choice. **Source:** D2646; D2655 D12; Plan §19.8.  
   **Disproof:** An app-drawn list replaces the native picker, the number disappears on closing, or cancellation changes the signature.

9. **S9 — Published names survive leaving the loaded week.**  
   **Who/device:** Saber (142’s master admin), desktop.  
   **Setup/action:** Publish a new 149 day with an outside signer. Visit another week and squadron, return, reload, then Logout and sign in again. Inspect all three Signed-line surfaces.  
   **EXPECTED:** The same issued names and numbers survive every return. **Source:** D3337; step-0 F9.  
   **Disproof:** The number exists only until the week unloads, reloads or changes reader.

10. **S10 — Undo immediately after changing a sign-off.**  
    **Who/device:** Kestrel (149’s admin), desktop.  
    **Setup/action:** On a working copy above a published day, change an eligible sign-off from local to outside. Press the top-bar Undo, then Redo.  
    **EXPECTED:** The working box follows the ordinary Undo/Redo result with the appropriate label; the issued Signed line remains unchanged throughout. **Source:** Plan §19.8; D102; D3337.  
    **Disproof:** Undo loses only the number, restores the wrong person, or alters the issued signature.

11. **S11 — The board’s own bell must reach bug reports.**  
    **Who/device:** Saber (142’s master admin), desktop and phone.  
    **Setup/action:** Leave a new report unread, with unrelated urgent bell items resolved. Open the Scheduler Board and press its own bell.  
    **EXPECTED:** This bell provides the report route to Help; the report is visible before this master admin’s report alert is acknowledged. **Source:** Plan §19.6; D3329; D2731 Q5.  
    **Disproof:** Only the main top-bar bell notices reports, the board traps the route, or the alert disappears without the reports being shown.

12. **S12 — A report from a squadron switched off under Show.**  
    **Who/device:** Saber (142’s master admin) and Osprey (149’s member), phone.  
    **Setup/action:** Switch 149 off under Show, then have the member file a new 149 report. Sign back in as the master admin, inspect the bell, reload, and inspect it again before opening Help.  
    **EXPECTED:** The report rings the master admin’s bell despite 149 being off, including after reload. Help contains the report. **Source:** D3329; D3338.  
    **Disproof:** Switching 149 off suppresses or clears its report alert.

13. **S13 — Two master admins, two separate looks.**  
    **Who/device:** Saber (142’s master admin) and Kestrel (149’s admin, promoted to master admin for this scenario), desktop.  
    **Setup/action:** File a fresh report after both hold the role. Establish that both have an unread report alert. Let only the first open Help; Logout and sign in as the second. Then reverse the sequence with another report.  
    **EXPECTED:** Each look clears only that master admin’s report alert. Both acknowledgements survive later sign-ins. **Source:** D2731 Q5; step-0 F11; D3329.  
    **Disproof:** One person’s look clears the other’s alert, or signing back in restores an already acknowledged alert.

14. **S14 — A later report must ring again.**  
    **Who/device:** Saber (142’s master admin) and Ranger (142’s member), desktop.  
    **Setup/action:** Have the master admin read report A. The member then sends report B. Return as the master admin without opening Help first.  
    **EXPECTED:** B rings the bell again; A’s acknowledgement does not cover future reports. After Help is opened, both reports remain listed. **Source:** Plan §19.6’s acknowledgement per report and admin; D2731 Q5.  
    **Disproof:** Reading A permanently silences reports, or reading B removes A.

15. **S15 — A member’s Logout must not lose the report.**  
    **Who/device:** Osprey (149’s member) and Saber (142’s master admin), phone.  
    **Setup/action:** Send a distinctive report through Help, wait for saving to finish, Logout, reload the sign-in page, and sign in as the master admin.  
    **EXPECTED:** The bell reports unread work and Help contains the exact report, filed by the member for 149. **Source:** Plan §19.6; D2628 C5 as narrowed by D3329.  
    **Disproof:** The report disappears, its words change, or it becomes the next signed-in person’s report.

16. **S16 — A master admin who has never opened that squadron.**  
    **Who/device:** Saber (142’s master admin), desktop.  
    **Setup/action:** In the same saved world, create reports for 149 and 150. Sign in fresh as the master admin and open Help directly from 142 without first viewing either other squadron.  
    **EXPECTED:** Both reports are present in the single list. **Source:** Plan §19.6, point 1; D3329.  
    **Disproof:** A report appears only after visiting its squadron.

17. **S17 — A master admin reports while viewing another squadron.**  
    **Who/device:** Saber (142’s master admin), desktop.  
    **Setup/action:** Pick 150, open Help, send a uniquely worded report, then return to 142 and reload.  
    **EXPECTED:** The report belongs to 150 and retains the actual filer’s identity. Its Help title carries grey “150”. **Source:** D2628 C5; Plan §19.6 V25; D3329.  
    **Disproof:** It is stamped 142 because that is the filer’s home, or changes squadron when the picker changes.

18. **S18 — Filing from View-only Help.**  
    **Who/device:** Hunter (142’s admin, View of 150) and Ranger (142’s member, View of 149), phone.  
    **Setup/action:** Each picks the squadron they may only view, opens Help through the phone menu and sends a report. A master admin subsequently reads both.  
    **EXPECTED:** Each report names its real filer and the squadron being viewed when sent. Neither filer gains the master-admin report list. **Source:** Plan §19.6’s filing rule; D2628 C5; D3329.  
    **Disproof:** View-only users cannot file, reports use their home squadron, or filing exposes other people’s reports.

19. **S19 — Own admins and Plan holders lose report-reading privileges.**  
    **Who/device:** Kestrel (149’s admin) and Hunter (142’s admin, Plan of 149), desktop and phone.  
    **Setup/action:** Leave fresh 142 and 149 reports unread. Sign in as each admin, visit home and the permitted other squadron, inspect the bell and open Help directly.  
    **EXPECTED:** Neither receives a bug-report alert or the shared Bug reports list. The reporting form remains usable. **Source:** D3329, narrowing D2628 C5.  
    **Disproof:** Home-admin status or Plan still exposes the list or rings for reports.

20. **S20 — A former master admin must lose the list.**  
    **Who/device:** Kestrel (149’s admin, initially a master admin) and Saber (142’s master admin), desktop.  
    **Setup/action:** The first opens the shared list. The second removes the first’s master-admin role through Admin → Users. Sign in afresh as the former master admin and reopen Help with reports still present.  
    **EXPECTED:** The shared list and report alert are unavailable under the current ordinary-admin role. **Source:** D3329.  
    **Disproof:** Previously seeing the list grants continuing access after the role ends.

21. **S21 — A member’s own receipt and another member’s report.**  
    **Who/device:** Ranger (142’s member) and Osprey (149’s member), phone.  
    **Setup/action:** Each files a distinct report in turn. Sign back in as the first, open Help, reload, and inspect any “Your reports” section.  
    **EXPECTED:** **RECORD exactly what it says** about the filer’s own reports, including persistence and any squadron number. Another person’s report and the shared master-admin list must not appear. **Source:** Brief’s expressly unresolved filer-view reading; Plan §19.6’s own-report restriction; D3329.  
    **Disproof:** Another filer’s text is exposed. A change to the own-report receipt is recorded separately, not declared wrong solely from the host’s reading.

22. **S22 — An ordinary admin’s own sent report.**  
    **Who/device:** Kestrel (149’s admin), desktop.  
    **Setup/action:** Send a report, leave Help, return, then Logout and sign in again. Inspect what remains beneath the form.  
    **EXPECTED:** **RECORD exactly what it says** about the admin’s own report. No shared Bug reports list or report alert is available. **Source:** Brief’s filer-view reading; D3329.  
    **Disproof:** Other people’s reports become visible, or the report itself is missing when a master admin later checks it.

23. **S23 — A master admin using the member view.**  
    **Who/device:** Saber (142’s master admin, switched to the member view), phone.  
    **Setup/action:** With an unread report waiting, switch to the member view at home. Open Help, then return to the admin view and inspect the report alert.  
    **EXPECTED:** **RECORD exactly what it says**, whether the shared list is shown and whether this visit acknowledges the report. Do not silently decide whether “master admins only” refers here to the account or the active view. **Source:** D3329; D2253; brief’s requirement to distinguish readings.  
    **Disproof:** Record the exact sequence for a ruling check; this scenario has no invented pass condition for that intersection.

24. **S24 — Filing must not occupy Undo.**  
    **Who/device:** Ranger (142’s member), phone.  
    **Setup/action:** Make a permitted change to an own input. Send a report through Help. Immediately press the app’s Undo, then inspect the input and have a master admin inspect the report. Repeat with Redo.  
    **EXPECTED:** Undo and Redo act on the input change; the report stays filed exactly once. **Source:** Plan §19.6, point 3 and V26.  
    **Disproof:** Undo removes the report, becomes stuck behind a refused report undo, or Redo duplicates it.

25. **S25 — Reading must not occupy Undo or relight the report alert.**  
    **Who/device:** Saber (142’s master admin), desktop.  
    **Setup/action:** Make a reversible schedule change, open Help to acknowledge a report, and immediately press Undo. Then press Redo.  
    **EXPECTED:** The schedule change is undone and redone; the report stays present and acknowledged for this master admin. **Source:** Plan §19.6, point 3 and V24; D2731 Q5.  
    **Disproof:** Undo targets the acknowledgement, relights the report alert or blocks the earlier change.

26. **S26 — One chronological list, with grey numbers.**  
    **Who/device:** Saber (142’s master admin), desktop and phone.  
    **Setup/action:** Send distinguishable reports from 149, then 142, then 150 at different times. Open Help from each squadron and scroll the entire list.  
    **EXPECTED:** The same three reports appear newest first in one list, without squadron headings. Each title line carries its correct grey number, independent of Show colours. **Source:** D2628 C5; D2655 D9; D2731 Q6; D3329.  
    **Disproof:** Reports group by squadron, disappear on a pick, reorder by squadron, or acquire bell colours.

27. **S27 — Acknowledgement through both Help doors.**  
    **Who/device:** Saber (142’s master admin), desktop and phone.  
    **Setup/action:** With report A unread, visit other pages and open and close the phone menu without entering Help. Then open Help through its page entry. For report B, reach Help by pressing the bell.  
    **EXPECTED:** Ordinary navigation leaves the report alert unread. Both routes that actually display Help acknowledge this master admin’s reports. **Source:** Plan §19.6; D2731 Q5.  
    **Disproof:** A hidden Help page acknowledges reports, or only one visible route does so.

28. **S28 — Blank submission and every offered category.**  
    **Who/device:** Osprey (149’s member), phone.  
    **Setup/action:** Press Send report with an empty description, then whitespace only. Next send a distinct valid description under each category the form actually offers. Have a master admin inspect the results.  
    **EXPECTED:** Blank attempts create no reports; every offered category remains usable and is preserved with its corresponding text. **Source:** Plan §19.6, “Stays” and form-validation rule; existing form controls.  
    **Disproof:** Blank rows appear, an offered category is rejected, or a saved report carries another category.

29. **S29 — The description limit through ordinary typing and paste.**  
    **Who/device:** Ranger (142’s member), desktop and phone.  
    **Setup/action:** Enter a 1,000-character description and send it. In a second attempt, paste more than 1,000 characters, inspect what the box actually retains, and press Send report.  
    **EXPECTED:** Valid text up to the form’s limit can be filed; no saved report exceeds that limit. Record whether the normal control prevents excess entry or rejects submission. **Source:** Plan §19.6’s text-limit rule; current form’s 1,000-character limit.  
    **Disproof:** A valid boundary report is lost or silently shortened after submission, or excess text is saved.

30. **S30 — Reading and navigation must not edit a report.**  
    **Who/device:** Saber (142’s master admin) and Ranger (142’s member), desktop.  
    **Setup/action:** File a report with distinctive punctuation and several lines. Read it, revisit Help, switch squads and accounts, then reload. Inspect every visible report action.  
    **EXPECTED:** Reading changes only the reader’s acknowledgement. The filed report stays present and unchanged; there is no report-edit or delete action. **Source:** Plan §19.6’s immutable-report rule.  
    **Disproof:** A visible action alters or removes it, or acknowledgement changes its text, category or squadron.

31. **S31 — A report whose save fails.**  
    **Who/device:** Osprey (149’s member), phone.  
    **Setup/action:** Use the approved failed-save test setup, then send a valid report through Help. Inspect the saving feedback, press Retry, and attempt Logout, cancelling any loss confirmation first.  
    **EXPECTED:** The failed write produces the failed-save warning; Retry attempts saving again and remains failed while the switch is active. Logout warns about losing unsaved work. **RECORD exactly what the report’s submission message says.** **Source:** D1666; D2594; Plan §19.6’s persistence promise.  
    **Disproof:** The report bypasses the saving controls, failure is silent, or Logout loses it without the required warning.

32. **S32 — Desktop badge: View, Plan, home, then back.**  
    **Who/device:** Hunter (142’s admin, Plan of 149, View of 150), desktop.  
    **Setup/action:** Pick 150, click the badge, and use Tab to traverse the top bar. Then pick 149 and 142, testing the badge on each before returning to 150.  
    **EXPECTED:** On 150, “Hunter · View only” is plain text, skipped as an action by the keyboard, and cannot switch views. On 149 and 142, the normal Admin badge and working switch remain. **Source:** D2655 D10; Plan §19.7 V27.  
    **Disproof:** Clicking the View-only badge silently changes mode, or returning home unexpectedly removes Edit Schedule.

33. **S33 — Phone menu: both the words and the missing switch.**  
    **Who/device:** Hunter (142’s admin, Plan of 149, View of 150), phone.  
    **Setup/action:** Open the phone menu on each of the three squadrons. Inspect “Signed in as”, then close and reopen the menu after every pick.  
    **EXPECTED:** The View-only squadron says “Hunter · View only” and offers no “Switch to the member view” action. Home and Plan retain their Admin wording and normal switch. **Source:** D2628 C7 as narrowed by D2655 D10; Plan §19.7.  
    **Disproof:** The top badge updates but the menu retains an old role or a hidden route to switching.

34. **S34 — A member’s home and View-only badges.**  
    **Who/device:** Ranger (142’s member, View of 149), desktop and phone.  
    **Setup/action:** Pick 149 and inspect the top badge and menu. Attempt to press the badge, then return to 142 and reload.  
    **EXPECTED:** On 149 both places say “Ranger · View only”; at home they say Member. No admin/member switch becomes available. **Source:** D2628 C7; D2655 D10; Plan §19.7 V27.  
    **Disproof:** A member is labelled Admin, retains View only at home, or receives a working role switch.

35. **S35 — Entering member view while on a Plan squadron.**  
    **Who/device:** Hunter (142’s admin, Plan of 149, View of 150), phone.  
    **Setup/action:** On 149, deliberately switch to the member view. Inspect the badge and menu, pick 150, then return home and restore the admin view through the offered controls.  
    **EXPECTED:** The other squadron remains View-only, with its View-only Sched and Help. **RECORD exactly what it says** about “Back to the admin view” while away from home. **Source:** D2253 as narrowed by D2381; Plan §19.7; step-0 F12’s expressly unresolved reading.  
    **Disproof:** An accidental tap changes mode without a visible indication, the restricted pages become editable, or the person cannot regain the admin view through the normal home route.

36. **S36 — Role words after Plan is reduced to View.**  
    **Who/device:** Hunter (142’s admin, initially Plan of 149) and Kestrel (149’s admin), desktop.  
    **Setup/action:** Establish the first person’s Admin badge on 149. The squadron’s own admin changes that access to View. Sign in afresh as the first person and pick 149; inspect both badge locations and their actions.  
    **EXPECTED:** The current View right produces View only in both places, with no role-switch action there. **Source:** D2655 D10; Plan §19.7.  
    **Disproof:** The old Plan state leaves Admin wording or an active badge switch behind.

37. **S37 — The approved Show appearance survives the report changes.**  
    **Who/device:** Saber (142’s master admin), desktop and phone.  
    **Setup/action:** With report alerts acknowledged, open the ordinary bell list containing known squadron notifications. Switch between three, two and one squadron on under Show; reopen the list after each change.  
    **EXPECTED:** Off buttons are plain grey; the sole on button is the app’s light blue. Leading squadron numbers appear with two or more on and disappear with one. The approved 150 blue remains. A named outsider’s home number is a separate requirement. **Source:** D3327; D3326.  
    **Disproof:** The report work changes these approved states, or confuses the leading squadron number with a person’s home number.

38. **S38 — Existing bell-line distinctions remain intact.**  
    **Who/device:** Saber (142’s master admin), Kestrel (149’s admin) and Ranger (142’s member), desktop and phone.  
    **Setup/action:** Through the existing account and posting controls, produce a new admin sign-in line, read it, then Undo and Redo the sign-in where supported; inspect a new posting line and a member’s numbered bell line. For a move line, use only a real move route if available.  
    **EXPECTED:** The admin line retains “Made an admin of 149 · Kestrel”; Undo followed by Redo adds no fresh sign-in line; a posting line has no appended home number; a member’s number stays grey. A move line uses its own day’s squadron. **Source:** D3327.  
    **Disproof:** The shared bell changes erase one of these distinctions. An unavailable move route is recorded separately as **NOT WALKED**.

**Explicit negatives**

- I considered old stored reports and published versions lacking the new information; nothing to walk where the harm exists only in pre-change demo data. Every persistence scenario above creates new data.
- I considered a scheduler who is not an admin; nothing to walk because D785 excludes that state. Enabling a Scheduler tick above never makes a member a scheduler.
- I considered VoiceOver and other screen-reader output; nothing to walk because D3071 and D3162 exclude it. Visible text and keyboard behaviour remain covered.
- I considered forging another filer, a missing filer identity, a false displayed author, an inaccessible squadron, an unoffered category, another master admin’s acknowledgement, and direct report edits or deletion. There is no ordinary control for manufacturing those requests. They remain the brief’s explicit gate checks, not claimed browser walks; typed-code routes are excluded by D2955.
- I considered forcing excess text past the browser’s limit. Normal paste is covered in S29; bypassing the control is a gate check, not a person’s gesture.
- I considered transferring a signer by changing stored data. That would not prove the required production route. S3 remains required but **NOT WALKED** if the transfer control is unavailable.
- I considered simultaneous live tabs and separate devices. Nothing here assumes live synchronisation; the two-master-admin scenarios use sequential sign-ins in one saved world.
- I considered adding squadron labels to printed signatures. Step-0 F9 identifies the three on-screen Signed-line surfaces and says no print uses that line; there is no new printed Signed-line requirement to invent.
- I considered treating the filer’s receipt, a master admin’s member view, and the away-from-home return switch as fully settled. Their uncertain intersections are explicitly **RECORD**, not fabricated failures.
- I considered expanding into Display, colour editing and a redesigned Show row. Those are separate work. S37–S38 cover the applicable look-only choices as regressions.

Rulings: none this session.