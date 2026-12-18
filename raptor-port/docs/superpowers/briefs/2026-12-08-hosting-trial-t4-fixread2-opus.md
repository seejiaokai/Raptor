# T4 second fix read: commit 26d36b6c4, the eight cases (blind)

**Reader: Opus (claude-opus-5-5), a fresh, blind reader.** I did not write this change and have not seen HANDOFF.md or
any other reader's report on it. I read the diff of 26d36b6c4 under `raptor-port/scripts/`, `pa-publish-lib.mjs` whole,
the relevant parts of `pa-publish.mjs` (the git runner, where mask and the checks are called) and the new tests, against
the first fix read's N1–N7 / P1–P8.

**Ran:** `node --test raptor-port/scripts/pa-publish.test.mjs` → 63 pass, 0 fail. My probes:
`C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/fixread2/probes.test.mjs` (and `q3.mjs`), run
against the new lib and, with `LIB=old`, against e08197d66's lib copied beside it, so "newly passes" below is measured,
not inferred. No project file changed.

## (1) Does each of the eight close what it meant to?

| Case | Verdict |
|---|---|
| N2 / fix read 1 — notice line before the JSON swept | **Closed.** The prefix goes into the e-mail and id sweeps. Text *after* the JSON still makes the parse fail and is refused (probe Q6 passes). |
| N6 / fix read 2 — test environment id allowed in the account answer | **Closed as asked, but allowed too widely** — see W1. |
| N1 / fix read 3 — sign-in domain masked | **Closed for the full domain only.** The tenant's short name in other Microsoft addresses (`contoso.sharepoint.com`, `contoso.crm…`) still prints, and `contoso` → `contoso.onmicrosoft.com` → one public look-up → tenant id (probe Q5). Privacy, low. Fix: also mask the domain's first label (`domain.split('.')[0]`) as a whole word. |
| N4 / fix read 4 — `env…` key checked | **Partly closed.** `envId` is caught; `targetEnv` / `defaultEnv` (env at the END of a key) are not (probe Q4a — the first read suggested `env(ironment)?(?![a-z])`, which would catch them). Also see W4: the change newly *accepts* a config that names its environment only under `envId`. |
| N5 / fix read 6 — `profiles` etc. counted | **Closed.** Only adds refusals. |
| N7 header / fix read 5 — `showHeaderLogo` no longer refused | **Closed, but over-narrowed** — see W3. |
| N7 words / fix read 7 — a tick before "Signed in as" read | **Closed, but over-loosened** — see W2. |
| N3 / fix read 8 — no inherited `GIT_*` | **Closed.** Every git call goes through `gitLines`, which drops `GIT_*` in any case (covers `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_CEILING_DIRECTORIES`, `GIT_CONFIG_*`); cwd is the repo root, so `-C` adds nothing. |

## (2) Did the change open a way to send, or weaken a check?

Under a correct private file and the tool's documented answers: **no new way to send to a non-test account or
environment.** Two of the four changes the brief asked about do weaken a guard, each needing a second fault to matter.

### W1. Environment id let through the account check — anywhere, under any key. (Safety; low — needs one slip in the private file)
- **Scenario.** The private file's `PA_ENVIRONMENT_ID` line holds his **work tenant id** (copied from the wrong place;
  `parsePrivate` only checks it is GUID-shaped, never that the four ids differ or what they are). His test admin has
  been invited into the work tenant as a guest, and the tool's token is for that tenant:
  `{"accounts":[{"username":"<his test admin>","tenantId":"<WORK_T>","active":true}]}`. Before: refused (`WORK_T` not
  known). Now: **passes** — `WORK_T` is "the environment id". The config check does not catch it either:
  `environmentId: "Default-<WORK_T>"` — the work tenant's own default environment — yields `WORK_T`, equal to the env
  line (probe Q1d; this half is pre-existing). The words check passes (one line, his name). So a push could aim at the
  work tenant's default environment, signed in as the guest admin.
- **Failing test** (passes on e08197d66, fails now):
  ```js
  test('the test admin signed in to another tenant is refused even if that tenant id sits on the env line', () => {
    const P = { ...PRIV, PA_ENVIRONMENT_ID: WORK_T }
    assert.equal(lib.checkAuth(J({ accounts: [{ username: SIGNIN, tenantId: WORK_T, active: true }] }), P).ok, false)
  })
  ```
- **Fix.** Let the environment id through only where it sits under a key path naming an environment (the same
  `/environment|^env/` path test as `checkConfig`), never under `tenantId` or anywhere else; and in `parsePrivate`
  refuse a file whose four ids are not all different (probe Q1a). Either closes this; both are cheap.

### W2. The looser "Signed in as" line. (Safety; low — the JSON check must also pass)
- `^[^\w@*]{0,3}\s*signed in as …$` now accepts *any* one-to-three non-letter marks, not just a tick: `> `, `-> `,
  `( `, `! ` and `✗ ` all pass (all refused before; `q3.mjs`). A `✗` or `!` plausibly means "not / expired", and `>`
  is a common "active row" marker in a list whose other rows may carry no e-mail.
- **Scenario.** Words answer `> Signed in as <his>\n  Work profile (Contoso Corp)\n` — two profiles, the active one
  marked `>`, the second named without an e-mail. Before: refused. Now: passes. The JSON answer still has to pass, and
  would refuse a two-entry list or an unknown id, so nothing is sent unless the JSON answer also hides the second
  profile.
- **Failing tests:**
  ```js
  assert.equal(lib.checkAuthWords(`> Signed in as ${SIGNIN}\n  Work profile (Contoso Corp)\n`, PRIV).ok, false)
  assert.equal(lib.checkAuthWords(`✗ Signed in as ${SIGNIN}\n`, PRIV).ok, false)
  ```
- **Fix.** Allow only the tick marks named in the comment — `^(?:[✓✔√]\uFE0F?\s*)?signed in as …` — and pin the first
  real answer.

### W3. The narrowed header check. (Weakens a check; not D3366's account/environment contract)
- The header rule now needs the key to be exactly `showHeader` / `hideHeader` (or `show` › `header`). Newly passing
  (refused before): `hideAppHeader: true`, `showAppHeader: false`, a key literally `"show.header": false`
  (dots are not stripped). `showHeaderBar: false` also passes now — that one is the intended relaxation.
- **Failing test:**
  ```js
  for (const s of [{ hideAppHeader: true }, { showAppHeader: false }, { 'show.header': false }])
    assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, ...s } }), PRIV).ok, false)
  ```
- **Fix.** Strip `.` with the other separators, and accept an optional `app` between verb and noun:
  `/^(show|display)(app)?header$/i`, `/^hide(app)?header$/i`.

### W4. The `env` prefix rule. (Widens acceptance slightly; low)
- It only adds keys to the environment sweep, so it never lets a *wrong* env id through that the old rule caught. But
  it turns one refusal into a pass: a config naming its environment **only** under `envId` was refused before ("names
  no environment") and now passes; any other id in the file outside an env-named key (`target: <WORK_E>`) is not looked
  at, as before.
- **Failing test** (passes on e08197d66, fails now):
  ```js
  assert.equal(lib.checkConfig(J({ envId: E, target: WORK_E, buildPath: './dist-powerapps', appSettings: { showHeader: true } }), PRIV).ok, false)
  ```
- Not a path to the work environment under the tool's documented field (`environmentId`), and the tool is also given
  the test environment by its own setting. The cleaner fix the first read offered still stands: refuse any id in the
  file that is not the test environment's, outside a pinned allow-list (`appId`).

### Checked and sound
- The prefix sweep cannot pass anything the old code refused (it only adds texts to sweep).
- `known` still excludes the member's id, so a second account showing as the member is refused.
- The domain mask runs after the full sign-in name is masked, so the e-mail is replaced whole; it only ever over-masks.
- The new `ACCOUNT_PATH` words only add refusals.
- `mask` is used only for printing, never on text a check reads.
