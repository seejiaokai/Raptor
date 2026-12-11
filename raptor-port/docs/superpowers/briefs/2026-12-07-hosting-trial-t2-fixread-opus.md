Fresh blind Opus fix reader, read an exported copy of d67c40ba5, blind to the earlier readers' reports.

I read only D:/raptor-work/309/reads/fixread. No handoff block was in my context. I left three files, all under raptor-port/src/__proofs__/, and deleted my temporary build folders.

## Findings

**F1 — MEDIUM-LOW (row 2). The gate's Retry reloads the page even while a save is still waiting.**
- **What goes wrong:** this happens in the case row 2 is about — Microsoft has answered and the app is signed in, then the session is lost by some unforeseen route, with a save still failed or unsent. The gate shows its "Not kept" band, and he presses Retry. `retryPaSignIn` sees the signed-in state and calls `window.location.reload()` straight away.
  - On a desktop the browser asks "Leave site?". If he answers Stay, the button does nothing and says nothing.
  - On an iPhone (the Power Apps app's web view) the waiting save is lost without asking.
- **Why it matters:** everywhere else the app refuses to reload while a save waits — `storage/savewait.ts` (its header), `ui/pageload.tsx` (`saveWaiting()` checked before the reload) and `ui/logout.ts` (the reload is held back and owed). The move plan's line 471 also says this rule "matters more" once saves go over the network.
- **Cause:** `signin.ts` line 162 never checks `saveWaiting()`.
- **Proof:** `src/__proofs__/pa-retry-savewait.test.ts`. It signs in as admin, sets a failed save, clears the session and presses Retry, then expects no reload. It fails today: one reload happens.
- **Fix:**
  1. In `signin.ts`, import `saveWaiting` and `onSavesLanded` from `../storage/savewait`.
  2. Replace line 162 with: `if (state === 'in' || state === 'idle') { if (saveWaiting()) { onSavesLanded(() => { if (!SESSION) reloadPage() }); return } reloadPage(); return }`. Import `SESSION` from `../state/auth`. The other option is to only return, leaving the save band's own Retry to settle the save first — that is what pageload.tsx does.
  3. Turn the proof into a test in `signin-reads.test.tsx`.
- **Scope:** latent. The disposition found no route to a lost session, so this is reachable only through the unforeseen route the fix exists for.

**F2 — LOW (row 6). The refusal of `VITE_` names misses names containing "." or "-", and Vite still publishes those.**
- **What goes wrong:** Vite 8's `loadEnv` reads the file with Node's own parser, `util.parseEnv`. That parser accepts keys such as `VITE_PA.NOTE` and `VITE_PA-NOTE`, and Vite publishes every key that starts with `VITE_`. The refusal's pattern, `VITE_[A-Za-z0-9_]*\s*=`, stops at the "." and does not match.
- **Measured:** a Power Apps build with a private file holding `VITE_PA.NOTE=99999999-2222-…` was not refused (`refusal: null`). Its main script then held the value in plain text: `"VITE_PA.NOTE":`99999999-2222-4333-8444…``.
- **Proof:**
  - `src/__proofs__/pa-private-file-dotted.test.ts` fails today.
  - `src/__proofs__/dotname-build.mjs` is the build reproduction. It writes its output to `../_cmp/`, which I have since removed.
- **Fix:** decide with the same parser Vite uses, so the two can never disagree.
  1. In `vite-plugin.ts`, `import { parseEnv } from 'node:util'`.
  2. In `privateFileRefusal`: `const bad = Object.keys(parseEnv(readFileSync(f, 'utf8'))).find(k => k.startsWith('VITE_')); return bad ? \`…${bad} — rename it\` : null`.
  3. Add the dotted and dashed names to the test in `signin-reads.test.tsx`.

**F3 — LOW (row 5, the build check). The new probe-bridge guard has no positive control.**
- The guard passes whenever `raptorRole`, `raptorMe` and `lwSetViewer` are absent from the Power Apps build. If the bridge's globals were ever renamed, it would keep passing with the bridge back in.
- Today the three names are absent from the Power Apps build and present once in the normal build. I measured both, so the guard holds now.
- **Fix:** in `powerapps-build-check.mjs`, also require each name in the normal build `def` (`if (!anyFileHas(def, name).some(f => f.endsWith('.js'))) failures.push(\`the probe-bridge marker ${name} is not in the normal build — the guard has gone blind\`)`).

**F4 — LOW (test honesty, row 2).** `signin.test.ts` line 242 still says `retryPaSignIn()   // not from 'noanswer': ignored`. The state there is now signed in, so the real `window.location.reload()` runs: jsdom prints "Not implemented: navigation to another Document" during `npx vitest run src/powerapps/`. The test still passes only because jsdom does not navigate.
- **Fix:** set a reload seam in that test, assert one reload, and correct the comment.

## Explicit negatives, row by row

1. **Closed.** `npx tsc -p tsconfig.node.json --noEmit` and `npx tsc -p tsconfig.app.json --noEmit` both exit 0. The config only reaches `identity-key.ts`, which has no `import.meta.env` and no build constant. The re-export in `identity.ts` keeps every caller working. Both builds pass.
2. **Closed for every no-session state of the gate:**
   - signed in or idle → reload (but see F1);
   - "no answer" → asks again;
   - waiting → the button is busy and cannot be pressed;
   - refused → its own page, with no button.
   - **No reload loop:** the reload happens only on a press, and nothing calls `retryPaSignIn` except PaGate's button. The idle state is unreachable at the gate, because the first paint waits for `startPaSignIn`.
3. **Closed, and nothing over-reaches.** In the Power Apps build, sessions are made only by `makeSession`.
   - The admin's member view only changes `role`; `pid` and `acct` stay (`auth.ts setEffectiveRole`).
   - A role change, or a move-day role change, keeps `pid`, so `refreshAccess` runs as before.
   - Posting suspensions and deletes were already "off" before the new line.
   - An "off" session returns early.
   - The only writer of an account's person is `updateAccount`, which refuses your own account. So the new line turns off only a real relink, as sign-in does.
   - It runs before the role-remake line, so a relink plus a role change also turns the session off, which is right.
4. **Closed.** Case and brace variants of the same id clean to one string, so the build throws. The message names no value. Two empty digests (no file) pass, which is right. The check script's planted ids are distinct, so it is not affected.
5. **Closed.** The guard in `installProbeBridge` comes after the localhost test. The bridge's globals are absent from the Power Apps build (measured). See F3 for the missing positive control.
6. **Not fully closed:** see F2. The plain `VITE_X=`, `export VITE_X=` and tab-indented forms are refused, and a name inside a comment is correctly allowed.
7. **Closed.**
   - In the built Power Apps script the order is: library fetch, refusal count, sign-in file import (not awaited), storage boot, then the wait for the sign-in, then first paint.
   - The sign-in file is 4 KB. Its other chunks are already loaded statically by the main script, so evaluating it during the storage boot changes no start-up order.
   - The library's fetch starts one line before the refusal count, but the browser reports a refusal later, so it is still counted.
   - A slow sign-in file still delays the start of the 10-second clock, but now overlaps the storage boot. That is the same as any start-up file, as the disposition says.
8. **Closed.** Neither build today holds any 64-character hex value. I scanned every script, so the guard does not fail a correct build now. It would catch any digest in a build made without the private file, the planted two included. The only false alarm it could raise is a future library carrying such a value, which would be visible and not silent.
9. **Closed.** The move plan (`2026-10-31-m365-move-plan.md`, lines 275–277) now has the line: identity at the database step comes from the data service's own token and the database's roles.

## Explicit negatives, by the brief's bullets

- **The normal build is byte for byte unchanged — measured.** I built `vite build` before the fix (patch reversed) and after it (patch re-applied): 22 files, all identical. The fix's lines in main.tsx, accounts.ts and probe-bridge.ts fold away there; App.tsx and PaGate.tsx gain only lint comments. `node scripts/powerapps-build-check.mjs` (under the lock) printed "POWER APPS BUILD CHECK OK": both normal builds identical, digests only in the Power Apps build, no sign-in card, no bridge, no digest-shaped value in the build made without the private file.
- **main.tsx's start-up order:**
  - The first paint is still held: `paBoot` is always a promise in that build, and the render is awaited.
  - The gate is not skipped: `setNoSessionScreen` runs when the sign-in file loads, before the wait ends.
  - No unhandled rejection: `paBoot?.catch` is attached at once, `primePaAnswer` cannot throw, and its ask is silenced.
  - If the file fails to download, the boot ends on the same "could not load its data" page with Retry as before. If the storage boot also fails, its more specific page now wins.
  - Not worse than before, beyond the storage boot now running before that failure page appears, which is harmless.
- **The Retry's reload:** there is no loop and no state where a plain Retry should have asked again. The one defect is the reload while a save waits (F1).
- **sessionNow's new line:** it turns off nothing it should not (row 3 above).
- **The build check's new guards:** they pass on a correct build today. They can only go blind if the bridge's names change (F3).

## Commands run
- `tsc` with the build config and with the app config: both exit 0.
- `npx vitest run src/powerapps/` (under the lock): 8 files, 62 tests passed. The jsdom navigation notice is F4.
- Builds compared before and after the fix: normal identical.
- The full Power Apps build check: OK.
- The two proof tests: both fail today, as expected.

