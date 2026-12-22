/* FIND YOUR WAY — where to click for the common tasks, kept in ONE place (his D4372, 23 Dec 26; [FIND-YOUR-WAY]).

   Two readers, so they cannot disagree:
   - scripts/find-your-way/page.mjs writes docs/find-your-way.md, the page an agent or a walker reads;
   - e2e/find-your-way.spec.ts presses every route on the built app, on a desktop and on a phone.

   A ROUTE:
     id      a short name, never reused
     area    one of AREAS
     task    what a person sets out to do, in his words
     who     'admin' or 'member' — who the check signs in as; everyone may do a 'member' route
     start   the page it starts on (PAGES), or 'signin'
     steps   in order (below)
     shows   what proves it worked: { say, see | gone, text? } — it must NOT be so already before the last step, or it
             proves nothing (the check refuses it); `phone` in it holds a phone's own proof where it differs
     trap    what misleads a newcomer, if anything
   A STEP is one press or one entry. `say` is the page's words for it, `**…**` round a control's own label:
     { tap: selector }              press it
     { type: selector, text }       type into it
     { pick: selector, option }     choose from a list (a number is the option's place, 0 the first)
     only: 'desk' | 'phone'         a step only that size has
   A drag or a swipe is not a step: gestures are walked by hand.
   A selector names the first VISIBLE match, as several controls are drawn twice (a desktop copy and a phone copy).

   ADDING ONE: read the labels and selectors off the RUNNING app, never from the source alone; add it here; run
   `node scripts/find-your-way/page.mjs`, then the spec for it. Only tasks people set out to do — not every button.
   A route that stops working: find out why first. Correct it here only if the change was meant; otherwise fix the app. */

export const AREAS = [
  ['around', 'Getting around'],
  ['schedule', 'The schedule — Edit Schedule, the scheduler board, View-only Sched'],
  ['inputs', 'Inputs, SANS and Medical'],
  ['leave', 'The Leave War and OIL'],
  ['tracker', 'The Tracker'],
  ['people', 'Quals, Logic, Admin and Help'],
]

/* the page's own name on screen, its name in the code */
export const PAGES = {
  editsched: 'Edit Schedule', viewsched: 'View-only Sched', inputs: 'Inputs', quals: 'Quals', logic: 'Logic',
  leavewar: 'Leave War', tracker: 'Tracker', help: 'Help', admin: 'Admin',
}

const T = id => `[data-testid="${id}"]`
const openBoard = { tap: '#eWeek [data-sbday="4"]', say: 'Press the day\'s **date** in its heading (here **Jul 17**, Friday)' }

export const ROUTES = [
  /* ---------- getting around ---------- */
  {
    id: 'sign-in', area: 'around', task: 'Sign in', who: 'member', start: 'signin',
    steps: [
      { type: '#luser', text: 'us', say: 'Type the username' },
      { type: '#lpass', text: 'us', say: 'Type the password' },
      { tap: '#loginForm button[type=submit]', say: 'Press the sign-in button' },
    ],
    shows: { see: '#vWeek .day', say: 'View-only Sched, with the week on it' },
    trap: 'The two demo sign-ins, an admin and a member, are in `raptor-port/CLAUDE.md` §Build & verify. Never print them on a picture or in a report.',
  },
  {
    id: 'member-view', area: 'around', task: 'See the app as a member does, while signed in as an admin', who: 'admin', start: 'viewsched',
    steps: [
      { tap: '#roleBadge', only: 'desk', say: 'Press your own name at the right end of the top bar (**SABER · ADMIN**)' },
      { tap: '#burger', only: 'phone', say: 'Press **☰**' },
      { tap: '#drawerRole', only: 'phone', say: 'Press **Switch to the member view**' },
      { tap: '#burger', only: 'phone', say: 'Press **☰** again to see it' },
    ],
    shows: {
      gone: '[data-page="editsched"]', say: '**Edit Schedule** and **Admin** leave the page names',
      phone: { see: '#drawerAcct', text: 'Member', say: '**Member** beside your name, and those two pages gone from the menu' },
    },
    trap: 'That name is a switch, not a menu. Pressed by accident it hides every admin control on every page, which reads as controls missing. Press it again to go back.',
  },
  {
    id: 'bell', area: 'around', task: 'Read your notifications', who: 'member', start: 'viewsched',
    steps: [{ tap: '#notifyBell', say: 'Press the **bell** in the top bar' }],
    shows: { see: T('bell-list'), say: 'The **Notifications** list' },
    trap: 'The scheduler board covers the top bar and has a bell of its own.',
  },
  {
    id: 'sign-out', area: 'around', task: 'Sign out', who: 'member', start: 'viewsched',
    steps: [
      { tap: '#logout', only: 'desk', say: 'Press **Logout**' },
      { tap: '#burger', only: 'phone', say: 'Press **☰**' },
      { tap: '#drawerLogout', only: 'phone', say: 'Press **Logout** at the foot of the menu' },
    ],
    shows: { see: '#luser', say: 'The sign-in card' },
  },

  /* ---------- the schedule ---------- */
  {
    id: 'other-week', area: 'schedule', task: 'Go to another week', who: 'member', start: 'viewsched',
    steps: [
      { tap: '#page-viewsched .wk-cal, #page-viewsched .filt-cal', say: 'Press the **calendar** button (**Jump to a date**) above the week' },
      { tap: T('wcal-day-2026-07-22'), say: 'Press any date in that week' },
    ],
    shows: { see: '#vWeek .day[data-day="0"]', text: 'Jul 20', say: 'That week, from its Monday' },
    trap: 'The demo opens on the week of 13 July 2026, not on the real week. A desktop also has the weeks as buttons beside the calendar.',
  },
  {
    id: 'open-board', area: 'schedule', task: 'Open one day on the scheduler board', who: 'admin', start: 'editsched',
    steps: [openBoard],
    shows: { see: '#sbBoard', say: 'The scheduler board, full screen, on that day' },
    trap: 'The day\'s **name** beside the date does something else: it points the AIRCREW list at that day.',
  },
  {
    id: 'board-next-day', area: 'schedule', task: 'Move the scheduler board to another day', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#schedBoard [data-sbtab="2"]', only: 'desk', say: 'Press the day in the row at the top (**Wed 15**)' },
      { tap: '#sbPrevDay', only: 'phone', say: 'Press **‹** or **›**, one day a press' },
    ],
    shows: { gone: '#schedBoard [data-beak="4"]', say: 'The other day\'s name and date in the board\'s bar' },
  },
  {
    id: 'close-board', area: 'schedule', task: 'Close the scheduler board', who: 'admin', start: 'editsched',
    steps: [openBoard, { tap: '#sbDone', say: 'Press **✓ Done** (on a phone, the blue **✓**)' }],
    shows: { gone: '#sbBoard', say: 'Edit Schedule\'s week again' },
    trap: 'While the board is open it covers the page names, so no other page can be reached until it is closed.',
  },
  {
    id: 'place-person', area: 'schedule', task: 'Put a person on a line of the schedule', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-fill="a:4.0.+"]', say: 'Press the empty dotted box on the line (under **PEOPLE** on a desktop)' },
      { tap: '#sbRoster [data-person="slash"]', say: 'Press the person in the crew list (on a phone the list slides in by itself)' },
    ],
    shows: { see: '#sbBoard [data-move="mv:p.4.0"]', text: 'Blade', say: 'His puck in the box' },
  },
  {
    id: 'add-note', area: 'schedule', task: 'Add a note to a day, and take the last change back', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-nadd="4"]', say: 'Press **+ Note** beside OVERALL NOTES' },
      { tap: '#sbUndo', say: 'Press **Undo** (the arrow bending left) in the board\'s bar' },
    ],
    shows: { gone: '#sbBoard [data-ndel="4.2"]', say: 'The new note line gone again' },
    trap: 'The board has its own Undo and Redo. The top bar\'s pair is behind it.',
  },
  {
    id: 'add-wave', area: 'schedule', task: 'Add a flying wave', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-wvadd="4"]', say: 'Press **+ Wave** beside FLYING WAVES' },
      { tap: '.wavemenu .wm-row button', say: 'Press the kind of wave' },
    ],
    shows: { see: '#sbBoard [data-move="mv:w.4.0"]', say: 'The new wave under FLYING WAVES' },
    trap: 'The small gear in that menu opens the wave templates; it adds nothing.',
  },
  {
    id: 'publish-day', area: 'schedule', task: 'Sign and publish a day', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { pick: '#schedBoard [data-sign="cur"]', option: 1, say: 'Choose a name in **CUR CK**' },
      { pick: '#schedBoard [data-sign="sked"]', option: 1, say: 'Choose a name in **SKED CK**' },
      { pick: '#schedBoard [data-sign="plan"]', option: 1, say: 'Choose a name in **PLANNED BY**' },
      { pick: '#schedBoard [data-sign="appr"]', option: 1, say: 'Choose a name in **APPROVED BY**' },
      { tap: '#schedBoard [data-beak="4"]', say: 'Press **Publish day**' },
    ],
    shows: { see: '#schedBoard .verchip', text: 'ORIG', say: '**ORIG** where DRAFT was' },
    trap: '**Publish day** stays locked until all four are signed, and a day with a hard conflict cannot go out. In the demo week Friday is the one weekday with none.',
  },
  {
    id: 'alt-plan', area: 'schedule', task: 'Make a second plan for a day', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#schedBoard [data-planmenu="4"]', say: 'Press **Live working copy ▾**' },
      { tap: '[data-plandup]', say: 'Press **+ Alt Plan**' },
    ],
    shows: { see: '#schedBoard [data-planmenu="4"]', text: 'Plan', say: 'The new plan\'s name on that button' },
  },
  {
    id: 'day-details', area: 'schedule', task: 'See a day\'s versions and who signed them', who: 'member', start: 'viewsched',
    steps: [{ tap: '#vWeek [data-dayinfo="0"]', say: 'Press the small **i** in the day\'s heading' }],
    shows: { see: '#dayPop', text: 'AL VERSIONS', say: 'The day\'s window, with its versions' },
  },
  {
    id: 'changes', area: 'schedule', task: 'See what changed on the schedule, and who changed it', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#histBtn', say: 'Press the **clock** in the top bar' },
      { tap: '.chgwin .win-tab:has-text("All changes")', say: 'Press **All changes**' },
    ],
    shows: { see: '.chgwin .win-tab.on', text: 'All changes', say: 'Every change of the week, in the **Changes** window' },
    trap: 'It opens on **New to you**, which leaves out your own changes, so a change you just made looks missing.',
  },
  {
    id: 'insights', area: 'schedule', task: 'See the week\'s flying figures', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#insightBtn', only: 'desk', say: 'Press **Insights** in the top bar' },
      { tap: '#editSchedMore', only: 'phone', say: 'Press **⋯** above the week' },
      { tap: '#editSchedMoreInsights', only: 'phone', say: 'Press **Insights**' },
    ],
    shows: { see: '#insightModal', text: 'SORTIES', say: '**Week insights**' },
  },

  /* ---------- inputs ---------- */
  {
    id: 'file-input', area: 'inputs', task: 'File an input — leave, a meeting, a duty — for a person', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inListBtn', say: 'Press **List** (on a phone, the list icon)' },
      { tap: '#inNew', say: 'Press **+ Input**' },
      { pick: '#inpEditPerson', option: 'Blade', say: 'Choose the **Person**' },
      { pick: '#inpEditType', option: 'CSE', say: 'Choose the **Type**' },
      { tap: T('inpEdCal-day-2026-07-22'), say: 'Press the first date' },
      { tap: T('inpEdCal-day-2026-07-23'), say: 'Press the last date' },
      { tap: '#inpEditSave', say: 'Press **Add**' },
    ],
    shows: { see: '#intbl [data-iid], #inList .icard', text: 'Blade', say: 'The window closes and the input is in the list' },
    trap: '**+ Input** is only on **List**. On **Calendar** press a date first (next route). A member has no Person box: his inputs are his own.',
  },
  {
    id: 'input-from-date', area: 'inputs', task: 'File an input from the calendar', who: 'member', start: 'inputs',
    steps: [
      { tap: '#inCalBtn', say: 'Press **Calendar** (on a phone, the calendar icon), if List is showing' },
      { tap: '#inpCal .ib-day:not(.is-out)', say: 'Press the date' },
      { tap: '#icPopAdd', say: 'Press **+ Input** in the day\'s window' },
    ],
    shows: { see: '#inpEditPop', say: 'The **New input** window, that date picked' },
    trap: 'The calendar opens on the real month, the schedule on the demo week of July 2026.',
  },
  {
    id: 'all-inputs', area: 'inputs', task: 'List every input, whatever its date', who: 'member', start: 'inputs',
    steps: [
      { tap: '#inListBtn', say: 'Press **List** (on a phone, the list icon)' },
      { tap: '#inRangeBtn', say: 'Press the button showing the dates' },
      { tap: '#inRangeAll', say: 'Press **All dates**' },
    ],
    shows: { see: '#intbl [data-iid], #inList .icard', say: 'The filed inputs' },
    trap: 'The list opens on two weeks from the real today, so the demo\'s July inputs look missing.',
  },
  {
    id: 'medical', area: 'inputs', task: 'File a medical input', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inMedBtn', say: 'Press **Medical**' },
      { tap: '#medNew', say: 'Press **+ Medical**' },
    ],
    shows: { see: '#inpEditPop', say: 'The **New input** window, on a medical type' },
  },
  {
    id: 'sans', area: 'inputs', task: 'Add a SANS commitment', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inSansMode', say: 'Press **SANS**' },
      { tap: '#sansCal [data-testid^="sc-day-"]', say: 'Press the date' },
      { tap: T('sd-add'), say: 'Press **+ Commitment**' },
    ],
    shows: { see: '#inpEditPop', say: 'The window for the commitment' },
  },

  /* ---------- the Leave War ---------- */
  {
    id: 'place-leave', area: 'leave', task: 'Put leave on a person\'s day', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('month-FEB'), say: 'Press the month' },
      { tap: T('cell-ammo-2026-02-11'), say: 'Press the day on the person\'s row (here Cinder, 11 Feb)' },
      { tap: T('bid-LL'), say: 'Press the kind of leave (**LL**)' },
    ],
    shows: { see: T('cell-ammo-2026-02-11'), text: 'LL', say: '**LL** on the day' },
    trap: 'Pressing the kind of leave files it at once: there is no Save. For an admin **Auto-approve** starts on, so it goes in approved. A kind that wants a document asks first. A member can bid only on his own row, on days that are open for bidding and not over; an admin can use any day.',
  },
  {
    id: 'approve-leave', area: 'leave', task: 'Approve or refuse leave that is waiting', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('lw-tab-approvals'), say: 'Press **Approvals**' },
      { tap: T('appr-approve'), say: 'Press **Approve** (or **Refuse**) on the line' },
    ],
    shows: { see: T('appr-sub'), text: '10 pending', say: 'One fewer pending' },
    trap: 'The page lists the leave period chosen in **VIEW**. Leave waiting in another period is only counted, at the top.',
  },
  {
    id: 'balances', area: 'leave', task: 'See or change everyone\'s leave balances', who: 'admin', start: 'leavewar',
    steps: [{ tap: T('lw-tab-balances'), say: 'Press **Balances**' }],
    shows: { see: T('bal-scroll'), say: 'Everyone\'s figures' },
  },
  {
    id: 'my-leave', area: 'leave', task: 'See your own leave and what is left', who: 'member', start: 'leavewar',
    steps: [{ tap: T('my-leave'), say: 'Press **MY LEAVE**' }],
    shows: { see: T('person-window'), say: 'Your own window' },
  },
  {
    id: 'oil', area: 'leave', task: 'See who has OIL, and where it came from', who: 'admin', start: 'leavewar',
    steps: [{ tap: T('oil-tracker'), say: 'Press **OIL**' }],
    shows: { see: T('oil-sheet'), say: 'The **OIL tracker**' },
  },
  {
    id: 'open-bidding', area: 'leave', task: 'Open a month for bidding', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('open-chip'), say: 'Press **Bidding closed**, or **Open for bidding …** when dates are open' },
      { tap: T('od-month-2026-12'), say: 'Press the month' },
    ],
    shows: { see: `${T('od-month-2026-12')}[data-state="open"]`, say: 'The month marked open' },
    trap: 'A month that is over is greyed and cannot be pressed.',
  },

  /* ---------- the Tracker ---------- */
  {
    id: 'mark-event', area: 'tracker', task: 'Mark a student\'s event done', who: 'member', start: 'tracker',
    steps: [
      { tap: '#flowSvg [data-id="ST-01"]', say: 'Press the event\'s ball on the chart' },
      { tap: '#pop [data-g="dco"]', say: 'Press **DCO**' },
    ],
    shows: { see: '#flowSvg [data-id="ST-01"] .wedge[data-wi="0"]:not([fill="#ffffff"])', say: 'The window closes and his half of the ball is filled in' },
    trap: 'Check **CREW** at the top left first: the mark goes to the student named there. A member may mark events too.',
  },
  {
    id: 'student-progress', area: 'tracker', task: 'See a student\'s progress and next events', who: 'member', start: 'tracker',
    steps: [
      { pick: '#activeSel', option: 'STUDENT B', say: 'Choose the student in the first box' },
      { tap: '[data-view="info"]', only: 'phone', say: 'Press **Info**' },
    ],
    shows: { see: '.sidecol', text: '— STUDENT B', say: 'His OVERALL, NEXT EVENT and PLANNABLE NOW (a desktop has them on the right)' },
  },

  /* ---------- quals, logic, admin, help ---------- */
  {
    id: 'change-cat', area: 'people', task: 'Change a person\'s CAT, name or quals', who: 'admin', start: 'quals',
    steps: [
      { tap: '#qEdit', say: 'Press **Edit**' },
      { pick: '[data-lvl="dj"]', option: 'B', say: 'Change it on his row (here Ace\'s **CAT**)' },
      { tap: '#qSave', say: 'Press **Done**' },
    ],
    shows: { see: '#qtbl tr:has([data-person="dj"]) .lvl', text: 'B', say: 'The change on his row, and **Edit** back' },
    trap: '**Edit quals** adds or removes a qual\'s column, not a person\'s tick.',
  },
  {
    id: 'add-person', area: 'people', task: 'Add a person', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Users")', only: 'phone', say: 'Press **Users** (a desktop opens on it)' },
      { type: '#accAddCs', text: 'Newman', say: 'Under ADD A PERSON, below the list of people, type the **Callsign/Name**' },
      { type: '#accAddIni', text: 'NM', say: 'Type the **Initials**' },
      { pick: '#accAddSeat', option: 'Pilot', say: 'Choose **Pilot**, **WSO** or **Personnel**' },
      { pick: '#accAddCat', option: 'C', say: 'Choose the **CAT**' },
      { tap: '#accAdd', say: 'Press **Add person**' },
    ],
    shows: { see: '#accList .acc-row', text: 'Newman', say: 'His row in PEOPLE' },
    trap: '**+ Add person** on Quals only brings you here. Leave the sign-in empty if he won\'t use the app.',
  },
  {
    id: 'change-rule', area: 'people', task: 'Change one of the rules the checks use', who: 'admin', start: 'logic',
    steps: [
      { tap: '#lgEdit', say: 'Press **Edit**' },
      { type: '[data-lgset="maxRun"]', text: '5', say: 'Type the new value (here **Days in a row**)' },
      { tap: '#lgDone', say: 'Press **Done**' },
    ],
    shows: { see: '[data-lgkey="maxRun"] .val', text: '5 days', say: 'The new value on its line, and **Edit** back' },
    trap: 'A published day keeps the values it went out with until its next amendment.',
  },
  {
    id: 'templates', area: 'people', task: 'Change the wave or duty templates', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Squadron config")', say: 'Press **Squadron config**' },
      { tap: '#admWaveTpl', say: 'Press **Wave templates…** (or **Duty templates…**)' },
    ],
    shows: { see: '#waveTplModal', say: 'The templates\' window' },
  },
  {
    id: 'report', area: 'people', task: 'Report a problem with the app', who: 'member', start: 'help',
    steps: [
      { type: '#bugText', text: 'The page did not open.', say: 'Type what went wrong' },
      { tap: '#bugSend', say: 'Press **Send report**' },
    ],
    shows: { see: '#bugMine', text: 'The page did not open.', say: 'Your report in the list' },
  },
]
