# Fix read — Astra 1 seat (the record and the lock after every ending), chat 444, 16 Dec 26. Saved verbatim from its output file.

# Read an exported copy of ad40ecddf1

**Seat** — Astra 1, the record and the lock after every ending  
**Model** — Codex, GPT-6. The brief designates GPT-6.3 Astra. I cannot independently verify the precise variant.  
**Time taken** — Approximately 11½ minutes, 22:50–23:02 Singapore time, 16 December 2026.  
**Copy prepared** — Export commit timestamp 22:40:56. The supplied diff was written at 22:39:36.

The handoff job blocks, earlier reports, judgements and mid-build checks were withheld as described. I received no pasted handoff block after compaction. I opened the past-misses sheet only after my independent code read.

First and last lines of the supplied diff, respectively:

```text
diff --git a/.claude/hooks/push-guard.mjs b/.claude/hooks/push-guard.mjs
     try { create(join(dir, port + '.json'), ticket); return ticket }
```

**Verdict — Three confirmed findings. Two high, one medium. No new critical finding.** I would return the fixes for correction before the PC check. All three have failing reproductions in scratch.

## 1. High — A failed assertion can still become a successful walk

**Setup.** A walk has a browser open. A final check compares the errors collected during the walk with an empty list. One collected error contains Playwright's familiar closed-browser message.

**Action.** The check fails while `finishWalk(0)` is closing the browser.

**Observed.** The assertion failure is printed with the explanation that the walk was closing its browsers. The process exits **0**, records **one successful walk**, and returns all 12 places.

**Expected.** Exit 1, no success entry, all 12 places returned.

**Cause.** `pc-places.mjs`, `crashRoute`, lines 622–640, particularly 626–629. The exception checks whether the message *contains* the closed-browser wording. An `AssertionError` quoting that wording qualifies.

The return bypasses both the failed-group flag and the process crash flag. Consequently `shutdown` at 910–913 and `walk-late.mjs` `finishWalk` at 11–14 both see success.

This violates piece 2's explicit promise that a thrown check fails the walk.

**Fix steps**

1. Keep the named `TargetClosedError` exception.
2. For the text alternative, require an ordinary Playwright error with the actual closed-target message on its first line, allowing the API prefix. Exclude assertion and other unrelated error types.
3. Send every other error through the existing failure path at 631–640.
4. Keep both existing positive closed-error tests and add the negative test below.

## 2. High — An adopted preview can be released while its walk is still using it

**Setup.** A direct browser opens first and automatically books port 4600. Its chat separately reserves 4601. A starter joins the existing group using 4601.

**Action.** The owning chat releases 4601 while both browsers remain open. Another session reserves that number. The original group then opens another browser on 4601.

**Observed.** The release succeeds. The later browser accepts `http://localhost:4601` despite the reservation now belonging to the other session.

**Expected.** The active booking protects 4601 until the group ends. A later starter cannot use another chat's reservation.

This can give a walk pictures or results from the wrong build. The reproduction establishes the incorrect address admission. It does not need two real preview servers.

**Cause**

- `pc-places.mjs`, `bookWalk`, lines 928–946, saves the adoption solely in `group.adoptedPort`.
- `createPC.ownsPort`, lines 490–493, checks ownership once. The adopted number never reaches the published ticket.
- `pc-record.mjs`, `releasePort`, lines 164–179, protects only `t.port`. That remains 4600.
- On subsequent openings, `bookWalk` lines 931–942 accepts the remembered number without checking its current ownership.

The numbered-first route already has protection through its published ticket. The new direct-first route lacks the corresponding protection.

**Fix steps**

1. After the automatic booking is ready, perform the adoption under the existing record writer.
2. In that operation, verify that the same booking still exists, is usable, and that the separate reservation still belongs to this chat.
3. Publish the adopted number alongside the automatic number on that ticket. Leave the automatic number unchanged for children.
4. Make `releasePort` refuse either number used by an active ticket, including a forced port release.
5. Revalidate a numbered opening if the reservation could have changed during a wait. Fail the group on lost or unverifiable ownership.
6. On confirmed shutdown, return the automatic reservation only. The separate reservation remains the chat's until explicitly released.

## 3. Medium — A clean ending can excuse another group's forced ending

**Setup.** Two groups exist in one process, as covered by the new C12 tests. One group's booking reaches 14 minutes without confirmation. The other has a slower ordinary browser close.

**Action.** The overdue group's expiry callback starts its forced close. The script calls `finishWalk(0)`. The first browser's disconnection rejects its outstanding operation with Playwright's closed-target message.

**Observed.** The log reports the expired booking, then says the rejection was ignored. The process exits **0**, records **one pass**, and returns all 12 places.

**Expected.** The forced interruption fails the process. Neither group contributes a successful timing.

**Cause.** `pc-places.mjs`:

- `startJob.expire`, 520–530, correctly forces the overdue ending.
- `bookWalk.end`, 880–883, marks that group forced.
- `crashRoute`, 626–629, excuses the error if **any** live group is ending voluntarily.
- `groupEnded`, 648–650, can remove the forced group before Node dispatches its rejected promise.
- `shutdown`, 910–913, permits the other group's successful timing.

The single-group mid-build correction works. Its exception is still process-wide.

**Fix steps**

1. Keep forced-ending information for the whole overlapping shutdown, including the dispatch of pending rejected promises.
2. Suppress a closed-target exception only when it can safely be attributed to voluntary shutdown. If attribution is unavailable and a forced shutdown overlaps, fail the walk.
3. Keep the failed result visible through `finishWalk` and the exit-time history check.
4. Test the forced browser closing both before and after its clean neighbour. Simply replacing `.some()` with `.every()` is insufficient once the forced group has left `live`.

I rate this medium because the two-owner arrangement is principally a test-process case. The failure is nevertheless reproducible in an arrangement the specification explicitly covers.

## Reproduction code

I appended the following tests to a scratch copy of `pc-fixes.test.mjs`. The saved copy redirects its relative imports to the exported source. The code below uses the original relative import spelling so the host can append it directly using the usual scratch-copy procedure.

**Finding 1**

```js
test('Seat1 assertion describing a closed target still fails', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    import assert from 'node:assert/strict'
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(()=>assert.deepEqual(
      ['page.click: Target page, context or browser has been closed'], []),10)
    await finishWalk(0)`, {preload:true})
  assert.match(r.stderr,/AssertionError/)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],
    [1,0,12],r.stderr)
})
```

**Finding 2**

```js
test('Seat1 adopted preview stays reserved until its group ends', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '2'
  const { releasePort } = await import('./pc-record.mjs')
  reserve(root, 4601, { session:'one' })
  const a = await directFirst(pc)
  const b = await launchWalk('http://localhost:4601', engine, {}, pc)
  assert.equal(walkAddress(b), 'http://localhost:4601')
  assert.equal(pc.snapshot().held.length, 1)
  const released = releasePort(4601)
  if (released) reserve(root,4601,{session:'two'})
  const ports = pc.snapshot().ports.map(p => p.port).sort()
  await b.close()
  let wrong
  if (released) {
    const c = await launchWalk('http://localhost:4601',engine,{},pc)
    wrong = walkAddress(c)
    await c.close()
  }
  await a.close()
  await pc.endWalk()
  assert.deepEqual({released,ports,wrong},
    {released:false,ports:[4600,4601],wrong:undefined})
  assert.equal(releasePort(4601), true)
})
```

**Finding 3**

```js
test('Seat1 an overdue group beside a clean ending is still forced', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const {finishWalk} = await import('./scripts/handpass/walk-late.mjs')
    const old = globalThis.setInterval
    let tick
    globalThis.setInterval = fn => { tick=fn; return {unref(){}} }
    const a = await open()
    globalThis.setInterval = old
    delete process.env.RAPTOR_WALK_GROUP
    const other = createPC({sample:async()=>0,busy:async()=>false})
    await launchWalk(null,{launch:async()=>make('slow')},{},other,
      async()=>({close:async()=>{}}))
    pc.now = () => Date.now()+14*60000
    a.once('disconnected',()=>Promise.reject(
      Error('page.click: Target page, context or browser has been closed')))
    void tick()
    await finishWalk(0)`, {preload:true})
  assert.match(r.stderr,/booking expired/i)
  assert.match(r.stderr,/page.click/)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],
    [1,0,12],r.stderr)
})
```

**Command for all three**, using my existing scratch copy:

```powershell
Set-Location 'D:/raptor-work/444/read-astra1/raptor-port'
$env:TEMP = $env:TMP = 'D:/raptor-work/444/scratch-astra1'
node --test --test-name-pattern=Seat1 'D:/raptor-work/444/scratch-astra1/seat1.test.mjs'
```

Result **0 passed, 3 failed**, each at its intended assertion. Both false-pass tests obtained `[0,1,12]` against `[1,0,12]`. The port test obtained `released: true` and the other session's address.

## Record and lock after every ending

These are the outcomes I checked, including the next reader's treatment of what remains. Line numbers refer to the exported copy.

| Ending or order | Recorded outcome and next reader | Source and function |
|---|---|---|
| Normal successful heavy command | Removes its own lock, then writes one successful duration. The next chat can take the lock. | `gatelock.mjs` `release` 215–248, `recordHold` 190–194, `endHold` 509–520 |
| Failed command or refused preview before launch | Releases without a successful duration. Preserves the command failure. | `gatelock.mjs` `runAll` 483–505, `exec` 630–648 |
| Ctrl-C during `exec`, including a coincident zero exit | The stopping flag prevents success. A confirmed close permits release. Exit 130. | `gatelock.mjs` `releaseOnSignal` 523–540, `endHold` 509–520, `exec` 645–648 |
| Ctrl-C during `run` | Stops the sequence before another gate. No successful duration. My separate scratch check also confirmed the lock disappeared after the simulated close. | `gatelock.mjs` `startProtected` 457–470, `runOne` 471–481, `runAll` 494–504 |
| Command will not stop | Keeps the lock and exits 130. A remaining live command number protects it. A final `starting` marker survives a dead launcher until the age rule or appropriate manual recovery. | `gatelock.mjs` `releaseOnSignal` 529–538, `holderGone` 105–115, `breakReason` 292–296 |
| Marker write fails | No command starts. No successful timing. | `gatelock.mjs` `startProtected` 459–462 |
| Numeric child write fails | Keeps the starting marker, tries to stop the command, and awaits its end. The run fails. A refusal to stop leaves the protection in place on interruption. | `gatelock.mjs` `startProtected` 463–469, `runOne` 479, `exec` 645 |
| Release refused | Reports that release failed, retains the lock and omits success history. My scratch check confirmed that the next light request waited behind the live number. | `gatelock.mjs` `release` 215–218, `endHold` 514–516 |
| Lock removal throws | Reports uncertainty and preserves the command result. An intact owner with both processes gone is recoverable by the next taker. I verified this with an injected removal failure and a second take. | `gatelock.mjs` `endHold` 513–519, `take` 371–375 |
| Parent killed | A registered live command keeps the hold. Once both numbers are dead, the next reader can recognise the abandoned hold. The starting-marker exception still applies. | `gatelock.mjs` `childAlive` 95–99, `holderGone` 105–115, `membership` 75–90 |
| Reused process number | Earlier numeric child entries are ignored when a later number exists. A live last number remains conservative protection. The writer separately checks process birth. | `gatelock.mjs` `childAlive` 95–99, `holderGone` 113–115, `pc-places.mjs` `abandoned` 38–59 |
| Two chats booking together | The non-empty writer directory serialises publication. The second admission check occurs under that writer. The next full update removes expired tickets and orphaned automatic ports. | `pc-places.mjs` `tryWriter` 65–114, `atomic` 117–126, `update` 175–208, `request` 283–309 |
| Heavy run races a walk | Heavy takes the draining lock first and waits for the existing counted work. A new booking checks the heavy hold again before publication. New short jobs wait or meet the guard refusal under D4186. | `gatelock.mjs` `take` 343–369, `handOver` 334–340, `pc-places.mjs` `admission` 228–247, `drain` 457–465 |
| Normal walk ending | Confirmed browser closure returns the ticket and automatic port. Successful history waits for a clean process exit. | `pc-places.mjs` `shutdown` 884–913, `startJob.completed` 543–548, `close` 408–428 |
| Immediate exit after confirmed closes | Synchronous return with a bounded retry. Both closed groups can return independently and each record one success. | `pc-places.mjs` `releaseAtExit` 601–616, `closeNow` 432–448 |
| Immediate exit with an open browser | Leaves its booking to expire, without a success entry. The next reader still counts it until expiry. | `pc-places.mjs` `releaseAtExit` 606–614, `update` 181–189 |
| Crash during shutdown | Ordinary thrown errors and unhandled rejections now fail the walk. The two exceptions in findings 1 and 3 remain. | `pc-places.mjs` `crashRoute` 622–640, `walk-late.mjs` `finishWalk` 11–14 |
| Dropped child connection | The owner marks shutdown uncertain and abandons the booking to expiry. A confirmed child close returns its slot normally. | `pc-places.mjs` `childBrowser` 703–770, `acceptChild` 817–852, `shutdown` 899–913 |
| Overdue minute check | At 14 minutes the expiry callback runs before renewal. It cannot revive that booking. Browser-test workers receive interruption and teardown checks expiry again. | `pc-places.mjs` `startJob` 520–537, `setupBrowser` 1058–1068, 1081–1086 |
| Busy writer | A counted walk waits, reports and eventually gives up at two hours. My scratch clock check confirmed the bounded failure without an uncounted start. | `pc-places.mjs` `book` 362–398 |
| Sharing refusal | Continuous `EBUSY` or `EPERM` waits a minute before the warned fallback. An ordinary intervening wait resets that minute. Known capacity and the heavy lock are checked at fallback. | `pc-places.mjs` `book` 371–385, `fallback` 347–359 |
| Damaged record or missing permission | The warned fallback remains immediate after ordinary short retries, subject to the known-capacity and heavy-owner checks. | `pc-places.mjs` `book` 377–385, `fallback` 347–359 |
| Light job ends | Returns its own ticket once and writes the light-history result, including failure. My separate exit-0 and exit-3 checks both passed. | `pc-places.mjs` `startJob` 540–568, `closeNow` 432–448, `record` 449–455, `pc-record.mjs` `setup` 86–97 |
| Direct, numbered and child browser openings | Ordinary mixed openings now share the intended booking. The separately adopted reservation remains vulnerable as in finding 2. | `pc-browser.mjs` launch wrappers 38–59, `walk-late.mjs` `launchWalk` 21–46, `pc-places.mjs` `bookWalk` 863–957 |
| Preview port released | An ordinary numbered ticket blocks release. Automatic cleanup checks the ticket ID. The adopted-number omission is finding 2. | `pc-record.mjs` `releasePort` 164–179, `ownedPort` 183–190, `returnPort` 204–208 |

## Tests run

All five requested commands were run separately from `raptor-port`. None reached the five-minute waiting limit.

| Test file | Result |
|---|---:|
| `scripts/pc-fixes.test.mjs` | 290/295 initially |
| `../.claude/hooks/push-guard.test.mjs` | 78/78 |
| `src/testing/gatelock-expect.test.ts` | 41/41 |
| `src/testing/gatelock-beat.test.ts` | 9/9 |
| `src/testing/pc-record.test.ts` | 29/29 |

The three Vitest commands warned that the sandbox would not let their outer light-job booking create the normal shared writer directory. Their test assertions passed. Those runs do not prove successful admission against the owner's real shared record.

### Five initial failures

| Test | Observed and disposition |
|---|---|
| `F H1 concurrent driver ticks under 250ms`, line 271 | A worker encountered `EPERM` removing `writer.lock` through `tryWriter` line 81. Focused rerun passed with a 9 ms worst pause. The original removal failure remains evidence of a transient Windows contention problem. |
| `direct Chromium launches …`, line 435 | The first launch waited for a free place and exceeded its 12-second subprocess limit. Focused rerun passed, including the damaged-record route. The initial reason for the wait was not conclusively isolated. |
| `P6 F2`, line 3269 | The attempted stop took 3,061 ms, exceeding the assertion's limit. Sandbox stop restriction. Host rerun required. |
| `P6 F3b`, line 3319 | The command reached its own finish marker despite the interrupt. Sandbox stop restriction. Host rerun required. |
| `READ 2`, line 3613 | The command remained alive after the interrupt. Sandbox stop restriction. Host rerun required. |

I independently started a disposable Node child and tried the same Windows tree-stop operation. Windows returned **Access denied**, and the child completed normally. This establishes the restriction in this session.

`P3 C11 without the preload` passed here. The general browser preload was not inherited by that test.

Eight additional scratch checks passed covering interrupted `run`, refused release, simulated slow tree stopping followed by delayed close, recovery after thrown removal, the two-hour writer bound, interrupted sharing-refusal continuity, and light exits with codes 0 and 3.

The three new finding tests failed as intended.

## Past misses

I compared the original repro sheet after the independent read. The six accepted cases remain accepted under D4187. I found no worsening of those six.

| Earlier finding | Verdict | Evidence |
|---|---|---|
| Astra 1, stale breakers | **Not closed — accepted** | `gatelock.mjs` `breakLock` 312–322 retains the pre-rename and post-rename checks and their narrow intervening race. |
| Astra 5, almost-minute-late handover | **Not closed — accepted** | `pc-places.mjs` `request` 313–339 and `startJob` 526–538 retain the minute-check schedule. |
| Astra 5b, overdue renewal | **Closed** | `pc-places.mjs` `startJob` 530 checks expiry before `touch`. Test 3906–3922 passes. |
| Astra 6, build phase 1 | **Not closed — accepted** | `pc-places.mjs` `build` 1002–1004 starts TypeScript through `runNode` without child registration. |
| Astra 6, build phase 2 | **Not closed — accepted** | The same `build` function starts Vite without registration. The fix does not leave an ended build number protecting a later suite. |
| Astra 8, long install missing refreshes | **Not closed — accepted** | `pc-places.mjs` `update` 181–182 still expires the ticket. `startJob` 530–537 applies forced expiry only where a loss callback exists. |
| Astra 2, interrupted `run` starts another gate | **Closed** | `gatelock.mjs` `runAll` 495, `runOne` 473 and `startProtected` 458. Blind 2 passes. |
| Astra 4, crash during successful ending | **Original reproduction closed. Nearby fault remains.** | `crashRoute` 634–640 and `finishWalk` 14 fix the original case. Lines 626–629 still excuse a failed assertion under finding 1. |
| Astra 7, direct browser joining numbered group | **Original reproduction closed. New neighbouring fault.** | `bookWalk` 928–946 permits the direct join. The reverse order introduces finding 2. |
| Astra 3, typed holder assignments | **Partly closed, as expressly narrowed** | `push-guard.mjs` `steps` 177–180, 197–207 fixes the selected executable forms. `verdict` 491 still ignores a standalone assignment. The original full Blind 3 fails. |
| Fable 5, `READ 4` | **Closed** | `push-guard.mjs` `steps` 179–180, 197–207 and `verdict` 498–499. The original `READ 4` passes in scratch. |
| Astra 9 and Fable 8, false release announcement | **Closed** | `gatelock.mjs` `endHold` 514–519 checks the result and catches removal errors. Both supplied tests pass. |
| Fable 1, busy writer admits uncounted walk | **Closed** | `pc-places.mjs` `book` 374–376, 390–397. The six-second writer test passes, as does my two-hour clock check. |
| Fable 2, slow tree stop leaves dead lock | **Closed by the code read and simulated stop. Real Windows confirmation outstanding.** | `gatelock.mjs` `releaseOnSignal` 530–537 starts the two-second deadline after the stop call returns. The real `READ 2` encountered the sandbox restriction. |
| Fable 4, refused light ticket | **Not closed — accepted** | `pc-places.mjs` `request` 326–336 retains the browser-only immediate return attempt. |
| Fable 6, own writer removal refused at exit | **Not closed — accepted** | `tryWriter` 95–108 and `closeNow` 432–448 retain asynchronous writer cleanup and bounded synchronous exit release. |
| Mid-build forced ending followed by a closed error | **Single-group case closed. Multiple-group case not closed.** | `bookWalk.end` 880–883 marks the forced ending. `crashRoute` 626 still permits another closing group to excuse its error, as proved in finding 3. |

Fable 3 is settled by D4186. The heavy check receives priority.

The additional promised D1 guard cases, D1 row 2b, B6 exact-boundary child case and both-closed-groups C12 case are present. The bare full-unit run behind a live `exec` remains the host's PC check.

### Original standalone guard cases

I checked the original broader Blind 3 separately. All three standalone forms below still receive no refusal. Piece 6 explicitly selected the executable forms for this rewrite, so I classify these as an existing scope limitation rather than a fourth regression.

```js
test('Residual standalone assignments', () => {
  const k = 'RAPTOR_GATE_HOLDER=' + process.pid
  const cases = [call(k),call('export ' + k),ps('$env:' + k)]
  assert.deepEqual(cases.map(c => refused(verdict(c,world()))),
    [true,true,true])
})
```

```powershell
node --test --test-name-pattern=Residual 'D:/raptor-work/444/scratch-astra1/guard-original.test.mjs'
```

Actual result `[false,false,false]`. The early command filter in `verdict` at line 491 runs before the revised assignment handling. If full standalone refusal is wanted later, that filter must also recognise holder assignments, retaining the two echo negatives.

## Existing test integrity

**No existing test was weakened, removed, newly skipped or changed beyond the three authorised changes.**

- `Fix4 1`, `pc-fixes.test.mjs` 1304, now requires the actual heavy-run warning.
- `R5 2`, 1832–1856, advances the clock by 61 seconds for the few-places case and requires one wait. It still checks the uncounted answer, exactly three places and the warning. The other capacity cases retain their behaviour.
- `R5 7`, 2131–2141, gives the wrong-port case sufficient browser capacity and requires the reservation-specific refusal. Its no-success assertion remains.

The D1 row at 3018 is additive. The Windows-only condition on the newly added `READ 2` is appropriate to its Windows tree-stop setup.

The original broader Blind 3 was an earlier scratch reproduction. Its deliberate narrowing in the new permanent test is documented in piece 6. It was not an existing permanent test silently weakened.

## Looked at, not raised

- **The first concurrent-writer and direct-launch test failures.** Both deserve the host's clean-PC rerun. I could not establish a changed-line regression or a repeatable incorrect booking result from either initial failure.
- **An owner file removed before a failed directory removal.** The existing removal operation could leave an empty directory. The revised launcher reports uncertainty. I found no new false success or unsafe automatic release arising from the change.
- **A surviving grandchild after its registered command ends.** This is the ownership plan's explicit R2 limit, covered by P6 F6.
- **A crashed child whose browser shutdown the parent can confirm.** The existing C6d test explicitly permits the owner to remain certain. The fix preserves that distinction.
- **A live reused last child number delaying recovery.** The conservative protection is deliberate. The dropped build-registration proposal would have made this worse. That proposal was not implemented.
- **A single forced ending followed by a closed rejection.** The permanent test passes. Finding 3 requires the additional overlapping group.
- **Older stored booking and lock formats.** I found no forward failure that depended on reporting old stored data as a defect.

## Explicit negatives

Outside the three findings, I found no additional defect in the changed handling of launcher start protection, ownership checks, successful history ordering, failure history suppression, interrupt sequencing, refused or thrown final release, busy-writer waiting, sharing-refusal continuity, overdue renewal, normal walk closure, immediate exit, child acknowledgement, light-job history, numbered-first mixed openings, or the selected guard assignment forms.

I found no new route by which a heavy command starts beside a **counted** job, and no new failure that stalls every chat.

## Tidiness

- **Duplication.** The two production launch paths now share start protection and final release appropriately. The new launcher tests repeat some child-process substitution machinery already present in the P6 tests. A shared test helper would reduce maintenance.
- **Unused additions.** None found. Both `ownedPort` and `walkCrashed` have production callers.
- **Misleading names.** `counted` in `pc-places.mjs` `book`, line 363, really means a browser booking. Light jobs are counted too. A name such as `browserJob` would describe the distinction more accurately.

## Rule lines

1. **`.claude/rules/shipping.md` 98 — Pass.** The exception matches D4186, `admission` 228–247 and `lockVerdict` 463–483. The fuller working rule at `how-we-work.md` 92 supplies the wait-or-refusal detail. No contradiction, lost safeguard or unnecessary bulk.
2. **`raptor-port/docs/shipping-steps.md` 38–39 — Pass.** The merge aside correctly warns that losing the folder setting targets the checks lock, where manual `take` is refused. This agrees with `gatelock.mjs` 12–14, `take` 345–348 and `exec` 622–648. It preserves the separate merge-lock safeguard without changing the procedure.

## Closing

The exported working tree remained clean. All added reproductions and diagnostic outputs are under `D:/raptor-work/444/scratch-astra1`. No source or document was changed, committed or pushed.

**Walk:** NOT DONE — the owner's PC check remains with the host under D4184. Real Windows process termination still needs confirmation outside this sandbox.

**Rulings:** None this session.