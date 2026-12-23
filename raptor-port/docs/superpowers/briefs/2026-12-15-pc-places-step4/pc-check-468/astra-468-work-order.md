# Work order for Astra — [PC-PLACES] step 4, the fixes for the PC check's findings 1 and 2 (chat 468, 18 Dec 26)

You are GPT-6.3 Astra, the builder (his D4070, D4128, D3991: a safety guard, high risk — Astra writes every high-risk
fix, a fresh Fable found the cause). Reasoning effort: high (D4227 — a high-risk fix in the lock's end-of-hold logic,
from a finished design). You build in the chat's own working folder, on its branch `claude/pc-places-book-391`. Write
no `HANDOFF.md` block and commit nothing. Your last message says what you changed, what you checked (command, folder,
pass or fail, counts) and anything still owed. The host reads the diff, commits and pushes.

## The specification — read it whole first

`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-467/fable-cause-467.md` — a fresh Fable's
causes and fix designs, written read-only against this same commit (its line numbers match this branch's head).
Build its three fixes exactly as designed; where this order and that file differ, this order wins. Do not build its
A6 "sentinel": he accepted A6 as very rare (D4234).

### Finding 1 — a walk refused "Build first" keeps its place and port 15 minutes (`scripts/pc-places.mjs`)

- In `servePreview`, mark the group when `serve()` itself rejects, with the two-argument form:
  `serve().then(<today's bookkeeping>, e => { group.previewRefused = true; throw e })`. A throw inside the bookkeeping,
  after a server exists, must NOT set the mark.
- In `shutdown` (the block that does `group.preview.then(server => server.close())`), skip the preview close when the
  mark is set.
- Must not change: a started preview whose close throws or runs past the bound still leaves the booking to expire (the
  three tests `R5 3 no confirmed stop leaves the reservation to expire — …`); browsers not confirmed closed still do;
  the refused walk still exits 1 and records no pass; `startJob.finish`, `releaseAtExit` and the cached refusal for
  later children stay as they are.
- A short comment above each change saying why (the house style: prose, the bug it fixes).

### Finding 2 — after Ctrl-C the test runner outlives the lock (`scripts/gatelock.mjs`)

- Keep the ports `runAll` and `exec` chose (`browserPorts`' `E2E_PORT` and `SMOKE_PORT`) in a module variable; a
  command that does not run a browser chose none.
- Add one shared helper (call it `quietPorts`): poll `portBusy` on those ports every 250–500 ms until none answers,
  up to a bound — 60 s by default, overridable by an environment variable for the tests (`GATELOCK_QUIET_MS`, beside
  the existing `GATELOCK_BEAT_MS`). It returns at once when no ports were chosen.
- When `stopping` is true, BOTH ending paths await it before ending the hold: the interrupt handler before its
  `endHold(false)`, and the exec and run paths before their `endHold`. Whichever path finishes first still ends the
  hold once (`ended` stays the one guard).
- If the bound passes with a port still answering, neither path releases. Print the truth on one line (for example
  `gatelock: the browser test run is still running on port N; the lock is left for the next check to clear`) and exit
  130. While waiting, the launcher stays alive and keeps beating, so the lock stays real; one line says why the console
  waits (for example `gatelock: waiting for the browser test run to stop (up to 60 s)`).
- Must not change: `taskkill /T /F` first and the 2 s wait on the direct child; "the command did not stop; keeping
  the lock"; exit 130 and an interrupted run never counted as a pass (no history line); the normal-end path (F6's
  pinned limit); `release`, `childAlive`, `holderGone`, `membership`; the Linux group stop.
- A short comment above the change saying why (npm kills its inner shell on Ctrl-C, orphaning the runner, so the tree
  stop cannot reach it; the runner holds its port until its teardown).

### The rider — the branch read as "unknown" under load (`scripts/pc-places.mjs`, `createPC` only)

- In `createPC`'s default for `branch` only, read the branch from the checkout's files before asking git: from
  `process.cwd()` find the nearest `.git` going up; a `.git` file means a worktree — follow its `gitdir:` line; read
  that folder's `HEAD`; `ref: refs/heads/<name>` gives `<name>`. A detached HEAD gives `'unknown'` as today. Anything
  unreadable, or `GIT_DIR` set, falls back to today's `branchName(process.cwd(), 'unknown', 80)`.
- Leave the shared `branchName` in `gatelock.mjs` alone (the merge lock's ownership uses it). Do not raise the 80 ms.

## The tests — written first, each failing today for the stated reason

All in `scripts/pc-fixes.test.mjs`, using its existing helpers (`fixture`, `inFolder`, `runWalk`, `launchWalk`,
`makeBrowser`, `passedRuns`, `p6Exec`, `p6Within`, `p6Alive`, `p6Kill`, `P6_CMD`, `P6_INJECT_SRC`); add only what is
missing. New test titles start `PCC467 F1`, `PCC467 F2`, `PCC467 R` (the rider).

1. **F1 (a)** — the kept failing test, as written in
   `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pcc460-f1-failing-test.diff`, placed where that
   diff places it, with two more assertions: `assert.doesNotMatch(r.stderr, /Cannot confirm shutdown/)` and
   `assert.equal(passedRuns(root), 0)` (take `root` from the fixture). Keep its plain `Error` refusal — it stops a fix
   keyed only on the "Build first" wording. Today: 11 of 12 free.
2. **F1 (b), the real refusal** — as `P3 C10b` (an owner with no build), then `await pc.endWalk()`; assert 12 free and
   no ports. A new test; do not edit `P3 C10b`.
3. **F1 (c), the child route** — as `P3 C10a` (a child asking for a preview with no build), then at its end
   `await pc.endWalk()` on the owner's PC; assert 12 free (the Fable expects 10 today). A new test; do not edit
   `P3 C10a`.
4. **F2 (a), portable** — the interrupt injected as `p6Exec` does. Name the stand-in command `smoke.mjs` so
   `runsBrowser` matches and have it read `E2E_PORT`; it starts a detached grandchild listening on `E2E_PORT` that
   closes 1.5 s after the interrupt. Assert: the lock is never free while the port answers (poll both), exit 130,
   released after, no history line. Fails today (released at the shell's death).
5. **F2 (b), Windows only** (`skip: process.platform !== 'win32'`), the real mechanism: shell → top → middle → plain
   leaf on the port; the middle exits on a cue just before the interrupt (as npm kills its inner shell). Same
   assertions.
6. **F2 (c), the bound** — the leaf never closes, with a short `GATELOCK_QUIET_MS`. Assert exit 130, the new line,
   and the lock not released by the launcher. Clean up the leaf yourself in `t.after`.
7. **R (a), (b), (c)** — a temp folder with `.git/HEAD` `ref: refs/heads/<name>`, and one with a worktree-style
   `.git` file whose `gitdir:` points at a folder holding `HEAD`, each with `PATH` emptied so git cannot start:
   `createPC().branch` (or however the branch is exposed) is the name — today `'unknown'`. A detached `HEAD` gives
   `'unknown'`. Restore `PATH` and the folder in `t.after`.

Run the new tests before changing the code; each must fail today for the reason above. If one passes before your
change, stop and report it.

## How to build — and the stop rule

Test first; then the changes above, no more. **The stop rule:** you may change no existing test; any existing test
that turns red — stop, change nothing more, report it with its output. Never weaken, skip or delete an assertion.

## Files you may change — nothing else

- `raptor-port/scripts/pc-places.mjs` (finding 1, the rider)
- `raptor-port/scripts/gatelock.mjs` (finding 2)
- `raptor-port/scripts/pc-fixes.test.mjs` (the tests)

Before editing any other file, stop and report why. No walk script, no document, no `package.json`, no install, not
the guard (`.claude/hooks/`, his D4223), not `pc-record.mjs`, not `pc-browser.mjs`.

## Checks, by file (run from `raptor-port/`; each output to a file, read its summary and failures)

- `node --check scripts/pc-places.mjs` and `node --check scripts/gatelock.mjs`.
- `node --test scripts/pc-fixes.test.mjs`. Inside your sandbox some tests fail only because it refuses to stop a
  process or passes the preload to every command (P6 F2, P6 F3b, READ 2, P3 C11 without the preload) — and the new
  F2 tests may too: report each such failure as such, with its message; the host reruns everything outside after you.
- `node --test ../.claude/hooks/push-guard.test.mjs`.
- `npx vitest run src/testing/pc-places.test.ts`, then `src/testing/pc-record.test.ts`, then
  `src/testing/gatelock-port.test.ts` — one file at a time, once each, at the end; if `node scripts/gatelock.mjs status`
  shows the heavy lock held, mark them NOT RUN (the host runs them).
- Baseline, the host's run outside the sandbox on this commit (`97cdc757a8`): see the section below.
- No full unit suite, no browser test, no walk, no build; do not take the checks lock.
- After you: the host reruns all of the above and `gatelock-beat`, `gatelock-expect` outside the sandbox; four fresh
  blind readers read the fix (both Astra seats, a fresh Fable, a fresh Opus covering security — D4128); the host
  re-walks P1, K11 (several times) and K5–K10 on his PC with his yes; GitHub's run on the pushed commit.

## The baseline (the host's run outside the sandbox on `97cdc757a8`)

All green, 18 Dec 26 about 03:52 UTC: `scripts/pc-fixes.test.mjs` 317 of 317; `push-guard.test.mjs` 78 of 78;
`pc-places.test.ts` 7 of 7; `pc-record.test.ts` 29 of 29; `gatelock-beat.test.ts` 9 of 9; `gatelock-expect.test.ts`
41 of 41; `gatelock-port.test.ts` 5 of 5. After your change the counts rise only by your new tests; every one of
today's passes still passes.

## The rulings that apply (searched by subject; no area page covers these files)

The loader appends the general how-we-work page and `raptor-executor.md`. By subject: D4030 (the ownership plan, the
design these files build); D4184 (for step 4: faults in normal use are fixed, very rare ones accepted; a real problem
the PC check finds is fixed and read once more — reading (c)); D4187, D4223 and D4234 (the very-rare list — A6 is the
eighth, accepted: do not build the sentinel); D4188 (a walk running uncounted makes no booking); D4223 (the guard
untouched); D4227 (the thinking level, set above). Full rows: `.claude/decisions-full/how-we-work.md`
(`grep -h '^| D4184 |' .claude/decisions-full/*.md`). D56: a problem only in data already stored is not a finding.
Comments explain why, in prose, above the code; changes minimal; no tidying of lines you do not need to touch.
