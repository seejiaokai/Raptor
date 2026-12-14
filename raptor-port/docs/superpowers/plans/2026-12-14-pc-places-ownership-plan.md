<!-- Saved by chat 394 from the Fable planner's hand-back, unedited (his D4030) -->

# [PC-PLACES] step 4: ownership redesign plan (Fable planner, D4030, 14 Dec 26)

**Verdict.** Read 6's outline holds and can be built mostly by removal: no new file, and one new mechanism (a deferred `process.exit` in the walk owner).

- **Decision for him first:** the hand hold on the checks lock has to go (part 3). Piece 7 waits on his answer; pieces 1–6 do not.
- **FULL changeover:** it needs no code in admission. FULL never went live, and I checked his PC: nothing of FULL's is active.

**What I verified and what I assume**
- **Read, not run:** `pc-places.mjs` (whole, in slices), `gatelock.mjs`, `pc-record.mjs`, `pc-browser.mjs`, `pc-install.mjs`, the starters' diffs, the guard's hold checks, read 6 whole, parts of fix 5, read 5, read 1 and read 2, and the rulings' full rows. I ran no test.
- **Checked on his PC (read-only, about 19:50):**
  - no checks-lock folder exists;
  - `~/.raptor-gates-lock.record/places.json` is `{"tickets":[]}`;
  - `bookings.json` is already renamed `…retired-…`;
  - `ports/` and `light/` are empty.
- **Checked worktrees:** of 46, four carry `pc-places.mjs` and all four are SIMPLE. No checkout can still write FULL's format.
- **Checked in Playwright 1.62.1 (`lib/coreBundle.js`):** its own `exit` listener force-kills every launched browser synchronously (`taskkill /T /F`). I do not rely on this; see Risks.
- **Counted:** 4,255 walk scripts, 351 call `process.exit(`, and roughly 168 of those show no browser close (rough grep). Per-script edits are out.
- **Merge lock:** it uses the same `take`/`release` with `RAPTOR_GATE_LOCK` (`shipping-steps.md` lines 41 and 52), so hand-taken lock code must stay for it.
- **Assumed:** Playwright's `browser.close()` resolves only after `disconnected` has fired. Read 6's reproduction implies it for stand-ins; piece 3's test C1 must prove it.

---

## 1. The ownership model

**R1. Only a running process holds anything.** Each hold names the one process that owns it, in the same write that creates it. Nothing a second, unrelated process can present (a key, a word, a file) joins a hold. Descendants join only by inheritance: the launcher's environment for heavy work, the owner's pipe for a walk.

**R2. Heavy work is owned by its launcher from start to end.**
- The launcher is `gatelock.mjs exec` or `run`, or the test runner's own setup (`startHeavy`).
- It takes the lock, waits for the PC to empty, starts the command, registers it, waits for it and releases.
- If registration fails, the launcher stops the command, waits for it to end, and only then releases.
- The hold is live while the launcher or its last registered command is alive; when both are dead it is free at once.
- There is no hand hold on the checks lock.

**R3. A walk group has one owner process for its whole life.**
- The owner books the peak at first launch and decides once whether it is inside a heavy run. Later openings consult memory only.
- Children use the owner's places through its pipe (round 5's code, kept).
- Every ending goes through one shutdown operation, `end()`: natural end, `process.exit`, or a lost booking.
- Places return only when every browser is confirmed closed. Otherwise they expire in 15 minutes.

**R4. A booking is handed over only fresh, and used only while confirmed.**
- "Fresh" means the record confirmed it within the last minute, so at least 14 minutes remain.
- "Usable" means the last confirmation is under 14 minutes old.
- One predicate is used at handover, at every opening, at preview start and in the timer.
- The timer runs from the last confirmation, never from handover.

**R5. Publishing and renewing are separate.** `request` publishes once and the id never changes. `renew(id)` only moves that id's time. If the id is gone it is never re-created: the caller starts a new request or stops. A delayed grant that cannot be renewed is abandoned and the launch refused; a build runs uncounted, as today.

**R6. Writer cleanup has no deadline and belongs to the process.**
- A finished writer keeps retrying removal of its own entry, slowly and off the driver, for as long as the process lives.
- The same process may re-use its own unreleased entry.
- Anyone removes a dead process's entry. Nobody takes one over by age.
- Admission keeps its own separate bound: 100 ms, then `WriterBusy`, then the build fallback.

**R7. One reading of the heavy lock, used everywhere.** There are four answers: none, mine, held, unreadable.
- Every old format (a step-2 hand-taken lock, FULL's shared lock, a `manual-id` lock) is "held". Browsers wait; light jobs warn and continue, counted.
- Only "unreadable" gets the bounded error.
- FULL's reader is deleted. The changeover is one check at go-live.

### Read 6's seven faults

| # | Fault | Closed by | Why it cannot return in another form |
|---|---|---|---|
| 1 | Writer cleanup blocks every chat | R6 | The state "owner alive, has given up" no longer exists: `release` has no terminal branch, and the owner re-enters on its own entry. Still possible: a process blocked in a long synchronous stretch, or Windows refusing the delete to everyone. Builds then fall back as agreed. |
| 2 | Almost-expired booking handed over | R4, R5 | No path returns a ticket older than a minute. The stop deadline is always at least 13 minutes after handover and is measured from confirmation. |
| 3 | Immediate exit leaves places held | R3 | Every ending runs `end()`. A browserless exit releases synchronously; an exit with browsers open is deferred until they are confirmed closed. No script needs editing. |
| 4 | Second manual heavy command unrecorded | R1, R2 | There is no key. A second command must go through a launcher, and `take()` makes it wait. |
| 5 | Failed registration leaves heavy work unprotected | R2 | Either registration succeeded or the command is dead before the launcher goes on. Residue: a hard kill landing inside the roughly 15 ms synchronous registration. |
| 6 | FULL booking treated as unknown | R7 | The two admission checks call one classifier, so they cannot disagree. FULL's special case is gone. |
| 7 | Ownership checks push the driver past 250 ms | R3 | After the first launch an opening does no file read at all. A test asserts zero reads. |

---

## 2. Keep, drop, rewrite

**`pc-places.mjs`**
- **Keep as is:**
  - the constants, `read`, `write`, `abandoned`, `atomic`, `retryIO`, `processorPercent`, `admissionCPU`;
  - `capacity`, `describe`, `snapshot`, `gridConflict`, `lightHolders`, `close`, `record`, `drain`, `estimate`;
  - `requireExclusive`, `startLightJob`, `walkPeak`, `bounded`, `monitor`, `validate`, `enter`, `servePreview`, `acceptChild`;
  - `browserRequest`, `build`, `startHeavy`, `setupBrowser`, `main`.
- **Remove:**
  - `sharedLock` and `changeover()` (lines 134–155);
  - the `previous` argument through `update`, `describe`, `drain`, `fallback` and `activate`;
  - `activate()`;
  - the manual branch of `ownExclusive`;
  - the delayed-refresh block inside `request` (lines 327–341) and its recursive `request(job,false)`;
  - `admission`'s `initial` argument and its "unconfirmed heavy owner" abort.
- **Rewrite, small:**
  - `tryWriter`'s `release` (lines 88–95): no give-up at attempt 20, back-off capped near 1 s, unref'd, one log line. Add re-entry on the process's own unreleased entry.
  - `admission`: calls the one classifier.
  - `book`: after a grant, hand over only if fresh. Otherwise `renew`: true means hand over, absent means loop for a new request, unknown means abandon the id and throw `InvalidBooking`.
  - `touch`: becomes `renew(id)`, the single renewal used by `book` and the timer.
  - `startJob`: the timer ticks every 15 s. It renews when the confirmation is a minute old and calls `lost()` at 14 minutes or on a confirmed absence. `valid()` uses the 14-minute line.
  - `ownExclusive`: no record write. A positive answer is remembered per lock and key.
  - `bookWalk`: an existing group skips the heavy check entirely. Add the `exit` listener and the deferred exit (piece 3).
  - `childBrowser`: the same deferred exit.

**`gatelock.mjs`**
- **Keep:** `status`, `retryOwner`, `childAlive`, `holderGone`, `tryTake`, `release`, `beat`, `keepBeating`, `mayBeat`, `breakReason`, `breakLock`, the port and history helpers, `releaseOnSignal`. The hand-taken form stays for the merge lock and for older branches' locks.
- **Remove:**
  - `manual-id` from `membership` and `noteChild`;
  - `handOver`'s manual branch and the "set RAPTOR_GATE_HOLDER=" line in `take`;
  - the shared-lock branches in `take` and in the `status` verb.
- **Rewrite:**
  - Export the classifier, built from `membership`.
  - `runOne` and the `exec` spawn act on `noteChild`'s result (fail-stop).
  - The `take` verb refuses the checks lock and points to `exec`; it still works for the merge lock.

**Unchanged:** `pc-record.mjs`, `pc-browser.mjs`, `pc-install.mjs`, `handpass/walk-late.mjs`, every `handpass/*-lib.mjs`, `ci/walk-send.mjs`, `playwright.config.ts`.

**`.claude/hooks/push-guard.mjs`:** drop the `sharedLock` import and branch (line 472). A typed `RAPTOR_GATE_HOLDER=` assignment is refused with a pointer to `exec` (lines 192–202).

**Tests that leave with their mechanism.** The host lists each in its report, with the test that replaces it:
- `S2 retired FULL shared lock…`, `S2 FULL record-only light…`, `S2 orphan FULL ports…` → D1, D5.
- `R5 5 a manual heavy member holds off unrelated builds` → the same test through `exec`.
- `R5 5 a build already started under an idle hand hold prevents heavy activation` → the existing drain test.
- `R5 5 a manual member cannot start when the ownership read never succeeds` → the `exec`-descendant version.
- `S12 a killed manual waiter…` → the same for a killed `exec` waiter.
- `A build warns and counts when a hand hold has no live process` → kept, re-pointed at an older-format lock (D2).
- `push-guard.test.mjs` lines 95–134 and 214–216 → G4.

No other test may change. The checker confirms this from the diff.

---

## 3. The hand hold

**The design needs it gone on the checks lock.** I looked for a narrower form and found none that is safe:
- A hand hold is useful only if separate commands can run under it.
- That needs either a reusable key (fault 4) or a "same chat adopts the hold" step.
- Adoption needs a second compare-and-swap on the lock, with its own stale-owner cleanup. That is the loop again.

What stays:
- `exec` runs a sequence in one launcher: `exec "<who>" -- "<a> && <b>"`, or one script.
- The merge lock's `take`/`release` is untouched.
- Older branches' hand-taken locks are still respected until the changeover ends.

**Paragraph for him (D228 narrows; D4030 reading (d)):**

> **Question — holding the PC by hand.** When it happens: rarely. A chat wants to run several heavy checks one after another on your PC, such as a build, then the Tracker's check, then the speed check, and does not want another chat's walk to start in between. Today it can "take the PC by hand", run its commands one at a time, then let go (your ruling of 26 Sep). That by-hand hold is where the latest read found a heavy check able to run beside another chat's work: the PC cannot tell which commands belong to the hold.
> **A (recommended) — end the by-hand hold.** A chat that needs several heavy checks in a row gives them to the PC as one command, and the PC is held from the first to the last. Cost: a chat that wants to look at one result before deciding the next heavy check gives the PC back in between, and its next check waits for whatever started meanwhile, or goes to GitHub. The lock chats take to merge is not affected.
> **B — keep it, with a patch.** Only one command at a time may run under a by-hand hold. Cost: the weak spot stays in a smaller form, and it is the kind of patch that kept the fix rounds going.

If he answers B, piece 7 becomes read 6's narrower fix: one registered command per hold, a second refused while the first lives. I would then flag fault 4 as narrowed, not closed.

---

## 4. Build order

Each piece: failing tests first, then the change, then I check the piece.

**Piece 1 — writer cleanup (fault 1).** File: `pc-places.mjs` (`tryWriter`).
- A1: after a good booking, make removal of the writer's own entry fail for 2.65 s. The same process renews at once. After the fault clears, the entry is gone within 1.5 s with no further booking call, and a second real Node process books.
- A2: removal fails for 30 s on fake timers. It is still retrying, with one log line.
- A3: the owner exits with its entry unreleased; another process removes it.
- A4: with removal failing continuously for 3 s, the lateness timer's worst pause stays under 20 ms.
- A5: the existing "never by age" tests stay green.
- Done: A1–A4 fail first, then pass. Read 6's table (renew, heavy, another booking) all succeed.

**Piece 2 — fresh handover (fault 2).** File: `pc-places.mjs` (`request`, `book`, `renew`, `startJob`).
- B1: a published booking returns 14 min 55 s late and every renewal fails. `bookWalk` rejects, no launch is called, the ticket is abandoned, and a heavy request is granted with no browser connected.
- B2: the same through `setupBrowser` with 8 workers. Setup throws before the preview starts.
- B3: a 59 s delay hands over with no extra write. 61 s with a good renewal hands over renewed. 61 s with the ticket absent makes one new ticket, never two.
- B4: handed over at confirmation + 50 s, renewals then fail. `lost()` fires by confirmation + 14 min 15 s, and `valid()` is false from 14 min.
- B5: a build with an unconfirmable delayed grant runs uncounted with a warning.
- B6: the clock jumps 20 minutes with no tick. The next opening is refused, and the first tick calls `lost()`.
- Done: the round 5 identity tests (`R5 6 …`, `R5 4 expired owner refuses …`) are unchanged and green.

**Piece 3 — one way to end a walk (fault 3, and the 404 test).** File: `pc-places.mjs` (`bookWalk`, `childBrowser`, `servePreview`).

How it works:
- **`exit` listener:** if no browser is open and nothing is uncertain, call the existing `ticket.finish(passed)`. Its first attempt is synchronous, the same route light jobs use. Otherwise log "N browsers not confirmed closed; places held up to 15 minutes".
- **Deferred exit:** `process.exit` is wrapped while a group lives. With no browser open it exits for real at once. With browsers open, the first code wins: set `process.exitCode`, run `end()`, then exit for real. Later calls are ignored. The `exit` listener restores the first code.
- The wrapper is removed when the group ends.

Tests:
- C1: a real child process opens two stand-in browsers through `lw-r3-lib`'s starter, closes both and calls `process.exit(0)`. Afterwards 12 places are free, the port is returned and there is one passed history entry.
- C2: the same with exit 1. Places are returned and no passed entry is written.
- C3: `process.exit(0)` with one browser still open. The stand-in is closed, places return, the code is 0, in under 3.5 s.
- C4: the close never completes. The process exits 0 after the bound, places stay held and expire at 15 minutes.
- C4b: a hard kill with a browser open leaves the places held. This is today's `R5 3 a forced owner exit…`, split into C4 and C4b, not weakened.
- C5: `exit(1)` then `exit(0)` gives 1. An exception thrown after a deferred `exit(0)` still gives 0.
- C6: a child process exits at once with its browser open. The owner receives `closed` and is neither failed nor uncertain.
- C7: an exit before any launch is immediate.
- C9: fix `R5 3 shared child requests a usable preview…` (`pc-fixes.test.mjs` line 2038). Use a fixture `dist` with a marker, and require status 200 and the marker in the body. The fetch after `endWalk` must reject.
- C10: no `dist/index.html`. The owner refuses the preview with "Build first" and the child gets a refusal, never a 404 page.
- Done: no file under `handpass/` changes.

**Piece 4 — one reading of the heavy lock; FULL's code out (fault 6).** Files: `gatelock.mjs`, `pc-places.mjs`, `push-guard.mjs`.
- D1: a fresh lock in FULL's shared format. A walk is still waiting at 1, 3 and 6 s with no error, and is granted on release.
- D2: a step-2 hand-taken lock. A walk waits; a build and a unit file warn, run and are counted.
- D3: a persistently unreadable owner file. A build goes on within 450 ms; a walk gets the bounded error.
- D4: a table test over eight states: absent, launcher live, launcher dead with child live, both dead, draining, old hand-taken, stale, unreadable. The pre-check, the in-writer check and the guard give the same answer for each.
- D5: a `bookings.json` with "active" tickets changes no capacity.
- Done: no mention of FULL or `bookings.json` remains in the three files.
- **Go-live check (the changeover step):** just before merge, confirm again that there is no `bookings.json`, no port file without `automatic`, and no shared lock. If any appears, clear it with the existing `release --force` and `port --release --force`.

**Piece 5 — one decision per group (fault 7).** Files: `pc-places.mjs`; `pc-browser.mjs` and `walk-late.mjs` only if the call moves.
- E1: one of 12 open, owner file unreadable, 11 openings together. All are admitted, lateness is under 50 ms, and an injected counter shows zero owner-file reads.
- E2: the same through the preload and through `launchWalk`.
- E3: inside a heavy run, 12 launches cost one read.
- E4: with the confirmation 14 minutes old, an opening is refused with no read.

**Piece 6 — heavy registration fails safe (fault 5).** File: `gatelock.mjs` (`runOne`, `exec`).
- F1: all three registration attempts fail. The command is killed (tree), its close is awaited, the lock is released as failed and the exit is non-zero. The command's marker shows it did not finish, and a build is admitted only after it has gone.
- F2: in `run`, a failure at gate 3 kills that gate, stops the run and releases as failed.
- F3: the command will not die. The launcher keeps the lock and keeps beating.
- F4: the existing `R5 5 gate child survives a missed …` stays green.

**Piece 7 — no key (fault 4). After his answer.** Files: `gatelock.mjs`, `pc-places.mjs`, `push-guard.mjs`.
- G1: while `exec` #1 runs, a second `exec` and a bare full unit run both wait. The owner file always names the one running, and a build never starts beside either.
- G2: `take` on the checks lock exits non-zero, leaves no lock and points to `exec`. The merge-lock `take`/`release` tests are unchanged.
- G3: `exec -- "a && b"`. A build requested between a and b waits until b ends.
- G4: the guard refuses a typed `RAPTOR_GATE_HOLDER=`, in bash and PowerShell.
- G5: an old lock carrying `manual-id:` is "held", and the matching environment value gives no membership.

**Piece 8 — records.** The docs in part 7, the rule lines (a fresh Astra reads them, D4016), and the item's notes. Then the blind reads of the build (Astra and a fresh Fable), the PC check, the walk, and his "merge live".

---

## 5. Walk scripts

None are edited. Piece 3 fixes all 351 at the owner:
- The scripts read 6 names (`lw-m3n-rw-fix`, `nk28-route`, `aa-host-walk`, `year-walk`) close their browsers first, so they take the synchronous release.
- `sb63-walk` and `sb64-rewalk` exit with engines open, so they take the deferred exit.

One line goes into `walk-scripts.md` for new scripts: close browsers before exiting. It is advice, not a requirement.

---

## 6. Risks, what is not covered, and the PC check

**Risks**
- **Deferred exit.** Code written after a `process.exit` can run for up to about 6 s. New launches are refused and the first code is kept. A script that calls `exit(0)` and then misbehaves is rare, but possible.
- **Rejected alternative.** Letting Playwright's own exit-kill count as "confirmed" needs no wrapper, but it rests on listener order and an unchecked kill. A blind reader would reopen it.
- **A forgotten hand-taken lock from an older branch** makes new walks wait up to 2 hours, as D228 always allowed. `walk-send` routes them to GitHub. Light jobs continue.
- **A forged `RAPTOR_GATE_HOLDER`** still gives membership. The guard refuses it where hooks run, and no document names it. A random secret would harden it; I left it out as a new mechanism.
- **System clock changes** move expiry. This is unchanged.
- **The exec-waiter replacement for `S12`** must be a real kill test.

**Not covered**
- The hard-kill window inside registration.
- A launcher-less runner (`startHeavy`) dying while its workers live.
- A child build outliving its parent's light ticket (`RAPTOR_LIGHT_TICKET`).
- D4021's known gaps and D4020's older-branch overlap.
- Linux and Node 22.
- Loaded-PC timing.

**PC check: changes to the combined read 1 and read 2 scenarios**
- **Read 2's #2 (stop a hand `take` while it waits):** becomes "stop an `exec` while it waits", and it recovers at once.
- **Both #11 (FULL fixtures):** become the go-live check, plus an old-format lock where a walk waits and a build continues.
- **#10:** add an older checkout's hand `take`. A new walk waits and a new unit file runs with a warning.
- **New:**
  1. a real walk ending in `process.exit(0)`, with and without a browser open: places free within seconds;
  2. two heavy commands from one chat at once: strictly one after the other;
  3. `exec -- "a && b"` with a build requested between;
  4. eleven openings together on a real walk: lateness under 250 ms;
  5. `take` on the checks lock refused, and the merge lock still works.

---

## 7. Docs to update (the host writes)

- **`raptor-port/docs/shipping-steps.md` §The checks:**
  - "Heavy checks go to GitHub first": drop the manual-hold sentences; add the one-command sequence.
  - "Walks on the PC": add the ending behaviour.
  - "Check who is running": add the refused stale handover.
  - "Hand holds and changeover": rewrite. Ended for the checks lock, merge lock unchanged, older locks respected.
  - "Changeover": add walks wait, light jobs warn and continue; remove FULL.
  - The guard bullet: add the refused typed key.
- **`.claude/rules/shipping.md` §The checks:** only if a line there still implies a hand hold. It is a rule file, so it needs his "merge live".
- **`raptor-port/docs/gates-and-deploy.md` §Now:** line 239 (`npm run perf` "under `gatelock.mjs take`" becomes `exec`), and lines 255–257 (hand hold, `release --failed`, `beat`).
- **`raptor-port/docs/file-map.md`:** the rows for `gatelock.mjs`, `pc-places.mjs`, `pc-browser.mjs`, `pc-record.mjs` (lines 1345–1350) and the guard's row (1507). No new file.
- **`AGENTS.md` line 53:** `gatelock.mjs take` for heavy runs becomes `exec`.
- **`raptor-port/docs/walk-scripts.md`:** the one line on closing browsers.
- **`gatelock.mjs` header comment:** the usage lines.
- **The ruling:** if he answers A, a new ruling narrows D228 and D228's row gets its mark. `OUTSTANDING.md` [PC-PLACES] and the plan's step 4 get this plan's pointer.

**Changes:** none. No file edited, no commit, no test run.
**Rulings:** none this session.
