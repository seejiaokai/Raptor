**Scenario-design report — [BANNER-OLD-FINDS]**

Read against the exported copy of main identified as `e9c81160d`. This is a proposed walk, not a verdict on a completed fix. No files changed, no browser walk or tests run, and no `SCEN-271-*` report read. No post-compaction handoff was received.

The report is returned here, following your instruction instead of the brief’s file-output instruction.

**What the walk must distinguish**

The three promises concern different boundaries:

- **L1:** a keyboard press must survive the banner’s redraw, on the correct day and surface, without turning one press into two.
- **L5:** saving a name must not move or replace the control between press and release, lose the requested action, or apply it to another plan.
- **L8:** a window placed by the app must follow the banner’s actual size, including after replacement. A window moved by the person, and the phone’s bottom panel, retain their existing behaviour.

For the eventual implementation, **FULL** is the appropriate check: the rename writes saved data, and the Load controls authorise replacing working-copy edits. This assignment supplies scenarios for that check; it does not perform it.

**Sources and limits**

Each EXPECTED line below cites one or more of:

| Source | What it establishes |
|---|---|
| **L1 / L5 / L8 promise** | The specific proposed behaviour in the brief. |
| **Keyboard guide §2** | Keyboard operation, focus return and Escape closing the last-opened surface. Its general guidance is not proof that every older control already complies. |
| **Plans contract** | Plans belong to one day; names commit on blur/Enter; empty and duplicate names are refused; live plans cannot be selected again or deleted; deleting the last alternative returns to “Live working copy”. |
| **Load contract** | A dirty working copy requires two presses; looking and cancelling do not change it; loading does not change the issued versions; a clean load of the current issued version adds no Undo step. |
| **Window contract** | Both windows share placement, stacking and close behaviour; they leave the schedule behind usable. |
| **D1106 / D1523 / D2112** | Clear the Board’s bar; a resized-only window still follows the app’s placement; Escape closes the changes window when it is foremost. |
| **D3271 / D3228 / D3224 / D3272** | Version E is the banner’s current drawing; the later compact layout and issued wording narrow the earlier wording/layout instruction. |

Two distinctions prevent false expectations:

1. Older window notes say a **resized** window never moves. For this walk, follow **D1523 and the explicit L8 promise**: its size and left edge remain its own, but its top follows the app.
2. Selecting an editable plan through Edit Schedule’s or the Board’s plans menu **switches immediately**. It does not open a saved-plan look banner. Those saved-plan banners have renderers, but their production door must not be invented from a test helper.

The exported copy contains no pictures. Version E must be obtained and opened by the host before the drawing comparison can pass.

**Roll-call: objects, doors and consequences**

“Required” below describes coverage owed, not an observed pass.

| Object or surface | Visible sign and working gesture | Coverage and neighbouring content |
|---|---|---|
| Edit Schedule’s issued look, separately for each day | Correct issued name; Back; Load; armed confirm and Keep editing | Required for Original, older AL and latest AL; clean and dirty working copies. Check adjacent day, sign-offs, pending count and amendment key. |
| Board’s issued look | Same controls, belonging to the Board’s current day | Required separately: this is another renderer, above the windows’ clearance area. The week remains behind it. |
| Saved-plan look renderers | Correct plan name and applicable read-only text | View-only has a real saved-plan viewing route. Do not count a test-created Edit/Board saved-plan look as a production route. |
| View-only working-draft face | Working-draft notice, no editing Load control | Required negative: L1 must not add editing or focus behaviour here. |
| Plans window | Selected plan tab, name box, explanatory note, Select, Delete plan, Done and close | Open from each plan’s pencil **and Manage plans**, on both week and Board. Include live/non-live plans and the empty state after deleting the final alternative. |
| ALL AVAIL window | Count opens the matching row/version; title and people agree with the count | Both ALL AVAIL and ALL; week, Board and View-only. Include a newly created row, not only a seeded example. |
| Changes window | History or a day count opens the appropriate day/tab | Board History, week History, per-day changes/new count and pending count. Include All changes, New to you and To go out where offered. |
| Window placement states | App-placed, resized-only, moved by hand, reopened, retargeted | Test both windows independently and together. A title-bar tap is not a drag. |
| Phone window states | Bottom panel; changes window’s Hide/Show bar | Must remain phone behaviour, including after desktop/phone size changes. |
| Roles | Scheduler/admin edits; member reads through permitted doors | No artificial “scheduler who is not an admin”. Guest/signed-out states must gain no editing door. |
| Overlays | Plans window, both floating windows, menus, drawer and any OIL question raised by switching/loading | Foremost window receives the press/Escape. A placement update must not raise a floating window above a modal. |

The writers and their readers are also part of the roll-call:

- **Arm, cancel and Back:** change viewing/confirmation state only. Readers are both banners, focus handling and window placement.
- **Confirm Load:** changes the selected day’s working copy and its ordinary Undo/history record. Check the week, Board, pending list and unchanged issued view.
- **Rename:** changes one plan’s name once. Check tabs, both plans menus, selector labels, window explanation, View-only’s plan label, Undo/Redo and reload.
- **Select/delete:** retain their own effects and Undo steps after a pending rename commits. Check that the action still addresses the intended plan.
- **Grip, resize and drag:** change layout or remembered placement, not schedule content. Both windows must consume the new banner size.
- **Close, page/day/week change and reopening:** must remove obsolete placement/focus work and reconnect it to the currently visible surface.

**Common setup and evidence**

Use fresh browser storage, with changes made through the app’s controls and saved normally.

- **Day A:** Original, AL1 and AL2 with visibly different notes; then two unpublished edits.
- **Day B:** an issued day with no unpublished edits.
- **Day C:** an unpublished day with three distinguishable plans, initially short names.
- Add timed ALL AVAIL and ALL examples through ordinary controls. Ensure publication prerequisites are satisfied rather than bypassed.

Sizes:

- **PC:** a real browser window at 1536×864 and Windows 125% scaling. Record the actual inner size. Device-scale emulation alone does not prove this case.
- **Phone:** 402×874, WebKit with touch. Native keyboard movement and Safari’s toolbar/bounce still need the real iPhone.

For every decisive press, capture the visible result and the settled result. On the phone, capture within about 100 ms of release. Read the actual focused control, its day and its surface. For moving controls, record the original press point and the element under that point through press/release—do not let an automated click relocate its target.

The following **28 scenarios are ranked by likely harm**, beginning with the specialised Board paths. **★ means must-walk.** The other cases remain part of the proposed walk; they can share fixtures and evidence.

**1. ★ Board: rename, then Select without leaving the name box**

**Size/setup:** PC and phone; Day C, three plans with distinct content. Open a non-live plan’s pencil from the Board.

**Presses:** Replace its short name with `ABCDEFGHIJKLMNOPQRSTUVWX`. Without Enter or a preliminary blur, press Select once at its original position.

**EXPECTED — L5 promise; Plans contract:** The intended plan receives the name and becomes the working copy once. Its content appears; the previous working plan remains available. Renaming must not change which plan Select addresses.

**Disproof:** Wrong plan/content becomes live, name is lost, Select needs another press, or the pressed control moves away before release.

**Lessons:** 1, 3, 12, 20, 26, 27, 28, 30.

**2. ★ Board: rename, then Delete plan**

**Size/setup:** PC and phone; three plans, with a non-live plan selected in the window.

**Presses:** Type a long valid name; immediately press Delete plan once. Close the window, then use Undo.

**EXPECTED — L5 promise; Plans contract; current behaviour:** Only the selected alternative is deleted; the live plan survives. Undo restores the deleted plan with its committed name. The rename remains a separate, single Undo step.

**Disproof:** Another plan disappears, deletion occurs twice, the name is lost, or the button becomes a different action under the finger.

**Lessons:** 1, 3, 20, 26, 27, 30.

**3. ★ Plans tabs: a pending name must stay with its original plan**

**Size/setup:** PC on the Board; phone on the week. Three plans whose tab names will wrap after the rename.

**Presses:** Type a long name for Plan A; press Plan B’s tab once, without first committing. Then press Plan A’s tab.

**EXPECTED — L5 promise; Plans contract:** A is renamed once; B becomes the window’s selected tab, without becoming the working copy merely because its tab was pressed. Returning to A shows its saved name.

**Disproof:** A’s text appears on B, the wrong tab is selected, the tab press is lost, or the working plan changes.

**Lessons:** 1, 3, 12, 26, 27, 30.

**4. ★ Board: one keyboard activation must only arm**

**Size/setup:** PC; Day A showing AL1, two unpublished edits.

**Presses:** Reach Load by Tab. Press and release Enter once. Repeat from a fresh unarmed state using Space, holding it briefly before release.

**EXPECTED — L1 promise; Load contract:** One activation arms only. Focus lands on the Board’s confirm for Day A and AL1. Neither the key release nor the redraw loads the version.

**Disproof:** Working content changes after one activation, focus lands on the hidden week, or it falls to the page.

**Lessons:** 1, 3, 14, 20, 22.

**5. ★ Week: two days with looks open**

**Size/setup:** PC; Day A and Day B both showing issued looks; give B one unpublished edit for this case.

**Presses:** Keyboard-arm B’s Load; use Tab to Keep editing and activate it. Then arm A’s Load.

**EXPECTED — L1 promise:** Focus returns to B’s plain Load after cancelling, then to A’s confirm after arming A. No working content changes and no other day receives the keys.

**Disproof:** Focus or the action belongs to the other day, or cancelling B changes either working copy.

**Lessons:** 1, 3, 14, 22.

**6. ★ Confirm Load, then check both readers and Undo**

**Size/setup:** PC Board, then phone week; Day A looking at AL1 while AL2 is issued.

**Presses:** Arm, then deliberately activate confirm. Inspect the working day, View-only and the pending list. Return and press Undo once.

**EXPECTED — Load contract:** The working copy becomes AL1’s content; View-only remains AL2; no new issued version appears. Undo restores the prior working copy in one step.

**Disproof:** An issued record changes, another day changes, content loads twice, or one Undo cannot restore the prior working copy.

**Lessons:** 1, 3, 12, 22, 30, 33.

**7. ★ Done on the phone, with the keyboard still up**

**Size/setup:** Phone; start from the Board’s pencil, then the week’s Manage plans. Use enough long tab names to cross a wrap boundary.

**Presses:** Alternate short and long valid names. For each, type and tap Done once without Enter, dismissing the keyboard or tapping elsewhere. Include both growing and shrinking the tab area.

**EXPECTED — L5 promise:** Every first tap closes the window and saves the name. The original Done target remains under the finger for that press.

**Disproof:** Window remains open, name is lost, or the release lands on the foot/backdrop. A second successful tap does not rescue the first.

**Lessons:** 3, 5, 6, 14, 20, 21, 26, 27, 28, 30.

**8. ★ Done on the PC across the same wrap boundary**

**Size/setup:** PC; both week and Board openers.

**Presses:** Repeat the short/long name changes with ordinary mouse clicks; include a slightly longer press. Measure Done before mouse-down and after the name commits.

**EXPECTED — L5 promise:** One click closes and saves, without losing its target during the press.

**Disproof:** Done moves off the original point before mouse-up, the window stays open, or the name commits twice.

**Lessons:** 3, 20, 26, 27.

**9. ★ Name refusals and recovery**

**Size/setup:** PC and phone; two named plans.

**Presses:** Try an empty name, spaces only and the other plan’s exact name, using Done and Enter. After each refusal, revisit the box and type a valid name; also try the unchanged original name.

**EXPECTED — L5 promise; Plans contract:** Empty/duplicate names retain the original and show the appropriate refusal. A later valid name saves. An unchanged name adds no rename Undo step. **RECORD exactly whether Done closes the window after a refused name**; the brief does not require it to stay open.

**Disproof:** Invalid name is saved, refusal is invisible, correction fails, or a no-change rename creates an extra step.

**Lessons:** 1, 3, 16, 22, 30, 33.

**10. ★ Every close route, especially Escape**

**Size/setup:** PC and phone; repeat from the week and Board with a half-typed name.

**Presses:** Separately use the close cross, Done and an actual backdrop tap. On PC, also press Escape directly while the name box is focused.

**EXPECTED — L5 promise; Keyboard guide §2; current blur/Enter contract:** Each close action responds once and leaves the underlying page/Board intact. Escape discards the half-typed name. Done saves a valid name. Record the cross/backdrop save result against the pre-fix behaviour; do not silently impose Done’s semantics on Escape.

**Disproof:** Escape saves, a close press activates the page behind, the Board closes instead, or a close target escapes the press.

**Lessons:** 3, 12, 19, 26, 27, 30.

**11. ★ Keyboard rename, one Undo step, and reload**

**Size/setup:** PC; one live and one non-live plan, opened through Manage plans.

**Presses:** Type a valid name and press Enter; leave the box with Tab. Close, Undo once, Redo once. After saving completes, reload and sign in again.

**EXPECTED — L5 promise; Plans contract:** Enter followed by blur commits once. One Undo restores the old name; Redo restores the new one. The new name survives reload and agrees across both menus, the selector and View-only’s plan label.

**Disproof:** Two rename steps, stale labels, another plan renamed, or the newly saved name disappears on reload.

**Lessons:** 1, 3, 10, 12, 14.

**12. ★ Delete down to one plan**

**Size/setup:** Phone week; exactly two plans, the non-live one selected.

**Presses:** Rename that alternative, then Delete plan once. Press Done in the resulting empty state.

**EXPECTED — Plans contract; L5 promise:** The surviving working content remains. Plans collapse to “Live working copy”; the window’s empty state and Done remain usable.

**Disproof:** Surviving content disappears, stale tabs remain actionable, or the layout change loses either press.

**Lessons:** 1, 3, 26, 27, 28, 30.

**13. ★ Keep editing restores the keyboard repeatedly**

**Size/setup:** PC; dirty issued look, separately on Board and week.

**Presses:** Load by keyboard → Tab to Keep editing → Enter. Repeat using Space; repeat the cycle three times.

**EXPECTED — L1 promise:** Keep editing leaves the look open, clears the armed state and focuses that surface’s plain Load. Every cycle leaves the working copy unchanged.

**Disproof:** Focus falls to the page, returns to Back, reaches another day, or a later cycle loads accidentally.

**Lessons:** 1, 3, 14, 22.

**14. ★ Navigation cancels the old confirmation and focus destination**

**Size/setup:** PC Board; Day A’s AL1 armed.

**Presses:** Choose Original, then AL1 again. In separate short branches, change the Board’s day and return; leave Edit Schedule and return.

**EXPECTED — Load contract; L1 promise:** The old confirmation is cleared. The current menu/day/page receives the keyboard normally; no delayed focus return pulls it back to the old confirm.

**Disproof:** A later first Load discards immediately, or focus jumps to an obsolete/hidden banner after navigation.

**Lessons:** 1, 10, 12, 14, 22.

**15. ★ Mouse and touch retain their existing focus behaviour**

**Size/setup:** PC and phone; dirty look on each editing surface.

**Presses:** Click/tap Load and Keep editing. On PC, first use the keyboard elsewhere, then return by mouse; also do the reverse.

**EXPECTED — L1 promise:** Pointer presses still arm/cancel correctly, with focus left to the browser’s ordinary pointer behaviour. A previous keyboard action must not cause later pointer presses to force focus.

**Disproof:** A mouse/touch press produces the new keyboard-only focus jump, or a subsequent genuine keyboard press fails to restore focus.

**Lessons:** 1, 3, 20, 21, 30.

**16. Clean loads: latest versus older issued version**

**Size/setup:** PC Board and phone week; Day B with no unpublished edits.

**Presses:** Load the current issued version; then look at and load an older version.

**EXPECTED — Load contract:** Current-version load closes as a no-op, without confirmation or an Undo step. Older-version load proceeds without a discard confirmation when nothing is being discarded; issued records remain unchanged.

**Disproof:** A false “Discard 0” step appears, the no-op adds history, or focus tries to return to a confirm that no longer exists.

**Lessons:** 1, 3, 30, 33.

**17. ★ Changes window follows a keyboard resize of the side column**

**Size/setup:** PC Board; wide side column, dirty issued look. Open History, choose All changes, leave the window app-placed.

**Presses:** Tab to the side-column grip; press Home, End, then ArrowRight through a wrapping boundary. Repeat a narrow/wide change by dragging the grip.

**EXPECTED — L8 promise; D1106:** Without a browser resize or unrelated redraw, the window clears the newly sized banner. Its controls and the banner’s buttons remain reachable.

**Disproof:** Banner height changes but the window stays over its words/buttons, or movement occurs only after another action.

**Lessons:** 3, 5, 17, 22, 26, 31.

**18. ★ ALL AVAIL window follows the same changes**

**Size/setup:** PC Board; open ALL AVAIL from a count in the issued look, leaving the window app-placed.

**Presses:** Drag the column narrow, wide and narrow again at ordinary speed; repeat with Home and End.

**EXPECTED — L8 promise; Window contract:** Same clearance as the changes window. The title, version and people remain those of the count opened.

**Disproof:** Only one window follows; the window jumps repeatedly after settling; or placement changes its subject.

**Lessons:** 1, 3, 5, 17, 20, 22, 26.

**19. ★ Window first, banner first, and retargeting while open**

**Size/setup:** PC Board; test both windows.

**Presses:** Open window → start issued look → narrow column. Close it; start look → open window → narrow. While open, choose another count for ALL AVAIL, or another day/tab inside Changes, then resize again.

**EXPECTED — L8 promise; Window contract:** Both opening orders work. Retargeting keeps the correct subject and placement rules, without losing the connection to banner size.

**Disproof:** One order fails, or changing the window’s subject stops later size changes from being followed.

**Lessons:** 1, 4, 12, 17, 22.

**20. ★ Resized-only windows retain their chosen size**

**Size/setup:** PC Board; each window separately, resized by its corner but never dragged.

**Presses:** Make the window tall. Narrow the column to grow the banner; widen it again.

**EXPECTED — L8 promise; D1523:** Left edge and chosen size remain. The app adjusts the top and temporarily limits height if necessary to fit. When room returns, that temporary limit must not become the remembered chosen height.

**Disproof:** Window covers the banner, loses its left edge, or remains permanently shortened after widening.

**Lessons:** 1, 5, 17, 26, 31.

**21. ★ A dragged window stays put; a title-bar tap does not pin it**

**Size/setup:** PC Board; both windows, separately.

**Presses:** First tap the title bar without moving, then narrow the side column. Reopen; drag the window to a distinct safe position, then narrow/widen and arm/cancel the banner.

**EXPECTED — L8 promise; D1523; current window behaviour:** A plain tap leaves app placement in charge. A real drag keeps the person’s position during banner changes, even if that position overlaps the banner.

**Disproof:** A tap prevents repositioning, or a banner resize overrides a deliberate drag.

**Lessons:** 1, 3, 17, 20, 26.

**22. ★ Both windows together, with another window above them**

**Size/setup:** PC Board; ALL AVAIL and Changes open, app-placed.

**Presses:** Narrow the column. Bring each window forward in turn. Open the plans window above them; close it. Press Escape twice, once for each remaining foreground window.

**EXPECTED — Window contract; D2112; Keyboard guide §2:** Both windows independently clear the banner. Placement does not change which is foremost or lift either over the plans window. Escape closes the foremost eligible window before the Board.

**Disproof:** One window prevents the other moving, an observer changes their order, or Escape closes the wrong surface.

**Lessons:** 4, 5, 12, 19, 22.

**23. ★ Replaced, removed and recreated banners**

**Size/setup:** PC Board; repeat with each app-placed window.

**Presses:** With the window open, arm Load, Keep editing, choose another issued version, Back to live, then start another look. After each replacement/reappearance, narrow the column again.

**EXPECTED — L8 promise:** The current banner’s size is followed every time. Removing it restores ordinary clearance. No action is required on the obsolete banner.

**Disproof:** Initial resize works but resize after arm/version change fails, or an absent banner leaves an unnecessary gap.

**Lessons:** 1, 3, 10, 17, 22.

**24. ★ Close/reopen and Board/week transitions**

**Size/setup:** PC; both windows, separately.

**Presses:** Close the window, resize the column, reopen. Then open ALL AVAIL on the week, open the Board and start a look. Close the Board with its window still open; reopen the Board and repeat.

**EXPECTED — L8 promise; current window behaviour:** Closed windows do no visible work. Reopened windows follow the current banner. On the week, Board-specific clearance disappears; returning to the Board reconnects it.

**Disproof:** Reopening uses stale geometry, repeated cycles cause repeated jumps/errors, or a week-opened window never follows the Board banner.

**Lessons:** 10, 12, 17, 19, 22.

**25. ★ Phone panels and a desktop–phone–desktop round trip**

**Size/setup:** Phone Board, each window; then PC with a deliberately moved/resized window.

**Presses:** On phone, open a look, open the window, arm/cancel, and use Changes’ Hide/Show. Drag the phone panel vertically. For the PC case, narrow to phone width and restore desktop width.

**EXPECTED — L8 promise; Window contract:** Phone panels retain their bottom-panel rules; Hide remains the slim bottom bar. Banner observation does not impose desktop top/size rules. Returning to desktop restores the desktop placement appropriately.

**Disproof:** Panel jumps below the banner, desktop dimensions leak into the phone, Hide floats mid-screen, or desktop placement is lost.

**Lessons:** 1, 5, 6, 17, 21, 24, 26, 28, 30.

**26. Opener coverage and the ordinary end-to-end round**

**Size/setup:** PC and phone; newly created ALL AVAIL/ALL rows and visible changes.

**Presses:** Open counts on the week and Board; open History from both bars, day changes/new counts and a published day’s pending count. Open the latter before starting the look, since pending is not offered under that look. Close through each window’s own route.

**EXPECTED — Window contract; current behaviour:** Each door opens the right row/day/tab on the page used. A count press opens its window rather than arming the neighbouring puck. Schedule content remains unchanged by opening, closing and repositioning.

**Disproof:** A specialised opener lacks placement, opens another subject, changes the underlying schedule, or returns to a different page.

**Lessons:** 3, 4, 12, 19, 23, 25, 28, 30.

**27. Roles and View-only remain read-only**

**Size/setup:** PC and phone; same fresh records, admin then member in one browser tab.

**Presses:** As member, view the saved plan/working-draft choices actually offered; open an availability count and a day’s changes. Check the signed-out access screen afterwards.

**EXPECTED — Current permissions and viewing contracts:** No Load, rename, Select or Delete editing door appears on View-only. Readable labels agree with the admin’s saved result. Member changes access remains through the day’s count, without gaining the admin’s History button.

**Disproof:** Shared focus or placement work exposes an editor, moves keys to a hidden admin control, or changes permissions.

**Lessons:** 1, 10, 12, 22, 33.

**28. ★ Version E and the unaffected neighbouring controls**

**Size/setup:** PC and phone; week and Board, Original/AL1/AL2, unarmed/armed/cancelled states.

**Presses:** Open each look, arm, cancel and return. Include a long saved-plan name through View-only’s real route.

**EXPECTED — D3271, D3228, D3224, D3272:** Keep version E’s compact running layout and issued wording. Back, eye and first words share the opening row; action controls occupy the ruled right-hand position. The fixes do not introduce clipping, overlap or extra empty space around neighbouring controls.

**Disproof:** Opened side-by-side pictures or measured boxes show a departure from version E, or a button exists but is covered at its press point.

**Lessons:** 1, 3, 8, 22, 23b, 27, 30, 33.

**Additional branches the host must account for**

These fit within the corresponding scenarios rather than creating another full walk:

- **Select or Load raises an OIL question:** in scenarios 1 and 6, include the existing branch where the chosen content brings back an input needing an answer. Verify the question is reachable and not left underneath the plans window. This checks the consequence of the press, not OIL arithmetic. If not reached, say so.
- **ALL AVAIL count families:** scenario 26’s inventory includes programme/ground rows, duty desks, sim seats, passengers/extras and permitted landed-input rows. Flying cockpit seats remain excluded. Use the existing tests to carry repeated count routes after walking the distinct openers; do not treat an untouched seeded programme count as coverage of every location.
- **Changes-window filters:** use All changes to see the walker’s own actions. An empty New to you tab is not evidence that the action was unrecorded.
- **Long names:** include the existing 24-character limit and literal punctuation such as `Wet & windy <backup>` in scenarios 7–11. Do not change the current naming rules.

**Excluded questions and their effect on these scenarios**

- **Board banner inside Live Checks:** no scenario proposes pinning or relocating it. Keep the banner visible for the clearance measurement. A later relocation would require revising scenarios 17–24 and their geometry baseline.
- **Cyan focus ring:** measure which control holds focus and whether it is visible; do not make cyan a pass condition for these banner buttons. D1646/D1771 do not by themselves settle the extension asked about here.
- **Phone AIRCREW overlap:** this may obstruct a week-banner press in scenarios 6, 15, 16 or 28. Record the obstruction separately; do not claim L1 failed when the tap actually hit AIRCREW, or silently auto-scroll/reposition the target.
- **View-only dropdown losing focus:** no scenario tests or fixes that defect. Scenario 27 uses pointer/touch selection.
- **WebKit’s serif rename box:** record the existing appearance alongside phone evidence and retain the real-iPhone look; it is not an L5 acceptance condition.

**Lesson coverage and explicit negatives**

All §7.11 lessons were considered. Each applicable scenario names its lessons above.

- Lessons **9** and **15** apply as picture checks to the people lists and pinned window bars encountered in scenarios 18, 22, 25 and 26: inspect both pilot and WSO columns, headings and opaque bars.
- Lesson **7** is a conditional limit on scenario 7: if the fix starts steering the window against the native keyboard’s movement, emulation cannot establish correctness.
- Lesson **11:** width-sensitive wrapping is covered by scenarios 7, 8, 17, 18 and 28. I found no viewport-selected date/year calculation to add.
- Lesson **13:** I found no pinch behaviour changed by these promises; no new pinch scenario added.
- Lesson **18:** I checked the effects and found no changed print/download route; no export scenario added.
- Lesson **29:** I found no new “today” calculation; no midnight scenario added.
- Lesson **32:** the keyboard focus destination is explicitly the host’s stated proposal. Resized-only placement follows the brief and D1523, rather than the stale “resized never moves” note. Neither should be disguised as a newly inferred owner ruling.

I also checked the relevant doors and found:

- **Manage plans does add coverage** beyond the pencils.
- **No production saved-plan preview door on the editing surfaces to add**: their ordinary menu selection switches plans. A test-created banner must be labelled separately.
- **No migration-only scenario to add**: persistence checks concern names and actions newly created during this walk.
- **No non-admin scheduler scenario to add**: that role combination is explicitly excluded.
- **No basis for calling these fixes verified** from the existing browser tests: they supply useful routes and baseline contracts, but the promised first-press, focus and banner-resize behaviours still need the walk.

**Walk: NOT RUN — scenario design only.**  
**Rulings: none this session.**

