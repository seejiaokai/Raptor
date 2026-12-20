# Work order for Astra — [PC-PLACES] step 4, pieces A, B and C (chat 454, 16 Dec 26)

You are GPT-6.3 Astra, the builder (his D4070: high-risk work is built by Astra from a fresh Fable planner's plan; the
Opus chat hosts). This is a trial build in the chat's own working folder, on its branch `claude/pc-places-book-391`.
Write no `HANDOFF.md` block and commit nothing. Your last message says what you changed, what you checked (command,
folder, pass or fail) and anything still owed. The host reads the diff, commits and pushes.

## The specification — read it whole first

`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-444-fixread-judgement.md` — **§4 "Work order
for Astra" is the specification.** §1–§3, §5 and §6 are its reasons; read them so you do not reopen what is settled.
Background only, if a piece needs it: the reproduction sheet `…/2026-12-15-pc-places-step4/repro-444-fixread.md`
(R1–R10), and the plan as built, `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (§E its
amendments).

**Where the tests' text is.** The planner adapted every test it names into two files, kept in the project:
`…/2026-12-15-pc-places-step4/planner-444-extra-p2.mjs.txt` (piece A's tests, and the two `PL2` tests) and
`…/planner-444-extra-p3.mjs.txt` (pieces B and C: the `Seat1`/`A2` port tests, `FXR 1`, `FXR 2` adapted, `PL9`).
Copy the tests from those two files, word for word. Where a test there differs from the reader's original
(`fixread-444-*-tests.mjs.txt`), the planner's copy wins (for example `A2 adopted port…` gains one line,
`releasePort(4601,true)` is false; `FXR 3` has a changed expectation; `FXR 2` is adapted to piece C). The test
`A2 child cannot explicitly select the automatic number after adoption` is NOT adopted (R5, not a fault).

His rulings that settle the open choices:
- **D4184** (16 Dec 26): normal-use faults fixed, very rare ones accepted and listed for him; one fix read round (done),
  then his PC check. So: build what §4 says, no more.
- **D4223** (16 Dec 26): R6, the guard's typed-key gap, is accepted as the seventh very rare problem — **the guard is
  not touched**; `push-guard.test.mjs` must stay 78 of 78.
- **D4224** (16 Dec 26): after piece B is built, one fresh Astra reads piece B alone, blind, before his PC check.
- **D4187, D4188, D4186** stand as built in pieces 1–7 (already committed): do not change them.
- R5, R7 and R10 are not faults (§2 of the judgement): no code for them.

## How to build — this run: pieces A, B and C, in that order

Each piece test-first:
1. Add the piece's failing tests exactly as §4 lists them ("Failing tests to adopt", "New"). Run them; each must fail
   today for the reason given. If one passes before your change, stop and report it — do not adjust it. (The two `PL2`
   tests are new guards of the design; if one passes before the change, say so and go on — that is expected for the
   "clean finishWalk zero … still exits 0" one.)
2. Make the change §4 describes, in the files it names, and no more.
3. Change the existing tests §4 names under "Existing tests that change (stop rule, named)", only in the way it says.
4. Run the piece's "must stay green, unchanged" tests and the whole files below.
5. **The stop rule (from the plan):** any existing test not named in §4 that turns red — stop that piece, change
   nothing more for it, report it with its output. Never weaken, skip or delete an assertion to get a pass.
6. **Piece C's drop rule:** if any test other than those §4 names for piece C changes colour, undo piece C entirely
   (code and its tests) and report it — R9 then goes on his list instead. Pieces A and B stay.

No planner check between the pieces: go from A to B to C, stopping only under the stop rule. The planner checks A and
B after this run; then one fresh Astra reads B (D4224).

## Files you may change — nothing else

- `raptor-port/scripts/pc-places.mjs` (pieces A, B)
- `raptor-port/scripts/handpass/walk-late.mjs` (piece A)
- `raptor-port/scripts/pc-record.mjs` (piece B)
- `raptor-port/scripts/gatelock.mjs` (piece C)
- the test file `raptor-port/scripts/pc-fixes.test.mjs`, and only if a piece truly needs it
  `raptor-port/src/testing/gatelock-expect.test.ts`, `gatelock-beat.test.ts`, `pc-record.test.ts`.

Before editing any other file, stop and report why. In particular: not `.claude/hooks/push-guard.mjs` or its tests
(D4223); no walk script under `raptor-port/scripts/handpass/` other than `walk-late.mjs` (old walks are evidence — a
past build edited 209 of them unasked and was reverted); no document, no `package.json`, no lock file, no install.
The host writes every document change of this round.

## Checks, by file (run from `raptor-port/`)

- `node --test scripts/pc-fixes.test.mjs` — the booking and launcher suite (send output to a file and read its summary
  and failures). Some tests fail inside your sandbox only (it refuses to stop a process, and passes the preload to
  every command): the host reruns everything outside the sandbox after you. Report which fail for you and why you
  judge each sandbox-only; do not change code for a sandbox-only failure.
- `node --test ../.claude/hooks/push-guard.test.mjs` — the guard, must stay 78 of 78.
- `npx vitest run src/testing/gatelock-expect.test.ts`, then the same for `gatelock-beat.test.ts`, then
  `pc-record.test.ts` — **one file per command** (three files in one command count as a heavy check and wait for the
  PC's lock). If one is still waiting after about 5 minutes, stop it and report that file NOT RUN — the host runs it.
  `node_modules` here may be a link to another folder: never run `npm install`/`npm ci` here (a guard refuses it, his
  D4121).
- Baseline before your change: the host's run outside the sandbox, saved at `D:/raptor-work/454/pcfixes-before.txt`
  and `D:/raptor-work/454/guard-before.txt`: `pc-fixes.test.mjs` 294 of 295 (the one failure, `F H1 concurrent driver
  ticks under 250ms`, is a timing test that fails only while the PC is loaded — other chats were running; ignore it
  unless it fails for another reason), the guard 78 of 78. The planner's scratch result with all three pieces:
  311 tests, the only new failures the four §4 names (two `Blind 4` excuse tests and the `Launcher…` test, which §4
  changes, and the R5 test, not adopted).
- No full unit suite, no browser test, no walk, no build: heavy checks go to GitHub (the host pushes), and the PC check
  of real browsers is the host's. Do not take the checks lock. The 17 tests needing Playwright are the host's to judge.
- The host's own checks after you: the diff against this file list, the commands above outside the sandbox, the
  planner's check of A and B, D4224's read of B, GitHub's full run on the pushed commit, then his PC check.

## The rulings the host found by subject

The loader appends its rules section after this order, each page whole: the general how-we-work page (always),
`raptor-executor.md` (every script under `raptor-port/scripts/`) and the OIL page (it matches `scripts/handpass/**`;
nothing in it applies to this job — it is carried because the loader matches by path). No area page covers the
booking code, the launcher, the record or the lock; the host searched the rulings by subject. What applies:
- **Booked places and the checks lock — how-we-work §Checking the running app, the "Booked places" line** (D228,
  D3994, D4000, D4020, D4021, D4032, D4186): heavy checks keep his PC to themselves; walks book counted places with
  room held back; light jobs count and never queue behind a walk — unless a heavy check already waits for that walk;
  work needing nothing is never held or counted.
- **D4184, D4223, D4224, D4187, D4188, D4186** as stated above. **D4030** (the ownership plan) and **D4081** (the PC
  check in his quiet two hours) stand behind the plan; full rows in `.claude/decisions-full/how-we-work.md` (search
  `^| D4030 |` with the shell) if a piece needs one.
- **D56:** a problem that lives only in data already stored is not a finding — nothing is stored here but the PC's
  disposable record.
- Comments explain why, in prose, above the code, matching the house style of these files. Keep changes minimal; no
  renames, tidying or refactors outside what §4 names.
