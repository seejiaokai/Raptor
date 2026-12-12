**Chat 376 · Round 4 — READY FOR INDEPENDENT REVIEW**

### L1 — Undo and Redo

Confirmed that bids and holidays can be undone and restored correctly while their year is off screen.

Both places that switch periods now share the same protection. Typed work stays on its original year, and Balances and Approvals stay where they are. No new discard question was needed.

Updated the guard’s explanation and removed the unused re-export.

| Regression test | Before | After |
|---|---|---|
| January bid with July Required open | Failed | Passed |
| January holiday with July Required open | Failed | Passed |
| January bid while reading Balances | Failed | Passed |
| January bid while reading Approvals | Failed | Passed |

### F4 — Speed check

With sign-in delayed by 2.1 seconds, the old check timed a hidden week. The corrected check waited for sign-in and opened Edit Schedule visibly.

### Checks

All run from `raptor-port/`.

| Check | Result |
|---|---|
| `npx tsc -b` | Passed |
| `npm run lint:changed` | Passed, no new findings |
| `npm run build` | Passed |
| `node scripts/ci/probes-gate.mjs --port 4376` | Passed, all six probes and four speed checks |
| Requested Playwright run on port 4376 | 10 passed, two expected device-specific skips |
| Unit tests | **258 passed across six files** |
| `git diff --check` | Passed |

Every unit test file run:

```text
src/ui/msq-guard-discard-warswitch.test.tsx
src/ui/msq-guard-rollcall.test.ts
src/ui/msq-guard-discard-undo-war.test.tsx
src/leavewar/undoland.test.ts
src/state/undo-wire.test.ts
src/leavewar/sync.test.ts
```

The browser run needed its own preview stopped after its workers finished. Playwright then returned success.

**Open items:** Both parked questions remain untouched. Independent reads and the host’s re-walk remain due.

Four files changed on `claude/msq-s1-guard-340`. Nothing committed or pushed. No records, documentation or checks lock touched.

**Rulings:** None this session.