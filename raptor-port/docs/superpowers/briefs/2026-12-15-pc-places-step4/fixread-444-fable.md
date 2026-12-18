# Fix read — Fable seat (safety, lost work, design), chat 444, 16 Dec 26. Saved verbatim from its hand-back by script.

# Read an exported copy of ad40ecddf1

**Seat:** Fable — safety, lost work and the design. **Model:** Fable 5.2 (claude-fable-5-2), fresh and blind. **Time:** about 20 minutes (22:50–23:10 on the PC clock).
**First line of `FIX-DIFF-abcdf0dbea-to-ad40ecddf1.diff`:** `diff --git a/.claude/hooks/push-guard.mjs b/.claude/hooks/push-guard.mjs`
**Last line:** `     try { create(join(dir, port + '.json'), ticket); return ticket }`

No handoff block was pasted into me and I opened nothing outside my copy and scratch folder. I changed no file in the copy.

## Verdict

**No critical or high finding.** The fix does not let a heavy check share the PC with counted work, and it does not let a crashed or cut-short walk be recorded as a pass. All seven pieces match §4 of the rewrite, and the 46 tests the fix added or changed pass on my copy.

I confirmed three low findings, each with a failing test. All three are of the "very rare" kind in D4184 (a): an outside failure at one exact moment, costing a refused or repeated run. They are for the host to fix cheaply or add to his list.

## Findings

Paths below are under `raptor-port/scripts/` unless they start with `.claude/`.

### FXR 2 — low by trigger, wide by harm: a half-finished lock removal leaves an ownerless lock folder

- **Setup:** a heavy `exec` or `run` ends normally. In `release`, `rmSync(lock, {recursive, force})` deletes `owner.txt` and then Windows refuses to remove the folder.
- **What happens:**
  - The launcher prints the new "release could not be confirmed … check status" line and exits with the command's code, as piece 1 intends.
  - The folder stays with no owner file, so nothing can judge it "gone".
  - Every chat's walk, unit file and install is refused after about 4 seconds with "Cannot verify unreadable heavy owner".
  - Every heavy run waits up to two hours.
  - This lasts until a chat runs `gatelock.mjs release`, which does clear it after 10 seconds.
- **What should happen:** a failed removal should leave either the whole lock (recoverable at once, since the launcher is dead) or no lock.
- **Cause:** `gatelock.mjs` line 246 removes file-then-folder under the lock's own name; `endHold` (lines 513–519) only reports.
- **Not made worse by the fix:** before it, the same throw left the same state. But the widened "thrown lock removal" fix covers only the message.
- **Fix steps:**
  1. In `release`, replace line 246 with the pattern `breakLock` already uses: `renameSync(lock, aside)` to a unique name, then `rmSync(aside, …)` inside its own `try/catch`.
  2. A refused rename then leaves the lock whole; a refused delete leaves only a stray set-aside folder.
  3. Keep `recordHold` after the rename.

### FXR 1 — low: one sharing blip while adopting a port fails the whole walk, with the wrong reason

- **Setup:** a mixed script, as in piece 3: a direct browser first, then a starter on a port this chat reserved. At that instant, reading the `ports` folder throws once (EBUSY or EPERM, the kind seen for 2.65 s in testing).
- **What happens:** `ownsPort` counts any thrown read as "not owned". The group is marked failed and the starter is refused with "Check the port reservation for 4601", though the reservation is fine.
- **What should happen:** the same patience the first booking gets (retries, then D4188's minute), or at least a short retry and a truthful message.
- **Cause:** `pc-places.mjs` lines 490–493 (the catch returns false) and 936–940 (one try, then `group.failed = true`).
- **Fix steps:**
  1. In `ownsPort`, retry a thrown read for about half a second with the synchronous `pause`, as `closeNow` does.
  2. If it still throws, have `bookWalk` say "Cannot read the port reservation for P: <reason>. Retry the walk."
  3. Still refuse: an unverified port risks pictures of the wrong build.

### FXR 3 — low: the "closed" excuse of piece 2 ends before the walk does

- **Setup:** `await finishWalk(0)`. The browsers close, the group ends, and the return of the places is retried because the record is briefly busy. A waiting step's "Target page, context or browser has been closed" rejection lands in that gap.
- **What happens:** `groupEnded` has already taken `crashRoute` off (`pc-places.mjs` 648–651; `shutdown` calls it at 912, before `ticket.finish` at 913). Node's own crash handling exits 1 with no pass recorded — a false fail of a walk that passed. The same error 90 ms earlier is excused.
- **What should happen:** the same error is excused whenever it lands between `finishWalk(0)` and the exit.
- **Direction:** fail-safe only. A real crash in the same gap also exits 1 with no pass.
- **Fix steps (either):**
  1. In `shutdown`, call `groupEnded(group)` after `await ticket.finish(...)`, keeping `passed` judged where it is.
  2. Or have `finishWalk` set a module flag that keeps `crashRoute` installed, and the excuse keyed on that flag, until `process.exit`.

### Tests and command

The three tests are already appended and run in my scratch copy, `D:/raptor-work/444/scratch-fable/pc-fixes.scratch.test.mjs`. Its imports are rewritten to point at the read copy. All three fail today for the reasons above. From `raptor-port`:

`node --test --test-name-pattern="^FXR" <scratch copy of scripts/pc-fixes.test.mjs>`

To append to the host's own scratch copy (they use the file's existing helpers `fixture`, `reserve`, `directFirst`, `patch`, `sharing`, `runWalk`, `passedRuns`, `engine`, `walk`):

```js
test('FXR 1 a sharing blip on the port read at adoption must not fail the walk', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4601, { session: 'one' })
  const first = await directFirst(pc)
  let blips = 1
  patch(t, fs, 'readdirSync', orig => (path, ...args) => {
    if (blips && String(path).endsWith('ports')) { blips--; throw sharing() }
    return orig(path, ...args)
  })
  const second = await launchWalk('http://localhost:4601', engine, {}, pc)
  assert.equal(walkAddress(second), 'http://localhost:4601')
  assert.equal(pc.snapshot().held.length, 1)
  await second.close()
  await first.close()
})

test('FXR 2 a final lock removal that deletes the owner file and then throws must not leave the PC refusing walks', async t => {
  const { pc, lock, dir } = fixture(t)
  const inj = join(dir, 'partial-release.cjs')
  fs.writeFileSync(inj, `
    const fs = require('node:fs'), { join } = require('node:path'), remove = fs.rmSync
    fs.rmSync = (path, ...args) => {
      if (path === process.env.RAPTOR_GATE_LOCK) {
        fs.unlinkSync(join(path, 'owner.txt'))
        throw Object.assign(Error('directory not empty'), { code: 'ENOTEMPTY' })
      }
      return remove(path, ...args)
    }
    require('node:module').syncBuiltinESMExports()
  `)
  const r = cp.spawnSync(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs',
    'scripts/gatelock.mjs', 'exec', 'test — heavy', '--', 'exit 0'], { encoding: 'utf8', timeout: 15000, windowsHide: true })
  const said = r.stdout + r.stderr
  assert.equal(r.status, 0, said)
  assert.match(said, /release could not be confirmed/)
  // The launcher is gone. Nothing heavy runs. A walk must be able to book.
  const ticket = await pc.book(walk)
  assert.ok(ticket.id, 'the walk was not booked: ' + JSON.stringify(ticket))
  await pc.close(ticket.id, false)
})

test('FXR 3 a closed error landing after the group ended, while the return is retried, is still excused', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } = await import('./scripts/handpass/walk-late.mjs')
    const { tryWriter } = await import('./scripts/pc-places.mjs')
    await open()
    // The record is busy for 300 ms as the walk returns its place, so the return is retried.
    const release = tryWriter(process.env.RAPTOR_PC_RECORD, 'writer')
    setTimeout(release, 300)
    setTimeout(() => Promise.reject(Error('page.click: Target page, context or browser has been closed')), 100)
    await finishWalk(0)
  `, { preload: true })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 1)
})
```

How each fails today:
- **FXR 1:** "Check the port reservation for 4601".
- **FXR 2:** "Cannot verify unreadable heavy owner. Check the heavy owner and retry."
- **FXR 3:** exit status 1, expected 0, with Node's own crash print.

If the fix for FXR 1 keeps a refusal after its retry, the test needs the blip to clear within that retry; it does, with `blips = 1`.

## Looked at, not raised

- **Guard spellings outside the narrow fix.** I probed the guard: these are still not refused.
  - `export FOO=1 RAPTOR_GATE_HOLDER=<pid>; …` and the reverse order
  - `/usr/bin/env KEY …`
  - `env -u FOO KEY …`
  - `declare -x KEY; …`
  - PowerShell `Set-Item env:RAPTOR_GATE_HOLDER …`
  
  §4 piece 6 names only `export KEY; cmd` and `env KEY cmd`, and both are refused. The rest were knowingly left out ("FIX (narrow)"); the two-name `export` form is the closest to normal typing. The probe is in `D:/raptor-work/444/scratch-fable/push-guard.scratch.test.mjs`, test `FXR G probe`.
- **A crashing child tells its owner "closed".** A child with the preload that crashes closes its browser cleanly, so the owner's group stays unfailed and can record a pass. The new `failed = true` on a child's member is never read. This is older than the fix and pinned by `P3 C6d`; the child still exits 1. If the host wants "a crash fails the walk" to hold across processes, the child should send `failed` when it is crashing.
- **Exit code after a forced ending.** A lost booking or dropped child pipe closes the browsers. If the script uses no browser afterwards and calls `finishWalk(0)`, it exits 0. No pass is recorded and "Browser booking expired" is printed. Older than the fix, pinned by `P3 C7` and `C3b`: the exit code is the script's own.
- **An adopted port is not protected for the walk.** A numbered first booking puts the port on the ticket, so it cannot be released. An adopted port sits on no ticket, and later starters asking for it join unchecked. It needs this chat to release its own port mid-walk, or a forced release by another chat; §4 piece 3 item 3 says "joins".
- **A child using the adopted port is refused.** In the direct-first order, a child process asking for the same reserved port gets "Retry with WALK_BROWSERS…" and fails the group. §4 piece 3 item 5 chose this. It fails safe, but the message misleads.
- **An uncounted walk on a numbered port skips the ownership check.** The fallback never reaches `claimPort`. Older than the fix, and only when the record is unusable.
- **A stranded or stuck writer entry.** It now holds every chat's walk for as long as its process lives, up to two hours; before, walks went uncounted after about 4 seconds. This follows D4188's words. One point for the evidence sheet: the trigger includes a refused clean-up of a writer entry, not only "another chat updating".
- **Interrupt while a gate's shell has exited but its stdout is still open** (`run`): the lock is released at once. Same as before the fix, and §4 piece 1 item 6 words it so.
- **Automatic ports during the one-minute wait.** A port file can be left only if its removal is also refused; the next working write reclaims it.

## Explicit negatives

- **Launcher (`gatelock.mjs`).** I traced an interrupt at each of these moments and found no path that starts a command after an interrupt, announces a release that did not happen, records a success for an interrupted run, or releases while the command's own process is alive:
  - before the lock is taken, and during the drain;
  - between the "starting" line and the command's number (synchronous, so it cannot interleave);
  - mid-command, and between gates;
  - at the same moment the command exits 0;
  - after the hold has ended.
- **Crash route and `finishWalk`.** A real error at any point while a group is live fails it before the pass is judged and exits 1. The excuse needs an unforced ending and the closed error. Every ending the script did not ask for sets `forced`: a lost booking, a dropped or stalled child pipe, `pc.endWalk()`, a failed booking. A natural end passes a number and is unforced. No false pass found.
- **Mixed openings (piece 3).** No route found to a second server on a port in use, to joining another chat's port, or to adopting an automatic port. Ownership at adoption uses the same session and branch as the first booking.
- **A walk waiting on record trouble (piece 4).**
  - A busy writer never sends a walk uncounted.
  - Thrown EBUSY or EPERM waits one unbroken minute.
  - A damaged record or EACCES goes uncounted at once.
  - The heavy lock is rechecked on every round and inside the fallback.
  - Light jobs are unchanged line for line in effect.
  - The two-hour bound holds.
- **An overdue booking (piece 5).** The early check cannot fire in normal use, since the confirmation is under a minute old at handover and renewed each minute. Light jobs are untouched.
- **Guard (piece 6).** A keyed step keeps all its fields and reaches the refusal; the echo negatives stay allowed.
- **Rulings.**
  - D4184: nothing in the code conflicts.
  - D4186: admission and the guard's draining behaviour are unchanged, and now pinned by the four new guard cases.
  - D4187: none of the six is fixed or made worse.
  - D4188: followed, with one wording note. On Windows a missing permission normally reads as EPERM, not EACCES, so such a walk waits the minute rather than starting "at once". Harmless, but the row's words and the code differ there.

## The list of past misses (checked after my own read)

| Item | Status | Where |
|---|---|---|
| Astra 2 (interrupt starts next gate) | closed | `gatelock.mjs` 458, 473, 495 |
| Astra 4 (crash during `finishWalk(0)` exits 0) | closed; FXR 3 is a false-fail edge beside it | `pc-places.mjs` 634–640; `walk-late.mjs` 14 |
| Astra 5b (late timer revives a grant) | closed | `pc-places.mjs` 530 |
| Astra 7 (direct browser refused by its own group) | closed; FXR 1 beside it | `pc-places.mjs` 928–943, 805; `pc-record.mjs` 183–197 |
| Astra 3 / Fable 5 (guard) | closed for the two named forms | `.claude/hooks/push-guard.mjs` 177–179, 197, 201 |
| Astra 9 / Fable 8 (announces a refused release) | closed for the message; FXR 2 is the state it leaves | `gatelock.mjs` 509–520 |
| Fable 1 (walk uncounted after 4 s) | closed | `pc-places.mjs` 374–384, 390 |
| Fable 2 (slow tree kill keeps the lock) | closed | `gatelock.mjs` 529–537, 445 |
| Astra 1, 5, 6, 8; Fable 4, 6 (accepted, rare list) | not closed by design; not worsened | Fable 6's stuck entry now makes other chats' walks wait rather than run uncounted, per D4188 |
| Fable 3 | as built, D4186 | unchanged |
| Mid-build miss (closed error after an unasked ending) | closed | `pc-places.mjs` 881 sets `forced`; 626 excuses only unforced endings; test `Blind 4 a closed error after a forced ending…` passes |

## Existing tests

In the two test files of the diff, the only existing tests changed are the three §4 names: `R5 7 … wrong port`, `R5 2 unreadable writer … few places` and `Fix4 1`'s message. Each is changed as §4 says. None is skipped or weakened; everything else is an addition. I could not check test files outside the diff, since the copy has one commit.

## Tidiness note (filed, not fixed)

- **Duplicated:**
  - "could not protect the heavy command; nothing ran" is written in both `runOne` and `exec`.
  - `process.exitCode = stopping ? 130 : code` is written twice.
  - `release` and `breakLock` remove a lock two different ways (see FXR 2).
- **Nothing uses:**
  - `failed` set on a child's member by `crashRoute` is never read.
  - `ticket?.inherited` in `walk-late.mjs` line 30 is never set by anything (older than the fix).
  - The `stopping` checks in `startProtected` and `runOne` cannot be reached, given the loop's own check; they are harmless belts.
- **Misleading:**
  - When `startProtected` returns nothing because of an interrupt, the caller prints "could not protect the heavy command".
  - `temporary` covers EPERM, which on Windows is also a real permission denial.
  - In `.claude/hooks/push-guard.test.mjs`, the new test `P4 D1 an unreadable owner with an inherited number admits the command` has a second assertion commented "A build alone can continue … even without inheritance". It checks `npx vitest run` with the inherited number still set, so it does not test what the comment says.
