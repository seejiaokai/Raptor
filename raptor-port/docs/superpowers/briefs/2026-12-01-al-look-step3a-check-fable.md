# [AL-LOOK] step 3a — the check after the code (a different fresh Fable; D2964)

Written 1 Dec 26 by a fresh, blind Fable checker of chat 229 (read only), of commit 030eb7f2c against the table `2026-12-01-al-look-step3a-table-fable.md`. Its reply, whole:

# [AL-LOOK] step 3a — fresh Fable check of 030eb7f2c (D2964)

**Verdict: FAIL** — one drawing fault in the stylesheet (F1), one face that disagrees with the table (F2). The markup paths are right. Read only; no file changed. Ran `al-emptied`, `al-baseline`, `al-older`, `engine/parity`: 4 files, 56 tests, all pass. No browser run (lock held), so F1 and R1 rest on reading the stylesheet, not on a picture.

## Findings

**F1 (fault) — an OLDER emptied remark, area or typed box on a read-only page draws a 34px filled oval with a line, not the 5px dot.**
- Where: View-only Sched (issued and working draft) and the week's look back, state O; e.g. a remark deleted at AL1 once AL2 is out — the commit's own table-9 and table-11 cases.
- Cause: `04-pucks-sections.css` ~691–697. The short-line rule (`…:is([data-alc],[data-aln]):empty:not([contenteditable])…::after`) weighs (0,10,1); the older-dot rule (`…[data-alo]:empty…::after`) has no `:not([contenteditable])`, so weighs (0,9,1) and loses although it is later. An older element carries `data-alc` too, so both match: `width:34px`, `height:1em`, `max-width:100%` and `border-bottom:1.5px solid` win from the line rule; `background`, `border-radius:50%`, `box-shadow`, `margin-left` still apply from the dot rule. On Edit Schedule (contenteditable) only the dot rule matches, so it is right there.
- Fix: in the first rule change `:is([data-alc],[data-aln])` to `:is([data-alc]:not([data-alo]),[data-aln])`. Add a browser assertion: O state's `::after` computed width is 5px on View-only.

**F2 (table mismatch) — the week's emptied cockpit seat still wears the pucks' old tag ("AL1" words; solid "AL1" when older), while the board's same seat shows "1" / the dot.**
- Where: Edit Schedule's "+ FCP" and the read-only week's empty `.seat`, all three states. Table: corner mark = hollow number, number, dot; rule 6 "older is the dot".
- Cause: `slotCell` emits no `algone`; `.seat[data-alc]::after{content:'AL' attr(...)}` (619–630) draws it and nothing handles `data-alo` on a seat. The commit counts this seat as built ("already did") — true for the attribute, not the look.
- Fix (stylesheet only, after the `.algone` rules; do not add the class — `span.algone:not(.addz)` would resize the seat): `.seat:is(.empty-slot,:empty)[data-alc]::after{content:attr(data-alc)}`, the same for `data-aln`, and `.seat:is(.empty-slot,:empty)[data-alo]::after{content:'';top:-1px;right:-1px;width:5px;height:5px;padding:0;border-radius:50%;box-shadow:0 0 0 1px #0B0D10}`. Or state plainly it waits for step 4 with the pucks.

**R1 (risk, unmeasured) — a read-only emptied time may wrap and grow its row on a phone.** `.form .bto .rl:not(.txed):empty::before{content:'\a0'}` plus the new 34px `::after` (`max-width:100%`) in a 30–34px time column: space + full-width box can break onto a second line (table rule 4, test 22). Measure at 402; if it wraps, give the `::after` `max-width:calc(100% - .5em)` or drop the `\a0` where marked.

## The six questions

1. **Cases against the table — match, except F1/F2.** Board cockpit seat (`sbSlot`): W/N/O on "+ FCP", N on the look back's "— FCP empty —", none in OIL mode. Desk left empty: marked "+ add" on Edit Schedule and the working board, small `.algone` place on View-only issued, working draft, week and board look back; the condition (`!r.id` and no extras) is the same on both pages; a free-text holder is not treated as empty. Read-only deleted remark and the kept AREA strip: right. Issued face shows no waiting mark (the snapshot swap, tested). Plan and draft day: `goneAttr` returns '' (it drops the OG tag). A newly added empty desk is not marked — a row add marks its `dr:` role key, not its `d:` seat key.
2. **Byte-identical — holds.** Every new branch emits '' unless `goneAttr` is non-empty; `goneTail('',true)` returns the same `ADDZ` constant; `alAttr` returns '' before any walk on a pristine book. Baseline and parity green.
3. **Marks that must not show / rules catching too much — none found beyond F1.** The empty-text rule skips `.seat`, `.algone`, `.verchip`, `.dip-al`, `.al-tag`, `.alk`, `.tg-miss`; `.rmkcell` and `.intimes` are never `:empty`; board boxes are `<input>`/`<textarea>`, outside it. Unverified by eye: whether a people cell clips the corner mark at `top:-5px`.
4. **Performance — fine.** No walk added. `goneAttr` runs only for an empty desk, an empty cockpit seat, an empty read-only remark, and twice per read-only formation with no area — per row/formation, not per cell, and free while nothing is marked.
5. **Tests — the markup tests would catch a wrong build; the look is untested.** Weak or missing:
   - Table 4's "nothing of AL2" asserts `[data-alc="2"].algone`, which cannot exist (AL2 changes a time): vacuous. Assert no `[data-alc="2"]` anywhere in the look.
   - Table 20: assert no `[data-alp]` anywhere on the issued face while an emptying waits.
   - Area time (`at:`) alone cleared; the area on a look back.
   - D98's second half: out at AL1, refilled, emptied again → N1 again. Two amendments on one place → the later number.
   - A newly added, never-filled desk on a published day → no `.algone`.
   - Read-only board with OIL mode on; a plan opened on the board.
   - Browser tests 21–23 not run — F1 is exactly what they exist for.
6. **"Left for later" that looks settled and cheap (not fixed):**
   - The working board's emptied **sim seat / sim extra**: the dashed "+" already exists (`seatCell`, `xSlot`, `paxSlot`) and D3011 names it — the same two lines as `sbSlot`. Note they are `<span>`s: the `span.algone:not(.addz)` box rule must then exclude `.sb-slot`.
   - A **Ground, Common or sim row left with nobody** on the week: the same `lCell` fifth argument as the desk. Whether D3010/D2980 cover it is a reading — put to him, not assumed.
   - Rightly left: stores to none, the board's remark box, D3013, the row that keeps others.


---

The builder's answer (Opus, chat 229): F1 fixed red-first in the next commit (the short line leaves an older mark out). F2 is step 4's (the pucks' corner mark, the empty seat with it). R1 unmeasured: the browser tests wait for the checks lock. Test points taken: table 4's vacuous assertion widened, table 20 added. The rest of point 5 and point 6 left for the step's follow-up and his look.
