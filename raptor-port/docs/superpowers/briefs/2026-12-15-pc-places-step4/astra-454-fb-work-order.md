# Work order for Astra — [PC-PLACES] step 4, the fixes from the read of piece B (chat 454, 17 Dec 26)

You are GPT-6.3 Astra, the builder (his D4070). A trial build in the chat's own working folder, on its branch
`claude/pc-places-book-391`. Write no `HANDOFF.md` block and commit nothing. Your last message says what you changed,
what you checked (command, folder, pass or fail) and anything still owed. The host reads the diff, commits and pushes.

## The specification — read it whole first

`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/read-B-454-fable.md` — the blind read of piece B by a
fresh Fable (his D4225, standing in for the Astra read his D4224 asked for). Its three findings, each reproduced by
the host (its tests fail on the branch head for the reasons given, `D:/raptor-work/454/fableB-host.txt`):
- **Finding 1 (FB1, two cases):** a reserved port expires at 12 hours while a walk's booking names it. Build the
  reader's "Smallest fix" exactly: in `raptor-port/scripts/pc-record.mjs`, the `names(t, port)` helper and
  `booked(base, port)` (an unreadable record keeps the port), and `livePorts`' expiry line gains
  `&& !booked(base, t.port)`. Note the reader's warning: `names` uses the real clock while tests with a stepped clock
  write `last` from the fake one — if an existing test turns red for that reason, stop and report it (do not change
  the clock design yourself).
- **Finding 3 (FB2):** a booking past its 15 minutes blocks the port's release even with `--force`. Fix as the reader
  says: `releasePort`'s check becomes `tickets.some(t => names(t, port))`.
- **Finding 2 (FB3):** a walk of direct launches only, on `WALK_PORT`, never names its reserved port. Fix in the
  preload, `raptor-port/scripts/pc-browser.mjs`: where it calls `bookWalk()`, pass the port when `WALK_PORT` is a whole
  number from 4600 to 4649 (`bookWalk(undefined, port)`), otherwise as today. Accepted cost, stated by the reader: a
  direct script whose `WALK_PORT` names a port in that range this chat did not reserve is now refused with "Check the
  port reservation for P" (today it runs). Add a short comment saying why, above the code. The reader's FB3 test calls
  `directFirst` (no preload); for this fix the test must drive the preload — a `runWalk`-style child with the preload,
  as the existing tests that exercise the preload do (search `pc-fixes.test.mjs` for `preload: true` or the preload's
  file name). Keep its assertion: `releasePort(4601)` mid-walk is false.

The tests' text: `…/2026-12-15-pc-places-step4/read-B-454-fable-tests.mjs.txt` (the reader's stand-alone file: it
carries its own copies of `fixture`, `reserve`, `directFirst`, `engine`). Put FB1 (both cases), FB2 and FB3 into
`raptor-port/scripts/pc-fixes.test.mjs` using that file's existing helpers (it already has `fixture`, `reserve`,
`directFirst`, `engine`, `launchWalk`, `walkAddress` or their equivalents — use those, adding only what is missing),
the assertions word for word except FB3's driving, as above. Also add the four negatives `FBN1`–`FBN4` as written:
they pass today and guard the design.

## How to build

Test-first: add FB1 ×2, FB2, FB3; run them; each must fail today for the reader's reason (if one passes before your
change, stop and report). Make the changes above, no more. Run the whole files below. **The stop rule:** you may change
no existing test; any existing test that turns red — stop, change nothing more, report it with its output. Never
weaken, skip or delete an assertion.

## Files you may change — nothing else

- `raptor-port/scripts/pc-record.mjs` (findings 1 and 3)
- `raptor-port/scripts/pc-browser.mjs` (finding 2)
- `raptor-port/scripts/pc-fixes.test.mjs` (the tests)

Before editing any other file, stop and report why. No walk script, no document, no `package.json`, no install, not
the guard (his D4223).

## Checks, by file (run from `raptor-port/`)

- `node --test scripts/pc-fixes.test.mjs` (output to a file; read its summary and failures). Inside your sandbox some
  tests fail only because it refuses to stop a process or passes the preload to every command (P6 F2, P6 F3b, READ 2,
  P3 C11 without the preload): report them as such; the host reruns everything outside after you.
- `node --test ../.claude/hooks/push-guard.test.mjs` — must stay 78 of 78.
- `npx vitest run src/testing/pc-record.test.ts` — one file, once, at the end; if `node scripts/gatelock.mjs status`
  shows the heavy lock held, mark it NOT RUN at once (the host runs it).
- Baseline, the host's run outside the sandbox on this commit: `pc-fixes.test.mjs` 309 of 309, the guard 78 of 78,
  `pc-record.test.ts` 29 of 29.
- No full unit suite, no browser test, no walk, no build; do not take the checks lock.

## The rulings that apply

The loader appends the general how-we-work page, `raptor-executor.md` and any page matching the files. What applies by
subject: D4184 (normal-use faults fixed, very rare ones accepted), D4224 and D4225 (the read whose findings these
are), D4223 (the guard untouched), D4187 and D4188 (as built), D4030 (the ownership plan); full rows in
`.claude/decisions-full/how-we-work.md`. D56: a problem only in data already stored is not a finding. Comments explain
why, in prose, above the code; changes minimal.
