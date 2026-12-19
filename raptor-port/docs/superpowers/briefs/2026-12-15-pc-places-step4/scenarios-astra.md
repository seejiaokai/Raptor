# [PC-PLACES] step 4 — Astra’s Windows PC check

**Chat 407 · Independent scenario design · Read only**

I read the exported copy of `5f9796376`, including the ownership plan and its amendments, the seven requested rulings, the current commands and implementation, and both earlier scenario lists. I changed no files and ran no checks.

**I recommend 18 scenarios, allowing about 1 hour 50 minutes.** The most important question is whether the PC can be given to the next chat while the previous check is still running. The second is whether a walk can leave the PC unnecessarily occupied.

This is the job’s walk under **D4081**. Obtain the owner’s agreement to use his PC before starting. Keep the usual walk record, screenshots and logs for every step. Skip the separate walk of unchanged app screens.

The instructions below are for the host and helper. The commands and technical references are included so they can run the same experiment and judge it independently.

---

## 1. Common preparation — 7 minutes

### Setup

Use three disposable working copies, with their own dependencies and build folders.

| Copy | Version | Purpose |
|---|---|---|
| A | `5f9796376` | First new chat |
| B | `5f9796376` | Second new chat |
| C | Older `main`, with step 2 but without step 4 | Changeover |

Use the following directory names for the rehearsal. If the host has already prepared different locations, change only these three assignments.

```powershell
$A = 'D:\raptor-work\407\pc-A\raptor-port'
$B = 'D:\raptor-work\407\pc-B\raptor-port'
$C = 'D:\raptor-work\407\pc-C\raptor-port'

$R = 'D:\raptor-work\407\walks\2026-12-15-pc-places'
```

Use separate PowerShell terminals for A, B, C and the observer. Open additional terminals in A or B when a scenario needs another independent request.

Check the versions before starting.

```powershell
git -C $A rev-parse HEAD
git -C $B rev-parse HEAD
git -C $C rev-parse HEAD
git -C $C branch --show-current

Test-Path "$A\scripts\pc-places.mjs"
Test-Path "$B\scripts\pc-places.mjs"
Test-Path "$C\scripts\pc-places.mjs"

Select-String -Path "$C\scripts\gatelock.mjs","$C\scripts\pc-record.mjs" `
  -Pattern 'RAPTOR_GATE_LOCK|RAPTOR_PC_RECORD|RAPTOR_GATE_HISTORY'

node --version
npm.cmd --version
```

Confirm C honours all three disposable settings, including any history default derived from its disposable lock. Do not use C if that cannot be established.

The host should arrange a quiet PC with the other chats. The disposable bookings cannot keep unrelated real work out.

### Disposable settings

The host should prepare this common PowerShell setup **outside the repositories** for use during the authorised rehearsal. No such file was created by this review.

```powershell
$A = 'D:\raptor-work\407\pc-A\raptor-port'
$B = 'D:\raptor-work\407\pc-B\raptor-port'
$C = 'D:\raptor-work\407\pc-C\raptor-port'
$R = 'D:\raptor-work\407\walks\2026-12-15-pc-places'

function Set-Trial {
    param(
        [string]$Copy,
        [string]$Case,
        [string]$Tag
    )

    $folder = @{ A=$A; B=$B; C=$C }[$Copy]
    if (-not $folder) { throw 'Unknown checkout' }
    Set-Location -LiteralPath $folder

    $script:CaseRoot = "$R\$Case"
    $env:RAPTOR_GATE_LOCK = "$CaseRoot\checks-lock"
    $env:RAPTOR_PC_RECORD = "$CaseRoot\record"
    $env:RAPTOR_GATE_HISTORY = "$CaseRoot\heavy-history.jsonl"
    $env:CLAUDE_CODE_HOST_SESSION_ID = "trial-$Copy"
    $env:HP_SHOTS = "$CaseRoot\pictures\$Tag"
    $env:HP_OUT = "$CaseRoot\pictures\$Tag\result.json"
    $env:TRIAL_TAG = $Tag

    foreach ($name in @(
        'CI','RAPTOR_GATE_HOLDER','RAPTOR_LIGHT_TICKET',
        'RAPTOR_WALK_GROUP','RAPTOR_WALK_PREVIEW',
        'WALK_PORT','WALK_BROWSERS','WALK_LATE_MS',
        'HP_URL','HP_STATE','NODE_OPTIONS','APP_URL',
        'E2E_PORT','SMOKE_PORT','SMOKE_PART',
        'GATELOCK_BEAT_MS','GATELOCK_MAX_BEAT_MS',
        'SN_ONLY','SN_CSS','SN_JS','PORT'
    )) {
        Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
    }

    New-Item -ItemType Directory -Force -Path `
        $CaseRoot,$env:HP_SHOTS,"$CaseRoot\logs" | Out-Null

    Get-Location
    Get-ChildItem Env:RAPTOR_GATE_LOCK,Env:RAPTOR_PC_RECORD,Env:RAPTOR_GATE_HISTORY
    Get-Date -Format o
}

function Show-Trial {
    Get-Date -Format o
    node scripts/gatelock.mjs status
    node scripts/gatelock.mjs status --json
}

function Start-TrialWalk {
    param([string]$Engine,[string]$Ending,
          [int]$Seconds=12,[int]$Peak=1)
    $env:WALK_PORT = 'auto'
    $env:WALK_BROWSERS = "$Peak"
    node --import ./scripts/pc-browser.mjs "$R\walk.mjs" `
        $Engine $Ending $Seconds
    Write-Host "Exit $LASTEXITCODE"
}

function Start-TrialHeavy {
    param([string]$Name,[int]$Seconds=20,[int]$Result=0)
    node scripts/gatelock.mjs exec "$Name" -- `
        node "$R\timer.mjs" $Name $Seconds $Result
    Write-Host "Exit $LASTEXITCODE"
}

function Start-TrialLight {
    param([string]$Name,[int]$Seconds=20)
    node "$R\light.mjs" $Name $Seconds
    Write-Host "Exit $LASTEXITCODE"
}
```

`Set-Trial A S06 A1` means use A’s `raptor-port`, scenario S06’s disposable state and A1’s pictures. Every terminal involved in S06 uses **S06**, with its own tag. A repeated experiment gets a fresh case name, such as S06b.

Begin with a new rehearsal root. Never reuse an earlier run's evidence folder.

**Do not pre-create the lock folder.** Its existence means occupied. The record folder is created by the booking code. The heavy history is a file.

All three settings are necessary.

| Setting | Code that reads it |
|---|---|
| `RAPTOR_GATE_LOCK` | `gatelock.mjs:42,73`, `pc-places.mjs:168`, `push-guard.mjs:528` |
| `RAPTOR_PC_RECORD` | `pc-places.mjs:168–172`, `pc-record.mjs:8`, `ci/walk-send.mjs:219` |
| `RAPTOR_GATE_HISTORY` | `gatelock.mjs:166–191` |

The browser and light histories live **inside the disposable record folder** as `history.jsonl` and `light-history.jsonl`. The third setting only redirects the heavy history.

Do not use the test processor override. The PC check must see the real Windows processor readings.

### Harmless test commands

The host should save these three small helpers as UTF-8 files in `$R` before running the rehearsal. They use the checkout they are launched from. They make no changes to the application.

**`timer.mjs`**

```javascript
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const [name, seconds, result = '0'] = process.argv.slice(2)
const file = join(process.env.HP_SHOTS, 'events.log')
function mark(event) {
  const line = `${new Date().toISOString()} ${name} ${event} pid=${process.pid} parent=${process.ppid}`
  appendFileSync(file, line + '\n')
  console.log(line)
}
mark('START')
await wait(Number(seconds) * 1000)
mark('END')
process.exitCode = Number(result)
```

**`light.mjs`**

```javascript
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const { startLightJob } =
  await import(pathToFileURL(resolve('scripts/pc-places.mjs')))
const [name, seconds] = process.argv.slice(2)
const finish = await startLightJob('unit file')
console.log(new Date().toISOString(), name, 'LIGHT START', process.pid)
await wait(Number(seconds) * 1000)
await finish?.(true)
console.log(new Date().toISOString(), name, 'LIGHT END')
```

This is a light-job stand-in. It must never be counted as evidence that a real unit file uses the right route.

**`walk.mjs`**

```javascript
import { pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import { appendFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const lib = await import(pathToFileURL(
  resolve('scripts/handpass/tf-walk-c-lib.mjs')))
const [size, ending, seconds = '12'] = process.argv.slice(2)
const folder = process.env.HP_SHOTS
const tag = process.env.TRIAL_TAG
function mark(message) {
  const line = `${new Date().toISOString()} ${tag} ${message} pid=${process.pid}`
  console.log(line)
  appendFileSync(join(folder,'events.log'), line + '\n')
}
async function open(engine, name) {
  mark(`REQUEST ${name}`)
  const w = await lib.openWorld(engine)
  mark(`OPEN ${name} ${w.page.url()}`)
  w.browser.once('disconnected', () => mark(`CLOSED ${name}`))
  await w.page.screenshot({path:join(folder,`${name}.png`)})
  mark(`PICTURE ${name} errors=${JSON.stringify(w.errors)}`)
  return w
}
mark('pc-walk-v1')
const first = await open(size,'first-'+size)
await wait(Number(seconds)*1000)

if (ending === 'close') {
  await first.browser.close()
  mark('EXIT AFTER CLOSE')
  process.exit(0)
}
if (ending === 'closefail') {
  await first.browser.close()
  process.exit(1)
}
if (ending === 'natural') {
  await first.browser.close()
  mark('NATURAL END')
} else if (ending === 'throw') {
  throw Error('TRIAL deliberate walk failure')
} else if (ending === 'reject') {
  await Promise.reject(Error('TRIAL rejected top-level await'))
} else if (ending === 'unhandled') {
  void Promise.reject(Error('TRIAL unhandled rejection'))
  await wait(5000)
} else if (ending === 'abrupt') {
  mark('EXIT WITH BROWSER OPEN')
  process.exit(0)
} else if (ending === 'fail') {
  process.exitCode = 1
  await lib.finishWalk()
} else {
  if (ending === 'second') {
    await open(size === 'D' ? 'P' : 'D','second')
    await wait(8000)
  }
  if (ending === 'reuse') {
    await first.browser.close()
    await open(size === 'D' ? 'P' : 'D','replacement')
    await wait(8000)
  }
  if (ending === 'child') {
    const child = spawn(process.execPath,
      [process.argv[1],'P','finish','8'],
      {stdio:'inherit',env:{...process.env,TRIAL_TAG:tag+'-child'}})
    mark(`CHILD ${child.pid}`)
    const [code] = await once(child,'exit')
    mark(`CHILD EXIT ${code}`)
    if (code !== 0) process.exitCode = 1
  }
  mark('FINISH REQUESTED')
  await lib.finishWalk()
  mark('ERROR AFTER FINISH')
}
```

`D` uses real Chromium at the traffic walk's desktop size. `P` uses real WebKit at its touch-screen size. Both sign in and picture the real built application through its existing shared starter.

Source: `tf-walk-c-lib.mjs:20–64`, `walk-late.mjs:11–45`.

### Observation and evidence for every scenario

Use the observer terminal from **B**, unless B is deliberately unavailable.

```powershell
Set-Trial B S01 observer
Show-Trial
```

For timed observations, in a separate observer terminal:

```powershell
while ($true) {
    Get-Date -Format o
    node scripts/gatelock.mjs status --json
    Start-Sleep -Milliseconds 500
}
```

Save its output to the case’s logs folder. Stop the observer with its own Ctrl-C when finished.

For the faster changes, also take a Windows process trace. The helper should capture the process number, parent, creation time and command of the launcher and its descendants before the interruption and until the last descendant is gone.

```powershell
Get-CimInstance Win32_Process |
    Select-Object ProcessId,ParentProcessId,CreationDate,Name,CommandLine
```

Filter the saved results to the rehearsal’s process trees. Keep the complete family as it changes, including the registered Windows command shell, npm, Node, browser workers, browser processes and preview servers. A child can outlive its parent, so retain the earlier family relationships.

For the selected preview ports:

```powershell
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
    Where-Object {
        $_.LocalPort -ge 4300 -and $_.LocalPort -le 4649
    } |
    Select-Object LocalAddress,LocalPort,OwningProcess
```

For interrupts and closures, use an independently running observer. A terminal’s own transcript may end before its descendants do. Use a Windows process event trace if available to establish the exact termination order. A half-second poll alone cannot prove which of two events in that half-second occurred first.

Take timestamped terminal screenshots as well as saving the text. For ordinary commands, use a transcript in each terminal.

```powershell
Start-Transcript -Path "$CaseRoot\logs\$env:TRIAL_TAG.txt"
```

End it with `Stop-Transcript`. Keep the raw command output separately where the terminal session does not capture it reliably.

After each scenario inspect, where present:

```powershell
Show-Trial

Get-Content "$env:RAPTOR_PC_RECORD\history.jsonl" `
    -ErrorAction SilentlyContinue

Get-Content "$env:RAPTOR_PC_RECORD\light-history.jsonl" `
    -ErrorAction SilentlyContinue

Get-Content "$env:RAPTOR_GATE_HISTORY" `
    -ErrorAction SilentlyContinue
```

**Important interpretation:** `free` on the first line means the heavy lock is free. It does not mean all the browser places are free. Read the remaining lines. The JSON status also distinguishes an existing abandoned lock from one still protecting work.

### Messages — apply this to every command below

For every command the helper records five things.

1. What the chat asked for.
2. The first visible response, including silence.
3. What tells the chat whether it started, is waiting, stopped or failed.
4. Whether the instruction says something this chat can actually do.
5. The final exit result and the independent observation confirming it.

Apply lesson 3 after every action and lesson 33 to every line of advice. Keep a separate wording finding when behaviour is safe but the advice is misleading.

For every unexpected message or message for which there is no cited expectation, **RECORD exactly what it says**.

### Action

In a fresh A with dependencies installed but no build yet:

```powershell
Set-Trial A S01 no-build
Start-TrialWalk D finish 2
```

Then build A and B, separately.

```powershell
Set-Trial A S01 build-A
npm.cmd run build
$LASTEXITCODE
Get-FileHash .\dist\index.html
```

```powershell
Set-Trial B S01 build-B
npm.cmd run build
$LASTEXITCODE
Get-FileHash .\dist\index.html
```

If dependencies need installing, use `npm.cmd run pc -- ci` in A and B before the build, with the disposable settings already applied. Prepare C’s dependencies separately before the rehearsal.

Run the host’s short proof of the shared starter.

```powershell
Set-Trial A S01 starter
Start-TrialWalk D finish 5
```

### EXPECTED

- **Plan A5 C10, §E; `pc-places.mjs:627–630`.** The unbuilt copy refuses the automatic preview with “Build first” and directs the chat to build.
- **Shipping steps 168–176.** Each real build counts once through both phases, then finishes.
- **Shipping steps 193–209.** The first successful walk obtains one place and a port, serves A’s build, produces the signed-in picture and returns both.
- **`gatelock.mjs:544–561`.** At rest, 12 browser places are free, two held back, zero light jobs and zero browser tests.

**Disproves it:** A screenshot of a missing page passes as a walk, a build is counted twice, a residual job remains, or any process uses the owner’s actual shared folders.

**Evidence:** Versions and paths, refusal, both build logs and hashes, starting and finishing status, the signed-in Chromium picture and its lateness record.

**Alongside:** None. Establish isolation first.

---

## 2. Abrupt walk endings and the real 15-minute clock — 3 active minutes plus 16 minutes elapsed

Start this early. Its passive waiting time overlaps scenario 3.

### Setup and action

Use distinct disposable cases for the two endings.

**A — an old script explicitly exits with its browser open**

```powershell
Set-Trial A S02a old-exit
Start-TrialWalk D abrupt 8
```

**B — a driver is killed without running its cleanup**

```powershell
Set-Trial B S02b killed-driver
Start-TrialWalk P finish 180
```

For B, observe the booking at approximately 5 seconds and 70 seconds. Verify that `last` has advanced while the booking ID, place numbers and port stay the same.

From the independent observer, verify the driver PID against its start message, creation time and command line, then stop **that driver only**.

```powershell
$driver = [int](Read-Host 'Verified trial driver PID')
Get-CimInstance Win32_Process -Filter "ProcessId=$driver" |
    Select-Object ProcessId,ParentProcessId,CreationDate,CommandLine
Stop-Process -Id $driver -Force
```

Check the remaining browser processes. If Windows leaves a browser running, record that before cleaning up only the verified rehearsal process. Do not begin a real heavy run while it remains.

For each case, measure from its **last confirmed refresh**, not from the beginning of the scenario.

At approximately 14 minutes and again after 15 minutes, preferably 15:15–16:00:

```powershell
Set-Trial B S02a observe-old
Show-Trial
```

Repeat with S02b. After scenario 3 has finished, request a new walk in each case.

```powershell
Set-Trial A S02a reuse
Start-TrialWalk D finish 4
```

### EXPECTED

- **Plan A1 R3–R4; shipping steps 207–209, 228–230.** Explicit exit with an open browser warns that the places remain held for up to 15 minutes and names `finishWalk`.
- **`pc-places.mjs:583–597`.** No successful walk history is written for that exit, even when the process returns zero.
- **`pc-places.mjs:504–520`.** A live walk refreshes approximately once a minute.
- **`pc-places.mjs:181–189`; `pc-record.mjs:182–206`.** After 15 minutes without refresh, the next normal inspection frees the booking and its automatic port.
- **Plan A6.** A killed driver cannot be assumed to have closed its browsers.
- **Hard kill message:** RECORD exactly what it says. The killed process may have no chance to print anything.

**Disproves it:** Early reuse of an unconfirmed booking, permanent occupation, a successful history entry for the abrupt exit, or a port remaining unavailable after its booking has expired.

**Evidence:** Both original pictures, the explicit warning, Windows process tree before and after the kill, raw booking ID and refresh times, the two timed status pictures and successful reuse.

**Alongside:** Only the passive expiry clock and status observations alongside scenario 3.

---

## 3. The six real heavy runs required by A6 — 36 minutes

**Highest priority.** Budget approximately 24 minutes for the unit pair. The earlier measurement was 699 seconds for one full local unit run. Do not assume killing the launcher makes the second run short.

### Setup

Use A for the real checks and B for observation. Use a fresh case for each run.

The three exact commands are:

```powershell
node scripts/gatelock.mjs exec "trial-A — full unit" -- npm.cmd test
```

```powershell
node scripts/gatelock.mjs exec "trial-A — browser pair" -- `
    npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4
```

```powershell
node scripts/gatelock.mjs exec "trial-A — Tracker smoke" -- `
    npm.cmd run smoke:tracker
```

These are the requested real Windows checks. Do not add an entire gate run.

### Action

| Case | Command | Intervention |
|---|---|---|
| S03a | Full unit | Let it finish normally |
| S03b | Full unit | Kill the launcher after workers are running |
| S03c | Browser pair | Let it finish normally |
| S03d | Browser pair | Kill the launcher once browser workers and the preview are running |
| S03e | Tracker smoke | Let it finish normally |
| S03f | Tracker smoke | Kill the launcher after Chromium is open and checks are printing |

Before each:

```powershell
Set-Trial A S03a unit-normal
```

Substitute the case and tag in the table. Observer B uses the same case.

```powershell
Set-Trial B S03a observer
Show-Trial
Get-Content "$env:RAPTOR_GATE_LOCK\owner.txt"
```

For the three killed runs, take the launcher PID from the `holder-pid` line and the registered command PID from the **last numeric** `child-pid` line.

```powershell
$owner = Get-Content "$env:RAPTOR_GATE_LOCK\owner.txt"
$launcher = [int](($owner |
    Where-Object { $_ -match '^holder-pid: ' }) -replace '^holder-pid: ','')

$commandPid = [int](($owner |
    Where-Object { $_ -match '^child-pid: \d+$' } |
    Select-Object -Last 1) -replace '^child-pid: ','')

Get-CimInstance Win32_Process -Filter "ProcessId=$launcher" |
    Select-Object ProcessId,ParentProcessId,CreationDate,CommandLine

Get-CimInstance Win32_Process -Filter "ProcessId=$commandPid" |
    Select-Object ProcessId,ParentProcessId,CreationDate,CommandLine
```

Confirm the launcher is this case's `gatelock.mjs exec` process. Then:

```powershell
Stop-Process -Id $launcher -Force
Show-Trial
```

**Do not kill the tree.** That would conceal precisely the fault this experiment is intended to uncover.

While its registered command is still alive, request a harmless light job from B.

```powershell
Start-TrialLight after-kill 3
```

Continue observing the original process family until the registered command ends. Inspect again immediately, after 5 seconds and after 30 seconds.

After all its descendants are gone, request:

```powershell
Start-TrialHeavy recovery 3
```

### EXPECTED

- **Plan A1 R2, A6; shipping steps 178–192.** The original launcher owns the heavy hold, with `starting` recorded before the numeric command PID.
- **`gatelock.mjs:103–113,290–295`.** Killing the launcher alone does not make the hold breakable while its registered command is still alive.
- **`pc-record.mjs:86–97`; `pc-places.mjs:987–1039`.** Work inside the heavy command does not wait behind itself or take unrelated additional places.
- **Plan A6, second PC-check bullet.** After each real check ends, no worker, browser or preview belonging to it survives.
- **`gatelock.mjs:188–191,248–250,369–372`.** A successful normal run contributes its duration. A killed launcher’s abandoned hold is recoverable without crediting it as a successful heavy execution.
- **Plan A6.** If a worker outlives both the launcher and registered command, bring the Windows process-group safeguard back to the host as a decision.
- **Exit code and final wording of a killed launcher:** RECORD exactly what it says.

**Disproves it:** A waiting light job starts while the registered first command is alive, a normal or interrupted run leaves an operating worker, a stale preview still answers, the next heavy command overlaps a surviving worker, or the next heavy command waits two hours despite both registered processes being gone.

A surviving grandchild is a **failed A6 acceptance check**, even though the plan explicitly calls it a known limit.

**Evidence:** Six labelled execution logs, six process-family records, each owner file, the normal check results, status before and after each kill, the first new admission, old and new preview listeners and all six final status pictures.

**Alongside:** No other test workload. Scenario 2’s passive observation and the helper’s evidence review are safe alongside.

---

## 4. Ctrl-C and closing the terminal at each heavy stage — 6 minutes

### Setup and action

Use a fresh case for each row. Commands shown in the same row run in separate terminals.

| Case | Start and interruption |
|---|---|
| S04a | A `Start-TrialHeavy first 45`. B `Start-TrialHeavy waiting 10`. Press Ctrl-C in B while it waits for A’s lock. |
| S04b | A `Start-TrialWalk D finish 35`. B `Start-TrialHeavy draining 15`. Press Ctrl-C in B after `waiting: drain` appears. |
| S04c | A `Start-TrialHeavy active 45`. Once START and a numeric child PID exist, B requests `Start-TrialLight queued 3`. Press Ctrl-C once in A. |
| S04d | Repeat S04c. Press Ctrl-C twice in quick succession. |
| S04e | Repeat S04c, closing A’s actual terminal tab with its close button instead of Ctrl-C. |
| S04f | Repeat S04b, closing B’s terminal during its wait for the existing walk. |

Example setup:

```powershell
Set-Trial A S04c active
Start-TrialHeavy active 45
```

```powershell
Set-Trial B S04c waiting-light
Start-TrialLight queued 3
```

The observer independently checks the owner and process family. In S04a and S04b, confirm the terminated waiter never prints its own START.

In S04b and S04f, let the already-running walk finish and then run:

```powershell
Start-TrialHeavy next 3
```

### EXPECTED

- **`gatelock.mjs:340–384,597–599`.** The full interrupt handler is installed after acquisition and draining. A cancelled waiter must not release another launcher’s lock. An abandoned draining hold can be recovered using its dead holder.
- **Plan A1 R2; §E; `gatelock.mjs:492–513`.** During active work, Ctrl-C stops the Windows command tree, awaits the command’s close and releases only when it has stopped. The handler exits 130. If closure cannot be confirmed within its bound, it keeps the lock and reports that fact.
- **`gatelock.mjs:493–496`.** Repeated interrupts must not run a second competing shutdown.
- **Plan A1 R2.** Any remaining live registered command remains protected.
- **Windows terminal close and Ctrl-C before the interrupt handler is installed:** RECORD exactly what it says, including any Windows prompt or missing final line.

**Disproves it:** The waiting command starts after it was cancelled, a cancelled waiter releases the first holder, the new light job receives START before the protected command stops, or an abandoned draining hold cannot be reclaimed.

**Evidence:** Terminal pictures immediately before interruption and at the next admission, process stop times, `owner.txt`, both timer logs, status from the surviving terminal and the original walk’s end.

**Alongside:** No other active scenario.

---

## 5. The two dangerous moments when a heavy command starts — 4 minutes

These intervals are too short to hit reliably by hand. Use the existing controlled failure tests for the precise timing, followed by one real Windows rehearsal of the protected interval.

### Setup and action

```powershell
Set-Trial A S05 protection
node scripts/gatelock.mjs exec "trial-A — protection cases" -- `
    node --test --test-name-pattern="P6 F" scripts/pc-fixes.test.mjs
$LASTEXITCODE
```

Run the specific retained-starting-marker case:

```powershell
npm.cmd test -- src/testing/gatelock-expect.test.ts `
    -t "P6 F4"
```

For the live Windows demonstration, use a throwaway preload outside the repositories. Save as `$R\pause-registration.cjs`.

```javascript
const fs = require('node:fs')
const { syncBuiltinESMExports } = require('node:module')
const append = fs.appendFileSync
let paused = false

fs.appendFileSync = function(file, data, ...rest) {
  if (!paused && /^child-pid: [0-9]/.test(String(data))) {
    paused = true
    console.error('TRIAL: numeric registration paused', process.pid)
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,15000)
  }
  return append.call(this,file,data,...rest)
}
syncBuiltinESMExports()
```

This stretches the interval after the command has started but before its number is written. It does not alter the repository or invent a successful registration.

```powershell
Set-Trial A S05b paused-registration
node --require "$R\pause-registration.cjs" scripts/gatelock.mjs `
    exec "trial-A — starting" -- node "$R\timer.mjs" starting 25 0
```

When the pause message appears, capture the owner file. Kill only the verified launcher as in scenario 3. In B:

```powershell
Set-Trial B S05b observer
Show-Trial
```

In another terminal:

```powershell
Set-Trial B S05b blocked-build
npm.cmd run build
```

Observe while the timer runs, then after it ends. Cancel the waiting build once the retained protection has been proved. Leave this disposable case intact, labelled as intentionally retained.

Repeat as S05c, pressing real Ctrl-C during the registration pause instead of hard-killing the launcher. Observe through the end of the pause and the Windows command’s actual exit.

### EXPECTED

- **Plan A5 F1–F5; shipping steps 186–192.** Failure to write protection starts nothing. Failure to record the numeric PID stops the command and waits for its end. An unconfirmed stop retains the lock.
- **Plan A5 F4; `gatelock.mjs:103–110`.** A final `child-pid: starting` is protected even after its launcher and command disappear. It is not automatically judged gone by checking process numbers.
- **Plan §E; `gatelock.mjs:492–513`.** The ordinary interrupt waits for the command’s close through the running event loop.
- **Plan A5 F6.** The detached-grandchild test documents a limit. A green result for that test does not establish that the real heavy runs leave no workers.
- **The precise ordering of Windows Ctrl-C delivery during the deliberately paused synchronous write:** RECORD exactly what it says.

**Disproves it:** A command starts with no protection, a failed registration permits competing work, a surviving command loses protection, or a new build is admitted under the retained `starting` marker.

**Evidence:** Named test results, timestamped START, the owner file ending in `starting`, the killed launcher, the waiting build, status before and after the registered command would have ended, and the Ctrl-C replay.

**Alongside:** None. Keep S05b's intentionally retained state isolated from every subsequent scenario.

---

## 6. D4081’s two simultaneous walks and all six real endings — 4 minutes

### Setup and action

Run these as three paired rounds. Use two terminals and one observer.

| Case | A | B |
|---|---|---|
| S06a | `Start-TrialWalk D close 15` | `Start-TrialWalk P close 20` |
| S06b | `Start-TrialWalk D finish 15` | `Start-TrialWalk P finish 20` |
| S06c | `Start-TrialWalk D throw 15` | `Start-TrialWalk P throw 20` |

For each pair:

```powershell
Set-Trial A S06a chromium
```

```powershell
Set-Trial B S06a webkit
```

Start the commands together. Capture status once both have pictured the schedule, after the first ending and after the second.

After each pair, run a short heavy stand-in.

```powershell
Start-TrialHeavy after-walks 2
```

Also repeat a short Chromium round for each remaining ending.

```powershell
Start-TrialWalk D natural 3
Start-TrialWalk D closefail 3
Start-TrialWalk D fail 3
Start-TrialWalk D reject 3
Start-TrialWalk D unhandled 3
```

Use a fresh tag for each command so that none of their pictures or logs overwrite another.

### EXPECTED

- **D4081, D3994; shipping steps 193–209.** Both real walks can run together. Their place numbers and automatic ports are distinct. Two occupied leaves ten available and two held back.
- **Plan A6 first bullet; A1 R3.** Close then exit, `finishWalk`, and a thrown error return places within seconds on both engines.
- **Plan A5 C1–C5; `pc-places.mjs:436–443,583–597,874–879`.** Successful endings write one successful history entry per walk. Failure endings return the places but add no successful entry.
- **Plan A5 C4; `walk-late.mjs:11–14`.** `finishWalk` never returns to execute `ERROR AFTER FINISH`.
- **Plan A5 C11; §E; `pc-places.mjs:603–618`.** The preloaded crash route prints the error, closes the browser and exits 1. A second error during shutdown is printed without cutting short the bounded shutdown.
- **Shipping steps 217.** A group whose driver was more than 250 ms late is repeated before trusting its pictures.

**Disproves it:** One walk blocks the other despite capacity, duplicate place or port, a returned booking with its browser still operating, a retained booking after confirmed closure, a crash turned into a pass, or a new heavy command delayed until the 15-minute expiry.

**Evidence:** Both real app pictures in all three rounds, each browser’s disconnect event, the three stages of status, exit results, lateness files and history comparisons.

**Alongside:** The paired walks run together. No outside scenario.

---

## 7. Heavy arrival while a walk and a light job are already running — 4 minutes

### Setup and action

**S07a — light job finishes first**

```powershell
Set-Trial A S07a walk
Start-TrialWalk D finish 40
```

```powershell
Set-Trial B S07a light
Start-TrialLight old-light 18
```

Once both appear:

```powershell
Set-Trial B S07a heavy
Start-TrialHeavy exclusive 20
```

After the draining message appears, make three new requests from separate terminals:

```powershell
Set-Trial A S07a later-walk
Start-TrialWalk P finish 5
```

```powershell
Set-Trial B S07a later-build
npm.cmd run build
```

```powershell
Set-Trial A S07a later-unit
npm.cmd test -- src/engine/keys.test.ts
```

Finish the first two jobs in reverse order in S07b. Use a 15-second walk and a 40-second light job.

Also run, during the active heavy hold:

```powershell
git rev-parse HEAD
node --version
npx.cmd tsc --noEmit -p tsconfig.app.json
```

For the typecheck use a checkout whose source and build are otherwise idle.

### EXPECTED

- **D4081; shipping steps 178–182; `pc-places.mjs:446–454`.** The heavy launcher takes the lock, announces that it is waiting for browsers and light jobs, and starts its command only after both have finished.
- **Plan A1 R7; `pc-places.mjs:228–247`.** New independent jobs wait during draining and while the heavy command is active.
- **Plan A6 third bullet.** A real build and a real unit file both wait beside a live `exec`.
- **D3994; shipping steps 165–167; shipping rule §The checks.** Reading code, Git and a standalone typecheck do not require a place.
- **`pc-places.mjs:383–386`.** Waiting jobs name the holder or the cause and retry.
- **Exact order among the new jobs after release:** RECORD exactly what it says. The implementation stores holders and retries waiters. It does not promise first-come-first-served admission.

**Disproves it:** Heavy START before both original jobs have finished, a new walk slipping into the draining interval, an unrelated build starting under a live heavy command, or a no-place command receiving a booking.

**Evidence:** A five-stage sequence showing both old jobs, draining, one old job remaining, exclusive START, then the new jobs admitted. Retain the real build and unit reports.

**Alongside:** The guard checks in scenario 16 can be made during the live hold.

---

## 8. No hand hold, one command across several checks, and an unchanged merge lock — 3 minutes

### Setup and action

```powershell
Set-Trial A S08a hand
node scripts/gatelock.mjs take "trial-A — hand"
$LASTEXITCODE
Show-Trial
```

Now submit two steps as **one quoted command**.

```powershell
Set-Trial A S08b sequence
$line = "node $R\timer.mjs first 12 0 && node $R\timer.mjs second 15 0"
node scripts/gatelock.mjs exec "trial-A — sequence" -- $line
$LASTEXITCODE
```

While the first step is running:

```powershell
Set-Trial B S08b waiting-walk
Start-TrialWalk D finish 4
```

From another terminal:

```powershell
Set-Trial B S08b waiting-build
npm.cmd run build
```

Record the same owner and start time through the first step's END and the second step's START.

Repeat as S08c with:

```powershell
$line = "node $R\timer.mjs failed 8 7 && node $R\timer.mjs must-not-run 12 0"
node scripts/gatelock.mjs exec "trial-A — failed sequence" -- $line
$LASTEXITCODE
```

Finally use an entirely separate **disposable merge lock**.

```powershell
Set-Trial A S08d merge-control
$env:RAPTOR_GATE_LOCK = "$CaseRoot\.raptor-merge-lock"

node scripts/gatelock.mjs take "trial-A — merge control"
node scripts/gatelock.mjs beat
node scripts/gatelock.mjs status
node scripts/gatelock.mjs release
node scripts/gatelock.mjs status
```

### EXPECTED

- **D4032, D4081; `gatelock.mjs:342–345`.** A checks hand hold is refused immediately, the message gives the `exec` route, and it leaves no lock.
- **D4032; plan A5 G3; shipping steps 183–185.** The successful sequence owns one uninterrupted hold from the first step through the last. The walk and build wait throughout.
- **`gatelock.mjs:592–621`.** `exec` passes on the command result. A failed first `&&` step prevents the second from proceeding. No successful heavy duration should be credited.
- **D4032; shipping steps 251–253.** Taking, refreshing and releasing the merge lock still works.

**Disproves it:** `take` waits instead of refusing, a hand-held checks lock remains, a competing job starts between the two steps, a failed step is reported successful, or the disposable merge lock refuses its ordinary hand operations.

**Evidence:** Refusal and empty status, both step logs, uninterrupted owner identity, blocked requests, success and failure histories, merge-control pictures.

**Alongside:** None apart from requests deliberately competing in this case.

---

## 9. Working beside the older checkout — 5 minutes

### Setup and action

**S09a — old hand hold first**

In C:

```powershell
Set-Trial C S09a old-hand
node scripts/gatelock.mjs take "main — old hand"
node scripts/gatelock.mjs status
```

In A and B, independently:

```powershell
Set-Trial A S09a new-walk
Start-TrialWalk D finish 5
```

```powershell
Set-Trial B S09a new-unit
npm.cmd test -- src/engine/keys.test.ts
```

```powershell
Set-Trial B S09a new-build
npm.cmd run build
```

```powershell
Set-Trial A S09a install-request
npm.cmd run pc -- install --dry-run --ignore-scripts --no-audit --no-fund
```

Inspect after 1, 3 and 6 seconds. Keep the hold until the build finishes and, if possible, through one minute of waiting.

In C, using the original session:

```powershell
node scripts/gatelock.mjs beat
node scripts/gatelock.mjs release
```

**S09b — old registered command first**

```powershell
Set-Trial C S09b old-command
Start-TrialHeavy old-exclusive 25
```

Repeat the new walk, build and unit requests while C’s registered command is alive.

**S09c — new walk first**

```powershell
Set-Trial A S09c new-first
Start-TrialWalk D finish 35
```

After its first picture, run C’s harmless exclusive command.

```powershell
Set-Trial C S09c old-second
Start-TrialHeavy old-overlap 10
```

**S09d — C's old counting format**

```powershell
Set-Trial C S09d old-build
npm.cmd run build
```

Observe from A. Repeat if necessary to capture C’s short build. Make the new heavy request as soon as the old light entry appears.

### EXPECTED

- **D4020, D4032; plan A6 fourth bullet, A1 R7; shipping steps 173–176, 254–256.** A new walk, unit file and install wait behind C's idle hand hold. A new build warns that a heavy run cannot be confirmed, continues and is counted.
- **Plan A5 D2.** Waiting behind the old hand hold does not turn into an unreadable-owner error after a few seconds.
- **Plan A1 R7.** With a live registered command, all four kinds wait, including the build.
- **D4020; shipping steps 261–265.** C can start a heavy command beside a new walk in the reverse order. That overlap is the agreed changeover limitation.
- **`pc-record.mjs:21–37`; `pc-places.mjs:215,449`.** C's step-2 light entry is visible to the new code and counted during draining.
- **Exact old command and old build messages:** RECORD exactly what it says.

**Disproves it:** A new walk enters an existing old hold, a new unit file runs under an idle old hand hold, a build is indefinitely blocked by that idle hold, a build overlaps a confirmed live old heavy command, or new heavy work overlooks C’s recorded light job.

**Evidence:** Old and new status side by side, old and new owner formats, the warning, the counted build, the waiting jobs, release and admission, and the reverse-order overlap.

**Alongside:** None.

**Changeover record:** The host lists which open branches still use the older script and later records the date the last upgrades. This rehearsal cannot prove that transition has happened. An actual failed heavy run from an old branch is repeated once before being accepted, as D4020 requires.

---

## 10. Simultaneous arrivals and competing heavy launchers — 4 minutes

### Setup and action

Use a common start time in the participating terminals. The host supplies the same future UTC time to both.

```powershell
$go = [datetimeoffset]::Parse((Read-Host 'Common UTC start time'))
while ([datetimeoffset]::UtcNow -lt $go) {
    Start-Sleep -Milliseconds 10
}
```

Prepare the case and command first, then execute the timed start and command together.

| Case | A | B |
|---|---|---|
| S10a | `Start-TrialWalk D finish 10 7` | `Start-TrialWalk P finish 10 7` |
| S10b | `Start-TrialWalk D finish 10 6` | `Start-TrialWalk P finish 10 6` |
| S10c | `Start-TrialHeavy race-heavy 12` | `Start-TrialWalk D finish 10` |
| S10d | `Start-TrialWalk P finish 10` | `Start-TrialHeavy race-heavy 12` |
| S10e | `Start-TrialHeavy heavy-A 12` | `Start-TrialHeavy heavy-B 12` |

Repeat the heavy-versus-walk race with approximately 100 ms advantage to each side, using fresh case names.

For S10e, allow the ordinary 30-second heavy retry. Do not cancel the second heavy command just because the first has finished.

Add S10f. Launch a fifth light-job request at the instant one of four existing light jobs ends.

### EXPECTED

- **`pc-places.mjs:249–255,283–304`.** Two groups of seven cannot be granted together. Two groups of six can. No place or automatic port is allocated twice.
- **Plan A1 R2; `pc-places.mjs:283–286,446–454`.** If the walk wins, the heavy command drains it. If the heavy launcher wins, the walk waits.
- **Plan A5 G1; `gatelock.mjs:136–158,340–384`.** Exactly one heavy launcher owns the lock at a time. The next retries without changing the first owner.
- **Shipping steps 168–170.** The fifth light job gets a place only once one becomes available.
- **Which contender wins:** RECORD exactly what it says. No priority rule establishes a required winner.

**Disproves it:** Two simultaneous heavy START events, a heavy START during a counted walk, more than 12 allocated browser places, duplicate numbers or ports, more than four lights, or a loser permanently stranded after capacity returns.

**Evidence:** Common start time, timestamped requests and START events, the intervening status records, both successful completions and owner identities.

**Alongside:** None.

---

## 11. One walk opening another browser or sending a child to open it — 5 minutes

### Setup and action

In all cases start a heavy request after the first browser is open but **before** the second opening.

**S11a — declared peak**

```powershell
Set-Trial A S11a staggered
Start-TrialWalk D second 12 2
```

```powershell
Set-Trial B S11a waiting
Start-TrialHeavy after-second 5
```

**S11b — undeclared second opening**

```powershell
Set-Trial A S11b undeclared
Start-TrialWalk D second 12 1
```

Repeat the heavy request.

**S11c — reuse after a confirmed close**

```powershell
Set-Trial A S11c reuse
Start-TrialWalk D reuse 12 1
```

Repeat the heavy request.

**S11d — asynchronously launched child**

```powershell
Set-Trial A S11d parent
Start-TrialWalk D child 12 2
```

Repeat the heavy request.

Capture the parent’s port and the child’s page URL. Verify the served index against the owning build.

```powershell
$state = node scripts/gatelock.mjs status --json | ConvertFrom-Json
$p = $state.tickets[0].port
(Invoke-WebRequest "http://localhost:$p/" -UseBasicParsing).Content
Get-Content "$A\dist\index.html"
```

Compare the application bundle names. After the walk ends, check that the automatic preview no longer answers.

**S11e — lost child acknowledgement**

Repeat S11d. Once the child’s WebKit picture exists, stop only the verified child driver PID while its browser is open. Observe the owner's response and subsequent booking.

### EXPECTED

- **Plan A1 R3; §E; shipping steps 202–213.** The peak of two is booked before the first browser opens. A second opening in the already-owned group does not queue behind the new heavy request.
- **`pc-places.mjs:753–761`.** An undeclared excess opening waits briefly for reuse, then refuses and directs the chat to increase the peak or split the group.
- **`pc-places.mjs:756–769,875–879`.** A refused opening fails the group. It cannot become a successful history entry because the script catches the refusal.
- **`pc-places.mjs:674–741,786–824`.** A child uses the owner's available place and preview, reports its confirmed closure and does not obtain an unrelated second group.
- **Plan A5 C9; `pc-places.mjs:627–630`.** The automatic preview serves the actual application bundle and ends with the group.
- **`pc-places.mjs:793–798,865–879`.** Loss of the child connection without a confirmed close is uncertain shutdown. Places remain to expire.

**Disproves it:** The second browser and heavy command wait forever on each other, an excess browser opens without capacity, the child photographs another build, the owner releases while the child is still operating, or an uncertain group claims success.

**Evidence:** Two real browser pictures for the successful cases, first and second opening times, place numbers and preview addresses, child PID and disconnect, the refusal and next instruction, heavy START, and failed fetch after confirmed closure.

**Alongside:** None. The abandoned booking in S11e can expire in its own folder during later work after the actual processes have stopped.

---

## 12. Browser and light capacity boundaries — 4 minutes

### Setup and action

**S12a — all 12 places occupied**

```powershell
Set-Trial A S12a twelve
Start-TrialWalk D finish 45 12
```

```powershell
Set-Trial B S12a extra
Start-TrialWalk P finish 5 1
```

In a separate B terminal:

```powershell
Set-Trial B S12a build
npm.cmd run build
```

Run a real unit file from another terminal.

```powershell
Set-Trial B S12a unit
npm.cmd test -- src/engine/keys.test.ts
```

**S12b — only one place available**

```powershell
Set-Trial A S12b ten
Start-TrialWalk D finish 50 10
```

```powershell
Set-Trial B S12b one
Start-TrialWalk P finish 20 1
```

```powershell
Set-Trial A S12b pair
Start-TrialWalk D second 3 2
```

The pair must wait with no partial booking. Observe its admission after B releases one.

**S12c — impossible requests**

```powershell
Set-Trial A S12c impossible
Start-TrialWalk D finish 2 13
Start-TrialWalk D finish 2 0
```

**S12d — four light jobs plus a fifth**

Keep a real walk open for about 100 seconds.

```powershell
Start-TrialWalk D finish 100
```

From four terminals sharing S12d:

```powershell
Start-TrialLight light-1 75
Start-TrialLight light-2 80
Start-TrialLight light-3 85
Start-TrialLight light-4 90
```

Start a fifth in another terminal.

```powershell
npm.cmd test -- src/engine/keys.test.ts
```

Observe at the initial wait and again after a minute.

### EXPECTED

- **Shipping steps 168–170, 193–204; `pc-places.mjs:18,249–255`.** Twelve occupied means zero available, with the two reserved places still held back. Light jobs can run beside the walk.
- **`pc-places.mjs:249–255,293–304`.** A two-place walk receives both places together. It does not reserve the single remaining place while waiting.
- **`pc-places.mjs:838,890–893`.** Peaks outside 1–12 are refused. They do not fall through to an uncounted launch.
- **`pc-places.mjs:342–345,379–386`.** Four light jobs can coexist. A fifth waits and receives the holder and refresh information each minute.

The 12-place walk deliberately reserves its declared peak while opening just one real browser. It proves allocation and admission, not performance with 12 actual browsers.

**Disproves it:** A thirteenth grant, use of the two held-back places, a partial pair, a walk blocking an available light job, or a fifth concurrent light job.

**Evidence:** Full and empty counts, the pending pair with no ticket, the four light holders, minute reminder, actual build and unit results and final status.

**Alongside:** None.

---

## 13. Real browser-test limits, extra browser launches and the Leave War exception — 6 minutes

### Setup and action

**S13a — two one-file browser runs**

In A:

```powershell
Set-Trial A S13a geometry
npm.cmd run test:e2e -- e2e/geometry.spec.ts --workers=6
```

After its build finishes and the six test places appear, in B:

```powershell
Set-Trial B S13a medical
npm.cmd run test:e2e -- e2e/medical.spec.ts --workers=4
```

Compare the runner’s printed worker count to the status. If A finishes before B reaches admission, repeat with `--repeat-each=2` on A.

**S13b — with four walk places occupied**

Use a real walk in a checkout whose build will remain untouched. To keep two independent browser-test builds, use a separate frozen new-build copy for this walk, or serve its already-frozen build from the reserved-preview route in scenario 15.

Run the same two browser files and inspect the combined count.

**S13c — one file that launches another browser**

```powershell
Set-Trial A S13c double
npm.cmd run test:e2e -- e2e/puck-dot.spec.ts --workers=6
```

Observe the number of test places and the announced worker count. Repeat with seven test places already committed if the host has prepared a timed browser booking.

**S13d — ordinary options**

```powershell
Set-Trial A S13d flags
npm.cmd run test:e2e -- e2e/geometry.spec.ts `
    --workers=2 --trace on --max-failures 1
```

**S13e — walk before Leave War**

```powershell
Set-Trial A S13e walk
Start-TrialWalk D finish 40
```

```powershell
Set-Trial B S13e grid
npm.cmd run e2e:leave -- --workers=2 `
    --grep "the callsign column stays put" --repeat-each=8
```

**S13f — Leave War before walk**

Start the same Leave War command with `--repeat-each=16`. Wait until its browser booking exists, then request A’s walk.

In both directions make an independent light request as well.

```powershell
Start-TrialLight beside-grid 5
```

### EXPECTED

- **D4000; shipping steps 193–198.** A single browser file counts as browser work. Its preliminary build is light.
- **`pc-places.mjs:249–255,936–940,1021–1025`.** Across all chats, at most eight places are used for browser tests. With six already held, B gets at most two. Combined browser-test and walk places never exceed 12.
- **`pc-places.mjs:936–940`.** A file containing its own launch is budgeted two places per worker. A request for six such workers has at most four workers and eight test places.
- **D4021; `pc-places.mjs:915–943`.** Ordinary trace and maximum-failure options preserve the single-file classification.
- **Shipping steps 197–198; `pc-places.mjs:222–224`.** Leave War’s grid file and a walk wait for each other in both directions. Independent light work still uses the light lane.
- **Actual worker count where fewer tests exist than granted workers:** RECORD exactly what it says. A grant is a maximum, not proof that every possible worker was used.

**Disproves it:** Nine test places, 13 total places, a test classified as light, an extra-browser file granted too many workers, an ordinary option making a one-file run unnecessarily exclusive, or a grid browser running beside the walk.

**Evidence:** Preliminary build and browser phases, runner worker announcements, counts from both checkouts, actual worker families, Leave War waiting in each direction, and the light job completing.

**Alongside:** None.

---

## 14. Broken records, unreadable ownership and Windows writer recovery — 4 minutes

### Setup and action

Use a separate disposable case for every kind of failure.

**S14a — the record path is a file**

```powershell
Set-Trial A S14a broken-record
New-Item -ItemType File -Path $env:RAPTOR_PC_RECORD
npm.cmd run build
$LASTEXITCODE
Show-Trial
Start-TrialHeavy cannot-drain 3
```

Repeat the isolated real walk in B with the same case only after the build ends.

```powershell
Set-Trial B S14a uncounted-walk
Start-TrialWalk D finish 5
```

Keep the PC otherwise empty for this case.

**S14b — the heavy owner cannot be read**

```powershell
Set-Trial A S14b missing-owner
New-Item -ItemType Directory -Path $env:RAPTOR_GATE_LOCK
npm.cmd run build
$LASTEXITCODE
```

Then, independently:

```powershell
Start-TrialWalk D finish 3
npm.cmd test -- src/engine/keys.test.ts
npm.cmd run pc -- install --dry-run --ignore-scripts --no-audit --no-fund
```

**S14c — a readable record containing an invalid booking**

```powershell
Set-Trial A S14c malformed
New-Item -ItemType Directory -Path $env:RAPTOR_PC_RECORD
Set-Content -LiteralPath "$env:RAPTOR_PC_RECORD\places.json" `
    -Value '{"tickets":"broken"}' -Encoding ascii

Show-Trial
npm.cmd run build
Start-TrialHeavy malformed-heavy 3
```

Keep all three broken cases intact. Do not turn them into apparently clean successful runs by deleting the damaged state.

**S14d — specific writer and booking-clock failures**

```powershell
Set-Trial A S14d recovery-tests
node scripts/gatelock.mjs exec "trial-A — writer and clock" -- `
    node --test --test-name-pattern="P1 A|P2 B|P3 C2|P4 D1|P5 E" `
    scripts/pc-fixes.test.mjs
```

These are controlled tests of the short Windows sharing conflicts and the otherwise impractical clock boundaries.

### EXPECTED

- **Shipping steps 172–176, 228–232; `pc-places.mjs:347–380,495–502`.** A build that cannot record itself warns and continues. A browser may run uncounted when ordinary recording fails, within limits that remain readable.
- **`gatelock.mjs:362–365`.** A new heavy command cannot safely start when it cannot establish that the PC is empty.
- **Plan A1 R7; `pc-places.mjs:231–235,368–380`.** An unreadable heavy owner gives a bounded failure to other independent jobs. A build warns and goes on after brief retries.
- **Plan A1 R4–R6; A5 pieces 1–2; §E.** Writer cleanup keeps retrying with bounded pauses. A delayed, unconfirmable booking is refused. A stale confirmation cannot be revived after shutdown begins.
- **`gatelock.mjs:544–550`.** If status cannot read bookings it reports that problem. A missing count or `free: null` is not evidence of an empty PC.
- **The malformed-record case’s precise sequence of warning messages:** RECORD exactly what it says.

**Disproves it:** A heavy START when the record cannot be trusted, a build failed solely because ordinary counting failed, a refused peak silently launched uncounted, an endless burst of writer warnings, or status implying usable empty capacity after a failed read.

**Evidence:** The deliberately created conditions, all warnings and instruction text, build result, absence of the heavy command's START marker, and named controlled-test results.

**Alongside:** None. Broken accounting must be completely isolated.

---

## 15. Reserved previews and older direct-launch routes — 4 minutes

### Setup and action

In A:

```powershell
Set-Trial A S15a preview
$p = (node scripts/gatelock.mjs port --who "trial-A — saved preview").Trim()
$p
npx.cmd vite preview --port $p --strictPort
```

Keep the server running. Use another A terminal, with the same trial session and the assigned port.

```powershell
Set-Trial A S15a direct
$p = [int](Read-Host 'Port just assigned to A')
$env:WALK_PORT = "$p"
$env:HP_URL = "http://localhost:$p"
$env:SN_ONLY = 'desk-1440'
$env:WALK_BROWSERS = '1'

node --import ./scripts/pc-browser.mjs scripts/handpass/sn-cover.mjs
$LASTEXITCODE
```

Repeat with a fresh tag and Astra’s inherited preload.

```powershell
$preload = node -p "require('node:url').pathToFileURL('scripts/pc-browser.mjs').href"
$env:NODE_OPTIONS = "--import=$preload"
node scripts/handpass/sn-cover.mjs
$LASTEXITCODE
```

Repeat using a Node parent which starts the script asynchronously.

```powershell
node --import ./scripts/pc-browser.mjs -e `
  "const p=require('node:child_process').spawn(process.execPath,['scripts/handpass/sn-cover.mjs'],{stdio:'inherit'});p.on('close',c=>process.exitCode=c??1)"
```

Also check the indirect IT-flow route using its sign-in journey only, with a fresh output directory.

```powershell
$env:PORT = "$p"
node --import ./scripts/pc-browser.mjs scripts/itflow/capture.mjs `
    "$env:HP_SHOTS\signin" signin
```

While a booking actively uses a separately reserved port, try releasing it from another terminal.

```powershell
node scripts/gatelock.mjs port --release $p
```

Try A's reserved address from B using the shared starter with matching `WALK_PORT` and `HP_URL`. Then try mismatching the two addresses in A.

Finally stop only the independently served preview, using its terminal. Release its port from A.

```powershell
node scripts/gatelock.mjs port --release $p
Show-Trial
```

Repeat the direct route once while B holds all 12 places through scenario 12's command.

### EXPECTED

- **D4021; `pc-browser.mjs:8–12,35–60`.** Direct browser launches through the correct preload count. A plain asynchronous Node child inherits the preload. The same launch is not counted twice.
- **Shipping steps 214–216; `pc-record.mjs:164–205`.** An independently reserved preview survives the walk and stays available to its owner until released. It takes no browser place merely by remaining idle.
- **`pc-record.mjs:170–176,187–193`.** An active ticket's port cannot be released and another session cannot borrow the owner's reservation.
- **`walk-late.mjs:50–68`.** Conflicting address settings are refused with guidance to clear or correct them.
- **`pc-browser.mjs:44–58`; D4021.** A counted older launch waits while all usable places are taken.
- **The extra automatic accounting port used by a direct launcher that already knows its own address:** RECORD exactly what it says. Distinguish a port allocated for counting from the server actually visited.

**Disproves it:** A preload launch goes uncounted, the parent and child are charged for the same actual browser, the wrong application's build is pictured, an unrelated session takes the port, or an idle reservation is mistaken for active browser use.

**Evidence:** Assigned port, served bundle identity, active and idle status, each route’s real picture, child process family, refusal pictures, server stop and successful release.

**Alongside:** The full-capacity repeat can share scenario 12’s occupied interval.

---

## 16. Guard messages and the commands chats are told to use — 3 minutes

This is separate from checking what the actual booking code does. A guard can refuse a command which, if started without hooks, would correctly wait.

### Setup

In B:

```powershell
Set-Trial B S16 guard

function Test-TrialGuard {
    param([string]$Shell,[string]$Command)

    $request = @{
        tool_name = $Shell
        cwd = (Get-Location).Path
        tool_input = @{ command = $Command }
    } | ConvertTo-Json -Depth 4 -Compress

    Write-Host "Checking $Shell $Command"
    $request | node ..\.claude\hooks\push-guard.mjs
    Write-Host "Guard exit $LASTEXITCODE"
}
```

The strings below are **input to the guard only**. Do not execute the artificial holder assignments.

### Action

With the trial PC free:

```powershell
Test-TrialGuard Bash 'npm test'
Test-TrialGuard Bash 'npm test -- src/engine/keys.test.ts'
Test-TrialGuard Bash 'npm run test:e2e -- e2e/geometry.spec.ts --trace on'
Test-TrialGuard Bash 'npm run test:e2e -- e2e/geometry.spec.ts --max-failures 1'
Test-TrialGuard Bash 'npm run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts'
Test-TrialGuard Bash 'npm --loglevel warn ci'
Test-TrialGuard Bash 'npm --prefix . install --ignore-scripts'
Test-TrialGuard Bash 'npm run pc -- ci'
Test-TrialGuard Bash 'RAPTOR_GATE_HOLDER=123 npx vitest run'
Test-TrialGuard PowerShell '$env:RAPTOR_GATE_HOLDER = "123"; npx vitest run'
Test-TrialGuard Bash 'export RAPTOR_GATE_HOLDER=123; npx vitest run'
Test-TrialGuard Bash 'env RAPTOR_GATE_HOLDER=123 npx vitest run'
Test-TrialGuard Bash 'HP_URL=http://localhost:4601 HP_SHOTS="my pictures" WALK_BROWSERS=2 node scripts/handpass/sn-cover.mjs'
Test-TrialGuard PowerShell '$env:PORT="4601"; node scripts/itflow/capture.mjs "my pictures" signin'
Test-TrialGuard Bash 'node --input-type=module -e "import ''./scripts/itflow/capture.mjs''"'
Test-TrialGuard Bash 'npx playwright test e2e/geometry.spec.ts --unusual-option value'
```

Repeat the relevant build, one-file and full-run requests while A holds:

```powershell
Set-Trial A S16 heavy
Start-TrialHeavy guard-holder 60
```

Also submit:

```powershell
Test-TrialGuard PowerShell 'npm run build'
Test-TrialGuard PowerShell 'npm test -- src/engine/keys.test.ts'
Test-TrialGuard PowerShell 'node scripts/gatelock.mjs status'
Test-TrialGuard PowerShell 'node scripts/gatelock.mjs exec "trial-B — check" -- npm test'
```

### EXPECTED

- **D4032; plan A5 G4 and §E; `push-guard.mjs:192–203,497–498`.** Typed direct assignments in Bash and PowerShell are refused. The `export` and `env` forms do not gain membership and the full command is refused for needing the lock.
- **D4021; `push-guard.mjs:359–381,437–456`.** Ordinary single-file options keep the single-file treatment. Installs aimed at this package get the counted route. Walk replacement advice preserves the original settings and quoting, or explicitly tells the chat to insert the preload without changing the settings.
- **Shipping steps 266–270; `push-guard.mjs:461–483`.** Another chat’s exclusive run causes a guard refusal for builds and single files. The instruction says to retry after it. The exclusive launcher remains an allowed route.
- **`push-guard.mjs:356,399–400,499–504,533–541`.** Recognised unusual routes carry gap advice. A refusal exits 2. An allowed command or advisory exits 0.
- **D4021.** The guard does not promise to recognise every unusual launch.

**Disproves it:** A typed key gives membership, a full run is allowed without ownership, the suggested replacement loses the build address or pictures folder, normal options are treated as a full suite, or the guard tells a chat to take the retired hand hold.

**Evidence:** Original strings, guard output, exit results and status from both free and occupied states. Read the advice as the receiving chat, especially commands printed relative to the current directory.

**Alongside:** The occupied part can run during scenario 7 by using its disposable case instead of S16.

---

## 17. The finished desktop sender — dry run only — 4 minutes

### Setup

Use a clean new-build checkout with the scripts committed and the normal GitHub repository available for its existing read-only checks. No actual send or branch creation is authorised by this rehearsal.

```powershell
Set-Trial A S17a sender

function Test-TrialSend {
    param([string]$Name)
    node scripts/ci/walk-send.mjs --chat 407 `
        --scripts "scripts/handpass/tf-walk-c-g4.mjs" `
        --pictures "docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D" `
        --args D --browsers 1 --out "$CaseRoot\$Name" --dry-run
    Write-Host "Sender exit $LASTEXITCODE"
}
```

### Action

1. Run `Test-TrialSend free` while the PC is free.
2. In B, start `Start-TrialWalk D finish 45 12` with a fresh case and no history. Run `Test-TrialSend unknown`.
3. Using a fresh case, hold an ordinary heavy command for 30 seconds with a named kind.

```powershell
node scripts/gatelock.mjs exec "trial-B — prediction" --kind forecast `
    -- node "$R\timer.mjs" forecast 30 0
```

While active, use the observer's disposable history to give the hold a synthetic duration. Record the measured remaining time immediately before the sender runs.

```powershell
$state = node scripts/gatelock.mjs status --json | ConvertFrom-Json
$elapsed = [datetimeoffset]::UtcNow.ToUnixTimeMilliseconds() - $state.started
@{kind='forecast'; ms=($elapsed+145000)} |
    ConvertTo-Json -Compress |
    Set-Content -LiteralPath $env:RAPTOR_GATE_HISTORY -Encoding ascii

node scripts/gatelock.mjs status --for-walk 1
Test-TrialSend short
```

Repeat in a new case with `155000` instead of `145000`.

For the precise cutoff, exercise the actual routing calculation:

```powershell
node --input-type=module -e `
  "import {routeFor} from './scripts/ci/walk-send.mjs';for(const leftMs of [149999,150000,150001,null,-1])console.log(leftMs,routeFor({held:true,leftMs}))"
```

4. In another disposable case, reserve every available preview port.

```powershell
$ports = @()
foreach ($i in 1..50) {
    $answer = node scripts/gatelock.mjs port --who "trial-A — port-$i"
    if ($LASTEXITCODE -ne 0) { break }
    $ports += [int]$answer
}

Show-Trial
node scripts/gatelock.mjs status --for-walk 1
Test-TrialSend no-ports

foreach ($number in $ports) {
    node scripts/gatelock.mjs port --release $number
}
Show-Trial
```

### EXPECTED

- **Shipping steps 233–250; `walk-send.mjs:56–60,186–188`.** A free PC gives exit 5 and tells the chat to launch locally. The sender takes no place.
- **`walk-send.mjs:51,56–60,315–326`.** A known wait up to and including 150,000 ms chooses the local wait. A longer, unknown or overdue wait chooses GitHub.
- **`pc-places.mjs:456–476`.** With no usable preview and no known release, the predicted availability is unknown.
- **`walk-send.mjs:315–376`.** A successful dry run starts and pushes nothing. A dry run can still read GitHub’s current state and refuse for a separate reason.
- **GitHub availability, active sends and environmental refusals:** RECORD exactly what it says. Distinguish the selected route from whether the dry run could finish its checks.

**Disproves it:** The sender recommends an immediate local launch with no preview capacity, chooses the wrong side of the cutoff, claims a booking, starts a real dispatch, or encouraging advice contradicts its exit result.

**Evidence:** Status and prediction immediately before each command, route messages, boundary calculation, exits, port list before and after, and proof that the rehearsal remained a dry run.

**Alongside:** The pure cutoff calculation can run during scenario 3. The actual disposable availability cases run separately.

---

## 18. Final reconciliation and the host’s wording check — 3 minutes

### Setup and action

Return to each completed disposable case from B. Keep the intentionally retained or broken cases separately marked.

```powershell
Show-Trial

Get-ChildItem -LiteralPath $env:RAPTOR_PC_RECORD `
    -Recurse -ErrorAction SilentlyContinue

Get-ChildItem -LiteralPath "$CaseRoot\pictures" `
    -Recurse -Filter walk-lateness.jsonl |
    ForEach-Object {
        Get-Content -LiteralPath $_.FullName |
            ForEach-Object { $_ | ConvertFrom-Json } |
            Where-Object { $_.late }
    }
```

Reconcile each command’s actual result with its booking, successful history, browser shutdown and preview shutdown.

Use Windows to check for remaining verified rehearsal descendants and listeners. Inspect old and new pictures from the same route for a different served build or a picture caught before the page settled.

The host should open every deciding screenshot and reproduce every suspected fault before recording it as a finding.

### EXPECTED

- **D4081; bug-check order §9.** Every walked step has a log and picture, the usual evidence sheet, the orders tried, the result, and its disposition.
- **Shipping steps 217; walk-scripts §1.** Repeat a late group. A second late result on a quiet PC is recorded with its timing.
- **Plan A1 R3; `pc-places.mjs:416–443,524–529,875–879`.** Successful browser histories agree with confirmed clean endings. Failed or uncertain walks do not receive a successful entry. Light history may include failed work with its result.
- **Plan A6.** The host reports the frozen-driver and surviving-worker limits explicitly.
- **Plan A5 piece 4.** Before the eventual changeover, the host separately confirms that the retired FULL booking format is absent from the actual PC. This disposable rehearsal cannot establish that fact.

**Disproves it:** An unaccounted worker or port, a passed history entry for a failed browser run, a successful status picture without the supporting process evidence, a missed late picture or a claim about the real shared record based only on disposable state.

**Evidence:** Final reconciliation table, deciding pictures, all scenario dispositions, remaining known limits and a list of any steps not undertaken.

**Alongside:** Review evidence throughout. Allow these three minutes for the final reconciliation.

---

# Messages requiring particular attention

These are the wording checks I would put on the host’s sheet before the walk. They arise from reading the messages as the chat receiving them. They are **questions to settle from the actual outputs**, not confirmed findings.

| Situation | What the receiving chat needs to understand |
|---|---|
| Status says `free` with 12 places occupied | Only the heavy lock is free. Can the chat tell immediately that its walk still cannot start? |
| A walk says it is waiting for a free place | Is it actually short of places, waiting for the processor, waiting for a port or waiting for the Leave War exception? The current generic message may cover several causes. |
| A heavy run is draining | Does the launcher say it has reserved exclusive access for later, or could its chat think the check has already started? Only the actual command’s START proves that. |
| Heavy checks have ended | Does the printed release agree with disappearance of the hold and the Windows process family? `gatelock.mjs:619–620` prints a release line after attempting release. Verify the outcome independently. |
| The guard refuses a build under C’s idle hand hold | The underlying build route warns and continues, while the guard can refuse another chat's hold. Capture both outcomes and establish which instruction a Claude chat actually receives. |
| A walk exits with a browser open | Does the warning explain both the temporary occupation and the correct way to finish next time? |
| An owner cannot be read | Is the chat told to retry, check the owner or simply left with a filesystem error? Does the advice differ appropriately for a build? |
| A booking cannot be refreshed | Does the chat understand that the whole group needs repeating, including its pictures? |
| A second opening is refused | Does the advice make clear that the peak includes children and that the failed group cannot be passed? |
| A live command survives interruption | Does the chat understand that the retained lock is deliberate and must not be forcibly released? |
| Guard replacement command | Can it be pasted from the same folder, with the same address, arguments, quotes, output folder and settings? |
| A finished walk goes through the sender | Is “nothing sent” distinguishable from “run completed”, particularly exit 5 and dry-run success? |

For each, record **right behaviour / clear message / usable next step** separately. A safe result can still leave the next chat likely to make a mistake.

---

# Earlier scenarios retained, changed or dropped

The following refers to the two independent lists in `SCENARIO-INPUTS-392.md`.

| Earlier scenarios | Decision |
|---|---|
| Reader 1 #1, reader 2 #3 — build beside walk, broken counting | **Keep.** Scenarios 12 and 14. |
| Reader 1 #2, #4, reader 2 #7 — full capacity, partial groups, impossible peaks | **Keep.** Scenarios 10 and 12. |
| Reader 1 #3, #8, reader 2 #6, #8 — browser-test caps, flags, grid exception | **Keep.** Scenario 13, adding the two-place-per-worker case. |
| Reader 1 #5, reader 2 #1 — staggered opening while heavy waits | **Keep, change the expected result.** Scenario 11. A declared peak continues through the existing group. An undeclared excess is refused promptly. It must not wait forever. |
| Reader 1 #6 — drain existing browser and light work in both orders | **Keep.** Scenario 7. |
| Reader 2 #2 — stop a waiting manual `take` | **Replace.** Manual `take` on the new checks lock must never reach the waiting stage. Scenarios 4 and 8 test interruption of a real launcher and immediate refusal of the retired command. |
| Reader 1 #7, reader 2 #4–5 — older direct launches, parent, inherited preload and IT-flow | **Keep.** Scenarios 11 and 15. Use the short cover and sign-in routes instead of rewalking the entire older accounts feature. |
| Both #9 — stopped driver, expiry and resumption | **Keep expiry; correct the resumption promise.** Scenario 2 and the controlled clock tests in scenario 14. A resumed owner cannot reopen on expired places. The design does not promise that an arbitrary frozen script safely rebooks and continues. |
| Both #10 — old checkout first and second | **Keep.** Scenario 9, distinguishing an idle hand hold, active heavy command and older light entry. |
| Both #11 — FULL bridge and abandoned FULL records | **Drop the old recovery expectation.** The redesign deliberately removed the bridge. A FULL hand-format lock is treated like another old idle hold, its old bookings file is ignored, and old non-automatic ports expire at 12 hours. Existing tests P4 D1, D4, D4b and D5 carry these cases. The real pre-live inspection remains separate. |
| Both #12 — sender and guard | **Keep.** Scenarios 16 and 17. |
| Previous suggestion that real heavy runs are unnecessary | **Superseded by A6.** Scenario 3 must run all three real workloads both normally and with the launcher killed. |

### Boundaries I would leave to named tests

These are important but would add long waits or require deliberately altering the clock or denying Windows access during very short intervals.

| Boundary | Existing proof to retain |
|---|---|
| Writer cleanup denied for 2.65 seconds, then 30 seconds, overlapping retries | P1 A1–A4 |
| Delayed publication, delayed refresh, 59-second handover and unconfirmable builds | P2 B1–B7 |
| Opening immediately before and at the 14-minute safety boundary | P2 B5–B6 and R5 4 expired-owner cases |
| A second crash during shutdown, stalled browser and several groups in one process | P3 C7, C11, C12 |
| A crash without the preload, and a script with its own crash listener | P3 C11 variants |
| Unreadable owner with a genuine inherited holder | P4 D1 row 11 and P6 F7 |
| Repeated openings inside an existing group making no further owner-file reads | P5 E1–E6 |
| Protection write fails, PID write fails, tree stop fails, later gate cannot be protected | P6 F1–F5 |
| Four-hour heartbeat ceiling and two-hour stale rule | Existing gate heartbeat tests |
| An old manual key provides no membership | P7 G5 |

Do not introduce a real 15-minute frozen **open** browser beside a real heavy workload. A6 explicitly identifies the exposure. If the host wants to demonstrate it, use an isolated frozen driver with a harmless heavy timer and no other workload. The acceptance expectation is refusal to reopen using expired places, not guaranteed termination of a browser whose owner cannot run.

---

# Risk ranking and time

The numbers remain the scenario numbers above. The ranking is the order I recommend after preparation. Start scenario 2’s clock immediately after scenario 1.

| Risk order | Scenario | Minutes | Reason |
|---:|---|---:|---|
| Required preparation | 1. Isolation and starter proof | 7 | Prevents testing the wrong copy or touching real shared state |
| Start early | 2. Abrupt endings and expiry | 3 active | The remaining 16 minutes overlap the real runs |
| 1 | 3. Six real heavy runs | 36 | Finds workers that Windows may leave behind |
| 2 | 4. Ctrl-C and terminal closure | 6 | Prevents the PC being freed too early |
| 3 | 5. Protection and registration | 4 | Covers the most dangerous startup interval |
| 4 | 7. Draining both kinds of existing work | 4 | Exclusive ownership across different jobs |
| 5 | 6. Simultaneous real walks and endings | 4 | D4081 and A6 direct acceptance |
| 6 | 11. Staggered openings and children | 5 | The ownership redesign’s central walk risk |
| 7 | 8. Hand refusal and uninterrupted sequence | 3 | D4032 and D4081 |
| 8 | 9. Older checkout changeover | 5 | Two different ownership systems on one PC |
| 9 | 10. Simultaneous arrivals | 4 | Double admission and lost ownership |
| 10 | 14. Broken records and recovery | 4 | Silent loss of protection |
| 11 | 13. Real browser-test limits | 6 | False test failures under load |
| 12 | 12. Capacity boundaries | 4 | Preserves room and light-job availability |
| 13 | 15. Older browser routes | 4 | Uncounted browsers and wrong-build pictures |
| 14 | 16. Guard and advice | 3 | Prevents chats taking the wrong route |
| 15 | 17. Sender dry run | 4 | Lower-risk routing regression |
| Required close | 18. Reconciliation | 3 | Establishes exactly what the walk proved |

**Total estimated time: 109 minutes**, with the 16-minute expiry wait overlapped. Allow approximately **107 minutes** if the occupied guard checks and the full-capacity direct-launch repeat are combined with their corresponding scenarios.

These are planning estimates. The full unit suite has an earlier measured duration. The other times are allowances, not fresh measurements. They assume prepared copies and installed browsers, and exclude diagnosis or repeated failures.

## If the check needs to fit about 1½ hours

I would shorten it in this order.

| Cut or reduction | Saving | Why |
|---|---:|---|
| Defer scenario 17’s complete sender rehearsal | 4 min | The sender’s main routing is established earlier work. Retain the quick boundary calculation. |
| Reduce scenario 15 to one direct script with the inherited preload and one independently reserved preview | 2 min | Scenario 11 still covers children and the real shared starter. |
| Reduce scenario 13 to one competing pair and both directions of the grid exception | 3 min | Carry the extra option and worker calculations through named tests. |
| Reduce scenario 12 to the full-12 case and the four-light case | 2 min | Scenario 10 retains competing groups. Existing tests cover invalid counts. |
| Reduce scenario 14 to one damaged record, unreadable owner and the named controlled tests | 1 min | Retains both different failure policies. |
| Reduce scenario 10’s repeated timing offsets after obtaining both admission orders | 2 min | Keep the simultaneous launches and both observed outcomes. |
| Combine all scenario 16 guard requests with the existing free and occupied periods | 3 min | Guard evaluation adds no actual check workload. |

That brings the estimate to **about 90 minutes**. If the actual heavy runs take longer, report the overrun or defer another lower-risk case explicitly.

**I would not cut any of D4081’s six demonstrations, any of A6’s four additions, the Windows process-family evidence, or the six real heavy executions.** Those are what distinguish this check from another successful run of controlled tests.

**Walk:** NOT DONE — scenario design only. The owner’s permission is required before the PC rehearsal.

**Rulings:** none this session.