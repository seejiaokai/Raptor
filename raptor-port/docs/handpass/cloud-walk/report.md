# Walk W1: the schedule desk

- Commit walked: `651f19028de417c91671445f148b460ea6892118`
- Bundle: `assets/index-Bi-A2qxN.js`
- The app's date: the Leave War marks Tue 14 Jul 2026 as today; the browser's clock read Tue 14 Jul 2026 09:00, UTC+08:00, left running. The schedule page and board still head Monday 13 Jul with "· Today", with the clock on the 14th (picture `E01d-02-back-on-edit.png`); see Leads.
- Browsers: installed Chrome 159.0.8154.112 at 1440 × 900 (D); WebKit 26.5 at 402 × 874, touch, scale 3 (P). Finger drags: touch in the installed Chrome at 402 × 874.
- Start 22 Dec 2026 22:24 UTC, end 22:58 UTC.
- "Second try" below means a second, fresh browser world. `steps.txt` holds what every run pressed and read.

## In short

| Scenario | Result |
|---|---|
| E-01 | PASS |
| E-02 | **FAIL**: after a time is saved with Enter, the first Escape closes nothing |
| E-03 | **FAIL**: Tab leaves three shaded windows and reaches Changes under the shade |
| E-04 | **FAIL**: on a phone ALL AVAIL can be let go behind the slim Changes bar, its ✕ out of reach |
| E-23 | PASS (the bell-line click NOT DONE) |
| E-24 | **FAIL**: a window can be dragged over the words of the "Not saved" band |
| E-27 | **FAIL**: Tab is not kept in Selected days and lands on names hidden under it |
| G5-08 | PASS |

## The scenarios

### E-01: a desk with four windows up. PASS (D and P)

- **D.** Calendar, ALL AVAIL, Changes and the day's details each opened in front of the last. A point shared by the three movable windows, and by the details over them, met the newest each time. Pictures `E01d-04-count.png`, `E01d-06-overlap.png`, `E01d-11-details.png`.
- With three windows up, "ground remark one" typed on Monday's HQ ENGAGEMENT row was taken and saved by Enter. The next Escape closed Changes, the newest window, not the box: `E01d-09-remark-saved.png`, `E01d-10-esc-after-remark.png`.
- Four Escapes took the details, Changes, ALL AVAIL, the Calendar: `E01d-12-esc1.png` to `E01d-12-esc4.png`. In the other order, the oldest window (the Calendar) was pressed at its title and went right after the details; the fifth Escape changed nothing: `E01o-04-oldest-raised.png`, `E01o-05-esc1.png` to `E01o-05-esc5.png`.
- Fifteen title presses in turn over three windows: the pressed one came to the front every time (`E01r-02-after-raises.png`).
- **P.** Each opened in front. A tap on what showed of the Calendar behind Changes brought it back to the front: `E01p-04-changes.png`, `E01p-05-tap-Calendar.png`. A remark typed with ALL AVAIL up was saved: `E01q-09-remark.png`.
- **SAVED (D).** The remark only, in one Undo step; Undo took it back, Redo and a reload gave the same record: `E01d-17-reloaded.png`. On P, Undo and Redo were right too.
- **RECORD 1.** The Calendar does come along from the Inputs page to Edit Schedule: `E01d-02-back-on-edit.png`. ALL AVAIL and Changes do not go the other way: they were gone on the Inputs page.
- **RECORD 2.** The most up at once on Edit Schedule was four: the three movable windows and the day's details, or the three and the bell's list. Pressing the bell closed the details: `E01r-03-most.png`. Pressing the clock with the details up also closed the details and opened Changes: `E01o-01-clock-over-details.png`.
- **RECORD 3.** The details window has a shade, so the remark was typed before it was opened.
- **RECORD 4 (P).** ALL AVAIL and Changes open at exactly the same place and size, so nothing of the older one shows to be tapped until the front one is hidden, moved or closed: `E01q-02-changes.png`. With the Calendar up on a phone, the count is under it: `E01p-02-back.png`.

### E-02: the Scheduler Board. FAIL (step 3, D)

- **The fault, step 3.** A time typed and saved with Enter stays saved, but the next Escape closes nothing: it only takes the keys out of the box. The board closes on the second Escape. Expected: the first Escape is the board's. Seen for take-off, landing, brief and duty start, then again in a fresh world 0.7 s, 3 s and at once after Enter. If the bare board is clicked after Enter, the first Escape does close it. Pictures `E02c-01-to-entered.png`, `E02c-01-to-esc1.png` (board still up), `E02c-01-to-esc2.png`; first world `E02b-04-saved-brief.png`, `E02b-05-esc.png`.
- **The rest of step 3 is right.** Tuesday's first line read take-off 08:40, landing 10:05, brief 06:20 (worked out), and the SDO's start 05:30. Typed and not entered: the first Escape gave the old time back with nothing saved, the second closed the board: `E02b-01-typed.png`, `E02b-02-esc1.png`, `E02b-03-esc2.png`.
- **1.** The bell's list, Changes, the board; nothing after that: `E02a-04-esc1.png` to `E02a-04-esc5.png`. The ⋯ button is not on the board at 1440, 1000 or 900 wide; it was there at 760 and on the phone. It closes by itself when the bell opens, by mouse or by keys, so it took no Escape: `E02c-03-narrow-more-bell.png`.
- **2.** The menu, the picked seat, the board, one an Escape. The same with the seat picked after the menu had closed: `E02a-07-block-menu.png`, `E02a-08-esc1.png` to `E02a-08-esc3.png`, `E02a-09-seat-after.png`.
- **4.** The bell's list, the reason box, the board: `E02a-11-reason-bell.png`, `E02a-12-esc1.png` to `E02a-12-esc3.png`. The reason box keeps Tab, so 40 presses of Shift+Tab never reached the bell; the script had to put the keys on it.
- **5. READING.** Enter held down on "+ Block" opened the menu and picked nothing. A fresh press, held, on the open menu picked "Standard" at once, when the key went down; holding on opened the menu again and added nothing more (one block added, one Undo). Read as right, since the key had been let go before that press: `E02c-02-held-0.png`, `E02c-02-held-1s.png`.
- **P.** Changes, the ⋯ menu, the bell's list, the block menu and the reason box were each in front when opened, and their own buttons closed them. The four times were saved by Enter; Undo and Redo were right: `E02p-02-more.png`, `E02p-03-bell.png`, `E02p-06-block.png`, `E02q-02-times.png`, `E02q-03-reason.png`.
- **SAVED.** Only the four entered times. Undo four times gave back all four old times; Redo and a reload gave the saved ones: `E02b-06-undone.png`.

### E-03: template, plan and board windows over a movable one. FAIL (D)

- **The fault.** Three windows that draw a shade over the page do not keep Tab: **Traffic**, **the day's details** and **the jump to a week**. For Traffic and the details the first Tab already goes to a button behind the shade, and it never came back in 160 presses. On Edit Schedule, with Changes up and "Jump to a date" opened over it, the **third Tab lands on the ✕ of Changes, under the shade**. This was seen in two fresh worlds: `E03c-week-jump-to-a-week-tab-changes.png`, `E24e-02-jump-tab3.png`. Others: `E03c-board-Traffic-tab-out.png`, `E03c-week-day-details-tab-out.png`.
- **What it leads to.** With the day's details up, Enter on a Traffic button behind the shade opened Traffic over the details. For that check the script put the keys on the button: `E03c-week-day-details-enter-behind.png`.
- **Right in all the others.** Duty templates, wave templates, day templates, the plans window, a line's cancel reason, "Sort all" and Insights kept Tab both ways round, and the keys went back to the button pressed.
- **Cover.** Every window with a shade, the three above included, covered Changes at all 25 shared points asked: `E03a-duty-templates.png`, `E03b-Sort-all.png`, `E03b-Insights.png`.
- **Escape.** One Escape closed each window or menu, Changes stayed each time, and each window's own Cancel, Done or ✕ closed it too.
- **The small menus** (+ Block, + Wave, Templates, plans, jet stores, duty role) do not block. Opened by the mouse, the keys stay on the board and Tab moves along the board; one Escape closes the menu. They did not lie over Changes here, so cover was not judged for them.
- **The other order.** Traffic, the details or the jump first, then the clock: the clock closes that window and opens Changes: `E03b-then-clock-Traffic.png`.
- **SAVED.** Nothing from the cancelled ones. An empty duty block, a flying wave and a traffic line were each seen in place; Undo took them back: `E03a-changed.png`, `E03b-changed.png`.
- **NOT DONE:** a list or delete question opened inside the duty templates window, and the "other order" for the windows that cover the clock.

### E-04: a phone in a corridor, the slim Changes bar. FAIL (P)

- **The fault.** With the bar up, ALL AVAIL can be dragged down by its title and let go with the title behind the bar. The bar stays in front, so the panel's ✕ cannot be tapped. Let go at 836 or 838 of 874, its whole title is covered: what is left is a strip under the bar about 12 px high, and dragging that strip does not move the panel. Let go at 815, 840 or lower, a sliver of title can still be held and dragged back, but its ✕ stays covered. The way out is to close the bar, or tap Show, first. Three fresh worlds, by touch in Chrome: `E04t-03-dragged-bottom.png`, `E04vt-01-let-go-870.png`, `E04w-let-go-836.png`, `E04w-let-go-838.png`.
- **RECORD: under the bar where the panel opens.** The two foot lines, "who is free as things stand now" and "Tap a puck for why. 6 men are flagged.", are covered, and no scroll of the list frees them. Dragging the panel up does: `E04-04-avail.png`, `E04t-02-dragged-top.png`. They are words, not buttons; the last row of pucks scrolls clear and can be tapped: `E04-05-scrolled.png`, `E04-06-last-row.png`.
- The bar read "History on · 1 change", with "Show ▴" and ✕. It stayed above ALL AVAIL, opened after it.
- "Show ▴" brought the list in front and Hide put the bar back: `E04-07-show.png`, `E04-08-hide.png`. A tap on the bar's words opened the list; no puck under it was picked: `E04t-05-bar-tapped.png`.
- An input's window and its question stood over the bar. Cancel, Save and both answers were tapped, both answers also by a fast double tap: `E04-09-input.png`, `E04-11-save.png`, `E04-13-question.png`, `E04-14-stay.png`, `E04-15-go.png`. The question reads "This input has unsaved changes. Close it and lose them?"
- An Undo's note stood at the top of the screen, clear of the bar: `E04-12-undo.png`. It read "Undid: Vector’s OML" and had no Undo button of its own, so "a step whose note offers Undo" is NOT DONE.
- The bar's ✕ turned History off and the gold dots went; a tap where the dot had been brought no bubble: `E04-17-x.png`, `E04vw-02-bar-x.png`, `E04vw-05-dot-place.png`.
- **SAVED.** Hiding, showing and closing changed nothing. The one Save changed only that input's remark, and Undo took it back.

### E-23: held, fast, and straight after. PASS (D)

- Escape held two seconds took one of three windows; held again, one more: `E23a-01-three.png`, `E23a-02-held.png`.
- Two presses 0.15 s apart took two different windows, and so did two presses 0.03 s apart: `E23a-03-two-quick.png`.
- 0.1 s after an Escape, a click on the board's "i" opened the day's details, a click on Thu 16 turned the board to Thursday, and a click on a Leave War day opened its window: `E23a-04-board-button.png`, `E23a-07-grid-day.png`.
- Escape on "Discard what you typed?" and Enter 0, 0.1 and 0.4 s later: the question went, both windows and both typed boxes stayed, nothing was saved: `E23b-01-question-0.png`, `E23b-02-enter-0.png`.
- Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while it stood did nothing, and a fast double press on each answer pressed nothing else: `E23b-03-undo-keys.png`, `E23b-04-keep.png`, `E23b-05-discard.png`.
- **NOT DONE:** the click on a bell line. The list closes when another window opens, so nothing could be put in front of it for the Escape to take first: `E23a-05-bell-and-changes.png`.

### E-24: a tall stack, and what must still be seen over it. FAIL (D)

- **The fault.** The "Not saved" band can be covered. Changes, dragged up and to the left, lies over the band's words "Not saved, keep this page open"; only the Retry button at the far right still shows. Expected: every band can be read over the stack. Picture `E24k-04-band-under.png`; in another world the window covered the band's middle, with its words still in sight: `E24s2-03-band-week.png`. Where Changes opens by itself, the band is clear: `E24k-03-band.png`. The covered words were seen again in a second fresh world: `E24z-01-band.png`, `E24z-02-band-under.png`.
- **The stack.** Six windows and the bell's list on the Inputs page: SANS settings, Inputs settings, the Calendar, "Add a holiday", a day, a new input. Eight was not reached: "Every Friday…" had been up, but was gone once "Add a holiday" was opened.
- Eighteen title presses each put the pressed window on top. Inputs settings was closed and opened again ten times. Seven Escapes then took everything from front to back: `E24a3-01-stack.png`, `E24a3-02-after.png`, `E24a3-03-bell.png`.
- **An Undo's note** was drawn over everything at its place: `E24a2-03-undo-note.png`. It was not made to overlap a window.
- **A refused save** (refused through the local build's own switch, and seen): "Blocked: the entries for 17–18 Jul changed. Nothing was saved. Check with the people affected." It is drawn inside the Selected days window, in sight, and nothing was saved: `E24e-04-refused.png`. With the Calendar raised over that window, part of the note goes under with it: `E24e-05-calendar-raised.png`.
- **The history bubble** was read over a window on the phone: `E04-04-avail.png`. On D it was pictured beside the stack, not over it: `E24b2-02-bubble.png`.
- **A carried puck** (Comet) was in sight over Changes on the board: `E24k-01-carried.png`.
- On the board the top bar and the board stayed behind a window dragged up to them: `E24s2-02-band-window.png`.

### E-27: Tab over a stack, and Timing beside it. FAIL (D)

- **The fault.** Selected days does not keep Tab. Straight after the drag that opens it, Tab goes down the names in the grid behind, not into the window; the 13th and 14th stops, Blade and Cobra, were not in sight. From its Remarks box Tab goes through the window's own buttons, then out after "⋯" to the page's top bar. Expected: Tab stays in it. Two fresh worlds: `E27w-01-selected.png`, `E27b-03-tab-after-drag.png`, `E27b-04-tab-from-remarks.png`.
- **The Calendar.** Eight Tabs stayed in it after it opened over Selected days: `E27w-02-calendar.png`. After a click on the page behind, Tab went to the top bar, which was in sight.
- **The question card** kept Tab between Discard and Keep editing for eight presses, and still did after clicks on the page behind: `E27w-03-question.png`.
- **Enter after each close** pressed only something in sight, or nothing. Once it was "+ Add" in the Calendar, which opened the holiday form again; nothing was saved.
- **Timing.** With the keys in it, Escape closed it to its small button. With the keys out, Escape closed Changes and a second Escape left Timing alone. Folded to its button, it was still there after an Escape that closed Selected days: `E27t-02-esc-in-timing.png`, `E27t-03-esc-out-of-timing.png`, `E27b-02-folded.png`.

### G5-08: the schedule side. PASS (D and P)

- **Input window changed, and the bell, by mouse and by keys:** the list, then "This input has unsaved changes. Close it and lose them?", then that question cancelled; the typed remark was still there each time: `G508d-01-mouse.png`, `G508d-01-mouse-esc1.png` to `-esc3.png`, `G508d-01-keys-esc2.png`. **RECORD:** they can meet by real keys: 42 presses of Shift+Tab reached the bell.
- **Board and bell:** the list, then the board. **Changes, bell, board:** one an Escape.
- **Two question cards** never stood together. With the input's question up, a press on the holiday form's ✕ closed that question and nothing else; the Calendar's ✕ then raised its own, and Escape cancelled that one: `G508e-03-card1.png`, `G508e-03-card2.png`, `G508e-03-card3.png`.
- **A time being typed on the board:** Escape gave the old time back, the next closed the board: `G508b-05-editing.png`. Pressing the bell with a time typed saved the time as one Undo step, then opened the list.
- **A picked seat and the bell:** the list, the seat, the board. **Board menu:** see E-02. **Escape held with three things open** took one: `G508b-06-held.png`.
- **The cancel-reason box and the bell:** see E-02, step 4. **RECORD:** a medical document's window closes when the bell is pressed, with nothing typed in it to lose: `G508d-02-medical-bell.png`. The OIL sheet was not opened.
- **P.** The Input window covers the bell, so the two cannot meet by touch. Its ✕ raised the question; Keep editing and Discard each took a fast double tap and pressed nothing else: `G508q-06-x.png`, `G508q-08-stay.png`, `G508q-09-go.png`. On the board the bell's list stood in front of Changes: `G508q-12-board-bell.png`.

## Leads, seen in passing

1. The schedule heads Monday 13 Jul "· Today" while the clock and the Leave War say Tuesday 14 Jul. It is held in the demo week's own saved record, so it may be demo data only: `E01d-02-back-on-edit.png`.
2. A history bubble stays up after History is turned off. On the phone it was still there 0.7 s after the bar's ✕ and gone when looked at about 6 s later: `E04vw-02-bar-x.png`, `E04vw-03-six-seconds.png`. On D it was still up after Escape closed Changes: `E01d-10-esc-after-remark.png`.
3. After Escape cancels the Input window's question, the keys are on nothing, rather than back in the window (`steps.txt`, G5-08 part d).

## What was not judged

Fit, wrapping and exact looks: NOT DONE, as ordered. The question's Undo and Redo keys were tried on "Discard what you typed?" only.

## Files

- Pictures: 416, all in this folder. Every press named in a run has one taken at once (ending `-0`) and one settled. Trial runs made only to find where the controls are were left out.
- Branch: `claude/cloud-walk-530-landing-w1-1`

END: 8 of 8
