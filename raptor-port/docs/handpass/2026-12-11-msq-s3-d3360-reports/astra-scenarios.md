I read an exported copy of commit 11834c722.

These are ranked scenarios to walk, not findings or test results. The copy contains no pictures, so I could not inspect the approved drawings. I did not read the removed builder’s handoff block or another designer’s report.

**Common setup and checks**

Use fresh demo data made through the app’s controls. Desktop means **1536×864**; phone means **402×874, WebKit**. Sign in as `ad` / `a` for Saber (142’s master admin). Prepare other accounts and their rights through Admin → Users.

For each successful door, use an independently prepared slide. First establish the saved colour visibly; slide to a clearly different colour without Save. Check the open row, its preview, the actual destination, and the real bell immediately after the press and once settled.

Apply these two follow-ups to **each of the five doors**, including their reachable overlay versions:

- **Save follow-up:** return to Display and reopen the edited squadron. The abandoned colour must be gone and Save grey. Make a fresh slide and press Save; only that new colour should reach the real bell.
- **Reset follow-up:** repeat from a saved custom colour, take the door, return and press Reset. The starting colour must reach the preview and real bell immediately, without Save.
- Neither Save nor Reset creates an Undo step. Check both after reopening the app. Sources: D2731, D3359, D3360, D3363, D3400.

A setup that cannot be reached through visible controls is **NOT WALKED**, with the obstructing screen recorded—not a pass or an app fault.

**Coverage to keep visible in the walk**

| Object or surface | Where the sign and gesture belong |
|---|---|
| Unsaved colour | The open squadron row’s Colour and Brightness sliders, its number and live bell preview; Save beside Reset. |
| Saved personal colour | That admin’s real bell: Show buttons, leading squadron numbers and named people’s home numbers, on read and unread lines. The unread dot remains blue. |
| Starting colour | Reset’s result, retained independently of the abandoned slide. A newly created squadron supplies a fresh starting-colour case. |
| Preview | Beside the rows on desktop, below on phone; every listed squadron shown, including those switched off in the real bell. Its Show buttons wrap. It is a preview, not a second working bell. |
| Five doors | Squadron button and list; name badge or ☰ view-switch line; bell and its actual line; top-bar Undo; top-bar Redo. |
| Special bell routes | Direct OIL question, holiday OIL list, input window, schedule day, Users row, SANS calendar, Leave War destination and Help’s bug-report alert. Distinguish a working destination from a line that opens nothing. |
| Other renderers | The board’s own bell and Undo; phone menu; desktop badge. Help’s report numbers, Users’ numbers and sign-off numbers remain grey. |
| Work above Display | Calendar and its forms; reachable show-only windows; an input window and blocking questions. Test only controls actually exposed to a person. |
| Waiting or refused doors | “Not saved” with Retry; “Discard what you typed?” with Keep editing; Tracker’s question with Stay. Inspect both the question and the Display row underneath. |
| Writers and readers | Sliders change the preview; Save and Reset keep the admin’s choice; successful doors abandon the slide; reopening Display, reopening the bell and signing in again read what was kept. Notification-producing actions supply fresh bell lines; reading a line must not save a colour. |
| Roles | Saber (142’s master admin); Hunter (142’s admin, Plan of 149); Kestrel (149’s admin); Ranger (142’s member). A member or single-squadron admin must not be given a fictional Display route. |

**S1 — Undo succeeds without leaving Display**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** In Admin → Squadron config → Default arrangement, move a Section order entry once using its arrow. Open Display, slide 149, then press the top-bar Undo. Inspect Display before returning to Squadron config to verify the order.  
**EXPECTED:** The arrangement change is undone; the slide closes and 149 returns to its saved colour even when Display stays visible. No colour-discard note or question; Undo’s own message may appear. **D3363, D3368.**  
**Disproves:** The order is undone but the slide remains, Save remains lit, the draft becomes saved, or a second Undo is needed to abandon it.

**S2 — Redo succeeds without leaving Display**

**Who/device:** Saber (142’s master admin), phone.  
**Setup/action:** Make and Undo the Section order change from S1. Open Display through ☰ → Admin, slide both Colour and Brightness for 149, then tap top-bar Redo.  
**EXPECTED:** The arrangement is redone once and the slide is dropped quietly, including when Display remains visible. Two moved sliders do not create a discard question. **D3363, D3360.**  
**Disproves:** Redo restores the arrangement but leaves either draft value, asks about the sliders, or saves their colour.

**S3 — The lit bell opens an OIL question directly**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** Through Inputs, prepare a fresh ALL / ALL AVAIL input with an unanswered OIL question. On Display, slide 149, then press the lit bell that opens the question directly. Close the question without granting anything.  
**EXPECTED:** The intended question opens; a successful bell door drops the slide even if Display remains underneath. It neither answers OIL nor saves the colour. **D2825, D3363; notification register B11.**  
**Disproves:** This direct bell route leaves the slide alive although ordinary bell lines drop it, or closing the question restores the draft.

**S4 — Holiday line opens the OIL list, then an input**

**Who/device:** Hunter (142’s admin, Plan of 149), desktop and phone.  
**Setup/action:** Create fresh holiday-related OIL work for 142 and 149. Slide a colour on Display. Open the bell and press “Inputs need an OIL answer”: once for the squadron in view, once for the other squadron. Then open an input from the list.  
**EXPECTED:** The list belongs to the line’s squadron; the slide is dropped at the successful door. Opening its input must not revive the draft or change another squadron’s colour. **D2825, D3363; notification register B10.**  
**Disproves:** The same-squadron list misses the drop, the other-squadron list carries the draft across, or the second press resurrects it.

**S5 — A bell press with no destination**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** Create a fresh input notification, then delete its input through the app. Open Display, slide 149 and press that line. Separately repeat with an informational account line that has no destination.  
**EXPECTED:** For the deleted input: stay on the same page and squadron, retain the open slide, mark the line read and say “That input is gone”. **D3368.** For the informational account line: **RECORD exactly what it says**, whether it becomes read and whether the row closes; do not assume the deleted-input rule settles every non-navigating line.  
**Disproves:** The deleted-input line drops the slide or moves the squadron despite opening nothing.

**S6 — “Not saved” stops a door before it closes anything**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Use the approved failed-save test switch and make a fresh ordinary change until “Not saved” appears. Open Display, slide 149, then independently attempt the picker, view switch, actionable bell line, and an Undo or Redo whose landing moves the squadron. Repeat with a reachable window above Display.  
**EXPECTED:** Each refused press retains the slide and open work, with the Retry instruction at the pressed control or phone-menu foot. A refused bell line remains unread and its list stays open. **D2594, D2627, D2825.**  
**Disproves:** Any refused press drops the slide, changes squadron, consumes the Undo/Redo step or reads the bell line.

**S7 — Display’s own Save or Reset creates the failed save**

**Who/device:** Saber (142’s master admin), phone.  
**Setup/action:** In separate runs, make Save fail after a new colour, and make Reset fail after a saved custom colour. Once the band stands, make another slide and attempt all five doors. Include an otherwise available same-page Undo and Redo.  
**EXPECTED:** Distinguish the colour already submitted for saving from the later unsaved slide. Refused doors preserve the latter; nothing closes it while “Not saved” stands. **D2594, D3360, D3363; brief’s stated boundary.** **RECORD exactly what it says** for same-page Undo/Redo eligibility; do not assume every such step must be disabled.  
**Disproves:** A failed colour save is treated as disposable typing, or a same-page step silently closes the slide under the band.

**S8 — Keep editing cancels the door, not just the question**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Keep the Calendar window over Display, with two boxes changed in “Add a holiday”. Leave a colour slid underneath. Independently press each reachable door that would close the form; answer Keep editing. Repeat, answering Discard.  
**EXPECTED:** The question names the holiday form, never Display’s sliders. Keep editing makes no step or navigation and preserves both drafts; the initiating menu closes as ruled. Discard allows the intended door and drops the slide. For Undo/Redo, ask only where that step would close the form. **D3349, D3613, D3413, D3442, D3363.**  
**Disproves:** The slide disappears before an answer, Keep editing still performs the action, or Discard loses the requested action.

**S9 — Tracker’s Stay leaves the slide intact**

**Who/device:** Hunter (142’s admin, Plan of 149), desktop and phone.  
**Setup/action:** Move an event in Edit chart layout without saving. Through normal page controls, establish whether those edits can remain pending while Display is opened and slid. If reachable, attempt a squadron pick, view switch and actionable bell destination; answer Stay. Repeat with Save them and Discard them.  
**EXPECTED:** Stay does not complete the door or drop the slide. A completed door drops it. **D2825, D3363.** **RECORD exactly what it says** if reaching Display itself raises the Tracker question.  
**Disproves:** A reachable Stay case drops the colour or performs the pending destination. If Display cannot be reached with the edits pending, record that combination as **NOT WALKED**, without planting it.

**S10 — Every ordinary bell destination gets its own press**

**Who/device:** Saber (142’s master admin), desktop; Hunter (142’s admin, Plan of 149), phone.  
**Setup/action:** Prepare fresh, eligible lines opening an input, schedule day, Users row, SANS calendar and Leave War destination. Before each press, reopen Display and make a new slide. Include both same-squadron and other-squadron lines wherever that line family permits them.  
**EXPECTED:** Each line reaches its own intended destination, drops the slide once and retains the last saved colour. Reading a line does not save the slide. **D2825, D3363; notification register’s destination rows.**  
**Disproves:** One line family leaves the slide behind, lands on the wrong squadron, or changes the colour merely by becoming read.

**S11 — The exact desktop pick promised on card 124**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** With 142 in view and 149 saved gold, open Display’s 149 row and slide it towards green. Press the top-left squadron button and pick 149 from its list.  
**EXPECTED:** 149 becomes the squadron in view; its Display row closes; its saved colour remains gold. No block, discard question or colour-loss note. **D3360.**  
**Disproves:** The pick is refused, the green preview remains active, or green reaches the real bell.

**S12 — Phone pick targets a different squadron from the edited row**

**Who/device:** Saber (142’s master admin), phone.  
**Setup/action:** With 142 in view, slide 149, open ☰ and its squadron list, then select 150. Return and inspect 149. Separately open the list and press the already-selected squadron.  
**EXPECTED:** A real switch to 150 drops 149’s slide; it neither assigns the draft to 150 nor resets 149’s saved custom colour. **D3360.** For pressing the already-selected row, **RECORD exactly what it says** and whether the app treats it as a completed pick.  
**Disproves:** The draft survives a real switch or is applied to the selected squadron instead of the edited one.

**S13 — Desktop badge switches away and back**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** Slide both sliders on Display. Press the name badge to switch to member view; inspect the bell, then use the badge to return to admin view and reopen Display. Repeat while viewing 149.  
**EXPECTED:** The outward switch drops the slide without a question; returning never restores it. The legitimate way back remains available on a squadron the account administers. **D3363, D3341.**  
**Disproves:** Switching back restores the draft, the member bell takes the unsaved colour, or the return control wrongly becomes plain text.

**S14 — Phone menu switch for a Plan holder**

**Who/device:** Hunter (142’s admin, Plan of 149), phone.  
**Setup/action:** Pick 149, open Display and slide 149. Use ☰’s member-view switch line, then “Back to the admin view”. Repeat from 142, editing the other squadron’s colour.  
**EXPECTED:** Both routes work within the account’s rights; the first completed switch drops the slide and the return keeps it dropped. **D3363, D3341.**  
**Disproves:** Only the desktop badge works correctly, Plan access is mistaken for View alone, or a phone-menu return revives the colour.

**S15 — Undo leaves Display, including removal of the squadron in view**

**Who/device:** Saber (142’s master admin), desktop.  
**Setup/action:** First make an undoable Quals change, visit Display, slide a colour and press top-bar Undo. In a separate run, create a new squadron through “+ New squadron”, pick it, open Display, slide an existing squadron and Undo the creation.  
**EXPECTED:** Undo performs the eligible step and its proper landing; the slide is dropped with no extra colour note. Removing the squadron in view leaves a valid squadron selected. **D3363, D2825, D3368, D672.**  
**Disproves:** Undo moves away without clearing the draft, clears the wrong saved colour, or leaves the removed squadron selected.

**S16 — Redo leaves Display after another visit to it**

**Who/device:** Saber (142’s master admin), phone.  
**Setup/action:** Undo a Quals change, return to Display, make a fresh slide, then press top-bar Redo. Separately redo a newly created squadron after its Undo, with another slide open.  
**EXPECTED:** Redo restores the intended change once, reaches its proper destination and drops the newly opened slide. Colour Save/Reset must not have replaced the prepared Redo step. **D3363, D2731, D3359, D672.**  
**Disproves:** Redo retains the slide, restores an earlier draft colour or redoes the wrong operation.

**S17 — Five doors with a window standing above Display**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Open the Calendar through a calendar’s gear → “Calendar…”, then navigate to Display while it remains open. Position it using its own window controls where possible, slide a colour and separately press the picker, view switch, bell line, Undo and Redo. Use an unchanged window first. Repeat with reachable Traffic, day-details or document-viewer routes.  
**EXPECTED:** Every genuinely exposed door still drops the slide when its action succeeds. A window opened by the bell’s destination remains usable; it must not be mistaken for the old window to close. **D2825, D3363, D1645.**  
**Disproves:** The window masks a missing drop, a press lands on the preview underneath, or the newly opened destination closes immediately.

**S18 — The board’s own Undo and bell**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Make an undoable schedule edit. Slide on Display, then use the app’s normal route to the Scheduler Board. Press the board’s own Undo, then its own bell and an eligible other-squadron line. Return to Display.  
**EXPECTED:** Leaving Display already drops the slide; neither board control resurrects it. Board Undo reverses the schedule change; its bell follows the line’s destination. **D3400, D3363, D2627.**  
**Disproves:** A hidden Display draft survives under the board or returns afterwards. Do not substitute the hidden page’s Undo for the board’s button.

**S19 — A row opened but never slid**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Open 149’s Display row without touching either slider. Independently take all five successful doors, including same-page Undo/Redo. Repeat after Save has left the row open.  
**EXPECTED:** The open row is closed by the door’s closing step, with the saved colour unchanged and no question. **D2825; the brief’s open-row contract.**  
**Disproves:** Only dirty rows close, or merely opening a row creates a colour change or Undo step.

**S20 — Escape, row toggles and Admin’s other exits**

**Who/device:** Hunter (142’s admin, Plan of 149), desktop and phone.  
**Setup/action:** Independently slide 149, then: press Escape; press its open row again; open 142’s row; select another Admin category; press a Users group jump. On phone include returning to Admin’s category list before selecting another category.  
**EXPECTED:** Escape, row closing, another row and leaving Display drop the slide quietly. **D3400.** For a phone category-list step that may only hide Display, **RECORD exactly what it says** and whether Display actually leaves.  
**Disproves:** Any ruled exit keeps the draft or reopening a different row transfers the discarded slider positions to it.

**S21 — A later draft survives an earlier door’s completion**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Slide 149, complete a squadron pick, immediately reopen 149 and make a different slide. Open and dismiss the squadron list without selecting; open and dismiss the ordinary bell list without pressing a line. Then save the new slide. Repeat after same-page Undo and Redo.  
**EXPECTED:** The completed action drops its original slide once. Merely opening a menu is distinct from taking its destination; the later deliberate Save keeps the later colour. **D3360, D3363, D2731.** **RECORD exactly what it says** for any menu-only closure.  
**Disproves:** A delayed close from the earlier action wipes the newly opened draft, or the later Save keeps the earlier colour.

**S22 — Saved colours remain personal after dropping a slide**

**Who/device:** Hunter (142’s admin, Plan of 149), desktop; Saber (142’s master admin) and Kestrel (149’s admin), same browser in turn.  
**Setup/action:** Save a custom 149 colour, make another slide and abandon it through a door. Log out and sign back in to check the saved custom colour. Then sign in as each other admin and inspect the real bell.  
**EXPECTED:** The first admin retains the saved custom colour, never the abandoned one. Other admins retain their own colours. **D2639, D2731.**  
**Disproves:** Dropping the slide removes the saved override, the abandoned colour survives sign-in, or another admin inherits it. Use sequential sign-ins, not two unsynchronised tabs.

**S23 — Slider touch areas and Save/Reset states still work**

**Who/device:** Saber (142’s master admin), phone and desktop.  
**Setup/action:** Move Colour alone, Brightness alone, then both; slide back to the opening value. On phone begin touches just above and below each visible strip within its approved touch area. After each door’s Save/Reset follow-up, use the sliders again.  
**EXPECTED:** Any slide lights Save, including a slide back. Brightness ends at a pale tint, not white; Reset returns the exact starting colour even when sliders cannot reproduce it. Save/Reset return keyboard focus to Colour. The touch area is 44 tall. **D3400, D3401, D3359.**  
**Disproves:** A nearby touch does nothing, moves the wrong slider, leaves Save grey, or a door leaves the replacement row unusable.

**S24 — Eight-squadron preview and all colour readers**

**Who/device:** Saber (142’s master admin), desktop and phone.  
**Setup/action:** Prepare eight squadrons through the app. Switch several off under the real bell’s Show row. On Display, edit a squadron appearing on the preview’s second line, abandon through a door, then perform its Save and Reset follow-ups. Inspect a fresh line containing both its leading squadron number and another person’s home number.  
**EXPECTED:** The preview shows every listed squadron and wraps its Show buttons; the real bell retains its separate Show choices and single sliding row. Saved colours agree across the real bell’s relevant numbers; unread dots stay blue. Numbers outside the bell remain grey. **D3443, D3400, D2638, D2731.**  
**Disproves:** A hidden Show choice hides the preview colour, the second line retains a draft, one number uses a stale colour, or a preview press changes real Show choices.

**S25 — Ordinary use, role limits and the bug-report bell**

**Who/device:** Saber (142’s master admin), phone and desktop; Hunter (142’s admin, Plan of 149), phone; Kestrel (149’s admin) and Ranger (142’s member), phone.  
**Setup/action:** Run an uninterrupted everyday round: open Display, slide, take each of the five exits, return and look at the real bell. Repeat with an empty bell. Separately file a fresh report through Help, then use the master admin’s lit bell from a slid Display page, including a report from a squadron switched off under Show. Inspect the single-squadron admin’s and member’s available menus.  
**EXPECTED:** Every available exit behaves consistently; an empty bell does not fabricate a destination. The bug-report alert reaches Help and drops the slide on leaving Display; report numbers stay grey. Display is absent where no colour section qualifies. Help retains its approved “Only the master admins see your report” wording. **D3360, D3363, D3400, D2731, D3329, D3339.**  
**Disproves:** The ordinary round requires an unexplained extra tap, a hidden draft returns, a switched-off squadron suppresses the report alert, or a member gains Display.

**Explicit negatives**

- I considered starting a slide in member view and then switching back. **Nothing to walk from that starting state:** Display is an Admin surface. Walk the outward slide and return, checking that nothing revives.
- I considered Kestrel (149’s admin) with no other bell squadron, and Ranger (142’s member), as colour editors. **Nothing to walk as editors:** verify the absence of the entry and their actual bells instead.
- I considered a scheduler who is not an admin. **Nothing to walk:** D785 excludes that role combination.
- I considered pressing covered top-bar controls through an input window or blocking question. **Nothing to walk through the cover:** D1645 deliberately keeps those controls covered. Do not force the press.
- I considered the board’s Undo with a freshly slid Display row still visibly underneath. **No such coexistence is assumed:** the board is reached through leaving Display. S18 checks that real order.
- I considered greyed Undo/Redo or an empty Undo history as successful doors. **No completed step exists:** record the disabled state; it cannot prove the successful-step requirement.
- I considered every informational bell line a navigation door. **That is not established:** deleted-input behaviour is explicitly ruled; other no-destination lines are recorded separately.
- I considered demanding a discard question because both sliders moved. **Nothing to ask:** D3360 expressly excludes the slide from that form rule.
- I considered requiring every window family over Display. **Only reachable combinations qualify.** A window that closes before Display opens cannot test a simultaneous slide; record the route that excludes it.
- I considered using colour Save or Reset to prepare Undo. **Neither qualifies:** both are explicitly outside Undo history.
- I considered migrations, malformed old colour records and backwards compatibility. **Nothing to walk where only existing demo data is harmed and new writes are correct.**
- I considered screen-reader scenarios. **None included:** D3071 and D3162.
- I considered claiming a drawing match. **Not checked:** the export omits the pictures, including the approved Display crops and card pictures. The later walk must compare the actual drawings, with D3401 and D3443’s approved changes applied.
- Rulings: none this session.