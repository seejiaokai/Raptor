Fresh blind Opus reader, read an exported copy of 3e7857abd, blind to the other readers.

# Findings (appended as confirmed)

## F1 — LOW — the gate's fallback "way forward" is a dead Retry button

- **Where:** `raptor-port/src/powerapps/PaGate.tsx` (lines 44-49, the `!refused` branch) with `raptor-port/src/powerapps/signin.ts`
  `retryPaSignIn` (first line: `if (state !== 'noanswer') return`).
- **Promise:** design §1 — "`PaGate` draws 'refused' → §5.1; anything else with no session → §5.2 (so a session lost by any
  route nobody foresaw lands on a page with a way forward, never on a blank screen or the password card)"; repeated in
  PaGate.tsx's header.
- **Failure:** setup — a good sign-in (state `'in'`); action — the session becomes null by any route (the fallback's whole
  reason to exist); PaGate draws "Microsoft hasn't answered yet" with an enabled Retry; pressing Retry does nothing — no
  ask, no busy state, no reload. Same with state `'idle'`. The person is on a page whose only control is dead and whose
  words ("TALON asked Microsoft... no answer") are untrue.
- **Reachability today:** none found — every production `resetSession(null)` is `logOut()`, which the belt stops; `sessionNow`
  never returns null. So it is a latent defect in the safety net, not a live fault. Hence LOW.
- **Proof:** `raptor-port/src/__proofs__/opus-f1-dead-retry.test.tsx` — fails (asks 1, expected 2).
- **Fix (exact):** in `signin.ts` `retryPaSignIn`, replace the first line with
  `if (state === 'waiting' || state === 'refused') return` and, when `state === 'in'` or `'idle'` (no session to be in),
  fall through to the same new attempt (the library hands back its kept answer, so a lost session is re-made at once).
  Alternative, simpler and covering a lost bridge too: in `PaGate.tsx`, when `st !== 'noanswer' && st !== 'waiting'`,
  make the button `onClick={() => window.location.reload()}`. Add the proof test to `signout.test.tsx` (d) 24's third case,
  which today only checks the button is drawn, not that it works.

## F2 — HIGH — `npm run build` (and `build:powerapps`) now fail at their type-check: GitHub's build, the Pages preview and Vercel would all go red

- **Where:** `raptor-port/src/powerapps/identity.ts` line 62 (`trialDigests`: `import.meta.env.MODE`, `__TALON_PA_TRIAL__`),
  reached from `raptor-port/vite.config.ts` → `src/powerapps/vite-plugin.ts` (new `import { identityKey } from './identity'`).
- **Cause:** `npm run build` is `tsc -b && vite build`; `tsc -b` type-checks `tsconfig.node.json`, whose `include` is
  `vite.config.ts` and whatever it imports. That project has no `vite/client` types and does not include
  `src/vite-env.d.ts`, so in it `import.meta.env` does not exist and `__TALON_PA_TRIAL__` is undeclared. Before T2 the
  plugin imported nothing that read either.
- **Failure:** setup — the branch as it stands; action — `npm run build` (the command `.github/workflows/deploy.yml` lines
  261 and 320, `pages.yml` 125 and 193, and `vercel.json`'s `buildCommand` all run); expected — a build; actual — exit 1
  with four errors, `identity.ts(62,19) TS2339 Property 'env' does not exist on type 'ImportMeta'` and three
  `TS2304 Cannot find name '__TALON_PA_TRIAL__'`; Vite never runs. The same for `npm run build:powerapps` (the T4
  publish path). The normal build's *output* is unchanged (see N1 below) only because the gate never gets that far.
- **Proven:** `npx tsc -p tsconfig.node.json` — exit 1 on this commit, exit 0 on the same files with the T2 diff reversed
  (built side by side in my copy). `npm run build` in the T2 copy: exit 1 at `tsc -b`. Proof test:
  `raptor-port/src/__proofs__/opus-f2-node-typecheck.test.ts` (fails). The unit tests and `powerapps-build-check.mjs`
  stay green because neither runs `tsc` (the check calls Vite's `build()` directly) — which is how this slipped by.
- **Side effect seen:** every Vite config load (each build, each vitest run) now also prints an `EMPTY_IMPORT_META`
  warning block for identity.ts line 62, because the config bundler pulls the browser-side function in.
- **Fix (exact):** split the build-and-app shared piece out of identity.ts. Create `src/powerapps/identity-key.ts`
  holding `GUID`, `cleanId` and `identityKey` exactly as they are now (no `import.meta`, no build constant); in
  `identity.ts` replace those three with `import { identityKey } from './identity-key'` plus
  `export { identityKey } from './identity-key'` (so `signin.ts` and the tests keep their import); in `vite-plugin.ts`
  change line 17 to `import { identityKey } from './identity-key'`. The canonical string is still written once. Then run
  `npm run build` and `npm run build:powerapps` (both must pass `tsc -b`) and `npm run check:powerapps-build -- --baseline`
  again. (Not recommended: adding `vite/client` and `src/vite-env.d.ts` to `tsconfig.node.json` — it would hide the next
  browser-only line that leaks into the config.)
- **Note for the host:** running `tsc -b` in my copy wrote `node_modules/.tmp/tsconfig.{app,node}.tsbuildinfo` into the
  shared, linked `node_modules` (the folder did not exist before, created 23:12). Nothing was deleted; the files only
  speed the next `tsc -b` and are rebuilt when stale. Remove them if you want the shared folder as it was.

## F3 — LOW — every Power Apps start now waits for one extra file download before the app's data even starts loading

- **Where:** `raptor-port/src/main.tsx` line 43:
  `if (import.meta.env.MODE === 'powerapps') (await import('./powerapps/paboot')).primePaAnswer()`.
- **Promise:** design §1 — `primePaAnswer()` "called at the very top of `boot()` ... **in place of** today's
  `void loadPowerAppsApp()` ... The ask is on its way while storage boots."
- **Failure:** the line *awaits* the download of the `paboot` chunk (not preloaded by the page — the built
  `index.html` modulepreloads only the runtime, undo-bridge and RangePicker chunks) before `bootApp(...)` starts. The
  built bundle shows it: `oU(){nU(),(await IR(()=>import('./paboot-…js'))).primePaAnswer(),iU(),…await qH(…)` — storage boot
  (`qH`) begins only after that round trip. On his iPhone on a weak signal (the case D3381 was asked about) the claw stays
  up one round trip longer on every start, and a failed fetch of that one small file now ends the start-up on "TALON could
  not load its data" before storage is touched. The 10 s clock is not affected (it starts after boot).
- **Disproof to look for:** in a browser with the network throttled ("Slow 4G"), open `dist-powerapps/index.html` from a
  local server: the `paboot-*.js` request completes before the first storage read; with the fix, they overlap.
- **Fix (exact):** in `main.tsx`, replace line 43 with
  `const paBoot = import.meta.env.MODE === 'powerapps' ? import('./powerapps/paboot') : null`
  `if (import.meta.env.MODE === 'powerapps') void paBoot!.then(m => m.primePaAnswer(), () => {})`
  and line 84 with `if (import.meta.env.MODE === 'powerapps') await (await paBoot!).startPaSignIn()` (the gate is still
  registered before the first render, since the module runs on load and line 84 awaits it). Re-run the build check with
  the baseline to confirm the normal build still folds both lines away.

## F4 — LOW (judgement; the host's or his) — an answer from the player that is empty (no context at all) is sent to "not on the list" though a Retry could succeed

- **Where:** `raptor-port/src/powerapps/signin.ts` `onAnswer`, line `if (!key) { takeReopen(); leave('refused'); return }`.
- **The reading:** reading 4 / design §9.2 sends "an answer that arrives but carries no ids" to "not on the list" because
  "the library keeps its answer, so Retry would return the same empty one for ever". That reason holds for an answer
  object that is present but lacks ids. It does **not** hold for an answer that is `null`/`undefined` (the player's
  status-1 reply with no argument): Microsoft's `getContext()` (`ContextProvider.js`) keeps only a truthy answer
  (`if (context) return context`), so a Retry would genuinely ask again. The code (and test (d) 22, which lists `null`)
  sends this case to the page that says the account is not on the list and offers no Retry — telling one of his own two
  accounts it is not allowed, the exact thing contract (d) guards against ("a slow iPhone is never told it is not
  allowed").
- **Likelihood:** low — the player is not known to send an empty reply; hence LOW.
- **Fix (exact):** first line of `onAnswer` after the guard: `if (answer == null) { noAnswer(tag); return }` (the note
  is kept, as for any no-answer); change test (d) 22 to expect `'noanswer'` for `null` and keep `'refused'` for
  `{ app, host }` and for an answer whose ids are missing.

# Explicit negatives — checked, nothing found

- **N1 The normal build's output, byte for byte.** I made two copies of the app in my reading copy — one as committed,
  one with the T2 diff reversed — built each with Vite in normal mode, and hashed every file: 22 files, identical. Then
  ran `scripts/powerapps-build-check.mjs --baseline <the pre-T2 list I made>`: "POWER APPS BUILD CHECK OK (normal build
  identical to the baseline)". Each shared file's change (main.tsx's three mode tests, App.tsx's registry and branch,
  Shell/Drawer/AccessScreen's `? null :`, logout.ts's early return, the `.d.ts`) folds away. (But see F2: `npm run build`
  as a command now fails before Vite runs.)
- **N2 The digest path.** Built the Power Apps bundle with a made-up private file (braces on one id): "trial accounts
  set: 2 of 2"; the bundle's `trialDigests` returns exactly `sha256("talon-hosting-trial/v1|<t>|<o>")` for both, the match
  reads them, and no raw id is anywhere in the output. Without the file: two empty strings, and `matchTrial` refuses an
  empty digest. `loadEnv(…,'PA_')` reads only in the hook; `envPrefix` untouched; the hook logs only the count.
- **N3 Every route to a session in the Power Apps bundle.** The sign-in card is not in it (`loginForm`, `luser` absent);
  the probe bridge is not in it (`raptorRole`, `raptorMe` absent); the test seams (`setAskSeam`, `setTrialDigestsSeam`,
  `resetPaSignInForTests`) are tree-shaken out, so nothing on `window` or in the bundle can swap the ask or the digests.
  The session writers — `resetSession` (signin.ts, logout.ts, App's standing check), `refreshAccess` (App's standing
  check), `setEffectiveRole` (the member-view switch, guarded in perms.ts) — none makes a session from nothing; `'pending'`
  is never produced, so the request form (present in the bundle) is unreachable; `sessionNow` never returns null.
- **N4 The state machine.** Late answer after either page, attempt-1 answer during attempt 2, a second answer after
  `'in'`, Retry while waiting or from `'refused'`, a clock firing while the digest is computed, a rejection after leaving,
  `startPaSignIn` called twice: each dropped by the guard (re-checked after the `await`). `startPaSignIn` always settles:
  the clock is always armed and the waiters are resolved before `notify()`, so even a throwing listener cannot hold the
  first paint. Microsoft's library 1.6.0 read: §0 of the design is accurate (no timeout; status 0 drops; only a truthy
  answer kept; a second `getContext()` while the first is pending sends a second call).
- **N5 StrictMode / a second mount.** The machine is module-level; PaGate has no effects; the gate is registered by the
  module's load, before the one `createRoot().render`.
- **N6 The reopen note (D1635) per outcome.** `ok` → read, page opened; `off` → read, dropped; `refused` (no ids, or no
  match) → read, dropped; `noanswer` (clock, rejection, library failure, no digest) → untouched, then read when a Retry
  gets in. Same four steps and order as Login.tsx's submit.
- **N7 Every Sign out.** `logOut` has exactly three callers (Shell, Drawer, AccessScreen), all hidden; the belt makes
  `logOut()` a no-op; no other control or text named Logout/Sign out reaches the screen except the Leave War bell line
  (below). The drawer leaves no empty row for an admin or a member. The suspended screen keeps its heading, "Signed in as"
  and "Ask an admin" line (D3382).
- **N8 Other ways the normal app ends or swaps a session.** The member-view switch (no session change); an account
  suspended, archived or deleted mid-use, a posting out on its date (App's standing check → the suspended screen, no
  Sign out); the failed-download Retry's reload and the boot-error Retry's reload (a fresh sign-in each time). Nothing
  found beyond F1's latent case.
- **N9 The first paint and a throwing step.** A failed fetch of the `paboot` file → boot's existing "TALON could not load
  its data" page with Retry (reload); a throw inside `resetSession` (none known) would leave the state `'waiting'` until
  the clock, then draw the app with the session already set — the same exposure the sign-in card has; not reported.
- **N10 The build check script.** Its T2 claims hold as written; two limits, both filed under tidiness: its "no private
  file → two empty digests" is proven only as "neither planted digest present" (sound, since the sentinel build already
  proves the hook honours the env folder); and it never runs `tsc`, nor does CI run it at all (no workflow names
  `powerapps`) — which is why F2 was not caught.

# The readings — what the code makes each cover

1. **"Nobody else gets in" covers one of his own two accounts whose TALON account is unusable** — **supported** (D3382):
   the account missing, switched off by hand or by a posting, its person archived or deleted → an `off` session → the
   suspended screen. One case the ruled words ("suspended or deleted") do not name: the account **linked to another
   person** (design §5.3 says the words fit only roughly) — **his to decide**, small. Consequence worth telling him:
   if Saber's own account ever becomes unusable in his browser, that browser stays on the suspended screen until its
   site data is cleared (design §5.3 says so; a master cannot be deleted, so the likeliest routes are closed).
2. **"Not on the list" = no button, no way to ask** — **supported** (D3383): no button, no box, no request form.
   Code makes it also cover: either of his own accounts on a build made without the private file (design-listed), an
   answer whose ids are not GUID-shaped, an answer missing only the tenant id, and an empty (`null`) answer — the last
   one is F4.
3. **Hiding "every Sign out" hides the buttons only** — **supported**: the suspended screen's "Signed in as …", the phone
   menu's "Signed in as … · Admin/Member" and the top bar's name badge stay.
4. **An answer with no ids → "not on the list", not Retry** — **supported** for an answer object without ids (the library
   keeps it, so Retry would repeat it); **contradicted by its own reason** for an empty answer — F4.
5. **Covered by ruled words that nobody listed:** D3381's "until Microsoft answers or after 10 seconds" — the claw also
   covers the storage boot and (F3) one file download, and the Retry page can come *before* 10 s (a refusal by the player,
   the library failing to load, no digest in the browser); its words "usually a slow connection" are then not the cause,
   though only the first is plausible in the player. The Leave War's bell line "You have been deleted by your posting out
   — please sign out" (leavewar/sync.ts, two places) is reachable only if the signed-in person's own Delete posting reaches its date in that browser (Saber, a master,
   cannot be deleted; I did not establish whether Ranger can bring it about) and names a sign-out this build
   does not have — design §3 listed it as left unchanged; worth a line to him with the words-review (D2441), not a code fault.

# Tidiness (filed, not fixed)

- **Duplicated:** the TALON mark's SVG path is now in three files (Login.tsx, AccessScreen.tsx `CLAWS`, PaGate.tsx) — one
  shared `Mark` would hold it; signin.ts writes `quiet(Promise.reject(new Error('ask threw')))` twice and the guard
  `tag !== attempt || state !== 'waiting'` three times — one `askQuietly()` and one `stale(tag)` would hold them.
- **Placed where the next builder would not look:** App.tsx's `noSessionScreen` / `setNoSessionScreen` sit in the middle
  of the import block (between `import { Login }` and `import { AccessScreen }`); identity.ts mixes the piece the build
  shares (`identityKey`) with browser-only code — the root of F2; `trialDigestsFrom` lives in the Vite plugin but is also
  the check script's import.
- **Comments out of step:** logout.ts `const go =await` (a lost space, harmless); main.tsx/design say the ask is sent "in
  place of" the library line and "while storage boots" — it is awaited first (F3); PaGate's "its colour stays, only its
  words change" — `.login .go:hover` brightening and `cursor:pointer` still apply to the disabled button; pagedownload.ts
  (lines 62-65, 72-73) still says only Login.tsx reads the note and that its age runs "to the press of Sign in";
  AccessScreen.tsx's header still says "Every one has Sign out"; the check script's header says the bare build "carries two
  empty digests" where it checks only that the planted ones are absent; signout.test (e) "asks the Tracker nothing" does
  not assert it.

# Housekeeping
- Proof tests: `raptor-port/src/__proofs__/opus-f1-dead-retry.test.tsx` (fails), `opus-f2-node-typecheck.test.ts` (fails);
  helper `mkbaseline.cjs` (not a test). Evidence files in the copy root: `base.sha`, `head.sha` (normal build hashes
  before/after T2), `head-baseline.json`, `check-run.log`. Side-by-side build folders were deleted after use.
- Shared node_modules: `tsc -b` created `node_modules/.tmp/` with two tsbuildinfo files (see F2's note).
- No handoff block was pasted into my context; I did not open HANDOFF.md or any folder outside my copy.

# Findings in brief
- F1 LOW — the gate's fallback Retry (no session, state not 'noanswer') does nothing; latent, no live route found.
- F2 HIGH — `npm run build` / `build:powerapps` fail at `tsc -b` (identity.ts in the config project): CI build, Pages
  preview and Vercel would go red.
- F3 LOW — the `paboot` file is downloaded before storage boot starts: one extra round trip on every Power Apps start.
- F4 LOW (judgement) — an empty answer from the player goes to "not on the list" though a Retry could succeed.
