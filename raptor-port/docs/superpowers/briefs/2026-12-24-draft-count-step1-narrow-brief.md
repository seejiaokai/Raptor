# [DRAFT-COUNT-HANDOVER] step 1: brief for a fresh Fable, the narrow "words added" rule (chat 573, 24 Dec 26)

You are a fresh designer (effort high). You wrote none of this. The count of a wave's in-time and traffic lines was built with a wide rule for "a line with words added is still that line". Two rounds of three blind reads found wrong
counts, nearly all from that rule. The owner has now ruled it NARROW: D4530, which replaces D4470. **Design the narrow rule from his ruling. No patch on the wide one (D4340): the wide rule comes out whole.** A fresh Opus builds what you
write; you change nothing in the project. His caution, 23 Dec: *"but will mixing rules cause the design to be creating more problems. something to be wary about"*. So: fewer rules and fewer meetings between them; for every rule that
stays, say which others it can meet on one list and what happens then.

## Read first
1. **The ruling, whole:** `grep -h '^| D4530 |' .claude/decisions-full/*.md` (the shell; the Grep tool hides long rows), and his words with what was put to him: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-narrow-his-words.md`. The same way:
   D4471, D4314, D4309, D3283, D3336, D4210. His words win; a line marked as the agent's reading may be improved, but say so.
2. **The code:** `raptor-port/src/engine/listmatch.ts` (`sameLines`, `pairLines`), `units.ts` (`waveLines`, `formationsNamed`), `reporting.ts` (`lineWords`), `count.ts` (the tests' own independent count), and the tests `units-match`, `units-count`, `units-wordings`, `listmatch`.
3. **The six reads:** `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-read-1-*.md` and `-read-2-*.md` (seat1, seat2, rulings). For each find: does it go with the wide rule, does it stay, does the narrow rule meet it afresh?
4. **The host's trial, a quick sketch and no design; read by nobody:** `D:/raptor-work/573/host/narrow.mjs`. It takes the lower of the tests and the narrow rule. You owe it nothing.

## What your design must settle
1. **The narrow rule itself, in words a person can count by hand.** Every line of the one day still stands in its order on the other, each reading exactly the same or, at the same clock times (at least one), with words only added; everything
   else on the later day is a line typed new; or the mirror of that. A word standing twice counts twice (`1 X VIPER 1`, `… WX/NOTAMS WX`). Added to one line and taken off another is NOT this rule's.
2. **Which old line stands where, when there is a choice** (a new look-alike typed beside a reworded line; two lines at one time; equal copies), so that the lines named are the ones a person would name (D3283), and the number never hangs on it.
3. **"Ahead of both tests", and where it would part two lines that read exactly the same, the tests decide.** Say how that is asked, on the whole list, with an example of each. The row's open reading (`VL 06:00` typed again exactly under
   `VL 06:00 WX`) stays as the row has it.
4. **What comes out:** the wide Q1, `touched`, its memory, the shared limit on places (`PLACES`, `room`). **Does Q2 (a slip by the gap) still need a limit of its own?** Keep one only if you can show a list a person could type that needs it; else take it out.
   Can the walk be simpler with Q1 gone from it?
5. **What stays mended:** no equal copy chosen a second time after Q2 (`whole`); "first with first" counted among the lines that did not stand.
6. **A callsign with three or four figures is read as a clock time** (`VIPER 101 0600, VIPER 102 0700` changing times says 2; asked 3, as VL and RU, or VIPER 1 and VIPER 2, give). Older than this step; it goes into this build. The app knows
   the wave's own callsigns, so a figure that is part of one of them is no clock time. In traffic no formation is named by the wave for tankers and squadron numbers (`SQ 321 1000`): say what can be known and what stays a limit. It must be for this matching only:
   the in-time box, crew rest and OIL read lines as today (D4530's row, D4314, D4317). Chat 571 is changing `parseReportingLines` on another branch: do not design on its insides.
7. **`count.ts`, the independent count,** takes the new rule from the row, written apart from the page and never copied from it, trying every choice as it does now.

## What it must hold
Every worked example in D4530's row, number and named lines, in the bare wording and in the app's own; the same number both ways round; the same edits the same number in every wording (`units-wordings.test.ts`); never nothing beside a
stored change; every line said once; the coloured traffic lines agree with the marks. Not a letter changed in `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, or in what `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights` return.
100 lines a list in the tens of milliseconds, and no shape a person could type over a tenth of a second.

## Prove it
- A prototype in `D:/raptor-work/573/fable/` only (copy the engine files you change; `D:/raptor-work/573/wide/engine/` is the code as built, with everything it imports beside it). Plain Node, bundled with the project's rolldown
  (`node node_modules/rolldown/bin/cli.mjs <in.ts> --platform node --format esm --file <out.mjs>`, run from `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3/raptor-port`). No encoded or inline loaders. No project test suite, build or browser on this PC.
- **Write your days as people and the app write them:** the app's own in-time wording (`0600H: FIRST WAVE VL IN TIME + WX/NOTAMS`, `reportText` in `engine/rules.ts`), in full and cut short, traffic as `1 X G550 / D15HOH / FL240 / 1300H - 1715H`, numbered
  callsigns of one and three figures, WX and numbers among the remarks and names, whole-wave lines beside a crew's, several lines of one formation, look-alikes and equal copies; beside the bare ones.
- Your own count, written from the row and not from your page, beside the prototype; and the prototype beside the code as built: every day that differs is explained, by kind, counted.
- Break each rule on purpose and show what catches it. Check the shapes the reads used for speed.
- **Time:** each check aims to finish in about a minute; independent runs side by side, at most three at once. Never fewer days or fewer shapes to save time. Stop only what you started. Start no other agents.
- Keep `D:/raptor-work/573/fable/design.md` up to date as you go, so nothing is lost if you are cut off. Do not open `D:/raptor-work/566/`, `D:/raptor-work/554/` or anything in `D:/raptor-work/573/host/` but `narrow.mjs`.

## Give back, in your final message, in full
1. The rule as it now stands, whole, to count by hand: what came out, what went in; every pair of rules that can meet, with an example. 2. The changed code text, whole functions, with the paths of the final files. 3. The cases: every example in
D4530's row and every find of the six reads, before and after. 4. Each limit left, said plainly, with an example. 5. What is his to decide, at most two, each with one everyday worked example, what each answer gives, and your recommendation; none if none.
6. Tests: every expected value that changes, old and new, with the ruling that allows it (D4303), and the new ones, each with its number worked out from the row. 7. What you ran on the final text, with the counts and seconds, and what you did not check.
