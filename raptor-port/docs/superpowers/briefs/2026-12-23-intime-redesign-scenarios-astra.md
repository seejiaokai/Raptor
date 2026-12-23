> Astra 6.3, high, blind (chat 538, 23 Dec 26), whole as handed back. The brief: `D:/raptor-work/538/brief-scenarios.md`.

# Walk design for [INTIME-GLUED-TIME]

**Start with Publish AL in the desktop Amendments panel.** It is a separate way to publish. A mistake there could issue a day before the last edit has been signed.

The next highest risks are acting on the wrong warning, deleting the wrong line, and saving into another squadron's day.

I found several controls outside the new press handling. I have marked them **Check** below. These are findings from reading the change. The walk must establish which fail in use.

## 1. The doors

### What counts as a successful press

For an ordinary button, on either page, the order should be the same.

1. Press and hold. The caret stays put. Nothing is saved.
2. Release on the button. The box saves and loses the caret.
3. The button acts once on the thing it stood beside.
4. Any menu or question card appears beside its button, allowing for the space available on screen.
5. The result survives leaving the page and coming back.

The new handling covers ordinary buttons and controls identified to the browser as buttons or menu choices. It includes their pictures, lettering and arrows. It applies across the page, including a window already open over it.

The source is the interface contract, lines 1010–1026, and the final two sections of the redesign.

**Covered** below means the new handling reaches the control. It does not prove that the control still chooses the right item after saving.

**Check** means I found a separate route, or a way of identifying the item that could become wrong after saving.

**Separate** means the control deliberately has another way of working.

### Approval, amendments and published copies

| Where | What to press and look for | Coverage |
|---|---|---|
| Desktop week, Amendments panel | The separate **Publish AL** beside each waiting day. Check its disabled state too. | Covered. Test independently of the day header. |
| Week day header and Board approval area | Publish day, Publish AL, Unpublish, and the second withdrawal press where required. | Covered. Check the day and signatures again after the save. |
| Both approval areas | Missing-time count, its route through the missing boxes, and the guarded signing control. | Covered where pressable. **Check** the last missing time being filled by that very save. |
| Both approval areas | CUR CK, SKED CK, PLANNED BY, APPROVED BY, Clear. | Clear covered. **Check** all four name selectors. They use the browser's own selection control. |
| Both day headers | **i**, day details, numbered change, new and pending buttons. | Covered. Check the day opens correctly after a count changes. |
| Day details | Approval information, versions, advisory entries, Close and ✕. | Buttons covered. **Check** advisory jumps after the warning list changes. |
| Week and Board | Plan selector, live plan, other plans, original issue, each AL, + Alt Plan, pencil and Manage plans. | Covered. Check both copies retain the right words. |
| Plan management | Plan tabs, rename, select, delete, confirmation, Done and ✕. | Buttons covered. Name entry has its own focus. |
| Looking at another version | Back to live copy, Switch to this plan where offered, Load onto working copy, Discard edits & load and Keep editing. | Covered. The version being looked at must stay read-only. |
| Week day header, Board bar and phone's This day menu | Templates, saved templates, Save this day, Manage templates. | Covered. Applying a template to a published day remains unavailable. |

### Windows that can remain over the schedule

| Where | What to press and look for | Coverage |
|---|---|---|
| Changes window | Clock, Week, individual day, New to you, All changes, To go out, Item, Who, group folds, individual entries and their separate jump choices. | Buttons covered. **Check** the identity of an entry when saving changes the list. |
| Changes window | Mark all as seen, phone Hide and Show, ✕ when expanded and reduced, clock again. | Covered. Moving and resizing are separate gestures. |
| Schedule entries | Gold change marks and their information. | **Check.** These marks have their own route. Compare with opening the same change through the window. |
| Availability window | Who's available, Who earns OIL, a person, their reason, Close and ✕. | Buttons covered. **Check** the ALL and ALL AVAIL counts that open it. |
| OIL on a qualifying Board day | Earn OIL on desktop or through This day, Done, No OIL earned, people and their answers. | Opening and ending the mode covered. The schedule becomes read-only in that mode. |
| OIL questions and reminder | Answer OIL, OK, Yes, No, the all-day answers, Back, Save, Later and ✕ where offered. | Buttons covered. Check the answer remains attached to the right day and person. |
| Other notices | Set as default, Not now, Retry after a failed save, and the optional timing display, Copy all and ✕. | Covered when present. Check that dismissing one notice does not dismiss another. |

A window that takes over the whole page normally ends the schedule edit when it opens. Its inner controls still need an ordinary working check. Do not manufacture a second schedule caret behind it.

The Changes window is especially important because the user **can** work on the schedule while it stays open.

### Warnings and people

| Where | What to press and look for | Coverage |
|---|---|---|
| Week warning list and Board warning panel | Each warning's ✕ and its Reset arrow. Include the little picture inside the arrow. | Covered. The change now identifies the warning itself. |
| Both warning lists | Warning words, names, the line around them, a previous-day or next-day connection, and “Breaks…” links. | **Check.** The ordinary warning jump still uses its position in the list in places. The ✕ has stronger protection. |
| Warning headers | Issue count, No issues, expand and close on the week and phone Board. | **Check.** Separate clickable headings. The desktop Board has its own standing list. |
| Warning actions | Create period, Clear focus, Back to the person's issues. | Covered where offered. Check Create period still refers to the intended person and period. |
| Crew and programme | Person, flagged puck, placeholder, empty seat, add seat, replacement, selected person and disarm ✕. | **Check** the pucks, seats and ordinary clickable cells. The disarm button is covered. |
| Crew tools | Search, clear search, crew-date controls, arrows, available-crew fold, phone AIRCREW and PLAN handle. | Buttons covered. **Check** the handles, folds, search field and row presses. |
| Crew movement | Drag a person, move between seats, right-click a filled seat, or use the phone equivalent. | Separate. These must retain their existing placement and clearing behaviour. |

### Flying waves and In-time lines

| Where | What to press and look for | Coverage |
|---|---|---|
| Week and Board, ordinary flying waves | Traffic, + In-time and each individual line's ✕. Include empty, night and cancelled flying waves. | Covered. Check the first line, middle line, last line and adding again after removing the last. |
| Traffic | Add, remove, edit and Done, then reopen. | Buttons covered. Check the intended wave. |
| Board flying waves | + Wave, Flying wave, SC, AVALON, BB, saved wave templates, gear and Manage hidden choices. | Covered. Check the menu stays beside + Wave. |
| Board wave header | Wave type or name selector, Auto sort, + Line and ✕ Wave. | Buttons covered. **Check** the ordinary selector. |
| Board aircraft | + aircraft, CX, red flag, ✕, + Note and note ✕. | Covered. Check the formation and aircraft, especially on repeated rows. |
| Both pages, aircraft stores | C, each store choice, pencil, rename, add, move up, move down, delete and Done. | Buttons covered. **Check** removing a fitted store through its existing chip. |
| Standalone waves | MAIN, SPARE and FLIES where selectable. | Covered. The automatic FLIES mark is not a second switch. SC's own In-time box is a separate writer. |
| Board In-time lines | Six-dot grips, including a grip beside a box that is about to split. | Separate. The box is left on the press. The grip must follow its line. |
| Both pages | Section and whole-wave grips. Board aircraft and programme-row grips too. | Separate. Check the item being moved after the save. |

There should be no ordinary flying-wave **+ In-time** on a newly added SC, AVALON or BB. The week should not acquire In-time line grips. D594 settles that distinction.

### Duties, programmes, inputs and notes

| Where | What to press and look for | Coverage |
|---|---|---|
| Board Common and Ground programmes | + Item, Auto sort, CX, Info only, red flag and ✕. | Covered. Check both programmes independently. |
| Board Duties | + Block, saved block, Empty block, pencil, + Row, Auto sort, ✕ Block, row CX, flag and ✕. | Covered. Check the selected block and row. |
| Duty role | Open role field, type a role, choose a suggested role. | **Check** opening the field itself. The suggested choices are buttons. |
| Board AMT and OFT | + Block where offered, brief and debrief entries, + Row, Auto sort, CX, flag and remove. | Covered for buttons. Check the new entry opens in the right section. |
| Personal Inputs, both pages | Input label or card, LATE, Accept, Ground, Unavail, Common, Reject and taking an accepted entry back out. Include a row belonging to another day. | Buttons covered. **Check** the section fold and the identity of a row that changes position. |
| Board input additions | + Inputs under Ground, + Add under Unavailable and SANS. | Covered. Check which person, day and kind the window offers. |
| Input window | Person, type, dates, times, group choices, Document, add or remove document, Save, Delete, Keep, confirmation and ✕. | Buttons covered. The fields and file chooser have their own focus. |
| Document viewer | Open the chip, previous and next where present, Close and ✕. | Covered. Close must leave the input window open. D1557. |
| Section notes | Make public and On view-only for each section that offers them. | Covered. Check the right note appears and disappears for the reader. |
| Cancellation and template windows | Quick reasons, edit reasons, add, reorder, remove, reset, Cancel, Save reason, Un-cancel, template kind, visibility, rows, arrows, delete, Done and ✕. | Buttons covered. Check every exit separately. |
| Mission-role question | Blue, Red, Later, and reopening or changing the answer. | Separate. The question must preserve the schedule caret. |

### Moving around and leaving the page

| Where | What to press and look for | Coverage |
|---|---|---|
| Desktop week | Week choices, previous and next week, bottom arrows and Jump to date. | Buttons covered. **Check** the scrollbar and the clickable next-week preview. |
| Week day | Day name and date that open the Board. | Covered where identified as buttons. Check the lettering itself and the space around it. |
| Board desktop | Monday through Sunday, previous and next week, calendar and Done. | Buttons covered. **Check** dragging or scrubbing across the day strip. |
| Board phone | Previous and next day, including Sunday to Monday, This day, More, Done. | Buttons covered. **Check** any separate day-strip gesture. |
| Calendar | Previous and next month, month and year choices, Today, date and ✕. | Buttons covered. Check the destination after a changed box. |
| Both pages | Highlight, CAT A/B/C/D/OCU, Type SANS/Ins/FL/SUP, Quals SXO/SC D/SC N/DAAR/NAAR/TF, search and clearing filters. | Buttons covered. Search entry and any ordinary clickable labels need checking. |
| Page tools | Insights, Sort all and its confirmation or Cancel, phone More, Phone and Desktop layouts, Show all and Legend. | Buttons covered. **Check** the Legend heading. |
| Week output | CSV and PDF or print. | Covered. Check that a real download or print window still opens. |
| Main navigation | Edit Schedule, View-only Sched, Inputs, Quals, Logic, Leave War, Tracker, Help, Admin and the phone navigation drawer. | Covered for buttons. **Check** any ordinary links and outside-click dismissal. |
| Account and status | Sync, notifications, individual notification, Mark all read, account or role switch where available, sign out. | Covered for buttons. Check that leaving does not save under the next identity. |
| Undo and Redo | Both the buttons and keyboard shortcuts. | Separate. They leave the box themselves. |

### The boxes from which to try those doors

The walk must start from more than an In-time line.

- **Week:** In-time, wave title, callsign, mission, remark, take-off, landing, rally, brief, area and its time, stores, day note, section note, programme heading, duty name, duty time and editable programme or simulator entries.
- **Board:** In-time, ordinary time boxes, repeated aircraft entries, remarks that grow taller, area and its time, stores, duty block and role, ground and common items, AMT, OFT and standalone timings.
- **Both:** A Personal Input's editable start, end and remarks. These take a different route from flight entries.

For every family of buttons in the tables, rotate through **a take-off, a remark, a day note and a duty name** wherever available. Use the In-time box as an additional starting point. Include one unchanged box.

A search field, a template name and an input window's own fields are separate controls. Do not count a successful edit there as proof of the schedule-box promise.

## 2. Ranked scenarios

### How to run each one

Use a scheduler with permission to edit. Make fresh, recognisably different entries through the app. Give neighbouring waves, people and rows unmistakable names.

Use these three presses throughout.

- **M** — real desktop mouse. Hold for two seconds. Inspect the page before releasing. Repeat with an ordinary quick click. Use Chromium and WebKit.
- **T** — phone touch in Chromium and WebKit at about 390 pixels wide. Tap for about 80 milliseconds. Repeat with a 300-millisecond press where it will not invoke a browser menu.
- **I** — real iPhone Safari with the keyboard up. Tap normally. Record the screen through opening and closing the keyboard.

Also use the phone's Desktop layout. A phone-sized desktop browser alone is insufficient.

For each edit that can be undone, check the result, **Undo**, then **Redo**. Repeat the setup separately and reload after the original action, after Undo and after Redo. Reloading clears the undo list. Check both schedule pages at each stop. Check the issued copy separately where relevant.

When a press both saves and performs a second edit, account for each change in reverse order. Do not assume they form one Undo step unless the ruling says so.

Keep the first frame after release as well as the settled result. Do not scroll, tap twice or repair the page before recording a failure.

---

### 1. Publish AL from the separate Amendments panel

**Setup.** Publish Monday. Make a change. Sign the waiting amendment. Give Tuesday a different waiting amendment too. On Monday, change an In-time line without leaving it.

**Action.** M on Monday's Publish AL in the desktop Amendments panel. Repeat from a changed duty name.

**EXPECTED — D103, D98, D99, D2618.** The second edit saves first. A change requiring fresh signatures prevents publication. Monday remains pending. Tuesday is untouched. Sign again and publish once. The reader gets both changes together.

Repeat by putting the last change back exactly as published. No unnecessary amendment should remain.

**Wrong if** either day publishes the old words, the wrong day changes, stale signatures suffice, or a second amendment appears.

### 2. Publish with the caret still in the line

**Setup.** Prepare a complete unsigned day, sign it, then change `VL IN TIME0900` to `VL IN TIME1000` without leaving the line.

**Action.** M and T on Publish day in the week and Board. Repeat on Publish AL in both headers. Repeat with an unchanged line.

Then clear a landing and press Publish. Finally fill the last missing landing and press the missing-time control.

**EXPECTED — D103, D509, D2612.** The changed day cannot go out on the old signatures. An unchanged signed day publishes once. A missing end blocks publication. A timing-order warning alone does not.

**RECORD** what the last missing-time control does when that save removes the gap.

**Wrong if** publication gets ahead of saving, an incomplete day goes out, or the old gap sends the user to another row.

### 3. The Changes window points at an entry that moves

**Setup.** Publish a day. Change two separate aircraft and a duty. Open To go out. Leave the window over the schedule. Move and resize it. Choose a later entry as the target.

**Action.** Change an earlier take-off so it adds, removes or reorders the entries above the target. M directly on the target in the still-open window. Repeat with T, Item, Who and a grouped entry's individual choices.

**EXPECTED — D99, D167.** The intended entry is brought into view. The new edit is included. The desktop window remains open. On the phone it reduces as designed. Its Show control brings it back.

**Wrong if** it jumps to the neighbour, closes unexpectedly, loses the edit or requires another press.

### 4. The scheduler changes squadron while away

**Setup.** Use the normal posting and account controls to arrange a change of squadron. Put deliberately different schedules on the same date in both squadrons.

**Action.** Immediately before the move, leave the app with one finished line, two lines, or a completely cleared line. Return after the change. Type another character. M or T on another box, then repeat with a line's ✕.

**EXPECTED — final redesign, switched-window section.** A finished line may have saved in the old squadron. An unfinished split or cleared line must never be written into the new squadron. An unsafe save is refused. Inspect both days under the proper accounts.

**Wrong if** the old words, a deletion or the following action changes an unrelated entry in the new squadron.

If the account change cannot be arranged through the available controls, mark this case outstanding. Carry the exact midnight change in a controlled test.

### 5. Switch plans, copy the day or restore an issue

**Setup.** Give Monday a live plan, an alternate plan and a published version. Give each a different In-time. Prepare Tuesday as a separate template destination.

**Action.** M and T from a changed line on the plan selector. Try switching, + Alt Plan, previewing the original, returning to live, and loading an issued copy. Try both confirmation choices. Save a day template after a changed remark. Apply it to Tuesday.

**EXPECTED — plan and template contracts, D98.** Switching stows the correct edited plan. A new copy starts with the saved words. A preview is frozen. Keep editing preserves the work. Loading discards only what was confirmed. A day template carries the day's lines. A newly added wave template starts without inherited day lines.

**Wrong if** plans exchange words, the wrong version loads, or an unconfirmed change disappears.

### 6. Hide the warning that was actually pressed

**Setup.** Create several independent warnings on one day. Include a brief at 08:45 with an In-time at 09:00 and a separate clash involving another person. Establish which edit removes the first warning.

**Action.** With that correction still in the box, M and T on the later warning's ✕. Repeat on the warning being removed itself. Repeat with a warning whose wording changes but whose underlying clash remains. Use the Reset arrow too.

**EXPECTED — D469.** Only the selected warning is hidden. Its line stays dark and struck through. Its own flags disappear. Its count falls by one. Other flags survive. A vanished warning says **“That warning is no longer raised on this day”**.

Hide the last warning. Open No issues. Restore it. Check another scheduler after reload. On a published day, check the issued copy before and after the AL.

**Wrong if** a neighbour disappears, a different clash is hidden, or a vanished warning silently hides something else.

### 7. Jump to the same warning through its other doors

**Setup.** Reuse the warning arrangements from 6. Include a previous-day rest problem and two problems involving the same person.

**Action.** M and T on the warning words instead of ✕. Repeat through the person's flag, “Breaks…”, day details and Create period where present. Remove an earlier warning with the pending edit each time.

**EXPECTED — agreement with the warning's ✕ and the named person or item.** The warning that was pressed leads to its own cause. A period is created only for its intended person and date.

**RECORD** the response when a jump target has disappeared.

**Wrong if** a surviving warning opens a different person, box, day or period. This is my strongest suspected missed route.

### 8. Change day or week without leaving the box first

**Setup.** Put different lines on Sunday, the following Monday and the same weekday next week.

**Action.** Change a take-off, then an In-time and a Personal Input. Use M and T on the week date, Board day chips, phone arrows across the week boundary, desktop week arrows, calendar and next-week preview. Repeat by dragging across the day strip and swiping the week.

**EXPECTED — press contract and the two day views.** Save on the day being left. Open exactly the chosen destination. The phone arrows cross Sunday and Monday. Desktop week arrows retain the weekday.

The week preview need not display an In-time line. Open the day to inspect it.

**Wrong if** the destination inherits the edit, the Board briefly closes and loses the action, or only the second attempt moves.

### 9. Two quick ✕ presses after splitting or clearing a line

**Setup.** Create three lines labelled VL, RU and AA. Add a second wave with distinct lines. Type two timed lines into the first box.

**Action.** M on that box's own ✕. Repeat on the next box's ✕. Then make two quick presses on two different visible ✕s, about 100–150 milliseconds apart, with the page slowed. Repeat with T. Repeat after emptying the first box and after editing a wave above the target.

**EXPECTED — D4404, D4318.** The box's own ✕ takes only the first of its two timed lines. The other ✕ takes the line it stood beside. A cleared line must not sacrifice its successor. Two presses account for exactly two intended actions.

**Wrong if** RU becomes AA, an unrelated wave goes, both split lines disappear, or an extra action occurs later.

### 10. Leave for another app and return halfway through typing

**Setup.** Put the caret in the middle of a line. Repeat with a selection, two timed lines in one box, and an empty box that previously had words.

**Action.** Switch away for five seconds without pressing another schedule control. Return. Type a distinctive character immediately. Switch away twice more. Finally leave through another box. Repeat on I with the app switcher.

**EXPECTED — final redesign.** The words and caret survive each return. One finished line saves while away without being rewritten on screen. Two lines or no words wait for a genuine departure. The next character goes in the original place.

Use Escape after the first return in a separate run. Compare what had already saved with what was still being typed.

**Wrong if** the caret jumps, a split happens early, a cleared line disappears early, or the next edit overwrites other words.

### 11. Add In-time on a phone with the keyboard up

**Setup.** Use a flying wave with take-off at 12:00. Set the reporting default to three hours. Try an empty wave, one with lines, a night wave and a wave containing cancelled flights.

**Action.** Edit the take-off at the foot of the Board. T and I on + In-time. Type immediately without tapping the new line. Repeat after editing an existing In-time into two lines. Repeat in the week.

**EXPECTED — press contract, D1031, D1048, D1081, D1412.** The Board's own new line has the caret. It uses the saved applicable take-off and reporting setting. With an ordinary 12:00 departure that gives 09:00. The hidden week behind the Board must not receive the typing.

Only an obscured box rises for the keyboard. It moves smoothly. Check every frame when the keys close too.

**RECORD** whether the keys reopen automatically on the iPhone.

**Wrong if** typing needs a second tap, enters the old box, uses the earlier departure, or the page jumps.

### 12. Open a menu or question beside a moving button

**Setup.** Arrange two similar waves, two duty blocks and two aircraft. Put the target near the lower edge of the screen. Start with a take-off whose save changes a warning or the height of the page.

**Action.** M, T and I on C, + Block, + Wave, Templates, plan selector and a question raised from a control. Repeat after a long remark and a duty-name change. Scroll immediately after opening + Block. Repeat on the picture inside each button.

**EXPECTED — D1628, D4346 and the redesign.** One menu or card opens beside the correct button. It follows the button after the page settles. It stays usable at an edge. Its choice changes the intended aircraft, wave, block or day.

Use a shared input's Delete question as another card check.

**Wrong if** the menu opens at the previous location, jumps to another copy of the button, closes itself or needs a second press.

### 13. A different kind of box saves before a different kind of action

**Setup.** Create two Personal Inputs for different people, a Common item, a Ground item, a duty block and a section note.

**Action.** M and T through this rotation.

| Changed box | Press |
|---|---|
| Take-off | C, + aircraft, CX, flag, Auto sort |
| Remark | Traffic, + Wave, Templates, fitted store chip |
| Day note | Make public, day details, Changes, navigation |
| Duty name | + Block, + Row, row ✕, Sort all |
| Personal Input start or end | Accept, Ground, Unavail, Common or Reject on its neighbour |
| Personal Input remark | Another person's card, LATE, input addition, document route |

Reverse the first four pairings. Include an edit that changes the displayed order of the inputs.

**EXPECTED — press contract and agreement between both pages.** The edit survives once. The selected action belongs to the person or row originally pressed. Public notes appear only where intended.

**Wrong if** a newly moved neighbour is accepted or rejected, two items are added, or any one kind of box loses its edit.

### 14. Paste Excel and Word through the real clipboard

**Setup.** In Excel make two coloured rows, each with callsign, IN TIME and time in separate cells. Include an empty cell, a wrapped cell and quoted words in later runs. In Word prepare two coloured paragraphs and a two-row table. Use VL at 0900 and RU at 1000.

**Action.** Copy from the actual applications. Paste into an empty In-time, into a selection and into the middle of existing words. Use desktop keyboard paste and phone Paste. Inspect before leaving. Undo the paste through the keyboard. Put it back and leave using M or T on Traffic.

**EXPECTED — D4318 and final paste design.** Each source row arrives as one line. Cells are separated by spaces. Colour and styling do not arrive. A wrapped cell in a multi-cell row does not invent another formation. The first and last pasted lines join the appropriate surrounding words.

After saving, VL reports at 09:00 and RU at 10:00.

**Wrong if** cells become individual lines, colours survive, the text is duplicated, or the screen and saved result disagree.

### 15. Paste WhatsApp, Notes and words copied from the schedule

**Setup.** Make the same two-message text in WhatsApp and Notes. Include a blank line, bold words, a space that will not break, `&`, `<`, and a clock touching IN TIME. Prepare an editable schedule selection too.

**Action.** Paste using the real clipboard on desktop and I. Paste with the caret inside a displayed time. Replace part of a line. Join two lines with Backspace. Try cancelling the paste, undoing the typing, and returning from another app before saving.

**EXPECTED — D4318.** Plain words arrive, with the source's actual line breaks. Literal characters remain literal. No formatting makes an extra line. Joining lines gives the same reading as typing the joined words directly.

**RECORD** a clipboard that offers no plain words, a text drop, or a selection the browser cannot copy. The final design leaves the browser's fallback available.

**Wrong if** spans become separate formations, pasted words vanish, or a paste silently changes the operative clock.

### 16. Protect the time through every way of leaving

**Setup.** Have VL and RU in one wave and VL in a different wave. Use a brief or rally that makes an incorrect reading visible. Use Shift+Enter for the line breaks below.

**Action.** Type each example. Check the reading before leaving, then leave by Tab, pressing another control, ordinary click away and switching page. Repeat on the Board. Use both paste and typing.

| Words entered | EXPECTED |
|---|---|
| `VL IN TIME0900`, `VL IN TIME09:00` | VL at 09:00 |
| `0900IN TIME`, `09:00IN TIME`, `0900HIN TIME` | 09:00 |
| `VL IN TIME 0900` then `RU IN TIME 1000` | Two separate lines at 09:00 and 10:00 |
| `VL IN TIME` then `0900` then `RU IN TIME` then `1000` | VL at 09:00 and RU at 10:00 |
| `0900` then `VL IN TIME` then `1000` then `RU IN TIME` | Check the two intended pairs survive |
| VL at 0900 then `BRIEF 1020` | Separate line. RU gets 10:20. |
| VL at 0900 then `RU IN TIME 10:0`, `09:` or `9:3` | Separate red-note line. RU does not inherit VL's instruction. |
| `IN TIME10:0`, `10:0H: RU IN TIME` | Same protection on either side |
| `RU IN TIME` then `10:0` | The unfinished instruction stands together with its red note |
| `2590`, `25:90` | Unreadable clock. Own line and red note. |
| VL at 0900 then `BRIEF 10:2` or `RATIO 2:1` | No new unfinished-IN-TIME warning |
| `VL 500 FT IN TIME0900` | The existing first reading remains 05:00 |
| `WAVE 1:0900 BRIEF 1020` | The operative 09:00 must survive saving |

Repeat the unfinished instruction above, below and alone. Include a whole-wave instruction and a valid time in the same line as an unfinished one.

**Sources — D4317, D4318, D4319, D4353, D4405, D501.**

**RECORD** the exact spacing of `WAVE 1:0900`, and the reading of `RU IN TIME 09:000`. Require stability through saving.

**Wrong if** adding a colon changes the chosen time, a red-note line joins VL, a complete line is swallowed, or one page reads a different clock.

### 17. Check everyone who uses that time

**Setup.** Make a wave with VL, RU and an unnamed third formation. Use a wave-wide time, a VL-specific time, a separate R box and two competing VL times. Give one person a preceding duty. Make another flight after midnight.

**Action.** Change times through both pages. Drag the In-time lines on the Board. Try Auto sort and Sort all separately. Start a drag while a box contains a split, then while it is cleared. Publish and amend a qualifying weekend day.

**EXPECTED — D500, D501, D503, D505, D506, D594.**

- A named formation gets its own instruction. The rest get the general one.
- The same callsign in another wave is unaffected.
- A specific rally does not cancel a general In-time.
- The earliest applicable time wins regardless of line order.
- A 23:00 report for a 01:00 departure belongs to the preceding day.
- The Board's grip moves the intended line. The week's lines have no grips.
- Sorting places the timed lines in time order. A changed order on an issued day waits for an amendment.

Compare the week header, Board previous-day mark, R and B warnings, crew-rest trace, placement warning, long-day checks, SANS, Insights hours and OIL.

For a clean OIL comparison, use one qualifying Saturday flight from 12:00 to 13:00 with the normal two-hour finish allowance. Compare a 09:00 start with 08:30 under a six-hour threshold. Check the earned result after publication and amendment.

**Wrong if** any reader uses the saved punctuation differently, sorting changes reporting, or an issued result changes before the AL.

### 18. Cancel a press, use Undo, and answer Blue or Red

**Setup.** Change a line that would create a visible warning. Enable mission-role tracking through Logic. Prepare a formation that raises the Blue or Red question.

**Action.**

- M on a destructive ✕ for two seconds. Slide onto blank space and release.
- T with a short hold, then move off the button.
- Right-click the same ✕.
- Press Escape during the hold. Repeat with the Board closed before release.
- Use Undo with an unsaved edit, then Redo. Try keyboard Undo and Redo too.
- Type a qualifying mission or remark. Answer Blue, Red and Later separately. Continue typing immediately.

**EXPECTED — press contract, D148, D550, D1011.** A right-click must not remove an In-time. A closed Board must not receive a delayed action. Escape restores the old entry. Undo and Redo follow their own order. The mission question preserves the caret.

**RECORD — M4.** The host's proposed result for sliding off is that the caret stays and nothing saves. Establish what actually happens on each device. The owner has not settled that choice.

**Wrong if** a cancelled press deletes something, a delayed click acts on a replacement row, Undo steps into another person's work, or answering the mission question loses the next character.

## 3. The plain-user round

Run this separately from the difficult cases. Use ordinary speed. Do not help the interface past a missed first press.

### A. Build tomorrow's programme

1. Open Edit Schedule. Change week. Jump to a date. Open the Board.
2. Add a flying wave. Add formations, another aircraft, crew, stores and an area.
3. Set take-off, landing, rally and brief. Type and paste In-time lines.
4. Open Traffic. Add something. Remove it. Press Done.
5. Add SC, AVALON and BB. Try the available role and flight switches.
6. Give a row a red flag. Cancel a flight. Save its reason. Restore it.
7. Add and remove a note. Sort the wave. Move a line. Sort all.
8. Close the Board. Read the result on the week. Reopen it.

### B. Fill the rest of the day

1. Add a duty from a template. Add an empty block and a role.
2. Add Common, Ground, AMT and OFT entries.
3. Put someone in and take them out. Try a placeholder and a replacement.
4. Add a Personal Input. Open its document. Press **Close**. Confirm the input window is still there.
5. Reopen the document and use ✕. Cancel the file chooser on another attempt.
6. Accept an input. Move it under Unavailable. Take it back. Reject another.
7. Change a section note. Make it public. Check View-only. Take it back.
8. Reorder a section. Try both Set as default and Not now.

### C. Find and resolve a problem

1. Open the warning list. Follow a warning to the affected person.
2. Clear the focus. Return to the person's issues.
3. Hide a warning. Open No issues if it was the last. Flag it again.
4. Open availability. Switch between both tabs. Open a person's reason. Close it.
5. Open Insights. Return to the same day.
6. On a qualifying day open OIL, answer, leave and reopen. Use Done.

### D. Issue the programme and change it

1. Complete the four sign-offs. Clear them. Sign again.
2. Publish. Read the day as a second person.
3. Change one In-time and one aircraft remark. Open pending.
4. Open Changes. Move it aside. Work behind it. Follow an entry.
5. Try every tab and grouping. Reduce and restore it on the phone.
6. Publish the AL. Open the original and the AL. Return to live.
7. Try an alternate plan, its rename and management controls.
8. Save a day template. Apply it to a fresh day.
9. Download CSV. Open PDF or print. Check the issued day and its ordinary exported timings. Do not require a new In-time column.
10. Withdraw a disposable issue through the normal confirmation route.

### E. Use the app as the person receiving the schedule

Sign in as another scheduler, then as an ordinary member. Use the actual member account as well as any available preview.

- Compare working, pending and issued words.
- Check the newest issued amendment's solid underline, waiting dotted marks and older colours. Check a historical version against its own date. D2618.
- Open the change marks and Changes. Mark them seen. Check the first person's own read state separately.
- Read a hidden warning without acquiring a scheduler's Reset control.
- Check the published note, availability and OIL result.
- Try the member's permitted actions. Check that editing and publishing controls are unavailable.
- Sign out. Check that the next person's Undo cannot undo the previous person's work. D148.

### The closing-control sweep

For **every** menu, card, drawer, window and viewer reached above, reopen it for each exit it offers.

Press the opener again, Done, Close, ✕, Cancel, Keep editing, Back, the outside space, Escape and the phone's Back gesture where supported. Try both answers to a question using disposable entries.

Include More, This day, the calendar, Legend, filters, notifications, account controls, template managers, the reason editor, plan management and the reduced Changes window.

With two windows open, close the front one. The right one must remain behind it. Move and resize the standing windows. Open menus near all four screen edges.

Check the visible target immediately after a scroll, at ordinary zoom and with enlarged text. Watch for the page moving underneath the finger, a pinned header becoming transparent, or a button accepting a press meant for its neighbour.

This is the D1557 round. Opening a window successfully does not establish that its Close button works.

## 4. What repeated cases a test may carry

| Repeat by test | Why |
|---|---|
| All recognised clock spellings, glued variants, punctuation, invalid clocks and half-typed arrangements | The expected reading and saved reading can be compared precisely. |
| Every pairing of timed and untimed rows, including three or more rows | The expected grouping can be stated exactly. |
| Thousands of pasted rows, long spaces, repeated breaks and escaped characters | Size and preservation are better checked automatically. |
| Formation boundaries, duplicate times, rally precedence and midnight arithmetic | Each result has a precise expected reporting time. |
| Warning insertion, removal, rewording and different warnings involving the same person | The affected warning can be checked independently of its position. |
| Every editable box against every ordinary button family | A repeated test can establish the save order and number of actions. Include buttons with pictures inside them. |
| The same state after save, Undo, Redo and reload | Repeated comparisons can catch a second write or a lost change. |
| Midnight squadron changes and one scheduler editing after another | A controlled clock and separate identities can reproduce the exact order. |

The button test should start from the **whole production page**. It should also list clickable things that are neither buttons nor menu choices. A test built only from the buttons already recognised would miss the very omissions this walk is looking for.

**Keep these in the real walk.** Actual mouse and finger presses, sliding off, fast consecutive presses, keyboard movement, real clipboard contents, file selection, downloads, dragging, menu position, working behind Changes, publication and a second person's view.

A simulated press cannot establish where the finger landed or what the user saw between press and release.

## 5. Boundaries and outstanding decisions

I would send the drivers first to these five suspected gaps.

1. Warning words and advisory jumps after the warning list changes.
2. The four signing selectors when saving changes the signing state.
3. The fitted-store chip beside C.
4. The next-week preview and the Board's day-strip gesture.
5. Availability counts, clickable folds and person or seat controls outside the ordinary button handling.

I would not report old stored demo entries as defects. Every finding must be reproducible with newly entered or newly saved data.

The middle-of-line bold, comma-to-line-break history wording and `RU IN TIME 10` without a colon are excluded as requested.

**Rulings:** None made in this review. The slide-off result remains the host's proposed reading. The exact formatting of `WAVE 1:0900` remains a recording question.

**Walk:** Designed only. No helper started. No files changed.

**Not checked:** The running app, actual browser or iPhone behaviour, clipboard transfers, publication, persistence, or the second person's live view. I did not open the excluded reports, evidence sheets or scenario lists. No handoff block was pasted to me after compaction.