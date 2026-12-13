## Chat 389 — R6 reproduction results

**7 tests written. All 7 FAILED for the reasons reported.** Each ran individually using Vitest. Only the seven new test files were created.

All files are under `raptor-port/src/lookback/`.

| # | Test file | Result | Failure line | Claimed reason? |
|---|---|---|---|---|
| 1 | `R6-1.test.ts` | **FAILED** | `Delete, return — available pilots in 142 on 15 July: expected 28 to be 29` | **Yes.** Archive and Delete both removed the historical row and reduced past manpower by one. |
| 2 | `R6-2.test.ts` | **FAILED** | `immediate Delete in u142 — pending bids: expected 1 to be +0` | **Yes.** Both deletion routes retained the former squadron’s future bid and OIL award. Approvals remained inflated. |
| 3 | `R6-3.test.ts` | **FAILED** | `overseas held — available pilots: expected 4 to be 5` | **Yes.** Both held posting outcomes reduced manpower and excluded the admin from ALL AVAIL while sign-in remained active. |
| 4 | `R6-4.test.ts` | **FAILED** | `ordinary pilot on 2026-07-16 — CUR CK: expected true to be false` | **Yes.** Ordinary, restored and SANS pilots appeared in crew, availability and signing choices before joining. |
| 5 | `R6-5.test.ts` | **FAILED** | `16 July draft — View vs admin: expected 6 to be 5` | **Yes.** The viewer counted the future arrival. The issued crowd remained correct. |
| 6 | `R6-6.test.ts` | **FAILED** | `LL accepted on 17 July while away: expected true to be false` | **Yes.** Individual bids, ranges and moves all accepted dates inside the posting gap. |
| 7 | `R6-7.test.ts` | **FAILED** | `u142 after move — pilots committed to fly: expected '1' to be '0'` | **Yes.** The explanation counted the moved pilot and WSO. The calculated shortage remained correct. |

### Findings not tested

None of the seven numbered findings were omitted. Finding 4’s wider issue was already filed, but its additional ordinary-pilot and signing claims were tested. The separate deferred leads were excluded.

### Additional checks

- Finding 1 used two pilots to exercise both routes, giving 29 → 28 instead of the report’s 28 → 27.
- Finding 2 also exposed missing removal history in 149 for scheduled Delete.
- All seven files passed TypeScript checking.
- No app files changed. No browser or server started.

**Walk:** Not performed, as requested.  
**Rulings:** None this session.

