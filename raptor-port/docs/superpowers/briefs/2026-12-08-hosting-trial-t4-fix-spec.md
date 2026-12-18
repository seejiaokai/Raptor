# T4 fix specification — the publishing script after its four reads (chat 313, 8 Dec 26)

**Builder:** a fresh Fable helper (high-risk step: the one guard between the trial app and his work account — the plan's
T4, his D3366). **Then:** a fresh, blind Opus read of the fix, never the builder. **Host:** chat 313 (Opus), which
reproduced the readers' probes and wrote this list.

**Sources, read whole before building:** the four reports, `2026-12-07-hosting-trial-t4-read-{opus,fable,fable-astra-seat,security}.md`
(beside this file), the brief `2026-12-07-hosting-trial-t4-read-brief.md` (the contract and Microsoft's documented
facts), and the code: `raptor-port/scripts/pa-publish.mjs`, `pa-publish-lib.mjs`, `pa-publish.test.mjs`. The readers'
probe tests: `C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/probes/{opus,fable,astra-seat,security}.test.mjs`
— each case states the safe behaviour; bring the ones that fit into `pa-publish.test.mjs` (their imports point at the
readers' own copies — adapt them).

**Facts the readers established from Microsoft's pages (8 Dec 26):** `PA_CLI_ACCOUNT` only fills `pa auth login` /
`pa auth switch` — it does NOT pin the account a send uses (so do not rely on it); `pa auth status` in words: one account
→ "Signed in as <email>", several → a list with the active one marked `*`, none active → it prompts to run
`pa auth switch`; `PA_CLI_APP_BUILD_PATH` sets the build folder (default `./dist`); `appSettings.showHeader` is the
header's documented field; `public` and `off` are valid values of `PA_CLI_CLOUD` and `PA_CLI_TELEMETRY`; no field of
`pa auth status --json` and no field of `power.config.json` for the environment or build folder is documented.

## The fixes — each with a test that fails before it and passes after (write the test first)

1. **The account check, shape-free (all four readers).** In `checkAuth`:
   a. Parse the JSON; if the whole text does not parse, parse from the first `{` or `[` (a notice line before it).
   b. Sweep **keys and values**, at every depth, for e-mail-shaped text: every one must equal `PA_ADMIN_SIGNIN` (case
      ignored); at least one.
   c. Collect **every id (GUID) in keys and values**, at every depth — bare or inside a longer string (`<oid>.<tid>`,
      an authority or issuer address, `Default-<id>`): each must be `PA_TENANT_ID` or `PA_ADMIN_OBJECT_ID`, else refuse
      ("the answer names an account or tenant the private file does not — nothing sent"). This fails closed on an id of
      Microsoft's own (an app id); the first real answer is then pinned by a test with made-up values (the lib's head
      says so already — keep that note, reworded to this rule).
   d. Refuse a `false` under any key naming an active / current / selected / signed-in state
      (`/^(is)?(active|current|selected|default|signedin|loggedin|authenticated)$/i`).
   e. Keep the more-than-one rule, widened: any list with more than one entry of any kind, and any object whose key
      PATH names an account, user or identity (`/account|user|identit/i`) holding more than one object-valued child.
   f. **Also ask in words (Opus 2): `pa auth status` without `--json`** — the one answer Microsoft documents. Its text
      must hold exactly one e-mail-shaped name, `PA_ADMIN_SIGNIN`, on a line reading "Signed in as <it>", and no `*`
      list. Both answers must pass. A new pure function `checkAuthWords(text, priv)`.
2. **The private file must not vouch for itself (security S2).** `parsePrivate`: `PA_ADMIN_SIGNIN` must end in
   `.onmicrosoft.com` (a test tenant's own domain; a work address never does). Then, in the script, before any send:
   ask Microsoft's public sign-in discovery, `https://login.microsoftonline.com/<that domain>/v2.0/.well-known/openid-configuration`,
   and require the tenant id inside its `issuer` to equal `PA_TENANT_ID`; no answer, or another id → stop. Injected as
   `deps.discover(domain)` (the real one uses `fetch`, a 20-second limit), so the tests fake it. Refuse a name given
   twice in the private file; a malformed line is reported by its line number only, never its text.
3. **The build folder (Fable 2, security S3, Opus 4).** `childEnv` sets `PA_CLI_APP_BUILD_PATH=./dist-powerapps`.
   `checkConfig`: every value under a key path naming a build path (`/build.?path/i`) must be `dist-powerapps`
   (`./`, a trailing `/` or `\` allowed) — and at least one must be there (fails closed; pinned at the first real
   `init`). After the fresh build and before the push, search every file of `dist-powerapps/` for each private value
   raw (the four ids and the sign-in name) — any found → stop. The build runs with the private names (`PRIVATE_NAMES`)
   and every `VITE_` name removed from its settings, so it reads the private file, not his shell.
4. **The environment, path-aware (Fable 3, Fable-Astra-seat 4).** `walk` yields the key PATH. `checkConfig`: every id
   anywhere under a path naming an environment (`/environment/i` in any segment) must be `PA_ENVIRONMENT_ID`; at least
   one; `environment: { id: E }` passes, `target: { environment: { id: OTHER } }` refuses.
5. **The header (Fable-Astra-seat 4).** Any key path naming `show…header` must hold `true` or `'true'` (any case);
   any naming `hide…header` must hold `false`, `'false'` or be absent.
6. **A clean tree, and git read on every path (Opus 3, security S4, Fable-Astra-seat 3).** Before any send:
   `git status --porcelain --untracked-files=all` from the repo root must be empty — "commit first: only committed work
   is published" (this also means uncommitted work is never published). After every send — success, failure or time
   out — read it again; any line → FAILED, naming the paths, "do not commit them". After `init`, also list, names only,
   what is new among the ignored files under `raptor-port/` (`git status --porcelain --ignored -- raptor-port`, before
   and after), to meet the plan's `--short --ignored`.
7. **The account checked again after every send (all four).** Order of a send: clean-tree check → config check (where
   the step has a config) → discovery → account check (both answers) → the send → the account check again (both
   answers), success or failure → the git check. If the account no longer passes: FAILED, "sent, but the signed-in
   account changed during the send — tell him; check the tool with `pa auth status`". Nothing sits between the account
   check and the send. The send's arguments are built inside the send step from the fresh read of the private file.
8. **A time limit that stops the tool itself (Opus 1).** The real `run` uses `spawn` (not `spawnSync`); on its time
   limit it ends the whole tree (`taskkill /pid <pid> /T /F` on Windows, `process.kill(-pid)` elsewhere with a
   detached group) and reports `timedOut`; the script then says "the tool was stopped after N minutes — it may have
   sent part; check before running again", and still runs the after-send checks. `main` becomes `async`; the tests
   follow. Standard input closed, so a prompt fails at once rather than waiting.
9. **Which `pa` runs (Fable 7, Fable-Astra-seat 6, Opus 6).** Resolve it once: `where pa` (Windows) or
   `command -v pa`; refuse a path inside the repository; print the path with the version; run that full path (quoted;
   refuse a path holding `"`, `%`, `!`, `^`, `&`, `|`, `<`, `>`). The version: printed, to be recorded — no
   comparison yet (his install is still to come; say so in the head).
10. **The entry point (Fable 1).** Run `main` when `realpathSync(fileURLToPath(import.meta.url))` equals
    `realpathSync(process.argv[1])`; every finished step ends with one loud line, `DONE — …` or `STOPPED — …` or
    `FAILED — …`, so silence never reads as success. A test runs the real file through a folder link (a junction on
    Windows) with a missing private file and expects `STOPPED`.
11. **What is printed (all four).** Every line the tool prints, and its error words, pass through a mask: each private
    id → `<test tenant>`, `<test environment>`, `<test admin id>`, `<member id>`; the sign-in name →
    `<test admin>`. The push's closing line says the published address is to be given to him in the chat only, never
    written into a record, a commit or a document.
12. **Tests that hold their names (all four).** Rename "in any shape the tool may answer" to what it is; test the order
    of every step (init, push, share), each check's position relative to the send; that `pa auth status` itself runs
    with the cleaned settings; that the private file is read afresh before each send; push's config check after the
    build; the more-than-one rule on a case only it refuses; the git failure's words and the failed-send path; the
    header as the text `"false"`; the discovery refusal. Use `contoso.onmicrosoft.com` (Microsoft's own documentation
    name) for the made-up sign-in domain, never a name that could be his.

## Keep

Everything the readers found sound: the environment id on init's command line and in the tool's own setting on every
call; inherited `PA_CLI_*` and `CI` removed (any case); fails closed on an unreadable or name-less answer; init refused
when a config exists; checks before share; telemetry off; no password, token or key anywhere. The private-file example
(`raptor-port/.env.powerapps.example`) gains nothing new, but its `PA_ADMIN_SIGNIN` example becomes
`test-admin@example.invalid` → keep (it is refused as the example's own value), and `private-files.test.ts` stays as is.

## Not in scope

The real answer's shape (pinned at his first run), the version pin (after his install), Microsoft's own behaviour.
