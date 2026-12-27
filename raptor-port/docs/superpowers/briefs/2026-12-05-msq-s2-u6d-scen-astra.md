GPT-6 Astra

These are proposed walk scenarios, not findings or completed tests. I read the supplied change in the exported copy. I did not open the handoff or change any files.

**Run conditions:** “Desktop” means 1536 wide; “iPhone” means his iPhone in Safari, with WebKit for the repeatable browser walk. “Both” means both devices. Make every state through the app’s controls. Use newly added test people and inputs, with squadrons 142, 149 and 150 and an admin holding Plan of more than one squadron. Photograph each important result immediately after the press and after movement settles.

The expectations below follow the brief’s readings: partly hidden groups keep their ticks; genuinely empty groups keep them; a press outside a question cancels it and does nothing else. Compare dismissal with the card’s actual safe answer—**Cancel**, **Keep**, **Stay in** or **Keep editing**—because the posting forms keep different things when cancelled.

1. **MUST — People entirely hidden.**  
   **Where:** Admin → Users, desktop. **State:** People contains pilot members; tick “WSOs” so it reads “Nobody matches.” Leave the search empty. **Press → expected:** Open “Squadrons” → its page appears. Press “People” beneath Users → Users opens at People, every filter tick clears, and its people appear. Open “Filter” → no tick remains.

2. **MUST — Outgoing entirely hidden.**  
   **Where:** Admin → Users, desktop. **State:** Set a future posting for one pilot; make him the only person under Outgoing. Tick “WSOs”; verify “Nobody matches.” **Press → expected:** Open “Squadron config”, then “Outgoing” → Users opens at Outgoing with the person visible, its fold open, search empty and Filter no longer lit.

3. **MUST — Incoming entirely hidden.**  
   **Where:** Admin → Users, desktop. **State:** Add a pilot with a future “Post in” date; make him the only Incoming person. Tick “WSOs”. **Press → expected:** Open “Data”, then “Incoming” → Users opens at Incoming, clears the ticks and shows that person once, with his future posting date.

4. **MUST — From other squadrons entirely hidden.**  
   **Where:** Admin → Users, desktop. **State:** Give people from 142 and 150 View or Plan of 149. Choose ticks hiding everyone under “From other squadrons”, including “View only”. **Press → expected:** Open another Admin page, then “From other squadrons” → search and ticks clear; the correct heading and people return. Repeat from every other Admin page offered.

5. **MUST — Ticks hide nobody in the destination.**  
   **Where:** Admin, desktop. **State:** For each of the four groups, choose ticks that leave every person in that group visible. **Press → expected:** Leave Users, then press that group’s jump → Users opens there; the exact ticks and Filter count remain. Repeat for People, Outgoing, Incoming and “From other squadrons”.

6. **MUST — Ticks hide only some people.**  
   **Where:** Admin, desktop. **State:** Put a pilot and a WSO in the target group; tick “Pilots”. **Press → expected:** Leave Users and press its jump → the pilot appears, the WSO stays hidden and “Pilots” remains ticked. Repeat for all four groups, including one surviving person among several hidden people.

7. **MUST — Search alone made the group disappear.**  
   **Where:** Admin, desktop. **State:** Set ticks that leave the target group visible, then type a search matching nobody there. **Press → expected:** Open another Admin page → the target jump remains pressable. Press it → search clears, the target group returns and all ticks remain. Repeat with no ticks at all.

8. **MUST — Search and filters both exclude the destination.**  
   **Where:** Admin, desktop. **State:** Use a search excluding Outgoing and ticks also hiding all its people. **Press → expected:** Leave Users and press “Outgoing” → both search and ticks clear. Reset; make the search exclude Outgoing while the ticks hide only some of it → the same journey clears only the search.

9. **MUST — Combined filter choices.**  
   **Where:** Admin, desktop. **State:** In one group, put a pilot member and a WSO admin. “Pilots” alone leaves someone; “Admin” alone leaves someone; together they leave nobody. **Press → expected:** Tick both, leave Users and jump back → both clear. Repeat with an additional harmless CAT tick → all ticks clear. Then tick both seats within Seat → people matching either seat remain, so those ticks stay.

10. **MUST — A survivor inside View only.**  
    **Where:** Admin → Users, desktop. **State:** Under “From other squadrons”, filters hide all Plan holders but retain a View holder; leave “View only” folded. **Press → expected:** Leave Users and jump back → ticks stay. Open “View only” → the retained person appears. Reverse the state—Plan holder visible, all View holders hidden → ticks still stay. Hide both sets → ticks clear.

11. **MUST — Empty is different from filtered empty.**  
    **Where:** Admin, desktop. **State:** Through ordinary controls, arrange a genuinely empty People group; separately, an empty “From other squadrons” where reachable. Keep unrelated filter ticks on. **Press → expected:** Leave Users and press the empty group’s jump → its zero-count state appears and ticks remain. With no Outgoing or Incoming people, their absent jumps must not become false destinations.

12. **MUST — Jumps while already on Users.**  
    **Where:** Admin → Users, desktop. **State:** Filters hide everyone in a nonempty group. **Press → expected:** Press its jump → the group remains filtered, “Nobody matches.” remains and ticks do not change. Repeat for all four jumps. Add a search hiding a group → its unavailable jump must neither clear the search nor clear filters.

13. **MUST — The phone’s jump row.**  
    **Where:** Admin, iPhone. **State:** All four groups populated; set filters hiding one whole group. **Press → expected:** On Users, tap People, Outgoing, Incoming and “Others” → each available jump keeps the ticks. Open another Admin page → the Users jump row is absent. Return through “Users” → ordinary navigation does not silently clear filters.

14. **MUST — Folds and an open row must not steal the landing.**  
    **Where:** Admin, desktop. **State:** Open a person’s row in one group, fold another group and search so that the second group disappears. **Press → expected:** Leave Users; press the second group’s jump → search clears, the intended fold opens and its heading is visible below the pinned controls. The page must not finish back at the previously opened person.

15. **MUST — Both orders of consecutive jumps.**  
    **Where:** Admin, desktop. **State:** One set of ticks hides all Outgoing people but only some People. **Press → expected:** From another Admin page, press People → ticks stay; leave and press Outgoing → ticks clear. Reset and reverse the order → Outgoing clears them first; the subsequent People jump must not restore them. Repeat with Incoming and “From other squadrons”.

16. **SHOULD — Keyboard, squadron changes and layout changes.**  
    **Where:** Admin, desktop and iPhone. **State:** Different group membership in 142, 149 and 150; filters on. **Press → expected:** Pick each squadron through the app, then leave Users and activate a jump with Tab and Enter on desktop → the decision uses that squadron’s people, and keyboard focus reaches the destination. Resize to the phone layout and back → no duplicate jump row, stale filter reset or jump to the previous squadron.

17. **MUST — New posting from one day.**  
    **Where:** Leave War → Grid, both. **State:** Open an ordinary person’s day, use the menu’s “Post out”, choose “Delete” and a future “PO from” date. **Press → expected:** Press “Post out” → “Delete <name>?” appears. Press blank space inside the posting sheet → only the question disappears; Delete and the chosen date remain selected, the sheet stays open and no posting is saved.

18. **MUST — New posting from a dragged range.**  
    **Where:** Leave War → Grid, both. **State:** Select several days for one person—drag on desktop, long press and drag on iPhone—then open “Post out” and choose Delete. **Press → expected:** Press “Post out” → the question hangs from that button. Press outside the question → it closes, the selected days and posting choices remain, and nothing is saved.

19. **MUST — Changing an existing posting to Delete.**  
    **Where:** Leave War → existing posting sheet, both. **State:** Save a future “Overseas Sqn” posting; reopen it from a posted-out day. **Press → expected:** Press Delete → “Delete <name>?” appears. Press SANS outside the card → only the question closes; SANS is not saved, and the sheet returns to the same state as Cancel. Press SANS again → this separate press changes the posting. Repeat starting from a saved SANS posting.

20. **MUST — Moving a Delete posting to today.**  
    **Where:** Leave War → existing posting sheet, both. **State:** Save a future Delete posting. **Press → expected:** Change “PO from” to today → “Delete <name> now?” appears, with the proposed date visible. Press outside the card → the question closes, the original future date returns and the person remains. Repeat using a valid earlier date.

21. **MUST — Delete a shared input from its floating window.**  
    **Where:** Inputs → List, both. **State:** As its filer or an admin, create and open an input for three people. **Press → expected:** Press Delete → “Delete this input for all 3 people?” appears. Press an unused part of the editor → the card closes as Keep; the editor and all three people remain. Reopen the question → it still names three people.

22. **MUST — The same question in the schedule’s input window.**  
    **Where:** Edit Schedule, both. **State:** Open a shared input through its visible schedule entry. **Press → expected:** Press Delete → the shared-input question appears. Press the shaded area outside the input window → only the question closes; the input window stays open and nobody is deleted. This must match Keep despite the surrounding window’s own outside-click behaviour.

23. **MUST — Take yourself out, floating window.**  
    **Where:** Inputs, both. **State:** Sign in as a member named in a shared input filed by someone else. **Press → expected:** Open it and press “Take me out” → “Take yourself out of this input?” appears. Press outside the card → it closes as “Stay in”; the member remains named and the other people remain unchanged.

24. **MUST — Take yourself out, window over the schedule.**  
    **Where:** View-only Sched, both. **State:** The same member opens his shared input through the schedule. **Press → expected:** Press “Take me out”, then outside the question but inside or outside the input window → only the question closes. The input window stays open, and the member remains in the input.

25. **MUST — Delete-key question for one person.**  
    **Where:** Inputs → Calendar → opened day, desktop; repeat on iPhone with a hardware keyboard. **State:** Create an ordinary single-person input. **Press → expected:** Focus its card and press Delete → “Delete this input?” appears. Click or tap blank space in the opened day → the question closes as Keep; the day and input remain.

26. **MUST — Delete-key question for everyone.**  
    **Where:** Inputs → Calendar → opened day, desktop and iPhone with a hardware keyboard. **State:** As filer or admin, create a shared input for three people. **Press → expected:** Focus its card and press Delete → “Delete this input for all 3 people?” appears. Press another input’s card → the question closes, the other input does not open, and all three people remain.

27. **MUST — Delete key means take myself out.**  
    **Where:** Inputs → Calendar → opened day, desktop and iPhone with a hardware keyboard. **State:** A member is named in someone else’s shared input and cannot delete it for everyone. **Press → expected:** Focus it and press Delete → “Take yourself out of this input?” appears. Press outside → the same result as “Stay in”; no person or input disappears.

28. **MUST — Open another input from the page.**  
    **Where:** Inputs → List and Calendar, both. **State:** Open one saved input and change its Remarks without saving; keep another input reachable. **Press → expected:** Press the other input → “This input has unsaved changes. Open … and lose them?” appears at that input. Press outside the question → it closes as “Keep editing”; the first input retains the unsaved words, and the second does not open.

29. **MUST — Open another input from another window.**  
    **Where:** Inputs → Calendar, both, especially iPhone. **State:** Keep an edited input open, then bring an opened day in front containing another input. **Press → expected:** Press the other input → the question appears at its card in the opened day. Tap elsewhere in that day → only the question closes; the day remains open and the original editor retains its unsaved work. Repeat tapping the original editor instead.

30. **MUST — Open a new input over unsaved work.**  
    **Where:** Inputs, both. **State:** Change an existing input without saving. **Press → expected:** Press “+ Input” on the page → the question says “Open a new input and lose them?” Press outside → no new input opens or is created; the existing draft remains. Repeat using “+ Input” in an opened day.

31. **MUST — Close through the cross.**  
    **Where:** Inputs → input window, both. **State:** Change Remarks and a date without saving. **Press → expected:** Press the window’s cross → “This input has unsaved changes. Close it and lose them?” appears. Press blank space beside the question → it closes as “Keep editing”; both edits remain and the window stays open. Repeat with a partly completed New input.

32. **MUST — Close through Escape.**  
    **Where:** Inputs → input window, desktop and iPhone with a hardware keyboard. **State:** An unsaved edit. **Press → expected:** Press Escape → the close question appears. Click or tap outside it → the question disappears and the edit remains. Press Escape again → the question appears again, rather than silently closing the editor.

33. **MUST — Safe and destructive answers still work.**  
    **Where:** Every question in scenarios 17–32, both. **State:** Recreate each question. **Press → expected:** Press its safe answer → record the exact remaining choices, date, window and selection. Recreate it and dismiss outside → the result matches. Recreate it once more and press its destructive answer → the stated deletion, removal, discard or opening happens once. Outside dismissal must not disable later confirmation.

34. **MUST — The card’s words and empty space are inside it.**  
    **Where:** Every question family, both; especially the posting and close questions on iPhone. **State:** Question visible over another control. **Press → expected:** Tap the question text, explanatory text, blank padding and space between its buttons → the card stays open; nothing underneath activates. Then press its safe answer → only the question closes.

35. **MUST — Pressing the opener again.**  
    **Where:** Posting sheets, input editor and opened day, both. **State:** A question hangs from Post out, Delete, a date, another input or the editor’s cross. **Press → expected:** Press that opener again outside the card → the question closes without reopening, deleting or opening a calendar. A further separate press → the opener works normally.

36. **MUST — Outside the parent sheet, then outside again.**  
    **Where:** Leave War posting sheet and schedule input window, both. **State:** A question is open inside a sheet or window that itself closes on an outside press. **Press → expected:** Press the page outside both → only the question closes. Press outside again → the parent follows its ordinary closing behaviour. No grid day or control underneath acts on the first press.

37. **MUST — Outside press on a control that saves.**  
    **Where:** Existing posting sheet and input editor, both. **State:** A Delete question is open; SANS or the editor’s Save is visible outside it. **Press → expected:** Press that saving control → the question closes, but no posting or draft is saved. Press it again → its normal action occurs once. Reopen the record to verify which value was actually saved.

38. **MUST — Outside press on a field or date control.**  
    **Where:** Posting sheet and Inputs editor, both. **State:** Question open; another field is visible. **Press → expected:** Press that field → only the question closes; no date calendar opens, value changes or typing focus moves there. Press the field again → it opens or accepts typing normally. On iPhone, check that the first tap does not raise the keyboard for that field.

39. **MUST — Drag begun outside the question.**  
    **Where:** Inputs editor and Leave War posting sheet, both. **State:** Question open. **Press → expected:** Press and drag the parent’s title bar, starting outside the question → the question cancels, but that gesture does not move the window. Release and make a fresh drag → normal dragging works. Repeat releasing over a button to catch an accidental click at the end.

40. **MUST — Long press begun outside the question.**  
    **Where:** Leave War → Grid, iPhone; desktop hold-and-drag counterpart. **State:** Posting question open with grid cells exposed. **Press → expected:** Hold an exposed cell, then drag across days and release → the question closes, but no new selection, posting or sheet starts from that consumed press. A fresh long press and drag → selection works normally.

41. **MUST — Finger scroll begun outside the question.**  
    **Where:** Long Inputs window, opened day and Leave War page, iPhone. **State:** Question open with scrollable content outside it. **Press → expected:** Start a vertical swipe there → the question cancels, scrolling remains usable and no input, chip or date activates on release. Repeat horizontally over the Leave War grid. The next ordinary tap must work.

42. **SHOULD — Wheel scrolling is not a click.**  
    **Where:** Inputs and Leave War, desktop. **State:** Question open near the edge of a scrolling window. **Press → expected:** Use the wheel or trackpad without a mouse press → no answer is chosen, nothing is saved and the question remains correctly attached to its control. Then click outside → it cancels normally.

43. **MUST — First finger outside, second finger before release.**  
    **Where:** Existing posting sheet, iPhone. **State:** “Delete <name>?” visible. **Press → expected:** Put the first finger down outside → question closes. Before lifting it, put a second finger on SANS, another date or the close button; release fingers in each order → neither finger causes a save, deletion, date change or sheet closure. A subsequent single tap works normally.

44. **MUST — First finger inside, second finger outside.**  
    **Where:** Posting question and input close question, iPhone. **State:** Card visible. **Press → expected:** Hold one finger on its words; put the second on a control outside; release in both orders → no destructive answer or outside control fires. Repeat with a pinch movement. Finish with a clean outside tap → the question cancels normally.

45. **MUST — A gesture interrupted before its usual finish.**  
    **Where:** Inputs and Leave War, iPhone and desktop. **State:** Question open. **Press → expected:** Start outside dismissal, then interrupt the gesture—on phone by a browser-owned scroll; on desktop by moving out of the browser before release. Return and make a fresh press → it works immediately; no old click arrives later to save, close or delete anything.

46. **MUST — Keyboard activation remains different from an outside tap.**  
    **Where:** Existing posting sheet and Inputs editor, desktop. **State:** Question open. **Press → expected:** Use Tab or Shift+Tab to reach another available control, then Enter → that control performs its ordinary action. Repeat immediately after an outside dismissal, without another pointer press → Enter must still work. Also test Space on a button and verify visible keyboard focus.

47. **MUST — Escape removes one question layer.**  
    **Where:** Every question family, desktop and iPhone with a hardware keyboard. **State:** Question over its parent window; include a date calendar or another window opened above it through the keyboard. **Press → expected:** Escape closes the last-opened layer with its safe effect. A further Escape handles the next layer. One press must not discard a draft or close two windows.

48. **MUST — Two questions reached in both orders.**  
    **Where:** Inputs editor and opened day, desktop; repeat reachable routes on iPhone with a hardware keyboard. **State:** Edit a shared input without saving. **Press → expected:** Open its Delete question, then use the keyboard to request closing or opening another input; repeat in reverse order. Each question must name the correct input, its safe answer must preserve the draft, and an outside dismissal must not confirm either action. Any remaining question must still respond to its own buttons.

49. **MUST — Immediate next press, delayed release and double tap.**  
    **Where:** Posting and input questions, both. **State:** Question visible over or beside another control. **Press → expected:** Dismiss outside and immediately make a fresh press → the fresh press works once. Repeat holding the first press for several seconds before releasing → release alone does nothing. Repeat a quick double tap → the first tap only dismisses; any action must belong to the separate second tap, with no duplicate save or reopened question from the first.

50. **MUST — Undo, reopen and reload prove nothing was saved by dismissal.**  
    **Where:** Inputs and Leave War, both. **State:** First make one recognisable saved input edit, then open and dismiss a question without confirming it. **Press → expected:** Close safely and press Undo → it reverses that earlier edit, not a phantom deletion or cancellation; Redo restores it. Separately, dismiss a posting question and press “Undo post out” → only this deliberate action removes the saved posting. Reopen and reload the records → outside dismissal has left no saved change. Repeat after a genuinely confirmed input deletion → Undo restores the correct input and all its people.

**Most likely misses, ranked—not confirmed faults:**

1. **Second-finger leakage — 43–44.** A second touch can arrive after the question disappears but before the first gesture finishes, allowing a chip or close button to act.
2. **Two questions interfering — 48.** A press inside one card is outside another; cancellation must not swallow the intended answer or expose a destructive action underneath.
3. **The question in another window — 29, 36.** The visible question, edited input and clicked control belong to different windows. Dismissing it could also close or raise the wrong window.
4. **View only counted as nobody — 10.** The group can look empty while its only matching person is inside a folded View only section; those ticks must stay.
5. **Existing posting date cancellation — 19–20.** Cancelling a new posting keeps its draft choices; cancelling a proposed change to an existing posting restores its saved outcome or date.
6. **Keyboard immediately after dismissal — 46.** Protection against the remainder of a pointer press must not also swallow a genuine Enter or Space.
7. **Scroll, long press and interrupted gestures — 39–45.** These do not always finish like a simple tap; the next press must remain usable without a delayed action leaking through.
8. **Search clearing and filter clearing in the wrong order — 7–9, 14–15.** The decision must use the destination group with search removed, while preserving ticks whenever even one person survives.

Rulings: none this session.