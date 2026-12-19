# Challenge a fix plan before it is built — [PC-PLACES] step 4 (chat 440, 16 Dec 26)

You are one of two readers challenging this plan, each blind to the other (the owner's standing rule: two readers
challenge every important plan before building). Change no file. Run no test suite and take no lock; small in-memory
`node -e` checks that write nothing are fine. Give your whole report as your final answer. Start it by naming your
model and quoting the first line and the last line of `planner-440-judgement.md` (below), so the host knows you read
the file whole.

**Do not read** this branch's block in `HANDOFF.md` (the one headed `CHAT 440`) — it holds the host's own view; you
are meant to judge without it. Do not read any other reader's report of this plan.

## What it is
A booking system that lets several AI chats share the owner's one Windows PC for tests and app walks: a "checks lock"
for heavy runs (one at a time, PC to itself), counted "places" for walks and browsers, light tickets for builds, single
unit files and installs. It is tooling, not the app; its faults cost slow, wasted or falsely failed test runs, never
app data. Two blind code reads (Astra and Fable) found faults; the host reproduced 15 as failing tests; a fresh Fable
planner then judged every finding, proposed design cuts and wrote a work order for the builder (GPT-6.3 Astra, test
first). **That planner's report is the plan you challenge:**
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-440-judgement.md`.

## The owner's limit, D4184 (16 Dec 26)
"For [PC-PLACES] step 4 alone, don't reread fixes unless his PC check finds a real fault. Prove each finding from both
blind reads with a failing test. Fix faults in normal use. Show him a list of very rare faults and why each is
accepted. The Fable planner looks for design cuts to prevent faults. Read fixes in one round, then check on his PC."
Reading (a), told to him: "very rare" means a fault that needs two chats to act within the same instant, or an outside
failure such as a frozen or killed process at one exact moment, AND whose harm is only a slow, failed or repeated test
run. There is ONE read round of the finished fixes, so a wrong design now costs a lot.

## Sources (repo root is your working folder; read live files)
- The plan as built: `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` (parts A, D with its
  stop rule, E).
- The two blind reads: `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/read-astra.md`, `read-fable.md`.
- The reproduction sheet and the exact tests: `…/repro-440.md`, `repro-440-pc-fixes-append.mjs.txt`,
  `repro-440-guard-append.mjs.txt`.
- The code: `raptor-port/scripts/pc-places.mjs`, `gatelock.mjs`, `pc-browser.mjs`, `pc-record.mjs`,
  `handpass/walk-late.mjs`, `.claude/hooks/push-guard.mjs`; tests `raptor-port/scripts/pc-fixes.test.mjs`,
  `raptor-port/src/testing/gatelock-expect.test.ts`, `.claude/hooks/push-guard.test.mjs` (search them).
- The rules that apply (load none by themselves — read them): `.claude/rules/decisions/how-we-work.md`,
  `.claude/rules/shipping.md`, `.claude/rules/raptor-executor.md`. The rulings' full rows:
  `grep -h '^| D3994 \|^| D4000 \|^| D4018 \|^| D4020 \|^| D4021 \|^| D4030 \|^| D4032 \|^| D4081 \|^| D4184 ' .claude/decisions-full/*.md`.
  Short form: heavy runs keep the PC to themselves; walks book counted places; short light jobs are counted but never
  queued behind a walk; a choice that leaves walks uncounted or lets a heavy run share the PC goes to the owner.

## What to judge (both readers answer all of 1–5; your own main job is marked below)
1. **The verdicts.** For each finding, is the planner's FIX / ACCEPT / NOT A FINDING / HIS TO DECIDE right under D4184
   and reading (a)? Name any ACCEPT that in fact happens in normal use or whose harm is more than a slow, failed or
   repeated run; any FIX that is really very rare and costs more than it saves. Frequency in daily use: one PC, 2–5
   chats, walks of 5–30 minutes, heavy runs mostly on GitHub.
2. **The fix designs (work order pieces 1–6).** Does each piece close its fault? Does any create a new fault that
   would show in normal use (a hang, a lock never released, a walk refused, a false pass or fail)? Is anything in the
   designs wrong about the code as it stands (a function, a flag, a line that is not there or does something else)?
   Name every EXISTING test a piece would turn red that the planner did not name (the stop rule).
3. **The design cuts** — sound? Is a declined cut actually needed?
4. **The two questions for the owner** (planner §3). Is each fair and complete — the example true to the code, the
   costs honest, the recommendation sound? Should either not go to him at all, or should another finding go to him?
5. **Anything the planner missed** that a builder following this work order would get wrong.

**Main job by reader:** Astra (Codex) — 2 and 5, checked against the code line by line; then **reword planner §3's two
questions, their explanations and their choices** for the owner, who is not technical (plain everyday words, no code
or file names, one worked example each saying who does what and how often; keep each choice to one or two lines; mark
your recommendation). Opus (Claude) — 1 and 4, checked against D4184, reading (a) and the rulings above; and the
security angle: can any piece let one chat's run ride on another chat's hold or slip past the guard.

A claim is a finding only with a concrete failure, its cause and its fix. A problem that lives only in data already
stored is not a finding.

## Report shape (final answer)
- Model; first and last line of the planner's report.
- Verdict table: for each finding, AGREE or DISAGREE with the planner, one-line reason.
- Findings on the design (each: failure, cause, fix), most severe first.
- Tests the work order misses (stop rule).
- The two questions — Astra: your reworded versions in full; Opus: fair or not, and why.
- Your overall call: build as planned / build with the changes you list / back to the planner.
