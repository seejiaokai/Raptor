**All five findings reproduced.** Each test was run individually and failed for the reported reason. Only the five new test files were created, under `raptor-port/src/lookback/`.

| Finding | Test file | Result | Failure evidence | Claimed reason? |
|---|---|---|---|---|
| 1 | `R7-1.test.ts` | **FAILED** | `member deletion for everyone succeeded: expected true to be false` | **Yes.** The filer could delete the entire Meeting after the scheduler added him. |
| 2 | `R7-2.test.ts` | **FAILED** | `LATE visible after the filer removes another person: expected false to be true` | **Yes.** LATE remained hidden and the change date remained unchanged. |
| 3 | `R7-3.test.ts` | **FAILED** | `username after the document saved: expected '' to be 'ad9'` | **Yes.** Both the username and saved message disappeared after the simulated reload. |
| 4 | `R7-4.test.ts` | **FAILED** | `hunter with a different non-empty password: expected 'bad' to be 'ok'` | **Yes.** Hunter, Kestrel and Osprey all rejected different non-empty passwords. |
| 5 | `R7-5.test.ts` | **FAILED** | `SXO · drag to move · used by the VIEW AS filter, and who is appointed a scheduler automatically` | **Yes.** Both explanations contain the obsolete claims. Ticking SXO left Scheduler unchanged. |

The five tests also passed type checking. No browser or server was started. No app files were changed.

**Not tested:** The overseas posting lead. It was explicitly classified as unresolved, and the owner's rule does not establish the expected outcome following the intervening master-admin appointment.

**Rulings:** None this session.