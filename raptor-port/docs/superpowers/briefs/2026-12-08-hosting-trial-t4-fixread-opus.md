# T4 fix read: the publishing script after its fix (blind)

**Reader: Opus (claude-opus-5-5), a fresh, blind reader.** I did not write this code, and I have not seen the builder's account or HANDOFF.md. I read commit e08197d66 on branch claude/m365-hosting-trial-264, in the folder `msq-s3-bell-next-920cbc`.

**What I read:** the contract (the brief of 7 Dec), the twelve-point fix list (8 Dec), and all three files whole: `raptor-port/scripts/pa-publish.mjs`, `pa-publish-lib.mjs` and `pa-publish.test.mjs`. I also read the root `.gitignore`, the two build scripts in `package.json`, `tsconfig*.json`, and the Power Apps build plug-in, to see what the build writes and what reaches the bundle.

**What I ran:**
- `node --test raptor-port/scripts/pa-publish.test.mjs`: 55 passed, 0 failed (Node 24.21, Windows). This includes the real-process time-limit test and the linked-folder test.
- My own probe file, `C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/fixread/probes.test.mjs`. It imports the project's files read-only and has eight cases, each stating the safe or workable result. **All eight fail against the fixed code.** They are written out under the findings below.

I changed no project file.

---

## Verdict in one paragraph

All twelve points are met to the letter of the fix list. Under Microsoft's documented behaviour, I found **no path by which a send reaches Microsoft when the signed-in account or the target environment is not the test one.** Three things guard each send:
- the environment is pinned twice: on the tool's own setting, and in the checked config file (and on the command line for set-up);
- the account must pass two independent answers (JSON and words) plus Microsoft's public discovery look-up;
- both are read again after the send.

The new faults are small:
- **One privacy gap:** the test tenant's sign-in domain is not masked, and it gives the tenant id away through a public look-up.
- **Two places where the JSON check reads less than it seems to.** The words check still covers both.
- **The git checks inherit a setting that could point git at a different repository.**
- **First-run refusals.** Several refusals that fail closed will very likely stop his first real run. That outcome is designed. One of them, the test environment's own id, could be let through at no cost to safety.

---

## (1) The twelve points

| # | Point | State | Evidence: code, and the test that holds it |
|---|---|---|---|
| 1a | Read JSON past a notice line | **Closed**, with one weakness (finding N2) | lib `parseAnswer`: whole text first, then from the first `{`/`[`. Test: "a notice line before the JSON is read past; anything else unreadable → refused". The discarded prefix is never swept (N2). |
| 1b | Every e-mail, in keys and values, must be his | **Closed** | lib `texts()` yields every map key and string; `checkAuth` collects `EMAIL_IN_TEXT` from them. Tests: "a second account named only by a KEY → refused", "nobody signed in, or another account → refused". |
| 1c | Every GUID must be the tenant's or the admin's | **Closed** (spec-faithful; see N6 on the environment id) | `checkAuth`: `known = {tenant, admin}`; `guidsIn` finds bare and embedded ids. Test: "an id that is not the test tenant's or the test admin's, wherever it sits → refused" (direct, nested, `<oid>.<tid>`, authority, issuer, `Default-<id>`, key, value, appId). |
| 1d | A `false` under an active/current/… key → refuse | **Closed** | `STATE_KEY` on the last path key with spaces, `_` and `-` removed; `isFalse` also accepts the text "false". Test: "… said not to be active, or nobody signed in → refused", which also shows that a `guest: false` passes. |
| 1e | More than one: any list over one; a map of more than one object under an account/user/identity path | **Closed to the spec**, but the spec's key list is narrow (N5) | `checkAuth`, the `many` sweep. Test: "more than one of anything that could be an account → refused, on cases only this rule refuses". `{accounts:[SIGNIN,'WORK/me']}` is a case no other rule refuses. |
| 1f | The words answer: one "Signed in as <his>", nobody else, no `*`; both must pass | **Closed** | lib `checkAuthWords`; mjs `accountOk` asks `--json`, then the words, and stops on either failing. Tests: "the account in words…", and "every step: the wrong account, in either answer → STOPPED, nothing sent". |
| 2 | The sign-in name must be on `.onmicrosoft.com`; discovery's issuer must name the file's tenant; a name given twice is refused; a bad line is named by number only | **Closed** | lib `TEST_DOMAIN`, `parsePrivate` (the duplicate check; `line ${i+1}` with no text); `checkDiscovery`; mjs `discover` (20-second limit, `redirect:'error'`). Tests: "…not on a test tenant's own onmicrosoft.com domain → refused", "…a name given twice", "…named by its number, never its text", "discovery: …", "every step: Microsoft's discovery names another tenant, or does not answer → STOPPED … the tool not even asked". |
| 3 | Build folder: the tool's setting, the config's build path required, the bundle searched for raw values, the build run with private and `VITE_` names stripped | **Closed** | `childEnv` sets `PA_CLI_APP_BUILD_PATH=./dist-powerapps`; `checkConfig` builds the list of build paths and refuses an empty one; mjs `buildOk` runs inside `send` after the clean-tree and config checks; `buildEnv`. Tests: "the build folder: must be named…", "the tool's settings…", "the build's settings…", "push: a private value raw in the fresh build…", "push: the build runs without the private names…". I checked the bundle carries only SHA-256 digests (`vite-plugin.ts trialDigestsFrom`), so the raw-value search will not refuse a correct build. |
| 4 | The environment is read by key path | **Closed to the spec** (gap N4: a key that does not spell "environment") | `walk` yields the path; `checkConfig` collects ids from any path containing `/environment/i`, from the last key and from text values. Test: "the environment is read by its whole key path: nested right → passes, nested wrong → refused". |
| 5 | Header: show… must be true or "true"; hide… must be false, "false" or absent | **Closed** (over-matches; see N7) | `checkConfig`'s `shows`/`hides`. Test: "the header … hidden under either name, as a value or as text → refused". |
| 6 | Clean tree before; git read after every outcome; ignored files new after set-up listed | **Closed** (inherits git's location settings, N3) | mjs `cleanTree` is first in `send`; after the send, `uncommitted()` and (for set-up) `ignored()` run on every path. Tests: "git: work not committed → STOPPED…", "git: unreadable before … / after → FAILED", "a send that leaves a file git would commit → FAILED…", "a send that FAILS is still checked…", "init: the ignored files the tool wrote are listed…". I checked that `power.config.json`, `dist-powerapps/`, `.env*` and `node_modules` (including tsc's build info under `node_modules/.tmp`) are all ignored, so a normal build and set-up leave the tree clean. |
| 7 | Order: clean tree → config → discovery → account (both answers) → send → account again → git; arguments built from a fresh read | **Closed** | mjs `send` follows that order exactly; only one `say()` sits between `accountOk` and `pa(argsOf(v))`; `readPrivate()` is the first line of `send`. Tests: the three "all well: the whole order" tests (exact event lists), "the private file is read afresh for each send…", "the account is asked again after every send…". |
| 8 | A time limit that stops the tool itself | **Closed** on Windows (shown by a real test that passed here); Linux has a note (N9) | mjs `runCommand`: `spawn`, `stdio:['ignore',…]`, `killTree` (`taskkill /T /F`, or a kill of the whole group), a backstop timer of 5 seconds. Tests: "the real run: at its time limit the program ITSELF is stopped…; standard input is closed" (real process; would fail if only the shell were ended), "a send stopped at its time limit → FAILED…". |
| 9 | Which `pa`: found once, refused inside the repo, path and version printed, run by its full quoted path, shell characters refused | **Closed** | mjs: `where`, then every answer checked with `isInside`, raw and resolved; lib `pickTool`. Tests: the two "which pa: …" main tests and the `pickTool` unit test. |
| 10 | Entry point with resolved paths; one loud closing line | **Closed** | mjs `isMain` compares `realpathSync` on both sides; every return in `main` goes through `stop`/`fail`/`done`; the `catch` decides STOPPED or FAILED by whether a send had begun. Tests: "started through a linked folder … says STOPPED and exits 1" (a real junction), "every run ends with one loud line…". |
| 11 | Everything printed is masked; the address is for the chat only | **Partly closed**: the five values are masked, but the test tenant's domain is not (N1) | lib `mask`, which also covers `%40`; mjs `say` runs every line through `masked`. Tests: "the mask…", "nothing private is printed…". |
| 12 | Tests hold their names | **Mostly closed**; three tests claim a little more than they show (section 3) | See section 3. |

---

## (2) New faults, ranked by harm

None of these lets a send go to his work account or work environment under the tool's documented behaviour. Each has a failing test (my probes P1–P8).

### N1. The test tenant's sign-in domain is printed unmasked. It names his test tenant as surely as the tenant id. (Privacy; low-medium)

- **Scenario.** `pa app push` (or `share`, or the words answer on a failure) prints a line such as `Tenant: contoso.onmicrosoft.com`, or `Signed in as Trial Admin (contoso.onmicrosoft.com)`. The script passes it through `say`. `mask` replaces only the whole sign-in name (and its `%40` form), so the domain reaches the chat as it is.
- **Why it matters.** The fix itself relies on the fact that anyone can turn that domain into the tenant id with one public request (the discovery look-up in point 2). Masking the tenant id while printing the domain hides nothing.
- **Cause.** lib `mask` builds its forms only from the five private values.
- **Fix.** In `mask`, after the sign-in name, also replace `signinDomain(priv)` (any case) with `<test tenant domain>`. The sign-in name must be masked first, as it already is, so the e-mail is replaced whole. Optionally, add the domain to `privateValuesIn` as well.
- **Failing test:**
```js
test('the test tenant’s sign-in domain alone is masked (it gives the tenant id away by a public look-up)', () => {
  assert.doesNotMatch(mask('Tenant: contoso.onmicrosoft.com', PRIV), /contoso\.onmicrosoft\.com/i)
})
```

### N2. The JSON account check throws away, unread, any text before the first `{`. A second account named there is not seen. (Safety; low, because the words check still guards it)

- **Scenario.** `pa auth status --json` answers:
  ```
  Note: me@work.example.gov is also signed in
  {"accounts":[{"username":"trial-admin@contoso.onmicrosoft.com","tenantId":"<T>","active":true}]}
  ```
  The whole text does not parse, so `parseAnswer` parses from the first `{`, and the account check passes.
- **Why it is only low.** The send is stopped only because the words answer would show the starred list.
- **Cause.** lib `parseAnswer` / `checkAuth`. The spec (1a) allowed reading past a notice line but did not say the notice line must itself be swept.
- **Fix.** In `checkAuth`, when the fallback was used, also run the e-mail and GUID sweeps over `text.slice(0, at)`. Refuse on any e-mail that is not his, and on any GUID that is not known.
- **Failing test:**
```js
test('a second account named in a notice line BEFORE the JSON is not thrown away unread', () => {
  assert.equal(checkAuth(`Note: me@work.example.gov is also signed in\n${J(GOOD)}`, PRIV).ok, false)
})
```

### N3. The git checks inherit `GIT_DIR` / `GIT_WORK_TREE`, so the clean-tree check and the after-send check can read another repository. (Correctness of the git guard; low)

- **Scenario.** The script is started from a shell or a git hook that has `GIT_DIR=C:/elsewhere/.git` set. Then `git status --porcelain` reports on *that* repository:
  - the clean-tree check passes while this project has uncommitted work, which then gets built and published;
  - files the tool writes here are never listed, so a later `git add -A` could commit them.
- **Cause.** In mjs `gitLines`, `deps.run('git', args, { cwd: repoRoot, env: deps.env })` passes the shell's settings unchanged.
- **Fix.** Give git a cleaned copy of the settings, with every `GIT_*` name removed (at least `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_CEILING_DIRECTORIES`). Also add `-C <repoRoot>`.
- **Failing test** (probe P8, a small fake world; this assertion fails today):
```js
test('git is asked about THIS project: an inherited GIT_DIR / GIT_WORK_TREE is not passed to it', async () => {
  const w = world({ env: { PATH: 'x', GIT_DIR: 'C:/elsewhere/.git', GIT_WORK_TREE: 'C:/elsewhere' } })
  await main(['share'], w.deps)
  for (const c of w.calls.filter(c => c.cmd === 'git')) {
    assert.equal('GIT_DIR' in c.env, false); assert.equal('GIT_WORK_TREE' in c.env, false)
  }
})
```
(The project's own `world()` records `env` on every call, so this drops straight into `pa-publish.test.mjs`.)

### N4. An environment id under a key that does not contain the word "environment" (`envId`, `env`, `targetEnv`) is not checked. (Safety; low)

- **Scenario.** `power.config.json` is `{"environmentId":"<E>","envId":"<WORK_E>","buildPath":"./dist-powerapps"}`, for example a file copied from another project, or one a future version of the tool writes. `checkConfig` passes. If the tool reads `envId` ahead of the tool's own setting, which Microsoft does not document either way, a push could go to the work environment.
- **Why it is only low.** The file is written by the script's own set-up step, from `--environment-id <E>`, and Microsoft's samples use `environmentId`.
- **Cause.** lib `checkConfig` collects ids only under paths that match `/environment/i`.
- **Fix.** Widen the path test to `/env(ironment)?(?![a-z])|environment/i` (so `env`, `envId`, `targetEnv` and `environment…` all count). Alternatively, and more simply, refuse any GUID anywhere in the file that is not the test environment's, apart from an allowed list of keys pinned at the first real file (`appId`, for one).
- **Failing test:**
```js
test('an environment id under a key that does not spell "environment" is not let through', () => {
  assert.equal(checkConfig(J({ environmentId: E, envId: WORK_E, buildPath: './dist-powerapps' }), PRIV).ok, false)
})
```

### N5. Accounts kept as a map under a key that does not say account, user or identity are not counted. (Safety; low, because the words check backs it)

- **Scenario.** `{"profiles":{"a":{"username":"<SIGNIN>"},"b":{"name":"Me"}}}`. The second profile has no e-mail and no GUID, so the JSON check passes. The words answer would list two accounts with a star, so nothing is sent.
- **Cause.** lib `ACCOUNT_PATH = /account|user|identit/i`, exactly as the fix list wrote it.
- **Fix.** Add `profile|login|session|principal|credential|cache` to `ACCOUNT_PATH`.
- **Failing test:**
```js
test('two account objects kept as a map under a key not naming account/user/identity → refused', () => {
  assert.equal(checkAuth(J({ profiles: { a: { username: SIGNIN }, b: { name: 'Me' } } }), PRIV).ok, false)
})
```

### N6. The script sets the test environment on the tool, then refuses an account answer that names that environment. (Over-refusal; medium for usability, no safety cost to fix)

- **Scenario.** The script sets `PA_CLI_ENVIRONMENT_ID=<E>` on every call. A plausible `pa auth status --json` echoes the active environment: `{"account":{…his admin…},"environmentId":"<E>"}`. `checkAuth` refuses: "the answer names an account or tenant the private file does not".
- **Cause.** `known` holds only the tenant id and the admin id (fix 1c as written; the test "an id of nobody's the private file knows — … the environment's …" pins the refusal).
- **Fix.** Add `PA_ENVIRONMENT_ID` to `known`. An environment id cannot be another account's or another tenant's id: ids are unique, and this one has already been confirmed as his test environment's. Keep the member's id refused, because it would mean a second account is in the tool's cache. This changes the fix list's wording, so it is the host's call.
- **Failing test:**
```js
test('the test environment’s own id in the account answer is no reason to refuse', () => {
  assert.equal(checkAuth(J({ account: { username: SIGNIN, tenantId: T }, environmentId: E }), PRIV).ok, true)
})
```

### N7. Other first-run refusals that fail closed. (Usability; by design, said here so nobody reads a first STOPPED as a fault)

These follow the fix list. Any one of them is likely enough to stop his first real run. The cure each time is a pinned test plus a code change, and that change will need its own read.
- The JSON answer: any list of two (for example `scopes`), any GUID of Microsoft's own (`aud`/`clientId`, a correlation or session id), any `false` under `isDefault`.
- The words answer: `checkAuthWords` needs the line to *begin* "Signed in as <e-mail>" and end there. A tick or a display name around it refuses, as does any `*` anywhere, or an answer written to the error stream instead of standard output (the script reads `stdout` only). Probe P7: `✓ Signed in as <his>` is refused.
- The header: `/show.*header/` also matches unrelated settings such as `showHeaderLogo: false` or `showHeaderSearch: false`, and refuses them. Probe P5. **Fix:** test the last key exactly, `/^(show|display)header$/i` and `/^hideheader$/i`, instead of a sub-pattern of the joined path.
- `check` needs `power.config.json`, so he cannot confirm his sign-in with `check` before the first set-up. (Set-up runs the same account checks, so nothing is unsafe.)
- `fetch` in Node ignores a system proxy, so on a network behind a proxy the discovery look-up fails every time.

### N8. Wording: a failed second look at the account is reported as "the account changed". (Low)

If `pa auth status` simply fails to answer after the send, the message still says "the signed-in account changed during the send". Better: "could not confirm who is signed in after the send — check with `pa auth status`". (mjs `send`, the `account` branch.)

### N9. Linux only, not his PC: the tool keeps running if the script is interrupted. (Low)

`detached: true` puts the tool in a group of its own, so Ctrl+C on the script does not reach it, and the script dies while the tool finishes the send. Windows is unaffected (`detached:false`, `taskkill /T`). Fix if it matters: on non-Windows, `process.on('SIGINT', () => killTree(child.pid))` while a child is live.

### Residual (not new; for the owner's reading)

The discovery look-up proves only that the sign-in domain belongs to the tenant id in the private file. It does not prove that tenant is his *test* one. Every Microsoft tenant, his work tenant included, has its own `.onmicrosoft.com` domain. A private file filled entirely with work values, on such an address with that account signed in, would pass every check. That needs four wrong values typed together, so it is far narrower than before the fix. D3366's "confirms … his test ones" now rests on the file plus Microsoft's record that the domain and tenant agree. A fully independent anchor would be one more value pinned outside the file, such as a one-way digest of the test tenant id written once into the script.

### Checked and found sound

- The Windows shell line. Every piece is a fixed word, a GUID re-checked on the read that uses it, or the tool's full path, quoted and free of `"%!^&|<>`. `cmd /d /s /c` handles the quoting; the real-process test proved it.
- The time-limit kill on Windows, shown on a real process tree.
- The resolved-path entry point through a junction.
- Inherited `PA_CLI_*` and `CI` removed in any letter case.
- `STOPPED` is said only before a send.
- The fresh private-file read is masked as well as the first.
- The bundle carries digests, not ids.
- The build's output and the tool's config are both ignored by git, so the after-build clean-tree check does not refuse every push.

---

## (3) Tests that claim more than they show

1. **"every question to the tool — who is signed in, both ways, and the version — runs with the cleaned settings"**
   - The fake shell holds only one inherited name (`PA_CLI_ACCOUNT`), so the run never shows `CI` or `PA_CLI_USE_SP_AUTH` stripped. The unit test of `childEnv` does.
   - `where pa` also runs with the cleaned settings but is not counted.
   - **Fix:** give `world()` an env with `CI`, `PA_CLI_USE_SP_AUTH` and a lower-case `pa_cli_…`, and assert that none of them reaches any tool call.
2. **"git: work not committed → STOPPED before anything is asked or built"**
   - The tool *is* asked something first: `where pa` and `pa --version` run before the clean-tree check (the event list starts `private file, where, version`).
   - The test checks only that the build, discovery and the account question did not run. Either rename it ("…before the account is asked or anything built") or move the clean-tree check ahead of `where`.
3. **"which pa: one inside the project (the current folder, the project's own tools) → STOPPED"**
   - The "current folder" case uses the repository root (`/r/pa.cmd`), not the folder the script runs in (`/r/raptor-port/pa.cmd`).
   - The third case (`C:\odd & path`) is not "inside the project", and its reason is not asserted.
   - Both still hold the safety claim (no tool call), but the name overstates what is shown.
4. **"nothing private is printed"** holds for the five values it names. It would not catch N1 (the domain).

---

## Tidiness note (filed, not fixed)

- **Is anything there that need not be?**
  - `sending` is never reset. That is fine for one send per run, but the name suggests a state that goes back to false.
  - The bottom-level rejection handler prints `e.message` unmasked. It is unreachable today, because `main` catches everything after its first line, but it is the one print that bypasses `mask`.
- **Is anything said twice?**
  - Push runs `cleanTree` and `configOk` twice: before the build, and inside `send`. This is deliberate and commented.
  - The head comment of each file re-describes the order. It matches the code today, but it is two places to keep true.
- **Is any name misleading?**
  - `known` in `checkAuth` reads as "every id known to the file", but it holds only two of the four ids.
  - `real` (in `main`) shadows nothing, but sits beside `deps.realpath` and could be named `resolved`.
