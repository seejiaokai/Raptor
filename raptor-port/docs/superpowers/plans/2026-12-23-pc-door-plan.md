# [PC-DOOR] The PC's one door: the design and the build plan (D4430, 23 Dec 26)

**NOT TO BE BUILT as it stands (23 Dec 26):** two blind readers found two parts wrong; a fresh Fable is redesigning it (D4340).

**Goal:** nothing holds his whole PC that GitHub can run, nothing waits on it for long, nothing dead or stuck blocks it, and what happened is on record. His words, the six fixes and the night's figures: `../briefs/2026-12-23-pc-door-his-words.md`. The jam's notes: `../briefs/2026-12-23-pc-places-browser-jam.md`.

**Risk: high** (the guard and the booking code every chat runs through; a wrong refusal stops everyone, a wrong release gives false test failures). No app code, nothing on screen, so no walk of the app; the PC check in step 7 is this job's walk.

**What stays:** which work goes where (D4370, D3993, D3994); one command for several checks (D4032); small jobs wait while a heavy check queues (D4186); a walk's wait while another chat updates the record, up to two hours (D4188); the merge lock, wholly; every accepted very rare problem of [PC-PLACES] step 4 (D4187, D4223, D4234, D4236).

## Today, checked in the code

- The guard (`.claude/hooks/push-guard.mjs`) reads each command. A heavy one is refused and told: run `gatelock.mjs exec`. GitHub is named only when another chat holds the PC. Anything through `gatelock.mjs` is let through.
- `exec` takes the lock for any command, waits up to 2 hours for it, then up to 2 hours more for browsers and small jobs to finish ("drain"), holding the lock all along.
- Without hooks (Codex), `vitest` with several files and `playwright` with several specs take the lock themselves (`startHeavy`).
- A small job waits for ever behind a live heavy check. The guard refuses it at once, so chats wrote their own wait loops (about 20 last night).
- A booking is dropped 15 minutes after its last refresh, even when its program is provably gone.
- Under `node --test` a browser waits for a place inside the test's own time limit.
- The lock's history has kind, length and end. Not who, not the wait, not a failed run; the length includes the drain.

## The design

### 1. Sorting (`raptor-port/scripts/pc-sort.mjs`, new, no dependencies)

`sortCommand(words | text, cwd)` answers `{ sort, files, send }`:

| sort | what | on the PC |
|---|---|---|
| `light` | one unit test file; `npm run build` alone | runs at once as a small job, no lock |
| `units` | several unit test files under `src/`; also a shell script one level deep whose only checks are those | refused; the filled-in `tests-send.mjs` command |
| `suite` | the full unit suite, all browser tests, the gate set (`run`), Tracker smoke, speed check, probes, the document check's self-test | refused; "push: the pull request's run does it" |
| `other` | several browser specs, `node --test` files, any other script or a mix | needs `--why` |

It reads only plain shapes: an optional `cd X &&`, settings before the command, one command, a redirect. Two commands joined, a pipe or anything it cannot read is `other`, never a guess. The guard's own reading of a command (`needAt`, `files`, `opensBrowser`) stays in the guard; the shared pieces (`files`, `VALUED`, `opensBrowser`) move here whole and the guard imports them.

### 2. The reasons (`exec … --why <reason>`)

| reason | meaning | accepted for |
|---|---|---|
| `private` | needs files or a sign-in only this PC has | `other`; `units` only when a named file is ignored by git or outside the checkout |
| `windows` | tests how Windows itself behaves | all |
| `timing` | measures speed | all |
| `no-route` | GitHub has no way to run this kind yet | `other` only |
| `github-failed` | sent, and came back NO RESULT or could not be sent | all |

No reason, or one not accepted: exit 2, nothing run, no lock taken, the message naming what to do. `run` takes `--why` the same way. `startHeavy` reads the reason from `RAPTOR_PC_WHY` and refuses without one, so Codex meets the same door; inside a hold (`RAPTOR_GATE_HOLDER`) nothing is asked.

A `light` command given to `exec` runs straight away without the lock; its own process books its small-job place as it does today. That makes `exec` the one bounded way to wait for a small job too (3).

### 3. Waiting: 5 minutes, all of it

- `take` for the checks lock: one deadline, 5 minutes from the ask, for the lock and the drain together. Past it the lock is given back if held, exit 75, and the message names who holds the PC or which bookings it waited for, when it should be free if known, and where else the work goes (`ELSEWHERE`, by sort). The merge lock keeps its own wait.
- A small job (`light`) and a walk's or browser test's wait for a place: 5 minutes, then the same kind of message. A build no longer falls through to "uncounted" on this error, only on an unreadable record as today. A wait on a busy record keeps D4188's two hours and does not count toward the 5 minutes.
- The guard refuses a loop (`for`, `while`, `until`) that asks `gatelock.mjs status` or runs `gatelock.mjs exec` with a sleep between: "exec waits by itself, up to 5 minutes. After that do other work and ask again."
- `PC_WAIT_MS` sets the limit for tests only.

### 4. Nothing dead or stuck blocks the PC

- **Dead:** each booking already names its process. When that process is gone (`ESRCH`, nothing weaker), the booking is marked with the time that was first seen and dropped 60 seconds later: time for a browser whose pipe has closed to exit. A booking left on purpose because a browser's shutdown could not be confirmed is marked `uncertain` and keeps its 15 minutes (the ownership plan's rule, D4030).
- **Late browser:** under `node --test`, a file that opens a browser (`opensBrowser`, or `WALK_BROWSERS` set) books its place in the preload, before its first test starts. A file not recognised makes one try at launch and otherwise fails at once with a plain error naming `WALK_BROWSERS=1`. No browser is ever opened after a wait inside a test.
- **Hung:** a `node --test` booking older than 20 minutes closes its browsers, returns its places and ends the file as failed.
- **Said:** `status` shows how long the hold has really lasted, whether it is waiting, and for which bookings (branch, kind, age).

### 5. The record

- `asks.jsonl` beside the PC's record, one line per ask through `exec`, `run` and `startHeavy`: asked, started, ended, waited for the lock, drained, ran; outcome (`ran`, `light`, `sent-away`, `gave-up`); sort, reason, what, branch, session, exit code. Written in one append; a failed write warns and never stops a check. Nothing in it but command lines, on his PC only.
- `gatelock.mjs report [--since <time>] [--json]`: the last 12 hours by default. Who used the PC and for how long, who waited and for how long, how many were sent away, what stayed for each reason, the longest holds. Plain words, no ids.
- `report --morning`: the first caller of the day gets it, the rest get "already given by <branch>".
- The hand-over from drain to run writes `running:` in the owner file, and the history counts from it, so the expected finish is a run's length, not its wait.

### 6. The words chats read

The guard's refusal of a heavy command says, in this order: the GitHub command when there is one, then `exec … --why <reason>` with the list. `shipping-steps.md` §The checks, `shipping.md` §The checks, `gates-and-deploy.md`, `file-map.md`, and the overnight guide's morning report (one line: the first chat gives him the PC summary).

## The build, in order (each fault first shown by a failing test)

1. `pc-sort.mjs` and its tests; the guard imports the shared pieces, its own tests unchanged and green.
2. `exec` and `run` sort and ask for a reason; `startHeavy` too; the guard's words. **Review after this step: yes** (everything rests on the sorting).
3. The 5-minute limit, small jobs and places; the loop refusal.
4. Dead, late and hung bookings; `status`.
5. The record, `report`, `running:`.
6. The guides (two readers of their own changes, D3468).
7. **The PC check**, on his PC, one at a time, in disposable locks except the last: a small job through `exec` beside another; a group refused with a command that then passes on GitHub; a wait that ends at 5 minutes; a killed test's place back in about a minute; the 23 Dec jam replayed (a 72-second wait, a 12-second test limit); a report from the night's shape.

Tests: `scripts/pc-sort.test.mjs` (added to the workflow's line and to the test that holds that line), `scripts/pc-fixes.test.mjs`, `.claude/hooks/push-guard.test.mjs`, `src/testing/gatelock-*.test.ts`. An existing test that expects two hours, or `exec` without a reason, changes only by D4430, each listed in the closing report (D4303).

## Changeover

A chat has the new door only once it brings `main` in. Until then its old `exec` takes the lock as today and still waits its turn; the new code reads old locks and old bookings (no `uncertain`, no `running:`) as now. Every running chat is told when this is live (D4401).

## Not in this job

Sending one browser test, or `node --test` files, to GitHub (fix 4: the backlog item from chat 536); a limit on how long one hold may last (the record will show whether it is needed); GitHub's own queue.
