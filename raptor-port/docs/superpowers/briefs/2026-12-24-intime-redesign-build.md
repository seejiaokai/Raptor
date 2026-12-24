**Status: READY FOR INDEPENDENT REVIEW.** The In-time reader's redesign is built and committed, not pushed. Thinking level: high. No helper started.

No line in the four score sets now puts a man in later, or leaves him out, with nothing said. **Three made-up shapes still do**, listed under "Still wrong"; all three were wrong before too.

**Commits on `claude/intime-n1-n2`**
- `edddde86e6`: the tests alone, seen failing.
- `fbbd2faa9c`: the code and the re-pinned answers.
- `ce1c030679`: the reader's paragraphs in `raptor-port/docs/engine-rules.md`.

I changed four of the files you gave me: `intimeread.ts`, `reporting.ts`, `intimeshare.test.ts` and `engine-rules.md`. `intimerule.test.ts` and `reportnote.test.tsx` needed nothing. `noteWave` is kept.

## For you to decide
**`BRIEF WITH VL`.** Change A2 says a name after WITH never narrows the wave's time. But `rulesfirst-1-report-times.test.ts` pins `08:00 IN TIME + WX, brief with Vl lead` as VL's alone, under D504. It is not on the section 5 list and the file is not mine.
- **What I did:** I kept the pinned answer with one exception, `JOINS` (BRIEF, STEP or T/O, then WITH). RU now gets the "not sure" note, where before he was left out silently. With ALL, the time stays everyone's.
- **My view:** everyone in at 08:00 reads better. That means dropping `JOINS` and changing that pin, which needs a decision under D4503.

## Built, by letter, and where it differs from the prototype
- **D:** two times are compared only round the clock.
- **A2, A3:** a name after BY, FROM or WITH never takes the wave's time from the others. ALL counts only in the time's own part of the line, stopping at another time as well as at a comma. The prototype also gave everyone a time not said as the wave's (`WX BY VL 0900`); that stays VL's.
- **N:** "tied, or only spoken of". The prototype was silent on lists (`VL, RU SETTING UP, IN TIME 0900`) and gave a needless note on `IN TIME 0900 VL + WX/NOTAMS`. Both are corrected.
- **B and K:** a remark's time never keeps a man from the wave's, on the same line or another. The prototype overrode a plainly typed own time: `IN TIME 0900, RU 1000 + WX/NOTAMS` and `0900H: IN TIME, 1000H: RU BRING NVG` gave RU 09:00, silent, against D500. Now RU keeps 10:00. Where the words after could be what the time is for (`RU 1130 LUNCH`, `RU 1000 DUE MEDICAL`), the note tells of the wave's earlier time.
- **C:** a list of names is one group. The prototype gave RU 09:00 in silence on `0900 VL (4), RU (2) 1000`, `0900 VL, RU (1000)` and `IN TIME 0900 VL, RU (1000), T/O 1340`; corrected. New: `IN TIME 0900 VL, RU 1000` with a third formation puts VL in at 09:00, where the old code gave 10:00.
- **E:** a time under a row naming a formation opens its own line. This is wider than the prototype, which asked for IN TIME on that row.
- **F:** nothing is bold twice, including a formation named twice.
- **G:** the fourth wording is in `UNSURE.elsewhere`, used only where another line gives the time.
- **H:** a brief's or step's own time is not offered as a possible in-time. I added stretches (`1020-1050 BRIEF`), which `intimerule.test.ts` needed.
- **I:** a time tried and not read has its own note alone.
- **J:** the note's answers are kept between redraws and handed out as copies. Past 12 times on a line, close ways are not weighed.
- **Your extras:** `IN TIME 0900 + SIM 1020 FOR RU`, and the same with WITH, now put RU in at 09:00. The two scraps you named were already clean in the old code; tests hold them.

## Tests that failed first
- GitHub run 51496900477: 14 failed, 13 in `intimeshare` and 1 in `intimerule`, for the wanted reasons. Your two deliberately red lines are green now.
- Two properties already passed before the build: `doubts` cannot be spoiled, and a second save changes nothing.
- One of my own new tests had its two notes in the wrong order; I corrected the order.

## Pinned answers changed
All are on the section 5 list.
- **The note added, no time moved (D4474):**
  - `VL T/O AS PLANNED, IN TIME 0900`
  - `VL CREW REST TILL 0900, IN TIME 0930`
  - `VL CREW REST 2100, IN TIME 0900`
  - `IN TIME 0900 VL GYM 1100` (in two lists)
  - `IN TIME 0900, REST 12HRS FOR VL`
  - `IN TIME 0900 VL` with `DOORS 1200`, `TAXI 1220` or `LAND 1400`
  - `IN TIME 0900 RU SIM 1000`
- **D504's test (D4474):** `0900 IN TIME VL WX/NOTAMS`, `VL WX/NOTAMS, IN TIME 0900` and `VL BFM, IN TIME 0900` go from VL alone to VL alone with the note.
- **Times moved, both in the "still wrong" list and both now earlier:**
  - `IN TIME 0900, WX 0930 VL`: VL and RU from 09:30 and 09:00 to 09:00 and 09:00.
  - `IN TIME 0900 VL + WX 0930, IN TIME 1000 RU + BIRDS 1030`: from 09:00 and 10:30 with the note to 09:00 and 09:00. It should be 09:00 and 10:00, so it is still wrong, on the early side.

## Scores, before and after

| Set | Right | Noted | Later, unseen | Left out, unseen | Early | Needless notes |
|---|---|---|---|---|---|---|
| Reader, everyday (146) | 142 → 144 | now 2 | 1 → 0 | 1 → 0 | now 0 | now 0 |
| Reader, odd (90) | 64 → 68 | 15 → 21 | 1 → 0 | 9 → 0 | 1 → 1 | now 2 |
| Hunting (131) | 48 → 95 | 16 → 30 | 25 → 0 | 36 → 0 | now 2 | now 0 |
| Fable's (91) | 50 → 74 | 4 → 14 | 12 → 0 | 19 → 0 | 5 → 1 | 0 → 1 |

- **Hidden lines (600):** the count of right answers is unchanged in every half.
- **Against the prototype:** 95 right against 93 on the hunting set, and 0 later unseen against 2.
- **Notes on the plain READER and MINE lists:** 25 → 27 of 1,066.
- **Night, clocks moved 14½ hours, 2,032 lines:** later or lost in silence 39 → 0; note lost 45 → 1. Moved 6 hours: 0 and 2. All three come from the shifting script not moving a time after a slash.
- **Second save, 2,272 lines:** nothing cut again, nothing moved.
- **My own hunt, 16,778 made-up lines where RU's own time is typed beside his name:** none is silently wrong that the old code had right. 349 are still silently wrong, as before: 331 put RU in early at the wave's 09:00, 18 put him in later.

**Speed:** a week asked again takes 7.9 ms → about 0.5 ms. A pasted 8,000 characters asked again takes 1,917 ms → about 1 ms; asked the first time, 1,786 ms → 700 to 1,300 ms, varying with the PC's load.

## Still wrong
All but the note-loss point are pinned in `STILL`.
- **Later than typed, silent:**
  - `IN TIME 0900 VL AND TG - IN TIME 1000 RU SIM 1100` puts RU in at 11:00 and TG at 10:00. Only a spaced dash does it; a comma or full stop is right now.
  - `VL 0900 - 1000 RU SIM 1100` puts RU in at 11:00.
  - `IN TIME 1000 VL, ALL ELSE IN 0900` puts RU in at 10:00 and VL at 09:00.
- **Reads two ways, silent:** `IN TIME 0900 VL AND RU 1000` with a third formation puts VL and RU in at 10:00.
- **Why these stay silent:** once the box cuts a row in two, neither half can show the doubt. I tried keeping such rows whole. It put needless notes on 44 pinned lines, plain ones like `ALL IN TIME 0900, RU IN TIME 1000` among them, so I took it out.
- **Early side, silent (K as ordered, but against D500's plain word; to tell him):** `IN TIME 0900 || RU DELAYED TO 1000`, `RU MEET OPS 1000`, `RU BFM 1000` and `0900 VL, RU MEET OPS 1000` put RU in at 09:00. `IN TIME 0900, DENTAL 0730 FOR VL` puts VL in at 07:30.
- **RU left out, silent:** `IN TIME 0900 T/O 1240 VL`.

## Checks
- **GitHub, 20 test files that read reports, run 51500773222:** 1,123 passed. The code is exactly what I committed. I added three list lines to `intimeshare.test.ts` afterwards and ran that file here: 96 passed.
- **Type-check:** clean. **Lint:** no new finding.
- **Document check:** OK, with "OVER by 14, deferred"; I did not look into what that counts.

## Not checked
- The running app: nobody has looked at the notes, the bold or the box on screen.
- The full unit suite, browser tests, probes and speed gate.
- `src/engine/units-match.test.ts`, named in your brief, does not exist in this checkout.
- Two times 12 hours or more apart, and lines with more than 12 times beyond the speed runs.
- Of 143 random nonsense lines now later than before with no note, I read about 25. Most follow what was typed, and a few can be read either way.

**Also changed:** running your `cmp2.mjs` rewrote its own output files, `D:/raptor-work/577/cmp2-was.mjs` and `cmp2-now.mjs`. My scripts are in `D:/raptor-work/577/build/`. Do not run `edit-code.mjs` there: it restores the old code first.
