The host found the cause of `R2 M7 guard lets the booking tests run` (it fails outside the sandbox too, 77 of 78): the
guard's `launches()` in `.claude/hooks/push-guard.mjs` blanks only '…' and "…" strings before looking for `.launch(`,
not template literals. Your FB3 test's child script is a template literal containing `const a = await
chromium.launch()`, so the guard now reads `pc-fixes.test.mjs` as a file that opens a browser and refuses the
combined test command. The guard is not to be touched (his D4223).

Fix only the test: in FB3's child script, write that call so it does not match `.launch(` — for example
`const a = await chromium['launch']()` — with a one-line comment above the test saying why (the guard reads this file
for browser launches). Change nothing else. Then run, from `raptor-port/`: `node --test ../.claude/hooks/push-guard.test.mjs`
(must be 78 of 78) and `node --test --test-name-pattern="^FB" scripts/pc-fixes.test.mjs` (all FB tests pass). Report
in your final message, as before.
**Status: READY FOR INDEPENDENT REVIEW — chat 454.**

Changed only FB3’s stand-in launch call to `chromium['launch']()` and added the requested explanatory comment. The guard and all assertions remain untouched.

**Checks** — from `raptor-port/`

| Command | Result |
|---|---|
| `node --test ../.claude/hooks/push-guard.test.mjs` | PASS 78/78, including R2 M7 |
| `node --test --test-name-pattern="^FB" scripts/pc-fixes.test.mjs` | PASS 8/8 |
| `git diff --check` | PASS |

**Still owed:** Host review and outside-sandbox verification of the full test files.

No commit, push or handoff.

**Rulings:** none this session.  
**Readings:** none open.