# Read an exported copy of 5f9796376

**Model:** Fable 5.2 (fresh, blind helper). **Time taken:** about 25 minutes by the PC clock (09:29 to about 09:55).

**What I did and did not do**
- Read whole: the brief, the ownership plan (A, B, C, D, E), `pc-places.mjs`, `gatelock.mjs`, `pc-browser.mjs`, `pc-record.mjs`, `handpass/walk-late.mjs`, `push-guard.mjs`.
- Read the code parts of the build diff, the shipping steps' §The checks, the AGENTS line, the traps in `gates-and-deploy.md`, and the full rows of D228, D3993, D3994, D4000, D4016, D4018, D4020, D4021, D4030, D4031, D4032, D4081.
- Read the test files by title plus the parts each finding touches, not every line.
- Ran no test suite and changed no file.
- Ran three small in-memory Node timing checks from the copy's folder to confirm finding 2. They wrote no file, and each started and stopped only its own child process.
- No handoff block was pasted into me and there was no compaction.

No critical finding: I found no way for a heavy run to start beside a *counted* walk, and no permanent stall. One high, two medium, five low.

---

## Findings, ranked

### 1. HIGH (the owner's to decide): a few seconds of trouble writing the record sends a walk off uncounted, and a heavy run can then start beside it

**Setup.** Chat A's walk is booking while another process holds the record's writer for about 4 seconds, or Windows refuses a folder delete in the writer area for about half a second.
- R6 makes the first case likelier: a live process whose writer clean-up is refused now reads as a live writer for as long as the refusal lasts (the plan cites a 2.65 s refusal).
- A slow start-time query on a reused writer number (3 s limit) does the same.

**Action.** `pc.book(walk)` runs. Later, once the writer is free, chat B runs `gatelock.mjs exec … -- npx vitest run`.

**What happens.**
- A merely busy writer gives WAIT with a problem three times; on the fourth round (about 3.7 s) `book` calls `fallback`, which returns `UNCOUNTED`. The walk opens its browsers with no ticket.
- A sharing error that is not `WriterBusy` (thrown by `remove()` in `tryWriter`, or by the rename) reaches `fallback` after one 550 ms retry window.
- Chat B's `drain` reads the record, sees no ticket and starts the suite beside the open walk. Counted walks can also fill all 12 places on top of it.

**What should happen.** D3994: heavy runs keep the PC to themselves, and walks book counted places. A walk that cannot be counted should wait or be refused with the reason. D4018's own reading says a choice that leaves walks uncounted goes to him first.

**What is already known.** Failing open is deliberate and stated: D4020's text, the shipping steps ("light work and browser launches warn and run uncounted"), and the trap telling chats to warn the others before a heavy check. Tests pin it for a broken record.

**What I am raising.** The threshold. Before this build a busy writer made a walk wait; now about 4 seconds of busy sends it uncounted, and no test pins that for a walk. The only safeguard is a chat reading one warning line.

**Cause.** `raptor-port/scripts/pc-places.mjs`:
- `book`, lines 366–374: `if (ticket.writer && failures >= 3) ticket = await fallback(…)`, and the catch branch `ticket = await fallback(job,e)`.
- `fallback`, lines 347–360: returns `UNCOUNTED` for any job type.
- `drain`, lines 446–455: can only see tickets.

**Fix, step by step (smallest form).**
1. In `book`, take the fallback's `UNCOUNTED` only when `job.type === 'light'`.
2. For a walk or browser job with `ticket.writer`, keep the WAIT (named each minute as "PC record busy") and do not count those rounds toward the `failures >= 4` abort. The existing two-hour end still applies.
3. In the catch branch, for a walk or browser job, set `ticket = admission(job) ?? { answer:'WAIT', problem:e.message }`. A persistent non-busy error then ends in the existing bounded refusal "Cannot verify …", which the preload and `launchWalk` already pass on.
4. Put the wider question to him: should a walk ever run uncounted, or always wait or be refused? If refused, three tests change and need the planner under the stop rule: the second half of `direct Chromium launches … fail open on broken storage`, the "few places" case near line 1849, and `Fix2 11 unavailable reservation`. The shipping-steps sentence would then read "light work" only.

**Test (append to `scripts/pc-fixes.test.mjs`; it fails today with UNCOUNTED):**
```js
test('READ 1 a walk waits on a busy writer; it is not sent off uncounted', async t => {
  const { pc, root, messages } = fixture(t)
  const release = tryWriter(root, 'writer')            // another job is mid-write and stays there
  const booking = pc.book(walk)
  const first = await Promise.race([booking, sleep(6000).then(() => null)])
  release()
  const ticket = first ?? await booking
  try {
    assert.equal(first, null, 'the walk went ahead while the record was busy: ' + JSON.stringify(first) + '\n' + messages.join('\n'))
    assert.ok(ticket.id, 'the walk was not counted once the writer was free')
  } finally { if (ticket.id) await pc.close(ticket.id, false) }
})
```
Command, from `raptor-port`: `node --test --test-name-pattern="READ 1" scripts/pc-fixes.test.mjs`

---

### 2. MEDIUM: an interrupted `exec` or `run` can say "the command did not stop; keeping the lock" when the command is dead, and leave the lock behind

**Setup.** Windows. A heavy command with a real process tree is running under `exec`. A real interrupt arrives (Ctrl-C, Ctrl-Break, a closed console).

**Action.** The handler starts a 500 ms timer, then calls `stopTree`, which blocks in `taskkill /T /F`. The kill takes more than about half a second. On an idle PC I measured 190–310 ms for a single process; a dozen workers on a loaded PC will take longer.

**What happens.**
- When the handler returns, Node runs due timers before it collects the child's exit, so the timer wins: `gone` is `false`.
- `exec` prints "the command did not stop; keeping the lock" and exits 130 without releasing.
- The lock then names a dead launcher and a dead command. It reads as "gone" and normally the next heavy run clears it.
- If Windows reuses the dead command's process number first, the lock reads as live for up to two hours and every chat's walks, builds and heavy runs wait.

**What should happen.** The command is confirmed dead and the lock released on the spot, as F3b expects.

**Confirmed.** With the kill taking 191 ms plus a 600 ms pause, from an I/O callback (how a real signal arrives): `gone = false`, child exit code still unset, set a moment later. The same from a timer callback gives `true`. F3b passes because its harness sends the interrupt from a timer and kills one tiny process.

**Cause.** `raptor-port/scripts/gatelock.mjs` lines 502–509: the allowance timer is created before the blocking `stopTree(p)` and judged by the event loop's stale clock.

**Fix, step by step.**
1. Before `stopTree`, register only the close listener: `const closed = …already ended… ? Promise.resolve(true) : new Promise(res => p.once('close', () => res(true)))`.
2. Call `stopTree(p)`.
3. Then wait on the real clock, yielding between looks: `let gone = false; closed.then(() => gone = true); const until = performance.now() + 500; while (!gone && performance.now() < until) await new Promise(r => setTimeout(r, 25))`.
4. Keep the rest as it is. A `setTimeout(…, 500)` created straight after `stopTree` is not enough: it is still measured from the stale loop time.

**Test (append at the end of `scripts/pc-fixes.test.mjs`, after the P6 helpers; fails today on both last assertions):**
```js
test('READ 2 an interrupt whose tree kill takes over half a second still releases', { skip: process.platform !== 'win32' }, async t => {
  const { lock, dir } = fixture(t)
  const script = join(dir, 'cmd.cjs'), inj = join(dir, 'slow-kill.cjs')
  fs.writeFileSync(script, P6_CMD)
  fs.writeFileSync(inj, `const fs=require('node:fs'),cp=require('node:child_process'),{syncBuiltinESMExports}=require('node:module')
const ss=cp.spawnSync
cp.spawnSync=(c,...a)=>{const r=ss(c,...a);if(c==='taskkill')Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,600);return r}
const sp=cp.spawn
cp.spawn=(...a)=>{const p=sp(...a);if(String(a[0]).includes(process.env.P6_TAG))setTimeout(()=>fs.stat('.',()=>process.emit('SIGINT')),800);return p}
syncBuiltinESMExports()`)
  let text = ''
  const child = cp.spawn(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'exec', 'test — heavy',
    '--', process.execPath, script, dir, '5000'], { windowsHide: true, env: { ...process.env, P6_TAG: dir } })
  child.stdout.on('data', d => text += d); child.stderr.on('data', d => text += d)
  t.after(() => { child.kill(); p6Kill(dir) })
  const [code] = await p6Within(once(child, 'exit'), 15000)
  assert.equal(code, 130, text)
  const pid = Number(fs.readFileSync(join(dir, 'pid'), 'utf8'))
  for (let i = 0; i < 20 && p6Alive(pid); i++) await sleep(50)
  assert.equal(p6Alive(pid), false, 'the command outlived the interrupt')
  assert.doesNotMatch(text, /did not stop/, 'exec said the command did not stop, but it had: ' + text)
  assert.equal(status(lock), null, 'exec left the lock behind a command it had stopped')
})
```
Command: `node --test --test-name-pattern="READ 2" scripts/pc-fixes.test.mjs`

---

### 3. MEDIUM (the owner's to decide): a build, unit file or install does queue behind a walk when a heavy run is waiting for that walk

**Setup.** Chat A's walk is running (25 minutes, or a live walk held open). Chat B starts `exec -- npx vitest run`; it takes the lock marked "waiting: drain" and waits for A's walk.

**Action.** Chat C, or chat A itself, runs `npm run build`.

**What happens.**
- The build waits, named each minute as "live heavy process", until the walk ends and then the whole suite ends.
- A light job has no time limit, so it waits as long as that takes.
- If chat A needs that build before it can end its own walk, the three wait on each other until the heavy run's two-hour drain limit.

**What should happen.** D3994 and D4000: short light jobs are "counted but never queue behind a walk". Here they do, one step removed.

**What is already known.** Closing admission first is pinned (`D4020 old lock closes admission first…`, `P4 D1 row 5`) and the shipping steps say a heavy run blocks new starts. D4020's text told him a heavy run waits for walks and light jobs to finish, not that new light jobs wait meanwhile.

**Cause.** `pc-places.mjs` `admission`, lines 237–246: any lock with a `holder-pid`, draining or not, returns WAIT for every job. `gatelock.mjs` line 349: the lock is made before the drain.

**Fix if he wants the ruling kept to the letter.**
1. Let `admission` return a distinct answer for a lock still carrying `waiting: drain`.
2. In `admit` (inside the writer, where the held tickets are known), let a light job through on that answer only while a walk or browser ticket is still held. The heavy run cannot start then anyway.
3. Refuse as now once only light jobs remain, so the heavy run is delayed by at most one short job.
4. Change the two pinned tests with the planner; add a test that a build is granted while a walk holds a draining heavy run back.

Otherwise: say in the report to him that a light job can wait behind a walk in this one case.

---

### 4. LOW: a unit file or install refused for a late booking leaves its ticket counted for up to 14 minutes

**Setup.** The process is suspended a minute or more between publishing a light booking and continuing (the PC slept), and the refresh fails or lands late.

**What happens.**
- `request` removes the ticket only for browser jobs (`if (!light)`, `pc-places.mjs` lines 326–337), then throws "Delayed booking could not be confirmed".
- A unit file or install stops, as the steps say, but its ticket stays: it takes one of the four light places and holds every heavy run's drain back until it expires.
- A build goes on uncounted with its ticket left and never renewed, so it holds a heavy run back after the build has ended.

**What should happen.** A refused job leaves nothing.

**Fix.**
1. Change the guard so the removal runs for every job except a build.
2. For the build, pass the id back so `startJob` can remove it when the build finishes.

**Test:**
```js
test('READ 3 a unit file refused for a late booking leaves no ticket behind', async t => {
  const { pc, file, advance } = fixture(t)
  delayedRecord(t, file, advance, { first: 61000, later: DELAY })
  await assert.rejects(pc.request({ type: 'light', kind: 'unit file' }), /delayed booking/i)
  assert.deepEqual(pc.snapshot().light, [], 'the refused job still counts as a light job')
})
```
Command: `node --test --test-name-pattern="READ 3" scripts/pc-fixes.test.mjs`

---

### 5. LOW: the guard sees a heavy key set by `export` or `env` and lets a walk through with it

**Setup.** Another chat's `exec` is live with launcher number N.

**Action.** `export RAPTOR_GATE_HOLDER=N; node --import ./scripts/pc-browser.mjs scripts/handpass/x.mjs`, or `env RAPTOR_GATE_HOLDER=N node --import …`.

**What happens.**
- The guard skips the `export` step as a plain variable.
- The walk step needs no lock, so nothing is refused.
- The walk then reads itself as inside that heavy run and opens uncounted beside it.

**What should happen.** Section E says these forms "get no membership and are refused". That holds only for commands that need the lock; here the guard can see the key and stays silent. Forgery by hand only, hence low.

**Cause.** `.claude/hooks/push-guard.mjs` lines 177–178 (assignment skipped) and 194–203 (only leading `NAME=` words and `$env:` are checked).

**Fix.**
1. In `steps()`, when `assignment(w)` names `RAPTOR_GATE_HOLDER`, push a step with `typedKey: true` instead of `continue`.
2. In the bash loop, skip a leading `env` word before testing the `NAME=` words.

**Test (append to `.claude/hooks/push-guard.test.mjs`):**
```js
test('READ 4 a key set by export or env is refused too', () => {
  const lock = { owner: 'claude/other — unit\nholder-pid: ' + process.pid, ageMs: 60000 }
  for (const c of ['export RAPTOR_GATE_HOLDER=' + process.pid + '; node --import ./scripts/pc-browser.mjs scripts/handpass/x.mjs',
    'env RAPTOR_GATE_HOLDER=' + process.pid + ' node --import ./scripts/pc-browser.mjs scripts/handpass/x.mjs'])
    assert.ok(refused(verdict(call(c), world({ lock }))), c)
})
```
Command: `node --test --test-name-pattern="READ 4" ../.claude/hooks/push-guard.test.mjs`

---

### 6. LOW: a process's own stuck writer entry blocks its own release at exit

**Setup.** A walk's last write could not remove its writer entry (Windows refused the delete twice), so the removal waits on a timer. The script then calls `process.exit` with every browser closed.

**What happens.**
- `closeNow` calls `tryWriter`, which finds this process's own entry, reads it as a live writer and reports busy.
- Timers cannot run inside the exit event, so the retry never happens.
- After 500 ms: "Could not return place", and the places stay booked 15 minutes. A delay, never an overlap.
- The same applies inside any blocking wait: `drain`'s first read, `status`.

**Cause.** `pc-places.mjs` lines 74–82: an own entry is never removed in line; lines 94–108: removal is timer-only.

**Fix.**
1. Keep a module-level set of this process's released-but-not-yet-removed entry paths.
2. In `tryWriter`, when an owner entry is in that set, try `remove()` on it in line before reporting busy.
3. Clear it from the set on success.

---

### 7. LOW: two tests list D promised are not in the files

- **D1's row for "starting" with the launcher dead.** The job table (`pc-fixes.test.mjs` lines 2984–3027) has rows 1–9, 5b, 10 and 11, but not this one. F4 in `gatelock-expect.test.ts` proves only that the lock is "not gone", not what a walk, build, unit file and install each do.
  - Row to add (it should pass today): `['2b a dead launcher caught at "starting"', (t, lock) => { tryTake('heavy', lock, deadPid()); fs.appendFileSync(join(lock, 'owner.txt'), 'child-pid: starting\n') }, 'WAIT']`
- **D1's guard column.** The plan says the guard's answers are "pinned in the same table test". The guard tests pin another chat's lock, the launcher's own, a stale one and FULL's. They do not pin draining with an inherited number, "starting", an old lock with a live command, or unreadable with an inherited number.

---

### 8. LOW: `exec` prints "released" whether or not it released

`gatelock.mjs` lines 619–620: the result of `releaseIfMine` is dropped and "gatelock: released (the command exited N)" is printed always. It is also printed when the release was refused: an unreadable owner file, or the new "child still alive" check at line 215 hitting a reused number.

**Fix.** Keep the result and print "not released — check status" when it is false.

---

## The open readings

| Reading | Ruling |
|---|---|
| D4032 (a): the one command goes through `gatelock.mjs exec` | **Supported** by his "given to the PC as one command" and by the code. |
| D4032 (b): an older branch's hand-held checks lock is still respected | **Supported** for walks, browser tests, unit files and installs. A new build warns and runs beside it; chats are told so. Worth one line to him. |
| D4032 (c): `take` and `release` by hand stay on the merge lock | **Supported** ("The merge lock is unchanged"); `take` refuses any other lock. |
| D4030 (a)–(d): who plans, builds and reads | **Supported** as matching his "A" and the standing model rules. Nothing in the code bears on them. |
| D4030 (e): dropping the hand hold goes to him first | **Supported**, and honoured by D4032. |
| D4030 (f): the job leaves the Model B trial | **The owner's to decide** (bookkeeping). |
| D4016: no line touches OIL, permissions, the published record or saved data | **Supported**: the lines I read are PC-sharing rules only. |
| D4016: it covers this ruling's own lines too | **The owner's to decide**. |
| D4018: the agents choose the version; a choice leaving walks uncounted or a heavy run sharing the PC goes to him first | **Supported** as a reading. By that reading, findings 1 and 3 are his to see. |
| D4031 (a)–(h): the Sol 6.2 wording trial | **The owner's to decide**. Nothing in this build touches it. |
| D4081: it narrows D4030's "then the PC check, the walk" | **Supported** by his "Fold it" to that exact question. |
| The host's: a walk owns its places for its whole life, given back once by its script | **Supported** by the code. No ruling speaks to the length; the cost is that an idle script keeps its places. |
| The host's: heavy work runs only through its launcher (`exec` / `run`) | **Contradicted in wording**: a bare full unit run or a several-file browser run also takes and owns the hold itself (`startHeavy`; G1 tests it). True in substance: every heavy route has one owning process. |

---

## Explicit negatives: checked, nothing found

- **A walk and a heavy run racing.** The walk's lock check and ticket write sit inside the same writer the heavy run's drain reads through. Either the walk sees the lock or the drain sees the ticket.
- **Two heavy launchers arriving together.** One atomic rename wins; the loser waits. A waiting launcher that is killed reads as gone at once.
- **The "starting" line.** Written before the spawn in both `exec` and `run`. A failed spawn still releases. A failed number write stops the command and waits for it. A `run` stops at that gate.
- **A hold caught at "starting".** Never judged gone by process checks; `release --force` clears it after three missed beats, as the steps say.
- **Membership.** Only `holder-pid` equal to the inherited number counts. A draining lock admits nobody, even its own number. A replaced heavy run no longer counts a process inside. Nothing is remembered.
- **The heartbeat.** It stops when the owner text changes, so an old run cannot refresh a replacement lock. Appended child lines do not change the identity.
- **Walk endings.** Natural end, `finishWalk`, exit with every browser closed, crash with the preload, crash without it, a script's own crash listener, a second error during shutdown, two groups in one process, a child ending each way, a child killed, an owner exiting while a child's browser is open. Each either returns the places once or leaves them to expire. I found no double return and no double pass.
- **The booking clock.** Handover under a minute, checked after the refresh; use under 14 minutes; no revival after `lost()`.
- **Later browsers in a walk.** They ask the group and read no lock file, through both the preload and `launchWalk`. An ended group refuses rather than rebooking silently.
- **A child of a walk whose owner has gone.** Its next launch is refused, never opened uncounted.
- **Ports.** A crash between claiming and writing is reclaimed. A hand-reserved port is never removed by a walk's return. FULL's leftover ports expire at 12 hours.
- **The guard.** A typed key is refused in both shells for the plain forms. A FULL lock is treated like any other. `take` on the checks lock refuses and leaves nothing.
- **The migrated scripts and the three shared starters.** Each exit became `await finishWalk(code)` correctly; the one un-awaited call in `lws226-a-lib.mjs` cannot reject. The drawing check closes both browsers before its plain exit, so it returns its places.
- **Linux.** The command leads its own process group and the stop signals the group. A killed launcher leaves the group protected by its number.
- **Stored-data exclusions.** I raised nothing about a corrupt `places.json`, a stray entry in the writer folder or an invalid old light record.

## Looked at, not raised

- **A heavy run fails at once with "PC record busy"** if the writer is busy 100 ms at its first drain read. Pinned by `Fix2 2`; the planner kept it (O-L4). Safe direction.
- **A reused process number holding a dead lock up to two hours.** Known (O-L5, A6). Finding 2 makes one more route to it.
- **A lock folder with no owner file.** Walks get the bounded error, builds go on. Filed by the planner (O-L7); `release` by hand clears an empty folder.
- **A walk that starts a build while a heavy run waits for it.** Covered as the worst case of finding 3. I found no in-use walk script that holds a browser and starts a build, unit file or install.
- **An `exec` started inside another `exec`** waits two hours on its own parent. No script does this.
- **A child's 3-second limit on asking its owner for a preview.** A slow first preview on a loaded PC would fail the child with "No reply". Timing only, and from before this build.
- **A direct several-file browser run never records how long its hold took** (`setupBrowser` always releases as "not passed"), so its expected finish stays unknown. From before this build; the `exec` route records.
- **The expected finish counts from when the launcher began waiting**, so a long drain inflates the measured length used for D3993's 2½ minutes. The figures are the agents' call.
- **`status` in plain words says "held by …" for a dead lock** until a heavy run clears it. The walk estimate and the guard read it correctly.
- **A drive-letter case difference could load `pc-places.mjs` twice in one process.** I could not confirm it without running; not raised.

## Tidiness note (filed, not fixed)

**Duplicated that should be one**
- `closeNow` repeats `close`'s remove-and-record.
- `finishNow` repeats `finish`'s four lines.
- The short blocking pause is written out in `gatelock.mjs` (`retryOwner`) and again as `pause` in `pc-places.mjs`.
- The figures 12, 2, 8 and 4 are constants in `pc-places.mjs` and literals again in `gatelock.mjs`'s status lines.
- The spawn-protect-record sequence is written twice (`runOne` and `exec`).

**Left that nothing uses**
- `launchWalk`'s `ticket?.inherited` branch (`walk-late.mjs`): no ticket ever carries `inherited`.
- `describe`'s `const held = tickets` alias, and `RESERVE`, which is only reported.
- The guard's comment "Counted commands re-read FULL's bookings and retire only the shared hold" (`push-guard.mjs` line 471), now false and sitting above the line that replaced it.
- `unprotected` is set and never reset (harmless today).

**Misleading names**
- `live` is both the module's set of walk groups and, inside `admission`, the heavy lock's status.
- "gatelock: released" is printed when nothing was released (finding 8).
- "live heavy process" names a launcher that is only waiting to start (finding 3).
- `ownExclusive` now means "inherited a launcher's number", not "owns".
- The guard's header still says a run "takes the lock".
