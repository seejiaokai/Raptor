# Red team of the M365 hosting-trial plan (2026-12-04) — fresh, blind Opus reader

Read: the plan; the 19 Nov code-apps research (whole); move plan points 6, 25, 26, 31 and §Platform flags; OUTSTANDING
[M365-HOSTING-TRIAL], [DB-LIMITS-TEST], [CODE-APPS-RESEARCH]; how-we-work §platform and how-we-work-when-needed §The
platform and the database; full rows D1532, D3076, D3190, D1749, D1753, D223, D1625, D1411, D2441, D1551, D1570; code:
`src/state/accounts.ts`, `src/ui/Login.tsx`, `src/ui/pagedownload.ts`, `src/ui/pageload.tsx`, `src/ui/DocViewer.tsx`,
`src/ui/export.ts`, `src/ui/printpdf.ts`, `src/ui/logout.ts`, `src/ui/AccessScreen.tsx` (sign-out line), `src/main.tsx`,
`src/storage/boot.ts`, `src/bootpolicy.ts`, `src/tracker/app/fileStore.js`, `src/tracker/app/core.js` (export/import),
`index.html`, `vite.config.ts`, `package.json`, root `.gitignore`, `vercel.json`, `.github/workflows/deploy.yml` (Node).

Microsoft / npm pages checked on 4 Dec 26 (CHECKED): Learn "Power Apps CLI command reference" (updated 25 Nov 26);
Learn "code apps overview" (updated 19 Nov 26); Learn "Get context data"; Learn "Create and manage environments"
(updated 16 Oct 26); npm `@microsoft/power-apps` latest (1.6.0, no dependencies; `./app` export) and
`@microsoft/power-apps-vite` (1.0.13, peer `vite >=5`, dependency picocolors only); the plugin's own code
(`dist/plugin/powerApps.js` 1.0.13 on unpkg) and the library's `ContextProvider.js`, `PluginBridge.js`,
`DefaultPowerAppsBridge.js` (1.6.0 on unpkg); Microsoft's template `templates/vite` (package.json, vite.config.ts,
.gitignore) on GitHub. Not checked (could not find on a Microsoft page): the player frame's sandbox flags; whether a
frame reload re-handshakes with the host; whether every code app in an environment shares one storage origin; whether
trial licences add Dataverse capacity. Those claims are marked INFERENCE.

Counts: **3 HIGH, 7 MEDIUM, 4 LOW.**

---

## HIGH

### H1. The CLI sign-in can land on his WORK tenant and publish Raptor into the IT side's environment
- **Claim.** §0.5 and T4 sign the `pa` tool in with a bare `pa auth login` and run `pa app init` without an environment
  id. Nothing makes sure the signed-in account and the environment are the TEST ones.
- **Concrete failure.** `pa auth login` "Signs in through the system browser" (CLI reference, CHECKED). His system browser
  on this PC is very likely signed in to his work M365: D3076's row (CHECKED) says he showed his WORK environment on screen
  on 3 Dec — "a managed developer environment, code apps switched on, its own Dataverse, region Singapore". The browser
  picks up that existing sign-in, `pa app init` then offers or defaults to an environment in that tenant, and
  `pa app push` publishes Raptor into the IT side's tenant. That breaks D3076's reading (1) ("not on that work
  environment"), the move plan's point 31 ("the builder never runs the commands that create or publish the app" in
  theirs), and the hand-over model. Under Q2's recommendation the agent would run the push itself.
- **Cause.** Plan §0.5, T4, Q2; CLI reference: `pa auth login [--account]`, `pa auth status [--json]`,
  `pa app init [--environment-id]`; the CLI keeps several accounts (`pa auth switch`), so a work account signed in once
  stays available.
- **Fix to write into the plan.**
  1. §0.5: before signing in, `pa auth status`. If any account other than the test admin is listed, `pa auth logout`
     (which signs out of all of them).
  2. Sign in with `pa auth login --account <test admin UPN>`, and have him do it in a browser profile or InPrivate window
     where his work account is not signed in. Say this to him in the guide's step.
  3. `pa auth status --json`: the agent checks that exactly one account is listed and that it belongs to the test
     tenant. It compares the tenant against the value written in the private local file (H3), never against its memory.
  4. `pa app init --display-name "Raptor" --environment-id <test sandbox id> --build-path ./dist-powerapps` (see M6),
     never the interactive pick.
  5. Before every `pa app push`: `pa auth status` and the `environmentId` in `power.config.json`, both compared to the
     private file. On any mismatch, stop and tell him. Put this check into a small script so that Q2's "the agent runs
     it" cannot skip it.
  6. The walk's built-in browser (§2) gets the same rule: a session signed in only to the test tenant.

### H2. T3 (a) does not fix Retry inside the player, and it changes the Vercel build the plan calls "unchanged"
- **Claim.** T3 (a) says: build the file list into the app, "so nothing is fetched", "fix in both builds". §3 then calls the
  merge safe "because the normal build is unchanged".
- **Concrete failure (CHECKED in the code).** Retry's `freshPageFiles` makes TWO kinds of `fetch`. One reads the list
  (`pagedownload.ts:108`). The other reads **each page file itself** with `cache: 'reload'` (`pagedownload.ts:114`).
  Under `connect-src 'none'`, the research's own 19 Nov test (OUTSTANDING [CODE-APPS-RESEARCH] (2), CHECKED) found
  same-origin fetches refused. So with the list built in, the per-file fetches still fail, `came` is false, and
  `pageload.tsx:94` brings the card back. Inside the player, Retry still never reloads.
  Meanwhile the change ships to Vercel. It alters D1633's walk-proven WebKit Retry (a failed file stays failed across a
  reload until it is fetched again) without a re-walk on WebKit, so the plan's "normal build unchanged" claim is false.
  Building the list into the bundle also has a chicken-and-egg problem: the entry file's hashed name depends on its own
  content. The plan names no method for this (INFERENCE).
- **Cause.** `src/ui/pagedownload.ts` `freshPageFiles`, `src/ui/pageload.tsx` `retry`; `vite.config.ts`
  `build.manifest: 'page-files.json'`.
- **Fix.**
  1. Keep the Vercel build's Retry byte-for-byte as it is. In the Power Apps build only, Retry skips the fetches and goes
     straight to its existing guards (no save waiting, same page, same session), then the reload. Pin this with a unit
     test of both modes.
  2. Record the result as a platform flag (D1551): inside the player, Retry cannot pre-fetch. Whether a frame reload
     alone brings a failed file back on an iPhone is answered by the walk (M4).
  3. If a both-builds change is still wanted, drop "the normal build is unchanged" from §1 and §3, and give that change
     its own WebKit re-walk of D1633's scenario on the Vercel build.
  4. Prove "unchanged" by comparison, not by an import test alone. Build the default bundle on `main` and on the branch,
     then compare the list of file names and each file's hash in `dist`. They must be identical, except for files a named
     change is meant to alter.

### H3. The sign-in list in "the build's settings" is baked into a public bundle, and nothing keeps that settings file out of git
- **Claim.** T2 puts the account list "in the build's settings (not in the repo)". T1 ignores only `power.config.json`.
- **Concrete failure.**
  - (a) In this app, "build settings" are Vite `VITE_*` values, compiled into the JavaScript. `bootpolicy.ts` reads
    `VITE_SEED_DEMO` and `VITE_BOOTSTRAP_ADMIN` from `import.meta.env` (CHECKED). Microsoft's overview (CHECKED): "The
    compiled app assets are served from a publicly accessible endpoint that doesn't support IP-based restrictions".
    The research adds: "Don't store sensitive user or organizational data in the app." So his two test UPNs, which
    carry his name and tenant domain, sit readable in a public file.
  - (b) The root `.gitignore` (CHECKED, 33 lines) has no `.env*`, no `*.local`, no `power.config.json` and no
    Power-Apps output folder. Microsoft's own template ignores `*.local` (CHECKED). A routine `git add -A` / `git add .`
    of the branch therefore commits `.env.powerapps`, which holds his account names, into the public repo. The secrets
    scan does not catch e-mail addresses. That breaks D3076's reading (4) and D2254.
- **Cause.** Plan T1/T2; `.gitignore`; `src/bootpolicy.ts`; Learn overview §Limitations.
- **Fix.**
  1. Key the list on the Entra **objectId** (GUID) of each test user, never the UPN or name. The bundle then holds two
     opaque GUIDs and no name. This also matches move plan point 26 ("known by his Microsoft account id").
  2. Keep the list in `raptor-port/.env.powerapps.local`.
  3. In the same first commit of the branch, add to the root `.gitignore`: `*.local`, `.env*` (with an `!` exception for
     a committed example file if one is wanted), `power.config.json`, and `dist-powerapps/`.
  4. Add a gate step or unit test that fails if `git ls-files` lists any of those names.
  5. After `pa app init` and after the first push, run `git status --short --ignored` to confirm the CLI wrote nothing
     new that is tracked (the CLI's full list of written files is not documented — CHECKED, the CLI reference names only
     `power.config.json`).
  6. The committed `power.config.example.json` gets placeholder values only.

---

## MEDIUM

### M1. Walk pictures, the play link and CLI output can carry his environment id, tenant and name into the public repo
- **Claim.** §2–§3 send pictures to an evidence sheet and the report. The plan has no rule for what the player's pictures
  and links may show.
- **Failure.** The evidence sheets and walk pictures are committed under `raptor-port/docs/` (the lean-copy rule exists
  because they are). Player screenshots can show his account picture, initials or name and the tenant. The play URL
  carries the environment id and app id (`/play/e/{env}/app/{app}`, the research). `pa app push` prints that URL;
  `pa auth status` prints his account. If any of it lands in `HANDOFF.md`, `OUTSTANDING.md`, a commit message, the PR body
  or an evidence sheet, it is public. D3076's reading (4) forbids ids in the project.
  INFERENCE as to what the player header shows; CHECKED as to where pictures go.
- **Fix.**
  1. Keep player pictures outside the repo, in the scratchpad, as the 19 Nov test did (OUTSTANDING [CODE-APPS-RESEARCH]).
     Otherwise crop each one to the app's own frame and look at it before it is committed.
  2. The play link goes to him in chat only. It never goes in `HANDOFF.md`, a commit, a PR body or the report file.
  3. CLI output is read by the agent and summarised, never pasted into files.
  4. Optional, consistent with D1531's tracking-off reading: `pa telemetry disable`.

### M2. T2's detail leaves four dead ends and one wrong answer
- **Claim.** T2 maps "his admin account → `ad`" and "member → `us`", with a 10-second timeout to a "not on the list" page.
- **Failures (CHECKED in the code unless marked).**
  - (a) **The account must be mapped by id.** If the mapping goes through the sign-in *name* (`signIn`/`accountByName`,
    `accounts.ts:479`), an admin rename on Admin → Users (`updateAccount` takes `name`) moves the name `us` to another
    account. That account could be an admin's, and the member's Microsoft user would then open as that person. Map
    objectId → account **id** (`acus`, `acad`) via `accountById`, then `sessionFor({kind:'ok'})`, so the role still comes
    from `adminNow`.
  - (b) **A listed user whose account is missing, suspended, archived or deleted in that browser's store.** This is
    possible: the admin can archive or post out Ranger in his own store, and the two users share a store if they use one
    browser profile (M5). Without a branch for it, the app throws or signs in a ghost. It must go to the existing
    "suspended" access screen, or to the new page.
  - (c) **The access screen's own Sign out** (`AccessScreen.tsx:142` → `logOut` → `logout.ts:22` reload) is not one of
    the "Sign out" buttons T2 hides (Shell and Drawer). After a reload, the auto sign-in maps the user to the same
    suspended account, so the press loops. Hide or replace it in this build too.
  - (d) **The page to reopen after Retry** (D1635) is read only in the sign-in card's submit (`Login.tsx`
    `takeReopen()`). With no card, it is never read. The move plan's own Retry flag says so ("the read moves to wherever
    the signed-in session starts"). Move it into T2's auto sign-in path.
  - (e) **Timeout and refusal are different answers.** The research says getContext "has timed out after about 8
    seconds" on phones (issue #387). A fixed 10 s cut to a "not on the list" page will turn a slow iPhone into a false
    "you are not allowed". That is a wrong trial answer on exactly the device the trial is for. Show two different pages:
    "not on the list" and "Microsoft did not answer — Retry". Retry waits again; the library keeps the pending call
    alive, since `DefaultPowerAppsBridge` queues it (CHECKED). Each page's words go through Opus, then a fresh Fable
    (D2441). Both pages, and whatever shows during the wait (the claw or something new), are drawn first (D1625).
  - (f) For the record, and not a trial risk: `DefaultPowerAppsBridge.initialize` posts to `window.parent` with target
    origin `'*'` and trusts whoever answers (CHECKED). The context is unauthenticated, so the mapping is fit only for demo
    data. Write that into the report, so the pattern is not carried into the database step, where identity must come from
    the data call's own token.
- **Fix.** Write (a)–(e) into T2 as named cases, each with a unit test. Give (f) one line in §3's report.

### M3. More things the player blocks or changes than the three the plan names
- **Claim.** T3 names three blocked things. The code and the research show more.
- **Failures.**
  - (a) **The inline script in `index.html`**, which sets the phone viewport (12 Aug, D1567). The research's own 19 Nov
    test found it "refused on every load" under `script-src` (OUTSTANDING [CODE-APPS-RESEARCH] (2), CHECKED). The plan
    omits it. Also, a viewport meta inside a frame is ignored by browsers in any case (INFERENCE). Page zoom and the
    iPhone's zoom-on-focus of small boxes are therefore the player's own. Walk it on the iPhone: tap a dense cell, pinch
    the page, and type in a box. Name it in T3 and in the report.
  - (b) **Tracker Export and Import on Chrome or Edge** (CHECKED in the code; Chromium behaviour from public reports).
    `canWriteInPlace()` is true because the function exists (`fileStore.js:15`). But `showSaveFilePicker` and
    `showOpenFilePicker` throw `SecurityError` in a cross-origin frame ("Cross origin sub frames aren't allowed to show a
    file picker"). `pickSave` rethrows anything that is not an `AbortError` (`fileStore.js:21`), and `saveCopyClick`
    calls it outside its try (`core.js:7164`), so the Export button appears dead. Import's `pickOpen` likewise never falls
    back to its plain file box. This matters because the Tracker's export is his only backup of his charts (D464).
    Fix: on `SecurityError`, fall back to the download and to the file box. Guard on "framed by another site" only, so the
    Vercel build does not change, and pin it with a test.
  - (c) **Printing the published schedule** (`printpdf.ts:127`, `contentWindow.print()`). It is not a download and is not
    in the plan's list. A sandboxed frame without `allow-modals` silently drops `print()` (INFERENCE: the sandbox flags
    are undocumented, per the research). Add it to the walk.
  - (d) **The "Leave site?" question** while a save is unsent (`boot.ts guardUnload`, beforeunload) and the Tracker's
    unsaved-chart question. Both also depend on `allow-modals` (INFERENCE). Walk: an unsent save, then a player reload.
  - (e) **Storage working at all.** If the frame is sandboxed without `allow-same-origin` (the flags are undocumented),
    `localStorage` throws. `chooseBackend` then falls back to memory and raises the "Not kept" band (`boot.ts`, CHECKED),
    and the whole trial saves nothing, on desktop as well. Make it the walk's first check: no "Not kept" band, and an edit
    survives a reload.
  - (f) **Phone layout tied to the viewport** (INFERENCE). Features that read `visualViewport` — `kbscroll.ts` (the
    keyboard scroll, D1048), the Leave War's `screenfit.ts`, `Sheet.tsx`, `pinchzoom` — and the 9 `safe-area-inset` uses
    act on the frame's viewport, not the screen's. Add one iPhone step each: type in a low box, the Leave War sheet, a
    grid pinch. `navigator.vibrate` (`drag.ts`, `caldrag.ts`) may be blocked in the frame; this is harmless.
- **Fix.** Add (a)–(f) to T3's "also tried" list and to the roll-call. (b) gets a code fix in this branch. Each "does not
  work" goes to §Platform flags (D1551).

### M4. Every one of the app's own reloads restarts only the frame — and nothing in the plan forces or checks one
- **Claim.** The walk "forces a Retry", but the plan does not say how. The other reload paths are not named.
- **Failure (INFERENCE as to the host; CHECKED as to the code).** Five places call `location.reload()`: Retry
  (`pageload.tsx:99`), sign-out (`logout.ts:22`, still reachable from the access screen), and three boot-failure buttons
  (`main.tsx:87,110,118`). Each reloads the frame. The new page posts a fresh `initCommunicationWithPort` to the parent.
  Whether the host answers a second handshake from the same frame is not documented. If it does not, getContext never
  resolves after any reload, and the person sees M2's timeout page until the whole player is reloaded. Separately, each
  push moves the app to a new `storageproxy` path (research, issue #272), so a tab left open across a push asks for old
  file paths. That is the real-world Retry case. The built-in browser has no way to block a download on purpose.
- **Fix.** Write a scenario that forces a real Retry:
  1. Open the app in the player; do not open the Leave War or the Tracker.
  2. `pa app push` a rebuilt version (change one comment).
  3. Open the Leave War for the first time.
  4. Record: did it load? If not, does Retry reload the frame and come back signed in on the Leave War (D1635)?
  Then, separately, trigger each reload path once and record that the auto sign-in answers afterwards.

### M5. The two test accounts do not share one app, and the next test on the same environment may share their storage
- **Claim.** §0.1 adds a member account "for the non-admin test". [DB-LIMITS-TEST] then runs "on the same environment".
- **Failure.** With no database, each browser has its own store. The admin's publish, an access request, the bell line
  and the Leave War approvals never reach the member's browser, so any two-person scenario will look broken. If both
  Microsoft users are opened in one browser profile, they share one store, and the member sees the admin's edits. That is
  the opposite answer, so the result depends on how he switched accounts.
  Also, the app's files come from `https://<environment>.powerplatformusercontent.com/` (research), which suggests one
  storage origin per environment (INFERENCE). If so, a second code app pushed there for [DB-LIMITS-TEST] — a copy of
  Raptor, or any app using the same keys — reads and writes Raptor's store. A different schema stamp then triggers the
  "TALON has been updated" refusal or the fold (`boot.ts` `refuseAhead`, `runFold`).
- **Fix.**
  1. Write into the plan and into his guide: "two accounts = two separate demo worlds; nothing one does reaches the
     other". The member test covers the member's own view only.
  2. Name the browser set-up for each account: a separate profile each.
  3. In the report, list which two-person scenarios cannot be tested before the database step.
  4. Write a line into [DB-LIMITS-TEST]: its practice app uses its own storage-key prefix, or its own environment, or it
     clears and records this trial's results first.
  5. Record the environment's settings (CSP, code apps, Managed Environments) at the time of the trial, so a later change
     for the limits test cannot silently alter its findings.

### M6. The Power Apps build writes into the same `dist` the gates and walks use, and the add-on it pulls in is not needed for a push
- **Claim.** T1 adds "Microsoft's Vite add-on" and builds with `npm run build:powerapps`. T4 runs `pa app init` with the
  default build path.
- **Failure.**
  - (a) `--build-path` defaults to `./dist` (research; the CLI reference lists the option, CHECKED). The plain build,
    `vite preview`, the e2e runs and the walks all read `raptor-port/dist`. A Power Apps build there silently swaps the
    bundle under a gate run or a walk; the memory note "no building test during a gate run" records the same trap. Fix:
    `vite build --mode powerapps --outDir dist-powerapps`, `pa app init --build-path ./dist-powerapps`, and
    `dist-powerapps/` git-ignored (the current `dist/` line does not cover it, CHECKED).
  - (b) The plugin's code (1.0.13, CHECKED) does only three things. In `config()` it sets `base: './'`, which Raptor
    already sets, and dev-server CORS. Its dev server serves `power.config.json` and prints a Local Play URL containing
    the environment id. It changes nothing else in a `vite build`. The trial pushes a built bundle and does not use Local
    Play. So the add-on adds a dependency, a Vite 8 compatibility unknown (its peer is `vite >=5`; Raptor is on `^8.2.0`),
    and a console line carrying the environment id — all for nothing. Fix: leave it out of the trial. If it is kept for
    Local Play later, load it with a dynamic import inside `mode === 'powerapps'` only, so `vitest` (which loads
    `vite.config.ts`) and the Vercel build never import it.
  - (c) The client library has no dependencies (CHECKED). It must sit behind a build-time constant
    (`import.meta.env.MODE === 'powerapps'`) with a dynamic import, so the default bundle drops it. Prove that by H2.4's
    hash comparison as well as by T1's import test.

### M7. Checks the research asks for, or the trial needs, that §2 does not list
- **Failures and fixes.**
  - (a) **The session left overnight.** The research: "What happens when the session expires mid-shift is undocumented —
    leave a phone overnight and tap." Add it to his iPhone look, and report what happens to an unsent edit.
  - (b) **Which iPhone link.** The `/a/` link form is captured by the Power Apps mobile app; the
    `/play/e/{env}/app/{app}` form stays in Safari (research, issues #195). These are different players with different
    storage. Name both in his guide, test both, and report each separately (`?hideNavBar=true`, header setting).
  - (c) **The test switches do not reach the app.** `?savefail`, `?nostore`, `?fresh=1`, `?kbdebug`, `?swdebug` and
    `?dragdbg` read `location.search` (`boot.ts:88` and others, CHECKED). Inside the player, the play URL's parameters
    arrive through `getContext().app.queryParams` instead (Learn "Get context data", CHECKED), and unknown parameters
    are reported rejected (research). So the failed-save band and its Retry cannot be walked as on Vercel. Either read
    those switches from `queryParams` in the Power Apps build, or state that they are not walked there.
  - (d) **A sweep for every blocked thing, not only the named ones.** In the Power Apps build, a `securitypolicyviolation`
    listener counts each refusal by directive. The walker reads the count at the end of each page. This catches what
    neither this plan nor this read names.
  - (e) **The walk tools.** First check that the built-in browser's page reading and clicking reach into the app's
    cross-origin frame. If they do not, plan the walk as pictures and positions, and size its time accordingly.

---

## LOW

### L1. Setup gaps in §0
- The steps do not include installing Node 22 or newer on his PC (`node --version`) or the CLI itself (CHECKED: the
  research needs Node 22+). Add `npm install --global @microsoft/power-apps-cli@<exact version>`, pinned like the library,
  with `pa --version` recorded.
- Creating the environment asks for a security group, now a required field (Learn "Create … environments", CHECKED). Say
  "None", or a group with his two test users, to mirror the target.
- The fallback "Trial (subscription-based)" environment exists only through an admin (offer-based) trial. The page says
  "each offer-based trial (also known as 'admin trial') subscription entitles the tenant to three" (CHECKED). The
  Premium trial in §0.2 must therefore be the admin center's, not the self-service one.
- The member may need to be added to the Dataverse environment, or given a basic role, before the player opens the app for
  him (INFERENCE). Add a check: "the member opens the shared app; if refused, note the message."
- A second Business Basic seat is probably unnecessary: a test user needs only Power Apps Premium to run a code app
  (INFERENCE; Learn overview lists the end-user licences, CHECKED). Saves one seat.

### L2. Signing out
- With the app's Sign out hidden, signing out is the player header's. If the header is hidden later
  (`pa app set-setting --show-header false`), no sign-out remains. Decide the header setting in T4, and say how he
  switches test accounts (M5's separate profiles).

### L3. The trial's identity pattern must not become the template
- The bridge's answer comes from the parent frame, untrusted (M2 (f), CHECKED). Write one line into the move plan's
  point 26 or §Platform flags: at the database step, identity comes from the data service's own token (for example
  `systemUserId`), not from getContext alone.

### L4. Environment differs from the IT side's in ways that can flip a result
- The test environment's data policy, Conditional Access and roles are not set to match the target (how-we-work-when-needed:
  "set up to match the IT side's restrictions … or a pass there proves nothing"). Hosting has no connectors, so the risk is
  small. The report should still say which settings were used and that a "works" holds for those settings.

---

## Sources (web)
- https://learn.microsoft.com/en-us/power-apps/developer/code-apps/reference/cli
- https://learn.microsoft.com/en-us/power-apps/developer/code-apps/overview
- https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context
- https://learn.microsoft.com/en-us/power-platform/admin/create-environment
- https://registry.npmjs.org/@microsoft/power-apps/latest ; https://registry.npmjs.org/@microsoft/power-apps-vite
- https://unpkg.com/@microsoft/power-apps-vite@1.0.13/dist/plugin/powerApps.js ;
  https://unpkg.com/@microsoft/power-apps@1.6.0/dist/internal/plugins/DefaultPowerAppsBridge.js
- https://github.com/microsoft/PowerAppsCodeApps/tree/main/templates/vite
- File picker in cross-origin frames: https://github.com/streamlit/streamlit/issues/8210 ;
  https://github.com/jitsi/jitsi-meet/issues/16323 ;
  https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
