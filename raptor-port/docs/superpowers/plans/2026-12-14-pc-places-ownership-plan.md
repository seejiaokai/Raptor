<!-- Saved by chat 394 from the Fable planner's hand-back, unedited (his D4030). Revision 2, after the blind reads by Astra (D:/raptor-work/394/plan-read-astra.md) and a fresh Opus (plan-read-opus.md). His D4032 (14 Dec 26) answered the hand hold: A, end it — piece 7 goes ahead. -->

# [PC-PLACES] step 4: ownership plan, revision 2 (Fable planner, D4030, 14 Dec 26)

**Both reads are taken in. The largest change: the deferred `process.exit` wrapper is gone.** Astra's objection to it holds (part B). It is replaced by a synchronous release at exit, a crash route and one awaited finishing helper. I also dropped two of my own mechanisms (writer re-entry, the remembered membership answer) and restructured less, so far fewer existing tests move.

**What I checked this round, and what I did not**
- Read both reads whole, and the existing tests each one names. Ran nothing.
- The test list in part D comes from reading the named tests and grepping the test files for the mechanisms that change. I did not read all 2,489 lines of `pc-fixes.test.mjs`. That is why part D ends with a stop rule.
- Assumed, to be proved by test C11 before the crash route is built: a rejected top-level `await` reaches Node's `uncaughtException` listeners.
- I did not locate the two walks Astra cites in A-H4. I accept the finding on the mechanism alone: a wrapper that returns lets the next line run.
- Carried from revision 1: his PC has no FULL booking, port or lock (checked about 19:50), and all four worktrees carrying the booking script are SIMPLE.

---

## A. The revised plan (replaces the saved one whole)

### A1. The ownership model

**R1. Only a running process holds anything.** Each hold names its one owner in the write that creates it. Descendants join only by inheritance: the launcher's environment for heavy work, the owner's pipe for a walk.
- Honest limit: the inherited value is the launcher's process number, so it can be forged by hand. The guard refuses a typed one. Fault 4 is therefore narrowed, not closed.

**R2. Heavy work is owned by its launcher from start to end** (`exec`, `run`, or the test runner's own `startHeavy`).
- **Protection is written before the command starts.** The launcher appends `child-pid: starting` to the owner file, then starts the command, then appends the real number.
  - If the "starting" line cannot be written, nothing is started.
  - If the real number cannot be written, the command is stopped (tree) and the launcher waits for it to end.
- **Liveness.** The hold is live while the launcher or its last registered command is alive. A hold whose last line is still "starting" is never judged gone by process checks; only the age rule can clear it.
- **Interruption.** A signal stops the command and releases only if the command is confirmed dead. Otherwise the lock stays.
- **The age rule is unchanged.** Beats stop after 4 hours; the lock is breakable 2 hours later. That is the existing hung-run rule.
- **Limit.** The guarantee covers the launcher and the command it started, not a worker that outlives both.

**R3. A walk group has one owner process for its whole life.**
- The owner books the peak at first launch. Whether it is inside a heavy run is decided when the group is created. Later openings ask the group first and read no file.
- Children use the owner's pipe (round 5, kept).
- Places return only on confirmed shutdown, by one of three routes:
  - **Natural end or `finishWalk(code)`:** the awaited `end()`, with its bounded retries.
  - **`process.exit` with every browser already closed:** a synchronous, bounded release in the `exit` listener.
  - **A crash with browsers open** (uncaught exception or unhandled rejection): the preload's listener prints the error, runs `end()`, then exits 1.
- Anything else leaves the places to expire in 15 minutes, with one line saying why. `process.exit` keeps its ordinary meaning.

**R4. One booking clock: the last confirmed time.**
- **Handover** needs a confirmation under 1 minute old, checked again after any refresh and immediately before handing over.
- **Use** (an opening, a preview start, the timer) needs a confirmation under 14 minutes old.
- Once shutdown has begun, a late renewal cannot revive the booking.
- Limit: this protects only while the owner can run.

**R5. Publishing and renewing stay separate.** The id never changes. Renewal only moves that id's time. An absent id is never re-created. A published grant that cannot be made fresh is abandoned and the launch refused; a build runs uncounted, as today.

**R6. Writer cleanup has no deadline.** A finished writer keeps retrying removal of its own entry while its process lives: 10 ms steps as today, then capped near 1 s, unref'd, one schedule per entry, one log line. No re-entry. Anyone removes a dead process's entry; nobody takes one over by age. Admission keeps its own 100 ms bound.

**R7. One reading of the heavy lock, by facts, with the outcome fixed per job type:**

| What the lock is | Walk or browser test | Build | Other light job |
|---|---|---|---|
| Absent, or breakable | goes | goes | goes |
| Mine: inherited value matches and the hold is not draining. Also: owner file unreadable but a numeric value was inherited | runs inside, uncounted | same | same |
| Live: launcher alive, or registered command alive, or draining, or "starting" | waits, named each minute | waits | waits |
| Old format (no `holder-pid`) with a live registered command | waits | waits | waits |
| Old format, idle: an older branch's hand hold, or FULL's shared lock | waits, no abort | warns, runs, counted (as today) | **waits, no abort** |
| Unreadable, nothing inherited | bounded error | goes on after 450 ms | bounded error |

- FULL gets no special case.
- The guard's own answers are left as they are and pinned in the same table test.

### A2. The seven faults

| # | Closed by | Left open |
|---|---|---|
| 1 Writer cleanup blocks every chat | R6 | Windows refusing the delete to everyone; a process stuck in a long synchronous stretch. |
| 2 Almost-expired handover | R4, R5 | An owner frozen 15 minutes or more (see A6). |
| 3 Exits leave places held | R3 | Closed for close-then-exit, crashes and scripts using `finishWalk`. An unmigrated script that exits with browsers open still waits out 15 minutes: a delay, never an overlap. |
| 4 Second manual heavy command | R1, R2, piece 7 | Narrowed: the forgeable process number. |
| 5 Failed registration | R2 | A double fault (registration fails and the launcher dies) costs a hold of up to 2 hours. That is the safe direction. |
| 6 FULL treated as unknown | R7 | None. |
| 7 Ownership checks past 250 ms | R3 | None once both launch routes ask the group first. |

### A3. Keep, drop, rewrite

**`pc-places.mjs`**
- **Keep:** everything revision 1 kept. Also now kept: `request`'s shape including its delayed-refresh block, `touch` by name and return value, `book`, and the one-minute timer interval.
- **Remove:** `sharedLock`, `changeover()`, the `previous` argument, and `admission`'s `initial` argument. In piece 7 only: `activate()` and `ownExclusive`'s manual branch.
- **Rewrite, small:**
  - `tryWriter`'s `release`: no give-up.
  - `request`'s delayed-refresh block: accept only a confirmation under a minute old, re-checked after the refresh returns; otherwise abandon the id and throw.
  - `startJob`: `valid()` uses the 14-minute line. After `lost()` fires, no renewal is accepted.
  - `admission`: uses the classifier.
  - `close`: add a synchronous bounded form (about 500 ms) for the `exit` listener; light jobs use it too.
  - `shutdown`: `passed` is judged after the closes are confirmed.
  - `bookWalk`: add the `exit` listener and a set of live groups.
- **New exports:** `walkTicket(pc, port)` (group first, then the heavy check, then book) and `endWalks()`.

**`gatelock.mjs`**
- **Keep:** as revision 1.
- **Rewrite:**
  - Export the classifier.
  - `holderGone` honours "starting".
  - `runOne` and the `exec` spawn write the marker and stop on a failed registration. A stand-in child with no process number counts as "nothing started", so today's gate-run test stands.
  - `releaseOnSignal` releases only on confirmed death.
- **Remove:** the shared-lock branches in `take` and `status`.
- **Piece 7 only:** remove `manual-id` and the key line; `take` needs a holder for the checks lock; the `take` verb works only on a lock named `.raptor-merge-lock`.

**Other files**
- **`pc-record.mjs`:** one word. A port without `automatic` expires at 12 hours whether or not it has an id. FULL's leftover ports then clear themselves, and two existing tests stand.
- **`pc-browser.mjs`:** calls `walkTicket`; installs the crash listener, once per process.
- **`handpass/walk-late.mjs`:** `launchWalk` calls `walkTicket`; exports `finishWalk(code)`, which awaits `endWalks()` then calls `process.exit(code ?? process.exitCode ?? 0)`.
- **The three shared starters:** re-export `finishWalk`.
- **`push-guard.mjs`:** drop the `sharedLock` branch (piece 4); refuse a typed key (piece 7).
- **Unchanged:** `pc-install.mjs`, `ci/walk-send.mjs`, `playwright.config.ts`.

### A4. The hand hold

Unchanged from revision 1: the design needs it gone on the checks lock; the merge lock keeps `take`/`release`; older branches' hand locks are respected.

The paragraph for him is unchanged, with one sentence added to choice A: "One small weak spot remains either way: a command could be told by hand to pretend it belongs to a running heavy check; the guard refuses that where it can see it."

Answer B makes piece 7 read 6's narrower fix: one registered command per hand hold.

### A5. Build order

Pieces 1–6 need no answer from him. Piece 7 waits. Each piece: failing tests first, then the change, then I check it.

**Piece 1 — writer cleanup.** File: `pc-places.mjs`.
- A1: removal of the writer's own entry fails for 2.65 s. After it clears, the entry is gone within 1.5 s with no further call. The same process then renews and a second real process books.
- A2: 30 s of failure on fake timers: still retrying, one log line, one timer.
- A3: two overlapping releases of one entry leave one schedule.
- A4: 3 s of continuous failure: worst driver pause under 20 ms.
- A5: the "never by age" and paused-writer tests stay green.

**Piece 2 — the booking clock.** File: `pc-places.mjs`.
- B1: publication returns 14 min 55 s late and every refresh fails. The walk is refused, no launch happens, the id is abandoned.
- B2: the same through `setupBrowser`, 8 workers.
- B3: publication on time, the refresh itself returns 14 min 55 s late and "succeeds". Not handed over.
- B4: 59 s late is handed over as is. 61 s late with a good refresh is handed over with the recorded time. Ticket absent: one new ticket, never two.
- B5: renewals fail from confirmation + 50 s. `lost()` fires at 14 minutes, and a renewal arriving after `lost()` does not revive the booking.
- B6: a child opening at 14 minutes is refused; at 14 minutes less 1 ms it is admitted.
- B7: a build with an unconfirmable delayed grant runs uncounted.

**Piece 3 — walk endings.** Files: `pc-places.mjs`, `pc-browser.mjs`, `walk-late.mjs`, the three starters, the migrated scripts.
- C1: a real child process opens two stand-ins, closes both, calls `process.exit(0)`. 12 places free, port returned, one passed history entry.
- C2: C1 with another chat holding the writer for 50 ms at exit, and again with two failed writes. Same result.
- C3: C1 with exit 1: returned, no passed entry.
- C4: `await finishWalk(0)` with a browser open: closed, returned, one passed entry, exit 0. A line placed after it never runs.
- C5: `process.exitCode = 1; await finishWalk()` exits 1 with no passed entry.
- C6: `finishWalk` in a child with two browsers, one slow to disconnect. The owner hears "closed" for both and is neither failed nor uncertain.
- C7: a close that never completes: exit after the bound, places held, expiring at 15 minutes.
- C8: today's `R5 3 a forced owner exit…` and `R5 edge a stopped parent…` stay green, unchanged.
- C9: strengthen `R5 3 shared child requests a usable preview…`: fixture build with a marker, status 200, marker in the body, fetch rejected after the end.
- C10: no build present: "Build first", never a 404 page.
- C11, three parts:
  - with the preload, a throw, an unhandled rejection and a rejected top-level `await`, each with two browsers open: error printed, browsers closed, places returned, exit 1;
  - a second error during shutdown exits at once;
  - without the preload, places are held.
- C12: two pc instances with groups in one process: exit with neither open, then with one open.
- **Migration.** The host lists scripts that call `process.exit` with a browser possibly open and are still in use. In use means: named by `package.json`, a workflow, `walk-scripts.md` or the drawing check; changed on `main` in the last 30 days; plus `sb63-walk` and `sb64-rewalk`. Each such exit becomes `await finishWalk(code)`. The list comes to me before the edits.

**Piece 4 — one reading of the lock; FULL out.** Files: `gatelock.mjs`, `pc-places.mjs`, `pc-record.mjs`, `push-guard.mjs`.
- D1: one table test over the states (absent; launcher live; launcher dead with command live; both dead; draining; "starting" with the launcher dead; old format idle; old format with a live registered command; FULL's shared lock; stale; unreadable; unreadable with an inherited value). For each, the outcome for a walk, a build, a unit file, an install and the guard. Both admission checks must agree.
- D2: a walk and a unit file on an old idle lock are still waiting at 1, 3 and 6 s, and go when it is released.
- D3: a live `exec` run: a build and a unit file both wait.
- D4: a `bookings.json` full of "active" tickets changes no capacity.
- `manual-id` membership stays exactly as it is.
- **Go-live check**, done with status showing the PC free:
  - no `bookings.json`;
  - no lock whose first line is FULL's;
  - no port file carrying an `id` without `automatic`.
  - A port with no id is a chat's own preview and is never touched. Anything unexpected: stop and bring it to the host. No forced release.

**Piece 5 — the group answers first.** Files: `pc-places.mjs`, `pc-browser.mjs`, `walk-late.mjs`.
- E1: one of 12 open, owner file unreadable, no heavy run, 11 openings together through the preload. All admitted, zero owner-file reads, lateness under 50 ms.
- E2: the same through `launchWalk`.
- E3: confirmation 14 minutes old: refused with no read.
- E4: a process that was inside a heavy run, after that run is replaced by another chat's, is not treated as inside.

**Piece 6 — heavy protection before work.** File: `gatelock.mjs`.
- F1: the "starting" write fails: nothing is started, the lock is released as failed.
- F2: the number write fails: the command is stopped, its end awaited, released as failed. A build is admitted only after it has gone.
- F3: the number write fails, the stop fails, the launcher is interrupted: the lock stays, and a build waits.
- F4: the launcher is hard-killed between "starting" and the number: `holderGone` is false, and a build waits.
- F5: `run`: a failure at gate 3 stops the run.
- F6: the shell is registered and ends while a grandchild lives. The test pins today's outcome (released) and names it the known limit.
- F7: `exec -- npx vitest run` with the owner file unreadable during setup: the suite runs inside and does not wait on its own parent.
- The existing ceiling test (`a holder stops beating after its ceiling…`) stays green.

**Piece 7 — no key. After his answer.** Files: `gatelock.mjs`, `pc-places.mjs`, `push-guard.mjs`.
- G1: a second `exec` and a bare full unit run both wait behind `exec` #1.
- G2: `take` on the checks lock is refused and leaves nothing; on the merge lock it works.
- G3: `exec -- "a && b"`: a build asked for between a and b waits.
- G4: the guard refuses a typed key, in both shells.
- G5: an old lock carrying `manual-id:` gives no membership.

**Piece 8 — records, then the build's blind reads, the PC check, the walk, his "merge live".**

### A6. Risks and what is not covered

**Told to him in the closing report**
- A walk frozen for 15 minutes or more (the PC asleep, a paused program) loses its places, and a heavy check may then start while its browsers are still open. This is SIMPLE's "frees itself after 15 minutes", already told to him under D4020.
- A heavy command's worker that outlives both its launcher and the command is not seen.

**Other risks**
- An unmigrated walk that exits with browsers open holds its places 15 minutes. The exit line names the fix.
- After a crash, other pending steps of the script can run for up to about 3 s; the exit code stays 1.
- A forged inherited number.
- A dead launcher's number reused by another program holds the lock up to 2 hours.
- A lock folder over 2 hours old with no owner file gives the bounded error until a heavy run clears it.
- D4021's gaps and D4020's older-branch overlap; Linux and Node 22.

**PC check, added to revision 1's list**
- A real Chromium and a real WebKit walk ended each of three ways: close then exit, `finishWalk`, and a thrown error. Places free within seconds each time.
- After a real full unit run, a multi-file browser run and the Tracker smoke, once ended normally and once with the launcher killed: no worker survives. If one does, the Windows process-group safeguard comes back as a question for the host.
- A build and a unit file beside a live `exec` run both wait.
- An older checkout's hand lock: a new walk and a new unit file wait; a new build warns and runs.

### A7. Docs (the host writes)

- **`shipping-steps.md` §The checks:**
  - "Heavy checks go to GitHub first": add the sequence in one `exec`. In piece 7, remove the manual hold.
  - "Walks on the PC": end with `await finishWalk(code)`; what an exit with open browsers costs; the crash route.
  - "Check who is running": the refused stale handover.
  - "Hand holds and changeover" and "Changeover": per R7's table; FULL removed.
  - The guard bullet.
- **`.claude/rules/shipping.md` §The checks:** line 98 must change if he answers A. It tells a chat to take the checks lock before a fanned-out walk. It is a rule file, so it needs his "merge live".
- **`AGENTS.md` line 53:** a working guide. It needs Astra and a fresh, blind Opus to read it, and his "merge live".
- **`gates-and-deploy.md` §Now:** lines 239 and 255–257.
- **`file-map.md`:** lines 1345–1350 and 1507.
- **`walk-scripts.md`:** the ending rule.
- **`gatelock.mjs` header.**
- **If he answers A:** a ruling narrowing D228.

---

## B. Where the two reads differ

**The exit wrapper: Astra's route, plus Opus's crash route. No wrapper.**
1. **A wrapper that returns lets the next line run.** Astra shows walks where that line acts on something the script just decided was missing. Opus's own L8 says the same code can overwrite evidence pictures. A walk's pictures are the bug test, so a wrong picture costs more than a 15-minute wait.
2. **The wrapper needs rules of its own.** Four of Opus's findings (M4, L2, L3, L8) are about the wrapper, not about ownership: first code wins, bare `exit()`, nesting, a test runner's stub. That is the loop again.
3. **Without it the worst case is a delay**, never an overlap and never a changed walk.
4. **What I keep from Opus:**
   - The crash route (H2). It changes no script's meaning, and Opus's count suggests it is the most common bad ending.
   - The history rule (M4) and the exit-code rule (L2), both now inside `finishWalk`.
5. **What it costs.** Scripts that exit with browsers open must be migrated. I limit that to scripts still in use and put the helper in the starters for new walks.

**Old-format locks (O-M3, against my revision 1): D4020 is left as he ruled it.** Non-build light jobs wait on an old idle lock, with no abort. Builds continue as they already do today.

**Registration (A-H1 against Opus's "closed by design"):** Astra is right. The "starting" line makes protection precede the work.

**Fault 4 (Opus's "narrowed" against Astra's "yes"):** narrowed. The plan now says so.

**The test list (both):** part D.

---

## C. Every finding

| Finding | Result | Reason |
|---|---|---|
| A-H1 failed registration, then interruption | Accepted | "Starting" line before the command; release on signal only on confirmed death (F1–F4). |
| A-H2 worker outlives the recorded command | Changed | Real, but the fix is the Windows process-group machinery SIMPLE dropped. Stated as R2's limit, pinned by F6, measured in the PC check, told to him. |
| A-H3 live hold ages out | Rejected | The 4 h + 2 h age-out is the deliberate hung-run rule, held by the existing test `a holder stops beating after its ceiling…`. Without it a hung command or a reused number holds the PC for ever. No honest run nears 6 hours. |
| A-H4 delayed exit changes walks | Accepted | Wrapper dropped (part B). |
| A-H5 busy writer at exit strands the booking | Accepted | Synchronous bounded release at exit; awaited on the other routes (C2). |
| A-H6 frozen owner, heavy starts | Changed | True and inherited. An owner that cannot run cannot be made safe without an outside process. R4's claim is narrowed in words, listed, told to him. A drain grace period was considered and dropped: it would change existing drain tests. |
| A-H7 go-live check clears valid ports | Accepted | The check names only ports with an id and no `automatic`. No forced release; stop on anything unexpected. |
| A-M1 a renewal can itself be late | Accepted | Age re-checked after the refresh and before handover (B3). |
| A-M2 writer re-entry hazards | Accepted | Re-entry removed; one schedule per entry (A3). |
| A-M3 remembered membership; forged number | Changed | No answer is remembered outside a group (E4). The forged number stays, stated as "narrowed". |
| A-M4 classifier loses a distinction | Accepted | R7 is by facts, with a per-job outcome table (D1). |
| A-M5 test list incomplete | Accepted | Part D. Less was restructured, so most of the listed conflicts no longer arise. |
| A-L1 child reports failure after a good close | Accepted | `finishWalk` uses the tracked close and waits for "closed" (C6). |
| A-L2 stand-ins cannot prove browser order | Accepted | Real Chromium and WebKit in the PC check. |
| O-H1 fault 7 not closed | Accepted | Both routes call `walkTicket`, group first. Mandatory. |
| O-H2 crash route | Accepted | Listener in the preload (C11). |
| O-M1 "held" ambiguous | Accepted | As A-M4. A live run makes builds and unit files wait (D3). |
| O-M2 unreadable owner with an inherited value | Accepted | Counts as "mine", as today (F7). |
| O-M3 widens D4020 | Accepted | Non-build light jobs wait; no widening. |
| O-M4 deferred exits lose history | Changed | No deferred exit. `finishWalk` judges `passed` after confirmed closes (C4). |
| O-M5 `take` tests missing from the list | Accepted | Part D, piece 7. |
| O-M6 piece 4 ahead of his answer | Accepted | `manual-id` untouched until piece 7. |
| O-L1 random token | Changed | Not built. The inherited value equalling `holder-pid` is a contract older branches' light records and four existing tests rely on. Fault 4 is worded "narrowed". |
| O-L2 bare `exit()` trap | Changed | No wrapper. `finishWalk` uses `code ?? process.exitCode` (C5). |
| O-L3 single wrapper, exact re-entry | Changed | Both mechanisms removed. The crash listener is one per process (C12). |
| O-L4 back-off and drain | Changed | Early retries stay at 10 ms steps. `drain` does not retry a busy writer, because `Fix2 2 paused writer bounds…` requires a heavy take to fail within 250 ms. |
| O-L5 reused launcher number | Changed | Filed, not built. Checking another process's start time needs the slow system query, and this reading runs on the walk driver. Bounded at 2 hours. |
| O-L6 documents and their reads | Accepted | A7. |
| O-L7 old ownerless folder | Changed | Filed, not built. `R5 5 unresolved owner ends the wait…` deliberately pins the bounded error for that fixture. |
| O-L8 code after a deferred exit | Changed | No deferred exit. The crash route's few seconds go into `walk-scripts.md`. |

---

## D. The test replacement list

Line numbers are today's. "Fixture only" means the assertions do not change.

**Piece 1:** none.

**Piece 2** (`pc-fixes.test.mjs`)
- `Fix4 4 only the owner renews even when a child opens near expiry` (1206): the advance becomes 14 minutes less 1 ms; same assertions. Its old boundary is covered by new B6.

**Piece 3**
- `R5 3 shared child requests a usable preview from a direct owner` (2038): strengthened as C9. Nothing is removed.

**Piece 4**
- `S2 retired FULL shared lock clears before the first build` (571): removed. Replaced by D1's FULL row and D2.
- `S2 FULL record-only light holds back a heavy check` (582): removed. Replaced by the go-live check and D4.
- `Fix4 1 a surviving shared browser hold cannot queue a build` (1309): only the message assertion changes ("shared" becomes the cannot-confirm warning). No wait and counted stay.
- `push-guard.test.mjs` line 130: a FULL shared lock is refused like any other chat's. Lines 128–129 stay.
- Stay unchanged: `S2 orphan FULL ports return…` (593) and `Fix2 6 first standalone reservation…` (1018), through the 12-hour port rule.

**Pieces 5 and 6:** none.

**Piece 7** (`pc-fixes.test.mjs`)
- `A M8 isolated commands ignore real CPU` (123): `take` becomes `exec … -- node -e ""`. Fixture only.
- `a heavy command losing its lock while waiting…` (503), `Fix2 2 paused writer bounds…` (883), `Fix2 2 heavy drain must read the older light record` (992): add `holderPid` to the `take` call. Fixture only.
- `S7 same chat is not the heavy command` (760): `take` gets `holderPid`; the last two lines (the manual key) go. Replaced by G5.
- `S12 a killed manual waiter is immediately recoverable` (815): the killed command becomes `exec`; same assertions.
- `Fix2 12 waiting holder is never a heavy member` (1073): `take` gets `holderPid: process.pid`; the manual-key lines go. The final check stands on the inherited number.
- `R5 5 a manual heavy member holds off unrelated builds` (1800): the same through a launcher hold.
- `R5 5 a build already started under an idle hand hold prevents heavy activation` (1811): removed with `activate`. Its protection is held by `D4020 light jobs alone also hold a heavy run back` and G1.
- `R5 5 a manual member cannot start when the ownership read never succeeds` (2368): removed. Replaced by F7 and the existing `An unreadable owner with a key…`.

**Piece 7** (`push-guard.test.mjs`)
- Lines 95–119 and 214–216 (the manual-key cases): replaced by G4. Line 134 stays.

**Piece 7** (`src/testing/gatelock-beat.test.ts`)
- `a lock with no sign of life for two hours is broken by the next take…` (53): the lock is named `.raptor-merge-lock`. Fixture only.
- `the beat command refreshes a lock taken by hand…` (128): the hand lock is made with `tryTake`. Fixture only.

**Piece 7** (`src/testing/gatelock-expect.test.ts`)
- Lines 97, 110, 284, 294, 303: the command-line `take` becomes `tryTake` with the same owner line, kind and session. Fixture only.
- Line 130 (the merge lock), the 344 loop and 427 (`take --kind`): the lock is named `.raptor-merge-lock`. Fixture only.

**Piece 7** (`src/testing/pc-record.test.ts`)
- `records the holder for exec and distinguishes an unrelated job` (179): the `take` line becomes making the lock folder directly. Fixture only.

**The stop rule.** If any test outside this list goes red, the host stops and brings it to me before touching it. I say whether the plan or the test is wrong, and the list is amended in writing.

**Changes:** none. No file edited, no commit, no test run.
**Rulings:** none this session.

## E. Amendments made during the build (the host, chat 394, 15 Dec 26 — each agreed by the planner)

So the blind readers see the plan as built. Each was checked by the planner before or after it landed; its saved checks are in `D:/raptor-work/394/` (`p3a-check.md`, `p3a-build-check-and-3b-tests.md`, `p3b-check-and-migration.md`, `p4-spec.md`, `p5-spec.md`, `p6-spec.md`, `p6-check-and-p7-tests.md`, `p7-check-and-p8-list.md`).

- **A4's writer limit** is 100 ms plus a count of tries (piece 1).
- **A crash shutdown:** a second error during it is printed and the bounded shutdown still finishes; a forced stop of a stalled child never records a pass (piece 3a).
- **"Build first"** sits in `servedBuild` (piece 3b).
- **No separate classifier:** `admission()` is the one reading, its `initial` flag gone (piece 4).
- **`hasWalk(pc)`** replaced the planned `walkTicket`: the preload and `launchWalk` ask the group before the lock (piece 5).
- **The interrupt's wait** is the command's own `close` event, awaited with the event loop running, not a blocking poll — on Linux a killed child stays in the process table until Node collects it (piece 6, after GitHub's Linux run kept the lock in F3b).
- **Off Windows the command leads its own process group** and the stop signals the group — signalling the shell alone left the command running on GitHub's Linux run (piece 6, agreed in the planner's piece 7 check; checked by the fresh planner, chat 407).
- **The heavy key** is refused by the guard when typed in either shell; `export`/`env` forms get no membership and are refused as "needs the lock" (piece 7).
- **List D's amendments:** the line-177 D4020 test carries a diagnostic only (its child's output in the failure message), watched, no tolerance; `inFolder`'s clean-up retries (`maxRetries: 5, retryDelay: 100`); 'direct Chromium launches share the declared group…' watched as a load flake (if it fails again, its child gets `pc-test-cpu.mjs`, authorised in advance); P6 F2 applies its time bound only once the command has started (on Linux the stop can land first); P7 G3's second step lingers so the lock is read while it runs; 'an old run cannot add a child to a retaken lock' (the lock's unit file) records a surely-dead child number, 999999998, in place of 123, which was a live system process on GitHub's Linux machine (the fresh planner's call, chat 407).

## E2. Amendments from step 4's fix round (the host, chat 444, 16 Dec 26 — from the planner's rewrite, `briefs/2026-12-15-pc-places-step4/planner-440-rewrite.md` §4, and its checks of pieces 1–3)

- **A walk's shutdown starts at the first minute check at or after 14 minutes; an overdue booking is not renewed** (piece 5).
- **The test runner's own build is not registered** in the lock (accepted, very-rare list item 4, his D4187).
- **The heavy run only stops, never registers, a direct build.**
- **An interrupt releases only once the command is confirmed stopped**, polling for up to 2 seconds on the real clock; it starts no further gate, records no pass and exits 130; a release it cannot confirm is said so (piece 1).
- **A crash during a walk's ending fails the walk.** Any uncaught error up to the exit fails the walk, including one from a step still waiting when the browsers close; nothing is excused (chat 454, piece A of the planner's judgement of the fix read round, `briefs/2026-12-15-pc-places-step4/planner-444-fixread-judgement.md` §1 — replacing piece 2's exception for Playwright's closed error, whose narrowings kept failing: R1, R2, R4, R10). `finishWalk` waits one turn of the event loop after the last close before choosing its exit code, and a group stays live until the attempt to return its places ends.
- **A counted walk records an adopted port on its booking** (piece B): the reservation is checked and the port recorded on the ticket under the record's writer, retried for 2 seconds; a walk with no ticket number — inside a heavy run, or uncounted — only has its ownership checked; `releasePort` refuses a port any ticket renewed in the last 15 minutes holds or adopted (R3, R8; the 15 minutes from FB2, chat 454). After D4225's read of piece B (chat 454): the same booking holds the port against the 12-hour expiry, and an unreadable record keeps it (FB1); a direct launch through the preload with `WALK_PORT` in 4600–4649 names that port on its booking (a walk whose first open is direct holds it as its own port, not an adoption), so a number this chat did not reserve is refused; inside a heavy run, or uncounted, no booking is made and nothing is checked (FB3).
- **Renaming the folder aside releases the lock in one step** (piece C), then it is deleted: a refused rename leaves the lock whole rather than an ownerless folder; a deletion refused afterwards leaves only a harmless `.released-…` folder that blocks no chat (R9).
- **Mixed openings share one booking:** a numbered request joins an automatic group only on a port this chat reserved; a numbered group's address is returned without a second server (piece 3).
