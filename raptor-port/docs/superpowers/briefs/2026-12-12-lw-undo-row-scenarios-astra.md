# Scenarios — an Undo on the Leave War brings the man's row into view (Astra, GPT-6.3 Astra, chat 370, 12 Dec 26)

The brief: `2026-12-12-lw-undo-row-scenario-brief.md`, read in a folder holding only the brief (`D:/raptor-work/370/sc-astra`). Saved whole from its report; designed blind to Fable's list.

1. **Desktop (1536 wide, 125%) — Undo from Inputs, man far down.**  
   Start with a new leave bid for a man near the bottom of the last group, on a day well away from today. Go to Inputs and press Undo.  
   **EXPECTED:** The Leave War opens on Grid. The correct day is wholly visible and ringed cyan, the man's name and row are visible below the pinned dates, and his bid has gone. No further scrolling is needed.

2. **Desktop — Redo from another page after leaving Balances.**  
   Undo a newly filed bid for a man near the bottom. Open Balances, enter a distinctive search and choose a view. Leave for Inputs and press Redo.  
   **EXPECTED:** The war opens on Grid with the restored bid and its man's row in sight, the day ringed cyan. Returning to Balances retains the search and view.  
   **Reading:** D3610's exception for an Undo from elsewhere extends to Redo under D672.

3. **Desktop — Row below, day already visible.**  
   File a bid, then scroll upwards until the man's row is below the window. Leave his day towards the right of the visible grid. Note the first visible date. Press Undo.  
   **EXPECTED:** The grid moves vertically to show his row and the removed bid's position. The first visible date and the day's horizontal position stay exactly where they were.

4. **Desktop — Row above, day already visible.**  
   After an Undo, scroll down until the man's row is well above the pinned date row. Keep his day visible. Press Redo.  
   **EXPECTED:** The grid moves upwards until his restored entry and name are visible below the pinned dates. There is no sideways movement.

5. **Desktop — Both row and day already visible.**  
   File a bid with the man near the bottom of the visible window and his day near the left of the usable grid. Note the first visible man and date and their positions. Press Undo, then Redo.  
   **EXPECTED:** The bid disappears and returns in place. Neither axis moves on either press, even though the entry is well away from the centre.

6. **Desktop — Row visible, day hidden behind frozen names.**  
   File a bid and scroll sideways until part of its day column disappears behind the frozen names. Keep the man's row visible near the bottom. Press Undo.  
   **EXPECTED:** The day comes wholly clear of the names and wears the cyan ring. The man's row remains at precisely the same height.

7. **Phone (402 wide) — Row visible, day clipped at the right edge.**  
   Undo a bid, then slide sideways until only part of its day column remains at the right edge. Keep the man's row visible. Press Redo.  
   **EXPECTED:** The column comes wholly into view, ringed cyan, with the restored bid visible. The grid does not move vertically.

8. **Desktop — Row partly behind the pinned dates.**  
   File a bid and scroll down just far enough to hide the upper part of the man's row beneath the pinned dates, leaving its lower part visible. Keep the day wholly visible. Press Undo.  
   **EXPECTED:** The entire row comes clear of the pinned dates. The day stays in the same horizontal position.  
   **Reading:** D670's whole-column test applies correspondingly to the height of a man's row.

9. **Desktop — Row partly below the window.**  
   Undo a bid and scroll upwards until only the upper part of the man's row shows at the foot of the window. Leave the day visible. Press Redo.  
   **EXPECTED:** The restored entry and whole row come into sight without sideways movement.  
   **Reading:** A partly visible row is out of view, as a partly visible column is under D670.

10. **Desktop — Row exactly inside either boundary.**  
    Position a man's whole row immediately below the pinned dates, with his day wholly visible. Press Undo. Reposition the same whole row immediately above the bottom edge and press Redo.  
    **EXPECTED:** Neither press moves the grid in either direction. A row touching the usable boundary without being clipped counts as visible.

11. **Phone — Both axes out of view at maximum zoom.**  
    At 1.4 zoom, file a bid for a man far down the war. Scroll well above him and several months beyond his day. Press Undo. Scroll below him and several months before his day, then press Redo.  
    **EXPECTED:** Each press brings the correct man and whole day into sight together, with the day ringed cyan. The bid disappears and returns correctly. The grid retains its zoom.  
    **Reading:** D672 calls for bringing the change into view at the person's chosen zoom.

12. **Phone — Minimum zoom and a row near the boundary.**  
    At 0.4 zoom, position a newly filed bid wholly in sight near the foot of the window. Press Undo. Scroll until its man's row is just outside the window and press Redo.  
    **EXPECTED:** Undo leaves the grid still. Redo brings the restored entry into sight without an unnecessary sideways jump or change of zoom.

13. **Desktop — First and last people on the war.**  
    File a bid for the first person in the first group, then one for the last person in the last group. Scroll to the middle. Press Undo twice, then Redo twice.  
    **EXPECTED:** The visible target follows the last man, first man, first man and last man respectively. Both end rows can be seen completely despite the limits of scrolling. The second visit to the first man causes no movement if he and his day remain visible.

14. **Desktop — Approval for somebody else's bid.**  
    Have another person file a fresh bid for a man far down the war. As the signed-in approver, approve it. Scroll away from that man and press Undo. Leave for Inputs and press Redo.  
    **EXPECTED:** Both presses show the bidder's row and the relevant day. His approval is reversed and restored. The app does not take the approver to their own row.

15. **Desktop — Delete leaves an empty cell.**  
    Delete a man's only entry on a day, scroll away vertically and press Undo. Scroll away again and press Redo.  
    **EXPECTED:** Undo shows his restored entry. Redo shows the same man's row and the now-empty position on the correct day. The absence of an entry after deletion does not prevent the row being found.

16. **Phone — OIL award on a man's row.**  
    Award OIL to a man near the bottom of a group. Scroll above him while keeping the award day visible. Press Undo, scroll away again and press Redo.  
    **EXPECTED:** Both presses bring his row into sight and show the award removed and restored. The visible date columns stay put.

17. **Desktop — Move between distant days.**  
    Move a man's leave from one month to another sufficiently far away that both dates cannot fit on screen together. Scroll away from his row and press Undo. Scroll away again and press Redo.  
    **EXPECTED:** Undo shows the man with his leave back on its original day. Redo shows him with it on the destination day. Each day brought into view wears the cyan ring.  
    **Reading:** For a move, the day to reveal is where the entry lands after that particular history step.

18. **Desktop — Group filing with the first person out of sight.**  
    File group leave for several people far apart in the grid, choosing a lower man first and an upper man second. Position the grid so the second man and the day are visible but the first man is below the window. Press Undo, then Redo.  
    **EXPECTED:** Undo takes the grid to the first man and removes the group filing. Redo restores it without moving away from him. The already-visible second man does not determine the destination.  
    **Reading:** “First” means the first person in the filing's recorded order, irrespective of grid order.

19. **Phone — Group course with the first person already visible.**  
    File a course for several people whose rows cannot all fit on the phone. Keep the first person's row and the course day wholly visible, with another participant off screen. Press Undo and Redo.  
    **EXPECTED:** The course disappears and returns for the group. Neither press moves the grid to accommodate the other participants.

20. **Desktop — Target group folded after filing.**  
    File a bid for a man in a lower group. Fold that group and another unrelated group. Press Undo. Fold the target group again and press Redo.  
    **EXPECTED:** Each press reveals the target man's row and the changed day. The unrelated group remains folded.  
    **Reading:** Bringing the man's row into view requires opening his folded group. D672 does not otherwise settle whether folds should be changed.

21. **Desktop — Earlier groups folded, target group still open.**  
    File a bid for a man in a lower group. Fold several groups above him, leaving his own group open. Position his row and day wholly in sight and press Undo. Scroll away vertically and press Redo.  
    **EXPECTED:** Undo leaves the grid still. Redo shows the correct man in his current position, with the earlier groups still folded. A different man occupying his former position is never the destination.

22. **Phone — SANS turned off after filing.**  
    Turn on + SANS, file a bid for a SANS man and turn + SANS off. Press Undo. Turn + SANS off again if it was restored, leave for Inputs and press Redo.  
    **EXPECTED:** Each press makes the SANS man's row and the changed day visible, with the bid removed and restored respectively.  
    **Reading:** Revealing a SANS man's row requires turning + SANS back on. The rulings do not explicitly resolve whether the visibility preference takes precedence.

23. **Desktop — Public holiday or Event row, no man.**  
    Add a public holiday, scroll far down among the people while keeping its day visible and press Undo. Slide sideways until that day is off screen and press Redo. Repeat with a newly filed event on an Event row.  
    **EXPECTED:** Undo leaves both axes still. Redo brings the day into view horizontally and rings it cyan. Neither change scrolls vertically towards the top or towards a person.

24. **Desktop — Manning figure after a man's change.**  
    Change a man's bid, then change a Manning figure on the same day. Scroll vertically away from the man but keep the day visible. Press Undo twice, then Redo twice.  
    **EXPECTED:** The first Undo reverses Manning without vertical movement. The second reveals the man's row. Redo restores his bid in place, then restores Manning without another vertical jump.

25. **Phone — Day panel covering the target.**  
    File a bid, position its man's row near the foot of the window and tap a date heading to open the day panel over it. With the changed day still horizontally visible, press Undo using the top bar.  
    **EXPECTED:** The changed cell and man's name can actually be seen after Undo, clear of the panel. There is no unnecessary sideways movement.  
    **Reading:** A row covered by the day panel is out of view. The rulings do not prescribe whether the panel closes or the grid moves.

26. **Desktop — Window standing over the changed row.**  
    File a bid. Open the person window over the target cell without making another change. Use the top-bar Undo if available. Repeat with the bid window and Grades, including a position where the target is clear of the window.  
    **EXPECTED:** Whenever Undo is available, the resulting change is visible. An unobscured target causes no grid movement. A window that prevents Undo must not allow an unseen change to be made through it.  
    **Reading:** Visibility concerns what the person can see. The rulings do not require a particular window-closing behaviour.

27. **Desktop — Consecutive changes to different men on the same day.**  
    File bids for two men several screens apart on the same day. Leave the second man's row in sight. Press Undo twice in quick succession, then Redo twice in quick succession.  
    **EXPECTED:** The first Undo leaves the grid still. The second brings the first man into sight. After both Redos the second man and his restored bid are in sight. The day never shifts sideways, and the grid does not subsequently drift back to an earlier target.

28. **Phone — Undo from Balances on the war itself.**  
    File a bid for a man far down the Grid. Open Balances, set a search that excludes him and choose a view. Press Undo while still on Balances. Return to Balances after inspecting the result.  
    **EXPECTED:** The Grid shows the changed man's row and day, with the bid gone. Balances retains its previous search and view.  
    **Reading:** Under D672, a Grid change cannot already be in sight on Balances. D3610 explicitly covers arrival from another page but leaves this same-page case implicit.
