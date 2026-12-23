# Rethink the test guard's design (his D4300). READ-ONLY on the project; you design, Astra builds.

You are a fresh designer. Work in `D:\raptor-work\chats\Raptor\lucid-hertz-043843` (a git worktree; never cd elsewhere). Change no project file, commit nothing,
start no server or helper. You may write throwaway probes under `D:\raptor-work\494\rethink\` as plain `.mjs` files, never inline encoded scripts, and run
them, each in about a minute, at most four at once.

## Why you
The guard asks for a reason when a change softens an existing test. Two rounds of fixes closed every case the readers wrote, and each brought new faults: the last two
blind reads found 14 more, all reproduced, two of them old faults still open in another form. The owner's rule: when a fault comes back,
stop patching and have a fresh Fable rethink the design. Ask first whether the approach is right, not how to patch it.

## Read
`raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/`: `order.md` (what it must do), `read1.md`, `read2.md`, `fix2-order.md`, `fix2-read1.md`, `fix2-read2.md`;
`raptor-port/scripts/test-guard.mjs` (about 780 lines) and its tests; D4300 and D4235 (`grep -h '^| D4300 |' .claude/decisions-full/how-we-work.md`).
All the readers' cases as runnable tests: `D:/raptor-work/494/repro1`, `repro2`, `repro4`, `repro5` (`.test.mjs`).

## Weigh at least these, by measuring on this project's real history
1. **Understand the code** (today): model which checks run, follow helpers, jumps, waits, limits.
2. **Additions only:** no meaning worked out. An existing test, helper or support function passes freely when everything it held is still there, in
   order, under the same nesting, and things were only added; anything else asks for a reason. Few rules, few holes, but it asks more often (a renamed
   variable, a changed fixture). Measure how often.
3. **A mix:** the second as the net, with a short list of harmless edits let through by exact, simple rules.
4. Anything better you see, or that this is not worth its upkeep and something much smaller gives most of the protection.

For each serious candidate measure: the five past softenings (`7943466894`, `2eb9eb49e7`, `4934adaa4b`, `5b4dd9fa22`, `e20a85b387`, each against its parent);
every readers' case, by reading it against the rule; files needing a reason on the last 15 merges on `main` that touch tests (today 3 merges, 6
files), on `origin/claude/msq-b1-screens-135` (today 53 files) and on `origin/claude/draft-count-handover-360` (today 13), each against its merge-base with
`origin/main`; and about 100 ordinary past commits that edited an existing test beside app code. Open a sample of the extra flags: honest noise, or worth a reason?

What matters, in this order: a softened test does not get past unseen; it never reports clean without comparing; people still believe its
flags; small enough that a fresh reader can be sure of it. One reason line per file is cheap; a hole nobody knows of is not. It is
a tripwire for human readers, so a missed rare shape is acceptable when the script's header names it.

## Give back, in your final message, under 1,200 words
1. Your pick, and the measurements in one table for each candidate. 2. The design as rules Astra can build from: what is compared, what passes
freely, what is flagged, how a reason is tied to what it explains, the custom self-tests, what today's script keeps and loses. 3. Which readers' cases it catches, lets through
on purpose, or flags where a reader wanted it free, and why that is right. 4. What it cannot see. 5. How the build should be checked, and the sign that this design too is wrong.
6. What you did not check.
