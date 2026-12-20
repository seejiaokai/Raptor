# The ?timing readout after main came in — the combined scenario list, roll-call, door check and sizing (pull request 840, chat 475)

Drafted by Astra (high) from the two blind lists — Astra's of chat 473 (48 scenarios and 10 source findings; chat 474's record said 42) and a fresh Fable's of chat 474 (27 scenarios, suspected faults B1–B5) — and checked by the host (Opus, chat 475): every source id cited at least once, mechanically; the global text-selection rule (`src/ui/scheduler/00-foundation-login.css`, no opt-in in `src/ui/timing.css`) and D2484's open reading confirmed against the files. Kept as Astra wrote it; the host's further checks go in the evidence sheet `raptor-port/docs/handpass/2026-12-18-timing-readout-main.md`.

# PR 840 - Combined scenario design and walk sizing

**Chat 475. Astra. Reasoning effort high. Medium risk. WALK.**

Read-only draft for Opus to check and own. I read the two designers' reports, their brief, the specified checking instructions, the source in this export, the November scripts and the permitted November ledger entry.

**51 combined scenarios.** Astra's report actually contains 48 numbered scenarios, including 43-48, and ten separately numbered source findings. Fable's contains 27 scenarios and five suspected faults. All are accounted for below. None is proposed for removal.

This is a design for the walk. No running-app result is claimed. I changed no file and ran no build or test.

## 1. Combined list, highest risk first

### Reading the list

- **A01-A48** are Astra's numbered scenarios.
- **AF1-AF10** are Astra's separately numbered source findings.
- **F1-F27** are Fable's scenarios.
- **B1-B5** are Fable's suspected faults.
- **NEW** means an additional case from combining and checking the lists.

Devices used below:

| Code | Device |
|---|---|
| D | Desktop Chromium, 1366x768, plus a real browser window started at 125% display scaling |
| P | Phone 390x844, touch enabled |
| W | Desktop WebKit and touch-enabled phone WebKit |
| S | Short or narrow screens, 320x568, phone landscape, 683x768, 800x600, 1024x600 and a 700-high laptop |
| R | Real iPhone or office computer, where specified |
| L | Slow computer simulation, 4x CPU slowdown, with normal-speed controls |

D and P apply to every walked surface. Additional letters name the extra runs that matter particularly to that scenario.

**RECORD** means collect the exact result without awarding a pass. **ASK** means put both readings and the pictures to the owner. A settled requirement beside an open question still receives a pass or fail.

### Common instructions for every scenario

These are part of the scenarios, particularly C3-C15 and C39-C46.

1. Use the frozen production build, with the matching merged-in main build as the control. Start with Timing OFF wherever the ordinary app could be harmed.
2. For every window and layer, repeat OFF, quietly open, folded and deliberately reopened. Use each real opener, each applicable role and both opening orders wherever possible.
3. Put recognisable unsaved words in the lower window. Change its scroll, selection, highlighted control and position. Record them before opening the upper one.
4. Try the keys inside Timing, inside the other window, on a page button, in a page text box and with no particular control holding them. Test the first Escape and the next Escape separately.
5. Close each upper surface by each method it actually offers. Include X, Escape, Close, its opening toggle, Cancel, Done, Save, the safe answer to a question and a press outside where offered.
6. Press a meaningful control behind every nonblocking window, then empty space. Check the underlying result and lights. Bring the lower window forward. Reopen it from another control.
7. For a blocking surface, try the covered controls and its own answers. Do not force a click through a shade or manufacture an impossible opening order.
8. Capture the first visible frame, the pressed appearance, a phone picture within about 100 ms of the lift with the pointer left in place, and the settled picture. Open the pictures. Check actual visible pixels, computed styles, hover, control centres and edges, followed by real presses.
9. Record errors throughout. A missing fixture, missing control, skipped step, empty evidence list or unproved delay is NOT WALKED.
10. Use fresh fictional records made through the app. No finding should depend solely on old demo data that the current app would no longer create.

For figures, keep an independent event clock, network record and film. Record the initiating event, the first genuine content, the disappearance of any loading cover, and the following two frames. Compare with the report at its displayed precision. The app's own readiness test cannot be the only independent clock.

### Priority 0 - harm to ordinary users or their work

#### C1. Failed-page Retry during a save

**Sources:** A03, A30, F11. **Surfaces:** Leave War and Tracker failure cards, storage, reload. **Devices:** D P W.

Fail each page separately. Make a fresh visible edit. Hold the save separately as unsent, failed, actively sending and a document write. Press Retry before and during recovery. Let the page files arrive while the save is still sending. Repeat in Power Apps, then allow the save to finish and retry. Read the edited record after reopening.

**EXPECTED -** No new work is lost. An unsent or failed save or outstanding document write prevents the page Retry reload. RECORD whether an actively sending text save allows a reload and prove whether the change survives. The current saving checks distinguish these states. Sources D1635, D1636, D1638, the save-wait contract and the designer's reading for the sending case.

#### C2. Sign-out, a document warning and a second attempted sign-in

**Sources:** A04+A15, AF3, F8, B4. **Surfaces:** Logout, document warning, sign-in, Timing. **Devices:** D P W.

Complete a measured sign-in first. Start a document write. Exercise success, refusal, timeout, an existing warning, a warning arising after Logout and a simultaneous text save. Try a wrong password, the same person's correct password and another person's correct password. Press twice rapidly. Repeat after the reload has been requested but before the page is replaced, including a stopped reload and re-ask.

Read the previous sign-in time before and immediately after each press. After replacement, complete a genuine admission.

**EXPECTED -** Wrong credentials retain their error. The outgoing person gets the warning's normal reading time. Another valid person removes it at once, with reload waiting only for work still being sent. Nobody enters the outgoing session through a held gate. A held press must never produce a completed week time or contaminate the next admission. RECORD whether it withdraws the previous completed figure or resets first visits. ASK if withdrawal alone is acceptable. Sources D3459, D3469, D2481 and the accepted-press contract in the timing tests.

#### C3. Bell opened over an input being edited

**Sources:** A01, AF1, F2+F3. **Surfaces:** Inputs editor, Type legend, hanging question, bell list. **Devices:** D P W.

Arrange notices with no higher-priority bell action. Open a new input and an existing one, clean and dirty. Open the bell last. Escape twice. Repeat with the Type legend and a question open, and in the reverse reachable orders.

**EXPECTED -** The newest eligible layer closes alone. The first Escape on the bell must not close the editor, ask about discarding its words or lose them. The second reaches the surviving editor or its own uppermost operation. Sources D1622, D2112, design practices section 2 and D2485.

#### C4. Bell over every other nonblocking operation

**Sources:** A02, AF1, F2+F3. **Surfaces:** Both bells, movable windows, Leave War, Tracker, week and board. **Devices:** D P W.

Open the bell above every nonblocking row in the roll-call. In particular test Person from My leave and a grid name, Selected days, Required figures, Grades, Tracker marking, Show All, grading legend, a half-drawn line, a half-picked lull, a picked seat, ALL AVAIL and Changes. Record separately what pressing the bell itself dismisses.

**EXPECTED -** Where both operations remain up, the first Escape closes the bell alone. The next reaches the remaining operation. Unfinished work survives. Compare OFF against main before attributing a difference. Sources D2112, design practices section 2 and D2485.

#### C5. Preview isolation and delayed cleanup

**Sources:** A05, F4+F14. **Surfaces:** GitHub preview, another preview, main, browser storage. **Devices:** D P W L.

Prepare three disposable areas on one origin with different fresh people, schedules, documents, Tracker preferences and reopen destinations. Use the actual preview-space setting for PR 840. Alternate openings and reloads with and without Timing, before and after four seconds. Keep an older tab open, make a further edit in it after the newer preview starts, and return to the older preview.

Compare freeze counts and start-up with the plain build.

**EXPECTED -** Each opening uses the correct area from its first read. The latest preview clears other previews, never main or itself. The older tab cannot erase the newer preview or restore cleared data through a late write. Timing adds no stored state. RECORD the extra cost of cleanup separately. Sources D3356, D3367, D2481 and the preview storage contract.

#### C6. Nothing personal, saved or sent by Timing

**Sources:** A48, F3's original November privacy coverage, F4+F23+F27. **Surfaces:** All three builds, report, clipboard, browser storage and outgoing requests. **Devices:** D P W.

Put distinct fictional markers in a callsign, username, input note, document name, leave remark, Tracker course, notification and address. Repeat ordinary use, folding, dragging, copying, sign-out, failed sign-out and reload against an OFF control. Compare contents as well as keys in local and session storage, IndexedDB, cookies and requests.

**EXPECTED -** No identifying marker, record name, query value or account detail appears in the report or paste. Timing adds no persistent measurements, position, history or reporting request. Ordinary saves remain intact. The requested address itself will naturally appear in the navigation request. Source D2481.

#### C7. Switch OFF, unchanged first download

**Sources:** A06, F1. **Surfaces:** Ordinary, preview and Power Apps builds. **Devices:** D P W.

Use matched cold builds and empty caches. Compare initial HTML, preload links, static dependencies, styles, request counts and dependency relationships with the merged-in main build. Continue through sign-in, every permitted page, sign-out where offered, reload and unsuccessful then successful page Retry.

Check for Timing content, its root, its window, its corner button and active Timing listeners.

**EXPECTED -** No Timing renderer or stylesheet is fetched, no Timing interface appears, no Timing observer starts and there is no new split of the ordinary first download. Small shared switch and call-site code is expected. Compare actual dependencies and count, not a fixed historical count. Source D2481 and the two first-download tests in `timing.test.ts`.

#### C8. What actually switches Timing on

**Sources:** A07, AF2, F1+F26. **Surfaces:** Address, redirect, entry program. **Devices:** D P W.

Test fresh loads of all of these.

- OFF candidates: no query, `?timings`, `?Timing`, `?TIMING`, `?timingx`, `?x=timing`, `#timing`, `#?timing`, `?return=/help?timing`, `?return=/help?timing=1&x=2`.
- ON candidates: `?timing`, `?timing=1`, `?x=1&timing`, `?timing&x=1`, duplicate timing keys.
- Also try `?timing=false`, `?timing=0`, empty values and an encoded key.
- On the actual GitHub preview, use the address with and without its final slash. Inspect the final address and actual requests.

**EXPECTED -** Only a genuine supported timing key activates the readout. Text inside another parameter's value must not activate it. Presence with a value follows the current switch convention. RECORD the ambiguous spellings, redirect handling and subtitle. Sources D2481, `timing.test.ts` switch-spellings test and the designer's reading for unsupported spellings.

#### C9. Scheduler Board Escape and focus

**Sources:** A08, F2. **Surfaces:** Board, both kinds of day, board operations. **Devices:** D P W.

Open a populated day and an empty day through their real day controls. Change day while on the board. Exercise a picked seat before and after opening a window, person, row and section drags, text and time boxes, board search, selection and highlighting.

Add ALL AVAIL, Changes, bell, dates, More, Insights, Sort all, + Block, Templates, plans, jet stores, + Wave, Traffic, Day details, cancellation reason, template and draft questions and preview actions. Finally use bare-board Escape, Done and Tab around the board.

**EXPECTED -** Each eligible operation handles one Escape. An edited cell restores its old value. Search loses focus without losing its words or highlight. A picked seat is put down when it owns Escape. Bare-board Escape closes the board once, with a useful return to its opener. Tab stays out of the hidden week. Sources D1011, D1646, D2112, D2485 and the board closing contract.

#### C10. ALL AVAIL and Changes, all opening controls

**Sources:** A09, F2+F5. **Surfaces:** View-only Sched, Edit Schedule and board. **Devices:** D P W S.

Create fresh daily counts, published and working versions, new and older changes and pending changes. Open every offered count. Use the day chips, the Edit Schedule clock and board History. Switch New, All and To go out where available, change grouping and open a different count while already open. Stack the two windows both ways. Use the phone bar-hiding controls. Change page, week and version.

**EXPECTED -** Count, day, version, person list, tab and underlying marks agree. Each explicit reopening updates the intended return control. The front window alone closes. Page, week and version changes apply their existing dismissal rules. Members have their own permitted read-only routes. Sources D66, D167-D171, D345, D997, D2112 and the two window contracts.

#### C11. All ten ordinary shared movable windows

**Sources:** A10, F2+F5. **Surfaces:** The ten individual shared-window rows in section 2. **Devices:** D P W S.

Run the common instructions on every row and every listed opener. Include initial placement, deliberate movement, each offered phone rest height, a plain title tap, different openers for the same window, an empty background press, a meaningful background change and Undo.

For Calendar and the two settings windows, change page and squadron separately. For Every weekday and holidays, change effective dates, apply and cancel. For days, change the selected date while the window is up.

**EXPECTED -** The correct unit, date, records, marks, button lights and return route survive. Calendar belongs to no single page. Its settings windows have their own dismissal rules. A squadron change closes affected settings safely. Dependent windows do not become orphans. Sources D641, D686, D1622, D1627, D2112, D2263 and the shared-window contract.

#### C12. Input editor, questions and documents

**Sources:** A11, F2. **Surfaces:** Inputs, schedule presentation, document viewer and confirmations. **Devices:** D P W.

Create an input with several people, dates, title, note and documents. Exercise Type, span, SANS, people, title and note editing, document viewing and confirmation, upchit, medical clash, OIL, replacement of a dirty draft, delete, withdrawal and close questions. Open the viewer and its own question over the editor. Repeat in the schedule's blocking presentation.

**EXPECTED -** The viewer and its upper question close in order. Escape takes the safe answer where specified. A dirty X or Escape asks as ruled, while Cancel follows its own rule. Closing or saving changes only the intended input. A background press does not dismiss a movable editor. Sources D641, D1622, D1627, D2112 and the editor and viewer contracts.

#### C13. Calendars, range pickers and partial choices

**Sources:** A12, F2. **Surfaces:** Both weeks, board, Inputs List and Calendar, SANS, Medical, Every weekday, holidays, Admin, Leave War, Tracker. **Devices:** D P W.

Open each date control. Go into its month and year choices, change month, pick one end of a range, leave it incomplete, cancel, reopen and finish. Repeat in its parent window and over another window. Include the Inputs List end-date tap, exact bidding days and Tracker's lull dates.

**EXPECTED -** Escape closes the upper level first. No partial choice is silently applied. The parent remains usable and the next Escape has the intended owner. Respect the particular Inputs List rule for the end tap. Sources D731, D1012, D1020, D2112 and the individual picker contracts.

#### C14. Held Escape and composition

**Sources:** A13, F2. **Surfaces:** Board, calendar, bell, editor, Timing, Leave War and Tracker. **Devices:** D P W.

Stack three reachable layers. Hold Escape long enough for repeated key events, release, then press again. Repeat while composing text and while focus changes between the layers. Include a foreground window above an armed seat and a bell above a dirty input.

**EXPECTED -** One physical Escape must not cascade through the work underneath. Composition must not unexpectedly abandon an operation. Assert the board's existing repeat and composition protections separately. Sources D2112, D2485, the board keyboard contract and the designer's reading for other layers.

#### C15. Hidden retained pages still holding listeners

**Sources:** A14, F11. **Surfaces:** Leave War, Tracker, schedule, Inputs. **Devices:** D P W.

Visit and retain both downloaded pages. Leave a reachable menu, selection or nonblocking window on each. Navigate away, change related data and access while hidden, wait beyond idle, then use Escape and other keys on the visible page. Return by every available route. Include a role change, changed period and hidden failure.

**EXPECTED -** Only the showing page responds. The correct retained state reappears on the first visible frame. Hidden windows cannot take focus or presses. Intended dismissals occur. Sources D2112, D2485, the retained-page contract and lesson 10.

#### C16. Failed ordinary save and a second session without reload

**Sources:** A16+A34, F8+F27. **Surfaces:** Sign-out, sign-in, save band, report. **Devices:** D P W.

Make a real text edit whose save fails. Sign out, establish that this document remains, wait 30 seconds, try the same and another person, visit previously used pages, then recover the save. Compare with successful ordinary Logout and reload. Copy immediately before Logout and wherever possible afterwards.

**EXPECTED -** On a genuinely admitted same-document sign-in, the new week measurement starts with its own press. A pending old measurement must not complete in the new session. Newly drawn pages qualify afresh. Successful replacement begins an empty report. RECORD surviving earlier rows and the admission allowed while a text save is failed. ASK about the scope of D2205 and the desired report lifetime. Sources D2481, D2205, D3459, current sign-out contract and the first-visit-after-sign-in test.

#### C17. Failed-save warning without the normal top bar

**Sources:** A35, AF9, F16, B1. **Surfaces:** Sign-in, Request access, waiting, suspended, Microsoft retry and refusal screens. **Devices:** D P W S R.

Use a real failed save where reachable. Produce 6, 20 and 30 completed page rows before a held Logout. Open Timing on the shortest phone, rotate, summon the keyboard and press Retry. Also start with storage unavailable. Reproduce the access-request failure itself.

**EXPECTED -** The entire warning and Retry remain readable and pressable without first moving Timing. A failed request must not appear sent. Not kept remains readable and has no Retry. Timing's X and title remain reachable. Sources D587, D1523, D1657, D1664, D1901, D2483.

#### C18. Board bar, preview bar and moving warnings

**Sources:** A36, AF9, F16, B1. **Surfaces:** Board, preview, ALL AVAIL, Changes, Timing. **Devices:** D P W S R.

Open each window separately and all together. Test a wrapped board bar and tall Timing report. Start preview with windows already up, arm Discard & load, return to Keep editing, change the warning height, scroll Live Checks and the board to their ends and back. Repeat untouched, resized-only where offered, and deliberately moved.

**EXPECTED -** Untouched windows and the two resized-only schedule windows clear their applicable bars. Bell, Insights, Done and save recovery remain usable. A deliberately moved window retains the owner's placement rule. RECORD Timing's treatment of the preview-specific controls separately. Sources D1106, D1523, D587 and the board placement contract.

#### C19. Stacked warnings, passing notes and the phone top bar

**Sources:** A37, F21. **Surfaces:** Normal shell, board, full-screen OIL tracker and settings, Tracker. **Devices:** D P W S R.

Use 30 rows. Raise Not saved, Not kept, OIL waiting and a document note singly and in reachable combinations. Open and fold Timing while a note is up. Raise the warning after opening it. Flick to the foot and back. Rotate, tap a box and hide or reveal browser bars. Briefly displace the measured bar during a resize.

**EXPECTED -** The applicable active warning stays visible. Retry, the OIL action and other required bar controls remain usable. Tracker's saved corner is empty during Not kept. Notes do not conceal essential controls. Sources D587, D731, D783, D1523, D1901 and the note-placement contract.

### Priority 1 - a misleading speed report

#### C20. A hidden start before Timing can observe it

**Sources:** A17, AF4, F11. **Surfaces:** Navigation, entry program, sign-in. **Devices:** D P W L.

Use genuinely hidden browser documents. Hold the entry program or a required dependency. Bring the document forward before releasing it. Compare with one kept behind until after start and a foreground control. Independently record the hidden interval.

**EXPECTED -** An affected start reads "not timed, tab not in front" for App loaded and the ordinary Sign-in shown point. Site answered retains its independently available value. No time includes the background wait. Sources D2485 and the hidden-start tests.

#### C21. Hide the tab during each later wait

**Sources:** A18, F11. **Surfaces:** Boot, sign-in, ordinary pages, Leave War and Tracker. **Devices:** D P W L.

Hide the tab between boot and first display, during accepted sign-in, during an ordinary redraw, download and chart drawing, during the final two frames and immediately afterwards. Wait 30 seconds. Initiate a role-driven change while hidden. Return and make a new foreground opening.

**EXPECTED -** An unfinished measurement spanning the hidden interval is dropped. A completed one survives. The next genuine opening works normally. Hidden activity does not earn a first visit. Sources D2485 and the hidden-wait and hidden-page tests in `timing-watch.test.ts`.

#### C22. Retry lands somewhere other than the week

**Sources:** A19, AF5, F11+F12. **Surfaces:** Both downloaded pages, reload, sign-in, week. **Devices:** D P W L.

Fail and successfully recover Leave War and Tracker separately. Sign in after replacement. Observe the direct landing, visit Inputs, return to the landing page, wait 30 seconds and open View-only Sched for the first genuinely visible time. Compare with a normal week landing.

**EXPECTED -** One landing-page duration from the accepted press. No delayed sign-in-to-week result. A repeated landing page reads "opened before". RECORD and ASK whether a week never previously displayed may say "opened before". Sources D1635, D2481, D2485 and the landing contract.

#### C23. Leave the initial week before it draws

**Sources:** A20, AF5, F11. **Surfaces:** Ordinary sign-in, week, next destination. **Devices:** D P W L.

After an accepted sign-in, leave before the week's days appear. Repeat after they appear but before the final frame. Wait 30 seconds and return to the week. Repeat through a hidden-tab interruption.

**EXPECTED -** No completed sign-in-to-week duration follows an abandoned landing. The destination has its own genuine duration. The late return cannot complete the old wait. RECORD first-visit wording as in C22. Sources D2481, the speed plan's measurement boundary and `timing-watch.test.ts`.

#### C24. Cold start, reload and the merged start order

**Sources:** A21, F1+F7+F14. **Surfaces:** All three builds. **Devices:** D P W L.

Use cold and warm starts, slow storage and unavailable storage. Record first response, entry execution, data-area selection, initial storage work, refusal counting where applicable, first visible content and removal of the loading cover. Hold the optional Timing download separately.

**EXPECTED -** Preview storage is selected before ordinary application storage is used. Timing observes early work as supported. The ordinary three start-up points use the opening clock, with the admitted sign-in measured separately. The app does not wait for Timing. Sources D2481, D2483, D3356, the start-up mark test and speed plan step 1.

#### C25. Power Apps sign-in and the missing start-up explanation

**Sources:** A22, F9+F11. **Surfaces:** Power Apps player, app frame, automatic admission, access gates, report. **Devices:** D P W L, hosted trial.

First establish whether the app frame itself receives the query. Use matched admin, member, suspended, unlisted, missing answer, unusable identifiers, late answer and timeout. Delay Microsoft separately from storage. Retry an unanswered request and a failed library load. Copy the report inside the player.

**EXPECTED -** No ordinary password screen or invented password-press duration. The loading claw alone covers the Microsoft wait, followed by the appropriate outcome. An absent answer differs from an answer without usable identifiers. RECORD and ASK what App loaded, Sign-in shown and Sign in pressed to week shown should communicate when there was no manual press and a genuine wait of up to ten seconds. Sources D3365, D3381, D3386, D3456, D2481, D2483.

#### C26. Power Apps refusals and recovery paths

**Sources:** A23, F9+F11. **Surfaces:** Power Apps boot, refusal count, Microsoft Retry, downloaded-page Retry. **Devices:** D P W, hosted trial.

Refuse the initial program, Microsoft library, Timing program, Timing stylesheet and each downloaded page separately. Inspect the refusal counts without recording personal details. Recover with saves pending. Distinguish Microsoft Retry from the failed-page Retry. Repeat with a saved reopen destination, a refusal, a suspended result and eventual admission.

**EXPECTED -** Early refusals are counted without addresses or personal information. Optional Timing failure leaves the app usable. Power Apps page Retry skips the ordinary freshness fetch. Microsoft's held Retry recovers its usable state and carries on when the save lands. Only a permitted session may reopen the destination. RECORD exactly when a non-admitted outcome consumes the note. Sources D3381, D3386, D3456, D1635 and the Power Apps sign-in and Retry contracts.

#### C27. Timing arrives late or never arrives

**Sources:** A24, F7+F9. **Surfaces:** Optional program and styles, sign-in, editor, calendar. **Devices:** D P W L.

Hold the program and stylesheet separately for at least eight seconds. Complete sign-in and two page changes first. Release while typing a username, editing an input, dragging a window and operating a calendar. Refuse each resource entirely. Resize across 620 while waiting.

**EXPECTED -** Earlier completed results arrive once in the correct order with their original durations. The optional delay is not charged to them. Quiet opening does not take the caret, change window order or cancel work. Refusal does not block the app. RECORD the initial open/folded choice if width changed before mounting. Sources D2481, D2483, D2485 and the buffered-events and quiet-opening tests.

#### C28. Every genuine page route

**Sources:** A25, F12. **Surfaces:** All navigation rows in section 2. **Devices:** D P W L.

Drive each listed opener from another page and from the destination itself. Use pointer, Enter, Space and phone Menu where offered. Prepare each distinct bell outcome and every cross-page operation. Check the actual visible destination, correct person, date, mode and number of report rows.

**EXPECTED -** Exactly one completed row for each genuine completed page change, named as in the app. No row for a same-page action, filter, menu, ordinary board opening or notification that only clears a light. No access bypass. Sources D2481, D2485, the nine page names, `timing.test.ts` page-change test and the individual navigation contracts in section 2.

#### C29. Session remade without an ordinary sign-in press

**Sources:** F13, A14+A25. **Surfaces:** Admin/member view, role changes, access loss, midnight move. **Devices:** D P W.

Visit several pages first. Change to member view from Edit Schedule, Admin and a permitted common page. Change back. Arrange a fresh role change and a move beginning at midnight. Repeat with the page hidden and when reopened. Observe settings closures and the next visits.

**EXPECTED -** Only real replacement pages produce rows. No invented sign-in press or access to a removed page. Squad-specific settings close as ruled. RECORD and ASK whether first visits restart when a session is remade without a password press. Sources D2263, D2481, the role-reset contract and the designer's reading for history.

#### C30. Rapid navigation and last-frame departure

**Sources:** A26, F11. **Surfaces:** Ordinary pages and both downloaded pages. **Devices:** D P W L.

Run A to B to A quickly. Leave before download, after download but before drawing, while the cover is still visible, and between the final two frames. Re-select the current page. Return again after completion.

**EXPECTED -** Only completed visits get rows. A cancelled first visit remains eligible for "first time". No late result displaces the newer page. Selecting the same page does not restart the measurement. Sources D2485 and the abandonment and final-frame checks in `timing-watch.test.ts`.

#### C31. Tracker cover times out before the chart appears

**Sources:** A27, AF6, F7. **Surfaces:** Tracker chart and no-course state. **Devices:** D P W L.

Use a populated course and a genuine empty state. Delay chart drawing beyond three seconds after its program arrives. Compare the cover's disappearance with the first actual drawing. Repeat leaving during the gap.

**EXPECTED -** A valid empty-course state is a finished page. A blank unfinished chart must not be passed off as a visibly ready Tracker. RECORD the actual measurement boundary and ASK if the approved metric intentionally ends earlier. Sources D2481, speed plan measurement section, Tracker's own readiness condition and the designer's reading.

#### C32. Leave War fetched before its first visible visit

**Sources:** A28, F7+F11. **Surfaces:** Leave War prefetch, Inputs, navigation. **Devices:** D P W L.

Start above 700 wide and at or below 700. Open Leave War before prefetch, during the request and after verified completion. Repeat after visiting Inputs. Resize across 700 after starting and distinguish the decision made at initial mounting from later width changes.

**EXPECTED -** A background fetch alone creates no page row. The first foreground visit says "first time" and measures its actual foreground wait. A completed earlier download is not charged to that press. Source D2485 and the pre-warm contract.

#### C33. Concurrent downloads attributed to the wrong page

**Sources:** A29, AF7, F7+F10. **Surfaces:** Leave War, Tracker, optional readout, shared files. **Devices:** D P W L.

Hold Leave War's background download. Start Tracker and independently hold its first drawing. Release Leave War while Tracker is demonstrably still waiting. Reverse the overlap through Retry where reachable. Include shared dependencies and Timing resources. In a controlled test include unrelated same-origin and permitted cross-origin resources.

**EXPECTED -** Only files belonging to the awaited page contribute to its download amount. Timing and the other page's files do not. Compare the result with actual dependency ownership. Mark an injected-only case separately. Sources D2481, D2485, the other-page exclusion test and the designer's reading for unrelated shared resources.

#### C34. Failed download, repeated Retry and abandoned recovery

**Sources:** A30, F11. **Surfaces:** Leave War and Tracker, failure cards, navigation, reload. **Devices:** D P W L.

Fail programs and styles separately. Include hidden prefetch failure. Retry offline, restore service, leave during Retry, return before it ends, sign out during Retry, and complete a successful Retry. Test a fresh reopen note, just before and at its ten-minute expiry. Exercise a held browser reload.

**EXPECTED -** No successful page result for a failure card. A background failure stays hidden until asked for. Other pages remain usable. Failed Retry gives its visible loading round and returns the keys to Retry. Successful ordinary Retry refreshes files and reloads only under the applicable guard. A valid note is used once. Sources D1632, D1635-D1638 and the page-download contract.

#### C35. Kept, rechecked, downloaded, tiny and unknown files

**Sources:** A31, AF8, F10. **Surfaces:** Computer section, page download tags, paste, actual GitHub hosting. **Devices:** D P W.

Use cleared data, an immediate return, same-tab reload and a new tab within ten minutes. Open both downloaded pages. Compare network responses and browser resource information. Include genuine fresh bodies, unchanged answers, memory hits, a body under 300 bytes, a positive amount under half a KB, missing sizes, zero/zero beside a known size and an unavailable transfer figure.

**EXPECTED -** File counts and kept/rechecked classifications agree with the evidence. An unchanged header is not a downloaded body. Missing information is identified by browser. A partial total cannot claim completeness, and a positive amount must not become a misleading zero. Sources D2483, `timingtext.test.ts` file cases and `timing-watch.test.ts` small-file cases. RECORD any browser ambiguity about the underlying transfer.

#### C36. The actual office use case, with independent timing

**Sources:** A32, F6+F7. **Surfaces:** All pages, editor, board, report. **Devices:** D P W L R.

Use the app for a minute as a member and an admin. Sign in, open each permitted page first and again, alternate Edit Schedule and View-only Sched five times each way, open the board, type ten characters and open Leave War. Queue genuine clicks and keyboard actions while the computer is busy.

Repeat in matched OFF, folded and open runs. Use film or pictures about 50 ms apart and an independent event log. Include the first seconds of week scrolling.

**EXPECTED -** The displayed durations include genuine queueing time and agree with the independent clock within rounding and observed frame variation. The named content is actually visible. RECORD repeated differences between OFF, folded and open against the runs' own spread. Sources D2481, speed plan step 1 and its measurement section. D2482 supplies the later step's baseline checks, not a new step 1 speed limit.

#### C37. Freeze counts and figures that change without navigation

**Sources:** A33, F14. **Surfaces:** Computer section, preview cleanup, report. **Devices:** D P W L.

Introduce measured short and long stalls. Observe supported and unsupported browsers. Finish a genuine pending program or style download without changing page. Resize and copy immediately and after the update interval. Repeat on preview and plain builds.

**EXPECTED -** Freeze count, total and longest duration update once for each supported event. A browser lacking reports says so. "None" differs from unavailable. Resource and display figures refresh without a new page visit. Sources D2483, the freeze and missing-figure tests and the readout's half-second refresh contract.

#### C38. More than thirty visits, folding and two sessions

**Sources:** A34, F27. **Surfaces:** Page list, corner button, paste. **Devices:** D P W.

Complete at least 35 visits, intentionally including cancelled visits and equal-looking adjacent durations. Compare the screen, corner and paste after every boundary around 30. Repeat after same-document sign-in and a genuine reload.

**EXPECTED -** The implementation's newest 30 completed visits appear in order. The corner follows the newest completed result. A cancelled visit displaces nothing. A full reload clears history. RECORD and ASK how older same-document session rows should be presented. Sources D2481, D2483, the 30-row implementation contract and the fold-button test.

### Priority 2 - layering, control access and the actual pasted report

#### C39. Timing against every Leave War sheet and window

**Sources:** A38, F2+F17+F19, B2. **Surfaces:** All Leave War rows in section 2. **Devices:** D P W S.

Run the common instructions from the grid, My leave, Balances, Approvals and all applicable secondary doors. Open a blocking sheet with Timing folded, with it already open and after reopening where reachable. Press every foot action beneath or beside the corner, including Cancel and destructive-action questions using disposable work.

Open each child date picker, menu, question and document viewer.

**EXPECTED -** Blocking surfaces protect their controls and underlying work. Nonblocking ones leave their page available. Child controls remain above their parent and close in order. The sheet must not lose an answer to Timing. RECORD whether the developer button remains deliberately available over an otherwise blocking shade. ASK about that policy separately from any obstructed action. Sources D641, D2112, D2485, the Leave War sheet contract and the designer's reading.

#### C40. Leave War's bid note when Timing covers Manning

**Sources:** F20. **Surfaces:** Leave War grid, Manning, bid note. **Devices:** D P W S.

Cause the same new bid note with Timing absent, open over Manning, moved away and folded. Repeat beside a genuine Leave War dialog. Observe where the note appears, what it covers and whether its message remains available.

**EXPECTED -** The person sees the result of the bid. RECORD the note's choice of position and whether treating Timing as another dialog changes it. Sources D850, D2485 and the designer's reading of the bid-note positioning rule.

#### C41. Timing against Tracker's separate window system

**Sources:** A39, F2+F17, B2. **Surfaces:** Tracker, its panels and dialogs. **Devices:** D P W S.

Use a populated course, no course, a hidden chart and new unfinished work. Exercise Show All from the desktop and phone controls, marking, Find, grading legend, menus, Flex settings, Save a copy, crew/course/syllabus ordering, raw events, ball editor, information, questions, date and lull pickers, lull copy, failure and down logs, arrangement tools and a half-drawn line.

**EXPECTED -** Visible upper operations keep their own controls and closing behaviour. Timing folds only when eligible. Chart position, mark and unfinished work survive. Blocking operations prevent background actions. RECORD the same shade-policy question as C39. Sources D2112, D2485, Tracker's own controls and the designer's reading.

#### C42. Every remaining shell and schedule overlay

**Sources:** A40, F2. **Surfaces:** Navigation, both weeks, board, Admin, Inputs, Leave War and Tracker. **Devices:** D P W S.

Run the common instructions on the phone drawer, welcome message, Logic Show controls, role controls, Insights menus and dialog, Traffic, Day details, history details, duty/day/wave templates, drafts, cancellation reason, Sort all, section-default offer, publish and withdrawal questions, OIL waiting, medical move confirmation and the three move-in-progress bands.

**EXPECTED -** Opening lights agree with visible operations. Questions protect their answers. Each closing method preserves the proper lower operation. Completing or cancelling a move gives the right visible and saved result. Sources D2112, D2485, design practices section 2 and the individual surface contracts.

#### C43. Who owns Escape when the keys remain inside Timing?

**Sources:** A41, F15, B3. **Surfaces:** Timing and every overlapping layer, especially exact days, Inputs range, Type legend, bell, picked seat, ALL AVAIL, Changes and board. **Devices:** D P W.

Open Timing first and last. Deliberately return the keys to it and then to the page. Copy or drag, then use a mouse to open a newer layer that may not take focus, particularly in WebKit. Record active focus, visual order and actual closing order. Press Escape twice separately.

**EXPECTED -** Outside Timing, it must leave Escape alone. With an eligible Escape inside Timing, it folds without affecting underlying work. A key already consumed by another handler must not be consumed again. ASK which should win when a genuinely newer operation is visible but the keys remain inside Timing. Show both cases. Sources D2112, D2485 and both opening-order tests in `TimingReadout-layers.test.tsx`.

#### C44. Quiet opening, keyboard-only reopening and return

**Sources:** A42, F5+F25. **Surfaces:** Sign-in, page text boxes, Timing, board. **Devices:** D P W.

Type immediately at sign-in and while a late readout arrives. Tab and Shift+Tab through the controls. Activate Copy and X by keyboard. Reach the actual corner button through Tab, reopen with Enter and Space, and fold by Escape. Repeat over an ordinary movable window and the board. Remove the original opener by changing page.

**EXPECTED -** Quiet opening preserves the current caret. Deliberate opening takes the keys. Folding leaves useful visible focus without a scroll jump. No keys return to a removed or hidden field. RECORD whether keyboard-only entry to Timing is possible while board Tab containment is active. Sources D1646, D2483, D2485 and the quiet-opening and focus-return tests.

#### C45. Movement, folding, resizing and scroll containment

**Sources:** A43, F24. **Surfaces:** Timing title, controls, body and corner. **Devices:** D P W S R.

Use empty and 30-row reports. Drag to every edge and low on the screen. Try short taps, slow drags, flicks, curved movements, cancellation and another drag before settling. Attempt to drag on Copy and X. Fold, navigate and reopen. Resize through 619, 620 and 621, rotate, and return to the original width.

Scroll the report to both ends, then scroll outside it. Pinch over the underlying scrollable areas at the top and partway down.

**EXPECTED -** Desktop starts open, phone folded. Tools carry out their own action. The title and last row remain reachable. The stored position is usable on return within the document and resets on replacement. A swipe beginning inside must not move the page behind. Sources D686, D997, D2483, D2485 and the shared drag contract.

#### C46. What the window and corner cover, including narrow sign-in

**Sources:** A44, F18+F22. **Surfaces:** Every page, sign-in, week foot controls, board, Tracker and long lists. **Devices:** D P W S R.

Measure the default footprint, folded footprint with the longest realistic time and a deliberately moved position. Test login at 683, 768, 800, 1024, 1200 and 1366 wide. Scroll both schedules fully left and right. Press at and just beyond Timing's edges, then fold or move it and use every obstructed control. Include 1536 and 2560 zoomed-out views.

**EXPECTED -** The approved Aircrew overlap at 1366 is recoverable by folding. Both sign-in inputs and Sign in must remain practically usable. Essential actions cannot be permanently lost behind the corner. RECORD every other default overlap and ASK about unapproved coverage where access is recoverable. Sources D2483, D2485, the approved drawing and the designer's reading for other surfaces.

#### C47. Copy refused and the promised manual alternative

**Sources:** A45, AF10, F23. **Surfaces:** Timing title, rows and browser selection. **Devices:** D P W S R.

Refuse the modern clipboard method and the fallback. Test short and overflowing reports. Select several rows with a real mouse gesture. On iPhone long-press, extend the selection, use the native Copy action and paste. Look at the spacing between page names and visit tags. Press Copy again. Separately fold and reopen without another Copy press.

**EXPECTED -** The exact line under the title is "Not copied. Press again, or select the rows and copy them by hand." No false success. The proposed manual remedy works and the pasted lines remain intelligible. ASK whether folding clears the refusal or whether it must survive until the next Copy press. Sources D2485, the approved words and the refusal test.

#### C48. Copy success, fallback and answers arriving out of order

**Sources:** A46, F23, NEW. **Surfaces:** Timing, clipboard, fallback text box, focus. **Devices:** D P W R.

Copy normally, then with the older method alone. Make two different snapshots by navigating between presses. Delay their answers and return them in both orders, success then refusal and refusal then success. Fold with a request pending, reopen, navigate and copy again. Include an older modern request failing after the newer one succeeds, so its fallback runs late.

Paste after each answer, not just after the newest button message.

**EXPECTED -** A successful copy contains the snapshot taken at that press. Feedback belongs to the newest applicable request and clears after its intended interval. The fallback returns focus. A stale answer cannot revive obsolete feedback. RECORD any late replacement of the actual clipboard by an older fallback even when feedback looks correct. Sources D2483, D2485, the competing-copy tests and the designer's reading for clipboard ordering.

#### C49. Every displayed and pasted word

**Sources:** A47, F7+F23. **Surfaces:** All report sections, subtitle, copied text. **Devices:** D P W R, Edge and Firefox.

Compare Chrome, Edge, Firefox, Safari/WebKit and an unrecognised browser description. Withhold individual capabilities separately. Check high-density screens, 125% scaling, browser zoom, empty, first, repeat, downloaded and missing-data rows. Copy across midnight and reopen the following day.

**EXPECTED -** Start-up points use "at", durations use "took" where specified and under 50 ms reads "under 0.1 s". Missing, not yet, not shown, none and no page opened remain distinct. Page names, order and tags agree. Check browser/version, available cores, capped memory, screen, open duration, display scale, conditional physical pixels, kept-file rechecks and local timestamp. RECORD the inaccurate "ends in ?timing" subtitle on combined addresses. Sources D2483, D2485 and `timingtext.test.ts`, especially "reads every row of the approved mock-up word for word".

### Mandatory additional rounds

#### C50. Positive proof of each fixture and the plain-user round

**Sources:** B5, A09-A12, A25, A38-A40, F2+F5+F12, NEW. **Surfaces:** End-to-end everyday work. **Devices:** D P W.

This starts before the numbered specialist scenarios even though it is listed separately.

Through real controls create a Saturday Common Programme ALL AVAIL entry, verify its exact count, edit and close it, Undo, Redo and inspect both schedules and the board. File an input with a document, open it through the resulting views, edit, save, close, undo and reopen. Complete a Leave War task and a Tracker task, including opening and closing the associated windows. Check the bell, person, other date or period and the result after reload. Use Timing, copy the report and sign out.

Prove the fixtures the scripts depend on, including an actual picked seat, a genuine editor, a populated Tracker Show All panel, a period open for bidding and a visible board.

**EXPECTED -** The ordinary tasks work end to end and the same fresh result appears in each relevant reader. Every required setup has positive proof. No skipped action counts. Sources D1557, bug-check order sections 7.0a and 7.1, D2481 and the underlying task rulings.

#### C51. Long waits, return during recovery and browser restoration

**Sources:** NEW, extending A26+A30+A33 and F11.

**Surfaces:** Stopwatch, failed-page recovery, browser navigation and restored documents. **Devices:** D P W L.

Hold an ordinary destination around the 120-second stopwatch limit, including a completion straddling that limit. Leave and return after expiry. Leave a recovering page and return before its request resolves. Navigate away from the app and return using browser Back and Forward, distinguishing a true reload from restoration of the same document.

**EXPECTED -** No abandoned operation later produces an unrelated time or reload. A subsequent genuine visit remains measurable. RECORD the exact timeout boundary, restoration behaviour and whether a restored report can be mistaken for a fresh run. Sources the stopwatch's documented give-up rule, page Retry contract and designer's reading. ASK only if retained history or timeout presentation needs a product decision.

### Questions to reserve for the owner

| Scenario | The two cases to put side by side |
|---|---|
| C2 | A held valid press retains the old successful figure, or withdraws it before admission |
| C16, C38 | New session on the same document starts an empty report, or earlier anonymous measurements remain |
| C16 | A failed ordinary text save allows admission today, against the intended future hold in D2205 |
| C22, C23 | First visible week after an interrupted or redirected landing says first time, or is treated as already visited |
| C25 | Power Apps keeps the ordinary startup rows with their current meanings, or supplies an intelligible account of the automatic wait |
| C29 | First visits reset only on a pressed sign-in, or on other complete session remakes |
| C31 | Tracker timing ends when its cover exits, or when its actual chart or valid empty state appears |
| C39, C41 | Timing remains available during a blocking sheet, or joins the blocked background |
| C43 | Newest operation wins, or the keys deliberately left in Timing give it priority |
| C44 | Board keyboard containment excludes Timing, or there is an accessible keyboard route to it |
| C46 | Additional default coverage is acceptable, or only the Aircrew overlap was approved |
| C47 | Refusal clears on folding, or survives until the next Copy press |
| After measuring | D2484 removal after measuring step 1, or after measuring before and after steps 2 and 3 |

Do not ask the owner to settle a straightforward lost edit, covered Retry, double closure, fabricated duration, failed selection remedy or personal information in the paste. Those have independent checks.

## 2. Roll-call

### Search used

I searched production source separately from tests and followed the callers of the shared routines. The important searches, relative to `raptor-port`, were:

```text
rg -n 'timingSwitch|timingOn|timingMark|timingSink|startTimingReadout|makeTimingReadout' src
rg -n 'timingRoot|timing-pill|timingwin|readoutSections|copyText|copyOut|filesOf|downloadedBetween' src
rg -n '<FloatWin|useFloatWin\(|bystander|quietOpen|data-winid|winBox|bringForward|frontWin' src
rg -n 'useEscWindow|useEscClose|useSheetFocus|makeEscWaits|windowOverSchedule|boardEscape|keepTabOnBoard' src
rg -n 'BellButton|BellList|bellTap|openNotice|setBellList|BELLLIST' src
rg -n 'Escape|keydown|role="dialog"|<Sheet|createPortal' src
rg -n 'setPage\(|CURPAGE\s*=|openAdminUsers|openWarAt|openInputWindow|openInputsPage|openNewPeriod' src
rg -n 'setDaysWin|setInpSet|setSansSet|setInpEdit|setOilList|openAvailWinFrom|openChanges|toggleChanges' src
rg -n 'SaveBand|SaveStatus|saveWaiting|saveSending|signInWaitsForReload|takeReopen|noteReopen' src
rg -n 'topbar-h|z-index|data-placed|user-select|touch-callout|overscroll|620px|700px' src
rg -n 'ShowAll|showAllBtn|showAllTab|pgclaw|aria-busy|page-load-fail|visibilitychange' src
```

I also checked the individual page destinations, all the report tests, generated button attributes, the old scripts' queries and the actual conditional rendering around the openers.

### How to read the marks

This is a **source roll-call before the walk**, not a table of browser passes.

- **YES** means a route or drawing is present in the inspected source. The walk must still prove it.
- **NO-because** means an intentional absence or a different owner of the action.
- **MISSING** means a required protection, route or proof cannot yet be accounted for. It does not assert a reproduced product fault.

There is a single Timing rendering root outside the app's ordinary tree. Its expanded window uses the shared movable window. Its folded button is a separate rendering. Neither belongs to the ordinary front-window order.

### 2.1 The switch and Timing's own drawings

| Place | SHOW | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Ordinary address without key, C7 | NO-because hidden | NO-because OFF | YES - normal app and loading cover |
| Address containing timing only in another value, C8 | MISSING - exact key exclusion | NO-because should be OFF | YES - ordinary first screen |
| Ordinary `?timing`, C8 | YES | YES - load address | YES - start-up overlay, sign-in |
| GitHub preview, C5/C8 | YES | YES - app address | YES - preview's own data and first screen |
| Power Apps app document, C25 | YES | YES - if its query contains the key | YES - Microsoft loading and gate |
| Power Apps outer-player address, C25 | MISSING - forwarding unproved | MISSING - hosted press required | YES - enclosing player |
| Early boot before first screen, C24/C27 | NO-because mounting waits | NO-because not mounted | YES - loading claw |
| Fatal application boot failure, C26 | NO-because no completed first-screen mount | NO-because unavailable | YES - boot failure and applicable Retry |
| Desktop initial window, C44-C46 | YES | YES - Copy, X and movement | YES - underlying page, bars and windows |
| Phone initial corner, C45/C46 | YES | YES - reopen | YES - bottom actions, browser bars, safe area |
| Quiet expanded window, C43/C44 | YES | YES - interaction gives keys | YES - original caret and existing windows |
| Explicitly reopened window, C43/C44 | YES | YES - focus, X, Escape | YES - other windows still above by their own order |
| Empty corner, C38 | YES | YES | YES - bottom-left page controls |
| Corner with newest duration, C38/C46 | YES | YES | YES - wider button footprint |
| Title, subtitle, grip and X, C45/C49 | YES | YES - title drag and X | YES - Copy, refusal, close control |
| Scrollable report body, C45 | YES | YES - scroll | YES - fixed title and underlying page |
| Start-up section, C20-C27 | YES | NO-because read-only figures | YES - report row labels, values and separators |
| Page section empty, C38 | YES | NO-because no completed visit | YES - empty explanation |
| Page section first/repeat/downloaded, C28-C38 | YES | NO-because report rows | YES - visit tags, names, sizes and values |
| Computer section, C35/C37/C49 | YES | NO-because report rows | YES - long values and unavailable wording |
| Copy all, C47/C48 | YES | YES - button and keys | YES - title, X and busy result |
| Copied feedback, C48 | YES | YES - another press | YES - original button position |
| Refusal line, C47 | YES | YES - another Copy press | YES - subtitle, title, wrapping and viewport cap |
| Manual selection promised by refusal, C47 | YES - rows | MISSING - global selection restriction has no Timing exception | YES - ordinary report text |
| Pasted output, C48/C49 | YES - separate plain-text rendering | YES - clipboard and external paste | NO-because plain text has no app overlay |
| Missing browser capability, C35/C37/C49 | YES - explicit fallback wording | NO-because no measurement exists | YES - neighbouring known values |
| Automatic Microsoft wait, C25 | MISSING - no explicit first-visible automatic wait figure | NO-because no manual press | YES - ordinary startup labels |
| Tiny or partially unknown resource total, C35 | MISSING - completeness needs proof | NO-because calculated | YES - used, kept and downloaded figures |

### 2.2 Every underlying page and fixed surface

Timing is available on every completed application screen when its optional files load. The third column concerns the Timing controls and underlying controls that should remain available.

| Place | SHOW | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Username/password sign-in | YES | YES - C17/C44/C46 | YES - both boxes, Sign in, errors, warning |
| Request access | YES | YES - C17 | YES - fields, choices, refusal and submission |
| Awaiting access | YES | YES - C17 | YES - request status, Sign out, warning |
| Suspended access | YES | YES - C17 | YES - access words, applicable Sign out |
| Microsoft no answer | YES | YES - C25/C26 | YES - Retry and warning |
| Microsoft not listed | YES | YES - C25 | YES - refusal card with no ordinary sign-in |
| View-only Sched | YES | YES - C9/C10/C46 | YES - day columns, filters, highlights, search, foot and date controls |
| Edit Schedule | YES | YES - C9/C10/C46 | YES - Aircrew, edit cells, plans, warnings, foot controls |
| Scheduler Board | YES | YES - C9/C18/C43 | YES - board bar, Live Checks, search, selection, Done |
| Board preview | YES | MISSING - Timing clearance of preview controls unproved | YES - preview bar, Keep editing, Discard and load |
| Inputs List | YES | YES - C11-C13 | YES - ranges, input cards, selection, move banner |
| Inputs Calendar | YES | YES - C11-C13 | YES - days, spans, chips, document and warning marks |
| Inputs SANS | YES | YES - C11-C13 | YES - person/date cells, settings, due marks |
| Inputs Medical | YES | YES - C12/C13 | YES - as-of date, document and upchit actions |
| Quals | YES | YES - C28/C46 | YES - focused person, Add person and filters |
| Logic | YES | YES - C11/C42 | YES - settings links, Show controls and expanded text |
| Leave War grid | YES | YES - C39/C40 | YES - pinned cells, bidding, Manning, day controls |
| Leave War My leave | YES | YES - C39 | YES - person and related windows |
| Leave War Balances | YES | YES - C39 | YES - pinned headings, people, scroll and OIL controls |
| Leave War Approvals | YES | YES - C39 | YES - tabs, counts, actions and pinned headings |
| Full-screen OIL tracker | YES | MISSING - establish actual blocking order | YES - save band, controls and scrolling grid |
| OIL tracker settings | YES | MISSING - establish actual blocking order | YES - its own bar and warning |
| Tracker chart | YES | YES - C31/C41 | YES - chart, pinned controls, lines and footer |
| Tracker empty course | YES | YES - C31 | YES - legitimate empty state and page controls |
| Help | YES | YES - C28/C46 | YES - reports, fields and long lists |
| Admin | YES | YES - permitted admin, C28/C42 | YES - category controls, Users, dates, templates |
| Downloading Leave War | YES - after initial app start | YES - C30-C34 | YES - active loading claw and busy area |
| Downloading Tracker | YES - after initial app start | YES - C30-C34 | YES - active claw, delayed chart |
| Leave War failure card | YES | YES - C1/C34 | YES - Retry, explanation and top bar |
| Tracker failure card | YES | YES - C1/C34 | YES - Retry, explanation and top bar |
| Hidden retained Leave War | NO-because own content is hidden | NO-because hidden page must not respond | YES - currently showing page and Timing |
| Hidden retained Tracker | NO-because own content is hidden | NO-because hidden page must not respond | YES - currently showing page and Timing |
| Hidden or replaced week | NO-because inactive page | NO-because keys belong to active operation | YES - current page or board |
| Standalone Not saved | YES | MISSING - short-phone clearance and Retry | YES - Timing, keyboard and login/access card |
| Normal top-bar Not saved | YES | YES - C19 | YES - top controls, Retry, other warnings |
| Board Not saved | YES | MISSING - tall-phone clearance | YES - board bar and Timing |
| OIL tracker and settings Not saved, each copy | YES | YES - C19 | YES - active full-screen bar and Retry |
| Not kept on each applicable copy | YES | NO-because no Retry by rule | YES - warning and moved-down content |
| Tracker saved corner during Not kept | NO-because D1901 | NO-because status only | YES - active Not kept warning |
| OIL waiting and move bands | YES | YES - C19/C42 | YES - pending-action controls |
| Document warning and passing notes | YES | YES - where an action exists | YES - top bar, keyboard, Timing and other messages |

### 2.3 The shared movable window and other Escape owners

There are **ten ordinary users of the shared movable-window component**, one Timing user through its separate renderer, and two other movable windows sharing the lower-level placement mechanism.

| Place and opening controls | SHOW | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Calendar `days`, Inputs settings, SANS settings, SANS day, Leave War Calendar, both Logic routes | YES | YES - C11/C13 | YES - holidays, weekday headings, tabs, settings windows |
| Every weekday `everywd`, weekday heading | YES | YES - C11/C13 | YES - Calendar, effective date and choices |
| Add/change holiday `holiday`, holidays list and existing holiday | YES | YES - C11/C13 | YES - Calendar, ranges, missing-period actions |
| Inputs settings `inputsset`, Inputs gear and Logic | YES | YES - C11 | YES - unit, controls, Calendar and gear light |
| SANS settings `sansset`, SANS gear and Logic | YES | YES - C11 | YES - unit, controls, Calendar and gear light |
| Inputs day `inputsday`, calendar day | YES | YES - C11 | YES - date, list, tall/short rests and editor |
| SANS day `sansday`, date and due notice | YES | YES - C11 | YES - list, rests, Calendar, add and edit |
| Input editor `inputedit`, every Inputs mode, bell, OIL list, document and Leave War routes that land on Inputs | YES | YES - C3/C11/C12 | YES - editor marks, question, date picker, documents and lower day |
| OIL day list `oilday`, holiday creation/change, bell, duty sign-off, restoration and ordinary-day routes | YES | YES - C10/C11 | YES - dates, affected people, editors and questions |
| Leave War day `lwday`, date and day controls | YES | YES - C11/C39 | YES - grid, related people, rests and remaining-row foot |
| Timing `timing`, quiet mount and corner | YES | YES - C43-C45 | YES - report controls and all ordinary surfaces |
| ALL AVAIL `avail`, count on each eligible week/board row and version | YES | YES - C10 | YES - count, OIL, tabs, resize handle and board |
| Changes `chg`, daily chips, Edit clock, board History | YES | YES - C10 | YES - day/week, New, All, To go out, grouping and resize |
| Input editor outside Inputs | YES - blocking variant | YES - C12 | YES - veil, parent schedule or Leave War, confirmations |
| Top-bar bell `notifyBell` | YES | YES - C3/C4/C28 | YES - unread and priority marks, list and bar |
| Board bell `sbBell` | YES | YES - C4/C9/C28 | YES - board controls, focused seat and list |
| Shared bell list | YES - one rendering | YES - C3/C4 | YES - whichever bell opened it, windows beneath |
| Board's separate Escape/Tab handling | YES - board itself | YES - C9/C14/C43/C44 | YES - every board layer and active cell |
| Week calendar, view desktop and phone buttons | YES | YES - C13 | YES - week, month/year choice, filters |
| Week calendar, edit desktop and phone buttons | YES | YES - C13 | YES - edit week and controls |
| Week calendar, board date button | YES | YES - C9/C13 | YES - board and its bar |
| Day details | YES | YES - C9/C42 | YES - day opener and schedule |
| Traffic | YES | YES - C9/C42 | YES - marks, editable/read-only versions and schedule |
| History detail bubble | YES | YES - C10/C42 | YES - Changes, selected row and underlying schedule |
| Insights menus, both schedules and board | YES | YES - C9/C42 | YES - nearby filters, More menu and underlying page |
| Insights dialog | YES | YES - C42 | YES - modal shade, figures and controls |
| Duty templates | YES | YES - C42 | YES - Admin/schedule and template choices |
| Day templates | YES | YES - C42 | YES - Admin/schedule and question layers |
| Wave templates | YES | YES - C42 | YES - schedule/board and editor |
| Draft plans | YES | YES - C9/C42 | YES - preview and plan questions |
| Cancel reason | YES | YES - C9/C42 | YES - board, reason field and answers |
| Sort all | YES | YES - C9/C42 | YES - board and sort answers |
| More, + Block, + Wave, jet stores and template menus | YES | YES - C9/C42 | YES - each opener, adjacent controls and selection |
| Section-default, publish, withdrawal and draft questions | YES | YES - C42 | YES - proposed change and answers |
| Type legend, span and date pickers, month/year jump | YES | YES - C12/C13/C43 | YES - editor, parent calendar and other choices |
| Hanging input-card question | YES | YES - C3/C12 | YES - card, editor and parent window |
| Document viewer and document question | YES | YES - C12/C39 | YES - viewer controls, documents and originating window |
| Upchit, medical clash, OIL and move confirmations | YES | YES - C12/C42 | YES - proposed action and underlying record |
| OIL waiting question | YES | YES - C19/C42 | YES - focused box, warning and answers |
| Phone navigation drawer | YES | YES - C28/C42 | YES - navigation, account, role switch and Logout |
| Welcome back | YES | YES - C28/C42 | YES - underlying first page, Check my quals |
| Logic Show and role controls | YES | YES - C29/C42 | YES - expanded content, account and current role |

### 2.4 Leave War and Tracker's own systems

The roll-call must not stop at the shared component. These systems have their own stacking and key handlers.

| Place | SHOW | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Leave War Person, from grid and My leave | YES | YES - C4/C39 | YES - page, person actions and documents |
| Selected days | YES | YES - C4/C39 | YES - grid selection and other windows |
| Required figures | YES | YES - C4/C39 | YES - grid, figures and controls |
| Grades | YES | YES - C4/C39 | YES - grid and grade details |
| New leave war | YES | MISSING - verify shade and corner order | YES - dates, answers and underlying windows |
| Open for bidding and exact days | YES | MISSING - verify both listener orders | YES - sheet, calendar, ranges and corner |
| Events list and event note | YES | YES - C39 | YES - event controls and child actions |
| Edit event and event presets | YES | YES - C39 | YES - parent sheet and questions |
| Settings, palette, counters, Manning and rename | YES | YES - C39/C40 | YES - grid, choices and notes |
| Bid picker and filed leave | YES | MISSING - test foot controls and sheets over sheets | YES - documents, leave details and questions |
| Credited OIL and award | YES | YES - C39 | YES - record, related list and answers |
| Posted in and posted out | YES | YES - C39 | YES - person, dates and questions |
| Closed bidding and pending bid | YES | YES - C39 | YES - next actions and Inputs route |
| Day list and remarks | YES | YES - C39 | YES - personnel, chips and document viewer |
| Fly-day editing and details | YES | YES - C39 | YES - day, date and supporting controls |
| Balances, Approvals, legends and under-manning details | YES | YES - C39 | YES - their originating tab, pinned content and action rows |
| Clash routes and questions | YES | YES - C28/C39 | YES - conflicting entries and destination |
| OIL tracker and its settings | YES | MISSING - test both blocking presentations | YES - grid, bands, OIL actions and settings |
| Tracker Show All desktop | YES | YES - C4/C41 | YES - course chart and selected mark |
| Tracker Show All phone tab | YES | YES - C4/C41 | YES - phone controls and list |
| Tracker marking and information | YES | MISSING - corner/shade ownership unproved | YES - chart, selected event and questions |
| Find and grading legend | YES | YES - C41 | YES - matches, colours and chart |
| Tracker menus, Flex and Save a copy | YES | YES - C41 | YES - menu, settings, input and answers |
| Crew/course/syllabus ordering | YES | YES - C41 | YES - lists, position and arrangement controls |
| Raw events and ball editor | YES | YES - C41 | YES - event list and selected item |
| Dates, lull picker and lull copy | YES | YES - C13/C41 | YES - partial selection and parent |
| Failure and down logs | YES | YES - C41 | YES - entries and questions |
| Arrangement and half-drawn line | YES | YES - C4/C41 | YES - unfinished line, chart and selected endpoint |
| Tracker outstanding-work question | YES | YES - C28/C41 | YES - Logout, page change and unfinished work |

For these rows, a MISSING shade check applies to every related blocking variant, not just the named example. Test each at its own layer.

### 2.5 Navigation roll-call, one entry per opening action

The search found a central change-of-page writer and nine report names. The navigation evidence must prove which screen actually appeared.

For each route use a different starting page and then the same destination where the door permits it. The last column answers whether the person remains on the starting page.

| Opener | Destination or action | Still on original page? |
|---|---|---|
| Desktop top navigation, each of nine links | Named permitted page | NO-because destination differs |
| Desktop navigation by keyboard, each link | Same named page | NO-because destination differs |
| Phone Menu, each offered link | Named permitted page | NO-because destination differs |
| Re-select current page | Same page | YES |
| Admin waiting-count badge on Admin link | Admin | NO-because it is the Admin navigation link |
| Role badge on Edit Schedule | View-only Sched | NO-because edit access is removed |
| Role badge on Admin | View-only Sched | NO-because admin access is removed |
| Phone drawer role switch on each of those pages | View-only Sched | NO-because access changes |
| Role switch on another permitted page | Current permitted page | YES |
| Role or session replaced by another action | Actual permitted replacement | NO-because session may reset |
| Welcome back, Check my quals | Quals, correct person | NO-because it navigates |
| Quals, + Add person | Admin, Users, New person | NO-because it navigates |
| Either bell, waiting access priority | Admin, Users | NO-because priority is a jump |
| Either bell, new bug priority | Help | NO-because priority is a jump |
| Either bell, unanswered own OIL question | Inputs, matching input and question | NO-because priority is a jump |
| Admin OIL question covered by holiday notice | Bell list and holiday route | YES - priority exception |
| Bell clearing its own alert | Clears the light | YES |
| Ordinary bell press | Open or close bell list | YES |
| Posting notice, active person | Admin, Users, intended row | NO-because it navigates |
| Posting notice, archived person | Admin, Users, Archived and intended row | NO-because it navigates |
| Posting notice, deleted person | Read the line only | YES - D1691 |
| Ordinary input or medical notice | Inputs and matching editor | NO-because it navigates |
| Deleted input notice | Message, no editor | YES |
| SANS due notice | Inputs, SANS, first due day | NO-because it navigates |
| Leave War ordinary notice | Correct period, person and date | NO-because it navigates |
| Leave War moved notice | New date and destination | NO-because it navigates |
| Leave War bidding notice | Correct period and first applicable day | NO-because it navigates |
| Public-holiday notice | OIL day list for the live span | YES |
| OIL day list, listed input | Inputs and matching editor | NO-because it navigates if elsewhere |
| Leave War clash with Inputs route | Inputs and intended editor | NO-because it navigates |
| Leave War clash fallback to an input | Inputs and intended editor | NO-because it navigates |
| Closed bidding, Open the Inputs page | Inputs without an invented editor | NO-because it navigates |
| Filed leave and its document or edit doors | Actual viewer/editor or Inputs as offered | YES if the viewer remains on Leave War, otherwise NO-because the door navigates |
| Calendar holiday list, missing-period action | Leave War, new-period form with dates | NO-because it navigates if elsewhere |
| Add/change holiday, missing-period action | Leave War, new-period form with dates | NO-because it navigates if elsewhere |
| Schedule missing OIL period, create action | Leave War, created period | NO-because creation succeeds |
| Schedule missing period, refusal or overlap | Explanation, no unintended switch | YES |
| Undo from outside the affected page set | Recorded primary page | NO-because Undo returns there |
| Redo from outside the affected page set | Recorded primary page | NO-because Redo returns there |
| Undo or Redo already in the affected set | Retain permitted current page | YES |
| Top-bar Logout with unfinished Tracker work | Tracker and its question where required | NO-because work needs attention |
| Drawer Logout with unfinished Tracker work | Same Tracker route | NO-because work needs attention |
| Ordinary accepted sign-in | Week, measured as sign-in | NO-because the signed-in app replaces sign-in |
| Ordinary Retry sign-in, Leave War | Leave War directly | NO-because the destination is restored |
| Ordinary Retry sign-in, Tracker | Tracker directly | NO-because the destination is restored |
| Power Apps successful Retry reopen, each page | Restored permitted destination | NO-because a different page is selected |
| Board opening, day change or closing | Operating within Edit Schedule | YES |
| Tabs, filters, calendar, menu, setting, ordinary window | Current page | YES |
| Browser Back or Forward | Actual browser destination | MISSING - document restoration needs C51 |

The nine names are View-only Sched, Edit Schedule, Inputs, Quals, Logic, Leave War, Tracker, Help and Admin.

Members and admin member-view users do not get Edit Schedule or Admin as ordinary page links. Tracker's File actions have their own access rules. A master admin, ordinary admin, member and admin in member view need role-appropriate fixtures. An access-only account has no signed-in page to time.

### 2.6 The readings and their consumers

This is the additional quantity roll-call required by section 6.

| Measurement or state | Writers/readers and check |
|---|---|
| Switch | Address at document load, conditional download, mark collection, listeners, root, window and corner. C7-C8 |
| Site answered | Navigation response, displayed point and paste. Missing response separately. C20/C24/C49 |
| App loaded | Entry boot mark, hidden-start flag, report and paste. C20/C24/C25 |
| First screen | Boot dismissal, ordinary sign-in detection, automatic entry and access outcomes. C20/C24-C26 |
| Sign-in duration | Password acceptance, reload gate, reset, ordinary landing, replacement destination, hidden or abandoned wait. C2/C16/C21-C23 |
| Page duration | Every actual navigation, active section, busy status, cover, failure card and final-frame recheck. C28-C34/C51 |
| First versus repeat | Initial week assumption, successful completion, hidden wait, aborted visit and session reset. C22/C23/C29/C30/C38 |
| Per-page downloaded amount | First Leave War and Tracker visits, overlap interval, exclusions, kept body and unknown information. C32-C35 |
| Page sequence | Incoming events, retained 30, newest row, corner and clipboard. C38/C48 |
| Freezes | Observer availability, count, total, longest, delayed redraw and paste. C37 |
| App files | Same-origin resource list, size availability, body totals, kept and asked-again counts. C33/C35/C37 |
| Computer | Browser family/version, memory, processors, screen, window, scale, elapsed time and local clock. C49 |
| Copy outcome | New request, fallback, success timer, failure, newer press, fold and old delayed answer. C47-C48 |
| Position | Initial width, current width, remembered box, top bar, board bar, warning, preview and viewport. C17-C19/C45-C46 |
| Escape ownership | Capture and bubbling handlers, actual keyboard location, front order, bell, armed seat, question and board. C3-C4/C9-C15/C39-C44 |

### 2.7 Rows by kind of change

| Kind | Applies and required check |
|---|---|
| Visible interface and shared drawing | YES. Every roll-call row at both widths, including the screen underneath. |
| New floating surface | YES. Open over every full-screen and fixed surface. Test the centre and edges with `elementFromPoint`, verify containment and then press. |
| Competing paint states | YES. Activate both states through controls. Check hover, computed style, actual pixels and which control receives the press. |
| New control, gesture or mode | YES. Complete section 3 for OFF, initial, folded, reopened, movement, copy, keyboard, reload and hidden states. |
| Wording and shared report writer | YES. Compare visible, copied and manually selected words, every missing-data variant and the approved drawing. Search individual words and phrases if changed. |
| Navigation | YES. Each opener in section 2.5 receives its own result, including no-navigation outcomes. |
| Changed quantities | YES. Complete section 2.6, including consumers, early exits, absence meanings and the corner reading. |
| Rules and logic | YES. Check D2481-D2485 and each relevant shared rule against its actual surface and state. |
| Cross-application seams | YES. Both sides of Inputs, Leave War, Tracker, schedule and bell transitions. Check the fresh downstream record. |
| Roles and permissions | YES as exposure and regression coverage. Admin, member, member view and access-only states, with the appropriate records and available actions. |
| Performance | YES. Existing ceilings plus independent product measurements. Do not enlarge an allowance to make the comparison pass. |
| Cross-platform | YES. Desktop and genuine touch actions, WebKit and identified physical-device checks. |
| Listener above its component | YES. Timing key capture, ordinary window bubbling, bell, board, retained pages, hidden and covered layers, pending copy, page observers and visibility changes. |
| Removed or replaced control, event or way out | YES for the changed Escape handling. Prove prior closing, focus, restoration and cleanup behaviour. No removed physical button was found. |
| Skipped call or different branch | YES. OFF download, quiet focus, Timing outside front order, excluded board overlay, cancelled waits, blocked sign-in, Power Apps freshness bypass. Name what still runs. |
| Wait/reload | YES. States by actors by order, including another person, sending work, a delayed request, page departure, document warning and restart. |
| Saved data | YES for the no-write promise and protection of ordinary writes. Compare real contents, first and subsequent writes, cleanup, recovery and reload. No new Timing store is intended. |
| Several writers or replaced record addresses | No Timing writer or replaced saved address. Exercise existing preview and app writers in C5/C6 and demonstrate the absence of a Timing write. |
| Two-tab storage | YES for preview isolation and delayed cleanup. Second tab open before the relevant later write. |
| Component in a second home | YES for shared presentation and repeated controls. Scope queries to the visible week, board, window, sheet and separate Timing root. |
| Multiple drawn copies | YES. Both bells, four week-date controls, board controls, warning copies, desktop/phone Show All and report versus paste. Inspect the visible copy. |
| Part drawn inside another owner's surface | YES. Hanging questions, viewer, menus, date layers and focus management. Test both owners' outside press, forward press, answers, Escape and focus. |
| New kind of record | YES for the temporary timing events. Exercise boot, first screen, sign-in, page, hidden, reset and cancellation branches. No new business-record kind. |
| A writer reporting nothing happened | YES for absence of a timing result. Cover same-page, failed, hidden, interrupted, expired and refused operations. No changed saved-command return was found. |
| Second answer to an existing question | YES for page readiness, transfer classification and visible versus copied values. Compare the answers directly. |
| Selector removal or movement | No removed production selector established. Script queries have drifted and require positive matches and a review of each reader. |
| Dry-run business save | NO-because Timing does not try and roll back a business save. |
| Changed filing, availability, away status or published-day settings | NO-because those decisions are unchanged. Their existing readers still matter for C10/C50. |
| Changed money, entitlement or issued record | NO-because Timing has no such writer. Use real affected surfaces to catch accidental interference without treating this as a new entitlement calculation. |
| New print or user-download output | NO-because Copy all writes text to the clipboard. The measured program downloads are covered separately. |

### 2.8 State by reading

Each entry here applies to the expanded drawing and to the paste where present.

| State | Startup points | Sign-in duration | Pages and corner | Computer and copy |
|---|---|---|---|---|
| OFF | Absent C7 | Absent C7 | Absent C7 | Absent C6-C7 |
| First ordinary screen | C24 | Not yet C24 | Empty C38 | C35/C37/C49 |
| Wrong password | C2 | No successful change C2 | Unchanged C2 | C47-C49 |
| Correct but held press | C2 | RECORD C2 | RECORD C2 | C6/C48 |
| Ordinary admitted week | C24 | C36 | No invented landing row C23 | C49 |
| Direct Retry landing | C22 | No delayed week C22 | C22 | C35 |
| Interrupted landing | C23 | No later completion C23 | C23/C30 | C49 |
| Hidden start | C20 | Next real press C21 | C21 | C35/C37 |
| Hidden later | Retained C21 | Dropped if pending C21 | C21 | C37 |
| Automatic Microsoft admission | RECORD C25 | No invented press C25 | C25/C26 | C35/C49 |
| Access or Microsoft refusal | C17/C25 | No successful week C25 | No prohibited destination C25 | C26/C49 |
| First normal page | Retained C28 | Retained C28 | First C28 | C35/C49 |
| First downloaded page | Retained C32 | Retained C32 | C31-C35 | C35/C37 |
| Repeated or same page | Retained C30 | Retained C30 | C30/C38 | C49 |
| Failed/abandoned page | Retained C30 | C21-C23 | No row C30/C34 | C35 |
| 30 and over | Retained C38 | Retained C38 | C38 | C48/C49 |
| Same-document admission | C16 | New accepted press C16 | RECORD C38 | C6/C48 |
| Full reload | Fresh C24 | Fresh C16 | Empty C38 | Fresh C35/C49 |
| Unsupported browser information | C49 | C49 | C35 | C35/C37/C49 |
| Fold/reopen or copy pending | Retained C45 | Retained C45 | C38/C45 | C47/C48 |

For every cell also vary the role, order, missing capability and active warning where meaningful. A retained result must be compared with the earlier photograph or recorded snapshot.

## 3. Door check

The switch is read once per document. Folding is not switching off.

| Action and state | Actual control | Coverage or gap |
|---|---|---|
| Switch on from an ordinary address | Add the timing query and load the address | C8/C24 |
| Switch on alongside other parameters | Add the genuine timing key | C8 |
| Switch on in preview | Preview address and query | C5/C8 |
| Switch on in Power Apps | The app frame's query | C25. Outer-player route MISSING until proved |
| Switch off while open, folded, moved or copying | Remove the key and load the address again | C7/C8/C45/C48 |
| Switch off without reloading | NO-because there is no in-app switch | Intentional startup-only mode, C8 |
| Initial desktop opening | Automatic after first screen | C24/C27/C44 |
| Initial phone folding | Automatic after first screen | C27/C45 |
| Open empty corner | Timing button | C38/C44 |
| Open corner showing a result | Timing and newest duration button | C38/C44/C46 |
| Open above an ordinary page or window | Corner button wherever reachable | C39-C46 |
| Open above a blocking layer | Corner if actually exposed | C39/C41, ASK about intended ownership |
| Close by X | Window X | C44/C45/C47/C48 |
| Close by keyboard X | Tab, Enter or Space | C44 |
| Close by Escape inside | Escape while the keys are in Timing and the key is eligible | C43/C44 |
| Escape outside | Normal operation's control and Escape | C3-C15/C39-C44 |
| Escape already used | Earlier eligible handler | C13/C43 |
| Escape held or during composition | Physical keyboard | C14 |
| Close by pressing outside | NO-because Timing is nonblocking and has no such close | C45/C46 |
| Close by Cancel, Done or Save | NO-because Timing offers none | Other windows use their own C9-C13/C39-C42 |
| Bring another window forward | Press that window or its other opener | C10/C11/C43 |
| Press Timing while another window is up | Press inside Timing | C43/C44. Must not reorder the ordinary windows |
| Copy before sign-in | Copy all | C24/C47-C49 |
| Copy empty report | Copy all | C38/C49 |
| Copy populated or full report | Copy all | C36/C38/C48 |
| Copy while folded | NO-because the body and Copy are absent | Reopen first, C38/C44 |
| Copy while an answer is pending | Press Copy all again | C48 |
| Copy after success | Copied button or restored Copy all | C48 |
| Copy after refusal | Copy all | C47/C48 |
| Manual copy after refusal | Mouse selection or iPhone selection menu | MISSING protection for this remedy, C47 |
| Older clipboard fallback | Automatic fallback after modern refusal | C48 |
| Fold while copying | X or eligible Escape | C48 |
| Fold after refusal, reopen | X or Escape then corner | C47, ASK |
| Drag expanded window | Grip or title bar | C45 |
| Drag by Copy or X | NO-because tools are excluded from dragging | Negative press C45 |
| Drag folded corner | NO-because no corner drag is offered | C45/C46 |
| Resize Timing by a corner | NO-because Timing has no resize handle of its own | Resize viewport C45 |
| Resize ALL AVAIL or Changes | Their resize control | C10/C18 |
| Scroll report | Wheel, trackpad or touch in the body | C45 |
| Scroll page behind | Gesture outside Timing | C11/C45/C46 |
| Operate at either scroll end | Continue same gesture | C45 and physical phone look |
| Rotate or change display width | Browser/phone controls | C17-C19/C45/C46 |
| Keyboard-only entry and return | Tab, Shift+Tab, Enter, Space, Escape | C44. Board route needs RECORD |
| Reload normally | Browser Reload | C16/C24/C38 |
| Reload after ordinary page Retry | Failure-card Retry and permitted reload | C1/C22/C34 |
| Reload on Power Apps Retry | Failed-page or Microsoft Retry as applicable | C25/C26 |
| Sign out from shell | Logout | C2/C16 |
| Sign out from phone drawer | Drawer Logout | C2/C16/C28 |
| Sign out from ordinary access screen | Sign out | C17 |
| Power Apps in-app Logout | NO-because the player owns sign-out | C25/C26 |
| Wrong sign-in | Sign in or Enter | C2 |
| Correct but held sign-in | Sign in or Enter, repeated while held | C2 |
| Accepted same-document sign-in | Sign in or Enter after failed text save | C16 |
| Sign in after real reload | Sign in or Enter on replacement screen | C2/C16/C22 |
| Automatic admission or access change | Player answer or session transition | C25/C29 |
| Hide before entry executes | Browser tab or application switch | C20 |
| Hide during a measured action | Browser tab or application switch | C21 |
| Return after hiding | Browser tab or application switch | C20/C21 |
| Leave the app and return | Browser Back/Forward | C51 |
| Clear individual results | NO-because no such control exists | C38, document replacement starts afresh |
| Retry a failed optional Timing download alone | NO-because no such control exists | C27, ordinary reload is the available route |

### Orders that must be written into the walk sheet

These are crossed with the scenarios above, not optional variations.

| Pair | Orders |
|---|---|
| Timing and another layer | Timing first, other first, press lower again, fold while upper remains |
| Bell and another operation | Bell first, bell last, priority route instead of list, outside dismissal before Escape |
| Seat and movable window | Seat first, window first, pick again after opening, press window again |
| Warning and window | Warning first, window first, warning changes height, warning clears |
| Timing and Copy | Copy then fold, fold then reopen and copy, copy twice, late success and late refusal |
| Save and Logout | Edit then Logout, sending then Logout, warning before/after Logout, recover before/after another admission |
| Save and page Retry | Pending before press, pending while fetching, pending at completion, recovery after refusal |
| Page and hiding | Hidden first, hidden before finish, between frames, after completion |
| Prefetch and visible visit | Before, during and after real completion |
| Role and navigation | Navigate then switch, switch then navigate, hidden change, midnight, reopen |
| Edit and Undo | Edit, inspect, Undo, inspect, Redo, inspect, reload and inspect again |

**No requested action is left without a scenario.** The uncertain hosted query route, manual-copy gesture, blocking-layer policy and board keyboard route remain explicitly unproved.

## 4. Sizing

### 4.1 Five sizing lines for the sheet

1. **Type - B, C, A, E, with G at the reload boundary.** B for the readout window and rows, C for the hidden mode and controls, A for elapsed-time and transfer calculations, E for overlapping geometry and G for the real reload and session interactions. Permissions and published records are regression surfaces. This is a current change being checked after a large merge, so R alone would understate it.

2. **What only a walk can find -** Real visibility, loading and first-frame timing, actual clipboard and selection, native focus, windows covering answers, a bell taking or losing Escape, a background page intercepting keys, a redirected sign-in, a missing opening control, interference with saving and the production download graph. Existing tests cover much of the repeated calculation and event handling. They cannot establish the visible result.

3. **Ledger evidence -** The permitted 24 November entry, line 416, records B/C/A, 35 scenarios in five rounds, 175 pictures, desktop 1366, a browser started at 125%, phone 390, 1024x600, 320x568, WebKit and 4x slowdown. Seven initial faults and two more on re-checks, one wording change and about twenty faults in the walk scripts. The recorded outside-clock comparison was within 0.05 seconds. Time and cost were not measured. That figure is historic evidence, not a universal acceptance threshold.

4. **Walk chosen -** 51 combined scenario families. Four Sonnet 5.5 assignments and a separate Astra assignment, described below. Every roll-call row remains. Include the ordinary and alternative builds, all defined roles, P, D, W, S, L, neighbouring real 125% heights, widths 619/620/621 and 699/700/701, 1200, 1536 and 2560 where relevant. Named tests carry only repeated calculations listed below. Allow approximately 4-6 hours elapsed for a prepared parallel first round including host review, with further time for repairs and re-walks. The first round requires the old drivers to be repaired first.

5. **After the walk -** Opus records actual completed cases, open cases, findings by source and unique walker, pictures inspected, time and re-checks in the ledger before the closing report. Reconsider the size after any fault or MISSING row. Include the Model B tally where still applicable. No new ledger entry has been made during this read-only assignment.

### 4.2 Drawing check

The approved source is the 24 November drawing under D2483:

https://claude.ai/artifact/7bgefju2mwrGJzc2ACSExS

The five follow-up choices under D2485 are here:

https://claude.ai/artifact/WCK67fDkHXbTJDiqwy26M3

I found no Timing-specific drawing-check part list in the supplied export. I could not inspect the withheld pictures or verify the original drawing visually.

**Before the walk, establish the drawing and its part list under D1494/D1495.** Include the following parts.

- Desktop position and phone foot position.
- Grip, title, subtitle, Copy, X and their alignment.
- Section headings, row labels, tags, figures, gaps and scrolling ends.
- Empty corner and corner with a duration.
- Refusal line and successful-copy feedback.
- Placement under the active bar and warnings.
- Actual overlap with the 1366 Aircrew list.

Use the existing approved warning comparisons where relevant, including `save-band.mjs` and `not-kept-band.mjs`. They do not substitute for checking Timing's own position.

A screen represented by only one approved size needs its other size walked. Compare the drawing again after any relevant repair.

### 4.3 Fixture to hand every walker

Use a fresh copy for each assignment.

- Published Saturday, an unpublished Sunday, an adjoining weekday and a subsequently declared holiday.
- Populated and empty board days. Flying, duty, simulator, ground, Common Programme, cancelled, unavailable and information-only rows.
- ALL AVAIL and named-person entries, a picked seat, warning marks, parked plan, pending amendment, New and older Changes, mixed issues.
- New and existing inputs, long text, several people, document, medical and upchit cases, SANS due days, OIL questions and a fresh holiday change.
- Leave War with multiple periods, closed and open bidding, exact days, a clash, filed leave, unfinished bid, posted person, award, documents, Balances and Approvals.
- Tracker with a genuine empty state and a course containing several marks, a hidden chart, unfinished work, a partially drawn line and a lull.
- Admin, ordinary member, member view, pending request, suspended account, access priority, bug priority and a separate ordinary bell list.
- Separate controlled refusal, storage-unavailable, truly delayed-write and recoverable save setups.
- Empty, one-row, mixed, 30-row and overflowing reports.

A permanent `?savefail` run proves refusal. A separate recoverable failure is needed to prove successful Retry.

### 4.4 Parallel walker assignments

The estimates below are my planning estimates for new evidence, not timings from November.

| Walker | Own assignment | Estimated active time |
|---|---|---:|
| Sonnet 1 | C1-C8, C16, C20-C27. Save protection, build and switch comparisons, admission, preview and Power Apps | 150-210 min |
| Sonnet 2 | C9-C15, C28-C29, C42, C50. Ordinary shared windows, page routes, keyboard and complete plain-user round | 180-240 min |
| Sonnet 3 | C17-C19, C39-C41, C43-C46. Phone first, all layers, drawings, geometry and focus | 180-240 min |
| Sonnet 4 | C30-C38, C47-C49, C51. Independent clocks, downloads, reporting, clipboard and long waits | 150-210 min |
| Astra | Separate adversarial brief targeting the cases below, with its own added checks | 100-150 min |
| Opus host | Check premises and drawing, inspect deciding pictures, reproduce findings and reconcile results | 60-120 min, partly concurrent |

Give each walker only its assignment, fixture recipe, applicable lessons and the common evidence requirements. Name `docs/walk-scripts.md` in each brief.

**Astra's independent walk brief should concentrate on producing a convincing wrong result.** Include C1-C4, C8, C16-C18, C20, C22-C23, C25, C31, C33, C35, C39, C41, C43, C47-C48 and C51. In particular press the final Apply, Save, Retry or Copy after switching windows, roles, pages or visibility. Have it devise additional cases independently.

Sonnet's evidence signs off the walk under D4001. Astra's unique findings count after host reproduction. Astra's passes do not replace missing Sonnet evidence.

Use a frozen served folder for each round, separate browser contexts and fresh storage. Use booked browser places. Separate ports where available, or the same frozen server with strictly separate browser storage. Do not rebuild under a walker. Each returns a filled table and pictures. Opus opens every failure and every high-consequence pass, including saved data, roles, OIL and the published schedule, and reproduces every proposed finding.

A failure to reproduce needs a recorded disposition and the evidence that disproves it.

### 4.5 What scripts and eyes each carry

| Scenarios | Scripted browser work | Walker's own inspection |
|---|---|---|
| C1-C2, C16 | Controlled write states, recorded actors, reloads, elapsed times and persisted results | Actual warnings, handover between people and loss of work |
| C3-C4, C9-C15, C39-C44 | Exact openers, active element, visibility, counts, actions and key sequences | Correct layer, focus meaning, unchanged unsaved work and first-frame result |
| C5-C8 | Build graph, file requests, stored contents, query matrix and baseline differences | Correct first screen, accidental activation and meaningful report content |
| C17-C19, C45-C46 | Heights, rectangles, hit tests, resizing, scrolling and touch sequences | Obscuration, recovery, keyboard, clipped actions and actual motion |
| C20-C27 | Genuine visibility, delays, admission outcomes and independent clocks | What the person actually sees, especially Microsoft startup |
| C28-C30 | Route-by-route expected result and row changes | Intended person, date, role, mode and visible completion |
| C31-C38 | Film timestamps, file ownership, cache evidence, network timing, stalls and sequence checks | Genuine content readiness and misleading classifications |
| C47-C49 | Clipboard capture, delayed outcomes, text comparison and capability matrix | Real manual selection, spacing, exact wording and meaning to the recipient |
| C50 | Reproducible end-to-end fixture and independent record checks | Everyday usability and inspection of all affected readers |
| C51 | Long waits, restoration and competing recovery requests | Whether the visible result belongs to the current operation |

None of the 51 families can be signed off solely by a unit test.

### 4.6 Named existing tests that can carry repetition

These are tests inspected in the export, not tests run during this assignment.

| Test | Repeated claim it can carry | Limit |
|---|---|---|
| `timing.test.ts` - is on for ?timing, ?timing=1 and ?timing among other switches; off otherwise | Existing recognised query forms | Direct calculation. Does not prove redirect or resource behaviour |
| `timing.test.ts` - off, a page change marks nothing | Repeated OFF mark suppression | Does not inspect the built download |
| `timing.test.ts` - a page change is marked with the page asked for; staying on the same page is not | Same writer's repeated equality check | Does not prove any particular opener works |
| `timing-watch.test.ts` - the frame that would finish it re-checks the page: shown no longer, no row | Repeated final-frame cancellation | Controlled frame progression, not real drawing |
| `timing-watch.test.ts` - a wait that spans the tab being hidden is dropped, never counted | Repeated hidden-wait arithmetic | Does not prove genuine hidden startup |
| `timing-watch.test.ts` - a page asked for by a tap the app heard late: the wait before it heard counts | Repeated press timestamp arithmetic | Does not establish queueing on the office computer |
| `timing-watch.test.ts` - a stamp on another clock (after the mark, or more than a minute before it) is not used | Invalid timestamp branches | Direct inputs only |
| `timing-watch.test.ts` - a small file told "unchanged" is not downloaded; the same file sent whole is | Repeated known transfer combinations | Browser classification still walked |
| `timing-watch.test.ts` - the Tracker's download never counts the Leave War's files, nor the Leave War the Tracker's | Known opposite-page filename exclusions | Does not prove actual overlap or shared-file ownership |
| `timingtext.test.ts` - a time is in seconds to one place, and anything under a twentieth of a second reads "under 0.1 s" | Repeated rounding boundaries | Direct formatting only |
| `timingtext.test.ts` - a size is in KB, or MB from 1,000 KB | Repeated normal size conversions | Tiny positive totals still need C35 |
| `timingtext.test.ts` - a file smaller than the answer's header, told "unchanged": kept, not downloaded | Known 300-byte answer arithmetic | Does not establish actual GitHub responses |
| `timingtext.test.ts` - reads every row of the approved mock-up word for word | Pinning the ordinary report wording | Does not prove appearance or all missing-data combinations |
| `timingtext.test.ts` - his 125% screen: the scale is named for what it is, and the screen given in its own pixels | Repeated scale calculations | Real scaled windows still required |
| `TimingReadout.test.tsx` - two copies at once: only the newest press may say "Copied" | Repeated feedback ordering | Does not establish the contents of the actual clipboard |
| `TimingReadout-layers.test.tsx` - the BEFORE and AFTER listener cases | Repeated synthetic key dispatch ordering | Does not prove those physical layers are reachable in either order |

The component tests exercise the renderer with supplied data and simulated events. They do not provide a browser layout, native focus sequence or production clipboard.

### 4.7 November script audit

I checked the numbered scripts, shared helper, separate hidden-tab driver and five diagnostics.

**No November script is sufficient unchanged as the complete December walk.** Many individual steps remain useful.

| November step | December decision |
|---|---|
| W1a-c | RETAIN. Ordinary absence and request checks. Extend to all builds and later navigation. |
| W1d | UPDATE. Supply `TW_MAIN` from the exact merged-in main baseline. Compare dependency relationships and multiplicity, not just names in sets. |
| W2 | EXTEND. Retain recognised forms. Add nested question marks, values, fragments, duplicates, real redirects and requests. |
| W3 | REPAIR. Storage keys alone do not establish unchanged contents, IndexedDB, cookies or outgoing traffic. |
| W4 | REPAIR. Desktop position and ordinary drag remain useful. Require genuine phone touches, current bars, settled placement, keyboard, orientation and proof the report was open when read. |
| W5 | REPAIR. Retain the external timestamp work. Its readiness signs resemble Timing's own, its press can be overwritten and its tolerance is too broad to establish every displayed figure. Add independent film and the final recheck. |
| W6 | RETAIN AND EXTEND. It is an early departure after sign-in, not a sign-out test. Prove the selected departure interval and the first later visit to the week. |
| W7 | REPAIR. The first failure-card row check reads the phone while folded. Unfold first. Arm a new independent clock before each later navigation. Add Tracker and Power Apps. |
| W8 | EXTEND. Prove the real delay and release. Repeat with styles, refusal, editing, dragging and a calendar. |
| W9 | RETAIN. Immediate typing without a click. Extend to WebKit and delayed mounting. |
| W10 | REPAIR. Verify actual prefetch completion from requests and responses. A sleep is insufficient. |
| W11 | EXTEND. Keep the fast-switch cases, assert real page completion and include final-frame departure and hidden retained pages. |
| W12 | EXTEND. Add concealed failure, styles, freshness failure, abandoned Retry, repeated Retry, guarded reload and recovery. |
| W13 | SPLIT. A genuine failed ordinary text save is still relevant. Make a fresh edit explicitly. Treat sending, document-only, warning and already-requested replacement separately. |
| W14 | RETAIN AS LOCAL CONTROL. The script derives counts rather than requiring the old 15. Its server cannot establish GitHub's caching behaviour. |
| W15 | REPAIR. Desktop WebKit reads rows. It does not actually press Copy all. An empty row list can satisfy its filter. Add positive row counts and phone WebKit. |
| W16 | RETAIN AND EXTEND. Check actual scaling and actual browser window dimensions. Include zoom, orientation and native paste. |
| W17 | REPAIR. Await real sign-out and replacement. Separate wrong password, access request, waiting, suspended and permitted admission. |
| W18 | RETAIN AS MEASUREMENT. Report paired runs and spread. Its medians are recorded evidence, not an automatic performance pass. |
| W19 | REPLACE ITS JUDGING. Several controls are optional and a missing one can print `-`. The overall result is RECORD. Require each declared operation to exist, open and close as intended. |
| W20 | REPAIR. Open the board through the real day control. Missing Done must not count as a successful hit. Actually press each relevant control. |
| W21 | REPAIR. A hit at the month's midpoint does not prove a working calendar. Press, check the result and close in order. |
| W22 | EXTEND. Keep success and refusal controls. Add actual selection, competing distinct snapshots, fallback and fold during a pending answer. |
| W23 | REPLACE THE DOOR INVENTORY. Use section 2.5. The first bell button and a probe-only page name do not identify a route. Require a nonempty list of permitted phone destinations. |
| W24 in part 2 | DO NOT COUNT. Its own comment explains that the headless attempt did not establish a hidden tab. |
| W24 dedicated | RETAIN AND EXTEND. Require real hidden evidence, no empty comparison passing, and C20's return before the entry program executes. |
| W25 | REPAIR. Keep the freeze and refresh observations. Do not import a second entry program to manufacture a resource arrival. |
| W26 | REPAIR AND EXPAND. Count the specific fresh Saturday entry before and after Undo, not all visible counts. Prove meaningful background activity. Its Timing boolean checked against null is ineffective. |
| W27 | REPAIR. Prove a fresh failed edit, require Retry itself to exist and operate, then prove recovery in a recoverable run. Add standalone and board copies. |
| W28 | REPAIR. The described six-second overlap is not established by the actual sleep and release. Assert the request boundaries and the real Tracker completion. |
| W29 | REPAIR. Require positive proof of the person window and Show All. Comparing the panel's state with an earlier false value can pass while it never opened. Include the phone's Show All control. |
| W30 | REPAIR. Create and see the picked seat using controls. A probe or blur alone does not establish that a real selection was put down. Include both orders. |
| W31 | REPAIR. Use real Tab navigation to the corner. Calling focus directly bypasses the question. |
| W32 | RETAIN AS A COVERAGE INVENTORY. Operate the actual covered controls after folding or moving and inspect every size. |
| W33 | RETAIN AS ONE MODAL CASE. Day templates remains available. It checks different Timing states on phone and desktop. Add both states at both sizes and the other dialogs. |
| W34 | REPAIR. Establish actual storage refusal and an expanded Timing window first. Its band comparison can succeed with Timing folded. |
| W35 | RETAIN BOTH INTENTIONS. Assert the real exact-days calendar and Timing state. A blocked second order is NOT WALKED, with its real shade recorded. Keep the synthetic listener test separately. |

#### Shared helper and diagnostic limitations

- `timing-walk-lib.mjs` remains useful for a small local server, compressed responses, controlled unchanged answers, screenshots and basic browser launching. Its cache behaviour is a local control.
- Give each run a new explicit output folder. The helper clears step directories. Do not reuse November's evidence destinations.
- The clock reader returns the last armed result. Its page argument does not itself prove that a fresh operation was armed.
- The waiting routine must reject a missing expected row. A timeout followed by reading old rows cannot be accepted, especially after the 30-row cap.
- The ALL AVAIL helper still uses genuine board controls, but it assumes a particular row index and does not prove a successful fill merely by returning from the helper.
- The input search assumes an input within eight calendar steps. Make a fresh dated record instead.
- Desktop clicks on a touch-enabled page are insufficient proof of a phone gesture.
- The result writer must treat missing required steps, unexpected browser errors and `-` as incomplete evidence. A script finishing normally is not a passing walk.
- `timing-walk-diag.mjs` and `-diag2` through `-diag5` remain diagnostic aids for press timestamps, timelines, resource samples, storage-key comparisons and tiny resources. None supplies a full product verdict.

Particular current control checks:

| November assumption | Current source |
|---|---|
| Generic `data-win` identifies an editor | Ordinary shared windows use `data-winid`. The editor also still has `#inpEditPop`, in two presentations. Scope it to the intended visible owner. |
| Board open means an `.open` class or a flying row | The board uses `hidden`. An empty board can be open with no flying row. |
| `#notifyBell` necessarily opens a list | Higher priority actions can navigate or clear a light first. |
| `#histBtn` exists for everyone | The clock is on Edit Schedule for the admin. Other people have their day-count routes. |
| An unavailable `#sbDone` can be ignored | Done still exists on the actual board. Its absence invalidates that setup. |
| Show All has one control | Desktop `#showAllBtn`, phone `#showAllTab`. Verify the actual panel. |
| A browser-side helper is a production door | Several helpers depend on the optional probe bridge. The production controls must be used. |

### 4.8 All applicable lessons from section 7.11

| Lesson | Decision and coverage |
|---|---|
| 1 | APPLIES - C2, C16, C20-C38, C47-C49. Complete the state-by-reading table in section 2.8. |
| 2 | APPLIES - C9, C11, C45. Ordinary speed, slow, flick and short hold. |
| 3 | APPLIES - C1-C51. After every press show the response and what may be out of sight. |
| 4 | APPLIES - C3-C4, C10-C12, C39-C46. Meaningful background actions and matching lights. |
| 5 | APPLIES - C10-C13, C17-C19, C28, C45-C46. Inspect the final resting position against every cover. |
| 6 | APPLIES - C17-C19, C44-C47. Native keyboard, scrolling, bounce, selection and browser bars. Remove the test browser's scrollbar-hiding option when judging them. |
| 7 | CANNOT APPLY to a new Timing motion model - no new frame-by-frame model steering against the phone keyboard was found. C17/C19/C45 still require the real phone for existing native motion. |
| 8 | APPLIES - C17-C19, C44-C49. D2483 drawing and D2485 choices, compared again after every relevant repair. |
| 9 | APPLIES - C10-C12, C35, C38-C41, C49. Measure labels and figures on every row kind, including wrapped and unavailable values. |
| 10 | APPLIES - C15, C21, C29-C32. Change data while hidden, wait past idle, return by every route and inspect the first WebKit frame. |
| 11 | APPLIES - C39, C45-C46, C49. Zoomed-out 1536 and 2560, year ends, folded and visible controls and conditional readings. |
| 12 | APPLIES - C9-C13, C28, C39-C46. Every page, tab, button and other window that can open the surface. |
| 13 | APPLIES - C39, C41, C45-C46. Pinch at the top and partway down supported underlying lists, drifting fingers and a mid-pinch picture. |
| 14 | APPLIES - C2, C9, C11-C13, C17, C39-C44. Search for the real text boxes and tap each on the phone. |
| 15 | APPLIES - C17-C19, C39-C41, C45-C46. Force overflow beneath bars and check opaque fill, zoom and scrolling. |
| 16 | APPLIES - C2, C9, C11-C13, C17. After validation refusal, tap away, return and type the displayed figure again in an applicable box. Also retry Copy in C47. |
| 17 | APPLIES - C10-C11, C18-C19, C39, C41-C46. Press both ways and back, measure page width, internal areas and foot controls at each transition. |
| 18 | CANNOT APPLY to a new print or downloadable user document - Timing supplies clipboard text. C47-C49 inspect its actual output. C32-C35 inspect program downloads. |
| 19 | APPLIES - C3-C4, C9-C13, C39-C45. Every upper window, each own closing way, desktop and touch WebKit. |
| 20 | APPLIES - C9, C11, C19, C45. Fast, slow, short, long, curling, interrupted and repeated gestures, traced through their frames. |
| 21 | APPLIES - C17-C19, C39-C41, C45-C48. Record physical-device limits. Get the real gesture trace before guessing at a phone-only fault. |
| 22 | APPLIES - C1-C51. Prove the drawing by visible pixels, especially C20-C31 and layer precedence. |
| 23 | APPLIES - C10-C13, C28, C39. Compare ordinary and unusual entries side by side with each route's ruling. |
| 23b | APPLIES - C9-C13, C17-C19, C39-C49. Every pictured surface gets the standing layout checks, adjacent controls, one-line and height comparisons, including iPhone lettering. |
| 24 | APPLIES - C17-C19, C45-C46. Hard flick to the foot and back, displaced bar during resize, browser toolbar and bounce on the real phone. |
| 25 | APPLIES - C10-C12, C28, C39-C41, C50. Make each qualifying record through the app's controls in its real locations. |
| 26 | APPLIES - C9, C11, C39, C41, C45. Compare what stays under the fingers, not just changed coordinates. |
| 27 | APPLIES - C17-C19, C38, C44-C49. Measure neighbours before and after duration growth, Copy feedback, refusal, folding and warning changes. |
| 28 | APPLIES - C9-C13, C17-C19, C28, C39-C46. Prove what opened is already in sight before interacting or scrolling. |
| 29 | APPLIES - C11, C29, C49. Cross midnight while open, inspect report timestamp, role and date-dependent settings, then reopen. |
| 30 | APPLIES - Every phone action, particularly C3-C4, C9-C13, C17-C19, C39-C48. Near-lift and settled pictures, opaque pinned cells while pressed. |
| 31 | APPLIES - C9-C11, C18-C19, C39-C46. Actual 125% browser windows, neighbouring fractional heights, no unwanted outer scrolling and no wheel escape at the ends. |
| 32 | APPLIES - C2, C16, C22-C23, C25, C29, C31, C35, C38-C39, C41, C43-C47. Show both sides of each open reading. |
| 33 | APPLIES - C2, C17-C19, C25-C26, C34-C38, C47-C49. Read each line as its recipient, including sibling words and the remedy offered. |

All 33 numbered lessons and 23b have a disposition.

### 4.9 Physical checks and limits of the stand-ins

Before accepting the relevant results, the owner's look should include:

1. An actual minute on the office computer, with the report copied before ordinary sign-out.
2. An actual iPhone with the keyboard, browser bars folding, bounce, long report scrolling and a drag from the foot.
3. Native selection and manual copying following refusal on that phone.
4. A real computer wheel at both scrolling ends and the real 125% display.
5. The approved Microsoft trial for forwarding the switch and clipboard behaviour, if this build is intended to be measured there.

A simulated touch run can establish many application errors, but it cannot settle those native-device questions.

## 5. Corrections to the two lists and gaps found while combining

### 5.1 Statements to correct before they go to walkers

| Source | Correction and concrete reason |
|---|---|
| Combination brief | Astra supplied 48 numbered scenarios. Ending at 42 would lose the movement, coverage, refusal, competing-copy, wording and privacy checks. |
| F1 | Identical listener counts alone are not a sufficient requirement. The shared code can legitimately change its implementation. Check for active Timing work while OFF and preservation of the actual behaviour. |
| F1 | Power Apps cannot be assigned the ordinary password and Logout sequence. The app explicitly omits its in-app Logout controls there. |
| F2, F3, A01-A02 | D2112's full row specifically settles the Changes window. The wider last-opened principle also needs design practices section 2 and the individual surface's rules. A text box, document question or existing consumed key can be the proper owner. |
| F5 | The ten ordinary component windows generally take and return focus subject to the actual opener and surviving focus. ALL AVAIL and Changes use different Escape/focus handling. Neither should be judged by the other's implementation. |
| F6 | Open versus folded versus OFF is a valuable comparison. A difference greater than a single run's spread is not a ruled numerical failure threshold. Repeat matched runs and record uncertainty. |
| F7 | Fully populated pixels and the approved stopwatch boundary are different checks. Film can expose a misleading time even when the mechanism meets its two-frame definition. Preserve both results. |
| F8, A15, AF3, B4 | A held valid submission really does reach the timing mark before the reload gate. That establishes a possible withdrawal and reset. It does not by itself prove a completed wrong duration. Test both separately. |
| A04 | D3469 settles the older warning ambiguity. A warning may legitimately retain file names for the outgoing person during its normal reading time. Do not fail the app merely for their continued appearance immediately after Logout. |
| A16, F8 | Admission after an indefinite text-save failure is current behaviour. D2205 records the intended future hold with its look required first. Do not silently convert existing behaviour into an approved permanent rule. |
| F9 | The absence of a password card in Power Apps is intentional. A misleadingly incomplete description of its waiting time is a product question. |
| A23 | A failed or refused admission does not universally preserve a reopen note. The current automatic sign-in explicitly consumes it on several settled outcomes, including refusal and suspension. An interrupted outcome has separate restoration logic. |
| A25, F12 | A posting notice for a deleted person opens nothing under D1691. A holiday notice opens a list on the current page. The ordinary bell may also clear an alert. These cannot all be expected to navigate. |
| A25 | The closed-bidding route opens Inputs without selecting an editor or manufacturing a destination date. The actual record-opening routes must be checked separately. |
| A25, F12 | Clicking the Admin waiting badge and switching the role badge are different actions. The former is part of the Admin navigation link. The latter may force a return to the week. |
| F12 | Not every automatic page change is timed from a user press. A role change or delayed task can have its own start. The ordinary week landing is measured by sign-in, not an additional ordinary page row. |
| F15, B3 | A newer mouse-opened layer does not invariably own Escape if the keys remain in Timing. That is the precise D2112/D2485 question. Double closure is independently wrong. |
| F16, B1, A36 | D1523 protects untouched and resized-only placement. It explicitly preserves a location the person deliberately chose. Separate movement from resizing, and test Timing's actual phone placement rather than assuming it has a resize handle. |
| F17, B2 | A fixed stacking number alone cannot establish that a real sheet answer is covered. Leave War changes its layer when a movable window already exists. Test both states, actual pointer ownership and the physical controls. |
| F18 | Universal no-overlap at every sign-in width is a designer's expectation. D2485 approves a specific Aircrew overlap. Other recoverable overlap needs pictures and a decision, while actual loss of access remains a fault. |
| F23 | Manual selection may fail before the proposed missing space can be observed. The global stylesheet disables selection and the native callout, with no Timing-row exception found. Attempt the real gesture first. |
| F24 | Retaining position is per document and applicable layout. A phone's vertical placement is not a promise to preserve desktop coordinates across the breakpoint. |
| F27 | D2481 says that Timing saves nothing. It does not require clearing in-memory history when Logout cannot replace the document. A successful reload and a held Logout are separate cases. |
| A30 | D1634 is not a rule for downloaded-page recovery. Use D1638's restatement and the applicable D1632, D1635-D1637 provisions. |
| AF5 | The prior-visit flag is pre-seeded for the week. That is a concrete reason to run C22-C23. Whether the wording must change for redirected entry is not explicitly settled by D2485's background-prefetch decision. |
| AF6 | The three-second Tracker limit is real. A drawing that never appears after that limit needs a reachable fixture or a separately labelled controlled test. Do not assert that ordinary users already encounter that delay. |
| AF7-AF8 | The source leaves room for inaccurate attribution and incomplete totals. Separate genuine production responses from deliberately injected resource combinations when reporting reachability. |
| B5 | W19's overall result is RECORD. Its `-` is a coverage failure, not literally a PASS emitted by that final judge. Other steps can indeed produce positive verdicts from absent or empty evidence. |
| Fable's November-script summary | W6 is the early departure after sign-in. W13 is the failed-save sign-out case. W14 uses current observed counts, though its local hosting assumptions are insufficient. |
| November baseline | The historical 15-file figure is evidence of the old split problem. It is not today's permitted file count. |
| D2484 | Both designers' shorthand assumes measurement through steps 2 and 3. The full row expressly marks the timing of removal as an open reading. No removal belongs in this job. |

### 5.2 Additional cases neither list made explicit enough

1. **The real clipboard can become stale while the success message remains correct.** The request check happens after the asynchronous copy operation returns. An earlier request can still enter the older fallback after a later successful copy. C48 uses distinct snapshots and actual paste to expose that difference.

2. **There are two additional holiday-to-Leave-War doors.** The holiday list and the holiday editing form can each ask for a new period with dates already selected. These are separate from creating a missing period directly from the schedule. C28 includes both.

3. **The phone drawer has its own role switch and Logout.** The desktop controls do not prove those doors. C2, C16, C28 and C29 include both.

4. **The earlier input-window query has a partial fallback.** Its obsolete shared-window attribute does not prove that W19 always misses the editor. The alternative editor identifier still exists in two presentations, which creates a different risk of inspecting the wrong one.

5. **The board can be empty.** An open-board assertion relying on a flying row can say the board is absent when an empty day is open. C9 and C50 make this a required fixture.

6. **The stopwatch has a two-minute give-up boundary.** Test both sides and the last two frames independently. That wait cannot be validated with the old generic timeout by itself. C51.

7. **Leave a page during Retry and return before the original request finishes.** Checking only the destination at completion may miss an abandoned operation that became current again. C34 and C51.

8. **Back/Forward restoration is different from a reload.** A retained browser document can retain in-memory readings and their age. C51 records what the user actually receives.

9. **Resize before the optional window arrives.** Its starting layout is chosen when it mounts. C27 separates that from resizing an already mounted readout.

10. **A copied unavailable or partial amount must be checked independently of the visible row.** The page-specific downloaded amount and the overall file list use different classification paths. C33-C35 and C49 compare them.

11. **Failure messages can change the window's dimensions.** Add the refusal line after dragging near the bottom, with a long report and an active save warning. Recheck Copy, X, the last row and Retry. C17-C19 and C47.

12. **The complete ordinary-user round needs its own positive assertions.** Both reports contain parts of it, but closing an editor and counting any ALL AVAIL chip is insufficient. C50 follows an exact new record through the downstream screens and reload.

### 5.3 Source checks that did not reveal a missing call

- I found all nine current destination names represented in the Timing name table.
- I found one ordinary central page-change writer. The outstanding question is whether each real opener reaches it with the intended page and timing boundary.
- I found the preview data-area setup ahead of ordinary application storage work in the merged entry program.
- I found the optional Timing download behind the switch, with no unconditional production import of the renderer identified.
- I found no deliberate Timing storage writer or personal-data field in the report renderer.
- I found no dedicated measurement of the Power Apps automatic sign-in wait.
- I found no Timing-specific manual-selection exception to the global selection restriction.
- I found no Timing-specific approved drawing part list in this export.

These are source observations only. They do not establish the December browser results.

---

**Recommendation to Opus:** retain all 51 families, repair the silent script omissions before counting any re-run, and begin with the OFF bell/editor cases, saving and reload protection, the hidden-before-start case, the short-phone warning and actual manual copying. Those cases have the clearest potential to expose consequential faults within the changed surroundings.

**Walk: NOT DONE - read-only scenario combination and sizing.**

**Rulings: none this session.**