# [AL-LOOK] walk scenarios — Astra (GPT-6 Astra), blind; chat 229, 1 Dec 26

Designed on a blind copy of commit 1a2998f37 (this round's reports and the plan's seed list removed), the brief in `2026-12-01-al-look-scenario-brief.md`. Its output, whole:

SCENARIOS-ASTRA

44 scenarios. **★ marks the 10 most likely to find a fault.** These are proposed walks, not test results. No files changed.

Use fresh records made through the app’s controls. Do not import amendment records or alter stored data. A fault confined to old demo records is excluded only when newly created records behave correctly (D56). Every scheduler below is an admin (D785).

**Devices:** phone **402×874**; desktop **1536×864**. “Both” means both sizes. On the board, include its phone and desktop layouts.

**Reusable starting states**

- **Original day:** choose the week **7–13 December 2026** through the calendar. Add the required rows, people and complete times through the schedule controls; answer any required questions, complete the four sign-offs and press **Publish day**.
- **Mixed Monday:** publish Monday’s Original. Publish AL1 changing a flying time and pilot; AL2 changing a duty time and remark; AL3 changing an area and simulator crew. Leave another flying time and a Ground Programme person changed, waiting for AL4. Use separate places so each amendment remains visible.
- **Three-state sweep:** after the stated change, inspect it waiting on Edit Schedule, the board and View-only’s admin working draft; check the issued face remains unchanged. Publish AL1 and inspect all three pages. Publish AL2 changing an unrelated remark and inspect the now-older AL1 change. Finally use the eye on the week and board to look back at AL1: its change must be newest again. This sweep is required wherever named below.

For every deciding result, capture and inspect a picture. On phones, include the moment just after the tap and the settled view. Check the painted line, number or dot—not merely whether the app contains it.

1. **A01 — An ordinary amendment, start to finish**
   
   **Pages/device:** Edit Schedule, board, View-only Sched, Inputs and the bell; both.  
   **Start:** Monday at Original, nothing waiting.  
   **Steps:** Change a take-off time, replace a crew member, edit a remark and file a late request. Review the waiting changes, open and close their details, complete sign-offs and publish AL1. Read the result as a member, then return as the scheduler.  
   **Expected:** Waiting marks become newest published marks everywhere they belong; the member sees the issued result, its signers and key. Labels still say AL1. No amendment mark appears on unrelated Inputs or bell content. **D2618, D2619, D2982, D3013; plain-user round §7.0a.**  
   **Why it could fail:** Each individual mark may work while the complete publishing route leaves one page behind.

2. **A02 — Older, newest and waiting together**
   
   **Pages/device:** Edit Schedule and board; both.  
   **Start:** Mixed Monday.  
   **Steps:** Read each changed place, then edit one AL3 place again without publishing. Move between week and board.  
   **Expected:** AL1 lemon and AL2 orange words have no line; untouched AL3 mint words retain solid lines; AL4 waiting changes are lilac and dotted. Pucks show older dots, solid 3 or hollow dotted 4 as appropriate. Editing an AL3 place replaces its visible mark with the waiting mark. **D2618, D2619, D2974.**  
   **Why it could fail:** Waiting changes could suppress every newest line, or one place could display both states.

3. **★ A03 — The issued face must not leak the working copy**
   
   **Pages/device:** View-only Sched as a member and an admin; both.  
   **Start:** Mixed Monday, with the waiting time, replacement person and remark deliberately different from the issued values.  
   **Steps:** Open View-only’s issued face after visiting Edit Schedule and the board. Navigate away and return without publishing.  
   **Expected:** Issued values and AL3’s newest marks remain. No AL4 number, dotted line or “waiting” appears in the key. The member cannot enter an older-version look-back. **D2970, D2982; plan §2.1, issued-face contract.**  
   **Why it could fail:** A page could retain the working copy’s marks while displaying issued values, or vice versa.

4. **A04 — View-only’s working draft really shows waiting changes**
   
   **Pages/device:** View-only Sched as admin; both.  
   **Start:** Mixed Monday.  
   **Steps:** Use the day’s picker to alternate issued face → working draft → issued face → working draft. Include a changed time, remark, area, puck and emptied place.  
   **Expected:** The working draft has the same amendment colours and dotted waiting marks as Edit Schedule; its key adds AL4 waiting. The issued face loses those waiting changes every time. Neither face becomes editable. **D2982, D2975, D3010.**  
   **Why it could fail:** Waiting pucks may work while changed words or empty places still follow the old View-only appearance.

5. **★ A05 — A week look-back makes that version newest**
   
   **Pages/device:** Edit Schedule’s eye preview; both.  
   **Start:** Mixed Monday.  
   **Steps:** Open AL2 with the eye; then AL1; then Original; then AL2 again. Press **Back to live**.  
   **Expected:** At AL2, AL2 words are orange and solid-lined, AL2 pucks show 2, and AL1 changes are older. The key stops at AL2 with no waiting. Original has no amendment key. Back to live restores AL3 newest and AL4 waiting. **D2970, D2982.**  
   **Why it could fail:** The look-back could use Monday’s current version, leaving all historical changes incorrectly older.

6. **★ A06 — Board content and its key look back together**
   
   **Pages/device:** Scheduler Board’s eye preview; both layouts and sizes.  
   **Start:** Mixed Monday; also make AL1 include Traffic and an emptied desk.  
   **Steps:** Preview AL1, AL2 and Original. Close the board, reopen it, and return to live.  
   **Expected:** The content, Signed line and key describe the version being viewed. AL1’s empty desk has solid 1 in the AL1 preview; Traffic is a marked word, not an editing button. No later amendment or waiting entry leaks into the key. **D2970, D3010, D3014, D2982.**  
   **Why it could fail:** The board’s upper strip could describe the live day while its rows describe the older version.

7. **A07 — A saved plan is not an issued amendment**
   
   **Pages/device:** Plans controls on Edit Schedule and board; saved-plan preview on View-only; both.  
   **Start:** Mixed Monday. Use **+ Alt Plan** to save an alternative containing differences; retain another alternative.  
   **Steps:** Preview the stored alternative on View-only. Return to the issued face. On Edit Schedule, switch to the alternative as the working copy, then back.  
   **Expected:** A stored-plan preview has no older, newest or waiting amendment marks and no amendment key. Once selected as the working copy of a published day, its differences from the issued day acquire waiting marks. Switching plans does not publish them. **Plan §2.1 row 10; D98, D2982; version-preview contract.**  
   **Why it could fail:** Marks may be copied into a saved plan, or remain absent after that plan becomes the working copy.

8. **A08 — Never-published days stay free of amendment marks**
   
   **Pages/device:** Edit Schedule, View-only draft and board; both.  
   **Start:** Sunday 13 December, never published. Add rows through the controls.  
   **Steps:** Change words, replace people, remove a person, clear a remark and save an alternative. Inspect as another admin, then publish Original.  
   **Expected:** No AL colour, amendment number, removal mark or “Changed in” line before first publication. Any existing **OG** mark retains its separate meaning. Original does not turn those draft edits into AL1. **Draft-day contract; D172, D2619, D2982.**  
   **Why it could fail:** Empty-place marks or the new key may overlook the draft-day exclusion.

9. **★ A09 — Unpublish steps back and keeps the withdrawn changes waiting**
   
   **Pages/device:** Edit Schedule, board and View-only; both.  
   **Start:** Tuesday with Original, AL1 and AL2 published; AL2 replaced a person and cleared a remark. Nothing else waits.  
   **Steps:** Press **Unpublish**, answer any legitimate confirmation, inspect all faces, then publish again. Repeat from AL1 back to Original.  
   **Expected:** After withdrawing AL2, AL1 becomes newest. AL2’s working changes become orange dotted marks or hollow 2; the issued face shows AL1. Republishing uses **AL2**, with no duplicate key entry or “Reissue” button. **D101, D2618, D2982; publishing contract.**  
   **Why it could fail:** Old solid marks or the withdrawn key entry may survive, or the next amendment number may advance incorrectly.

10. **A10 — Undo and Redo of publication**
    
    **Pages/device:** Edit Schedule and board, checked on View-only; both.  
    **Start:** Tuesday at Original. Make and publish AL1 yourself.  
    **Steps:** Immediately press **Undo**; inspect; press **Redo**; inspect. In a separate fresh run, publish Original and undo that publication.  
    **Expected:** Undo of AL1 returns its changes to waiting against Original; Redo restores the issued AL1 appearance. Undo of Original returns a draft with no amendment marks. No obsolete solid line or key survives either transition. **D101, D2618; publishing contract’s Undo rule.**  
    **Why it could fail:** Publication changes may be reversed without refreshing the marks’ meaning.

11. **A11 — Put it back, and the waiting mark disappears**
    
    **Pages/device:** Edit Schedule and board, checked on both View-only faces; both.  
    **Start:** Monday with AL1 and AL2 published, nothing waiting.  
    **Steps:** Remove an AL1 person and put the same person back; change an AL2 time and type its issued value back; clear and restore a remark. Also try **Load onto working copy** for the current issued version after making changes.  
    **Expected:** No differences means no waiting entry or amendment to publish. The restored AL1 place regains its older mark; the AL2 place regains its newest mark. **D98, D2618, D2974.**  
    **Why it could fail:** A removal marker may remain, or restoring a value may erase its published amendment mark.

12. **★ A12 — The newest amendment marks nothing**
    
    **Pages/device:** All day pages and both look-backs; both.  
    **Start:** Wednesday with AL1 changing a time and AL2 changing a person.  
    **Steps:** Delete a whole Ground Programme row as the only AL3 change. Inspect waiting, publish AL3, then look back at AL2. Repeat with an OIL-only change made through its own controls.  
    **Expected:** Live AL3 leaves AL1/AL2 words unlined and their pucks as dots. The key still lists AL3 as newest; before publication it lists AL3 waiting. Looking back at AL2 restores AL2’s newest marks. **D2971, D2982, D3012.**  
    **Why it could fail:** The app may choose the highest visible mark instead of the day’s version.

13. **A13 — Adjacent days have separate amendment tracks**
    
    **Pages/device:** Both weeks and board day navigation; both.  
    **Start:** Monday at AL3 with AL4 waiting; Tuesday at AL1 with nothing waiting; Wednesday at Original; Sunday draft. Create each through publication controls.  
    **Steps:** Move through the days repeatedly, preview Monday AL1, and return to Tuesday.  
    **Expected:** Tuesday’s AL1 stays solid lemon and numbered 1. Wednesday and Sunday gain no Monday marks. Each key lists only that day’s amendments. **D2618, D2970; plan §1.1’s per-day rule.**  
    **Why it could fail:** A remembered newest version or preview state could carry into the next day.

14. **A14 — All seven colours, then two-digit amendments**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Friday Original, with enough separate times, names and pucks to retain changes.  
    **Steps:** Publish AL1 through AL12, changing a separate place each time; leave AL13 waiting. Inspect at AL6, AL7, AL8, AL10 and AL12, including older previews.  
    **Expected:** Lemon, orange, mint, lilac, green, azure, then pink for every AL7+. Numbers 10, 12 and 13 remain whole. Older pink words are not expected to identify their exact amendment by colour alone. **D2619, D2974, D2982.**  
    **Why it could fail:** Later amendments may use the old orange fallback, lose colour or clip a two-digit number.

15. **★ A15 — A long “Changed in” key still fits**
    
    **Pages/device:** Edit Schedule, View-only issued/working draft, board and look-backs; both.  
    **Start:** Friday at AL12 with AL13 waiting, including an amendment that deleted only a row.  
    **Steps:** Read the key, narrow and restore the board layout, open an AL3 look-back, then return. Use long signer names available in the roster.  
    **Expected:** Every applicable amendment remains readable under Signed. Wrapping stays clear of signers, controls and the first schedule row; no clipped “waiting” or sideways page overflow. The AL3 preview lists only AL1–AL3. **D2619, D2982, D2970; plan §1.3.**  
    **Why it could fail:** A long key may overflow, be clipped by a fixed-height strip or retain later versions.

16. **A16 — Every kind of time gets its own mark**
    
    **Pages/device:** All day pages; both.  
    **Start:** Monday Original with flying rally/brief/take-off/landing, duty, sim, Ground and Common Programme times.  
    **Steps:** Change each kind through its own box, keeping valid time pairs; perform the three-state sweep. Include an area time and reporting/in-time line.  
    **Expected:** Every changed time follows dotted → solid → colour-only. No trailing AL words, box-wide amendment outline or extra row height appears. Untouched times stay unchanged. **D2618, D2619, D2977.**  
    **Why it could fail:** A less-used time box may still use the old mark or omit the new one.

17. **A17 — Names, labels and notes are not one drawing route**
    
    **Pages/device:** All day pages; both.  
    **Start:** Monday Original with named waves, formations, flying missions, duty roles, sim rows, Ground/Common Programme rows and public scheduler notes.  
    **Steps:** Rename one of each, change a block note and a day note; perform the three-state sweep.  
    **Expected:** Each changed word carries its own amendment state. Adjacent controls, role badges and unchanged words keep their colours. Longer permitted text retains its normal wrapping. **D2619, D2977; plan §2.1 rows 1, 6 and 11.**  
    **Why it could fail:** A parent’s colour may spread to unrelated children, or a separate note renderer may be missed.

18. **A18 — Area and reporting lines with several parts**
    
    **Pages/device:** All day pages; both.  
    **Start:** Monday Original with an area, its time and more than one reporting/in-time entry.  
    **Steps:** Change the area alone, then its time alone, then one reporting entry. Publish them separately and leave another change waiting. Open their editing controls again.  
    **Expected:** The changed part’s words show the right colour and line; unrelated parts and controls retain their appearance. The board’s line follows words rather than the full strip. **D2618, D2619, D2977.**  
    **Why it could fail:** Marking a containing strip may colour everything, including an unchanged time or button.

19. **A19 — Short and wrapping remarks on the board**
    
    **Pages/device:** Scheduler Board and both weeks; both.  
    **Start:** Monday Original with a short flying remark and a longer remark that normally wraps on the board.  
    **Steps:** Change the short remark to “CHECK FUEL”; change the long remark so it wraps. Perform the three-state sweep. Tap into the boxes and edit again.  
    **Expected:** Lines run under the actual words, including wrapped words, never through empty box width. Marking alone adds no height or clipping; the box retains its normal background. **D2977, D2618.**  
    **Why it could fail:** Editable boxes may paint underlines differently from ordinary text, particularly when wrapping or focused.

20. **A20 — Stores change without recolouring the remark**
    
    **Pages/device:** All day pages; both.  
    **Start:** Monday Original with stores and an unchanged remark on a flying row; include another row with CX or a standalone badge.  
    **Steps:** Use the stores controls to change a configuration while leaving at least one store. Perform the three-state sweep.  
    **Expected:** The stores chips carry the amendment colour; waiting edges are dotted. The unchanged remark, red CX, warning sign and standalone badge keep their own appearance. **D2619; plan §1.1’s stores rule.**  
    **Why it could fail:** The mark belongs to a shared remark cell and may recolour everything inside it.

21. **★ A21 — Traffic reaches every page and survives a look-back**
    
    **Pages/device:** Edit Schedule, board, View-only and both look-backs; both.  
    **Start:** Monday Original with Traffic on two waves.  
    **Steps:** Open the first wave’s Traffic, change a booking and save; perform the three-state sweep. Open Traffic from View-only as both member and admin.  
    **Expected:** Only the changed wave’s Traffic word is marked. View-only opens a read-only list. In a board look-back, marked “Traffic” is a word, not an editing button. Historical marks match the version viewed. **D2976, D3014, D2970; Traffic read-only contract.**  
    **Why it could fail:** Traffic may be wired only on editing pages, or its preview may borrow the live wave’s state.

22. **A22 — Empty both kinds of cockpit seat**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Monday Original with occupied front and rear seats on separate aircraft.  
    **Steps:** Remove each person through the normal puck removal gesture; perform the three-state sweep. Refill one empty seat, then Undo.  
    **Expected:** Each empty place carries hollow 1 waiting, solid 1 newest, then a lemon dot. A look at AL1 restores 1. Filling it replaces the empty-place mark appropriately; Undo restores it. **D2975, D2619, D2974.**  
    **Why it could fail:** An empty seat may have no visible object left to carry the mark, especially on the board.

23. **★ A23 — Empty a duty desk where there is no “+ add”**
    
    **Pages/device:** Edit Schedule, board, View-only and both look-backs; both.  
    **Start:** Tuesday Original with one person on SXO and another occupied desk nearby.  
    **Steps:** Remove the SXO person; perform the three-state sweep. On editing pages, press the marked empty place to refill it.  
    **Expected:** Editing pages show the corner number/dot on the existing **+ add** place, never a line inside it. Read-only pages and look-backs retain a small empty marked place without growing the row or enabling editing. **D2980, D3010.**  
    **Why it could fail:** Read-only pages normally omit the add box, taking the mark away with it.

24. **A24 — Sim seats, passengers and instructors**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Wednesday Original with an OFT front/rear pair, an AMT passenger row and extra instructors/observers.  
    **Steps:** Remove one front/rear occupant, a middle passenger and the last extra, leaving other people where possible; perform the three-state sweep.  
    **Expected:** Each emptied place remains marked. The week puts small marked places after remaining people; the board uses its dashed “+” seats where applicable. Surviving crew keep their correct seats and marks. **D3011, D3010.**  
    **Why it could fail:** The several sim layouts handle empty and trailing places differently.

25. **A25 — Several removals from a row that still has people**
    
    **Pages/device:** Edit Schedule, board, View-only and look-backs; both.  
    **Start:** Wednesday Original with four named people on Common Programme, a multi-person desk and Ground extras.  
    **Steps:** Remove a middle person in AL1, the last person in AL2, and another while AL3 waits. Re-add one person, then Undo.  
    **Expected:** Every still-empty changed place retains its own older, newest or waiting corner mark. Remaining people do not inherit a removed person’s mark. Re-adding does not leave a duplicate empty mark. **D3011, D2974, D98.**  
    **Why it could fail:** Closing gaps or trimming the end of a people list may lose or misplace marks.

26. **A26 — Delete the last word of a remark or note**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Wednesday Original with flying remarks, a row remark and a public scheduler note.  
    **Steps:** Clear each completely and perform the three-state sweep; then type new words into one empty box.  
    **Expected:** Empty text retains a short dotted line, solid line, then older dot. On the board, “Remarks” stays grey and the mark sits under where the words began. New words replace the empty mark cleanly. **D2975, D3020.**  
    **Why it could fail:** Blank read-only text may disappear entirely, or the grey hint may become the amendment colour.

27. **★ A27 — Empty typed boxes that have no hint**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Thursday Original with a populated area, callsign/label and an unoccupied row with valid times.  
    **Steps:** Clear the area and label. On the unoccupied row clear both times so it is a valid blank row. Perform the three-state sweep.  
    **Expected:** Each emptied typed place retains its short dotted/solid mark and then a dot, including empty board boxes with no placeholder words. No mark is borrowed from a neighbouring box. **D3018, D2975.**  
    **Why it could fail:** Drawing a line under text cannot mark a truly empty typing box.

28. **A28 — Remove all stores, with and without a remark**
    
    **Pages/device:** All day pages and look-backs; both.  
    **Start:** Monday Original with stores on two jets; one has “CHECK FUEL”, the other no remark.  
    **Steps:** Remove every store using its controls; perform the three-state sweep. Restore a store on one jet, then Undo.  
    **Expected:** A short mark remains where the chips were: dotted, solid, then dot. “CHECK FUEL” stays unchanged and plain. Restoring a chip removes the redundant empty-stores mark. **D3015, D98.**  
    **Why it could fail:** Removing the last chip can remove the only visible carrier, particularly when the whole cell becomes empty.

29. **A29 — A late request remains marked after it goes out**
    
    **Pages/device:** Inputs, all day pages and look-backs; both.  
    **Start:** Thursday Original, with no request for the chosen member.  
    **Steps:** As that member, file OL through Inputs. Return as admin, review it and publish its change as AL1. Publish an unrelated AL2, then look back at AL1.  
    **Expected:** Waiting words have the dotted mark; AL1 publication gives newest treatment; AL2 makes it older. The board’s type box keeps its own colours. The request does not become bare immediately after publication. **D1784 narrowed by D2981 and D3013.**  
    **Why it could fail:** The old rule removed this mark when the amendment went out.

30. **★ A30 — A shared request, then one person’s separate change**
    
    **Pages/device:** Inputs, Edit Schedule, board, View-only and look-backs; both.  
    **Start:** Thursday Original. File a shared overseas duty for three people through Inputs and publish it as AL1.  
    **Steps:** On the current per-person Unavailable rows, change only one person’s remark through that row. Publish AL2; leave another edit waiting. Inspect all three people and look back at AL1/AL2. Also edit a shared Ground Programme request through its one shared row.  
    **Expected:** Each visible request follows the amendment that actually changed it; the separated person must not lose the AL2 mark. Shared-row changes remain shared. Do not require the separately planned combined Unavailable layout. **D3013, D1784; shared-input contract; D2777’s separate job.**  
    **Why it could fail:** A person separated into a new request may lose the connection to the amendment that carried the change.

31. **A31 — Reach the typed simulator crew name**
    
    **Pages/device:** Edit Schedule and board, then View-only/look-backs if reachable; both.  
    **Start:** Wednesday Original with a simulator row intended for an outside crew. Create the row through the sim controls.  
    **Steps:** Try the displayed crew-text place and the row’s editing controls to enter a crew name, then change it. If an editor exists, perform the three-state sweep.  
    **Expected:** A changed typed crew name takes the ordinary word mark, as required by **D2619 and plan §2.1 row 25**. If no control permits entering or changing it, report the route as unavailable; do not manufacture the record or call the mark passed.  
    **Why it could fail:** This can be missing both as an editing route and as a marked read-only name. The current contract explicitly names the limitation.

32. **A32 — ALL and ALL AVAIL pucks beside their counts**
    
    **Pages/device:** Edit Schedule, board and View-only; both.  
    **Start:** Saturday Original with ordinary people on Common Programme, Ground and duty rows where placeholders are allowed.  
    **Steps:** Replace those occupants with ALL or ALL AVAIL through the picker. Publish through AL9, then make one such replacement waiting for AL10. Open each count and close it.  
    **Expected:** The changed placeholder has its number/dot at the puck’s corner, clear of the count. Neither count nor number is clipped or covered. Counts remain pressable. **D2619, D2974; amendment/count contract.**  
    **Why it could fail:** Two-digit numbers may occupy the count’s corner. Changes to the people *behind* an unchanged placeholder remain the separate crowd-flags job.

33. **A33 — Amendment numbers must not hide warnings**
    
    **Pages/device:** All day pages, including a published look-back; both.  
    **Start:** Monday Original. Through bookings and crew placement, prepare examples with a red clash, amber advisory and grey note; include pilot, WSO and SANS pucks.  
    **Steps:** Replace their occupants as amendments, inspect waiting/newest/older states, select the pucks and press their warnings.  
    **Expected:** Warning edges and role/CAT marks remain visible. Amendment marks add no ring. The older dot is smaller and quieter than newest/waiting numbers. **D92, D93, D2974, D2737.**  
    **Why it could fail:** A new corner mark or inherited colour could obscure a warning or be mistaken for one.

34. **A34 — Enter and leave the board’s OIL view**
    
    **Pages/device:** Scheduler Board; both.  
    **Start:** Saturday with a changed time, renamed item, changed person, emptied seat and late request across AL1/AL2, plus waiting changes.  
    **Steps:** Turn OIL Earn on, inspect every example and the key, then turn it off. Repeat after changing day and board layout.  
    **Expected:** OIL mode keeps the time marks it previously showed and the “Changed in” key. Names, person badges and empty-person places gain no amendment marks there. Ordinary marks return correctly when leaving OIL mode. **D3019.**  
    **Why it could fail:** Shared marking rules may spread into OIL’s alternative display or fail to return afterward.

35. **A35 — Read all seven colours on the actual backgrounds**
    
    **Pages/device:** Both weeks and board; both.  
    **Start:** Friday with surviving AL1–AL7 changes, plus AL8 waiting, created through publication.  
    **Steps:** Read words, numbers, dots and version tags on dark panels, board typing boxes, the reporting strip, selected rows, search results and coloured request boxes. Focus a changed typing box.  
    **Expected:** Required text and marks remain readable against each actual background; dark lettering on coloured version tags remains clear. Request boxes preserve their ruled colours. **D2619, D2977, D2981; design guide §4.**  
    **Why it could fail:** A colour readable on dark grey may disappear on a pale selection or coloured pill. This is not a colour-blindness test (D2735).

36. **A36 — Hover, History and search do not change the amendment**
    
    **Pages/device:** Edit Schedule and board; desktop, with phone tap equivalents.  
    **Start:** Friday at AL6 with an AL2 time, AL6 time and AL7 waiting time.  
    **Steps:** Hover each editable value; enable History and inspect its explanation; search for a changed name; clear search and History.  
    **Expected:** The normal cyan hover shading and line stay. Away from the mouse, the older word has no amendment underline. History still names the actual AL; newest/waiting marks return unchanged after highlighting ends. **D3016, D2618; plan §1.1’s hover contract.**  
    **Why it could fail:** A hover or search style may permanently hide, duplicate or recolour the amendment line.

37. **A37 — A dense phone week does not grow for its marks**
    
    **Pages/device:** Edit Schedule and View-only; phone, with desktop comparison.  
    **Start:** A densely populated week containing every row kind, long permitted labels, several people per row and mixed amendments.  
    **Steps:** Picture the same rows before and after adding marks. Scroll top to bottom, swipe across days, open/fold crew panels and make a small correction near the foot.  
    **Expected:** Marking alone changes no row or puck size, wraps no puck, clips no number and shifts no neighbouring control. Lines remain clear of the next row. Pinned bars remain opaque just after taps. **D2619; plan §1.1’s measured rule; walk lessons 15, 17, 27 and 30.**  
    **Why it could fail:** A mark can look fine alone but collide in the dense week.

38. **A38 — Hidden pages, week changes and reloads**
    
    **Pages/device:** Both weeks and board; both, including WebKit.  
    **Start:** Mixed Monday, plus a different amendment track in the next week, all newly saved through controls.  
    **Steps:** Visit View-only, change and publish the day from Edit Schedule, visit Inputs for more than two seconds, and return by the normal page controls. Change weeks, open/close the board, reload and sign in again.  
    **Expected:** The first visible view has the correct saved values, newest version and key without needing a scroll. No previous week’s colours or waiting state appears. **D2618, D2970, D2982; walk §7.0 and lesson 10.**  
    **Why it could fail:** A hidden page or remembered version may remain stale after another page publishes.

39. **A39 — Marks follow the right row after rearranging**
    
    **Pages/device:** Edit Schedule, board, View-only and look-backs; both.  
    **Start:** Wednesday with separate AL1 and AL2 changes on neighbouring sim, duty and Ground rows.  
    **Steps:** Reorder rows through their handles; delete a different row above them; add a new row in that space. Publish and look back.  
    **Expected:** Each mark stays with the item actually changed. A deleted row leaves no mark on its replacement or the row that moves up. The key still lists the deletion’s amendment. **D3012, D2618; amendment-mark contract.**  
    **Why it could fail:** Marks or empty-place remnants may follow a row’s former position.

40. **A40 — Ordinary windows still open, close and return correctly**
    
    **Pages/device:** Edit Schedule, board, View-only and Inputs; both.  
    **Start:** Mixed Monday with a shared request, Traffic and an ALL AVAIL count.  
    **Steps:** Open the plans menu, changes list, day details, Traffic, stores picker, request window, person window and count window from every offered day-page route. Use each offered close control, Escape, outside tap and opener toggle; where the page remains usable, select another item behind the window.  
    **Expected:** The right window is visible before it is used. Closing returns to the same page and place; the selected day/item matches the window. No unintended publish or edit occurs. **Plain-user round §7.0a; walk lessons 4, 12, 19 and 23.**  
    **Why it could fail:** A mark or extra key line may cover a control or alter a popup’s position.

41. **A41 — Hear the key with a screen reader**
    
    **Pages/device:** Edit Schedule, View-only and board; desktop screen reader, plus phone reading where available.  
    **Start:** Mixed Monday; also retain a day at Original and a saved plan.  
    **Steps:** Read from the day heading through Signed and “Changed in”. Switch issued/working faces and preview AL2. Repeat after publishing the waiting amendment.  
    **Expected:** The reader hears “Changed in” and the applicable AL names in order, with “waiting” attached to the waiting amendment, once. It hears no hidden live-day key in a preview and no amendment key for the saved plan or clean Original. **D2619, D2982, D2970; amendment-key contract.**  
    **Why it could fail:** Visible spacing may not produce intelligible speech, or duplicated hidden copies may be read.

42. **A42 — Version labels keep their words**
    
    **Pages/device:** Day headings, Signed lines, plans menus, changes window, day details and desktop Amendments box; both where offered.  
    **Start:** Friday AL6 with AL7 waiting; repeat after AL10.  
    **Steps:** Open each place that names the version. Inspect the publish button before and after completing sign-offs.  
    **Expected:** Version labels retain **AL6**, **AL7** and **AL10** and use the new palette where applicable. Publish keeps its ordinary button colour and complete wording. Only marks on changed things lose “AL”. **D2982, D3017.**  
    **Why it could fail:** Broad mark styling could remove words or add underlines to labels and buttons.

43. **A43 — Board layout changes, dragging and empty-time refusal**
    
    **Pages/device:** Scheduler Board and View-only working draft; both.  
    **Start:** Mixed Monday with a changed puck and a fully timed occupied duty row.  
    **Steps:** Switch board layouts both ways; zoom/pan the desktop layout on the phone; drag the marked puck slowly and at ordinary speed. Clear the duty’s end time, attempt signing, tap away, then restore the exact issued time.  
    **Expected:** Marks remain attached and readable during and after movement; the drag copy does not hide the puck. The missing-time outline remains outside the waiting mark, turns red after refusal, and never appears on View-only. Restoring the issued time removes that waiting difference. **D92, D93, D2853, D98; plan §1.1.**  
    **Why it could fail:** Layout scaling, drag decoration or the red outline may obscure the new mark.

44. **A44 — Next-week peek and quick week crossings**
    
    **Pages/device:** Desktop next-week peek; phone week navigation; both schedule pages.  
    **Start:** Sunday at AL3 with AL4 waiting; next Monday at AL1, created through controls.  
    **Steps:** On desktop inspect next Monday in the peek, then open its full week. On phone cross the week boundary slowly, with a short flick, and again before the previous movement settles. Return.  
    **Expected:** The peek keeps its deliberate absence of amendment marks. The full next week shows Monday’s own AL1 marks and key. No Sunday colour or waiting entry flashes onto Monday. **Plan §2.1 row 20; D2618, D2982; walk lessons 2, 20 and 21.**  
    **Why it could fail:** A preview or moving copy may borrow marks from the week being left.

**Check against every walk lesson**

| Lesson | Coverage or reason it does not apply |
|---|---|
| 1 — States and readings | A02–A15; each face and transition has an expected result. |
| 2 — Gesture speeds | A43–A44: slow, ordinary, quick and repeated gestures. |
| 3 — Visible feedback | A01 and the picture requirement after every deciding press. |
| 4 — Page behind a window | A40. |
| 5 — Brought into sight, then covered | A37, A40, A43; inspect against bars, windows and keyboard. |
| 6 — What only the phone draws | A37/A43/A44 need a real-iPhone follow-up for keyboard motion, bounce and toolbar folding. Desktop emulation cannot certify those. |
| 7 — Motion against the phone | No new keyboard-motion mechanism is being designed; any fault met during A43 needs real-phone evidence before claiming it fixed. |
| 8 — Approved drawing | Compare deciding pictures with the approved amendment look and the later round-4 answers; the later answers govern. |
| 9 — Alignment and every row kind | A16–A18, A24–A25, A33 and A37; measure, including pilot/WSO/SANS pucks. |
| 10 — Hidden and reopened pages | A38, including first view in WebKit. |
| 11 — Depends on what fits | A15/A43; also repeat layout fitting zoomed out and at 2560 wide. Amendment age itself must never depend on visibility. |
| 12 — Every window opener | A40. |
| 13 — Pinch part-way down | A43: repeat the board’s desktop-layout pinch at its top and part-way down. |
| 14 — Every typing-box route | A16–A19, A26–A27 and A31 cover the plan’s roll-call; the walker must tap each distinct offered box on phone. |
| 15 — Opaque pinned bars | A37/A43, including scrolled and zoomed views. |
| 16 — Same value after refusal | A43. |
| 17 — Show/hide/resize both ways | A15, A37 and A43. |
| 18 — Print/download result | No print/export behaviour is changed by this look; PDF work is expressly held. Do not treat this scenario design as evidence that printing works. |
| 19 — Close a window over another | A40, through each offered close route. |
| 20 — Natural gesture shapes | A43–A44, including immediate repetition and a curling phone swipe. |
| 21 — Browser touch is not an iPhone | Real-phone limitation stated under lessons 6–7; no simulated-touch pass substitutes for it. |
| 22 — Actually painted | Every mark assertion requires an inspected picture, including the first visible state. |
| 23 — Ruled opener, not guessed opener | A21/A40; Traffic remains read-only on View-only, and historical Traffic is a word. |
| 23b — Look beyond the target | A15/A37: inspect neighbouring controls, paired boxes and wider phone lettering. |
| 24 — Flick to the foot and back | A37/A43; real-iPhone bounce remains a separate observation. |
| 25 — Create every placement | A22–A25 and A32, including rows absent from the seed. |
| 26 — Gesture judged on screen | A43: the dragged puck follows the hand and the zoomed point stays under it. |
| 27 — Neighbouring controls stay put | A15/A37/A42–A43; compare their positions before and after. |
| 28 — Popup visible before pressing | A40; no automatic scrolling to rescue an off-screen popup. |
| 29 — Midnight | Amendment age is version-based, not “today”-based. No midnight-dependent behaviour is introduced; A13/A38 cover date/week changes. |
| 30 — Immediate phone picture | Required throughout, especially A37/A40/A43. |
| 31 — Real desktop at 125% | Supplement A15/A43 with a real window at 125% and neighbouring heights; check inner scrolling does not move the page behind it. |
| 32 — Do not turn a reading into a rule | Expectations use the final round-4 answers. A31 records an unavailable route rather than inventing one; separate crowd/combined-row work stays separate. |
| 33 — Read words as their reader | A01/A03/A40–A42: member-facing words must not ask members to sign or publish. |

Walk: **not run; scenario design only.**  
Rulings: **none this session.**

