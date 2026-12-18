# Chat 467 - the causes of findings 1 and 2, the A6 question and the unknown branch: a fresh Fable (high), read only (18 Dec 26). Brief: fable-cause-brief.md

# Causes and fix designs: Finding 1, Finding 2, A6 and the "unknown" branch (fresh Fable helper, thinking: high)

Read only. I ran nothing except the read commands and `condense.mjs`, so every "passes/fails" below is read from code and the recorded evidence, not from a run.

Folder: `D:/raptor-work/chats/Raptor/sad-elion-d35e66/raptor-port/scripts/` unless a full path is given.

## Finding 1 — a walk refused "Build first" keeps its place and port 15 minutes

**Cause (proved from code; matches P1's two printed lines).**
- `handpass/walk-late.mjs` 40–42 asks for the preview; `pc-places.mjs` 811 stores it as `group.preview ??= serve().then(…)`.
- With no build, `servedBuild` (661–665) rejects, so `group.preview` is a rejected promise for good.
- The error reaches the preload's crash route (632–646), which runs the normal shutdown.
- Shutdown (906–909) does `group.preview.then(server => server.close())`. That re-throws "Build first", the catch sets `group.uncertain = true`, and 914 calls `ticket.finish(false, true)`.
- Line 565 then prints "Cannot confirm shutdown. Leaving the booking to expire." and returns nothing.
- So a preview that never started is treated like one whose close could not be confirmed.

**Wider than P1 saw (read, not run).** The same branch is hit when:
- a script catches the error and calls `finishWalk`;
- an owner refused a child's preview (846–848) and later ends cleanly — all its places then wait 15 minutes.

Without the preload the exit hook (611–626) returns the place at once.

**Smallest safe fix.**
- In `servePreview` (807–820), mark the group when `serve()` itself rejects: use the two-argument form, `serve().then(bookkeeping, e => { group.previewRefused = true; throw e })`. A throw inside the bookkeeping, after a server exists, must not set the mark.
- In `shutdown`, skip the preview-close block when the mark is set.
- Must not change:
  - a started preview whose close throws or runs past 3 s still leaves the booking (test `R5 3 no confirmed stop … — preview`);
  - browsers not confirmed closed still do;
  - the walk still fails with exit 1 and records no pass;
  - `startJob.finish`, `releaseAtExit` and the cached refusal for later children stay as they are.

**Test.** The existing diff is right. It fails today for this reason (the stand-in preview rejects, shutdown marks uncertain, 11 of 12 free), and it would pass after the fix. Its plain `Error` also stops a fix keyed only on the "Build first" wording. Add:
- to the diff: `doesNotMatch(r.stderr, /Cannot confirm shutdown/)` and `passedRuns(root) === 0`;
- a real-refusal case: `P3 C10b` plus `await pc.endWalk()`, then 12 free and no ports;
- a child-route case: at the end of `P3 C10a`, `await pc.endWalk()`, then 12 free (I expect 10 today).

**Risks.** Small.
- If vite ever rejected after it had started listening, a server could outlive the returned booking. On the owner route the process is exiting anyway.
- Linux: no difference in behaviour. Real GitHub walks never book (`CI` set); the unit tests clear `CI` and run there.

## Finding 2 — the Playwright runner outlives the lock after Ctrl-C

**Cause.** The launcher confirms only the one shell it started, and npm cuts the tree before the tree stop looks.
- `gatelock.mjs` 527–545: "confirmed stopped" means the direct child `p` closed (533–541).
- `stopTree` (447–456) is `taskkill /T /F` on that shell, which only follows live parent links.
- A console Ctrl-C reaches every process at once. npm's handler does `proc.kill(signal)` on its own child: `C:/Program Files/nodejs/node_modules/npm/node_modules/@npmcli/run-script/lib/signal-manager.js` 13–17 (npm 11.19.0; registered at `run-script-pkg.js` 86–87).
- On Windows that is a forced end of the inner `cmd /c playwright test …` only. The runner (`cli.js`) loses its parent within milliseconds.
- `taskkill` starts about 0.25 s later and finds only the outer shell (and npm). The shell closes with code 1.
- Both close listeners fire. The exec path (649–651) ends the hold first; `release` (217) checks only the last registered number, the shell.

**Evidence.**
- Run 1 tree: 56960 → cmd 13144 → npm 32828 → cmd 62544 → runner 47188. The inner cmd and npm are gone in the same sample in which the outer shell is still listed.
- In both K11 runs Playwright's own end-of-run summary appears after "gatelock: released" and "EXIT 130". A force-killed runner prints nothing, so `taskkill` never reached it in either run.
- Run 1's summary says "49.2s", about 30 s after the press. That is Playwright's default 30 s limit, waiting on `[pid=4500] <gracefully close start>`, a browser that never closed.
- Run 2's graceful stop took about 0.3 s. So the fault is there every time; only its length varies.
- K13 is the same graceful stop without the lock. K5–K8 have no npm in the chain. K10's vitest ends itself at once.

**Not proved.**
- The exact order (npm's kill before `taskkill`'s look) is below the recorder's one-second step. The Windows-only test below would prove it.
- `run` has the same hole (read, not run): it would print "did not stop; keeping the lock" and exit, but with the shell dead the lock reads "gone" and the next check breaks it.

**Smallest safe fix: on an interrupt, a browser run is stopped only when its port is quiet.**
- The runner serves the preview itself (`setupBrowser`, `pc-places.mjs` 1094) and closes it only in its teardown, after the workers stop. Run 1's leftover runner still owned `[::1]:4300`.
- Keep the ports `exec` and `runAll` chose (`browserPorts`, lines 496 and 639) in a module variable.
- Add one shared `quietPorts()`: poll `portBusy` every 250–500 ms up to a bound (60 s default, an environment override for tests).
- Both ending paths await it when `stopping` is true: the handler before `endHold(false)`, and the exec and run paths before their `endHold`.
- If the bound passes, neither path releases. Print the truth ("… still running; the lock is left for the next check to clear") and exit 130.
- While waiting, the launcher stays alive and keeps beating, so the lock is real.
- Must not change:
  - `taskkill /T /F` first, and the 2 s wait on the direct child;
  - F3's real keep, exit 130, and an interrupted run never counted as a pass;
  - the normal-end path (F6's pinned limit);
  - `release`, `childAlive`, `holderGone`, `membership`;
  - the Linux group stop.

**Tests.** The interrupt is injected as `p6Exec` does. Name the stand-in `smoke.mjs` so `runsBrowser` matches and it reads `E2E_PORT`.
- Portable: the command starts a detached grandchild listening on `E2E_PORT` that closes 1.5 s after the interrupt. Assert the lock is never free while the port answers, exit 130, released after, no history line. Fails today (released at the shell's death).
- Windows-only, the real mechanism: shell → top → middle → plain leaf on the port. The middle exits on a cue just before the interrupt. Same assertions.
- Bound: the leaf never closes, with a short override. Exit 130, the new line, the lock not released by the launcher.
- Unchanged and green: F3, F3b, READ 2, `Launcher interrupt…`, `R5 3 an interrupted gate…`, `Blind 2`, F6.

**Risks.**
- A Ctrl-C'd browser run can keep its console up to 60 s; one line says why.
- It is narrow: it covers browser runs, the only kind seen lingering. It does not cover a leftover that no longer holds the port.
- The edit sits in the "whichever path ends the hold" logic, the most-tested spot.
- Linux: the group stop kills the runner, the port is free at the first poll; about one poll of delay.

## A6 — the launcher killed by force

**Likely mechanism (Node's own behaviour, not verified here).** Node ties only its direct child to its own life, so the shell dies with the launcher and nothing below it does.

**Can one design cover both?** The port wait cannot: with the launcher dead, nobody is left to wait. One design could: a small "sentinel" process, Windows only.
- It reads a pipe whose other end is inherited by the whole tree, and is registered as the hold's last command.
- The existing rule ("live while the launcher or its last registered command is alive") then covers both Finding 2 and A6 with no change to the shared functions.
- The launcher ends the sentinel at a normal end, so F6 stays as pinned.

**Its cost.**
- One extra process per heavy run, and about 50 lines in the lock's most delicate file.
- An unproved assumption: that the handle reaches every process through cmd, npm and Playwright. It needs a short trial on his PC first.
- Windows-only tests that GitHub's Linux run cannot exercise.
- A new failure: any background helper that inherits the handle holds the PC up to 2 hours after a killed run.
- Another PC-check round (the K and H groups).
- The other full fix, a Windows job object, needs compiled helper code on his PC (antivirus risk). That is the machinery SIMPLE dropped.

**Recommendation: A6 stays his question, and I would accept it as very rare (the eighth on the list).**
- It needs the launcher alone force-killed.
- K14 shows a chat's own stop kills the tree and the lock reads gone, though with a stand-in tree, not a real npm run.
- It is the limit already told to him (plan A6, R2's limit).
- If he says fix, build the sentinel as its own high-risk job; it then replaces the port wait.

## The "unknown" branch (`pc-places.mjs` 170, git given 80 ms)

**Harm.**
- Never a wrong grant: "unknown" is refused explicitly at `pc-record.mjs` 183 and 194.
- One false refusal: a caller with no session id (a Codex run started outside a Claude chat, his own terminal) falls back to the branch. Under load its walk on its own reserved port is refused "Check the port reservation for N" (`pc-places.mjs` 298 and 956). A retry works. Claude chats always compare sessions, so never for them.
- Otherwise labels only: status rows, the light-job wait line, and a direct heavy run's owner line "unknown — <kind>" (1022–1023). The session is still shown.
- No guard mismatch: the guard's "mine" needs the inherited key first, and port release and give use their own 500 ms reads.

**Likelihood.** The label is fairly likely under load (twice in this check). The refusal is rare and was never seen.

**Verdict.** Not worth a round by itself. If the Finding 1 and 2 round is built anyway, add a small fix. Do not raise the 80 ms; it blocks the walk driver.
- In `createPC` only, read the branch from the checkout's files before asking git: find `.git`, follow a worktree's `gitdir:` line, read `HEAD`'s `ref: refs/heads/<name>`.
- A detached HEAD gives "unknown" as today. Anything unreadable, or `GIT_DIR` set, falls back to today's git call.
- Leave the shared `branchName` alone; the merge lock's ownership uses it.
- Test: a temp folder with `.git/HEAD`, and one with a worktree-style `.git` file, with PATH emptied so git cannot start. `pc.branch` is the name (today "unknown"). Detached gives "unknown".
- Risk: unusual repository formats, handled by the fallback. Linux is the same.

## Is the design wrong?

No.
- Finding 1 is a slip in one branch.
- Finding 2 and A6 are one known limit with two doors: on Windows, who belongs to a run cannot be told from parent links once a middle process dies. The plan wrote that limit down. Finding 2 shows an ordinary key press reaches it when npm is in the chain.
- Do not patch further door by door beyond the port wait. If he wants the limit closed, close it once with the sentinel.

| Finding | Cause (one line) | Fix (one line) | Test (one line) | Risk |
|---|---|---|---|---|
| 1 "Build first" keeps place and port 15 min | Shutdown treats a preview that never started as a close it could not confirm (`pc-places.mjs` 811, 906–909, 565) | Mark the group when `serve()` itself rejects; skip the preview close then | The existing diff is right; add the real-refusal and child-route cases, no-pass and no-"Cannot confirm" checks | Low; same on Linux |
| 2 runner outlives the lock after Ctrl-C | The launcher confirms only its shell; npm kills its inner shell on Ctrl-C, so `taskkill /T` cannot reach the runner (`gatelock.mjs` 447–456, 533–541, 649–651) | On an interrupt, release only once the run's chosen ports are quiet (60 s bound); past it, do not release and say so | Leaf holding `E2E_PORT` after the interrupt: lock never free while it answers; Windows-only cut-chain case; bound case | Medium: edits the end-of-hold logic; covers browser runs only; console may wait up to 60 s |
| "unknown" branch under load | git given 80 ms in `createPC` (`pc-places.mjs` 170) | Optional rider: read the branch from `.git/HEAD` in `createPC`, git as fallback | Temp checkout with git unreachable: `pc.branch` is the name | Low; harm is labels plus one rare refusal of a session-less caller's own port |
| A6 launcher force-killed (his question) | Only the direct shell dies with the launcher; the hold names nothing that lives as long as the tree | None now — accept as very rare; if "fix", the sentinel process as its own job | — | The sentinel: unproved handle assumption, Windows-only tests, 2 h block if a helper keeps the handle |

