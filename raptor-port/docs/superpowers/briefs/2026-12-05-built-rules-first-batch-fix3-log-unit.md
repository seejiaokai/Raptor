# Fix round 3 — log (scratch copy D:/raptor-work/a279/s5)

## Finding: the D513 tie case holds only a tied PAIR — a reversing tie-break passes

**Reproduced — yes.** Break script `scratchpad/fix3-break.mjs` (replaces the sort at src/engine/insights.ts line 69).
- `iddesc` (`String(b.id).localeCompare(String(a.id))`) on the old case: 1 passed | 10 skipped. Reproduced.
- `revwritten` (`.reverse().sort((a,b)=>b.n-a.n)` — last written first) on the old case: 1 passed. Reproduced.
App file restored after each (tar from base2.tar; sort line found once again).

**Changed** — src/ui/insights-mix.test.tsx, case "D513 — the flying list is ordered most sorties first, a tie by callsign"
(title unchanged). flyers(5); the first three sorted by `String(id).localeCompare` become Echo, Bravo, Charlie in
ascending id order; the other two Zulu, Yankee. Formations rewritten whole: first appearances Echo, Bravo, Charlie, Zulu,
Yankee, then Echo, Bravo, Charlie, Zulu, Zulu (Zulu 3, each tied 2, Yankee 1). Guards: ids strictly ascending; callsigns
set as intended. Assertions: counts `['3','2','2','2','1']` ('most sorties first'); names
`['Zulu','Bravo','Charlie','Echo','Yankee']` ('the tie at 2 ordered by callsign, Bravo, Charlie, Echo'). afterEach kept.

**Proof** (`scratchpad/fix3-run.sh`, output `scratchpad/fix3-run.out`):
- untouched app: 1 passed.
- (1) idasc: fails at the tie assertion (line 113) — list Zulu, Echo, Bravo, Charlie, Yankee.
- (2) iddesc: fails at line 113 — Zulu, Charlie, Bravo, Echo, Yankee.
- (3) none (`.sort((a,b)=>b.n-a.n)`, written order kept): fails at line 113 — Zulu, Echo, Bravo, Charlie, Yankee.
- (4) revwritten (`.reverse().sort((a,b)=>b.n-a.n)`): fails at line 113 — Zulu, Charlie, Bravo, Echo, Yankee.
  (vitest truncates after three names; the first three shown match these orders, the rest derived from the counts.)
- Restored: whole file 11 passed (11).
- `tar -df ../base2.tar`: only test files differ.

Left open: none.
