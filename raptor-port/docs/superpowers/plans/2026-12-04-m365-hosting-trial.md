# The M365 hosting trial — the plan (chat 264, 4 Dec 26) — v2, after its red team

**What it is (D1532, D3076):** Raptor as it is today — saving in the browser, no database — put inside Power Apps as a
code app on his own test account, so he can test Microsoft's sign-in, his iPhone and the Power Apps player himself.
About 2 days of work. Beside it, once his test account is ready, [DB-LIMITS-TEST] (D3402, which replaced D3190, D3389 and D3390) on the same environment. The database step stays at the end
(D473); nothing of Raptor's real table list is built here (D1749, D1571).

**Sources:** the move plan `2026-10-31-m365-move-plan.md` (points 6, 25, 26, 31; §Platform flags), the research
`../specs/2026-11-19-power-apps-code-apps-research.md`, `OUTSTANDING.md` [M365-HOSTING-TRIAL], [CODE-APPS-RESEARCH],
[DB-LIMITS-TEST]. **Red team, one round each, blind (4 Dec 26):** Astra (9 findings) and a fresh Opus (14); their
reports and what was done with each finding: §5. v1 is in git.

## 0. His setup (his to do, guided live in the built-in browser, picture by picture)

1. **One** Microsoft 365 Business Basic seat, monthly, on a new work account of his own — himself as the admin. Not
   his work environment (D3076's reading 1). The member test user is made free in the admin center (a user needs no
   Microsoft 365 seat to run a code app — only the Power Apps licence; the readers' L1, an inference checked at step 3).
   Blocked 4 Dec 26 on his card refusing Microsoft — his card admin to allow it.
2. **The admin center's Power Apps Premium trial** (Billing → Purchase services — the admin, "offer-based" trial, not
   the self-service sign-up; only it counts toward trial environments), assigned to both users. Bought (US$20 a user a
   month, paid yearly, before GST — Microsoft's page, 4 Dec 26) only if it runs out before both tests are done.
3. **Before making the environment:** read the tenant's spare database room (Power Platform admin center → Licensing →
   Capacity) and that he holds the Power Platform administrator role (Managed Environments needs more than environment
   admin). Then, in order: a **Sandbox** environment with Dataverse (needs 1 GB spare), region Asia, security group
   "None" for now (a required field). If the room is not there: an ordinary **Trial** environment (30 days, can be
   converted later) — not "Trial (subscription-based)", which needs a Dynamics 365 trial (Astra 1). Its expiry is
   written down, and whether it can be kept for [DB-LIMITS-TEST]. A developer environment is not used: it is not what the
   IT side has (the research), whatever its retirement dates.
4. On that environment: Managed Environments on; **Power Apps code apps** switched on (Settings → Product → Features);
   the content rules (CSP) left at Microsoft's default, to mirror the IT side's; **the connector rules (a data policy on
   this environment) set to match his work environment's (his D3387, 8 Dec 26):** Microsoft Dataverse, Microsoft Teams,
   Office 365 Outlook and Notifications in the allowed group together, every other connector blocked, new connectors
   blocked by default — these four only, his choice (the work page is not opened again for its full list; **since 28 Dec 26 three more, and the full list kept on his PC: D4645**). These settings are written down as the trial's baseline, so a later change
   for [DB-LIMITS-TEST] cannot quietly alter its findings.
5. **On his PC, the publishing tool, signed in to the test account only (both readers' first HIGH):** Node 22 or newer;
   the CLI installed at an exact version (`npm install --global @microsoft/power-apps-cli@<x.y.z>`, recorded);
   `pa auth status` — any other account listed is signed out (`pa auth logout` signs out of all); then
   `pa auth login --account <his test admin>`, **he** signs in, in an InPrivate window where his work account is not
   signed in. The agent never sees or types a password; no service-principal key. `pa telemetry disable`.
6. **Two separate browser profiles, one per test account** — each holds its own copy of the demo data (§1 T2 (g)).

## 1. The build — one branch, `claude/m365-hosting-trial-264`, cut from `main`

**T0. Privacy first, in the branch's first commit (both readers' HIGH):** the root `.gitignore` gains `*.local`,
`.env*` (one committed example excepted), `power.config.json` and `dist-powerapps/`; a unit test fails if `git
ls-files` lists any of them. A private file outside git (`raptor-port/.env.powerapps.local`) holds the test tenant id,
the environment id and the two account ids; every check of "is this the test one" compares against it, never memory.
Examples are fictitious. No password, token or secret ever goes in any setting.

**T1. A second build, the normal one byte-for-byte unchanged.** `vite build --mode powerapps --outDir dist-powerapps`
(the gates, walks and Vercel keep `dist`). Microsoft's client library (no dependencies) is pinned exact and loaded only
behind `import.meta.env.MODE === 'powerapps'` by a dynamic import. **Microsoft's Vite add-on is left out** — its code
only sets `base` (Raptor already does) and serves the local test player, which the trial does not use; it would add a
Vite 8 unknown and print the environment id (Opus M6, its code read). **Proof of "unchanged":** build `dist` on `main`
and on the branch, compare every file's name and hash — identical; build the default again with sentinel values in
the private file and in the shell, and search the output (and any source maps) for them — absent; build both orders.

**T2. Sign-in by Microsoft, in the Power Apps build only (move plan points 25, 26; D223).** **High-risk step:** a fresh
Fable designs its detail and checks it; the security read (D1411). The contract it must meet:
(a) the player's answer (`getContext().user`) is matched on the **tenant id + Entra object id pair** only, to a
**stable Raptor account id** (`acad`, `acus`) and its expected person — never a name, e-mail or the renameable
sign-in name; the pair reaches the bundle only as a one-way digest (the bundle is public — Microsoft's warning), and is
said plainly to be a trial convenience, not security (the answer comes unauthenticated from the parent frame — Opus
M2 (f)); at the database step identity comes from the data service's own token (a line for the move plan's point 26);
(b) a missing, switched-off, archived, posted-out or deleted account, or a person mismatch → the existing access screen,
never a ghost session;
(c) the session is made through the existing sign-in path and `resetSession`, so nothing of an earlier person stays;
(d) **two different pages, not one:** "not on the list" (refused) and "Microsoft did not answer — Retry" (no answer in
about 10 seconds; Retry waits again) — a slow iPhone is never told it is not allowed (Opus M2 (e)); a late answer after
either page, or one older than a newer attempt, is ignored; no fallback to the password card;
(e) every Sign out the app shows is hidden in this build — the Shell's, the drawer's **and the access screen's** (it
would loop); the Tracker's save / discard / stay question that Sign out asks is then never reached, so closing the
player with unsaved Tracker work is walked (Astra 9);
(f) the page to reopen after a Retry (D1635), read today only by the sign-in card, is read in the new sign-in path;
(g) **two accounts are two separate demo worlds** — nothing the admin does reaches the member's browser; only each
one's own view is tested; the report lists which two-person stories wait for the database;
(h) **Saber is the demo's master account:** results under it count as the master's, not an ordinary admin's.
**Something new he sees (D1625):** both pages and whatever shows while waiting — drawn first, put to him; their words
drafted by Opus, adjusted by a fresh Fable (D2441). Each case of (a)–(f) has a unit test.

**T3. What the player blocks or changes, and what is done.** Fixed in this branch, Power Apps build only:
(a) **Retry** after a failed page download pre-fetches the list and each page file — both blocked. In this build Retry
skips the fetches and goes straight to its guards (no save waiting, same page, same session), then the reload; the
Vercel Retry is untouched (both readers). Whether a frame reload alone brings a failed file back on an iPhone is the
walk's to answer; the result is a platform flag (D1551).
(b) **The phone-size script in `index.html`** — inline, refused (the 19 Nov test): moved to a file of its own in this
build (Astra 7, Opus M3 (a)).
(c) **The Tracker's Export and Import on Chrome and Edge** — the file pickers throw inside another site's frame, so the
buttons look dead: on that error they fall back to the plain download and the plain file box (the Tracker export is
his only backup of his charts, D464) — pinned by a test; the Vercel behaviour unchanged.
(d) **The document viewer:** pictures from `data:` addresses (allowed); PDFs tried, the result reported.
Tried and reported, not fixed: browser storage working at all (a strict frame would make every save "Not kept" — the
walk's **first** check); the uploaded documents' own store, separately from ordinary saves (Astra 8); printing the
schedule; the "Leave site?" question; the keyboard and zoom on a real iPhone (bottom boxes, dialogs, rotation, pinch,
the Leave War sheet); drag; deep links; downloads (a CSV opened and its contents read, not only the button pressed).
**A sweep for anything else:** in this build, a listener counts every refusal of the content rules by kind; the walk
reads it on every page.

**T4. Publish to his test environment — through one script that cannot skip its checks.** Before `pa app init`
(`--display-name "Raptor" --environment-id <from the private file> --build-path ./dist-powerapps`) and before every
`pa app push`: `pa auth status --json` must list exactly one account, in the test tenant, and `power.config.json`'s
environment must be the private file's — or it stops and says why. Then `pa app share` with the member's account,
play access. The header stays shown (it carries Microsoft's sign-out). After `init` and the first push, `git status
--short --ignored` confirms the tool wrote nothing that git would track. **Who runs it: Q2.**

## 2. How it is checked (the bug-check order; tier FULL — sign-in, saved data)

- The roll-call: every place the sign-in, every Sign out, the access screen, Retry, the three fixes and the "tried"
  list show — each *has it / must not / MISSING*.
- The gates on the branch: T0's test; T1's hash comparison and sentinel search; T2's cases; T3 (a)–(c)'s tests.
- **The walk**, inside the player, on his PC in the built-in browser (he signs in himself, one profile per account);
  first whether the browser tools reach into the app's frame — if not, the walk runs by pictures and positions and is
  sized for it. Scenarios by Astra and a fresh Fable, blind (D2443), beside: storage works (no "Not kept"; an edit and an
  uploaded photo and PDF each survive a reload and a full close and reopen); **a real Retry forced** — the app open, a
  new version pushed, then the Leave War opened for the first time; each of the app's own reloads once, the sign-in
  answering after each; the test switches (`?savefail` and the rest) — read from the player's parameters in this build
  or listed as not walked; the refusal count; both test accounts.
- **His iPhone look last** — both link forms (the Power Apps app's and Safari's), reported apart; the session left
  overnight then tapped, with an edit unsent.
- Pictures of the player stay out of the project (scratchpad), or are cropped to the app and looked at before any is
  committed; the play link goes to him in chat only; tool output is read and summarised, never pasted into a file.
- Readers: the code — Astra and a fresh, blind Opus; the security read on T2; Fable on T2's design.

## 3. What it ends in

One plain report for him, naming the browser or player, device, environment type and settings, package versions —
each part of the app inside Power Apps: **seen working / seen failing / not tested**, with pictures, each failure a
platform flag (D1551); which settings a "works" holds for. The branch merges on his "merge live" only (it touches the
app's code), safe for Vercel because T1 proves the normal build unchanged. [DB-LIMITS-TEST] gets its own storage-key
prefix or its own environment, so it cannot read Raptor's trial store.

## 4. Questions for him — both answered 6 Dec 26, as recommended

- **Q1 — who each test Microsoft account is in the app: his D3365.** His own admin account opens as Saber (the demo's
  master admin, as he will be), his member account as Ranger (a member), each in its own browser profile with its own
  demo data; nobody else gets in.
- **Q2 — who runs the publishing on his test environment: his D3366.** The agent, through T4's script, once he has
  signed in on his PC — it stops by itself if the account or the environment is not the test one.
- **T2's three look questions — answered 7 Dec 26, "all as recommended" (to chat 307); look-only choices, each held by
  a T2 test naming its ruling:** while TALON waits for Microsoft, the start-up claw alone, animating as on every start
  (D3381); one of his own accounts suspended or deleted in that browser sees today's "Your access is suspended" screen,
  only its Sign out gone (D3382); the "not on the list" page keeps its words as drawn (D3383). Its four readings put to
  him, none named wrong (D3383).

## 5. The red team's findings and what was done (4 Dec 26)

Every finding taken; the code claims reproduced by the host (Retry's two fetches, `pagedownload.ts`; the ignore list;
the Tracker's pickers, `fileStore.js`; the inline script; `acad` the master; the document store's own drawer).
- Publishing could land in his work tenant (Opus H1) → §0.5, T4. The Retry fix did not fix Retry and changed Vercel
  (Opus H2, Astra 4–5) → T3 (a), T1. The account list public and unprotected (Opus H3, Astra 2) → T0, T2 (a).
- The fallback environment not available as named; capacity and role unchecked (Astra 1, Opus L1) → §0.3.
- The sign-in contract (Astra 3, Opus M2) → T2 (a)–(h). More blocked things (Opus M3, Astra 7, 9) → T3. Reloads and a
  real Retry (Opus M4) → §2. Two demo worlds, the next test's storage (Opus M5) → T2 (g), §3. One `dist` and the add-on
  (Opus M6) → T1. The documents' own store (Astra 8) → T3, §2. Checks missing (Opus M7) → §2. Pictures and ids public
  (Opus M1) → §2. Setup gaps (Opus L1, Astra 6) → §0. Sign-out and the header (Opus L2) → T2 (e), T4. The identity
  pattern not the template (Opus L3) → T2 (a). Settings that can flip a result (Opus L4) → §0.4, §3. Report states
  (Astra) → §3.
