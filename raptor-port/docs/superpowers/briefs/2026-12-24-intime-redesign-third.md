# [INTIME-ONE-RULE] third redesign: report (fresh Fable, chat 577, 24 Dec 26)

**Status: partly done, and not ready to build whole.** The reader's five mends are proven and can be built now. The second judge is prototyped and measured in two forms; one is ruled out by its numbers, the other shows a real gain but still has holes of its own. Nothing in the project was changed, no commit, no helper, no browser, no project test suite, no sealed folder opened. Everything is in `D:/raptor-work/577/fable3/`.
**Thinking level:** whatever the host started me on (the brief says extra); I cannot read the setting myself.
**Time:** well over the 90 minutes. Building and scoring four variants took it; three things the brief asked for were not done (see "Not done").
**Your message mid-task** (the hidden set's counts) is used: I measured needless notes on ordinary lines first, and that measurement decides the choice below.

## 1. The cause (your reading tested: it holds)
- `beside` asks its questions of the reader's own division: it reads `items`, `used`, `it.what`, `it.comes` and the marked row, all made after the words were shared out. A word given to the wrong time changes those very inputs, so both halves pass.
- Finding 1 shows it exactly: the last build's rule "a time beside one formation's own name is never another's" (`hisTime`) took a spaced dash, half a stop, for a whole one. The division swapped the two men, `beside` then judged the swapped division and found it plain, and `pieces` cut it.
- Finding 3 is the same door in `remark`: words after `RU 1000` made the time "soft", a close way gave RU the wave's 09:00, the whole way was taken, VL lost his time, and `beside` saw nothing because the time passed over "has words".
- So yes: a rule added inside the reader closes a shape and can open another, and the test of plain cannot see it.

## 2. The choice, with numbers
Four copies, made by `mk.mjs`: `base` (3dc557b88c), `cures` (the reader's mends alone), `second` (mends + the judge as a second opinion), `full` (mends + the judge as the brief describes it: silent only where the whole line is a plain shape).

| | base | cures | second | full |
|---|---|---|---|---|
| Third reader's 242 everyday: later or left out unseen / early unseen | 2 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |
| …needless notes | 8 | 8 | 8 | **58 (24 in 100)** |
| Second reader's 320 everyday: needless | 7 | 7 | 7 | 63 |
| Plain-line matrix, 23,760: later or left out unseen | 198 | 72 | **0** | 0 (first run) |
| …early unseen | 260 | 96 | **0** | 0 |
| …needless notes | 2,602 (11.0%) | 2,870 (12.1%) | **334 (1.4%)** | 9,714 (41%) |
| …of them the 9,504 mission lines: needless | 1,006 (10.6%) | 1,066 (11.2%) | **116 (1.2%)** | 3,944 |
| Finding-2 matrix, 9,720: later unseen | 1,890 | 450 | 402 | 0 |
| hunt1 (101): later + left out unseen | 44 | 21 | 20 | 8 |
| hunt2 (119): later + left out unseen | 26 | 15 | 15 | 8 |
| hunt3, dashes (67): later unseen | 20 | 2 | 2 | 0 |
| Third reader's 220 odd: later + left out unseen | 4 | 3 | 3 | 1 |
| Pinned lines, 3,675 runs: in-times moved | – | **0** | **0** | not run |
| …notes changed / saved lines changed | – | 0 / 1 | 125 / 490 | not run |

- **The full judge is ruled out.** With a list small enough to print, it notes one ordinary line in four. To cover the ordinary ways (REST and EXCEPT, brackets, counts of jets, room numbers, paired lists, reasons after a time, brief and step lists) it would have to become a second reader of the same size, and then nobody can test every combination.
- **The mends alone** are small (5 exact changes, a 51-line diff) and safe against every pin. They cure the dash family and most of findings 2, 3, 5, 6. They do not lower needless notes, and 72 plain lines of the matrix stay silently wrong.
- **The judge as a second opinion** is the better design for plain lines: where it reads the whole line as a plain shape and agrees with the reader, the reader's own doubt is overruled (needless notes 12.1% to 1.4%, mission lines 11.2% to 1.2%); where it reads a plain shape and the reader has other times, everyone the line touches is told (the 72 silent faults become 0, 168 lines told). A line that is none of its shapes is judged by the reader alone, as today.
- **To your point 3:** on the hand-written sets the mends alone give the same safety as the second-opinion judge, so there the smaller change wins. On the matrix of plain lines they do not (72 against 0), and only the judge brings the mission lines inside the bar.
- **My recommendation:** build the mends now. Do not build the judge from this prototype yet: see section 6.

## 3. The design
**The judge** (`intimeplain.ts`, 164 lines, its own scan of the typed text; it shares only the scan of clocks and of callsigns with the reader, nothing of the division):

| Shape | Examples | Allowed where |
|---|---|---|
| W, the wave's time | `IN TIME 0900`, `0900H: IN TIME + WX/NOTAMS`, `ALL IN 0900`, `REPORT 0900`, `0900` alone | one in a line |
| C, a formation's time | `VL 0900`, `VL IN TIME 0900`, `VL - 0900`, `0900 VL`, `0900 - VL`, `0900/VL`, `IN TIME 0900 VL`, `VL/RU 0900` | every C the same way round |
| M, with its mission | `VL BFM 0900`, `VL 0900 BFM`, `0900 VL BFM` | only with no wave's time in the line; words on the same side in each |
| J, a job, no time | `VL TO DO WX`, `, VL LINEUP CARDS` | only beside W; before W only a job it knows (D4466); set off by stops |
| X, a known event | `RU SIM 1020`, `SIM 1020 FOR RU` | only beside W and later than it |
| E, brief, step, take-off | `BRIEF 1020`, `STEP 1155` | the word before its time, never after |

- A line is these one after another, parted by a comma, full stop, semicolon, spaced slash, spaced dash, AND or & before a time, or nothing. Every way to read it so is tried; it is plain only where all ways give the same in-times.
- **A word it does not know** is allowed only as a mission's or a job's words, in those places. Anywhere else, or any figure that is no time, or one of the turning words (NOT, WAS, EXCEPT, OR, TILL, LATER, SAME, REST, WITH and the like), and it gives no answer.
- **`RU SIM 1020`:** kept as shape X with the same short list of sure events, but only where the time is later than the wave's; an earlier one is never plain. A bare `SIM 1020` beside a formation's line still leaves a formation with none asked (D4474).
- **One time only:** judged the same way; nothing new is told unless a formation is left with none.
- **The words of the note:** the four built wordings serve. "In-time line N has two times. The app uses X, not Y" for one who takes his time from the line (an earlier Y first, else a later one before his take-off); "can't tell who" or "can't tell if" for one left with none. No new words.
- **The cut:** a row is cut only where the judge calls the whole row plain and agrees with the reader, and each part is plain alone. A cut line is then one clause of the table, which the judge reads the same after a reload; an uncut row is read whole at every asking. Only text is saved.
- **Made needless in `full`:** `beside` and `mayTurn` (about 30 lines). In `second` they stay, for the lines the judge does not know.

## 4. Work order for the builder (exact old and new text in `577/fable3/mk.mjs`; `node mk.mjs cures`)
| Letter | Change, place | Failing line first |
|---|---|---|
| R1 | `shareOne`'s `part`: `post.stops>0` to `>=1` before `hisTime`: half a stop is no stop | `IN TIME 0900 - VL 1000 - RU` (1000 0900 → 0900 1000) |
| R2 | `partsWord`: a name may follow the cut too | `IN TIME 0900. SIM RU 1000` (0900 1000 → 0900 0900) |
| R3 | `readingsOf`, `soft`: words after a time that stands straight after its own name do not make it a remark's | `IN TIME 0900 RU 1000 WX/NOTAMS` (- 0900 → 0900 1000) |
| R5 | `ROOM`: BRIEF ROOM is a place, but not before a one- or two-figure room number | `IN TIME 0900 ‖ VL TO SET UP BRIEF ROOM 0830` (0900 → 0830); `0900 BRIEF ROOM 1` stays nobody in |
| R6 | `bareRuns`: two times with a space are no stretch where the first is said as the wave's | `IN TIME 0900 1000 RU` (- 0900 → 0900 1000); `IN TIME 0900 1020 1155 1240 VL` stays VL's day |

- The third reader's two trial cures are the cause, not a patch: R1 undoes a wrong step of the last build; R2 completes a rule that forgot one order. Its BRIEF ROOM and no-run cures were each too wide by one pinned line; R5 and R6 are narrowed.
- The judge's letters (J1 to J12, N1 to N3) are in the same script, for when its list is settled.

## 5. Pinned answers that change
- **With the mends (R letters): no in-time and no note, in 3,675 runs.** One saved line is cut at a better place: `WX: VL 0900. NOTAMS: RU 1000.` becomes `WX: VL 09:00.` and `NOTAMS: RU 10:00.`
- **With the second-opinion judge: no in-time moves.** 54 runs gain the note (34 distinct lines), 9 lose it (8 distinct), 62 change words or line number, 490 are saved as typed where they were cut. All listed in `pins-second.txt`. Not reviewed one by one against the rulings.

## 6. Still wrong, plainly
- **After the mends:** finding 4 (`VL LEAD AND RU LEAD 0830`, 15 of hunt2, silent and later); finding 7 (names on the row under the time, 6 lines); finding 2 with no stop or with a list (`IN TIME 0900 INTEL UPDATE FOR RU 1000`; about 4 in 100 of that matrix); findings 8 and 9; the two kinds in `rulecheck3.md`; `IN TIME 0900 VL BFM, RU ACM` is not back to everyone in. None of these was cured or told.
- **The judge is wrong with the reader too.** Six holes found and closed while scoring: `IN TIME 0900 VL AND RU 1000`; `VL T/O 1240 IN TIME 0900`; `VL 0900-0930 IN TIME`; `IN TIME 0900 VL ONLY`; `0900 BRIEF 1020 VL` (it agreed with the reader's 10:20 and took the due note away); `0900 VL SIM 1020`. Eight pinned lines still lose a note they are pinned to have, among them `IN TIME 0900 VL BRIEF 1020`, `IN 0900 VL IN 1000 RU` with three formations, `IN TIME 0900, 1000 VL, RU`. Each is the judge calling plain what is not.
- **The bar:** not shown met for odd lines (3 of 220 still later or left out unseen). For everyday lines the mends meet it on these sets; the hidden sets are yours to run.

## 7. Speed
A week of 20 waves, first reading 40 to 52 ms in all three copies, each redraw 1.3 to 1.8 ms. A 4,000-letter paste about 1.1 to 1.2 seconds once, then 6 to 8 ms. No difference beyond the noise of a busy PC.

## 8. His to decide
Nothing yet. If the judge is built, one question will be his: a row the app cannot prove plain would stay one line where today it becomes two (for example `VL T/O 1240 IN TIME 0900 RU T/O 1340 IN TIME 1000`). It needs a picture first.

## 9. Not done, and not checked
- **My own 150 lines, wants written first: not written.**
- **A quarter of the time breaking the judge by generating every sentence of its shapes: not done.** The six holes came from the pinned lines and the earlier sets.
- Findings 4, 7, 8, 9 and the two `rulecheck3` kinds: not worked.
- The 54 gained and 9 lost pinned notes: counted, not judged by ruling.
- No type-check, no lint, no project tests, no running app. The second reader's file is scored by my own scorer, which reads its stars differently from the builder's: use those rows only to compare copies.
- `full` was not rerun on the matrix after the judge's last changes; its 41% is from the first run.

**Files, all in `D:/raptor-work/577/fable3/`:** `mk.mjs` (the work order), `intimeplain.ts` (the judge), `proto.diff` (base to `second`, 333 lines), `proto-cures.diff` (base to `cures`, 51 lines), `lib.mjs`, `score.mjs`, `matrix.mjs`, `pins.mjs`, `look.mjs`, `speed.mjs`; results `scores.txt`, `scores2.txt` (the last `second`), `matrix.txt`, `matrix2.txt`, `pins-second.txt`; the copies `base`, `cures`, `second`, `full`.