# Find your way — where to click, by area

**Written by a script from `raptor-port/scripts/find-your-way/routes.mjs` — never edit this page by hand.** Every route here
is pressed on the built app, on a desktop and on a phone, by `e2e/find-your-way.spec.ts` on GitHub's run (D4372).

**How to use it.** Find your area below and read only that part. Each route gives the presses in order and, in `code`, the
control's own name for a script; what should show; and the trap, where there is one. The app's words for things:
`docs/word-list.md`. Traps of scripts: `docs/walk-scripts.md`.

**A walker does the plain-user round WITHOUT this page** (D4372): finding things as a person would is what that round
tests. A place that was hard to find is a note in the walk's report, and a task missing here is named there too.

**Built something people will set out to do?** Add its route in the same job, in `routes.mjs` (its head says how), then
`node scripts/find-your-way/page.mjs`. **A route went red?** Find out why first: correct it only if the change was meant;
otherwise the app is what broke.

## Before any route

- **Open a page.** On a desktop press its name in the top bar. On a phone press **☰**, then the name. In a script:
  `#topnav [data-page="…"]`, or `#burger` then `#drawer [data-page="…"]`, with `editsched` (Edit Schedule), `viewsched` (View-only Sched), `inputs` (Inputs), `quals` (Quals), `logic` (Logic), `leavewar` (Leave War), `tracker` (Tracker), `help` (Help), `admin` (Admin).
- **Many controls are drawn twice**, a desktop copy and a phone copy, one of them hidden. A script takes the visible one:
  `page.locator(sel).filter({ visible: true }).first()`.
- **Which size:** a step marked *desktop* or *phone* is for that one only; the rest are the same on both.
- **A person in a selector** is his hidden id, not his callsign (`slash` is Blade, `ammo` is Cinder, `dj` is Ace).

## Getting around

### Sign in

From **the sign-in card**. Route `sign-in`.

1. Type the username — `#luser`
2. Type the password — `#lpass`
3. Press the sign-in button — `#loginForm button[type=submit]`

**Shows:** View-only Sched, with the week on it — `#vWeek .day`

**Trap:** The two demo sign-ins, an admin and a member, are in `raptor-port/CLAUDE.md` §Build & verify. Never print them on a picture or in a report.

### See the app as a member does, while signed in as an admin

From **View-only Sched**, as an admin. Route `member-view`.

1. *desktop:* Press your own name at the right end of the top bar (**SABER · ADMIN**) — `#roleBadge`
1. *phone:* Press **☰** — `#burger`
2. *phone:* Press **Switch to the member view** — `#drawerRole`
3. *phone:* Press **☰** again to see it — `#burger`

**Shows:** **Edit Schedule** and **Admin** leave the page names — `[data-page="editsched"]` gone

**On a phone:** **Member** beside your name, and those two pages gone from the menu — `#drawerAcct`

**Trap:** That name is a switch, not a menu. Pressed by accident it hides every admin control on every page, which reads as controls missing. Press it again to go back.

### Read your notifications

From **View-only Sched**. Route `bell`.

1. Press the **bell** in the top bar — `#notifyBell`

**Shows:** The **Notifications** list — `[data-testid="bell-list"]`

**Trap:** The scheduler board covers the top bar and has a bell of its own.

### Sign out

From **View-only Sched**. Route `sign-out`.

1. *desktop:* Press **Logout** — `#logout`
1. *phone:* Press **☰** — `#burger`
2. *phone:* Press **Logout** at the foot of the menu — `#drawerLogout`

**Shows:** The sign-in card — `#luser`

## The schedule — Edit Schedule, the scheduler board, View-only Sched

### Go to another week

From **View-only Sched**. Route `other-week`.

1. Press the **calendar** button (**Jump to a date**) above the week — `#page-viewsched .wk-cal, #page-viewsched .filt-cal`
2. Press any date in that week — `[data-testid="wcal-day-2026-07-22"]`

**Shows:** That week, from its Monday — `#vWeek .day[data-day="0"]`

**Trap:** The demo opens on the week of 13 July 2026, not on the real week. A desktop also has the weeks as buttons beside the calendar.

### Open one day on the scheduler board

From **Edit Schedule**, as an admin. Route `open-board`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`

**Shows:** The scheduler board, full screen, on that day — `#sbBoard`

**Trap:** The day's **name** beside the date does something else: it points the AIRCREW list at that day.

### Move the scheduler board to another day

From **Edit Schedule**, as an admin. Route `board-next-day`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. *desktop:* Press the day in the row at the top (**Wed 15**) — `#schedBoard [data-sbtab="2"]`
2. *phone:* Press **‹** or **›**, one day a press — `#sbPrevDay`

**Shows:** The other day's name and date in the board's bar — `#schedBoard [data-beak="4"]` gone

### Close the scheduler board

From **Edit Schedule**, as an admin. Route `close-board`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **✓ Done** (on a phone, the blue **✓**) — `#sbDone`

**Shows:** Edit Schedule's week again — `#sbBoard` gone

**Trap:** While the board is open it covers the page names, so no other page can be reached until it is closed.

### Put a person on a line of the schedule

From **Edit Schedule**, as an admin. Route `place-person`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press the empty dotted box on the line (under **PEOPLE** on a desktop) — `#sbBoard [data-fill="a:4.0.+"]`
3. Press the person in the crew list (on a phone the list slides in by itself) — `#sbRoster [data-person="slash"]`

**Shows:** His puck in the box — `#sbBoard [data-move="mv:p.4.0"]`

### Add a note to a day, and take the last change back

From **Edit Schedule**, as an admin. Route `add-note`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **+ Note** beside OVERALL NOTES — `#sbBoard [data-nadd="4"]`
3. Press **Undo** (the arrow bending left) in the board's bar — `#sbUndo`

**Shows:** The new note line gone again — `#sbBoard [data-ndel="4.2"]` gone

**Trap:** The board has its own Undo and Redo. The top bar's pair is behind it.

### Add a flying wave

From **Edit Schedule**, as an admin. Route `add-wave`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **+ Wave** beside FLYING WAVES — `#sbBoard [data-wvadd="4"]`
3. Press the kind of wave — `.wavemenu .wm-row button`

**Shows:** The new wave under FLYING WAVES — `#sbBoard [data-move="mv:w.4.0"]`

**Trap:** The small gear in that menu opens the wave templates; it adds nothing.

### Sign and publish a day

From **Edit Schedule**, as an admin. Route `publish-day`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Choose a name in **CUR CK** — `#schedBoard [data-sign="cur"]`
3. Choose a name in **SKED CK** — `#schedBoard [data-sign="sked"]`
4. Choose a name in **PLANNED BY** — `#schedBoard [data-sign="plan"]`
5. Choose a name in **APPROVED BY** — `#schedBoard [data-sign="appr"]`
6. Press **Publish day** — `#schedBoard [data-beak="4"]`

**Shows:** **ORIG** where DRAFT was — `#schedBoard .verchip`

**Trap:** **Publish day** stays locked until all four are signed, and a day with a hard conflict cannot go out. In the demo week Friday is the one weekday with none.

### Make a second plan for a day

From **Edit Schedule**, as an admin. Route `alt-plan`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **Live working copy ▾** — `#schedBoard [data-planmenu="4"]`
3. Press **+ Alt Plan** — `[data-plandup]`

**Shows:** The new plan's name on that button — `#schedBoard [data-planmenu="4"]`

### See a day's versions and who signed them

From **View-only Sched**. Route `day-details`.

1. Press the small **i** in the day's heading — `#vWeek [data-dayinfo="0"]`

**Shows:** The day's window, with its versions — `#dayPop`

### See what changed on the schedule, and who changed it

From **Edit Schedule**, as an admin. Route `changes`.

1. Press the **clock** in the top bar — `#histBtn`
2. Press **All changes** — `.chgwin .win-tab:has-text("All changes")`

**Shows:** Every change of the week, in the **Changes** window — `.chgwin .win-tab.on`

**Trap:** It opens on **New to you**, which leaves out your own changes, so a change you just made looks missing.

### See the week's flying figures

From **Edit Schedule**, as an admin. Route `insights`.

1. *desktop:* Press **Insights** in the top bar — `#insightBtn`
1. *phone:* Press **⋯** above the week — `#editSchedMore`
2. *phone:* Press **Insights** — `#editSchedMoreInsights`

**Shows:** **Week insights** — `#insightModal`

## Inputs, SANS and Medical

### File an input — leave, a meeting, a duty — for a person

From **Inputs**, as an admin. Route `file-input`.

1. Press **List** (on a phone, the list icon) — `#inListBtn`
2. Press **+ Input** — `#inNew`
3. Choose the **Person** — `#inpEditPerson`
4. Choose the **Type** — `#inpEditType`
5. Press the first date — `[data-testid="inpEdCal-day-2026-07-22"]`
6. Press the last date — `[data-testid="inpEdCal-day-2026-07-23"]`
7. Press **Add** — `#inpEditSave`

**Shows:** The window closes and the input is in the list — `#intbl [data-iid], #inList .icard`

**Trap:** **+ Input** is only on **List**. On **Calendar** press a date first (next route). A member has no Person box: his inputs are his own.

### File an input from the calendar

From **Inputs**. Route `input-from-date`.

1. Press **Calendar** (on a phone, the calendar icon), if List is showing — `#inCalBtn`
2. Press the date — `#inpCal .ib-day:not(.is-out)`
3. Press **+ Input** in the day's window — `#icPopAdd`

**Shows:** The **New input** window, that date picked — `#inpEditPop`

**Trap:** The calendar opens on the real month, the schedule on the demo week of July 2026.

### List every input, whatever its date

From **Inputs**. Route `all-inputs`.

1. Press **List** (on a phone, the list icon) — `#inListBtn`
2. Press the button showing the dates — `#inRangeBtn`
3. Press **All dates** — `#inRangeAll`

**Shows:** The filed inputs — `#intbl [data-iid], #inList .icard`

**Trap:** The list opens on two weeks from the real today, so the demo's July inputs look missing.

### File a medical input

From **Inputs**, as an admin. Route `medical`.

1. Press **Medical** — `#inMedBtn`
2. Press **+ Medical** — `#medNew`

**Shows:** The **New input** window, on a medical type — `#inpEditPop`

### Add a SANS commitment

From **Inputs**, as an admin. Route `sans`.

1. Press **SANS** — `#inSansMode`
2. Press the date — `#sansCal [data-testid^="sc-day-"]`
3. Press **+ Commitment** — `[data-testid="sd-add"]`

**Shows:** The window for the commitment — `#inpEditPop`

## The Leave War and OIL

### Put leave on a person's day

From **Leave War**, as an admin. Route `place-leave`.

1. Press the month — `[data-testid="month-FEB"]`
2. Press the day on the person's row (here Cinder, 11 Feb) — `[data-testid="cell-ammo-2026-02-11"]`
3. Press the kind of leave (**LL**) — `[data-testid="bid-LL"]`

**Shows:** **LL** on the day — `[data-testid="cell-ammo-2026-02-11"]`

**Trap:** Pressing the kind of leave files it at once: there is no Save. For an admin **Auto-approve** starts on, so it goes in approved. A kind that wants a document asks first. A member can bid only on his own row, on days that are open for bidding and not over; an admin can use any day.

### Approve or refuse leave that is waiting

From **Leave War**, as an admin. Route `approve-leave`.

1. Press **Approvals** — `[data-testid="lw-tab-approvals"]`
2. Press **Approve** (or **Refuse**) on the line — `[data-testid="appr-approve"]`

**Shows:** One fewer pending — `[data-testid="appr-sub"]`

**Trap:** The page lists the leave period chosen in **VIEW**. Leave waiting in another period is only counted, at the top.

### See or change everyone's leave balances

From **Leave War**, as an admin. Route `balances`.

1. Press **Balances** — `[data-testid="lw-tab-balances"]`

**Shows:** Everyone's figures — `[data-testid="bal-scroll"]`

### See your own leave and what is left

From **Leave War**. Route `my-leave`.

1. Press **MY LEAVE** — `[data-testid="my-leave"]`

**Shows:** Your own window — `[data-testid="person-window"]`

### See who has OIL, and where it came from

From **Leave War**, as an admin. Route `oil`.

1. Press **OIL** — `[data-testid="oil-tracker"]`

**Shows:** The **OIL tracker** — `[data-testid="oil-sheet"]`

### Open a month for bidding

From **Leave War**, as an admin. Route `open-bidding`.

1. Press **Bidding closed**, or **Open for bidding …** when dates are open — `[data-testid="open-chip"]`
2. Press the month — `[data-testid="od-month-2026-12"]`

**Shows:** The month marked open — `[data-testid="od-month-2026-12"][data-state="open"]`

**Trap:** A month that is over is greyed and cannot be pressed.

## The Tracker

### Mark a student's event done

From **Tracker**. Route `mark-event`.

1. Press the event's ball on the chart — `#flowSvg [data-id="ST-01"]`
2. Press **DCO** — `#pop [data-g="dco"]`

**Shows:** The window closes and his half of the ball is filled in — `#flowSvg [data-id="ST-01"] .wedge[data-wi="0"]:not([fill="#ffffff"])`

**Trap:** Check **CREW** at the top left first: the mark goes to the student named there. A member may mark events too.

### See a student's progress and next events

From **Tracker**. Route `student-progress`.

1. Choose the student in the first box — `#activeSel`
2. *phone:* Press **Info** — `[data-view="info"]`

**Shows:** His OVERALL, NEXT EVENT and PLANNABLE NOW (a desktop has them on the right) — `.sidecol`

## Quals, Logic, Admin and Help

### Change a person's CAT, name or quals

From **Quals**, as an admin. Route `change-cat`.

1. Press **Edit** — `#qEdit`
2. Change it on his row (here Ace's **CAT**) — `[data-lvl="dj"]`
3. Press **Done** — `#qSave`

**Shows:** The change on his row, and **Edit** back — `#qtbl tr:has([data-person="dj"]) .lvl`

**Trap:** **Edit quals** adds or removes a qual's column, not a person's tick.

### Add a person

From **Admin**, as an admin. Route `add-person`.

1. *phone:* Press **Users** (a desktop opens on it) — `.adm-cat:has-text("Users")`
2. Under ADD A PERSON, below the list of people, type the **Callsign/Name** — `#accAddCs`
3. Type the **Initials** — `#accAddIni`
4. Choose **Pilot**, **WSO** or **Personnel** — `#accAddSeat`
5. Choose the **CAT** — `#accAddCat`
6. Press **Add person** — `#accAdd`

**Shows:** His row in PEOPLE — `#accList .acc-row`

**Trap:** **+ Add person** on Quals only brings you here. Leave the sign-in empty if he won't use the app.

### Change one of the rules the checks use

From **Logic**, as an admin. Route `change-rule`.

1. Press **Edit** — `#lgEdit`
2. Type the new value (here **Days in a row**) — `[data-lgset="maxRun"]`
3. Press **Done** — `#lgDone`

**Shows:** The new value on its line, and **Edit** back — `[data-lgkey="maxRun"] .val`

**Trap:** A published day keeps the values it went out with until its next amendment.

### Change the wave or duty templates

From **Admin**, as an admin. Route `templates`.

1. Press **Squadron config** — `.adm-cat:has-text("Squadron config")`
2. Press **Wave templates…** (or **Duty templates…**) — `#admWaveTpl`

**Shows:** The templates' window — `#waveTplModal`

### Report a problem with the app

From **Help**. Route `report`.

1. Type what went wrong — `#bugText`
2. Press **Send report** — `#bugSend`

**Shows:** Your report in the list — `#bugMine`
