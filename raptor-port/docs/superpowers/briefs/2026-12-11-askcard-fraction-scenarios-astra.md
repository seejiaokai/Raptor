**Run the ten must-run scenarios below, in this order of fault-finding likelihood.** Allow about an hour with prepared browser driving; two walkers can split desktop and phone into separate saved-data worlds.

This is a blind scenario design, not a test result. I read only within the supplied export and changed nothing. I left the previous walk sheet unread because it contains results.

The main gaps in the builder’s tests are **fractional card height when placed above, placement after movement or resizing, precise window containment, and rendered sharpness at different screen densities**. Existing menu, row and Leave War tests cover useful routes, but several accept whole-pixel rounding or wider tolerances.

**Checks inherited by every scenario**

- Measure the **card’s rectangular edge**, excluding its pointer and shadow. Report the gap to **0.1px**, retaining the unrounded measurement. Expected: **9.0px below** when it fits; otherwise **9.0px above** when that fits. Record which side actually appeared.
- Check both axes: right edges together where space permits; any necessary sideways shift keeps the card wholly visible, with the requested **8px screen clearance**. For a window or sheet opener, measure against that window too; being on screen alone is insufficient.
- Inspect an immediate phone picture, within about 100ms of the tap, and a settled picture. Open a native-resolution close-up: words must remain sharp, with no extra fuzz, doubled strokes, clipped lines or moving buttons.
- Before pressing an answer, verify that its centre and points just inside its edges belong to that button. Then press it at the visible position, without allowing the driver to scroll it into view.
- **Plain-user round for each card reached:** reopen for the safe answer, Escape, a press on blank space outside, a press on another control outside, and the affirmative answer. Safe answers retain the work; Escape dismisses the question before its parent; an outside press only cancels the question and does not activate the underlying control. A subsequent deliberate press works.
- Double-tap each answer on the phone. Nothing newly exposed underneath should receive the second tap. On desktop, try Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while a question stands: the typing behind it stays unchanged.

Create disposable people and inputs through the app’s controls. Use `ad/a` for admin routes and `us/us` for member routes. Do not manufacture a scheduler without admin rights or turn old demo-data inconsistencies into findings.

1. **Q01 — MUST: fractional-height card above its button, then flip below**  
   **Screen/size:** Inputs; desktop 1536 × 864, device scale 1.25. **About 6 minutes.**

   **Steps:** As admin, use **Inputs → + Input** to create a shared input for two disposable people. Save it, reopen it, and press **Delete**. Position the input window before opening the question so its Delete button is low on screen and there is room above. Confirm that the question’s measured height contains a fractional pixel; if necessary, use a temporary browser-only fractional text line height, then reopen through Delete. Repeat with enough space below. Finally, resize through the point where below stops fitting, then back.

   **Expected:** “Delete for everyone?” is **9.0px above** in the low position and **9.0px below** with room restored. Its pointer changes sides; neither side oscillates at rest. Both buttons remain inside the visible window. **Keep** preserves both people’s input; **Delete** removes the shared input for both.

   **Why it could fail:** This directly exercises the newly changed height measurement. The new half-pixel tab test exercises placement below, where card height does not determine the gap.

2. **Q02 — MUST: a translated Leave War sheet and all posting openers**  
   **Screen/size:** Leave War; desktop 1536 × 864, then phone 402 × 874. **About 7 minutes.**

   **Steps:** Open a disposable person’s day, press **⋯ → Post out**, select **Delete**, and drag the sheet by its heading before pressing **Post out**. Repeat with the sheet near the left and right screen edges. Then drag across several days for that person, open **Post out** from Selected days, select Delete and press Post out. Finally, save a future posting, reopen its posted-out entry, and exercise both the **Delete chip** and **PO from** changed to today for a future Delete posting.

   **Expected:** Each question hangs from the control actually pressed: Post out, Delete, or PO from—not the sheet’s old position. Gap **9.0px**, below where room exists and above otherwise. It remains wholly visible and contained appropriately after the sheet’s translation. Cancel/Escape/outside restore the tentative chip or date; Delete carries out the action stated by the question, on the stated date.

   **Why it could fail:** Translation changes the coordinate frame. These callers also have different text heights and different opening controls, despite sharing the card.

3. **Q03 — MUST: scroll, resize and zoom with a question already standing**  
   **Screen/size:** Admin → Users and Inputs → Calendar; desktop 1536 × 864 at scale 1.25. **About 5 minutes.**

   **Steps:** Open a person’s row, change **sign-in name** and **role**, then press another person’s name to raise the question. Use the mouse wheel without clicking to scroll the page while the opener remains visible. Repeat at the top and bottom of the scroll range. Separately, open **Inputs → gear → Calendar → Holidays → + Add**, type Name and Short form, and press the holiday window’s **✕**. While the card stands, resize narrower and wider, including across the phone-button breakpoint, then change desktop browser zoom to 125% and 80% and back.

   **Expected:** While its opener remains visible, the standing card follows it with a **9.0px** gap, correct side and complete containment. Resizing remeasures the card after wrapping or button-height changes. Repeated scroll/resize events at rest cause no visible trembling or accumulating drift. Neither window grows merely because the question appeared.

   **Why it could fail:** Initial placement can be correct while later measurements use an old size or frame. The new “within 0.05px” rule also needs a repeated-update check.

   A press on a scrollbar or title bar is an outside press: cancellation is expected. Do not mistake that for failure to remain open during wheel scrolling.

4. **Q04 — MUST: phone menus, nested squadron list and native-density text**  
   **Screen/size:** WebKit touch, **402 × 874, device scale 3**. **About 5 minutes.**

   **Steps:** In **Admin → Users → + Add a person**, type Callsign/Name and Initials. Open **☰**, then separately press **Inputs**, **Logout**, and a different squadron from the menu’s squadron list. Recreate the draft between destructive answers. Exercise the top-bar squadron menu too. For one run, give the pressed menu row a temporary half-pixel edge before pressing it.

   **Expected:** The card is above the menu’s rows and receives taps itself. It is **9.0px below**, or above if the lower menu position cannot fit it. It remains wholly on screen; the nested squadron list does not disappear when the question takes focus. Keep editing closes the relevant menu and restores the draft; Discard performs only the requested page change, squadron change or logout. Tapping the question’s words does nothing.

   **Why it could fail:** A card drawn inside a menu combines fractional placement, stacking and touch targeting. At three screen dots per pixel, a numerically correct position can still render noticeably worse.

5. **Q05 — MUST: another input’s opener belongs to a different window**  
   **Screen/size:** Inputs; desktop 1536 × 864 and phone 402 × 874. **About 5 minutes.**

   **Steps:** Create two identifiable inputs through **+ Input**. Open the first and change Remarks. On desktop, press the second input’s calendar bar. On phone, open its day and press the second input’s card. Repeat with that opener near the bottom of the visible day list.

   **Expected:** “Unsaved changes” hangs from the **second input pressed**, **9.0px below or above** it, in front of the opened day rather than hidden behind the first editor. Keep editing/Escape/outside retain the first input’s draft and leave the second unopened. **Discard and open** opens exactly the second input and drops only the first draft.

   **Why it could fail:** The asking window and the opener’s window are different. Ordinary close-button tests do not exercise this change of drawing location and coordinate frame.

6. **Q06 — MUST: member’s lower buttons and the opened-day Delete key**  
   **Screen/size:** Inputs; WebKit touch 402 × 874 at scale 3, plus desktop keyboard. **About 5 minutes.**

   **Steps:** As admin, create a shared input containing the member and another person. Sign in as `us/us`, open that input, and press **Take me out**. Run all cancellation routes before confirming **Take me out**. Separately, open a day containing a fresh disposable input, reach its input card with the keyboard, and press **Delete**. Exercise the member’s shared-input version and the admin’s delete-for-everyone version.

   **Expected:** The member’s question is **9.0px above** a low footer button when below would overflow; the day-list question hangs from the input card that received Delete. **Stay in** preserves membership; **Take me out** removes only the member and retains the other person’s input. **Keep** preserves an input; admin Delete removes the intended input. The day window survives cancellation.

   **Why it could fail:** These are different, often taller questions with different answers and bottom-of-window openers. Admin-only Discard tests do not cover them.

7. **Q07 — MUST: a real bell line, including scrolling inside its list**  
   **Screen/size:** Desktop 1536 × 864 and phone 402 × 874. **About 5 minutes.**

   **Steps:** As the member, file an input including the admin so the app creates a genuine bell line. Sign in as admin, switch to another squadron, open **Admin → Users → + Add a person**, and fill two boxes. Open the **bell**, then press that input’s line. Use enough freshly created lines to scroll the bell list; repeat with a line near its lower visible edge. On desktop, wheel-scroll the list while the question stands and its opener remains visible.

   **Expected:** The card is **9.0px from the pressed line**, above or below according to room, above all bell rows and entirely visible. Keep editing closes the list, retains the draft and leaves the line unread. Discard opens the exact input named by that line, in its squadron. No adjacent line receives the answer’s tap.

   **Why it could fail:** The existing bell tests insert lines directly and mainly test initial placement. A real scrolling list adds opener movement, clipping and overlapping hit targets.

8. **Q08 — MUST: Tracker’s corner placement and close-button placement**  
   **Screen/size:** Tracker; desktop 1536 × 864 and phone 402 × 874. **About 5 minutes.**

   **Steps:** Press **ST-01 → Edit details**, change **Hours** and **Crew**, then press Escape or the dark surround. While the question stands, resize the browser so the centred window moves. Repeat through **Edit chart layout → double-click a poke-ball**, changing two boxes. Finally open **Flex settings**, change its enabled state and a From value, then press **✕**.

   **Expected:** The two windows without ✕ use their ruled corner position: **8.0px inside the right edge and 48.0px below the top**, remaining attached after resizing. There is no physical opener from which to demand a 9px gap in those cases. Flex settings uses **9.0px from its ✕**. All cards remain above the dark surround, with their normal buttons. Keep editing retains the draft; Discard closes the intended editor.

   **Why it could fail:** The Tracker supplies a substitute position rather than a live button for some questions. A resize can reveal a card left at the window’s former corner.

9. **Q09 — MUST: row controls and Calendar controls at opposite edges**  
   **Screen/size:** Admin → Users, Admin → Squadrons, Calendar; desktop and phone sizes above. **About 4 minutes.**

   **Steps:** Change two boxes in a Users row; press its **own name**, then another person’s name on a fresh attempt. In Squadrons, press **+ New squadron**, enter a number and choose an admin, then press **149’s row**. In Calendar, leave an Add a holiday form half filled and press **Friday’s heading**, **+ Add** again, and an existing holiday’s row. Arrange the window or page before opening each question to sample left and right edges.

   **Expected:** Each card points to the specific row/button pressed, with **9.0px** separation and the correct above/below choice. Check the window boundary as well as the screen boundary. Keep editing returns the original form into view; Discard performs only the requested replacement. The opener and neighbouring controls do not move when the card appears.

   **Why it could fail:** Row tests allow a larger placement error. These routes also exercise sideways clamping and returning focus to a form behind another window.

10. **Q10 — MUST: half-pixel top-bar baseline, Undo/Redo and Logout**  
    **Screen/size:** Desktop 1536 × 864 at scale 1.25; phone spot-check for Undo. **About 4 minutes.**

    **Steps:** Fill two boxes in Add a person; temporarily set the top-bar tab line height to **19.5px**, confirm a fractional lower edge, and press **Inputs**. Repeat without the forced style. For Undo/Redo, save a disposable person’s changed sign-in name, reopen that row, change name and role without saving, and press **Undo**. After undoing the saved rename, recreate the draft and press **Redo**. Finish with a two-box draft and **Logout**.

    **Expected:** Cards stand **9.0px below** these top-bar controls. Check horizontal alignment too, especially Undo near the phone’s left edge. Keep editing retains the draft and takes no history step. Discard takes exactly the intended Undo/Redo, or signs out. Text remains sharp with both natural and forced fractional placement.

    **Why it could fail:** This anchors the walk to the builder’s new test while adding horizontal placement, actual answers and rendering evidence.

**If a second walker has time**

- **Q11 — real desktop window at neighbouring heights:** repeat Q01/Q03 in a headed browser at actual 125% Windows scaling, without an emulated viewport. Resize its outer window a pixel at a time. Expect the same gap and containment, no extra page scroll at the bottom. Device scale 1.25 alone does not reproduce every fractional-height effect of a real Windows window.
- **Q12 — insufficient room and slow drift:** repeat a tall question in phone landscape and a narrow window. Record any case where neither side can fit; do not pass clipped answers merely because the gap remains 9px. With a temporary fractional placement adjustment, move an opener in successive 0.03px steps while triggering remeasurement: the card must not accumulate a visible separation error.

The lesson checks are built into the steps: real controls, freshly created examples, immediate and settled pictures, window-over-window closing, focus restoration, edge measurements, scrolling and resizing without reopening, and double taps. **Real iPhone keyboard movement, toolbar folding, bounce and final text appearance still require a short device look; WebKit at scale 3 is supporting evidence, not proof of those behaviours.**

Rulings: none this session.