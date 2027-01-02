/* FIND YOUR WAY — where to click for the common tasks, kept in ONE place (his D4634, 27 Dec 26; [FIND-YOUR-WAY]).

   Two readers, so they cannot disagree:
   - scripts/find-your-way/page.mjs writes docs/find-your-way.md, the page an agent or a walker reads;
   - e2e/find-your-way.spec.ts presses every route on the built app, on a desktop and on a phone.

   A ROUTE:
     id      a short name, never reused
     area    one of AREAS
     task    what a person sets out to do, in his words
     who     'admin' or 'member' — who the check signs in as; everyone may do a 'member' route
     start   the page it starts on (PAGES), or 'signin'
     after   another route's id, done first on the same screen (its steps are not repeated on the page)
     steps   in order (below)
     shows   what proves it worked: { say, see | gone, text? } — it must NOT be so already before the last step, or it
             proves nothing (the check refuses it); `chosen` is what a list box must read; `also` holds further proofs of the
             same kind; `phone` holds a phone's own proof where it differs. Prove the RIGHT outcome: a window that merely
             opened, or something merely gone, also passes when the wrong thing happened
     trap    what misleads a newcomer, if anything
   A STEP is one press or one entry. `say` is the page's words for it, `**…**` round a control's own label:
     { tap: selector }              press it
     { type: selector, text }       type into it
     { pick: selector, option }     choose from a list (a number is the option's place, 0 the first)
     rest: 'YYYY-MM-DD'             after it, wait until the Leave War's grid stands still at that date
     stood: true                    after it, wait the split second a list just opened asks before one of its lines decides
                                    (Approvals: D4796, D4036 — a person takes longer to find the line than the check does)
     only: 'desk' | 'phone'         a step only that size has
   A drag or a swipe is not a step: gestures are walked by hand.
   A selector names the first VISIBLE match, as several controls are drawn twice (a desktop copy and a phone copy).

   ADDING ONE: read the labels and selectors off the RUNNING app, never from the source alone; add it here; run
   `node scripts/find-your-way/page.mjs`, then the spec for it. Only tasks people set out to do — not every button.
   THE CHECK DOES NOT READ THE WORDS: it presses by selector, so a renamed button leaves a route green and the page
   quoting the old name. Whoever changes a word on screen searches this file for it.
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

/* the shared input the 'file-shared' route files, wherever the list draws it (a desktop's row, a phone's card) */
const shared = who => `#intbl [data-iid]:has-text("Range brief")${who}, #inList .icard:has-text("Range brief")${who}`
const SHARED = shared('')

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
    id: 'pick-squadron', area: 'around', task: 'See another squadron\'s schedule, or go back to your own', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#sqnMenuBtn', only: 'desk', say: 'Press the squadron\'s number at the top left (**142 ▾**)' },
      { tap: '#sqnMenu .sqm-row:has-text("149")', only: 'desk', say: 'Press the other squadron (here **149**)' },
      { tap: '#burger', only: 'phone', say: 'Press **☰**' },
      { tap: '#drawerSqnBtn', only: 'phone', say: 'Press the squadron\'s number beside the app\'s mark' },
      { tap: '#drawerSqnList .sqm-row:has-text("149")', only: 'phone', say: 'Press the other squadron (here **149**), then close the menu' },
    ],
    shows: {
      see: '#sqnMenuBtn', text: '149', say: 'That squadron\'s number at the top left, and every page now its own',
      phone: { see: '#drawerSqnBtn', text: '149', say: 'That squadron\'s number in the menu, and every page now its own' },
    },
    trap: 'Only squadrons you may see are listed; with one, the number does not open. Undo and Redo reach only the squadron on screen. The changes you see and make are that squadron\'s alone.',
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
      gone: '#topnav [data-page="editsched"]', say: '**Edit Schedule** and **Admin** leave the page names',
      also: [{ gone: '#topnav [data-page="admin"]' }, { see: '#topnav [data-page="viewsched"]' }],
      phone: {
        see: '#drawerAcct', text: 'Member', say: '**Member** beside your name, and those two pages gone from the menu',
        also: [{ gone: '#drawer [data-page="editsched"]' }, { gone: '#drawer [data-page="admin"]' }, { see: '#drawer [data-page="viewsched"]' }],
      },
    },
    trap: 'That name is a switch, not a menu. Pressed by accident it hides every admin control on every page, which reads as controls missing. Press it again to go back.',
  },
  {
    id: 'bell', area: 'around', task: 'Read your notifications', who: 'member', start: 'viewsched',
    steps: [{ tap: '#notifyBell', say: 'Press the **bell** in the top bar' }],
    shows: { see: T('bell-list'), say: 'The **Notifications** list' },
    trap: 'The list does not always open. An OIL question you have not answered opens first, for a member too (an admin\'s questions about a holiday wait together on one line of the list). For an admin, before that, a request for access opens Admin → Users and a new report opens Help. The scheduler board covers the top bar and has a bell of its own.',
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
      { tap: '#sbPrevDay', only: 'phone', say: 'Press **‹** for the day before, **›** for the day after' },
    ],
    shows: {
      see: '#schedBoard [data-beak="2"]', say: 'The board on that day (its **Publish day** is now Wednesday\'s)',
      phone: { see: '#schedBoard [data-beak="3"]', say: 'The board on the day before, Thursday' },
    },
  },
  {
    id: 'close-board', area: 'schedule', task: 'Close the scheduler board', who: 'admin', start: 'editsched',
    steps: [openBoard, { tap: '#sbDone', say: 'Press **✓ Done** (on a phone, the blue **✓**)' }],
    shows: { gone: '#sbBoard', say: 'Edit Schedule\'s week again', also: [{ see: '#eWeek [data-sbday="4"]' }] },
    trap: 'While the board is open it covers the page names, so no other page can be reached until it is closed.',
  },
  {
    id: 'place-person', area: 'schedule', task: 'Put a person on the Common Programme, a duty or a ground event', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-fill="a:4.0.+"]', say: 'Press the empty dotted box on the line (here the first line of COMMON PROGRAMME; under **PEOPLE** on a desktop)' },
      { tap: '#sbRoster [data-person="slash"]', say: 'Press the person in the crew list (on a phone the list slides in by itself)' },
    ],
    shows: { see: '#sbBoard [data-move="mv:p.4.0"]', text: 'Blade', say: 'His puck in the box' },
  },
  {
    id: 'fly-person', area: 'schedule', task: 'Put a pilot or a WSO in a flying seat', who: 'admin', start: 'editsched', after: 'add-wave',
    steps: [
      { tap: '#sbBoard [data-slot="4.0.0.0.p"]', say: 'Press **+ FCP** (the pilot\'s seat) or **+ RCP** (the WSO\'s) on the aircraft\'s line' },
      { tap: '#sbRoster [data-person="slash"]', say: 'Press the person in the crew list (on a phone the list slides in by itself)' },
    ],
    shows: { see: '#sbBoard [data-slot="4.0.0.0.p"]', text: 'Blade', say: 'His puck in the seat' },
  },
  {
    id: 'add-note', area: 'schedule', task: 'Add a note to a day', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-nadd="4"]', say: 'Press **+ Note** beside OVERALL NOTES' },
      { type: '#sbBoard [data-bfld="dn:4.2"]', text: 'Runway works', say: 'Type it on the new line' },
      { tap: '#sbDone', say: 'Press **✓ Done** to see it on the week' },
    ],
    shows: { see: '#eWeek .day[data-day="4"]', text: 'Runway works', say: 'The note at the top of that day' },
  },
  {
    id: 'undo', area: 'schedule', task: 'Take the last change back', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#sbBoard [data-nadd="4"]', say: 'Make a change (here **+ Note**, an empty line)' },
      { tap: '#sbUndo', say: 'Press **Undo** (the arrow bending left) in the board\'s bar' },
    ],
    shows: { gone: '#sbBoard [data-ndel="4.2"]', say: 'The change gone again', also: [{ see: '#sbBoard [data-ndel="4.1"]' }] },
    trap: 'The board has its own Undo and Redo. The top bar\'s pair is behind it.',
  },
  {
    id: 'auto-sort', area: 'schedule', task: 'Put the Ground Programme back in time order', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { type: '#sbBoard [data-bfld="gr:4.1.str"]', text: '0800', say: 'Give a line on GROUND PROGRAMME a time that is out of order (here the second line, **0800**, earlier than the first)' },
      { tap: '#sbBoard [data-bfld="gr:4.1.end"]', say: 'Leave the box: the line stays where it is, and **Auto sort** turns amber and reads **Auto sort?**' },
      { tap: '#sbBoard [data-sortsec="g.4"]', say: 'Press **Auto sort?** beside GROUND PROGRAMME' },
    ],
    shows: { gone: '#sbBoard [data-sortsec="g.4"].astray', say: 'The lines in start-time order, and the button plain **Auto sort** again', also: [{ see: '#sbBoard [data-sortsec="g.4"]', text: 'Auto sort' }] },
    trap: 'A new time never moves a line by itself. The amber button stops nothing: the day can go out as it stands. One press sorts every line there, one dragged by hand too.',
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
    id: 'in-time', area: 'schedule', task: 'Give a wave its in-time', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#eWeek [data-itline="0|0|0"]', say: 'Press the In-time line above the wave (no line there: press **+ In-time** beside the wave\'s title)' },
      { type: '#eWeek [data-itline="0|0|0"]', text: 'IN TIME 0900', say: 'Type it, here `IN TIME 0900`' },
      { tap: '#eWeek [data-txt="wl:0.0"]', say: 'Press outside the line (here the wave\'s title)' },
    ],
    shows: { see: '#eWeek [data-itline="0|0|0"] b', text: '09:00', say: 'The time in bold: the one the app uses. With no formation named it is the whole wave\'s' },
    trap: 'A time that stays plain is not used. A line that gives its formation no in-time gets a red note under it.',
  },
  {
    id: 'in-time-each', area: 'schedule', task: 'Give each formation its own in-time', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#eWeek [data-itline="0|0|0"]', say: 'Press an In-time line above the wave' },
      { type: '#eWeek [data-itline="0|0|0"]', text: 'VL IN TIME 0900 RU IN TIME 1000', say: 'Type both, here `VL IN TIME 0900 RU IN TIME 1000`' },
      { tap: '#eWeek [data-txt="wl:0.0"]', say: 'Press outside the line (here the wave\'s title)' },
    ],
    shows: { see: '#eWeek [data-itline="0|0|1"] b', text: '10:00', say: 'Two lines, each with its formation and time in bold', also: [{ see: '#eWeek [data-itline="0|0|0"] b', text: '09:00' }] },
  },
  {
    id: 'standby-wave', area: 'schedule', task: 'Turn a flying wave into SC, AVALON or BB', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#eWeek [data-txt="wl:0.0"]', say: 'Press the wave\'s title' },
      { type: '#eWeek [data-txt="wl:0.0"]', text: 'BB', say: 'Type **SC**, **AVALON** or **BB** and nothing else' },
      { tap: '#eWeek [data-txt="ff:0.0.0.cs"]', say: 'Press outside the title (here the first callsign)' },
    ],
    shows: { see: '#eWeek .day[data-day="0"] .satag', text: 'standalone', say: '**STANDALONE** beside the title' },
    trap: 'Its In-time lines are hidden, not deleted: type a flying title back (`WAVE 1`) and they return. `SC 1` changes only the name.',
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
    trap: '**Publish day** stays locked until all four are signed, and no name is taken while an item is missing a time. Warnings do not stop a day going out, red ones included: read them first. On a day with an unanswered OIL question, choosing a name opens its list first.',
  },
  {
    id: 'publish-al', area: 'schedule', task: 'Publish a change to a day already out (an amendment)', who: 'admin', start: 'editsched', after: 'publish-day',
    steps: [
      { tap: '#sbBoard [data-fill="a:4.0.+"]', say: 'Make the change (here a person on the first line of COMMON PROGRAMME: press the empty box)' },
      { tap: '#sbRoster [data-person="slash"]', say: 'Press the person' },
      { pick: '#schedBoard [data-sign="cur"]', option: 1, say: 'Sign again: **CUR CK**' },
      { pick: '#schedBoard [data-sign="sked"]', option: 1, say: '**SKED CK**' },
      { pick: '#schedBoard [data-sign="plan"]', option: 1, say: '**PLANNED BY**' },
      { pick: '#schedBoard [data-sign="appr"]', option: 1, say: '**APPROVED BY**' },
      { tap: '#schedBoard [data-alpub="4"]', say: 'Press **Publish AL1**' },
    ],
    shows: { see: '#schedBoard .verchip', text: 'AL1', say: '**AL1** where ORIG was' },
    trap: 'That button is there only once something has changed. Publishing used up the four names, so the amendment is signed afresh. Make every change first: a change after signing means signing again (only the answer to an OIL question still open when they signed leaves the names).',
  },
  {
    id: 'left-out', area: 'schedule', task: 'Go back to a published version, and see which inputs it left out', who: 'admin', start: 'editsched',
    steps: [
      { tap: '#eWeek [data-sbday="3"]', say: 'Press the day\'s **date** in its heading (here **Jul 16**, Thursday, which has an input on its Ground Programme)' },
      { pick: '#schedBoard [data-sign="cur"]', option: 1, say: 'Publish the day, if it is not out yet: **CUR CK**' },
      { pick: '#schedBoard [data-sign="sked"]', option: 1, say: '**SKED CK**' },
      { pick: '#schedBoard [data-sign="plan"]', option: 1, say: '**PLANNED BY**' },
      { pick: '#schedBoard [data-sign="appr"]', option: 1, say: '**APPROVED BY**' },
      { tap: '#schedBoard [data-beak="3"]', say: '**Publish day**' },
      { tap: '#sbBoard [data-grdel="3.2"]', say: 'Reject the input: the **✕** on its line on GROUND PROGRAMME (here APPOINTMENT, the last)' },
      { tap: '#schedBoard [data-planmenu="3"]', say: 'Press **Live working copy ▾**' },
      { tap: '[data-planpv]', say: 'Press the published version (here **Original**)' },
      { tap: '#schedBoard button[data-restore="3"]', say: 'Press **Load onto working copy**' },
    ],
    shows: { see: '#schedBoard .leftout', text: 'Rejected', say: 'The box **Left out when the Original was loaded**, at the top of the checks: the input, its people and why it is off' },
    trap: 'A load never puts an input back or takes one off. To have a rejected one back, press **Accept** on it; a deleted one is filed again. The box goes at its **✕**, or by itself when the day is published or unpublished, at another load or plan picked, at Undo of the load, at a reload or a sign-out; a line goes once its input is back on. It is on Edit Schedule too, above the sign-off, and only the scheduler who loaded sees it. If the button then reads **Discard N edits & load — confirm**, press it again to go on.',
  },
  {
    id: 'alt-plan', area: 'schedule', task: 'Make a second plan for a day', who: 'admin', start: 'editsched',
    steps: [
      openBoard,
      { tap: '#schedBoard [data-planmenu="4"]', say: 'Press **Live working copy ▾**' },
      { tap: '[data-plandup]', say: 'Press **+ Alt Plan**' },
    ],
    shows: { see: '#schedBoard [data-planmenu="4"]', text: 'Plan B', say: 'The new plan\'s name on that button' },
  },
  {
    id: 'day-details', area: 'schedule', task: 'See a day\'s details and its versions', who: 'member', start: 'viewsched',
    steps: [{ tap: '#vWeek button.dinfobtn[data-dayinfo="0"]', say: 'Press the small **i** in the day\'s heading' }],
    shows: { see: '#dayPop', text: 'AL VERSIONS', say: 'The day\'s window, with its versions' },
    trap: 'Who signed a published day is not in that window: it stands under the day\'s heading.',
  },
  {
    id: 'changes', area: 'schedule', task: 'See what changed on the schedule, and who changed it', who: 'admin', start: 'editsched',
    steps: [{ tap: '#histBtn', say: 'Press the **clock** in the top bar' }],
    shows: { see: '.chgwin .win-tab.on', text: 'All changes', say: 'The week\'s changes that affect the schedule, in the **Changes** window' },
  },
  {
    id: 'changes-everything', area: 'schedule', task: 'See every other change too: a leave balance, a grade, a calendar note', who: 'admin', start: 'editsched', after: 'changes',
    steps: [{ tap: '.chgwin .cw-view .fchip:has-text("Everything")', say: 'Press **Everything**' }],
    shows: { see: '.chgwin .cw-view .fchip.on', text: 'Everything', say: 'Every change of the week, **Everything** lit' },
    trap: 'Edit Schedule and the scheduler board start on **Affects schedule**, so a leave balance or a grade someone changed looks missing there. View-only Sched starts on **Everything**.',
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
    shows: {
      see: '#intbl [data-iid]:has-text("Blade"):has-text("CSE"):has-text("22 Jul"):has-text("23 Jul")', say: 'The window closes and the input is in the list, with its dates', also: [{ gone: '#inpEditPop' }],
      phone: { see: '#inList .icard:has-text("Blade"):has-text("CSE"):has-text("till 23 Jul")', say: 'The window closes and his card is in the list, under its first day', also: [{ gone: '#inpEditPop' }] },
    },
    trap: 'The example is a course (**CSE**). Leave or a medical type asks for its document after **Add**, and nothing is filed until you answer: **No document** files it; **Upload** goes back to the form, where you attach the document and press **Add** again. **+ Input** is only on **List**; on **Calendar** press a date first (next route). A member gets the choice of person only for duties and commitments, never for leave or medical.',
  },
  {
    id: 'file-shared', area: 'inputs', task: 'File one input for several people — a meeting, an event', who: 'member', start: 'inputs',
    steps: [
      { tap: '#inListBtn', say: 'Press **List** (on a phone, the list icon)' },
      { tap: '#inNew', say: 'Press **+ Input**' },
      { pick: '#inpEditType', option: 'Meeting', say: 'Choose the **Type**' },
      { tap: T('pp-several'), say: 'Press **Several people**' },
      { tap: '#inpEditPop [data-pp="rocky"]', say: 'Press each person\'s puck (here Hex; you are picked already)' },
      { tap: '#inpEditPop [data-pp="casper"]', say: 'And Outlaw' },
      { type: '#inpEditOwnTitle', text: 'Range brief', say: 'Type a **Title**, if it wants one' },
      { tap: T('inpEdCal-day-2026-07-22'), say: 'Press the first date' },
      { tap: T('inpEdCal-day-2026-07-22'), say: 'Press the last date (the same one, for a day)' },
      { tap: '#inpEditSave', say: 'Press **Add**' },
    ],
    shows: { see: SHARED, text: 'Hex', say: 'One line for all three, in the list on its date', also: [{ gone: '#inpEditPop' }] },
    trap: 'A member files for others only while his squadron\'s setting allows it, and never leave or a medical type. One who may not finds nobody else to press.',
  },
  {
    id: 'change-shared', area: 'inputs', task: 'Change who is in a shared input', who: 'member', start: 'inputs', after: 'file-shared',
    steps: [
      { tap: SHARED, say: 'Press the input in the list' },
      { tap: '#inpEditPop [data-pp="rocky"]', say: 'Press a person\'s puck to take him out or put him in (here Hex, out)' },
      { tap: '#inpEditSave', say: 'Press **Save**' },
    ],
    shows: { gone: shared(':has-text("Hex")'), say: 'The line without him', also: [{ see: SHARED, text: 'Outlaw' }, { gone: '#inpEditPop' }] },
    trap: 'Whoever filed it, anyone named in it and an admin can. Anyone else reads it, and the foot of its window says who can change it. Take two or more off in one **Save** and it asks first: **Take them off** or **Keep them**.',
  },
  {
    id: 'leave-shared', area: 'inputs', task: 'Take only yourself out of a shared input', who: 'member', start: 'inputs', after: 'file-shared',
    steps: [
      { tap: SHARED, say: 'Press the input in the list' },
      { tap: '#inpEditDel', say: 'Press **Delete** (it asks first)' },
      { tap: T('inped-delall-me'), say: 'Press **Take only me out**' },
    ],
    shows: { see: '#toastEl', text: 'You are out of this input', say: 'A note, **You are out of this input**; it stays for the others', also: [{ gone: '#inpEditPop' }] },
    trap: '**Take me out**, beside **Delete** at the foot of its window, does the same: press it, then **Take me out** again. On a shared leave there is no **Delete**, only that. A member\'s list shows his own inputs, so the line goes from it: choose **Everyone** in **Person** to see it.',
  },
  {
    id: 'delete-shared', area: 'inputs', task: 'Delete a shared input for everyone', who: 'member', start: 'inputs', after: 'file-shared',
    steps: [
      { tap: SHARED, say: 'Press the input in the list' },
      { tap: '#inpEditDel', say: 'Press **Delete**' },
      { tap: T('inped-delall-yes'), say: 'Read who it goes for, then press **Delete**' },
    ],
    shows: { gone: SHARED, say: 'The input gone from the list', also: [{ gone: '#inpEditPop' }] },
    trap: 'Whoever filed it, anyone named in it and an admin can. Undo brings it back whole.',
  },
  {
    id: 'input-from-date', area: 'inputs', task: 'Start an input from a date on the calendar', who: 'member', start: 'inputs',
    steps: [
      { tap: '#inCalBtn', say: 'Press **Calendar** (on a phone, the calendar icon), if List is showing' },
      { tap: '#inpCal [data-icday="2026-12-10"]', say: 'Press the date' },
      { tap: '#icPopAdd', say: 'Press **+ Input** in the day\'s window' },
    ],
    shows: { see: '#inpEditPop .rc-read', text: 'Dec 10', say: 'The **New input** window, that date picked. Choose the type (an admin the person first, or it is filed for himself), then press **Add**' },
    trap: 'The calendar opens on the real month, the schedule on the demo week of July 2026.',
  },
  {
    id: 'all-inputs', area: 'inputs', task: 'List every input, whatever its date', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inListBtn', say: 'Press **List** (on a phone, the list icon)' },
      { tap: '#inRangeBtn', say: 'Press the button showing the dates' },
      { tap: '#inRangeAll', say: 'Press **All dates**' },
    ],
    shows: {
      see: '#inRangeBtn', text: 'All dates', say: 'The button reads **All dates** and every filed input is listed, July\'s too',
      also: [{ see: '#intbl [data-iid]:has-text("Ranger"):has-text("16 Jul"):has-text("Medical / PHA"), #inList .icard:has-text("Ranger"):has-text("Medical / PHA")' }],
    },
    trap: 'The list opens on two weeks from the real today, so the demo\'s July inputs look missing. A member\'s list also opens on his own inputs: choose **Everyone** in **Person** (on a phone, under **Filters**).',
  },
  {
    id: 'medical', area: 'inputs', task: 'Start a medical input', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inMedBtn', say: 'Press **Medical**' },
      { tap: '#medNew', say: 'Press **+ Medical**' },
    ],
    shows: { see: '#inpEditType', chosen: 'ATT C', say: 'The **New input** window, on a medical type (**ATT C**). Choose the person and the dates, keep the type or pick another medical one, press **Add**, then answer for the document as in the first route here' },
  },
  {
    id: 'sans', area: 'inputs', task: 'Start a SANS commitment', who: 'admin', start: 'inputs',
    steps: [
      { tap: '#inSansMode', say: 'Press **SANS**' },
      { tap: T('sc-day-2026-12-10'), say: 'Press the date' },
      { tap: T('sd-add'), say: 'Press **+ Commitment**' },
    ],
    shows: { see: '#inpEditPop .rc-read', text: 'Dec 10', say: 'The window for the commitment, that date picked: choose the person, tick what he offers (**Fly**, **OFT**, **AMT**) and press **Add**', also: [{ see: '#inpEditPop', text: 'SANS Availability' }] },
    trap: 'On a no-fly day nothing is ticked to start with, and **Add** is refused until something is.',
  },

  /* ---------- the Leave War ---------- */
  {
    id: 'place-leave', area: 'leave', task: 'Put leave on a person\'s day', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('month-FEB'), rest: '2026-02-11', say: 'Press the month' },
      { tap: T('cell-ammo-2026-02-11'), say: 'Press the day on the person\'s row (here Cinder, 11 Feb)' },
      { tap: T('bid-LL'), say: 'Press the kind of leave (**LL**)' },
    ],
    shows: { see: T('cell-ammo-2026-02-11'), text: 'LL', say: '**LL** on the day' },
    trap: 'Pressing the kind of leave files it at once: there is no Save. For an admin **Auto-approve** starts on, so it goes in approved. A kind that wants a document asks first. A member can bid only on his own row, on days that are open for bidding and not over; an admin can use any day.',
  },
  {
    id: 'post-out', area: 'leave', task: 'Post a person out', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('month-DEC'), rest: '2026-12-16', say: 'Press the month' },
      { tap: T('cell-ammo-2026-12-16'), say: 'Press the day he leaves on his row (here Cinder, 16 Dec)' },
      { tap: '[aria-label="More"]', say: 'Press the **⋯** in the window\'s corner' },
      { tap: T('bid-postout'), say: 'Press **Post out**' },
      { tap: T('po-overseas'), say: 'Choose where he goes (here **Overseas Sqn**)' },
      { tap: T('po-confirm'), say: 'Check **PO from**, then press **Post out**' },
    ],
    shows: { see: T('cell-ammo-2026-12-16'), text: 'PO', say: '**PO** on the day' },
    trap: 'The date is his first day away, not his last day here.',
  },
  {
    id: 'move-event', area: 'leave', task: 'Move an event, a public holiday among them, to another day', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('month-FEB'), rest: '2026-02-18', say: 'Press the month' },
      { tap: T('event-0-2026-02-18'), say: 'Press the event on its **EVENT** row (here the PH on 18 Feb): a small box opens' },
      { tap: T('event-peek-move'), say: 'Press **⇄ Move**' },
      { tap: T('event-0-2026-02-19'), say: 'Press the day it goes to (here 19 Feb)' },
      { tap: T('event-move-confirm'), only: 'phone', say: 'Press **Confirm**' },
    ],
    shows: { see: T('event-0-2026-02-19'), text: 'PH', say: '**PH** on the new day' },
    trap: 'It moves as last saved: to change it as well, press **Edit** in the same box, save, then press the event again. An event over several days drawn as one bar moves whole. A member\'s box has neither button, and the **Events** list in the Leave War\'s settings has no Move.',
  },
  {
    id: 'approve-leave', area: 'leave', task: 'Approve leave that is waiting', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('lw-tab-approvals'), stood: true, say: 'Press **Approvals**' },
      { tap: `${T('appr-line-wolf')} ${T('appr-approve')}`, say: 'Press **Approve** on the person\'s line (here Static\'s)' },
    ],
    shows: {
      see: T('appr-note-words'), text: 'Approved Static\'s LL · Thu 8 Jan', say: 'His line leaves the list, the lines below move up, and a short note at the foot reads **Approved Static\'s LL · Thu 8 Jan**',
      also: [{ gone: T('appr-line-wolf') }, { see: T('appr-sub'), text: '10 pending' }],
    },
    trap: 'The list shows only leave still waiting. A wrong press is taken back with **Undo** on that note, which goes after a few seconds, or with the top bar\'s **Undo** arrow. The page lists the leave period chosen in **VIEW**; leave waiting in another period is only counted, at the top.',
  },
  {
    id: 'refuse-leave', area: 'leave', task: 'Refuse leave that is waiting', who: 'admin', start: 'leavewar',
    steps: [
      { tap: T('lw-tab-approvals'), stood: true, say: 'Press **Approvals**' },
      { tap: `${T('appr-line-slipway')} ${T('appr-refuse')}`, say: 'Press **Refuse** on the person\'s line (here Drifter\'s)' },
    ],
    shows: {
      see: T('appr-note-words'), text: 'Refused Drifter\'s OIL (AM) · Tue 10 Feb', say: 'His line leaves the list, the lines below move up, and a short note at the foot reads **Refused Drifter\'s OIL (AM) · Tue 10 Feb**',
      also: [{ gone: T('appr-line-slipway') }, { see: T('appr-sub'), text: '10 pending' }],
    },
    trap: 'To put the leave back to waiting, press **Undo** on that note, which goes after a few seconds, or the top bar\'s **Undo** arrow.',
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
    trap: 'A month that is over is greyed and cannot be pressed. Pressing a month already open closes it.',
  },

  /* ---------- the Tracker ---------- */
  {
    id: 'add-student', area: 'tracker', task: 'Add a student to a course', who: 'member', start: 'tracker',
    steps: [
      { tap: '[data-view="info"]', only: 'phone', say: 'Press **Info**' },
      { tap: '#addStu', say: 'On the **Students** card press **+ Add**' },
      { tap: '#dlgList [data-key="dj"]', say: 'Press his name in the list (here **Ace**); set **Course start** first if it is not today' },
    ],
    shows: { see: '.c-students .puckin', text: 'Ace', say: 'The window closes and his puck stands on the Students card', also: [{ gone: '#dlgList' }] },
    trap: 'One press on a name adds him at once, to the course and syllabus on screen. A student is picked, never typed: someone missing from the list is added first on **Admin → Users**.',
  },
  {
    id: 'student-callsign', area: 'tracker', task: 'Change the callsign a student shows', who: 'admin', start: 'quals',
    steps: [
      { tap: '#qEdit', say: 'Press **Edit**' },
      { type: '[data-cs="dj"]', text: 'Acer', say: 'Type the new callsign on his row (here Ace\'s)' },
      { tap: '#qSave', say: 'Press **Done**' },
    ],
    shows: { see: '#qtbl tr:has([data-person="dj"])', text: 'Acer', say: 'The new callsign on his row; the Tracker shows it on every course he is on' },
    trap: 'The Tracker itself renames nobody. An archived man\'s callsign is changed on **Admin → Users**, in the Archived group.',
  },
  {
    id: 'mark-event', area: 'tracker', task: 'Mark a student\'s event done', who: 'member', start: 'tracker',
    steps: [
      { pick: '#activeSel', option: 'STUDENT B', say: 'Choose the student in the first box' },
      { tap: '#flowSvg [data-id="ST-01"]', say: 'Press the middle of the event\'s ball on the chart' },
      { tap: '#pop [data-g="dco"]', say: 'Press **DCO**' },
    ],
    shows: { see: '#flowSvg [data-id="ST-01"] .wedge[data-wi="1"][fill="#000000"]', say: 'The window closes and his part of the ball turns black', also: [{ gone: '#pop' }] },
    trap: 'The mark goes to the student chosen in that box, and pressing another student\'s part of a ball changes the choice: check the name in the window before **DCO**. A member may mark events too.',
  },
  {
    id: 'student-progress', area: 'tracker', task: 'See a student\'s progress and next events', who: 'member', start: 'tracker',
    steps: [
      { pick: '#activeSel', option: 'STUDENT B', say: 'Choose the student in the first box' },
      { tap: '[data-view="info"]', only: 'phone', say: 'Press **Info**' },
    ],
    shows: { see: '.sidecol', text: '— STUDENT B', say: 'His OVERALL, NEXT EVENT and PLANNABLE NOW (a desktop has them on the right)' },
  },
  {
    /* ends at the ticked window: Export then opens the browser's own save box, which no check can press */
    id: 'tracker-backup', area: 'tracker', task: 'Save a copy of the Tracker, a full backup', who: 'member', start: 'tracker',
    steps: [
      { tap: '#fileMenuBtn', say: 'Press **File**' },
      { tap: '#exportBtn', say: 'Press **Export…**' },
      { tap: '#copyStudents', say: 'Tick **Students & courses**; **Charts** is ticked already' },
    ],
    shows: {
      see: '#copyWarn', text: 'will contain real names and marks', also: [{ see: '#copyCharts:checked' }, { gone: '#copySylList input:not(:checked)' }],
      say: 'Every syllabus in the list ticked, and the warning that the copy will contain real names and marks. Then press **Export** (`#copyOk`) and choose where to save it if the browser asks; the message after it says "a full backup". The check stops before that press, because the save box is the browser\'s own',
    },
    trap: 'The window opens with only the syllabus on screen ticked. **Students & courses** ticks every syllabus too; each can still be unticked, and with one left out the message says "NOT a full backup". The file then holds names and marks: only for someone entitled to see them.',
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
      { tap: '#accAddOpen', say: 'Press **+ Add a person** at the top of the page' },
      { type: '#accAddCs', text: 'Newman', say: 'Under ADD A PERSON, type the **Callsign/Name**' },
      { type: '#accAddIni', text: 'NM', say: 'Type the **Initials**' },
      { pick: '#accAddSeat', option: 'Pilot', say: 'Choose **Pilot**, **WSO** or **Personnel**' },
      { pick: '#accAddCat', option: 'C', say: 'Choose the **CAT**' },
      { tap: '#accAdd', say: 'Press **Add person**' },
    ],
    shows: { see: '#accList .acc-row', text: 'Newman', say: 'His row in PEOPLE' },
    trap: 'The form stays open, empty, for the next person: **Cancel** closes it. **+ Add person** on Quals brings you here with the form already open. Leave the sign-in empty if he won\'t use the app.',
  },
  {
    id: 'squadron-access', area: 'people', task: 'Give a person View or Plan of another squadron, or end it', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Users")', only: 'phone', say: 'Press **Users** (a desktop opens on it)' },
      { type: '#accFind', text: 'Ranger', say: 'Type his callsign in the search' },
      { tap: '#page-admin .acc-row .acc-tap:has-text("Ranger")', say: 'Press his row' },
      { tap: '[aria-label="Access to 149"] [data-line="view"]', say: 'On the other squadron\'s line press **View** or **Plan** (**None** ends it)' },
      { tap: '#accEdSave', say: 'Press **Save**' },
      { tap: '#page-admin .acc-row .acc-tap:has-text("Ranger")', say: 'Press his row again to see it' },
    ],
    shows: { see: '[aria-label="Access to 149"] [data-line="view"][aria-pressed="true"]', say: 'The choice you made is the lit one' },
    trap: 'The closed row does not say it. **View** reads the schedule and changes nothing; **Plan** works there as its admin does. A person with no sign-in cannot be given either.',
  },
  {
    id: 'add-squadron', area: 'people', task: 'Add a squadron', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Squadrons")', say: 'Press **Squadrons**' },
      { tap: '#sqNew', say: 'Press **+ New squadron** under the list' },
      { type: '#sqNewNum', text: '150', say: 'Type its number' },
      { pick: '#sqNewPlace', option: 'Home base', say: 'Choose its **Place** (**+ New place…** adds one, with its time)' },
      { pick: '#sqNewAdmin', option: 'Hunter · 142', say: 'Under **Give Plan to**, choose the admin who plans it for now' },
      { tap: '#sqNewSave', say: 'Press **Save**' },
    ],
    shows: { see: '#sqList .acc-row[data-unit]', text: '150', say: 'Its row in the list' },
    trap: 'Only a master admin sees **+ New squadron**. The squadron has no admin of its own until a master admin makes one: the next task.',
  },
  {
    id: 'squadron-first-admin', area: 'people', task: 'Make a new squadron\'s first admin', who: 'admin', start: 'admin', after: 'add-squadron',
    steps: [
      { tap: '#sqList .acc-row:has(.acc-name:text-is("150")) .acc-jump', say: 'On its row under **Squadrons**, press **Make an admin on 150 →**' },
      { tap: '#accAddOpen', say: 'Press **+ Add a person** (somebody already there: press his row instead, then set **Role** to **Admin** and save)' },
      { type: '#accAddCs', text: 'Magpie', say: 'Type the **Callsign/Name**' },
      { type: '#accAddIni', text: 'MGP', say: 'Type the **Initials**' },
      { pick: '#accAddSeat', option: 'Pilot', say: 'Choose **Pilot**, **WSO** or **Personnel**' },
      { pick: '#accAddCat', option: 'C', say: 'Choose the **CAT**' },
      { type: '#accAddName', text: 'magpie', say: 'Type his **sign-in**' },
      { pick: '#accAddRole', option: 'Admin', say: 'Set **Role** to **Admin**' },
      { tap: '#accAdd', say: 'Press **Add person and sign-in**' },
    ],
    shows: { gone: '#accNoAdmin', say: 'The grey line at the top, "150 has no admin of its own…", is gone' },
    trap: 'Only a master admin has the button. Whoever got Plan of the squadron cannot make its admins.',
  },
  {
    id: 'move-squadron', area: 'people', task: 'Change a squadron\'s place, and so its time', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Squadrons")', say: 'Press **Squadrons**' },
      { tap: '#sqList .acc-tap:has-text("142")', say: 'Press the squadron' },
      { pick: '#sqPlace', option: '+ New place…', say: 'Choose its **Place** (here **+ New place…**)' },
      { type: '#sqPlaceName', text: 'East base', say: 'For a new place, type its name' },
      { tap: '#sqMoveSave', say: 'Press **Save**' },
    ],
    shows: { see: '#sqPlaces .acc-row', text: 'East base', say: 'The place under PLACES' },
    trap: 'The new place applies from tomorrow, so the squadron\'s own row still reads the old one today.',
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
    id: 'templates', area: 'people', task: 'Change the wave templates', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Squadron config")', say: 'Press **Squadron config**' },
      { tap: '#admWaveTpl', say: 'Press **Wave templates…**' },
    ],
    shows: { see: '#waveTplModal', say: 'The templates\' window' },
  },
  {
    id: 'duty-templates', area: 'people', task: 'Change the duty templates', who: 'admin', start: 'admin',
    steps: [
      { tap: '.adm-cat:has-text("Squadron config")', say: 'Press **Squadron config**' },
      { tap: '#admDutyTpl', say: 'Press **Duty templates…**' },
    ],
    shows: { see: '#tplModal', say: 'The templates\' window' },
  },
  {
    id: 'report', area: 'people', task: 'Report a problem with the app', who: 'member', start: 'help',
    steps: [
      { type: '#bugText', text: 'The page did not open.', say: 'Type what went wrong' },
      { tap: '#bugSend', say: 'Press **Send report**' },
    ],
    shows: { see: '#bugMine', text: 'The page did not open.', say: 'Your report in the list' },
    trap: 'An admin sees everyone\'s reports, in a list further down, not this one.',
  },
]
