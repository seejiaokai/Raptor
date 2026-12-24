# [DRAFT-COUNT-HANDOVER] step 1: brief 2 for a fresh Fable, the mend after the third reads (chat 573, 24 Dec 26)

You are a fresh designer (effort high). You wrote none of this. The count of a wave's in-time and traffic lines is built with the owner's narrow rule for "a line with words added is still that line" (D4530). Three blind readers read it; every find was
reproduced. The owner then answered three questions: **D4531, which replaces D4530 and widens the narrow rule in two exact ways.** Design ONE mend that carries his answers and settles the finds together, not a patch for each (D4340). A fresh Opus builds
what you write; you change nothing in the project. His caution of 23 Dec stands: *"but will mixing rules cause the design to be creating more problems. something to be wary about"*. For every rule, say which others it can meet on one list and what happens then.

## Read first
1. **The ruling, whole:** `grep -h '^| D4531 |' .claude/decisions-full/*.md` (the shell; the Grep tool hides long rows), and his words with what was put to him: `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-three-answers-his-words.md`. The same way: D4471, D4314, D4317, D4309,
   D3283, D3336, D4210. His words win; a line marked as the agent's reading may be improved, but say so.
2. **The code:** `raptor-port/src/engine/listmatch.ts` (`spoken`, `struckFrom`, `wordsAdded`, `sameLines`, `pairLines`), `units.ts` (`callsigns`, `waveLines`, `formationsNamed`), `reporting.ts` (`lineWords`), `count.ts` (the tests' own independent count); the tests `units-match`, `units-count`, `units-wordings`, `listmatch`.
3. **The three reads:** `raptor-port/docs/superpowers/briefs/2026-12-24-draft-count-step1-read-3-seat1.md`, `-seat2.md`, `-rulings.md`. **The design they read:** `-narrow-design.md` beside them, for its shape and its limits (§4).
4. **A trial, no design, read by nobody:** `2026-12-24-draft-count-step1-fable-view.md` and `D:/raptor-work/573/fable-ask/trial/engine/listmatch.ts` (switches `aside`, `roomy`, `parted`). You owe it nothing.

## What your design must settle
1. **1B: a line typed over where it stands, with nothing like it anywhere else in the list,** is one changed line and does not switch the rule off. Say exactly what "nothing like it" and "where it stands" ask, on both days, so a person can count it by hand. For an in-time line, whether one naming its formation is like it
   (the row's reading: yes). What it says where a line set aside pairs with a new look-alike of another line (`TANKER 0900, JET 1100` made `TANKER 0900 WX, TANKER 1200` is 2: told to him).
2. **2A: a line given words, its old words typed again exactly,** is the line given words and one line added, however many lines were given words, with no new order, where another old line stands between the two (the row says what is said where none does: `TANKER 0900` made `TANKER 0900 WX, TANKER 0900` is 1): `VL 06:00, RU 07:00` made `VL 06:00 WX, RU 07:00, VL 06:00` is 2 with no new order. The app's own "+ In-time" button types such a line. What happens where two are typed again.
   **Where 1B and 2A meet, settle and prove:** `ST 0600, SQ 322 0930` made `ST 0600 WX, ST 0600` (is SQ 322 typed over by the old words of ST, or did ST stand and SQ 322 go? 2 either way, which lines are named?); `JET 0640, TANKER 0650, TANKER` made
   `TANKER 0650, TANKER 0650, TANKER WX`; and any list where the rule, asked ahead of the tests, would say MORE than they do though no line given words was typed again: his answers ask for no such number.
3. **3A stays as built:** a line with no clock time given words is still that line. Its `READING D4530` comment becomes his ruling.
4. **A callsign's figures are no clock time, in every shape the app keeps them:** the In-time box saves `VIPER 101` as `VIPER 01:01` (`formationsNamed` hands on only the typed form), and `VIPER 101 L`, `VIPER 101 H/O` leave a letter the clock takes for its H. Asked 3 where two such lines change places with a word added to each.
5. **A number with a comma or a point in it, or a range, is one word:** `HELO 500 FT 0900H` made `HELO 1,500 FT 0900H` with the old line typed again; `FL240` made `FL240-260`.
6. **The three gaps in the tests:** the rule on two lists of equal length; Q2 has no limit; the times read with the callsigns (`06:00, RU 07:00` made `VIPER 101 06:00, RU 07:00, 06:30` is 2). Each new test must fail when its part is broken.
7. **`count.ts`, the independent count,** takes D4531 from the row, written apart from the page and never copied from it, trying every choice as it does now.

**If 1B cannot be made sound** — a list a person could type where it counts wrongly, or a limit it needs — say so plainly and give the design without it: the owner has been told the narrow rule then stays for lines typed over (6 in his example), with no second try. 2A and the rest go in either way. Write the design so 1B can be taken out whole.

## What it must hold
Every worked example in D4531's row, number and named lines, in the bare wording and in the app's own; the same number both ways round; the same edits the same number in every wording (`units-wordings.test.ts`); never nothing beside a stored change; every line said once. The number is never more than the code as built says, but where 2A
asks it (say where). Where the coloured traffic lines differ from the list, only as the row tells it. Not a letter changed in `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, or in what `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` and `heights` return: the in-time box, crew rest and OIL read lines as today.
100 lines a list in the tens of milliseconds, and no shape a person could type over a tenth of a second.

## Prove it
- A prototype in `D:/raptor-work/573/mend/` only: copy `raptor-port/src/engine` and what it imports (the shape: `D:/raptor-work/573/fable/proto/`). Plain Node files written with the Write tool, bundled with the project's rolldown (`node node_modules/rolldown/bin/cli.mjs <in.ts> --platform node --format esm --file <out.mjs>`, run from
  `D:/raptor-work/chats/Raptor/zealous-mirzakhani-28f5e3/raptor-port`). No encoded or inline loaders, no installs. No project test suite, build or browser on this PC.
- **Write your days as people and the app write them:** the app's own in-time wording (`0600H: FIRST WAVE VL IN TIME + WX/NOTAMS`, `reportText` in `engine/rules.ts`), in full and cut short, traffic as `1 X G550 / D15HOH / FL240 / 1300H - 1715H`, numbered callsigns of one and three figures as typed and as the box saves them, whole-wave lines beside a
  crew's, several lines of one formation, look-alikes and equal copies; beside the bare ones.
- Your own count, written from the row and not from your page, beside the prototype; and the prototype beside the code as built: every day that differs is explained, by kind, counted.
- Break each rule on purpose and show what catches it. Check the shapes the reads used for speed.
- **Time:** each check aims to finish in about a minute; independent runs side by side, at most three at once. Never fewer days or fewer shapes to save time. Stop only what you started. Start no other agents.
- Keep `D:/raptor-work/573/mend/design.md` up to date as you go, so nothing is lost if you are cut off. Do not open `D:/raptor-work/566/`, `D:/raptor-work/554/` or anything in `D:/raptor-work/573/host/`.

## Give back, in your final message, in full
1. The rule as it now stands, whole, to count by hand: what came out, what went in; every pair of rules that can meet, with an example. 2. The changed code text, whole functions, with the paths of the final files. 3. The cases: every example in D4531's row and every find of the three reads, before and after. 4. Each limit left, said plainly, with an
example. 5. What is his to decide, at most two, each with one everyday worked example, what each answer gives, and your recommendation; none if none. 6. Tests: every expected value that changes, old and new, with the ruling that allows it (D4503), and the new ones, each with its number worked out from the row. 7. What you ran on the final text, with the
counts and seconds, and what you did not check.
