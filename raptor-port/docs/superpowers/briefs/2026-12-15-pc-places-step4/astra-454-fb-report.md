**Status: BLOCKED — chat 454.** All three fixes are implemented. All eight new tests pass. I stopped when an existing guard test failed, as instructed.

**Changes**
- `pc-record.mjs` keeps reserved ports while a live booking names them and allows release after a booking expires.
- `pc-browser.mjs` protects ports 4600–4649 during direct launches. A chat using a port it did not reserve is now refused, as agreed.
- `pc-fixes.test.mjs` adds eight tests. Two simultaneous-launch cases needed an immediate booking helper to preserve the reader’s launch order. All original assertions remain intact.

**Checks** — from `D:\raptor-work\chats\Raptor\happy-hertz-e6b5ee\raptor-port`

| Command | Result |
|---|---|
| `node --test --test-name-pattern="^FB" scripts/pc-fixes.test.mjs` | Before fixes, four expected failures and four passes |
| `node --test scripts/pc-fixes.test.mjs` | FAIL — 313/317, all eight new cases passed |
| `node --test ../.claude/hooks/push-guard.test.mjs` | FAIL — 77/78 |
| `npx vitest run src/testing/pc-record.test.ts` | NOT RUN — stop rule |
| `git diff --check` | PASS |

The four booking failures match the known sandbox cases — P3 C11, P6 F2, P6 F3b and READ 2. Full output is in `C:\Users\User\AppData\Local\Temp\pc-fixes-454-1797442037087.txt`.

**Unexpected guard failure — R2 M7, “guard lets the booking tests run”**

```text
Expected: null
Actual: LOCK GUARD ([PUSH-LOCK-GUARD], D976):
refused — a full check run needs the PC lock.
```

The guard refused the combined booking and guard test command. I left it untouched. The cause remains unverified.

**Still owed:** Host investigation of R2 M7, outside-sandbox reruns, the final unit check, and the host’s review of the changes.

No existing test was changed. No commit, push, handoff or walk.

**Rulings:** none this session.  
**Readings:** none open.