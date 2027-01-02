# Find your way — where to click, by area

**Written by a script from `raptor-port/scripts/find-your-way/routes.mjs` — never edit this page by hand.** Every route here
is pressed on the built app, on a desktop and on a phone, by `e2e/find-your-way.spec.ts` on GitHub's run (D4634).

**How to use it.** Find your area below and read only that part. Each route gives the presses in order and, in `code`, the
control's own name for a script; what should show; and the trap, where there is one. The app's words for things:
`docs/word-list.md`. Traps of scripts: `docs/walk-scripts.md`.

**A walker does the plain-user round WITHOUT this page** (D4634): finding things as a person would is what that round
tests. A place that was hard to find is a note in the walk's report, and a task missing here is named there too.

**Built something people will set out to do?** Add its route in the same job, before any walk of it (the agent's reading: before the walk is sized or, with no walk, before the report), in `routes.mjs` (its head says how), then
`node scripts/find-your-way/page.mjs`. **A route went red?** Find out why first: correct it only if the change was meant;
otherwise the app is what broke.

## Before any route

- **Open a page.** On a desktop press its name in the top bar. On a phone press **☰**, then the name. In a script:
  `#topnav [data-page="…"]`, or `#burger` then `#drawer [data-page="…"]`, with `editsched` (Edit Schedule), `viewsched` (View-only Sched), `inputs` (Inputs), `quals` (Quals), `logic` (Logic), `leavewar` (Leave War), `tracker` (Tracker), `help` (Help), `admin` (Admin).
- **Many controls are drawn twice**, a desktop copy and a phone copy, one of them hidden. A script takes the visible one:
  `page.locator(sel).filter({ visible: true }).first()`.
- **Which size:** a step marked *desktop* or *phone* is for that one only; the rest are the same on both.
- **The date.** The check holds the date at 9 December 2026. The demo's own records are in 2026: the schedule and its
  inputs in July, the Leave War in JAN - DEC 26. From 1 January 2027 choose that period in **VIEW** before a Leave War
  route, except to open a month for bidding: every month of 2026 is over by then, so use one still to come.
- **A person in a selector** is his hidden id, not his callsign (`slash` is Blade, `ammo` is Cinder, `dj` is Ace,
  `wolf` is Static, `slipway` is Drifter).

## Getting around

### Sign in

From **the sign-in card**. Route `sign-in`.

1. Type the username — `#luser`
2. Type the password — `#lpass`
3. Press the sign-in button — `#loginForm button[type=submit]`

**Shows:** View-only Sched, with the week on it — `#vWeek .day`

**Trap:** The two demo sign-ins, an admin and a member, are in `raptor-port/CLAUDE.md` §Build & verify. Never print them on a picture or in a report.

### See another squadron's schedule, or go back to your own

From **Edit Schedule**, as an admin. Route `pick-squadron`.

1. *desktop:* Press the squadron's number at the top left (**142 ▾**) — `#sqnMenuBtn`
2. *desktop:* Press the other squadron (here **149**) — `#sqnMenu .sqm-row:has-text("149")`
1. *phone:* Press **☰** — `#burger`
2. *phone:* Press the squadron's number beside the app's mark — `#drawerSqnBtn`
3. *phone:* Press the other squadron (here **149**), then close the menu — `#drawerSqnList .sqm-row:has-text("149")`

**Shows:** That squadron's number at the top left, and every page now its own — `#sqnMenuBtn`

**On a phone:** That squadron's number in the menu, and every page now its own — `#drawerSqnBtn`

**Trap:** Only squadrons you may see are listed; with one, the number does not open. Undo and Redo reach only the squadron on screen. The changes you see and make are that squadron's alone.

### See the app as a member does, while signed in as an admin

From **View-only Sched**, as an admin. Route `member-view`.

1. *desktop:* Press your own name at the right end of the top bar (**SABER · ADMIN**) — `#roleBadge`
1. *phone:* Press **☰** — `#burger`
2. *phone:* Press **Switch to the member view** — `#drawerRole`
3. *phone:* Press **☰** again to see it — `#burger`

**Shows:** **Edit Schedule** and **Admin** leave the page names — `#topnav [data-page="editsched"]` gone

**On a phone:** **Member** beside your name, and those two pages gone from the menu — `#drawerAcct`

**Trap:** That name is a switch, not a menu. Pressed by accident it hides every admin control on every page, which reads as controls missing. Press it again to go back.

### Read your notifications

From **View-only Sched**. Route `bell`.

1. Press the **bell** in the top bar — `#notifyBell`

**Shows:** The **Notifications** list — `[data-testid="bell-list"]`

**Trap:** The list does not always open. An OIL question you have not answered opens first, for a member too (an admin's questions about a holiday wait together on one line of the list). For an admin, before that, a request for access opens Admin → Users and a new report opens Help. The scheduler board covers the top bar and has a bell of its own.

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
2. *phone:* Press **‹** for the day before, **›** for the day after — `#sbPrevDay`

**Shows:** The board on that day (its **Publish day** is now Wednesday's) — `#schedBoard [data-beak="2"]`

**On a phone:** The board on the day before, Thursday — `#schedBoard [data-beak="3"]`

### Close the scheduler board

From **Edit Schedule**, as an admin. Route `close-board`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **✓ Done** (on a phone, the blue **✓**) — `#sbDone`

**Shows:** Edit Schedule's week again — `#sbBoard` gone

**Trap:** While the board is open it covers the page names, so no other page can be reached until it is closed.

### Put a person on the Common Programme, a duty or a ground event

From **Edit Schedule**, as an admin. Route `place-person`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press the empty dotted box on the line (here the first line of COMMON PROGRAMME; under **PEOPLE** on a desktop) — `#sbBoard [data-fill="a:4.0.+"]`
3. Press the person in the crew list (on a phone the list slides in by itself) — `#sbRoster [data-person="slash"]`

**Shows:** His puck in the box — `#sbBoard [data-move="mv:p.4.0"]`

### Put a pilot or a WSO in a flying seat

From **Edit Schedule**, as an admin, once you have done **Add a flying wave** (`add-wave`). Route `fly-person`.

1. Press **+ FCP** (the pilot's seat) or **+ RCP** (the WSO's) on the aircraft's line — `#sbBoard [data-slot="4.0.0.0.p"]`
2. Press the person in the crew list (on a phone the list slides in by itself) — `#sbRoster [data-person="slash"]`

**Shows:** His puck in the seat — `#sbBoard [data-slot="4.0.0.0.p"]`

### Add a note to a day

From **Edit Schedule**, as an admin. Route `add-note`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **+ Note** beside OVERALL NOTES — `#sbBoard [data-nadd="4"]`
3. Type it on the new line — `#sbBoard [data-bfld="dn:4.2"]`
4. Press **✓ Done** to see it on the week — `#sbDone`

**Shows:** The note at the top of that day — `#eWeek .day[data-day="4"]`

### Take the last change back

From **Edit Schedule**, as an admin. Route `undo`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Make a change (here **+ Note**, an empty line) — `#sbBoard [data-nadd="4"]`
3. Press **Undo** (the arrow bending left) in the board's bar — `#sbUndo`

**Shows:** The change gone again — `#sbBoard [data-ndel="4.2"]` gone

**Trap:** The board has its own Undo and Redo. The top bar's pair is behind it.

### Put the Ground Programme back in time order

From **Edit Schedule**, as an admin. Route `auto-sort`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Give a line on GROUND PROGRAMME a time that is out of order (here the second line, **0800**, earlier than the first) — `#sbBoard [data-bfld="gr:4.1.str"]`
3. Leave the box: the line stays where it is, and **Auto sort** turns amber and reads **Auto sort?** — `#sbBoard [data-bfld="gr:4.1.end"]`
4. Press **Auto sort?** beside GROUND PROGRAMME — `#sbBoard [data-sortsec="g.4"]`

**Shows:** The lines in start-time order, and the button plain **Auto sort** again — `#sbBoard [data-sortsec="g.4"].astray` gone

**Trap:** A new time never moves a line by itself. The amber button stops nothing: the day can go out as it stands. One press sorts every line there, one dragged by hand too.

### Add a flying wave

From **Edit Schedule**, as an admin. Route `add-wave`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **+ Wave** beside FLYING WAVES — `#sbBoard [data-wvadd="4"]`
3. Press the kind of wave — `.wavemenu .wm-row button`

**Shows:** The new wave under FLYING WAVES — `#sbBoard [data-move="mv:w.4.0"]`

**Trap:** The small gear in that menu opens the wave templates; it adds nothing.

### Give a wave its in-time

From **Edit Schedule**, as an admin. Route `in-time`.

1. Press the In-time line above the wave (no line there: press **+ In-time** beside the wave's title) — `#eWeek [data-itline="0|0|0"]`
2. Type it, here `IN TIME 0900` — `#eWeek [data-itline="0|0|0"]`
3. Press outside the line (here the wave's title) — `#eWeek [data-txt="wl:0.0"]`

**Shows:** The time in bold: the one the app uses. With no formation named it is the whole wave's — `#eWeek [data-itline="0|0|0"] b`

**Trap:** A time that stays plain is not used. A line that gives its formation no in-time gets a red note under it.

### Give each formation its own in-time

From **Edit Schedule**, as an admin. Route `in-time-each`.

1. Press an In-time line above the wave — `#eWeek [data-itline="0|0|0"]`
2. Type both, here `VL IN TIME 0900 RU IN TIME 1000` — `#eWeek [data-itline="0|0|0"]`
3. Press outside the line (here the wave's title) — `#eWeek [data-txt="wl:0.0"]`

**Shows:** Two lines, each with its formation and time in bold — `#eWeek [data-itline="0|0|1"] b`

### Turn a flying wave into SC, AVALON or BB

From **Edit Schedule**, as an admin. Route `standby-wave`.

1. Press the wave's title — `#eWeek [data-txt="wl:0.0"]`
2. Type **SC**, **AVALON** or **BB** and nothing else — `#eWeek [data-txt="wl:0.0"]`
3. Press outside the title (here the first callsign) — `#eWeek [data-txt="ff:0.0.0.cs"]`

**Shows:** **STANDALONE** beside the title — `#eWeek .day[data-day="0"] .satag`

**Trap:** Its In-time lines are hidden, not deleted: type a flying title back (`WAVE 1`) and they return. `SC 1` changes only the name.

### Sign and publish a day

From **Edit Schedule**, as an admin. Route `publish-day`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Choose a name in **CUR CK** — `#schedBoard [data-sign="cur"]`
3. Choose a name in **SKED CK** — `#schedBoard [data-sign="sked"]`
4. Choose a name in **PLANNED BY** — `#schedBoard [data-sign="plan"]`
5. Choose a name in **APPROVED BY** — `#schedBoard [data-sign="appr"]`
6. Press **Publish day** — `#schedBoard [data-beak="4"]`

**Shows:** **ORIG** where DRAFT was — `#schedBoard .verchip`

**Trap:** **Publish day** stays locked until all four are signed, and no name is taken while an item is missing a time. Warnings do not stop a day going out, red ones included: read them first. On a day with an unanswered OIL question, choosing a name opens its list first.

### Publish a change to a day already out (an amendment)

From **Edit Schedule**, as an admin, once you have done **Sign and publish a day** (`publish-day`). Route `publish-al`.

1. Make the change (here a person on the first line of COMMON PROGRAMME: press the empty box) — `#sbBoard [data-fill="a:4.0.+"]`
2. Press the person — `#sbRoster [data-person="slash"]`
3. Sign again: **CUR CK** — `#schedBoard [data-sign="cur"]`
4. **SKED CK** — `#schedBoard [data-sign="sked"]`
5. **PLANNED BY** — `#schedBoard [data-sign="plan"]`
6. **APPROVED BY** — `#schedBoard [data-sign="appr"]`
7. Press **Publish AL1** — `#schedBoard [data-alpub="4"]`

**Shows:** **AL1** where ORIG was — `#schedBoard .verchip`

**Trap:** That button is there only once something has changed. Publishing used up the four names, so the amendment is signed afresh. Make every change first: a change after signing means signing again (only the answer to an OIL question still open when they signed leaves the names).

### Go back to a published version, and see which inputs it left out

From **Edit Schedule**, as an admin. Route `left-out`.

1. Press the day's **date** in its heading (here **Jul 16**, Thursday, which has an input on its Ground Programme) — `#eWeek [data-sbday="3"]`
2. Publish the day, if it is not out yet: **CUR CK** — `#schedBoard [data-sign="cur"]`
3. **SKED CK** — `#schedBoard [data-sign="sked"]`
4. **PLANNED BY** — `#schedBoard [data-sign="plan"]`
5. **APPROVED BY** — `#schedBoard [data-sign="appr"]`
6. **Publish day** — `#schedBoard [data-beak="3"]`
7. Reject the input: the **✕** on its line on GROUND PROGRAMME (here APPOINTMENT, the last) — `#sbBoard [data-grdel="3.2"]`
8. Press **Live working copy ▾** — `#schedBoard [data-planmenu="3"]`
9. Press the published version (here **Original**) — `[data-planpv]`
10. Press **Load onto working copy** — `#schedBoard button[data-restore="3"]`

**Shows:** The box **Left out when the Original was loaded**, at the top of the checks: the input, its people and why it is off — `#schedBoard .leftout`

**Trap:** A load never puts an input back or takes one off. To have a rejected one back, press **Accept** on it; a deleted one is filed again. The box goes at its **✕**, or by itself when the day is published or unpublished, at another load or plan picked, at Undo of the load, at a reload or a sign-out; a line goes once its input is back on. It is on Edit Schedule too, above the sign-off, and only the scheduler who loaded sees it. If the button then reads **Discard N edits & load — confirm**, press it again to go on.

### Make a second plan for a day

From **Edit Schedule**, as an admin. Route `alt-plan`.

1. Press the day's **date** in its heading (here **Jul 17**, Friday) — `#eWeek [data-sbday="4"]`
2. Press **Live working copy ▾** — `#schedBoard [data-planmenu="4"]`
3. Press **+ Alt Plan** — `[data-plandup]`

**Shows:** The new plan's name on that button — `#schedBoard [data-planmenu="4"]`

### See a day's details and its versions

From **View-only Sched**. Route `day-details`.

1. Press the small **i** in the day's heading — `#vWeek button.dinfobtn[data-dayinfo="0"]`

**Shows:** The day's window, with its versions — `#dayPop`

**Trap:** Who signed a published day is not in that window: it stands under the day's heading.

### See what changed on the schedule, and who changed it

From **Edit Schedule**, as an admin. Route `changes`.

1. Press the **clock** in the top bar — `#histBtn`

**Shows:** The week's changes that affect the schedule, in the **Changes** window — `.chgwin .win-tab.on`

### See every other change too: a leave balance, a grade, a calendar note

From **Edit Schedule**, as an admin, once you have done **See what changed on the schedule, and who changed it** (`changes`). Route `changes-everything`.

1. Press **Everything** — `.chgwin .cw-view .fchip:has-text("Everything")`

**Shows:** Every change of the week, **Everything** lit — `.chgwin .cw-view .fchip.on`

**Trap:** Edit Schedule and the scheduler board start on **Affects schedule**, so a leave balance or a grade someone changed looks missing there. View-only Sched starts on **Everything**.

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

**Shows:** The window closes and the input is in the list, with its dates — `#intbl [data-iid]:has-text("Blade"):has-text("CSE"):has-text("22 Jul"):has-text("23 Jul")`

**On a phone:** The window closes and his card is in the list, under its first day — `#inList .icard:has-text("Blade"):has-text("CSE"):has-text("till 23 Jul")`

**Trap:** The example is a course (**CSE**). Leave or a medical type asks for its document after **Add**, and nothing is filed until you answer: **No document** files it; **Upload** goes back to the form, where you attach the document and press **Add** again. **+ Input** is only on **List**; on **Calendar** press a date first (next route). A member gets the choice of person only for duties and commitments, never for leave or medical.

### File one input for several people — a meeting, an event

From **Inputs**. Route `file-shared`.

1. Press **List** (on a phone, the list icon) — `#inListBtn`
2. Press **+ Input** — `#inNew`
3. Choose the **Type** — `#inpEditType`
4. Press **Several people** — `[data-testid="pp-several"]`
5. Press each person's puck (here Hex; you are picked already) — `#inpEditPop [data-pp="rocky"]`
6. And Outlaw — `#inpEditPop [data-pp="casper"]`
7. Type a **Title**, if it wants one — `#inpEditOwnTitle`
8. Press the first date — `[data-testid="inpEdCal-day-2026-07-22"]`
9. Press the last date (the same one, for a day) — `[data-testid="inpEdCal-day-2026-07-22"]`
10. Press **Add** — `#inpEditSave`

**Shows:** One line for all three, in the list on its date — `#intbl [data-iid]:has-text("Range brief"), #inList .icard:has-text("Range brief")`

**Trap:** A member files for others only while his squadron's setting allows it, and never leave or a medical type. One who may not finds nobody else to press.

### Change who is in a shared input

From **Inputs**, once you have done **File one input for several people — a meeting, an event** (`file-shared`). Route `change-shared`.

1. Press the input in the list — `#intbl [data-iid]:has-text("Range brief"), #inList .icard:has-text("Range brief")`
2. Press a person's puck to take him out or put him in (here Hex, out) — `#inpEditPop [data-pp="rocky"]`
3. Press **Save** — `#inpEditSave`

**Shows:** The line without him — `#intbl [data-iid]:has-text("Range brief"):has-text("Hex"), #inList .icard:has-text("Range brief"):has-text("Hex")` gone

**Trap:** Whoever filed it, anyone named in it and an admin can. Anyone else reads it, and the foot of its window says who can change it. Take two or more off in one **Save** and it asks first: **Take them off** or **Keep them**.

### Take only yourself out of a shared input

From **Inputs**, once you have done **File one input for several people — a meeting, an event** (`file-shared`). Route `leave-shared`.

1. Press the input in the list — `#intbl [data-iid]:has-text("Range brief"), #inList .icard:has-text("Range brief")`
2. Press **Delete** (it asks first) — `#inpEditDel`
3. Press **Take only me out** — `[data-testid="inped-delall-me"]`

**Shows:** A note, **You are out of this input**; it stays for the others — `#toastEl`

**Trap:** **Take me out**, beside **Delete** at the foot of its window, does the same: press it, then **Take me out** again. On a shared leave there is no **Delete**, only that. A member's list shows his own inputs, so the line goes from it: choose **Everyone** in **Person** to see it.

### Delete a shared input for everyone

From **Inputs**, once you have done **File one input for several people — a meeting, an event** (`file-shared`). Route `delete-shared`.

1. Press the input in the list — `#intbl [data-iid]:has-text("Range brief"), #inList .icard:has-text("Range brief")`
2. Press **Delete** — `#inpEditDel`
3. Read who it goes for, then press **Delete** — `[data-testid="inped-delall-yes"]`

**Shows:** The input gone from the list — `#intbl [data-iid]:has-text("Range brief"), #inList .icard:has-text("Range brief")` gone

**Trap:** Whoever filed it, anyone named in it and an admin can. Undo brings it back whole.

### Start an input from a date on the calendar

From **Inputs**. Route `input-from-date`.

1. Press **Calendar** (on a phone, the calendar icon), if List is showing — `#inCalBtn`
2. Press the date — `#inpCal [data-icday="2026-12-10"]`
3. Press **+ Input** in the day's window — `#icPopAdd`

**Shows:** The **New input** window, that date picked. Choose the type (an admin the person first, or it is filed for himself), then press **Add** — `#inpEditPop .rc-read`

**Trap:** The calendar opens on the real month, the schedule on the demo week of July 2026.

### List every input, whatever its date

From **Inputs**, as an admin. Route `all-inputs`.

1. Press **List** (on a phone, the list icon) — `#inListBtn`
2. Press the button showing the dates — `#inRangeBtn`
3. Press **All dates** — `#inRangeAll`

**Shows:** The button reads **All dates** and every filed input is listed, July's too — `#inRangeBtn`

**Trap:** The list opens on two weeks from the real today, so the demo's July inputs look missing. A member's list also opens on his own inputs: choose **Everyone** in **Person** (on a phone, under **Filters**).

### Start a medical input

From **Inputs**, as an admin. Route `medical`.

1. Press **Medical** — `#inMedBtn`
2. Press **+ Medical** — `#medNew`

**Shows:** The **New input** window, on a medical type (**ATT C**). Choose the person and the dates, keep the type or pick another medical one, press **Add**, then answer for the document as in the first route here — `#inpEditType`

### Start a SANS commitment

From **Inputs**, as an admin. Route `sans`.

1. Press **SANS** — `#inSansMode`
2. Press the date — `[data-testid="sc-day-2026-12-10"]`
3. Press **+ Commitment** — `[data-testid="sd-add"]`

**Shows:** The window for the commitment, that date picked: choose the person, tick what he offers (**Fly**, **OFT**, **AMT**) and press **Add** — `#inpEditPop .rc-read`

**Trap:** On a no-fly day nothing is ticked to start with, and **Add** is refused until something is.

## The Leave War and OIL

### Put leave on a person's day

From **Leave War**, as an admin. Route `place-leave`.

1. Press the month — `[data-testid="month-FEB"]`
2. Press the day on the person's row (here Cinder, 11 Feb) — `[data-testid="cell-ammo-2026-02-11"]`
3. Press the kind of leave (**LL**) — `[data-testid="bid-LL"]`

**Shows:** **LL** on the day — `[data-testid="cell-ammo-2026-02-11"]`

**Trap:** Pressing the kind of leave files it at once: there is no Save. For an admin **Auto-approve** starts on, so it goes in approved. A kind that wants a document asks first. A member can bid only on his own row, on days that are open for bidding and not over; an admin can use any day.

### Post a person out

From **Leave War**, as an admin. Route `post-out`.

1. Press the month — `[data-testid="month-DEC"]`
2. Press the day he leaves on his row (here Cinder, 16 Dec) — `[data-testid="cell-ammo-2026-12-16"]`
3. Press the **⋯** in the window's corner — `[aria-label="More"]`
4. Press **Post out** — `[data-testid="bid-postout"]`
5. Choose where he goes (here **Overseas Sqn**) — `[data-testid="po-overseas"]`
6. Check **PO from**, then press **Post out** — `[data-testid="po-confirm"]`

**Shows:** **PO** on the day — `[data-testid="cell-ammo-2026-12-16"]`

**Trap:** The date is his first day away, not his last day here.

### Move an event, a public holiday among them, to another day

From **Leave War**, as an admin. Route `move-event`.

1. Press the month — `[data-testid="month-FEB"]`
2. Press the event on its **EVENT** row (here the PH on 18 Feb): a small box opens — `[data-testid="event-0-2026-02-18"]`
3. Press **⇄ Move** — `[data-testid="event-peek-move"]`
4. Press the day it goes to (here 19 Feb) — `[data-testid="event-0-2026-02-19"]`
5. *phone:* Press **Confirm** — `[data-testid="event-move-confirm"]`

**Shows:** **PH** on the new day — `[data-testid="event-0-2026-02-19"]`

**Trap:** It moves as last saved: to change it as well, press **Edit** in the same box, save, then press the event again. An event over several days drawn as one bar moves whole. A member's box has neither button, and the **Events** list in the Leave War's settings has no Move.

### Approve leave that is waiting

From **Leave War**, as an admin. Route `approve-leave`.

1. Press **Approvals** — `[data-testid="lw-tab-approvals"]`
2. Press **Approve** on the person's line (here Static's) — `[data-testid="appr-line-wolf"] [data-testid="appr-approve"]`

**Shows:** His line leaves the list, the lines below move up, and a short note at the foot reads **Approved Static's LL · Thu 8 Jan** — `[data-testid="appr-note-words"]`

**Trap:** The list shows only leave still waiting. A wrong press is taken back with **Undo** on that note, which goes after a few seconds, or with the top bar's **Undo** arrow. The page lists the leave period chosen in **VIEW**; leave waiting in another period is only counted, at the top.

### Refuse leave that is waiting

From **Leave War**, as an admin. Route `refuse-leave`.

1. Press **Approvals** — `[data-testid="lw-tab-approvals"]`
2. Press **Refuse** on the person's line (here Drifter's) — `[data-testid="appr-line-slipway"] [data-testid="appr-refuse"]`

**Shows:** His line leaves the list, the lines below move up, and a short note at the foot reads **Refused Drifter's OIL (AM) · Tue 10 Feb** — `[data-testid="appr-note-words"]`

**Trap:** To put the leave back to waiting, press **Undo** on that note, which goes after a few seconds, or the top bar's **Undo** arrow.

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

**Trap:** A month that is over is greyed and cannot be pressed. Pressing a month already open closes it.

## The Tracker

### Add a student to a course

From **Tracker**. Route `add-student`.

1. *phone:* Press **Info** — `[data-view="info"]`
2. On the **Students** card press **+ Add** — `#addStu`
3. Press his name in the list (here **Ace**); set **Course start** first if it is not today — `#dlgList [data-key="dj"]`

**Shows:** The window closes and his puck stands on the Students card — `.c-students .puckin`

**Trap:** One press on a name adds him at once, to the course and syllabus on screen. A student is picked, never typed: someone missing from the list is added first on **Admin → Users**.

### Change the callsign a student shows

From **Quals**, as an admin. Route `student-callsign`.

1. Press **Edit** — `#qEdit`
2. Type the new callsign on his row (here Ace's) — `[data-cs="dj"]`
3. Press **Done** — `#qSave`

**Shows:** The new callsign on his row; the Tracker shows it on every course he is on — `#qtbl tr:has([data-person="dj"])`

**Trap:** The Tracker itself renames nobody. An archived man's callsign is changed on **Admin → Users**, in the Archived group.

### Mark a student's event done

From **Tracker**. Route `mark-event`.

1. Choose the student in the first box — `#activeSel`
2. Press the middle of the event's ball on the chart — `#flowSvg [data-id="ST-01"]`
3. Press **DCO** — `#pop [data-g="dco"]`

**Shows:** The window closes and his part of the ball turns black — `#flowSvg [data-id="ST-01"] .wedge[data-wi="1"][fill="#000000"]`

**Trap:** The mark goes to the student chosen in that box, and pressing another student's part of a ball changes the choice: check the name in the window before **DCO**. A member may mark events too.

### See a student's progress and next events

From **Tracker**. Route `student-progress`.

1. Choose the student in the first box — `#activeSel`
2. *phone:* Press **Info** — `[data-view="info"]`

**Shows:** His OVERALL, NEXT EVENT and PLANNABLE NOW (a desktop has them on the right) — `.sidecol`

### Save a copy of the Tracker, a full backup

From **Tracker**. Route `tracker-backup`.

1. Press **File** — `#fileMenuBtn`
2. Press **Export…** — `#exportBtn`
3. Tick **Students & courses**; **Charts** is ticked already — `#copyStudents`

**Shows:** Every syllabus in the list ticked, and the warning that the copy will contain real names and marks. Then press **Export** (`#copyOk`) and choose where to save it if the browser asks; the message after it says "a full backup". The check stops before that press, because the save box is the browser's own — `#copyWarn`

**Trap:** The window opens with only the syllabus on screen ticked. **Students & courses** ticks every syllabus too; each can still be unticked, and with one left out the message says "NOT a full backup". The file then holds names and marks: only for someone entitled to see them.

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
2. Press **+ Add a person** at the top of the page — `#accAddOpen`
3. Under ADD A PERSON, type the **Callsign/Name** — `#accAddCs`
4. Type the **Initials** — `#accAddIni`
5. Choose **Pilot**, **WSO** or **Personnel** — `#accAddSeat`
6. Choose the **CAT** — `#accAddCat`
7. Press **Add person** — `#accAdd`

**Shows:** His row in PEOPLE — `#accList .acc-row`

**Trap:** The form stays open, empty, for the next person: **Cancel** closes it. **+ Add person** on Quals brings you here with the form already open. Leave the sign-in empty if he won't use the app.

### Give a person View or Plan of another squadron, or end it

From **Admin**, as an admin. Route `squadron-access`.

1. *phone:* Press **Users** (a desktop opens on it) — `.adm-cat:has-text("Users")`
2. Type his callsign in the search — `#accFind`
3. Press his row — `#page-admin .acc-row .acc-tap:has-text("Ranger")`
4. On the other squadron's line press **View** or **Plan** (**None** ends it) — `[aria-label="Access to 149"] [data-line="view"]`
5. Press **Save** — `#accEdSave`
6. Press his row again to see it — `#page-admin .acc-row .acc-tap:has-text("Ranger")`

**Shows:** The choice you made is the lit one — `[aria-label="Access to 149"] [data-line="view"][aria-pressed="true"]`

**Trap:** The closed row does not say it. **View** reads the schedule and changes nothing; **Plan** works there as its admin does. A person with no sign-in cannot be given either.

### Add a squadron

From **Admin**, as an admin. Route `add-squadron`.

1. Press **Squadrons** — `.adm-cat:has-text("Squadrons")`
2. Press **+ New squadron** under the list — `#sqNew`
3. Type its number — `#sqNewNum`
4. Choose its **Place** (**+ New place…** adds one, with its time) — `#sqNewPlace`
5. Under **Give Plan to**, choose the admin who plans it for now — `#sqNewAdmin`
6. Press **Save** — `#sqNewSave`

**Shows:** Its row in the list — `#sqList .acc-row[data-unit]`

**Trap:** Only a master admin sees **+ New squadron**. The squadron has no admin of its own until a master admin makes one: the next task.

### Make a new squadron's first admin

From **Admin**, as an admin, once you have done **Add a squadron** (`add-squadron`). Route `squadron-first-admin`.

1. On its row under **Squadrons**, press **Make an admin on 150 →** — `#sqList .acc-row:has(.acc-name:text-is("150")) .acc-jump`
2. Press **+ Add a person** (somebody already there: press his row instead, then set **Role** to **Admin** and save) — `#accAddOpen`
3. Type the **Callsign/Name** — `#accAddCs`
4. Type the **Initials** — `#accAddIni`
5. Choose **Pilot**, **WSO** or **Personnel** — `#accAddSeat`
6. Choose the **CAT** — `#accAddCat`
7. Type his **sign-in** — `#accAddName`
8. Set **Role** to **Admin** — `#accAddRole`
9. Press **Add person and sign-in** — `#accAdd`

**Shows:** The grey line at the top, "150 has no admin of its own…", is gone — `#accNoAdmin` gone

**Trap:** Only a master admin has the button. Whoever got Plan of the squadron cannot make its admins.

### Change a squadron's place, and so its time

From **Admin**, as an admin. Route `move-squadron`.

1. Press **Squadrons** — `.adm-cat:has-text("Squadrons")`
2. Press the squadron — `#sqList .acc-tap:has-text("142")`
3. Choose its **Place** (here **+ New place…**) — `#sqPlace`
4. For a new place, type its name — `#sqPlaceName`
5. Press **Save** — `#sqMoveSave`

**Shows:** The place under PLACES — `#sqPlaces .acc-row`

**Trap:** The new place applies from tomorrow, so the squadron's own row still reads the old one today.

### Change one of the rules the checks use

From **Logic**, as an admin. Route `change-rule`.

1. Press **Edit** — `#lgEdit`
2. Type the new value (here **Days in a row**) — `[data-lgset="maxRun"]`
3. Press **Done** — `#lgDone`

**Shows:** The new value on its line, and **Edit** back — `[data-lgkey="maxRun"] .val`

**Trap:** A published day keeps the values it went out with until its next amendment.

### Change the wave templates

From **Admin**, as an admin. Route `templates`.

1. Press **Squadron config** — `.adm-cat:has-text("Squadron config")`
2. Press **Wave templates…** — `#admWaveTpl`

**Shows:** The templates' window — `#waveTplModal`

### Change the duty templates

From **Admin**, as an admin. Route `duty-templates`.

1. Press **Squadron config** — `.adm-cat:has-text("Squadron config")`
2. Press **Duty templates…** — `#admDutyTpl`

**Shows:** The templates' window — `#tplModal`

### Report a problem with the app

From **Help**. Route `report`.

1. Type what went wrong — `#bugText`
2. Press **Send report** — `#bugSend`

**Shows:** Your report in the list — `#bugMine`

**Trap:** An admin sees everyone's reports, in a list further down, not this one.
