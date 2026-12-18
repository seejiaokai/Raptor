# Fix round 2 — unit findings (Opus F4, Astra 8), scratch copy D:/raptor-work/a279/s5

## Opus F4 — src/ui/insights-mix.test.tsx, "D513 — the flying list is ordered most sorties first, a tie by callsign"
- Reproduced: YES. Break src/engine/insights.ts flyers sort `flyerName(a.id).localeCompare(flyerName(b.id))` → `String(a.id).localeCompare(String(b.id))`; `npx vitest run src/ui/insights-mix.test.tsx -t "a tie by callsign"` → Tests 1 passed.
- Changed: the four flyers destructured as `[echo,bravo,zulu,yankee]` (was `[zulu,yankee,echo,bravo]`), so the tied pair is the first two written (Echo first) and Echo's id sorts before Bravo's; added guard `expect(String(echo).localeCompare(String(bravo)),"guard: Echo's id sorts before Bravo's, against their callsigns").toBeLessThan(0)`; comment says why. Formations, counts and both expectations unchanged. Title unchanged. Chose this over adding new PEOPLE entries: no new person shape to fake, and the guard makes the id-order premise explicit rather than silent.
- Proof: id-tie break → FAILS at "the tie at 2 ordered by callsign, Bravo before Echo" (got Zulu, Echo, Bravo, Yankee). Written-order break (tie-break removed, `b.n-a.n` only) → FAILS at the same assertion. Restored (tar) → passes.

## Astra 8 — src/state/msq-b5-role-undo.test.ts, "D521 D522 — blue/red tracking is each squadron's own …"
- Reproduced: YES. Break src/engine/weeks-data.ts u149 return `seedRids(week149Days(),v,'r9s')` → `seedRids(JSON.parse(WEEK1_DAYS_SNAP),v,'r9s')` (142's seed week shown as 149's); `-t "D521 D522"` → Tests 1 passed.
- Changed: added after the existing guards (none loosened): `homeOn` from ../state/units, `expect(off149.flyers.every((p:any)=>homeOn(p.id,'2026-07-13')==='u149'),"guard: 149's week in view holds only 149's own flyers").toBe(true)`. No callsign named. Title unchanged.
- Proof: same break → FAILS at "guard: 149's week in view holds only 149's own flyers" (expected false to be true). Restored (tar) → passes.

## Close
- Both files whole: 2 files, 13 tests passed.
- tar -df vs base2.tar: only test files differ (mine two, plus other fixers' test files in the shared copy); insights.ts and weeks-data.ts restored.
