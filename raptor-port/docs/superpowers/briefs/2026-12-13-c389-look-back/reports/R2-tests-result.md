**All 11 findings reproduced.** Each test failed for the reason claimed. Both publication faults were confirmed through actual publishing commands.

All files are in `raptor-port/src/lookback/`. Each was run individually with Vitest.

| # | Test file | Result | Failure evidence | Claimed reason? |
|---|---|---|---|---|
| 1 | `R2-1.test.ts` | FAILED | `expected '2026-07-15#1' to be '2026-07-15#0'` | Yes. AL1 published with the unsigned revised remark, even after reopening the week. |
| 2 | `R2-2.test.ts` | FAILED | `149 published with a View-only approver: expected true to be false` | Yes. Losing Plan left the approval valid. |
| 3 | `R2-3.test.ts` | FAILED | `expected [] to have a length of 3 but got +0` | Yes. Info only, the red box and reordering all succeeded without history entries. |
| 4 | `R2-4.test.ts` | FAILED | `Nomad · Team meeting → taken out` | Yes. SODB was omitted and the destination pointed back to the meeting, including after Undo and Redo. |
| 5 | `R2-5.test.ts` | FAILED | `expected 'Hunter at 15/7 10:00' to be 'Saber at 15/7 09:00'` | Yes. The first addition was credited to the second admin. |
| 6 | `R2-6.test.ts` | FAILED | `expected 'Hunter at 15/7 10:15' to be 'Saber at 15/7 09:00'` | Yes. The following Wednesday’s editor received credit for the first Wednesday’s note. |
| 7 | `R2-7.test.ts` | FAILED | `pending after deselection: expected 1 to be +0` | Yes. The empty selection remained pending. Reverting a signed selection also failed to restore the four names. |
| 8 | `R2-8.test.ts` | FAILED | `AL1 changes for deleting Alpha: expected 2 to be 1` | Yes. Beta was treated as a replacement for Alpha, alongside a separate removal. |
| 9 | `R2-9.test.ts` | FAILED | `Received: "A blank brief — its suggested lead"` | Yes. A completely empty line attracted a pending change despite having no suggested time. |
| 10 | `R2-10.test.ts` | FAILED | `moved from Programme · SODB to Programme · SODB` | Yes. Two distinct saved actions 900 milliseconds apart became one invented move. |
| 11 | `R2-11.test.ts` | FAILED | `expected '1 traffic → 1 traffic' to be 'West corridor → East corridor'` | Yes. The pending list displayed counts instead of the changed words. |

**Findings not tested:** None of the numbered findings. The three unnumbered, unsettled leads were outside the requested scope. The tests cover the reported faults, without exhaustively repeating every suggested follow-up variation.

**Checks:** 11 failed, 0 passed. The targeted TypeScript check passed. Only the 11 new R2 test files were created. No app files changed.

**Walk:** None. No browser or server started, as requested.

**Rulings:** None added or changed.