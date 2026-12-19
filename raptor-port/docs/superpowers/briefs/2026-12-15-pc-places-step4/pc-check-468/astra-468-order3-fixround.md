The fix round after the four blind reads (chat 468, 18 Dec 26). You built `2dea7d6d75`; four fresh readers (two
separate Astra sessions, a fresh Fable, a fresh Opus) read it blind. Every finding below was reproduced by the host
outside any sandbox. Thinking: high (D4227 — a high-risk fix of a fault still open on two doors). Same rules as your
work order: this folder, this branch, commit nothing, no `HANDOFF.md`; the stop rule for every test that existed
before `2dea7d6d75`; never weaken, skip or delete an assertion of those. Your last message: what you changed, what you
checked (command, pass or fail, counts), what is owed.

The readers' reports and their exact test code are yours to read:
- `D:/raptor-work/468/fixread-report-astra1.md`, scratch `D:/raptor-work/468/scratch-astra1/` (`append.mjs`, `append-default.mjs`, `append-late.mjs`)
- `D:/raptor-work/468/fixread-report-astra2.md`, scratch `D:/raptor-work/468/scratch-astra2/seat2-cases.txt`
- `D:/raptor-work/468/fixread-report-fable.md`, scratch `D:/raptor-work/468/scratch-fable/fable-cases.mjs.txt`
- `D:/raptor-work/468/fixread-report-opus.md`, scratch `D:/raptor-work/468/scratch-opus/opus-468.test.mjs`, `append-A.mjs.txt`

## The fixes — each test first, failing today for the reason given, then the change

1. **`run` misses the port wait (all three of Astra 1, Astra 2, Fable F-1).** `run` pipes each gate's output; the
   orphaned runner inherits the pipes, so `close` never comes while it lives; after 2 s the handler says "the command
   did not stop; keeping the lock" and exits, and the lock reads "gone". Fix (`gatelock.mjs`, `releaseOnSignal`):
   count the direct command as stopped once it has EXITED, not only once its output has closed — listen for `exit`
   as well as `close` (keep `close`: existing stand-ins emit only that), and recheck `exitCode` / `signalCode` at the
   deadline. Then "did not stop; keeping the lock" means the direct command is truly alive. Test: the Fable's
   `FABLE468 1`, titled `PCC468 F2 run …` (it fails today with "the lock reads gone while port N still answers").
2. **Three browser commands bypass the wait (Opus A, Astra 1, Astra 2).** `runsBrowser` misses `npm run e2e:board`,
   `e2e:quick`, `e2e:leave` (`package.json` lines 14–17; the guard already treats them as heavy). Fix: `runsBrowser`
   recognises them, through `npm run` and `npm.cmd run`, and still not a non-browser command. Tests: (a) one that reads
   `package.json`'s scripts and asserts every script whose text runs `playwright test` is recognised as `npm run <name>`
   and `npm.cmd run <name>` — so a future browser script cannot fall outside; (b) a non-browser control (`npm test`,
   `npm run build`, `npm run pc`); (c) one behaviour case, the Opus's `append-A.mjs.txt` (an `e2e:board` run keeps the
   lock until its preview stops), titled `PCC468 F2 e2e:board …`.
3. **A preview refused while the walk is already ending (Opus B).** `shutdown` reads `previewRefused` before the
   rejection lands. Fix (`pc-places.mjs` `shutdown`): read the mark inside the catch —
   `catch (e) { if (!group.previewRefused) { group.uncertain = true; pc.log(e.message) } }` — so a started preview
   whose close throws or overruns still leaves the booking. Test: `OPUS-468 B`, titled `PCC468 F1 …`.
4. **Remove the branch rider.** Three readers found its name can differ from git's (a reftable checkout's
   `.invalid`; a tag of the same name, where git says `heads/x`; a bare repository inside a checkout), while `givePort`
   and `releasePort` keep git's name — refusing a session-less caller its own port or, contrived, accepting another's.
   Its gain is a label under load. Remove `checkoutBranch`, restore `createPC`'s default to
   `branchName(process.cwd(), 'unknown', 80)`, remove any import only it used, and remove the three `PCC467 R` tests
   (they test the removed behaviour; they are this round's own, not existing tests).
5. **The 60-second bound tells the truth (Astra 1 §3a, Fable F-2).** Once the launcher exits, the lock it leaves reads
   "gone" at once, so the PC counts itself free while the runner may still run. Fix the words only: the bound line
   says so plainly, for example `gatelock: the browser test run is still running on port N after 60 s; giving up —
   the PC now counts itself free while it finishes` (60 from the bound). The bound test: rename it to say that, keep
   its assertions, and add the truth — `breakReason(status(lock)) === 'gone'`. Bring the file's header comment up to
   date for the interrupt (the port wait) and name `GATELOCK_QUIET_MS` beside `GATELOCK_BEAT_MS`.
6. **A reused process number during the wait (Fable F-3).** The wait now sits between the shell's death and the
   release; Windows reuses a finished number within about 15 starts, so `release` can find the shell's number alive
   again, refuse ("not released"), and leave a finished hold reading live for as long as that unrelated program runs (up
   to 2 hours). Fix: `release` takes an option (say `{ ended: true }`) that skips ONLY the child-alive refusal, and
   `endHold` passes it only when the launcher itself saw its direct command exit (its `exit` seen, or `exitCode` /
   `signalCode` set). Every other check in `release` stays — the holder must still be this process, the owner file
   unchanged. Test: `FABLE468 4`, titled `PCC468 F2 …` (a simulation, its comment says so). Keep `release`'s other
   callers exactly as they are.

## Not to build

- Astra 1 §3's redesign (a durable record of the ports so other chats keep waiting after the launcher exits) — the
  bound case and a direct command that a forced stop could not end within 2 s go to him as a very rare limit.
- The sentinel (A6, D4234). Nothing in the guard (`.claude/hooks/`, D4223), `pc-record.mjs` or `pc-browser.mjs`.

## Files you may change — nothing else

`raptor-port/scripts/gatelock.mjs`, `raptor-port/scripts/pc-places.mjs`, `raptor-port/scripts/pc-fixes.test.mjs`.

## Checks (from `raptor-port/`, each to a file)

`node --check` on both scripts; the new tests first failing (before each fix) then passing; `node --test
scripts/pc-fixes.test.mjs` (the sandbox's known failures P6 F2, P6 F3b, READ 2, P3 C11 without the preload — report each
as such); `node --test ../.claude/hooks/push-guard.test.mjs`; one at a time `npx vitest run
src/testing/gatelock-expect.test.ts`, `gatelock-beat`, `gatelock-port`, `pc-places`, `pc-record` (a heavy lock held: NOT
RUN). The host reruns all of it outside the sandbox; then the re-check on his PC. No further read round follows this one
(his D4184 (c)), so keep each change to exactly what is asked.
