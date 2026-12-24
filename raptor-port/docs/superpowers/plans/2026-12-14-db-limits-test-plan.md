# [DB-LIMITS-TEST] — the plan (v2, chat 398, 14 Dec 26)

What the test tries: `2026-12-14-db-limits-test-tries.md` (39 tries, designed blind by Astra and a fresh Fable —
D3402). This plan says how it is run. **v1 was red-teamed by Astra and a fresh Opus, each blind (D3402):**
`../briefs/2026-12-14-db-limits-test-plan-redteam-{astra,opus}.md`; every finding and what v2 did with it is in §10.
v1 is in git history (commit 8fa5d452c).

## 0. The rulings it serves

D3402 (the test; Opus builds — see §8 Q1), D3455 (the email check), D4027 (a third sign-in), D4033 (two rounds),
D4034 (one user's email different from its sign-in name, his clicks), D1753 (`talon`), D1749 (matched to the IT side's
restrictions), D3387 (the four connectors), D3364 and D3076 (his work account and environment never touched), D3366
(sends only behind the checking script), D2602 (Teams alerts — see §8, a clash named), D1745 (no step rushed to a date),
D56, D3373.

## 1. Where it runs — and the dates that bound it

- **His test account's environment with a database** — the one the hosting trial uses, type **Trial** (his look,
  14 Dec 26: not the Sandbox the hosting plan named — a Sandbox needs 1 GB of paid database room). The hosting trial's
  app there is **never touched**: its app id is added to the private file as the one destination every send refuses.
- **The environment ends about 7 Jan 27.** A standard trial can be extended once, by 30 days, from its last week
  (about 31 Dec – 6 Jan); a subscription-based one follows its subscription; only an admin of the environment can press
  it; a trial environment cannot be backed up — at its end the environment and everything in it are deleted (Microsoft
  Learn, "About trial environments").
- **The Microsoft 365 licence may end the same day** (his Billing page shows "1/7/2027"; whether that is 7 Jan or 1 Jul,
  and whether either licence renews by itself, is **checked before the build** — Billing → Your products → the product
  → its page). If Microsoft 365 ends 7 Jan, Teams and the third user's mailbox go with it, even if the environment is
  extended — round 2's Teams tries then wait for a licence.
- **Every result lives on his PC, never only in the environment:** each try's log is written to
  `D:/raptor-work/398-db-limits/results/` as it runs (§5).
- **If time runs out**, an unfinished try is marked **not tested**, never dropped; the job stays open until there is
  trial time again (D1745, D4033: only a try round 1 made pointless is dropped, and named).
- **Never his work account or work environment** (D3364). Nothing private goes into the public project (§4.3).

## 2. Who does what

**He — one sitting, about an hour, the agent naming every page and what it shows next, his screenshots read by the
agent (cropped, no ids):**
1. **Make the third user** in the Microsoft 365 admin centre: **no admin role**; licences Power Apps Premium and
   Microsoft 365 Business Basic (free seats); first sign-in and two-step set-up done by him in a private window.
2. **Make its email and sign-in name differ (D4034)** — by changing its **sign-in name** in the Microsoft Entra admin
   centre (Users → the user → Edit properties → User principal name), its mailbox address left as it was. **Not** by
   making an alias primary in the Microsoft 365 admin centre: Microsoft's page says that also changes the sign-in name,
   so the two would match again (the fresh Opus, from "How UPN changes affect OneDrive"). Then a cropped screenshot of
   the user's Entra page showing the two differ; the time noted — it can take hours to spread, so E1 runs last.
3. **Before that user is added to the environment:** the agent records whether it already appears in the database's
   user list (Astra: this first-sign-in evidence cannot be made again with the same account) — then he adds it.
4. **Screenshots of each ordinary account's roles** — directory roles (none) and database roles — before round 1.
5. **Signs in once** in each of three browser profiles the agent opens (test admin, member, third user). The agent never
   sees or types a password.
6. **Approves the two connections the Teams flow needs** — the database's own connector (the trigger) and Teams — by his
   clicks; the agent cannot give consent for him.
Later: the phone tries (about 30 minutes) — and the Teams one only after he has been told plainly that adding a test
account to his iPhone's Teams app may touch an app his workplace manages, and he chooses (the fresh Opus); the trial
extension in its last week, on a dated reminder with a back-up day.

**The agent** (see §8 Q1 for which model builds which part; Opus runs the job): makes the practice tables, roles,
sharing and flows **by driving Microsoft's maker pages in the test admin's signed-in profile** — `pac` is not used
(not installed; a second tool holding his admin sign-in, its answers unread by the checks — both readers). **Since D4045 (14 Dec 26):** the IT side's kit (D4043) signs in through
Windows' own sign-in box — he signs in as the test admin and picks "this app only"; Windows keeps that sign-in until the
test ends; the kit builds nothing for any other account (its id passed on every call). The agent builds the
harness and the scripts; runs every try; reads every result; writes the reports. Every one of those actions is in Q2.

**Readers:** the safety stops (§4) and the permission and connection set-up — two readers, each blind (Astra and a
fresh Opus; Fable where it did not build), before the first send; the harness page and scripts — a fresh, blind Opus
and a fresh Astra session (D4003); results — the host reproduces every claimed limit before it is written down.

## 3. What gets built — all throwaway

1. **Three practice tables, never more (D3402):** `talon_day`, `talon_item`, `talon_event` with the columns both
   designers proposed, merged. **No results table** (Astra: a fourth exceeds the ruling; both: writing results per call
   distorts the races and fails on the narrow roles). Records a try itself needs — the "started / finished" record of
   C3, take-over asks — go in `talon_event`. **Built by the IT side's own deployment kit from a practice table file
   (D4042, D4043; its sign-in D4045)** — only its table program, run from a folder on D that holds no app, wrapped by
   the stops; the kit's own scripts (which end in an app publish) never run. The table file and the kit's details stay
   on D, never in the project (D4044's reading of D1530); the wrapper's plan is the high-risk plan v3.1, §4
   (`2026-12-15-db-limits-high-risk-plan-v3.md`, its kit-specific part private on D), which replaces the Fable plan's
   amendment 2. Its only non-Microsoft library, Newtonsoft.Json, from Microsoft's package site, is allowed (D4050); any
   other is put to him first. The kit runs on his work-managed PC, he told which account to pick before the box opens
   (D4051); whether its quiet first sign-in may be used at all waits on his answer to Question Q (v3.1 §4.1) — if not,
   the tables are made through the maker pages (D4042's fallback). The kit's own limits (it sets no unique keys, fixed date
   kinds, links that refuse a parent's delete) are findings for the report, never quiet changes to the tries.
2. **Four test roles:** a copy of the IT side's described basic role, labelled an approximation; append-only on
   `talon_event`; own rows only on `talon_item`; none. Roles add up, so before each switch the old one is removed and
   one allowed and one refused action are run to show the new one took (Astra).
3. **The harness, "Talon limits"** — a separate small code app in `D:/raptor-work/398-db-limits/harness/`, outside the
   public project. One page: the tries as buttons; every call's whole reply, time and the app's own count of calls
   ("calls the app made", not Microsoft's request count — the fresh Opus) shown in a log. **Races are armed, then
   fired** (Astra): each account's harness does its read, waits, and saves on one signal from the driver; then the order
   is reversed. Its own checks at start and after any interruption: the account (Microsoft's context answer) and the
   database's own "who am I" answer, compared with **one-way digests** of the private file's values (never the values
   themselves — the page is served from a public address); for a race, proof the two sessions are two different
   ordinary accounts. Any mismatch: every button off, one red line.
4. **The flows, each listed with its owner and connections, each result labelled "runs as the flow's owner":**
   M1 (a notice row added → Teams message to the third user, the one test recipient with Teams); C3's grouped save;
   C1's compare-then-write (only if routes a–b fail). A route the IT side's restrictions would forbid — a low-code
   plug-in, a database function — is labelled **"works here, not allowed there"** and never counted as a workaround.
5. **Seeding** for V1 at the boundary sizes only in round 1 — 2,001, 5,001 and 20,000 rows (Astra's) — after G1 has
   measured the rate; the database room read before and after, with a cap set first (both: Fable's 211,500 rows is over
   five days' allowance).

## 4. The safety stops

1. **Approved destinations, a private list** (the private file, new names added): the tenant, the environment, the
   database's address, the test admin, the two ordinary accounts, the hosting app's id (**refused**), the harness's app
   id (**pinned after its first push**, required on every later send). Every `pa` command that talks to Microsoft —
   init, add data-source, push, share — goes through the stops, and its config file is checked for the harness's id and
   refused if it holds the hosting app's (the fresh Opus: `pa app push` sends to whatever app its folder names). The
   build folder is a setting of the new script, not the hosting trial's.
2. **Before every send and after it:** the private file read fresh; Microsoft's public sign-in discovery names the same
   tenant; the signed-in account asked both ways (the library's checks, `pa` only) — the test admin, alone; the
   tenant's sign-in domain must be the test one's `.onmicrosoft.com` (an allow-list; no work domain is written anywhere
   — the fresh Opus).
3. **Privacy — three layers** (both readers):
   (a) raw replies, screenshots, logs and Playwright traces stay in `D:/raptor-work/398-db-limits/`, never the project;
   (b) the public report is written from permitted fields only — account letters (A admin, B member, C third user),
       outcomes, timings, made-up examples;
   (c) **a sweep** refuses any file bound for the project, or the harness's built files, holding a GUID, an email-shaped
       text, `dynamics.com`, `onmicrosoft.com`, `powerplatformusercontent` or any private value — proven first on
       planted values. The harness never goes into the project; at most a description of it.
4. **In the maker pages** (the agent driving the test admin's profile): the address must carry the test environment's
   id and the page's account must be the test admin's, checked by the driver before every click that changes anything;
   otherwise it stops.

## 5. How the tries are run

- The agent drives the three signed-in profiles with Playwright (heavy runs book places as the walk rules say). Each
  step's log goes to `results/` on D as it finishes; a try's verdict comes from a **fresh read of the database after
  reopening**, never a success message alone.
- **Every race and permission try runs between the two ordinary accounts** (B, C), never the admin.
- **C4 — a lost reply:** the driver lets the save reach Microsoft and finish there, then drops the reply before the page
  sees it (Playwright `route.fetch` then `abort`); rows are counted after, to catch the player re-sending by itself.
  If the player's call cannot be caught, C4 says "only 'never sent' could be tried".
- **Each claimed limit is run again, fresh**, before it is written down.

## 6. Round 1 — 14 tries (D4033; the small saving test, D4535, then N1, D4305), in this order

**First milestone (Astra):** B and C signed in independently; one save verified; one refusal verified; one wrong
destination refused by the stops. Then:

**N1 (D4305; not yet designed in steps or built, 20 Dec 26)** → G1 (incl. whether C4's interception works) → C2 → C1 → C3 → C4 → K1 → P2 → U2 → W1 → T1 → V1 (boundary sizes) → M1 (on
Teams on the web first, then his iPhone if he chooses) → **E1 last**, once the sign-in change has spread.

Each ends **works as today / works with a named workaround / not possible / not tested**, with three verdicts where an
edit can be lost (stopped before, noticed after, put right after). **Then the round-1 report to him** (D4033): one line a
try, what it means for Raptor's features, each workaround named; the unbuilt feature designs a mark touches, each put
to him with its mark before it is built (D3402).

**Calendar:** 17 days to 31 Dec, across Christmas. The tries guess 20 (Astra) to 57 (Fable) hours, plus set-up, the
build, the stops' reads and the reruns. **What decides it is his sitting and the phone steps, not the agent's hours** —
the sitting within the next few days. Possible, not certain; the dates in §1 say what happens if it runs over.

## 7. What it ends in

- `raptor-port/docs/superpowers/specs/2026-12-xx-db-limits-report.md` — round 1's part first; questions for the IT side
  listed, **none sent**.
- **Removal, in order** (both: deleting an unmanaged solution leaves its parts behind): flows off and deleted →
  connections → sharing → the harness app → roles → the three tables (`talon_item` and `talon_event` before `talon_day`:
  the kit's links refuse a parent's delete) → the solution and publisher the kit made; then the test admin's sign-in
  removed from Windows' account list (Settings → Accounts) and the list checked (D4045); then a check that the hosting app and its
  settings are as before. Or the environment lapsing, which takes the hosting app too.
- **D3373:** the browser profiles (they hold sign-ins) and the builds deleted; reports, logs and results kept.

## 8. Questions for him before the build — answered 14 Dec 26, "all as recommended"

- **Q1 → D4040:** a fresh Fable helper plans the high-risk parts with the tests that must fail first; Astra reviews that
  plan and builds the whole test; this Opus chat runs it; a fresh Opus, a fresh Fable and a fresh Astra session read the
  high-risk build blind before anything is sent; one wrong destination refused first. (Replaces the Q1 text below.)
- **Q2 → D4041:** the agent clicks, on his test account only, behind the safety stops (as below).
- **The tables → D4042:** made with the IT side's own kit from a small practice table list (where the kit is on his PC
  still to be asked); otherwise in Microsoft's pages. §3.1 follows it. **Answered 14 Dec 26 (chat 400): D4044 — where the
  IT side's deployment kit and guide are on his PC; D4043 — the kit run from a private copy of .NET's building tools in
  the test's folder on D.** §3 and §4 are to be rewritten for the kit, from the fresh Opus helper's read of it
  (`D:/raptor-work/400/kit-card.md`, private) and the Fable plan's kit slot.
- **The D2602 clash:** its line now reads "save the limits test's practice try of a Teams message sent from a change,
  on his test account [D3402]".

The questions as put:

- **Q1 — who builds.** Both readers rank the safety stops, the permission set-up and the flows' connections **high
  risk** (they guard his accounts). D3402 (8 Dec) says Opus builds; his later D3941 (12 Dec, the Model B trial to about
  26 Dec) has Astra build ordinary and medium jobs and Fable keep high-risk work. **Recommended:** a fresh **Fable**
  builds the safety stops, the permission set-up and the flows; **Astra** builds the harness page and the try scripts;
  **Opus** runs the job, checks the evidence, writes the reports. After the trial ends, the same split unless he says.
- **Q2 — what the agent may do on his test account.** All of it on his test account only, behind the stops: drive the
  test app as his three test accounts; drive Microsoft's maker pages as his test admin to make the practice tables,
  roles, sharing and flows, add the made-up rows, and remove it all at the end; publish the test app. Never his work
  account; never the hosting trial's app; he keeps the sign-ins, the consents and the trial extension. **Recommended:
  yes.**
- **A clash named, for the records (D90, D201):** the platform page's D2602 line says nothing of the Teams alerts is
  "built or tried before that step"; D3402 (later) orders a Teams try in this test. The later one wins for this test;
  the page line gets "save the limits test's practice try [D3402]" with Q1–Q2's recording.

## 9. Still unsure — settled in the first days

Whether Microsoft's change of sign-in name spreads to the database's user list in time; whether the player's database
call can be caught for C4; the trial's database room; whether tenant admin roles quietly give database admin (checked by
listing roles); the licence dates and renewal.

## 10. The red team's findings and what v2 did

| Finding (A = Astra, O = fresh Opus) | v2 |
|---|---|
| O1 the email change, as written, re-matches the sign-in name | §2 (2): change the sign-in name in Entra, screenshot proof, E1 last |
| A1, O5 a push could overwrite the hosting app; destinations not pinned | §4.1 |
| A2 an on-screen account check is not enough | §3.3 automatic checks, digests, two-account proof |
| A3, O2 the masking misses many private values | §4.3 three layers, the sweep |
| O3 `pac` not installed, its answers unread | dropped; maker pages driven in the admin profile (§2, Q2) |
| A4 four tables exceed D3402; O6 results rows distort races | §3.1 three tables; results on D (§5) |
| A5, O4 deleting the solution leaves its parts | §7 removal in order |
| A6, O11 users not added, roles add up, hidden admin rights | §2 (1), (3), (4); §3.2 |
| A7, O13 restrictions not shown to match; routes they would forbid | §3.2 labelled; §3.4 "works here, not allowed there"; settings recorded before round 1 and every change logged (§9 → G1) |
| A8 flows for C1, C3 missing | §3.4 |
| A9 races may not overlap; O7 C4 has no method | §3.3 armed-then-fired; §5 C4 |
| A10 first-sign-in evidence lost | §2 (3) |
| A11, O8 Teams: two connections, recipient, limits, work phone | §2 (6), later; §3.4; M2's 25-per-5-minutes limit noted for round 2 |
| A12, O12 seeding too big | §3.5 |
| A13, O9 expiry: not tested, dates, no backup | §1 |
| A14, O14 builders by risk; trial ends 26 Dec | §8 Q1 |
| O10 deleting all of D breaks D3373 | §7 |
| O14 the D2602 line clashes with D3402 | §8, named |
| O15 Q2 too narrow | §8 Q2 |
| O16 "request count" | §3.3 |
| A3 the environment's display name in the plan | dropped from v2 |
