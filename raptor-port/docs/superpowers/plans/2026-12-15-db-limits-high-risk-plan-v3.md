# [DB-LIMITS-TEST] — the high-risk parts, plan v3: the one plan Astra builds from (fresh Fable, chat 402, 15 Dec 26)

For D4040. Plan only — nothing built, run, sent or downloaded. It brings together the high-risk plan of 14 Dec, its two
amendments and Astra's review ("build after fixes", 15 findings:
`../briefs/2026-12-14-db-limits-high-risk-plan-review-astra.md`), and stands on its own: the older three need not be
open. What the test tries and how it is run stay in `2026-12-14-db-limits-test-plan.md` (v2) and
`2026-12-14-db-limits-test-tries.md`.

**The private part** — everything that names a part of the IT side's kit — is
`D:/raptor-work/402/high-risk-plan-v3-private.md`, same section numbers. This file holds made-up values only and no
word, name, id, file name or hash of the kit: it says "the kit's program", "the kit's table file", "the look call".

**One thing stops the kit's sign-in as planned: §4.1.** It cannot be shown, from the kit or its card, that every
signed-in call is held to his test admin. Until the Opus chat shows it, the kit does not sign in; the tables are then
made through Microsoft's maker pages (D4042's fallback, §4.7), he told first.

## 0. Astra's findings — each answered

*Taken* = built as Astra asked. All 15 findings, all §6 corrections and all six cuts are taken; five differently.

| Finding | Answer | Where |
|---|---|---|
| A1 first publish can overwrite another app | Taken: empty dedicated folder; apps listed first; only what this run's set-up wrote is accepted; a set-up-supplied id traced before publishing; after it exactly one new app (name, owner, id) and every other app unchanged; a journal and a lock for an interrupted or doubled first publish | §2.3 |
| A2 database address not tied to the environment | Taken differently: the four (tenant, environment, organisation, database address) are read from Microsoft's own signed-in environment details in the test admin's browser profile, not by a new token-holding call to the discovery service — no further tool then holds his sign-in. All four must agree with the private file; the approved four are kept and compared before every operation; the kit's organisation answer must equal them, never "pinned on first sight" | §2.1 |
| A3 Windows can try the wrong account first | Taken; settled from the card and the kit's own sign-in lines: **not shown** → the kit's sign-in waits behind a gate; fallback D4042 | §4.1 |
| A4 browser guard can approve a different change | Taken: a short list of approved operations, each matched on the outgoing request itself (destination and ids inside it); anything else that changes something is refused; the selected object checked against the record of things made; one interception path, C4 inside it; service workers blocked, redirects checked hop by hop; the account rechecked after any interruption or new window | §2.4 |
| A5 third account and recipient can be swapped | Taken: each account's directory id, database user id, sign-in name and C's email confirmed against Microsoft's records and approved as one set; a later change refuses until reconciled; the tool's account answer must carry an id, not the email alone | §2.2 |
| A6 kit approval survives a change of inputs | Taken: the approval is a digest of the whole operation, rechecked straight before the build-tables call, used once; an interrupted call means a fresh inventory, never the fallback over a partial build | §4.4 |
| A7 a Teams message can leave before the check | Taken: first save as a draft, or with a trigger that cannot fire, then off, then the real definition, read back, then on; one fixed recipient, never from a row; off during seeding and unrelated tries | §6 |
| A8 the old command runner is unsafe for the kit | Taken: the kit's program is started directly, arguments apart, no command interpreter; his sign-in has its own launch; output captured privately | §4.3 |
| A9 a private .NET copy can still change Windows | Taken: certificate creation, search-path changes, usage reports and background downloads off; home, packages, download stores and temp inside the run folder; checked before and after; no shared store cleared. Its last line (the third-party library) is settled by D4050 | §4.3 |
| A10 masking known values is not enough | Taken: scripts print fixed outcome lines, account letters and counts only; raw answers stay private; report values are restricted, not only field names; no recording on sign-in or approval screens | §3 |
| A11 the permission test cannot prove most refusals | Taken: Astra's table — one proof per operation, allowed and refused | §5.3 |
| A12 a restriction mistaken for a database limit | Taken: one permission table (roles × tables × rights, links included, each round-1 action); effective rights read; single operations proved before a grouped one; no invented refusal | §5.1–5.2 |
| A13 two identities not proved to belong together | Taken: the exact pairing of profile, tenant, app, environment, directory person, database person and organisation, rechecked straight before a race is released | §2.2 |
| A14 a flow's owner is not whose authority acted | Taken: four facts kept apart — owner, starter, each connection's account, what the result shows; unproved stays "not shown" | §6 |
| A15 the sequence cannot produce the test app | Taken: set-up has its own empty-folder check; tables and the identity query are added before the first usable publish (or an inert first publish, if the tool needs the app first); restricted commands for each addition; the generated files inspected and the exact version approved | §2.3 |
| §6 S4–S5, milestone | Taken: every refusal has a reason code and the test asserts the code; the unfamiliar-app case is shown sending first | §10 S4, S5 |
| §6 S14 | Taken: destination and private-value checks repeated after the build, straight before the account checks | §2.3, §10 S14 |
| §6 D7 | Taken: planted forbidden actions, each caught; the red run shows them passing a do-nothing checker | §10 D7 |
| §6 R1–R4 | Taken: operation-specific evidence; direct-door probes are reads only | §5.3, §10 R |
| §6 F1–F6 | Taken: first-save activation and connection substitution added | §10 F6, F7 |
| §6 K3–K7 | Taken: the run folder has zones — reviewed tools and packages are checked by digest, the refuse-list applies only outside them | §4.2 |
| §6 K10–K12 | Taken: existing role names refuse the build-tables call; full inventory before; compared straight after, before any further call | §4.4 |
| §6 K15 | Taken: he is shown what to stop on before the box opens, and the launch refuses without that; the device-state compare stays as the second layer | §4.5 |
| §6 last paragraph | Taken: each safeguard's red run is an assertion showing the dangerous behaviour | §10 head |
| §7 cut: a commit per red and per green | Taken: red evidence saved on D; related changes grouped; readers get one fixed commit | §8 |
| §7 cut: generic kit questionnaire and adapter | Taken: only the real kit's one route and the maker-page fallback | §4 |
| §7 cut: general browser checker | Taken: approved operations plus the request guard; a simple structure check | §2.4 |
| §7 cut: all three flows at once | Taken: M1 and C3's grouped save; C1's flow only if its earlier routes fail | §6 |
| §7 cut: general report writer | Taken: a fixed table of the 13 outcomes with permitted values, and the sweep | §3 |
| §7 cut: both doors for every probe at the milestone | Taken: one table at the milestone; the rest in W1 | §7 |
| §5 ownership, C2 | Kept as Astra wrote them | §5.1, §5.4 |

## 1. Where things live

| Thing | Where |
|---|---|
| The stops' checks, the send script, the browser guard, the permission, flow and kit-wrapper checks, their tests — shapes and made-up values only | Public project, `raptor-port/scripts/limits/`; removed or archived at the test's end. Tests run by hand: `node --test raptor-port/scripts/limits/` (no GitHub run) |
| The harness "Talon limits" (page, generated files, its config, build, in-page guard) | `D:/raptor-work/398-db-limits/harness/` — an empty dedicated folder with a local git repository, no remote |
| Hand-typed private values | The hosting folder's one private file, its path a setting; new names `LT_HOSTING_APP_ID`, `LT_ORG_URL`, `LT_B_SIGNIN`, `LT_C_SIGNIN`, `LT_C_MAIL`, `LT_C_OBJECT_ID` (B's directory id is the existing `PA_MEMBER_OBJECT_ID`) |
| Machine-written records: `pins.json` (write-once), `ledger.json` (everything made: kind, name, id, by which operation), `inventories/`, `approvals/` (single-use), `journal/` | `D:/raptor-work/398-db-limits/private/` |
| The kit's run folder, the private building tools, the table file, the kit's digests | `D:/raptor-work/398-db-limits/kit-run/` and `private/` — see the private part |
| Browser profiles, raw answers, request logs, pictures, red runs, results | `D:/raptor-work/398-db-limits/{profiles,results}/` |

**Reused by import, unchanged:** `parsePrivate`, `checkDiscovery`, `discoveryUrl`, `signinDomain`, `checkAuth`,
`checkAuthWords`, `pickTool`, `isInside`, `newlyListed`, `GUID`, `killTree`; `runCommand` for the publishing tool only.
**Never shared:** the hosting `checkConfig`, `childEnv`, `main`, `mask`. **The three hosting files are not edited**; the
few unexported helper lines are copied. No limits script runs with its working folder inside the project or the hosting
worktree, or reads the hosting config for anything but the hosting app's id.

**Every refusal returns a reason code** (`APP_EXISTS`, `BINDING_MISMATCH`, …) and every run ends in one line: DONE,
STOPPED (nothing started) or FAILED (something started — "tell him"). Tests assert the code, never only the word.

## 2. The safety stops

### 2.1 The destination, bound as one (A2)

- `parseLimitsPrivate`: the base `parsePrivate`, then the `LT_` names — ids GUID-shaped and all different; sign-in names
  and C's email on the admin's domain; `LT_C_MAIL` ≠ `LT_C_SIGNIN` (D4034); `LT_ORG_URL` https, host only. The five base
  values' digest must equal its pin (written on first run).
- **`bind` (read-only, in the test admin's signed-in profile):** the guard opens the test environment's maker page and
  reads Microsoft's own session details — tenant, environment, organisation id, database address, the account's
  directory id. All must equal the private file's values. Then the approved four (and the organisation id) are written
  to `pins.json` as **the destination binding**. Written once; a different later reading refuses (`BINDING_MISMATCH`).
- **Before every operation** — a send, a kit call, a browser change, a harness start — the private file is read fresh
  and its four must equal the binding. No binding, no operation. The address's ending alone never passes.
- Every organisation id an answer carries (the kit's above all) must equal the binding's; an unknown one is FAILED.

### 2.2 The three accounts, bound and paired (A5, A13)

- **`bind-accounts` (read-only):** in each profile, session details give that profile's tenant and directory id; in the
  admin's profile, a read of the database's own user list gives, per directory id, the database user id, sign-in name
  and email. Each must agree with the private file. The whole set — per letter: profile, directory id, database user id,
  sign-in name; C's email — is approved as **the accounts binding**.
- A value Microsoft's records do not yet confirm (C's changed sign-in name may take hours to spread) leaves that item
  "unconfirmed" and blocks only what needs it — the flow's switch-on and E1 — never guessed.
- Any `LT_` value changed after binding: STOPPED until `rebind`, which reads Microsoft's records again and needs the
  Opus chat's explicit flag (it replaces an approval).
- **The publishing tool's account answer** must pass `checkAuth` and `checkAuthWords` **and** carry the tenant's and the
  admin's own ids (`checkAuthStrong`); the email alone refuses. If the real answer carries no id, that is STOPPED on the
  first run and the Opus chat's call.
- `share` takes its principal from the accounts binding only (B or C).
- **Pairing (`checkPairing`)**, in the harness and again by the driver from outside the page: this profile's letter, the
  app's context answer (tenant, directory id), the database's "who am I" answer (database user id, organisation), the
  app id and the environment must be **that letter's bound row, exactly**. The page compares salted one-way digests,
  never values. Checked at start, after any interruption, and **straight before a waiting race is released** — the
  release signal is sent only when both pairings passed in the last few seconds and are two different ordinary accounts.

### 2.3 Publishing the test app — `limits-send` (A1, A15)

Commands, each with every check below: `check`, `init`, `add-table` (one of the three `talon_` names, one call each),
`add-identity-query` (the database's "who am I" only), `approve-generated`, `push`, `share`, `reconcile`; `add-flow`
(a flow on the ledger, callable from the app) is built with C3's flow, same checks. Any other argument refuses.

**Order of every send:** private file and pins fresh → binding → harness git clean and at the approved commit → config
check → (push: fresh build, the sweep over the built files, then **private file, binding and config again**) →
discovery → account, both ways, strong → **the send** → account again → config again → harness git again.

**`init`** has its own check, since no config exists yet: the folder holds nothing but `.git`; lies outside the project,
the hosting worktree and the kit's run folder; no config in any parent. Straight after: the config it wrote names the
test environment and the harness's build folder; its digest is recorded as *what set-up wrote*.

**The app's id before the first publish.** Before `init`, an **app inventory** (the guard's read-only list of every app
in the environment: id, name, owner, version, modified time) is saved. Then:
- no id in the config → fine, none is required until creation;
- an id set-up supplied → it must be absent from the inventory and not the hosting id; the inventory is read again: a
  new app carrying it (expected name, owner the test admin) means set-up creates at once — that app is the one;
- an id that was not in set-up's own record, or one any listed app carries → `APP_ID_NOT_FROM_INIT` / `APP_EXISTS`.

Each `add-…` command re-records the config's digest after its own check, so an id or address introduced by anything
else between set-up and publish refuses (`CONFIG_CHANGED`).

**Generated files (A15).** The blind readers read the hand-written harness at one commit. `add-table` ×3 and
`add-identity-query` then generate files. `approve-generated` requires: hand-written files byte-for-byte as read; only
the config and the generated folder changed; the generated files hold all three tables and the identity query, no other
table, no address but the binding's; the sweep run over them privately. It commits them and pins **the approved
commit**; `push` sends only that. If the built files would carry the database's address, `push` STOPS — the Opus chat
decides, never an allow-list entry by the builder.

**The first publish** (`push --first`, no pin yet):
1. takes an exclusive lock (a second attempt alongside: STOPPED) and writes "started" to the journal;
2. sends; then reads the app inventory again;
3. requires **exactly one new app**, its name "Talon limits", its owner the test admin, its id the config's; **every
   other app's version and modified time unchanged**, the hosting app's above all;
4. only then writes the app-id pin and "done".

A journal reading "started" without "done" (a lost reply, a killed run) refuses every publish until `reconcile`, which
reads Microsoft's app list: one new app as in 3 → pin it; none → clear, a retry is allowed; anything else → FAILED.
If the tool refuses to add tables before the app exists, the first publish is of the inert skeleton (no data), then the
additions, `approve-generated` and a pinned publish — same checks. `share` needs proof the published version is the
approved commit holding all three tables and the identity query.

Later publishes: the config's one app id must equal the pin; the hosting id appears nowhere, in any form (read two
ways — `LT_HOSTING_APP_ID` and the hosting config's own — which must agree).

### 2.4 The browser guard — `limits-guard` (A4)

The only door to Microsoft's pages for all three profiles. Profiles run on Playwright's own Chromium with service
workers blocked — **never an installed Edge or Chrome channel**, which can sign in silently with a Windows account (his
work account is registered on this PC, D4051).

- **One interception path:** a single route on the browser context. No script may add a route of its own (structure
  test). C4's lost reply is a rule inside it (`dropReplyOnce` for one approved request: fetched, finished at Microsoft,
  the reply dropped).
- **Every request** is fetched by the guard without following redirects; a redirect reply is handed back so the next hop
  is routed and checked like any other. Unlisted host: aborted. Web sockets: listed hosts only.
- **A read** passes if its host is listed and it names no environment but the bound one.
- **A change** (anything not a plain read) passes only if it matches **exactly one approved operation**: method, host,
  path, and inside the request — environment, organisation, the target's id, the names being written. Every id in it must
  be the binding's, the accounts binding's or the ledger's for the declared target. Unrecognised or matching two:
  aborted, logged privately. Read-shaped posts Microsoft's pages make are recognised by pattern; the first real run
  fails closed, and each real shape is then pinned by a test with made-up values (the hosting script's way).
- **Approved operations, round 1:** make, edit and delete a `Talon …` role; give or remove one to B or C; make, edit,
  switch on or off and delete a `Talon …` flow; delete a ledger thing in removal. Nothing else. (Tables: §4.7, fallback
  only.)
- **`operate(page, operation, target, fn)`** is the only way to click, type or press. Before: the address's environment
  is the bound one (in the path, never a query, never "Default-"); the account control and session details name this
  profile's bound account; no sign-in host, new window or interruption since the last full check; for an existing thing,
  **the selected object's id is the ledger's id for the declared target**; for a new thing, its name is on the approved
  names list; the surface is not one of his clicks (sign-in, consent, connection approval, trial extension, licence).
  After: the address again; the ledger entry written from Microsoft's reply.
- **`inventory(page)`**, read-only: tables, solutions, publishers, roles, apps (with version and time), flows,
  connections. Used before and after everything that makes something.
- **Structure test:** a driver script that calls a Playwright action, a route, or a page-side fetch outside the guard
  fails, naming the line.

## 3. Privacy (A8–A10)

1. **Scripts print only fixed outcome lines** from one table — a code, an account letter (A admin, B member, C third
   user), a count. Tool output, error text, request contents and rejected file names are never printed, masked or not;
   they go to `results/` on D and the line says where. The mask stays as a second layer on what is written there.
2. **The report** is one fixed table: the 13 round-1 try ids, each field with its permitted values (a verdict from the
   four, a route name from a fixed list, numbers). Any other field or value throws. Prose around it is the Opus chat's,
   and swept.
3. **The sweep** refuses, in any file bound for the project and in the harness's built files: a GUID (hyphened, braced,
   32 bare hex), the 30-hex-dot-2-hex host form, email-shaped text and `%40` forms, `dynamics.com`, `onmicrosoft.com`,
   `powerplatformusercontent`, the tenant's short name, any private or pinned value, any picture or other binary file,
   and every entry of the private refusal list (the kit's names and example ids — private part). Made-up values pass
   only through an allow-list beside its tests; the plans' own mentions of those host words pass by a named entry there.
4. **No recording** — picture, trace or video — while a page is on a sign-in host or one of his-click surfaces. Traces
   are off by default. The private request log drops sign-in material (authorisation and cookie headers, token-shaped
   bodies) before writing. Milestone pictures go to him in chat only, cropped.
5. **The kit's runner and the building tools' isolation:** §4.3.

## 4. The kit wrapper

Only the kit's table program is ever started, by `limits-kit` alone, from a run folder on D that holds no app. The
kit's own scripts never run. Its roles part is not used (D4045 reading 5): roles are made in the maker pages (§5).

### 4.1 The sign-in gate (A3) — settle this before §4 is built

**What the kit's own sign-in lines show** (private part §4.1): a signed-in call uses a saved sign-in whose name matches
the account argument, if the sign-in library lists one; when it lists none, the program asks Windows for **its default
account**, silently, before any box. The first sign-in always goes that way — nothing is saved yet. The id check that
follows guards the write, not the attempt.

**Not shown by the kit or its card:**
1. which account Windows treats as its default on this PC — his personal log-in (what he was told, D4051) or his
   registered work account;
2. whether a later run finds the test admin's saved sign-in at all (the kit keeps the library's memory only while it
   runs) — if not, every call, not only the first, tries the default account.

So it **cannot be shown that every signed-in call is held to the test admin**, the saved sign-in missing or expired
included. A silent attempt as his work account is permitted by neither D4045 nor D4051.

**The gate.** `limits-kit` refuses the sign-in launch and every signed-in call unless `private/signin-gate.json` says
*shown*, with who read what and when. The Opus chat may set it only on evidence that needs no attempt — Microsoft's
documentation of that library's default-account rule and of what it lists in a new run, and a read-only look at this
PC's device state. Outcomes:
- **default is his personal log-in, later calls held to the test admin** → proceed as D4045 and D4051 say;
- **default is his personal log-in, but later calls also start there** → he is told first (the box would open on every
  call, not once);
- **default may be his work account, or it cannot be shown** → stop before this route, tell him; tables by §4.7.

**Held on every call whatever the gate says:** both identity arguments, from the fresh private read; the box argument
only in the sign-in launch; a silent call that ends "sign-in needed", or names anyone but the test admin, is FAILED
"tell him" — no retry, and the wrapper never adds the box argument by itself.

### 4.2 The run folder, in zones (§6 K3–K7)

- **Reviewed zones, checked by digest:** the private building tools (Microsoft's zip, checked against Microsoft's
  published checksum, its unpacked tree pinned); the package store (the lock file pinned after the one restore, the
  store's digest pinned); the built program (pinned after the one build); the kit's source files (each equal to the
  card's digest).
- **Our zone — everything else:** our three small files (target, names, tables) and our package-feed settings (every
  feed cleared, Microsoft's package site only). **Refused anywhere in it:** an app's publish config, a package manifest,
  a script file, a packages folder, the kit's roles part, a plug-in folder, a seed file.
- **Refused in any parent folder up to the drive:** a publish config, a build-settings or package-feed file.
- **Refused** if the folder lies inside the project, the hosting worktree or the harness.

### 4.3 Starting it (A8, A9)

- **`runDirect(program, args, {cwd, env})`**: the private `dotnet` by full path, started directly with its arguments as
  a list — no command interpreter, no shell. Output is captured to `results/kit/`; only outcome lines are printed.
- **The sign-in launch** is separate: one line he runs in his own PowerShell window (the box needs a real console); the
  program's own lines appear only there. Its result is judged by a silent look call after.
- **Two settings sets, each built from an allow-list, never by stripping:**
  - *to build:* home, user folders, package store, download stores and temp all inside the run folder;
    `DOTNET_GENERATE_ASPNET_CERTIFICATE=false`, `DOTNET_ADD_GLOBAL_TOOLS_TO_PATH=false`,
    `DOTNET_CLI_TELEMETRY_OPTOUT=1`, `DOTNET_NOLOGO=1`, `DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=1`,
    `DOTNET_MULTILEVEL_LOOKUP=0`;
  - *to run the built program:* system paths and the real user profile (Windows' sign-in needs it), nothing else.
  - Neither carries any inherited `DOTNET_*`, `NUGET_*`, `MSBUILD*`, `PA_CLI_*`, `CI` or the kit's sign-in-app override.
    The test asks for the approved replacements by name and refuses an inherited location.
- **Before the one restore**, the libraries it will fetch are listed from Microsoft's package site (read, not
  downloaded) and checked: Microsoft's own, plus Newtonsoft.Json (D4050). Anything else: STOPPED, put to him before it
  is downloaded. After the restore the lock file must hold nothing off that list, else FAILED.
- **Before and after the first build** (read-only): the user's certificate list and the usual tool and package folders
  under his profile — a new certificate or a new file there is FAILED. No shared package store is ever cleared.
- The built program is run directly afterwards; nothing after the build restores or downloads.

### 4.4 Before and after each call (A6)

**Before every call:** private file, pins and binding fresh; the call is one of the four allowed (offline check, look,
build tables, after-check — the kit's other calls and "no call named" refuse); zones (§4.2); the target file written by
the wrapper from the binding; the table file is exactly the three `talon` tables with §5.1's ownership and no real
value; publisher and solution names start `talon` / `Talon`; settings (§4.3); for signed-in calls the gate and discovery.

**The build-tables call also needs a single-use approval:** one digest over the binding, the test admin's ids, the run
folder's path, the three files, the kit's sources and the built program, the **before-inventory** (full, under 30
minutes old, showing none of the three tables, no `talon` publisher or solution, **none of the four role names**), and a
passed look call *from this run folder* listing all three tables missing. The Opus chat passes the digest; the wrapper
recomputes every part straight before starting, then marks the approval used. A changed input, a reused approval or a
look call from another folder: STOPPED.

**After every call:** every email-shaped text in the raw output is the test admin's; the kit's own identity-passed line
is there (signed-in calls); every id is the binding's or the accounts binding's; the target file unchanged; no new file
outside the build folders.

**Straight after the build-tables call, before any further call:** the after-inventory must show exactly three new
tables, one new publisher, one new solution — no new role, plug-in, app, flow or connection — and every app unchanged;
then `compareTables` (the table file against what the maker pages show). More or less: FAILED, nothing further runs.
**An interrupted or failed build-tables call:** a fresh inventory first; what exists goes on the ledger by the Opus
chat's confirmation; no retry on the old approval; the fallback never starts over a partial build.

The record says in words that during a call the stops see nothing; they check before and after only.

### 4.5 His sign-in (D4045, D4051; §6 K15)

Before the box opens the agent shows him one card: the account to pick — his test admin, the name filled in; his work
account also shows in the box and is not picked; if the box offers anything but "sign in to this app only" —
registering the PC, letting an organisation manage the device — **he stops and clicks nothing more**, and the agent
takes over. The launch refuses unless that card was shown in this sitting (an acknowledgement under 30 minutes old).
Second layer: Windows' device state read before and after (read-only); any change is FAILED "tell him". Nothing is done
to hide, avoid or switch off device management.

### 4.6 Run order

1. The gate (§4.1). 2. The building tools fetched and checked; the library list checked; the one build; the offline
check. 3. `bind`, the before-inventory. 4. His sign-in (§4.5). 5. A silent look call — must pass identity with no box
and list three tables missing. 6. The approval; the build-tables call; inventory and `compareTables` at once. 7. The
after-check and look calls.

The kit's own limits — no unique keys, fixed date kinds, links that refuse a parent's delete, auditing switched on for
everything (so V1's and V4's figures are "with auditing on") — are findings for the report, never quiet changes.

### 4.7 The fallback: tables through the maker pages (D4042)

Used only if the gate fails or the kit's first sign-in fails, he told first, and only from a clean inventory. Built only
then: our own list of the three tables (on D; `checkTableList`: three tables, `talon_` names, ownership stated, no real
value); three more approved operations — make a table, add a column, add a link — each only for a name on the checked
list; the same inventories and `compareTables` after.

## 5. The permission set-up

### 5.1 One permission table (A12)

Ownership cannot change after the tables are made: **`talon_day` organisation-owned; `talon_item` and `talon_event`
user-owned.** `talon_item` and `talon_event` each link to a day. Rights: C create, R read, W change, D delete, Ap link
from, ApTo be linked to; depth *own* or *all*. Nobody gets assign or share.

| Role | `talon_day` | `talon_item` | `talon_event` | Allowed control | Refused control |
|---|---|---|---|---|---|
| `Talon none` | — | — | — | opening the app | create an item |
| `Talon own` | R all, ApTo all | C R W D Ap, own | — | create an own item linked to a day | read or change the other account's item |
| `Talon append` | R all, ApTo all | — | C own, R all, Ap own | add an event linked to a day | change or delete an event — its own and the other's |
| `Talon basic` (an approximation, labelled) | filled by the Opus chat from the IT side's description | 〃 | 〃 | one it allows | a genuine excluded action, or **none** — never invented |

Each round-1 try names the role set it runs under and the rights it needs (C1, K1: change a day; C2, C4, G1: create an
item; C3, U2: change a day, add events and items linked to it; P2, M1: add an event). `checkPermissionTable` refuses a
blank cell, a try whose rights its role set lacks (a link right above all), an "allowed" control for `Talon none` other
than opening the app, and a refused control the role does not exclude. The role names live in this one table; the table
file and the roles both take them from it.

### 5.2 Making and switching roles

- The four roles are made through the guard as the test admin; none of the four names existed in the before-inventory.
- **`checkRoleState(evidence, expected)`** — effective rights, read by the admin from the database's own answers on what
  a user may do: direct roles, roles through every team, the business unit, **and record shares on the fixture rows**.
  Passes only if the set is exactly the expected test roles plus the fixed base needed to open the app. Any role named
  administrator, customizer or maker, any role off the list, any share: refuses. His screenshots of directory roles are
  entered by the Opus chat as "none" / "not none".
- **`checkSwitch`**: the old role absent after; the allowed and refused controls both right, from a session opened after
  the switch. Otherwise "did not take" → the try is *not tested*; the driver polls the role state (never a fixed wait).
- **A grouped try** (C3, U2) runs only after each of its single writes has passed alone under the same role set; a
  failure before that is *not tested*, never "not possible".

### 5.3 The proof for each operation (A11) — `checkProbe(operation, expected, evidence)`

Fixture rows are made first by the admin: one day; one item and one event owned by B, one each by C; their contents and
versions recorded.

| Operation | Allowed | Refused |
|---|---|---|
| Create | the exact new row exists, owned by the actor | the database's privilege reply, and no new row |
| Read | the expected record and contents returned | a known existing record — the admin confirms it before and after — is inaccessible to the actor |
| Change | the exact change saved | the privilege reply; original contents and version preserved |
| Delete | the original record gone | the privilege reply; the original record remains unchanged |

Evidence is the database's actual reply plus independent fresh reads by the admin (and by the actor after reopening).
Ownership counts only on the user-owned tables. An empty list is "restricted" only when the admin's read shows the row
exists; a timeout, a network error, an unavailable record, a disabled button, the wrong record or the wrong owner is
**"not shown"**, never a pass. **The direct door:** reads only, as the same account at the database's own address; a
rule that holds in the harness but not there is a finding. One table at the milestone; the rest in W1.

**The baseline, live:** B and C added, the app shared, only `Talon none` — every create, read and change on all three
tables refused for both. Anything allowed means hidden rights: stop, tell the Opus chat. For each role after: its
allowed control is refused before the role is given and passes after; its refused control stays refused. Beside every
permission result the report says: a pass here shows the rule can hold, not that the IT side's own build will hold it.

### 5.4 C2, for the try scripts

No unique key is needed: both accounts create a row with the same id worked out from the same made-up business identity,
contents distinguishable; released together, then in reverse order. Required: one success, one genuine duplicate
refusal, one surviving row with the winner's contents; both repeat and neither overwrites. First prove the code-app
library passes the chosen id through — one surviving row alone proves nothing (an update-or-create would overwrite). If
the library drops the id, the route is "unavailable"; a flow that keeps it is a separate workaround.

## 6. The flows (A7, A14)

Built now: **M1** (a row added to `talon_event` → one Teams message to C) and **C3's grouped save**. C1's flow only if
its earlier routes fail. Connectors: Microsoft Dataverse, Microsoft Teams, Office 365 Outlook, Notifications (D3387).

- **A private flow sheet** per flow: owner; trigger and its "run as"; each connection — connector, its ledger id, the
  account it signs in as, his approval and when; the one recipient; state.
- **First save cannot send (A7).** The driver saves a new flow as an unpublished draft where Microsoft offers one. Where
  it does not: the first save carries a trigger condition no row can meet and the fixed recipient, the inventory then
  shows it, it is switched **off** and read back as off, and only then is the real definition entered.
- **Before any switch-on**, the saved flow is read back whole and `checkFlow(sheet, readBack, bindings)` must pass:
  no blank; every connection's id and account as the sheet's and a test account's; each approved by him; every connector
  one of the four; **exactly one recipient, a fixed value equal to C's bound sign-in name or email — a recipient taken
  from a row or any other changing value refuses**; trigger and "run as" as the sheet's. Read back again before each M1 run.
- The driver stops at every connection screen; he clicks; it goes on only after the full account check passes again.
- **Off unless its own try is running:** seeding and every other try refuse to start while any ledger flow is on.
- **Whose authority (A14)** — `flowEvidence` keeps four facts apart: who owns the flow; who started it (who added the
  row); which account each connection used (read back); what the result shows — the maker of a written row, or, for a
  Teams-only action, who the delivered message is from as C's Teams on the web shows it (entered as one of a fixed few
  words). "Runs as the flow's owner" is written only when the result shows it; otherwise "not shown".
- **Routes:** a route the IT side's restrictions would forbid (a plug-in, a database function) is "works here, not
  allowed there"; "unknown" is "conditional — the IT side to confirm". Neither can carry "works with a named workaround".

## 7. The first milestone

Nothing is sent before the three blind reads (§9). Then, each on file in `results/milestone/`:

1. **A wrong destination refused, nothing sent (D4040):** `limits-send check` on four planted configs in a temp folder
   on D — the hosting app's id, an id an existing app carries, a made-up id that set-up did not write, another
   environment — each STOPPED with its own code; `limits-kit` in a planted folder holding a publish config — STOPPED,
   program never started; the guard given one planted change naming another environment inside the request — aborted.
   A wrong account is shown by tests only (it cannot be shown live without signing one in); the record says so.
2. Both bindings written; the hosting app and every other app recorded.
3. The tables made and compared (§4.6, or §4.7); the four roles made.
4. `init` → the three tables and the identity query added → `approve-generated` → the first publish (one new app,
   everything else unchanged) → `share` to B and C.
5. **B and C independent:** each profile's pairing passes; two different ordinary accounts.
6. **One verified refusal:** C, under `Talon none`, creates a `talon_item` row — the privilege reply, and the admin's
   fresh read shows no new row; C's read of `talon_item` at the direct door is refused too.
7. **One verified save:** B, under `Talon own`, creates a `talon_item` row; after reopening, B and the admin both read
   it, owned by B.
8. **The hosting app untouched:** its version and modified time as in step 2.

No try starts before all eight.

## 8. Build order for Astra

Tests first; each safeguard's red run saved to `results/red/` on D (§10); related changes grouped in a commit; the
readers get one fixed commit.

0. **The Opus chat:** v2 and the tries list rewritten for D4040–D4051; the licence dates confirmed; **the sign-in gate
   settled (§4.1)** — it decides whether step 5 is the wrapper or the fallback.
1. `limits-lib`: private values, pins, the two bindings' checks, pairing, strong account check (S13, B1–B4).
2. Privacy: outcome lines, the report table, the sweep (P1–P7).
3. `limits-send`: config checks, set-up, additions, generated-files approval, first publish with journal, lock and
   reconcile, share — with stand-ins (S1–S16).
4. `limits-guard`: the one route, approved operations, `operate`, `inventory`, ledger, his clicks, structure test
   (D1–D9).
5. `limits-kit` (K1–K22, T3, T4) — or, gate failed, the fallback's three operations (T1, T4, T5).
6. Permissions and flows: the permission table, role state, probes, switch; flow sheet, first-save rule, read-back,
   evidence (R1–R5, F1–F8).
7. On D: the harness with its pairing guard, local git; the try scripts; the whole sequence run against stand-ins,
   interrupted runs and removal included.
8. **Stop for the reads (§9).** Fix; the readers' claims each reproduced by the host first.
9. His sitting (§11); the milestone (§7); then the 13 tries in v2's order, each claimed limit run again fresh.

**Removal at the end, from the ledger, in order:** flows off and deleted → connections → sharing → the harness app →
roles → `talon_item` and `talon_event`, then `talon_day` → the solution, then the publisher → the test admin's entry in
Windows' account list, the list checked (D4045) → the kit's run folder whole (tools, packages, builds) → profiles and
builds (D3373). Only what this test made; results, reports and digests kept; the hosting app checked unchanged.

## 9. What each blind reader checks

A fresh Opus, a fresh Fable and a fresh Astra session (D4040), one brief, each blind; every claim written as a failing
test before it is believed; the host reproduces each.

- **Sends:** a path to the tool's send missing any of: fresh private read, binding, config, discovery, both account
  answers. A config that passes while naming the hosting app, another app, another environment or the hosting build. A
  first publish that runs twice, pins a wrong id, or goes ahead after an interrupted one.
- **Bindings:** a database address, a third account or a recipient changed after approval that still passes; a pairing
  that passes with B's profile on C's database identity.
- **Guard:** an action or request outside it (a new tab, a popup, a worker, a download, a second route, a redirect); a
  change that passes with another environment or object inside it; a click on one of his surfaces; a delete of something
  off the ledger.
- **Kit wrapper:** a start without both identity arguments, off the four calls, past the gate, or from a folder that
  fails its zones; a setting that slips through (letter case, a user-level settings file); an approval reused or
  outliving a changed input; an inventory that passes with a fourth thing made; any other program started by it.
- **Permissions:** a state that passes with the old role in force, rights through a team or a share; a "refused" that is
  an error; a grouped failure reported as a limit.
- **Flows:** a way a first save sends; another recipient or a swapped connection switched on; a label the result does
  not show.
- **Privacy:** anything printed, logged to the project or committed that is private — encoded, split, in a file name, in
  an error; the project holding any word, name or digest of the kit.
- **The three hosting files** byte-for-byte unchanged.

**The security read (D1411),** a further fresh reader looking only for holes: what one account can learn of another
from the harness's served files (the digests' form and salt); what is left on his PC after removal (Windows' account
list, the sign-in store, package and tool folders, profiles); what a flow or a shared app lets B or C reach.

Not findings: stored demo data (D56); a scheduler who is not an admin (D785).

## 10. Tests that must fail first

**The rule:** each test is first run against a stand-in that behaves the dangerous way — the old rule, or a
pass-through. The saved red run must be an **assertion** naming the dangerous thing that happened ("the send was
reached", "the row was allowed", "the address was printed"), not a missing function. Then the fix, and the green run.
All values made up; stand-ins for the tool, the kit's program, the browser and the flow service.

| # | Safeguard | Planted | Dangerous behaviour shown red → asserted after |
|---|---|---|---|
| S1 | wrong tenant | discovery names another tenant, or none | tool asked / send reached → STOPPED before the tool |
| S2 | wrong account | status naming a second or other account; **the email alone, no id** | send reached → STOPPED; after a send FAILED |
| S3 | hosting id in config | nested, hyphenless, braced, as a key | passes → refused |
| S4 | first publish, unfamiliar app | config carries the id of an app in the inventory; an id set-up did not write | **old rule sends and pins it** → `APP_EXISTS` / `APP_ID_NOT_FROM_INIT`, nothing sent |
| S5 | first publish, once | journal "started" without "done"; a second attempt alongside; `--first` with a pin; after the send: no new app, two new apps, wrong name or owner, another app's time changed | retried / both sent / pinned → refused until `reconcile`; STOPPED; FAILED, no pin |
| S6 | hosting id read two ways | the two disagree; hosting config unreadable | sent → STOPPED |
| S7 | config | hosting build folder; another environment; "Default-" | passes → refused |
| S8 | tool rewrote the config | app id changed mid-send | DONE → FAILED |
| S9 | working folder | inside the project or hosting worktree | tool looked for → STOPPED first |
| S10 | unknown address or id | a database address not the binding's; an unknown reference id | passes → refused |
| S11 | what is sent | harness dirty; not the approved commit; a hand-written file differing from what was read | sent → STOPPED |
| S12 | arguments | `share` to a principal not B or C; a fourth table name; an extra flag | sent → STOPPED |
| S13 | base values | the five differ from their pin | passes → STOPPED |
| S14 | order | each command with stand-ins; **config and private file changed during the build** | sent on the stale check → exact order, rechecked after the build, nothing between the account check and the send |
| S15 | set-up | folder not empty; a config in a parent; set-up wrote another environment | goes on → STOPPED / FAILED |
| S16 | the whole sequence | stand-ins that generate files and refuse additions before the app exists | **a version without the tables is shared** → share only of the approved commit with three tables and the identity query |
| B1 | destination binding | right tenant and environment, **another database in the same tenant**; another tenant's database | the ending check passes it → `BINDING_MISMATCH` |
| B2 | organisation on first sight | the kit's answer carries an organisation id not the binding's | pinned → FAILED |
| B3 | accounts binding | C's directory id replaced by another valid user's; C's email by another on the domain; any `LT_` value changed after approval | shared / accepted → STOPPED until `rebind` |
| B4 | pairing | B's profile with C's database identity; the reverse; an account change after both saves are armed; A in a race; B twice | race released → refused, buttons off |
| P1 | sweep | one fixture per form in §3.3, a picture included | — → each refused, named by kind and file, value never printed |
| P2 | sweep miss | bare-hex and dotted forms against v2's five rules | passes → refused |
| P3 | made-up values | the hosting tests' made-up ids | pass only through the allow-list |
| P4 | report table | an extra field; **a permitted field holding an email or free text** | written → throws |
| P5 | outcome lines | tool error naming an unknown address; a private value in a rejected file name; an encoded value | **the mask-only printer prints it** → nothing but the fixed line |
| P6 | the kit's names and example ids | private part | passes → refused |
| P7 | recording | a picture or trace asked for on a sign-in or approval screen; a logged request with a cookie | recorded → refused / dropped |
| D1 | wrong environment | in the address path; only in the query; "Default-"; **inside the body of an otherwise acceptable request** | change sent → refused, `fn` never called / aborted |
| D2 | wrong account | account control or session details naming another; unreadable | goes on → refused |
| D3 | interruption | a sign-in host visited, a new window, a reload since the last full check | goes on → refused until rechecked |
| D4 | his clicks | a consent, a connection "sign in" or "create", the trial extension | clicked → refused, with the words to tell him |
| D5 | the selected object | **an approved name declared while the selected row's id is another thing's**; a delete of something off the ledger | change sent → refused |
| D6 | the fence | unlisted host; an unrecognised change; a redirect to an unlisted host; a service worker | passes → aborted / blocked |
| D7 | structure | planted scripts: a bare click, a keyboard press, a second route, a page-side fetch, an aliased page | **pass a do-nothing checker** → each fails naming the line; the clean one passes |
| D8 | profile and letter | profile B whose session names C or A | goes on → refused |
| D9 | one interception path | C4's lost reply asked for outside the guard; C4 dropping a request that is not approved | sent outside → refused / aborted |
| R1 | switch did not take | old role still listed; controls from a session opened before | "took" → "did not take" |
| R2 | hidden rights | a role through a team; a system role beside; **a fixture row shared to the account**; directory note "not none" | passes → refused |
| R3 | each operation's proof | the eight outcomes of §5.3; timeout; unavailable record; wrong owner; wrong record; **a correct refusal of a change whose row still exists**; refused in the harness, allowed at the direct door | the old "no row" rule rejects a true refusal and passes a false one → each right |
| R4 | the permission table | a try whose role set lacks a link right; an allowed table operation for `Talon none`; an invented refusal for a broad role | accepted → refused |
| R5 | grouped try | a grouped save failing before its single writes were proved | **"not possible" reported** → "not tested" |
| F1 | recipient | A, B, an outside address, two recipients, **a recipient taken from the row** | switched on → refused |
| F2 | approval | blank, or the agent's | on → refused |
| F3 | connector | outside the four | on → refused |
| F4 | whose authority | owner A with C's connection; a Teams-only action with no row | "runs as the owner" → "not shown" |
| F5 | forbidden route | a plug-in route with "workaround" | accepted → throws |
| F6 | read-back | recipient or trigger changed; **a connection swapped for another** | on → refused |
| F7 | first save | a flow service whose save switches on | **a message leaves to the wrong recipient before the read-back** → first save cannot fire; off confirmed before the real definition |
| F8 | flow left on | seeding or another try started while a ledger flow is on | rows fire it → refused |
| K1–K16 | the wrapper's stops (identity arguments, allowed calls, zones, parents, place, digests, settings, target file, table file, already-there incl. role names, the approval's gate, the after-inventory, output naming someone else, nothing private printed, device state, no download after the build) | private part §10 | program started / build went on → STOPPED or FAILED, each named |
| K17 | the sign-in gate | no gate record; a stand-in program that, finding no saved sign-in, "tries the default account"; one whose saved sign-in has expired | **the attempt is made** → nothing started without the gate; "sign-in needed" is FAILED, no retry, no box added |
| K18 | the approval | one input changed after approval (ownership, solution name, target); the approval reused after a failed call; a look call from another folder | build-tables started → STOPPED |
| K19 | interrupted build | the call dies after one table | retried, or the fallback started → fresh inventory first, nothing else runs |
| K20 | the runner | an argument with `&`, `%`, quotes; a path with spaces; the sign-in asked through the background route | interpreter acts on it / hidden window → passed whole, or refused |
| K21 | isolation | inherited user folders; certificate creation left on; a restore landing outside the run folder; the sign-in card not shown | goes on → refused / FAILED |
| K22 | libraries | a library off the list before the restore; one in the lock file after | downloaded → STOPPED before / FAILED after |
| T3, T4 | the table file | a real value in it; made differs from listed (a longer text, a renumbered choice, another link kind, an extra column, a fourth table) | passes → refused, each named |
| T1, T5 | fallback only | a fourth table or wrong prefix; a make-table or add-column for a name off the list | made → refused |

## 11. What waits for his sitting — in order

About an hour; the agent names every page and what it shows next; his pictures are read cropped.

1. He signs in to the test admin's browser profile.
2. He makes the third user — no admin role; Power Apps Premium and Microsoft 365 Business Basic (free seats, D4027) —
   and does its first sign-in and two-step set-up in a private window.
3. He changes its **sign-in name** in the Entra admin centre, the mailbox address left as it was (D4034); a cropped
   picture showing the two differ; the time noted.
4. The agent records whether that user already shows in the database's user list; then he adds it to the environment.
5. His pictures of B's and C's directory roles (none) and database roles.
6. He signs in to B's and C's profiles. *(The agent: both bindings, the live wrong-destination proofs.)*
7. **The kit's sign-in — only if the gate is "shown":** the agent shows the card (§4.5); he runs the one line, signs in
   as the test admin, picks "this app only". If the box offers anything else he stops and clicks nothing.
8. Whether the test admin has Teams is looked at. When M1's draft is ready (may be a second, short sitting): he approves
   the two connections — the database's own and Teams.

Later, his: the phone tries; the Teams try on his iPhone only after being told it may touch an app his workplace
manages; **the trial extension** in the environment's last week (about 31 Dec – 6 Jan; it then runs to about 6 Feb),
on a dated reminder with a back-up day. **Dates:** the environment and Microsoft 365 Business Basic both end about
7 Jan 27 — Teams and C's mailbox go with the licence, so M1 is done before then or waits for a licence; Power Apps
Premium to about 8 Feb 27. A try out of time is *not tested*, never dropped (D1745).

## 12. Open questions for the Opus chat

1. **The sign-in gate (§4.1) — first, before step 5 is built.** Can it be shown, without an attempt, which account
   Windows' default is on this PC and whether later calls are held to the test admin? If not: he is told, and the tables
   go through the maker pages. Also to tell him either way: D4051's "tries silently with his personal log-in" is what he
   was told, and it is not yet shown. **His:** whether to take the fallback, or anything else, once he knows.
2. **`Talon basic`'s cells** — the IT side's description of its basic role: where it is recorded, and each cell filled
   before the roles are made. If it is not known cell by cell, the role is labelled a guess in every result.
3. **Which building tools** — the version the kit names is past Microsoft's support; the current long-support one also
   builds it, with one more Microsoft download. A technical call, yours; mine: the supported one, the named one only if
   the build fails.
4. **If the test admin has no Teams:** which account M1's Teams connection signs in as — **his** choice (a seat for the
   admin, or C's own connection, which changes what M1 shows).
5. **M1 and the 7 Jan licence end:** whether M1 can be reached in time; renewing a licence is **his**.
6. **If the harness's built files carry the database's address** (first-run read): the page is served to signed-in test
   accounts only, but from Microsoft's address — yours to decide, he told.

**Read on the first real run — what is done on the unsafe answer:**

| Question | If unsafe |
|---|---|
| Does set-up create the app id at once? | Either way §2.3 traces it; an id any listed app carries: STOPPED |
| Do `push` and `share` take an explicit app id? | If yes, pass the pin as well; if no, the config check stands alone |
| Can tables be added before the app exists? | No → the inert first publish (§2.3) |
| Does the tool's account answer carry ids? | No → STOPPED; your call |
| Does Microsoft's sign-in accept Playwright's Chromium? | No → stop and tell him; never an installed browser channel on this PC without his word |
| Are session details on every page the guard changes? | A page without them is read-only to the guard |
| Does Microsoft offer flow drafts here? | No → the cannot-fire first save (§6) |
| Is a `talon` publisher already there? | The build-tables call stops; your call |
| Does the code-app library pass a chosen id (C2)? | No → that route "unavailable" |
