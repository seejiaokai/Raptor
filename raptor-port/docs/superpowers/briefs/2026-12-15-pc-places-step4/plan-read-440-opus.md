# [PC-PLACES] step 4 — a fresh Opus challenges the planner's judgement (chat 440, 16 Dec 26)

Saved verbatim from the helper's hand-back by script. Brief: `plan-read-440-brief.md`; blind to Astra's challenge (`plan-read-440-astra.md`).

## Opus (Claude) reader — [PC-PLACES] step 4, the planner's judgement

**Model:** Opus 5.5 (claude-opus-5-5), a fresh reader. I changed no file, ran no test and took no lock. I did not open the CHAT 440 block or the other reader's report or log.

**First line of the planner's report:** `# [PC-PLACES] step 4 — a fresh Fable planner judges the two blind reads under his D4184 (chat 440, 16 Dec 26)`
**Last line:** `Rulings: none this session.`

What I read: the planner's report, both blind reads, the reproduction sheet, the code (`gatelock.mjs` and `pc-places.mjs` in full; `pc-browser.mjs`, `walk-late.mjs`, the guard's `steps()`/`verdict()`, `claimPort`) and the tests each piece touches. I also pulled the full rows of D3994, D4000, D4018, D4020, D4021, D4030, D4032, D4081 and D4184, and checked git history for how the walk's busy-record handling worked before round 5.

---

### Verdict table

| Finding | Planner | Me | One-line reason |
|---|---|---|---|
| Astra 1 (a stale breaker hides a live lock) | ACCEPT | AGREE | Needs a killed run plus two waiting chats breaking it within the same sub-millisecond window, and a third looking at that instant. It fits reading (a). Harm is a heavy run beside another one. |
| Astra 5 / 5b (shutdown up to a minute late) | ACCEPT | AGREE, with honest wording | Needs a handover almost a minute late plus the record unwritable at every minute tick for 14 minutes. That is an outside failure lasting minutes, not "one exact moment". The list must say so. 5b is harmless: a renewal that succeeds proves the record still held the booking. |
| Astra 6 (the runner's own build is not registered) | FIX | DISAGREE (accept it instead, or change piece 2) | It is reading (a)'s own example: a process killed at one moment (the first minute of a bare several-file browser run). Harm is about a minute of overlap. Piece 2 as designed brings in a worse and likelier fault (Finding D1). |
| Astra 8 (a live install drops out of the count) | ACCEPT | AGREE | Needs 15 refreshes in a row to miss the record, so it is stuck for 15 minutes. Harm is a slow run. |
| Astra 2 (Ctrl-C lets the next gate start) | FIX | AGREE | It happens on every interrupt of `run` before its last gate. The planner's corrected harm is right: the old launcher exits, the second gate runs to its end, and its number keeps the PC held. Nothing runs beside it. |
| Astra 4 (a crash during `finishWalk(0)` still exits 0) | ACCEPT | DISAGREE | The harm is a walk reported "passed" (exit 0, pass recorded) with an error printed. That is outside reading (a)'s "only a slow, failed or repeated run". The planner's own claim that close-time throws are "common" defeats its verdict either way (Finding D4). |
| Astra 7 (a walk refuses its own direct browser) | FIX | AGREE | Deterministic. I count 19 scripts that import a shared starter and also launch directly. With a numbered preview port, each mixed launch is refused. The fix needs one guard added (Finding D2). |
| Astra 3 / Fable 5 (the guard misses `export` / `env`) | FIX (narrow) | AGREE | It is forgery only, but plan part E promised the refusal. Small, and safe to drop if the round shrinks. Astra's standalone cases are indeed not faults: a bare bash assignment is not passed on to a child process, and the tool's shell state does not carry over between calls. |
| Astra 9 / Fable 8 ("released" printed when it was not) | FIX | AGREE | Cheap, inside cut 2. |
| Fable 1 (a walk goes uncounted after about 4 s of busy record) | HIS TO DECIDE | PARTLY AGREE | Choice B is the agents' call: it moves toward D3994, and D4018 sends to him only choices that leave walks uncounted. Choice C is not open under D4184 at the planner's own frequency ("a few times a month" is normal use). B as written does not do what Q1 says it does (Finding D3). |
| Fable 2 (an interrupted `exec` keeps the lock of a dead command) | FIX | AGREE | On Windows, every interrupt of a real process tree risks this. Normal use. |
| Fable 3 (a build waits behind a walk while a heavy run is queued) | HIS TO DECIDE | AGREE | Keeping it as built departs from the letter of D3994 ("never queue behind a walk"), so it must go to him. The question leaves out a cost (see Q2). |
| Fable 4 (a refused late light job leaves its ticket) | ACCEPT | AGREE | Needs the PC asleep for over a minute at the booking instant. Harm is a heavy run waiting up to about 15 minutes. |
| Fable 6 (a stuck writer entry blocks the exit release) | ACCEPT | AGREE | Needs Windows refusing the delete twice at exit. A delay, never an overlap. |
| Fable 7 / Astra §3 (missing promised tests) | two added, rest accepted | AGREE | Changing B5's wording to "the first minute check at or after 14 minutes" is honest. Row 2b and the `/Cannot confirm a heavy run/` assertion both pass today; I traced both. |

---

### Findings on the design (most severe first)

**D1. Piece 2 can hold the whole PC for up to two hours, and a forced release cannot clear it.**
- *Failure.* A bare several-file browser run takes its own hold, builds, then runs the suite for 10–20 minutes. With piece 2, the hold's last command line is the vite build's process number, and that process ended minutes ago. Suppose Windows hands that number to any other process before the suite ends. At the end, `releaseIfMine` sees `childAlive` true and returns false; `startHeavy`'s finish ignores that, so nothing is printed. The runner exits. Now `holderGone` sees a dead holder but a "live" command, so the hold is not gone. Every walk, build, unit file, install and heavy run then answers WAIT ("live heavy process"). The heartbeat has stopped, so the lock goes stale only after two hours. `release --force` refuses outright on a live command (line 217).
- *Cause.* Today a dead command line sits at the end of a hold only for an instant: `exec` releases at once, and so does `run` after its last gate. Piece 2 leaves one there for the whole suite, the longest window anywhere for Windows to reuse a number. The planner's own §7 calls the same reuse risk "two hours, every chat waits" under Fable 2. Here it becomes likelier than the fault being fixed (a runner killed in the build's first minute).
- *Fix (pick one).* (a) Preferred, given one read round: drop piece 2 and put Astra 6 on the very-rare list. It fits reading (a): a killed process at one moment, about a minute of overlap. (b) Keep it, but mark each build phase ended in the lock once it closes. For example, append `child-pid: done` and make `childAlive` read only the very last `child-pid:` line, so anything that is not a number counts as not alive. Add a test: a build number reused after the build must not keep the hold once the runner has ended. Option (b) changes `childAlive`, which the guard and `release` share, so it goes through the stop rule.

**D2. Piece 3 skips the preview-port ownership check when the direct browser opens first.**
- *Failure.* Order: a direct (preload) launch, then `launchWalk('http://localhost:4600')`. The group was booked with an automatic port. With piece 3, the second call sees `reserved` undefined, adopts 4600 and goes on. Nothing ever checks that 4600 is this chat's reservation; `claimPort`'s session/branch check runs only when the first booking names the port. A stale or mistyped `WALK_PORT`, another chat's preview, or this chat's expired reservation is accepted. The walk then photographs whatever answers on 4600, possibly another chat's build. That is the wrong-build harm D4021 names, and it is more than a slow run. Before piece 3 this order was refused.
- *Fix.* When an existing group adopts a port it was not booked with, check the reservation the same way `claimPort` does: a live, non-automatic reservation of this session, or of this branch if the session is unknown. Otherwise refuse with "Check the port reservation for N". Builder test: direct first, then a starter on a port reserved by another session, refused. A minor related case: a group opened on an explicit port, then a starter with no base (automatic preview). This now serves the build on the group's port with strict port, fails with "port in use" instead of the old clear refusal, and is what Astra's fix step 1 meant to keep distinct. To keep it distinct, `launchWalk` can pass its own marker when it has no base.

**D3. Piece 4 / choice B still sends a walk off uncounted after about half a second on any record error that is not "busy". Q1's description of B is therefore untrue to the code.**
- *Failure.* Piece 4 only stops the fallback on the busy-writer path (`ticket.writer`). Errors thrown from the writer folder go to `book`'s catch, then `fallback`, then UNCOUNTED, after one 550 ms retry. These include an EPERM/EBUSY from `remove()` on a dead writer's entry, a refused rename, or a refused `readdirSync`. That is the same Windows delete refusal Q1 cites as its evidence (the 2.65 s refusal). It reaches this path whenever it hits a dead writer's entry instead of a live one's. Q1 tells him B is "go ahead uncounted only if the record is truly broken". The code cannot tell a one-second refusal from a broken record.
- *Fix.* At least, reword B honestly: "if Windows refuses the record's files outright, even for a second, the walk goes ahead uncounted with a warning". Better, and closer to what B promises: in the catch branch, a walk or browser job waits (named "PC record unavailable") for a bounded time, say 60 s, before the fallback. That turns red the "few places" case (about line 1843) and `direct Chromium launches … fail open on broken storage` (line 435), so it goes to the planner under the stop rule.

**D4. Astra 4 should not be on the very-rare list. Fix it the fail-safe way, or put it to him.**
- *Failure.* The harm is a walk that ends exit 0 and records a pass although an uncaught error was printed during closing. A check fired without `await` (a late failure) is hidden as a pass.
- *Why the verdict is wrong.* (1) The harm is not "only a slow, failed or repeated run", and the planner's own item 4 concedes this. (2) It needs neither two chats nor a killed process. (3) The planner says close-time throws are "common". If so, the false pass is normal use and D4184 says fix it. If they are rare, crash-wins' false fails are rare too. (4) Crash-wins at worst repeats a walk, which is exactly the harm class D4184 accepts. Keeping the pass hides an error. (5) The planner's "before `finishWalk` the same scripts exited 0" holds only for scripts that exited with browsers still open. A script that did `await browser.close(); process.exit(0)` would, on an uncaught throw during the close, have hit Node's default crash and exited 1.
- *Fix.* Narrow: a crash during an ending that began with code 0 sets the group failed (no `completed()` pass) and makes `finishWalk` exit 1. Then add a PC-check step: run a few real mixed scripts through `finishWalk(0)` with a browser still open, to measure whether close-time throws really happen.

**D5. An interrupted `exec` can still be recorded as passed.** Cut 2 promises "an interrupted run is never recorded as passed", but steps 4–6 only put `&& !stopping` on `runAll`. In `exec`, the command's own close handler normally resumes `exec` before the interrupt handler's 25 ms poll. So `exec`'s `finally` calls `endHold(code === 0)` first, and `ended` makes the handler's `endHold(false)` do nothing. A command that exits 0 on SIGTERM (Linux), or ends on its own at the same instant, records a pass in the expected-finish history. *Fix:* `exec` passes `code === 0 && !stopping`. Add an assertion to READ 2, or a twin test, that an interrupted `exec` writes no history entry. Low harm (a timing figure), but it is a one-word builder slip.

**D6. Security angle (my main job): can a piece let one chat's run ride another chat's hold or get past the guard?**
- No piece lets a run ride another chat's heavy hold. Membership still requires the inherited number to equal `holder-pid`, and never while the lock is draining.
- `startProtected` is exported with a `holderPid` parameter, but `noteChild` is already exported with the same one, so nothing new is reachable.
- Piece 5 closes the `export`/`env` forgeries. PowerShell's same-command `$env:RAPTOR_GATE_HOLDER = …; node …` was already refused (line 197); only Astra's standalone PS form slipped, through the pre-filter, and that is harmless. `cmd /c set …` is caught once piece 5 lands (`assignment()` handles `set`). What remains (`node -e` setting the variable, `env -i`/`-u` flags, `declare -x`) is deliberate misuse, the D4021 known-gap class.
- The one cross-chat exposure the pieces bring in is D2 (another chat's preview port). D1 is a block, not a ride.

---

### Tests the work order misses (stop rule)

- From pieces 1, 2, 3, 5 and 6 as designed, I found **no existing test that turns red**. Tracing these confirmed it: P6 F1–F8, P7 G1/G3, Blind 2/9, READ 2, and `pc-record.test.ts` "passes the holder to every run child…". That last one has a stand-in child with no number, which `startProtected` must count as recorded, as planned.
- Not named by the planner but on changed paths, so the builder should run them:
  - `pc-record.test.ts` "passes the holder to every run child without starting any real gates" (runs the `run` → `runOne` path)
  - the `exec` tests in `gatelock-expect.test.ts` ("two failed commands…", "a busy port releases…", "commands differing past character 120…", "take and exec accept --kind…", "exec reads the owner after --kind")
  - both `exec` tests in `gatelock-beat.test.ts` (the "broken and taken by another chat" one will now print "not released"; it asserts nothing on that text)
  - the `exec` users at about lines 123, 183 and 805 of `pc-fixes.test.mjs`
- If D3's bounded wait is adopted: "few places" (about line 1843) and `direct Chromium launches … fail open on broken storage` (line 435) turn red, so they go to the planner.
- If D1(b) is adopted: every `childAlive`/`release --force` test in `gatelock-expect.test.ts` ("a live child alone prevents forced release", "force cannot clear a live last gate…", "the last gate keeps the lock after its holder dies") goes to the planner.
- New tests to add: D2's reservation refusal; D5's "interrupted exec records nothing"; D1(b)'s reuse case if piece 2 is kept.

---

### The two questions for him

**Q1 — not fair as written.**
- The example is true to the code today. But choice B's line, "goes ahead with a warning if the record is truly broken", is not true to piece 4 (D3).
- Choice C contradicts D4184 at the planner's own frequency ("a few times a month" is normal use, and D4184 says fix it). Drop it, or say plainly that it goes against his limit.
- "This is how it worked before this build" checks out for the busy case: before round 5, a busy writer made a walk wait. Thrown errors went uncounted then too.
- I agree with the planner's §7: build B without asking, since it moves toward D3994 and D4018 reserves only choices that leave walks uncounted. Put the question as "B is built: do you also want A (a walk never runs uncounted; if the record is broken, walks are refused until it is repaired)?" A's cost line is honest.

**Q2 — fair and rightly his. The example is true to the code, but it leaves out a cost of A.**
- True to the code: the light job has no time limit and waits with "… (live heavy process …)" each minute, about 30 minutes in the example.
- It should go to him because keeping it as built departs from D3994's "never queue behind a walk".
- The missing cost: a chat holding a live walk open that needs a fresh build to go on. Its build waits behind the queued heavy run, which waits for that same walk. All three wait until the heavy run gives up at two hours. Fable raised this; Q2 omits it. Fable found no script that builds while holding a browser, so it is uncommon, but a live walk, where a chat edits, rebuilds and looks again, is exactly that pattern. Add it to A's cost.
- The recommendation (A now, B later as its own job) stays sound given one read round.
- Astra 4 should also reach him if it is not fixed (D4).

---

### My overall call

**Build with these changes; the plan does not need to go back to the planner.**
1. Drop piece 2 and add Astra 6 to the very-rare list. Or, if it is kept, add the "build ended" marker with its test, through the stop rule.
2. Add the reservation check to piece 3, with its test.
3. Make Q1's choice B honest about record errors (or add the bounded wait, through the stop rule). Drop choice C. Build B and ask him only about A.
4. Take Astra 4 off the very-rare list: fix it fail-safe and add the PC-check step, or put it to him.
5. Use `code === 0 && !stopping` in `exec`, with its assertion.
6. Add the live-walk standstill to Q2's cost for choice A.
7. On the very-rare list, say plainly that items 2 and 3 need the record unwritable for 14–15 minutes in a row.

Changes: none. No file edited, no commit, no test run.
Rulings: none this session.
