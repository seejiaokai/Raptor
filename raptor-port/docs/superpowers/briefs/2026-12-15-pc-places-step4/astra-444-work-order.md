# Work order for Astra — [PC-PLACES] step 4, the fixes (chat 444, 16 Dec 26)

You are GPT-6.3 Astra, the builder (his D4070: high-risk work is built by Astra from a fresh Fable planner's plan; the
Opus chat hosts). This is a trial build in the chat's own working folder, on its branch `claude/pc-places-book-391`.
Write no `HANDOFF.md` block and commit nothing. Your last message says what you changed, what you checked (command,
folder, pass or fail) and anything still owed. The host reads the diff, commits and pushes.

## The specification — read it whole first

`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-440-rewrite.md` — **§4 "Revised work order" is
the specification.** §1–§3 and §5 are its reasons; read them so you do not reopen what is settled. Background only, if a
piece needs it: `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (the plan as built, §E its
amendments), and the reproduction sheet `…/2026-12-15-pc-places-step4/repro-440.md` with its two appended test files
`repro-440-pc-fixes-append.mjs.txt` and `repro-440-guard-append.mjs.txt` — the failing tests the rewrite names as
"`Blind N`, as written" and "`READ N`, as written" are word for word in those two files: copy them from there.

His answers, already recorded, that settle the open choices in the rewrite:
- **Question 1 = B (D4188):** keep what piece 4 describes — a walk waits through a busy record and through up to one
  minute of continuous sharing refusal (EBUSY/EPERM), then warns and runs uncounted; at once for a damaged record or
  EACCES; light jobs unchanged. Build piece 4 exactly as written.
- **Question 2 = A (D4186):** keep as built — no change for Fable 3.
- **The very-rare list (D4187):** the six accepted items are NOT to be fixed: Astra 1, Astra 5 (except 5b, which IS
  fixed — piece 5), Astra 6 (old piece 2 dropped — do not register the test runner's own build), Astra 8, Fable 4,
  Fable 6 (the host proved it fails today; it stays accepted). Do not add code for them.

## How to build — this run: piece {PIECE} only

Build test-first, in this order, one piece per run: **{PIECE_TEXT}**
1. Add the piece's failing tests exactly as §4 lists them. Run them; each must fail today for the reason given. If one
   passes before your change, stop and report it — do not adjust it.
2. Make the smallest change in the files §4 names that makes them pass.
3. Run the piece's "must stay green, unchanged" tests and the whole files below.
4. **The stop rule (from the plan):** you may change an existing test only where §4 names it ("Existing test that
   changes (stop rule, named)") and only in the way it says. Any other existing test that turns red: stop, change
   nothing more, report it with its output. Never weaken, skip or delete an assertion to get a pass.
5. Stop at the end of the piece and report. The planner checks pieces 1, 2 and 3 before the next one starts.

## Files you may change — nothing else

- `raptor-port/scripts/gatelock.mjs` (piece 1)
- `raptor-port/scripts/pc-places.mjs` (pieces 2, 3, 4, 5)
- `raptor-port/scripts/handpass/walk-late.mjs` (piece 2)
- `raptor-port/scripts/pc-record.mjs` (piece 3)
- `.claude/hooks/push-guard.mjs` (piece 6)
- the test files: `raptor-port/scripts/pc-fixes.test.mjs`, `.claude/hooks/push-guard.test.mjs`, and only if a piece
  truly needs it `raptor-port/src/testing/gatelock-expect.test.ts`, `gatelock-beat.test.ts`, `pc-record.test.ts`.

Before editing any other file, stop and report why. In particular: no walk script under `raptor-port/scripts/handpass/`
other than `walk-late.mjs` (old walks are evidence — a past build edited 209 of them unasked and was reverted), no
document, no `package.json`, no lock file, no install. The host writes every document change of this round.

## Checks, by file (run from `raptor-port/`)

- `node --test scripts/pc-fixes.test.mjs` — the booking and launcher suite (about 3,500 lines; send output to a file and
  read its summary and failures).
- `node --test ../.claude/hooks/push-guard.test.mjs` — the guard.
- `npx vitest run src/testing/gatelock-expect.test.ts`, then the same for `gatelock-beat.test.ts`, then
  `pc-record.test.ts` — **one file per command** (three files in one command count as a heavy check and wait for the
  PC's lock). Even one file waits while another chat holds the heavy lock: if it is still waiting after about 5 minutes,
  stop it and report that file NOT RUN — the host runs it later. `node_modules` here is a link to another folder:
  never run `npm install`/`npm ci` here (a guard refuses it, his D4121).
- Baseline before your change (the host ran them, 16 Dec 26): `pc-fixes.test.mjs` 271 of 271 pass; the guard tests
  72 of 72; the three vitest files not run (another chat held the heavy lock).
- No full unit suite, no browser test, no walk, no build: heavy checks go to GitHub (the host pushes), and the PC check
  of real browsers is the host's, after the fix read round. Do not take the checks lock.
- The host's own checks after you: the diff against this file list, the three commands above, GitHub's full run on the
  pushed commit, then one blind fix read round (two fresh Astra sessions, a fresh Fable, a fresh Opus) and the PC check.

## The rulings the host found by subject

The loader appends its rules section after this order, each page whole: the general how-we-work page (always), `raptor-executor.md` (every script under
`raptor-port/scripts/`) and the OIL page (it matches `scripts/handpass/**`; nothing in it applies to this job's
behaviour — it is carried because the loader matches by path). No area page covers the booking code, the launcher, the
record or the guard; the host searched the rulings by subject. What applies:
- **Booked places and the checks lock — how-we-work §Checking the running app, the two "Booked places" lines** (D228,
  D3994, D4000, D4020, D4021, D4032, D4186): heavy checks keep his PC to themselves; walks book counted places with room
  held back; light jobs (a build, one unit file, an install) count and never queue behind a walk — unless a heavy check
  already waits for that walk (D4186); work needing nothing is never held or counted.
- **D4184** (16 Dec 26), for the rest of step 4 alone: each finding of the two blind reads proved by a failing test;
  faults in normal use fixed; very rare faults listed for him and accepted; the fixes read in one round, then his PC
  check — no further reread unless the PC check finds a real fault. So: build what §4 says, no more.
- **D4187, D4188, D4186** as stated in "His answers" above.
- **D4030 (the ownership plan)** and **D4081** (the PC check in his quiet two hours) stand behind the plan; the full rows
  are in `.claude/decisions-full/how-we-work.md` (search `^| D4030 |` with the shell) if a piece needs one.
- **D56:** a problem that lives only in data already stored is not a finding — here, nothing is stored but the PC's
  disposable record.
- Comments explain why, in prose, above the code, matching the house style of these files. Keep changes minimal; no
  renames, tidying or refactors outside what §4 names.
