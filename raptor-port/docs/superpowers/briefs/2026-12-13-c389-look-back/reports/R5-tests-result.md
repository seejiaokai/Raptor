**Chat 389 — R5. Both findings reproduced.** Each test ran separately and failed for the claimed reason.

### 4. Undo changes the count of edited boxes — FAILED

[raptor-port/src/lookback/R5-4.test.ts](raptor-port/src/lookback/R5-4.test.ts)

`AssertionError: Undo, both boxes edited: expected 1 to be 2`

**Claim confirmed — Yes.** Undo reduced the count to one and allowed the squadron switch without asking. The reverse case also reproduced, as did another admin’s update. Redo restored the correct count.

### 5. A withdrawn bell line can still complete its earlier tap — FAILED

[raptor-port/src/lookback/R5-5.test.ts](raptor-port/src/lookback/R5-5.test.ts)

`AssertionError: Discard after withdrawal: expected 'u142' to be 'u149'`

**Claim confirmed — Yes.** The notification was withdrawn and the input still existed. Discard nevertheless opened 142’s Inputs and lost the report. Both Tracker answers also reproduced the fault.

The test used a real edit and Undo, simulating delivery of their results between admins. Live delivery between separate sessions remains unverified.

### Findings not tested

- **1, 2, 7** — Deferred under D2636.
- **3, 6, 8** — Already filed.

Only the two requested test files were created. No app files changed. No browser or server started.

**Rulings:** None this session.