GPT-6 Astra

1. Medium — A valid worker path escapes the import guard. Steps: use new Worker(new URL('powerapps/signin.ts', import.meta.url), {type:'module'}) in the main-file test fixture. The guard passes without detecting sign-in code; Vite 8.2.0 resolves that worker to signin.ts. Cause: sdk.test.ts, scan/fileOf/placeOf (lines 114–139), treats a relative URL without “./” as a package name. Fix: distinguish URLs from module imports and resolve their relative paths correctly. Test: repeat the existing worker case without its leading “./” and require detection; that assertion fails today.

2. Medium — Supported glob patterns silently escape the guard. Steps: use import.meta.glob('./powerapps/{a..z}ignin.ts'). Vite includes signin.ts, but the guard reports neither a forbidden import nor an unreadable pattern. The same happens with './powerapps/SIGNIN.ts' and {caseSensitive:false}. Cause: sdk.test.ts, globTest (lines 150–165), treats brace ranges as literal text; globOf (lines 92–95) ignores the matching option. Fix: match Vite’s supported forms or explicitly reject forms and options the guard cannot interpret. Test: add both examples and require detection or rejection; both fail today.

Checked and found sound: no unlisted-account admission or premature first paint found. The current-source guard completed over 468 files in about 1.6 seconds. Isolated executions verified note restoration after successful and both refused answers, original expiry, single consumption, and rejection of same-page notes. Fault recovery releases start-up despite console failure. The delayed repaint runs only once more; it cannot loop. Source-based checks against the previous version distinguished the new recovery fixes.

What I could not check: complete repository tests, rendered fault recovery, byte-identical production builds, or the real Power Apps/iPhone lifecycle. Executable checks used read-only, in-memory probes; Vite matched the copy’s locked version.

Tidiness, filed here for the host and not fixed: the design’s file table still says the gate draws nothing while waiting, although Retry retains its busy card. No files changed.

Rulings: none.