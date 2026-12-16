# Blind fix read: [PC-PLACES] step 4 — the fixes of the last round (seat: Astra 1 — the record and the lock after every ending)

You are one of four blind readers of the same fixes: two separate GPT-6.3 Astra sessions, a fresh Fable and a fresh
Opus, each with its own main job (yours is below). You will not see each other's reports. Read only — change no file in
the copy. Scratch files only under `D:/raptor-work/444/scratch-astra1`.

**This is an exported read copy** of commit `ad40ecddf1` of branch `claude/pc-places-book-391` (pull request 978, not
live), in `D:/raptor-work/444/read-astra1` — a repo with one commit. Withheld from it, each replaced by a one-line note: every job block in
`HANDOFF.md`; and in `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/` the earlier reads and judgements
(`read-astra.md`, `read-fable.md`, `plan-read-440-*.md`, `planner-440-judgement.md`) and the mid-build checks of this
round (`planner-444-check-piece*.md`, `planner-444-piece2-scratch.test.mjs.txt`). Do not open anything under
`D:/raptor-work/` outside your copy and your scratch folder. If a handoff block is pasted into you after a compaction of
your own, do not read it, and say so in your report.

## What you are given — the fix only

The owner's one Windows PC is shared by several AI chats. "Booked places" let heavy test runs keep the PC to themselves,
let walks (scripted real-browser runs) book counted browser places, and count light jobs (a build, one unit test file, an
install). The build was read blind twice; each finding was proved by a failing test; a fresh Fable planner judged them
and wrote a work order; GPT-6.3 Astra built it in seven pieces. **You read only that fix:**
- **The fix:** `FIX-DIFF-abcdf0dbea-to-ad40ecddf1.diff` at the copy's top (code and tests; documents left out). Read the
  changed files **whole** as well: `raptor-port/scripts/gatelock.mjs`, `pc-places.mjs`, `pc-record.mjs`,
  `handpass/walk-late.mjs`, `.claude/hooks/push-guard.mjs`, and the tests `raptor-port/scripts/pc-fixes.test.mjs`,
  `.claude/hooks/push-guard.test.mjs`.
- **What it was meant to do — the specification:** `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-440-rewrite.md`
  §4 (pieces 1–7), with its reasons §1–§3 and §5. The plan as built before the fix:
  `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (parts A, E and E2).
- **His answers, recorded:** D4188 (a walk waits through a busy record and up to one minute of continuous sharing
  refusal, then warns and runs uncounted; at once for a damaged record or missing permission; light jobs unchanged),
  D4186 (once a heavy check queues behind a walk, new short jobs wait or are refused — as built), D4187 (six very rare
  problems accepted, not fixed — listed in the rewrite §2: do not report them again unless the fix made one worse),
  D4184 (for step 4 alone: one read round of the fixes, then his PC check). Full rows: `grep -h '^| D4188 |' .claude/decisions-full/*.md`
  and the same for D4186, D4187, D4184, D4030, D4032, D3994, D4000.

## Your main job

Check what the shared PC record (`places.json` and its writer area) and the checks lock (its owner file, `child-pid:`
and `holder-pid:` lines, the history) hold after every way a job ends — a normal end, Ctrl-C during `exec` and during
`run`, a command that will not stop, a refused or thrown release, a crash during a walk's ending, a forced ending (a
lost booking, a dropped child), an overdue booking at the minute check, a minute of sharing refusal, a light job's exit —
and after the next chat reads it. Run every test in the affected areas — `node --test scripts/pc-fixes.test.mjs` and
`node --test ../.claude/hooks/push-guard.test.mjs` from `raptor-port/`, and the three vitest files ONE PER COMMAND
(`npx vitest run src/testing/gatelock-expect.test.ts`, then `gatelock-beat`, then `pc-record`; a file still waiting on
another chat's heavy lock after 5 minutes: stop it, report NOT RUN) — and name the file and the function for each claim.
Inside your sandbox Windows may refuse to stop a process and the sandbox passes the browser preload to every command:
tests that fail only for that reason (P6 F2, P6 F3b, READ 2, P3 C11 without the preload) are reported as such; the host
reruns outside.

## How to read — use this wording

> Do not merely review the changed code. Starting from the promise and the applicable rulings, enumerate every
> qualifying object, writer, reader, door and meaningful order of actions. **Assume every existing line may be correct
> and the defect may be a MISSING call site.** Then rank concrete failure scenarios with setup, action, expected result,
> and the observation that would disprove correctness.

Here the objects are bookings, places, holders, the lock and its owner file, the shared record, child processes; the
doors are `exec`, `run`, the walk launcher and `finishWalk`, the preload that counts direct browser launches, the child
route, `port`, the guard, a crash, Ctrl-C, a killed parent; the orders are two chats arriving together, a walk and a
heavy run racing, a crash mid-booking, a record that cannot be written, a reused process number.

> Pre-promulgation, all stored data is demo data cleared before the database step. **Do not report a problem whose harm
> exists only in data already stored when the code is already correct going forward.** Here "stored data" includes a
> booking record or lock file left by an older version of these scripts.

**After your own open read, and only then,** check the list of past misses: `repro-440.md` in the briefs folder (the 15
proved findings of the earlier reads and the sixth very rare problem) and this one, from the round's own mid-build
check — *a Playwright closed error that follows an ending the script did not ask for (a lost booking, a dropped child
connection) was excused and the walk exited 0 with a pass; now an ending with no numeric code marks the group forced*.
For each: does the fix close it, and did the fix reopen or worsen anything near it?

## What to hand back — in your final message

- **Each finding as you confirm it**: the concrete failure (setup, action, what happens, what should happen), its cause
  (file and lines) and exact fix steps. A worry with no concrete failure goes under "looked at, not raised", with why.
- **A test for each finding**: its exact code and the command to run it (append to a scratch copy of the test file in
  your scratch folder — never the copy's own files). The host runs every such case before believing a finding.
- Severity: critical (heavy work shares the PC with counted work, or work stalls for every chat), high, medium, low.
- **Explicit negatives**: each area you checked and found nothing in.
- For each item of the list of past misses: closed / not closed / worsened, with the line that shows it.
- Was any existing test weakened, skipped or changed beyond what §4 names (§4 names two: `R5 7 … wrong port` and
  `R5 2 unreadable writer … few places`; and piece 7 step 3, `Fix4 1`'s message)?
- A tidiness note: three questions of the changed lines — anything duplicated that should be one, anything nothing uses,
  any misleading name — filed, not fixed.
- Head your report: "Read an exported copy of ad40ecddf1", your seat, your model, the time you took, and quote the
  first and the last line of `FIX-DIFF-abcdf0dbea-to-ad40ecddf1.diff`.


## A second, separate job: a narrow read of two rule lines (a document read, not code)

After your code read, read two lines of the working guides, each against what it is meant to say:
1. The booked-places sentence of `.claude/rules/shipping.md` §The checks ("His PC is shared by booked places …"), now
   carrying his D4186 exception (once a heavy check queues behind a walk, new short jobs wait or are refused). The change
   is commit `0be4b90959` on the branch — in your copy compare that sentence with D4186's full row.
2. The line of `raptor-port/docs/shipping-steps.md` that commit `6f640340e0` changed (the steps' merge aside) — find it
   in your copy by searching the file for "merge"; judge it against the code as built (`gatelock.mjs` header and
   `exec`).
For each: does it say what its ruling and the code mean; does it contradict another guide or a ruling; does it drop a
safeguard or add bulk. One line each in a section headed "Rule lines".
