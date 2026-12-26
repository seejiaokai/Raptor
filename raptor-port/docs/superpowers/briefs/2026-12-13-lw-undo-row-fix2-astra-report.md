## Chat 376 — Round 2

**Status: BLOCKED — browser checks only.**

R1, R2 and R4 are fixed. All 327 focused tests passed. Type checking, the production build and lint passed.

### Changes by file

| File | Change |
|---|---|
| `src/state/undo-wire.ts` | Recurring weekday rules leave the grid and period alone. Balances and Approvals keep their period. Undo protects unfinished forms. Restored the dated explanations for approved leave. |
| `src/leavewar/sync.ts` | Exposed which Leave War page is showing to Undo. |
| `src/leavewar/ui/cellring.ts` | Extra room below the grid is added only when the day panel counts as its bottom edge. |
| `src/leavewar/undoland.test.ts` | Added the weekday, period and extra-room regression cases. |
| `src/ui/msq-guard-discard-warswitch.test.tsx` | Tested all 14 counted form cases and corrected the register to name both period switches. |
| `e2e/leavewar.spec.ts` | Added R3’s desktop drag test, awaiting execution. |

### Failures reproduced before fixing

| Finding | Before | After |
|---|---|---|
| R1 — recurring weekday rule | Both cases failed | Passed |
| R2 — Balances and Approvals | Both cases failed | Passed |
| R4 — unfinished forms | 13 cases failed. Selected days already asked correctly. | All 14 passed |
| R4 — period-switch register | Expected one call, found two | Passed |
| Extra grid room | Added 16 unwanted pixels | Passed |

**R4 decision.** Undo now keeps the current period when unfinished work would remain open. The Required panel had retained its figures over the wrong year. The bid and day-list editors lost their contents when the step was exercised directly. Selected days retains its existing Discard question.

### Checks

Run from `raptor-port/`.

- `npx vitest run src/leavewar/undoland.test.ts src/state/undo-wire.test.ts src/ui/boardland.test.ts` — **133 passed**
- Same three files plus `src/leavewar/sync.test.ts`, `src/leavewar/sync.wire.test.ts`, `src/leavewar/ui/inview.test.ts` and `src/ui/msq-guard-discard-undo-war.test.tsx` — **179 passed**
- `npx vitest run src/ui/msq-guard-discard-warswitch.test.tsx src/ui/msq-guard-rollcall.test.ts` — **148 passed**
- `npx tsc -b` — **PASS**
- `npm run build` — **PASS**
- `npm run lint:changed` — **PASS**, using a temporary npm cache
- `git diff --check` — **PASS**

### Outstanding

Windows denied creation of the required shared checks lock at `C:\Users\User\.raptor-gates-lock`. Every attempted locked browser command stopped before launching. I did not bypass it.

- **R3 — NOT RUN.** Desktop overlap behaviour remains unchanged pending proof.
- **P13 — NOT RUN.** The diagnostic is prepared at `%TEMP%\raptor376r2\diagnose.cjs`. The cause remains unconfirmed and the probe is unchanged.
- **Round 1 browser tests and full probes gate — NOT RUN.**
- **Multiple days’ classes** still land on the earliest changed day. Checking whether another changed day is visible requires the grid’s own measurements, beyond the requested small change in the same function.

The host still owes the browser checks, re-walk and independent reads.

Branch `claude/msq-s1-guard-340` has six modified files. Nothing committed, pushed or recorded.

**Readings:** None outstanding from the completed fixes.  
**Rulings:** None new.