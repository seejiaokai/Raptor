> A fresh Opus, high, blind (chat 538, 23 Dec 26), whole as handed back.

# Scenario list for the [INTIME-GLUED-TIME] redesign (blind designer, read only)

I opened no report, evidence sheet, `*-reads.md`, `*-walk.md` or sealed file. All claims come from reading the code in `D:/raptor-work/538/scen-astra`. Nothing was run.

**Words used below**
- "The rule" is the new one: the press keeps the caret; the click saves and leaves the box; then the control acts.
- The rule reaches only a `button`, a `role="button"` and a `role="menuitem"`.
- "Changed box" means words typed and not yet left.

## 1. THE DOORS

### A. Covered by the rule
| Where | Controls |
|---|---|
| Day head, both pages | "N pending" / "N new" / "N changes", ⓘ, Publish day, Publish ALn, Unpublish (two taps where its OIL is spent), Templates, the plans button |
| Week's day head only | day name (crew panel), date (opens the board) |
| Look-back bar | Back to live copy, Switch to this plan, Load onto working copy, its "Discard…" confirm, Keep |
| Sign strip | Clear; the count line "N items missing a time" (week only); a sign-off pill **only while locked for a missing time** |
| Wave head | Traffic, + In-time, Auto sort, + Line, ✕ Wave |
| In-time lines | each ✕ |
| Rows, board | CX, red box, ✕, + aircraft, info only, + Row / + Item / + Note / AMT block, + Block, + Wave, block ✕ |
| Rows, both pages | C (stores), MAIN/SPARE, Flies, input edit, Accept / Reject / Undo, LATE chip, note public / private |
| Warning lists | each ✕ and flag-again, "create the period", the step-back button |
| Board top bar | calendar, day and week chips (tap), ‹ ›, highlighter, ⋯ and its items, Templates, OIL Earn, Sort all, History, Insights, ✓ Done |
| App top bar | page names, changes clock, Sync, bell (being mended), Logout, role chip, week chips, export, print, crew rail, ‹ › panning |
| Windows over the page | changes window (tabs, days, lines, Hide, ✕), ALL AVAIL, Traffic, day details, question cards, notes with a button |

### B. Left alone on purpose
- Undo and Redo leave the box their own way.
- The Blue/Red question keeps the caret.
- An In-time line's grip, a wave's grip and a section's grip leave the box at the press.

### C. NOT covered. I think these were missed, or were never chosen in the open
1. **The four sign-off lists and the board's wave-title list (native lists).** A mouse press takes the caret at once. The box saves and the redraw can replace the list as it opens. The project's own "loose controls" test skips every `select`, so it does not name them.
2. **A locked sign-off pill, pressed with the LAST missing time still in the box.** The rule reaches it. The save removes the lock, but the handler is still the lock's own. By reading, the time is saved, no list opens and nothing is said. The first press looks dead.
3. **A warning's own words (the line, not its ✕), on both lists.** They are plain boxes. The loose-controls test skips them because they hold a button. They still carry a place in the list, not the warning's key.
4. Also outside, but named in that test's list: the day's warning strip, the fold headings of Available crew and Personal Inputs, a store's chip ("Remove…"), pucks, seats and empty seats, and the board's checks heading on a phone.
5. Outside and **not** in that list: a warning line inside day details, the count on an ALL AVAIL puck, the next-week peek day, and the "No OIL earned" switch.
6. **Presses that act without a click:** the board's day dots slid along, a drag of a puck or a crew name, a swipe of the week, window title bars, and the side panel's two grips.
7. **Natively greyed buttons** (Undo with nothing to undo, Publish with names missing). The browser may send no press at all, so the caret's fate is unknown.

## 2. SCENARIOS, WORST FIRST

**How to run them**
- Demo week of 13 Jul. Monday wave 1 has VL and RU.
- For In-time cases, first remove that wave's other lines, or the earliest-time rule (D506) hides the result.
- Sizes: phone 390 wide in WebKit and Chromium, desktop 1536.
- After each scenario: what is on screen, what is saved, Undo, Redo, then a reload.

**S1. Publish pressed with the caret in a line, on a published day with a change waiting.**
- Setup: publish Monday. Change VL's mission. Sign all four. Put the caret in VL's In-time line and type `VL IN TIME 0930`.
- Action: one tap on Publish AL1. Phone with the keys up, then mouse. Week, then board. Repeat with Publish day on a day never published.
- EXPECTED: the line is saved. The four names fall, because the day changed after signing. Nothing goes out. A note asks for the sign-offs. View-only still shows the Original. Sign again and publish: AL1 holds 09:30. (Signing contract in `publish.ts signShown`; [INTIME-CARET-PUBLISH].)
- Control: the caret in the line with nothing typed. One tap publishes.
- WRONG: AL1 goes out with the old time; the typed line appears as waiting after AL1; two presses needed.

**S2. An unreadable time, then Publish.**
- Setup: as S1, signed, one change waiting. Type take-off `2560`.
- Action: press Publish AL1. Then the same with `VL IN TIME 2590` in the line.
- RECORD for the take-off: by reading, the bad time is put back and the day may go out with the old take-off. Does anything tell him?
- EXPECTED for the line: kept as typed with the red note, names fallen, nothing out (D4317 reading).
- WRONG: a published record he believes has his new time.

**S3. The last missing time, then straight to signing.**
- Setup: "+ Line" on the board; fill all but the landing. The day says "1 item missing a time".
- Action: type the landing and, caret still in it, press a sign-off pill once. Repeat on the week, and with a finger. Also press the count line and the greyed Publish.
- EXPECTED: the landing is saved and the lock goes. RECORD whether one press opens the names.
- WRONG against the promise ("then the button acts, once"): the pill does nothing and says nothing.

**S4. A native list pressed after a changed box.**
- Setup: a day with one name already signed. Change a take-off (week and board), then a duty name.
- Action: one mouse press on another sign-off list and pick a name. On the board, one press on the wave-title list and pick a title. Hold the press half a second as well as quickly.
- EXPECTED: the box is saved, the list stays open, and the pick is written to the right day and wave (D550; two pages must agree).
- WRONG: the list flashes shut; the pick is lost; a name signed before the save stands over a changed day.

**S5. Another day or week reached with a line half typed.**
- Setup: board, Monday. `VL IN TIME 0900` typed, caret in it.
- Action, each from fresh: tap Tuesday's dot; **slide along the dots**; press › past Sunday; press the week chip; calendar button then a date in another week; close with ✓ Done; a page name. Phone and desktop.
- EXPECTED: 09:00 stands on 13 Jul's Monday only. The other day's or week's lines are untouched. Go back and look at both.
- The dots' slide is the known leftover [INTIME-WEEK-STEP-CARET]. RECORD it apart.
- WRONG: 20 Jul's first line reads VL 09:00. Also wrong: a chip tap in WebKit that does nothing.

**S6. Another window half way through (promise 6).**
- (a) One finished line, go to another window, come back, add Shift+Enter `RU IN TIME 1000`, then leave the box.
- (b) `VL IN TIME 0900`, Shift+Enter, `RU IN TIME `, go away 30 seconds, return, type `1000`.
- (c) Clear the line, go away, return, type.
- (d) Return by clicking **straight into another text box**.
- (e) Return by clicking straight on "+ Line".
- (f) While away, change the same day in a second tab.
- Use a real second window, not a scripted event. Then repeat (a) with a take-off, a remark and a day note.
- EXPECTED: words and caret as left. (a) is saved meanwhile; (b) and (c) are not. Afterwards two lines, each once (D4318). In (d) and (e) nothing typed is lost.
- RECORD (f).
- WRONG: `VL … RU` on one line; the caret at the start; words gone in (d); a line saved twice.

**S7. Warnings: two quick presses, and the words themselves.**
- Setup: a day with at least four warnings, on the board and on the week. Type an in-time that removes the first warning, caret in the box.
- Action: (a) ✕ on the third. (b) From fresh, ✕ on the second then the third within 300 ms. (c) ✕ on the very warning the typing cures. (d) ✕ on one whose words the typing changes. (e) Press the **words** of the third.
- EXPECTED: (a) and (b) exactly those pressed are struck out. (c) and (d) "That warning is no longer raised on this day" and nothing hidden (D469). A second scheduler sees the same ones struck. Their pucks carry no flag; the others still do.
- RECORD (e): does one press go to the right man, another man, or nothing?
- WRONG: a different warning struck, for everyone.

**S8. Deleting with the caret in the box.**
- (a) Two lines typed in one box, then its own ✕.
- (b) Three lines typed, its own ✕.
- (c) Clear line 1, press line 2's ✕.
- (d) Two lines typed in line 1, press line 2's ✕.
- (e) Two ✕s within 300 ms, the page slowed.
- (f) ✕ Wave on wave 1 with the caret in wave 2's line, and in its own.
- (g) Two quick ✕ Wave presses at the same spot.
- EXPECTED: (a) and (b) only the first goes; one Undo brings it back, the rest staying (D4404). (c) to (e) only the lines pressed. (f) wave 2 keeps its typed words.
- RECORD (g): the next wave may slide under the finger.
- WRONG: a line nobody pressed is gone; wave 1's words in wave 2.

**S9. The press itself.**
- Setup: a changed mission box, then a changed remark. Buttons: ✕ Wave, + Line, CX, Publish.
- Action: hold 2 seconds then lift on the button. Press and slide off. Press, slide off, slide back. Press with Escape while held. Right button. Double click on "+ Line". Finger long press; finger that starts on a button and scrolls.
- EXPECTED: held is one act. Slid off means nothing saved, the caret still there (host's reading, being put to him), and leaving the box later saves once. Right button does nothing.
- RECORD the double click: two lines or one.
- WRONG: anything saved before the lift; an act after a slide-off.

**S10. Pastes, from the real programs where possible.**
- Sources:
  - Excel, two rows by two columns (`VL IN TIME` | `9:00`, `RU IN TIME` | `10:00`), one cell coloured.
  - Excel, one cell with a line break inside; the same cell with a neighbour.
  - Word, a two-row table, a bulleted list, and a time with one figure in red.
  - WhatsApp, two messages copied with their stamps.
  - Notes, two lines with a blank between.
  - Two lines copied off View-only Sched.
- Where: into an empty line; over a selected line; into the middle of `VL IN TIME | WX`. Ctrl+V, the right-click menu, and the phone's Paste.
- EXPECTED: each row a line, cells a space apart, no colour, no ✕ brought along (D4318). The browser's own undo takes the whole paste back before leaving. After leaving, one app Undo takes back the split.
- RECORD: the WhatsApp stamp's time winning (D501, first time counts), and Excel's `2:30 PM` read as 02:30.
- Also paste coloured text into a remark and a day note. RECORD; these are not in the promise.
- WRONG: a time cut in two; quote marks left from Excel; words lost at the join.

**S11. The time, and everyone who reads it.**
- Type and leave each, noting the reading before and after leaving:
  - `VL IN TIME0900`, `0900IN TIME`, `VL IN TIME 0900 BRIEF 1020`.
  - `WAVE 1:0900`.
  - `BRIEF 1020` under VL's line.
  - `VL IN TIME` over `0900`.
  - `RU IN TIME 10:0` under, above and alone.
  - `BRIEF 10:2` under VL's line.
  - `RU IN TIME` over `10:0`.
- EXPECTED: same time before and after leaving; the splits and notes of D4317, D4318, D4319, D4353, D4405.
- Then for `VL 0900 / RU 1000` compare every reader: crew-rest warnings, the long day, "(prev day)" beside the wave, OIL on a weekend day, day details, Insights, View-only, the next-week peek, the changes window, print and export.
- WRONG: two surfaces with different times; RU counted at VL's time with no note; a visit that types nothing makes "1 pending" on a published day (D98).

**S12. Menus and cards stand at their button.**
- Setup: change a take-off so that a warning comes or goes above the button. Then, in turn, a remark, a duty name and stores text.
- Action: one press each on C (stores), + Block, + Wave, Templates, the plans button, CX, and an input's name while another input's window is open and unsaved. Then scroll with the menu open. Pick an item each time.
- EXPECTED: opens on one press, beside its button, follows it, and acts on that row (D1628; `ui-contracts.md`). Stores typed and then a chip chosen in C: both kept.
- WRONG: the menu in the corner; it closes at once; the typed stores text lost.

**S13. "+ In-time", and the phone's keys.**
- Setup: phone, board. Change VL's line from 07:00 to 06:00, keys up, caret in it.
- Action: "+ In-time". Type in the new line. "+ In-time" again. Then ✕. Then "+ Line" from a box low on the screen.
- EXPECTED: 06:00 saved; the new line copies 06:00, not 07:00 ([INTIME-ADD-CARET]); the caret in the board's new line. Nothing jumps, even for one frame (D1048, D1081, D1412).
- RECORD whether the keys stay up or need one more tap. Only his iPhone settles this.
- WRONG: the caret in the week behind the board; the board out of place for a frame.

**S14. The changes window open over the page.**
- Setup: published Monday, two changes waiting, window on "To go out".
- Action: (a) type a new take-off, then press a **different** waiting line. (b) Type a waiting mission back to its published value, then press that same line. (c) Press Hide, a tab, a day and ✕ with a changed box. (d) Drag the window by its bar with a changed box.
- EXPECTED: (a) saved, and the page goes to the pressed change with the window open (D99, D167). (b) saved, and the list and the count drop by one (D98).
- RECORD where (b) lands.
- WRONG: it jumps to another change; the count and the list disagree.

**S15. Plans, templates and look-backs with words half typed.**
- (a) Line half typed, plans button, "+ Alt Plan". (b) The same, then pick another plan. (c) Templates, apply one. (d) Published day, look back at the Original, Load, confirm. (e) Unpublish.
- EXPECTED: (a) the words are in the plan they were typed in and in its copy. (b) They stay in the plan left. (c) and (d) one Undo brings the typed words back. (e) They stay on the working copy.
- WRONG: words written into the plan just opened.

**S16. Undo and Redo as doors, and the Blue/Red question.**
- (a) First edit of the session, caret in the box: press the greyed Undo. RECORD the caret and the save.
- (b) One earlier change, a second box typed, one press of Undo. EXPECTED: the typed words are saved as their own change, then that change is undone (`ui-contracts.md`, Undo under a caret).
- (c) Two lines in one box, press "+ Line", then Undo twice. EXPECTED: the line first, then the split as one step (D4318).
- (d) Type `DS` in a remark and press "+ Line". EXPECTED: the line is added and the question appears for that formation. Answer it with the caret in another changed box: the caret stays (D535).
- (e) Another admin changed the same line since. Undo refuses and says who (D148).

**S17. Inputs' rows, and presses that are not buttons.**
- (a) On a Ground row made from an input, type a new start that moves the row up the list. Then press ✕, CX or edit on **another** row, and again quickly.
- (b) Type in a Personal Inputs remark, then Accept or Reject the next one.
- (c) With a changed box, press a fold heading, a store's chip, a puck, an empty seat and a crew name.
- (d) Drag a puck, then a section, then an In-time line by its grip, by mouse and by a held finger.
- EXPECTED: (a) and (b) the row pressed. (d) lands where dropped, the typed words saved once in their own place (D593, D594).
- RECORD (c): one press or two.
- WRONG: the wrong row removed; a drag dropped in silence.

**S18. The second person, and leaving altogether.**
- (a) Changed line, press Logout. Sign in as a member. EXPECTED: published times on View-only and nothing waiting on the issued face.
- (b) Sign in as another admin. EXPECTED: the typed line is there, in the first man's name in the change history. Undo does not take it back (D148).
- (c) Changed line, reload with no press. RECORD what is lost.
- (d) A man moved to another squadron at midnight with a line half typed, window away and back. EXPECTED: "This change could not be saved." and nothing written into the new squadron's day.
- (e) The role chip pressed with a changed box. EXPECTED: saved first.

## 3. THE PLAIN-USER ROUND (D1557; phone and desktop, a picture after each step)
1. Open Edit Schedule. Open Monday's board by its date. ✓ Done. Open it again.
2. Build a wave: + Wave, + Line, callsign, mission, R, B, take-off, landing, two seats, a remark, stores by C and by typing.
3. "+ In-time". Type VL and RU on two lines. Drag their order. Auto sort. Sort all and its question. Remove one.
4. + Block, a duty name from its list and one typed. A programme item. A sim row and an AMT block. A Ground item. A day note, made public and back.
5. Accept one input, reject one, open one, close it.
6. Open and close: ⋯, the highlighter, search, calendar, Insights, History, changes window (Hide and back), Traffic, ALL AVAIL, day details, crew panel, Personal Inputs fold, checks panel, OIL Earn.
7. Read the warnings, press one, hide one, flag it again.
8. Sign four, publish. Change one time, see "1 pending", open it, press it, sign, publish AL1.
9. Unpublish and publish again. Look back at the Original and return.
10. Look at the result on View-only, the next-week peek, Inputs, the bell, the person's window and a print picture. Reload.

## 4. WHAT A TEST MAY CARRY
- **The grammar's many spellings** (letter case, dash, hard space, H or L, joins of three or more). Pure reading; the screen shows only the result. Walk the ones in S11.
- **"Saving never changes the time" and "a visit writes nothing"** over many random lines. No walker can cover them.
- **Each remaining button × each kind of box**, once one of each kind has been walked. All use one door. It must be a real-browser test: jsdom cannot show the order of save, redraw and act.
- **The list of controls the rule does not reach**, once it also counts `select`s and lines that hold a button (door C1, C3).
- **The midnight move**, by a clock set in the test, once S18(d) is seen.
- **Paste shapes after their real clipboard text has been captured once.** The capture itself must be walked.
- **Not for a test alone:** S1, S3, S4, S6, S9, S12, S13. They turn on real focus, native lists, real windows or the phone's keys.

## 5. NOT CHECKED
- Nothing was run. Doors C1 to C3 are from reading only; each needs reproducing before it counts.
- What a browser does with a press on a truly greyed button.
- Whether the typed `2560` raises any note on either page.
- iPhone Safari itself: the keys, the paste menu, app switching.
- The Leave War, Tracker, Inputs and Quals pages, beyond the top bar's page names.
- The full lesson texts of §7.11; I read only their one-line list in the checklist.
- I read long files in parts, not whole: `board.ts`, `html.ts`, `interactions.ts`, and the first part of the design. The door table is drawn from their click addresses and may miss a rare one.
