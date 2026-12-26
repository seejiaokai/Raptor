# Brief — [DRAFT-COUNT-HANDOVER] step 1: how a wave's line is known again (a fresh Fable, high; chat 519, 22 Dec 26)

A blind reader says the design is wrong in one place, so nobody patches it (D4340): you find the cause and redesign, Opus builds. **One piece only:** which in-time or traffic
line of the later day is which line of the earlier day, before the lineup. Crew, notes, Ground, the lineup itself and the Traffic window's marks are read, sound, and not yours.

## Read, in this order
1. The ruling, which wins over every page: `grep -h '^| D4313 |' .claude/decisions-full/*.md` — its rule sentence AND its readings; then D4309, D4210, D3283 the same way.
2. `raptor-port/docs/superpowers/briefs/2026-12-22-draft-count-step1-matching-design-chosen.md` §2 A and B, and §7 (the design as built, with its readings).
3. `raptor-port/src/engine/listmatch.ts` (`match`, `sameLines`, `placesOf`, `pairLines`), `units.ts` (`formationsNamed`, `waveLines`, and where `unitsOf` calls it), `reporting.ts` (the top, to `clocklessWords`), `lineup.ts` (`lcsPairs`).

## What is wrong, all reproduced
1. **The design page is stricter than the ruling.** D4313 asks "exactly one line per day" of the formation test only; its reading says the same. §7 (1) asks it of the wording test too, and the build follows the page.
   `TANKER 0900, TANKER 1000, HELO 1100` → `HELO 1100, TANKER 0910, TANKER 1010` gives 4 (two removed, two added); by the ruling it is **3**: a new order and two times, as his own case. In-times the same.
2. **Numbers that are no clock time are taken for one**, so different lines are called the same line. `HELO 123.450 MHz 0900, JET 124.500 MHz 1000, ST` → `ST, HELO 125.400 MHz 0900, JET 125.550 MHz 1000` gives 3 and is **4**; `HELO FL 240` the same (`FL240` is right).
   `HELO, TOWER 121.500 MHz` → `TOWER 123.450 MHz, TANKER` gives 3 and is **2**. The app's clock reader sees 1:21 in "121". What crew rest reads (`intimeFold`, `intimeTime`, `parseReportingLines`) may not change by one letter.

## What to settle
- **Copies.** Several lines with the same words, some reading exactly the same on both days, some retimed, more of them on one day than on the other. Which stood, which changed, which came or went, and when is it a new order? Say the rule so that a person could count it by hand from the two pictures, and so
  that the number is the same both ways. Lines that read exactly the same are matched first (his readings). A drag nobody made is never said: `VL 06:00, RU 07:00, VL 08:00` → `RU 07:00, VL 08:10` is 2 with no order line. Do not pair first with first and mend it after: that is how this piece has gone wrong before.
- **The formation test after it**, asked of what is left: "exactly one line per day remains for it".
- **What a clock time is** in a line's words, with one reader kept (no second pattern for clocks): what around a number says it is none. Name what you leave out on purpose (`BLOCK 150-200`, `500 FT`) and what it costs.
- Prefer the smallest shape that is right. If the lineup can be handed words that make it do this by itself, `placesOf` may go. If you find the ruling itself leaves a case open that changes a number a person sees, name it as a question with both answers; do not decide it.

## Must hold
The number the same both ways and never 0 beside a stored change; no hidden id in it; his cases: VL, RU, ST with ST to the top and both others retimed 3; VL and RU deleted, BM and HK typed under ST 4; `VL 0600, RU 0700, ST 0800` → `ST 0800, VL 0600, RU 0650` 2; one new order for a list at most;
two of one formation both retimed in place 2, only swapped 1; the first or the last of two equal copies retimed in place 1; a line only a clock moved and retimed 2; an empty line is nobody's line; each list's lines add up to its difference;
the coloured lines agree with the Traffic marks; a list of 100 lines stays quick.

## How
Work only in `D:/raptor-work/519/fable/`; everything else is read-only to you. Prove the rule before you hand it over: a small prototype (copy what you need, bundle with `raptor-port/node_modules/.bin/rolldown <file>.ts --platform node --format esm --file <out>.mjs`, run with plain Node) beside a count written apart
from it by brute force over every choice of copies, on random lists of up to six lines from a source that cannot repeat itself (`Math.imul`), asserting how many DIFFERENT pairs ran. Each script about a minute at most, parts side by side. Write scripts with the Write tool (a guard refuses shell-typed ones that hold a backslash). No other agents, no installs, no commits.

## Your last message (it is the design; write no paper)
1. The cause, in two or three sentences. 2. The rule, in plain words, step by step, ready to replace §7's "How". 3. The shape in code: which functions change, go or stay, with the few lines that matter. 4. A table of cases, each with the number and its lines, copies among them. 5. What you ran, with counts, and what you did not.
6. Questions for him, if any. 7. Which tests change their expected value, old and new.
