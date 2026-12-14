**Chat 376 · Round 3 — READY FOR INDEPENDENT REVIEW**

**R3 fixed.** I reproduced the desktop jump from 570 to 621 pixels before the fix. The same test now passes with no movement. Undo checks the changed cell’s position, because a desktop panel can sit beside that cell or cover it. The phone test also passes.

**P13 fixed.** All eight sign-in paths across the six adapted probes now wait for the signed-in week. No expectations or app sign-in behaviour changed.

### Checks

All run from `raptor-port/`.

| Check | Result |
|---|---|
| `npm run build` | PASS |
| `node scripts/ci/probes-gate.mjs --port 4376` | PASS — 6 probes, 4 performance checks, 148 seconds |
| Requested Playwright filter, port 4376 | PASS — 10 passed, 2 device-specific skips |
| `npx tsc -b` | PASS |
| `npm run lint:changed` | PASS — no new findings |
| `git diff --check` | PASS |

**Unit tests — 118 passed across four files**

- `src/leavewar/undoland.test.ts`
- `src/state/undo-wire.test.ts`
- `src/leavewar/ui/matrix.test.tsx`
- `src/leavewar/ui/daypanel.test.tsx`

**Open items:** Independent review and the host’s follow-up walk remain. No requested check is outstanding.

Nine files changed locally. Nothing committed or pushed. Records, documentation and the host’s lock remain untouched.

Readings: None new.  
Rulings: None this round.