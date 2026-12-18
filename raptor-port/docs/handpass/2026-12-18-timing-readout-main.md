# Evidence sheet — the hidden `?timing` readout after `main` came in (pull request 840, 18 Dec 26)

Branch `claude/app-speed-readout-161`, [APP-SPEED] step 1 (his D2481–D2485). The earlier walk of 24 Nov 26 is
`2026-11-24-timing-readout.md`; this sheet is the walk after `main` was brought in (chats 473–475). Laid down by chat
475 before the walk (bug-check order §9): every heading empty until its step is done.

## The eight answers and the tier

Tier **WALK** (told to him by chat 474). Medium risk.
1. Money — NO: the readout only measures load times; no OIL, pay or count of who is present is read or written.
2. The published record — NO: nothing is published or read from a published day.
3. Saved data — NO: the switch is kept in the browser only; no record of the app is written.
4. A shared drawer — YES: every movable window's Escape and focus code, and the bell's Escape.
5. A new gesture or mode — YES: the `?timing` switch, the corner button, Copy all, the drag.
6. A new surface — YES: the readout window.
7. Roles — NO, with a glance: the sign-in mark is read by the Opus reader as a security glance (D1411); no change to
   who may do or see what.
8. The warning list — NO: no warning's words or rule reading change.

## The roll-call table

Drafted by Astra, checked by the host (chat 475); the whole combined list with its sources is `../superpowers/briefs/2026-12-18-timing-readout-combined-scenarios.md`. Every cell is filled in during the walk; each MISSING needs a disposition before the close.


#### Search used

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

#### How to read the marks

This is a **source roll-call before the walk**, not a table of browser passes.

- **YES** means a route or drawing is present in the inspected source. The walk must still prove it.
- **NO-because** means an intentional absence or a different owner of the action.
- **MISSING** means a required protection, route or proof cannot yet be accounted for. It does not assert a reproduced product fault.

There is a single Timing rendering root outside the app's ordinary tree. Its expanded window uses the shared movable window. Its folded button is a separate rendering. Neither belongs to the ordinary front-window order.

#### 2.1 The switch and Timing's own drawings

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

#### 2.2 Every underlying page and fixed surface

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

#### 2.3 The shared movable window and other Escape owners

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

#### 2.4 Leave War and Tracker's own systems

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

#### 2.5 Navigation roll-call, one entry per opening action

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

#### 2.6 The readings and their consumers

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

#### 2.7 Rows by kind of change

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

#### 2.8 State by reading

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


## The door check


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

#### Orders that must be written into the walk sheet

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


## The five sizing lines (§7.0)

Told to him by chat 475 before any walking. Every §7.11 lesson is marked APPLIES or CANNOT APPLY, with its scenarios, in the combined list §4.8; the walkers' split is its §4.4.


1. **Type - B, C, A, E, with G at the reload boundary.** B for the readout window and rows, C for the hidden mode and controls, A for elapsed-time and transfer calculations, E for overlapping geometry and G for the real reload and session interactions. Permissions and published records are regression surfaces. This is a current change being checked after a large merge, so R alone would understate it.

2. **What only a walk can find -** Real visibility, loading and first-frame timing, actual clipboard and selection, native focus, windows covering answers, a bell taking or losing Escape, a background page intercepting keys, a redirected sign-in, a missing opening control, interference with saving and the production download graph. Existing tests cover much of the repeated calculation and event handling. They cannot establish the visible result.

3. **Ledger evidence -** The permitted 24 November entry, line 416, records B/C/A, 35 scenarios in five rounds, 175 pictures, desktop 1366, a browser started at 125%, phone 390, 1024x600, 320x568, WebKit and 4x slowdown. Seven initial faults and two more on re-checks, one wording change and about twenty faults in the walk scripts. The recorded outside-clock comparison was within 0.05 seconds. Time and cost were not measured. That figure is historic evidence, not a universal acceptance threshold.

4. **Walk chosen -** 51 combined scenario families. Four Sonnet 5.5 assignments and a separate Astra assignment, described below. Every roll-call row remains. Include the ordinary and alternative builds, all defined roles, P, D, W, S, L, neighbouring real 125% heights, widths 619/620/621 and 699/700/701, 1200, 1536 and 2560 where relevant. Named tests carry only repeated calculations listed below. Allow approximately 4-6 hours elapsed for a prepared parallel first round including host review, with further time for repairs and re-walks. The first round requires the old drivers to be repaired first.

5. **After the walk -** Opus records actual completed cases, open cases, findings by source and unique walker, pictures inspected, time and re-checks in the ledger before the closing report. Reconsider the size after any fault or MISSING row. Include the Model B tally where still applicable. No new ledger entry has been made during this read-only assignment.


## The combined scenario list (Astra's and Fable's, each blind)

51 scenarios, C1–C51, in `../superpowers/briefs/2026-12-18-timing-readout-combined-scenarios.md` §1. Its §5 lists the statements in the two lists to correct before any walker's brief, and 12 cases neither list made explicit. A suspected fault from reading, to be walked (C47): the app turns text selection off everywhere (`src/ui/scheduler/00-foundation-login.css`) and the readout does not turn it back on (`src/ui/timing.css`), so selecting the readout's text by hand after a refused Copy may not work.

## The orders walked — what the screen said

## Cases carried by a test

## The pictures

Pictures in `D:/raptor-work/475/walks/2026-12-18-timing-readout/`; the few that decide something copied to
`kept/2026-12-18-timing-readout/`.

## The break tests

## Errors seen

## What was NOT walked, and why

## The gate counts

## What the walk found, and each disposition

## The reads
