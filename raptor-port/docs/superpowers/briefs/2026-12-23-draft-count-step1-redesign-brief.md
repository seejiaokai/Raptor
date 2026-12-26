# [DRAFT-COUNT-HANDOVER] step 1: brief for a fresh Fable, the matching redesigned from his answers (chat 554, 23 Dec 26)

You are a fresh designer. You wrote none of this. Four rounds each mended their faults and let small new ones in, so nobody patches (his D4340). He has
now answered the questions the rounds kept meeting (D4470, D4471). **Redesign how a wave's lines are matched from his rulings, as the smallest set of rules that
carries them.** Take rules out where his answers make them unneeded. An Opus helper builds what you write; you change nothing in the project.

## What the code is for
`raptor-port/src/engine/units.ts` `unitsOf(base, now, di)` turns two versions of one day into the list of changes a scheduler would count.
"N pending" and "N new" will be read from it. Nothing calls it yet, so no screen shows it.

## Read first, whole
1. The rulings, full rows, readings included (the shell: `grep -h '^| D4470 |' .claude/decisions-full/scheduler.md`): D4470, D4471, D4314, D4317, D4309, D3283,
   D3336. His words win over every design page. A line marked as the agent's reading may be improved on: say so where you do.
2. `raptor-port/docs/superpowers/briefs/2026-12-23-draft-count-step1-questions.md`, with its foot: the narrow forms that hold, and the general rule that does not.
3. `raptor-port/docs/superpowers/briefs/2026-12-23-draft-count-step1-fourth-fix-reads.md`: every find of the last round, the table at its foot first.
4. The rule as built: part 2 of `…/2026-12-23-draft-count-step1-fourth-fix-design.md` (and of the third design, which it changes).
5. `units.ts`, `listmatch.ts`, `lineup.ts`, `reporting.ts` (to `clocklessWords`), and the tests beside them.

## What it must settle
**His answers:** Q1 a line given other words in its place; Q2 look-alikes that slip by exactly their gap; Q3 which look-alike became which, by the nearest time; Q4
a number that opens the line.
**The finds still open,** each reproduced by the host (`D:/raptor-work/554/repro/s1.ts`, `s2.ts`, `s3.ts`):
1. A line that stood still counts against "exactly one line left" (VIPER 101 / 102). D4470: lines that read the same are matched first.
2. One or two figures and a point make a time anywhere in a line (`HELO 5.540 MHZ`, `HELO ALT 1.500`). D4471: only where they open it.
3. A twin that read the same lets the look-alikes beside it be named crosswise in a new order.
4. In a new order, first with first names the wrong line (SQ 321 / 322; T 0600, 0700, 0800). D4470, Q3.
5. An empty day note, and an object with its own `toString`, stop the count. It must never throw on what the stored comparison takes.
**Weigh again** whether a callsign whose number reads as a clock (VIPER 101) needs any rule of its own, once 1 is right.

## What another job is changing (chat 560, `claude/intime-n1-n2`; its plan, not final code: read that branch, or ask that chat, before you rely on it)
- `parseReportingLines` will give TWO readings with the same `index` for a row naming two formations, each with its own in-time. `formationsNamed` keys on `text`,
  so one would overwrite the other. Join the readings by `index`. This is right with today's code too: do it now.
- `lineClocks` will read `0900HR` and `0900HRS` as times. `clocklessWords` must take whatever the reader gives, with no list of its own.
- When the In-time box is left, a row naming two formations is saved as two lines, so one old line can meet two new ones: say what your rule gives.

## What your design must hold
The same number both ways; never nothing beside a stored change; every line stood or named once; no new order where only look-alikes passed each other and the number is the
same (Q2); the coloured traffic lines agree with the app's marks; `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines`, `lineup.ts`, `trafficmarks.ts` and `canonical.ts`
unchanged; 100 lines a list in the tens of milliseconds. Every worked example in the rulings' rows gives the number told to him.

## Prove it
A prototype in `D:/raptor-work/<your host's number>/fable/` only, plain Node, no test runner, no browser: bundle with
`raptor-port/node_modules/.bin/rolldown <file> --platform node --format esm --file <out>`. No encoded or inline loaders. **Write your own count from the rulings' rows, before your
rule page exists:** two finds of the last round were missed because every count shared the page's words. Days hold what a scheduler does (slip, drag, reword, add at the foot, delete, copy),
twins, formations called FL, VIPER 101 and 102, numbered lines, frequencies, signs after heights; check the NAMES as well as the number. Say how many DIFFERENT pairs. Compare whole with
today's code: every line that differs must be one of the points above, counted. Break your rule on purpose and show the check catches it. Independent runs side by side, at most four at once,
about a minute each; never fewer days to save time. Do not open `D:/raptor-work/554/host/`: it is the host's separate check.

## Give back, in your final message, in full
1. What the four rounds had in common, in a few lines. 2. The rule, exact enough to count by hand, and what it took out. 3. The proposed code text. 4. A table of cases, his examples first.
5. What you ran, what you did not, what you leave out and what it costs, with how likely a scheduler is to type it. 6. Tests: every expected value that changes with the ruling that allows it (D4303); the new ones;
the gaps the readers named (the H asked before the point; a line that is nothing read as blank; the random test in `units-count.test.ts` that takes "left over" and "which twin stood" from the code's own reading).
7. Anything that is still his to decide.

## Two designers (23 Dec 26)

His words: *"u can also ask opus to redesign in parallel to see who has a better idea"*. This job only. A fresh Fable and a fresh Opus each work from this brief,
blind to each other. The host runs its own check on both; a fresh reader who wrote neither compares them, names taken off; Fable's is built where neither is
clearly better (the agent's reading).
