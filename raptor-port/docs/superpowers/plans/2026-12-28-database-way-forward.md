# The way forward for the database step (28 Dec 26, chat 634)

His ask, 28 Dec 26: "note down whatt can we do and should do the way forward note it down for the database step. And it should also affect how our workflow as we are developing the app." A fresh Fable read two guides he was given, his talk with his IT side, what the trial found and the rules in force; the chat checked its points against the files. The rules themselves: D4770, in `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database. This page is the plan; it rules nothing. Nothing here moves the database step earlier (D473).

In what he and IT read, the app is TALON. "Microsoft administrator" is somebody with an administrator's rights at Microsoft; an admin in TALON is a different thing.

## Now, while the app is still being built

| What | Why now |
|---|---|
| The joined try on his trial: one save in TALON lets a person in, with the member or the admin role, and takes both away | The trial ends about 7 Jan 27; both halves worked, never joined. Practice only: his decision of one role for everybody (D4803) stands until he changes it |
| Save everything out of the trial before it ends: the jobs as files and as readable text, the lists of practice tables and roles, the pictures for IT's guide, its settings | Gone with the trial otherwise. The jobs and the two roles are saved: `raptor-port/docs/superpowers/specs/2026-12-29-db-trial-jobs.md` (29 Dec 26) |
| Bring the trial branch's findings, the IT guide and its rulings to `main`, after a read for anything private (D4770), clashing numbers renumbered | A design not yet built must be checked against the findings (D3402). **Done 29 Dec 26** (chat 657): D4643, D4644, D4530, D4531 and D4532 of that branch are D4803, D4804, D4800, D4801 and D4802 here |
| Notes only: three additions to `raptor-port/docs/data-model.md`: a place for Microsoft's fixed id and a "joined once" mark; the records that say who may do what in tables that hold nothing else; one record of who should be in, worked out from the accounts in the same save and named with its reason as a copy (D1580), its role only if he says yes to decision 1 | **Written 29 Dec 26** (§3 User, AccessRecord). A table's and a column's name cannot be changed once built. If decision 1 is yes, at a first sign-in a member must be able to write that he has joined, without any right to change his own account type |
| The guard that refuses a typed publish or share command ([DB-STEP]) | One slip would reach the wrong place |

## In daily work, from today

- What the app saves keeps `raptor-port/docs/data-schema.md` and `raptor-port/docs/data-model.md` true in the same change (already the rule). New: a new text box whose words are saved has a longest length, stated in the table list; a name too long is refused with the reason, never cut (D226).
- A feature that will need something set up at Microsoft (a job, a right, a connection) says so in one line under [DB-STEP] in the same change.
- People and accounts are known by their fixed id, never by callsign, email or sign-in name (already so in the app; the table list still needs the place for Microsoft's id, above).
- Every save goes through the one doorway, `raptor-port/src/storage/` (already so; photos and PDFs by a drawer of their own there, `docstore.ts`, which the adapter must cover too).
- Not now: kinds of refusal, reading page by page, a time limit on loading, the numbers behind choices. Each comes with the adapter, once.

## At the database step, in order

Not the whole list: the rules in the section and [DB-STEP] stand (the day lock, the server's time, Teams messages).

Before it: the whole-app security review is done (D1411).

1. IT's short code is in hand if IT has given it, and the table list is written in it; if not, "talon" stays and the names are changed once, the jobs' files made again (D1753).
2. A test account of his own, set up like IT's place, with that code: the tables by IT's kit, the jobs in one solution.
3. The adapter behind the doorway. It must learn four things the app lacks today: read only what a screen needs, to the last page; save only if nobody changed it first; tell a refusal from a lost connection (today every failed save is tried again for ever, `raptor-port/src/storage/postman.ts`); wait as long as Microsoft says.
4. Signing in by Microsoft: found once by work email, then known by the fixed id. TALON's own Logout stays, after its question about unsaved work, and opens the small Sign out app.
5. The job that lets people in: after each change and on a timer, so a posting on its date, or a change made while it was off, is caught. It touches only people TALON has a record of. TALON shows an admin "asked, not done" (drawn for him first, D1625), since a job that has died tells nobody. A list for changing the group by hand is part of the build, for when IT does not allow the job or it stops.
6. The agents check it with ordinary accounts that hold only what the real person would; what was built since the review and touches sign-in or rights gets its own security read (D1411); then he tests everything himself. Only then does he hand IT the table list, the list of who may do what and the app (D4525).

## His to decide

1. **Both ways together.** The group lets a person in (decided 28 Dec 26, D4804). Added to it: at Microsoft, only TALON's admins may change the few tables that say who may do what; for everything else everybody keeps the same right. Without it, somebody let in could open those tables outside TALON and make themselves an admin. Recommended, if IT allows it. Two ways: the job gives the admin role itself (seconds, not tried by us yet; TALON's account needs a stronger right), or a second group for admins (no stronger right; counts from the next sign-in, or after up to 8 hours). It would change his decision of 28 Dec 26 that everybody has the same right at Microsoft (D4803).
2. **Tables in his work environment before the hand-over**, the app running from his PC. Recommended: no for now; only for what a trial cannot show, by his own clicks, after IT's written yes (D3364, D1749, D466).
3. **Four questions to IT now, not at the step.** Recommended, since answers take weeks: their short code; what their usual role and the licence let everybody do on new tables; whether TALON's account may own the group, give two named roles, and use the group connector in a job; how they take the jobs. On 25 Dec he put how a flow reaches them at the database step.

## Waits for IT

TALON's account, the group, the roles and the connectors; whether the change record covers TALON's tables; Teams messages from that account; the Sign out app; where files go; who publishes after their check.

## What the joined try must show, and what would fool us

- Shown: the save starts the job by itself; the person is found by work email, and a wrong address lets nobody in and says so; after "take out", how long an open window can still save; a member's ordinary save works while a change to the access records is refused; two quick changes end at the last one; a failure is seen in the page.
- It would fool us if: the "member" or the one who saves is a Microsoft administrator; the person still holds a role from an earlier try; only the job's green tick is read, not the group and the role; taking away is tried only in a fresh window.
- It cannot show: how a job does anywhere but on the trial, or whether its own sign-in still works weeks later; what an ordinary account holds at his workplace, where a licence can bring a role with it.
- Two more short tries, only if he wants them: the same with a Microsoft 365 group, which takes the email alone; and whether a TALON window left open after the Sign out app can still save.
