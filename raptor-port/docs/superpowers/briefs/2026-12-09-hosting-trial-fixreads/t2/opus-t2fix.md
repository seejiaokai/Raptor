Model: Claude Opus 5.5 (fresh, blind reader; worked only inside D:\raptor-work\329\copy-t2fix; changed no file)

No high or medium findings. Five low ones:

1. LOW, an old gap that this fix now makes the only path: Retry after Microsoft's library fails to download probably cannot succeed.
   Steps: in the player, the library file fails once (signal drops, or the player refuses it), then would load. The "Microsoft hasn't answered yet" page shows. Press Retry.
   What goes wrong: `retryPaSignIn` → `ask()` → `loadPowerAppsApp()` → `import('@microsoft/power-apps/app')` again. Browsers keep a failed module import for the life of the page, and WebKit keeps a failed file failed even across a reload; D1638/D1635 and the comment in vite.config.ts exist because of that. So each Retry likely fails at once and the page comes straight back. The page's words ("close TALON and open it again") are the only way forward. main.tsx's new comment presents this Retry page as the answer to a failed download.
   Cause: `signin.ts` `retryPaSignIn` handles a failed download the same way as a late answer.
   Fix: mark a failed download as its own kind of no-answer. Its Retry fetches the library file afresh and then reloads the page, never over a waiting save, the way the failed-page Retry already does (D1638).
   Test that would fail today: a browser test that fails the library file once, lets it through after that, presses Retry and expects the person signed in. A unit test with a mocked loader cannot show this. I could not confirm how the player's browser behaves, so this one rests on D1638's evidence.

2. LOW: the startup test cannot tell a caught failure from the ten-second clock.
   `startup.test.tsx` waits up to 15 s for `#paRetry`. If a later change swallowed the library failure into a promise that never settles, the clock would still bring the page at 10 s and the test would pass. Its uncaught-failure check still holds; its first claim does not.
   Fix: assert the page appears well under `PA_ANSWER_MAX_MS` (for example wait at most 2 s), or use fake timers and do not advance them.

3. LOW: `startup.test.tsx`'s second test reads `readFileSync('src/main.tsx')` relative to the working folder.
   Run from the repo root, or by a runner with another working folder, it fails with "file not found". That is a loud failure, not a false pass.
   Fix: resolve the path from `import.meta.url`.

4. LOW: the Node 22 step in `.github/workflows/docs-guard.yml` changes the Node version for every step after it.
   `setup-node` sits mid-job, so "Inventory and ceilings" (docsize) now runs on Node 22, not the runner's own. This is harmless unless docsize ever needs a newer Node, and nothing says it was intended.
   Fix: put the new test step last, or set Node once at the top and say so.

5. LOW, documents: the design document's `startPaSignIn()` bullet still says only that it "sets attempt = 1, state = 'waiting'…".
   It does not say that a second call while waiting joins the same outcome (finding 2's fix). Only the `retryPaSignIn` line was corrected.

Checked and found sound:
- Second caller: `startPaSignIn` adds its waiter only while the state is 'waiting'. `leave()` releases every waiter, in order, before `notify()`. Both the first attempt and every Retry arm the 10 s clock, so the state always leaves 'waiting' and the claw always clears, including when the digest step hangs. Nothing paints before the outcome. Only `boot()` calls it, so StrictMode cannot call it twice.
- Retry's new guard (`if (SESSION) return`): it only matters in the 'in' state with a session, and the gate is never drawn then, so no Retry that worked before is dead now. With no session, 'idle' and 'in' still reload, and still never over a waiting save. 'refused' and 'waiting' are never replaced. `SESSION` is a live import, so the guard reads today's value.
- No path lets an unlisted account in. A session is made only from a matched digest, after the guard checks the attempt and the state. A late or stale answer is dropped.
- Start-up order: the refusal count is installed first. The sign-in's own file loads, then `primePaAnswer` starts the library download and the ask. A failed download now reaches the attach handler → 'noanswer', and nothing is left uncaught. If the sign-in's own file fails, the start-up failure page shows before any paint. The cost: one more round trip before the download starts, still inside the 10 s.
- Build check test: I ran it on Node 24 here and both tests passed. I then removed the digest-shape scan from a copy of the check and re-ran it with the stand-in on the 'stray' setting: the check passed (exit 0), so the test does catch that scan going missing. The stand-in short-circuits only 'vite', the check imports nothing else outside Node, and `node-version: 22` gives a 22.x that has `registerHooks` (22.15 or later). The stand-in ignores the env folder and mode, so it cannot prove the check hands the real build an empty folder. If that broke, his real private file would be read, its digests would trip the scan, and the check would fail on his PC — the safe direction.
- The other new tests: the second-caller test fails without its fix (the second caller resolved at once and printed 'second:waiting'). The changed signin.test test and the "session in use" reads test fail without theirs (one reload). The startup test failed before its fix, because main.tsx's own loader call was a promise nobody caught. The idle, refused and waiting Retry tests, and "answered at once once the outcome is known", pass before and after. They guard against going back; none claims to fail without the fix.
- `file-map.md` lists the three new files.

Could not check:
- That the normal build is byte for byte unchanged after main.tsx's import of the library loader was removed. There are no installed packages in the copy, so no Vite build could run. By reading, the loader module had no imports of its own and was dropped from the normal build anyway, so it is likely unchanged. Running `check:powerapps-build --baseline` against a normal build from before the change would settle it.
- The vitest suites, for the same reason.
- How the player's browser treats a dynamic import that failed (finding 1).

Tidiness note (filed, not fixed):
- Duplicated: the "a session in use is never replaced" case is now tested in both `signin.test.ts` (the changed second-answer test) and `signin-reads.test.tsx`.
- Named or placed oddly: `powerapps-build-check.fake-vite.mjs` is a test helper that sits among the real scripts in `scripts/`. Its name says that, but a test-helpers folder would make it plainer.
- Comments saying more than the code: main.tsx's start-up comment now runs about eight lines, telling the history of the removed second fetch. `retryPaSignIn` stacks three comment blocks over five lines of code. The `docs-guard.yml` comment repeats the test file's own header.
