GPT-6 Astra

1. Medium — A fault in the final repaint leaves sign-in marked successful.

Steps: supply a listed account, then make the final notify call throw once.

What goes wrong: the start-up promise resolves while the session still exists. Cleanup subsequently removes the session, but the state remains “in”. Retry therefore reloads instead of asking Microsoft again. I reproduced these observations using the current source with dependencies replaced in memory. A visible app flash was not established.

Cause: raptor-port/src/powerapps/signin.ts, leave (lines 88–95), resolves waiting callers before notify. answerFaulted (lines 147–151) changes the outcome only while state is “waiting”; leave has already changed it to “in”.

Fix: complete notification and fault handling before releasing waiting callers. A caught fault for the current attempt must clear the session and finish as “noanswer”.

Test: make notify throw after session creation; require the first caller’s completion to observe “noanswer” and no session. Press Retry and require another ask, with no reload. This fails today. The existing fault test throws earlier, before leave, so misses this case.

2. Medium — The new import guard misses imports through another file.

Steps: add powerapps/bridge.ts exporting paState from './signin'; import and use it from './powerapps/bridge' in main.tsx.

What goes wrong: the guard passes although shared code now reaches sign-in code. Its claimed protection of the normal build is incomplete.

Cause: raptor-port/src/powerapps/sdk.test.ts, third test (lines 38–49), matches four literal path prefixes and skips everything inside powerapps. The exact current scanner accepted this plant in memory. Legal paths containing “powerapps/./signin”, or comments between “from” and the quoted path, also escape.

Fix: parse imports and re-exports, resolve their destinations, and follow intermediary files.

Test: plant the two-file route and require rejection. Also cover path normalization and comments. Direct re-exports and direct “import type” are already detected; type-only imports should be distinguished because they emit no runtime import.

Checked and found sound:

Within the documented trial model, I found no additional route admitting an unlisted account or someone without a session. Ordinary start-up waits for the outcome, including a second waiting caller.

The loader catch correctly distinguishes download failure from a loaded library’s rejection. Reload requires a Retry press, so there is no automatic reload loop. It checks the existing save guard and makes no new library request first. The failure mark clears on a fresh page and in the test reset.

The console fault message contains no answer details. The strengthened loader count, frozen clock, source-relative lookup and separate reload/ask assertions address their stated failures.

The workflow’s final steps appear portable: Node 22 setup precedes the build-check tests, the child uses that executable, and the fake loader avoids needing installed Vite.

What I could not check:

No Vitest run, real build comparison, actual GitHub run, player or iPhone check. This copy has no installed dependencies and is read-only. Ten focused state-machine check groups passed with dependencies replaced in memory; those do not prove complete page-setting cleanup.

Tidiness note, filed only:

The design still says sign-in Retry “only asks Microsoft again”, omitting reload exceptions. The “second answer” test resolves an already settled Promise, so its second answer never reaches the application handler and proves less than its title claims.

Rulings: none. No files changed.