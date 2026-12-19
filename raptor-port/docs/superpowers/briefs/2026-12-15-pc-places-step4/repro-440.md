# [PC-PLACES] step 4 — the two blind reads' findings, reproduced by the host (chat 440, 16 Dec 26)

**What was run.** Each reader's own test, word for word (Astra's §2, Fable's per finding), appended to a scratch copy of
`raptor-port/scripts/pc-fixes.test.mjs` (and of `.claude/hooks/push-guard.test.mjs` for the guard), on the branch head
`6ee295ac61` (`main` brought in; the code under test unchanged since `5f9796376`, the copy both readers read). Windows,
Node 24.21.0, his PC, disposable lock, record and history paths (each test's own `fixture`). The scratch copies were
deleted after the run; the appended tests are kept beside this sheet: `repro-440-pc-fixes-append.mjs.txt`,
`repro-440-guard-append.mjs.txt`. Command: `node --test --test-name-pattern="^(Blind|READ) " <scratch file>`.

**Result: 15 of 15 tests fail today, each for the reason its reader gave** (no test failed on its own harness). That
proves each code path is real; it says nothing on how often it happens in use — that is the planner's judgement under
his D4184.

| Finding | Test | Fails with (the host read each message) | Proves |
|---|---|---|---|
| Astra 1 (critical) | Blind 1 | "the live lock disappeared" — `hidden` true | a stale breaker's rename moves a live replacement lock away for an instant (the test injects B's whole take inside A's rename) |
| Astra 5 (critical) | Blind 5 | `stopped` 0, expected 1, at confirmation + 14 min | with a 59.999 s handover, shutdown has not started at 14 min |
| Astra 5b | Blind 5b | `stopped` 0, expected 1 | a renewal callback running at 14 min revives an overdue grant |
| Astra 6 (critical) | Blind 6 phase 1 and 2 | the owner has no `child-pid: starting` line before either build spawn | the runner's own heavy build is unregistered in the lock |
| Astra 8 (critical) | Blind 8 | "heavy work started beside the install" | 15 missed refreshes (writer held) drop a live install's light ticket; the drain proceeds |
| Astra 2 (high) | Blind 2 | `START` printed twice, then exit 130 | Ctrl-C during the first gate of `run` lets the next gate start |
| Astra 4 (high) | Blind 4 | exit status 0, expected 1; the error printed | a crash during `await finishWalk(0)` exits 0 (and the test asserts no pass recorded after) |
| Astra 7 (medium) | Blind 7 | throws "Use one reserved preview port for the group." | a preload (direct) browser is refused by its own group opened on a reserved port |
| Astra 3 / Fable 5 (medium / low) | Blind 3, READ 4 | the bare `RAPTOR_GATE_HOLDER=<pid>` and the `export … ; node --import …pc-browser.mjs …` forms are not refused | the guard misses standalone, `export`, `env` (and per Astra, PowerShell standalone) holder assignments |
| Astra 9 / Fable 8 (medium / low) | Blind 9 | stdout `gatelock: released (the command exited 0)` with the lock still present | `exec` announces a release `releaseIfMine` refused |
| Fable 1 (high, his to decide) | READ 1 | `{"answer":"UNCOUNTED","places":1}` after about 3.7 s | a writer held about 4 s sends a walk off uncounted |
| Fable 2 (medium) | READ 2 | "gatelock: the command did not stop; keeping the lock" though the command was dead | a tree kill over about half a second makes an interrupted `exec` keep the lock of a dead command |
| Fable 4 (low) | READ 3 | the refused unit file's ticket still in `light` | a light job refused for a late booking leaves its ticket |

**Not reproduced as faults (by their nature):** Fable 3 (a build waits behind a walk while a heavy run drains) is a
design question for him, pinned today by `D4020 old lock closes admission first…` and `P4 D1 row 5`; Fable 6 (an own
stuck writer entry blocks exit release) was given no test; Fable 7 and Astra §3 are missing promised tests, not faults
(Fable's 7 row "should pass today"). The planner judges these too.

**Fable 6, proved by chat 444 (16 Dec 26), the rewrite's piece 7 step 1.** The test, `FABLE6 an own stuck writer entry
blocks the release at exit`, is kept beside this sheet (`repro-444-fable6-append.mjs.txt`), appended to a scratch copy of
`pc-fixes.test.mjs` on the branch head `abcdf0dbea` (code under test unchanged since `5f9796376`) and run alone, then the
scratch copy deleted; not kept in the suite. A child walk opens and closes one stand-in browser, then every delete inside
the writer area is refused (EPERM) until exit, one ordinary record write is made (it publishes, its entry's removal is
left to a timer), and it calls `process.exit(0)`. **Result: fails today as claimed** — the child exits 0, prints "Could
not return place: PC record busy", the place is still held straight after (11 free of 12, expected 12), and it is free
once the fake clock moves 16 minutes on. So Fable 6 stands as accepted, rare-list item 6, under his D4187 (a delay,
never an overlap).
