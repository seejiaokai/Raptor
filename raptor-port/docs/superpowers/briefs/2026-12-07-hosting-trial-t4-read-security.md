# Hosting trial T4 — security read (the owner's D1411)

Reader: Opus 5.5, a fresh helper, blind to the other readers. Working copy `msq-s3-bell-next-920cbc`, branch
`claude/m365-hosting-trial-264`, commit 26b817dab. Holes only. No project file changed. The project's 22 tests pass
(`node --test raptor-port/scripts/pa-publish.test.mjs`). Every claim below that says "passes" or "is missed" was proved
by a throwaway test, kept at
`C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/reader-security/probe.test.mjs`. Each probe states
the SAFE behaviour, so a failure confirms a hole: 11 of its 12 fail, as listed below.

Microsoft's pages read 8 Dec 26 (CLI reference and environment-variables page, both updated 25 Nov 26; sign-in page,
19 Aug 26). Facts used below:
- `PA_CLI_ACCOUNT` only applies to `pa auth login` (fills in the e-mail) and `pa auth switch`. So removing it costs
  nothing, and setting it would not pin an account.
- A service sign-in needs `PA_CLI_USE_SP_AUTH=true` or `CI=true`, and then "doesn't fall back to a cached user
  account". `--non-interactive` alone does not select it.
- `pa app init` "signs you in automatically if you're not already signed in". `pa auth login` "always opens the
  browser", and the new account becomes the active one.
- With two or more accounts and none active, `pa auth status` "prompts you to run `pa auth switch`".
- The `--json` fields are still undocumented, and so is the field in `power.config.json` that holds the environment or
  the build path.

## Findings, ranked by harm

### S1 — MEDIUM: the "exactly one account, in the test tenant" check passes on answer shapes it did not foresee

**What fails.** `checkAuth` (in `scripts/pa-publish-lib.mjs`) has three gaps:
- It counts accounts only inside JSON *arrays*.
- It looks for e-mail addresses only in *values*, never in key names.
- It reads a tenant id only under a key whose name contains "tenant".

Microsoft documents no field of the answer. MSAL, the sign-in library such tools use, commonly keys accounts by
account id and carries the tenant as `tid`, `realm`, `homeAccountId` (written `<object id>.<tenant id>`) or an
`authority` address. So these shapes are realistic, not far-fetched.

**Concrete scenarios (each proved in the probe file):**
- **S1a — two accounts, the second only as a key.** The answer is
  `{"activeAccount":"<test admin>","accounts":{"<test admin>":{…},"me@work.gov":{…}}}`. The script passes, so T4's
  "exactly one account" is not enforced. Today the active account is the test admin. But the rule exists so that a
  second signed-in account can never be the one a send uses, for example after `pa auth switch` run by another chat
  between the check and the send.
- **S1b — the work account is active and has no e-mail field.** The answer is
  `{"activeAccountId":"<work oid>.<work tid>","accounts":{"<A>.<T>":{"username":"<test admin>"},"<work oid>.<work tid>":{"name":"A Person"}}}`.
  The script **passes**, and the push would then go out as the work account. Microsoft would accept or refuse it by
  the environment id alone.
- **S2 — the right name, the work tenant under another key.** The answer is the right sign-in name with the work
  tenant under `tid`, `realm`, `authority`, `issuer` or `homeAccountId`. The script passes in all five cases. (The
  project's own passing shape `homeAccountId: "<A>.<T>"` passes only because nothing reads the tenant inside it.)

**Cause.** `checkAuth`: `arrays()` alone decides "more than one"; the e-mail sweep walks values only; the tenant test is
`/tenant/i.test(k)`.

**Fix.** Make the rule "every id in the answer is one we expect" and stop guessing key names:
1. Sweep **keys and values** for e-mail addresses. Every address must equal `PA_ADMIN_SIGNIN`, and there must be at
   least one.
2. Collect every GUID in **keys and values**: bare, or inside `x.y` strings, addresses and `Default-…`. Refuse unless
   each is `PA_TENANT_ID` or `PA_ADMIN_OBJECT_ID`.
   - A second account always carries its own object id or home-account id. A work tenant always carries its own id. So
     this catches S1a (by the e-mail key), S1b and S2 without knowing the answer's shape.
   - It fails closed. If Microsoft's answer carries a fixed id of its own (say, the tool's app id), the first real run
     refuses. That id is then pinned, by a test with a made-up value, as the lib header already plans.
3. Keep the array rule.

Failing cases for `scripts/pa-publish.test.mjs`:

```js
test('the account: a second account only as a key, or with no e-mail → refused', () => {
  assert.equal(checkAuth(JSON.stringify({ activeAccount: SIGNIN,
    accounts: { [SIGNIN]: { active: true }, 'me@work.example.gov': { active: false } } }), PRIV).ok, false)
  assert.equal(checkAuth(JSON.stringify({ activeAccountId: `${WORK_O}.${WORK_T}`,
    accounts: { [`${A}.${T}`]: { username: SIGNIN }, [`${WORK_O}.${WORK_T}`]: { name: 'A Person' } } }), PRIV).ok, false)
})
test('the account: the right name, the work tenant under any key → refused', () => {
  for (const [k, v] of [['tid', WORK_T], ['realm', WORK_T], ['homeAccountId', `${A}.${WORK_T}`],
    ['authority', `https://login.microsoftonline.com/${WORK_T}`], ['issuer', `https://sts.windows.net/${WORK_T}/`]])
    assert.equal(checkAuth(JSON.stringify({ account: { username: SIGNIN, [k]: v } }), PRIV).ok, false, k)
})
```

(`WORK_O` is any other made-up GUID.)

### S2 — MEDIUM: the private file vouches for itself; nothing ties the sign-in name to the test tenant

**What fails.** Every check compares against `.env.powerapps.local`. That one file supplies the sign-in name, the tenant
id and the environment id. The lib header says the test admin's name "ends in the test tenant's own domain, which no
work account shares". No code checks this.

**Concrete scenario.**
1. He fills the file by hand.
2. Out of habit he types his work address as `PA_ADMIN_SIGNIN`, and pastes his work environment's id. He looked at
   that environment read-only (D3364), so the id may well be on his clipboard or in his notes.
3. At §0.5 he signs the tool in with the address the file names.

**Result.** `pa auth status --json` names the work address. If the answer carries no tenant field (undocumented, and
likely, see S1), every check passes. `pa app init --environment-id <work env>` then creates "Raptor" in his work
environment, and `push` publishes to it. This breaks D3366 and D3364, the very outcome the script exists to prevent.

It takes two slips by one person in one file. The only guard against them is a sentence in a code comment.

**Cause.** `parsePrivate` and `checkAuth` (`scripts/pa-publish-lib.mjs`) check only shape and self-consistency, with no
independent fact.

**Fix — the owner's choice of strength:**
- **Cheap.** `parsePrivate` refuses a `PA_ADMIN_SIGNIN` whose domain does not end in `.onmicrosoft.com`. A new test
  tenant has only its initial domain; work accounts sign in with the organisation's own domain.
- **Strong.** Before each send, fetch Microsoft's public, unsigned sign-in discovery page for the sign-in name's
  domain, `https://login.microsoftonline.com/<domain>/v2.0/.well-known/openid-configuration`. Refuse unless the tenant
  id in its `issuer` equals `PA_TENANT_ID`.
  - This ties the name to the tenant by Microsoft's own record, not by the file.
  - It sends only the test domain, and only to Microsoft.
  - Once the account is proven to belong to the test tenant, a send to a work environment fails at Microsoft, unless
    the test admin were a guest there.

Failing case (cheap form):

```js
test('the private file: a sign-in name outside an onmicrosoft.com test domain → refused', () => {
  assert.ok(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: 'me@work.example.gov' })).error)
})
```

### S3 — MEDIUM-LOW: the build that goes out is never checked to be the Power Apps build

**What fails.** `checkConfig` checks only the environment and the header. It never checks the build path saved in
`power.config.json`.

**Concrete scenario.**
1. `power.config.json` comes to say `./dist`, the normal build. This happens if `pa app init` is ever run by hand (its
   default build path is `./dist`), or the file is copied or edited.
2. `push` then rebuilds `dist-powerapps/` as it should, but Microsoft uploads `./dist`.
3. That normal build carries the local sign-in card and the probe bridge (`raptorRole` / `raptorMe` / `lwSetViewer`).
   `powerapps-build-check.mjs` itself says these "can set who is signed in", and proves they are kept out of the Power
   Apps build only.
4. Published, they let the member test account, or anyone the app is shared with, make themselves Saber, the master
   admin. T2's tenant gate is gone. That is another account slipping in.

Proved: `checkConfig({environmentId: E, buildPath: './dist', …})` returns ok.

**Cause.** `checkConfig` in `scripts/pa-publish-lib.mjs`; `push` in `scripts/pa-publish.mjs` also never confirms that
`dist-powerapps/index.html` was just written.

**Fix.**
- Every string under a key matching `/build/i` must normalise to `dist-powerapps`, and at least one must exist.
- Any key matching `/entry/i` must be `index.html`.
- In `push`, after the build and before the send, confirm `dist-powerapps/index.html` is newer than the build's start.

Failing case:

```js
test('the environment: a build path that is not ./dist-powerapps → refused', () => {
  assert.equal(checkConfig(JSON.stringify({ environmentId: E, buildPath: './dist' }), PRIV).ok, false)
})
```

### S4 — LOW-MEDIUM: the git check misses a file the tool rewrites when git already listed it, and is skipped after a failed send

**What fails, (a).** `newlyListed` compares status *lines*. If `raptor-port/package.json` (or any file) was already
modified before the send, its line ` M raptor-port/package.json` is identical afterwards. A write of the environment
id, or anything else, into it by the tool is not seen. The agent's later commit of its own work then publishes it in
the public project.

**What fails, (b).** In `send`, a non-zero exit returns before the after-listing. A send that fails or times out after
the tool has written files never has them checked. Two cases:
- `init` writes its settings, then fails at Microsoft.
- `spawnSync` times out: on Windows that kills `cmd.exe`, not necessarily `pa` under it, so the tool may still be
  writing, or even finish the push, after the script reported failure.

Both proved in the probe file (S3, S5).

**Cause.** `newlyListed` and `send` in `scripts/pa-publish.mjs`.

**Fix.**
- Before any send, require `git status --porcelain --untracked-files=all` to be **empty**: stop with "commit or set
  aside your work first". This also matches the plan's intent better than a diff.
- Run the after-listing whatever the exit code.
- On a time-out, say the tool may still be running, and do not retry until `pa` has exited.

Failing case:

```js
test('a send that fails still has git read after it; a dirty tree stops the send', () => {
  // world() as in the project's tests, with the init send returning status 1 after writing a file
  // assert: two git calls; and with git listing ' M raptor-port/package.json' before → exit 1, no 'pa app' call
})
```

### S5 — LOW: no account check after a send; an automatic browser sign-in goes unnoticed

**What fails.** The account is checked only before each send. Microsoft says `pa app init` signs in by itself when it
judges it is not signed in. `share` has no non-interactive switch. If the cached test admin's sign-in has expired, the
tool may open his **normal** default browser instead of an InPrivate window. That browser plausibly holds his work
session (he looks at his work environment there, D3364). One click on the work account signs the work account in to the
publishing tool.

Microsoft would then most likely refuse the send, since the environment is the test one. But his work account is now
signed in to the tool, against §0.5's "signed in to the test account only". Nothing says so until the next run refuses.
A parallel chat running `pa auth login` or `pa auth switch` in the seconds between check and send is the same gap.

Proved: no `pa auth status` after the send (probe S6). This rests on undocumented tool behaviour: when it chooses to
open the browser.

**Fix.**
- After every send, run the account check again. On any change, stop with "an account was signed in during the send:
  sign all out (`pa auth logout`) and sign in again by §0.5 before anything else".
- Hold one publish lock (`gatelock.mjs`) for the whole command, so two chats never publish or sign in at once.

### S6 — LOW: the tool is found by name, and the current folder and the project's own tools come first

**What fails.** `run` starts `pa ...` through `cmd.exe` (`shell: true`). The program is looked up in this order:
1. `cmd.exe` looks in the **current folder** first: `raptor-port/pa.cmd`, `pa.bat` or `pa.exe` runs instead of
   Microsoft's. The same goes for `npm`, and for `git` from the project root.
2. `npm run publish:powerapps` puts `raptor-port/node_modules/.bin` at the front of `PATH`, so any dependency that ships
   a program named `pa` wins over the global install.

Either one would receive the full environment, the test environment id and the member id, and run with his signed-in
tool's saved sign-in on disk. There is none today (checked: no `pa*` in `raptor-port/`, the root or
`node_modules/.bin`). But the project is public and accepts dependency updates.

The arguments themselves are safe; see "Sound" below.

**Fix.**
- Resolve the tool once by absolute path: `%APPDATA%\npm\pa.cmd`, or `<npm prefix -g>\pa.cmd`.
- Refuse if a `pa.*` exists in `raptor-port/` or `node_modules/.bin`.
- Set `NoDefaultCurrentDirectoryInExePath=1` in the child's settings.

### S7 — LOW: the build that `push` runs takes PA_ ids from the shell over the private file

**What fails.** Vite's `loadEnv` lets an environment variable beat the file. Confirmed in the installed Vite:
`for (const key in process.env) if (prefixes.some(...)) env[key] = process.env[key]`.

`push` runs `npm run build:powerapps` with the inherited settings, not `childEnv`. So a `PA_TENANT_ID`,
`PA_ADMIN_OBJECT_ID` or `PA_MEMBER_OBJECT_ID` left in his shell decides who the published app lets in, while the
script's checks read only the file. Scenario: a third test-tenant account's id left in the shell becomes the app's
Saber.

**Fix.** Build with `PA_TENANT_ID`, `PA_ENVIRONMENT_ID`, `PA_ADMIN_OBJECT_ID`, `PA_MEMBER_OBJECT_ID` and
`PA_ADMIN_SIGNIN` removed from the build's settings, or stop if any is set in the shell.

### S8 — INFO: what is printed

Nothing the code writes reaches a committed file, a public log or the app bundle. But two things are printed to the
console:
- `send` echoes the tool's whole output, which will include the play address (`/play/e/<environment id>/app/<app id>`),
  and the script tells the agent to use it.
- `parsePrivate`'s error repeats the first 40 characters of a malformed line. For example,
  `PA_ADMIN_SIGNIN: name@…` shows the sign-in name.

These become public only if pasted into a handoff block or an evidence sheet. Fix: mask ids and e-mail addresses in the
echoed text, write the full address to an ignored local file, and name only the line number in the private-file error.

## Readings — rulings

1. **The account check by sign-in name alone, when the answer has no tenant id: contradicted as built. Whether a
   strengthened form is enough is the owner's to decide.**
   - D3366 asks the script to *confirm* that the account is his test one. The name match does that only if the private
     file is right, and the same file supplies the name and the tenant id (S2).
   - The claim that the domain is the test tenant's own is in a comment, not in the code.
   - It also leans on the "exactly one account" rule, which has shape gaps (S1).
   - With S1's id sweep and S2's discovery check (or at least the onmicrosoft rule), it would be supported.
2. **`init` treated as a send: supported, and safer.** It contacts Microsoft and can sign in by itself, so the account
   must be known before it runs. The script's refusal when `power.config.json` already exists is also sound.
3. **`push` builds afresh every time before it checks and sends: supported, and safer.** The account and environment
   checks run after the build, immediately before the send. Two caveats:
   - "afresh" is not proven to be what is uploaded, since the build path is unchecked (S3);
   - the build's ids can come from the shell (S7).

## Departures from the plan's T4

| Departure | Safer, equal or weaker |
|---|---|
| Settings that could pick another account or a service sign-in are removed; the test environment is also set by its variable; the account is checked before `share` too | Safer |
| The git check runs after every send, not only after init and the first push | Safer |
| The git check diffs `--porcelain` before and after, instead of reading `--short --ignored` | Weaker for files already listed and after a failed send (S4); otherwise equal |
| "Exactly one account" | Weaker for keyed shapes (S1) |
| "In the test tenant" | Weaker when the answer has no "tenant"-named key (S1, S2) |
| `share` uses the member's object id rather than an address | Equal |
| The header kept shown | Equal, but checks only a key named `showHeader` |

## Tests that do not hold what their names claim

- **"two entries in a list → refused, even if neither names another address".** The second entry carries
  `tenantId: WORK_T`, so the tenant check refuses it anyway. Delete the list rule and the test still passes. Use
  `{ id: 'x' }` as the second entry; the probe's S7 shows the rule itself holds.
- **"his test admin alone → passes, in any shape".** The `homeAccountId: "<A>.<T>"` shape passes because the tenant
  inside it is never read, not because it was checked and matched.
- **"share: … after the checks".** It never asserts that the account check ran before the share. Only the push test
  checks the order.
- **"a send that leaves a file git would commit".** It covers a new line only, not a rewrite of an already-listed file,
  nor a failed send.

## Checked and sound

- **The Windows shell line.** Every word is fixed, or an id re-read from the file and checked to be GUID-shaped on that
  same read (`parsePrivate` runs again before each send; the line-78 re-check repeats it). The sign-in name never
  reaches a command line. No `%`, `&`, `^` or quote can arrive from a value. Nothing typed by anyone reaches the shell.
  Only the program lookup is open (S6).
- **Service sign-in cannot switch on.** `PA_CLI_*` and `CI` are stripped, case-insensitively, and Microsoft documents
  only those two selectors. `--access play` and the principal are on the command line, which beats any variable.
- **The test environment is fixed twice.** For `init`, by both the option and the variable. For `push`, the variable
  is set to the test one, and the config is checked before the build and again just before the send. A config naming
  no environment, another one, or `Default-<tenant>`, or one that is not readable JSON, is refused.
- **Bad private files are refused.** The example's made-up values, missing names, and malformed ids or names are all
  refused. A missing private file or a missing tool sends nothing, and a missing private file does not even ask the
  tool anything.
- **Private files stay out of git.** `.gitignore` ignores `.env*` (except the example), `power.config.json` anywhere,
  and `dist-powerapps/`.
- **The sign-in name stays out of the bundle.** `PA_ADMIN_SIGNIN` is read by the build only through
  `loadEnv(…,'PA_')` into `trialDigestsFrom`, which ignores it. The public prefix stays `VITE_`, and the build check
  plants this name too.
- **GitHub's run.** It runs only the tests, with made-up values. The script never runs there.
- **Stop messages** name counts, never addresses or ids.

## Tidiness note (filed, not fixed)

- **Need not be there:** the line-78 "belt and braces" GUID re-check repeats what `parsePrivate` already did on that
  same read. The exported `GUID` exists only for it.
- **Said twice:** the private-file names are listed in `PRIVATE_NAMES` (lib), in `NAMES` (build check) and in the
  example file; a fifth name had to be added in three places.
- **Misleading:**
  - the lib header's "no work account shares" the domain reads as a check and is not one (S2);
  - `run`'s comment "nothing typed by anyone reaches the shell" is true of the arguments, not of which program runs
    (S6);
  - `childEnv`'s description says it removes what "could pick another account". `PA_CLI_ACCOUNT` cannot (Microsoft:
    login and switch only), so the removal is harmless but the stated reason is wrong.
