This is Astra’s independent scenario list, prefix **A**, for the supplied export of **6fe3e1e29**. It is a design for the walk, not a report that the behaviour passed. I changed no files and ran no browser, build or tests.

One process exception: before opening the brief, I searched the historical memory index. I did not use its results as evidence for this list. All subsequent investigation stayed inside the supplied copy.

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

**Common setup and evidence requirements**

“Both” below means phone WebKit, **402 × 874 with touch**, and desktop Chromium, **1536 × 864**, plus a real desktop window at **125%** where specified. Emulated touch does not establish real iPhone keyboard, bounce or toolbar behaviour.

Use these demo sign-ins:

| Person | Sign-in | Starting role |
|---|---|---|
| Saber | `ad / a` | Master admin, home 142 |
| Hunter | `ad2 / a2` | Admin, home 142 |
| Ranger | `us / us` | Member, home 142 |
| Kestrel | `ad9 / a9` | Admin, home 149 |
| Osprey | `us9 / us9` | Member, home 149 |

Make the additional circumstances through the app:

- As Saber, grant **Hunter Plan of 149** and **Ranger View of 149**. These rights must not be assumed from the test-world description.
- Make empty **150** through **Admin → Squadrons → + New squadron**, selecting an existing place and Kestrel as first admin. Do not add a person. A first admin’s Plan does not make him a member of its roster.
- Where needed, grant Hunter **View of 150** and Ranger **View of 150**.
- Create fresh, recognisable inputs for **Ranger on 142**, and **Osprey and Raven on 149**, using dates around the actual day of the walk. Include different types and titles, and entries inside and outside the default date window. Do not depend on July’s demonstration inputs.
- Set distinguishable default windows through Inputs: for example, **142: one week without extending to Sunday; 149: three weeks, extending to Sunday**. Record each squadron’s freshly opened dates before narrowing anything.
- For every scenario, establish that the source filter really changes the rows or highlights before switching. An empty box alone is insufficient evidence.
- Record the page’s own squadron, selected tab, box values, filter button, dates, displayed people and any open window. Capture the transition’s first painted frames and the settled result. A settled screenshot cannot excuse an earlier frame of the new squadron narrowed by the old filter.
- Every repeat gets a separate outcome. **NOT WALKED**, **reading—shown to him**, and **unavailable through production controls** must remain distinct from PASS.

The following route coverage is mandatory. Each route uses the relevant page checks in **A10–A17**; a single successful picker check does not stand for the other routes.

| Route | Required coverage |
|---|---|
| Desktop squadron menu | Inputs List; Inputs Calendar; Quals; Logic; Balances and Days taken; Edit Schedule; View-only Sched. Board through **Done → pick → reopen**. |
| Phone menu | The same pages and tabs, using the actual phone menu. Board through **Done → pick → reopen**. |
| Bell | Every page as the starting page, including the Board’s own bell. Distinguish a holiday line opening a list over the page from a line deliberately opening Inputs, Leave War or Admin. Check departed pages again. |
| **Edit on 142 →** | Establish each page’s filter, visit the short Users row, take the door, then reopen the original page. Admin is the door’s intended destination. |
| Own move at midnight | Each page open across the move, including a separate held Leave War window case; repeat with the page hidden or the app asleep. |
| Undo that changes squadron | Remove a freshly added, currently selected 150 through Undo; inspect the actual landing and reopen every affected page. Repeat from the Board’s Undo. |
| Member/admin view switch | Every offered page; inspect both pages that change their own squadron and pages whose squadron stays. Record pages removed from the menu. |
| Sign-out/sign-in | Each page before logout; same person, different person and different home squadron afterwards. This is a new-session check, not a demand to retain the previous session’s tab. |

**A1. MUST — Balances changes while hidden, including a return to the starting squadron**

**Why it could fail:** Balances can remain alive while another top-level page is shown. Checking only the final squadron can miss two intervening changes.

**Who/where:** Saber; both.

**Setup:** On 142, open Leave War → Balances, select **Days taken**, and use **Find a person** to narrow to Ranger. Visit Help without changing the Leave War’s internal page.

**Action:** Pick 149, then 142 while Help remains visible. Return to Leave War. Repeat with only the outward pick.

**EXPECTED:** The search is empty, the full current roster is shown, and **Days taken** remains selected. Returning to 142 must not recover Ranger’s filter. Sources: **D3316–D3318**. On the phone, the search box folds away, as on the build today.

**Disproves correctness:** Ranger remains in the box, the list remains narrowed, or Days taken becomes Balances. Separately record ordinary navigation through Leave War’s Grid or OIL: that can recreate Balances and is the reading described at the end.

**A2. MUST — Undo removes the squadron currently being viewed**

**Why it could fail:** This is a change of squadron without either picker.

**Who/where:** Saber; both.

**Setup:** In a fresh run, make 150. Leave that creation as the latest saved change. Pick 150, open one page under test, select its non-default tab and type a filter. Do not make another saved change.

**Action:** Press Undo. Repeat separately for every page in the route table, including the Board’s own Undo. Then Redo and select 150 again.

**EXPECTED:** No page or search continues to represent the removed 150. Reopened pages show the actual destination without the old filter; recreated 150 opens whole. Sources: **D3316–D3317**. The build can intentionally land on **Admin → Squadrons** for this Undo; record that landing separately from the ordinary picker’s page-retention rule.

**Disproves correctness:** A removed squadron remains displayed, an old search restricts the destination, or Redo restores a remembered filter. Do not assert that Redo necessarily selects 150 without observing it.

**A3. MUST — “Edit on 142 →” changes squadron through a person’s row**

**Why it could fail:** The door combines a squadron change, navigation and opening a particular row.

**Who/where:** Saber; both. Hunter has Plan of 149 and home 142.

**Setup:** On 149, narrow each page in turn. Visit Admin → Users and open Hunter’s short row.

**Action:** Press **Edit on 142 →**. After inspecting its destination, reopen the original page.

**EXPECTED:** Admin opens Hunter’s full row on 142; subsequently opened pages show 142 without 149’s search or filter. Sources: **D3316–D3317** and the door’s behaviour **as on the build today**. Repeat back to 149.

**Disproves correctness:** The wrong person opens, the row belongs to 149, or a departed page returns with 149’s restriction. Do not count the deliberate move to Admin as a failure to keep the original page.

**A4. MUST — A holiday bell line changes squadron without choosing another page**

**Why it could fail:** This bell route opens a list over the current page, so it can expose a missing reset that navigation would otherwise hide.

**Who/where:** Saber; both.

**Setup:** On 149, create fresh duty inputs and make their day a public holiday through the Calendar. Leave the relevant OIL decisions for later. Turn on 149’s bell notices. Confirm the resulting holiday line names 149. Return to 142 and narrow the page under test.

**Action:** Press that holiday line. Repeat from Inputs List, Calendar, Quals, Logic, both Balances views and both schedule pages. Exercise the Board’s own bell separately.

**EXPECTED:** Where the page changes to 149, its filter clears underneath the OIL list. The list concerns the selected holiday and 149’s people. Sources: **D3316–D3318**; holiday-list destination **as on the build today**.

**Disproves correctness:** The list is correct but the underlying page remains narrowed, source-squadron people appear, or closing the list restores the old restriction.

**A5. MUST — Every bell destination, including deliberate target reveal**

**Why it could fail:** Different notice types take different paths; one working input notice does not cover its siblings.

**Who/where:** Saber and Hunter for admin notices; Ranger or Osprey for their own notices; both.

**Setup:** Create fresh notices through the relevant controls: an input change, a Leave War change, a posting, a Plan grant, an access request, and a SANS reminder from a newly scheduled qualifying seat with no availability filed. Record the particular person, squadron, day and item before pressing. Narrow the starting page.

**Action:** Press each notice from each eligible starting page. Include the Board’s bell. Return to departed pages afterwards.

**EXPECTED:** Filters clear only on pages whose squadron changes. The intended destination and item open. Sources: **D3316–D3318**, **D2627**, and each notice’s existing ruled destination. An input opened by its notice may intentionally be revealed outside the fresh date window; that is not itself a stale filter.

**Disproves correctness:** A sibling route retains old restrictions, opens a different item, exposes an unavailable page, or leaves an old one-off reveal when leaving and returning.

**A6. MUST — Read-only or dead bell lines do not become squadron switches**

**Why it could fail:** A notice can name another squadron while no longer having anything to open.

**Who/where:** Saber; both.

**Setup:** Make a fresh input on 149, obtain its notice, then delete that input through the app. On 142, narrow the current page. Also retain an own-account notice that only marks itself read.

**Action:** Press the deleted-input line and the account line. Separately change the bell’s **Show** choices without selecting a notice.

**EXPECTED:** The deleted input says **“That input is gone”**; no squadron or page changes and the current filter remains. The account line only becomes read. Show choices do not pick a squadron. Sources: **D3368**, **D3318**, and existing bell behaviour.

**Disproves correctness:** Merely reading either line clears the page, changes squadron, opens an unrelated item, or drops an open draft.

**A7. MUST — Midnight changes the home squadron while a Leave War window holds the old world**

**Why it could fail:** The header and the Leave War can temporarily refer to different squadrons.

**Who/where:** Hunter; both.

**Setup:** As Saber, arrange Hunter’s move from 142 to 149 for tomorrow. Sign in as Hunter. Narrow Balances and open a person or day window that holds the current Leave War. Keep it open across the actual date change.

**Action:** After the move takes effect, inspect the held window and list; then press the offered **Close** action that releases the held world.

**EXPECTED:** While the Leave War still shows 142, its filter is not cleared merely because another part of the app has moved. When the Leave War itself changes to 149, the filter clears. Sources: **D3318** and the held-window behaviour **as on the build today**. No old draft may save into 149.

**Disproves correctness:** The filter clears before its page changes, survives afterwards, or a 142 value appears saved for a 149 person.

If the natural date boundary cannot be walked, mark this **NOT WALKED**; a clock-driven test is separate evidence.

**A8. MUST — Ordinary midnight, sleep and wake**

**Why it could fail:** A change received on waking can bypass the path exercised by a visible picker.

**Who/where:** Hunter for the move; Ranger for the no-move control; both.

**Setup:** Arrange Hunter’s move as in A7. In separate runs leave each applicable page narrowed, without a holding window. Include one visible page and one hidden behind another page. For Ranger, arrange no move.

**Action:** Cross midnight with the app open; repeat after putting it into the background and returning without reloading.

**EXPECTED:** Pages that actually change squadron clear their filters and use the new squadron’s dates and people. No-move pages retain filters; ordinary date readings still advance. Sources: **D3316–D3318** and lesson 29.

**Disproves correctness:** A reload is needed, source filters remain after the move, or midnight alone clears Ranger’s filter. Repeat the date-window check across a month and year boundary when the host can supply a legitimate date-boundary run.

**A9. MUST — View rights and the member-view switch separate the picked squadron from the page’s squadron**

**Why it could fail:** “The selected squadron changed” is not the same as “this page changed squadron.”

**Who/where:** Hunter with Plan 149 and View 150; Ranger with View 149/150; Saber in admin and member views; both.

**Setup:** Establish home-page filters on 142. For Hunter, also establish filters while administering 149. Keep Balances selected internally before leaving it.

**Action:** Exercise home → Plan squadron, home → View-only squadron, Plan squadron → member view, and the return to admin view. Repeat a view switch while already on the home squadron.

**EXPECTED:** Own pages follow the pick only where the role and view permit it. View-only access offers **View-only Sched and Help**, not an editable schedule or Logic. A still-present page whose own squadron stays keeps its filter; a changed own page clears. Sources: **D3318**, **D2381**, and current page availability.

**Disproves correctness:** Everything clears merely because the header changed, a changed own page retains its restriction, or View access exposes an admin page. A page removed and recreated by navigation is recorded separately as an open reading.

**A10. MUST — Inputs List clears all three restrictions and adopts the destination’s dates**

**Why it could fail:** The words can clear while Person, Type, the count or the effective date range remains stale.

**Who/where:** Saber, then Hunter with Plan 149; both.

**Setup:** On 142’s List, select Ranger, a particular Type and a matching search. Set dates different from both default windows. Open the phone’s Filters panel.

**Action:** Pick 149, then return to 142. Repeat through the other routes in the coverage table.

**EXPECTED:** List stays selected. Person returns to **Everyone** for these admin cases; Type returns to all types; search empties. The dates equal the destination’s previously recorded fresh window. The phone has no stale active-filter count or summary. Filters, the date calendar and Default window editor close. Sources: **D3316–D3318**; panel closing **as on the build today**.

**Disproves correctness:** Any old restriction, summary, count or date remains, or the box clears while rows remain narrowed.

**A11. MUST — Inputs Calendar shares the reset but keeps Calendar**

**Why it could fail:** Calendar has additional day, people-picker and month state.

**Who/where:** Saber and Hunter; both.

**Setup:** Select Calendar on 142. Set Person, Type and search. Move to a distinguishable month. Open a day and its Add-people picker; search and select a person using the controls. Use a blank note for the no-save variant.

**Action:** Change squadron through each reachable route. Reopen the same kind of day and picker on 149.

**EXPECTED:** Calendar remains selected; the three page restrictions clear. The old day and picker close, and no old selection or highlight carries into 149. Sources: **D3316–D3318**. Calendar-month retention is **as on the build today**, not an instruction to reset to this month.

**Disproves correctness:** Calendar becomes List, the old selected person affects 149, or a reopened picker contains old search text or selection. A note containing words needs its own save/discard expectation; do not assume Cancel necessarily means no note was saved.

**A12. MUST — Quals keeps each seat tab, including genuinely empty tabs**

**Why it could fail:** An empty destination can be mistaken for a missing tab, and a search with no matches can be mistaken for an empty squadron.

**Who/where:** Saber and Hunter; both.

**Setup:** On a populated squadron, test **Pilots, WSOs, Personnel and All** separately. Narrow each available populated list. For WSOs on 149, use Raven as a recognisable row. Prepare empty 150.

**Action:** Pick 150 with each tab selected, then return. Separately type a deliberately unmatched search on populated 149 without switching.

**EXPECTED:** Search empties on the switch and the selected tab stays. Empty 150 says respectively **“No pilots in 150,” “No WSOs in 150,” “No personnel in 150,”** or **“No one in 150.”** A search miss on populated 149 retains the filtered count treatment, not a false empty-squadron statement. Sources: **D3318**; exact empty lines **as on the build today**.

**Disproves correctness:** Reset to Pilots, a blank table, wrong squadron number, or a false “No WSOs” claim caused only by search.

**A13. MUST — Logic’s search, five filter choices and open menu**

**Why it could fail:** Search text, selected filter and the open menu can reset independently.

**Who/where:** Saber, then Hunter with Plan 149; both.

**Setup:** On 142, type a meaningful search such as `rest`. Repeat with **Warnings, Advisories, Notes, Fired this week**, and the All control case. Leave the Filter menu open in one repeat.

**Action:** Pick 149 and back; repeat via bell and hidden-page routes.

**EXPECTED:** Search empties, the selected filter becomes All, the menu closes and the full destination rule list is shown. Sources: **D3316–D3318**. The closed button can say **“Filter”**: inspect All’s selected state inside the menu rather than demanding that button literally say “All.”

**Disproves correctness:** Any category remains applied, the old search still affects results, or a same-squadron redraw clears either setting.

**A14. MUST — Balances and Days taken, visible during the switch**

**Why it could fail:** The two views and phone search presentation can diverge.

**Who/where:** Saber and Hunter; both. Ranger provides the own-page negative control.

**Setup:** Select each view separately. Search for Ranger on 142 or Osprey on 149. Record the period, visible groups and one person’s figures before switching.

**Action:** Pick the other squadron, then back.

**EXPECTED:** The chosen view stays, search empties, and the full destination roster appears. On the phone the Find a person box folds away. Figures belong to the destination and the displayed period. Sources: **D3316–D3318**; phone folding **as on the build today**.

**Disproves correctness:** Days taken becomes Balances, old people or figures remain, or typing disappears while the list stays narrowed. Ranger’s unchanged home page must not reset merely because he views another squadron’s schedule.

**A15. MUST — Edit Schedule clears the visible box and the working search**

**Why it could fail:** The search box and the highlighting/filtering it controls have separate state.

**Who/where:** Saber and Hunter with Plan 149; both.

**Setup:** Through schedule controls, make a fresh draft containing recognisable people and events. Search first for a source-only word, then a word also occurring on the destination, then a word matching nothing.

**Action:** Pick 149 and back; repeat with the page hidden during the pick.

**EXPECTED:** Search is visibly empty and its old highlighting or narrowing is gone from the destination’s week and crew displays. Sources: **D3316–D3318**. The selected schedule page stays on an ordinary permitted pick.

**Disproves correctness:** Empty text with remaining search effects, old text with unfiltered results, or an old restriction returning when Edit Schedule is reopened.

**A16. MUST — View-only Sched has its own reset and keeps its permissions**

**Why it could fail:** It is a separate visible search box, and View holders follow a different permission path.

**Who/where:** Ranger with View 149/150; Hunter with View 150; Saber; both.

**Setup:** Open a populated View-only schedule and search for a known displayed person or event. Record whether the schedule is the available published or other permitted view.

**Action:** Change to another permitted squadron and return. Repeat while View-only Sched is hidden.

**EXPECTED:** Search text and effects clear whenever this schedule changes squadron. The destination’s permitted schedule remains read-only for the View holder. Sources: **D3316–D3318**, **D2381**.

**Disproves correctness:** A stale search, wrong squadron’s schedule, editable controls appearing, or the search remaining because the user’s home squadron did not change.

**A17. MUST — Scheduler Board, both layouts and its actual doors**

**Why it could fail:** The Board has another search box and its own bell; its full-screen layout does not expose the normal picker.

**Who/where:** Saber and Hunter; both; exercise **Phone and Desktop** Board layouts.

**Setup:** Open a day containing fresh events and people. Search until the Board visibly changes. Open and close its small menus.

**Action:** First use **Done → pick another squadron → reopen Board**. Separately press a destination notice through the Board’s own bell. Exercise the Undo route from A2.

**EXPECTED:** The destination Board has empty search and no old search effects in either layout. Sources: **D3316–D3318**. A navigating bell may close the Board under **D2627**; it must not leave a hidden Board holding a stale restriction.

**Disproves correctness:** Only one layout clears, reopening restores the old words, or the Board’s bell behaves differently from the main bell for the same destination. Do not invent a directly accessible Board picker.

**A18. MUST — Default window: zero, one and two changed boxes**

**Why it could fail:** This editor contains squadron-specific settings, not just disposable filter text.

**Who/where:** Saber; both.

**Setup:** On a filtered Inputs List, open Default window. Run four cases: unchanged; Weeks ahead changed; Weeks ahead and Sunday changed; then one of those two restored to its opening value.

**Action:** Pick 149. Where asked **“Discard what you typed?”**, first choose **Keep editing**, then repeat and choose **Discard**.

**EXPECTED:** The current two-box threshold governs the question. Keep editing leaves 142, its filters and the draft intact and visible. Discard permits the switch; filters clear and reopening Default window shows 149’s saved setting, not 142’s abandoned draft. Sources: **D3349**, **D3413**, **D3446**, **D3316–D3318**.

**Disproves correctness:** A two-box draft vanishes without the question, Keep editing clears filters, or 142’s draft becomes 149’s setting.

**A19. MUST — Input window’s one-change threshold**

**Why it could fail:** Applying the general two-box rule here would silently lose an input edit.

**Who/where:** Saber, Hunter and a member editing his own input; both.

**Setup:** Open a fresh input from List, Calendar and the schedule, separately. Change exactly one field without saving. Keep a meaningful page search underneath.

**Action:** Use the picker, a navigating bell and Logout where reachable. Answer Keep editing, then Discard in a repeat.

**EXPECTED:** One changed field is enough to ask. Keep editing preserves the input and the underlying page’s restrictions; successful Discard closes the draft and clears only pages that actually change squadron. Sources: **D3613**, the updated guard rules, **D3318**.

**Disproves correctness:** Silent loss, an unreachable card, a cleared filter after cancellation, or a discarded source value appearing in the destination.

**A20. MUST — Quals and Logic mid-edit, without a convenient blur first**

**Why it could fail:** These pages save ordinary edits as they are made; a delayed save could land in the next squadron.

**Who/where:** Saber and Hunter; both.

**Setup:** In Quals, change a real qualification cell for Ranger. In Logic, change an editable number. Keep the caret in the edited box. Separately type an unsaved new qualification name.

**Action:** Immediately pick 149, using the phone route as well as the desktop route.

**EXPECTED:** An ordinary saved edit belongs to 142, edit mode ends and the page’s search clears. Logic’s pending numeric edit is settled for its source squadron before the destination is edited. Sources: **D2627 A4**, **D3318**. The one-box new-qualification draft closes under the current threshold; it must not appear as a new qualification on 149.

**Disproves correctness:** Wrong-squadron saving, a surviving edit mode, stale search, or an abandoned qualification name appearing on the destination.

**A21. MUST — Filter-only typing, same-squadron picks and ordinary redraws**

**Why it could fail:** A broad “clear on any action” or “typing means unsaved form” rule can appear correct on outward switches.

**Who/where:** Every role above on its available pages; both.

**Setup:** Set filters and searches without opening a form. Also select a non-default tab.

**Action:** Open and dismiss menus, toggle bell Show choices, select the current squadron where offered, and trigger a harmless same-squadron refresh through a normal control. Then make a real squadron change.

**EXPECTED:** No discard question for filter/search typing. Same-squadron actions preserve restrictions and tabs; a real change clears the restrictions. Sources: **D3349**, **D3318**.

**Disproves correctness:** A question caused by search text, clearing without a page-squadron change, or failure to clear when the actual change follows.

**A22. MUST — Fast successive picks and fast answers**

**Why it could fail:** A later press can be overtaken by an earlier pending action, or the second tap can hit the page exposed beneath a disappearing card.

**Who/where:** Saber and Hunter; both, especially phone touch.

**Setup:** Narrow a page. For the guarded repeat, make the two-box Default window draft. Prepare 142, 149 and 150.

**Action:** Pick 149 then 150 as quickly as the visible controls permit, then return to 142. Repeat with a card; double-tap each answer separately. While the card stands, try **Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z**.

**EXPECTED:** The final accepted destination is correct; no old filter reappears. A second answer tap neither navigates underneath nor edits another control. Undo keys do not alter covered typing. Sources: **D3316–D3318**, current guard behaviour and lesson 55.

**Disproves correctness:** Wrong final squadron, an unexpected page opening, lost covered text, or an intermediate new-squadron frame narrowed by the old filter.

**A23. MUST — Open windows, nested windows and keyboard-reachable doors**

**Why it could fail:** A window can hide the picker from a pointer while leaving it reachable by keyboard; the question can then appear behind the window.

**Who/where:** Saber; both.

**Setup:** Repeat from the applicable pages with: dates and Calendar; Input window; Inputs/SANS settings; Changes; Insights; Traffic; Day details; document viewer; duty, wave and day templates; Plans; Board cancel reason and Sort all; Leave War person/day/OIL windows; and Tracker windows when used as a departure page. Create two changed boxes in forms that support them.

**Action:** Reach an available squadron door by normal pointer controls and by keyboard. Exercise every offered close route for nested windows.

**EXPECTED:** The appropriate question is in front and answerable; Keep editing retains work; a successful switch closes source windows and resets affected pages. Sources: updated guard rules, **D3318**, and each window’s existing close behaviour.

**Disproves correctness:** A card behind a backdrop, invisible active controls, loss without the required question, or an old nested window reopening over the destination.

This is a door-and-reset check, not a repeat of Admin → Users’ six details.

**A24. MUST — Hidden pages, ordinary departure, and Admin → Display transit**

**Why it could fail:** Some pages remain alive while others are recreated. Either can conceal an omitted reset.

**Who/where:** Saber and Hunter; both.

**Setup:** Establish each page’s restriction, then visit another page. Include Help, Admin → Users, Admin → Display and another working page. Leave Balances selected internally. On Display, make an unsaved colour slide.

**Action:** Pick 149 while the original page is hidden, wait beyond idle, and return. Repeat 142 → 149 → 142 before returning. Also return immediately after a bell landing mark.

**EXPECTED:** No changed-squadron page returns with an old restriction. Display’s unsaved slide follows its own discard-without-question rule. Sources: **D3316–D3318**, **D3360**, **D3363**, **D3602**.

**Disproves correctness:** Old search, a replayed landing mark, a colour slide saved unintentionally, or a hidden source form resurfacing. Whether ordinary departure itself forgets local filters or tabs is recorded separately, not disguised as a switch result.

**A25. MUST — Sign-out/sign-in clears the previous session’s restrictions**

**Why it could fail:** A search box can survive a session change even when the data and permissions are replaced.

**Who/where:** Saber → Saber; Saber → Kestrel; Hunter → Ranger; Ranger → Osprey; both.

**Setup:** Narrow each page available to the outgoing user. Include a hidden schedule box and hidden Balances.

**Action:** Log out and sign in as the specified next person. In a separate run cancel Logout using Keep editing on a qualifying draft.

**EXPECTED:** A completed sign-in shows the new person’s proper home, rights and fresh page defaults without the previous session’s search. Cancelled Logout retains the current session and filters. Source: session behaviour **as on the build today**, with **D3316–D3318** for the completed squadron change.

**Disproves correctness:** A previous user’s restriction, roster or edit permission survives. Do not require the previous session’s tab to survive a completed logout.

**A26. MUST — Phone keyboard up; desktop pointer followed by real keys**

**Why it could fail:** Clearing a focused box can leave an old value in the active input, move the page unexpectedly or allow a later key event to restore the text.

**Who/where:** Saber, Hunter and Ranger on eligible pages; both, plus real iPhone follow-up.

**Setup:** Tap each search box, type a restrictive word and leave the keyboard up. Repeat at the top and mid-list, including pinned controls.

**Action:** Open the phone menu and pick another squadron. Tap the cleared box and type a different word. On desktop, use a real mouse press followed by Tab, Space, Enter and typing.

**EXPECTED:** The old word disappears from both display and results; the new word applies only to the destination. The focused control remains usable and visible. Sources: **D3316–D3318** and standing keyboard/layout rules.

**Disproves correctness:** Old text returns, typing reaches a hidden source box, the page jumps far away, or the picker/card cannot be reached above the keyboard.

**A27. MUST — Pending save, failed save and the Tracker’s second question**

**Why it could fail:** Requesting a switch is not completing one. Clearing before the last question or before saving succeeds would lose the current view.

**Who/where:** Hunter and Saber; both.

**Setup:** Make a fresh Tracker chart edit through its controls and retain a narrowed page that can remain hidden. Where the app can naturally present **Saving** or **Not saved**, retain that state. Do not fabricate it by changing stored data.

**Action:** Request a squadron change. Exercise the initial discard card, then each offered Tracker answer, including staying. For a real failed save, press Retry and try the door again.

**EXPECTED:** Until the switch actually proceeds, source data and restrictions remain. Refused or cancelled switches do not clear filters. On completed entry, affected pages clear once. Sources: current save/Tracker rules and **D3318**.

**Disproves correctness:** Clearing on the first request, losing chart edits after a refused switch, or entering the target despite Not saved.

If failure or delay cannot be produced through permitted controls, mark that branch **NOT WALKED** and name the separate test carrying it.

**A28. MUST — Rights or the selected target disappear while a question stands**

**Why it could fail:** A delayed answer may discard work for a destination that is no longer available, or substitute a different notice.

**Who/where:** Hunter as the waiting actor; Saber as the changing admin; both where the running environment supports live changes between users.

**Setup:** Give Hunter Plan 149. Open a qualifying draft on 142, then request 149. For bell variants, create two distinct items of the same kind and identify the exact one pressed.

**Action:** While the question stands, remove the relevant right or remove/answer the selected item through the other user’s controls. Then choose the answer that would lose work.

**EXPECTED:** An invalid destination does not close or discard the source work; filters remain because no change occurred. A vanished target is not replaced by the other item. Sources: current guard behaviour and lessons **58, 61, 62**.

**Disproves correctness:** Lost typing, cleared filters, entry without rights, or the second item opening.

The local demo must not be assumed to synchronise two browsers. If it cannot, retain named test coverage rather than a fictional walk. Existing examples include:

- “his Plan of 149 taken while the card stands, Discard: the pick enters nothing…”
- “RC5-BELL-GONE… still 142, the chart untouched… ‘That input is gone’”
- “a Plan line, its man archived… still 142, the chart untouched”
- “declined by Saber while the question stands… still 142, the chart untouched”

These tests were found, **not run**. The same obligation extends to posting, Leave War, SANS, access and OIL routes, including two-target cases.

**A29. SHOULD — Sort, month, zoom, scroll and folds beside the reset**

**Why it could fail:** “Open whole” can accidentally be implemented as “reset every preference.”

**Who/where:** Saber; both.

**Setup:** Reverse an Inputs sort; move Calendar to another month; change Quals sort and zoom; scroll Quals and Balances mid-list; expand relevant explanatory sections.

**Action:** Make an ordinary permitted squadron pick, then a same-squadron action.

**EXPECTED:** Ruled tabs remain. Quals’ retained page zoom follows **D1108**. Inputs sort, Calendar month and Quals sort remain as on the build today while their page remains present. Record scroll and explanatory folds exactly; do not invent a reset requirement. Sources: **D3318**, **D1108**, and current behaviour.

**Disproves correctness:** A ruled tab or retained zoom resets, or a same-squadron action clears the filter. Unexpected scroll jumps are findings against the layout rules, not justified by calling them a reset.

**A30. MUST — Plain-user round: Inputs List and Calendar**

**Why it could fail:** A successful switch can leave the newly opened page unusable for its ordinary job.

**Who/where:** Saber filing for Ranger and Osprey; Ranger and Osprey filing their own permitted inputs; both.

**Setup/action:** On each squadron, create, find, open, edit and remove a fresh input; check Undo/Redo. Use Person, Type, search, clear controls, dates, Default window, List/Calendar, month arrows, day windows, Add people, note controls, settings, legend and document viewing wherever offered. Press both opening and closing controls. Repeat the ordinary task after switching.

**EXPECTED:** Each completed action is visible in List and Calendar and in its applicable schedule, bell and Leave War reading. Filters affect the view, not the saved record. Source: existing Inputs behaviour plus **D3316–D3318**.

**Disproves correctness:** A correct empty filter hiding a missing input, a saved input assigned to the wrong squadron, stale downstream displays, or a control that no longer opens or closes properly.

**A31. MUST — Plain-user round: Quals**

**Why it could fail:** Both the table and its pinned heading must remain usable after the roster changes.

**Who/where:** Saber and Hunter; Ranger for member restrictions; both.

**Setup/action:** On populated squads use all four seat tabs, search/clear, column sorts, zoom, Edit/Done, a qualification cell, add/remove qualification controls where permitted, and export. Inspect the actual downloaded result. Repeat after a switch and after returning. Use a fresh qualification and undo it where supported.

**EXPECTED:** Headings align with their rows; edits belong to the correct person and squadron; export contains the intended current view; member permissions remain correct. Sources: existing Quals rules, **D1108**, **D3318**.

**Disproves correctness:** A stale pinned heading, wrong person edited, old-squadron export, lost tab, or editing controls exposed to the wrong role. Read any export on both browser engines; real-phone delivery remains a separate look.

**A32. MUST — Plain-user round: Logic**

**Why it could fail:** Resetting the view can conceal a lost or misdirected rule edit.

**Who/where:** Saber and Hunter; both.

**Setup/action:** Search, clear, choose every filter, open and close the menu and explanatory sections, enter Edit, change a rule, press Done, and exercise a row reset and the wider reset with their confirmations in a disposable fresh run. Follow the Inputs and SANS settings doors and return. Make a fresh draft schedule that visibly exercises the changed rule.

**EXPECTED:** Saved settings belong to their squadron; the destination’s values are its own; the schedule’s warning/advisory reading agrees with the rule. Sources: existing Logic behaviour and **D3316–D3318**.

**Disproves correctness:** A reset-looking page with the wrong saved rule, a lingering Fired this week restriction, a settings window left behind, or an unchanged downstream warning after a relevant saved change.

**A33. MUST — Plain-user round: Balances and Days taken**

**Why it could fail:** Clearing a person search can reveal wrong figures, broken locks or a window tied to the old roster.

**Who/where:** Saber, Hunter and Ranger; both.

**Setup/action:** Use Find a person, both views, period controls, grade controls, lock controls, editable figures, person windows and the OIL link where offered. Make a fresh permitted change, read it back in the person’s other applicable view, switch squadron and return. Include a rejected figure followed by retyping the displayed figure.

**EXPECTED:** Search is only a viewing restriction. Figures, grades, days taken and edit permissions remain tied to the correct person, period and squadron. Sources: existing Leave War rules and **D3316–D3318**.

**Disproves correctness:** Wrong-squadron figures, an old person’s window over a new roster, a rejected value saved later, or a member editing another person’s figures.

**A34. MUST — Plain-user round: the three schedule surfaces**

**Why it could fail:** All three search boxes can look right while a crew list, Board or saved plan remains stale.

**Who/where:** Saber and Hunter for editing; Ranger for View-only; both.

**Setup/action:** In a fresh draft, choose a week/day, add an event, place Ranger or another eligible source person, inspect availability and warnings, save, reopen and use Undo/Redo. Open and close the date picker, day details, Changes, Insights, templates, Plans, document viewer and Board controls where offered. Exercise both Board layouts and Done. Read the result through View-only where the publication state permits it.

**EXPECTED:** Search reset does not alter saved scheduling work. All displays agree on squadron, people and day, and View-only remains read-only. Sources: existing schedule behaviour, **D2627**, **D3316–D3318**.

**Disproves correctness:** Search clears but the wrong crew remains, the Board opens the old squadron, a downstream view disagrees, or a control becomes unusable after switching.

**A35. MUST — First frames, pinned rows, resize and actual screen geometry**

**Why it could fail:** A later redraw can hide the very fault promised away: a new squadron briefly narrowed by the old filter.

**Who/where:** Saber; both, real desktop at 125%, and real iPhone follow-up.

**Setup:** Use dense, freshly created lists and schedules. Scroll to the middle and foot. Place rows partly beneath pinned bars. On Quals, inspect both the original and floating headings. Include empty 150 and a populated destination.

**Action:** Switch; clear restrictions; resize width alone both ways; vary real desktop height; pinch at the top and mid-list; flick to the foot and back. Capture immediate and settled views without first scrolling a newly opened window into sight.

**EXPECTED:** From the first painted destination frame, no source restriction or source person appears. Headings align, pinned areas remain opaque, controls stay reachable and neighbouring controls do not jump without a ruling. Sources: **D3316–D3318** and standing layout rules.

**Disproves correctness:** Any transient narrowing, stale pinned copy, transparent spill, off-screen pop-up, hidden focus ring, page movement behind Balances, or wheel trapped at a list end. Timing evidence must have a stated bound; waiting until it eventually looks right does not pass this case.

**A36. SHOULD — A held window leaves by another route and does not resurrect**

**Why it could fail:** Closing through a switch is only one way a source window can disappear.

**Who/where:** Saber; both.

**Setup:** Through the app, make a day with two fresh relevant entries. Open its list and an editor. Separately establish a bell target reveal and a held Leave War window.

**Action:** Press the same editor opener again, another row’s opener, and other available Move/Delete actions, with two fields changed. In separate safe runs remove or move the window’s subject, then return to the page or add a fresh entry to that day. Include a squadron switch between leaving and returning.

**EXPECTED:** Work is retained or the appropriate question appears. Once a window legitimately leaves, it does not resurrect over the destination or replace new typing. Sources: current guard behaviour and lessons **57, 60**, with **D3318** for filters.

**Disproves correctness:** Silent loss, a stale day list returning, an old reveal taking over the page, or a window restoring the old restriction.

**Lesson coverage**

The short checklist ends at 33, but the full order contains **62 lessons plus 23b**. The following covers the full list. A scenario reference means proposed coverage, not completed evidence.

| Lesson | Scenario or reason |
|---|---|
| 1 — states × readings | A9–A17, route table, and open readings below. |
| 2 — ordinary and slow gestures | A22, A26, A35: ordinary, slow and fast touch sequences. |
| 3 — visible feedback and what is hidden | All cases’ before/after records; particularly A1, A24, A35. |
| 4 — working page behind a window | A4, A19, A23. |
| 5 — brought-into-view controls beneath overlays | A23, A26, A35. |
| 6 — phone-owned keyboard, bars and bounce | A26, A35; real iPhone evidence explicitly outstanding. |
| 7 — frame-steered phone motion | No new motion mechanism is proposed. If switching exposes an existing motion fault, A35 requires real-phone evidence; emulation cannot settle it. |
| 8 — approved drawing | A10–A17 and A35, against the drawing captions and the later tab ruling. Actual picture comparison remains owed because the PNGs are absent. |
| 9 — heading/row alignment | A12, A14, A31, A33, A35; every rendered row kind. |
| 10 — hidden/showing after idle | A1, A24; first frames on every return. |
| 11 — width-sensitive readings and year ends | A8, A11, A34, A35; include 1536 and 2560 where date/month readings depend on width. |
| 12 — every opener for a window | A19, A23, A30–A34. |
| 13 — mid-list pinch | A29, A35. |
| 14 — all keyboard boxes found from the code | A10–A17, A18–A20, A26; three separate schedule boxes included. |
| 15 — pinned fill and forced spill | A31, A35. |
| 16 — retype after a refusal | A33; also rejected Inputs/Logic values encountered in A30/A32. |
| 17 — show/hide/resize both ways | A10–A14, A23, A29–A35. |
| 18 — inspect actual print/download | A31 and schedule document/export controls in A34. Both engines; real-phone delivery separately recorded. |
| 19 — nested windows’ close routes | A11, A19, A23, A30, A36. |
| 20 — varied gesture speed and direction | A22, A26, A35. |
| 21 — test touch is not an iPhone | A26, A35; no emulated PASS for phone-only behaviour. |
| 22 — painted result, including first frame | All switch cases; A35 supplies the explicit visual method. |
| 23 — ruled destination, not whatever opens | A3–A6, A19, A23. |
| 23b — standing layout lessons | A35 across every pictured screen. |
| 24 — foot-and-back, folding toolbar | A35, with real iPhone follow-up. |
| 25 — create new things through controls | Common setup, A4–A8, A30–A36; empty 150 is also made through the app. |
| 26 — gesture anchor under the fingers | A35’s pinch and scroll checks. |
| 27 — neighbouring controls stay put | A10–A14, A26, A35. |
| 28 — prove a pop-up is visible before pressing it | A18, A19, A23, A30, A35. |
| 29 — midnight while open and after reopening | A7, A8. |
| 30 — immediate tap picture and pressed opacity | A22, A35; pointer remains at the pressed position. |
| 31 — fitted page at real 125%, neighbouring heights | A14, A33, A35; real wheel behaviour separately checked. |
| 32 — both sides of every reading | A9, A12, A24, A25, A29 and the readings below. |
| 33 — words read for their actual reader | Empty-seat lines in A12; notice, guard and permission wording in A5, A6, A9, A18–A23. |
| 34 — pinned controls with real mouse and keys | A26, A35. |
| 35 — keys where the app leaves them | A26; no pre-focusing substitute. |
| 36 — real pointer then next key | A22, A23, A26. |
| 37 — measurements judged against the ruling | A29, A35; “as built” cannot excuse a ruled mismatch. |
| 38 — keyboard on pinned boxes | A26, A35. |
| 39 — clearing mid-list and scroll anchoring | A10, A12, A14, A26, A35. |
| 40 — width change alone | A35, beginning on the phone layout as well as desktop. |
| 41 — focus rings at both scroll edges | A26, A35. |
| 42 — changed-while-open then put back | A28’s pending-right/target family needs a change-and-put-back companion where such a guard applies. Separate named tests are required if live multi-user changes cannot be walked. This is not the same as A18 restoring a form field. |
| 43 — every protected stored field | No stored-record conflict guard is being redesigned here. A28 enumerates the facts relevant to the waiting action: actor, right, destination and exact target. A broader account-field audit belongs to that guard’s own work. |
| 44 — older tests pinning a widened guard | No guard widening or test edits are authorised in this design. If a later fix widens one, this lesson becomes a required follow-up before acceptance. |
| 45 — input that moves nothing versus movement | A35: wheel/key at a true list end and again where movement is possible. |
| 46 — remount during a one-off signal | A5, A24, A36. |
| 47 — visible screen versus layout coordinates | A26, A35; real iPhone toolbar and keyboard states. |
| 48 — posting outcome counts after their dates | This change does not alter posting-count calculations. A8 checks the resulting page and roster after the move; a full no-outcome/SANS/held count campaign is outside this filter change. |
| 49 — clock-decided “rest” | No such rule is changed. A8 covers midnight; A35 must not introduce an unbounded timing assumption. |
| 50 — never-written change-history store | No change-history guard is modified. A2 starts from a fresh run, but is not claimed as proof of all first-save conflict behaviour. |
| 51 — a second press gets independent state | A22, A24, A36. |
| 52 — genuine no-motion boundary and scrollbar input | A35: true top/end positions and scrollbar movement, not only wheel/key input. |
| 53 — first save and Undo/Redo twins | A2 covers the relevant new-squadron command and its twins. General account-history counters are outside this change. |
| 54 — bounded timing that can fail | A35; the later walker must demonstrate that its first-frame assertion rejects an intentionally delayed reset in a separate test, without treating that test as a production walk. |
| 55 — double answers and browser undo behind cards | A22, repeated for cards/sheets encountered in A19, A23, A27. |
| 56 — keyboard door behind a covering pop-up | A19, A23. |
| 57 — same/other row opener pressed again | A36; create a second row rather than relying on the seed. |
| 58 — right lost while waiting | A28, with named tests where two users cannot be walked. |
| 59 — every place that can lose work | A18–A20, A23, A27–A28, A36; the inventory is visible forms/windows and their doors, not just helper names. |
| 60 — held window leaves without Close | A7, A36. |
| 61 — sibling delayed bell routes | A5, A28: input, Plan, posting, access, Leave War, SANS and OIL. |
| 62 — preserve the exact selected target | A28’s two-item cases; never substitute the remaining notice after the first disappears. |

**Rulings:** No new product ruling made or recorded; this is the requested read-only handoff.  
**Walk:** NOT DONE — prohibited by the brief.  
**Files/build/tests:** Unchanged / not run / not run.

**Explicit negatives from the static investigation**

- I checked the distinction between the picked squadron and each page’s own squadron and found no gap in the scenario inventory: A7–A9 cover both changing and unchanged pages. This is not a runtime pass.
- I checked the three schedule search surfaces and found no missing surface in the list: Edit Schedule, View-only Sched and both Board layouts are separate checks.
- I checked the Board’s doors and found no directly available normal squadron picker to walk while the Board covers the page. Its own bell and Undo, and Done followed by the picker, are explicitly covered.
- I checked the current tab controls and found no presently available per-squadron absence of the named tabs. Empty 150 tests an empty tab, not an absent one.
- I checked the item’s look-only ruling rows and found none.
- I checked the drawing’s scope: it also contains the schedule comparisons beyond the brief’s “1–26” description. Its older proposed reset to Pilots must not override the later **D3318 “tab kept”** answer.
- I checked the demo assumptions: Plan/View grants, empty 150 and a person called Mako are not all present merely because the test helper describes them. This list creates only the circumstances it needs through controls.
- I found no reason to include migration-only faults, a non-admin scheduler, or a repeat of Admin → Users’ six already-walked details.
- I did not seek another designer’s, walker’s or reader’s report. No branch handoff block was pasted to me after compaction.

**Open readings — shown to him, never marked passed**

1. **Unchanged page versus recreated page.** The build preserves filters when a still-present page keeps its squadron. Ordinary departure can recreate Inputs, Quals or Logic; switching Leave War’s internal page can recreate Balances. A9/A24 compare that with a genuinely retained hidden page. Does “keeps its filter” extend to these ordinary departure-and-return cases?

2. **“Opens whole” beyond filtering.** The build clears the named restrictions and certain open panels, while retaining such things as Inputs sort, Calendar month and Quals sort. A29 puts the retained and cleared cases side by side. The tab and Quals zoom rulings are settled; unruled scroll and fold behaviour must be recorded rather than silently declared correct.

3. **Page/tab retention across a door whose purpose is navigation.** Ordinary picks should preserve the available page and tab. An input bell deliberately opens Inputs; Edit on opens Admin; the relevant Undo can open Squadrons; a role/view change can remove pages from the menu. A2–A5/A9 show those destinations separately. The promise should not be silently broadened or narrowed to settle them.

4. **Member “fresh page” defaults and Filters count.** An admin’s fresh Inputs Person choice is Everyone; a member’s can be his own callsign. A9/A10/A25 must show the member case. “Count clears” cannot automatically mean “Everyone and zero restrictions” if that would contradict the member’s intended default.

5. **A genuinely absent tab.** The current production controls provide empty tabs, but no identified way to make one squadron lack one of the named tabs entirely. A12 proves the empty case. The fallback-to-first promise remains without a production walk case; it must not be claimed from empty 150.

6. **Held Leave War at midnight.** A7 treats the Leave War’s actual displayed world as authoritative until its holding window releases it, even if the top-level squadron has changed. The before-release and after-release pictures should be shown together so this reading is explicit.

7. **Fresh dates versus a bell’s intentional reveal.** A10 checks the destination’s default window; A5 checks a specifically requested input outside it. The walk must distinguish an intentional target reveal from an old filter or date range surviving the switch.