# Blind read — the design page's old chains restated (batch 2), and one How we work line

You read alone. You have not seen, and must not look for, any other reader's report or the writer's notes. Everything
you need is in this folder. Change no file here; write only your own report.

## The rule being applied
His D3244: a new ruling that changes an old one states the whole rule as it now stands, so the old one leaves the
loaded pages for the archive and the pages cite only the newest; a fresh reader checks each pair, that nothing the old
one still required is lost; nothing is deleted (the archive is searched, never loaded). The recording steps:
`DECISIONS-head.md`. A "chain" is a ruling whose full row carried a later ruling's mark (`— NARROWED … BY D<n>`,
`— ANSWERED …`, `— WIDENED …`). A one-page trial on the Tracker page came first; he then said go for this page (D3453,
its row at the top of `decisions-full/how-we-work.md`).

## What changed (the whole change: `diff.patch`)
- Twenty design rulings left for the archive — each whole, as archived, in `after/archived-rows.md`. Their carriers:
  D1509 → D1707 · D1591, D1605 → D1615 · D1607, D1610 → D1611 · D1626, D1627 → D1628 · D1631, D1633 → D1638 ·
  D1649 → D1650 · D1663, D1665 → D1667 · D1700, D1703, D1704 → D1793 · D1873 → D2056 · D3224, D3272 → D3228 ·
  D347 → D348 · D887 → D1614.
- Twelve carrying rows had their bold rule sentence(s) rewritten; each keeps its old sentence as background (or says
  its present sentence is kept word for word). Before: `before/decisions-full-design.md`; after: `decisions-full/design.md`.
- The design page (`before/design-page.md`, `after/design-page.md`): 23 lines, citations only. Four other pages' lists
  dropped the leaving numbers (their carriers already listed): see `diff.patch`.
- Kept live on purpose, still chained: D850 (← D3071); D1518, D1606, D349, D587, D726, D876 (their later rulings are on
  other pages); D1132 (← D1134, a Tracker ruling).
- Also: D3453 recorded, and one How we work line (`before/` and `after/how-we-work-page.md`, the line citing D3448)
  shortened by two words to fit its 600-character limit.
- All live full rows: `decisions-full/*.md`; three other rows you may need: `other-rows-asked.md`.
  Search: `grep -h '^| D1611 |' decisions-full/*.md`.

## What to check
1. **Nothing lost, each of the twenty:** read the old row sentence by sentence. Every requirement it still made — each
   "if", "until", "still", "only", "never", exception, scope (phone / desktop / which page or screen), exact on-screen
   words — must be carried by a live ruling now (the carrier, or another live row you can name), or be truly spent
   (done, history, a one-off). Name any point carried by nothing.
2. **Nothing changed or added:** a new rule sentence must not say more than his rulings said, widen or narrow a scope,
   or turn a point a row marks as the agent's reading into his rule. Look hardest at: the start-up claw's "drawn by the
   browser… no animation library" (D1615); "the same claw" over a slow page (D1611); the cards' list and the posting's
   delete words and steps (D1628 — are D287 and D1102 live?); the look banner's "one running sentence" against D3272's
   "each sentence kept whole" (D3228); "⇄ Move keeps its arrow (D334)" (D1793); the no-glow rule now under D1614.
3. **Rows with two or three bold sentences** (D1615, D1611, D1628, D1638, D1667, D1793, D3228, D1614): does each still
   read as his rule, in the right order?
4. **The pages:** each changed line still cites only live rulings that carry what it says; no line lost a citation it
   needed.
5. **The kept eight:** keeping each is right, or could one leave safely? Only if you see a clear case.
6. **The How we work line:** does dropping "old chains" from "no job restates another page's old chains until…" change
   its meaning? Does D3453's row state his rule only, its readings marked as readings?

A problem only in wording taste is not a finding. A finding names the ruling, the exact point, where it was in the old
row, why no live ruling carries it (or what changed), and the fix.

## Your report
Per old ruling (or per carrier, its olds together): `VERDICT: nothing lost` / `VERDICT: loses or changes meaning`, then
the findings; then the pages, the kept eight, the How we work line; last line `Overall: <n> findings`.
