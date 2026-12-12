The plan needs revision before the build. The main blockers are the environment fallback, protection of the account mapping, and the proposed Retry fix.

This was a read-only review of the exported copy described in the brief. I read the plan, research, relevant rulings and backlog, and the affected code. I did not read another reviewer’s report, change files, run builds or tests, or access a Microsoft tenant.

1. **HIGH — The proposed environment fallback is not established by the listed subscriptions.**

   **CHECKED:** Section 0 says that, if the tenant lacks the capacity for a Sandbox, the fallback is **Trial (subscription-based)**. Microsoft distinguishes this from an ordinary Trial environment. Its documentation says creating the subscription-based kind requires a tenant administrator and an active **Dynamics 365 trial subscription**. Neither is established by simply assigning the two Power Apps Premium trials. Sandbox creation requires at least 1 GB of available database capacity. Enabling Managed Environments also requires an appropriate administrator role; Environment Admin alone is insufficient. See [trial environments](https://learn.microsoft.com/en-us/power-platform/admin/trial-environments), [environment creation](https://learn.microsoft.com/en-us/power-platform/admin/create-environment), and [Managed Environments permissions](https://learn.microsoft.com/en-us/power-platform/admin/managed-environment-enable).

   **INFERENCE — failure:** The owner can finish the stated purchases and licence assignments, then find that neither the preferred environment nor the stated fallback can be created.

   **Fix to the plan:** (1) Check the actual available capacity and administrator role before selecting the environment. (2) If Sandbox is unavailable, verify an eligible ordinary Trial or explicitly obtain the entitlement required for the subscription-based alternative. (3) Record its expiry and conversion requirements, including what is needed to retain the same environment for the following database test. Buying licences alone does not perform that conversion.

   **CHECKED, lower-impact correction:** The developer-environment retirement cited in §0 applies to **unmanaged** developer environments; Microsoft says managed developer environments are unaffected. Sandbox may remain the chosen route, but its justification should reflect that distinction. [Developer Plan documentation](https://learn.microsoft.com/en-us/power-platform/developer/plan)

2. **HIGH — “Build settings, not in the repo” does not sufficiently protect the account mapping.**

   **CHECKED:** T2 does not specify how its private mapping reaches the browser. Values exposed through Vite’s `VITE_` settings are compiled into client JavaScript. Microsoft also states that code-app compiled assets are available through an unauthenticated public endpoint. The current repository ignore rules do not generally exclude `.env` or `.local` files. Ignoring only `power.config.json` therefore leaves both accidental commits and public compiled values unaddressed. See [Vite environment settings](https://vite.dev/guide/env-and-mode) and [Microsoft’s compiled-asset warning](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/system-limits-configuration).

   **INFERENCE — failure:** A straightforward implementation could commit the settings file or publish the owner’s email, tenant identifier and account identifier in JavaScript. Diagnostic output and screenshots can expose the same information even if Git remains clean.

   **Fix to the plan:** (1) Specify and ignore the exact private settings files before creating them. (2) Keep examples entirely fictitious. (3) Have the security design explicitly address public compiled assets—for example, using digests of the tenant/object identifier pair rather than raw account names, without presenting those digests as a server-side security boundary. (4) Inspect both builds and any source maps for identifying values. (5) Check staged files, command output, screenshots and the closing report before publishing them. Never place passwords, tokens or client secrets in these settings.

3. **HIGH — The sign-in mapping needs an explicit identity and session contract.**

   **CHECKED:** T2 specifies two mappings and a timeout but leaves the matching fields, local-account validation and session transition unspecified. Microsoft exposes an Entra `objectId` and tenant context; `systemUserId` is optional and is a different identifier. [Context API](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context)

   **CHECKED:** In `src/state/accounts.ts`, account names can be changed and reused; `sessionFor` constructs a session but does not itself reject a disabled account. `resetSession` in `src/state/store.ts` performs additional cleanup and synchronisation. The selected `ad` account is also the demo **master** account, rather than an ordinary administrator.

   **INFERENCE — failure:** Matching by email, display name or mutable demo username could select the wrong person. Constructing a session directly could retain the previous person’s working state. An unchecked late response could open the app after the timeout screen, or restore an earlier identity after a newer sign-in attempt.

   **Fix to the plan:** (1) Match the exact tenant/object identifier pair. (2) Map it to a stable local account identifier and expected person; reject missing, disabled or mismatched records. (3) Use the established session-construction and reset paths. (4) Define rejection, malformed context, timeout and late-response behaviour, with no local-login fallback. (5) Test switching owner → member in the same browser, unknown users, disabled mapped accounts, and stale responses. Verify that the member cannot perform administrator actions. (6) Label Saber’s results as master-account coverage; do not count them as proof of ordinary-admin restrictions.

   This is a missing requirement for Fable’s detailed design, not a claim that an authentication bypass has already been implemented.

4. **MEDIUM — Embedding the file list does not fix the blocked Retry operation.**

   **CHECKED:** T3(a) says embedding the list means “nothing is fetched.” In `src/ui/pagedownload.ts`, `freshPageFiles` fetches the manifest **and then fetches each listed JavaScript and stylesheet file**. Embedding the manifest removes only the first request. The remaining requests still conflict with the default `connect-src 'none'` policy. [Default content policy](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/content-security-policy)

   **CHECKED:** The current recovery deliberately obtains the current manifest. A list embedded in an already-open older build does not automatically provide that property. `src/ui/pageload.tsx` then reloads the frame; restoration currently passes through `takeReopen` in `src/ui/Login.tsx`, which T2 removes from the Power Apps route.

   **INFERENCE — failure:** Retry can remain blocked, recover the wrong build after a deployment, or lose the page being reopened.

   **Fix to the plan:** (1) Inspect the complete recovery operation, not just its manifest request. (2) Establish a Power Apps recovery method under the unchanged default policy before committing to an implementation. (3) Move reopen-state handling into successful Microsoft session establishment. (4) Test a failed lazy page download, recovery after connectivity returns, and an older open build after a newer version is published. (5) Repeat with unsaved or pending saves and confirm the existing protection against unsafe reloads remains effective.

5. **MEDIUM — The plan contradicts its “normal build unchanged” promise, and its proposed proof is insufficient.**

   **CHECKED:** T1 promises the same normal bundle; T3(a) explicitly changes Retry in **both** builds. A test excluding `@microsoft/power-apps` cannot prove that shared authentication, document, recovery or configuration behaviour stayed unchanged.

   **CHECKED:** `vite.config.ts` currently has one build output. The plan introduces a second mode without specifying a separate output location. Vite environment values can also come from files shared across modes or from the invoking process. [Vite mode and environment rules](https://vite.dev/guide/env-and-mode)

   **INFERENCE — failure:** The Power Apps build can overwrite the normal output, or private settings and shared behaviour changes can reach the normal build despite passing the stated import test.

   **Fix to the plan:** (1) Keep the Retry adaptation specific to Power Apps if the normal-build promise stands. Otherwise identify the shared change explicitly and review it on that basis. (2) Give Power Apps a separate ignored output directory and bind publishing to it. (3) Restrict the plugin, entry path and settings to the exact Power Apps mode. (4) Build the default application without private configuration, and again with harmless sentinel values present; check that none enter its output. (5) Build in both orders and verify that each command produces and publishes the intended application.

6. **MEDIUM — The command sequence needs installation, version and target checks before it becomes a usable recipe.**

   **CHECKED:** The plan begins with `pa auth login` without an installation prerequisite. Its publishing commands omit the environment and output binding. Microsoft’s CLI supports explicit environment/build-path configuration, while sharing requires a principal and has a play/edit access choice. The current `pa` command family is appropriate; the issue is the missing preparation and arguments. [CLI reference](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/reference/cli)

   **INFERENCE — failure:** On a fresh machine the first command may not exist. With several accounts or environments available, initialization or publishing could use an unintended target. With separate build outputs, publishing could select the wrong files.

   **Fix to the plan:** (1) Specify a compatible Node version and exact CLI, SDK and plugin versions. (2) Verify them against this repository’s Vite version. (3) Install and authenticate, then privately verify the active account and intended environment. (4) Initialize before the first Power Apps build, with the intended environment and output path. (5) Build, push and share with the exact member principal and play access. Provide complete commands once the private values are known.

   **Verification limit:** I reached Microsoft’s CLI documentation and official Vite template, but could not retrieve current npm registry metadata. I have therefore **not confirmed current package versions, Node requirements or compatibility with this repository’s Vite 8 dependency**.

7. **MEDIUM — A known blocked script and the phone keyboard path are missing from the adaptation and acceptance checks.**

   **CHECKED:** `index.html` contains an inline script that adjusts the phone viewport. The default Power Apps script policy blocks inline scripts. The existing research backlog already records this issue, but T3 omits it.

   **CHECKED:** `src/ui/kbscroll.ts` uses `window.visualViewport` to detect the keyboard and decide when to reposition inputs. In an iframe, visual-viewport measurements do not behave like those of the top-level mobile page. [VisualViewport documentation](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport)

   **INFERENCE — failure:** A desktop browser narrowed to phone width can pass while a real iPhone leaves a bottom input behind the keyboard or handles zoom differently. Other zoom guards exist, so this is not a claim that all zoom prevention necessarily fails.

   **Fix to the plan:** (1) Include the inline viewport script in the blocked-feature inventory and move the necessary code into an allowed external asset. (2) Test the resulting behaviour in the actual player. (3) Make real-iPhone checks cover bottom-of-screen inputs, dialogs, keyboard opening/closing, rotation and pinch gestures. (4) State separately which results came from Safari and which from the Power Apps mobile application. Do not infer either from a desktop phone-size walk.

8. **MEDIUM — The storage check can report success while newly uploaded documents are not being saved.**

   **CHECKED:** Ordinary application data and uploaded documents use different storage paths. `src/storage/docstore.ts` uses IndexedDB. In `src/state/docs.ts`, a document-store initialization failure leaves `durable` unset; subsequent documents can remain only in memory. The ordinary storage-warning path does not establish that the document store works.

   **INFERENCE — failure:** An ordinary edit survives reload and an uploaded document displays successfully, yet that document disappears after reopening. The plan’s “an edit made … a document shown” can miss this.

   **Fix to the plan:** (1) Upload a fresh photo and PDF inside the player. (2) Confirm each survives reload and a complete close/reopen, independently of ordinary edits. (3) Exercise denied or failed IndexedDB access and a failed document write. (4) Report ordinary data and document persistence separately, including whether failures are visible to the user. (5) Record immediate persistence separately from longer-term iPhone eviction; a short successful test cannot establish the latter.

   This concerns newly created trial data, not defects confined to old demo data.

9. **MEDIUM — Export and exit checks need to test the actual outcomes, not just the controls.**

   **CHECKED:** T3 describes exports as downloading a file, but there are separate mechanisms. `src/ui/export.ts` creates a blob download. `src/ui/printpdf.ts`, called from the Shell’s PDF action, creates an iframe and invokes printing. Its error handling can leave the user without a useful failure message. The backlog already holds unrelated PDF faults, which should not become new trial repair work.

   **CHECKED:** Hiding Raptor’s Sign out also removes access to its existing exit sequence in `src/ui/logout.ts`, including the Tracker save/discard/stay decision. Microsoft’s host controls do not call that application function.

   **INFERENCE — failure:** CSV may work while PDF printing fails; clicking an export control proves neither a usable file nor correct report contents. Closing or changing account through the host may bypass the app’s normal handling of unfinished Tracker work.

   **Fix to the plan:** (1) Verify a downloaded CSV by opening it and inspecting its contents. (2) Test PDF printing separately and distinguish existing faults from player-specific failures. (3) Test host close, account switch and expiry/resume with both a pending ordinary save and an unfinished Tracker edit. (4) Record the observed loss or recovery behaviour without treating hidden Sign out as equivalent to the existing exit flow.

The final trial report should identify the tested browser/player, device, environment type, package versions and default-policy setting. It should distinguish **observed working**, **observed failing**, and **not tested**; the current three-way outcome scheme does not cover missing evidence.

These findings are based on source inspection and the linked documentation. No live player, tenant, iPhone, build or test result was produced by this review. No files were changed.

Rulings: none this session.