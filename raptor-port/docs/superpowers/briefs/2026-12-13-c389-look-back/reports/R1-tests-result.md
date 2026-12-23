**All eight tests FAILED for the reasons reported.** All eight passed the separate TypeScript check.

Each file is in `raptor-port/src/lookback/` and was run individually.

| Finding | Test file | Result | Failure line | Claimed reason? |
|---|---|---|---|---|
| 1 | `R1-1.test.ts` | FAILED | `expected [] to deeply equal [ 'oil' ]` | **Yes.** Declaring or revoking the holiday produces no pending amendment. |
| 2 | `R1-2.test.ts` | FAILED | `Yes answers saved in [142, 149]: expected [ 1, +0 ] to deeply equal [ +0, 2 ]` | **Yes.** Save answers 142’s question and leaves both 149 questions unanswered. |
| 3 | `R1-3.test.ts` | FAILED | `expected [ 2, 1, 1 ] to deeply equal [ 2, +0, +0 ]` | **Yes.** The grant restores awards on and after deletion. Redo does too. |
| 4 | `R1-4.test.ts` | FAILED | `CX — credit after tapping SPARE: expected 'none' to be 'HO'` | **Yes.** The cancelled puck switches off the active half-day credit. |
| 5 | `R1-5.test.ts` | FAILED | `last weekend in All days: expected [] to deeply equal [ '2028-02-05', '2028-02-06' ]` | **Yes.** Both weekend answers and credits disappear. OIL taken also misses Monday. |
| 6 | `R1-6.test.ts` | FAILED | `new dates still unanswered after Yes to all: expected [ '2026-07-18' ] to deeply equal []` | **Yes.** All three new days are filed, but Saturday remains unanswered. |
| 7 | `R1-7.test.ts` | FAILED | `Saturday Yes after Sunday No: expected undefined to be 0.5` | **Yes.** Both the input window and calendar move lose Saturday’s answer. |
| 8 | `R1-8.test.ts` | FAILED | `Received: "Thursday 16 Jul: Ranger and Fable’s Duty 1 has no OIL answer, so nobody on it earns OIL"` | **Yes.** Publication actually credited half a day. The message also fails when both people earn. |

### Not tested

- **9** — Already recognised under D2948, so excluded as requested.
- The three unnumbered leads were outside the numbered findings.

Finding 8 was already in the backlog, but the supplied report did not mark it as already filed, so I tested it.

**Changes:** Eight new test files only. No app changes, commit or push.

**Walk:** None. Unit tests only, with no browser or server started.

**Rulings:** None this session.