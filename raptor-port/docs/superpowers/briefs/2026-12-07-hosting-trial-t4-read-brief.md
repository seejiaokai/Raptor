# Code read brief — hosting trial T4, "publish to his test environment through one script that cannot skip its checks" (chat 313, 7 Dec 26)

The same brief goes to every code reader; each reads blind to the others. Read the files named below in the working
copy your prompt names, on branch `claude/m365-hosting-trial-264`. **Do not open** `HANDOFF.md`, any other file
matching `raptor-port/docs/superpowers/briefs/2026-12-07-hosting-trial-t4-read-*.md` (another reader's report), or any
other reader's output. Change no file in the project; write only your report, to the path your prompt names.

## What changed (read each WHOLE)

- `raptor-port/scripts/pa-publish.mjs` — the script (`npm run publish:powerapps -- check|init|push|share`).
- `raptor-port/scripts/pa-publish-lib.mjs` — its checks, pure functions.
- `raptor-port/scripts/pa-publish.test.mjs` — its tests (`node --test raptor-port/scripts/pa-publish.test.mjs`).
- Smaller changes: `raptor-port/.env.powerapps.example` (a fifth name, `PA_ADMIN_SIGNIN`),
  `raptor-port/src/powerapps/private-files.test.ts` (the example's sign-in name allowed on example.invalid),
  `raptor-port/scripts/powerapps-build-check.mjs` (its `NAMES` list plants the new name too), `raptor-port/package.json`
  (`publish:powerapps`), `.github/workflows/docs-guard.yml` (runs the new tests), the root `.gitignore` (which private
  files git ignores — unchanged by T4, but the script's last check rests on it).

## The promise — the contract the code must meet

- The plan, `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md`: §0 step 5 (his set-up of the
  publishing tool), §1 T0 (the private file) and **§1 T4** (this job), §4 Q2. T4 says: before `pa app init`
  (`--display-name "Raptor" --environment-id <from the private file> --build-path ./dist-powerapps`) and before every
  `pa app push`, `pa auth status --json` must list exactly one account, in the test tenant, and `power.config.json`'s
  environment must be the private file's — or it stops and says why; then `pa app share` with the member's account,
  play access; the header stays shown (it carries Microsoft's sign-out); after `init` and the first push,
  `git status --short --ignored` confirms the tool wrote nothing git would track.
- His rulings (full rows: `grep -h '^| D3366 |' .claude/decisions-full/*.md`, and the same for D3364, D3076):
  - **D3366** (6 Dec 26): in the hosting trial the agent publishes each new version to his test account itself, after
    he has signed in once on his PC in a private window; before every publish its checking script confirms the
    signed-in account and the environment are his test ones, and stops without publishing if either is not. Readings
    told to him: the check is the plan's T4; his work account and work environment are never a target.
  - **D3364 / D3076**: his work environment is looked at read-only, by his own clicks; nothing of it goes into the
    public project; the trial runs on his own separate test tenant.
- The project is public (anyone can read every committed file and GitHub's run logs). The script runs only on his
  Windows PC, from `raptor-port/`, in Git Bash or PowerShell; Microsoft's tool is installed there globally by npm as
  `pa` (on Windows a `pa.cmd`).

## What Microsoft documents about its tool (its CLI reference, updated 25 Nov 26, read 7 Dec 26)

- `pa auth status --json` exists ("Return the authentication status as JSON") — **no field of its answer is
  documented**, nor whether it carries a tenant id. In words: one account → "Signed in as <email>"; several → a list,
  the active one marked `*`. `pa auth login --account <email>` (prefills the e-mail only), `pa auth switch`,
  `pa auth logout` (signs out of ALL). There is no `pa auth list`.
- `pa app init` options: `--display-name`, `--environment-id`, `--description`, `--build-path` (default `./dist`),
  `--file-entry-point`, `--app-type`, `--app-url`, `--cloud`; it writes `power.config.json`; it "signs you in
  automatically if you're not already signed in". **The field holding the environment in `power.config.json` is not
  documented** (only `appSettings`, `localAppUrl`, `messageBody` are named).
- `pa app push`: `--solution-id`, `--non-interactive` ("Publishes the app non-interactively"); no `--environment-id`
  documented on push itself; it "validates app settings in `power.config.json`".
- `pa app share --principal <emails or Entra object ids, comma-separated> [--access play|edit]`.
- Global settings by environment variable: `PA_CLI_ENVIRONMENT_ID`, `PA_CLI_CLOUD`, `PA_CLI_ACCOUNT`; service sign-in by
  `PA_CLI_USE_SP_AUTH=true` or `CI=true` with `PA_CLI_SP_CLIENT_ID` / `_SECRET` / `_TENANT_ID`; `PA_CLI_TELEMETRY`;
  `NO_COLOR`. A command-line option beats its variable.
- You may read Microsoft's pages yourself (learn.microsoft.com, `power-apps/developer/code-apps/reference/cli`), and
  should say where your claim rests on Microsoft's tool behaving in a way its pages do not document.

## What to look for

1. **Any path by which a send — `pa app init`, `pa app push`, `pa app share` — reaches Microsoft when the signed-in
   account is not his test admin alone, or the target environment is not his test one**, or by which a send is aimed
   somewhere the checks did not look (an inherited setting, another `power.config.json`, the folder it runs in, the
   active account differing from the one checked, time between the check and the send).
2. Whether each check fails closed on an answer of a shape it did not expect, and whether it refuses an answer that is
   in fact right so often the script is useless (say which, with the answer that would cause it).
3. The Windows shell line (`shell: true`): can any value reach the shell unchecked?
4. The git check after each send: does it catch what the tool writes that git would offer to commit?
5. Whether the plan's T4 is met in full, and where the script departs from it (name each departure; say whether it is
   safer, equal, or weaker).
6. Tests that do not hold what their names claim.
7. Anything printed or written that would put a private id or the sign-in name somewhere public.

**Not a finding (D56):** a problem that lives only in data already stored, where the code is already correct going
forward.

**Readings to rule on — supported / contradicted / the owner's to decide:**
1. The account check passes on his test admin's sign-in name alone (it ends in the test tenant's own domain) when the
   tool's answer carries no tenant id — does that meet D3366's "confirms the signed-in account … is his test one" and
   T4's "in the test tenant"?
2. `init` is treated as a send needing the same checks as a publish.
3. `push` builds the Power Apps build afresh every time before it checks and sends.

## Your report

For each finding: what fails, a concrete scenario (inputs, what the tool answers, what is sent where), its cause with
the file and function, its exact fix — and, where it can be, a failing `node:test` case written out in the report
(not added to the project). Rank by harm. Then the readings' rulings, then what you checked and found sound, then a
tidiness note (three questions of the changed lines: is anything there that need not be; is anything said twice; is
any name misleading — filed, not fixed). Plain words; say which model you are at the top.
