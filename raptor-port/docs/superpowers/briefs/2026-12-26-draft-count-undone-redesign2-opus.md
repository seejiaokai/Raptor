# The undone rule, second redesign: a fresh Opus on extra thinking (chat 595, 26 Dec 26)

Its words, unchanged.

**Second redesign of "stays 1 new" — fresh Opus 5.6, extra thinking. Trial only; checkout untouched, `node_modules` link removed as a link.**

## 1. Why it came back
What you know was kept as marks on *lines* (`dead`, `mute`), plus a second record (`observed`) for "you knew it was there". Every later step had to remember both, and "now" was read off the last line.
- **A, C:** `observed` was set by edits and moves she had since undone.
- **B:** marks were dealt per change, so when her change and his interleaved, the last line gave a wrong "now" or "known".
- **D:** a plan switch takes a change back and writes no Undo line.

## 2. The rule (`newPlaces` only)
**A change is kept once, with its own line and each Undo's and Redo's. Ask it twice: does it stand now, and did it stand after the last of its lines that is yours or marked?**
- **Known:** where the last change that stood for you left the place.
- **Now:** what the day itself holds.
- **NEW:** the unseen lines of changes that stand in only one of the two.

So the undone rule sits before the count, with no marks. Seen-then-undone (D3466) falls out of it. His lines between her change and its Undo stay his.

**An input is two places:** its filing, read as a row is; and each day it stands on, which every line about it writes. Her saved edit settles the day he moved it to; her Undo unsettles it.

**Gone:** `dead`, `mute`, `observed`, `seenAt`, `goneRows`, `covered`, `rep`. **Left:** `met`, one set, for D3954 (someone removes an unmarked thing you had worked on).

**D, same rule:** `changesTo` walks back from what stands now; a change not on that path was made on another plan.

**Unknown steps in an Undo's line** are ignored. Two cases added, and the random runs name them.

**E does not fall out.** Separate small step: `linesFor` notes the first day a line is new on (`CLine.on`), and `entriesOf` uses it in the week's list.

**Cost:** about 4.8 to 6.7 ms on a 2,000-line history, once per history change.

## 3. Answers that change from the first redesign's table

| Case | Was | Now |
|---|---|---|
| He switches to a plan without his new row | 2 | 1, the switch |
| She switches to it | 1 | 0 |
| His unseen box or cancel, which she changed on Plan B; back on Plan A | 0, hidden | 1 |
| D | 4 | 1 |
| Input taken off the programme, then re-dated | 1 on days it is not on | 0 there |

**No built test expects the opposite.** My first version kept Friday at 1 after her *saved* remark on an input he had moved. The D4569 test "the day of your own edit is known" (`draft-count-fix4`) refused it, so I kept the built answer. Changing that needs his word (D4503).

## 4. The check by machine
`new-to-you.model.ts` is one person's picture of the day; it never reads the history. `new-to-you.random.test.tsx` drives the app's own doors for three viewers and compares numbers and NEW lines.

| | Runs | Differ |
|---|---|---|
| 2a4f82c49e, all kinds | 688 | 55 |
| 2a4f82c49e, inputs only | 211 | 21 |
| 2a4f82c49e, one cancel only | 494 | 38 |
| Design, all but plans | 1,514 (24,700 steps) | **0** |
| Design, plans | 511 | 3, each one too many (§5) |

- A, B and C are all found on the old code, B2's hidden cancel included (seed 1273).
- Three differences on late design runs were the model's errors, not the design's. I corrected the model; the last two rows are from after that.
- **Standing test:** 25 fixed seeds, about 7 s. Each fails on the old code. Taking out any one of eight parts of the design fails it.
- **Built tests:** 27 files that read the count or guard its file pass. The reader's claims go from 7 failing to 15/15.

**Not checked:** build, lint, browser, phone.

## 5. Tests first, and what stays rare
1. `r3claims`: A1–A4, B1–B3, C1.
2. `r4tail.txt`, into `draft-count-fresh.test.tsx`: D and the plan cases; "an input he moved: a save of hers settles the day…"; "an Undo's line that also names steps with no line here"; E.
3. The model and the standing test. Add both to `file-map.md`.

Correct `ui-contracts.md` line 1431: the undone wording, and the plan rule.

**Rare, backlog:**
- Something added and taken away on another plan can still read 1 after a switch (the 3 above).
- A saved version loaded over his unmarked new row still counts it (reasoned, not run).

**Files, in `D:/raptor-work/595/redesign2/`:**
- `changesmodel.after.ts` (the design) and `trial.diff`
- `raptor-port/src/ui/`: `new-to-you.model.ts`, `new-to-you.random.test.tsx`, `r3claims.test.tsx`, `r4claims.test.tsx`
- `r4tail.txt`; the runs are `o*.json`
- `mut.mjs` takes one part out; `throwaway/` can be ignored

To run anything there, link `node_modules` again.
