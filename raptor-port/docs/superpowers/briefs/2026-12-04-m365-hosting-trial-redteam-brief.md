You are reading an EXPORTED COPY of the Raptor repo (folder D:/rt262), made from branch claude/db-limits-ruling-242 on 4 Dec 26. This branch's own handoff block is removed from HANDOFF.md on purpose; do not look for it. You are one of two independent readers of a PLAN; you have not seen and will not see the other reader's report. Change no file in the copy.

THE JOB: red-team the plan `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md` — putting the Raptor web app (React + TypeScript + Vite, saving in the browser, no database) inside Microsoft Power Apps as a "code app" on the owner's own new test Microsoft 365 account, so he can test Microsoft's sign-in, his iPhone and the Power Apps player himself.

Read first, whole: the plan; `raptor-port/docs/superpowers/specs/2026-11-19-power-apps-code-apps-research.md` (the platform research the plan rests on). Then as needed: `raptor-port/docs/superpowers/plans/2026-10-31-m365-move-plan.md` (points 6, 25, 31 and §Platform flags), `OUTSTANDING.md` items [M365-HOSTING-TRIAL], [DB-LIMITS-TEST], [CODE-APPS-RESEARCH], the general rulings `.claude/rules/decisions/how-we-work.md` (§The platform and the database, §Models and readers) and `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database, the owner's rulings' full rows by `grep -h '^| D1532 |' .claude/decisions-full/*.md` (also D3076, D3190, D1749, D1753, D223, D1625, D1411, D2441, D1551), and the app code the plan would touch: `raptor-port/src/state/accounts.ts`, `raptor-port/src/ui/Login.tsx`, `raptor-port/src/ui/pagedownload.ts`, `raptor-port/src/ui/DocViewer.tsx`, `raptor-port/src/ui/export.ts`, `raptor-port/vite.config.ts`, `raptor-port/package.json`, `raptor-port/src/storage/`. Microsoft's own pages (learn.microsoft.com, the npm registry, github.com/microsoft/PowerAppsCodeApps) may be read if you can reach them; say which claims you checked there and which you could not.

Ask WHAT IS MISSING OR WRONG, not whether the plan is well written:
1. Will each step work as written on the platform as it stands (Dec 2026)? A wrong command, a missing prerequisite in his setup (licences, environment type, capacity, admin roles, the code-apps switch), a step in the wrong order.
2. Will the normal build (the one deployed to Vercel today and used by every test) really stay unchanged? What could leak from the Power Apps build into it?
3. Sign-in: is the mapping of a Microsoft account to a demo account safe and sound for a trial — who could get in, as whom, and what happens when the player does not answer? Anything that would let a person act as someone else.
4. What inside the player would break that the plan does not name (beyond the three named blocked things) — storage, downloads, new windows, keyboard, drag, fonts, the app's own reload paths, timers, anything in the code you can point to by file.
5. Privacy: anything that would put the owner's environment ids, tenant names, account names or passwords into the public repository or a log.
6. What the plan should check or report that it does not.

Not a finding: problems that live only in demo data already stored (the whole store is demo data, cleared before the database step); wording or style of the plan; anything about the later database step except where this trial's choices would make it harder.

For every finding give: the claim, the concrete failure (what goes wrong, when), its cause (a file and place, or the Microsoft page that says so), and the fix to write into the plan, step by step. Rank them: HIGH (the trial fails or leaks or lets someone in wrongly), MEDIUM (a part of the trial gives a wrong answer), LOW. Mark each claim CHECKED (you read the code or Microsoft's page) or INFERENCE.

Your whole report is your final answer, then stop.
