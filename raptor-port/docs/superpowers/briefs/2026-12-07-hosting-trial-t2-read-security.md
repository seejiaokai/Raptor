Security reader (fresh Opus), read an exported copy of 3e7857abd, blind to the code readers.

**The report file holds only its first line.** I created D:/raptor-work/309/reads/report-sec.md early, but writing the full report into it was refused ("subagents return findings as text, not report files"). Everything is in this message instead; please paste it into that file yourself.

No handoff block was pasted into my context. I read only D:/raptor-work/309/reads/sec. Every id I used was made up.

## First lines, as design §7.11 asks
- **Saber is the demo's master admin, not an ordinary admin** (`signin.ts` SLOTS: admin → account `acad`, person `stiff`). Anything found while signed in as Saber holds for the master admin only.
- **The two test accounts never see each other's changes.** Each browser profile keeps its own copy of the demo. The Power Apps build makes no network call except Microsoft's one `getContext` message and fetches of its own page files (`ui/pagedownload.ts`). It has no BroadcastChannel and no socket. Nothing one browser does can reach another.

## Verdict: no HIGH, no MEDIUM, two LOW (both hardening)
What I ran:
- **The Power Apps bundle**, built with made-up GUID ids in `.env.powerapps.local` inside my copy:
  - it prints "trial accounts set: 2 of 2";
  - the two digests are only in `paboot-*.js`;
  - neither raw id is in any file;
  - none of these is in the bundle: `raptorRole`, `raptorMe`, `lwSetViewer`, `loginForm`, `luser`, the three sign-out buttons, `fullName`, `userPrincipalName`, the constant's name.
- **The normal bundle**, built from the branch and from a copy with T2-DIFF.patch reversed: identical, 22 files each, 0 differ.
- **`node scripts/powerapps-build-check.mjs`** says OK.
- **`npx vitest run src/powerapps`**: 7 files, 56 tests, all pass.
- I deleted my build folders, the reversed copy and my made-up private file. Only the proof test is left in the copy.

## Findings

**LOW-1. The probe bridge is held out of the Power Apps build by one line in `main.tsx` (line 74), and no check would notice it gone.**
- `installProbeBridge`'s own guard checks the host only (`probe-bridge.ts` lines 64–68).
- `probe-bridge-offhost.test.ts` tests only a non-local host.
- The build check never searches the Power Apps bundle for the bridge.
- **What would fail:** if a later edit dropped that mode test or added a second caller, the Power Apps bundle on localhost (Microsoft's local player, or `vite preview --mode powerapps`) would get `raptorMe` and `raptorRole`. Those set the signed-in person and role with no digest match, and every gate would stay green.
- **Today the bundle is clean.**
- **Proof:** `raptor-port/src/__proofs__/probe-bridge-pa-mode.proof.test.ts` stubs MODE to `powerapps` on localhost, calls `installProbeBridge()` and expects no `raptorMe`. It **fails today**.
- **Fix:**
  1. First line of `installProbeBridge()`: `if (import.meta.env.MODE === 'powerapps') return`, above the host check.
  2. In `powerapps-build-check.mjs`, after the `loginForm` check, fail if `anyFileHas(pa, m)` finds any of `raptorRole`, `raptorMe` or `lwSetViewer`. These names survive minifying; I confirmed they are in the normal build's `index-*.js`.
  3. Re-run `npm run check:powerapps-build -- --baseline <list from main>`. The normal build must stay identical, since the new line folds away there. Then the proof test passes.

**LOW-2. A `VITE_` line in the real `.env.powerapps.local` is published in the Power Apps bundle, and nothing refuses it.**
- **Cause:** Vite loads that file in powerapps mode, and `main.tsx` hands all of `import.meta.env` to `bootPolicyFrom`.
- **Exact input I ran:** `echo "VITE_PA_NOTE=99999999-2222-4333-8444-555555555555" >> .env.powerapps.local`, then `npx vite build --mode powerapps`.
- **Result:** the value is in `index-*.js`.
- `private-files.test.ts` checks the committed example only. So design §2's line "already refused by private-files.test.ts" covers the example, not the file that holds the ids. T4's publish script (not built yet) would catch only the three named ids.
- This is not in T2's diff: Vite has loaded the file since T1. But T2's plugin hook is now the one place that reads the file, so it is the natural guard.
- **Fix:**
  1. In `vite-plugin.ts` `config(c, { mode })`, using the same `dir`, read the private file's own names (`loadEnv(mode, dir, '')`, or parse `.env.powerapps.local` alone).
  2. If any name starts with `VITE_`, throw `the private file names a VITE_ setting, which would be published: <NAME>`, giving the name only, never the value.
  3. Pin it with a unit test in `vite-plugin.test.ts`, using a throwaway env folder.
  4. Add a `VITE_` sentinel line to the check script's throwaway private file and expect that build to fail.

## The eleven points of design §7
1. **A session without a digest match: checked, nothing.**
   - Writers of the session: `setSession`, `setEffectiveRole` and `setMe`. They are reached through `resetSession` (from Login, logout, App's `sessionNow` effect, and `signin.ts` line 112), `refreshAccess`, `switchRoleInForce` and the bridge.
   - In this build, every one is unreachable without a match:
     - Login and `signIn` are not in the bundle.
     - `logOut` returns false first.
     - The bridge is absent.
     - `sessionNow` acts only on an admin, main or member session.
     - `switchRoleView` needs the account to be an admin's.
     - `makeSession` runs only after `matchTrial` returns a slot (`signin.ts` lines 125–127).
   - The session is never restored from storage.
   - The "Request access" form cannot be reached: it needs a pending session, and sign-in here makes only 'ok' or 'off' ones.
   - `PaGate` is the only thing drawn with no session.
2. **The probe bridge: not installed in this build, and it should not be.** The dev server keeps it out too, since the test is on the mode. The only weakness is that one line holds it (LOW-1).
3. **An id leaking: nothing in T2.**
   - The raw ids live only inside the plugin hook. It logs a count only, throws nothing, writes nothing, and hands the bundle digests only.
   - There is no source map, and `power.config.json` is untouched.
   - The running app reads `tenantId` and `objectId` into local values only, never the name or address. Its one warning line is fixed text. Nothing is stored or put on `window`.
   - Microsoft's library keeps the answer and its anti-forgery token in its own private variables. They are not on `window`, and TALON never reads them.
   - The one gap is outside T2's diff: LOW-2.
4. **The digest's worth: the design's reasoning is right.**
   - The object id is a random value of about 122 bits. The tenant id alone cannot be confirmed from a digest.
   - The canonical string is sound:
     - each id is trimmed, lower-cased and stripped of braces, then must be an exact GUID;
     - no other character lower-cases into a–f;
     - `|` keeps tenant and object id apart;
     - the build and the browser use the one function, pinned equal by a test.
   - Anyone in the test tenant can list object ids, hash them, and tell which two accounts the digests are. That fits "ids are not secrets".
5. **The unauthenticated answer: nothing beyond the demo.**
   - The answer arrives as plain data. It is only type-checked, never drawn on screen.
   - The app makes one player call, `getContext`. It does not use Microsoft's data or telemetry parts.
   - A framer can only pick which of two demo people the app opens as, in a demo that is already public in the bundle.
6. **A stale person after a switch of Microsoft account:** the app never asks again after signing in, and the library keeps its first answer. This is safe only if the player replaces the frame on sign-out. That is the walk's to confirm. Nothing of the person is kept in storage, so a reload always asks afresh.
7. **A lost opening message: explained, not stranded.** No in-page Retry can recover it. Each Retry times out to the same page, which says "close TALON and open it again", and that is the one cure.
8. **Holding the first paint: no blank page for ever, no skipped gate.**
   - The 10-second clock always ends the wait.
   - A failed library load, a rejection or a missing digest function each go to "no answer" at once.
   - A failed download of the sign-in code goes to the boot-failure page with Retry.
   - Edge case, not a finding: if `resetSession` threw part-way, the app would draw after the clock with a half-made session. The match had already passed, and the normal build's sign-in card has the same exposure.
9. **A third surface: nothing.** The app draws only after the sign-in settles (`main.tsx` lines 84–85). During a Retry only the busy Retry page shows. No test pins "draw only after the sign-in settles".
10. **The normal build: unchanged — measured, 0 of 22 files differ.**
    - Every change in a shared file folds away.
    - The check script on its own proves only that the normal build does not depend on the private values and carries no library or digests.
    - "Identical to before" needs a baseline from `main` passed in by hand, and the script cannot detect a stale or wrong baseline.
    - It does not check for the bridge (LOW-1).
    - Its raw-id search looks for the lower-case form only, which is enough for today's code.
11. **Two worlds read as one: nothing.**
    - No channel between browsers exists.
    - Each slot is fixed to one account and person, checked in that browser's own copy.
    - A mismatched, deleted, switched-off, archived or deleted case makes an 'off' session, never a ghost.
    - Two accounts in one browser profile share one copy, as designed.

Anything else: nothing further found in either build. The Tracker's test globals on `window` are pre-existing and touch demo data only, not identity.

Files:
- Report (first line only — needs the text above pasted in): D:/raptor-work/309/reads/report-sec.md
- Proof test: D:/raptor-work/309/reads/sec/raptor-port/src/__proofs__/probe-bridge-pa-mode.proof.test.ts
