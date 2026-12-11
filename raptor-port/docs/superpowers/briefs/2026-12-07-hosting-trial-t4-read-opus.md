# Hosting trial T4 — code read (fresh, blind Opus)

**Reader:** Opus 5.5 (claude-opus-5-5), fresh and blind: I did not open HANDOFF.md or any other reader's report.
**Read at:** branch `claude/m365-hosting-trial-264`, commit 26b817dab, working copy `msq-s3-bell-next-920cbc`.
**Read whole:** `raptor-port/scripts/pa-publish.mjs`, `pa-publish-lib.mjs`, `pa-publish.test.mjs`; the diffs to
`.env.powerapps.example`, `private-files.test.ts`, `powerapps-build-check.mjs` (and the whole file), `package.json`,
`docs-guard.yml`; the root `.gitignore`; the plan (`2026-12-04-m365-hosting-trial.md`, whole); the full rows D3366,
D3364 and D3076; `src/powerapps/vite-plugin.ts` (how the build reads the private file).
**Microsoft's pages read on 8 Dec 26:** the CLI reference (`…/code-apps/reference/cli`, updated 25 Nov 26), the
environment-variables reference (`…/reference/environment-variables`, 25 Nov 26), "Sign in and manage accounts"
(`…/how-to/sign-in-manage-accounts`, 19 Aug 26), and "Configure code apps hosting, header and access text"
(`…/code-apps/system-limits-configuration`, 11 Nov 26).
**Run:** `node --test raptor-port/scripts/pa-publish.test.mjs` → 22 pass, 0 fail. I also ran throwaway scripts on a
copy in my scratch folder: mutations of the code, probes of answer shapes, a Windows timeout test, and a file of
proposed tests. The project is unchanged.

The short answer: the environment is pinned three ways (the `--environment-id` for init, `PA_CLI_ENVIRONMENT_ID` for
every call, and the check of `power.config.json`). So I found **no path that sends the app to his work environment**.
The weak points are in the account layer and in what happens after a send. I rank them by harm below.

---

## Findings, ranked by harm

### F1 — MEDIUM. A send that hits its time limit keeps running after the script reports FAILED, so it can finish later with nothing checking it

**What fails.** `realDeps().run` starts `pa` through `spawnSync(line, { shell: true, timeout })`. On Windows the
process Node starts is `cmd.exe`, and when the time limit passes only `cmd.exe` is killed. The real `pa` program
(Node, started by `pa.cmd`) is orphaned and keeps going.

**Shown, not assumed.** I ran `orphan.mjs` in my scratch folder: `spawnSync('node child.cjs', { shell: true, timeout: 1000 })`.
It returned `status null, signal SIGTERM, error ETIMEDOUT`, yet the child wrote its marker file 3 seconds after that
return. The script's `pa(...)` calls run exactly this way.

**Scenarios.**
- (a) `pa app push --non-interactive` takes longer than 10 minutes on a slow upload. The script prints
  `FAILED — the new version (pa app push) failed (… ETIMEDOUT)`, and the push then completes. The git check after the
  send never runs for what the tool writes from then on. The agent believes nothing was published and may push again.
- (b) `pa app init` and `pa app share` have no documented `--non-interactive`. Suppose the cached sign-in has
  expired and the tool opens the system browser to sign in again (Microsoft documents this for init when nobody is
  signed in; for an expired token it is undocumented). Then `spawnSync` waits for the full 10 minutes and gives up,
  but the browser tab stays open and the orphaned `pa` is still waiting on it. If he later finishes that sign-in in his
  everyday (not InPrivate) browser, the account check has already run, and the send completes as whichever account he
  picked. The environment pin still aims it at his test environment, so a work account would be refused by Microsoft
  rather than publish to work. That is why this is MEDIUM, not HIGH. But a work account's sign-in would then sit in
  the tool's saved accounts, which D3366 and §0.5 exist to prevent.

**Cause.** `pa-publish.mjs` `realDeps().run`: `shell: true` plus `spawnSync`'s timeout. In `send()`, a timed-out
result is treated like an ordinary failure, and the account is never read again after a send.

**Fix.**
1. Kill the whole process tree on timeout. Use async `spawn` (still `shell: true` for `pa.cmd`). On the time limit,
   run `taskkill /pid <child.pid> /T /F` while `cmd.exe` is still alive, then resolve. Alternatively, find the real
   JavaScript file behind the global `pa.cmd` and start it with `process.execPath` and no shell, so the timeout kills
   the real process.
2. When a send's result has `r.error?.code === 'ETIMEDOUT'` or `status === null`, say plainly: "the tool may still be
   running — close any sign-in window it opened and do not sign in; run the check step before anything else".
3. After every send, success or failure, run `accountOk()` again. If it no longer holds, report FAILED and name it
   (the detection half below).

**Failing test (the detection half; it fails on 26b817dab):**
```js
test('F1 push: another account signed in once the push has run → reported as a failure', () => {
  const w = world({ afterSend: { auth: { accounts: [{ username: 'me@work.example.gov', tenantId: WORK_T }] } } })
  assert.equal(main(['push'], w.deps), 1)   // today: 0, "published"
})
```
(`world` is the project's own fake, extended so `pa auth status` answers differently once a send has run. The full file
is `C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/reader-opus/mut/reader-failing.test.mjs`.) The
kill half needs the new run shape: a test where `run` returns `{ status: null, timedOut: true }` and `main` must call
`deps.killTree` and return 1 with the "may still be running" words.

### F2 — MEDIUM-LOW. The account check fails open on some answer shapes: two accounts signed in can pass

**What fails.** "Exactly one account" (T4) is inferred from two signals: every e-mail-shaped *value* equals the test
admin, and no array holds more than one object. If an answer names a second account in a way neither signal sees, it
passes. Shown with `probe.mjs` against the committed `checkAuth`:

| answer of `pa auth status --json` (made-up) | result |
|---|---|
| `{"active":"<admin>","accounts":{"<admin>":{"name":"Trial admin"},"me@work.example.gov":{"name":"Me","active":true}}}` (accounts keyed by e-mail; **keys are not scanned**) | `{ ok: true }` |
| `{"accounts":{"<oid>.<testTenant>":{"username":"<admin>"},"<oid2>.<workTenant>":{"name":"Me","isActive":true}}}` (keyed by account id; the second has no e-mail value; tenant only inside a key, not under a key *named* tenant) | `{ ok: true }` |
| `{"accounts":["<admin>","Me (work)"]}` (a list of strings, not objects) | `{ ok: true }` |
| `{"username":"<admin>","homeAccountId":"<oid>.<workTenant>"}` or `idTokenClaims.tid = workTenant` (tenant under a key not containing "tenant") | `{ ok: true }` |

Microsoft documents no field of the JSON, so none of these can be ruled out from the pages. The first two are
plausible ways to store a map of accounts. In each case the active account could be the other one.

**Consequence.** The script's own promise ("assume no shape, fail closed") is broken. The real harm is capped by the
environment pin: an account outside the test tenant cannot reach the test environment, so Microsoft refuses the send.
That cap rests on Microsoft behaving as expected, not on this script.

**Cause.** `pa-publish-lib.mjs` `checkAuth`: `walk()` reads only values for e-mails, and `arrays()` counts only object
items.

**Fix, in order of strength:**
1. **Use the one answer Microsoft *does* document.** Also run plain `pa auth status`. Microsoft's page says one
   account prints `Signed in as <email>`, and two or more print a list with the active one marked `*`. Require the
   trimmed output to be exactly one line equal to `Signed in as <PA_ADMIN_SIGNIN>`, compared without regard to case.
   That positively confirms "exactly one account, and it is the test admin". Keep the JSON check too, for the tenant id.
2. In `checkAuth`, also scan every object **key** for e-mail-shaped strings, the same way values are scanned.
3. Optional: read every `<guid>.<guid>` value (the `homeAccountId` shape) and `tid`/`realm` keys as tenant ids too.

**Failing tests (both fail on 26b817dab):**
```js
test('F2 the account: a second account named only as a key → refused', () => {
  const r = checkAuth(JSON.stringify({ active: SIGNIN, accounts: { [SIGNIN]: { name: 'Trial admin' },
    'me@work.example.gov': { name: 'Me', active: true } } }), PRIV)
  assert.equal(r.ok, false)
})
test('F2 the account: two accounts keyed by id, the second with no e-mail → refused', () => {
  const r = checkAuth(JSON.stringify({ accounts: { [`${A}.${T}`]: { username: SIGNIN },
    [`${WORK_O}.${WORK_T}`]: { name: 'Me', isActive: true } } }), PRIV)
  assert.equal(r.ok, false)
})
```
And for fix 1, in the fake: a `pa auth status` without `--json` answering `"Signed in as <admin>\n"` passes, and
`"  me@work.example.gov\n* <admin>\n"` stops with nothing sent.

### F3 — LOW-MEDIUM. The git check after a send misses changes to files git already listed before it

**What fails.** `newlyListed(before, after)` compares `git status --porcelain` *lines*. Suppose a file is already
modified or untracked before the send (for example `raptor-port/package.json` while the agent has work in hand) and
the tool then changes it (`pa app init` "initializes a code app in the current directory", and what it writes besides
`power.config.json` is undocumented). The line ` M raptor-port/package.json` is the same before and after, so nothing
is reported. Probe: `newlyListed(' M raptor-port/package.json\n', ' M raptor-port/package.json\n')` → `[]`, and the same
for `?? notes.txt`.

**Consequence.** The plan's T4 ("git status confirms the tool wrote nothing git would track") holds only on a clean
tree. On a dirty one, a write by the tool into a file already listed can ride into the next commit of a public project.

**Cause.** `pa-publish-lib.mjs` `newlyListed`, and `send()` in `pa-publish.mjs`.

**Fix.** Either (a) refuse any send unless `git status --porcelain --untracked-files=all` is empty. This is the
simplest, it also makes every published version a commit (see F4), and the agent commits before publishing anyway.
Or (b) capture `git hash-object` (or a sha256 of the bytes, or "absent") for every path listed before and after, and
report any path whose line *or* contents changed.

**Failing test (fails on 26b817dab):** in the fake, git lists ` M raptor-port/package.json` both before and after, and
the fake tool rewrites that file during the push:
```js
test('F3 push: the tool rewrites a file that was already modified → reported as a failure', () => {
  const w = world({ afterSend: { pkg: '{"v":1,"dependencies":{"x":"1"}}' } })
  assert.equal(main(['push'], w.deps), 1)   // today: 0
})
```

### F4 — LOW-MEDIUM. "A fresh build every time" is not quite what goes out: whatever folder the config names is published, and the working tree as it stands

**What fails.**
- `checkConfig` checks the environment and the header, but not the build folder in `power.config.json`. `push` builds
  `dist-powerapps/`, but `pa app push` publishes the folder the config names. If that were ever `./dist` (the normal
  build, which has the password card and not Microsoft's sign-in), the "fresh Power Apps build" would be built and not
  sent. Probe: `checkConfig({ environmentId: E, buildPath: './dist' })` → `{ ok: true }`. Init writes `./dist-powerapps`,
  so this needs a later edit (by hand or by the tool). That makes it low.
- The build is made from the working tree, uncommitted changes included. So a published version may match no commit
  and may contain code no reader has seen.
- Microsoft's hosting page says pushed app files sit "on a publicly accessible endpoint". The T1 sentinel check
  (`check:powerapps-build`) proves on a branch that no private value reaches the bundle, but nothing re-checks the
  bundle actually about to be sent, which is built with his real private file.

**Fix.**
1. In `checkConfig`, require every value under a key matching `/build.?path/i` to resolve to `dist-powerapps`, and at
   least one to be present. If Microsoft's field name turns out different on the first real `init`, pin it then, as
   the lib's own header already plans.
2. Before the build, refuse if tracked files under `raptor-port/` differ from HEAD (`git diff --quiet HEAD -- raptor-port`).
   Print the commit being published.
3. After the build and before the send, search every file in `dist-powerapps/` for each raw private value (the four
   ids and the sign-in name, also in lower case) and stop if any is found. This costs about a second and holds T1's
   promise at the moment of sending.

**Test:** `checkConfig(JSON.stringify({ environmentId: E, buildPath: './dist' }), PRIV).ok === false` fails on 26b817dab.

### F5 — LOW. Two tests do not hold what their names claim (mutations survive)

- **"the account: two entries in a list → refused, even if neither names another address."** If I delete the
  whole more-than-one-account rule (`if (false)`), **all 22 tests still pass**. That test's second entry carries
  `tenantId: WORK_T`, so the tenant rule refuses it instead. The list rule is held by no test.
  Fix: give the second entry no tenant id and assert the reason:
  ```js
  const r = checkAuth(JSON.stringify({ accounts: [{ username: SIGNIN }, { id: WORK_O }] }), PRIV)
  assert.match(r.why, /more than one account/)   // fails once the list rule is removed
  ```
- **The push re-checks the config immediately before the send, after the build.** That is the header comment's
  promise and the guard against the 15-minute gap. If I change `send(…, true)` to `false` for push, **all 22 still
  pass**. "push, all well" checks only build → account → push, and "config points at another environment" stops at
  the check *before* the build. Fix: a fake whose build step rewrites `power.config.json` to another environment;
  expect exit 1 and nothing sent. It passes today, as it should, and fails under the mutation.
- Other mutations were caught by a test: removing the tenant rule, the other-address rule, the header rule, the
  after-init config check, the after-send git rule, or the settings strip each turned one test red.
- Paths with no test: git unreadable *before* a send (`stopped`), and git unreadable *after* (`failed`).

### F6 — LOW. Which `pa` runs is chosen by name, and its exact version is printed but never enforced

`cmd.exe` looks in the current folder (`raptor-port/`) first. Under `npm run publish:powerapps`, npm also puts
`raptor-port/node_modules/.bin` before PATH. So a `pa.cmd`/`pa.exe` in the project folder, or a future dependency that
ships a `pa` command, would run in place of his globally installed tool. Today there is none: I checked
`node_modules/.bin`, and `@microsoft/power-apps@1.6.0` ships no command. §0.5 asks for an exact, recorded version. The
script prints `pa --version` but accepts any. Fix: pin the expected version (a constant beside the script, or a sixth
name in the private file) and stop on a mismatch. That holds §0.5 and catches a stand-in tool.

### F7 — LOW. Wording that would mislead

- `pa-publish.mjs`, the message after a push: "on a phone, the /play/e/…/app/… form". Microsoft's documented play
  address is `https://apps.powerapps.com/play/e/{environment-id}/a/{app-id}` (`/a/`, not `/app/`).
- The comments in `pa-publish-lib.mjs` `childEnv` and in the commit present `PA_CLI_ACCOUNT` as able to "pick another
  account". Microsoft documents it only as the account for `pa auth login` / `pa auth switch`. Stripping it is harmless
  but is not a defence for push/share. Setting it would not pin the account either, so do not add that as a fix.
- The test's made-up sign-in name is `trial-admin@talontrial.onmicrosoft.com`. `onmicrosoft.com` names are real and
  registrable. **Ask the host to confirm `talontrial` is not his actual test tenant's name**, because it sits in the
  public project. A name that cannot be real is safer, such as `trial-admin@talon-trial.example.invalid`: the check
  never requires `onmicrosoft.com`.

### F8 — LOW (practically nil). The init and share arguments use the first read of the private file; the checks use a re-read

`pa-publish.mjs` builds the `init` args (`p.values.PA_ENVIRONMENT_ID`) and the `share` args (`PA_MEMBER_OBJECT_ID`)
before `send()` calls `accountOk()`, which reassigns `p`. The header says "read fresh each time, never remembered".
Only an edit to his private file within the same second would make them differ. Fix: build the args inside `send`,
from the `p` that `accountOk` just read (pass a function `p => [...]`).

---

## Each brief question in one line

1. **A send aimed where the checks did not look.** None reaches his work environment. The environment is pinned by
   option, by variable and by the config check, and the folder is fixed to the script's own (`resolve(import.meta.url)`,
   not the shell's folder). The gaps are the account layer (F2), sends that carry on past their time limit (F1), and
   the build folder the config names (F4). Every inherited setting the tool reads, `PA_CLI_*` and `CI`, is stripped;
   Microsoft's list has no other tenant or account variable.
2. **Failing closed.** It fails open in the F2 shapes. It refuses a correct answer if the tool prints anything before
   the JSON on stdout (an update notice, say: probe R1 refused). It also refuses if the answer carries any other
   e-mail (a support address, or a different `email` alias beside the UPN: R3 and R4) or any other list of two or more
   objects (R2). Of these, only an update notice or alias is likely. Each gives a clear "STOPPED" message, so a
   refusal is noticed, never silent. A byte-order mark is fine (`trim()` drops it).
3. **The Windows shell line.** Sound. Every word is fixed or a GUID checked twice (`parsePrivate`, then line 78). The
   settings travel in the child's environment, not on the command line. Node starts `cmd.exe` with `/d /s /c`, so the
   AutoRun registry entry is skipped. The one caveat is the current-folder lookup (F6).
4. **The git check.** It catches a new file and a newly modified tracked file, including an unignored
   `power.config.json`. It misses a change to a file already listed (F3) and anything an orphaned send writes later (F1).
5. **T4 in full:** see the departures table below.
6. **Tests:** F5.
7. **Privacy.** The script writes no file. The tool's output (play address, error text) goes to the console only. The
   CI run executes only the tests, which log nothing (`log: () => {}`) and use made-up ids. The example holds
   `example.invalid`. The build check plants `PA_ADMIN_SIGNIN` and searches every build output for it. The one doubt is
   the test's `talontrial` domain (F7).

## T4 against the script — each departure

| T4 says | The script | Verdict |
|---|---|---|
| `pa auth status --json` lists **exactly one account** | every e-mail value = the admin; no list of more than one object | **weaker**: misses the F2 shapes; fix 1 of F2 makes it equal or better |
| … **in the test tenant** | any tenant id under a key named *tenant* must be the test one; otherwise rests on the sign-in name | equal where the answer names the tenant; otherwise reading 1 (below) |
| checks before `init` and before every `push` | also before `share`, plus a `check` step that sends nothing | **safer** |
| `power.config.json`'s environment = the private file's | every GUID under a key containing *environment*, at least one; `Default-<tenant>` refused | equal, and the `PA_CLI_ENVIRONMENT_ID` pin on every call is **safer** |
| init with `--display-name "Raptor" --environment-id <private> --build-path ./dist-powerapps` | exactly that; the config checked straight after; refused if a config is already there | equal / **safer** |
| `pa app share` with the member's account, play | `--principal <member object id> --access play` | equal (Microsoft accepts object ids) |
| the header stays shown | refuses `showHeader: false` at any depth | equal. Microsoft's hosting page *does* document `appSettings.showHeader` (Boolean, shown if absent), so the guessed name is right. Could also read `pa app get-settings --json` |
| `git status --short --ignored` after init and the first push | `--porcelain --untracked-files=all`, compared before and after, after **every** send | safer in when; equal in what counts (ignored files are never committed); **weaker** on a dirty tree (F3) |
| (§0.5) the tool at an exact version | printed, not enforced | weaker (F6), though §0.5 does not ask the script to enforce it |
| (not in T4) push builds afresh | added | see reading 3 |
| (not in T4) every `PA_CLI_*` and `CI` stripped; `PA_CLI_CLOUD=public`, `PA_CLI_TELEMETRY=off`, `NO_COLOR=1` | added | **safer**; Microsoft's page confirms `public` and `off` are valid values |

## The readings

1. **The account check passing on the sign-in name alone when the answer has no tenant id: SUPPORTED, with two
   conditions.** A sign-in name's domain (`…onmicrosoft.com`, or a custom domain) is verified to exactly one tenant, so
   the name identifies his test tenant as the account's home. Conditions:
   - (a) The name proves the *home* tenant, not the tenant a token was issued for. A guest sign-in elsewhere would
     need the test admin invited into another tenant, which is not realistic here.
   - (b) Nothing ties `PA_ADMIN_SIGNIN` to `PA_TENANT_ID`. If he pasted his work address into the private file, it is
     accepted (probe P3), and the check then *confirms the work account*. Only the environment pin stops a send.
     That is acceptable for a file he fills in once while guided, but the lib's comment "no work account shares" is
     true only if the file is right.

   "Exactly one" is better met by F2's fix 1 (Microsoft's documented `Signed in as <email>` line).
2. **`init` treated as a send: SUPPORTED.** Microsoft says it signs in and initializes against the environment named;
   giving it the same account check costs nothing and stops the one step that could sign in by itself.
3. **`push` building afresh every time: SUPPORTED**, provided F4 is fixed (the config's build folder confirmed, the tree
   committed, the bundle searched). Otherwise "afresh" holds for what is built, not for what is sent.

## Checked and found sound

- No private file → nothing runs at all, not even `pa --version` (tested). An unknown step runs nothing (tested).
- The private file: every name required, ids GUID-shaped, the example's made-up values refused, quotes stripped. An
  inline `# comment` after a value is refused rather than misread (probe P1).
- The account and config are read fresh at each send. Push checks the config before the build *and* again with the
  account after it (code correct; F5 notes it is untested).
- Init cannot run twice, and its written config is checked before anything can push with it. An init that leaves new
  files gives FAILED, and the config check is skipped in that case. That is still a failure, so no harm.
- `childEnv` strips every `PA_CLI_*` name in any case, plus `CI`. That covers `PA_CLI_USE_SP_AUTH`, `PA_CLI_SP_*`,
  `PA_CLI_APP_BUILD_PATH`, `PA_CLI_SHARE_PRINCIPAL`/`_ACCESS` and `PA_CLI_SOLUTION_ID`, all of which Microsoft lists. The
  build step uses the normal settings, which is right.
- `tool.status !== 0` is treated as a failure, with the tool's words capped at 600 characters, on the console only.
- `share` needs a config and the account check. The member's id is GUID-checked before it reaches the line.
- `powerapps-build-check.mjs`: planting `PA_ADMIN_SIGNIN` with a GUID-shaped stand-in is harmless. The Vite plugin reads
  only the tenant id and the two object ids (`trialDigestsFrom`), and the search is for the raw stand-in. It still never
  touches his real private file.
- `private-files.test.ts`: the new branch for the sign-in name is tight (`^[a-z-]+@example\.invalid$`).
- `docs-guard.yml` runs the tests on every pull request. Importing `pa-publish.mjs` under `node --test` does not start
  `main` (the `argv[1]` guard), so CI never calls `pa`.

## Tidiness note (filed, not fixed)

- **Need not be there:** the "belt and braces" GUID re-check at `pa-publish.mjs` line 78 cannot fail, because
  `parsePrivate` has already refused a non-GUID, so no test can reach it. Keep it with a comment saying so, or drop it.
  `PA_CLI_CLOUD = 'public'` is Microsoft's default; setting it does no harm.
- **Said twice:** the five private names appear in `PRIVATE_NAMES` (lib), in `NAMES` (build check) and in the example.
  The build check could import the lib's list. The GUID pattern is written twice in the lib (`GUID` and `guidsIn`). The
  rule's prose sits in both files' header comments.
- **Misleading names or words:** `send(what, args, checkConfigFirst)`. For push the config is checked a second time, and
  "first" reads as an order, not an "also". `newlyListed` suggests "new or changed" but sees only new lines (F3). Plus
  the `/app/` play address and the `PA_CLI_ACCOUNT` comment (F7).

## Throwaway files (scratch only)

All under `C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/reader-opus/`:
- `mutate.mjs`: the mutations and which tests catch each.
- `probe.mjs`: the answer shapes.
- `orphan.mjs`: the Windows timeout test.
- `mut/reader-failing.test.mjs`: the proposed tests. 4 fail on 26b817dab (F1, F2 ×2, F3); the two F5 tests pass on the
  code as it is and fail under the mutations.
