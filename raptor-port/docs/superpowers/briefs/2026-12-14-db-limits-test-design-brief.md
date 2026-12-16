# [DB-LIMITS-TEST] — what the practice-tables test should try: the designers' brief (chat 398, 14 Dec 26)

The same brief goes to Astra and to a fresh Fable, each blind to the other (D3402: "what it tries is first designed by
Astra and a fresh Fable, each blind, the lists combined, as a walk's scenarios are"). **Do not open anything under
`D:/raptor-work/398-db-limits/` except to write your own report where told, and read no other designer's list.**
Read-only otherwise: change no file in the project.

## What you are designing

Not code and not a review: **the list of what a small, throwaway test on the owner's own Microsoft test account should
try**, before anything is built, so the test finds what the database will limit in Raptor's features and the workarounds.

- **The test (D3402, D3455):** two or three *practice* tables (not Raptor's real table list — short code `talon`, D1753)
  on his own test M365 account with Power Apps, beside the hosting trial. Throwaway. Nothing of it goes to the IT side.
  It ends in one plain report: each feature **works as today**, **works with a named workaround**, or **is not
  possible**. From then on every feature design not yet built is checked against that report.
- **It must try at least:** (1) two people saving the same thing at once; (2) undo, a change touching several things
  included; (3) locking a published day; (4) who may see and edit what; (5) speed with many records; (6) a Teams message
  sent from a change; (7) whether Microsoft gives the app the signed-in account's **email**, not only its fixed ID — what
  an admin's ahead-of-time entry in Admin → Users → New person (by defence mail) is matched against at first sign-in.
  **Your job is above all what is missing from this list**, and to make each item concrete enough to run.

## The facts you design within

- **Target:** a Power Apps *code app* (the React app, hosted in the Power Apps player) on Dataverse, on the owner's M365.
  Every real user holds Power Apps Premium (D1570). The hosting trial (live 11 Dec 26) put today's app — still saving in
  the browser, no database — on his test account; his test admin account opens as Saber (master admin), his test member
  account as Ranger (D3365); the agent publishes each version by a checked script (D3366).
- **The workplace's limits, as far as known:** connector rules allow Dataverse, Teams, Office 365 Outlook and
  Notifications together, everything else blocked, new connectors included (D3387); **no plug-ins, no outside
  connectors, the same roles** — the test account is to be set up to match (D1749), or a pass there proves nothing.
  Code apps run under the player's default content security policy. Read
  `raptor-port/docs/superpowers/specs/2026-12-06-work-environment-look.md` whole.
- **What is already designed for the database step** (the test checks these can be built, it does not redesign them):
  the day lock — a simple mark of who is editing a day, held by the app, the database refusing nobody (D1751;
  `raptor-port/docs/data-model.md` §9 — search it, it is 250 KB); a version check on every save; the change log
  (`ChangeBatch`); who owns each table's rows (§11); undo steps back through the signed-in person's own changes only,
  refuses where someone has since changed the same thing and says who (D148), and in this build does not take back
  adding a person, archive, restore, delete or a posting (D350); the app's time from the server at sign-in (D2264); a
  person's phone alert as a Teams message sent by one Power Automate flow from each saved bell line (D2602 — a lean, a
  push to a code app unproven); the tables the one master of saved data (D1580); deleted records and the recycle bin an
  open IT question.
- **Read for the platform:** `raptor-port/docs/superpowers/specs/2026-11-19-power-apps-code-apps-research.md` (whole —
  above all "Dataverse arrives through generated services with no concurrency guard", "The player's strict rules break
  three things Raptor does today", "Known bugs and risks"); `raptor-port/docs/handover-dataverse.md`;
  `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database; `.claude/rules/decisions/how-we-work.md`
  §The platform and the database. For what the app does today, by area: `.claude/rules/decisions/scheduler.md`,
  `leave-war.md`, `oil.md`, `people-accounts.md`, `tracker.md`, `inputs.md` — skim for what would stress a database
  (concurrent edits, publishing and amendments, the published record, OIL earned leave, permissions, history, the bell).
- Where you rely on Microsoft's behaviour, say whether you know it from a source you opened (name it) or believe it;
  the test exists to find out, so an unverified belief is a reason to test, not a conclusion.

## What to hand back — in your final message (the host saves it)

1. **The practice tables** you would use (two or three; a few columns each; which Raptor shape each stands in for) and
   the accounts and roles the test needs.
2. **The list of tries**, each with: a short id; the Raptor feature or design it bears on (with the doc or ruling); the
   set-up; the exact steps; what to observe or measure (numbers where it is speed); how the result maps to **works /
   works with workaround / not possible**; the likely workaround if it is limited; what it needs (two accounts at once,
   a flow, a security role, a licence, many rows); priority — **must** (shapes the tables or a feature), **should**,
   **could**; and a rough cost in hours.
3. **What the test account cannot stand in for** — where a pass on his test account would prove nothing about the IT
   side's environment, and what question that leaves for them.
4. **What you deliberately left out**, and why.

Keep it plain and compact — a table or a short block per try. Name screens and features as the app names them.
