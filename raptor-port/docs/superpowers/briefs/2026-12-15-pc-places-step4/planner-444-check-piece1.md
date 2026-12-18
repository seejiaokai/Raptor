# [PC-PLACES] step 4 — the planner's check of piece 1 (a fresh Fable, chat 444, 16 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/444/planner-check-p1.md.

Model: Fable 5.2 (claude-fable-5-2). Time taken: about 6 minutes.

# Verdict: GO — piece 2 may start

Piece 1 is built as §4 of the planner's rewrite says. All five new tests fail on the launcher as it was and pass on the changed one. No existing test was touched. I found no real fault in the piece's own lines. One thing is still unproved: the three vitest files (see Counts).

## 1. The numbered steps of piece 1 (`raptor-port/scripts/gatelock.mjs`)

| Step | Built as written? | Note |
|---|---|---|
| 1. Module-level `stopping`, `ended`, the heartbeat's stop | Yes | One line: `let stopping = false, ended = false, stopBeat`. Both `run` and `exec` now set the shared `stopBeat`. |
| 2. `startProtected(start)`, internal, for `runOne` and `exec` only | Yes | Not exported; the only two callers are `runOne` and `exec`. Refuses when stopping; writes "starting" and refuses if that fails; starts, writes the number, stops the tree if the number cannot be written. A stand-in child with no number still counts as recorded. The old `protect` helper is gone, folded in. |
| 3. `runOne` checks `stopping` before opening its log; `runAll` breaks before each gate | Yes | Both present, in that order. |
| 4. `endHold(passed, note)` | Yes | Runs once. Success is recorded only on `passed && !stopping`, inside `endHold`. The release sits in `try/catch`. All three lines match the plan's wording: released (today's exact line, `exec` only), "not released … — check: node scripts/gatelock.mjs status", and "release could not be confirmed (<reason>) — check status". The command's own result is kept. |
| 5. `exec` and `run`: `process.exitCode = stopping ? 130 : code` after `endHold` | Yes | Both. `run` gained a small local `code` variable to do it. |
| 6. The interrupt handler | Yes | Everything after the "already stopping" guard is inside `try { … } finally { process.exit(130) }`. `closed` is true at once for no number or an ended command, else set from the `close` event. Then `stopTree`, then a poll against `performance.now()` for up to 2 seconds with 25 ms sleeps. Not closed: prints "gatelock: the command did not stop; keeping the lock" and does not release. Closed: `endHold(false)`. |
| 7. `stopTree` acts only when exit code and signal code are both null | Yes | `p?.pid && p.exitCode === null && p.signalCode === null`. |
| 8. Header lines for `run` and `exec` | Yes | Both now say "release once the command has ended" and "An interrupt releases only when the command is confirmed stopped." |

Three small differences, none of which matters:
- When the command's number cannot be written, `run` now also prints "could not record the heavy command; stopping it" (before, only `exec` did). This follows from sharing one start.
- If a start were refused because an interrupt is in progress, the message would be the existing "could not protect the heavy command; nothing ran". I traced both routes and this cannot be reached in practice: `run` breaks out of its loop first, and for `exec` the handler exits at once when no command is live.
- `run`, when its release is refused, prints "gatelock: not released — check: …" with no exit code in it, because `run` has no single command code. Before, it printed nothing.

## 2. The failing tests to add (`raptor-port/scripts/pc-fixes.test.mjs`, 148 lines added, none removed)

I exported the commit before the change to a scratch folder under `D:/raptor-work/444/pc1/`, put the new test file beside it and ran the five by name. No stash, no branch switch; the scratch copy is deleted.

| Test | Present, tests what §4 says | On the old launcher | On the changed launcher |
|---|---|---|---|
| `Blind 2 interrupt must not start another gate` | Yes, byte-identical to the proved original (with its `blindLauncher` helper) | Fails: started 2 gates, expected 1 | Passes |
| `Blind 9 never announce an unconfirmed release` | Yes, byte-identical | Fails: printed "gatelock: released (the command exited 0)" with the lock still there | Passes |
| `READ 2 an interrupt whose tree kill takes over half a second still releases` | Yes, byte-identical | Fails: "the command did not stop; keeping the lock" though it had stopped | Passes |
| `Launcher interrupt during exec keeps exit 130 even when the command exits zero` (new) | Yes: exit 130, lock gone, no history entry | Fails: a success was written to the history | Passes |
| `Launcher keeps the command result when final lock removal throws` (new) | Yes: lock removal patched to EPERM; asserts exit 7, no "gatelock: released", the "could not be confirmed (removal refused) — check status" line | Fails: exit 1 instead of 7 | Passes |

A note on the fourth test, not a fault: it delivers the interrupt just before the launcher hears the command's zero exit, by a stand-in, so it does not depend on timing. On the old code only its history check fails; exit 130 and the lock being gone held before too. That is the fault the plan names (an interrupted run counted as a success).

## 3. Must stay green, and the counts

- `node --test scripts/pc-fixes.test.mjs` (from `raptor-port/`): **274 of 276 pass.** The two failures are the expected port ones and nothing else: `P3 C10a a child asking for a preview with no build is refused and no browser opens` and `R5 3 shared child requests a usable preview from a direct owner`. Another chat's walk holds ports 4600 and 4602 right now. `F H1` and `direct Chromium launches` passed in my run.
- `node --test .claude/hooks/push-guard.test.mjs`: **72 of 72 pass.**
- Named tests, all passing and unchanged: P6 F1, F2, F3, F3b, F3c, F5, F6, F7, F8; P7 G1 and G3; `S12 a killed waiting launcher is immediately recoverable`. The `exec` users near lines 123, 183 and 805 are untouched and pass.
- **Not run: the three vitest files** (`gatelock-expect.test.ts`, `gatelock-beat.test.ts`, `pc-record.test.ts`). Another chat holds the PC's lock for a walk, and my brief forbids heavy checks. I read them against the change instead:
  - `pc-record.test.ts` "passes the holder to every run child…" uses a stand-in child with no number; I traced it through the new shared start and the ending, and the path is the same as before.
  - The `exec` tests in the other two rely only on the exit code and the lock being gone afterwards, which are unchanged on a normal run.
  - No test anywhere asserts on the old wording.
  - This is a reading, not a run. The host should see these three green on GitHub's run before the fix read round.

## 4. Anything not asked for, or outside the order's file list

- The commit changes three files: `gatelock.mjs` and `pc-fixes.test.mjs` (both on the order's list) and one line in `HANDOFF.md` (the host's note, as the brief says).
- Nothing extra was built beyond the three small differences listed under the steps table. No renames or tidying.

## 5. Faults in the piece's own lines

None found. I traced these cases through the new code and each ends correctly:
- An interrupt during a gate of `run`, with the command closing inside the 2-second wait: no further gate starts, the lock is released without a success record, exit 130.
- An interrupt during `exec` with the command ending 0: exit 130, lock released, no history entry.
- An interrupt after the command has already ended, or between gates: released at once, exit 130.
- A command that will not stop: lock kept, exit 130.
- The release refused or thrown, on the normal path and inside the interrupt: the right line is printed, the command's result is kept, and nothing is retried.
- The number cannot be written: the command is stopped and the run fails, as before.

## For the host

- GitHub's run of the three vitest files is the one check still owed on this piece.
- The `gates-and-deploy.md` passages on the launcher's release are the host's to write this round, as the rewrite says. No code or test still carries the old "ALWAYS release" wording.
- My scratch outputs are in `D:/raptor-work/444/pc1/`: `old-five.txt`, `new-five.txt`, `full-new.txt`, `guard.txt`.

Changes: none. No file in the working folder edited, nothing committed, no stash, no branch switch.
Rulings: none this session.
