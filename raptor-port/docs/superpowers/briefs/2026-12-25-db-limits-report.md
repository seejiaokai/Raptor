# The database limits test: what works, what needs a way round, what is not tried

For [DB-LIMITS-TEST] (D3402, cut down by D4545). **DRAFT, 25 Dec 26, evening, chat 592: all the tries he wanted are done but the internet one, skipped for now. The rules drawn from it, by feature: `raptor-port/docs/superpowers/specs/2026-12-26-database-findings.md` (D4601).**
Tried by the owner on his Microsoft test account with made-up data, from his PC, in the Power Apps player. Seen once, on a trial
account, by one admin account: the times are not a promise for his workplace, whose rules and speed are its own.

Three things were tried: a small practice page for two people; a throwaway copy of the real Raptor that also saves to three
practice tables (D4547); a Teams message made by hand (D4546). **The real database part of Raptor is not built.** What is listed
as "works" means that Microsoft gives Raptor what the design counts on, not that Raptor has it.

## What a design may count on

| What Raptor needs | Verdict | What was seen |
|---|---|---|
| Each edit saved at once (D356) | **Works** | Practice page: the first edit 1.5 s, then usually 0.36 to 0.56 s. Real Raptor: 25 of 25 saves whole, usually 0.38 s, about 3 records and 9 KB each. He tried both ways and keeps each edit at once |
| Typing and dragging do not wait for Microsoft | **Works** | A key shown in 9 ms with saving on, 13 ms off. A drop in 213 ms on, 156 ms off (12 each, too few to say why). The save runs behind the screen |
| Several lines go in together or not at all | **Works** | A group with its lines in one request: every one of the 55 saves of the two Raptor copies whole, the largest 105 rows, 89 KB, 4.7 s. Never half |
| Two people save at the same moment | **Works, with a named way** | Tried once, 1 ms apart: one in whole, the other refused whole (412, 0x80040237), nothing mixed |
| A save from an old screen never overwrites a newer one | **Works, with a named way** | Six of six refused |
| Another person sees who is editing | **Works** | The other window showed it before editing; "Edit anyway" was offered. Raptor's own day lock is not built and not tried |
| Others see a change without reloading | **Works** | Looking every second: 0.9 to 1.5 s later; every 5 s: 1.5 to 5.9 s; every 30 s: 15 s, once. The speeds he chose: D4548, D4549 |
| The Tracker: courses, charts, events, lines, dragging, students, Undo and Redo | **Works** | 16 of 16 saves whole, usually 0.31 s, slowest 1.4 s; a drop 30 ms; after a reload all was there |
| Moving the charts: export, delete the old ones, import | **Works** | All in one save of 4.7 s; after a reload all was there. Exporting a file works inside the player (Chrome on the PC; a phone not tried) |
| A plain Teams text message with a link that opens Raptor (D4578), 26 Dec 26 | **Works on his iPhone** | One flow of one step, started by hand, no card to design. The locked phone shows the whole words ("Ranger asked for leave, 14 to 16 Jan. Your answer is needed.") and "Open Raptor"; the sender's name stays "Workflows". The link opened the trial Raptor in Chrome on the phone, already signed in. Not tried: opening on the very question (Raptor must read it from the address, not built), a phone never signed in before, a message sent by a change |
| A posting out carried out on its date by a job at Microsoft, with nobody signed in (try M3), 26 Dec 26 | **Works** | One Power Automate job that looks every 5 minutes, for all postings due, never one a posting. 22:22 four made-up postings made, every page of the practice app closed; 22:26 the job posted out the overdue one and the one due that day (three coming seats emptied, his sign-in marked off, one bell line each; about 3 s for the three it tried); the one due the next day was left alone; the one made to fail halfway stayed waiting and did not stop the others. Mended, it was finished by the 22:36 run, with one bell line, not two. **The job was one file (a solution .zip) written by hand by the agent; he imported it in Power Apps, picked the connection and turned it on:** so that is one form his IT side can be given; one IT person takes no solution file, as he cannot see inside it (7 Nov 26), so the guide also gives a way by hand. No purchase was asked for. Microsoft names the owner of the job's connection as the one who made the changes. **How it is built, for the real one:** every step may be done twice, the bell line under an id kept ready, the posting marked done last; the sign-in judged by the last day and today's date, not by the job. **Not tried:** the change of day at midnight at Microsoft itself (his choice, 20:07: "Cus we just need to testt that it works right"; it passed on the made-up Microsoft), the app and the job at the same moment (the same), the job switched off for days, who is told when it fails (Microsoft's pages: its owner, by email) |
| Raptor without Microsoft's purple Power Apps bar (D4584), 26 Dec 26 | **Works by the address** (`hideNavBar=true`, before any `#`) | On his iPhone. The setting for everyone is not tried. What goes with the bar: the account circle. Its Sign out is the only way seen that really signs a person out of Raptor; Microsoft's general sign-out page left the next tab signed in |
| A question in Teams with Yes and No, and "why?" after a No | **Works, with shortcomings** | On the PC and his iPhone. The notification says only "Workflows, Card", and an answered card no longer shows the question: `2026-12-25-teams-message-by-hand.md` |
| The internet drops while saving | **Not tried at Microsoft** | His choice, 25 Dec 26, 22:18: "im going to skip the internet drop test", "it should work"; perhaps later, "when there is a quiet time from the rest of the chats" (switching the internet off cuts the other chats off too). On the made-up Microsoft it passed both ways (nothing leaves; it arrives without an answer): three saves waited, went by themselves, each in once. What stays unknown: how Microsoft's own player behaves without internet |
| A photo and a PDF kept in the database | **Works** | Six of six files (200 KB, 2 MB, 8 MB of each) came back the same, byte for byte: in 0.3 to 1.0 s, back 0.2 to 1.4 s. Whether the player shows a PDF: not told. Microsoft marks files through the app library as "preview" |
| Making a photo smaller before it is sent (his idea) | **Works on this PC**, not tried in the player with a real photo | A made-up certificate of 4032 x 3024: 3.8 MB to 0.26 MB at 2000 px, in 0.16 s, its small print readable. Raptor does not do it today; a PDF is not made smaller this way |
| Two years of data, 60 people looking | **Works** | 730 made-up days, 6,570 rows, put in in 77 s. Nearly empty against two years, usual of 3: open a week 0.14 / 0.15 s, another 0.20 / 0.22, newest history 0.14 / 0.18, search a word 0.14 / 0.69, save an edit 0.33 / 0.34. Then 720 looks in one minute, as 60 people looking every 5 s: usually 0.15 s, longest 0.28, one edit meanwhile 0.43 s, never "slow down". All from one account and one PC, so not 60 real people; one search only grows with the data. **Deleting it all again works, slowly:** 6,909 rows in 10 min 25 s, nothing refused; when Microsoft frees the room is not known, so a big delete runs in the background (D4577) |
| A member who may only look | **Works** | With no role he reaches no table ("Basic User" alone gives nothing on them). With a role holding only Read on the three tables, all 30 saves came back for him and his change was refused, though Raptor itself let him edit; after a reload it was gone |
| Raptor itself gives a person his Microsoft right, so that nobody enrols him twice | **Works, pressed by a full Microsoft admin** | Once, by hand: a team "Raptor members" (type Owner) that carries the look-only role. The member was locked out; one button on the page put him in the team (`AddMembersTeam`, 0.92 s); 16 s later his own window read all 30 saves. **What a developer account sees** (the third test account, "Maker without full data access" on the environment): Microsoft's admin centre listed no environment for it, so it makes no team and gives no role by hand there; the IT side would do that once. **Pressed by that same account (26 Dec, 01:02 to 01:33):** with a maker's rights alone Microsoft refused it (403, missing "prvWriteTeam"); with one small role more it worked, giving in 0.48 s and taking away in 1.1 s. The role: the look-only rights, and for the whole environment on User Read, Append, Append To, on Team Read, Write, Append, Append To (which of them are needed was not tried one by one; Write on Team covers every team there, so the IT side may refuse it). **Not tried:** a person the environment does not know yet, who still needs a licence and entry to the environment from the IT side |
| Microsoft's "Sign in required" box on a page left open | **None in 8 h 45 min** | 17:13 to 01:58, one window of the hosted Raptor, clicked in once, nothing being refreshed in it; ended by the owner. It did come over a page left open from 9 to 11 Dec. **Not known:** when it comes, and whether a page that looks at the database all the time keeps it away |

**The named way for the two clash rows:** nothing is overwritten. Each save is a new version whose ID is worked out from the version
before it. Two saves that start from the same version want the same ID, and Microsoft takes only one. The app library's page
(`learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/connect-to-dataverse`, read 25 Dec 26) names no way to send a
row's version along with a change, so Microsoft's own check of old versions is not counted on.

## Lessons for Raptor's design
1. **"Not saved" must say what to do next.** With the bare words he pressed Save again and again, and each was refused again.
2. **An import is a big save.** 4.7 s for 105 rows. The screen should show that it is still saving.
3. **Saves must wait in line** and go one after another, each at most once, as the copy does it.
4. **Closing the page while saves wait loses them** in the copy, which keeps them in memory only. Raptor's design keeps them; to be proven when it is built.
5. **A refusal needs Raptor's own words, and the change must not stay on the screen as if it were saved.** Microsoft's words are ids and codes.
6. **Microsoft can lock tables, a squadron's own records and single columns, not screens, buttons or rules that depend on a state** (`wp-security-cds`, `field-level-security`, read 25 Dec 26). So: members against admins at Microsoft, everything finer in Raptor. To be put to him once the one-button try is done.
7. **Microsoft's limits,** by its own pages (25 Dec 26): 6,000 requests in 5 minutes and 52 at once for one person, and 40,000 a day with his unit's licence (D1570). One person looking for 8 hours uses 960 at 30 s, 5,760 at 5 s, 14,400 at 2 s. No limit is named for everybody together. Past a limit Microsoft says "slow down", and Raptor must wait as told.
8. **Not in the app library yet,** by the same page: alternate keys, FetchXML, a link that may point to several tables, making or changing tables.

## Not tried, so nothing may be said of them
Each needs Raptor's own database part and is tested when that is built: the day lock and taking over a day; publishing, issued copies
and signatures; Undo across two people; the opening of an empty or slow database; joining and who is who; rights taken away while a
page is open; earned leave following a published day; two squadrons sharing a line; a Teams message sent by a change. A phone was tried
only for the Teams message. His workplace's real roles, limits and speed cannot be shown by a test account at all.

**Later dates:** the posting on its date is tried and works (the table above); what is left of it stands there.

**So for a design not yet built (D3402):** nothing tried so far came out as "not possible".

Full results: `D:/raptor-work/592/` (`STATE.md`, the three `results/` folders, `five-tests-report.md`), on his PC only.
