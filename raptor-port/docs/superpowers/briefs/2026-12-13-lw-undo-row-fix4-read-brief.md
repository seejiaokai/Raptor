# Brief — a narrow blind read of fix round 4: the Leave War's Undo row landing (chat 376, 13 Dec 26)

You are a fresh, blind reader; you see no other reader's report. Read the FIX and the FINDINGS it closes — nothing
wider. Your report goes in your final message.

## What to read

- Repo `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6` (use `git -C`; never `cd ..` from it), branch
  `claude/msq-s1-guard-340`.
- The fix: `git diff ae65de20f 1a477df46 -- raptor-port/src raptor-port/e2e raptor-port/probes` (the commits between
  also hold notes — ignore them).
- The findings round 4 closes (from the blind reads of rounds 2–3, saved in
  `raptor-port/docs/superpowers/briefs/2026-12-13-lw-undo-row-fix23-read-*.md`):
  - **L1** — the Undo's OLDER period switch (`state/undo-wire.ts loadContext`, every step naming its war: a bid, a
    holiday, an event) still changed the period under an open Leave War form holding typed work (Required kept July's
    figures over the other year; a bid window lost its words) and under Balances / Approvals. Round 4 gives it the
    protection rounds 2–3 gave `snapView`'s switch (no switch while such a form holds work, nor under those pages).
  - **F4** — `probes/perf-port.cjs` signed in with a fixed 0.9 s wait; it now waits for the signed-in week.
  - Already known and NOT a finding here: an Undo whose change is in another period, with a form holding work, now
    happens off screen with only "Undid: …" said (parked for his call); a weekday rule wholly off screen asks nothing.
- The rule (his words, `grep -h '^| D672 |\|^| D670 |\|^| D3413 |' .claude/decisions-full/*.md`): Undo and Redo leave
  the screen where it is when what they change is in view, and move only when it is out of view; a row is in view only
  when wholly on screen; no press loses typed work in an open form without asking first (the guard rail).

## The questions

1. Does each of L1 and F4 close — for its case and its neighbours (both sizes, Undo and Redo, a step from another
   page, each kind of war form)? Do the tests added fail without their fix?
2. Did these rounds break anything rounds 1 or earlier got right: X1–X7 (the note, the phone's day panel, the true
   edges, one pass for day and man, the step's own period brought forward when nothing stands in the way, a day's class
   and an absence asking their day, the search ending on a fold)? Does R4's "leave the period alone" now leave a
   change undone out of view with nothing said, where it used to be shown?
3. The probes: did any change loosen what a check proves, or only when it starts?

## What is NOT a finding

Data already stored only, with the code correct going forward (his D56); a scheduler who is not an admin (his D785);
X8–X11, several days' classes landing on the earliest day (filed apart); style — at most one line at the end.

## How to report

Each finding: what a person does (page, size — desktop 1536 at 125% or phone 402 — steps), what the screen does, what
the rule says, the cause (file and function), the fix, and a failing test (a unit test run with `npx vitest run <file>`
from `raptor-port/`, kept outside the repo or written into your report). Change no repo file. No browser test, no full
suite. Rank them; "none" if none.
