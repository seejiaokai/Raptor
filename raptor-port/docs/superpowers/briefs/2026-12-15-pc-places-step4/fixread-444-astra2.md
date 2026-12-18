# Fix read — Astra 2 seat (every route and every refusal), chat 444, 16 Dec 26. Saved verbatim from its output file.

# Read an exported copy of ad40ecddf1

**Seat** — Astra 2, every route to the record and every refusal  
**Model** — Codex, GPT-6. The brief designates GPT-6.3 Astra. I cannot independently verify that exact variant.  
**Time taken** — approximately 15 minutes  
**Verdict** — **Changes needed.** Three high, three medium and one low finding. No new critical failure demonstrated.

First line of the supplied diff

```diff
diff --git a/.claude/hooks/push-guard.mjs b/.claude/hooks/push-guard.mjs
```

Last line of the supplied diff

```diff
     try { create(join(dir, port + '.json'), ticket); return ticket }
```

I read the fixes independently before consulting the past misses. I saw the withheld handoff placeholders only. No handoff block was supplied after compaction. I did not consult another reader's report.

The exported copy remains clean. All additional tests and their results are in the permitted scratch folder.

## 1. Findings

The following two files contain the **exact executable test code** for every finding and additional refusal check. I appended them to scratch copies of the supplied suites and ran them.

- [PC and launcher test additions](D:/raptor-work/444/scratch-astra2/pc-extra.txt)
- [Guard test additions](D:/raptor-work/444/scratch-astra2/guard-extra.txt)

I give the individual test locations below. Section 2 gives the commands to display the code and reproduce the results.

### A2-1 — High — A failed check at the last browser disconnect still records a pass

**Setup.** Open one browser through the preload. Attach an asynchronous `disconnected` listener which throws when the browser closes.

**Action.** Call `await finishWalk(0)`.

**Observed.** The listener ran. The process exited **0**, recorded **one pass**, and returned all twelve places.

**Expected.** Exit 1, no pass, all twelve places returned.

The failing part of the test is particularly small.

```js
const a=await open()
a.on('disconnected',async()=>{
  console.error('check ran')
  throw Error('last check failed')
})
await finishWalk(0)
```

**Cause.** `pc-places.mjs:894–913` judges success immediately after the closing promises settle. Lines 648–650 remove the crash listener when the last group ends. `handpass/walk-late.mjs:11–14` then exits immediately.

An asynchronous listener's rejected promise can still be waiting for Node to report it. The existing rejection test throws earlier, while another close is still pending.

**Fix steps.**

1. Keep the group and its crash listener alive through the event-loop turn following the final confirmed close.
2. Allow pending rejection reporting to run before judging success or calling `completed()`.
3. Apply the same ordering to the last child member at `pc-places.mjs:708–725`.
4. Only then return the booking and let `finishWalk` choose its exit code.
5. Retain the existing tests for a genuine Playwright close and a script with its own error listener.

**Failing test** — [PC additions, lines 61–71](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L61), `A2 rejection at the final disconnect still fails finishWalk`.

This leaves part of the original false-pass problem open.

### A2-2 — High — A failed assertion quoting Playwright's closed message is excused

**Setup.** Open a browser whose close takes time.

**Action.** During `finishWalk(0)`, run a genuine assertion which compares the closed-message text with an expected value.

```js
setTimeout(()=>assert.equal(
  'Target page, context or browser has been closed',
  'ok'
),10)
```

**Observed.** The assertion failed and printed `AssertionError`. The new exception treated it as an expected browser close. Exit 0, one pass.

**Expected.** Exit 1, no pass.

**Cause.** `pc-places.mjs:626–629` accepts any error whose message *contains* the closed text. An assertion failure includes its actual value in its diagnostic.

Piece 2 explicitly says a thrown check must fail the walk.

**Fix steps.**

1. Reject assertion errors from this exception, including `ERR_ASSERTION`.
2. Recognise `TargetClosedError` directly.
3. For the textual fallback, recognise the actual Playwright diagnostic at the beginning of the error, allowing a Playwright operation prefix such as `page.click:`.
4. Do not search arbitrary quoted text within another error.
5. Keep both existing genuine-close tests and the new assertion test.

**Failing test** — [PC additions, lines 32–44](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L32), `A2 assertion quoting closed text is not a Playwright close`.

This is a new false-pass route introduced by piece 2.

### A2-3 — High — An adopted preview reservation can be released and reassigned underneath its walk

**Setup.** Chat one owns port 4601. It opens a direct browser first and receives automatic port 4600. Its next browser adopts 4601.

**Action and observations.**

1. Release 4601 while the walk still uses it. The release succeeds.
2. Close the browser using 4601, leaving the original direct browser and group alive.
3. Give 4601 to chat two.
4. Return to chat one. Its own ownership check now says it does **not** own 4601.
5. Open another browser through the original group on 4601. The launch succeeds.

**Expected.** An active adoption must protect the reservation from release. If ownership has nevertheless changed, another opening must be refused before launching.

The numbered-first order already protects its reservation. The direct-first order does not.

**Cause.**

- `pc-places.mjs:870–878` books the automatic port in the shared record.
- `pc-places.mjs:928–944` puts the adopted number solely in the in-memory group. It verifies ownership only during first adoption.
- `pc-record.mjs:164–179`, particularly line 171, checks the booking's original `port` when deciding whether a reservation can be released.

The second number never reaches that reader.

This can send a walk to another chat's preview. I proved the reservation change and successful subsequent launch with the test engine. I did not claim to have captured a real wrong-build screenshot.

**Fix steps.**

1. Add a recorded adopted-port field alongside the original automatic port.
2. Under the record's existing writer, confirm the booking remains live and the reservation belongs to the same session or eligible branch before publishing the adoption.
3. Serialise competing adoptions, including an adoption arriving before the first booking resolves.
4. Make `releasePort` refuse either number while the booking uses it, including forced release.
5. Ensure reservation expiry cannot silently invalidate a live adoption. Recheck ownership before reuse where a recorded guarantee is unavailable.
6. Preserve the original automatic preview for children. Leave an ordinary manual reservation available to its owner after the walk finishes.

**Failing tests**

- [PC additions, lines 2–18](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L2), `A2 adopted port cannot be released under a running walk`.
- [PC additions, lines 146–170](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L146), `A2 after release and reassignment a walk must not use a different chat’s preview`.

### A2-4 — Medium — A child can select the automatic number explicitly after adoption

**Setup.** The owner opens directly on automatic 4600 and subsequently adopts reserved 4601. There is capacity for another browser.

**Action.** A child explicitly asks `launchWalk` for `http://localhost:4600`.

**Observed.** It opens successfully.

**Expected.** Piece 3 step 5 says a child asking for a numbered port after adoption is refused. A child requesting an automatic preview should receive the owner's own served build.

The explicit address also bypasses the automatic preview startup. With a direct-first owner, that server need not have been started.

**Cause.** `pc-places.mjs:750–757` compares the supplied number with the original assigned number. Lines 841–854 send that number without communicating the adoption restriction. `walk-late.mjs:30–42` treats an explicit base as already supplied.

**Fix steps.**

1. Distinguish a direct launch, an automatic-preview request and an explicit numbered request in the child exchange.
2. Have the owner reject explicit numbered requests after adoption before the browser launches.
3. Preserve the automatic-preview route and the existing numbered-first child behaviour.
4. Record the refusal against the group so that catching it cannot produce successful history.

**Failing test** — [PC additions, lines 19–31](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L19), `A2 child cannot explicitly select the automatic number after adoption`.

The instruction to leave the child route unchanged overlooks this order of events.

### A2-5 — Medium — A second group can excuse a forced shutdown

**Setup.** Create two live groups in one process, as the new P3 C12 test does. Force the first group to end, either directly or through loss of its booking. Start a normal `finishWalk(0)` on the other group.

**Action.** A pending operation reports the Playwright closed error while both groups are ending.

**Observed.**

- With the direct forced ending, exit 0 and two passes.
- With a lost booking, the expiry warning and closed error both appeared, followed by exit 0 and one pass.

**Expected.** The unexpected ending and its error must fail the process. Neither group should register a successful run for that failed process.

**Cause.** `pc-places.mjs:626–629` asks whether **any** live group is voluntarily ending. Lines 880–885 correctly identify a forced ending on its own group, but the other group's voluntary ending satisfies the process-wide exception.

**Fix steps.**

1. Where an error can be attributed to a group, consult that group's ending state.
2. Otherwise allow the exception only when all relevant live groups are voluntarily ending and none has been forced.
3. Preserve the existing single-group forced-ending test.
4. Repeat the loss case with an owner and child connection ending together.

**Failing tests**

- [PC additions, lines 45–60](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L45), `A2 an unrelated clean group cannot excuse a forced close`.
- [PC additions, lines 125–145](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L125), `A2 a lost booking cannot be excused by a second clean group`.

This requires multiple groups in one process, which limits its reach. The new C12 test establishes that this is a supported situation.

### A2-6 — Medium — The guard still misses typed holder assignments on several routes

I reproduced six missed refusals using the guard's own command reader and disposable lock descriptions.

| Command form | Observed |
|---|---|
| Bare Bash holder assignment | Allowed |
| Standalone Bash export | Allowed |
| Standalone PowerShell environment assignment | Allowed |
| Bash export containing another assignment first, followed by a walk | Allowed |
| Environment assignment on an outer shell launching a walk | Allowed |
| A timed environment command launching a walk beside a described live lock | Allowed |

Each should receive the typed-holder refusal under D4032.

**Cause.** `.claude/hooks/push-guard.mjs:491` dismisses standalone commands before parsing. Lines 157–163 recognise only a single export assignment. Lines 188–193 enter a nested command before checking the outer assignments. Lines 197–204 recognise a leading `env` in one position only.

The specified narrow fixes work for the exact simple export and environment forms. They leave the broader typed-holder promise incomplete.

**Fix steps.**

1. Include the holder variable in the initial command-interest check.
2. Recognise assignment positions across a complete export list.
3. Check the outer command's assignment positions before descending into a nested shell.
4. Apply the existing supported command-prefix parsing consistently before checking environment assignments.
5. Keep the full parsed command fields and the quoted-text negatives.
6. Preserve ordinary inherited membership.

I did not demonstrate an actual overlap with a heavy run. The proved failure is the missing guard refusal.

**Failing tests** — [Guard additions, lines 2–9 and 22–27](D:/raptor-work/444/scratch-astra2/guard-extra.txt), the four `A2 typed holder …` cases, `A2 bare holder assignment`, and `A2 timed env command must refuse a typed holder`.

### A2-7 — Low — PowerShell's ordinary local variable is mistaken for an inherited holder key

**Setup and action.** Read this harmless PowerShell command.

```powershell
$RAPTOR_GATE_HOLDER=123; node --version
```

**Observed.** The guard refuses it as a typed environment key.

**Expected.** Allow it. This sets a local PowerShell variable. It does not assign the process environment variable.

**Cause.** The shared assignment reader strips the leading `$` at `push-guard.mjs:157–163`. The new `keyed` test at lines 177–180 runs without checking which shell supplied that assignment.

**Fix steps.** Restrict that Bash assignment test to Bash. In PowerShell, retain the case-insensitive `$env:` assignment check at lines 198–199. Keep the ordinary local variable available to the existing variable reader.

**Failing test** — [Guard additions, lines 10–12](D:/raptor-work/444/scratch-astra2/guard-extra.txt#L10), `A2 PS local variable does not set the environment`.

## 2. Reproduction and test results

The following commands display the exact additional code and run its scratch copies. The copies have already been prepared. Nothing needs appending to the exported files.

```powershell
Set-Location -LiteralPath D:/raptor-work/444/read-astra2/raptor-port
$s = 'D:\raptor-work\444\scratch-astra2'
$env:TEMP = $s
$env:TMP = $s

Get-Content -Raw -Encoding utf8 "$s/pc-extra.txt"
Get-Content -Raw -Encoding utf8 "$s/guard-extra.txt"

node --test --test-name-pattern="^A2 " "$s/raptor-port/scripts/pc-fixes.test.mjs"
node --test --test-name-pattern="^A2 " "$s/.claude/hooks/push-guard.test.mjs"
```

| Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Supplied PC suite, first full run | 291 | 4 | 0 |
| Supplied guard suite | 78 | 0 | 0 |
| Additional PC tests | 10 | 7 | 0 |
| Additional guard tests | 1 | 7 | 0 |

The fourteen additional failures reproduce the seven findings above.

**Saved evidence** — [PC suite](D:/raptor-work/444/scratch-astra2/pc.log), [guard suite](D:/raptor-work/444/scratch-astra2/guard.log), [additional PC results](D:/raptor-work/444/scratch-astra2/pc-final.log), [additional guard results](D:/raptor-work/444/scratch-astra2/guard-final.log).

### Supplied-suite failures

| Test | Assessment |
|---|---|
| `P6 F2 a command whose number cannot be written is stopped and the run fails` | Sandbox process-stopping limitation. The command lasted about 3,017 ms against the 2,000 ms expectation. |
| `P6 F3b an ordinary interrupt stops the command, then releases` | Sandbox process-stopping limitation. |
| `READ 2 an interrupt whose tree kill takes over half a second still releases` | Sandbox process-stopping limitation. |
| `direct Chromium launches share the declared group, return it and fail open on broken storage` | Timed out waiting on the first run. Passed unchanged on rerun in about 11.3 seconds. Timing-sensitive here. |

`P3 C11 without the preload a crash leaves the places held` **passed** in the full suite and on its separate rerun here. I have not counted it among the sandbox failures.

The additional simulated slow-stop case passed. That gives independent evidence for the changed interrupt ordering. Actual Windows process termination still needs the host's check.

## 3. Trace from each door to the shared record

| Door | Route and order checked | Result |
|---|---|---|
| `exec` | `gatelock.mjs:622–648` → `take` → drain → handover → `startProtected` → command close → `endHold` | No new registration or release defect found. Real termination remains unverified. |
| `run` | Lines 483–505 and 616–621 use the same protection for each gate. Both the loop and individual gate check stopping. | No later start after interrupt reproduced. |
| Bare full unit run | `pc-record.mjs:86–98` selects heavy work for multiple files and the whole suite. Inherited membership avoids a second hold. | Correct by inspection and existing tests. The live bare-suite race remains a host check. |
| Bare browser tests | `pc-places.mjs:960–1085` classifies single-file versus exclusive work, counts the build and checks the booking before and after preview startup. | No new count or admission defect found. |
| Build, install and single unit file | Light entry reaches admission, publication, renewal and return. | D4186 behaviour preserved. |
| Preloaded direct browser | `pc-browser.mjs:37–58` wraps three browser engines and their launch, persistent-context and server methods. Existing groups take priority. | Counting works. Direct-first adoption has A2-3. |
| `launchWalk` | `walk-late.mjs:21–46` uses the raw browser launch once, obtains the group booking and registers disconnection. | No double booking found. A2-3 and A2-4 affect address selection. |
| Automatic preview | `pc-places.mjs:802–815` shares one preview and validates the group before and after startup. | No second automatic server reproduced. |
| Numbered preview | `pc-record.mjs:182` onward and `pc-places.mjs:928–944` check ownership and enforce one chosen number. | First ownership check works. Later ownership protection is incomplete. |
| Child | `pc-places.mjs:703–770,817–855` connects to the owner, obtains a place, asks for preview or confirmation and reports close. | Capacity, expiry and disconnect handling work in the tested ordinary orders. A2-4 remains. |
| `finishWalk` and crash | `pc-places.mjs:601–650,880–913` and `walk-late.mjs:11–14` close, judge success, return and exit. | A2-1, A2-2 and A2-5. |
| `port` | `gatelock.mjs:591–601` → `pc-record.mjs:146–179`, using the shared writer. | Numbered-first protection works. Adopted ownership is missing from the release reader. |
| Guard | Bash and PowerShell parsing → `steps` → typed-key check → lock membership and command classification. | A2-6 and A2-7. |

### Meaningful orders checked

- **Two chats arriving together.** The writer serialises ticket changes. The test racing for the last two places passes. I found no new duplicate grant.
- **Walk first, heavy second.** The heavy launcher publishes its draining hold and waits for counted work. New short work waits or receives the specified refusal.
- **Heavy first, walk second.** Admission checks the heavy owner before and inside publication. I found no new gap in that route.
- **Crash between automatic-port allocation and ticket publication.** The writer recovers the orphan automatic reservation. Failed publication returns the provisional reservation at `pc-places.mjs:182–199`.
- **Busy writer, temporary sharing refusal, then recovery.** The one-minute clock resets after an ordinary busy-writer round. My extra controlled-clock test passes.
- **Damaged record or missing permission.** The immediate warning and fallback remain in place. The known-capacity checks still apply.
- **Killed launcher, surviving command, reused process number.** The last recorded command and starting marker still matter. Earlier child numbers do not establish a current child. No new failure beyond the accepted limits was demonstrated.
- **Ctrl-C while a gate closes.** The common ending is guarded against a second release. A slow simulated stop releases once and records no successful timing.

## 4. Refusal register

For readability, **P** means `raptor-port/scripts/pc-fixes.test.mjs`, **G** means `.claude/hooks/push-guard.test.mjs`, **AP** and **AG** mean the two linked scratch additions.

All named controls below passed unless specifically marked.

### Guard

| Refusal | Evidence |
|---|---|
| Full run needs the PC lock | G `the lock: a full run needs explicit membership; unrelated builds wait` and AG `A2 refuse unreadable owner without inheritance in both shells` |
| Another chat holds the PC | G `the lock: what each check command needs` and `P4 D1 draining holds a build even with the launcher number inherited` |
| Cannot verify a heavy hold | AG `A2 refuse unreadable owner without inheritance in both shells` |
| Typed holder key | G `P7 G4 a typed heavy key is refused, in either shell`, `Blind 3 executable holder assignments are refused`, `READ 4 a key set by export or env is refused too`. Remaining failures in A2-6 and A2-7. |
| Missing walk preload or counting | G `F M3 A H6 direct walks need admission`, `S5 indirect walk needs inherited counting`, `Fix4 10 nested commands get insertion instructions only` |
| Install must use its counted entry | G `F M2 install scope and older advice`, `S9 install after separated npm option` |

### Booking, browser and preview

| Refusal | Evidence |
|---|---|
| Expected 1–12 browsers | AP `A2 heavy port, invalid request and drain limits` |
| Invalid `WALK_BROWSERS` | AP `A2 other booking refusals`, P `S6 direct preload refuses oversized groups too` |
| No room in this group | AP `A2 refusal messages for no room, different port, stale time and hold`, P `R5 7 caught refusal invalidates success — overflow` and `— child overflow` |
| Use one reserved preview port for the group | AP same refusal-message test, P `Blind 7 after adopting a port the group refuses even another port we own` |
| Check the port reservation for P | P `Blind 7 direct first refuses another session’s port`, `Blind 7 direct first refuses an unreserved port`, `R5 7 caught refusal invalidates success — wrong port`. Later reuse fails A2-3. |
| Specify the reserved preview port | AP `A2 other booking refusals` |
| Set `WALK_PORT` inside a heavy run | AP `A2 other booking refusals` |
| Build first | P `P3 C10a a child asking for a preview with no build is refused and no browser opens`, `P3 C10b an owner with no build is refused with "Build first" and no browser opens` |
| Child must retry with combined peak and one preview | P `R5 7 a refused child port cannot leave successful history`, child overflow above. Explicit automatic-number exception fails A2-4. |
| Walk stopped or expired | P `P2 B6 a child opening at exactly 14 minutes is refused before launch`, `R5 4 expired owner refuses local`, `child`, `launch`, `child launch` and `preview` |
| Delayed booking cannot be confirmed | P `P2 B1 a walk is refused when its delayed booking cannot be confirmed`, `P2 B2 browser-test setup stops before its preview when the delayed booking cannot be confirmed` |
| Cannot verify the owner | P `R5 5 unresolved owner ends the wait for unit file` and its install counterpart |
| PC still occupied | AP `A2 interrupted writer wait ends after two hours`, `A2 refusal messages for no room, different port, stale time and hold` |
| Browser build failed | P `S4 browser build holds a light place through typecheck failure` |
| Unconfirmed browser, child or preview stop | P `R5 3 no confirmed stop leaves the reservation to expire` for all three routes, and `P3 C7 a browser that never confirms its close keeps its place until expiry` |

The extra booking controls are in [AP lines 72–124](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L72) and [AP lines 208 onward](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L208).

### Launcher and port

| Refusal or warning | Evidence |
|---|---|
| Cannot protect the heavy command. Nothing ran | P `P6 F1 no starting line written, nothing runs` |
| Could not record the heavy command | AP `A2 launcher reports failed registration and retained hold`, P `P6 F5 run stops at a gate whose number cannot be written` |
| Command did not stop. Keeping the lock | AP same registration test, P `P6 F3 a command that will not stop keeps the lock through an interrupt` |
| Not released | P `Blind 9 never announce an unconfirmed release` |
| Release could not be confirmed | P `Launcher keeps the command result when final lock removal throws` |
| Interrupted run must stop starting gates | P `Blind 2 interrupt must not start another gate` |
| Interrupted command returning zero must still give 130 | P `Launcher interrupt during exec keeps exit 130 even when the command exits zero` |
| Checks lock cannot be taken by hand | P `P7 G2 the checks lock is never taken by hand; the merge lock still is` |
| Waiting owner changed or expired | P `a heavy command losing its lock while waiting cannot run or release the replacement`, `R5 edge a delayed handover cannot start a heavy run after the waiting lock expired` |
| Heavy drain or competing lock exceeds wait limit | AP `A2 heavy port, invalid request and drain limits`, `A2 launcher manual release and wait limits` |
| Manual release too early, changed owner, still running, other session or branch | AP `A2 launcher manual release and wait limits` |
| Missing lock, wrong owner, refused refresh or release | AP `A2 refused manual operations through the launcher` |
| Numbered port belongs to another chat or an active booking | AP `A2 port refuses active reservation, wrong session and exhaustion`. Adopted-port exception fails A2-3. |
| No reservation available or invalid release | AP `A2 refused manual operations through the launcher` |
| Configured browser port already answering or automatic range exhausted | AP `A2 heavy port, invalid request and drain limits` |

The additional launcher controls are in [AP lines 84–104](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L84), [AP lines 171–207](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L171) and [AP lines 228 onward](D:/raptor-work/444/scratch-astra2/pc-extra.txt#L228).

The process-stopping limitations in section 2 still apply. I have not independently exercised every operating-system error that can cause an underlying filesystem call to throw.

## 5. Past misses checked after the independent read

| Earlier miss | Assessment | Decisive lines |
|---|---|---|
| Astra 1 — two stale breakers briefly hide a replacement | **Not closed, accepted.** No worsening found. | `gatelock.mjs:302–321` |
| Astra 5 — almost-minute-late handover | **Not closed, accepted.** No worsening found. | `pc-places.mjs:526–539` |
| Astra 5b — overdue renewal revives grant | **Closed.** The old deadline is checked before touching the ticket. | `pc-places.mjs:530` |
| Astra 6 — unregistered direct build, phase one | **Not closed, accepted.** | `pc-places.mjs:994–1004` |
| Astra 6 — unregistered direct build, phase two | **Not closed, accepted.** | `pc-places.mjs:1003–1005` |
| Astra 8 — long install falls out of the count | **Not closed, accepted.** No worsening found. | `pc-places.mjs:182,530–537` |
| Astra 2 — interrupt starts another gate | **Closed.** Both start points check stopping. | `gatelock.mjs:458,473,495,527` |
| Astra 4 — crash during successful finish | **Original case closed. Overall promise still open.** A2-1 and A2-2 demonstrate false passes. | `pc-places.mjs:626–640,910–913`, `walk-late.mjs:14` |
| Astra 7 — direct browser refused by its numbered group | **Original case closed. Adjacent ownership failure introduced.** See A2-3 and A2-4. | `pc-places.mjs:805,928–944` |
| Astra 3 — holder assignments | **Partly closed.** The original standalone examples remain allowed. | `push-guard.mjs:179–204,491` |
| Fable 5 — export and environment forms | **Named simple cases closed.** Additional command forms remain open in A2-6. | `push-guard.mjs:179,201–204` |
| Astra 9 / Fable 8 — false release announcement | **Closed**, including thrown removal. | `gatelock.mjs:510–519` |
| Fable 1 — busy writer causes uncounted walk | **Closed.** The new reset test also passes. | `pc-places.mjs:374–392` |
| Fable 2 — slow Windows tree termination | **Closed in code and simulation.** Real Windows confirmation outstanding. | `gatelock.mjs:529–538` |
| Fable 4 — refused delayed light job leaves ticket | **Not closed, accepted.** No worsening found. | `pc-places.mjs:327–336` |
| Fable 6 — exit-time deletion refused | **Not closed, accepted.** No worsening found. | `pc-places.mjs:432–445,564,614` |
| Mid-build miss — closed error following an involuntary ending | **Single group closed. Multiple groups still open.** See A2-5. | `pc-places.mjs:626,881` |

**Fable 3** remains the deliberate D4186 choice. The admission path at `pc-places.mjs:228–246` keeps new short work behind a draining heavy check.

**Previously missing checks** are present for the exact fourteen-minute child boundary, two closed groups, the dead launcher at `starting`, and the four guard-owner conditions. See P lines 2688, 2891, 3018 and G lines 149–170. The bare full-suite PC check remains outstanding.

I have not raised any of the six accepted rare cases as a new finding.

## 6. Existing test changes

**No existing test was weakened, skipped or changed outside the three authorised changes that I found.**

- `R5 7 caught refusal invalidates success — wrong port` now provides two places and checks the reservation diagnostic. This removes the unrelated capacity explanation.
- `R5 2 unreadable writer respects known capacity — few places` now advances the clock through the agreed minute, requires one wait and retains the three-place limit.
- `Fix4 1` now checks the intended heavy-run diagnostic more precisely.

The Windows condition on the newly added `READ 2` is appropriate to that test. It was exercised here.

The smaller selection taken from `Blind 3` matches the rewrite's instructions. Its incomplete coverage is recorded in A2-6.

## 7. Looked at, not raised

- A detached grandchild surviving its launcher remains an expressly demonstrated limit under P6 F6. The fix does not worsen it.
- The owner-file number remaining at `starting` after an unsuccessful registration is intentional protection. I did not find an earlier unsafe release caused by this fix.
- A child crashing after its browser has closed can leave the owner certain of closure under P3 C6d. I found no new evidence that the changed lines invalidate that established behaviour.
- Explicitly inherited membership with an unreadable owner follows the existing ruling and tests.
- The initial direct Chromium timeout passed without a code change. One timing-sensitive failure is insufficient evidence of a new booking defect.
- I excluded cases whose only consequence depends on records written by older versions.

## 8. Tidiness

**Duplicated work.** The synthetic preview-address objects at `pc-places.mjs:756` and `805` could share one small constructor. The new launcher start and ending helpers have already removed meaningful duplication.

**Unused work.** I found no newly introduced unused export or state field. `ownedPort`, `adoptedPort`, `forced` and `walkCrashed` all have readers.

**Misleading names or comments.** `counted` at `pc-places.mjs:363` excludes light jobs even though light jobs are counted too. A name describing browser bookings would be clearer. The unconditional release wording near the guard's header and `walk-late.mjs:8–10` should also acknowledge the retained-booking and unconfirmed-close outcomes.

Filed here only. No changes made.

## 9. Handoff

I would return **A2-1, A2-2 and A2-3 first**. They can produce misleading successful evidence or allow a walk to use a reservation now owned by another chat. Each has an executable failing test.

The remaining four findings have narrower circumstances and separate reproductions.

The host's real-PC work remains necessary for Windows process termination, Chromium and WebKit close behaviour, and the bare full-suite race. I did not run a real-browser walk or the full application gates during this read.

**Rulings:** None made in this review. D4184, D4186, D4187 and D4188 were applied as supplied.

**Working copy:** Clean. No source or repository document changed. No commit, push or merge.