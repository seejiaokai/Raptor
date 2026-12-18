# [PC-PLACES] step 4 — D4225's blind read of piece B by a fresh Fable, standing in for Astra (chat 454, 17 Dec 26). Saved verbatim from its hand-back by script. Brief: read-B-454-fable-brief.md.

# Blind read of piece B — Read an exported copy of 7880eb237f

- **Model:** Fable 5.2 (claude-fable-5-2), fresh, standing in for the Astra seat (D4225).
- **Time:** about 10 minutes by the PC's clock (01:10 to 01:20).
- **Diff, first line:** `diff --git a/raptor-port/scripts/gatelock.mjs b/raptor-port/scripts/gatelock.mjs`
- **Diff, last line:** `         if (force) return true`
- **Changed nothing in the copy** (`git status` empty at the end). Everything of mine is in `D:/raptor-work/454/scratch-fableB/`.
- D4225's row is not in the copy (recorded after the export). I read D4224, D4184, D4187, D4223 and D4188.

**Verdict:** piece B does what §4 asked for a counted walk. R3 and R8 are closed there. I found one medium fault (the 12-hour expiry, the stopped reader's miss), one medium gap beside piece B (a walk of direct launches only) and one low fault (a dead booking blocks release). Pieces A and C do not break piece B.

## Test runs

| Run | Result |
|---|---|
| `node --test scripts/pc-fixes.test.mjs` (from `raptor-port/`) | 309 of 309 pass, 164 s. None of the sandbox-only failures the brief warned of showed here. Output: `scratch-fableB/pc-fixes-out.txt` |
| `npx vitest run src/testing/pc-record.test.ts` | 29 of 29 pass. Output: `scratch-fableB/vitest-out.txt` |
| My probes against the copy | 8 tests: 4 fail (the findings), 4 pass (negatives). Output: `scratch-fableB/fableB-out.txt` |
| My probes against a scratch copy with fixes 1 and 3 | 7 pass; FB3 still fails (not prototyped). Output: `scratch-fableB/fableB-fixed-out.txt` |

**Commands** (from the copy's `raptor-port/`):
- Against the copy: `node --test D:/raptor-work/454/scratch-fableB/fableB.test.mjs`
- Against the scratch fix: `FABLE_SCRIPTS=D:/raptor-work/454/scratch-fableB/fixed/scripts node --test D:/raptor-work/454/scratch-fableB/fableB.test.mjs`

The test file stands alone: it loads the scripts by path and carries its own copies of `fixture`, `reserve`, `directFirst` and `engine`. A copy of `pc-fixes.test.mjs` outside the repo cannot resolve its imports, so I did not append to one. Each test pastes into `pc-fixes.test.mjs` as it is, given `givePort` and `releasePort` from `./pc-record.mjs` and `bookWalk` from `./pc-places.mjs`.

## Finding 1 (medium) — a reserved port expires at 12 hours while a walk's booking names it

This is the stopped reader's miss. It is older than piece B: it holds for an adopted port and for a port a starter named first.

- **Setup:** a chat reserved 4601 nearly 12 hours ago and serves its build there. Its walk is running; the booking names 4601 (`port` or `adopted`).
- **Action:** the twelfth hour passes mid-walk. Any chat's next booking or status runs `livePorts`, which deletes `ports/4601.json`.
- **What happens:**
  - The booking still names 4601, but the number is free to others. `givePort` looks only at the port files and at whether the port answers. A walk's automatic port is chosen the same way (`request`, lines 268–281, then `claimPort`).
  - While this chat's server answers on 4601, both skip it.
  - If that server stops mid-walk (crash, or the chat rebuilds), another chat can be given 4601 and serve its own build there.
  - The walk's later starters are let through on the remembered adoption (`group.adoption.done`, or `group.port`) with no new check. They photograph the other chat's build.
  - My test shows: `listed: false`, `givenToOther: 'two'`, and the walk's third browser accepted on `http://localhost:4601`.
- **What should happen:** a port named by a live booking is not expired. It stays listed and nobody else is given it.
- **Normal use or very rare?** By trigger, not normal use. It needs three things at once: a walk across the 12-hour mark, this chat's preview stopping mid-walk, and another chat taking the number before the walk's next page. By harm it does not fit D4184 reading (a), because the harm is pictures of the wrong build, the same reason the planner gave for R3. So it needs the fix or his explicit yes. The fix is small, so I recommend fixing.
- **The everyday effect of the expiry is not a fault.** A walk started after the twelfth hour is refused with "Check the port reservation for 4601". That is designed; the guide says a reserved port lasts 12 hours. After such an expiry `port --release 4601` says "Port not released", which is harmless.
- **Cause:** `raptor-port/scripts/pc-record.mjs` line 132, `if (!t.automatic && expired(t)) removePort(file, expired)`. It never looks at the bookings.
- **Smallest fix** (`pc-record.mjs` only; applied by `scratch-fableB/apply-fix.mjs` to `scratch-fableB/fixed/scripts/pc-record.mjs`):
  1. After the `expired` line, add:
     ```js
     const names = (t, port) => (t.port === port || t.adopted === port) && Date.now() - t.last < 15 * minute
     function booked(base, port) {
       try { return read(join(base, 'places.json')).tickets.some(t => names(t, port)) }
       catch (e) { return e.code !== 'ENOENT' }
     }
     ```
     An unreadable record keeps the port.
  2. Line 132 becomes `if (!t.automatic && expired(t) && !booked(base, t.port)) removePort(file, expired)`.
- **After the fix:** the port stays listed until the walk ends, and the next scan removes it. Both FB1 tests pass on the scratch copy.
- **Not done:** I could not run the full 309 against the fix. The host must. `names` uses the real clock, while tests with a stepped clock write `last` from the fake one.
- **Left open, very rare:** a scan outside the record's writer reads the bookings a moment before an adoption is written, at the exact twelfth hour. Two chats within the same instant, so D4184 (a) by trigger.

**Test FB1** (two cases, adopted and starter-first; `HOURS12 = 12*60*60_000`, `base = 'http://localhost:4601'`):
```js
for (const adopted of [true, false]) test('FB1 a reserved port ' + (adopted ? 'adopted by' : 'first named by') +
  ' a running walk is not expired and handed to another chat at 12 hours', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'one', given: Date.now() - HOURS12 + 1500 })
  const first = adopted ? await directFirst(pc) : await launchWalk(base, engine, {}, pc)
  const second = await launchWalk(base, engine, {}, pc)
  const booking = pc.snapshot().held[0]
  assert.equal(adopted ? booking.adopted : booking.port, 4601)
  await sleep(1700)                                   // the twelfth hour passes mid-walk
  const ports = pc.snapshot().ports.map(p => p.port)  // any chat's next booking or status runs this scan
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'two'
  const other = await givePort('second chat', async p => p !== 4601)   // this chat's preview has stopped
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  let third
  try { third = await launchWalk(base, engine, {}, pc) } catch (e) { third = e }
  const reached = third instanceof Error ? 'refused' : walkAddress(third)
  await second.close(); await first.close(); if (!(third instanceof Error)) await third.close()
  assert.deepEqual({ listed: ports.includes(4601), givenToOther: other?.port === 4601 && other.session, reached },
    { listed: true, givenToOther: false, reached: base })
})
```
My fixture sets `CLAUDE_CODE_HOST_SESSION_ID='one'`; in `pc-fixes.test.mjs` add that line as the Seat1 test does.

## Finding 2 (medium, beside piece B — the host's or his call) — a walk of direct launches only never names its reserved port

This is the missing call site. Piece B is not wrong here; its promise was the adopted port. The harm is R3's, by R3's own trigger.

- **Setup:** the chat reserves 4601, serves there and sets `WALK_PORT=4601`. The guide gives this step for "scripts needing the address before launch". The script opens its browsers with plain `chromium.launch()` and goes to the address itself.
- **Action:** the preload books each launch with `bookWalk()` and passes no port (`pc-browser.mjs` line 50). Mid-walk the chat, or a helper sharing the port, runs `gatelock.mjs port --release 4601`.
- **What happens:** the booking holds only its automatic number, which nothing serves. 4601 sits on no booking, so the release succeeds. Another chat can reserve 4601 and the walk's next page shows that chat's build.
- **What should happen:** by R3's reasoning, the release is refused while the walk runs.
- **How common:** in the copy 4 walk files use `launchWalk` (the shared drivers `lib.mjs`, `trk-lib.mjs`, `tf-walk-c-lib.mjs`, and `walk-late.mjs`). About 928 call `.launch(` themselves. Most of those are old scripts on fixed addresses outside 4600–4649, which the booking never covered. A new direct script on a reserved port is the exposed case.
- **Cause:** `raptor-port/scripts/pc-browser.mjs` line 50; nothing tells the booking the address a direct script uses.
- **Fix:** this is a design choice, not a three-line fix. One way: in the preload, when `WALK_PORT` is a number from 4600 to 4649, call `bookWalk(undefined, thatNumber)`.
- **Cost of that fix:** a direct script whose `WALK_PORT` names a port this chat did not reserve is then refused with "Check the port reservation". Today it runs. I did not prototype it.
- **If left:** it belongs in the guide's "Known gaps" list and on his list, since the harm is wrong-build pictures.

**Test FB3** (fails on the copy and on my scratch fix):
```js
test('FB3 a direct-only walk on WALK_PORT keeps its reserved port from being released mid-walk', async t => {
  const { pc, root } = fixture(t)
  reserve(root, 4601, { session: 'one' })
  process.env.WALK_PORT = '4601'
  const a = await directFirst(pc)                      // the preload's bookWalk(): no port passed
  const released = releasePort(4601)
  await a.close()
  assert.equal(released, false, 'the port the walk is photographing was released under it')
})
```
If the fix goes in the preload and not in `bookWalk`, this test must drive the preload (a `runWalk` with `preload: true`), not `directFirst`.

## Finding 3 (low) — a dead walk's booking blocks the port's release past its 15 minutes, even with `--force`

- **Setup:** a walk on a reserved or adopted port is killed, for example by the 10-minute command limit. Its booking stays in the record file.
- **Action:** more than 15 minutes later, with no booking or status run by any chat in between, the chat runs `port --release 4601`, then `--force`.
- **What happens:** both are refused with "Port not released. Check the port and owner." `releasePort` reads the record raw and counts a booking of any age. The check sits before the forced branch. Running `gatelock.mjs status` first clears it, but nothing says so.
- **What should happen:** a booking past its 15 minutes counts for nothing, as in the record's own writer (`update`, line 182).
- **Not a fault:** the refusal inside the 15 minutes. The browsers may still be up.
- **Piece B's part:** it extends this old behaviour from a starter-first port to an adopted one. Harm: confusion and a port kept until its 12 hours.
- **Cause:** `raptor-port/scripts/pc-record.mjs` line 171.
- **Fix:** line 171 becomes `tickets.some(t => names(t, port))`, with `names` from finding 1. It is in the scratch fix; FB2 passes there.

**Test FB2:**
```js
test('FB2 a booking past its 15 minutes no longer blocks the release of the port it adopted', async t => {
  const { root, file } = fixture(t)
  reserve(root, 4601, { session: 'one' })
  const dead = Date.now() - 16 * 60_000
  fs.writeFileSync(file, JSON.stringify({ tickets: [{ id: 'dead-walk', branch: 'test', session: 'one', kind: 'walk x.mjs',
    type: 'walk', grid: false, places: 1, numbers: [1], started: dead, last: dead, pid: 1, port: 4600, adopted: 4601 }] }))
  assert.equal(releasePort(4601) || releasePort(4601, true), true, 'a walk dead for 16 minutes still holds the port, even against --force')
})
```

## Past misses, checked after my own read

- **R3 — closed for a counted walk.**
  - `pc-places.mjs` lines 496–503: `adoptPort` checks ownership and writes `t.adopted` under the record's writer.
  - `pc-record.mjs` line 171: `releasePort` refuses on `t.adopted === port`, before the forced branch.
  - The booking is removed whole at the walk's end, so the release then works.
  - Not closed for a walk with no booking (line 949, the `pc.ownsPort` side). See "looked at".
- **R8 — closed for a counted walk.**
  - Line 949: `retryIO(…, 2000)` around `adoptPort`, which does not catch.
  - Lines 953–955: longer trouble refuses with the true reason.
  - Not closed for a walk with no booking: `ownsPort` (lines 490–493) swallows the error and answers false, so one blip still says "Check the port reservation".
- **Neither worsened.**
- **The 12-hour expiry:** finding 1.

## Explicit negatives — routes traced, nothing found

- **Starter first, naming a port.** The booking's own `port` is the reserved number, checked under the writer in `claimPort`. Release is refused and the port file is left alone at the end (`returnPort` matches by booking id). Unchanged by piece B.
- **Direct first, then a starter.** The adoption is written once. `snapshot` shows `adopted: 4601` beside the automatic `port: 4600`. A forced release is refused. After the end the release works. (FBN1 and the four adopted tests.)
- **Several starters waiting on one booking.** Three at once share one adoption promise (FBN1). Two naming different ports: one refused "Use one reserved preview port", the other adopted, and the refused port is on no booking (FBN2). The rejected promise is always awaited inside a `try`, so no unhandled rejection.
- **A refused adoption** (another chat's port) writes nothing on the booking and fails the group (FBN3). A transient failure past 2 seconds is remembered for the group, so later starters are refused too; the group is already failed.
- **The minute renewal** (`touch`, the quick write) keeps `adopted` (FBN4). So does `request`'s delayed refresh.
- **The walk's ending.**
  - Clean, or a crash under the preload: the booking goes with its `adopted`, and the reserved port file stays the chat's own.
  - Forced kill, or "cannot confirm shutdown": the booking stays up to 15 minutes and the port cannot be released meanwhile. That is the designed safe side.
  - Ending while an adoption is still being written: either order is harmless.
- **`port --release`.**
  - From this chat mid-walk: refused.
  - With `--force`, from this chat or another: refused.
  - From another chat without force: refused by ownership.
  - Record unreadable or damaged: refused (the safe side).
- **Another session reserving the same number.** `givePort` and the automatic choice both skip a number whose file exists, and the file is created exclusively. With release refused, the file can vanish only at 12 hours (finding 1).
- **A child process of the walk.**
  - Read, not run: after an adoption the child is still handed the automatic number. A child naming the adopted number is refused with the "Retry with WALK_BROWSERS…" words. Old behaviour, unchanged.
  - After a starter-first booking the child gets the reserved number (`Blind 7 a child opening directly…` passes).
  - R5 is not made worse.
- **The adoption and release share one writer** and one record folder.
- **Pieces A and C.** A's `try … finally` in `shutdown` still removes the booking, with its `adopted`. C touches only the heavy lock. Neither breaks B.
- **The retries** block the walk's driver for at most about 2 seconds, in 100 ms tries, and only while the record is busy.

## Looked at, not raised

- **A walk with no booking** (running uncounted after a minute of refused access or a damaged record, his D4188 choice). Its adopted port is on no booking, so release mid-walk works and one blip refuses the adoption. It needs record trouble first and has no booking by his own choice. For the evidence sheet's note on uncounted walks, not a new finding.
- **A walk inside a heavy check never books** (`launchWalk` line 29, the preload line 50). Its port is on no booking either. By design; the PC is this chat's alone for heavy work, though another chat can still reserve a port.
- **A chat on a branch with the older scripts** can force-release an adopted port, because its `releasePort` knows only `t.port`. It lasts only until each branch brings `main` in. A forced release of another chat's port is against the guide anyway.
- **`gatelock.mjs status` prints only the booking's own port,** never the adopted one. The release refusal does not say a walk holds the port. A wording gap; I propose no change, since app-side and guide wording has its own readers.
- **A starter naming the booking's own automatic number** is refused as before. Unchanged; no real route, since the shared drivers pass no address under `WALK_PORT=auto`.
- **`launchWalk` line 34 reads `ticket.inherited`,** which nothing sets. Dead code, older than this fix, outside piece B.
- **If the booking is missing from the record at adoption,** the refusal says "Check the port reservation". The reason is wrong, but the walk is already lost and stops at its next renewal.

## Were existing tests weakened, skipped or changed?

Only the ones §4 names. In the diff:
- `Launcher keeps the command result when final lock removal throws` is renamed `PL9 …`, patches the rename, and has one assertion tightened to match `holder-pid`.
- The two `Blind 4 … leaves the pass alone` tests are retitled and now expect exit 1 and no pass.
- `FXR 3` was adopted with the planner's changed expectation.

No `skip`, `todo` or `only` was added and no other test was removed. The older preview tests (`Blind 7` ×7, `S6`, `R5 7 …`, `R5 preview…`) are untouched and pass.

## Files (all in `D:/raptor-work/454/scratch-fableB/`)

- `fableB.test.mjs`
- `apply-fix.mjs`
- `fixed/scripts/pc-record.mjs`
- `pc-fixes-out.txt`
- `vitest-out.txt`
- `fableB-out.txt`
- `fableB-fixed-out.txt`

No handoff block was pasted into me, and I had no compaction.

