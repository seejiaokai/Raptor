Model: Fable 5.2 (claude-fable-5-2), a fresh, blind reader in Astra's seat (D3384).

# Code read — hosting trial T4, the publishing script (branch claude/m365-hosting-trial-264, commit 26b817dab)

Read whole: `raptor-port/scripts/pa-publish.mjs`, `pa-publish-lib.mjs`, `pa-publish.test.mjs`; the example file, the
`package.json` lines, the docs-guard line, the root `.gitignore` block, the head of `powerapps-build-check.mjs`; the
plan's §0.5, T0, T4, §4 Q2. Not opened: HANDOFF.md, any other reader's report. No project file changed.
The project's 22 tests pass. Every finding below marked "reproduced" was written as a `node:test` case in
`C:/Users/User/AppData/Local/Temp/claude/s/170243131555/scratchpad/reader-astra-seat/probe.test.mjs` and fails
against the code as it stands (19 failing cases, 3 passing controls).
Not done: I did not open Microsoft's pages myself; every statement about the tool rests on the brief's summary. Where
a finding depends on the tool behaving in a way its pages do not document, it says so.

## The short answer

I could not construct a path that sends to an environment other than his test one: `init` passes the id on the
command line, every `pa` call gets it by the tool's own setting, and `push`/`share` refuse a config naming any other.
The environment side is sound, subject to finding 4.

The account side is weaker than the script's own header claims. The check is a look at an answer, not a pin on the
send: nothing ties the send to the account that was checked, nothing looks again afterwards, and several plausible
answer shapes pass with a second account or another tenant in them. In every scenario I built, the send still goes to
his test environment id, so the likely real-world result is a refusal by Microsoft or his work account's name being
presented to his test tenant — not an app landing in his work environment. But D3366's promise is "the signed-in
account is his test one", and that is not held in full.

## Findings, by harm

### 1. The send is not pinned to the account that was checked, and nothing looks again after it (medium–high)
- What fails: `accountOk()` reads `pa auth status --json`, then `send()` runs `git status`, then `pa app …`. The send
  runs as whatever account the tool chooses at that moment. `childEnv` removes `PA_CLI_ACCOUNT` and sets nothing in
  its place.
- Scenario a (the tool signs in by itself — documented for init): status answers with his test admin, but the saved
  sign-in has lapsed (status reads what is saved; it is not documented to test it). `pa app init` "signs you in
  automatically if you're not already signed in": a browser opens during an agent-run publish; Windows or the default
  browser profile completes it silently as his work account. The tool is now signed in as his work account and
  performs the set-up call with it, aimed at the test environment. The script reports only the tool's own
  success or failure and never notices the account changed. `init` carries no `--non-interactive`.
- Scenario b (time between check and send): `pa auth switch` or a login in another window between the status call and
  the send (a `git status` on this large repo sits between them; `push` can run minutes).
- Scenario c: the answer lists only what the tool calls current while a different account is used for the send —
  undocumented either way.
- Cause: `pa-publish.mjs` `send()` and `pa-publish-lib.mjs` `childEnv()`.
- Fix, exact:
  1. In `send()`, run the send with `PA_CLI_ACCOUNT` set to the private file's `PA_ADMIN_SIGNIN` (the tool's own
     documented setting): `pa(args, undefined, { PA_CLI_ACCOUNT: p.values.PA_ADMIN_SIGNIN })`. Keep it removed for the
     status call, so a second account is still seen there.
  2. Call `accountOk()` again straight after every send, success or failure; if it no longer holds, FAIL loudly:
     "sent, but the signed-in account changed during the send — tell him".
  3. Move `gitList()` before `accountOk()` so nothing sits between the check and the send.
  Rests on undocumented behaviour: whether `PA_CLI_ACCOUNT` makes the tool refuse rather than prompt when that
  account's sign-in has lapsed. Step 2 covers it either way.
- Failing tests (reproduced; `world` here answers the auth question from a list, one per call):
```js
test('the account is checked again after the send', () => {
  const w = world({ auths: [good, { accounts: [{ username: 'me@work.example.gov' }] }] })
  assert.equal(main(['push'], w.deps), 1)          // today: 0
})
test('the send is pinned to the checked account by the tool\'s own setting', () => {
  const w = world({ auths: [good] }); main(['push'], w.deps)
  const push = w.calls.find(c => c.cmd === 'pa' && c.args[1] === 'push')
  assert.equal(push.env.PA_CLI_ACCOUNT, SIGNIN)    // today: undefined
})
```

### 2. The account check passes answers that hold a second account or another tenant (medium)
The lib's header says it "refuses whenever it cannot positively confirm". These pass today (all reproduced):
```js
// another tenant's id, one level down — the key seen is "id", not "tenant"
checkAuth(J({ account: { username: SIGNIN }, tenant: { id: WORK_T, displayName: 'Work' } }), PRIV)      // ok: true
// the usual Microsoft sign-in library field "<object id>.<tenant id>" — key has no "tenant" in it
checkAuth(J({ account: { username: SIGNIN, homeAccountId: `${A}.${WORK_T}` } }), PRIV)                // ok: true
// accounts kept as a map keyed by sign-in name — keys are never searched for names, a map is not a list
checkAuth(J({ active: SIGNIN, accounts: { [SIGNIN]: { active: true }, 'me@work.example.gov': { active: false } } }), PRIV) // ok: true
// a second account under numbered keys, named only by id
checkAuth(J({ accounts: { 0: { username: SIGNIN }, 1: { id: WORK_T } } }), PRIV)                       // ok: true
// a list of plain names, the second not e-mail-shaped — only objects are counted
checkAuth(J({ accounts: [SIGNIN, 'WORK/me'] }), PRIV)                                                  // ok: true
// the test admin listed but NOT the active one; the active one named by id only
checkAuth(J({ accounts: [{ username: SIGNIN, active: false }], activeAccount: { objectId: WORK_T } }), PRIV) // ok: true
```
Each of these, fed to `push`, sends. Whether the tool answers in any of these shapes is undocumented — which is the
point: the check's safety today rests on the shape being one of the four the tests imagine.
- Cause: `walk()` reports a value under its nearest key only, so a rule about "a key naming a tenant" never sees
  `tenant.id`; `arrays()` counts only lists, only of objects; names are searched in values, never in keys; nothing
  reads "active".
- Fix, exact (in `checkAuth`):
  1. Make `walk` yield the whole key path (`tenant.id`, `account.homeAccountId`) and test the path, with
     `/tenant|tid|realm|homeAccountId/i`. For `homeAccountId`, every id must be the test tenant's or
     `PA_ADMIN_OBJECT_ID` (it is in the private file and unused today).
  2. Search object KEYS for sign-in names as well as string values.
  3. Refuse any list with more than one entry of any kind, and any object with more than one object-valued child,
     when its key path matches `/account|user|identit|profile/i`.
  4. Refuse if any `active|current|default|selected` flag is `false` on the entry holding the test admin's name.
  5. Stricter and simpler, and what I would do: every id anywhere in the answer must be one of the private file's
     (tenant, admin object id, environment), else refuse — then loosen by name only what the first real answer shows.
  And keep the header's own promise: pin the first real answer in a test before the second publish; until then the
  first `init` should be watched by him against the plain-words `pa auth status` ("Signed in as …", one line).

### 3. The git check misses two cases (medium — the project is public)
- a. A file git already listed before the send, changed again by the tool, is not reported: the line (` M path`) is
  the same before and after. Scenario: `package.json` or `.gitignore` has an uncommitted change (usual mid-job);
  `pa app init` adds a line to it holding the app or environment id; the script says "set up", and the next
  `git add -A` commits it. Reproduced:
  `newlyListed(' M raptor-port/package.json\n', ' M raptor-port/package.json\n')` → `[]`.
- b. When the send fails (`r.status !== 0`) the after-check is skipped. A tool that wrote its files and then failed on
  the network leaves them unlooked-at. Reproduced: a failed push that left `?? raptor-port/.power/secret.json` reports
  only "failed".
- Cause: `newlyListed()` compares status lines; `send()` returns before `gitList()` on failure.
- Fix, exact: before the send, refuse if `git status --porcelain` lists any tracked file as changed under
  `raptor-port/` outside the ignored set — or, kinder, take `git diff HEAD` (text) before and after as well and fail
  if it differs; and run the after-check on both the success and failure paths, adding its result to the failure
  words.
- Also: the plan says `git status --short --ignored`. The script's listing leaves ignored files out, so it never shows
  WHAT the tool wrote that is ignored (a token cache under an ignored name would stay unseen, harmless to git but
  worth one look). Equal for the commit risk, weaker as a record; printing the new ignored paths (names only) once,
  after `init`, would meet the plan's words.

### 4. The config check reads only the nearest key, and not the build folder or every way of hiding the header (medium–low)
All reproduced:
- `checkConfig({ environmentId: E, target: { environment: { id: WORK_E } } })` → ok. Another environment one level
  down passes. (The project's own test of "other: { environment: WORK_E }" passes only because the id sits directly
  under the key.) If the tool reads the nested one, the command-line/setting id may still win — undocumented.
- `checkConfig({ environment: { id: E } })` → refused, "names no environment". If Microsoft's file nests the id, the
  script refuses every push and share for ever (fails closed; useless).
- `checkConfig({ environmentId: E, buildPath: './dist' })` → ok. The script builds `dist-powerapps` afresh, then the
  tool sends whatever folder the config names. A hand-changed or oddly written config sends the normal build (or any
  folder) to the test environment, while the script says "a fresh build … published".
- `showHeader: 'False'`, `showHeader: 0`, `hideHeader: true` → ok. The header field's name and values are not
  documented; only the two forms guessed are refused.
- Fix, exact: path-aware keys as in finding 2 (`/environment/i` anywhere in the path, ids only); require any
  `/build.?path/i` value to resolve to `dist-powerapps`; treat the header as shown only when no `/header/i` key holds
  anything but `true`/`'true'`; and pin the real file's shape (values made up) in a test after the first `init`.

### 5. Right answers the check may refuse (low harm, could make the script useless — brief's point 2)
- Any list anywhere in the answer holding two objects is taken for two accounts. Reproduced:
  `{ account: { username: SIGNIN }, tokens: [{ resource: … }, { resource: … }] }` → refused "lists more than one
  account". A sign-in answer that lists two saved tokens, two environments or two tenants refuses every send.
- Any other e-mail-shaped text refuses: a support address, a `client@tenant`-style id, a second copy of his name with
  a `#EXT#` guest form.
- `PA_CLI_CLOUD=public`: the brief does not give the setting's allowed values; if the tool's word is another, every
  call fails (closed). To confirm on Microsoft's page or by the first `check` run.
- `--version`, `auth status --json`: any notice printed ahead of the answer (an update notice) makes it "not
  readable" — closed, but every run.
These all fail closed; they are named so the first run's refusal is recognised rather than worked around. The fix is
the count rule in finding 2 step 3 (by key path, not any list).

### 6. Which `pa` runs, and a send that outlives its "failed" (low)
- `npm run` puts `raptor-port/node_modules/.bin` first on the path, and the Windows shell looks in the current folder
  (`raptor-port/`) before the path. A dependency that ever ships a command named `pa`, or a `pa.cmd`/`pa.bat`/`pa.js`
  in `raptor-port/`, runs in place of Microsoft's tool — with the checks then asking the stand-in who is signed in.
  Checked today: no `pa` among the 33 commands in `node_modules/.bin`, none in `raptor-port/`, the lock file names no
  `"pa"` command. Fix: resolve the tool once (`where pa`), refuse a path inside the project, print the path with the
  version; and compare the version with one recorded exact value (the plan's §0.5 says an exact version, recorded —
  the script prints it but accepts any).
- `spawnSync` with a shell and a time limit ends the shell, not the tool under it (Windows). A push stopped at ten
  minutes is reported "failed" while the tool may go on and publish. The target is unchanged; the report is wrong.
  Fix: on a time-out say "may still be sending — check before re-running", and re-run the account check.
- Other inherited settings are passed through: `NODE_OPTIONS`, proxy settings, `AZURE_CLIENT_ID/SECRET/TENANT_ID`
  (reproduced: kept). Only a risk if the tool reads them — undocumented; stripping `AZURE_*` costs nothing.

### 7. What is printed (low — nothing reaches the public project by the script itself)
- The tool's whole output is printed after a send (`say(r.stdout.trim())`), and up to 600 characters of its error
  words. The published address carries the environment id and the app id; the agent running the script reads it into
  its chat and may copy it into a record or a commit message. Fix: print the address with every id of the private
  file replaced by a word (`<test environment>`), and say in the script's header that the address goes in no record.
- A private-file line that is not `NAME=value` is echoed, its first 40 characters — a whole id or the sign-in name if
  the line was mistyped. Fix: say the line number only.
- GitHub's run executes only the tests, whose ids and names are made up — checked; nothing private there. The refusal
  for "another account" gives a count, never the address — good.

### 8. Smaller (low)
- A name given twice in the private file: the last wins, silently (reproduced). Refuse a repeat.
- `init`'s command line is built from the private file as first read; the checks and the tool's setting use the
  re-read. Both are id-checked, and a mismatch is caught after the send by the config check — but the send has gone.
  Build the arguments inside `send()`, after the re-read.
- `PA_TENANT_ID` and `PA_ADMIN_OBJECT_ID` are required but protect nothing unless the answer happens to carry a
  tenant id under a key with "tenant" in it.

## The brief's seven questions, in one place
1. A send to another environment: none found. A send as another account: findings 1 and 2.
2. Fails closed on unexpected shapes: on unreadable or name-less answers yes; on the shapes in finding 2 and 4, no.
   Refuses right answers: finding 5.
3. The shell line: sound. Every word is fixed or a checked id; the sign-in name never reaches a command line; the ids
   are re-checked by `parsePrivate` on every read (the "belt and braces" loop checks only the first read, the later
   re-read rests on `parsePrivate` alone — enough). The only shell risk is which program the name `pa` finds (6).
4. The git check: finding 3.
5. Departures from the plan's T4: below.
6. Tests: below.
7. Printing: finding 7.

## Departures from the plan's T4
- Checks before `share` too, and before every push — safer.
- `init` refused when a config is already there — safer.
- The tool's own environment setting forced on every call — safer.
- "exactly one account, in the test tenant" is done by name-matching guesses on an unknown shape — weaker than the
  words until the real answer is pinned (finding 2).
- `git status --porcelain --untracked-files=all`, before-and-after, on every send, in place of
  `--short --ignored` after init and the first push — wider in when, weaker in two cases (finding 3), and it does not
  show ignored files.
- The header: checked in the config (a guess at the field) rather than set — equal at best (finding 4).
- §0.5's exact version: printed, not compared — weaker.
- `pa telemetry disable` (his step) is doubled by a setting — equal or safer.

## Tests that do not hold what their names claim
- "passes, in any shape the tool may answer" — four imagined shapes; the name overclaims (finding 2's shapes pass or
  fail untested).
- The file's header says the checks are shown to run "immediately before each send": the push test uses first
  positions only and would pass with anything in between; nothing tests `init` or `share` order, that the status
  question itself runs with the cleaned settings (only the push's settings are asserted), or that the private file is
  read afresh.
- "push: the config points at another environment → no build, nothing sent" holds the early check only; the second
  config check after the build (the one that matters if the build or anything else rewrote the file) has no test —
  changing `send(…, true)` to `false` for push leaves all 22 green.
- "a send that leaves a file git would commit → reported as a failure" asserts only the exit code, for push only; not
  the words, not init or share, not the failed-send path.
- "the right name but another tenant → refused" holds only for a tenant id directly under a key with "tenant" in it.
- "init: … its file checked straight after" asserts exit 1 but not that the words say the set-up DID run (the send
  went).

## The three readings
1. Passing on the sign-in name alone when no tenant id is in the answer — supported, with a condition. A full sign-in
   name ending in the test tenant's own `onmicrosoft.com` domain belongs to that tenant and no other, and the
   environment id fixes the destination regardless. It meets D3366's "the signed-in account is his test one". It
   meets T4's "in the test tenant" by inference, not by reading — fair to tell him in one line. The condition: the
   name must be the account the send USES (finding 1), and the check must not be fooled about there being only one
   (finding 2).
2. `init` treated as a send — supported. It creates the app in an environment and may sign in by itself; the plan
   names it first among the calls to guard.
3. `push` builds afresh every time — supported as safer (an old or normal build never goes out), provided the config's
   build folder is checked (finding 4); today the fresh build is not provably what is sent. Cost: each publish takes
   the build's minutes — the owner's only if he minds the time.

## Checked and found sound
- The environment on every path: command line for `init`, forced setting for all, config check for push and share,
  the tenant's "Default-…" form refused.
- Settings that pick another account or a service sign-in (`PA_CLI_*`, `CI`, any letter case) are removed for every
  `pa` call, the status question included.
- No private file, a made-up value, a missing name, no tool: nothing is asked of the tool or sent.
- A plain-words answer, an empty answer, a name-less answer, any second e-mail-shaped name: refused.
- The private file: byte-order mark and Windows line ends read; quotes stripped; a trailing comment on a value refused.
- The e-mail search: sub-domains, a trailing full stop, upper case, a name inside a sentence all handled; an odd
  character splits a name into something that does not match, which refuses.
- `.gitignore` ignores `power.config.json`, `.env.powerapps.local`, `dist-powerapps/` (checked with git); the example
  is the one exception.
- The sign-in name is added to the build check's planted names, so it is shown not to reach either bundle.
- No password, token or key is read, asked for or passed anywhere.

## Tidiness note (filed, not fixed)
- Anything that need not be there: the "belt and braces" id loop in `main` repeats `parsePrivate`'s check and covers
  only the first read; `GUID` is exported for it alone. `PA_ADMIN_OBJECT_ID` is required and unused by this script.
- Anything said twice: the rule and the three checks are stated in full at the head of both files; the id pattern is
  written twice in the lib (`GUID` and inside `guidsIn`).
- Any misleading name: `newlyListed` suggests "what the tool wrote" but means "status lines not seen before"
  (finding 3a lives in that gap); `accountOk`/`configOk` return a reason when NOT ok and null when ok; `send`'s third
  argument `checkConfigFirst` is a bare true/false at the call; the test name "in any shape the tool may answer".
