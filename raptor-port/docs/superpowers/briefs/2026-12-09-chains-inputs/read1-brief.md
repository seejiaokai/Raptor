# Blind read — the Inputs page's old chains restated (batch 3)

You read alone. You have not seen, and must not look for, any other reader's report or the writer's notes. Everything
you need is in this folder. Change no file here; write only your own report.

## The rule being applied
His D3244: a new ruling that changes an old one states the whole rule as it now stands, so the old one leaves the
loaded pages for the archive and the pages cite only the newest; a fresh reader checks each pair, that nothing the old
one still required is lost; nothing is deleted (the archive is searched, never loaded). The recording steps:
`DECISIONS-head.md`. A "chain" is a ruling whose full row carried a later ruling's mark (`— NARROWED … BY D<n>`,
`— ANSWERED …`, `— WIDENED …`, `— AMENDED …`). Two pages were done before this one (the Tracker, the design page);
he then said go for the Inputs page (D3454, its row at the top of `decisions-full/how-we-work.md`).

## What changed (the whole change: `diff.patch`)
- 41 Inputs rulings left for the archive — each whole, as archived, in `after/archived-rows.md`. Their carriers:
  D569, D581 → D617 · D576, D619, D620, D621, D626 → D630 · D577, D627, D631 → D638 · D628 → D639 and D646 ·
  D632 → D639 · D647 → D649 · D648 → D707 · D653, D664, D1384, D1385, D1386 → D1396 · D656 → D659 · D687 → D705 ·
  D629, D723 → D724 · D729, D1787 → D1841 · D948, D952 → D953 · D960, D961, D967 → D977 · D965 → D977 and D1300 ·
  D1137 → D1300 · D1095 → D1096 · D1367 → D1368 and D1369 · D1623 → D2263 · D1702 → D1708 · D2343 → D2346 —
  and four where the carrier was left as it was, judged already to state everything: D1123 → D1125 · D1560 → D1562 ·
  D1842 → D1843 · D1624 → D1628 (D1628 on the Screen design page; its row unchanged).
- 20 carrying rows had their bold rule sentence(s) rewritten (several now hold two to four sentences); each keeps its
  old sentence as background ("Its rule sentence until then: …"), and the leaving rows' plain-text points (words on
  screen, a look, readings kept as readings) were copied in unchanged ("From D<n>'s row, unchanged: …").
  Before: `before/decisions-full-inputs.md`; after: `decisions-full/inputs.md`.
- The Inputs page (`before/inputs-page.md`, `after/inputs-page.md`): 37 lines, citations only. Four other pages'
  lines drop or swap the leaving numbers: see `diff.patch`.
- Three kept rows whose mark named a ruling now leaving have the mark pointed at its carrier, the old number noted
  after the mark: D568 (How we work, D569 → D617), D1188 (Leave War, D1787 → D1841), D1304 (Inputs, D1384 → D1396).
- Kept live on purpose, still chained: D792 (← D1022, which a test holds whole — see `held-by-tests.md`); D897 (← D898,
  a spent permission); and seven whose later ruling sits on another page, left for that page's turn: D633, D655,
  D712, D795, D919, D1304, D1372.
- Also: D3454 recorded (his go), cited beside D3448 on one How we work line while live.
- All live full rows: `decisions-full/*.md`; other archived rows you may need: `other-archived-rows.md`.
  Search: `grep -h '^| D630 |' decisions-full/*.md`.

## What to check
1. **Nothing lost, each of the 41:** read the old row sentence by sentence. Every requirement it still made — each
   "if", "until", "still", "only", "never", exception, scope (phone / desktop / which calendar or tab, who), exact
   on-screen words — must be carried by a live ruling now (the carrier, or another live row you can name), or be truly
   spent (done, history, a one-off). Name any point carried by nothing.
2. **Nothing changed or added:** a new rule sentence must not say more than his rulings said, widen or narrow a scope,
   or turn a point a row marks as the agent's reading into his rule. Look hardest at: D630 now carrying all his picks
   from the first mock-ups (was it only about colours?); the design vet's five changes now under D1841, a ruling about
   where "+ Input" stands; D638's "three choices are enough" against the page's "exactly one"; D617's "under that
   pair"; D1096 now covering every printed date, not only the till date; D724's small print on the desktop list; the
   phone month and scrolling under D1396; D953's tick and its default; D977's cards, and whether D960's "the List, the
   editor's foot and the document viewer keep the full line" still matters; D1300's "+ Medical" place on phone and
   desktop; D2263's exception wording; D707's tall opened day.
3. **Rows with several bold sentences:** does each still read as his rule, in the right order, no "|", each under
   350 characters?
4. **The pages:** each changed line still cites only live rulings that carry what it says; no line lost a citation it
   needed; the other pages' swapped numbers (the scheduler page's list, the design page's two lines, the Leave War's
   two, How we work's "Next:" line) are right.
5. **The kept nine and the four A's:** keeping each is right, or could one leave safely; is each A truly complete?
   Only if you see a clear case.
6. **The three repointed marks and D3454's row:** true to what happened; D3454 states his rule only, its readings
   marked as readings.

A problem only in wording taste is not a finding. A finding names the ruling, the exact point, where it was in the old
row, why no live ruling carries it (or what changed), and the fix.

## Your report
Per carrier (its olds together): `VERDICT: nothing lost` / `VERDICT: loses or changes meaning`, then the findings;
then the pages, the kept and A cases, the marks and D3454; last line `Overall: <n> findings`.
