# Chat 441 — Fable seat: the code read against my own table

**Seat and model:** fable, on Fable 5.2 (claude-fable-5-2).

**Result in one line:** the screens' guards match my table for every kind of sign-in I could press; I have two failing tests, and neither is a hole — one ruling is still unbuilt (and reachable only through code), and one screen offers buttons that each refuse.

**How I read:** this was a behaviour read more than a line read. I drove the real app in the test world (`test-support/msq-world.ts`, three squadrons) as each kind of sign-in and compared what each screen offered with my table. I read the screen-side questions in `state/perms.ts` (lines 196–710) whole, and followed the trail into `ui/Shell.tsx`, `ui/AdminPage.tsx`, `ui/HelpPage.tsx`, `ui/inputedit.tsx` (the two Admin → Data sweeps), `engine/editlog.ts`, `engine/publish.ts` (`signPeople`), `state/accounts.ts` (`sessionFor`, `adminNow`, `adminsOf`), `state/units-model.ts` (`adminRoleHolds`) and `state/store.ts` (the landings, the midnight re-entry, the view switch). Everything is in `D:/r441c/raptor-port/src/zz-scratch-fable/`.

---

## Findings (each run red)

### F1 — Leave across a move: the new squadron's admin is still refused (ruling not built)

- **Kind of person:** the new squadron's own admin (Kestrel, 149), after a man moved 142 → 149.
- **Depends on the move, which is reached only through the code** (`state/units.ts setHome`); no screen moves a man yet.
- **Screen and steps:** 149's Inputs list on the move day. Ranger has leave 14–17 Jul and is 149's from Thu 16 Jul. Kestrel presses Delete on that leave.
- **What happens:** refused, nothing changed.
- **What the rulings say:** D2847 (27 Nov 26, narrowing D2261) — such leave is changed or taken off by him, the new squadron's admins or a master admin; the old squadron's admin no longer.
- **Cause:** the who-rule still asks for an admin of every squadron the input spans (`state/perms.ts inputWhoProblem`, through `ui/inputedit.tsx removeInput`). A project test, `ui/msq-fix2-delete-across-move.test.ts`, still pins the older words "Only Ranger or an admin of both 142 and 149…". `data-model.md` §11 says the same older rule.
- **Fix:** at the Transfer build ([XFER], where D2847's row files it): judge an input across a move by the man's squadron today, not by every squadron it spans. Reword that refusal and its pinning test, and correct §11's line.
- **Failing test:** `f1-leave-across-move.test.ts` — "Thu 16 Jul, Ranger now 149's: Kestrel (149's own admin) takes his leave 14–17 Jul off". Fails: the delete returns refused.
- **Weight:** known and filed, not a new hole. It matters because a table drawn from §11 or from the pinned test would pass a cell his newest ruling fails.

### F2 — A master admin's row offers live buttons to an admin who may not use them (design note; nothing is saved)

- **Kind of person:** a squadron admin who is not a master admin (Hunter, 142).
- **Screen and steps:** Admin → Users on 142, open Saber's row.
- **What happens:**
  - The Role box is greyed, with no line saying why.
  - The sign-in box, Save, Suspend, Archive and Delete are live.
  - Suspend, Archive and a changed sign-in each answer "Only a master admin can do that".
  - Delete arms its tap-twice question first, and only the second tap says "Saber is a master admin, so he can't be deleted".
  - I pressed all four; the account and the person were unchanged after each.
- **What the rulings say:** D2205 — only a master admin changes a master admin's account. No ruling says these must be greyed, so this is my challenge to the design, not a broken rule. For the like case (a 149 admin's sign-in, D2998) he chose the greyed box with its line over "refused only at Save with nothing on screen".
- **Cause:** the opened row in `ui/UsersPanel.tsx` greys Role for a master admin's row but leaves the rest to the doors (`accounts.ts masterChangeProblem`, `masterDeleteProblem`).
- **Fix:** grey the sign-in box, Suspend, Archive and Delete on a master admin's row for anyone who is not one, under one line ("Only a master admin can change a master admin's account."). New words he will see, so drawn for him first (D1625).
- **Failing test:** `f2-master-row-offers.test.tsx` — "Hunter on Saber's row: the controls he may not use are not offered live". Fails: all four controls are live.

---

## What I checked and found right (no finding)

These are the cells of my table I pressed; the probe files are kept beside the tests.

**Every page by every kind** (`probe3`): Inputs, Quals, Logic, Leave War, Tracker, Admin, Help, Edit Schedule and View-only Sched, as ten sign-in states:
- a master admin on 142 and on 149;
- a Plan holder on 142 and on 149, and in the member view on each;
- an admin holding View;
- a plain admin of 149;
- a member holding View;
- a plain member.

Each landed where my table says and was offered the admin controls only where it should:
- A View holder forced onto any other page of 149 is brought back to his own squadron or to its View-only Sched.
- A Plan holder in the member view on 149 gets View-only Sched and Help only.
- A member forced onto Admin gets the plain denial.
- A member forced onto Edit Schedule stays on the page with no edit controls — the case his D1658 accepts.

**A View holder on 149's View-only Sched** (`probe2`): an admin with View and a member with View see exactly what 149's own member sees, plus the squadron button. No Edit Schedule, no Admin.

**An admin whose own move lands at midnight with the app open** (`probe1`; the move reached through code): from 00:00 he is a member of 149, the Admin page denies him, and the Leave War holds him as a member.

**Rights that must not come back** (`probe4`):
- a View holder archived then restored — View gone for good;
- a Plan holder made a member then an admin again — Plan not back;
- made a master admin then unmade — Plan not back;
- suspended then enabled — Plan kept.

All as D2311, D2250, D2808 and D2203 say.

**Admin → Users rows** (`probe5`, `probe7`):
- A Plan holder on 149:
  - on a 149 admin's row, the sign-in box is greyed with the D2998 line;
  - on a member's row, "Admin" is greyed with the D2806 line;
  - a member's Plan reads "Plan is for admins only.";
  - 150's lines read "Only an admin of 150 can give access to 150.".
- His own row is shut on both pages.
- A plain 149 admin sees a 142 man as the short row with only the 149 access line.
- The Plan line carries D3097's words.

**Admin → Squadrons, Squadron config, Data** (`probe8`): "+ New squadron" shows for the master admin only; another squadron's row is greyed for one who is not its admin.

**Read in the code, not pressed:**
- Help's line now reads "Only the master admins see your report." — the D959 / D3329 clash in my table is already closed in the build.
- The sign-off boxes follow D2243 and D2245.
- "Clear edit history…" sweeps only the squadron in view's lines — the build's answer to my gap G3.
- Insights follows the squadron picked, and a mission role is chosen only on Edit Schedule by its admin.
- Sign-in gives an admin who moved the member role.

---

## Not proved

- **"Clear old clutter…" clears only the squadron in view.** I read that it works on the calendar pucks and day notes in memory, but did not check that those are one squadron's. Not pressed.
- **Whether a View holder should see 149's Insights and 149's change history.** The build shows both (they follow the pick). My table marked these as readings; no ruling forbids it, so there is nothing to make red. His call.
- **A right ended on another device.** This would survive the database move, but it cannot be shown in this one-browser build. Named, not chased (D4182).
- **Table gaps G1 and G2** — a Plan holder removing 149's admins down to the last, and a lone master admin whom nobody can change. Design questions with no ruling to fail against; not tested.

---

## What I did not read

- The commit gate's body (`state/perms.ts` from line 710 on) and `src/command/`.
- `ui/UsersPanel.tsx`, `UserAccess.tsx`, `AccessScreen.tsx`, `SquadronsPanel.tsx`, `QualsPage.tsx`, `InputsPage.tsx` line by line — I judged them by what they drew and did.
- `state/quals-write.ts`, `people-settings-commit.ts`, `person-delete.ts`, `units.ts` beyond searches.
- The Leave War's store, sync and screens; the bell (`state/notices.ts`) beyond two lines; Undo (`src/undo/`, `state/undo-wire.ts`); the Tracker beyond its flex guard.

Other limits:
- I did not press a waiting person's screen, a suspended sign-in, the bell's contents per kind, any Undo row of my table, the Leave War's member controls, or the phone layout.
- The move scenarios other than the two above were not run.
- Refusals leaving nothing saved were checked only where I pressed (F2's four presses and the rows above), not across the table.

Run note: I ran single test files only (`npx vitest run <file>`); no install, no build, no browser test. The scratch folder also holds `out.ts`, `run.sh`, `probe.log` and `last.txt` — helpers, safe to delete.
