# Brief — a blind read of a working-guide change ([CHECKS-ON-GITHUB], fix round 2) — 12 Dec 26

You are one of two readers, each blind to the other. This copy (exported from commit 2b6e77f37, pictures left out) has
this job's handoff block and its earlier reports taken out on purpose — do not look for them. Read only inside this
folder. Change nothing.

## What changed
`GUIDE-CHANGE.diff` (in this folder) — three working-guide passages:
1. `raptor-port/docs/walk-scripts.md` §9 "Break tests": two new bullets at its top.
2. `raptor-port/docs/bug-check-order.md` §8, item 4: one added clause.
3. `raptor-port/docs/shipping-steps.md` §The checks: one new bullet.

## What they were written to fix (an earlier code read's finding, in its words)
"The records do not yet say what the code does … The plan's stage 2 said walk-scripts.md §9 and bug-check-order.md §8.4
would say how to start the break job and read its summary. Neither mentions breaks.yml. Nor does either say that
breaks.mjs now runs the guard tests unbroken first and counts a catch only from vitest's own report (a file that did not
load is now ERROR, not CAUGHT — this changes his PC's results too). shipping-steps.md §The checks says nothing about the
probes and the speed check now running in GitHub's tracker job."

## Your brief — narrow, a read of documents
For each of the three passages, answer:
1. Does it say what the finding meant — and is every fact in it true of the code? Check against
   `raptor-port/scripts/handpass/breaks.mjs`, `raptor-port/scripts/ci/breaks-plan.mjs` (`verdictOf`, `hitsOf`),
   `.github/workflows/breaks.yml`, `walk-trial.yml`, `deploy.yml` (the `tracker` job's probes step, `scripts/ci/probes-gate.mjs`).
2. Does it contradict another guide or a ruling? The rulings it cites: D3500, D1797, D3970 — their full rows in
   `.claude/decisions-full/how-we-work.md` (search `^| D3970 |` etc.); the surrounding sections of the same files;
   `.claude/rules/shipping.md` §The checks.
3. Does it drop a safeguard — anything a reader of the guide relied on before that is now weaker, missing or misleading?
4. Does it add bulk — a word or clause no reader needs?

Not your brief: the code's own correctness (another reader has it), style preferences, anything outside these three
passages except as needed to answer 1–4.

## Your report
Write it whole as your final answer: for each passage, PASS or a numbered finding (what is wrong, the exact words, the
fact or rule it breaks with its file, and the corrected wording). Then one line on what you read.
