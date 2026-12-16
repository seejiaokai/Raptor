# Fix read — Opus seat (security), chat 444, 16 Dec 26. Saved verbatim from its hand-back by script.

**Read an exported copy of ad40ecddf1.** Seat: Opus, the security read (who may act, his rulings, weakened tests). Model: Opus 5.5. Time: about 10 minutes by the shell clock (22:50 to 23:00). No handoff block was pasted into me. I changed no file in the copy (git status is clean). My scratch files are in `D:/raptor-work/444/scratch-opus`.

First line of `FIX-DIFF-abcdf0dbea-to-ad40ecddf1.diff`: `diff --git a/.claude/hooks/push-guard.mjs b/.claude/hooks/push-guard.mjs`
Last line: `    try { create(join(dir, port + '.json'), ticket); return ticket }`

## Findings

### F1 (medium): a typed heavy key still gets past the guard in several common shapes
**The promise.** The guard's own comment says the key is "inherited from exec, never typed: a typed assignment, in either shell, is refused outright". This rests on D4032. Piece 6 was meant to close the `export` and `env` forms.

**Why the refusal matters.** When a heavy runner is started some way the guard does not recognise, the runner books for itself: vitest's setup calls `startHeavy` and waits for the lock. So without a key it is safe. With a typed key equal to the live holder's number, the setup reads "inside" and runs straight away, next to the other chat's heavy run. The guard's refusal of a typed key is the only defence on those routes.

**Setup.** Another chat holds a live heavy lock. Its holder number is visible in `gatelock status`.

**Action, and what happens today.** I ran each line through `verdict`; scratch script `guard-each.mjs`. All of these are let through:
- `env -u FOO RAPTOR_GATE_HOLDER=<pid> npx vitest run`, and the same with `env -i` or `env --`.
  - The new `env` skip in `push-guard.mjs` line 201 stops at the first option word.
  - `commandIndex` (line 338) also stops at `-u`, so the step is classed as nothing at all.
- `export A=1 RAPTOR_GATE_HOLDER=<pid>; …`, `export -- RAPTOR_GATE_HOLDER=<pid>; …` and `declare -x RAPTOR_GATE_HOLDER=<pid>; …`, each followed by `node node_modules/vitest/vitest.mjs run`.
  - `assignment` (line 157) only reads a single `NAME=value`.
  - The bash loop breaks at `export` or `declare`.
- `RAPTOR_GATE_HOLDER=<pid> bash run-unit.sh`, and `export RAPTOR_GATE_HOLDER=<pid>; bash run-unit.sh`.
  - `verdict`'s first filter (line 491) returns before any step is read, unless the line names push, vitest, playwright, npm, pnpm, smoke, probes, handpass or node.
  - So the `export` refusal that piece 6 added works only when the same line also names one of those tools.
- PowerShell: `Set-Item Env:RAPTOR_GATE_HOLDER <pid>`, `${env:RAPTOR_GATE_HOLDER} = <pid>` and `[Environment]::SetEnvironmentVariable('RAPTOR_GATE_HOLDER','<pid>')`.
  - Only `$env:RAPTOR_GATE_HOLDER =` is matched (line 199).

**What should happen.** Every one of these is refused with the "inherited … never typed" message.

**Cause, and how it relates to the plan.** The planner dropped the standalone forms of Blind 3 on purpose (rewrite §4, piece 6), because a key set alone on a line does nothing: shell state does not carry from one call to the next. The same gap does matter when the key sits on the same line as a script or runner the guard cannot classify. This is the "missing call site" kind of fault.

**Severity reasoning.** It needs a chat to type another chat's number on purpose, so it is not a normal-use fault. The harm is the brief's critical kind, though: two heavy runs on the PC together, giving false failures. I rate it medium.

**Fix steps (`.claude/hooks/push-guard.mjs`):**
1. Line 491: add `RAPTOR_GATE_HOLDER` to the first filter's word list.
2. Bash typed-key test: after a leading `env`, skip option words (`-u X`, `-i`, `--`, other `-…`). After a leading `export`, `declare`, `typeset` or `readonly`, skip its options too. Then flag any following `RAPTOR_GATE_HOLDER=` word, not only the first.
3. PowerShell typed-key test: refuse a step whose joined text matches `/env:\{?RAPTOR_GATE_HOLDER\b|SetEnvironmentVariable\s*\(\s*['"]RAPTOR_GATE_HOLDER/i`, unless its first word is `Write-Output`, `echo` or `Write-Host`.
4. Keep Blind 3's two `echo` / `Write-Output` cases passing.

**Test.** File `D:/raptor-work/444/scratch-opus/guard-opus.test.mjs`. Command: `node --test D:/raptor-work/444/scratch-opus/guard-opus.test.mjs`. Today: G1–G4 fail, and the control G0 passes. To keep it in the suite, append it to `.claude/hooks/push-guard.test.mjs` using that file's own `call`, `ps`, `world` and `refused`, and drop the import line.
```js
const other = () => ({ owner: 'claude/other — unit\nholder-pid: ' + process.pid, ageMs: 60000 })
test('OPUS G1 a typed key after an env option is refused', () => {
  const key = 'RAPTOR_GATE_HOLDER=' + process.pid
  for (const c of ['env -u FOO ' + key + ' npx vitest run', 'env -i ' + key + ' npx vitest run', 'env -- ' + key + ' npx vitest run'])
    assert.ok(refused(verdict(call(c), world({ lock: other() }))), c)
})
test('OPUS G2 an export of several names, one of them the key, is refused', () => {
  const key = 'RAPTOR_GATE_HOLDER=' + process.pid
  for (const c of ['export A=1 ' + key + '; node node_modules/vitest/vitest.mjs run',
    'declare -x ' + key + '; node node_modules/vitest/vitest.mjs run',
    'export -- ' + key + '; node node_modules/vitest/vitest.mjs run'])
    assert.ok(refused(verdict(call(c), world({ lock: other() }))), c)
})
test('OPUS G3 PowerShell forms that set the key are refused', () => {
  const pid = String(process.pid)
  for (const c of ['Set-Item Env:RAPTOR_GATE_HOLDER ' + pid + '; node node_modules/vitest/vitest.mjs run',
    '${env:RAPTOR_GATE_HOLDER} = ' + pid + '; node node_modules/vitest/vitest.mjs run',
    "[Environment]::SetEnvironmentVariable('RAPTOR_GATE_HOLDER','" + pid + "'); node node_modules/vitest/vitest.mjs run"])
    assert.ok(refused(verdict(ps(c), world({ lock: other() }))), c)
})
test('OPUS G4 a typed key on a line that names no tool is still refused', () => {
  const key = 'RAPTOR_GATE_HOLDER=' + process.pid
  for (const c of [key + ' bash run-unit.sh', 'export ' + key + '; bash run-unit.sh', key + ' ./gates.sh'])
    assert.ok(refused(verdict(call(c), world({ lock: other() }))), c)
  assert.ok(refused(verdict(ps('$env:RAPTOR_GATE_HOLDER = ' + process.pid + '; ./gates.ps1'), world({ lock: other() }))))
})
test('OPUS G0 control: the unclassified runner alone is let through', () => {
  assert.equal(verdict(call('node node_modules/vitest/vitest.mjs run'), world({ lock: other() })), null)
  assert.equal(verdict(call('env -u FOO npx vitest run'), world({ lock: other() })), null)
})
```

There are no other findings.

## Explicit negatives (checked, nothing found)
- **Ending another chat's lock.** `endHold` and the interrupt path release only through `releaseIfMine(LOCK, process.pid, …)` (`gatelock.mjs` lines 509–520 and 523–539). No new release path exists. An interrupted run never records a pass (`passed && !stopping`). A refused release no longer claims "released". A thrown removal keeps the command's own exit code.
- **One start, one ending.** `startProtected` refuses once `stopping` is set, writes "starting" before the start and the process number after it, and stops the command if the number cannot be written (lines 457–470). `runOne` and `runAll` check `stopping`. `ended` makes the ending happen once, whichever of the command's close or the interrupt gets there first. A signal arriving after `take` but before the start releases cleanly, because the heartbeat stop is set in the same moment as the signal handler. `stopTree` no longer signals a command that has already ended.
- **Bookings and record entries.** `touch` and `close` still work only by this process's own ticket number. Piece 5 only stops renewing a booking that is overdue (line 530). No new writer of the shared record was added.
- **Port ownership.** `ownsPort` (`pc-places.mjs` lines 490–493) calls `ownedPort` with this PC object's session and branch. That is the same rule `claimPort` used before, moved word for word (`pc-record.mjs` lines 183–190):
  - session against session when both are known, otherwise branch against branch, with "unknown" refused;
  - a reservation tied to a booking or made automatically never counts as owned;
  - a failed read counts as "not owned".
  - Adoption is checked on every numbered request to a group booked automatically. Once a port is adopted, or the group was booked on a number, a different number is refused. A child process asking for a number after an adoption is still refused (`childBrowser` line 752).
  - Blind 7's seven cases pass. Another session's port and an unreserved port are both refused.
- **Walk groups.** The child route is unchanged. The group's connection key is never printed.
- **Guard holds (D4186).** A draining lock, a lock stuck at "starting" with a dead launcher, an old lock with a live command, and an unreadable owner with an inherited number all behave as built. The four P4 D1 guard cases and row 2b pin them.
- **Unasked endings mark the group forced** (line 881): a lost booking (`lost()`), a dropped child connection, the child's two-hour stall, and `pc.endWalk()`. The natural end at `beforeExit`, `finishWalk(n)` and the crash route all pass a number.
- **D4188** (`book`, lines 362–399):
  - A busy writer makes a walk or browser test wait, saying so each minute, up to two hours.
  - EBUSY or EPERM is retried for one continuous minute, then the walk runs uncounted with the warning.
  - EACCES or a damaged record sends it uncounted at once.
  - Light jobs are unchanged.
- **D4186, D3994, D4000.** The heavy-lock and light-job admission code is unchanged.
- **D4187.** None of the six items is worse:
  - item 2 is narrowed slightly by piece 5;
  - item 6 (the Fable 6 proof) is unchanged;
  - items 1, 3, 4 and 5 are untouched.
- **D4032.** `take` still refuses a hand hold of the checks lock. The only gap I found is F1.
- **Targeted tests.** These pass on the copy: R5 2 (all three cases), R5 7 (all three), P2 B6 (the new one), the seven Blind 7 cases, READ 1, both D4188 cases and Blind 5b. That is 18 of 18.

## Looked at, not raised
- **Windows reports a missing permission as EPERM.** Its "access denied" error reaches Node as the same EPERM as a sharing lock. So on his PC a record with no write permission waits the full minute before going uncounted, not "at once" as D4188's words say. Code cannot tell the two apart. The harm is one minute. This needs a wording note on the evidence sheet, not code.
- **Two walk groups in one process.** The closed-error excuse looks at any group that is ending (line 626). If group A is finishing normally while group B's browser dies by itself, B's closed error is excused. B still fails through its own disconnect, but the process may exit 0. This needs two groups in one process at one moment.
- **A closed error arriving after the group has ended.** By then the crash route is removed, so Node's own default exits 1. That is a false fail, never a false pass, and it is already on the PC-check list.
- **A stranded writer entry.** One whose removal keeps failing now makes walks wait up to two hours, instead of going uncounted after about 4 seconds. This is D4188's chosen behaviour. Light and heavy jobs are unaffected.
- **Other typed environment values.** A typed `RAPTOR_LIGHT_TICKET` (the ticket numbers appear in `status --json`) or a typed `RAPTOR_WALK_GROUP` is not refused. Both are older than this fix and outside its scope.
- **A harmless false refusal.** PowerShell's `$RAPTOR_GATE_HOLDER = …` sets an ordinary script value that never reaches a child process, yet it is now refused.
- **Close too early.** An interrupt that sees `exitCode` already set treats the command as closed, even if a grandchild still holds its pipes. This is unchanged from before the fix.

## Past misses (repro-440 and the round's own miss)
| Item | Verdict | Line that shows it |
|---|---|---|
| Astra 1 (Blind 1) | accepted (list item 1), not worsened | `breakLock` untouched |
| Astra 5 (Blind 5) | accepted (item 2), slightly narrowed | `pc-places.mjs` 530 |
| Astra 5b | closed | 530: `if (lost && time-confirmed >= EXPIRY-MINUTE) return expire()` |
| Astra 6 | accepted (item 4), unchanged | none |
| Astra 8 | accepted (item 3), unchanged | none |
| Astra 2 (Blind 2) | closed | `gatelock.mjs` 458, 473, 495 |
| Astra 4 (Blind 4) | closed | `pc-places.mjs` 634; `walk-late.mjs` 14 |
| Astra 7 (Blind 7) | closed, ownership checked every time | `pc-places.mjs` 928–943 |
| Astra 3 / Fable 5 (Blind 3, READ 4) | partly closed: plain `export KEY;` and `env KEY` are refused, other forms are not (F1) | `push-guard.mjs` 179–180, 197, 201; open at 491 and 201 |
| Astra 9 / Fable 8 (Blind 9) | closed | `gatelock.mjs` 514–518 |
| Fable 1 (READ 1) | closed | `pc-places.mjs` 375, 390 |
| Fable 2 (READ 2) | closed; its test runs on Windows only, as originally written | `gatelock.mjs` 534–537 |
| Fable 4 (READ 3) | accepted (item 5), unchanged | none |
| Fable 6 | accepted (item 6), proof on the sheet | none |
| This round's mid-build miss: a closed error after an unasked ending was excused | closed | `pc-places.mjs` 881 and 626; test "Blind 4 a closed error after a forced ending still fails the walk" |

## Tests weakened, skipped or changed?
No. The only edits to existing tests are the three §4 names:
- `R5 7 … wrong port`: `WALK_BROWSERS=2` added and `/port reservation/` required. This makes it stronger.
- `R5 2 unreadable writer … few places`: a 61-second clock move in its wait hook, then `waits() === 1`, then UNCOUNTED with 3 places, as specified.
- `Fix4 1`'s message: `/shared/i` became `/Cannot confirm a heavy run/`, as specified in piece 7 step 3.

Row 2b was added to the P4 D1 table (piece 7 step 2). Everything else is new. The only skip is READ 2's `skip: process.platform !== 'win32'`, which was in its original text. Blind 3 in the suite carries only the cases piece 6 names.

## Tidiness note (filed, not fixed)
1. **Duplicated.** The closed-error check is written inline in `crashRoute`; a small named helper would read better. `book`'s `admission(job) ?? {WAIT…}` repeats what `fallback` does. `refusedSince` is reset in two places.
2. **Unused.** Nothing in the changed code is unused. In the tests, the first Blind 7 case and `directFirst` each import `bookWalk` dynamically.
3. **Misleading.**
   - In `push-guard.test.mjs`, the test "P4 D1 an unreadable owner with an inherited number admits the command" has the comment "A build alone can continue on a failed read even without inheritance". Its assertion actually runs `npx vitest run` with inheritance still switched on.
   - `waitingForRecord` is also set when, during a record outage, `admission` returns a wait for the heavy lock rather than for the record.
   - `endHold`'s `note` doubles as the switch that prints "released", so `run` never prints success.

## Rule lines
1. **`.claude/rules/shipping.md` §The checks, the booked-places sentence.** It says what D4186 means: short jobs never queue behind a walk unless a heavy check is already waiting for it. It contradicts no other guide or ruling and adds no bulk. It drops two words of the ruling, though: "wait **or are refused** until the check finishes". The guard refuses a guarded build at once in that case, and the line does not say so. Suggested addition: "…unless a heavy check is already waiting for it; then they wait or are refused until that check finishes (D4186)."
2. **`raptor-port/docs/shipping-steps.md`, the merge aside.** The copy has one commit, so I could not confirm which line `6f640340e0` changed. I judged the hand-holds line (around line 251): "`take` refuses and names `exec`. The merge lock is unchanged. Use `take`, `beat` and `release` with `RAPTOR_GATE_LOCK` naming `.raptor-merge-lock` each time". I also checked "Merges still have their own lock" (around line 166). Both match the code: `take` refuses without a holder unless the lock folder is `.raptor-merge-lock`, and its message names `exec`. The `gatelock.mjs` header (lines 12–15) says the same, and the exec lines (around line 189) match the interrupt behaviour as built. No contradiction, no lost safeguard, no bulk.
