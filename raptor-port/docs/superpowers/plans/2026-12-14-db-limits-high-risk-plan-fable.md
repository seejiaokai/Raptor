# [DB-LIMITS-TEST] — the high-risk parts: plan and fail-first tests (fresh Fable, 14 Dec 26, for D4040)

Plan only. Nothing was built, changed, opened or sent. Read: plan v2, the tries, both red-team reports, `pa-publish-lib.mjs`, `pa-publish.mjs`, the test file's list of tests, the hosting plan's T4. Of the two private files I read key names only.

**What I learned from the key names (no values):**
- `.env.powerapps.local` has five names: `PA_TENANT_ID`, `PA_ENVIRONMENT_ID`, `PA_ADMIN_OBJECT_ID`, `PA_MEMBER_OBJECT_ID`, `PA_ADMIN_SIGNIN`.
- The hosting `power.config.json` has top-level `appId`, `environmentId`, `buildPath`, `connectionReferences`, `databaseReferences`, and seven others (`version`, `appDisplayName`, `region`, `appType`, `description`, `buildEntryPoint`, `localAppUrl`, `logoPath`).
- So the app's id sits under a key literally named `appId`, and the config has slots that will carry connection and database references once a data source is added.

---

## 0. Where things live

| Thing | Where | Why |
|---|---|---|
| The stops' pure checks, the send script, the sweep, the driver's guard, the role, flow and kit verdict functions, and all their tests | Public project: `raptor-port/scripts/limits/` | They hold shapes and made-up values only. Committed code gives the three readers one fixed commit to read. |
| The harness (page, generated files, its `power.config.json`, its build, its in-page guard and that guard's tests) | `D:/raptor-work/398-db-limits/harness/`, with a local git repository that has no remote | v2 §3.3: never in the project. Local git gives back the "only committed work is sent" check, which the hosting script gets from the project's git. |
| Hand-typed private values | The one existing private file, new `LT_` names added, its path passed as a setting, never copied | One master. `parsePrivate` already ignores names it does not know, so the hosting script is unaffected. |
| Machine-written pins and the ledger of made things | `D:/raptor-work/398-db-limits/private/pins.json` and `ledger.json` | Written by the scripts only. Each pin is written once; a later different value refuses. |
| Browser profiles, raw replies, traces, screenshots, results | `D:/raptor-work/398-db-limits/{profiles,results}/` | v2 §4.3(a). |

**New private names (hand-typed, values never printed):** `LT_HOSTING_APP_ID`, `LT_ORG_URL`, `LT_B_SIGNIN`, `LT_C_SIGNIN`, `LT_C_MAIL`, `LT_C_OBJECT_ID`. B's object id is the existing `PA_MEMBER_OBJECT_ID`.

**Pins (machine-written):** a digest of the five base values, the harness app id, each account's database user id, and each role, flow and connection the driver made.

### Reuse, extend, never share

- **Reuse by import, unchanged:** `parsePrivate`, `checkDiscovery`, `discoveryUrl`, `signinDomain`, `checkAuth`, `checkAuthWords`, `pickTool`, `isInside`, `newlyListed`, `GUID`, `runCommand`, `killTree`. Also reuse the script's shape: every step read fresh, account asked both ways before and after, one loud closing line (DONE, STOPPED or FAILED), injected `deps` for fake runs.
- **Extend in new files:**
  - `limits-lib.mjs`: `parseLimitsPrivate`, `checkHarnessConfig`, `limitsChildEnv`, `limitsMask`, `sweep`.
  - `limits-send.mjs`: commands `check`, `init`, `add-data-source`, `push`, `share`.
- **Never share:**
  - The hosting `checkConfig` (it hard-codes the hosting build folder and never looks at the app id).
  - The hosting `childEnv` (it sets the hosting build path).
  - The hosting `main` (its working folder is `raptor-port/`, where `pa app push` would hit the hosting app).
  - The hosting `mask` (it knows five values only).
- **The three hosting files are not edited at all.** Copy the few unexported helper lines (`walk`, `guidsIn`) instead of exporting them.
- `limits-send` refuses to run with its working folder inside the project or inside the hosting worktree.

---

## 1. The safety stops (§4)

### 1.1 What is built

**A. `parseLimitsPrivate`**
- Runs the base `parsePrivate`, then checks the `LT_` names.
- Ids must be GUID-shaped and all different from each other and from the base four.
- The three sign-in names and mail must be on the same domain as the admin's. `LT_C_MAIL` must differ from `LT_C_SIGNIN` (D4034).
- `LT_ORG_URL` must be https, host only, ending in Microsoft's database host suffix.
- Base-values pin: a digest of the five base values must equal the pin, which is written on the first run. The file has already published the hosting app, so it is proven; a later change means a typo or a swap, and refuses.

**B. `checkHarnessConfig(raw, priv, pins, {phase, buildDir})`** — the destination check v2 lacks.
- Environment: as the hosting rule (every id under an env-named key path is the test one, at least one present, no "Default-").
- Build folder: equals the `buildDir` setting, which must not be the hosting build's name.
- App id (any key matching `app.?id`):
  - `phase: 'pinned'`: exactly one, equal to the pin.
  - `phase: 'first'` (allowed only while no pin exists): absent, or one id that is not the hosting id and not any other known id.
- Hosting id: appears nowhere in the raw text, in any form (hyphenless, braced, upper case).
- Any address-shaped text: its host must be `LT_ORG_URL`'s or a fixed Microsoft host.
- Any other unknown id: refused, until pinned by the send that created it (connection and database references after `add-data-source`).
- **The hosting id is read two ways:** `LT_HOSTING_APP_ID` and the `appId` in the hosting worktree's own config (path a setting). They must agree, or nothing is sent.

**C. `limits-send.mjs`** — one send, in this order:
1. Read the private file and pins fresh.
2. Harness git tree clean, and its commit equals the commit the readers read (pin `READ_COMMIT`).
3. No file in the harness folder (outside `node_modules`) holds the hosting id.
4. `checkHarnessConfig`.
5. For a push: fresh build, then the sweep over the built files.
6. Discovery.
7. Account, both ways.
8. **The send.**
9. Account again.
10. Config again. The tool may rewrite it, so the app id must be unchanged, or newly present on the first push.
11. Harness git again.

Other rules:
- `share` takes its principal only from the private file (B or C) and re-checks it is a GUID.
- `add-data-source` takes only `LT_ORG_URL` and the three `talon_` table names.
- Any argument not on a fixed list refuses.

**First push:**
- Needs `--first`, no pin, and `phase: 'first'`.
- Before and after it, the fenced driver (E, below) reads the hosting app's version and modified time in the maker page. If either changed, FAILED and tell him.
- After it, the script writes the pin from the config. A second `--first` refuses.

**D. Privacy**
- `limitsMask`: every private and pinned value, in every form.
- `sweep(files, allow)`: refuses
  - a GUID with hyphens, braced, or as 32 bare hex;
  - the 30-hex-dot-2-hex form Microsoft's environment hosts use;
  - email-shaped text, and `%40` forms;
  - the five host words in v2;
  - the tenant's short name;
  - any private or pinned value;
  - any image or other binary file (it cannot read pixels, so none passes from D to the project).
- The allow-list of made-up values lives beside the sweep's tests.
- The sweep runs on every file of this job bound for the project (a pre-commit command the Opus chat runs) and on the harness's built files inside `push`.
- The public report is written by `writeReport(rows)` from a fixed set of fields. Any other field throws.

**E. The maker-page driver's guard** — `limits-driver-guard.mjs`. The driver scripts import only this.
- **A fence on the browser context.** Every request is routed.
  - Aborted if its host is not on a fixed list.
  - Aborted if it carries an environment id other than the test one, in a path or host.
  - Aborted if it is anything other than a read (GET) and carries the hosting app id.
  - The fence works even if a script forgets to check.
- **`fullCheck(page)`** at the start of a session and after any visit to a sign-in host. It reads Microsoft's own "Session details" panel. Tenant, environment and the account's object id must be the test admin's. For B's and C's profiles, the profile's letter must match its account.
- **`mutate(page, what, target, fn)`** is the only way to click, type or press. Before:
  - the address host is on the list;
  - the path segment straight after the environments marker is the test environment id (never in a query, never "Default-");
  - the page's account control names the test admin;
  - no sign-in host has been visited since the last `fullCheck`;
  - `target` is on the ledger, or is a new thing whose name starts `talon_` or "Talon ";
  - the surface is not one of "his clicks" (sign-in, consent, connection approval, trial extension, licence).

  After: the address check again, and a ledger entry.
- **A structure test** fails if any driver script calls a Playwright action outside `mutate`.
- Profiles run on Playwright's own Chromium, never the installed Edge channel (Edge can sign in silently with the Windows account).

**F. The harness's in-page guard** (on D).
- `guardVerdict(context, whoAmI, digests)`. The digests are of tenant-plus-object-id pairs and of the organisation id, in the same form the hosting trial's `identity-key.ts` uses (same idea; do not import it).
- Any mismatch or missing answer turns every button off.
- `twoAccounts(sessB, sessC)` for races: two different database user ids, both in {B, C}, neither A.

### 1.2 The kit's slot (D4042)

Nothing of the kit runs until a **kit card** is filled from a read-only reading where the kit lies. Nothing is copied or quoted: the kit may hold the IT side's own ids. The card is a private file on D; the project gets no line of it.

**The card records:**
- its files and a hash of each;
- what it runs and which tools it calls;
- how it signs in and where it keeps the sign-in;
- how the target environment is named;
- what it makes beyond tables (a solution, a publisher prefix, roles, plug-ins);
- whether it deletes or overwrites;
- whether it downloads or contacts anything else;
- whether it has a dry-run mode.

**`checkKitCard(card, priv)` refuses when:**
- any field is blank or "unknown";
- the target is not passed explicitly on every call (a default or "active profile" target refuses);
- it has any built-in target value that is not overridden;
- its sign-in is a service key, or a store that holds any account but the test admin (an adapter check per tool, new code with its own fail-first tests and its own three reads; the hosting checks do not read another tool's answers, per Opus finding 3);
- it makes more than the three `talon_` tables, or makes a plug-in;
- a file's hash differs from the card's at run time;
- it needs a tool or sign-in his PC lacks. That is said to the Opus chat before anything is installed.

**Around the run:**
- Before: discovery and the adapter's account check.
- After: the fenced driver reads the tables and solutions list (before/after difference is the three tables and what the card named, nothing else), the hosting app unchanged, the account check again.
- The stops can check a command-line kit only before and after, not during. Say so in the record.
- The sign-in is his, in a private window.
- If any refusal cannot be cured, fall back to the maker pages (D4042's second branch) and tell the Opus chat.

### 1.3 Tests that must fail first

Each test is written and run before its function exists. The failing run (name and "not a function" or assertion text) is saved to `results/red/` on D, and the commit that adds the test comes before the commit that passes it. All values are made up, using Microsoft's documentation tenant name as the hosting tests do. Run with `node --test raptor-port/scripts/limits/`.

| # | Test | Planted input | Asserts |
|---|---|---|---|
| S1 | wrong tenant | discovery answer naming another tenant; and none | STOPPED, tool never asked, nothing sent |
| S2 | wrong account | status JSON or words naming a second or other account, for each of the five commands | STOPPED; after a send: FAILED "tell him" |
| S3 | hosting app id in config | harness config with `appId` = hosting id; also nested, hyphenless, braced, as a key | refused, in both phases |
| S4 | unpinned app id | pin exists, config holds another (non-hosting) id; and no pin without `--first` | refused |
| S5 | first push once | `--first` with a pin present; config after the push holding no id, or the hosting id | STOPPED / FAILED, no pin written |
| S6 | hosting id read two ways disagree | `LT_HOSTING_APP_ID` differs from the hosting config's `appId`; hosting config unreadable | STOPPED |
| S7 | config naming the hosting build folder, or another environment, or "Default-" | — | refused |
| S8 | tool rewrote the config during the send | fake `pa` changes `appId` mid-push | FAILED |
| S9 | run from the project or hosting folder | working folder inside either | STOPPED before the tool is found |
| S10 | unknown address or id in config | a database address on another host; an unpinned reference id | refused |
| S11 | harness not at the read commit, or dirty | — | STOPPED "commit first" / "not the commit that was read" |
| S12 | argument not on the list | `share` with a principal not B or C; an extra flag | STOPPED |
| S13 | base values changed | private file whose five differ from the pin's digest | STOPPED |
| S14 | whole order of each command | fake deps | exact call order; nothing between the account check and the send |
| P1 | sweep catches every planted form | one fixture per form: hyphen, braced and bare-hex GUID, dotted host form, email, `%40`, each host word, tenant short name, a private value in mixed case, a PNG | each refused, named by kind and file, value never printed |
| P2 | sweep miss | first run with the bare-hex and dotted forms planted and only v2's five rules written | fails. This is the "sweep miss" shown red; the rule is then added. |
| P3 | made-up values pass | the hosting test file's own made-up ids and names | allowed only through the allow-list; removing an entry refuses |
| P4 | report writer | a row with an extra field holding an email | throws |
| P5 | mask covers `LT_` and pinned values | tool output holding each | none survives |
| D1 | maker page, wrong environment | address with another id in the path; the test id only in the query; "Default-" | `mutate` refuses, `fn` never called |
| D2 | maker page, wrong account | account control naming another; session details with another object id or tenant; none readable | refuses |
| D3 | sign-in host visited since the last full check | — | refuses until `fullCheck` passes |
| D4 | his clicks | fixtures of a consent dialog, a connection "sign in" or "create", the trial extension | refuses, with the words to tell him |
| D5 | target not on the ledger | delete or edit of the hosting app's name; of a table not starting `talon_` | refuses |
| D6 | the fence | requests to an unlisted host; to another environment's id; a non-read carrying the hosting id | aborted; a read of the hosting app passes |
| D7 | structure | a driver script with a bare `page.click` | test fails naming the line |
| D8 | profile and letter | profile "B" whose session details name C or A | refuses |
| H1 | harness guard | context or who-am-I digest mismatch; missing answer; A in a race; B twice | buttons off; `twoAccounts` false |
| K1 | kit card | one fixture per refusal in §1.2 | each refused |
| K2 | kit changed since read | hash differs | refused |

---

## 2. The permission set-up (§3.2, §2 steps 3–4)

**Built:** the four roles, by the fenced driver as the test admin (or by the kit, if its card says it makes roles):
- `Talon basic` (labelled an approximation);
- `Talon append` (create and read on `talon_event`, no change or delete);
- `Talon own` (own rows on `talon_item`);
- `Talon none` (lets the account open the app, nothing on the three tables).

**Pure verdict functions** in `limits-roles.mjs`:
- `checkRoleState(evidence, expected)`. Evidence is read by A from the database.
  - It covers the account's direct roles, the roles of every team it is in, and its business unit.
  - Passes only if the set is exactly the expected test role plus the fixed base needed to open the app.
  - Any role with "administrator", "customizer" or "maker" in its name, or any role not on the list, refuses.
- `checkProbe(kind, reply, freshRead)`.
  - "Allowed" needs a success reply and a fresh read after reopening that shows the row owned by that account's pinned database user id.
  - "Refused" needs the database's privilege-refused reply and a fresh read by A showing no row.
  - A network error, a timeout or a disabled button is "not shown", never "refused".
- `checkSwitch({before, after, allowed, refused, sessionOpenedAfterSwitch})`.
  - The old role must be absent from `after`, both probes must be right, and the probes must come from a session opened after the switch.
  - Otherwise "did not take": the try is marked not tested, and the driver polls on the role state (never a fixed wait) up to a cap.

**Fail-first tests**

| # | Test | Planted | Asserts |
|---|---|---|---|
| R1 | switch that did not take | `after` still lists the old role; probes from a session opened before the switch; allowed probe refused; refused probe allowed | each is "did not take" |
| R2 | quiet admin | a role through a team; a system role beside the test role; a directory-role note not "none" | refuses |
| R3 | a refusal of the wrong kind | timeout; network error; success message but no row; privilege error but a row exists | "not shown" / fail |
| R4 | owner wrong | the allowed row is owned by A's id | fail |

**Live, shown failing first (the real fail-first for permissions):**
1. **The baseline.** With B and C added to the environment, the app shared, and only `Talon none`, all three probes (read, create, change) on all three tables must be refused for both. Anything allowed means hidden rights: stop and tell the Opus chat. This also records which base role opening the app needs.
2. For each role: its allowed probe is run and refused before the role is given, then passes after. Its refused probe stays refused.
3. His screenshots of directory roles (v2 §2.4) are entered as "none" or "not none" by the Opus chat. R2 uses that.

---

## 3. The flows' connections (§3.4, §2 step 6)

**Built** in `limits-flows.mjs` and the driver:
- A private **flow sheet** per flow (M1, C3, C1 if needed): owner letter; each connection (connector, the account letter it signs in as, who approved it and when, which must be him); the trigger and its "run as" setting; recipients; on or off.
- `checkFlowSheet(sheet, priv)` refuses switching a flow on when:
  - any field is blank;
  - a connection's approver is not him;
  - a connector is outside D3387's four;
  - a recipient is anyone but C (compared as digests of `LT_C_SIGNIN` / `LT_C_MAIL`);
  - a connection's account is not a test account.
- The driver reads the saved flow back from its page and compares it with the sheet before switching it on.
- `flowLabel(sheet, rowWritten)`: "runs as the flow's owner" only when the row the flow wrote shows the owner's pinned database user id as its maker. If the trigger's "run as" is set otherwise, the label says what the evidence shows. No evidence means "who it runs as: not shown".
- `routeLabel(route)` from a small table (route → allowed there: yes, no or unknown, with the ruling):
  - "no" gives "works here, not allowed there";
  - "unknown" gives "conditional — the IT side to confirm".
- `checkVerdict(result)`: a result whose route is "no" or "unknown" can never carry "works with a named workaround".
- The driver makes the flow and stops at every connection screen (test D4). He clicks. The driver goes on only after `fullCheck` passes again.

**Fail-first tests**

| # | Test | Planted | Asserts |
|---|---|---|---|
| F1 | recipient not C | sheet or read-back naming A, B, or a made-up outside address; two recipients | not switched on |
| F2 | approval not his | approver blank or "agent" | refuses |
| F3 | connector outside the four | — | refuses, or labelled, never on silently |
| F4 | label needs evidence | row made by C's id while the sheet says owner A; no row | label is not "runs as the flow's owner" |
| F5 | forbidden route counted as a workaround | a plug-in or database-function route with verdict "workaround" | `checkVerdict` throws |
| F6 | read-back differs from the sheet | the page's recipient or trigger changed | not switched on |

---

## 4. The first milestone (§6), in this order

1. **Wrong destination refused, before anything is sent (D4040).**
   - All unit tests are green, each with its red run on file.
   - Then a live proof that sends nothing: `limits-send check --config <planted>` against the real tool, three times, with planted copies of the harness config made in a temp folder on D. One holds the hosting app's id (taken from the private file at run time, never printed), one a made-up app id, one another environment.
   - Each must end STOPPED, with the masked output saved.
   - Also one `mutate` against a real maker page of the test environment with a planted wrong-environment address expectation. It must refuse.
   - A wrong account cannot be shown live without signing a wrong account in, so it is shown by unit tests only. The record says so.
2. The three blind reads of the high-risk build (§6 below), fixes, and the read commit pinned.
3. `init`, then `push --first` (pin written, hosting app shown unchanged), then `add-data-source` and `share` for B and C.
4. He signs in to the three profiles. `fullCheck` per profile. The harness guard is green in B and C. `twoAccounts` is true.
5. The baseline (§2, live step 1), which is also the **one verified refusal**: C creating a `talon_item` row under `Talon none`, the privilege reply plus A's fresh read showing no row.
6. **One verified save:** B creates a `talon_item` row under `Talon own`. Reopen. Fresh reads by B and by A show it, owned by B.

No try starts until all six are on file in `results/milestone/`.

---

## 5. Build order for Astra

Each step is test-first, one commit red and one green.

1. `limits-lib`: `parseLimitsPrivate`, pins read and write (S13).
2. `checkHarnessConfig` (S3–S7, S10).
3. `limitsMask`, `sweep`, `writeReport` (P1–P5).
4. `limits-send` with fake deps (S1, S2, S8, S9, S11, S12, S14).
5. Driver guard: address and account checks, `mutate`, ledger, his-clicks list, fence, structure test (D1–D8).
6. Roles' verdicts (R1–R4).
7. Flows' verdicts (F1–F6).
8. Kit card check (K1, K2). The adapter comes only once the kit is known.
9. On D: the harness skeleton with its guard (H1), local git, no data source yet.
10. The live proof of step 1 of the milestone. **Stop for the three reads.**

---

## 6. What each blind reader must check

Opus, Fable and a fresh Astra session, each with the same brief. Every claim is written as a failing test first.

- Can any path reach the tool's send without all of: fresh private read, config check, discovery, both account answers? Is anything between the account check and the send?
- Build a config that passes `checkHarnessConfig` while naming the hosting app, another environment, or the hosting build. The hosting script's four reads each found one such shape.
- First push: can it run twice, or pin a wrong id, or pin when the config was not rewritten?
- Are the three hosting files byte-for-byte unchanged? Does any limits code run from `raptor-port/` or read its `power.config.json` for anything but the hosting id?
- Does anything print, log or commit a private or pinned value? Try forms the sweep misses (encoded, split across lines, inside a file name, in an error's text).
- Driver: an action outside `mutate`; an address that passes with the environment id in the wrong place; a way past the fence (a new tab, a popup, a worker, a download); a click on one of his surfaces; a delete of something not on the ledger.
- Roles: a state that passes `checkSwitch` with the old role still in force or rights through a team; a "refused" that is really an error.
- Flows: a way to switch one on with another recipient or an unapproved connection; a label not backed by the written row.
- The security read (D1411): what one account can learn of another from the harness's public files (the digests' form).
- Not findings: stored demo data (D56); a scheduler who is not an admin (D785).

---

## 7. What is wrong, missing or unsafe in v2

1. **The first push is unguarded.** "Pinned after its first push" says nothing of the push that creates the pin. Fix: §1.1 C (`--first`, once, hosting app read before and after, pin written by the script).
2. **The maker pages are now where most changes happen, but §4.4 is the thinnest stop.** It is one sentence, with no word on how the account is read. Fix: the fence, session details, `mutate` as the only door, the ledger, his-clicks list.
3. **The kit contradicts §2's "`pac` is not used".** The IT side's kit very likely uses a command-line tool with its own sign-in, which is what both red teams warned of. The tries list still says the kit is "left out on purpose". D4042 is later and wins (D90, D201); both lines need fixing and the clash naming. Fix: §1.2.
4. **The sweep as written refuses the project's own made-up test ids and misses real forms.** It misses bare 32-hex ids, the dotted form in Microsoft's environment hosts, encoded addresses, the tenant's short name, and pictures. Fix: §1.1 D.
5. **The harness's built files may have to hold the database's address.** `pa app add data-source` writes generated files, and the config has reference slots. If Microsoft's generated code embeds the address or ids, v2's sweep refuses every push. That is the right first result, but then it is a decision for the Opus chat, not a quiet allow-list entry.
6. **The harness is outside git**, so "only committed work is sent" and "what the readers read is what is sent" are both lost. Fix: local git on D, the read commit pinned.
7. **The tool may rewrite the config during a send.** v2 checks it only before. Fix: check after as well.
8. **"None" cannot mean no role.** An account needs some role to open the app at all, and roles also arrive through teams. Fix: `Talon none` plus the baseline probe; team roles in `checkRoleState`.
9. **"One refused action" can be faked by an error.** Fix: the refusal must be the privilege kind, and a fresh read must show no row.
10. **All flows are owned by the admin**, so every flow result overstates what an ordinary owner could do. v2 labels it, but the label is asserted, not shown. Fix: `flowLabel` from the written row; the trigger's "run as" recorded.
11. **Which account the Teams connection signs in as is not said.** Whether the test admin has Teams at all is not known. If not, M1 cannot be built as written.
12. **Edge may sign the Windows account in silently.** Fix: Playwright's own Chromium, and the profile-letter check.
13. **Removal relies on memory of what was made.** Fix: the ledger, written by `mutate` itself.
14. **The private file can still vouch for itself as a whole.** Every tenant has a first domain of the allowed shape. Fix: the base-values pin.
15. **`pa-publish.test.mjs` is in no GitHub run** (I found it in neither workflow file). The new tests would be the same: run by hand only. Not unsafe, but "green" then means "run on his PC and watched".

---

## 8. Open questions for the Opus chat

1. Which folder holds the one private file for this job: the hosting worktree's, path passed as a setting (my recommendation), or a copy on D?
2. Is it acceptable to add `LT_` names to the hosting trial's private file, or should the limits test have a second hand-typed file?
3. Does `pa app init` create the app id at once, or only on the first push? This decides the first-push phase's exact rule; read it on the first real run.
4. Does `pa app share` or `push` accept an explicit app id argument? If so, pass the pin as well as checking the config.
5. What does `pa app add data-source` write, and do the built files then hold the database's address or ids (§7.5)?
6. Does Microsoft's sign-in accept Playwright's own Chromium for his three sign-ins? If not, which browser, and how is silent Windows sign-in ruled out?
7. Is the maker pages' "Session details" panel present on every page the driver uses (tables, roles, flows, admin centre)? If not, what stands in for it there?
8. The kit: what is it, what tool and sign-in does it use, and does it carry the IT side's own ids as defaults (§1.2's card)?
9. If the kit needs `pac`, does he accept installing it (a second tool holding his test admin's sign-in), with its own checks read three times first?
10. Does the test admin have a Teams licence? Whose account does the Teams connection sign in as (§7.11)?
11. Is creating a database connection in Power Automate ("sign in" / "create" with the current account) one of his clicks under D4041? I assumed yes.
12. Which base role does an ordinary account need to open a code app, and does it grant anything on new custom tables? The baseline measures it; who rules if it does?
13. What are D3387's four connectors, exactly? The flows' check needs the list.
14. Should the new tests join a GitHub run? That is a workflow change, so it needs his "merge live"; otherwise they run by hand.
15. May the stops' code go into the public project (§0), or does "all throwaway" mean it too stays on D?
16. The tries list's "left out: the IT side's kit" line and v2 §2's "`pac` is not used" both clash with D4042. Who records the fix?
17. The pictures he must see of the milestone: chat only, cropped, since the sweep cannot read pixels. Is that agreed?