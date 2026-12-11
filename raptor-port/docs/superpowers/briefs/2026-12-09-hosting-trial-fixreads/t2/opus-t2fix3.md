Claude Opus 5.5 — blind read of round 3 (copy-t2fix3). I read only the code; I could not run it.

Findings

1. Low–medium. The import guard silently skips a root-relative import.
   - Steps: add `import { paState } from '/src/powerapps/signin'` to any shared file.
   - What goes wrong: Vite's build resolves a path starting with `/` against the project root, so signin goes into the normal build. The guard misses it because `fileOf` returns null for any path that does not start with `.`, and `guard` then skips it (`if (!to) continue`).
   - The same silent skip hits a relative import the guard can't resolve, for example `./bridge.mts` or `.cts`, which Vite does resolve. `globTouchesPa` already handles `/` paths; `fileOf` doesn't.
   - Fix: resolve `/…` paths against the project root. Treat any `.` or `/` path that doesn't resolve to a file as `loose`, unless it is a known non-code file (css, json, images).
   - Test: `world({[MAIN]:"import '/src/powerapps/signin'\n"}).reached` should equal `['main.tsx → powerapps/signin.ts']`. Today it is `[]`.

2. Low. The guard ignores the `base` option of `import.meta.glob`.
   - Steps: in `src/ui/x.ts`, write `import.meta.glob('./*.ts', { base: '../powerapps' })`.
   - What goes wrong: `globTouchesPa` resolves `./` from `src/ui`, so the glob is not flagged, even though Vite (`base` is a documented glob option) would pull in `src/powerapps`.
   - Fix: if the second argument has a `base`, resolve against it; if it isn't fixed text, fail.
   - Test: the line above should leave one entry in `globs`.

3. Low. `faulted` says "Never throws", but its first line, `console.warn`, sits outside any try.
   - Steps: `console.warn` throws (an overridden console), and `notify` throws in `leave`.
   - What goes wrong: `leave`'s catch calls `faulted`, which throws, so `release()` never runs. On the clock path the throw escapes the timer as an uncaught error. On the answer path the state stays `'in'` with the session made, and `onAnswer`'s `.catch(() => faulted)` throws again as an unhandled rejection. Either way start-up waits forever under the claw.
   - Fix: `try { console.warn(...) } catch {}`.
   - Test: make `console.warn` and `notify` each throw once on the clock path; expect start-up released with `'noanswer'` and no session.

4. Low (test strength). The new "listed account's answer" case may not test what its title says.
   - It arms a one-time fault on the mocked `store.notify`, which every module importing it shares.
   - If anything that `resetSession` calls goes through that import (the Leave War sync's `raptorNotify`, `cutoff.ts`), the fault fires inside `makeSession`, before `leave`. Then the case passes on the round-2 code too, through the old fault handler.
   - I could not run it to confirm.
   - Fix: inside the throwing implementation, check `paState()==='in'` and that a session is set, so the throw is provably `leave`'s.

5. Very low. If `notify` throws when `holdRetry`'s timer ends, the error is swallowed with no repaint. The Retry button then stays disabled and busy until something else repaints. A small fix: if the repaint fails, schedule another try.

Checked and found sound:
- A: every way out tells the screen before start-up is let go. `faulted` drops an old attempt's fault after its console line. It clears the session in its own try, never leaves the state at `'in'` or `'refused'`, and leaves Retry asking again (or reloading when the library failed). No route found where an unlisted account, or nobody signed in, reaches the working app or shows before the outcome.
- B: covers `export *`, re-exports, `require`, dynamic imports with non-fixed text, `import type` versus `{ type X }`, comments and strings, hops through files inside `src/powerapps`, and the paboot import in the false branch. It does assert the allowed paboot import is main.tsx's, dynamic, inside the true branch, and the only one.
- No alias, no tsconfig `paths`, and no package `exports`, so a self-import can't resolve today.
- C: a second press is blocked because the button is disabled; the timer always clears; a save landing mid-round costs at most 1.3 s. The new round-3 tests (the busy look, the refusal and the clock cases, the start-up check) fail on the old code. The answer case may not (finding 4).

Could not check:
- Running anything (the copy has no packages).
- That Vite 8's `transformWithOxc` and `parseAst` behave as assumed: node offsets, JSX in `.js` files, `.d.ts` files.
- The guard's run time.
- Whether the normal build is byte-identical.

Tidiness (filed, not fixed):
- The older test titled "the press does nothing until the save has landed" is now stale (it shows busy) and leaves a real timer running.
- "A second answer after the session is made" is dropped by the attempt check, not the state check; its title claims more than it proves.
- The guard starts from test-support and testing helper files, so a helper there could fail it falsely.
- A negated glob pattern that names `powerapps` fails falsely.
- A template-literal dynamic import anywhere fails as "not fixed text", even outside `src/powerapps`.
