## Review of the six new history lines (fresh Fable, D2441) — read only, no file changed

Read: the draft, design §5–5.1, `changelines.ts`, `board.ts` (`logAction` / `logRow` sites), `engine/editlog.ts` `keyLabel`, the from → to drawing in `ChangesWindow.tsx`, and `word-list.md`. Phone fit is judged by character count (about 45 characters a line), not measured on his iPhone.

### Line by line

**L1 red box — keep the words, fix the row's name.** "red box" with `off → on` matches the input's own line. Two faults in "‹the row's name›":
- The example `VL BFM · red box` does not say which jet. The demo Monday has two "VL BFM" lines of two jets each, and the window already solves this as `VL BFM · #2 FCP`. A jet's line must read `VL BFM · #2 · red box` (no number on a single-ship).
- The line is keyed to the jet's remarks box, whose built name is "VL · #2 remarks". The builder must not reuse that, or it reads "remarks · red box".
- Other rows should carry the section word the window already gives them (`Ground · SODB`, `Programme · …`, `Duty · SDO`, `Sim · OFT EP-9`), so they sit under the same item as that row's other lines.

**L2 information only — keep the words, same naming fix.** `SODB · information only` becomes `Ground · SODB · information only`. Keep "information only" with `no → yes`: the button says "Info only", but the built input line and the ALL AVAIL window both spell it out, and a second spelling would be worse. Worst case, `Programme · COMMANDER'S CALL · information only`, is about 46 characters: it fits, with the `no → yes` dropping whole to the next line.

**L3 order changed — keep.** Plain, and honest that no before and after is recorded. Two cautions for the builder:
- Name the list by what moved inside it: lines moved in a wave give `‹wave label› · order changed`; a wave moved among waves gives `Flying waves · order changed`; rows in one duty block give `Duty block · SC DAY · order changed`; blocks moved give `Duties · order changed`.
- Use the wave's real label, as the in-time line does (`AM · in-time`), never "Wave 2" by position.
- No confusion with the in-time drag line, which says "in-time" and shows old → new.

**L4 Auto sort — change.** `Ground on Mon sorted` reads as "ground on Monday" and breaks the item-first pattern of every line beside it. It shares one detail with L3 and files under the same item, so it should pair with it: **`Ground · sorted`**. The day is already the window's heading (and leads the item in the week view). "Every section on Mon sorted" stays as it is: it is a day-level line with no item.

**L5 plan renamed — small change.** `renamed "Low cloud"` reads for a beat as if "Low cloud" was the old name. Add "to": **`Plan "Wx backup" renamed to "Low cloud"`**. Plan names cap at 24 characters, so the worst case is about 70 characters and wraps to two lines. That is acceptable, and the break falls between the two names.

**L6 plan deleted — keep.** No clash with "Plan … created" or `Mon is now "…"`.

### The draft's four choices
1. L1/L2 reuse the input's words: right. Its "row's name" examples are wrong, as above.
2. L3 names the list, not the row: right.
3. L4 follows "Sort all": **wrong pattern**. It should follow L3, its twin.
4. L5/L6 follow the plan-made line: right, with "to" added.

No line settles a reading of his words. One thing to tell him with the pictures: red box reads `off → on` and information only reads `no → yes`. That is inherited from the built input lines, not new.

### The final six, as I would put them to him

| # | Words | Example |
|---|---|---|
| L1 | `‹row› · red box` with `off → on` / `on → off` | `VL BFM · #2 · red box  off → on`; `Ground · SODB · red box  off → on` |
| L2 | `‹row› · information only` with `no → yes` / `yes → no` | `Ground · SODB · information only  no → yes` |
| L3 | `‹list› · order changed` | `AM · order changed`; `Ground · order changed`; `Duty block · SC DAY · order changed` |
| L4 | `‹list› · sorted` | `Ground · sorted`; `AM · sorted` |
| L5 | `Plan "‹old›" renamed to "‹new›"` | `Plan "Wx backup" renamed to "Low cloud"` |
| L6 | `Plan "‹name›" deleted` | `Plan "Low cloud" deleted` |