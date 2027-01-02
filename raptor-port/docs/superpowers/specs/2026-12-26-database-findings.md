# What we found out about the database
<!-- D4601: kept up to date; a try's result, or a feature that needs something at Microsoft, changes this page in the same job. The measurements: ../briefs/2026-12-25-db-limits-report.md -->

28 Dec 26. For you, and for every chat that designs a feature.

**How far to trust this:** seen once or a few times, on a Microsoft trial account, with made-up data, on practice pages or a throwaway copy of TALON. The workplace has its own rules and speed. TALON's real database part is not built.

## 1. The answer
So far, TALON's plan works with Microsoft's database: nothing we tried was impossible, though some things work only in a certain way. Still open: what your IT side allows, and what can only be tried once built.

## 2. By feature

**Saving an edit: Works.** All 25 saves in the TALON copy arrived whole, usually in 0.4 seconds. Typing and dragging did not wait.
*So when we build it:* save each edit at once, behind the screen, one after another, each all or nothing. A big save, such as a chart import (4.7 seconds), shows "still saving".

**Two people at once: Works in this way.** Of two saves 0.001 seconds apart, one went in whole, the other was refused whole. Six of six saves from an old screen were refused. The practice page showed who was editing.
*So when we build it:* never overwrite. Each save is a new version, its ID worked out from the one before; Microsoft takes only one. "Not saved" must say who saved first and what to do next.

**Seeing others' changes: Works.** Looking every 5 seconds, a change showed after 1.5 to 5.9 seconds, without a reload.
*So when we build it:* one small look each time, at the speeds you chose. If Microsoft says "slow down", wait as told.

**Postings on their date: Works.** With every page closed, a job at Microsoft posted out the person due that day and one overdue, not tomorrow's. One made to fail did not stop the others.
*So when we build it:* one job for all that is due, never one for each posting. Every step can safely run twice; "done" is marked last. The job must tell somebody when it fails: Microsoft mostly sends only a weekly email.

**Teams messages: Works in this way.** A job at Microsoft sent each message our practice page saved, to one person or to a group chat, within 23 seconds when sent one at a time. Your locked iPhone showed all the words, and the link at the end opened the app. A message muted in the app was never sent; the others still came. Each person's chat can be opened once and kept, so a later message is one step: tried on 27 December, works. Up to 240 went out in one go and none was lost, but one account is slow: section 4 has the times. Messages from Microsoft's robot come from "Workflows", an account's from the account's own name. A Yes/No question in Teams, started by hand, worked too, but the phone said only "Card".
*So when we build it (decided, D4603):* TALON decides who is told and saves the finished sentence, ending with the link; one job sends it, always from one account named "TALON", and the words name who acted. No group chat: squadron news goes to each person. Send in small groups at a steady pace, and open a kept chat again if it stops working. Questions are answered in TALON. A message muted only in Teams stays in TALON's bell; one muted in both shows in neither; a few that need the person to act always stay in the bell. A muted message never reaches the job. The first tap on a link asks each person which browser to use, and may ask which Microsoft account.

**Photos and PDFs: Works in this way.** Six of six files, up to 8 MB, came back exactly the same, in 1.4 seconds at most. Microsoft still calls this "preview": not finished. A 3.8 MB test photo shrank to a readable 0.26 MB.
*So when we build it:* shrink photos first. Show files a new way: Microsoft's usual safety rules blocked TALON's present one.

**The Tracker's charts: Works.** All 16 saves whole, Undo and Redo too. Export, delete and import brought every chart back (Chrome, PC).
*So when we build it:* keep Export and Import exact; your charts move that way.

**Two years of data: Works.** Opening a week took 0.15 seconds (0.14 when nearly empty). Only the word search slowed, from 0.14 to 0.69. As many looks as 60 people make, all from one account, brought no "slow down".
*So when we build it:* load only what the screen needs. Search recent months first.

**A count of what is new ("3 new"): Works in this way.** This is out of TALON until you ask for it. TALON would save one small line for each change, and remember for each person what they last marked as seen.
- **Saving gets slower:** 0.59 seconds, against 0.35 without it.
- **Opening a week does not:** 0.16 seconds, even with 3,000 changes waiting. The count was ready after 1.55 seconds. You felt no difference between 1,000 and 3,000.
- **Nearly all of that is fetching.** Counting took almost no time. The full comparing was not part of this test.
- **Nothing was lost.** A meeting moved from Tuesday to Thursday saved whole or not at all. Two changes to one meeting at the same moment were both kept.
- **Two moves over the same days at the same moment** took up to 5.7 seconds. With both saves naming the days in the same order, usually 1.4.
*So when we build it (only after TALON is on the database, and on your word; D4585, D4630):* save the line together with the change, in the same save. Show the week first, the count when it comes. Count each day by its own number, which only one save can take, not by Microsoft's running number. Always save in one fixed order; that helps with or without "new".

**Who may do what, and adding a new person: Works in this way.** On 27 December someone Microsoft's database had never seen could read the data at the first sign-in, only by being in a Microsoft group; nobody pressed anything. That was on Microsoft's own page, not through TALON's link, and nothing was saved. An account that may only look was refused when it changed something. IT says its basic right already allows almost everything.
- **Everyone gets the same access.** You decided that everyone in the Microsoft group that lets people open TALON gets full access to TALON's data, and to nothing else at Microsoft. Making someone an admin changes nothing there.
- **An admin adds a person in TALON only.** A job at Microsoft then puts that person in the group, and takes them out when they are archived, deleted or suspended. It runs as TALON's own account, so your admins need no rights at Microsoft, and an admin just made can add the next person. On 28 December such jobs added someone and took them out again, run by an account with no admin role, which owned only that group and could make jobs. TALON starting the job by itself, and finding the person by work email, are not tried. IT must set it up once; if they refuse, somebody changes the group by hand and the rest works the same. By Microsoft's pages, taking someone out counts at their next sign-in, or within 8 hours if they are still signed in. TALON itself can shut them out at once, but not out of its tables. A new person still needs a work Microsoft account and a Premium licence. Somebody nobody has added cannot open TALON to ask for access, so add them first.
- **Outside TALON, its rules do not hold.** Someone in that group could go to the tables without TALON, and read or change records there. That includes a paper on a group leave, which TALON will show only to its owner and the admins. You accepted this, as nothing there is sensitive. The same goes for a person in the group whom no admin has approved in TALON yet. Someone in the group could also write a line in those tables that tells the job to let a colleague in or to take someone out. The job is to check first that an admin wrote the line, but that stops a slip, not somebody determined. Microsoft's record would show who changed something, once IT has it switched on for TALON's tables.
- **The change history is kept safe:** this access lets nobody edit or delete it, if IT's basic right does not reach it. IT's own admins, and anyone with the direct right below, may still be able to.
- **The few master admins,** TALON's developers, may also go into the database directly. That is a separate right, which IT gives.
*So when we build it (decided, D4803):* TALON alone decides who may do what; its admins choose each person's account type. TALON checks every rule at every save, against the person's rights then, and keeps squadrons apart (D2209). A refused change leaves the screen, with TALON's own words. Licences stay with IT.

**Signing in and out: Works in this way.** On 28 December a tiny Power App of our own, "Sign out", with one button, really signed you out on your PC, tried once in a private window: TALON's link then asked for the account and its password. Sign out in Microsoft's purple bar does it too. After Microsoft's general sign-out page, TALON still opened without asking.
- **A button inside TALON can open it:** tried once on 2 January, in a new tab and in the same tab; Microsoft stopped neither. In the same tab it takes TALON's place, and after signing out the Back arrow led to Microsoft's "Pick an account", not to TALON. So the same tab is the better way (the agent's suggestion): nothing of TALON stays open in it.
- **The small app needs no button of its own:** tried once on 2 January, it signs out by itself as it opens. So signing out takes two clicks: Sign out in TALON, then your account on Microsoft's page.
- **That second click:** Microsoft first asks which account to sign out of. Somebody who walks away before that click may still be signed in.
- **A TALON tab left open** still showed the schedule, and you could still change it, until it was reloaded. Then it asked who you are.
*So when we build it:* TALON's Logout first asks about anything not saved, as you decided (D129, D2592, D2594, D3436). Our plan: it then locks TALON in every open tab, so that nobody can see or change anything there, opens the Sign out app, and tells the person to finish there. This matters most on shared PCs.

**The purple bar: Works in this way.** An addition to the address hid it on your iPhone. The setting for everyone is not tried.
*So when we build it:* hide it only once TALON's Logout signs people out of Microsoft as above.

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
| Day published or amended | The bell says nothing | One short line in the bell*, and the same in Teams, to each person in the squadron, which they can mute; no group chat | Decided; one to a person tried, works |
| Photos | Kept as they are, up to 8 MB | Saved as a medium JPEG, longer side at most 2,000 pixels | Decided; needs no database* |
| Word search | Looks through everything | Recent months first, then "Search older" | Decided |
| Old data and files | Stay, but an admin can clear old calendar pucks and day notes | Archived by period; deleted up to a chosen date*. No Undo for a delete | Decided |
| Signing in | TALON's own username and password | Microsoft's sign-in, matched once by work email | Decided |
| Logout | Leaves TALON | Asks first about anything not saved. Then locks TALON in every open tab*, and signs out of Microsoft through a small "Sign out" app* | You asked for it; the small app, and a button inside TALON that opens it, tried by hand: both work |
| Purple bar | Not there | Hidden, once Logout works* | Decided |
| No internet | An open page carries on | Changes wait, and the screen says so* | Not tried at Microsoft |

## 4. Microsoft's limits that matter
From Microsoft's pages; the 2,000 is from your IT side.

| Limit | Counted on | For TALON |
|---|---|---|
| 40,000 requests a day | each person (Premium licence) | 8 hours of looking: 2% at 30 seconds, 14% at 5, 36% at 2 |
| 6,000 requests in 5 minutes, 52 at once | each person | Big imports and deletes go slowly |
| 2,000 records in one answer | each request | Ask page by page |
| Teams, in 5 minutes: 25 messages by Microsoft's robot (seen), 300 steps by an ordinary account | the job's own account, not the scheduler or receiver | Opening a chat is one step, sending is another. So each chat is opened once and kept |
| 20 GB for records, 20 GB for files, plus 250 MB and 2 GB for each Premium licence | the whole organisation, shared | Files fill it, not schedules |

### How fast one account sends Teams messages

Tried on 27 December, all to two test people. None was lost.

| Messages | How they were sent | Half were out after | The last after |
|---|---|---|---|
| 60 | All at once, each chat opened again | 1 min 14 s | 2 min 6 s |
| 60 | All at once, chats kept | 17 s | 2 min 12 s |
| 60 | Steady, one every 1.2 seconds | 33 s | 1 min 8 s |
| 240 | All at once, chats kept | 6 min 21 s | 9 min 36 s |
| 240 | Steady, one every 1.2 seconds | 2 min 29 s | 6 min 43 s, after standing still for 2 minutes |
| 240 | Eight groups of 30, no steady pace | Not noted | 6 min 6 s, uneven |
| 180 | Six groups of 30, steady, all to one person | Not noted | 4 min 3 s, no stop |

One account seems held to about one message a second. In small groups at a steady pace, 240 people would take about 5.5 minutes: worked out, not tried. One account is enough; a second can be added later.

## 5. Decided and not decided

**Decided by you**
- The database comes last, tested in full on a new trial account; IT then gets the same table list (D473, D4525).
- Each edit saves at once (D356). One editor for each day of the schedule; others only read it (D2212).
- Others' changes arrive every 30 seconds; admins may choose 5 or 2; a master admin can change this (D4548). Untouched for 30 minutes: 60 seconds. A "Show on a screen" view (D4549).
- Photos become medium JPEGs; PDFs stay as they are (D4575).
- Old data can be archived or deleted, old files deleted; no Undo for a delete (D4576, D4577). "Clear edit history" goes (D1752).
- Everyone in the Microsoft group that lets people open TALON gets the same full access to TALON's data. TALON alone decides who may do what. Nobody can edit or delete its change history; section 2 says what this depends on (D4803).
- An admin adds a person in TALON only; Microsoft's access follows by itself, if IT allows it, and goes when the person is archived, deleted or suspended (D4804).
- Master admins, admins, members. Only the few master admins are given the right to work in the database directly; IT gives it (D1971). A person is matched once, by work email, at first sign-in (D4534).
- The purple bar is hidden for everyone (D4584), but not yet.
- Each person chooses his bell lines, except a few that need him to act (D2200).
- Phone alerts are Teams messages from one account named TALON: text with a link, questions answered in TALON. Each person gets their own bell lines, and a short message when a day of his squadron is published or amended. No group chat. Each person's chat is opened once and kept (D4603).
- Every kind of notification has a fixed answer to who gets it, such as management or schedulers only; each person can mute it in Teams, or in Teams and the bell, except the few that need them to act (D4604).

**Yours to decide later.** Nothing to answer now: each comes to you with an example, and with a drawing where it is about a screen.
1. Who may switch a kind of Teams message off for a whole squadron. My suggestion: master admins.
2. The schedule on a wall screen all day: which account it is signed in with, who may start it, and whether it shows the published schedule or the working copy. My suggestion for the account: one that may only look in TALON.

**Waiting for IT:** one account for TALON that may own the group, so that a job adds and removes people; whether everyone in the group may have this same access to TALON's data; whether their basic right reaches TALON's change history; whether Microsoft's record of who changed what covers TALON's tables; how they take the jobs (one IT person refuses a file that cannot be looked inside), which account owns them, and its licence; whether TALON may send Teams messages; whether TALON may have the small Sign out app, open to the same group; whether files are kept in TALON's database or in SharePoint (you decided that a document opens inside TALON).

## 6. Not tried
- **Needs TALON's real database part:** holding a day, publishing, signatures, Undo between two people, first sign-in by email, rights removed while a page is open, OIL following a published day, two squadrons sharing a line, an empty or slow database.
- **Adding a person:** TALON starting the job by itself, finding the person by work email, opening TALON through the group.
- **Signing out:** in an ordinary window, on a phone, as an ordinary member, TALON's Logout opening the small app, and whether a tab left open could still save to the real database.
- **Teams:** a link to the exact question, sending to many different people (all went to two test people), a kept chat that stops working, Android, the job switched off for a while (a message saved then is not expected to go later).
- **The count of what is new:** two years of lines (about 177,000 for one squadron), a phone, two people on two PCs saving at the same moment.
- **The postings job:** midnight itself, the job and a person at the same moment, the job off for days.
- **Also:** a new person who opens TALON's own link first, how soon a person taken out of the Microsoft group can no longer get in, 60 real people at once, editing on a phone, and the workplace's real rights, limits and speed.
