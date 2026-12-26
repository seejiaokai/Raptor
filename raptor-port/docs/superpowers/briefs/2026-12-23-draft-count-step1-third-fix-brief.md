# [DRAFT-COUNT-HANDOVER] step 1: brief for a fresh Fable, the third fix round (chat 543, 23 Dec 26)

You are a fresh designer. You wrote none of this code and none of its designs. Two fix rounds have each closed some faults
and let others through, so nobody patches again (his D4340): **find the cause, then redesign the smallest part that removes
it.** An Opus helper builds what you write; you change nothing in the project.

## What the code is for
`raptor-port/src/engine/units.ts` `unitsOf(base, now, di)` turns two versions of one day into the list of changes a scheduler
would count. "N pending" and "N new" will be read from it. Nothing calls it yet, so no screen shows it. It must give one
number, the same both ways, and each line must say truly what changed.

## Read first, whole
1. The rulings, full rows, in `.claude/decisions-full/scheduler.md` (use the shell: `grep -h '^| D4313 |'`): D4313, D4314,
   D4309, D4308, D4166, D109, D3283, D3336. His words win over every design page.
2. `raptor-port/docs/superpowers/briefs/2026-12-22-draft-count-step1-matching-design-chosen.md` (the design in force), its §7
   replaced by `2026-12-22-draft-count-step1-known-lines-design.md` in the same folder.
3. `raptor-port/src/engine/units.ts`, `listmatch.ts`, `lineup.ts`, `reporting.ts` (to `clocklessWords`), and `peopleOf`,
   `canonicalDiff`, `placeJump`, `entryJump` in `canonical.ts`.
4. The tests beside them: `units-match.test.ts`, `units-count.test.ts`, `listmatch.test.ts`.

Do not open the readers' reports (`2026-12-22-draft-count-step1-*-reads.md`): the faults below are what the host took from
them, and you should meet the rest of the code with fresh eyes.

## The faults, each reproduced by the host both ways (23 Dec 26); its tests: `D:/raptor-work/543/zzhost543.test.ts.txt`
24 tests fail as told below; the plain cases beside them pass (`FL100-250` with a keyboard dash, `0900 / 500 FT`, the slipping lines).
**(a) A formation that has gone is forgotten while its namesake stays.** `formationsNamed` looks for a callsign among the rows
that stay, and only where it finds none does it use the callsign. Wave 1 has formations VL, RU and vl; vl is removed.
In-times `VL 0600, RU 0800, VL 0700, HELO` become `VL 0610, VL 0710 WALK, OTHER, RU 0800`. It gives 5 with a new order;
6 is right: nobody moved a line.

**(c) A day whose rows have no hidden ids, against one whose rows have them.** The wave now pairs by place, but its people do
not. Ranger in front and Blade behind; the next day Pike in front, Blade behind, one in-time changed. It gives 5: Blade "moves"
from his seat to the same seat and Ranger only leaves. 4 is right: Ranger replaced by Pike once, nothing for Blade.
**Settle first whether this can still happen.** Trace every way a day's rows are made, copied, parked, published and loaded (`rowids.ts`, `stripRowIds` and its callers). If every day made from now on has its ids on both sides, the harm lies only in
old demo data, it is not a finding (his D56), and you design nothing for it: say so with the evidence. The same goes for days with ids on some rows only.

**(d) A retimed identical twin takes the wrong copy.** Traffic `HELO, TANKER 0900, TANKER 0900` becomes
`TANKER LOW, TANKER 0910`. The number, 3, is right, but it says a TANKER was removed; HELO was. Two choices of copies keep the
order and leave as many lines over, and the first wins before anyone asks how alike what is left is (D3336 settles such ties by
likeness in the traffic marks).

**(b) Heights written in other ways are read as clock times, and one time is read as a height** (D4314).
- `FL100–250`, `500–1000 FT` (a long dash), `FL100 TO 250`, `500-1,000 FT`, `1,500-2,000 FT`: a number of the range is dropped as
  a time, so a height that changed on a line that moved reads as the same line, 3 in place of 4.
- `HELO 0900 - 500 FT` (a time, then a height): 0900 is kept as a height, so a line only moved and retimed reads as deleted and
  typed again, 4 in place of 3. `HELO 0900 / 500 FT` is right today.
- **(e)** `1.0900H TANKER`, a numbered line typed without a space: the point makes 0900H a decimal, 4 in place of 3.

Note on (b): on 22 Dec he stopped a job that kept heights in the In-time box, because nobody types heights or frequencies in an
in-time line. So this matters for traffic lines. A height reader was written for that job and never went live
(`git show origin/claude/intime-heights-521:raptor-port/src/engine/reporting.ts`, `withoutHeights`). You may borrow from it, or
not: it is long, and a short rule that covers what people really type is better than a long one that covers everything. Say what
you leave out and what it costs.

## What your design must hold
- The same number both ways, except where the stored comparison is itself one-sided, which wins.
- Never nothing beside a stored change. No line names a place that reads the same on both days. No hidden id moves the number.
- Every line stood or is named exactly once. The coloured traffic lines agree with the app's own marks (`trafficmarks.ts`,
  which does not change, nor does `lineup.ts` in what it answers).
- `intimeTime`, `intimeFold` and `parseReportingLines` answer exactly as today: crew rest and OIL read them.
- `canonical.ts` is the published record's comparison. Do not change it.
- 100 lines a list stays in the tens of milliseconds.

**Out of scope, to be put to him:** three evenly spaced lines that all slip an hour (`TANKER 0900, 1000, 1100` to
`1000, 1100, 1200`) give "new order" and one changed line. Leave that number as it is. If your design would change it, say so.

## Ask of yourself
For each fault: what was the wrong assumption, and where else does the code rest on it? Look for the same mistake in the other
lists (crew, notes, Ground, sims, desks), and in days where only one side has ids. A class of fault closed is worth more than an
example closed. Where two answers tie, state the property every answer must have, not a rule for the example.

## Prove it
Write a prototype in `D:/raptor-work/543/fable/` only, plain Node, no test runner and no browser (another chat may hold the PC):
bundle with `raptor-port/node_modules/.bin/rolldown <file> --platform node --format esm --file <out>`. Compare it with a count
written apart from it, on random days from a source that cannot repeat itself (`Math.imul`), and say how many DIFFERENT pairs ran.
Two earlier rounds called empty random days proof. Include: formations with a callsign twice in either letter case, one of them
removed or renamed; days with ids on all, some or no rows; copies of a line; heights in every spelling above. Break your own rule
on purpose at least twice and show the check catches it. Keep each run to about a minute.

## Give back, in your final message, in full
1. The cause of each fault, in two or three sentences, and what they share.
2. The rule, in words exact enough to count by hand.
3. The shape in code: each function, what changes, the proposed text.
4. A table of cases with number and lines, the faults above first.
5. What you ran (numbers), what you did not, and what you leave out on purpose.
6. The tests whose expected value changes, and the new ones to add. Among them: a reader that sees only the FIRST of two
   formations sharing a callsign passes all of today's tests, so name one that catches it.
7. Anything that is his to decide.
