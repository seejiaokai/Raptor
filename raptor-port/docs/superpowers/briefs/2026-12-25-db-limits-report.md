# The database limits test: what works, what needs a way round, what is not tried

For [DB-LIMITS-TEST] (D3402, cut down by D4545). **DRAFT, 25 Dec 26, evening, chat 592: four tries are still to come (marked "to come").**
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
| A question in Teams with Yes and No, and "why?" after a No | **Works, with shortcomings** | On the PC and his iPhone. The notification says only "Workflows, Card", and an answered card no longer shows the question: `2026-12-25-teams-message-by-hand.md` |
| The internet drops while saving | to come | |
| A photo and a PDF kept in the database | to come | Microsoft marks files through the app library as "preview" |
| Two years of data, 60 people looking | to come | |
| A member who may only look | to come | |
| Microsoft's "Sign in required" box on a page left open | being timed | None in the first 4 hours (17:13 to 21:13), one window, clicked in at some time |

**The named way for the two clash rows:** nothing is overwritten. Each save is a new version whose ID is worked out from the version
before it. Two saves that start from the same version want the same ID, and Microsoft takes only one. The app library's page
(`learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/connect-to-dataverse`, read 25 Dec 26) names no way to send a
row's version along with a change, so Microsoft's own check of old versions is not counted on.

## Lessons for Raptor's design
1. **"Not saved" must say what to do next.** With the bare words he pressed Save again and again, and each was refused again.
2. **An import is a big save.** 4.7 s for 105 rows. The screen should show that it is still saving.
3. **Saves must wait in line** and go one after another, each at most once, as the copy does it.
4. **Closing the page while saves wait loses them** in the copy, which keeps them in memory only. Raptor's design keeps them; to be proven when it is built.
5. **Microsoft's limits,** by its own pages (25 Dec 26): 6,000 requests in 5 minutes and 52 at once for one person, and 40,000 a day with his unit's licence (D1570). One person looking for 8 hours uses 960 at 30 s, 5,760 at 5 s, 14,400 at 2 s. No limit is named for everybody together. Past a limit Microsoft says "slow down", and Raptor must wait as told.
6. **Not in the app library yet,** by the same page: alternate keys, FetchXML, a link that may point to several tables, making or changing tables.

## Not tried, so nothing may be said of them
Each needs Raptor's own database part and is tested when that is built: the day lock and taking over a day; publishing, issued copies
and signatures; Undo across two people; the opening of an empty or slow database; joining and who is who; rights taken away while a
page is open; earned leave following a published day; two squadrons sharing a line; a Teams message sent by a change. A phone was tried
only for the Teams message. His workplace's real roles, limits and speed cannot be shown by a test account at all.

**So for a design not yet built (D3402):** nothing tried so far came out as "not possible".

Full results: `D:/raptor-work/592/` (`STATE.md`, the three `results/` folders, `five-tests-report.md`), on his PC only.
