# Read an exported copy of 5f9796376

**Model** — Codex, GPT-6  
**Time taken** — approximately 11 minutes  
**Verdict — Do not merge yet.**

I found **four critical, two high and three medium defects**. The ownership redesign addresses several earlier faults, but heavy work can still share the PC with work that was correctly booked.

I read the exported copy only. I did not consult another reader's report or the builder's notes. No handoff block was supplied after compaction. I changed no files.

I exercised the suspect paths using the actual code with in-memory substitutes for the filesystem, processes, browsers and clocks. I did not run the full suites or the owner's PC check. The regression tests below are supplied for the host to run.

## 1. Findings, ranked

| Rank | Finding | Severity |
|---|---|---|
| 1 | Clearing a dead lock can temporarily remove its live replacement | Critical |
| 5 | A running walk can lose its places before its browsers stop | Critical |
| 6 | The browser test runner starts an unprotected build command | Critical |
| 8 | A running install can disappear from the count | Critical |
| 2 | Ctrl-C can start another check | High |
| 4 | A crashing walk can record a pass and exit successfully | High |
| 7 | Two usual browser launch routes cannot always share a booking | Medium |
| 3 | The guard misses ordinary ways of typing the holder number | Medium |
| 9 | The launcher can announce a release that failed | Medium |

The finding numbers match my earlier reports.

### Critical 1 — Clearing a dead lock can expose a live heavy run

**Where:** `raptor-port/scripts/gatelock.mjs:136–157, 197–244, 300–321, 368–372`.

**Failure**

1. Chats A and B both identify the same dead heavy holder.
2. A completes the identity and heartbeat checks at lines 309–314, then pauses.
3. B clears the dead lock, takes the lock and starts heavy work.
4. A resumes at line 316 and moves B's lock away.
5. A walk or third heavy launcher checks the PC before A restores the lock.

The third chat sees no lock. It can start alongside B.

I reproduced the interleaving. The original remover returned false and the final owner was correct. During the operation, the live lock disappeared. A final-owner assertion misses the defect.

The ordinary release also has a check-then-remove gap at lines 213–244.

**Fix**

1. Introduce a short, process-owned exclusion mechanism for changes to the checks lock's identity.
2. Use it for taking, breaking and releasing that lock.
3. Re-read the owner and heartbeat after acquiring that protection.
4. Remove only the identity just verified.
5. Release the short protection before waiting for booked jobs to drain.
6. Preserve the merge lock's existing behaviour.
7. Test the interleaving immediately before the rename, including the state visible during the rename.

The writer's unique-entry approach is a useful starting point. A second comparison after moving the directory cannot close the temporary gap.

### Critical 5 — The shutdown clock can start almost a minute late

**Where:** `raptor-port/scripts/pc-places.mjs:182, 313–339, 504–520, 551–553, 849–879`.  
**Test accepting the weaker outcome:** `pc-fixes.test.mjs:2647–2668`.

**Failure**

A grant arrives 59.999 seconds after its confirmation. That handover is allowed. The renewal timer starts when the grant arrives.

Subsequent refreshes fail while the owner remains responsive.

| Time since confirmation | Observed outcome |
|---|---|
| 14 minutes | Booking reports invalid. Shutdown has not started. |
| 14 minutes 59.999 seconds | Shutdown starts. |
| 15 minutes | Another job can reclaim the booking. |

I reproduced those times with the actual `startJob` and a controlled clock.

A browser taking two seconds to disconnect can therefore coexist with a newly admitted heavy command.

There is a second ordering problem. Line 511 updates the confirmation before line 514 checks its age. A successful late timer callback can rescue a booking already too old for use.

This case requires no frozen process and falls outside the plan's stated frozen-owner limitation.

**Fix**

1. Keep the minute renewal interval.
2. Establish a separate shutdown deadline of `confirmed + 14 minutes`.
3. Schedule that deadline from the stored confirmation, including the age at handover.
4. Check the previous deadline before attempting or accepting a renewal.
5. Reset the deadline only following an accepted renewal.
6. Make shutdown irreversible and clear both timers in every finishing route.
7. Replace B5's 14-minute-50-second allowance with the planned 14-minute boundary.

### Critical 6 — The test runner's own heavy build has an unregistered child

**Where:** `raptor-port/scripts/pc-places.mjs:949–975, 987–1010`.

**Failure**

1. A hookless multi-file Playwright run enters its own `startHeavy`.
2. It successfully takes the heavy lock.
3. It starts TypeScript or Vite through `runNode`.
4. The test runner is killed during that build.
5. The build process survives.

The lock records the runner alone. A subsequent chat can judge the holder dead and start work beside the surviving build.

I inspected the owner immediately before and after the simulated spawn. Neither the starting marker nor the command number had been written.

R2 explicitly includes the test runner's own heavy launcher. This build process is its immediate command. The acknowledged surviving-grandchild limit does not cover it.

**Fix**

1. Extract the protected command-start sequence used by `exec` and `run`.
2. Give it the actual lock and holder number.
3. Use it for both build phases when `setupBrowser` has acquired its own heavy hold.
4. Refuse to start if the starting marker cannot be written.
5. Stop and await the command if its number cannot be recorded.
6. Keep the existing outer-launcher behaviour when Playwright is already inside an `exec`.
7. Test both build phases, including a killed runner.

### Critical 8 — A running install can fall out of the record

**Where:** `raptor-port/scripts/pc-places.mjs:117–125, 182, 390–395, 446–449, 504–520, 556–570, 1044–1059`.

**Failure**

1. An install receives a normal light booking.
2. Another writer prevents its minute refreshes.
3. The install remains alive and continues working.
4. Fifteen minutes pass.
5. The writer becomes available and a heavy launcher drains the record.

The install has disappeared. The heavy launcher proceeds.

I reproduced a light count of one before the missed refreshes and zero at the drain, before the install's finish operation.

The quick writer returns `undefined` during contention. Light jobs supply no loss handler. The expiry filter subsequently drops them without establishing that the work stopped.

This is distinct from the documented choice to allow an initially unrecordable job to proceed with a warning.

**Fix**

1. Give a successfully admitted light job a live-owner record that survives missed renewals.
2. Use the recorded process identity and start time to distinguish a live owner from a reused number.
3. Keep the light job in the heavy drain while that owner is confirmed alive.
4. Release on normal completion or confirmed death.
5. Warn when refreshes repeatedly fail.
6. Preserve the existing browser-expiry behaviour and the initial recording-failure policy.
7. Add a test specifically for a previously successful light booking whose owner remains alive.

The existing expiry test at `pc-fixes.test.mjs:228–242` must retain its stopped-job coverage. Distinguish a managed live job from a bare expired ticket.

### High 2 — Ctrl-C can launch the next gate

**Where:** `raptor-port/scripts/gatelock.mjs:455–465, 478–487, 492–512`.

**Failure**

The first gate is running. Ctrl-C invokes the interrupt handler, which waits for the current command's close event.

The ordinary close handler was registered first. It resumes the gate loop, which can launch the next gate before the interrupt handler resumes and exits.

I reproduced this sequence:

```text
START
FAIL unit
START
exit 130
```

The second command can be left running after the user has stopped the launcher.

**Fix**

1. Move the stopping state into the shared run state.
2. Set it synchronously before signalling the current command.
3. Check it immediately before every spawn.
4. Check it again after each awaited gate.
5. Have one finishing route decide whether the lock may be released.
6. Never record an interrupted run as successful.
7. Test that an interrupt produces exactly one start in this scenario.

### High 4 — A crash during a successful finish can become a pass

**Where:** `raptor-port/scripts/handpass/walk-late.mjs:11–13` and `raptor-port/scripts/pc-places.mjs:603–611, 849–879`.

**Failure**

1. A walk calls `await finishWalk(0)` with a browser still open.
2. The browser takes a short time to disconnect.
3. Another pending operation throws an uncaught error.
4. The crash handler joins the existing shutdown.

The original ending has already captured zero. It can record a successful duration and call `process.exit(0)` before the crash handler exits with one.

I reproduced the error being printed, a pass being recorded and exit code zero.

**Fix**

1. Maintain a shared failure state for the current shutdown.
2. Set it immediately on an uncaught exception or rejection, including an error during normal shutdown.
3. Mark every live group as failed before awaiting its existing ending.
4. Recheck failure after browser and preview closure and before registering a pass.
5. Determine the final process exit code after the await.
6. Ensure a crash always wins over a previously requested successful exit.

### Medium 7 — A reserved-preview walk can reject its own direct browser

**Where:** `raptor-port/scripts/pc-browser.mjs:44–56`, `handpass/walk-late.mjs:20–38`, `pc-places.mjs:832–845, 895–898`.

**Failure**

A walk reserves port 4600, declares two browsers and opens its first through the shared starter. It then opens a second browser through the preload.

The preload calls `bookWalk()` without specifying a port. The existing group has port 4600. The comparison treats the missing port as a different reservation and refuses the second browser.

I reproduced the refusal with a free booked place.

**Fix**

1. Distinguish a direct browser requesting no preview from a starter requesting an automatic preview.
2. Let the direct browser join the existing group without changing its preview.
3. Continue refusing a different explicit reservation.
4. Test mixed launches in both orders, including the genuinely conflicting-port case.

### Medium 3 — The guard misses typed holder assignments

**Where:** `.claude/hooks/push-guard.mjs:169–178, 192–205, 487–498`.

I exercised the guard's decision function with simulated commands. The ordinary inline Bash assignment was refused. The following ordinary forms were accepted in cases where the guard promises to refuse a typed assignment:

- A standalone assignment.
- An exported assignment.
- An assignment supplied through `env`.
- A standalone PowerShell environment assignment.

The generic assignment handling can consume a command before the holder-specific check. The initial command filter can also skip the assignment altogether.

A bare full suite can still receive a separate refusal for lacking the lock. I have not counted that as a successful full-suite bypass.

**Fix**

1. Include the holder variable in the preliminary command filter.
2. Identify executable assignments before the general variable-assignment shortcut.
3. Cover Bash assignment prefixes, `export`, `env` and PowerShell environment assignments.
4. Keep quoted examples and ordinary arguments permissible.
5. Check the assignment-specific refusal in the tests, rather than accepting any unrelated refusal.

The acknowledged limitation of trusting an inherited process number remains.

### Medium 9 — The launcher announces a release that failed

**Where:** `raptor-port/scripts/gatelock.mjs:197–216, 248–249, 619–621`.

A command finishes, but its recorded number still appears alive because it has been reused. Alternatively, the owner cannot be read during release.

`releaseIfMine` returns false. The launcher prints that it released the lock anyway.

I reproduced the successful release message with the hold still present.

**Fix**

1. Capture the return value of `releaseIfMine`.
2. Announce release only after confirmed success.
3. Otherwise say that release could not be confirmed and direct the chat to check status.
4. Preserve the command's own exit result.
5. Apply the same reporting discipline to the gate-set and interrupt paths.

---

## 2. Regression tests for the host

These are proposed additions only. I did not put them into the exported copy.

Use the existing helpers in `raptor-port/scripts/pc-fixes.test.mjs`. Run from `raptor-port` in an authorised working copy with a disposable test environment.

```powershell
node --test --test-name-pattern="^Blind " scripts/pc-fixes.test.mjs
```

### Finding 1

```js
test('Blind 1 a stale remover never hides a live replacement', async t => {
  const { lock } = fixture(t)
  const { breakLock } = await import('./gatelock.mjs')
  assert.ok(tryTake('dead', lock, 999999999))
  const judged = status(lock)

  let entered = false, hidden = false, replaced = false
  patch(t, fs, 'renameSync', rename => (from, to) => {
    if (from === lock && !entered) {
      entered = true
      if (breakLock(lock, judged) &&
          tryTake('live', lock, process.pid)) {
        replaced = true
        const result = rename(from, to)
        hidden = status(lock) === null
        return result
      }
    }
    return rename(from, to)
  })

  breakLock(lock, judged)
  assert.equal(hidden, false, 'the live lock disappeared')
  if (replaced) assert.match(status(lock).owner, /^live/)
})
```

### Finding 5

```js
test('Blind 5 shutdown starts at confirmation plus 14 minutes', async t => {
  const { pc, advance } = fixture(t)
  const grant = await pc.request(walk)
  pc.book = async () => grant
  pc.touch = () => undefined
  advance(59999)

  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] })
  let stopped = 0
  const h = await startJob(walk, pc, () => { stopped++ })
  try {
    for (let i = 0; i < 13; i++) {
      advance(60000)
      t.mock.timers.tick(60000)
    }
    assert.equal(stopped, 0)
    advance(1)
    t.mock.timers.tick(1)
    assert.equal(pc.now() - grant.last, 14 * 60000)
    assert.equal(stopped, 1)
    assert.equal(h.valid(), false)
  } finally {
    t.mock.timers.reset()
    await h.finish(false)
  }
})

test('Blind 5b a late timer cannot revive an overdue grant', async t => {
  const { pc, advance } = fixture(t)
  let tick, stopped = 0
  patch(t, globalThis, 'setInterval', () => fn => {
    tick = fn
    return { unref() {} }
  })
  const h = await startJob(walk, pc, () => { stopped++ })
  try {
    advance(14 * 60000)
    await tick()
    assert.equal(stopped, 1)
    assert.equal(h.valid(), false)
  } finally {
    await h.finish(false)
  }
})
```

### Finding 6

```js
for (const phase of [1, 2]) {
  test('Blind 6 register heavy browser build phase ' + phase, async t => {
    const { pc, lock } = fixture(t)
    let calls = 0, before, after
    patch(t, cp, 'spawn', () => () => {
      const current = ++calls
      const p = Object.assign(new EventEmitter(), {
        pid: 999999998,
        exitCode: null,
        signalCode: null
      })
      if (current === phase) before = status(lock).owner
      setImmediate(() => {
        if (current === phase) after = status(lock).owner
        p.exitCode = current === phase ? 1 : 0
        p.emit('close', p.exitCode)
      })
      return p
    })

    await assert.rejects(
      setupBrowser({ workers: 2, projects: [] }, { pc, args: [] }),
      /Browser build failed/
    )
    assert.equal(calls, phase)
    assert.match(before, /child-pid: starting$/)
    assert.match(after, /child-pid: 999999998$/)
  })
}
```

### Finding 8

```js
test('Blind 8 heavy drain waits for a live install after missed refreshes',
  async t => {
    const { pc, root, advance } = fixture(t)
    let tick
    patch(t, globalThis, 'setInterval', () => fn => {
      tick = fn
      return { unref() {} }
    })

    const finish = await startLightJob('install', pc)
    assert.equal(pc.snapshot().light.length, 1)
    const unlock = tryWriter(root, 'writer')
    assert.ok(unlock)
    try {
      for (let i = 0; i < 15; i++) {
        advance(60000)
        await tick()
      }
    } finally {
      unlock()
    }

    let waited = false
    try {
      await pc.drain(async () => {
        assert.equal(waited, false, 'install did not release')
        waited = true
        await finish(false)
      })
      assert.equal(waited, true, 'heavy work started beside the install')
    } finally {
      await finish(false)
    }
  })
```

### Findings 2 and 9

These use simulated commands in a disposable subprocess. The process-stop operations are replaced so the tests cannot stop unrelated jobs.

```js
function blindLauncher(dir, mode) {
  const source = `
    import cp from 'node:child_process'
    import fs from 'node:fs'
    import { PassThrough } from 'node:stream'
    import { syncBuiltinESMExports } from 'node:module'
    import { resolve } from 'node:path'

    const mode = ${JSON.stringify(mode)}
    const gl = resolve('scripts/gatelock.mjs')
    const original = cp.spawnSync
    const kill = process.kill
    cp.spawnSync = (cmd, ...args) =>
      cmd === 'taskkill' ? { status: 0 } : original(cmd, ...args)
    process.kill = (pid, sig) =>
      pid < 0 ? true : kill(pid, sig)

    let starts = 0
    cp.spawn = () => {
      fs.writeSync(1, 'START\\\\n'.replace('\\\\n', '\\n'))
      const p = Object.assign(new PassThrough(), {
        stdout: new PassThrough(),
        stderr: new PassThrough(),
        pid: mode === 'release' ? process.ppid : 999999998,
        exitCode: null,
        signalCode: null
      })
      if (++starts === 1) setImmediate(() => {
        if (mode === 'interrupt') process.emit('SIGINT')
        p.exitCode = mode === 'interrupt' ? 1 : 0
        p.stdout.end()
        p.stderr.end()
        p.emit('close', p.exitCode)
      })
      return p
    }

    delete process.env.E2E_PORT
    delete process.env.SMOKE_PORT
    process.env.GATELOCK_WHO = 'blind'
    syncBuiltinESMExports()
    process.argv = mode === 'interrupt'
      ? [process.execPath, gl, 'run', '--logs',
         ${JSON.stringify(join(dir, 'logs'))}]
      : [process.execPath, gl, 'exec', 'blind - test', '--', 'demo']
    await import('./scripts/gatelock.mjs')
  `
  return cp.spawnSync(process.execPath,
    ['--input-type=module', '-e', source],
    { encoding: 'utf8', timeout: 15000, windowsHide: true })
}

test('Blind 2 interrupt must not start another gate', t => {
  const { dir } = fixture(t)
  const r = blindLauncher(dir, 'interrupt')
  assert.equal(r.status, 130, r.stdout + r.stderr)
  assert.equal((r.stdout.match(/^START$/gm) || []).length, 1,
    r.stdout + r.stderr)
})

test('Blind 9 never announce an unconfirmed release', t => {
  const { lock, dir } = fixture(t)
  const r = blindLauncher(dir, 'release')
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.ok(status(lock))
  assert.doesNotMatch(r.stdout, /gatelock: released/)
  assert.match(r.stdout + r.stderr, /retained|not released|cannot confirm/i)
})
```

### Finding 4

```js
test('Blind 4 crash during finishWalk zero prevents a pass', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } =
      await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(() => { throw Error('crash during normal finish') }, 10)
    await finishWalk(0)
  `, { preload: true })

  assert.match(r.stderr, /crash during normal finish/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})
```

### Finding 7

```js
test('Blind 7 a direct launch joins a reserved-preview group', async t => {
  const { pc, root } = fixture(t)
  const { bookWalk } = await import('./pc-places.mjs')
  reserve(root, 4600, { session: 'one' })
  process.env.WALK_BROWSERS = '2'

  const first = await launchWalk('http://localhost:4600', engine, {}, pc)
  try {
    const direct = await bookWalk(pc)
    const second = makeBrowser()
    await direct.track(second, 'disconnected')
    assert.equal(pc.snapshot().free, 10)
    assert.equal(pc.snapshot().held.length, 1)
    await second.close()
  } finally {
    await first.close()
  }
})
```

### Finding 3

Add these cases to `.claude/hooks/push-guard.test.mjs` using its existing helpers.

```js
test('Blind 3 executable holder assignments are refused', () => {
  const key = 'RAPTOR_GATE_HOLDER=' + process.pid
  for (const input of [
    call(key),
    call('export ' + key),
    call('export ' + key + '; npm run build'),
    call('env ' + key + ' npm run build'),
    ps('$env:RAPTOR_GATE_HOLDER = "' + process.pid + '"')
  ]) {
    const v = verdict(input, world())
    assert.ok(refused(v), input.tool_input.command)
    assert.match(v.refuse, /inherited|never typed/i)
  }
  assert.equal(verdict(call('echo "' + key + '"'), world()), null)
  assert.equal(verdict(ps('Write-Output "' + key + '"'), world()), null)
})
```

```powershell
node --test --test-name-pattern="^Blind " ../.claude/hooks/push-guard.test.mjs
```

The supplied test blocks have not been executed as additions to the repository. The in-memory reproductions establish the underlying behaviours independently.

---

## 3. Missing and incomplete promised tests

I checked the plan's A5 test list, the replacements in D and the agreed exceptions in E together.

| Planned case | What I found |
|---|---|
| A1–A5, writer cleanup | Present. A4's changed bound and attempt count are authorised by E. |
| B1–B4, B7 | Covered, including delayed publication and the earlier refresh cases. |
| **B5** | The test accepts shutdown at 14 minutes 50 seconds. The plan requires 14 minutes. |
| **B6** | Both boundaries are tested for a second local opening. The existing child test covers just below the boundary. The actual child refusal at the boundary is missing. |
| C1–C11 | Substantial coverage. The amended second-crash behaviour is present. The crash-during-successful-finish order is missing. |
| **C12** | Two groups with one still open are covered. The promised two-groups-both-closed case is missing. |
| **D1** | The table at `pc-fixes.test.mjs:2973–3026` omits the guard column and the dead-launcher-with-starting-marker row. Separate tests cover portions of those outcomes. |
| D2 | Present using controlled waits. |
| **D3** | The two tests at lines 3037–3052 manufacture a live holder. They do not exercise the promised live `exec` and both waiting jobs together. |
| D4 | Present. |
| **E1/E2** | The shared starter checks under 100 ms, with a timer that may never fire during the operation. The preload case checks no timing bound. Neither establishes the promised 50 ms limit. |
| E3/E4 | Covered under the renumbered expired-opening and replacement-holder cases. |
| F1–F3 | Present, including failed stopping and ordinary interruption. |
| **F4** | The test at `gatelock-expect.test.ts:57–73` manufactures the starting state. It does not kill a launcher at that point or request a build against the resulting hold. |
| F5/F6 | Present. The surviving-grandchild limit is pinned explicitly. |
| **F7** | `pc-fixes.test.mjs:3377–3394` invokes a simulated test project with an inherited number. The promised actual launcher-to-Vitest route remains unproved. |
| **G1** | The second launcher and a direct `take` are exercised. A bare full unit runner waiting behind the first launcher is missing. |
| G2/G3/G5 | Present. |
| **G4** | Covers two typed forms. It misses the assignment forms in finding 3. |

One additional mismatch in D's replacement list is worth correcting. The new warning in `pc-fixes.test.mjs:1295–1305` is still checked with `/shared/i`. That word comes from the holder's name, so the test can pass without establishing that the required warning was issued.

Use an assertion matching `Cannot confirm a heavy run` instead.

For the timing tests, measure elapsed delay through the end of the operation as well as timer ticks. A timer cleared before its first callback cannot establish that the driver remained responsive.

## 4. Complete route and ownership check

There is no changed app screen. The visible signs are the command's messages, status display, refusal, exit result and booking history.

| Route or object | Expected visible sign and working action | Result |
|---|---|---|
| Heavy runner's own build | Holder, starting marker and current command number | Critical 6 |
| Walk child requesting its parent's preview | Parent supplies a usable address and owns the place | Checked |
| Direct and shared browser launches together | Same group's remaining places work | Medium 7 |
| Crash during normal shutdown | Error, unsuccessful exit, no pass | High 4 |
| Ctrl-C during a gate set | Current command stops, no next command starts | High 2 |
| Killed launcher with a registered live child | Hold remains visible until the command ends | Checked |
| Killed launcher during registration | Starting marker protects the hold | Code checked, integration test missing |
| Two removers and a replacement holder | Replacement stays continuously visible | Critical 1 |
| Light booking during lost refreshes | Heavy drain still sees the live job | Critical 8 |
| Delayed walk booking | Shutdown before the booking can be reclaimed | Critical 5 |
| Ordinary `exec` | One command keeps the hold through its steps | Checked |
| Full `run` | Gates use the same hold throughout | Checked apart from interruption |
| Heavy command's completion | Accurate release result | Medium 9 |
| Build and install | Counted from the outer command through its work | Checked apart from lost refreshes |
| One unit file | Counted as light work | Checked |
| Several unit files | Exclusive hold | Checked in code |
| One browser test file | Places per worker, including extra browser allowance | Checked |
| Browser suite | Exclusive hold | Checked apart from direct build |
| Automatic port | Returned with its booking | Checked |
| Separately reserved port | Stays with its owner across launches | Checked apart from mixed group |
| Writer recovery | Dead writer cleared, live writer never displaced by age | Checked |
| Guard | Appropriate refusal and corrective command | Medium 3 |
| Merge lock | Hand acquisition and release remain available | Checked |
| Finished desktop walk | Unknown or excessive wait sends it to GitHub | Checked in code |
| Phone or unfinished walk | Remains local | Checked in code |
| Document checks and sends | No booking required | Checked |

### Explicit negatives

- I checked the automatic port publication and failed-publication cleanup and found nothing else to raise.
- I checked simultaneous requests for the last browser places and found nothing to raise.
- I checked the holder's second admission check under the record writer and found nothing to raise.
- I checked writer cleanup retries, repeated release calls and dead-writer recovery and found nothing to raise.
- I checked the delayed handover's refusal and same-id renewal and found nothing else to raise.
- I checked the preview's missing-build refusal and child-requested preview and found nothing to raise.
- I checked normal browser close, confirmed immediate exit and uncertain immediate exit and found nothing else to raise.
- I checked the owner-child acknowledgement route and found nothing else to raise.
- I checked ordinary heavy command registration and stopping after failed registration and found nothing else to raise.
- I checked selection of the last registered gate and found nothing to raise.
- I checked Linux process-group signalling and Windows tree-stop selection in the source and found nothing else to raise.
- I checked the merge-lock exception, rejection of manual checks holds and removal of manual membership and found nothing to raise.
- I checked single-file browser classification, ordinary option handling and install aliases and found nothing else to raise.
- I checked the unchanged send route and the expected-finish calculation and found nothing else to raise.

These negatives describe the code read. They are not claims of successful real-browser or operating-system runs.

## 5. Open readings

I ran the readings command for the six named rulings. It returned **zero formally marked open readings**. The full rows nevertheless contain the interpretations named in the brief, which I have judged separately below.

| Ruling | Interpretation | Judgment |
|---|---|---|
| D4016 | The change concerns PC-sharing rules, with none of the reserved subject matter involved | **Supported** by the scope of these changes. |
| D4016 | Astra's wording responsibility includes this ruling's own lines | **Supported** by the instruction covering wording in this build. |
| D4018 | Agents choose the implementation using measurements | **Supported** by the delegated design work. He did not expressly name the chooser. |
| D4018 | A departure from the required protections goes back to him | **Supported**. |
| D4030(a) | A Fable helper plans and checks pieces while Opus builds | **Supported**. Reusing precisely the same helper and its memory is **the owner's to decide** if material. |
| D4030(b) | Independent blind plan and build reads | **Supported** by the review arrangement. The exact reader exemptions and claim that no other review is owed are **the owner's to decide** where standing obligations remain. |
| D4030(c) | Fable resumes the previous outstanding duties and independently designs scenarios | **Supported** for the called-for Fable involvement. The full reinstatement of every previous duty is **the owner's to decide**. |
| D4030(d) | Previous wording and implementation arrangements otherwise continue | **Supported** in their original context. D4037 subsequently changed the general wording arrangement. |
| D4030(e) | Removing the hand hold required the owner's answer | **Supported**, subsequently answered by D4032. |
| D4030(f) | Leave the Model B trial | **The owner's to decide** from D4030 alone. |
| D4030(f) | Separate PC check followed by an unchanged-screen walk | **Contradicted** by the later D4081. |
| D4030(f) | The owner retains the live-merge decision | **Supported**. |
| D4031(a) | Show the trial later | **Supported**. Making completion of step 4 a prerequisite is **the owner's to decide**. |
| D4031(b) | Compare both original writing and adjustment of drafts | **The owner's to decide**. |
| D4031(c) | Eight rulings and the proposed subject mix | **The owner's to decide**. |
| D4031(d) | Blind comparison, concealed identities and annotated results | **Supported** as a fair experimental design. The precise presentation is **the owner's to decide**. |
| D4031(e) | Check model availability before the trial | **Supported** as a practical prerequisite. |
| D4031(f) | Claude hosts and reports both costs | **The owner's to decide**. |
| D4031(g) | A trial alone changes no permanent writing appointment | **Supported**. D4037 provides the later actual appointment. |
| D4031(h) | The question authorises a trial | **Supported** as a reasonable reading of the request. |
| D4032(a) | Use `exec` for the combined command | **Supported** as the intended operating instruction. |
| D4032(b) | Respect an older branch's hand hold during changeover | **Supported** by D4020, including the documented build exception. |
| D4032(c) | Merge-lock hand acquisition and release continue | **Supported** explicitly by leaving the merge lock unchanged. |
| D4081 | The PC check counts as this job's walk and only the separate unchanged-screen walk is skipped | **Supported** directly by the choice to fold it in. |

**Host's reading.** A walk retaining its peak booking from first launch through confirmed shutdown is supported by the ownership plan. The three normal-return routes are consistent with one owner. The code does not fully achieve that promise under findings 4 and 5.

The absolute statement that all heavy work runs only through `exec` or `run` is **contradicted** by the planned and implemented test-runner `startHeavy` route. Chats should use the documented launcher. The automatic fallback still needs the same protection.

## 6. Looked at, not raised

- **Older branches overlapping a new walk.** D4020 expressly accepts that temporary exposure.
- **Browsers started outside the agreed counting routes.** D4021 expressly accepts the unusual-route gap. Finding 7 involves two usual routes.
- **A completely frozen owner losing its booking.** The plan explicitly states that limit. Finding 5 uses a responsive owner.
- **A worker surviving both its launcher and registered command.** R2 explicitly excludes that case. Finding 6 concerns an immediate unregistered command.
- **A reused launcher number keeping the PC held.** The plan acknowledges the bounded delay. Finding 9 concerns the inaccurate release message.
- **Four hours of beating followed by two hours to staleness.** Deliberate hung-run behaviour.
- **A plain exit with browsers still open.** The retained fifteen-minute booking is the intended conservative outcome.
- **A second error during crash shutdown.** Amendment E expressly allows the bounded shutdown to continue.
- **An initially unreadable record allowing warned, uncounted work.** Explicitly documented. It remains an operational limitation.
- **An unreadable owner with a numeric inherited value.** Explicitly retained by R7.
- **Historical FULL records and old lock formats.** I excluded harm confined to existing stored records, as requested.
- **Whether a child's crash should automatically fail an otherwise successful parent script.** The present code distinguishes confirmed closure from the parent's result. I found no ruling requiring a different verdict.

## 7. Instructions and remaining real-world evidence

Two instructions still disagree with the finished design:

- `gates-and-deploy.md:180–181` describes a manual checks command confirming ownership and registering itself. That route has been removed.
- `gates-and-deploy.md:226–228` describes an interrupt releasing the lock and a killed holder being cleared immediately. The later passages at lines 268–277 correctly describe exceptions.

Remove the obsolete manual procedure and make the earlier interruption paragraph agree with the later one. Also correct the unconditional **ALWAYS release** wording at `gatelock.mjs:17,23`.

After the defects are addressed, D4081 still requires the owner's permission for the real PC check. Keep the screenshots, logs and normal walk record. Include:

1. Two simultaneous walks.
2. A heavy run waiting behind a walk and light job.
3. A normal browser close, `finishWalk`, and a crash on Chromium and WebKit.
4. A crash during an already-started successful finish.
5. Ctrl-C during the first gate with proof no second gate starts.
6. A killed direct browser runner during its build.
7. Failed registration and a surviving command.
8. Multi-command exclusivity and refusal of a manual hold.
9. The promised surviving-worker checks for the full unit suite, multi-file browser tests and Tracker smoke.
10. The go-live record and port checks in the plan.

The separate walk of unchanged application screens is waived by D4081.

## 8. Tidiness, filed only

**Is anything duplicated that should be one?**

Yes. The protected launch sequence is repeated across the heavy launchers and absent from the runner's own build. The synchronous and asynchronous ticket removals also repeat the same ticket-selection operation. Share the identity-sensitive parts while retaining the different waiting behaviour.

**Is anything left that nothing uses?**

`walk-late.mjs:29–30` checks `ticket.inherited`. The current child booking return at `pc-places.mjs:724–740` supplies no such property. The associated preview environment value is still written, but that production read cannot succeed through this route. Remove the obsolete shortcut after confirming the pipe-based preview tests.

**Is any name misleading?**

The `stopping` flag sounds like the launcher's stopping state, yet only the signal handler can see it. `childAlive` considers the latest numeric child entry, while `holderGone` separately handles the later starting marker. The distinction deserves one clearly named representation of the latest command state. The guard's comment at line 471 also still describes retiring FULL's shared hold immediately before the replacement comment explains the opposite.

---

**Recommendation:** Return this build for another correction round. Resolve the four critical ownership failures before spending the owner's time on the real PC check.

**Walk:** No real PC check performed. D4081's combined check remains outstanding.  
**Rulings:** None this session.  
**Changes:** None. No commit or push.