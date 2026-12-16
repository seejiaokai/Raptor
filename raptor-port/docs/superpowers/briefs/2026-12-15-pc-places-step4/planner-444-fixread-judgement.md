# [PC-PLACES] step 4 — the planner's judgement of the fix read round, and the next work order (a fresh Fable, chat 444, 16 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/444/planner-fixread-brief.md. Its scratch files kept beside it: planner-444-proto.diff.txt, planner-444-extra-p2.mjs.txt, planner-444-extra-p3.mjs.txt.

Fable 5.2 (claude-fable-5-2), the planner's seat — about 25 minutes. I changed no file in the working folder (checked: no tracked change), committed nothing. Everything of mine is under `D:/raptor-work/444/planner2/`.

Unlike the rewrite, I built this design on a scratch copy and ran it. Prototype diff: `D:/raptor-work/444/planner2/proto.diff` (145 lines). Tests I appended: `extra-p2.txt`, `extra-p3.txt`. Full-suite results: `full-base.txt` (before), `full-new.txt` (after).

## 1. Piece 2: the design decision — no excuse at all

**Decision.** Delete the exception. From a walk's first browser to the process's exit, any error that reaches crash handling fails the walk: exit 1, no pass, places returned. Nothing is recognised by its text, by which group is ending, or by who started the ending.

**Why this ends the family.** Every fault in it was a way for the excuse to match something it should not, or to be switched off at the wrong moment:
- R1: matched by text.
- The mid-build fault and R4: matched by "some group is ending".
- R2 and R10: the crash route's lifetime.

With no excuse there is nothing left to match. A narrowed excuse still has to recognise Playwright's error by its text (the piece 2 check found the real error carries no name of its own) and attribute it to one group, which Node gives no way to do. That would be a fourth patch of the same idea, which D4128 says to stop.

**What it costs on a real walk.**
- A walk that calls `finishWalk(0)` while one of its own steps is still waiting (a step not awaited, or an intercepted page request still in flight) now exits 1 with the closed error printed, and is run again.
- This is the rule walks already live under when they end by closing their own browser: on `main` plain Node exits 1, and in this build the crash route does the same because the group is not yet "ending" (the piece 2 check's case X5).
- Of 4,255 walk scripts, 24 use `finishWalk` and 14 intercept requests. The rest end by `browser.close()` and pass routinely, which is the evidence that well-written walks leave nothing pending.
- So I do not expect routine failures, but I cannot prove zero. The PC check settles it (steps below).
- The remedy for a script that is hit: await or catch its step, or `await page.unrouteAll({ behavior: 'ignoreErrors' })` before `finishWalk`.

**Two small ordering changes go with it** (ablation on the scratch copy showed each is needed):
1. `finishWalk` waits one turn of the event loop after the browsers are closed and before choosing the exit code. An error raised at the last disconnect is then reported, by the crash route or by Node itself. This is R2.
2. In `shutdown`, the group stays live until its places are returned (`groupEnded` after the return, not before). An error in that gap then fails the walk through the crash route and the places still come back. This is R10's gap.

**Checked on the scratch copy:**
- R1 — `Seat1 assertion describing a closed target still fails` and `A2 assertion quoting closed text…` pass.
- R2 — `A2 rejection at the final disconnect still fails finishWalk` passes.
- R4 — `Seat1 an overdue group beside a clean ending…`, `A2 an unrelated clean group…` and `A2 a lost booking cannot be excused…` pass.
- R10 — passes with its expectation changed to exit 1, 12 places free, no pass.
- Piece 2 tests — `Blind 4 crash…`, `Blind 4 unhandled rejection…` and `Blind 4 a closed error after a forced ending…` pass unchanged. The two "leaves the pass alone" tests fail, by design (they change; see the work order).
- P3 C4, C7, all C11 (including `once the last group has ended a crash behaves as plain Node`) and both C12 pass unchanged.

**PC-check steps that replace the old one** (real Chromium and WebKit):
- (a) An ordinary walk ending `await finishWalk(0)` with browsers open and nothing pending exits 0, records a pass and prints no error.
- (b) The same walk with one step left waiting exits 1 with the closed error printed, places back, no pass. Ended by `await browser.close()` instead, it also exits 1.
- (c) A throw during the closing exits 1.
- If (a) fails with nothing of the script's pending, that is a real fault under D4184 (c). The fallback is then a narrowed excuse, read once more.

## 2. Verdicts R1–R10

| # | Verdict | Reason |
|---|---|---|
| R1 | **FIX** (piece A) | A false pass. Gone with the excuse. |
| R2 | **FIX** (piece A) | A false pass. The one-turn wait in `finishWalk`. |
| R3 | **FIX** (piece B) | Risks pictures of the wrong build, so never "very rare" under (a). The adopted port is written on the booking, under the record's writer. |
| R4 | **FIX** (piece A) | A false pass. Gone with the excuse. |
| R5 | **NOT A FAULT** | See below. |
| R6 | **ACCEPT — his call, loose fit** | See below. No code. |
| R7 | **NOT A FAULT worth a change** | Nobody names a PowerShell variable `$RAPTOR_GATE_HOLDER`, and a refusal errs on the safe side. Leaving it keeps the guard file untouched in a fix with no reread. |
| R8 | **FIX, as a by-product of piece B** | The adoption now retries for 2 seconds. `FXR 1` passes as written. Trouble lasting longer refuses the walk with the true reason, which is a designed refusal. |
| R9 | **FIX** (piece C), falling back to ACCEPT | See below. |
| R10 | **NOT A FAULT under the new design** | The same error now fails the walk in this gap as in any other, and the places return. `FXR 3` is adopted with its expectation changed. |

**R5.** The number the child names is this booking's own automatic port. The booking system gives it to nobody else, and it is probed as silent when allocated. The child can therefore only reach this group's own build or a page that fails to load. It also has no real route: a child learns that number only once the owner has served its preview, or from someone typing it in by hand. The work order's sentence was looser than the child route, which predates this build. Closing it means changing the owner–child exchange, which is not worth doing without a read.

**R6.** The typed-key spellings (`env -u`, several names in one `export`, `declare -x`, three PowerShell forms, a line naming no tool) cannot be closed by listing more spellings: a chat can always put the assignment in a script file. Piece 6 was already the second attempt. The trigger is a chat deliberately typing another chat's heavy-run number, against D4032. That is not normal use, and it is not an instant coincidence or outside failure either, so it does not fit reading (a)'s trigger; only its harm fits. It therefore needs his explicit yes.

**R9.** Very rare by trigger and older than this build, but it stalls every chat until one clears it. The fix is three lines using the pattern `breakLock` already has. If any test other than the one named in piece C changes colour, drop piece C and list R9 for him instead.

## 3. Additions to his very-rare list (plain words)

**7. A chat types another chat's heavy-check number in an unusual way (needs your yes; it fits your reading only by its harm).**
- The guard refuses the plain ways of typing it; several unusual spellings get through.
- This takes a chat breaking the rule on purpose, not bad luck.
- Harm: two heavy checks run together, so a slow or falsely failed run, repeated. The app and its data cannot be touched.
- A real fix replaces the visible number with a secret one each heavy check hands only to its own commands: about 2–3 hours in the lock's shared code, plus one read. I recommend accepting now and filing that as a later job.

**8. Only if piece C is dropped: Windows refuses to delete the PC lock's folder at the instant a heavy check ends.**
- Walks and short jobs are refused, and heavy checks wait, until a chat clears the lock with one command. The check that hit it is told to look.
- Harm: refused or waiting runs, for minutes if noticed and up to two hours for a waiting heavy check if not.

**For him to know, not a rare fault.** A walk that ends while one of its own steps is still running now fails at the end and is run again. It is the same rule as for a walk that closes its own browser, and the cost of having no exception to get wrong.

## 4. Work order for Astra

Test-first; the stop rule stands. About 2 to 2½ hours of building. The planner checks pieces A and B as built, as for pieces 1–3 (D4030).

**Piece A — no excuse.** Files: `raptor-port/scripts/pc-places.mjs`, `raptor-port/scripts/handpass/walk-late.mjs`.
1. `crashRoute` (lines 624–630): delete the two comment lines and the whole `if ([...live].some(group => group.ending && !group.forced) && …) { … return }` block. The own-listener line stays first. Add the comment: no error is excused at any moment; a step still waiting when the browsers close fails the walk, as under plain Node.
2. `end` in `bookWalk` (lines 880–883): back to `function end(code) { return group.ending ??= shutdown(code) }`. `group.forced` goes; nothing else reads it.
3. `shutdown` (lines 912–913): replace `groupEnded(group)` / `return ticket.finish(false,group.uncertain)` with `try { return await ticket.finish(false,group.uncertain) } finally { groupEnded(group) }`. `passed` is judged where it is now.
4. `finishWalk` (line 14): inside the `try`, after `await endWalks(final)`, add `await new Promise(resolve => setImmediate(resolve))`. The `finally` line is unchanged.
- **Failing tests to adopt, as written:**
  - `Seat1 assertion describing a closed target still fails`
  - `Seat1 an overdue group beside a clean ending is still forced`
  - `A2 assertion quoting closed text is not a Playwright close`
  - `A2 an unrelated clean group cannot excuse a forced close`
  - `A2 rejection at the final disconnect still fails finishWalk`
  - `A2 a lost booking cannot be excused by a second clean group`
- **Adopted with a changed expectation (my design):** `FXR 3`, retitled "a closed error landing while the return is retried fails the walk and the places still return". Expect status 1, 12 free, 0 passes. Text in `extra-p2.txt`.
- **New, in `extra-p2.txt`:**
  - `PL2 without the preload a rejection at the final disconnect still exits 1 with no pass`
  - `PL2 a clean finishWalk zero with nothing pending still exits 0 with one pass under the preload`
- **Existing tests that change (stop rule, named):**
  - `Blind 4 TargetClosedError during finishWalk zero is printed and leaves the pass alone`
  - `Blind 4 the real closed message during finishWalk zero is printed and leaves the pass alone`
  - Both now expect status 1, 0 passes, 12 free, the error printed and no "(ignored" words. Retitle "…fails the walk like any other error".
- **Must stay green, unchanged:** P3 C1–C7, all P3 C11, both P3 C12, P3 C6a–d, P3 C3b, and `Blind 4 crash…`, `Blind 4 unhandled rejection…`, `Blind 4 a closed error after a forced ending…`.

**Piece B — an adopted port is written on the booking.** Files: `raptor-port/scripts/pc-places.mjs`, `raptor-port/scripts/pc-record.mjs`.
1. `createPC`: add `adoptPort(id, port)`. It calls `update(held => { const t = held.find(t => t.id === id); if (!t || !ownedPort(root, port, { session, branch })) return false; t.adopted = port; return true })`. It does not catch; a thrown read is the caller's to retry. `ownsPort` stays.
2. `pc-record.mjs` `releasePort` (line 171): `tickets.some(t => t.port === port || t.adopted === port)`. This check already sits before the forced branch.
3. `bookWalk`, the `else if (port)` branch: keep only the mismatch refusal, reading `group.port || group.adoption?.port`. Remove the `ownsPort` check and `group.adoptedPort` from there.
4. After `const ticket = await group.ready`, inside one `try { … } catch (e) { slot.finish(); throw e }`:
   - `validate(group)`.
   - If `port && !group.port`: refuse "Use one reserved preview port for the group." when `group.adoption` holds a different port.
   - Otherwise `group.adoption ??= { port, done: … }` and `await group.adoption.done`.
   - `done` runs `retryIO(() => ticket.id ? pc.adoptPort(ticket.id, port) : pc.ownsPort(port), 2000)`.
   - A throw after the retries becomes `InvalidBooking('Cannot read the port reservation for P: <reason>. Retry the walk.')`.
   - A false answer becomes `InvalidBooking('Check the port reservation for P')`.
   - `slot.finish()` marks the group failed, as today.
5. Nothing else changes: the child route, the automatic port and `snapshot` are as now. The reservation stays the chat's own after the walk.
- **Failing tests to adopt, as written:**
  - `Seat1 adopted preview stays reserved until its group ends`
  - `A2 adopted port cannot be released under a running walk` (my copy adds one line, `releasePort(4601,true)` is false)
  - `A2 after release and reassignment a walk must not use a different chat's preview`
  - `FXR 1 a sharing blip on the port read at adoption must not fail the walk`
- **Not adopted:** `A2 child cannot explicitly select the automatic number after adoption` (R5).
- **Must stay green, unchanged:** all seven `Blind 7`, the `S6` preview cases, the three `R5 7 caught refusal…`, `R5 7 a refused child port…`, `R5 preview an automatic child…`. The 17 tests that need Playwright did not run on my copy; the host must run them, among them `Owner exit closes the real automatic preview…` and `direct Chromium launches…`.
- **PC-check step to add:** direct browser first, then a starter on a reserved port; `gatelock.mjs port --release <that port>` mid-walk is refused, and succeeds after the walk.

**Piece C — release in one atomic step.** File: `raptor-port/scripts/gatelock.mjs`, `release` (line 246).
1. Replace `rmSync(lock, …)` with: `const aside = \`${lock}.released-${process.pid}-${Date.now()}\``, then `renameSync(lock, aside)`, then `try { rmSync(aside, { recursive: true, force: true }) } catch {}`. `recordHold` stays after it.
2. A refused rename throws as before: `endHold` prints "could not be confirmed", the lock stays whole, and the next taker clears it because its launcher is gone.
- **Failing test to adopt:** `FXR 2`, adapted because of the design. The patch triggers on the lock path or a path starting with the lock path plus `.released-`. The "release could not be confirmed" assertion is dropped (the release now succeeds). The walk booking afterwards stays. Text in `extra-p3.txt`.
- **Existing test that changes (stop rule, named):** `Launcher keeps the command result when final lock removal throws`. Patch `renameSync` where the source is the lock, not `rmSync`. Same four assertions, with `status(lock).owner` still holding `holder-pid`. Mine is `PL9` in `extra-p3.txt`.
- **Must stay green, unchanged:** `Blind 9`, P6 F1–F8, P7 G1–G3, `READ 2`, and the three Vitest files (`gatelock-expect`, `gatelock-beat`, `pc-record`). I could not run the Vitest files on my copy.
- **Drop rule:** any other test changing colour drops this piece, and R9 goes on his list.

**The guard is not touched.** `push-guard.test.mjs` must stay 78 of 78.

**My scratch result with all three pieces:** 311 tests, 290 pass. Against the unchanged copy's 17 failures (all needing Playwright, absent there), the only new failures are the four named above: the two `Blind 4` excuse tests, the `Launcher…` test, and the R5 test not adopted.

**Docs for the host:**
- `gates-and-deploy.md`'s `finishWalk` passage (near line 278) and `shipping-steps.md` line 205 gain: "A step still waiting, or any error, up to the exit fails the walk; nothing is excused."
- Plan part E: replace the excuse sentence with the same, and add "an adopted port is written on the booking".

## 5. The read question (his call)

- **Piece A** is a deletion plus two one-line orderings. It leaves less to read than before, and I ran it against every reader's test. It is not a design change large enough to ask him for a read.
- **Piece B** is about 25 new lines in the port code, where a mistake means pictures of the wrong build.
- Under D4184 both may go straight to his PC check, with the planner's check of each built piece (D4030), which is not a new read round.
- If he wants one narrow blind read, piece B is the place: one fresh Astra, about 15 minutes, on `bookWalk`'s adoption block, `adoptPort` and `releasePort`.
- I lean to no extra read, because the PC check can exercise it directly. Put it to him plainly; do not decide for him.

## 6. Wording notes

**Evidence sheet (D4188).** "On Windows a missing permission and a file briefly in use look the same to the booking code. So where the rule says a walk starts uncounted 'at once' when permission is missing, on his PC it first retries for the full minute, then warns and runs uncounted. A damaged record still goes at once. Cost: one minute's wait in a case that should not arise. No code change; told to him because the rule's words and the build differ by that minute."

**Rule line (`.claude/rules/shipping.md` line 98; Astra writes it, D4037).** The sentence should end: "…count as light jobs and never queue behind a walk unless a heavy check is already waiting for it; then they wait or are refused until that check finishes (D4186)." It is an unscoped rule file, so it goes live with the job on his "merge live", not as notes. The how-we-work page's line 92 already says "wait or are refused".

Changes: none in the working folder. Rulings: none this session.
