**Chat 389 — R4. All five tests FAILED for the reported reasons.**

All files are under `raptor-port/src/lookback/`.

| Finding | Test file | Result | Failure line | Matches finding? |
|---|---|---|---|---|
| 1 | `R4-1.test.ts` | FAILED | `149 plan after Undo on 142: expected null to be 'admin'` | Yes. Undo and Redo crossed squadrons for Plan, View and Suspend. |
| 2 | `R4-2.test.ts` | FAILED | `enabled home admins of 149 after reload: expected +0 to be 1` | Yes. Both suspensions succeeded and both bell lines were saved. |
| 3 | `R4-3.test.ts` | FAILED | `Osprey enabled after saving the open row and reloading: expected true to be false` | Yes. The mail changed, the suspension was reversed and no warning appeared. The unrelated first-save case also failed. |
| 4 | `R4-4.test.ts` | FAILED | `people saved for one request: expected [ 'Nova', 'Wren' ] to deeply equal [ 'Nova' ]` | Yes. Two people, accounts, home records and postings were saved. Reload retained one usable sign-in. |
| 6 | `R4-6.test.ts` | FAILED | `add — Nova’s “Made an admin” bell line: expected [] to deeply equal [ 'Kestrel' ]` | Yes. Both creation routes omitted the notification. |

**Not tested**

- **5** — Already recognised in the report and confirmed on the backlog.
- The three unnumbered leads were outside the requested scope.

Each test ran individually. The simultaneous-change cases used independently loaded copies sharing browser storage in memory. No real browser or server was started.

Only the five test files were created. No app changes, commits or pushes.

Rulings: none this session.