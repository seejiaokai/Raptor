**Chat 454 — READY FOR INDEPENDENT REVIEW**

All three pieces built on `claude/pc-places-book-391`. No commit or push. No handoff or document edits by me.

### Changes

- **A** — Errors during browser shutdown now fail the walk. The final disconnect can report errors before exit.
- **B** — An adopted preview port stays protected until the walk ends, including against forced release. Brief read failures are retried.
- **C** — The lock is moved aside before cleanup. A failed cleanup can no longer leave an ownerless lock blocking other walks. No unrelated test changed outcome between B and C, so C stays.

Only the five authorised script files changed by me. The planner’s adopted tests match word for word. The guard is untouched.

### Checks

All commands ran from `D:\raptor-work\chats\Raptor\happy-hertz-e6b5ee\raptor-port`.

| Command | A | B | C |
|---|---:|---:|---:|
| `node --test scripts/pc-fixes.test.mjs` | FAIL 299/304 | FAIL 304/308 | FAIL 305/309 |
| `node --test ../.claude/hooks/push-guard.test.mjs` | PASS 78/78 | PASS 78/78 | PASS 78/78 |
| `npx.cmd vitest run src/testing/gatelock-expect.test.ts` | NOT RUN¹ | PASS 41/41 | PASS 41/41 |
| `npx.cmd vitest run src/testing/gatelock-beat.test.ts` | PASS 9/9 | PASS 9/9 | PASS 9/9 |
| `npx.cmd vitest run src/testing/pc-record.test.ts` | PASS 29/29 | PASS 29/29 | PASS 29/29 |
| `git diff --check -- scripts` | PASS | PASS | PASS |

¹ Stopped after five minutes waiting behind another chat’s heavy check. Both later runs passed.

**Test-first evidence** — A had eight expected failures and one expected clean pass. B had four expected failures. C’s new test failed as expected. All fourteen new tests passed after implementation.

### Remaining failures

My unchanged baseline was 291/295. The final four failures were identical to that baseline and passed in the host’s supplied run.

- **P3 C11 without the preload** — The sandbox automatically loads the browser helper, returning all twelve places when the test expects ten free.
- **P6 F2** — The command took 3,035 ms to stop, exceeding its two-second limit.
- **P6 F3b** — The interrupted command completed anyway.
- **READ 2** — The command survived the interrupt.

The last three match the sandbox’s known process-stopping restriction.

A also encountered **F H1**. Windows refused a rename of the temporary writer folder. The host’s baseline encountered a removal refusal on that same folder. It passed alone and in B and C. I made no change for it.

### Still owed

The host’s outside-sandbox rerun, planner checks of A and B, fresh blind Astra read of B under D4224, GitHub’s full run and the authorised PC check under D4081.

**Readings:** None newly introduced.  
**Rulings:** None this session.