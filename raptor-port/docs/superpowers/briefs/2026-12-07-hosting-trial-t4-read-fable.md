Model: Fable 5.2 (claude-fable-5-2) — the fresh, blind, high-risk read. Hosting trial T4, branch `claude/m365-hosting-trial-264`, commit 26b817dab.

# Code read — the publishing script (T4)

I read whole: `scripts/pa-publish.mjs`, `scripts/pa-publish-lib.mjs`, `scripts/pa-publish.test.mjs`, `scripts/powerapps-build-check.mjs`, `.env.powerapps.example`, `src/powerapps/private-files.test.ts`, the `package.json` and `docs-guard.yml` lines, the root `.gitignore` block, the plan's §0.5, T0, T4, Q2. I did not open HANDOFF.md or any other reader's report. I changed no project file (the working copy already showed one changed rules page and one new brief that are not mine). The project's 22 tests pass. Every finding below marked "reproduced" was run as a failing `node:test` case against a copy of the two script files in my scratch folder (`…/scratchpad/reader-fable/f.test.mjs`, 16 cases, all fail today; `mut.mjs`, the safeguards-removed run).

I also had Microsoft's pages read on 8 Dec 26 (the CLI reference, its environment-variables page, the sign-in page, the quickstart). What they add to the brief is said where used.

## The short answer

**I found no path by which a send reaches his work environment.** The target is locked twice (the command-line id on `init`; the checked `power.config.json` plus `PA_CLI_ENVIRONMENT_ID` on `push` and `share`, with every inherited `PA_CLI_*` setting removed), and an environment id is unique across all of Microsoft, so even a wrong account could not land a send anywhere else. The account check is the weaker of the two locks: it has holes (findings 3, 4), but each is bounded by the environment lock. The findings that matter most are about something else: the script can report success having done nothing (1), and can send the wrong build (2).

## Findings, by harm

### 1. MEDIUM — run through a linked folder, the script does nothing and reports success (reproduced on this PC)

- **What fails:** `npm run publish:powerapps -- push` prints nothing and exits 0. The header says "Exit 0 = done". An agent reading the exit code reports the version published; nothing was built, checked or sent.
- **Scenario:** the script is started from a folder reached through a Windows junction or symlink (chat copies on D, a linked working folder). I made a junction to a copy and ran `node link/raptor-port/scripts/pa-publish.mjs check`: no output, exit 0. The same file by its real path: "STOPPED …", exit 1.
- **Cause:** `pa-publish.mjs` last lines — `if (import.meta.url === pathToFileURL(process.argv[1]).href)`. Node gives `import.meta.url` with links resolved and `process.argv[1]` without, so they differ and `main` is never called.
- **Fix:** compare real paths — `import { realpathSync } from 'node:fs'`; `if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))`. And make success loud: `main` prints one last line on every success (`DONE — <step>`), and the header tells the reader to trust that line, never the exit code alone.
- **Test:** a `node:test` case that spawns the script through a junction made in a temp folder and asserts the output contains `STOPPED` and the exit is 1 (Windows only; skip elsewhere).

### 2. MEDIUM — the build that goes out is not checked to be the Power Apps build (reproduced)

- **What fails:** `push` rebuilds `dist-powerapps/` "so an old one is never what goes out", but nothing confirms the tool uploads that folder. If it uploads `./dist`, what reaches his test environment is whatever normal build is lying on disk: the demo sign-in card (the seeded admin name and password), the probe bridge, no Microsoft-account gate — and it may be an old build of another branch.
- **Scenario A (the config):** `power.config.json` holds `{"environmentId": <test>, "buildPath": "./dist"}` — written by an `init` run by hand without `--build-path` (Microsoft's default is `./dist`), or edited. `checkConfig` passes it; the push goes.
- **Scenario B (the tool):** Microsoft documents a setting `PA_CLI_APP_BUILD_PATH`, default `./dist`, and does not document where `push` takes the build folder from. `childEnv` removes every `PA_CLI_*` name and sets none for the build folder. If `push` reads the setting rather than the file, it sends `./dist`. (This rests on undocumented behaviour — it cannot be settled before the first real run.)
- **Cause:** `checkConfig` (lib) looks at the environment and the header only; `childEnv` sets the environment but not the build folder.
- **Fix:** (a) `childEnv`: `env.PA_CLI_APP_BUILD_PATH = './dist-powerapps'`. (b) `checkConfig`: any string under a key matching `/build.?path/i` must, with `./`, `\` and a trailing slash normalised, equal `dist-powerapps`; and once the first real file is seen, require the key to be present. (c) after a push, the script prints which folder it built, and the first real push is looked at in the test environment for the Microsoft gate, not the sign-in card.
- **Tests (fail today):**
  ```js
  test('the config: a build folder other than the Power Apps build → refused', () => {
    assert.equal(checkConfig(JSON.stringify({ environmentId: E, buildPath: './dist' }), PRIV).ok, false)
  })
  test('the tool’s settings: the build folder is set', () => {
    assert.equal(childEnv({}, PRIV).PA_CLI_APP_BUILD_PATH, './dist-powerapps')
  })
  ```

### 3. MEDIUM — the tenant check misses the tenant in the shapes Microsoft's sign-in library most often uses (reproduced)

- **What fails:** the lib's header promises "any id under a key naming a tenant must be the test tenant's". It holds only for a flat text value under a key with "tenant" in it. These all pass with another tenant's id:
  - `{ accounts: [{ username: <admin>, tenant: { id: <other>, displayName: … } }] }` — the id sits under `id`; the walk forgets the parent key for an object.
  - `{ account: { username: <admin>, homeAccountId: "<object id>.<other tenant>" } }` — Microsoft's own library's field; the project's "passes in any shape" test even uses it, with the right tenant.
  - `authority: "https://login.microsoftonline.com/<other tenant>"`, `realm: <other tenant>`, `tid: …`.
- **Harm:** small while reading 1 holds (the name proves the home tenant), so I rank it below 1 and 2 — but the test titled "the right name but another tenant → refused" holds only for one shape, and the same forgetting applies to the environment: `{ environmentId: <test>, environment: { id: <other> } }` passes `checkConfig`.
- **Cause:** `walk()` in the lib yields a child's own key only; `checkAuth`/`checkConfig` test `/tenant/` and `/environment/` against that one key.
- **Fix:** make `walk` yield the whole path of keys (`yield [path.concat(k), v]`), and test the pattern against any key on the path. In `checkAuth` also treat as tenant places: keys `homeAccountId` (the part after the dot), `realm`, `tid`, `authority`/`issuer` (any id in the address). Stronger and simpler, and what I recommend: **every id anywhere in the auth answer must be one of the private file's five values or be under a key the script names as harmless** once the real answer is pinned; until then, the path rule.
- **Tests (fail today):**
  ```js
  test('the account: another tenant, nested or in homeAccountId → refused', () => {
    assert.equal(checkAuth(JSON.stringify({ accounts: [{ username: SIGNIN, tenant: { id: WORK_T } }] }), PRIV).ok, false)
    assert.equal(checkAuth(JSON.stringify({ account: { username: SIGNIN, homeAccountId: `${A}.${WORK_T}` } }), PRIV).ok, false)
    assert.equal(checkAuth(JSON.stringify({ account: { username: SIGNIN, realm: WORK_T } }), PRIV).ok, false)
  })
  test('the environment: another one nested beside the right one → refused', () => {
    assert.equal(checkConfig(JSON.stringify({ environmentId: E, environment: { id: WORK_E } }), PRIV).ok, false)
  })
  ```

### 4. MEDIUM-LOW — "his test admin, alone, signed in" is not positively shown; and nothing looks again after the send (reproduced)

The check proves only: the admin's name appears somewhere in a text value, no other e-mail appears in a text value, and no list holds two objects. Three answers pass that should not:

- **Nobody signed in, the name only a hint:** `{ signedIn: false, accounts: [], hint: "run pa auth login --account <admin>" }` → passes. Then `pa app init` "signs you in automatically if you're not already signed in" (Microsoft's words; whether `push` does is not documented). On his PC that opens his everyday browser, where his work account is signed in; a silent or one-click sign-in adds **his work account to the tool**. The send itself still aims at the test environment, which the work account cannot write to, so it fails — but his work account has now been used against Microsoft by the agent's run, which D3366's readings say never happens, and it stays signed in to the tool.
- **Accounts kept as a map, not a list:** `{ accounts: { "<id>": { username: <admin> }, "<id2>": { name: "Work Me" } } }` → passes (two accounts; the list rule sees no list).
- **Accounts keyed by e-mail:** `{ accounts: { "<admin>": {…}, "me@work…": { active: true } }, note: "<admin>" }` → passes: keys are never read for e-mails.
- **And after the send** the account is never asked again, so a sign-in the tool made during the send goes unseen until the next run. Between the check and the send, `git status` over this very large project also runs (seconds to a minute) — a small gap that need not be there.
- **Cause:** `checkAuth` (lib) reads values only and has no notion of "signed in"; `send()` (script) orders check → git listing → send, and stops there.
- **Fix:** (a) read e-mails from keys as well as values; (b) refuse any object, at any depth, holding two or more object-valued entries whose own contents hold an e-mail or an id (a map of accounts), as lists are refused; (c) refuse when any key matching `/signed.?in|authenticated|logged.?in/i` is `false`, and when any key matching `/accounts?|users?/i` is an empty list; (d) in `send()`: take the git listing first, then the checks, then the send with nothing between; then run `accountOk()` again and fail loudly — "another account was signed in during the send; sign all out" — if it no longer holds; (e) `init` refuses unless the first real answer's "signed in" field (to be pinned) is positively true.
- **Tests (fail today):**
  ```js
  test('the account: named only as a hint, nobody signed in → refused', () => {
    assert.equal(checkAuth(JSON.stringify({ signedIn: false, accounts: [], hint: `run pa auth login --account ${SIGNIN}` }), PRIV).ok, false)
  })
  test('the account: two accounts kept as a map → refused', () => {
    assert.equal(checkAuth(JSON.stringify({ accounts: { [`${A}.${T}`]: { username: SIGNIN }, [`x.${WORK_T}`]: { name: 'Work Me' } } }), PRIV).ok, false)
    assert.equal(checkAuth(JSON.stringify({ accounts: { [SIGNIN]: {}, 'me@work.example.gov': { active: true } }, note: SIGNIN }), PRIV).ok, false)
  })
  ```
  and, with the project's `world()`: after `main(['push'])`, the call just before `pa app push` is `pa auth status`, and another `pa auth status` follows it.

### 5. LOW-MEDIUM — the tool's own words are printed unmasked; the script tells the agent to pass one on (reproduced)

- **What fails:** `send()` prints the tool's whole output, and on failure up to 600 characters of its error. Microsoft's play address is `https://apps.powerapps.com/play/e/<environment id>/a/<app id>` (often with `?tenantId=`), and its status line is "Signed in as <e-mail>". So the environment id, the tenant id and the sign-in name land in the agent's chat — and the script's own last line says "the address it printed above … is the one to open". From the chat they are one copy away from the handoff, an evidence sheet or a commit message in a public project (D3364).
- Also `parsePrivate`: a mistyped line (`PA_TENANT_ID: 1111…`) is echoed, 40 characters of it — the name and most of the id.
- **Fix:** one `mask()` over everything `say` prints: each of the five private values replaced by its name in brackets (`<PA_ENVIRONMENT_ID>`), any other e-mail by `<an e-mail>`. The full address is written to an ignored file (`raptor-port/.pa-last-publish.local`) for him to open; the closing line says where. `parsePrivate`'s error names the line number, never its text.
- **Tests (fail today):** a `world()` whose push answers `Published as ${SIGNIN}: https://apps.powerapps.com/play/e/${E}/a/x?tenantId=${T}`; assert no logged line holds `E`, `T` or `SIGNIN`. And `assert.doesNotMatch(parsePrivate(`PA_TENANT_ID: ${T}\n`).error, /1111/)`.

### 6. LOW — a send that fails is never checked for what it wrote (reproduced)

- **Scenario:** `pa app push` writes `raptor-port/.power/session.json` (not ignored), then fails on the upload. `send()` returns at the failed status before the git listing. The file sits untracked; the next `git add -A` commits it.
- **A second gap, same check:** a file flagged once is in the next run's "before" listing, so it is never flagged again; and a file that was already changed before the send and is written to again shows the same line and is missed.
- **Fix:** take the "after" listing whatever the status and add its findings to the failure message. Keep a fixed allow-list instead of only before/after: after any send, any untracked path under `raptor-port/` that the tool could have made (not there in a listing taken at the start of `main`, or matching `/power|\.pa\b|msal|token|auth/i`) is named every run until it is ignored or removed.
- **Test (fails today):** `world()`-style deps whose push returns status 1 and whose later `git status` lists `?? raptor-port/.power/session.json`; assert the log names that path.

### 7. LOW — which `pa` runs is not pinned

- **Cause:** `realDeps().run` joins a line for the Windows shell. `cmd.exe` looks in the current folder (`raptor-port/`) before the search path, and `npm run` puts `raptor-port/node_modules/.bin` first on the path. A `pa.cmd`/`pa.bat` in either place runs instead of Microsoft's global tool — with the test environment's id in its settings. Today neither exists (checked), and no dependency ships one; a later dependency could.
- **The version** is printed "to be recorded" but compared with nothing; the checks rest on undocumented shapes, and a silent upgrade changes them.
- **Fix:** before anything else, `where pa` (Windows) must give exactly one answer, outside the project folder; the private file gains `PA_CLI_VERSION`, and the printed version must equal it or the script stops.

### 8. LOW — it will refuse right answers in likely cases (question 2's second half; reproduced)

All fail closed, so none can send wrongly; each could make the script useless on the day:
- **Any line before the JSON** (an "update available" notice, a warning) → "not in a form the script can read". Fix: parse from the first `{` or `[` on a line of its own to the end; still refuse if that fails.
- **One account with a list of two things under it** (`tokens`, `scopes` as objects, `tenants`, `environments`) → "lists more than one account". Fix: count only list entries that themselves hold an e-mail or account-like key; finding 4's rule (b) uses the same test.
- **Any e-mail that is not an account** (a support address in a message field) → "another account".
- **Interactive `init`:** Microsoft says `init` may prompt for what it is not given (`--description`, `--app-type`, `--file-entry-point` are not passed). The script gives it no keyboard; it would fail or sit ten minutes. Fix: pass `--app-type CodeApp` and the other documented options, or learn at the first run.
- **`power.config.json` with any other id under an "environment" key** (a connector's reference) → refused. Not expected in this trial (no connectors).
- `PA_CLI_CLOUD=public` and `PA_CLI_TELEMETRY=off` are both values Microsoft's page lists — sound.

### 9. LOW — tests that do not hold what their names claim (question 6; shown by removing each safeguard from a copy and re-running the 22 tests)

Still all green with the safeguard removed:
- **"the checks, read fresh … before every send"** (the script's header): delete the re-read of the private file in `accountOk` → green.
- **push's second config check, after the build:** pass `false` instead of `true` → green. (Only the check before the build is tested.) A test: `world()` whose `npm` call rewrites the config to another environment; assert no send.
- **share's account check:** skip `accountOk` for share → green. "share: … after the checks" tests the config only.
- **"the account: two entries in a list → refused, even if neither names another address":** switch the list rule off → green. The second entry carries another tenant's id under `tenantId`, so the tenant rule refuses it; the list rule itself has no test. Use `[{ username: SIGNIN, tenantId: T }, { id: 'x' }]`.
- **`pa auth status` asked with the cleaned settings:** ask it with the inherited ones (so `PA_CLI_ACCOUNT` could colour the answer) → green. Only the push's settings are asserted.
- **A git listing that cannot be read before the send:** ignore it → green.
- **The header given as the text `"false"`:** accept it → green.
- **"every step: no private file, or no tool → … not even a question to the tool":** true for no private file; with no tool, `pa --version` is asked. Wording only.
- **"a send that leaves a file git would commit → reported as a failure"** asserts only "returned 1", which a dozen other causes give; assert the path is named and that the push was sent.
- `realDeps` — the real shell line, the timeouts, the "is this the main script" line of finding 1 — has no test at all.

Caught as they should be: init's file checked after; git's added files; init refused once set up; `CI` removed; the cloud set.

## The readings

1. **The name alone, where the answer carries no tenant id — supported, with two conditions.** A sign-in name is unique across Microsoft, and one ending in the test tenant's own `…onmicrosoft.com` domain can only be an account whose home is that tenant; that meets D3366's "the signed-in account is his test one" and T4's "in the test tenant". Conditions: (a) the script cannot know his admin's name ends in that domain — `parsePrivate` should require `PA_ADMIN_SIGNIN` to end in `.onmicrosoft.com`, or the reading rests on his typing; (b) where the answer does carry a tenant or the account's object id, it must be checked wherever it sits (finding 3), and once the first real answer shows one, its presence becomes required. `PA_ADMIN_OBJECT_ID` is in the private file and unused here — matching it is a stronger proof than the name. Whether a name-only pass is good enough for him is told to him as a reading, not asked as a technical choice: **the owner's to hear, not to decide**, unless the real answer turns out to carry no id at all — then it is his call.
2. **`init` is a send — supported.** T4 names it first ("Before `pa app init` … and before every `pa app push`"), and Microsoft says `init` signs in by itself; whether it creates anything at Microsoft is not documented, which is the reason to treat it as one.
3. **`push` builds afresh every time — supported, and safer than the plan**, which is silent. Two notes: it is only as good as finding 2 (the fresh build must be the folder sent); and it publishes whatever the working folder holds — any branch, uncommitted changes — without running the build's own check (`check:powerapps-build`). Printing the branch and commit, and refusing a working folder with uncommitted app changes, would make "which version went out" answerable. Whether to refuse is the agent's technical call.

## The plan's T4 — met, and each departure (question 5)

- Exactly one account, in the test tenant: met in intent; weaker than its words in the shapes of findings 3 and 4.
- The config's environment is the private file's: met; before `init` there is no file, so the script passes the id and checks the file straight after — equal, the only possible order.
- `init`'s three options: met word for word. `push --non-interactive`: an addition, safer (no prompt can be answered wrongly).
- `share`, the member, play access: met; uses the member's object id (Microsoft allows either) — equal, and keeps an e-mail off the command line, safer.
- The header stays shown: the script never hides it and refuses a config that does (`appSettings.showHeader: false` is Microsoft's documented field — sound). It cannot see `?hideNavBar=true` on an address, which is outside any script.
- "`git status --short --ignored` after init and the first push": departs — a before/after comparison of what git would commit, after every send. Safer in what it catches and how often; weaker in one way: the plan's `--ignored` would also show him which ignored files the tool wrote (where the ids now sit on disk), and the script never lists them. Add that listing, masked, once after `init`.
- Additions beyond the plan, all safer: `check`; the cleaned settings; the test environment set by Microsoft's own setting name; refusing the example's made-up values; refusing `init` when set up.
- Not met: "cannot skip its checks" — true inside `main`; finding 1 is the one way the whole of it is skipped.

## Checked and found sound

- **The shell line (question 3):** only fixed words and two values reach it, each matched whole against the id pattern both in `parsePrivate` and again at the top of `main`; the sign-in name never reaches a command line. The arguments are built before the private file is re-read, from the already-checked copy. Nothing typed by anyone reaches the shell. (Which program the word `pa` finds is finding 7.)
- **Inherited settings:** every `PA_CLI_*` name, any letter case, and `CI` are removed for every call to the tool, the status question included; the environment, cloud and telemetry are set to values Microsoft lists. Microsoft documents no config file or `.env` loading by the tool.
- **The environment check** refuses: no id, another id, the "Default-<tenant>" form, unreadable text. Microsoft does not document the field, so "names no environment" may be what the first real file gets — closed, not open.
- **The folder it runs in:** every call is made in `raptor-port/` whatever folder the script is started from; `git` runs at the project root.
- **Time between check and send:** both checks are re-run inside `send()`, after the build (finding 4 asks only that the git listing move ahead of them).
- **The private file:** a copy of the example cannot pass; a BOM, quotes and comments are handled; a trailing comment on a value is refused, not mis-read.
- **E-mail matching:** an address that merely starts with or contains the admin's is treated as another account; case is ignored.
- **The smaller changes:** the example's new name is not a `VITE_` name and its value is on the reserved `example.invalid`; `private-files.test.ts` allows exactly that; the build check plants the fifth name with an id-shaped stand-in, so the bundle is still searched for it; `docs-guard.yml` runs the new tests on every pull request; the root `.gitignore` ignores `.env*`, `*.local`, `power.config.json`, `dist-powerapps/` at any depth (asked of git directly).
- **Public output (question 7), apart from finding 5:** the refusals count other accounts without naming them; the tests' ids and names are made up; GitHub's run sees none of his values.

## Tidiness note (filed, not fixed)

- **Anything that need not be there:** the id re-check at the top of `main` repeats `parsePrivate`'s (kept on purpose, "belt and braces" — fine, but it checks two of the four). `PA_ADMIN_OBJECT_ID` and `PA_TENANT_ID` are required of the private file by this script; the first is never used by it.
- **Anything said twice:** the rule "before every send, his test admin alone, the test environment" is written out in the head of the script, the head of the lib and the head of the tests; the id pattern is written twice in the lib (`GUID` and inside `guidsIn`), and the private names twice across `pa-publish-lib.mjs` and `powerapps-build-check.mjs` (`PRIVATE_NAMES`, `NAMES`) with nothing holding them equal.
- **Any misleading name:** `checkConfigFirst` reads as "before the account check" — it means "also check the config"; `newlyListed` returns git's status lines, not paths, as its comment says; `stop()` always prints "nothing sent", which is true today only because no caller uses it after a send — a name such as `refuse` would keep it so; "STOPPED" and "FAILED" differ only in whether something may have gone, which the words do not say.
