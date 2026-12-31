# Astra's review of the event window's new design on a phone (chat 678, 31 Dec 26)

His words, 31 Dec 26: "/impeccable Astra Any other areas u foresee to be an issue and how's the design opus made?". The design it judged and what he was told of it:
`2026-12-29-holiday-pages-his-answers.md`, its last section. Order, script and pictures: `D:/raptor-work/678/idea`.
His answer, "all windows", the same day: D4750, D4751 and D4752. The job: [LW-WINDOWS-ABOVE-KEYS].

## What the host found of each point
| Point | Found | What it changes |
|---|---|---|
| 1 the wrong day of a merged event | Pressed, real, live: [EVENT-WINDOW-LEADS] 35, with 29 | the cyan mark and "This day" go by the day tapped; a word before Save or Delete that the other days go (drawn first) |
| 2 two Remarks boxes, whose Save | Not built; D4480 leaves it open | put to him with the new windows' combined drawing ([LW-DRAG-LISTS-LEAVE]), not now |
| 3 a button pushed down in a full-height window | Expected, not tried | the contents move by the new line's height, so the pressed button stays |
| 4 dragging and the keys | Pressed, real, live: [EVENT-WINDOW-LEADS] 36, with 30 and 31 | the window goes back to where he put it once the keys go |
| 5 no room for the tapped day | Its sums hold: 390 less 307 less 8 leaves 75 | where the day cannot fit, the grid stops moving; the title carries the date |
| 6 the first letter moves the Name box | Pressed, real, in the design only: held by its foot, the box goes from 241 to 155 at the first letter | the Kinds come up with the keys as Name is tapped with nothing picked, so nothing moves while he types |
| 7 sideways, iPad, a real keyboard | Expected | a touch opens without the keys, a mouse ready to type; the window rises only when keys take room |
| 8 which windows | The shared code reaches them all, proved | only the front window typed in rises; full pages, Grades, the date heading's day panel, the number pad and the small event box stay as they are |

## Its report, whole

### A. My verdict

**I would build it, with a few changes first.**  
Opus has the right idea. Opening without the keyboard and showing the selected day make the Event window much easier to use.  
The leave buttons staying still as a warning appears is particularly good.  
The weakness is what happens when there simply isn't enough screen left, especially with several leaves or a calendar open.

### B. What else could go wrong

Ranked worst first. **TODAY** means the existing code allows it. **DESIGN** means a risk I foresee in the proposal.

#### 1. The wrong day could be changed, or several days lost

**Proved from the code.** An admin scrolls sideways until only the end of an event covering 14–18 December shows. He taps 18 December, opens Edit and chooses This day.

The window can take the first drawn date of the event instead of the date under his finger. Save removes the original five-day event and writes one day. Delete removes all five. A cyan mark on just one day would make this particularly misleading.

`EventRows.tsx:74–105`, `Matrix.tsx:4872`, `EventSheet.tsx:345–348,383–384`, `state/store.ts:5062–5106,5129–5137`. The Delete case is already filed under [EVENT-WINDOW-LEADS] 29.

**Change:** Remember the actual day tapped separately from the event's full dates. Mark the dates currently picked, including when scrolling sideways, and make clear before Save or Delete if other days will disappear. Don't scroll sideways to an unseen start unnecessarily.

`FIND 1 | TODAY | admin ; Leave War Event row ; tap the visible end of a merged event → Edit → This day → Save or Delete`

#### 2. Two Remarks boxes could cause someone to lose work

**Expected.** An admin types a remark on the morning leave, scrolls to the afternoon leave, types another and presses its Save.

Does that save both? Does the first remark disappear when the window closes? D4480 explicitly leaves this question open. The tall drawing also shows how easily the identifying details of a leave can disappear while its Remarks box remains visible.

D4480–4484. The window already exceeds the available height by 71 pixels before longer remarks wrap.

**Change:** Keep the active leave's kind, hours, current line of typing and its own Save together in view. I recommend Save applies to that leave alone, with the existing discard question protecting any other unfinished changes before closing. This needs your decision with the combined drawing.

`FIND 2 | DESIGN | admin ; new day window with two leaves ; type in both Remarks boxes → press the second Save`

#### 3. Holding the window's foot still doesn't always hold the button still

**Expected.** An admin with larger text presses Refuse or a leave button that raises a warning. Once the window reaches the top, the new line above the buttons can push them down. The second tap could land on another action.

The proposed three-leave window is already 389 pixels against 374 available above the keys. The six-person confirmation is 378. The shorter example in the drawings doesn't establish what happens at that limit.

D2030, D2031, D4185, D4272 and D4413.

**Change:** Once the window cannot grow upwards any further, scroll its contents by the extra height needed to keep the pressed button exactly where it was. Check this with wrapped warnings and larger letters too.

`FIND 3 | DESIGN | admin ; Selected days ; open a tall selection → press Refuse → press the same spot again`

#### 4. Dragging and typing can undo each other's positioning

**Proved from the code.** Drag the Event window upwards, enlarge it with A range, and its title and grip can disappear above the screen. This is already filed under [EVENT-WINDOW-LEADS] 30–31.

There is another problem. Opening the keyboard clears the displayed drag position but retains the old position for the next drag. After closing the keyboard, a small drag can make the window jump.

`Sheet.tsx:295–304,357–395,451–486`. D4437 also requires the previous position to be restored after Not saved disappears, unless the person moved it again.

**Change:** Remember where the person last put the window. Treat the keyboard's lift as temporary. Restore that position when the keys close, unless moved again, and always keep the grip reachable after growth or rotation. Keep your choice allowing the foot to be dragged below the screen.

`FIND 4 | TODAY | admin ; Event window ; drag upwards → tap Name → dismiss keyboard → drag again`

#### 5. Sometimes there is nowhere to show the selected day

**Expected, confirmed by the supplied measurements.** With the public holiday line showing, 390 pixels above the keys minus a 307-pixel window and an 8-pixel gap leaves **75 pixels**. The top bar and pinned dates already need more. With the calendar open there can be no room at all.

Trying to keep moving the grid could hide the selection behind the dates or fight someone who has deliberately scrolled away. This gets worse with Manning open or the grid enlarged by pinching.

`cellinsight.ts:17–42`, `Sheet.tsx:701–710`, D1290, D1567 and D686. The app permits pinching the grid itself, while the page stays at its normal size.

**Change:** Measure the space between the actual pinned dates and the window. When a row cannot fit, stop moving the grid. Keep the date in the window's title. Reveal the mark again when room returns, unless the person has deliberately moved away. A swipe inside the window must never pull the page behind it.

`FIND 5 | DESIGN | admin ; Leave War grid ; enlarge grid → open Manning → tap lower Event row → tap Name → A range`

#### 6. The first letter typed can move the very box being used

**Expected under the new design.** An admin types an ordinary event name. The Kind choices appear **below** Name. The window grows from 286 to 403 pixels. Holding its foot above the keys can send Name upwards even though it was already visible.

Moving between Name and On grid brings another risk. Today's special check for keeping the box visible runs on typing or when the window shrinks. Switching boxes need not do either.

`EventSheet.tsx:269–275,552–617,626–633`, `eventfoot.ts:52–68`, D1412. Related movement is already filed under [EVENT-WINDOW-LEADS] 11–12.

**Change:** Keep a box already clear of the keys still. Recheck on every change of box, without dropping and raising the window between them. Opening A range should dismiss the keyboard smoothly and keep the chosen dates. Switching back to typing should bring the right box clear of the title and Save.

`FIND 6 | DESIGN | admin ; Event window ; tap Name → type a new name → On grid → Name → A range`

#### 7. Turning the phone or using an iPad changes the rules

**Expected.** A sideways iPhone can be wide enough to receive the computer layout. An iPad can have an on-screen keyboard, a floating keyboard or a physical one. A narrow computer window can look like a phone.

The existing width test is 700 pixels. The Event window already has a special allowance when fewer than 74 pixels remain between its title and buttons.

`phone.ts:16–20`, `EventSheet.tsx:572`, `eventfoot.ts:10–16,33–39`, `kbscroll.ts:87–95`, D4747.

**Change:** A touch opening should leave the keyboard down. A mouse or keyboard opening should retain today's computer behaviour. Lift only when the keys actually take screen space. Recheck on rotation. On a very small or sideways phone, the box being typed in comes first if both cannot fit. Keep the green words, refusal and Save together a swipe below, as already provided for.

`FIND 7 | DESIGN | admin ; Event window ; turn phone sideways while typing → change boxes, or open on iPad with a physical keyboard`

#### 8. Applying the same behaviour to every window is too broad

**Proved in the shared code, consequences expected.** Every Leave War sheet currently receives the keyboard positioning behaviour. That includes windows behind the one being used. The slim Back to Approvals bar also reserves 64 pixels plus the phone's bottom margin, against the usual 14.

`Sheet.tsx:537–568,651–679`, `approvals.css:241–246`, `Matrix.tsx:4575–4976`, D642, D1480 and D1985.

**I would draw the boundary here.**

| Windows | Behaviour |
|---|---|
| Event, Event presets, Place a bid, Selected days, today's day list, new day and drag windows, Edit the note on this leave, Your pending bid / Bidding is closed | Follow the keyboard when their own box is being used. Include Grant OIL and posting forms inside them. |
| Required figures for picked days, Rename Required, Manning, New/Edit counter, Settings, New leave war | Same protection for typing, keeping each window's own normal position. |
| Person / My leave, Posted in, Posted out, Leave filed on the Inputs page / OIL the app credited, Your OIL award | Stay still unless actually being edited. The person window returns to the middle. |
| Open for bidding, Events list, OIL tracker and its settings | Keep their full-page treatment. |
| Grades, the date-heading day panel, Required number pad and the small event information box | Separate layouts. Don't include them automatically in this change. |

Only the front window being typed in should rise. Allow for the slim bars when visible, without leaving an extra gap for a bar hidden by the keyboard.

Also preserve today's distinction when tapping another day. The first outside tap closes Event or asks about unfinished changes. The next opens the day. Selected days can pass the tap through. Keep the original cyan mark until the change is accepted. Opening a new event from the Events list mustn't mark a made-up starting date.

`FIND 8 | DESIGN | admin ; Approvals and Leave War grid ; tap request dates → open Event → type → tap another day`

### C. Would I do anything differently?

**Give the grid and the keyboard separate priorities.**

When choosing dates, keep the selected day visible. When typing, keep the box and its Save visible. If there isn't room for both, let the window's dated title stand in for the grid until the keys close.

The cost is that you occasionally lose sight of the grid while typing. I think that is preferable to the grid continually moving behind the window.

### D. What to try on your own iPhone

1. **Watch for movement.** Open an empty Event, pick PH, try Other…, type a name, switch between both boxes and open the calendar. Repeat sideways. Nothing should bounce or move twice.
2. **Try to confuse the selection.** Enlarge the grid, open Manning, tap the visible end of a long event, drag the window, type, dismiss the keys and tap another day. Check the dates throughout.
3. **Try the tallest leave windows.** Use larger text, type different remarks on two leaves and trigger a warning requiring a second press. Check that the right words survive and the same button stays under your finger.

**Rulings:** No new rulings recorded. The handling of unfinished remarks on another leave remains an existing open decision.

**Not checked:** This was a read-only design and code review, chat 678, high thinking. No running-app walk or physical-device test. The drawings and measurements cannot establish how smoothly the real iPhone keyboard moves. No files changed.
