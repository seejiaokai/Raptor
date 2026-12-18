# Blind code read: [PC-PLACES] step 4 — booked places on the owner's PC (the ownership redesign)

You are one of two blind readers of the finished build. Another reader reads the same code with the same brief; you
will not see each other's reports. Read only — change no file in the copy.

**This is an exported read copy** of commit 5f9796376 of branch claude/pc-places-book-391 (pull request 978, not
live), in `D:/raptor-work/407/rc` — a repo with one commit; the branch's handoff block is taken out of it. Read only
inside this copy. Do not open `D:/raptor-work/3*` or `D:/raptor-work/39*` (other readers' and the builder's notes).
If a handoff block is pasted into you after a compaction of your own, do not read it, and say so in your report.

## What the build is

The owner's one Windows PC is shared by several AI chats at once. Until now one "checks lock" let one heavy job run at a
time. This build replaces it with **booked places**: heavy test runs keep the PC to themselves (GitHub first); walks
(scripted real-browser runs) book counted browser places with room held back; light jobs (a build, one unit test file,
an install) are counted and never queue behind a walk; work needing nothing is never held or counted. After six read
rounds kept finding ownership faults, a planner redesigned who owns a booking. The plan, as built:

- `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` — read it whole: part A (the ownership
  model A1, the faults A2, keep/drop A3, the hand hold A4, build order A5, risks A6), C (every earlier finding), D (the
  test list) and **§E (amendments made during the build — the plan as built)**.
- The changes since the starting commit: `BUILD-DIFF-ae822ec20-to-5f9796376.diff` at the copy's top (code and tests;
  documents left out). Read the changed files **whole** too, not only the diff: `raptor-port/scripts/pc-places.mjs`,
  `raptor-port/scripts/gatelock.mjs`, `raptor-port/scripts/pc-browser.mjs`, `raptor-port/scripts/pc-record.mjs`,
  `raptor-port/scripts/handpass/walk-late.mjs`, `.claude/hooks/push-guard.mjs`, and their tests
  (`raptor-port/scripts/pc-fixes.test.mjs`, `raptor-port/src/testing/gatelock-*.test.ts`, `pc-record.test.ts`,
  `.claude/hooks/push-guard.test.mjs`).
- How chats are told to use it: `raptor-port/docs/shipping-steps.md` §The checks; `.claude/rules/shipping.md` §The
  checks; `AGENTS.md` (the heavy-checks line); `raptor-port/docs/gates-and-deploy.md` (the traps under §Now).

## The rulings it rests on

Read each one's full row before judging (`grep -h '^| D4030 |' .claude/decisions-full/*.md`, and the same for
D228, D3993, D3994, D4000, D4020, D4021, D4032). In short (the rows win where they differ):
- D3994 / D4000: heavy test runs exclusive and GitHub first; walks book counted browser places, room held back; light
  jobs counted, never queued behind a walk; work needing nothing never held; the figures are the agents' call.
- D4032: once booked places are live, no chat takes the checks lock by hand; to keep the PC from the first heavy
  check to the last, a chat gives the checks as one command; the merge lock is unchanged.
- D4020, D4021: the changeover gap (an older branch's heavy run could overlap a walk) and the uncounted-browser gap
  (a browser started outside the usual routes may go uncounted) are known limits, stated to chats.
- D3993: a finished desktop walk script goes to GitHub's Windows machines when the PC will not be free in about 2½
  minutes or the wait is unknown.

Open readings on these rulings (`npm run readings`) — rule each **supported / contradicted / the owner's to decide**,
never treat one as part of the promise: the "agent's readings" named in the full rows of D4016, D4018, D4030, D4031,
D4032 and D4081 (read the rows). The host's reading, not a ruling: a walk owns its places for its whole life, given
back once by its script, and heavy work runs only through its launcher (`exec` / `run`).

## How to read — use this wording

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
> qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
> actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item,
> state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
> scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
> least-shared or most specialised surface.

Here the "objects" are bookings, places, holders, the lock and its owner file, the shared record, child processes and
process groups; the "doors" are every way work reaches the PC — `exec`, `run`, the walk launcher, the preload that
counts direct browser launches, `port`, the guard, a crash, Ctrl-C, a closed terminal, a killed parent, Windows and
Linux; the "orders" are two chats arriving together, a walk and a heavy run racing, a crash mid-booking, a stale
record, a reused process number.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
> **Do not report a problem whose harm exists only in data already stored when the code is already correct going
> forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
> NEW data, report it: that is a real finding and this exclusion does not touch it.

(Here "stored data" includes a booking record or lock file left by an older version of these scripts.)

## What to hand back

- **Each finding the moment you confirm it**, in your output — not only at the end — so a stopped run keeps it.
- A finding is: the concrete failure (setup, action, what happens, what should happen), its cause (file and the lines
  that cause it), and **exact, step-by-step fix instructions**. A worry with no concrete failure is not a finding; put
  it under "looked at, not raised" with why.
- Severity: critical (heavy work shares the PC with counted work, or work stalls for every chat), high, medium, low.
- **Explicit negatives:** list each area you checked and found nothing in ("I checked X and found nothing").
- What is missing as well as what is wrong: a door with no booking, a test the plan's list D promised and the file
  does not hold, an ending with no release.
- **Tests:** do not add or change any file. Where a test would prove a finding, give its exact code and the command to
  run it; the host runs every such case before believing the finding.
- A tidiness note at the end: three questions of the changed lines — is anything duplicated that should be one, is
  anything left that nothing uses, is any name misleading — filed, not fixed. No size number.
- Head your report: "Read an exported copy of 5f9796376", your model, and the time you took.
