# [LW-RETURN-KEEPS-SEARCH] — Astra's scenario list (GPT-6 Astra, blind; chat 353, 11 Dec 26), saved whole from its report

These are scenarios for the walk, not results from running it. Use fresh examples made through the app’s controls. A problem found only in old stored data is not a finding.

For every phone case, take a picture just after the tap—within about 100 ms—and another once settled. Include WebKit, first frames on returning, and a return after the app has sat idle. Real iPhone keyboard, pinch and toolbar behaviour still need a phone recording.

**1. Scenarios, most important first**

1. **Saber, admin; desktop — the reported case.** On 142, open Leave War → Balances, leave its **Balances** view selected, and type “Reaper” in “Find a person”. Open Help, then Leave War.  
   **EXPECTED:** Balances is selected, its Balances view remains selected, “Reaper” remains visible, and the matching rows remain filtered. Grid does not briefly appear over it.

2. **Ranger, member; iPhone width — Days taken returns intact.** Open Balances → Days taken, open “Find a person”, and enter a matching name. Go to Help and return. Repeat through Inputs and View-only Sched.  
   **EXPECTED:** Each return shows Balances → Days taken with the search open, its words visible and its matching rows shown. Ranger still has member permissions.

3. **Saber, admin; desktop and iPhone width — every search state.** Repeat a Help round trip with an empty search, a partial name matching several people, and words matching nobody. Clear the search after the last return.  
   **EXPECTED:** Each return keeps exactly the entered words and corresponding results. The unmatched search says “No one by that name on the Leave War”. Clearing it restores the people in the selected period.

4. **Ranger, member; iPhone widths 375 and 402 — search folded and unfolded.** Start with the search folded, leave and return. Open it without typing, leave and return. Then type a name, tap the magnifier again to close it, leave and return.  
   **EXPECTED:** The folded state stays folded; the open empty box stays open; deliberately closing the search clears its words and filtering. Returning must not resurrect the cleared name. Tabs and neighbouring buttons remain reachable at both widths.

5. **Saber, admin with access to 142, 149 and 150; desktop and iPhone width — a visible squadron change.** On 142’s Balances → Days taken, search for someone. Pick 149, search there, pick 150, then return to 142. Repeat in the Balances view.  
   **EXPECTED:** Balances and its chosen view stay selected at every pick. Every actual change clears the search and shows the new squadron’s people; no squadron restores an earlier search. On the phone the cleared search folds away.

6. **Saber, admin with full access to all three squadrons; desktop and iPhone width — change while Balances is hidden.** Search on 142’s Days taken, go to Help, pick 149, and return to Leave War. Repeat with 142 → 149 → 150 → 142 while away.  
   **EXPECTED:** Balances → Days taken returns, with the search empty and the correct squadron’s people. Returning to 142 does not revive “Reaper”.

7. **An admin of 142 holding only View of 149 and 150; desktop and iPhone width — a squadron the Leave War cannot follow.** Search on 142’s Balances, pick 149, visit Help, pick 150, then pick 142 and reopen Leave War.  
   **EXPECTED:** While viewing 149 or 150, only View-only Sched and Help are offered. If the Leave War itself remained on 142 throughout, its search remains: the rule clears a page’s search when that page’s squadron changes, not merely when a different schedule is viewed.

8. **Saber, admin; desktop and iPhone width — member view at home.** On his own squadron’s Balances → Days taken with a search entered, tap his name badge to enter member view. Go to Help and return, then switch back to admin view. Repeat from Grid and from Approvals.  
   **EXPECTED:** The squadron stays selected. Balances keeps its view and search; member permissions apply immediately. Grid remains usable. Approvals is unavailable in member view, and switching back does not revive its ended visit.

9. **An admin of 142 holding Plan of 149; desktop and iPhone width — member view away from home.** On 149, repeat the badge switch from Grid, Approvals and searched Balances. Switch back to admin view and reopen Leave War.  
   **EXPECTED:** Member view keeps 149 selected but offers its View-only Sched and Help alone. No Leave War or editing controls remain accessible. Record the returned Leave War state for the question below; do not invent a retention rule for this loss of access.

10. **Ranger, member, and Saber where his bell has a suitable line; desktop and iPhone width — the bell deliberately opens Grid.** From each available starting tab, tap a valid Leave War bell line for a known day away from the current view. For Approvals, use Saber.  
    **EXPECTED:** Grid opens at the line’s intended date, with the intended person/day marked where applicable. Retained Balances must not cover it. A bidding-open line opens its intended period. This is a directed visit, not an ordinary return.

11. **The same signed-in people; desktop and iPhone width — bell return from another page.** Leave from Grid, Approvals and searched Balances in separate runs. On Help, tap a valid Leave War bell line. Include a target in another period and, where a legitimate line allows it, a change of squadron.  
    **EXPECTED:** The bell’s target wins over the remembered tab and ordinary landing date. The correct period and squadron show. An actual change of the Leave War’s squadron clears its search.

12. **Saber, admin; desktop and iPhone width — a bell press that goes nowhere.** With searched Balances retained, use a bell line whose target has since gone, where this can be arranged through normal controls. Repeat from Grid and Approvals.  
    **EXPECTED:** A line that opens nothing does not move the page or clear retained work. Balances keeps its view and search. Approvals does not end merely because the bell was opened and dismissed.

13. **Saber, admin, then Ranger, member; desktop and iPhone width — ordinary Grid return.** On Grid, move to a recognisable month and row away from the initial landing. Go to Help and return; repeat after visiting other available pages.  
    **EXPECTED:** Grid returns where it was, with aligned dates and names. It does not jump to Balances or repeat the first-visit landing. Separately, a fresh first visit still lands on the first open date from today, otherwise today, under the existing period-selection rule.

14. **Saber, admin; desktop and iPhone width — Approvals still ends.** On Approvals, approve one fresh request and refuse another. Confirm both remain in place with their lit decisions. Go to Help, return to Leave War, then open Approvals. Repeat by leaving Approvals for Balances.  
    **EXPECTED:** Returning from Help lands on Grid. Reopening Approvals starts a new visit: the old lit decision rows and visit marks are gone. The saved decisions remain; pending counts include only pending requests.

15. **Saber, admin; desktop and iPhone width — Back to Approvals is different.** From Approvals with a just-decided line, tap another request’s dates, then “Back to Approvals”. Repeat, but leave for Help while the slim return bar is showing.  
    **EXPECTED:** “Back to Approvals” preserves the existing visit, including lit lines and list position. Leaving for Help ends it; returning does not leave a stale return bar or resurrect that visit.

16. **Saber, admin, then Ranger where offered; desktop and iPhone width — OIL returns to its opener.** On searched, scrolled Balances, open OIL separately through an OIL figure, the OIL tab, a person’s window, and My leave’s OIL line. Close the tracker each time. Repeat the applicable routes from Grid and Approvals.  
    **EXPECTED:** Balances returns with the same view, search, list position and zoom. Approvals returns with its lit lines, dots, dates and position intact. Grid returns to Grid. Opening OIL alone does not end Approvals’ visit.

17. **Saber, admin; desktop and iPhone width — Settings versus Rearrange.** Open Settings over searched Balances, close it, then reopen it and choose “Rearrange the grid”. Move one row and press Done. Go to Help and return. Repeat opening and closing Settings from Grid and Approvals.  
    **EXPECTED:** Closing Settings returns to its underlying page. “Rearrange the grid” deliberately brings Grid forward, with usable grips and a visible landing line. Done leaves Grid showing; the subsequent return does not revive the earlier Balances page.

18. **Saber, admin; desktop and iPhone width — an event’s Move.** From Balances, open Settings → Events, open a freshly created event and press Move. First cancel; repeat and choose a day, then Confirm. Repeat from Approvals.  
    **EXPECTED:** Grid is exposed with “Tap a day to move this event”. The event window and Events list do not swallow the destination tap. Cancel leaves the event unchanged; Confirm moves it to the chosen day. Balances does not cover the move controls.

19. **Saber, admin; desktop and iPhone width — explicit tab changes supersede the remembered page.** Start on searched Days taken, press Grid, go to Help and return. Repeat by choosing Approvals before leaving.  
    **EXPECTED:** Both returns land on Grid: the last action had deliberately left Balances. Whether its old search should return after a later explicit press of Balances is a question below, not an assumed pass.

20. **Saber, admin, then Ranger, member; desktop and iPhone width — Days taken uses the right period.** Choose a period with recognisable leave totals, open Days taken, search, leave and return. Then choose another period through View and repeat. Also switch to a squadron with different periods, and one with no leave period.  
    **EXPECTED:** On a same-squadron return, the selected period, heading and totals agree, with the view and search kept. After a squadron change, no old squadron’s totals remain. With no period, “No leave period yet” replaces the old table. The choice between unlike periods needs the clarification below.

21. **Saber, admin; desktop and iPhone width — data changes while the page is hidden.** Leave searched Days taken for Inputs. Through the app, add a known leave inside the selected period for the matching person, save, wait past idle, and return.  
    **EXPECTED:** The view and search remain, but the person’s totals reflect the new leave. Keeping the page must not mean keeping stale figures. Repeat with a relevant correction to that leave.

22. **Ranger, member; iPhone width, plus Saber on desktop — pinned rows and scrolling.** Scroll partway down Balances, slide its figures sideways, and pinch the table on the phone. Leave for a long Help page, scroll there, and return. Then choose Grid and scroll in both directions.  
    **EXPECTED:** Balances’ controls are visible and its table scrolls inside the page. Names and headings stay aligned and opaque, including while pressed. No hidden Grid dates, scrollbar or click targets appear on Balances or Help. Grid draws correctly when deliberately selected. Record ordinary-return scroll and zoom retention separately from the explicit OIL rule.

23. **Ranger, member; desktop and iPhone width — midnight while open and while away.** With an open bidding period spanning midnight, check today on Grid. Let midnight pass with Balances showing; repeat with Leave War hidden behind Help. Return, then select Grid.  
    **EXPECTED:** Balances keeps its view and search within the squadron. Today’s ring, past-day restrictions, open outline and bidding chip all follow the new day without reload. Yesterday cannot remain available for a new member bid.

24. **Saber, admin, then Ranger; desktop and iPhone width — sign-out and reload.** In separate runs start from Grid, Approvals and searched Days taken. Use Logout and sign back in as the same person; repeat signing in as the other person. Separately reload from each starting tab.  
    **EXPECTED:** The signed-in person and permissions are correct; an ended Approvals visit does not survive as live decision buttons. A new session uses the established initial period rule. Record the starting tab, Balances view and search after each route for the persistence question below.

25. **Saber, admin; desktop and iPhone width — a cancelled departure must change nothing.** Leave searched Balances for Help, fill two boxes in its report, and attempt a return to Leave War. Choose “Keep editing”; repeat and choose Discard. Exercise an actual squadron pick the same way. Where the supported failed-save setup is available, repeat a pick with “Not saved” showing.  
    **EXPECTED:** Keep editing leaves Help and its typing intact. Discard permits the return: same squadron keeps Balances’ search; a completed squadron change clears it. A pick stopped by “Not saved” changes neither squadron nor the retained search. Search text alone never raises a discard question.

**2. Ways out and back that must be covered**

Run every applicable cell separately; a pass from Balances does not cover Grid or Approvals.

| Route | Starting on Grid | Starting on Approvals | Starting on Balances |
|---|---|---|---|
| Help and every other offered page, then Leave War | Grid and its position return | Visit ends; Grid returns | Balances, view and search return |
| Valid Leave War bell line, directly and from another page | Bell’s target wins | Visit ends; target opens | Grid opens at target |
| Bell opened/dismissed, or line with no remaining target | Stay put | Visit stays | View and search stay |
| Squadron picker, while visible and while away | New squadron’s Grid | Check visit marks separately; never carry another squadron’s rows | View stays; search clears if its squadron changes |
| Pick a View-only squadron and return | Access restrictions hold | Access restrictions hold | Distinguish a page that stayed on its old squadron from one that changed |
| Member-view switch, both directions | Grid remains lawful | Approvals becomes unavailable | At home, view/search stay; rights change |
| Logout, same and different next account | New-session check | Old visit ends | Persistence question; correct account and rights |
| Reload | Fresh landing check | Old visit ends | Persistence question |

For “other pages”, cover every destination actually offered to that account: Help, Inputs, View-only Sched, Quals, Tracker, and the admin’s Edit Schedule, Logic and Admin where available. Use the desktop page names and the phone menu.

**3. What could break elsewhere**

- **OIL:** closing it could return to Grid or lose Balances’ scroll/zoom; Approvals could wrongly lose its visit.
- **Settings, Rearrange and event Move:** retained Balances could hide Grid or intercept a drag or destination tap.
- **Pinned rows:** hidden Grid headings or scrollbars could leak onto another page; returning could leave headings misaligned.
- **Phone search:** the words could remain while the box folds invisibly, or a squadron change could clear the words without removing the filter.
- **Days taken:** the retained view could show stale totals or a heading from the wrong period or squadron.
- **Grid landing:** a normal return could jump to the initial date, or a remembered Balances page could defeat a bell’s requested landing.
- **Permissions:** a retained page could expose admin controls after the member-view switch or another account’s sign-in.

**4. Questions for him where the rulings do not settle the case**

- **After Logout or reload:** should Balances, its view and search survive for the same person, or does remembering them end with that session? What should a different next person inherit?
- **After explicitly leaving Balances:** if he presses Grid, Approvals, Rearrange or a Leave War bell line, then later presses Balances, should its previous view and search return? The ruling clearly covers leaving the Leave War while still on Balances.
- **Ordinary return position:** does “as he left it” include Balances’ vertical position, sideways position and pinch zoom? Those are explicit for the OIL round trip, but not explicit in the new ruling.
- **Losing access through member view:** on another squadron where he holds Plan, should switching back restore searched Balances after member view had removed access to Leave War?
- **Approvals at a squadron pick:** does that end the visit and clear its lit lines and dots even when Approvals stays selected? What happens to its picked dates?
- **Different period lists:** when Days taken remains selected across a squadron change, which period should the new squadron use if the previous period has no equivalent?

Picture both outcomes for any unresolved case; do not mark either as a pass merely because the app currently behaves that way.

Rulings: none made; read-only scenario design, no files changed.