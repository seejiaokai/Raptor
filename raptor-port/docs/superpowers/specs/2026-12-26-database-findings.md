# What we found out about the database
<!-- D4601: kept up to date; a try's result, or a feature that needs something at Microsoft, changes this page in the same job. The measurements: ../briefs/2026-12-25-db-limits-report.md -->

27 Dec 26. For the owner and every chat that designs a feature.

**How far to trust this:** seen once or a few times, on a Microsoft trial account, with made-up data, on practice pages or a throwaway copy of TALON. The workplace has its own rules and speed. TALON's real database part is not built.

## 1. The answer
So far, TALON's plan works with Microsoft's database: nothing we tried was impossible, though some things work only in a certain way. Still open: people's rights at Microsoft, signing out, what your IT side allows, and what can only be tried once built.

## 2. By feature

**Saving an edit: Works.** All 25 saves in the TALON copy arrived whole, usually in 0.4 seconds. Typing and dragging did not wait.
*So when we build it:* save each edit at once, behind the screen, one after another, each all or nothing. A big save, such as a chart import (4.7 seconds), shows "still saving".

**Two people at once: Works in this way.** Of two saves 0.001 seconds apart, one went in whole, the other was refused whole. Six of six saves from an old screen were refused. The practice page showed who was editing.
*So when we build it:* never overwrite. Each save is a new version, its ID worked out from the one before; Microsoft takes only one. "Not saved" must say who saved first and what to do next.

**Seeing others' changes: Works.** Looking every 5 seconds, a change showed after 1.5 to 5.9 seconds, without a reload.
*So when we build it:* one small look each time, at the speeds you chose. If Microsoft says "slow down", wait as told.

**Postings on their date: Works.** With every page closed, a job at Microsoft posted out the man due that day and one overdue, not tomorrow's. One made to fail did not stop the others.
*So when we build it:* one job for all that is due, never one for each posting. Every step can safely run twice; "done" is marked last. The job must tell somebody when it fails: Microsoft mostly sends only a weekly email.

**Teams messages: Works in this way.** Each message our practice page saved was sent by one job within 3 to 23 seconds: to one person and to a group chat, by Microsoft's robot and by an ordinary account. Your locked iPhone showed all the words, and the link at the end opened the app. A message muted in the app was never sent; the others still came. Thirty at once all arrived: by the account in 33 seconds, by the robot in 5 minutes 24. The robot's messages come from "Workflows", the account's from the account's own name. A Yes/No question in Teams, started by hand, worked too, but the phone said only "Card".
*So when we build it (decided, D4603):* TALON decides who is told and saves the finished sentence, ending with the link; one job sends it, always from one account named "TALON", and the words name who acted. No group chat: squadron news goes to each person. Questions are answered in TALON. A muted message stays in TALON's bell and never reaches the job. The first tap on a link asks each person which browser to use, and may ask which Microsoft account. A link to the exact question is not tried.

**Photos and PDFs: Works in this way.** Six of six files, up to 8 MB, came back exactly the same, in 1.4 seconds at most. Microsoft still calls this "preview": not finished. A 3.8 MB test photo shrank to a readable 0.26 MB.
*So when we build it:* shrink photos first. Show files a new way: Microsoft's usual safety rules blocked TALON's present one.

**The Tracker's charts: Works.** All 16 saves whole, Undo and Redo too. Export, delete and import brought every chart back (Chrome, PC).
*So when we build it:* keep Export and Import exact; your charts move that way.

**Two years of data: Works.** Opening a week took 0.15 seconds (0.14 when nearly empty). Only the word search slowed, from 0.14 to 0.69. As many looks as 60 people make, all from one account, brought no "slow down".
*So when we build it:* load only what the screen needs. Search recent months first.

**A logbook for "3 new": Works in this way.** One small line for every change, written in the same save, and a bookmark for each person. With the line inside the save, a small edit took 0.34 seconds, without it 0.32; as a record of its own, 0.39. A week still showed after 0.15 seconds. The lines after the bookmark came later: 200 of them after 0.31 seconds, 2,000 after 0.93. 20,000 older lines, about 12 weeks of one squadron, changed almost nothing. **With numbered lines of the real size (27 December, afternoon)** an edit took 0.59 seconds, without them 0.35. A week still showed after 0.16 seconds with 3,000 lines waiting; they were in and counted after 1.55 seconds, nearly all of it fetching: the counting itself took 2 thousandths of a second. A meeting moved from Tuesday to Thursday saved on both days and the meeting together, or not at all, and two changes to one meeting at the same moment were both kept. Two moves over the same days at the same moment came out right, but took up to 4.8 seconds. The cause was the order: with both saves naming the days in one fixed order, the first took 0.6 seconds and the other 1.4, without the numbered lines 0.3 and 0.8. So TALON should always save in one fixed order, with or without "new". You tried a made-up number: 3,000 waiting felt the same as 1,000.
*So if "new" is ever built (it is out until you say so, D4585):* put the line inside the save. Show the week first, the number when it comes. Count each day's changes by the day's own number, which only one save can take (5 of 5 right); the bookmark then holds a number for each day. Do not trust Microsoft's own running number: our test did not settle it.

**Who may do what, and adding a new person: Works in this way.** An account that may only look was refused when it changed something. One button in TALON gave a person that right; to press it, a TALON admin needs an extra Microsoft right, which IT may refuse. IT says its basic right already allows almost everything.
*So when we build it:* TALON checks every rule at every save, against the person's rights then. Microsoft can lock whole tables or single columns, not "this day is published". Keeping squadrons apart is TALON's job (D2209). A refused change leaves the screen, with TALON's own words. Licences stay with IT.

**Signing in and out: Works in this way.** Only Sign out in Microsoft's purple bar signed you out. After Microsoft's general sign-out page, TALON still opened without asking.
*So when we build it:* TALON's Logout must really sign out, above all on shared PCs. The best idea, a tiny "Sign out" app, is not tried.

**The purple bar: Works in this way.** An addition to the address hid it on your iPhone. The setting for everyone is not tried.
*So when we build it:* hide it only once TALON has its own way to sign out or change account.

**A screen left on the wall: Not tried as such.** One page left open for 8 hours 45 minutes never showed Microsoft's "Sign in required" box; another, open from 9 to 11 Dec, did.
*So when we build it:* TALON cannot stop it. Show "Not up to date since 14:20" in large letters.

**Clearing old data: Works, slowly.** 6,909 records took 10 minutes 25 seconds. When Microsoft frees the room is not known.
*So when we build it:* in the background, confirmed first, no Undo.

**The internet dropping: Not tried at Microsoft.** On our imitation of Microsoft, three waiting saves went by themselves later, each once.
*So when we build it:* saves wait, and the screen says so. Closing the page must not lose them, as it does in the copy. On an iPhone, Power Apps may wipe what the browser keeps.

## 3. What changes in TALON

Most of this is built when TALON moves to the database. Each new screen or button is drawn for you first. A star (*) means the agent's reading or plan, not your own words.

### How often others' changes arrive

| | Members | Admins |
|---|---|---|
| Normal speed at the start | Every 30 seconds | Every 30 seconds |
| Faster, switched on by themselves | None, unless a master admin allows it | 5 or 2 seconds. Back to normal after 20 minutes, or on leaving the page |
| Page untouched for 30 minutes | Every 60 seconds, until the next touch | The same |
| Refresh now | Yes | Yes |

**Who can change these numbers:** only a master admin, for members and admins apart, at any time. Any number of seconds, 2 the fastest. Beside each stands its share of a person's daily limit: for 8 hours*, about 1% at 60 seconds, 2% at 30, 14% at 5, 36% at 2 (D4548, D4549).

**On a wall screen:** its own speed, set by a master admin*, 30 seconds at the start*, not slowed when untouched. Only for looking (D4549).

### Who may do what

| | Member | Admin | Master admin |
|---|---|---|---|
| Take a day to edit; one person at a time (D2212) | No | Yes | Yes |
| Ask to take a day over from someone (D454) | No | Yes | Yes |
| Set the speeds and the faster choices | No | No | Yes |
| Add a person and choose their rights (D1971) | No | Yes, but not a master admin's (D2205) | Yes |
| Archive old data, delete old data and files (D4576) | No* | No* | Yes* |
| Choose their own bell notifications, but for a few that need action (D2200) | Yes | Yes | Yes |
| Turn a kind of Teams message off for a squadron | Not decided | Not decided | The agent suggests yes |
| Start "Show on a screen" | Not decided | Not decided | Not decided |
| Clear the change history (today an admin can; D1752) | No | No | No |

### What is different from TALON today

| Feature | Today | After the move | Where it stands |
|---|---|---|---|
| Saving | In this browser only | Each edit goes to Microsoft at once. "Not saved" says what to do next* | Decided |
| Two people on one day | Nothing holds a day | One edits, the others read. Freed after 30 minutes with no change, by Done editing or sign-out | Decided |
| Postings out | Happen when somebody opens TALON | A job at Microsoft does them on the day, and any overdue* | Tried with a practice job, works |
| Notifications | The bell in TALON | The bell, and the same message in Teams, to the same person, with a link to TALON | Decided; tried, works |
| Day published or amended | The bell says nothing | One short message to each person in the squadron, which he can mute; no group chat | Decided; one to a person tried, works |
| Photos | Kept as they are, up to 8 MB | Saved as a medium JPEG, longer side at most 2,000 pixels | Decided; needs no database* |
| Word search | Looks through everything | Recent months first, then "Search older" | Decided |
| Old data and files | Stay, but an admin can clear old calendar pucks and day notes | Archived by period; deleted up to a chosen date*. No Undo for a delete | Decided |
| Signing in | TALON's own username and password | Microsoft's sign-in, matched once by work email | Decided |
| Logout | Leaves TALON | Must also sign out of Microsoft | You asked for it; no way proven yet |
| Purple bar | Not there | Hidden, once Logout works* | Decided |
| No internet | An open page carries on | Changes wait, and the screen says so* | Not tried at Microsoft |

## 4. Microsoft's limits that matter
From Microsoft's pages; the 2,000 is from your IT side.

| Limit | Counted on | For TALON |
|---|---|---|
| 40,000 requests a day | each person (Premium licence) | 8 hours of looking: 2% at 30 seconds, 14% at 5, 36% at 2 |
| 6,000 requests in 5 minutes, 52 at once | each person | Big imports and deletes go slowly |
| 2,000 records in one answer | each request | Ask page by page |
| Teams, in 5 minutes: 25 messages by Microsoft's robot (seen), 300 steps by an ordinary account, and it seems about one message a second | the job's own account, not the scheduler or receiver | A group message is one step; one to a person was two in the test: open the chat, then send. So TALON should open each chat once and remember it: tried, works. Tried on 27 December, all at once from one account, none lost: 60 messages, half after 17 seconds, the last after 2 minutes 12; 240, half after 6 minutes 21, the last after 9 minutes 36. At a steady pace, one every 1.2 seconds, also tried, none lost: 60 in 1 minute 8, 240 in 6 minutes 43. The 240 stood still for 2 minutes on the way; 180 in six groups of 30, all to one person, did not: 4 minutes 3. Eight groups of 30 sent without a steady pace took 6 minutes 6, some quick, some held for over a minute. So TALON should send in small groups at a steady pace: worked out, 240 in about 5.5 minutes from one account; two accounts might halve it |
| 20 GB for records, 20 GB for files, plus 250 MB and 2 GB for each Premium licence | the whole organisation, shared | Files fill it, not schedules |

## 5. Decided, leaning, not decided

**Decided by you**
- The database comes last, tested in full on a new trial account; IT then gets the same table list (D473, D4525).
- Each edit saves at once (D356). One editor for each day of the schedule; others only read it (D2212).
- Others' changes arrive every 30 seconds; admins may choose 5 or 2; a master admin can change this (D4548). Untouched for 30 minutes: 60 seconds. A "Show on a screen" view (D4549).
- Photos become medium JPEGs; PDFs stay as they are (D4575).
- Old data can be archived or deleted, old files deleted; no Undo for a delete (D4576, D4577). "Clear edit history" goes (D1752).
- Master admins, admins, members (D1971). A person is matched once, by work email, at first sign-in (D4534).
- The purple bar is hidden for everyone (D4584), but not yet.
- Each person chooses his bell lines, except a few that need him to act (D2200).
- Phone alerts are Teams messages from one account named TALON: text with a link, questions answered in TALON. Each person gets his own bell lines, and a short message when a day of his squadron is published or amended. No group chat. Each person's chat is opened once and kept (D4603).
- Every kind of notification has a fixed answer to who gets it, such as management or schedulers only; each person can mute it in Teams, or in Teams and the bell (D4604).

**Waiting for you**
1. How people get their right at Microsoft. Recommended: members by the group that opens TALON, a few admins in a second team; if IT refuses, TALON alone.
2. Who may turn a kind of Teams message off for a squadron (suggested: master admins).
3. The wall screen: which account, who may start it, which schedule.
4. Whether a document opens inside TALON or in SharePoint.

**Waiting for IT:** how they take the jobs (one IT person refuses a file he cannot look inside), which account owns them, and its licence.

## 6. Not tried
- **Needs TALON's real database part:** holding a day, publishing, signatures, Undo between two people, first sign-in by email, rights removed while a page is open, OIL following a published day, two squadrons sharing a line, an empty or slow database.
- **Teams:** a link to the exact question, 60 or more messages at once, a group chat the sending account is not in, Android, the job switched off for a while (a message saved then is not expected to go later).
- **The logbook for "new":** two years of lines (about 177,000 for one squadron), a phone, two people on two PCs saving at the same moment.
- **The postings job:** midnight itself, the job and a person at the same moment, the job off for days.
- **Also:** someone Microsoft's database has never seen, 60 real people at once, editing on a phone, and the workplace's real rights, limits and speed.
