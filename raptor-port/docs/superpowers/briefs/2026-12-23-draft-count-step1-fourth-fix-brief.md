# [DRAFT-COUNT-HANDOVER] step 1: brief for a fresh Fable, the fourth fix round (chat 544, 23 Dec 26)

You are a fresh designer. You wrote none of this code and none of its designs. The third round closed its four faults, and three blind
readers found that it brought in three small ones. So nobody patches (his D4340): **find what let them in, then redesign the smallest part that
removes it.** An Opus helper builds what you write; you change nothing in the project. The number was right on some two million pairs of
days: keep the change small, and say so if a fault is not worth its rule.

## What the code is for
`raptor-port/src/engine/units.ts` `unitsOf(base, now, di)` turns two versions of one day into the list of changes a scheduler would count.
"N pending" and "N new" will be read from it. Nothing calls it yet, so no screen shows it.

## Read first, whole
1. The rulings, full rows, readings included (the shell: `grep -h '^| D4313 |' .claude/decisions-full/scheduler.md`): D4313, D4314, D4317, D4309, D3283,
   D3336. His words win over every design page.
2. The design in force: `raptor-port/docs/superpowers/briefs/2026-12-23-draft-count-step1-third-fix-design.md`. Its part 2 is the rule. Since it was written the
   app's clock reader became `lineClocks` (D4317, D4319, D4407 live), and `clocklessWords` rests on it.
3. `raptor-port/src/engine/units.ts`, `listmatch.ts`, `lineup.ts` (`likePairs`), `reporting.ts` (to `clocklessWords`), and the tests beside them.

Do not open the readers' reports (`2026-12-23-draft-count-step1-third-fix-reads.md`) until your own design is written; then read them and say what you change.

## The faults, each reproduced by the host both ways (`D:/raptor-work/544/repro/r.ts`, `f.ts`)
**Brought in by the third round:**
**(1) In a new order, look-alike lines are named crosswise.** Traffic `TANKER 0600H, TANKER 0610H, ST` to `ST, TANKER 0710H, TANKER 0730H` says 0610H became 0710H and
0600H became 0730H. The number, 3, is right. Before the round it said 0600 to 0710 and 0610 to 0730, the pairing in order, which a person would say. The
new-order branch of `sameLines` takes the most alike pair first, one at a time. D3283 pairs in order; D4313's reading says the most alike. Two lines truly
swapped and retimed are the other side of it: say which wins, and why. `T 0900, T 1000, S` to `S, T 1010` should still name the 1000.
**(2) A colon after a block of levels makes its top a clock time.** `TANKER FL200-250: 0900` reads as `TANKER FL200-:`. Such a line moved, with another top, counts 3 where 4 is
right. The look-ahead behind the top in `LEVELS` refuses any colon. Two readers say, apart, that the look-ahead is not needed at all, as the colon, H and L are asked first.
**(3) `unitsOf` throws on a callsign that is not text** (a number in hand-made data): `formationsNamed` now asks every row for it. It must never throw.

**Older, or following the rule page to the letter; weigh each:**
**(4)** Two in-time lines of a formation called FL (`FL 06:00, FL 07:00, RU 08:00` to `RU 08:00, FL 06:10, FL 07:10`) count 4, not 3: "straight after FL" is asked before "typed with a colon". D4317
keeps that a formation may be called FT or FL, and the In-time box always writes the colon.
**(5)** `1.0900 TANKER`, a numbered line with no H, is a decimal: moved and retimed, two such lines count 4, not 3. A frequency has three figures before its point.
**(6)** Callsigns whose number looks like a clock: `VIPER 101 STEP 0500, X, VIPER 101 0600, VIPER 102 0700` to `Y, VIPER 101 BRIEF 0510` counts 5; with VIPER 1 and 2 it counts 4. A wording whose
lines name different formations stops counting against "exactly one" (`named` in `sameLines`). His squadron's callsigns are short words, as in the seed data.

## What your design must hold
As the third design's part 2 and the brief before it: the same number both ways; never nothing beside a stored change; every line stood or named once; the coloured traffic lines agree with the
app's marks; crew rest's readers, `lineup.ts`, `trafficmarks.ts` and `canonical.ts` unchanged; 100 lines a list in the tens of milliseconds. **No number may change except in (2), (4), (5) and (6).**
The slip case (three evenly spaced lines all an hour later) stays as it is: it is to be put to him.

## Ask of yourself
Why did a proof on so many days miss (1), (2) and (3)? What did the days, or the property checked, leave out? Name the property that would have caught each, and look for its neighbours: what else may stand straight after a height (`:` `;` `)` `.`), and what other line
names change in the new-order branch?

## Prove it
A prototype in `D:/raptor-work/<your host's number>/fable/` only, plain Node, no test runner, no browser: bundle with `raptor-port/node_modules/.bin/rolldown <file> --platform node --format esm --file <out>`. Compare with a count written apart, days from a source that cannot repeat
itself; say how many DIFFERENT pairs. Compare it whole with today's code as well: every line that differs must be one of the six above, counted. Break your rule on purpose twice and show the check catches it. Each run about a minute.

## Give back, in your final message, in full
1. The cause of each, and what they share. 2. The rule, exact enough to count by hand. 3. The proposed code text. 4. A table of cases, the faults first. 5. What you ran, what you did not, what you leave out and what it costs.
6. Tests: any expected value that changes (`HELO FL 13:00 0900` may, for (4)), the new ones, and these gaps every test passes today (host-checked: the code is right): the callsign left out of a gone or new formation's name (VL and RU to RU and a new BM, `VL 0600, FERRY, RU 0800` to
`RU 0800, BM 0610, CREW`: 6, the break gives 5); a word starting with H or L after a block (`HELO FL100-250 HOLD`); a space on one side only of the dash (`1000 -1500 FT`, `1000- 1500 FT`); `Fl 240 L TURN` in small letters. 7. Anything that is his to decide.
