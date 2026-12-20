# Blind read of one fix: [PC-PLACES] step 4, piece B — an adopted preview port is written on the booking (chat 454, his D4224)

You are a fresh Fable 5.2 helper, the one reader of this fix, standing in for a fresh GPT-6.3 Astra session (his
D4225: the Astra read was stopped by its provider). First confirm in one line which model you are. Read only — change
no file in the copy. Scratch files only under `D:/raptor-work/454/scratch-fableB`; never an encoded or `data:` Node
loader (write any probe as a plain .mjs file there). About 15–30 minutes.

**This is an exported read copy** of commit `7880eb237f` of branch `claude/pc-places-book-391` (pull request 978, not
live), in `D:/raptor-work/454/read-astraB` — a repo with one commit. Withheld from it, each replaced by a one-line note:
every job block in `HANDOFF.md`, and in `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/` the earlier
readers' reports and mid-build checks. Do not open anything under `D:/raptor-work/` outside your copy and your scratch
folder. If a handoff block is pasted into you after a compaction of your own, do not read it, and say so.

## What you are given — piece B only

The owner's one Windows PC is shared by several AI chats. "Booked places" let heavy test runs keep the PC to
themselves and let walks (scripted real-browser runs) book counted browser places; a walk can serve the app on a
preview port. A chat reserves a port with `gatelock.mjs port`; a walk that started on a direct browser and then asks
for a reserved port "adopts" it. The last read round found that an adopted port sat on no booking: the chat could
release it mid-walk and another session reserve it, so the walk's next browser could photograph the wrong build (R3),
and one sharing blip reading the port folder at adoption failed the walk (R8).

- **The fix, piece B:** `raptor-port/scripts/pc-places.mjs` — `createPC`'s new `adoptPort`, `bookWalk`'s `else if
  (port)` branch and its adoption block after `const ticket = await group.ready`; `raptor-port/scripts/pc-record.mjs`
  — `releasePort`. Read them whole in the copy; the diff `FIX-DIFF-38066a9558-to-7880eb237f.diff` at the copy's top
  shows the change (it also holds pieces A — the walk's ending — and C — the lock's release; they are not yours, but
  say if one breaks piece B). Tests: the end of `raptor-port/scripts/pc-fixes.test.mjs` (`Seat1 adopted preview…`,
  `A2 adopted port…`, `A2 after release and reassignment…`, `FXR 1 …`) and the older preview tests (`Blind 7`, `S6`,
  `R5 7 …`, `R5 preview…`).
- **What it was meant to do:** `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-444-fixread-judgement.md`
  §4 piece B, with §2's verdicts on R3, R5 and R8. R5 (a child naming the automatic number after an adoption) is
  judged not a fault — do not report it again unless piece B made it worse.
- **His rulings:** D4225 (a fresh Fable reads in Astra's place), D4224 (this read, the one exception to D4184's limit on rereads), D4184 (normal-use faults fixed,
  very rare ones accepted), D4187 and D4223 (the accepted very-rare list). Full rows:
  `grep -h '^| D4224 |' .claude/decisions-full/*.md` (the shell), the same for the others.

## Your main job

Trace every way a walk's preview port is chosen, adopted, used, renewed, released and taken: the walk's first launch
(direct, then a starter naming a port; a starter first), several starters waiting on one booking, a child process of
the walk, an uncounted walk (no booking number), the minute renewal, the walk's ending (clean, crash, forced), `gatelock.mjs
port --release` with and without `--force` from this chat and from another, the 12-hour expiry, and another session
reserving the same number. For each, what the record (`places.json`, the ports folder) holds and whether a browser can
reach a build that is not this chat's. Run the tests: `node --test scripts/pc-fixes.test.mjs` from `raptor-port/`
(send the output to a file in your scratch folder and read its summary), and `npx vitest run
src/testing/pc-record.test.ts` (one file). Inside your sandbox some tests fail only because it refuses to stop a
process or passes the browser preload to every command (P6 F2, P6 F3b, READ 2, P3 C11 without the preload): report
them as such; the host reruns outside.

> Do not merely review the changed code. Starting from the promise and the applicable rulings, enumerate every
> qualifying object, writer, reader, door and meaningful order of actions. **Assume every existing line may be correct
> and the defect may be a MISSING call site.** Then rank concrete failure scenarios with setup, action, expected
> result, and the observation that would disprove correctness.

> Pre-promulgation, all stored data is demo data. **Do not report a problem whose harm exists only in data already
> stored when the code is already correct going forward** — here, a booking record or port file left by an older
> version of these scripts.

**After your own open read, and only then,** check the past misses: R3 and R8 in `repro-444-fixread.md` (same
folder). For each: closed / not closed / worsened, with the line that shows it. Then one more past miss, from the
stopped reader (D4225): a reserved, non-automatic port expires 12 hours after it was given (`livePorts` in
`pc-record.mjs`), even while a walk's booking has adopted it. Is that a concrete failure in normal use or very rare
(D4184), what would the walk then reach, and what is the smallest fix? A test for it, as for any finding.

## What to hand back — in your final message

- **Each finding**: the concrete failure (setup, action, what happens, what should happen), its cause (file and lines)
  and exact fix steps. A worry with no concrete failure goes under "looked at, not raised", with why.
- **A test for each finding**: its exact code and the command to run it (append to a scratch copy of the test file in
  your scratch folder — never the copy's own files). The host runs every case before believing a finding.
- Severity: critical, high (pictures of the wrong build, or a walk wrongly refused in normal use), medium, low.
- **Explicit negatives**: each route you checked and found nothing in.
- Was any existing test weakened, skipped or changed (§4 names only the two `Blind 4` tests, `FXR 3` and the
  `Launcher…` test, all outside piece B)?
- Head your report: "Read an exported copy of 7880eb237f", your model (Fable), the time you took, and quote the first and the
  last line of `FIX-DIFF-38066a9558-to-7880eb237f.diff`.
