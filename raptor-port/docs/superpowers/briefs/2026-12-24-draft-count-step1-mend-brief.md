# [DRAFT-COUNT-HANDOVER] step 1: brief for a fresh Fable, the cause and the mend (chat 566, 24 Dec 26)

You are a fresh designer. You wrote none of this. The matching was designed again from the owner's answers (D4470, D4471) and built; its blind readers found faults, each reproduced by the host. **Find the one cause behind each, and mend
the DESIGN, with no patch on a patch (D4340).** An Opus helper builds what you write; you change nothing in the project. His caution: *"but will mixing rules cause the design to be creating more problems. something to be wary about"*.
So: prefer changing or removing a rule to adding one, and show for each change which other rules it meets.

## Read first
1. The rulings, full rows: `grep -h '^| D4470 |' .claude/decisions-full/scheduler.md` (the shell), the same for D4471, D4313 (`DECISIONS-ARCHIVE.md`), D4314, D4317, D4309, D3283, D3336. His words win. A line marked as the agent's reading may be improved: say so where you do.
2. The design as built: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-redesign-opus.md`, parts 2, 5 and 7; the builder's report beside it (`…-build-report.md`).
3. The code: `raptor-port/src/engine/listmatch.ts`, `units.ts`, `reporting.ts` (to `clocklessWords`), `count.ts`, and the tests `units-match`, `units-count`, `listmatch`.
4. The readers' reports, whole: `D:/raptor-work/566/reports/seat2.md`, `opus.md`, and `seat1.md` once it is there.

## The finds, each reproduced (`node D:/raptor-work/566/host/finds.mjs`, `finds2.mjs`)
1. **Everyday. Q1's "a word kept" counts words that say nothing about WHICH line it is.** The app itself writes the in-time as `0600H: FIRST WAVE VL IN TIME + WX/NOTAMS` (`reportText`, `engine/rules.ts`), so any two in-times share words. `VL IN TIME 06:00, RU IN TIME 07:00` to
   `RU IN TIME 06:00, VL IN TIME 07:00` says 2 ("VL became RU"); it was 3 before the redesign, and is 3 in the short wording (`VL 06:00, RU 07:00`). Also `VL, RU, ST` to `RU, ST, BM` in the same three slots: 3, was 4. In traffic: `TANKER TEXACO 0900, TANKER SHELL 1000` exchanged;
   `HELO 500 FT 0900H, TANKER 5000 FT 1000H` exchanged; `X` in `1 X G550 / D15HOH / FL240 / 1300H - 1715H`. The same edit must count the same whatever fixed words stand around it.
   What decides it for in-times is in his ruling ("in-times by formation"). For traffic nothing names the line: find the smallest reading that keeps his Q1 example and says what it does with two tankers that exchange times; put that to him with one worked example (part 5 below), and
   build the reading nearest to how the count was before the redesign.
2. **The limit of six wordings bites early for in-times:** seven in-times each given ` WX`, and `VL 09:00` typed at the foot: 9 with a false new order, 8 is right; the same lines as traffic give 8. A formation joined by rule 3 counts towards the limit though its only rewording is into its own partner.
3. **After Q2 the twins are chosen twice:** `TANKER 0900, HELO 1000, TANKER 0900, TANKER 1100, BUS 1200` to `JET 0900, HELO 1000, TANKER 0900, HELO 1000, TANKER 1100, TANKER 1000`: 3, asked 4. `sameLines` settles the number with one choice of equal lines, then `pairLines` lets the lineup choose again. Rare; a wrong number all the same.
4. **"First with first" counts places among all look-alikes, those that stood too:** `TANKER 0900, 1000, 0800, HELO` to `HELO, TANKER 0800, 0930`: an exact tie in minutes names 1000, not 0900. A name only.
5. **Test gaps:** nothing holds "the most alike" in lists Q1 or Q2 decided, nor for what is left over in a new order; a time only one line has (720) is held by no test; likeness bounds of 1,000 where 126 is the most seen. `count.ts` shares the page's readings, so it saw none of 1.
6. Whatever `seat1.md` adds, reproduced or not: judge it yourself.

## What your design must hold
The seven worked examples told to him, number and names; the reader's five cases in the build order; the same number both ways; never nothing beside a stored change; every line stood or named once; the coloured traffic lines agree with the marks; `lineClocks`, `intimeFold`, `intimeTime`,
`parseReportingLines`, `heights`, `lineup.ts`, `trafficmarks.ts`, `canonical.ts` unchanged; 100 lines a list in the tens of milliseconds, and no shape a person could type over a tenth of a second.

## Prove it
A prototype in your folder only, plain Node, bundled with the project's rolldown; no encoded or inline loaders; no project suite, build or browser. **Your days must hold the lines as the app and schedulers write them:** the app's own in-time wording, in full and cut short (`VL IN TIME 0600`), traffic with `X`, `FT`, `FL`, numbers
of aircraft, callsigns of two words, beside the bare ones; and the same day in both wordings must give the same number. Write your own count from the rulings' rows, not from the page. Beside the built code on the same days: every line that differs is one of the finds, counted. Break each changed rule on purpose and show what catches it. Runs
side by side, at most three at once, about a minute each; never fewer days to save time. Do not open `D:/raptor-work/566/host/` beyond running the two commands above, nor `D:/raptor-work/554/fable2/`.

## Give back, in your final message, in full
1. The cause of each find, in a line or two, and whether they share one. 2. The rule as it now stands, whole, to count by hand; what came out, what went in; every pair of rules a change touches, with an example. 3. The changed code text, whole functions. 4. The cases: his examples, the finds, the reader's five, before and after.
5. What is his to decide, at most three, each with one everyday worked example, what each answer gives, and your recommendation. 6. Tests: every expected value that changes with the ruling or reading that allows it (D4303), and the new ones. 7. What you ran on the final text, what you did not.
