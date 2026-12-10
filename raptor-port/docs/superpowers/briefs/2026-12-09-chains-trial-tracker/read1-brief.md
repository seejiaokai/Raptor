# Blind read — the Tracker page's old chains restated (batch 1)

You read alone. You have not seen, and must not look for, any other reader's report or the writer's notes. Everything
you need is in this folder. Change no file here except your own report.

## The rule being applied
His D3244: a new ruling that changes an old one states the whole rule as it now stands, so the old one leaves the
loaded pages for the archive and the pages cite only the newest; a fresh reader checks each pair, that nothing the old
one still required is lost; nothing is deleted (the archive is searched, never loaded). The recording steps, step 2 in
particular: `DECISIONS-head.md`. This batch applies it to old chains already on the Tracker's rulings page — a ruling
whose full row carried a later ruling's mark (`— NARROWED … BY D<n>` / `— ANSWERED … BY D<n>`).

## What changed
- Seven old rulings left for the archive — `after/archived-rows.md` shows each whole, as archived:
  D1003 → restated by D1005 · D560 and D564 → by D566 · D1790 and D1791 → by D1935 (D1861 stays live beside it) ·
  D121 → by D1014 · D1170 → by D1171.
- Five live rows had their bold rule sentence(s) rewritten to carry the whole rule; each keeps its old sentence as
  background. Before: `before/decisions-full-tracker.md`; after: `decisions-full/tracker.md`.
- The page, before `before/tracker-page.md`, after `after/tracker-page.md`: lines' citations changed, three reworded,
  one merged into its neighbour. One citation dropped on the design page's Tracker list. The whole change:
  `diff.patch`.
- Kept live on purpose, still chained: D1005 (answered by D1931) and D1004 (answered by D1005). D1132 ← D1134 not
  touched (D1134 belongs to another page).
- All live full rows, to look up any ruling: `decisions-full/*.md` (search them: `grep -h '^| D984 |' decisions-full/*.md`).

## What to check — for each of the seven pairs, and the page
1. **Nothing lost:** read the old row sentence by sentence. Every requirement it still made — each "if", "until",
   "still", exception, scope (phone / desktop / width), who may do what — must be carried by a live ruling now (the
   restating row, or another live row you can name), or be truly spent (done, history, a one-off). Name any point
   carried by nothing.
2. **Nothing changed or added:** the new rule sentence must not say more than his rulings said, widen or narrow a
   scope, or turn an agent's reading (marked as such in a row) into his rule.
3. **The page:** each changed line still states what it stated, cites only live rulings that carry it, and no line
   now cites a ruling that does not support it. The merged §Look line loses nothing.
4. **The two kept live (D1005, D1004):** is keeping them right, or could either leave safely? Only if you see a clear
   case.
5. **Who may do what (D121 → D1014): be exact** — does a member keep every right D121 gave, with only the flex
   settings excepted, and nothing else changed?

A problem that is only in wording taste is not a finding. A finding names the pair, the exact point, where it was in
the old row, why no live ruling carries it (or what was changed), and the fix.

## Your report
Per pair: `VERDICT: nothing lost` or `VERDICT: loses or changes meaning`, then the findings. Then the page, the two kept
live, and a last line `Overall: <n> findings`. Write it to the path you are given.
