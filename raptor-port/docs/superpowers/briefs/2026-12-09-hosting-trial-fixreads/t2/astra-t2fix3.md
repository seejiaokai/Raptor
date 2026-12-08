GPT-6 Astra

1. High — Recovery can leave start-up waiting forever.
Steps: make the screen notification throw, then make console.warn throw. On a listed answer, start-up remains unresolved with a session present; on timeout, it remains unresolved after the timer has gone. Both reproduced in memory.
Cause: signin.ts, faulted (line 114), logs outside protection before clearing the session or releasing start-up. The rejection handler also logs unprotected.
Fix: check the attempt first, protect logging, and guarantee cleanup and release despite logging failure.
Test: make notification and logging throw on each exit; require resolved start-up, no session, noanswer, and no uncaught error. Existing tests replace logging with a harmless function.

2. Medium — The import guard misses supported routes into the protected code.
Steps: add and use an import from '/src/powerapps/identity-key.ts' in an existing bundled JavaScript file. The guard ignores it.
Cause: sdk.test.ts, fileOf (line 98), discards every non-relative path. The actual helper returned null for this spelling while resolving its relative equivalent. The previous guard caught both. scan also records no dependency for new Worker(new URL(..., import.meta.url)).
Fix: use Vite’s configured resolution and include worker dependencies.
Test: preserve the permitted start-up import, then separately inject a root-absolute import and a worker targeting a protected file; both must fail the guard. The worker route still needs build verification.

3. Medium — Recovery loses the page a failed-download Retry should reopen.
Steps: begin with a fresh Tracker reopen note, receive a listed answer, make notification throw once, then Retry successfully. The app opens View schedule instead of Tracker. Reproduced using the actual sign-in and reopen helpers.
Cause: signin.ts, makeSession (line 146), consumes the note before notification succeeds; faulted resets the page without restoring it.
Fix: retain the note until the outcome succeeds, preserving its original expiry and same-page protection.
Test: combine a fresh Tracker note with one notification failure; require the note to survive, then successful Retry to open Tracker. Current fault tests contain no reopen note.

4. Low — An exclusion wrongly fails the import guard.
Steps: scan import.meta.glob(['./ui/*.ts', '!./powerapps/**']). It selects only UI files, yet the guard rejects it.
Cause: sdk.test.ts, globTouchesPa (line 110), removes “!” and treats the exclusion as an inclusion.
Fix: evaluate inclusions and exclusions together.
Test: this pattern must pass; a positive Power Apps inclusion must fail.

Checked and found sound: ordinary account/session gates; notification-before-release ordering when logging works; recovery despite repeated notification failure; true-versus-false branch detection; the corrected late-answer test; Retry’s timer, repeated presses, save completion mid-round, and subsequent reload.

Could not check: dependencies are absent, so no Vitest, real builds, browser/player or iPhone checks ran. Normal-build byte identity and complete guard timing remain unverified. Runtime reproductions used unchanged source with controlled dependencies in memory.

Tidiness note, filed here, not fixed: an older save-wait test still says the press “does nothing,” although it now shows busy feedback. No files changed.

Rulings: none.