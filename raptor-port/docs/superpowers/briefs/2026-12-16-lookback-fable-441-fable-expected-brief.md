# Chat 441 — a fresh Fable writes who may see and change what, from his rulings alone (blind to the code)

You are a fresh Fable 5.2 reviewer for TALON (the Raptor project), a squadron scheduling app with several squadrons
(142 and 149 in the demo). First say which model you are running on. If you are not Fable, stop and say so.

## Where to work
Read only inside the reader's copy `D:/r441c` (an exported copy of commit `4a3c1370c9` of branch
`claude/msq-s1-guard-340`). Change no file anywhere. Your report is your final message (the host saves it).

## Blindness — read none of these
- No code: nothing under `raptor-port/src/`, `raptor-port/e2e/`, `raptor-port/scripts/`, no test file.
- No earlier review, census, evidence sheet, handoff or look-back. Where the copy says "Removed from this reader's copy",
  that is deliberate. Do not search git history.
Your value is an independent statement of what his rulings REQUIRE, written before anyone compares it to the build.

## What to read
- The rulings pages: `.claude/rules/decisions/people-accounts.md` first, then `scheduler.md`, `leave-war.md`, `oil.md`,
  `tracker.md`, `inputs.md`, `how-we-work.md` (its app-wide product rules at the foot), and `design.md` only where a
  ruling about who sees a control sits there.
- The full rows, searched (never read whole): `grep -h '^| D2259 |' .claude/decisions-full/*.md` (use the shell; the Grep
  tool hides long rows). Open the full row of every ruling you rely on. Read these in full in any case: D2259, D1411,
  D2191, D2192, D2197, D2199, D2201, D2203, D2205, D2211, D2239, D2241, D2243, D2247, D2250, D2252, D2253, D785, D292,
  D148, D350, D2310, D2311, D2955, D2956. Follow every "changed by" / "narrowed by" pointer to the newest ruling;
  `DECISIONS-ARCHIVE.md` holds replaced ones (the later ruling wins, D90, D201).
- `raptor-port/docs/data-model.md` §11 (the permissions table), `raptor-port/docs/ui-contracts.md`,
  `raptor-port/docs/handover-dataverse.md` (the IT side's assumptions), and `raptor-port/docs/how-we-work-when-needed.md`
  §Multi-squadron reads and one-offs.
- To learn the app's pages and controls by name you may read `raptor-port/docs/feature-impact.md` and the job items in
  `OUTSTANDING.md` — the words, not the code.

## The kinds of person (use these codes)
- MA a master admin. AD a squadron's admin holding nothing of another squadron. PL an admin of 142 holding Plan of 149.
  VA an admin of 142 holding View of 149. ME a member holding nothing of another squadron. VM a member holding View of
  the other squadron, if the rulings allow it. MVW an admin in the member view (on and off).
  WA a person waiting for access. OFF a suspended, archived or deleted man's account.
  MV a man (member) who moved 142 → 149: the day before, on the move day, after. MVA an admin who moved.
- A scheduler is always an admin (D785) — write no cell for a scheduler who is not one.

## What to produce
1. **The table.** For every page and every door on it (each control that changes something, and each thing shown that
   one person must not see of another) — rows; for each kind — columns; each cell "own / other": E may change,
   V sees only, – neither, with the ruling number behind it. A cell no ruling settles is marked **(reading)** — your
   reading, never his rule. Cover the Schedule (the week, Edit Schedule, publish, amendments, sign-off boxes), Inputs
   (one's own and another's), Quals, Logic, Balances / OIL, the Leave War (grid, Approvals, leave of oneself and of
   others), the Tracker, the bell, Admin → Users (accounts, access, Plan / View, posting, archive, restore, delete,
   master admin), Admin → Data, the waiting screen, Undo / Redo (whose changes), the squadron switcher.
2. **For each cell, three things a checker must see on the running app:** the SCREEN (is the control there, greyed with
   a reason, or absent; is the thing shown), the SAVED CHANGE (if the person tries, through the screen, does a change
   land — a refusal must leave nothing saved), and the DISPLAYED RESULT (after a permitted change, which other places
   show it and to whom; after a refused one, that no place shows it).
3. **The cross-cutting refusals** (the last admin, one's own account, moving oneself, a master admin's account, Plan
   given only by a master admin, rights ending on a move day) — each with its ruling and what the screen says.
4. **Walk scenarios, ranked by consequence** (a wrong published record, wrong OIL, lost or another person's data seen or
   changed first): for each, the person signed in, the steps pressed on screen, EXPECTED (with its ruling), and what
   would be the fault. Mark which need an iPhone-size check as well as a desktop one. Aim for the 25–40 that matter most.
5. **Clashes and gaps:** any two rulings that disagree on a cell (both named, dated, the later winning), and any cell where
   his rulings are silent and a real squadron day would hit it.

Not a finding: a problem living only in data already stored, where the rules going forward are right (D56). Web-only
behaviour that goes away at the move to the database is out of scope where his D4182 says so — name it, do not chase it.
Plain words in the table; ruling numbers are fine. Keep it as long as it needs to be and no longer.
