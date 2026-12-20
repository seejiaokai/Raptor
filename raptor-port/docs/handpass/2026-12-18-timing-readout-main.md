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


### Looked at again after the twelve findings (chat 481, 19 Dec 26)

The size stands: 51 scenarios, 49 walkable here (C25 and C26 need the Power Apps site). Two things change.
- **When:** twelve of the 49 (C3, C4, C8, C17, C18, C20, C31, C33, C35, C39, C41, C47) cover what the fixes will change, so the host proposes fixing first and walking the fixed build once, rather than walking them twice. For his go.
- **How long:** line 4's 4–6 hours was an estimate with no run behind it. Measured since: Astra walked 20 scenarios in about 25 minutes; the ledger's Sonnet walkers took about 40–50 minutes each. Four side by side, 10 to 15 scenarios each: about an hour, and about half an hour for the host to open the pictures and reproduce what they find.

## The combined scenario list (Astra's and Fable's, each blind)

51 scenarios, C1–C51, in `../superpowers/briefs/2026-12-18-timing-readout-combined-scenarios.md` §1. Its §5 lists the statements in the two lists to correct before any walker's brief, and 12 cases neither list made explicit. A suspected fault from reading, to be walked (C47): the app turns text selection off everywhere (`src/ui/scheduler/00-foundation-login.css`) and the readout does not turn it back on (`src/ui/timing.css`), so selecting the readout's text by hand after a refused Copy may not work.

## The orders walked — what the screen said

The sign-off walk, 19 Dec 26, on the fixed build (commit `d2d2cb18f9`; its files' fingerprint the same before and after): four Sonnet walkers (high) at once, each its own scenarios. Their whole reports: `D:/raptor-work/481/walks/2026-12-19-timing-walk/w1` to `w4`.

| Walker | Scenarios | Result |
|---|---|---|
| w1 — saving, the switch, sign-in, start-up | C1–C8, C16, C20–C24, C27 | No FAIL. With the bell's list over a picked seat on the board: first Escape the list alone, second the seat, third the board; on `main` the first drops the seat too. Nothing personal in the report; no file, request or element of the readout without the switch |
| w2 — the app's windows, every way to each page, the keyboard, the plain-user round | C9–C15, C28, C29, C42, C50 | One FAIL (C14), older, the same on `main`: F3 below. The bell's Escape right on 16 surfaces, readout off first, then open and folded; Escape from a box being typed in the same as `main` |
| w3 — phone first: what it covers, layers, movement | C17–C19, C39–C41, C43–C46 | One FAIL (C45): F1 below. Retry clear and pressed 54 of 54 at six sizes with 7, 21 and 30 rows. C46, what the folded button covers, is for him |
| w4 — the figures, the copied report | C30–C38, C47–C49, C51, X3, and the empty Tracker | No FAIL. Every row agreed with its own clock. The empty Tracker's cover goes at 0.33–0.35 s against 3.33–3.35 s on `main` (two copies of the builds with the demo course switched off: the app offers no other way to that screen) |

**The plain-user round (C50):** an ALL AVAIL entry planned, seen on both schedules and the board, undone and redone; an input with a document filed, reopened, changed and undone; a bidding month switched and put back; the Tracker's Show All; the bell; a reload; a sign-out. Right on a desktop, a phone and both Safari stand-ins. Picture: `kept/2026-12-18-timing-readout/walk-everyday.png`.

## Cases carried by a test

Not walked; each test failed before its fix. A suspension while signed in clearing the readout (`ui/timing-session.test.tsx`); an Escape that only cancels a half-composed character, its older sign included (`tracker/keys.test.tsx`, `ui/boardescape.test.tsx`); a file that got no answer (`ui/timing-session.test.tsx`); a failed Retry giving the keys back with the bell's list up, a question raised over the list, a dialog reopened over it, a cancelled or secondary press in it (`ui/bell-escape.test.tsx`).

## The pictures

Pictures in `D:/raptor-work/475/walks/2026-12-18-timing-readout/`; the few that decide something copied to
`kept/2026-12-18-timing-readout/`.

## The break tests

The readers took the fixes out in memory or on paper: the two start-up guards (`ui/timing.test.ts` fails without either), the bell's click protection and its cancellation (`rj1.md`, `rj2.md`). Every fix's own test was seen failing first (the reports in `fixA` to `fixH`).

## Errors seen

No page error in the host's runs on the last build (`host-h`, `host-i`, `host-k`). The walkers' scripts stopped in the same cases on every build, a covered button or a missing control the cause (`cmp3.mjs`); one browser crash (`inputedit-fold-W`) did not come back, run alone twice.

## What was NOT walked, and why

- **Power Apps (C25, C26, part of C1):** no host to walk on.
- **A real iPhone:** hand selection and the long-press menu, the keyboard and browser bars, what Safari does with a page left behind. WebKit and a touch Chromium stood in.
- **The office computer (C36):** a browser slowed four times stood in. Real Firefox and browser zoom (C49): not to be had here.
- **C2:** stopping the reload halfway through a sign-out, then signing in again — three tries, the script hung each time.
- **C3 on a phone:** the input window covers the bell there, so the list can never be over it.
- **C4, C42:** the bell over a sheet that blocks the page, a small menu, a calendar or the document viewer: pressing the bell closes them first. A half-drawn Tracker line; publish and withdrawal questions; the medical and OIL questions.
- **C10–C13, C15, C28, C29:** the changes window's "To go out" tab, the OIL day list, clash and several-people cases in the input window, a change of role while a page is hidden, bell lines that lead elsewhere than an access request.
- **C18, C19, C40, C45:** the preview bar with the warning, stacked warnings, the Leave War's Manning note, pinch and flick.
- **C21, C23, C24, C5's slow run:** hiding the tab in the last moments of a drawing; leaving before the days appear; first-ever storage work; the preview's clean-up cost.
- **C35 on a phone, C38's second sign-in on a phone:** the walker's script stopped; both walked on a desktop.

## The gate counts

GitHub, on the final app code `6136a062d8` (run 50555373632, 20 Dec 26): all 24 jobs that run passed — the build, the code check, ten unit shares, the browser tests on the desktop and phone sets, the Tracker smoke; the PC-only job skipped, as meant. The Docs guard and the preview link green on it too. On the PC, one file at a time: `ui/bell-escape.test.tsx` 48, `tracker/keys.test.tsx` 11, `ui/boardescape.test.tsx` 20, `ui/timing-session.test.tsx` 12, `ui/timing.test.ts` 15; the browser file `board-escape-traffic.spec.ts` 13. After it only records and `main`'s document check came in; GitHub's run on that last commit is the one the merge waits for.

## What the walk found, and each disposition

### The host's reproduction of Astra's findings (chat 481, 19 Dec 26) — all twelve reproduce, and X3

Astra's own routes re-run by the host on a fresh build of the branch with `main` in it (no app file differs from the build Astra walked), the figures read from each run's record and the deciding pictures opened. Scripts, pictures and logs: `D:/raptor-work/481/walks/2026-12-19-timing-repro/`; three side-by-side sheets kept in `kept/2026-12-18-timing-readout/`.

| ID | What the host's own run showed | Finding? |
|---|---|---|
| C3 | With the bell's list open over an input being typed, Escape put up "This input has unsaved changes. Close it and lose them?" and the list stayed; the words survived. The same on the published app with the readout off | Yes — an older fault, on `main` today |
| C4 | With the bell's list open over the Leave War person window, Escape closed the person window and the list stayed. The same on the published app | Yes — an older fault, on `main` today |
| C8 | `?return=/help?timing` and `?return=/help?timing=1&x=2` drew the readout, desktop and phone; no switch at all stayed off | Yes |
| C17 | Phone 390, 20 visits, signed out with a save refused: the readout started 8px from the top, over Retry; a tap at Retry's centre folded the readout, 0 save attempts. 320×568 after 6 visits: the tap landed on the title bar, 0 attempts | Yes |
| C18 | The same on the board: band to y112, readout from y93; the tap on Retry landed on the readout's bar, 0 attempts | Yes |
| C20 | Tab behind another from 323 ms to 3,133 ms: "App loaded at 3.3 s", "Sign-in shown at 3.4 s", as if the computer were slow | Yes |
| C31 | Chart held back: "Tracker 3.4 s" reported over a blank chart, the chart drawn at 3,971 ms. Not held: no gap. Controlled, not met naturally | Yes, controlled — see also the claw fault below |
| C33 | Tracker alone 120 KB; with an unrelated 100 KB script fetched during its wait, 220 KB. Controlled | Yes, controlled |
| C35 | Files of 130 and 430 bytes read "0 KB"; 3,796 bytes beside one of unknown size read "2 · 4 KB", nothing said of the unknown. Controlled | Yes, controlled |
| C39 | Phone: 1 March picked in Open for bidding, then a tap on the Timing button: the sheet closed, the readout did not open, the date was gone on reopening. Desktop: the date stayed | Yes |
| C41 | 320×568 after 6 visits: the open readout covered Show All's Close and search box; the tap folded the readout, Show All and its filter stayed. Fewer rows: Close in the clear | Yes, recoverable |
| C47 | Copy refused: a mouse drag and a phone hold-and-drag over the rows selected nothing, so "select the rows and copy them by hand" cannot be done | Yes |
| X3 | With the browser's 250-entry list full, the Tracker's 123 KB came down and the readout said nothing of it: "14 · 691 KB" before and after | Yes, controlled |
| Claw | `src/ui/Shell.tsx` waits for `#trk-nocourse`; the empty Tracker carries only `data-testid="trk-nocourse"` (`src/tracker/App.jsx`), and `pageload.test.tsx` repeats the wrong name. Read in the code; its walk is C31's | Yes — an older fault, on `main` today |

### What the Sonnet walk found (chat 481, 19 Dec 26), each reproduced by the host

| ID | What happens | Host's check | Disposition |
|---|---|---|---|
| F1 (w3, C45) | Phone: a movable window dragged down, then its title tapped once, takes its whole height and its foot leaves the screen | Yes, and wider than the walker said: the input window's Save goes 315px past the screen at 390x844 and 191px at 320x568, on this build and on `main` (`host-tap.mjs`; `kept/2026-12-18-timing-readout/f1-save-off-screen-main.png`). An older fault in the code every movable window shares | Fix, order C |
| F2 (w4, C48) | Copy all pressed twice, the first refused late: the older report replaces the newer, the button still saying "Copied" | Yes: the two pastes read, and the code. Controlled, not met naturally | Fix, order C |
| F3 (w2, C14) | A held Escape closes the window or the bell's list and also puts down the picked seat | Yes: both builds' records read, and the code — the board ignores a held key's repeats, the seat does not. An older fault | Fix, order C |
| C46 | The folded Timing button (bottom left, as drawn) covers the Tracker's zoom buttons and the week's left arrow at the foot | Yes, pictures opened (`w3/host-corner.png`). Only with `?timing` | For him, with a picture |

For his look card beside C46: the open window over the sign-in on a phone; the last person's page rows still listed when someone else signs in after a sign-out with a failed save (C38); the window over Open for bidding's foot on a phone (C39); `?timing=false` and `?timing=0` switch it on (C8).

### F1, F2 and F3 fixed, and walked again by the host (chat 481, 20 Dec 26)

Astra (high) built them from order C; the host read every line. One part went back (order C2, medium): it would have made a window parked at the foot of the screen jump up as he let go, which nobody asked for. Now a window stays where he put it while its title fits the screen, and is brought up only when a turn or a smaller browser leaves no room even for that. Re-walked on the rebuilt app, the walkers' own scripts (logs in `D:/raptor-work/481/walks/2026-12-20-rewalk/`):

| ID | On the rebuilt app |
|---|---|
| F1 | The input window dragged down, then its title tapped, at 390x844 and 320x568: its foot 6px inside the screen and Save in view, before and after the tap. The readout the same at three heights on each |
| F2 | The late refusal after a newer press: the newer report stays in the clipboard (the older one before the fix) |
| F3 | One held Escape over a picked seat, on the board and the week, readout off and open: the changes window, the bell's list, or the bell's list of both, closes and the seat stays; with nothing over it the seat is put down |
| Nearby | The ten shared windows opened, title tapped, moved, closed and reopened, desktop and phone, readout off: 18 of 18 records the same, word for word, as the first walk's |

Left as it is: a moved window low on an upright phone, its title still on the screen after the phone is turned, keeps its place and runs past the foot until it is dragged. Astra listed some fifty other Escape listeners that also act on a held key's repeats (`D:/raptor-work/481/fixC/report.md`); none was met doing two things at once, none was changed.

### The code reads' rounds, each fix walked again by the host (chat 481, 20 Dec 26)

Scripts and logs: `D:/raptor-work/481/walks/2026-12-20-rewalk/`; orders and reports: `D:/raptor-work/481/fixD` to `fixG`.

| Round | What it fixed | On the running app |
|---|---|---|
| D (from the first two reads; 14 items) | The bell's Escape losing a typed board time (brought in by this pull request); Delete, Backspace and Undo inside the readout reaching the Tracker's chart; the last person's rows after a sign-out; a held Escape closing two things; a sideways phone starting open | Right (`host-d.mjs`, `host-d2.mjs`). The bell then closed at the first Tab, so its notices could not be reached: found by both round-D readers, reproduced (`host-e.mjs`) |
| E (from round D's reads; 6 items) | A composing Escape told only by its older sign; the readout arriving late; a suspension keeping the old rows; a file with no answer counted; a line drawn with the keys left on the Timing button; a start-up check that could not fail | A line drawn from the window and the button, then Ctrl+Z or Delete: 4 of 4. The readout arriving after the bidding day was picked: Escape folds it alone (`host-g.mjs`). The suspension, the composing key and the unanswered file: tests only |
| F (the bell's one closing rule, his D4258; a fresh Fable's design) | Whatever is done outside the list closes it; Tab and a moved focus do not; Escape is then the list's alone | Right on seven routes beside `main` (`host-h.mjs`). The walkers' Escape scripts again: no difference from round D except one state no mouse or Tab reaches, the list opened over Insights, where Escape closes Insights first, as on `main` |

**Round F's reads found a fault that must not go live, reproduced in Chromium and the Safari stand-in (`host-i.mjs`):** with an input's Remarks focused and the list up, words that arrive with no key and no press (a menu paste, dictation) were lost; `main` keeps them. Closing the list repainted the whole app between two listeners of one event. Also reproduced: Delete and Ctrl+Z on the Tracker with the keys on the bell leave the list up (`main` too); a click with no press before it leaves it up and Escape then closes the wrong thing; a held Enter on the bell flickers (`main` too). A second fresh Fable corrected the design: closing the list repaints only the bell. That is order G.

| Round | What it fixed | On the running app |
|---|---|---|
| G | Closing the list redraws only the bell; a key the page takes closes it; a click with no press closes it; a held Enter opens it once; the list before a sheet under it | Right beside the build before and `main` (`host-i.mjs`, `host-h.mjs`, `host-j.mjs`: pasted words, a tick and a pick kept, Chromium and the Safari stand-in). The seven long Escape scripts again (`run-g.sh`): the one change is the meant one, the list before Insights |
| H | The bell's own press redraws only the bell; a cancelled or secondary press is forgotten | On a computer a Quals box keeps its place as the bell opens (`host-k.mjs`); on a phone the tap still moves it, as on `main`; the words are saved on every build. The long scripts not repeated: neither line touches a key or Escape |

### The fixes, and the same routes on the fixed build (chat 481, 19 Dec 26)

His go, the same day, to the host's "fix first, then the four-walker walk on the fixed version": "Go". A choice of order within the job, no ruling.

Two Astra builds (high) from the host's orders (`D:/raptor-work/481/fixA/`, `fixB/`), each diff read line by line by the host. The host then built the app and ran the same routes again (logs and pictures `f-*` and `g-copy`, the same folder as above; `kept/2026-12-18-timing-readout/fixed-four.png`).

| ID | On the fixed build |
|---|---|
| C3, C4 | First Escape closes the bell's list alone; the second reaches the input editor's question, or closes the person window. Readout off and open alike |
| C8 | Both false addresses leave it off; `?timing` turns it on |
| C17, C18 | Retry in the clear and pressed, its attempts counted, at 390x844 (20 visits), 320x568, 568x320 and a desktop with 30 visits, on sign-in and on the board |
| C20 | A start behind another tab reads "not timed…"; a start in front still gives its figures |
| C31 | No time while the chart is blank; 3.9 s once it is drawn; the ordinary case unchanged |
| C33, X3 | The Tracker alone, 120 KB, with the unrelated script beside it and with the browser's list full |
| C35 | "under 1 KB"; "total size not given by Chrome" |
| C39 | Phone: the sheet and the picked date stay, the readout opens. The open readout lies over the sheet's own buttons until it is folded — for his look card |
| C41 | Show All's Close pressed in the clear |
| C47 | Desktop: the rows select, each name and figure apart (a tab between), each row on its line; pasted text read by Astra in Chromium and WebKit. Phone: an emulated finger selects nothing by dragging, so this rests on a real iPhone |
| Claw | Held by a test that draws the real empty Tracker; its look in the running app is the Sonnet walk's |

**The drawing check** on the fixed build: one difference left, the phone window 4px further right than drawn (known, his choice). The page tags' 3.2px is gone. The first run could not measure the open window, because the new row style also reached the check's own text wrappers; the style now names only a row's two cells. Not in the drawing and new: the untouched window's lower height limit on a long list (60% of a phone's screen; 120px left clear above it on a desktop), to be named to him with its picture.

### Astra's walk (chat 475, 19 Dec 26)

Astra (high) walked its own brief (`D:/raptor-work/475/astra-walk/brief.md`): 20 of the 51 scenarios plus its own cases, in its own world (the branch's build, fresh storage per scenario, Chromium desktop 1366x768, touch 390x844 and 320x568, WebKit). Pictures: `D:/raptor-work/475/walks/2026-12-18-timing-readout/astra/pics/`. Two earlier starts were stopped by a Windows sandbox error before reading anything (no evidence; kept as `report-blocked-1.md`, `-2.md`).

**Every FAIL below was reproduced by the host on 19 Dec 26 (chat 481, above; D4003).** Chat 475 had opened one deciding picture: C17's `astra-tall/astra-B1-20-P-108-login.png` — on the phone, after about 20 visits, the untouched readout covers the whole sign-in screen and its Retry; only the band's amber edge shows.

Also found, by Astra's script repair (round 3), in the app and on `main` since 3 Nov 26: the Tracker's loading claw waits for `#trk-nocourse` (`src/ui/Shell.tsx`), but the empty Tracker marks itself `data-testid="trk-nocourse"` (`src/tracker/App.jsx`), so the claw stays about 3 s over a ready "No course yet" screen, and the readout's Tracker time is about 3 s too long.

The drawing check (`scripts/drawcheck/specs/timing-readout.mjs`, records in `docs/mock/2026-11-24-timing-readout/drawcheck/`, the approved drawing rebuilt and proved identical 5/5): the phone window 4px further right than drawn; the three page tags 3.2px nearer their names; the refused-copy line #E5A83B for #E8B04A — for his choice, side by side (D1426).

#### Astra's report, whole

> BRIEF START - chat 475, Astra's own walk of the hidden ?timing readout (pull request 840). Astra, reasoning effort high. You walk; you change no project file.
>
> BRIEF END - quote this line.

#### Chat 475 - Astra's walk

**The readout can obstruct save recovery, lose an unconfirmed Leave War choice, offer a manual copy remedy that does not work, and report misleading measurements.** I also reproduced two Escape faults on the published main version.

The build succeeded once. I used fresh browser storage for each scenario. All servers, scripts and browsers I started have stopped. The project remains unchanged.

This is an independent walk for the host to reproduce. It does not sign off the bug check.

#### Evidence key

All pictures are under `D:/raptor-work/475/walks/2026-12-18-timing-readout/astra/pics/`.

For example, `first/C47-P 012-015` means the four pictures beginning `astra-C47-P-012` through `astra-C47-P-015` in `astra-first/`. The accompanying JSON records include measurements, requests, control positions and key ownership.

D is desktop Chromium at 1366x768. P is touch Chromium at 390x844. S is the short 320x568 phone. W is WebKit.

Roll-call references use the combined list's section numbers and the named operation. A result covers the route described. Unreached variants are listed separately below.

#### Scenario results

| ID | Result | Roll-call and evidence | Pictures |
|---|---|---|---|
| C1 | PASS, limited | 2.2, 2.5, 2.8. Both failure cards held back reload during refused saves. Queued text and an outstanding document also survived recovery and reopening. | `saves/C1-leavewar-D 001-007`, `saves/C1-tracker-D 001-007`, `queued/C1-queued 001-003`, `finish/C1-doc 001-005` |
| C2 | RECORD | 2.2, 2.6, 2.8. Wrong password retained the previous 0.2 s. A valid held press changed it to "not yet". No week appeared until admission. | `pending/C2-{late,warn,timeout,success} 002-008`, `stopped/C2-reask 001-003` |
| C3 | FAIL | 2.3, bell and input editor. Escape raised the discard question behind the bell. The typed words survived. Also reproduced on main. | `notices/C3-{off,fold,open,main-off} 004-006` |
| C4 | FAIL | 2.3, 2.4. Escape closed Person underneath the bell. Changes and ALL AVAIL behaved correctly. Also reproduced on main. | `notices/C4-{off,open,main-off} 004-006`, `more/C4-first-D 004-006`, `panels/avail-first-D 004-006` |
| C8 | FAIL | 2.1. Two addresses containing timing solely inside another value displayed Timing and downloaded its files. | `misc/C8-{8,9}-D 001`, corresponding P and W pictures, `network/C8-{nos,slash} 001` |
| C16 | RECORD | 2.2, 2.6, 2.8. After 30 seconds, both people could enter despite the failed save. New sign-ins measured independently. Earlier anonymous rows survived. | `misc/C16-{same,other}-D 001-006` |
| C17 | FAIL | 2.1, 2.2. The untouched phone window covered sign-in Retry. Pressing its centre folded Timing. | `tall/B1-20-P 106-110`, `tall/B1-30-P 148-150`, `first/B1-6-S 052-054` |
| C18 | FAIL | 2.2, 2.3. On the board, the untouched report covered the failed-save band's Retry. | `tall/B1-20-P 094-096`, `tall/B1-30-P 134-136`, `first/B1-6-S 038-040` |
| C20 | FAIL | 2.1, 2.6, 2.8. A genuinely backgrounded start reported 3.7 s for the app and 3.8 s for sign-in after returning before the program arrived. | `behind/astra-C20/astra-entry-held.png`, `behind/astra-C20/astra-after.png`, `late/astra-C20/astra-after.png`, `front/astra-C20/astra-after.png` |
| C22 | RECORD | 2.5, 2.6. Direct recovery into Leave War and Tracker measured 0.5 and 0.4 s. The first subsequent week visit said "opened before". | `time/C22-{leavewar,tracker}-D 001-005` |
| C23 | RECORD | 2.5, 2.8. Leaving immediately after the week drew produced no late sign-in result after 30 seconds. Returning measured separately. | `extra/C23-early 001-002`, `interrupted/astra-C23/astra-{prior,week,return}.png` |
| C25 | NOT WALKED | 2.5, 2.8. No Power Apps host. | None |
| C26 | NOT WALKED | 2.5, 2.8. No Power Apps host. | None |
| C31 | FAIL, controlled | 2.4, 2.6. A blank Tracker displayed a completed 3.4 s result before the chart appeared. | `pending/C31-held 001-003`, `pending/C31-leave 002-003`, `finish/C31-normal 001` |
| C33 | FAIL, controlled | 2.6, 2.7. The other page's download was excluded correctly. An unrelated permitted download increased Tracker's reported amount. | `recovery/C33 001-003`, `recovery/C33-plus 003`, `time/C33{,-plus} 003` |
| C35 | FAIL, controlled | 2.6, 2.8. Positive tiny downloads displayed 0 KB. A partial total appeared complete. | `clip/C35-small 001-006`, `clip/C35{,-W} 001-005`, `github/C35 001-005` |
| C39 | FAIL | 2.1, 2.4. Tapping Timing on the phone closed the bidding-date sheet and lost the unconfirmed date. | `corners/C39-pick-P 013-016,021`, `corners/C39-pick-D 001-003` |
| C41 | FAIL | 2.1, 2.4. On the short phone, Timing took the press intended for Show All's close control. | `finish/C41-tall-S 033,036-038,041`, `finish/C41-S 009,012,015` |
| C43 | RECORD | 2.1, 2.3, 2.4. Mouse-opened controls generally took the keys. The date picker consumed Escape alone when the keys were in Timing. | `follow/C43-{D,W} 001-012`, `peel/C43-days-{first,last}-W` where present, `peel/C43-days-late-W 001-004` |
| C47 | FAIL | 2.1, 2.6. Refusal appeared correctly. Actual mouse and touch selection produced no selected text. | `first/C47-{D,W,long-D} 002-005`, `first/C47-P 012-015,020,025` |
| C48 | RECORD | 2.1, 2.6. Copy and fallback worked, but a late older fallback replaced the newer clipboard contents while the button still said "Copied". | `paste/C48 001-009`, `paste/C48-pair{01,00}-paste.png`, `clip/C48-P 007,014,032-033,047-048` |
| C51 | RECORD | 2.5, 2.6, 2.8. A 121-second wait gave no result. A completion straddling the limit gave 120.2 s. A later visit measured normally. | `time/C51 001-007`, `edge/C51-bracket 001-004`, `recovery/C51-{away,back} 001-005` |

#### Failures in full

##### C3 - Escape reaches the input editor through the bell

1. As an admin, file a Personal input for another person, giving that person a genuine unread notice.
2. Sign in as that person. Open Inputs, start a new input and type "Preserve these 475 words".
3. Open the bell and press Escape twice, separately.

The first press raised the discard question while the bell stayed open. The second dismissed the question, again leaving the bell open. With a clean new editor, the first press closed the editor. An existing edited input also reproduced the fault.

The bell should close alone first. The underlying editor and its words should remain available.

**Pictures:** `notices/C3-open 004-006`, `notices/C3-main-off 004-006`, `extra/C3-new-clean-D 002-004`, `corners/C3-existing-off-D 003-005`.

**Suspected cause:** `ui/InputWindow.tsx`, `InputEditor`, captures Escape in `esc` before `ui/topbits.tsx`, `BellList`, can receive it in `key`. The editor needs to defer to the newer eligible operation.

This reproduced with Timing off, folded and expanded, and on published main. I would not charge its introduction to this change.

##### C4 - Escape closes Person underneath the bell

1. Give a member an ordinary unread notice.
2. Open Leave War and press a person's name on the grid.
3. Open the bell, then press Escape twice.

The first press closed Person. The bell remained painted. The second closed the bell.

The first press should close the bell alone. In comparison, the bell correctly closed first over Changes and ALL AVAIL.

**Pictures:** `notices/C4-open 004-006`, `notices/C4-main-off 004-006`, `panels/person-off-P` before and after Escape.

**Suspected cause:** `leavewar/ui/Sheet.tsx`, `Sheet`, handles Escape during capture ahead of `ui/topbits.tsx`, `BellList.key`. Both operations need a consistent closing order.

This also reproduced on published main.

##### C8 - An address value turns Timing on accidentally

Open either address suffix in fresh storage.

- `?return=/help?timing`
- `?return=/help?timing=1&x=2`

Both loaded the optional readout and displayed it. Neither has a separate timing key.

The eight ordinary negative controls stayed off. Genuine keys, including duplicates and keys with false, zero or empty values, switched it on. The encoded key stayed off. Both actual GitHub preview addresses reached Timing, with the missing slash corrected by redirect.

**Pictures:** `misc/C8-8-D 001`, `misc/C8-9-P 001-002`, `misc/C8-9-W 001`, `network/C8-nos 001`, `network/C8-slash 001`.

**Suspected cause:** `ui/timing.ts`, `timingSwitch`, treats a question mark inside the query as another possible parameter boundary. It should distinguish actual parameter names from text inside their values.

##### C17 - Timing blocks Retry on sign-in

1. Create 20 completed page visits.
2. Make a Monday note while the browser refuses its save.
3. Sign out with the save still refused. Open Timing without moving it.
4. Tap the centre of Retry.

At 390x844 the report started eight pixels from the top. Retry occupied x314-376 and y5-31. Its centre at x345, y18 belonged to Timing's X. The tap folded Timing and made zero save attempts. After folding, Retry saved the note successfully.

Thirty visits reproduced it. Six visits were enough on the shorter phone and after turning the phone sideways. Six on the taller portrait phone left Retry clear.

The failed-save warning and Retry should remain visible and usable immediately.

**Pictures:** `tall/B1-20-P 108-110`, `tall/B1-30-P 148-150`, `first/B1-6-P 052-057`, `first/B1-6-offP 046-048`.

The separate access-request failure correctly displayed "Not sent yet". With storage unavailable, "Not kept" appeared without Retry. See `misc/C17-access-P 011,014` and `misc/C17-denied-P 006`.

**Suspected cause:** `ui/timing.css`, `.floatwin.timingwin:not([data-placed])`, limits height using the ordinary top-bar measurement. `ui/TimingReadout.tsx`, `makeTimingReadout`, opens the shared window without accounting for the separate sign-in warning.

##### C18 - The board's own warning is also covered

1. Keep the failed note and tall report from the preceding setup.
2. Open the Scheduler Board and leave Timing untouched.
3. Tap the centre of the board's Retry.

The board's warning extended down to y112. Timing began at y93. Retry's centre at x345, y95 landed on Timing's title bar. The intended recovery did not start.

The same operation worked with Timing off. The desktop comparison also left the band clear.

**Pictures:** `tall/B1-20-P 094-096`, `tall/B1-30-P 134-136`, `first/B1-6-offP 036-038`, `tall/B1-20-D 002,005`.

**Suspected cause:** The same untouched-window rule in `ui/timing.css` and `makeTimingReadout` in `ui/TimingReadout.tsx` use the ordinary bar measurement. They miss the board's actual lower edge including its warning.

##### C20 - A background start looks like a slow foreground start

1. Hold the actual entry program.
2. Put the tab behind another tab from about 330 ms to 3,143 ms.
3. Bring it forward before releasing the program at about 3,258 ms.

Timing reported the site at 0.3 s, the app at 3.7 s and sign-in at 3.8 s. The app and sign-in figures included time spent behind the other tab.

Keeping the tab hidden until startup completed produced the expected unavailable reading. A foreground-only control produced an ordinary duration.

The affected measurements should say the tab was not in front. The earlier completed site measurement can stand.

**Pictures:** `behind/astra-C20/astra-entry-held.png`, `behind/astra-C20/astra-after.png`, `late/astra-C20/astra-after.png`, `front/astra-C20/astra-after.png`.

**Suspected cause:** `ui/timing.ts` initialises `behindBeforeFirst` from the current visibility. `arm()` and `timingMark()` cannot see an earlier hidden interval that ended before the program began observing it.

##### C31 - A blank Tracker can receive a completed time

**Controlled browser test.** I held back the actual chart elements before their first paint. I did not reproduce a naturally slow chart of this duration.

The chart elements were available at about 423 ms but were kept out of the drawing. The loading cover disappeared at 3,349 ms. Timing reported 3.4 s at 3,406 ms. The actual chart appeared at 3,955 ms. Leaving during the gap retained a completed row.

The normal comparison drew the chart at about 412 ms and reported 0.4 s.

A blank, unfinished chart should not be presented as visibly ready. Whether the approved measurement deliberately ends when the cover leaves remains an owner question.

**Pictures:** `pending/C31-held 001-003`, `pending/C31-leave 002-003`, `finish/C31-normal 001`.

**Suspected cause:** `ui/pageclaw.ts`, `dismissWhenDrawn`, has the three-second ceiling. `ui/timing.ts`, `pageState` and `watch`, accept the absent cover and cleared busy state without requiring chart content or a genuine empty state.

##### C33 - Unrelated downloads inflate a page's figure

1. Hold Tracker's program while Leave War downloads.
2. Release Leave War first, then Tracker.
3. Repeat with an unrelated permitted script download during Tracker's wait.

The ordinary overlap correctly excluded Leave War. Tracker's two files totalled 114,423 and 8,586 transferred bytes, displayed as 120 KB.

Adding an unrelated cross-origin script of 102,700 bytes raised the same Tracker result to 220 KB. An unrelated same-origin request raised another comparison from 120 KB to 352 KB.

Only files attributable to the awaited page should contribute.

**Pictures:** `recovery/C33 001-003`, `recovery/C33-plus 003`, `time/C33 003`, `time/C33-plus 003`.

**Suspected cause:** `ui/timing.ts`, `downloadedBetween`, accepts qualifying resources by their names and interval, excluding known other-page and Timing files. It does not establish that the remaining files belong to Tracker.

The wrong amounts required deliberately introduced traffic.

##### C35 - Tiny downloads disappear and incomplete totals look complete

With controlled browser resource figures, positive transfers of 130 and 430 bytes each displayed as one file and 0 KB. A known transfer of 3,796 bytes beside a resource with zero transfer and zero reported body size displayed two files and 4 KB without identifying the incomplete amount.

An unchanged response carrying only headers was handled correctly in the comparison.

Positive amounts should remain distinguishable from zero. An incomplete total should identify what the browser could not supply.

**Pictures:** `clip/C35-small 001-006`.

The ordinary Chromium and GitHub comparisons produced credible cold and repeat counts. WebKit also exposed the zero/zero ambiguity, but the deliberately mixed figures above are controlled cases.

**Suspected cause:** `ui/timingtext.ts`, `kb`, rounds small positive amounts to zero. `filesOf` does not consistently carry the unknown-size condition through a mixed total.

##### C39 - The Timing button loses a Leave War choice

1. On the phone, open Leave War, then Open for bidding and Open more dates.
2. Pick March 1. Confirm that the sheet offers "Open 1 Mar".
3. Tap the visible Timing button at bottom left.
4. Reopen the bidding-date sheet.

The press landed on Timing's button. The entire bidding sheet closed, Timing stayed folded, and reopening showed "Pick a start date". The unconfirmed choice was gone.

On desktop, Timing opened alongside the retained choice.

A Timing press must preserve the date. Whether Timing should be available over a blocking sheet is a separate question.

**Pictures:** `corners/C39-pick-P 013-chosen`, `014-tap`, `015-settled`, `016-after`, `021-lost`. Desktop comparison in `corners/C39-pick-D 001-003`.

**Suspected cause:** `leavewar/ui/Sheet.tsx`, `useGridPan`, uses a coarse-pointer `shield` that treats this press as an outside dismissal and calls `closeRef`. It needs to protect the sheet's unfinished work when the press belongs to Timing.

##### C41 - Timing takes Show All's close press

1. On the short phone, complete six page visits through Inputs, Quals and Logic.
2. Open Tracker, open Show All and filter for ST-0.
3. Open Timing and tap the previously visible centre of Show All's close control.

At x269, y69 the press reached Timing's X. Timing folded, while Show All and its filter remained. A further press could then close Show All.

The shorter-report comparison cleared the control. This was recoverable, but the upper operation lost direct access to its own control.

**Pictures:** `finish/C41-tall-S 033-selected`, `036-both`, `037-lift`, `038-after`, `041-foldClose`. Short comparison in `finish/C41-S 009,012,015`.

**Suspected cause:** `ui/timing.css` places the report and corner button above `tracker/tracker.css`'s `#showAllPanel`. `tracker/components/ShowAllPanel.jsx`, `ShowAllPanel`, has no coordination with Timing's occupied space.

##### C47 - The offered manual copy remedy cannot be used

1. Refuse both copying methods.
2. Press Copy all.
3. Drag across several rows with a mouse. On the touch phone, hold for 810 ms and drag.
4. Repeat with an overflowing report.

The exact message appeared.

> Not copied. Press again, or select the rows and copy them by hand.

Chromium and WebKit mouse drags selected zero characters. The phone hold and drag also selected nothing. There was no range to copy. Restoring the copy facility allowed the next press to succeed.

The offered remedy should let a person select and copy readable rows.

**Pictures:** `first/C47-D 002-005`, `first/C47-W 002-005`, `first/C47-long-D 002-005`, `first/C47-P 012-015,020,025`.

**Suspected cause:** `ui/scheduler/00-foundation-login.css` disables text selection and native callouts globally. `ui/TimingReadout.tsx`, `makeTimingReadout`, renders ordinary text without restoring selection for the rows.

The spacing defect in X1 also needs attention if manual selection is enabled.

#### NOT WALKED and limits

| ID | Unreached work and reason |
|---|---|
| C1 | A separately observable actively sending text save. The local text store completes synchronously. The queued, refused and document-write cases do not establish this interval. |
| C2 | Simultaneous text and document sending was not independently established. The stopped-reload and re-ask route stalled on all three attempts. I stopped at the third, with the warning pictured in `stopped/C2-reask 003`. |
| C3 | On the phone, the new editor's X intercepted the intended bell press. I did not force a press through it. See `extra/C3-new-off-P 012`. |
| C4, C39, C41, C43 | Not every operation, opening order, closing control or unfinished-work variant was reached. In particular I did not establish the exact newer mouse-opened operation that leaves the keys inside Timing, or every picked-seat, marking, half-drawn line, lull, grading and secondary Leave War route. |
| C17, C18 | The physical keyboard, every access/refusal screen, preview-specific controls, every simultaneous window arrangement and resized-only placement were not completed. |
| C23 | I reached the first frame with days drawn. Departure before any day was painted was not established. |
| C25, C26 | No Power Apps host. |
| C31 | A genuine empty-course fixture was not reached. The demo supplies a default course. The delayed chart was controlled. |
| C33, C35 | Some adverse resource combinations required controlled browser responses. WebKit rejected the GitHub connection, so its hosted comparison was unavailable. |
| C51 | Browser Back and Forward produced replacement documents in the observed run. A genuine restoration of the same document was not established. |

The forced download failures generated the expected failed network requests. The shared judge did not whitelist every deliberately failed Tracker request. I treated those as recorded evidence and checked the visible recovery separately.

I did not complete every device permutation, inspect every intermediate capture individually or establish a complete frame-by-frame film for every assertion. The near-tap and settled pictures support the named touch findings.

#### Additional adversarial cases

##### X1 - RECORD - Enabling selection alone leaves words joined

In a separate diagnostic browser setup, I enabled selection after establishing C47. A real mouse drag and Ctrl+C then selected the rows, but the copied text joined page names and visit labels, including `Logicfirst time` and `Inputsfirst time`.

The visible gap comes from layout rather than a text separator.

**Picture:** `extra/X1 001-selection`.

**Suspected cause:** `ui/TimingReadout.tsx`, `makeTimingReadout`, places the name and visit label in neighbouring elements without a copyable separator.

##### X2 - PASS - A second successful copy gets its own feedback interval

I navigated and copied again about 1.45 seconds after the first press. "Copied" was still visible about one second after the second press. The earlier clearing time did not erase the newer feedback.

**Pictures:** `follow/X2 001-003`.

##### X3 - FAIL, controlled - A full browser resource list hides real downloads

1. Fill the browser's recorded resource list with 270 local requests.
2. Open Tracker for the first time.
3. Compare the server's actual responses, the drawn chart and the Timing report against fresh storage without those requests.

The browser reached its 250-entry limit and reported overflow. The server still delivered Tracker's program and stylesheet successfully. The chart drew in 0.4 s.

Timing omitted the downloaded 120 KB and remained at 14 files and 691 KB. The clean comparison reached 16 files and 810 KB.

The report should either include the delivered files or identify the incomplete evidence.

**Pictures:** `buffer/X3-busy 001-002`, `buffer/X3-normal 001-002`.

**Suspected cause:** `ui/timingwindow.tsx`, `appFiles`, and `ui/timing.ts`, `downloadedBetween`, rely on the browser's finite resource list without accounting for overflow.

#### Matters to reserve for the owner

| IDs | Both sides observed | Decision to reserve |
|---|---|---|
| C2 | `pending/C2-late 002-007` shows the completed prior figure, the held submission and fresh admission. | Should a held valid press withdraw the previous completed figure? |
| C8 | `misc/C8-13-D 001` and `misc/C8-18-D 001` show the trailing-parameter and encoded-key cases. | Which spellings are supported, and should the subtitle explain the key more generally? |
| C16 | `misc/C16-{same,other}-D 001-006` shows retained history through held Logout and replacement after recovery. | Should anonymous history survive a change of person in the same document? The current admission behaviour and the intended future hold need separate treatment. |
| C22, C23 | `time/C22-{tracker,leavewar}-D 001-005` and `misc/C16-same-D 001` show redirected and ordinary entry. | Should the first visible week after direct recovery qualify as "first time"? |
| C31 | `pending/C31-held 002-003` and `finish/C31-normal 001` show the blank and genuinely drawn chart. | Should the measurement end when the cover disappears or when usable chart content appears? |
| C39, C41 | `corners/C39-pick-{D,P}` and `finish/C41-tall-S 036-041` show the different layer behaviours. | Should Timing remain available over a blocking operation? Preserving the operation's answers is necessary either way. |
| C43 | `follow/C43-W 001-012` and `peel/C43-days-late-W 001-004` show the keys outside Timing and inside it. | Which operation owns Escape when a genuinely newer operation remains visible but the keys stay in Timing? The precise mouse-opened case remains unproved. |
| C47 | `first/C47-P 012,020,025` shows refusal, reopening and successful retry. | Should folding clear the refusal? It currently does. |
| C48 | `paste/C48-pair01-paste.png` shows the newer Quals report. `paste/C48-pair00-paste.png` shows the older Logic report replacing it. | Should the newest press also own the actual clipboard when an older fallback finishes late? |
| C51 | `edge/C51-bracket 002-004` and `time/C51 002-004` show the two sides of the limit. | A release at 119.792 s completed at 120.215 s and was reported. A later release produced no row. Is this boundary and the absence of timeout wording acceptable? |

For C48, the late replacement was real pasted text. `ui/timingwindow.tsx`, `copyOut`, can perform the older fallback before `ui/TimingReadout.tsx` checks whether that answer still owns the feedback.

For C51, leaving recovery and staying away preserved Inputs. Returning to the recovering page before its request finished led to a replacement sign-in document. No unrelated delayed result appeared in the observed runs.

#### What only a real iPhone can settle

- Native selection handles, the long-press menu and actual manual copying into another app.
- Safari clipboard permissions and competing copy requests under native prompts.
- The software keyboard, browser bars, safe areas and rotation while the warning and Timing are both visible.
- Real touch behaviour during scrolling, dismissal and the first painted frame after lift.
- Safari's actual background suspension and restoration of an existing document.

WebKit and touch Chromium provide useful evidence for these cases. Neither establishes physical iPhone behaviour.

**Rulings: none.**

**Status:** Independent walk stopped. Host reproduction and the Sonnet sign-off walk remain outstanding. No project files changed, committed or pushed.

## The reads

Each reader fresh and blind to the others, on an exported copy with this job's conclusions withheld. The host reproduced the claims on the running app where a person can reach them, the rest by a test that failed before its fix (D4128).

| Round | Reader | Report (`D:/raptor-work/481/reads/`) | Result |
|---|---|---|---|
| The whole change, `5f34463179` | Astra 1 and Astra 2 (high) | `r1.md` (15 points), `r2.md` (13) | Return for fixes: order D |
| Fix D, `66de0ea908` | Astra 1 and 2 | `rd1.md` (6), `rd2.md` (6), five the same | Return: orders E and F |
| Fixes E and F, `a2927be47e` | Astra 1 and 2 | `re1.md` (3), `re2.md` (3), two the same | Return: order G |
| Fix G, `44da9cd4a9` | Astra 1 and 2 | `rh1.md` (4), `rh2.md` (4), three the same | Two small ends: order H; the rest older, filed [HELD-KEY-MOVES] |
| Fix H, `6136a062d8` | Astra 1 and 2 | `rj1.md` (3), `rj2.md` (4), three the same | No new harm; older ends filed in [BELL-KEYS-INTO-LIST]; one new point left on purpose: a finger's cancelled scroll while the mouse is held down in the list closes it |
| The last read, `6136a062d8` | a fresh Opus (high), with the six reports; the security glance | **GO LIVE.** No high or medium fault, no security finding, no test weakened (the host's `isPrimary: true` sound); three low points of wording, put right in `ui-contracts.md` and the backlog. It names one order new with this build: a Tracker question raised over the list gets the second Escape ([HELD-KEY-MOVES] 4) |

**What the readers said that is not so, tried on the app:** initials typed on Quals are not lost when the table is redrawn; Chromium and WebKit save them, on both builds. Only the place in the table goes.

**His rulings:** D4258 and D4260 (20 Dec 26), recorded; D2481, D2483, D2485, D2112 unchanged. D4260 is his answer on two small looks, left as built: the folded button over the week's left arrow and some Tracker zoom buttons, and the failed-copy line going when the window is folded.

**Live 20 Dec 26**, pull request 840, tried on the live site with and without `?timing`, desktop and phone. This closed [BRANCH-ONLY-RULINGS] (3).

`Walk: docs/handpass/2026-12-18-timing-readout-main.md · four Sonnet walkers, 49 scenarios, then each fix round by the host · MISSING: fixed or filed`
