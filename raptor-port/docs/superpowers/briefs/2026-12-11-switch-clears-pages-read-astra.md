I read an exported copy of 6fe3e1e29.

**One medium-priority finding: SANS can restore an old highlight after a squadron round trip.** The changed resets otherwise appear consistent with the promised behaviour.

This was a blind source review. I changed no files and ran no browser, tests or build. I did not open another reader’s or walker’s report.

**1. SANS Highlight misses squadron changes while its calendar is closed.**

Setup and action:

1. As a master admin, open 142’s SANS calendar.
2. In Highlight, choose a current SANS person who has a commitment on the displayed month.
3. Open the Inputs tab.
4. Pick 149, then return to 142 without opening SANS between those picks.
5. Open SANS again.

Expected: the control reads **Highlight**, with no previously selected person’s days highlighted. The plan explicitly lists this control among those already clearing, alongside the schedule highlights; the round trip must not restore the old choice.

The source instead preserves the person’s name and restores their highlighted days. This changes the emphasis, not the calendar’s totals.

The cause is a missing reset outside the calendar:

- [SansCal.tsx:288](D:/raptor-work/344/filter/copy/raptor-port/src/ui/SansCal.tsx:288) clears the selection only when the calendar renders and the selected person is absent from its current roster.
- [InputsPage.tsx:1074](D:/raptor-work/344/filter/copy/raptor-port/src/ui/InputsPage.tsx:1074) mounts that calendar only while SANS is selected. It therefore never checks 149’s roster during this sequence.
- [view.ts:1074](D:/raptor-work/344/filter/copy/raptor-port/src/state/view.ts:1074) otherwise resets this selection only at a session reset. Returning to 142 makes the saved person valid again.

Leaving the entire Inputs page before the round trip exposes the same omission.

**Exact fix:** clear the SANS selection from an owner that remains active while Inputs and SANS are closed, tracking changes to `pageUnit('own')`. On an actual change, clear `SANSHL` and notify its readers. Preserve it when only the schedule changes, when a pick is refused, or when Keep editing leaves the page’s squadron unchanged. Adding the new hook only inside SANS would still miss this sequence.

Add regression coverage for both hidden-calendar routes, plus unchanged-own-squadron and Keep editing cases. The scenario above is source-supported; it still needs reproduction by the host.

**Scope traced**

The governing distinction is the squadron each page actually displays. Inputs, Quals and Users follow the “own page” choice; Logic and the schedules follow the selected schedule; Balances follows the loaded Leave War.

| Surface and visible gesture | State writer and downstream readers | Review result |
|---|---|---|
| SANS → Highlight → person | Shared selection feeds the button, calendar rings and opened day | Missing hidden-calendar reset, finding 1 |
| Inputs calendar → day → “+ people” | Picker highlights and expanded group feed its pucks; closing clears them | Existing close path covers the picker |
| Balances → Find a person | Local search feeds grouped rows in both Balances and Days taken | Reset follows the loaded war; view choice stays |
| Approvals → New, month or Pick dates | Filter feeds requests and available actions | Existing reset identifies both squadron and period |
| Tracker → Find event | Shared search feeds the box, matches and chart highlight | Existing squadron departure clears search |
| Quals → filter box | Local search feeds table rows and CSV export | Search clears; seat tab stays; empty tab gets its plain line |
| Inputs → Person, Type, Search and dates | Shared controls feed desktop rows, phone cards and calendar | Clear uses the page’s squadron and its saved look-ahead |
| Logic → Search and Filter | Local choices feed Settings and Checks | Search clears, filter returns to All, menu closes |
| View-only Sched, Edit Schedule and Board → search | Shared search drives highlights; three uncontrolled boxes hold visible words | Existing entry clears search state; new shell effect clears the words |
| Admin → Users → search and Filter | Existing local reset feeds list and landing calculations, including while hidden | No integration gap found with the merged guard |

The entry routes considered were the top-bar and drawer squadron menus, a bell line, “Edit on …”, the member-view switch, automatic re-entry following a posting or rights change, and Undo-driven re-entry.

The role distinctions considered were master admins, admins with Plan access, View-only access, ordinary members and admins using member view. Guest or signed-out readers do not acquire an admin switch path from this change. No scenario assumes a scheduler who is not an admin.

The overlays considered included the Inputs date picker and Default window editor, calendar day and people pickers, Logic’s filter menu and editing, Quals editing, Balances’ grade controls, and the discard/Tracker questions.

**Ranked failure scenarios**

These are source-review scenarios, not executed results.

| Rank | Setup and action | Expected result | Observation that would disprove correctness |
|---|---|---|---|
| 1 | Highlight a SANS person; close SANS; switch 142 → 149 → 142; reopen it | Old highlight gone | Previous person and rings return — supported by finding 1 |
| 2 | Give two squadrons different saved look-aheads; narrow Inputs; leave a Default window draft open; complete the switch | New squadron’s exact date range; draft closed; saved settings untouched | Old range or draft remains, or either saved setting changes |
| 3 | Narrow a page; open a form that triggers the discard question; pick another squadron; choose Keep editing | Same squadron, filters and draft | Filters clear despite the cancelled switch |
| 4 | Complete that switch with Discard; repeat with a save refusal or Tracker Stay | Clearing occurs only after an actual change | Refused navigation clears filters, or completed navigation retains them |
| 5 | With Plan access, switch between admin and member view while an own page changes squadron; compare with Logic whose schedule stays unchanged | Only pages whose squadron changes clear | An unchanged page loses its filter, or a changed page retains one |
| 6 | Search Balances with Days taken selected; change the loaded war, including after a held war is released | Search clears when the war changes; Days taken stays | Search follows the schedule prematurely, survives the war change, or the tab resets |
| 7 | Search Quals on WSOs; switch to a squadron with no WSOs | WSOs stays selected; search empties; plain empty-tab line names the new squadron | Pilots becomes selected, stale search remains, or the table is blank |
| 8 | Type through each schedule search control; switch while that surface is visible and while hidden | Words and highlights clear everywhere | Any box or highlight retains the previous search |
| 9 | Narrow a page, then trigger automatic or Undo-driven re-entry; also perform an ordinary redraw | Clear on changed page identity; retain on unchanged identity | Clearing depends on having used the menu |

**Absences and limits of the added tests**

The production omission is SANS’ reset while unmounted. The inventory’s “already clear” statement also needs correcting when that omission is addressed.

The added test file does not establish several claims its wording suggests:

- The “member-view switch” case only calls `notify()`; it performs no view switch. [Test:136](D:/raptor-work/344/filter/copy/raptor-port/src/ui/msq-switch-clears-pages.test.tsx:136)
- The List-preservation check only tests that its dates button exists. That button can remain in hidden markup. [Test:63](D:/raptor-work/344/filter/copy/raptor-port/src/ui/msq-switch-clears-pages.test.tsx:63)
- The look-ahead check establishes only that the label is no longer “All dates”, not that it matches the destination squadron’s distinct setting. The editor case opens an unchanged editor. [Test:60](D:/raptor-work/344/filter/copy/raptor-port/src/ui/msq-switch-clears-pages.test.tsx:60)
- The schedule case assigns one box’s DOM value directly. It neither exercises normal search input nor checks all three surfaces. [Test:163](D:/raptor-work/344/filter/copy/raptor-port/src/ui/msq-switch-clears-pages.test.tsx:163)
- The bell case calls the entry function directly, so it checks the reset after entry rather than the real guarded bell route. [Test:99](D:/raptor-work/344/filter/copy/raptor-port/src/ui/msq-switch-clears-pages.test.tsx:99)

The file also lacks hidden round trips, Keep editing, refused picks and StrictMode coverage. These are verification gaps, not additional proven product failures.

**Tidiness note — reported only, nothing changed.** The shared hook usefully holds the repeated identity comparison. Quals reasonably extends its existing comparison, while Users needs cleared values for its same-render landing calculation. The hook’s opening comment nevertheless says Quals uses it; Quals does not. Correct that caller list in [squadronchange.ts:4](D:/raptor-work/344/filter/copy/raptor-port/src/ui/squadronchange.ts:4). I found no newly unused import, helper or constant.

I checked the render-time resets and found no loop or conditional-hook gap: each updates its remembered squadron and converges on the next render. I checked the Inputs reset and found no call that saves its replacement range into either squadron’s settings. I checked the reset paths and found no write that resets the retained Quals, Inputs or Balances tabs. I checked cancelled navigation and found no new reset before the page’s squadron changes. I checked Users’ integration and found no new gap in its hidden-list or landing reset.

Rulings: none made or recorded.