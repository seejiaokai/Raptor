# The hosting trial's baseline — his test account as set up on 9 Dec 26 (chat 327)

The plan's §0 step 4 asks for the test environment's settings to be written down at the set-up, so a later change for
[DB-LIMITS-TEST] cannot quietly alter its findings. Read off his screenshots during the set-up, 9 Dec 26. No names or
ids here: the tenant, environment and account ids are in his private file `raptor-port/.env.powerapps.local` (git
ignores it), never in the project.

## Subscriptions (Microsoft 365 admin center → Billing)
- **Microsoft 365 Business Basic** — 1 seat (his admin account), monthly. The sign-up page starts on a **1-year** plan;
  switched to 1 month. Free until 8 Jan 2027, then US$8.40 a month on his personal card. Left renewing on purpose — the
  company and its admin account stay normal through the tests; to be set to "Cancel on expiration" once both tests are
  done, by 8 Feb 2027 at the latest.
- **Power Apps Premium (Trial)** — 25 licences (fixed by Microsoft), bought through Billing → **Marketplace** ("Purchase
  services" no longer exists in the menu). Its one 30-day extension was used the same day: **final end 8 Feb 2027**.
  Renewal set to "Cancel on expiration": it ends with no charge. The paid licence, if ever needed: US$24 a user a month,
  or US$21 on a yearly plan (Microsoft's page, 9 Dec 26 — the plan's US$20 of 4 Dec is out of date).
- Licences given: his admin account — Power Apps Premium + Business Basic; the member account (Ranger in the app,
  D3365) — **Power Apps Premium only**. A member needs no Microsoft 365 seat to hold the Power Apps licence (the plan's
  L1 inference, confirmed at the set-up).

## The tenant
- Microsoft's security defaults left on (his notes of 7 Dec); Authenticator on his iPhone for the admin; the member
  sets it up at first sign-in.
- Database room (Power Platform admin center → Licensing → Dataverse): **0 MB** database, file and log — the trial
  licences add none. So no Sandbox environment (needs 1 GB): the plan's fallback, an ordinary Trial environment.
- Microsoft made a **default environment** by itself (Asia Pacific, Japan, no Dataverse) — left alone; the connector
  policy below does not cover it.

## The test environment
- Type **Trial** (not "Trial (subscription-based)"; Developer environments can no longer be made there) — **29 days at
  creation, ends about 7 Jan 2027**, a month before the licences. Whether it can be extended or converted is to be
  checked around 1 Jan, with what [DB-LIMITS-TEST] still needs.
- Macro region Asia Pacific (placed in Japan), **Managed Environment: Yes**, Dataverse: Yes (forced on for Trial),
  English (United States), currency SGD, security group **None** (open to everyone in the test company — him and the
  member), Dynamics 365 apps off, no sample apps or data.
- **Power Apps code apps: On** (Settings → Product → Features).
- Content rules (CSP): left at Microsoft's default, unopened.

## The connector rules — his D3387, now D4645

**28 Dec 26 (D4645):** Microsoft Entra ID, Office 365 Groups and Office 365 Users were moved to Business beside the ones below, by him, to match his work's usual rule; the rest as written here.
Data policy "Raptor trial connectors", applied to the test environment only (Scope: Add multiple environments):
- **Business (5):** Microsoft Dataverse — listed twice by Microsoft (its older and current entries, both moved) —
  Microsoft Teams, Office 365 Outlook, Notifications.
- **Non-business (19):** only connectors Microsoft never lets be blocked (SharePoint, OneDrive for Business, Excel Online
  (Business), Office 365 Groups, Standard approvals, Defender for Cloud Apps, Microsoft Kaizala, Dynamics 365 Customer
  Voice and others) — the work environment has the same limit.
- **Blocked (1,841)**, and **Blocked is the default group**: every connector Microsoft adds later is blocked.
- Custom connectors: the one pattern `*` set from "Ignore" to **Blocked**.
- Other Dataverse-named connectors (plain "Dataverse", "Dataverse (Environment)", "Microsoft Dataverse MCP", "Dataverse
  DataLake") are blocked: his rule names Microsoft Dataverse alone.

## The publishing tool on his PC
- `@microsoft/power-apps-cli` **1.4.2** (Microsoft's, the latest on 9 Dec 26), installed globally for his normal
  account; Node 24.
- Usage reporting off (`pa telemetry disable`; status "Enabled: false").
- Signed in by him through the device-code page, in the private window holding his test admin only: one account in the
  cache, the test tenant.
- **Pinned at 1.4.2** (the plan's T4): every run of the publishing script prints the version; a different one is not
  used without a fresh look at what changed.

## The first publish, 9 Dec 26 (chat 327, his D3366)
- `check` before init: STOPPED, rightly — no power.config.json yet.
- `init`: the app's settings file made, pointing at the test environment and the Power Apps build. **The tool also added
  itself to `raptor-port/package.json` as a development package** — the script's after-send git check caught it and
  reported FAILED, as designed. The change was undone (the project keeps the tool installed on his PC only, at the
  pinned version; a package line would change every install, GitHub's included). Expect the same on any later `init`.
- `check` after: DONE — his test admin alone, the test environment, the Power Apps build.
- `push`: built afresh, searched for private values, sent — "App pushed successfully"; the tool added the app to the
  environment's preferred solution by itself. The address goes to him in the chat only.
- `share`: play access for the member account — "shared with 1 principal".
- Git clean after each send.
