# Brief — a narrow blind read of fix rounds 2 and 3: the Leave War's Undo row landing (chat 376, 13 Dec 26)

You are a fresh, blind reader; you see no other reader's report. Read the FIX and the FINDINGS it closes — nothing
wider. Your report goes in your final message.

## What to read

- Repo `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6` (use `git -C`; never `cd ..` from it), branch
  `claude/msq-s1-guard-340`.
- The fix: `git diff 1299c61f2 ae65de20f -- raptor-port/src raptor-port/e2e raptor-port/probes` (the commits between
  also hold notes — ignore them).
- The findings these rounds close (from the blind reads of round 1, saved in
  `raptor-port/docs/superpowers/briefs/2026-12-13-lw-undo-row-fix-read-*.md`):
  - **R1** — a weekday's rule ("every Thursday is night from 5 Nov"), undone or redone on the Leave War, jumped the grid
    to the rule's first day and could switch the period, though its days were in view.
  - **R2** — round 1's period switch fired while Balances or Approvals stood in the grid's place.
  - **R3** — desktop: a day panel at the screen's foot counted as the foot for every row, so a row wholly on screen
    beside it moved.
  - **R4** — round 1's new period switch was not on the guard rail's roll; a Leave War form that stays open across an
    Undo (the Required panel, a bid window, a day list…) lost or mislaid typed work when the period switched under it.
    The fix leaves the period alone while such a form holds work.
  - **P13** — the adapted probes drove the app while the batch's held sign-in (his D3951) was still finishing; they now
    wait for the signed-in week.
- The rule (his words, `grep -h '^| D672 |\|^| D670 |\|^| D3413 |' .claude/decisions-full/*.md`): Undo and Redo leave
  the screen where it is when what they change is in view, and move only when it is out of view; a row is in view only
  when wholly on screen; no press loses typed work in an open form without asking first (the guard rail).

## The questions

1. Does each of R1–R4 and P13 close — for its case and its neighbours (both sizes, Undo and Redo, a step from another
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
