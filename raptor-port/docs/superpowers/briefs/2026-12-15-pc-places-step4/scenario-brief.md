# Scenario design: the PC check for [PC-PLACES] step 4 (booked places on the owner's PC)

You design the scenarios for a real check on the owner's Windows PC. Another designer does the same, blind; the host
combines the two lists. Read only — change no file. The copy to read: `D:/raptor-work/407/rc` (commit 5f9796376 of
branch claude/pc-places-book-391, pull request 978, not live; this branch's handoff block taken out). Do not open
`D:/raptor-work/3*` or `D:/raptor-work/39*`.

## What is being checked

The build replaces the one "checks lock" with booked places: heavy test runs keep the PC to themselves, walks
(scripted real-browser runs) book counted browser places with room held back, light jobs (a build, one unit test
file, an install) are counted and never queue behind a walk, work needing nothing is never held. After repeated
ownership faults a planner redesigned who owns a booking. Read:
- The plan as built: `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` — part A (A1 the
  ownership model, A5 the build order, **A6 risks and its "PC check, added to revision 1's list"**) and §E.
- How chats are told to use it: `raptor-port/docs/shipping-steps.md` §The checks; `.claude/rules/shipping.md` §The
  checks; `raptor-port/docs/walk-scripts.md` (how walks start, ports, `finishWalk`).
- The code: `raptor-port/scripts/pc-places.mjs`, `gatelock.mjs`, `pc-browser.mjs`, `pc-record.mjs`,
  `.claude/hooks/push-guard.mjs`. The disposable paths: `RAPTOR_GATE_LOCK`, `RAPTOR_PC_RECORD`,
  `RAPTOR_GATE_HISTORY` (find every such setting in the code).
- Earlier lists for an older design, as inputs only: `SCENARIO-INPUTS-392.md` at the copy's top. Keep what still
  applies, drop what the redesign made moot, and say which.
- The rulings: full rows of D3994, D4000, D4020, D4021, D4030, D4032, D4081 (`grep -h '^| D4081 |'
  .claude/decisions-full/*.md`). **D4081 makes this PC check the job's walk**, and names what it must show: two walks
  booking places at once; a heavy check waiting behind a walk; a crashing walk returning its places; Ctrl-C freeing
  the PC only once the check has stopped; a hand hold refused (D4032); several checks as one command keeping other
  walks out — each step with screenshots and logs.

## What to design

A list of scenarios the host and a helper run on his PC — real Chromium and WebKit walks, real heavy runs where A6
asks, harmless timed stand-ins elsewhere — against **disposable** lock, record and history paths, never his real
shared ones, with separate build and picture folders. Several checkouts (two on this build, one older checkout on
`main`) where a scenario needs them. Cover at least D4081's six and A6's four; then what you judge missing: orders
(two arrivals at once, a heavy run and a walk racing), endings (exit, `finishWalk`, a thrown error, a killed
launcher, a closed terminal, Ctrl-C at each stage), the changeover with an older checkout, Windows-only behaviour.

For each scenario:
- **Setup** (exact commands, from which checkout's `raptor-port/`, which disposable paths).
- **Action** (exact commands, in order, with timing where it matters).
- **EXPECTED**, each line naming its source — a ruling, the plan's section, `shipping-steps.md`'s line, or the code
  line it reads. Where you cannot name one, write "RECORD exactly what it says" instead of a guess.
- **What disproves it** — the observation that would mean a fault.
- **Evidence to keep:** which `status` outputs, logs, and screenshots (of the terminal or the browser) prove the step.
- **Time** in minutes, and whether it can run alongside another scenario.
- Also read every message a chat would see in each scenario as that chat would: does it say what happened and what to
  do (the order's lesson 33); after every command, what tells the chat it worked (lesson 3).

End with: the scenarios ranked by risk, the total time if run in that order with the alongside ones combined, and any
scenario you would cut first if the check must fit about 1½ hours — with why.

Give your whole list in your final message (Astra: as your last message), each scenario numbered.
